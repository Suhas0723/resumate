from flask import Blueprint, request, jsonify, redirect, session
from extensions import db
from models import User, GitHubProject, Resume
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from keywords import FRAMEWORK_KEYWORDS, API_KEYWORDS, DOMAIN_KEYWORDS
from concurrent.futures import ThreadPoolExecutor, as_completed
import os
import re
import base64
import json
import requests


api = Blueprint("api", __name__, url_prefix="/api")
ph = PasswordHasher()
GITHUB_CLIENT_ID = os.getenv("GITHUB_CLIENT_ID")
GITHUB_CLIENT_SECRET = os.getenv("GITHUB_CLIENT_SECRET")
GITHUB_API = "https://api.github.com"


# ── Password helpers ──────────────────────────────────────────────────────────

def hash_password(password: str) -> str:
    return ph.hash(password)


def verify_password(stored_hash: str, password: str) -> bool:
    try:
        return ph.verify(stored_hash, password)
    except VerifyMismatchError:
        return False


# ── GitHub API helpers ────────────────────────────────────────────────────────

def _gh_headers(token: str) -> dict:
    return {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
    }


def fetch_file_content(token: str, repo_full_name: str, path: str) -> str:
    """Fetch and base64-decode a single file. Returns '' on any failure."""
    res = requests.get(
        f"{GITHUB_API}/repos/{repo_full_name}/contents/{path}",
        headers=_gh_headers(token),
    )
    if res.status_code != 200:
        return ""
    data = res.json()
    if isinstance(data, list):
        return ""
    try:
        return base64.b64decode(data.get("content", "")).decode("utf-8", errors="ignore")
    except Exception:
        return ""


def fetch_repos(token: str, username: str) -> list:
    repos, page = [], 1
    while True:
        res = requests.get(
            f"{GITHUB_API}/user/repos",
            headers=_gh_headers(token),
            params={"per_page": 100, "page": page, "sort": "pushed", "type": "owner"},
        )
        batch = res.json()
        if not batch or not isinstance(batch, list):
            break
        repos.extend([r for r in batch if not r.get("fork")])
        if len(batch) < 100:
            break
        page += 1
    return repos


def fetch_languages(token: str, repo_full_name: str) -> dict:
    res = requests.get(
        f"{GITHUB_API}/repos/{repo_full_name}/languages",
        headers=_gh_headers(token),
    )
    return res.json() if res.status_code == 200 else {}


def fetch_frameworks(token: str, repo_full_name: str) -> list:
    combined = (
        fetch_file_content(token, repo_full_name, "package.json").lower()
        + fetch_file_content(token, repo_full_name, "requirements.txt").lower()
        + fetch_file_content(token, repo_full_name, "pyproject.toml").lower()
        + fetch_file_content(token, repo_full_name, "Pipfile").lower()
        + fetch_file_content(token, repo_full_name, "pom.xml").lower()
        + fetch_file_content(token, repo_full_name, "build.gradle").lower()
        + fetch_file_content(token, repo_full_name, "Cargo.toml").lower()
        + fetch_file_content(token, repo_full_name, "go.mod").lower()
    )
    return [fw for fw, kws in FRAMEWORK_KEYWORDS.items() if any(kw in combined for kw in kws)]


_API_SCAN_FILES = [
    ".env.example", ".env.sample", ".env.local.example",
    "README.md", "readme.md", "config.py", "config.js",
    "config.ts", "settings.py", "docker-compose.yml", "docker-compose.yaml",
]


def detect_apis(token: str, repo_full_name: str, topics: list) -> list:
    combined = ""
    for filepath in _API_SCAN_FILES:
        content = fetch_file_content(token, repo_full_name, filepath)
        if content:
            combined += content + "\n"
    combined += "\n".join(topics)
    return [name for name, kws in API_KEYWORDS.items() if any(kw in combined for kw in kws)]


def fetch_recent_commits(token: str, repo_full_name: str, limit: int = 5) -> list:
    res = requests.get(
        f"{GITHUB_API}/repos/{repo_full_name}/commits",
        headers=_gh_headers(token),
        params={"per_page": limit},
    )
    if res.status_code != 200:
        return []
    return [
        c["commit"]["message"].split("\n")[0]
        for c in res.json()
        if isinstance(c, dict)
    ]


def fetch_readme(token: str, repo_full_name: str) -> str:
    res = requests.get(
        f"{GITHUB_API}/repos/{repo_full_name}/readme",
        headers=_gh_headers(token),
    )
    if res.status_code != 200:
        return ""
    try:
        return base64.b64decode(
            res.json().get("content", "")
        ).decode("utf-8", errors="ignore")[:1500]
    except Exception:
        return ""


# ── Source file sampling ──────────────────────────────────────────────────────

_SOURCE_FILE_CANDIDATES = [
    # Entry points
    "main.py", "app.py", "server.py", "run.py", "manage.py",
    "index.js", "index.ts", "server.js", "server.ts",
    "src/main.py", "src/app.py", "src/index.js", "src/index.ts",
    "main.go", "main.rs", "Main.java", "Program.cs",
    # Routes / views reveal domain objects most clearly
    "routes.py", "views.py", "urls.py",
    "src/routes.js", "src/routes.ts",
    "src/pages/index.js", "src/pages/index.tsx",
    "app/routes.py", "app/views.py",
    # Models reveal data domain
    "models.py", "models.js", "schema.py", "schema.prisma",
    "src/models/index.js",
    # Config
    "config.py", "settings.py", "config.js",
    # Build / infra
    "Makefile", "Dockerfile",
]


def fetch_notable_source_files(token: str, repo_full_name: str, max_files: int = 4) -> str:
    """
    Sample up to max_files source files, prioritising routes/views/models
    because they expose domain objects (crop, patient, order, etc.) most clearly.
    Always runs — not just as a fallback.
    """
    snippets = []
    for path in _SOURCE_FILE_CANDIDATES:
        if len(snippets) >= max_files:
            break
        text = fetch_file_content(token, repo_full_name, path)
        if text:
            snippets.append(f"### {path}\n{text[:800]}")
    return "\n\n".join(snippets)


# ── Domain detection ──────────────────────────────────────────────────────────

def detect_domain(
    readme: str,
    source_snippets: str,
    repo_description: str,
    topics: list,
) -> str:
    """
    Score all available text against DOMAIN_KEYWORDS.
    Returns the best-matching domain string, or '' if nothing scores >= 2.
    """
    combined = " ".join([
        readme or "",
        source_snippets or "",
        repo_description or "",
        " ".join(topics),
    ]).lower()

    scores: dict[str, int] = {}
    for domain, keywords in DOMAIN_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in combined)
        if score > 0:
            scores[domain] = score

    if not scores:
        return ""

    best = max(scores, key=scores.get)
    return best if scores[best] >= 2 else ""


# ── Repo-level stat fetchers ──────────────────────────────────────────────────

def fetch_contributor_count(token: str, repo_full_name: str) -> int:
    """Total contributor count via Link header pagination."""
    res = requests.get(
        f"{GITHUB_API}/repos/{repo_full_name}/contributors",
        headers=_gh_headers(token),
        params={"per_page": 1, "anon": "true"},
    )
    if res.status_code != 200:
        return 0
    link = res.headers.get("Link", "")
    if 'rel="last"' in link:
        match = re.search(r'page=(\d+)>; rel="last"', link)
        return int(match.group(1)) if match else len(res.json())
    return len(res.json())


def fetch_commit_stats(token: str, repo_full_name: str) -> dict:
    """Total commits + avg commits/week over last 12 weeks."""
    res = requests.get(
        f"{GITHUB_API}/repos/{repo_full_name}/stats/participation",
        headers=_gh_headers(token),
    )
    if res.status_code != 200:
        return {"total_commits": 0, "avg_commits_per_week": 0, "owner_commits": 0}
    data = res.json()
    all_weeks   = data.get("all", [])
    owner_weeks = data.get("owner", [])
    total       = sum(all_weeks)
    recent_avg  = round(sum(all_weeks[-12:]) / 12, 1) if all_weeks else 0
    return {
        "total_commits": total,
        "avg_commits_per_week": recent_avg,
        "owner_commits": sum(owner_weeks),
    }


def fetch_open_issues_and_prs(token: str, repo_full_name: str) -> dict:
    """Open issue + PR counts via Link header pagination."""
    def _count(res) -> int:
        if res.status_code != 200:
            return 0
        link = res.headers.get("Link", "")
        if 'rel="last"' in link:
            match = re.search(r'page=(\d+)>; rel="last"', link)
            return int(match.group(1)) if match else len(res.json())
        return len(res.json())

    issues_res = requests.get(
        f"{GITHUB_API}/repos/{repo_full_name}/issues",
        headers=_gh_headers(token),
        params={"state": "open", "per_page": 1},
    )
    prs_res = requests.get(
        f"{GITHUB_API}/repos/{repo_full_name}/pulls",
        headers=_gh_headers(token),
        params={"state": "open", "per_page": 1},
    )
    return {"open_issues": _count(issues_res), "open_prs": _count(prs_res)}


def fetch_releases(token: str, repo_full_name: str) -> dict:
    """Latest release tag + total release count."""
    res = requests.get(
        f"{GITHUB_API}/repos/{repo_full_name}/releases",
        headers=_gh_headers(token),
        params={"per_page": 5},
    )
    if res.status_code != 200 or not res.json():
        return {"release_count": 0, "latest_version": None}
    releases = res.json()
    return {
        "release_count": len(releases),
        "latest_version": releases[0].get("tag_name"),
        "latest_release_name": releases[0].get("name", ""),
    }


def fetch_directory_structure(token: str, repo_full_name: str) -> list:
    """Top-level file/folder names — reveals architecture at a glance."""
    res = requests.get(
        f"{GITHUB_API}/repos/{repo_full_name}/contents/",
        headers=_gh_headers(token),
    )
    if res.status_code != 200 or not isinstance(res.json(), list):
        return []
    return [item["name"] for item in res.json()]


def infer_project_traits(
    directory: list,
    commit_stats: dict,
    contributor_count: int,
    releases: dict,
) -> list:
    """
    Convert raw signals into plain-English trait strings
    injected directly into the AI prompt.
    """
    traits = []
    names = [d.lower() for d in directory]

    if any(n in names for n in ["tests", "test", "spec", "__tests__"]):
        traits.append("includes test suite")
    if any(n in names for n in ["docs", "documentation"]):
        traits.append("has documentation")
    if "dockerfile" in names or "docker-compose.yml" in names:
        traits.append("containerized with Docker")
    if ".github" in names:
        traits.append("uses GitHub Actions CI/CD")
    if (any(n in names for n in ["frontend", "client", "web"]) and
            any(n in names for n in ["backend", "server", "api"])):
        traits.append("full-stack monorepo architecture")
    if any(n in names for n in ["packages", "apps", "libs"]):
        traits.append("monorepo structure")
    if any(n in names for n in ["k8s", "kubernetes", "helm"]):
        traits.append("Kubernetes deployment configuration")
    if any(n in names for n in ["terraform", "infra", "infrastructure"]):
        traits.append("infrastructure-as-code")
    if "makefile" in names:
        traits.append("Makefile build automation")
    if any(n in names for n in ["migrations", "migrate"]):
        traits.append("database migrations included")
    if any(n in names for n in ["notebooks", "notebook"]):
        traits.append("Jupyter notebooks included")
    if any(n in names for n in ["models", "model"]):
        traits.append("ML model files present")
    if any(n in names for n in ["scripts", "tools", "bin"]):
        traits.append("includes automation scripts")

    # Commit activity
    if commit_stats["total_commits"] > 500:
        traits.append(f"mature project with {commit_stats['total_commits']}+ commits")
    elif commit_stats["total_commits"] > 100:
        traits.append(f"{commit_stats['total_commits']} total commits")
    if commit_stats["avg_commits_per_week"] >= 5:
        traits.append("actively maintained (5+ commits/week recently)")

    # Community
    if contributor_count > 10:
        traits.append(f"open-source with {contributor_count}+ contributors")
    elif contributor_count > 2:
        traits.append(f"collaborative project with {contributor_count} contributors")

    # Releases
    if releases["release_count"] > 0:
        ver = releases.get("latest_version", "")
        traits.append(
            f"versioned releases (latest: {ver})" if ver else "has versioned releases"
        )

    return traits


# ── Bullet point generation ───────────────────────────────────────────────────

def generate_bullet_points(
    repo: dict,
    languages: dict,
    frameworks: list,
    readme: str,
    commits: list,
    source_snippets: str = "",
    apis: list = None,
    traits: list = None,
    commit_stats: dict = None,
    contributor_count: int = 0,
    releases: dict = None,
    domain: str = "",
) -> list:

    lang_str      = ", ".join(list(languages.keys())[:5]) or "Unknown"
    framework_str = ", ".join(frameworks) or "None detected"
    api_str       = ", ".join(apis or []) or "None detected"
    commit_str    = "\n".join(f"- {c}" for c in commits) or "No commits available"
    readme_str    = readme[:800] if readme else "No README available"
    traits_str    = "\n".join(f"- {t}" for t in (traits or [])) or "None inferred"
    topics_str    = ", ".join(repo.get("topics", [])) or "None"

    stats     = commit_stats or {}
    stats_str = (
        f"{stats.get('total_commits', 0)} total commits, "
        f"{stats.get('avg_commits_per_week', 0)} commits/week (recent avg), "
        f"{contributor_count} contributor(s)"
    )

    rel = releases or {}
    release_str = (
        f"{rel.get('release_count', 0)} releases, latest: {rel.get('latest_version', 'N/A')}"
        if rel.get("release_count")
        else "No formal releases"
    )

    # Topics sentence — treated as author ground truth
    topics_sentence = (
        f"GitHub topics (set manually by author — treat as ground truth): {topics_str}"
        if repo.get("topics")
        else ""
    )

    prompt = f"""You are an expert technical resume writer. Your job is to write exactly 2 resume bullet points for ANY GitHub repository, no matter how small or sparse.

ABSOLUTE RULES — NO EXCEPTIONS:
- You MUST output exactly 2 bullet points. Always. No refusals, no explanations, no commentary.
- NEVER say you "cannot", "don't have enough data", or explain any issues with the repo.
- If data is sparse or commits are zero, infer from the repo name, languages, and frameworks alone.
- A repo named "QuizApp" in JavaScript → write bullets about a quiz app built in JavaScript. Simple.
- Return ONLY the 2 bullet points, one per line. Nothing else. No dashes, numbers, asterisks, bold, or markdown.

BULLET FORMAT:
- Start with a strong past-tense verb: Built, Engineered, Developed, Designed, Implemented, Deployed, Automated, Integrated
- Structure: [Verb] [what it does] using [specific technologies], [outcome or capability]
- Be specific — name the exact languages and frameworks, never just "frontend" or "backend"
- Each bullet must be under 25 words
- NEVER use filler phrases: "a project that", "this app", "this tool", "a system that"

DOMAIN RULES:
- Detected domain: "{domain or 'infer from repo name, languages, and source files'}"
- If a domain is detected, bullet 1 MUST describe what the app does in that domain specifically
- Read source file snippets for domain objects (routes, models, variable names) to infer purpose
- Good: "Built quiz game engine using vanilla JavaScript and DOM manipulation, supporting dynamic question rendering"
- Bad:  "Developed JavaScript application with HTML for web-based functionality"

SCORING SIGNALS (use when available, skip silently when not):
- React/Next.js + Node → full-stack angle
- PyTorch/TensorFlow → ML/AI angle
- Docker + CI/CD → production/scalability angle
- OpenAI/Anthropic → LLM integration angle
- Stars > 10 or contributors > 5 → mention traction
- total_commits > 500 → mention mature codebase

REPOSITORY DATA:
Name:                  {repo['name']}
Description:           {repo.get('description') or 'Not provided'}
Detected Domain:       {domain or 'Not detected — infer from source files and topics'}
Primary Languages:     {lang_str}
Frameworks:            {framework_str}
External APIs:         {api_str}
Stars:                 {repo.get('stargazers_count', 0)}
Forks:                 {repo.get('forks_count', 0)}
Watchers:              {repo.get('watchers_count', 0)}
{topics_sentence}
Last Active:           {repo.get('pushed_at', 'Unknown')[:10]}
Created:               {repo.get('created_at', 'Unknown')[:10]}
Commit Activity:       {stats_str}
Releases:              {release_str}
License:               {(repo.get('license') or {}).get('name') or 'None'}
Homepage:              {repo.get('homepage') or 'None'}

Inferred Project Traits:
{traits_str}

README excerpt:
{readme_str}

Recent commit messages:
{commit_str}

Source file samples (read carefully for domain objects — routes, models, variable names):
{source_snippets or 'No source files sampled'}
"""

    response = requests.post(
        "https://api.anthropic.com/v1/messages",
        headers={
            "Content-Type": "application/json",
            "x-api-key": os.getenv("ANTHROPIC_API_KEY"),
            "anthropic-version": "2023-06-01",
        },
        json={
            "model": "claude-haiku-4-5-20251001",
            "max_tokens": 300,
            "messages": [{"role": "user", "content": prompt}],
        },
    )

    if response.status_code != 200:
        print(f"[Anthropic error] {response.status_code}: {response.text}")
        return ["Could not generate description."]

    text = response.json()["content"][0]["text"].strip()
    return [line.strip() for line in text.split("\n") if line.strip()][:3]


# ── Per-repo processor (runs in thread pool) ──────────────────────────────────

def _process_repo(token: str, repo: dict) -> dict:
    full_name = repo["full_name"]
    print(f"[profile] processing: {full_name}")

    # Fire all independent fetches concurrently within this repo
    with ThreadPoolExecutor(max_workers=8) as ex:
        f_languages         = ex.submit(fetch_languages, token, full_name)
        f_frameworks        = ex.submit(fetch_frameworks, token, full_name)
        f_commits           = ex.submit(fetch_recent_commits, token, full_name)
        f_readme            = ex.submit(fetch_readme, token, full_name)
        f_apis_topics       = ex.submit(lambda: repo.get("topics", []))
        f_source_snippets   = ex.submit(fetch_notable_source_files, token, full_name)
        f_directory         = ex.submit(fetch_directory_structure, token, full_name)
        f_commit_stats      = ex.submit(fetch_commit_stats, token, full_name)
        f_contributor_count = ex.submit(fetch_contributor_count, token, full_name)
        f_releases          = ex.submit(fetch_releases, token, full_name)
        f_open_activity     = ex.submit(fetch_open_issues_and_prs, token, full_name)

        languages         = f_languages.result()
        frameworks        = f_frameworks.result()
        commits           = f_commits.result()
        readme            = f_readme.result()
        topics            = f_apis_topics.result()
        source_snippets   = f_source_snippets.result()
        directory         = f_directory.result()
        commit_stats      = f_commit_stats.result()
        contributor_count = f_contributor_count.result()
        releases          = f_releases.result()
        open_activity     = f_open_activity.result()

    apis   = detect_apis(token, full_name, topics)
    domain = detect_domain(readme, source_snippets, repo.get("description", ""), topics)
    traits = infer_project_traits(directory, commit_stats, contributor_count, releases)

    bullets = generate_bullet_points(
        repo, languages, frameworks, readme, commits,
        source_snippets, apis, traits,
        commit_stats, contributor_count, releases,
        domain,
    )

    print(f"[profile] done: {full_name}")
    return {
        "name":          repo["name"],
        "description":   repo.get("description") or "",
        "url":           repo["html_url"],
        "homepage":      repo.get("homepage") or "",
        "stars":         repo.get("stargazers_count", 0),
        "forks":         repo.get("forks_count", 0),
        "languages":     list(languages.keys()),
        "frameworks":    frameworks,
        "apis":          apis,
        "topics":        topics,
        "domain":        domain,
        "traits":        traits,
        "commit_stats":  commit_stats,
        "contributors":  contributor_count,
        "releases":      releases,
        "open_issues":   open_activity["open_issues"],
        "open_prs":      open_activity["open_prs"],
        "last_updated":  repo.get("pushed_at", ""),
        "license":       (repo.get("license") or {}).get("name"),
        "bullets":       bullets,
    }


# ── Master profile builder ────────────────────────────────────────────────────

def build_github_profile(token: str, username: str) -> dict:
    repos = fetch_repos(token, username)
    print(f"[profile] fetched {len(repos)} repos for {username}")

    projects = []
    # Process up to 20 repos, 5 at a time in parallel
    with ThreadPoolExecutor(max_workers=5) as executor:
        futures = {
            executor.submit(_process_repo, token, repo): repo
            for repo in repos[:20]
        }
        for future in as_completed(futures):
            try:
                projects.append(future.result())
            except Exception as e:
                repo = futures[future]
                print(f"[profile] error processing {repo['full_name']}: {e}")

    # Sort by stars descending to maintain a consistent order
    projects.sort(key=lambda p: p["stars"], reverse=True)

    return {
        "username": username,
        "avatar":   f"https://github.com/{username}.png",
        "projects": projects,
    }


# ── Auth routes ───────────────────────────────────────────────────────────────

@api.post("/auth/signup")
def signup():
    data     = request.get_json(silent=True) or {}
    email    = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    if not email or len(password) < 8:
        return jsonify({"ok": False, "error": "Invalid email or password"}), 400
    if User.query.filter_by(email=email).first():
        return jsonify({"ok": False, "error": "Email already in use"}), 409
    user = User(email=email, password_hash=hash_password(password))
    db.session.add(user)
    db.session.commit()
    return jsonify({"ok": True}), 201


@api.post("/auth/login")
def login():
    data     = request.get_json(silent=True) or {}
    email    = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    user     = User.query.filter_by(email=email).first()
    if not user or not verify_password(user.password_hash, password):
        return jsonify({"ok": False, "error": "Invalid credentials"}), 401
    session["user_id"] = user.id
    return jsonify({"ok": True}), 200


@api.route("/auth/github")
def github_login():
    return redirect(
        f"https://github.com/login/oauth/authorize"
        f"?client_id={GITHUB_CLIENT_ID}"
        f"&scope=read:user,user:email,repo"
    )


def _process_github_code(code: str):
    token_res = requests.post(
        "https://github.com/login/oauth/access_token",
        headers={"Accept": "application/json"},
        data={
            "client_id":     GITHUB_CLIENT_ID,
            "client_secret": GITHUB_CLIENT_SECRET,
            "code":          code,
        },
    )
    access_token = token_res.json().get("access_token")
    if not access_token:
        return jsonify({"ok": False, "error": "GitHub auth failed"}), 400

    github_user = requests.get(
        "https://api.github.com/user",
        headers={"Authorization": f"Bearer {access_token}"},
    ).json()

    github_id    = str(github_user.get("id"))
    username     = github_user.get("login")
    github_email = github_user.get("email")

    # Fetch primary email if not public
    if not github_email:
        emails_res   = requests.get(
            "https://api.github.com/user/emails",
            headers={"Authorization": f"Bearer {access_token}"},
        ).json()
        primary      = next((e for e in emails_res if e.get("primary")), None)
        github_email = primary["email"] if primary else f"{username}@users.noreply.github.com"

    full_name  = (github_user.get("name") or username or "").strip()
    name_parts = full_name.split(" ", 1)
    first_name = name_parts[0] or username
    last_name  = name_parts[1] if len(name_parts) > 1 else ""

    # Check by github_id first (correct identity anchor), then fall back to email
    user = User.query.filter_by(github_id=github_id).first()
    if not user:
        user = User.query.filter_by(email=github_email).first()

    if not user:
        user = User(
            email=github_email,
            password_hash="",
            first_name=first_name,
            last_name=last_name,
            github_id=github_id,
            github_username=username,
            github_token=access_token,
        )
        db.session.add(user)
    else:
        user.github_token    = access_token
        user.github_id       = github_id
        user.github_username = username
        user.first_name      = user.first_name or first_name
        user.last_name       = user.last_name  or last_name

    db.session.commit()
    session["user_id"] = user.id
    return jsonify({"ok": True}), 200


@api.post("/auth/oauth/github")
def github_callback_frontend():
    """Called by the React SPA when GitHub redirects ?code= to the frontend."""
    data = request.get_json(silent=True) or {}
    code = data.get("code")
    if not code:
        return jsonify({"ok": False, "error": "No code provided"}), 400
    return _process_github_code(code)


@api.route("/auth/oauth/github/redirect")
def github_callback_redirect():
    """Fallback server-side redirect flow."""
    code = request.args.get("code")
    if not code:
        return jsonify({"ok": False, "error": "No code provided"}), 400
    _process_github_code(code)
    return redirect("http://localhost:5173/dashboard")


@api.post("/auth/logout")
def logout():
    session.clear()
    return jsonify({"ok": True}), 200


@api.route("/user/me")
def get_current_user():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"ok": False, "error": "Not logged in"}), 401
    user = User.query.get(user_id)
    if not user:
        return jsonify({"ok": False, "error": "User not found"}), 404
    return jsonify({
        "ok": True,
        "data": {
            "first_name":       user.first_name or "",
            "last_name":        user.last_name or "",
            "email":            user.email,
            "phone":            user.phone or "",
            "street":           user.street or "",
            "city":             user.city or "",
            "state":            user.state or "",
            "postal_code":      str(user.postal_code) if user.postal_code else "",
            "github_username":  user.github_username or "",
            "github_connected": bool(user.github_token),
            "created_at":       user.created_at.isoformat() if user.created_at else None,
        }
    }), 200


@api.patch("/user/me")
def update_current_user():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"ok": False, "error": "Not logged in"}), 401
    user = User.query.get(user_id)
    if not user:
        return jsonify({"ok": False, "error": "User not found"}), 404

    data = request.get_json(silent=True) or {}

    if "first_name" in data:
        user.first_name = (data["first_name"] or "").strip()[:255]
    if "last_name" in data:
        user.last_name = (data["last_name"] or "").strip()[:255]
    if "email" in data:
        new_email = (data["email"] or "").strip().lower()
        if new_email and new_email != user.email:
            if User.query.filter(User.email == new_email, User.id != user_id).first():
                return jsonify({"ok": False, "error": "Email already in use"}), 409
            user.email = new_email
    if "phone" in data:
        new_phone = (data["phone"] or "").strip()[:64] or None
        if new_phone and new_phone != user.phone:
            if User.query.filter(User.phone == new_phone, User.id != user_id).first():
                return jsonify({"ok": False, "error": "Phone already in use"}), 409
        user.phone = new_phone
    if "street" in data:
        user.street = (data["street"] or "").strip()[:255] or None
    if "city" in data:
        user.city = (data["city"] or "").strip()[:255] or None
    if "state" in data:
        user.state = (data["state"] or "").strip()[:255] or None
    if "postal_code" in data:
        raw = (data["postal_code"] or "").strip()
        user.postal_code = int(raw) if raw.isdigit() else None

    db.session.commit()
    return jsonify({
        "ok": True,
        "data": {
            "first_name":       user.first_name or "",
            "last_name":        user.last_name or "",
            "email":            user.email,
            "phone":            user.phone or "",
            "street":           user.street or "",
            "city":             user.city or "",
            "state":            user.state or "",
            "postal_code":      str(user.postal_code) if user.postal_code else "",
            "github_username":  user.github_username or "",
            "github_connected": bool(user.github_token),
            "created_at":       user.created_at.isoformat() if user.created_at else None,
        }
    }), 200


# ── GitHub profile route ──────────────────────────────────────────────────────

def _save_projects_to_db(user_id: int, projects: list):
    """Upsert each project into github_projects for this user."""
    existing = {
        p.repo_url: p
        for p in GitHubProject.query.filter_by(user_id=user_id).all()
    }

    for proj in projects:
        record = existing.get(proj["url"])
        if not record:
            record = GitHubProject(user_id=user_id, repo_url=proj["url"])
            db.session.add(record)

        record.repo_name    = proj["name"]
        record.homepage     = proj.get("homepage") or ""
        record.description  = proj.get("description") or ""
        record.stars        = proj.get("stars", 0)
        record.forks        = proj.get("forks", 0)
        record.open_issues  = proj.get("open_issues", 0)
        record.open_prs     = proj.get("open_prs", 0)
        record.contributors = proj.get("contributors", 0)
        record.last_updated = proj.get("last_updated") or ""
        record.license      = proj.get("license")
        record.domain       = proj.get("domain") or ""
        record.synced_at    = __import__("datetime").datetime.utcnow()

        record.set_json("languages",    proj.get("languages", []))
        record.set_json("frameworks",   proj.get("frameworks", []))
        record.set_json("apis",         proj.get("apis", []))
        record.set_json("topics",       proj.get("topics", []))
        record.set_json("traits",       proj.get("traits", []))
        record.set_json("bullets",      proj.get("bullets", []))
        record.commit_stats = json.dumps(proj.get("commit_stats", {}))
        record.releases     = json.dumps(proj.get("releases", {}))

    db.session.commit()


@api.route("/github/profile")
def github_profile():
    """Fetch fresh data from GitHub, save to DB, return results."""
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"ok": False, "error": "Not logged in"}), 401
    user = User.query.get(user_id)
    if not user or not user.github_token:
        return jsonify({"ok": False, "error": "GitHub not connected"}), 400

    profile = build_github_profile(user.github_token, user.github_username)
    _save_projects_to_db(user_id, profile["projects"])

    return jsonify({"ok": True, "data": profile}), 200


@api.route("/github/projects")
def github_projects_cached():
    """Return previously synced projects from the DB — no GitHub API calls."""
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"ok": False, "error": "Not logged in"}), 401
    user = User.query.get(user_id)
    if not user:
        return jsonify({"ok": False, "error": "User not found"}), 404

    projects = (
        GitHubProject.query
        .filter_by(user_id=user_id)
        .order_by(GitHubProject.stars.desc())
        .all()
    )

    # Fetch GitHub user stats (followers, following, public_repos) — single cheap call
    gh_stats = {}
    if user.github_token and user.github_username:
        try:
            res = requests.get(
                f"{GITHUB_API}/users/{user.github_username}",
                headers=_gh_headers(user.github_token),
                timeout=5,
            )
            if res.status_code == 200:
                u = res.json()
                gh_stats = {
                    "followers":    u.get("followers", 0),
                    "following":    u.get("following", 0),
                    "public_repos": u.get("public_repos", 0),
                }
        except Exception:
            pass

    return jsonify({
        "ok":   True,
        "data": {
            "username":    user.github_username or "",
            "avatar":      f"https://github.com/{user.github_username}.png" if user.github_username else "",
            "projects":    [p.to_dict() for p in projects],
            "synced_at":   projects[0].synced_at.isoformat() if projects else None,
            "followers":   gh_stats.get("followers", 0),
            "following":   gh_stats.get("following", 0),
            "public_repos": gh_stats.get("public_repos", len(projects)),
        },
    }), 200


@api.patch("/github/projects/<int:project_id>/bullets")
def update_project_bullets(project_id: int):
    """Let the user manually edit bullets for a project."""
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"ok": False, "error": "Not logged in"}), 401

    project = GitHubProject.query.filter_by(id=project_id, user_id=user_id).first()
    if not project:
        return jsonify({"ok": False, "error": "Project not found"}), 404

    data = request.get_json(silent=True) or {}
    bullets = data.get("bullets")
    if not isinstance(bullets, list):
        return jsonify({"ok": False, "error": "bullets must be a list"}), 400

    project.set_json("bullets", bullets)
    db.session.commit()
    return jsonify({"ok": True, "bullets": bullets}), 200


@api.get("/resumes")
def list_resumes():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"ok": False, "error": "Not logged in"}), 401
    
    resumes = (
        Resume.query
        .filter_by(user_id=user_id)
        .order_by(Resume.updated_at.desc())
        .all()
    )

    return jsonify({
        "ok": True,
        "data": [r.to_dict() for r in resumes]
    }), 200

@api.post("/resumes")
def create_resume():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"ok": False, "error": "Not logged in"}), 401

    body   = request.get_json(silent=True) or {}
    resume = Resume(
        user_id = user_id,
        title   = (body.get("title") or "Untitled Resume")[:255],
        data    = json.dumps(body.get("data", {})),
    )
    db.session.add(resume)
    db.session.commit()
    return jsonify({"ok": True, "data": resume.to_dict()}), 201

@api.get("/resumes/<int:resume_id>")
def get_resume(resume_id):
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"ok": False, "error": "Not logged in"}), 401

    resume = Resume.query.filter_by(id=resume_id, user_id=user_id).first()
    if not resume:
        return jsonify({"ok": False, "error": "Not found"}), 404

    return jsonify({"ok": True, "data": resume.to_dict()}), 200

@api.put("/resumes/<int:resume_id>")
def update_resume(resume_id):
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"ok": False, "error": "Not logged in"}), 401

    resume = Resume.query.filter_by(id=resume_id, user_id=user_id).first()
    if not resume:
        return jsonify({"ok": False, "error": "Not found"}), 404

    body = request.get_json(silent=True) or {}
    if "title" in body:
        resume.title = (body["title"] or "Untitled Resume")[:255]
    if "data" in body:
        resume.data = json.dumps(body["data"])
    resume.updated_at = __import__("datetime").datetime.utcnow()

    db.session.commit()
    return jsonify({"ok": True, "data": resume.to_dict()}), 200


@api.delete("/resumes/<int:resume_id>")
def delete_resume(resume_id):
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"ok": False, "error": "Not logged in"}), 401

    resume = Resume.query.filter_by(id=resume_id, user_id=user_id).first()
    if not resume:
        return jsonify({"ok": False, "error": "Not found"}), 404

    db.session.delete(resume)
    db.session.commit()
    return jsonify({"ok": True}), 200


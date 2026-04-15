import { useState } from "react";
import "./GitHub.css";

/* ── language color map ── */
const LANG_COLORS = {
  TypeScript:  "#3178c6",
  JavaScript:  "#f1e05a",
  Python:      "#3572A5",
  Go:          "#00add8",
  HTML:        "#e34c26",
  CSS:         "#563d7c",
  Rust:        "#dea584",
  Ruby:        "#701516",
  Java:        "#b07219",
  "C++":       "#f34b7d",
  Shell:       "#89e051",
};

const REPOS = [
  {
    id: 1,
    name: "auto-resume",
    desc: "AI-powered resume builder with GitHub integration and smart bullet suggestions.",
    lang: "TypeScript",
    stars: 128,
    forks: 23,
    topics: ["react", "ai", "resume", "typescript"],
    updated: "2 days ago",
    isOwn: true,
  },
  {
    id: 2,
    name: "react-components",
    desc: "A collection of reusable, accessible React components built with TypeScript.",
    lang: "JavaScript",
    stars: 45,
    forks: 12,
    topics: ["react", "ui", "components"],
    updated: "1 week ago",
    isOwn: true,
  },
  {
    id: 3,
    name: "portfolio",
    desc: "Personal portfolio website with animated transitions and dark theme.",
    lang: "HTML",
    stars: 12,
    forks: 4,
    topics: ["portfolio", "css", "animation"],
    updated: "2 weeks ago",
    isOwn: true,
  },
  {
    id: 4,
    name: "python-utils",
    desc: "Handy Python utilities and scripts for automating everyday developer workflows.",
    lang: "Python",
    stars: 89,
    forks: 31,
    topics: ["python", "automation", "cli"],
    updated: "3 days ago",
    isOwn: true,
  },
  {
    id: 5,
    name: "api-gateway",
    desc: "High-performance API gateway with rate limiting, auth, and load balancing.",
    lang: "Go",
    stars: 234,
    forks: 67,
    topics: ["go", "api", "microservices", "backend"],
    updated: "5 days ago",
    isOwn: true,
  },
  {
    id: 6,
    name: "ml-experiments",
    desc: "Machine learning experiments, Jupyter notebooks, and model evaluations.",
    lang: "Python",
    stars: 67,
    forks: 18,
    topics: ["machine-learning", "python", "jupyter"],
    updated: "1 month ago",
    isOwn: true,
  },
];

const STATS = [
  { value: "28",    label: "Repositories" },
  { value: "575",   label: "Total Stars"  },
  { value: "124",   label: "Followers"    },
  { value: "89",    label: "Following"    },
];

function IconSearch() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  );
}
function IconStar() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>
  );
}
function IconFork() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>
    </svg>
  );
}
function IconExternalLink() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
    </svg>
  );
}
function IconGitHub() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
    </svg>
  );
}

function RepoCard({ repo, index }) {
  const langColor = LANG_COLORS[repo.lang] || "#888";
  return (
    <div className="repoCard" style={{ "--i": index }}>
      <div className="repoCardTop">
        <div className="repoNameRow">
          <span className="repoName">{repo.name}</span>
          <span className="repoPublicBadge">Public</span>
        </div>
        <button className="repoLinkBtn" aria-label={`Open ${repo.name} on GitHub`}>
          <IconExternalLink />
        </button>
      </div>

      <p className="repoDesc">{repo.desc}</p>

      <div className="repoTopics">
        {repo.topics.map(t => (
          <span key={t} className="repoTopic">{t}</span>
        ))}
      </div>

      <div className="repoFooter">
        <div className="repoLang">
          <span className="langDot" style={{ background: langColor }} />
          <span className="langName">{repo.lang}</span>
        </div>
        <div className="repoMeta">
          <span className="repoMetaItem">
            <IconStar /> {repo.stars}
          </span>
          <span className="repoMetaItem">
            <IconFork /> {repo.forks}
          </span>
        </div>
        <span className="repoUpdated">Updated {repo.updated}</span>
      </div>
    </div>
  );
}

export default function GitHub() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filtered = REPOS.filter(r => {
    const q = search.toLowerCase();
    return (
      r.name.toLowerCase().includes(q) ||
      r.desc.toLowerCase().includes(q) ||
      r.lang.toLowerCase().includes(q)
    );
  });

  return (
    <div className="githubPage">
      {/* Header */}
      <div className="githubHeader">
        <div className="githubHeaderLeft">
          <div className="githubAvatar" aria-hidden="true">
            <IconGitHub />
          </div>
          <div>
            <h1 className="githubTitle">GitHub Projects</h1>
            <p className="githubSub">@johndoe · Connected</p>
          </div>
        </div>
        <button className="btn ghost sm">Sync Repositories</button>
      </div>

      {/* Stats */}
      <div className="ghStatsRow">
        {STATS.map((s, i) => (
          <div key={i} className="ghStat" style={{ "--i": i }}>
            <span className="ghStatVal">{s.value}</span>
            <span className="ghStatLabel">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Search + filter */}
      <div className="repoControls">
        <div className="searchWrap">
          <IconSearch />
          <input
            className="repoSearch"
            type="search"
            placeholder="Search repositories..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            aria-label="Search repositories"
          />
        </div>
        <div className="filterTabs" role="group" aria-label="Filter repositories">
          {["All", "TypeScript", "Python", "Go", "JavaScript"].map(f => (
            <button
              key={f}
              className={`filterTab${filter === f ? " active" : ""}`}
              onClick={() => {
                setFilter(f);
                setSearch(f === "All" ? "" : f);
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Repos grid */}
      <div className="repoGrid">
        {filtered.length === 0 ? (
          <div className="emptyState">
            <div className="emptyIcon"><IconGitHub /></div>
            <div className="emptyText">No repositories found</div>
            <div className="emptySub">Try a different search term</div>
          </div>
        ) : (
          filtered.map((r, i) => <RepoCard key={r.id} repo={r} index={i} />)
        )}
      </div>
    </div>
  );
}

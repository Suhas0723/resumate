import { useState, useEffect, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import "./GitHub.css";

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
  Kotlin:      "#7F52FF",
  Swift:       "#F05138",
  Dockerfile:  "#384d54",
  Vue:         "#42b883",
};

function timeAgo(isoString) {
  if (!isoString) return "";
  const days = Math.floor((Date.now() - new Date(isoString).getTime()) / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7)  return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${Math.floor(days / 7) > 1 ? "s" : ""} ago`;
  if (days < 365) return `${Math.floor(days / 30)} month${Math.floor(days / 30) > 1 ? "s" : ""} ago`;
  return `${Math.floor(days / 365)} year${Math.floor(days / 365) > 1 ? "s" : ""} ago`;
}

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
function IconRefresh({ spinning }) {
  return (
    <svg
      width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      style={spinning ? { animation: "spin 1s linear infinite" } : undefined}
    >
      <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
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
        <a
          className="repoLinkBtn"
          href={repo.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${repo.name} on GitHub`}
        >
          <IconExternalLink />
        </a>
      </div>

      {repo.bullets.length > 0 ? (
        <ul className="repoBullets">
          {repo.bullets.map((b, i) => <li key={i}>{b}</li>)}
        </ul>
      ) : (
        <p className="repoDesc">{repo.desc || <em style={{ opacity: 0.4 }}>No description</em>}</p>
      )}

      {repo.topics.length > 0 && (
        <div className="repoTopics">
          {repo.topics.slice(0, 5).map(t => (
            <span key={t} className="repoTopic">{t}</span>
          ))}
        </div>
      )}

      <div className="repoFooter">
        {repo.lang && (
          <div className="repoLang">
            <span className="langDot" style={{ background: langColor }} />
            <span className="langName">{repo.lang}</span>
          </div>
        )}
        <div className="repoMeta">
          <span className="repoMetaItem"><IconStar /> {repo.stars}</span>
          <span className="repoMetaItem"><IconFork /> {repo.forks}</span>
        </div>
        {repo.updated && (
          <span className="repoUpdated">Updated {repo.updated}</span>
        )}
      </div>
    </div>
  );
}

export default function GitHub() {
  const { user } = useOutletContext() || {};
  const [ghData, setGhData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const loadProjects = useCallback(() => {
    setLoading(true);
    fetch("http://localhost:5000/api/github/projects", { credentials: "include" })
      .then(r => r.json())
      .then(res => { if (res.ok) setGhData(res.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { loadProjects(); }, [loadProjects]);

  function handleSync() {
    setSyncing(true);
    fetch("http://localhost:5000/api/github/profile", { credentials: "include" })
      .then(r => r.json())
      .then(res => { if (res.ok) loadProjects(); })
      .catch(() => {})
      .finally(() => setSyncing(false));
  }

  const projects = ghData?.projects || [];
  const totalStars = projects.reduce((s, p) => s + (p.stars || 0), 0);

  const stats = [
    { value: ghData?.public_repos ?? projects.length, label: "Repositories" },
    { value: totalStars,                               label: "Total Stars"  },
    { value: ghData?.followers ?? 0,                   label: "Followers"    },
    { value: ghData?.following ?? 0,                   label: "Following"    },
  ];

  // Map DB projects to display shape
  const repos = projects.map(p => ({
    id:      p.url,
    name:    p.name,
    desc:    p.description,
    bullets: p.bullets || [],
    lang:    p.languages?.[0] || "",
    stars:   p.stars,
    forks:   p.forks,
    topics:  p.topics || [],
    updated: timeAgo(p.last_updated),
    url:     p.url,
  }));

  // Dynamic language tabs from actual data (top 5 langs + "All")
  const topLangs = [...new Set(repos.map(r => r.lang).filter(Boolean))].slice(0, 5);
  const filterTabs = ["All", ...topLangs];

  const filtered = repos.filter(r => {
    const q = search.toLowerCase();
    const matchesSearch = (
      r.name.toLowerCase().includes(q) ||
      (r.desc || "").toLowerCase().includes(q) ||
      r.lang.toLowerCase().includes(q)
    );
    const matchesFilter = filter === "All" || r.lang === filter;
    return matchesSearch && matchesFilter;
  });

  const username = user?.github_username || ghData?.username || "";

  return (
    <div className="githubPage">
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* Header */}
      <div className="githubHeader">
        <div className="githubHeaderLeft">
          <div className="githubAvatar" aria-hidden="true">
            <IconGitHub />
          </div>
          <div>
            <h1 className="githubTitle">GitHub Projects</h1>
            <p className="githubSub">
              {username ? `@${username} · ` : ""}
              {user?.github_connected ? "Connected" : "Not connected"}
            </p>
          </div>
        </div>
        <button className="btn ghost sm" onClick={handleSync} disabled={syncing || !user?.github_connected}>
          <IconRefresh spinning={syncing} />
          {syncing ? "Syncing…" : "Sync Repositories"}
        </button>
      </div>

      {/* Stats */}
      <div className="ghStatsRow">
        {stats.map((s, i) => (
          <div key={i} className="ghStat" style={{ "--i": i }}>
            <span className="ghStatVal">{loading ? "—" : s.value}</span>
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
          {filterTabs.map(f => (
            <button
              key={f}
              className={`filterTab${filter === f ? " active" : ""}`}
              onClick={() => { setFilter(f); setSearch(""); }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Repos grid */}
      <div className="repoGrid">
        {loading ? (
          <div className="emptyState">
            <div className="emptyText">Loading repositories…</div>
          </div>
        ) : projects.length === 0 ? (
          <div className="emptyState">
            <div className="emptyIcon"><IconGitHub /></div>
            <div className="emptyText">No repositories synced yet</div>
            <div className="emptySub">Click "Sync Repositories" to import your GitHub projects</div>
          </div>
        ) : filtered.length === 0 ? (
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

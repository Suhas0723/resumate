import { useState } from "react";
import "./Resumes.css";

function IconPlus() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  );
}
function IconDownload() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  );
}
function IconEdit() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
    </svg>
  );
}
function IconTrash() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
    </svg>
  );
}
function IconStar() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>
  );
}
function IconEye() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  );
}
function IconFile() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
    </svg>
  );
}

const ACCENTS = {
  cyan:   { header: "#22d3ee", glow: "rgba(34,211,238,.15)",  tag: "rgba(34,211,238,.1)",  tagBorder: "rgba(34,211,238,.2)",  tagColor: "rgba(34,211,238,.9)"  },
  purple: { header: "#8b5cf6", glow: "rgba(139,92,246,.15)", tag: "rgba(139,92,246,.1)", tagBorder: "rgba(139,92,246,.2)", tagColor: "rgba(167,139,250,.9)" },
  pink:   { header: "#ec4899", glow: "rgba(236,72,153,.15)",  tag: "rgba(236,72,153,.1)",  tagBorder: "rgba(236,72,153,.2)",  tagColor: "rgba(236,72,153,.9)"  },
  violet: { header: "#7c3aed", glow: "rgba(124,58,237,.15)",  tag: "rgba(124,58,237,.1)",  tagBorder: "rgba(124,58,237,.2)",  tagColor: "rgba(167,139,250,.9)" },
};

const INITIAL_RESUMES = [
  {
    id: 1,
    name: "Software Engineer Resume",
    template: "Modern",
    modified: "2 days ago",
    accent: "cyan",
    starred: true,
  },
  {
    id: 2,
    name: "Frontend Developer",
    template: "Minimal",
    modified: "1 week ago",
    accent: "purple",
    starred: false,
  },
  {
    id: 3,
    name: "Full Stack Developer v2",
    template: "Classic",
    modified: "2 weeks ago",
    accent: "pink",
    starred: false,
  },
  {
    id: 4,
    name: "Backend Engineer",
    template: "Professional",
    modified: "1 month ago",
    accent: "violet",
    starred: true,
  },
];

/* ── Resume thumbnail ── */
function Thumbnail({ accent }) {
  const a = ACCENTS[accent] || ACCENTS.cyan;
  return (
    <div className="thumbnail">
      {/* Header stripe */}
      <div className="thumbHeader" style={{ background: a.header, boxShadow: `0 4px 20px ${a.glow}` }} />
      <div className="thumbBody">
        {/* Name block */}
        <div className="thumbName" />
        <div className="thumbSubline" />
        {/* Divider */}
        <div className="thumbDivider" />
        {/* Section 1 */}
        <div className="thumbSectionHead" style={{ background: a.header, opacity: .5 }} />
        <div className="thumbLine w85" />
        <div className="thumbLine w70" />
        <div className="thumbLine w75" />
        {/* Divider */}
        <div className="thumbDivider" />
        {/* Section 2 */}
        <div className="thumbSectionHead" style={{ background: a.header, opacity: .5 }} />
        <div className="thumbBulletRow">
          <div className="thumbBullet" style={{ background: a.header, opacity: .6 }} />
          <div style={{ flex: 1 }}>
            <div className="thumbLine w80" />
            <div className="thumbLine w60" />
          </div>
        </div>
        <div className="thumbBulletRow">
          <div className="thumbBullet" style={{ background: a.header, opacity: .4 }} />
          <div style={{ flex: 1 }}>
            <div className="thumbLine w70" />
            <div className="thumbLine w55" />
          </div>
        </div>
        {/* Divider */}
        <div className="thumbDivider" />
        {/* Skills row */}
        <div className="thumbSectionHead" style={{ background: a.header, opacity: .5 }} />
        <div className="thumbTags">
          {[60, 50, 55, 45].map((w, i) => (
            <div key={i} className="thumbTag" style={{ width: `${w}%`, background: a.tag, border: `1px solid ${a.tagBorder}` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Resume card ── */
function ResumeCard({ resume, index, onDelete, onToggleStar }) {
  const a = ACCENTS[resume.accent] || ACCENTS.cyan;
  return (
    <div className="resumeCard" style={{ "--i": index }}>
      {/* Thumbnail */}
      <div className="resumeThumbWrap">
        <Thumbnail accent={resume.accent} />
        {/* Overlay on hover */}
        <div className="thumbOverlay">
          <button className="overlayBtn" aria-label="Preview resume">
            <IconEye /> Preview
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="resumeInfo">
        <div className="resumeInfoRow">
          <div className="resumeNameCol">
            <div className="resumeName">{resume.name}</div>
            <div className="resumeMeta">
              <span
                className="resumeTemplate"
                style={{ background: a.tag, borderColor: a.tagBorder, color: a.tagColor }}
              >
                {resume.template}
              </span>
              <span className="resumeModified">{resume.modified}</span>
            </div>
          </div>
          <button
            className={`starBtn${resume.starred ? " starred" : ""}`}
            aria-label={resume.starred ? "Unstar resume" : "Star resume"}
            onClick={() => onToggleStar(resume.id)}
          >
            <IconStar />
          </button>
        </div>

        <div className="resumeActions">
          <button className="actionBtn" aria-label="Download resume">
            <IconDownload /> Download
          </button>
          <button className="actionBtn" aria-label="Edit resume">
            <IconEdit /> Edit
          </button>
          <button className="actionBtn danger" aria-label="Delete resume" onClick={() => onDelete(resume.id)}>
            <IconTrash />
          </button>
        </div>
      </div>
    </div>
  );
}

const TABS = ["All", "Recent", "Starred"];

export default function Resumes() {
  const [resumes, setResumes] = useState(INITIAL_RESUMES);
  const [tab, setTab] = useState("All");

  const displayed = resumes.filter(r => {
    if (tab === "Starred") return r.starred;
    return true;
  });

  function handleDelete(id) {
    setResumes(prev => prev.filter(r => r.id !== id));
  }

  function handleToggleStar(id) {
    setResumes(prev => prev.map(r => r.id === id ? { ...r, starred: !r.starred } : r));
  }

  return (
    <div className="resumesPage">
      {/* Header */}
      <div className="resumesHeader">
        <div>
          <h1 className="resumesTitle">My Resumes</h1>
          <p className="resumesSub">
            {resumes.length} resume{resumes.length !== 1 ? "s" : ""} · ready to export
          </p>
        </div>
        <button className="btn primary">
          <IconPlus /> New Resume
        </button>
      </div>

      {/* Tabs */}
      <div className="resumeTabs" role="tablist" aria-label="Resume filter">
        {TABS.map(t => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            className={`resumeTab${tab === t ? " active" : ""}`}
            onClick={() => setTab(t)}
          >
            {t}
            {t === "Starred" && (
              <span className="tabCount">{resumes.filter(r => r.starred).length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Grid */}
      {displayed.length === 0 ? (
        <div className="emptyResumes">
          <div className="emptyResumeIcon"><IconFile /></div>
          <div className="emptyResumeText">No resumes here yet</div>
          <div className="emptyResumeSub">Create your first resume to get started</div>
          <button className="btn primary">
            <IconPlus /> New Resume
          </button>
        </div>
      ) : (
        <div className="resumeGrid">
          {displayed.map((r, i) => (
            <ResumeCard
              key={r.id}
              resume={r}
              index={i}
              onDelete={handleDelete}
              onToggleStar={handleToggleStar}
            />
          ))}

          {/* New resume card */}
          <button className="newResumeCard">
            <div className="newResumeInner">
              <div className="newResumePlus"><IconPlus /></div>
              <div className="newResumeLabel">Create new resume</div>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}

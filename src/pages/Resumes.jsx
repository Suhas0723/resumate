import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { listResumes, deleteResume } from "../api/resumes";
import ResumePreview, { normalizeResumeData } from "../components/ResumePreview";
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

const ACCENT_CYCLE = ["cyan", "purple", "pink", "violet"];

function formatRelativeDate(isoString) {
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

/* ── Scaled live resume thumbnail ── */
const SHEET_WIDTH = 794;

function ScaledPreview({ resumeData }) {
  const wrapRef = useRef(null);
  const [scale, setScale] = useState(0.3);

  useEffect(() => {
    if (!wrapRef.current) return;
    const ro = new ResizeObserver(([entry]) => {
      setScale(entry.contentRect.width / SHEET_WIDTH);
    });
    ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);

  const normalized = normalizeResumeData(resumeData);

  return (
    <div ref={wrapRef} className="scaledPreviewWrap">
      <div style={{ width: SHEET_WIDTH, transformOrigin: "top left", transform: `scale(${scale})`, pointerEvents: "none" }}>
        <ResumePreview resume={normalized} />
      </div>
    </div>
  );
}

/* ── Preview modal ── */
function PreviewModal({ resume, onClose }) {
  useEffect(() => {
    function onKey(e) { if (e.key === "Escape") onClose(); }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const normalized = normalizeResumeData(resume.data);

  return (
    <div className="previewModalOverlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="previewModalDialog" role="dialog" aria-modal="true" aria-label={`Preview: ${resume.name}`}>
        <div className="previewModalHeader">
          <span className="previewModalTitle">{resume.name}</span>
          <button className="previewModalClose" onClick={onClose} aria-label="Close preview">
            <IconX />
          </button>
        </div>
        <div className="previewModalBody">
          <div className="previewModalSheet">
            <ResumePreview resume={normalized} />
          </div>
        </div>
      </div>
    </div>
  );
}

function IconX() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  );
}

/* ── Resume card ── */
function ResumeCard({ resume, index, onDelete, onToggleStar, onEdit, onPreview }) {
  const a = ACCENTS[resume.accent] || ACCENTS.cyan;
  return (
    <div className="resumeCard" style={{ "--i": index }}>
      {/* Thumbnail */}
      <div className="resumeThumbWrap">
        <ScaledPreview resumeData={resume.data} />
        {/* Overlay on hover */}
        <div className="thumbOverlay">
          <button className="overlayBtn" aria-label="Preview resume" onClick={() => onPreview(resume)}>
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
          <button className="actionBtn" aria-label="Edit resume" onClick={() => onEdit(resume.id)}>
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
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("All");
  const [previewing, setPreviewing] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    listResumes()
      .then(res => {
        if (res.ok) {
          setResumes(
            res.data.map((r, i) => ({
              id: r.id,
              name: r.title,
              data: r.data ?? {},
              template: "Resume",
              modified: formatRelativeDate(r.updated_at),
              accent: ACCENT_CYCLE[i % ACCENT_CYCLE.length],
              starred: false,
            }))
          );
        } else {
          setError(res.error || "Failed to load resumes");
        }
      })
      .catch(() => setError("Failed to load resumes"))
      .finally(() => setLoading(false));
  }, []);

  const displayed = resumes.filter(r => {
    if (tab === "Starred") return r.starred;
    return true;
  });

  async function handleDelete(id) {
    const res = await deleteResume(id);
    if (res.ok) {
      setResumes(prev => prev.filter(r => r.id !== id));
    }
  }

  function handleToggleStar(id) {
    setResumes(prev => prev.map(r => r.id === id ? { ...r, starred: !r.starred } : r));
  }

  if (loading) return <div className="resumesPage"><p style={{ color: "var(--text-muted)", padding: "2rem" }}>Loading resumes…</p></div>;
  if (error)   return <div className="resumesPage"><p style={{ color: "#f87171", padding: "2rem" }}>{error}</p></div>;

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
        <button className="btn primary" onClick={() => navigate("/resumes/new")}>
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

      {previewing && (
        <PreviewModal resume={previewing} onClose={() => setPreviewing(null)} />
      )}

      {/* Grid */}
      {displayed.length === 0 ? (
        <div className="emptyResumes">
          <div className="emptyResumeIcon"><IconFile /></div>
          <div className="emptyResumeText">No resumes here yet</div>
          <div className="emptyResumeSub">Create your first resume to get started</div>
          <button className="btn primary" onClick={() => navigate("/resumes/new")}>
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
              onEdit={id => navigate(`/resumes/${id}`)}
              onPreview={setPreviewing}
            />
          ))}

          {/* New resume card */}
          <button className="newResumeCard" onClick={() => navigate("/resumes/new")}>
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

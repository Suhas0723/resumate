import { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { TextStyle } from "@tiptap/extension-text-style";
import { Extension } from "@tiptap/core";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "./ResumeBuilder.css";
import { useParams } from "react-router-dom";
import { fetchResume, createResume, updateResume } from "../api/resumes";
import ResumePreview from "../components/ResumePreview";

// ─── Font Size TipTap Extension ────────────────────────────────────────────
const FontSize = Extension.create({
  name: "fontSize",
  addGlobalAttributes() {
    return [{
      types: ["textStyle"],
      attributes: {
        fontSize: {
          default: null,
          parseHTML: el => el.style.fontSize || null,
          renderHTML: attrs => attrs.fontSize ? { style: `font-size: ${attrs.fontSize}` } : {},
        },
      },
    }];
  },
  addCommands() {
    return {
      setFontSize: size => ({ chain }) =>
        chain().setMark("textStyle", { fontSize: size }).run(),
      unsetFontSize: () => ({ chain }) =>
        chain().setMark("textStyle", { fontSize: null }).removeEmptyTextStyle().run(),
    };
  },
});

// ─── Debounce hook ───────────────────────────────────────────────────────────
function useDebounce(fn, delay) {
  const timer = useRef(null);
  return useCallback((...args) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => fn(...args), delay);
  }, [fn, delay]);
}

// ─── ID helper ──────────────────────────────────────────────────────────────
let _id = 0;
const uid = () => `e${++_id}_${Date.now()}`;

// ─── Icons ──────────────────────────────────────────────────────────────────
function IcoLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}
function IcoPlus() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
function IcoTrash() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}
function IcoChevron({ open }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 200ms var(--ease-out)" }}>
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
function IcoDownload() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}
function IcoGitHub() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
  );
}
function IcoSearch() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}
function IcoUser() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  );
}
function IcoX() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

// ─── GitHub Picker Modal ──────────────────────────────────────────────────────
function GitHubPickerModal({ onImport, onClose }) {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [imported, setImported] = useState(new Set());

  useEffect(() => {
    fetch("http://localhost:5000/api/github/projects", { credentials: "include" })
      .then(r => r.json())
      .then(res => { if (res.ok) setRepos(res.data?.projects || []); })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  const filtered = repos.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    (r.description || "").toLowerCase().includes(search.toLowerCase())
  );

  function handleImport(repo) {
    const bullets = repo.bullets || [];
    const desc = bullets.length > 0
      ? `<ul>${bullets.map(b => `<li>${b}</li>`).join("")}</ul>`
      : repo.description
        ? `<p>${repo.description}</p>`
        : "";
    onImport({
      id: uid(),
      name: repo.name,
      url: repo.url,
      description: desc,
    });
    setImported(prev => new Set(prev).add(repo.url));
  }

  return (
    <div className="ghPickerOverlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="ghPickerModal" role="dialog" aria-modal="true" aria-label="Import GitHub project">
        <div className="ghPickerHead">
          <div className="ghPickerTitle"><IcoGitHub /> Import from GitHub</div>
          <button type="button" className="ghPickerClose" onClick={onClose} aria-label="Close"><IcoX /></button>
        </div>

        <div className="ghPickerSearch">
          <IcoSearch />
          <input
            type="search"
            placeholder="Search repositories…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            autoFocus
          />
        </div>

        <div className="ghPickerList">
          {loading ? (
            <div className="ghPickerEmpty">Loading repositories…</div>
          ) : filtered.length === 0 ? (
            <div className="ghPickerEmpty">
              {repos.length === 0 ? "No repositories synced. Go to GitHub page to sync." : "No results."}
            </div>
          ) : (
            filtered.map(repo => (
              <div key={repo.url} className="ghPickerRow">
                <div className="ghPickerInfo">
                  <span className="ghPickerName">{repo.name}</span>
                  {repo.description && <span className="ghPickerDesc">{repo.description}</span>}
                  <div className="ghPickerMeta">
                    {repo.languages?.[0] && <span className="ghPickerLang">{repo.languages[0]}</span>}
                    {repo.stars > 0 && <span className="ghPickerStar">★ {repo.stars}</span>}
                  </div>
                </div>
                <button
                  type="button"
                  className={`ghPickerImportBtn${imported.has(repo.url) ? " done" : ""}`}
                  onClick={() => handleImport(repo)}
                  disabled={imported.has(repo.url)}
                >
                  {imported.has(repo.url) ? "Added" : "Import"}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Rich Text Editor ────────────────────────────────────────────────────────
const SIZES = [
  { label: "S", value: "10px", title: "Small" },
  { label: "M", value: "12px", title: "Normal" },
  { label: "L", value: "15px", title: "Large" },
  { label: "XL", value: "19px", title: "X-Large" },
];

function RichEditor({ content = "", onChange, placeholder = "Type here...", minHeight = 80 }) {
  const editor = useEditor({
    extensions: [StarterKit, Underline, TextStyle, FontSize],
    content,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class: "tiptapContent",
        style: `min-height: ${minHeight}px`,
        "data-placeholder": placeholder,
      },
    },
  });

  if (!editor) return <div className="richSkeleton" style={{ minHeight }} />;

  return (
    <div className="richEditor">
      <div className="richBar" onMouseDown={e => e.preventDefault()}>
        <button
          type="button"
          className={`rBtn bold${editor.isActive("bold") ? " on" : ""}`}
          onClick={() => editor.chain().focus().toggleBold().run()}
          title="Bold (Ctrl+B)"
        >B</button>
        <button
          type="button"
          className={`rBtn italic${editor.isActive("italic") ? " on" : ""}`}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          title="Italic (Ctrl+I)"
        >I</button>
        <button
          type="button"
          className={`rBtn underline${editor.isActive("underline") ? " on" : ""}`}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          title="Underline (Ctrl+U)"
        >U</button>
        <span className="rDivider" />
        <button
          type="button"
          className={`rBtn${editor.isActive("bulletList") ? " on" : ""}`}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          title="Bullet list"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="9" y1="6" x2="20" y2="6" /><line x1="9" y1="12" x2="20" y2="12" /><line x1="9" y1="18" x2="20" y2="18" />
            <circle cx="4" cy="6" r="1.5" fill="currentColor" stroke="none" />
            <circle cx="4" cy="12" r="1.5" fill="currentColor" stroke="none" />
            <circle cx="4" cy="18" r="1.5" fill="currentColor" stroke="none" />
          </svg>
        </button>
        <span className="rDivider" />
        {SIZES.map(s => (
          <button
            key={s.value}
            type="button"
            className="rBtn rSize"
            onClick={() => editor.chain().focus().setFontSize(s.value).run()}
            title={s.title}
          >{s.label}</button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}

// ─── Collapsible Section ─────────────────────────────────────────────────────
function Section({ title, badge, children, open, onToggle }) {
  return (
    <div className={`edSection${open ? " open" : ""}`}>
      <button
        type="button"
        className="edSectionHead"
        onClick={onToggle}
        aria-expanded={open}
      >
        <span className="edSectionTitle">{title}</span>
        {badge != null && badge > 0 && <span className="edBadge">{badge}</span>}
        <IcoChevron open={open} />
      </button>
      <div className={`edSectionBody${open ? " open" : ""}`}>
        <div className="edSectionBodyInner">{children}</div>
      </div>
    </div>
  );
}

// ─── Form primitives ─────────────────────────────────────────────────────────
function Field({ label, half, children }) {
  return (
    <div className={`fField${half ? " half" : ""}`}>
      <label className="fLabel">{label}</label>
      {children}
    </div>
  );
}

function FInput({ value, onChange, placeholder, type = "text" }) {
  return (
    <input
      className="fInput"
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={e => onChange(e.target.value)}
    />
  );
}

// ─── Entry Cards ─────────────────────────────────────────────────────────────
function ExpEntry({ entry, onChange, onDelete }) {
  return (
    <div className="entryCard">
      <div className="entryTop">
        <span className="entryLabel">{entry.company || entry.title || "New Entry"}</span>
        <button type="button" className="entryDelete" onClick={onDelete} title="Remove"><IcoTrash /></button>
      </div>
      <div className="fRow">
        <Field label="Company" half><FInput value={entry.company} onChange={v => onChange({ ...entry, company: v })} placeholder="Company name" /></Field>
        <Field label="Job Title" half><FInput value={entry.title} onChange={v => onChange({ ...entry, title: v })} placeholder="Software Engineer" /></Field>
      </div>
      <div className="fRow">
        <Field label="Start Date" half><FInput value={entry.startDate} onChange={v => onChange({ ...entry, startDate: v })} placeholder="Jan 2022" /></Field>
        <Field label="End Date" half><FInput value={entry.endDate} onChange={v => onChange({ ...entry, endDate: v })} placeholder="Present" /></Field>
      </div>
      <Field label="Location"><FInput value={entry.location} onChange={v => onChange({ ...entry, location: v })} placeholder="New York, NY" /></Field>
      <Field label="Description">
        <RichEditor content={entry.description} onChange={v => onChange({ ...entry, description: v })} placeholder="Responsibilities and achievements..." minHeight={80} />
      </Field>
    </div>
  );
}

function EduEntry({ entry, onChange, onDelete }) {
  return (
    <div className="entryCard">
      <div className="entryTop">
        <span className="entryLabel">{entry.school || "New Entry"}</span>
        <button type="button" className="entryDelete" onClick={onDelete} title="Remove"><IcoTrash /></button>
      </div>
      <div className="fRow">
        <Field label="School / University" half><FInput value={entry.school} onChange={v => onChange({ ...entry, school: v })} placeholder="Stanford University" /></Field>
        <Field label="Degree" half><FInput value={entry.degree} onChange={v => onChange({ ...entry, degree: v })} placeholder="B.S., M.S., Ph.D." /></Field>
      </div>
      <div className="fRow">
        <Field label="Field of Study" half><FInput value={entry.field} onChange={v => onChange({ ...entry, field: v })} placeholder="Computer Science" /></Field>
        <Field label="GPA" half><FInput value={entry.gpa} onChange={v => onChange({ ...entry, gpa: v })} placeholder="3.9 / 4.0" /></Field>
      </div>
      <div className="fRow">
        <Field label="Start Date" half><FInput value={entry.startDate} onChange={v => onChange({ ...entry, startDate: v })} placeholder="Sep 2018" /></Field>
        <Field label="End Date" half><FInput value={entry.endDate} onChange={v => onChange({ ...entry, endDate: v })} placeholder="May 2022" /></Field>
      </div>
      <Field label="Additional Info">
        <RichEditor content={entry.description} onChange={v => onChange({ ...entry, description: v })} placeholder="Honors, relevant coursework, activities..." minHeight={60} />
      </Field>
    </div>
  );
}

function SkillEntry({ entry, onChange, onDelete }) {
  return (
    <div className="entryCard skillCard">
      <div className="entryTop">
        <span className="entryLabel">{entry.category || "Skills"}</span>
        <button type="button" className="entryDelete" onClick={onDelete} title="Remove"><IcoTrash /></button>
      </div>
      <div className="fRow">
        <Field label="Category" half><FInput value={entry.category} onChange={v => onChange({ ...entry, category: v })} placeholder="Technical Skills" /></Field>
      </div>
      <Field label="Skills (comma-separated)">
        <textarea
          className="fInput fTextarea"
          value={entry.items}
          onChange={e => onChange({ ...entry, items: e.target.value })}
          placeholder="React, TypeScript, Node.js, Python, AWS..."
          rows={2}
        />
      </Field>
    </div>
  );
}

function ProjEntry({ entry, onChange, onDelete }) {
  return (
    <div className="entryCard">
      <div className="entryTop">
        <span className="entryLabel">{entry.name || "New Project"}</span>
        <button type="button" className="entryDelete" onClick={onDelete} title="Remove"><IcoTrash /></button>
      </div>
      <div className="fRow">
        <Field label="Project Name" half><FInput value={entry.name} onChange={v => onChange({ ...entry, name: v })} placeholder="My Project" /></Field>
        <Field label="URL / Link" half><FInput value={entry.url} onChange={v => onChange({ ...entry, url: v })} placeholder="github.com/user/project" /></Field>
      </div>
      <Field label="Description">
        <RichEditor content={entry.description} onChange={v => onChange({ ...entry, description: v })} placeholder="What you built, technologies used, impact..." minHeight={70} />
      </Field>
    </div>
  );
}

function CustomEntry({ section, onChange, onDelete }) {
  return (
    <div className="entryCard customCard">
      <div className="entryTop">
        <FInput value={section.title} onChange={v => onChange({ ...section, title: v })} placeholder="Section Title" />
        <button type="button" className="entryDelete" onClick={onDelete} title="Remove section"><IcoTrash /></button>
      </div>
      <RichEditor content={section.content} onChange={v => onChange({ ...section, content: v })} placeholder="Add content for this section..." minHeight={80} />
    </div>
  );
}

// ResumePreview is imported from ../components/ResumePreview

// ─── Blank entry factories ────────────────────────────────────────────────────
const blankExp = () => ({ id: uid(), company: "", title: "", location: "", startDate: "", endDate: "", description: "" });
const blankEdu = () => ({ id: uid(), school: "", degree: "", field: "", startDate: "", endDate: "", gpa: "", description: "" });
const blankSkill = () => ({ id: uid(), category: "Technical Skills", items: "" });
const blankProj = () => ({ id: uid(), name: "", url: "", description: "" });
const blankCustom = () => ({ id: uid(), title: "Custom Section", content: "" });

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ResumeBuilder() {
  const previewRef = useRef(null);
  const [resumeTitle, setResumeTitle] = useState("Untitled Resume");
  const [exporting, setExporting] = useState(false);
  const [openSection, setOpenSection] = useState("Personal Info");
  const toggle = sectionId => setOpenSection(prev => prev === sectionId ? null : sectionId);
  const [showGhPicker, setShowGhPicker] = useState(false);
  const [autofilling, setAutofilling] = useState(false);

  async function autofillFromProfile() {
    setAutofilling(true);
    try {
      const res = await fetch("http://localhost:5000/api/user/me", { credentials: "include" });
      const json = await res.json();
      if (!json.ok) return;
      const u = json.data;
      const name = [u.first_name, u.last_name].filter(Boolean).join(" ");
      const location = [u.city, u.state].filter(Boolean).join(", ");
      setInfo(p => ({
        ...p,
        ...(name     ? { name }     : {}),
        ...(u.email  ? { email: u.email }  : {}),
        ...(u.phone  ? { phone: u.phone }  : {}),
        ...(location ? { location } : {}),
      }));
    } finally {
      setAutofilling(false);
    }
  }

  // ── Resume state ────────────────────────────────────────────────────────────
  const [info, setInfo] = useState({
    name: "", jobTitle: "", email: "", phone: "", location: "", website: "", linkedin: "",
  });
  const [summary, setSummary] = useState("");
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [custom, setCustom] = useState([]);

  // ── Save state ──────────────────────────────────────────────────────────────
  const [resumeId, setResumeId] = useState(null);
  const [saveStatus, setSaveStatus] = useState("idle"); // "idle"|"saving"|"saved"|"error"
  // Guard against saving before the initial load has finished populating state
  const isLoaded = useRef(false);

  const resume = { info, summary, experience, education, skills, projects, custom };

  // ── Load existing resume from URL param ─────────────────────────────────────
  const { id } = useParams();

  useEffect(() => {
    if (!id) {
      // New resume — nothing to load, mark as ready to auto-save immediately
      isLoaded.current = true;
      return;
    }
    fetchResume(id).then(json => {
      if (!json.ok) return;
      const { title, data } = json.data;
      setResumeId(Number(id));
      setResumeTitle(title);
      setInfo(data.info         ?? { name: "", jobTitle: "", email: "", phone: "", location: "", website: "", linkedin: "" });
      setSummary(data.summary   ?? "");
      setExperience(data.experience ?? []);
      setEducation(data.education   ?? []);
      setSkills(data.skills         ?? []);
      setProjects(data.projects     ?? []);
      setCustom(data.custom         ?? []);
      // Mark loaded AFTER state is set so the auto-save effect doesn't fire
      // on the initial population
      setTimeout(() => { isLoaded.current = true; }, 100);
    });
  }, [id]);

  // ── Auto-save logic ─────────────────────────────────────────────────────────
  const doSave = useCallback(async (currentTitle, currentData, currentId) => {
    if (!isLoaded.current) return;
    setSaveStatus("saving");
    try {
      const json = currentId
        ? await updateResume(currentId, currentTitle, currentData)
        : await createResume(currentTitle, currentData);

      if (json.ok) {
        if (!currentId) setResumeId(json.data.id);
        setSaveStatus("saved");
      } else {
        setSaveStatus("error");
      }
    } catch {
      setSaveStatus("error");
    }
  }, []);

  const debouncedSave = useDebounce(
    (title, data, rid) => doSave(title, data, rid),
    1500
  );

  // Trigger auto-save whenever any resume content changes
  useEffect(() => {
    debouncedSave(resumeTitle, resume, resumeId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [info, summary, experience, education, skills, projects, custom, resumeTitle]);

  // ── Helpers ─────────────────────────────────────────────────────────────────
  function updateEntry(setter, entryId, next) {
    setter(prev => prev.map(e => e.id === entryId ? next : e));
  }
  function removeEntry(setter, entryId) {
    setter(prev => prev.filter(e => e.id !== entryId));
  }

  // ── PDF export ──────────────────────────────────────────────────────────────
  async function exportPDF() {
    if (!previewRef.current || exporting) return;
    setExporting(true);
    try {
      await document.fonts.ready;
      const el = previewRef.current;
      const canvas = await html2canvas(el, {
        scale: 1.5,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
      });
      const imgData = canvas.toDataURL("image/jpeg", 0.82);
      const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const imgW = pageW;
      const imgH = (canvas.height / canvas.width) * imgW;
      const totalPages = Math.ceil(imgH / pageH);

      for (let i = 0; i < totalPages; i++) {
        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, "JPEG", 0, -(i * pageH), imgW, imgH);
      }
      pdf.save(`${resumeTitle || "resume"}.pdf`);
    } finally {
      setExporting(false);
    }
  }

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="builderPage">
      {/* ── Top Bar ── */}
      <header className="builderBar">
        <div className="builderBarLeft">
          <Link to="/resumes" className="backLink">
            <IcoLeft />
            <span>Resumes</span>
          </Link>
          <span className="barSep" />
          <input
            className="titleInput"
            value={resumeTitle}
            onChange={e => setResumeTitle(e.target.value)}
            placeholder="Resume title"
            aria-label="Resume title"
          />
        </div>
        <div className="builderBarRight">
          {/* Save status indicator */}
          <span className={`saveStatus ${saveStatus}`}>
            {saveStatus === "saving" && "Saving…"}
            {saveStatus === "saved"  && "✓ Saved"}
            {saveStatus === "error"  && "Save failed"}
          </span>
          <button className="btn primary" onClick={exportPDF} disabled={exporting}>
            {exporting
              ? <span className="spinRing" aria-hidden="true" />
              : <IcoDownload />}
            {exporting ? "Exporting…" : "Export PDF"}
          </button>
        </div>
      </header>

      {/* ── Split layout ── */}
      <div className="builderSplit">
        <aside className="editorCol">
          <div className="editorScroll">

            <Section title="Personal Info" open={openSection === "Personal Info"} onToggle={() => toggle("Personal Info")}>
              <button
                type="button"
                className="autofillBtn"
                onClick={autofillFromProfile}
                disabled={autofilling}
                title="Fill name, email, phone, and location from your profile"
              >
                <IcoUser />
                {autofilling ? "Filling…" : "Autofill from Profile"}
              </button>
              <div className="fRow">
                <Field label="Full Name" half><FInput value={info.name} onChange={v => setInfo(p => ({ ...p, name: v }))} placeholder="Jane Doe" /></Field>
                <Field label="Professional Title" half><FInput value={info.jobTitle} onChange={v => setInfo(p => ({ ...p, jobTitle: v }))} placeholder="Software Engineer" /></Field>
              </div>
              <div className="fRow">
                <Field label="Email" half><FInput value={info.email} onChange={v => setInfo(p => ({ ...p, email: v }))} placeholder="jane@example.com" type="email" /></Field>
                <Field label="Phone" half><FInput value={info.phone} onChange={v => setInfo(p => ({ ...p, phone: v }))} placeholder="(555) 000-0000" /></Field>
              </div>
              <div className="fRow">
                <Field label="Location" half><FInput value={info.location} onChange={v => setInfo(p => ({ ...p, location: v }))} placeholder="San Francisco, CA" /></Field>
                <Field label="Website" half><FInput value={info.website} onChange={v => setInfo(p => ({ ...p, website: v }))} placeholder="yoursite.com" /></Field>
              </div>
              <Field label="LinkedIn">
                <FInput value={info.linkedin} onChange={v => setInfo(p => ({ ...p, linkedin: v }))} placeholder="linkedin.com/in/janedoe" />
              </Field>
            </Section>

            <Section title="Professional Summary" open={openSection === "Professional Summary"} onToggle={() => toggle("Professional Summary")}>
              <RichEditor content={summary} onChange={setSummary} placeholder="Brief overview of your experience and goals..." minHeight={90} />
            </Section>

            <Section title="Work Experience" badge={experience.length} open={openSection === "Work Experience"} onToggle={() => toggle("Work Experience")}>
              {experience.map(exp => (
                <ExpEntry
                  key={exp.id}
                  entry={exp}
                  onChange={v => updateEntry(setExperience, exp.id, v)}
                  onDelete={() => removeEntry(setExperience, exp.id)}
                />
              ))}
              <button type="button" className="addBtn" onClick={() => setExperience(p => [...p, blankExp()])}>
                <IcoPlus /> Add Work Experience
              </button>
            </Section>

            <Section title="Education" badge={education.length} open={openSection === "Education"} onToggle={() => toggle("Education")}>
              {education.map(edu => (
                <EduEntry
                  key={edu.id}
                  entry={edu}
                  onChange={v => updateEntry(setEducation, edu.id, v)}
                  onDelete={() => removeEntry(setEducation, edu.id)}
                />
              ))}
              <button type="button" className="addBtn" onClick={() => setEducation(p => [...p, blankEdu()])}>
                <IcoPlus /> Add Education
              </button>
            </Section>

            <Section title="Skills" badge={skills.length} open={openSection === "Skills"} onToggle={() => toggle("Skills")}>
              {skills.map(sk => (
                <SkillEntry
                  key={sk.id}
                  entry={sk}
                  onChange={v => updateEntry(setSkills, sk.id, v)}
                  onDelete={() => removeEntry(setSkills, sk.id)}
                />
              ))}
              <button type="button" className="addBtn" onClick={() => setSkills(p => [...p, blankSkill()])}>
                <IcoPlus /> Add Skill Category
              </button>
            </Section>

            <Section title="Projects" badge={projects.length} open={openSection === "Projects"} onToggle={() => toggle("Projects")}>
              {projects.map(proj => (
                <ProjEntry
                  key={proj.id}
                  entry={proj}
                  onChange={v => updateEntry(setProjects, proj.id, v)}
                  onDelete={() => removeEntry(setProjects, proj.id)}
                />
              ))}
              <div className="addBtnRow">
                <button type="button" className="addBtn" onClick={() => setProjects(p => [...p, blankProj()])}>
                  <IcoPlus /> Add Manually
                </button>
                <button type="button" className="addBtn ghImportBtn" onClick={() => setShowGhPicker(true)}>
                  <IcoGitHub /> Import from GitHub
                </button>
              </div>
            </Section>

            {custom.map(cs => (
              <Section key={cs.id} title={cs.title || "Custom Section"} open={openSection === cs.id} onToggle={() => toggle(cs.id)}>
                <CustomEntry
                  section={cs}
                  onChange={v => updateEntry(setCustom, cs.id, v)}
                  onDelete={() => removeEntry(setCustom, cs.id)}
                />
              </Section>
            ))}

            <button type="button" className="addSectionBtn" onClick={() => setCustom(p => [...p, blankCustom()])}>
              <IcoPlus /> Add Custom Section
            </button>
          </div>
        </aside>

        <div className="previewCol">
          <div className="previewInner">
            <div className="previewTag">Live Preview</div>
            <div className="previewScrollArea">
              <ResumePreview resume={resume} previewRef={previewRef} />
            </div>
          </div>
        </div>
      </div>

      {showGhPicker && (
        <GitHubPickerModal
          onImport={proj => setProjects(p => [...p, proj])}
          onClose={() => setShowGhPicker(false)}
        />
      )}
    </div>
  );
}
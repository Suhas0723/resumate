import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import "./Profile.css";

function IconMapPin() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
    </svg>
  );
}
function IconMail() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
    </svg>
  );
}
function IconPhone() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.44 2 2 0 0 1 3.59 1.27h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.91a16 16 0 0 0 6 6l1-1.06a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 21.73 16z"/>
    </svg>
  );
}
function IconGitHub() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
    </svg>
  );
}
function IconEdit() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
    </svg>
  );
}
function IconX() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  );
}

const SKILL_COLORS = {
  JavaScript: "yellow", TypeScript: "blue", Python: "yellow",
  Go: "teal", Rust: "orange", Ruby: "red", Java: "orange",
  "C++": "pink", HTML: "orange", CSS: "purple", Shell: "green",
  Dockerfile: "cyan", Vue: "green", Kotlin: "purple", Swift: "orange",
};

function getInitials(user) {
  const f = user?.first_name?.[0] || "";
  const l = user?.last_name?.[0] || "";
  if (f || l) return (f + l).toUpperCase();
  return user?.email?.[0]?.toUpperCase() || "?";
}

function getLocation(user) {
  return [user?.city, user?.state].filter(Boolean).join(", ");
}

function formatMemberSince(isoString) {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

// ── Edit Profile Modal ──────────────────────────────────────────────────────
function EditProfileModal({ user, onSave, onClose }) {
  const [form, setForm] = useState({
    first_name:  user?.first_name  || "",
    last_name:   user?.last_name   || "",
    email:       user?.email       || "",
    phone:       user?.phone       || "",
    street:      user?.street      || "",
    city:        user?.city        || "",
    state:       user?.state       || "",
    postal_code: user?.postal_code || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState("");

  function set(field) {
    return e => setForm(p => ({ ...p, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("http://localhost:5000/api/user/me", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(json.error || "Failed to save.");
      } else {
        onSave(json.data);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="editModalOverlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="editModal" role="dialog" aria-modal="true" aria-label="Edit profile">
        <div className="editModalHead">
          <span className="editModalTitle">Edit Profile</span>
          <button type="button" className="editModalClose" onClick={onClose} aria-label="Close"><IconX /></button>
        </div>

        <form className="editModalForm" onSubmit={handleSubmit}>
          <div className="editSection">
            <div className="editSectionLabel">Personal</div>
            <div className="editRow">
              <div className="editField">
                <label className="editLabel">First Name</label>
                <input className="editInput" value={form.first_name} onChange={set("first_name")} placeholder="Jane" />
              </div>
              <div className="editField">
                <label className="editLabel">Last Name</label>
                <input className="editInput" value={form.last_name} onChange={set("last_name")} placeholder="Doe" />
              </div>
            </div>
            <div className="editRow">
              <div className="editField">
                <label className="editLabel">Email</label>
                <input className="editInput" type="email" value={form.email} onChange={set("email")} placeholder="jane@example.com" />
              </div>
              <div className="editField">
                <label className="editLabel">Phone</label>
                <input className="editInput" type="tel" value={form.phone} onChange={set("phone")} placeholder="(555) 000-0000" />
              </div>
            </div>
          </div>

          <div className="editSection">
            <div className="editSectionLabel">Address</div>
            <div className="editField fullWidth">
              <label className="editLabel">Street</label>
              <input className="editInput" value={form.street} onChange={set("street")} placeholder="123 Main St" />
            </div>
            <div className="editRow">
              <div className="editField">
                <label className="editLabel">City</label>
                <input className="editInput" value={form.city} onChange={set("city")} placeholder="San Francisco" />
              </div>
              <div className="editField">
                <label className="editLabel">State</label>
                <input className="editInput" value={form.state} onChange={set("state")} placeholder="CA" />
              </div>
            </div>
            <div className="editField halfWidth">
              <label className="editLabel">Postal Code</label>
              <input className="editInput" value={form.postal_code} onChange={set("postal_code")} placeholder="94102" />
            </div>
          </div>

          {error && <div className="editError">{error}</div>}

          <div className="editModalFooter">
            <button type="button" className="btn ghost sm" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="btn primary sm" disabled={saving}>
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Profile() {
  const { user, mutateUser } = useOutletContext() || {};
  const [ghData, setGhData] = useState(null);
  const [showEdit, setShowEdit] = useState(false);

  useEffect(() => {
    fetch("http://localhost:5000/api/github/projects", { credentials: "include" })
      .then(r => r.json())
      .then(res => { if (res.ok) setGhData(res.data); })
      .catch(() => {});
  }, []);

  const projects = ghData?.projects || [];
  const totalStars = projects.reduce((s, p) => s + (p.stars || 0), 0);

  const langCounts = {};
  projects.forEach(p => {
    (p.languages || []).forEach(lang => {
      langCounts[lang] = (langCounts[lang] || 0) + 1;
    });
  });
  const skills = Object.entries(langCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => ({ name, color: SKILL_COLORS[name] || "cyan" }));

  const stats = [
    { value: String(projects.length),                                    label: "Synced Repos"  },
    { value: String(totalStars),                                          label: "Total Stars"   },
    { value: ghData?.public_repos != null ? String(ghData.public_repos) : "—", label: "Public Repos"  },
    { value: ghData?.followers    != null ? String(ghData.followers)    : "—", label: "Followers"     },
  ];

  const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.email || "—";
  const location = getLocation(user);

  function handleSave(updatedUser) {
    mutateUser?.(updatedUser);
    setShowEdit(false);
  }

  return (
    <div className="profilePage">
      <div className="profileHeaderBar">
        <h1 className="profilePageTitle">My Profile</h1>
        <button className="btn primary sm" onClick={() => setShowEdit(true)}>
          <IconEdit /> Edit Profile
        </button>
      </div>

      <div className="profileLayout">
        {/* Left column */}
        <div className="profileLeft">
          <div className="profileCard avatarCard">
            <div className="avatarWrap">
              <div className="avatarRing" aria-hidden="true" />
              <div className="avatar" aria-label="User avatar">{getInitials(user)}</div>
            </div>
            <div className="profileName">{fullName}</div>
            {user?.github_username && (
              <div className="profileTitle">@{user.github_username}</div>
            )}
            <div className="profileMeta">
              {location && (
                <div className="metaRow">
                  <IconMapPin /><span>{location}</span>
                </div>
              )}
              <div className="metaRow">
                <IconMail /><span>{user?.email || "—"}</span>
              </div>
              {user?.phone && (
                <div className="metaRow">
                  <IconPhone /><span>{user.phone}</span>
                </div>
              )}
              {user?.github_username && (
                <div className="metaRow">
                  <IconGitHub /><span>github.com/{user.github_username}</span>
                </div>
              )}
            </div>
          </div>

          {skills.length > 0 && (
            <div className="profileCard">
              <div className="cardTitle">Skills</div>
              <div className="skillsGrid">
                {skills.map(s => (
                  <span key={s.name} className={`skillTag skill-${s.color}`}>{s.name}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="profileRight">
          <div className="statsGrid">
            {stats.map((s, i) => (
              <div key={i} className="statCard" style={{ "--i": i }}>
                <div className="statVal">{s.value}</div>
                <div className="statLabel">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="profileCard infoCard">
            <div className="cardTitle">Account Details</div>
            <div className="infoGrid">
              <div className="infoRow">
                <span className="infoLabel">Full name</span>
                <span className="infoValue">{fullName}</span>
              </div>
              <div className="infoRow">
                <span className="infoLabel">Email</span>
                <span className="infoValue">{user?.email || "—"}</span>
              </div>
              {user?.phone && (
                <div className="infoRow">
                  <span className="infoLabel">Phone</span>
                  <span className="infoValue">{user.phone}</span>
                </div>
              )}
              {(user?.street || user?.city || user?.state) && (
                <div className="infoRow">
                  <span className="infoLabel">Address</span>
                  <span className="infoValue">
                    {[user?.street, user?.city, user?.state, user?.postal_code].filter(Boolean).join(", ")}
                  </span>
                </div>
              )}
              <div className="infoRow">
                <span className="infoLabel">GitHub</span>
                <span className="infoValue">
                  {user?.github_connected ? (
                    <><span className="connectedDot" /> Connected</>
                  ) : (
                    "Not connected"
                  )}
                </span>
              </div>
              <div className="infoRow">
                <span className="infoLabel">Plan</span>
                <span className="infoValue">
                  <span className="planBadge">Free</span>
                </span>
              </div>
              <div className="infoRow">
                <span className="infoLabel">Member since</span>
                <span className="infoValue">{formatMemberSince(user?.created_at)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showEdit && (
        <EditProfileModal
          user={user}
          onSave={handleSave}
          onClose={() => setShowEdit(false)}
        />
      )}
    </div>
  );
}

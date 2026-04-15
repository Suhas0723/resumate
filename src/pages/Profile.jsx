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
function IconGlobe() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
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

const SKILLS = [
  { name: "React",       color: "cyan"   },
  { name: "TypeScript",  color: "blue"   },
  { name: "Node.js",     color: "green"  },
  { name: "Python",      color: "yellow" },
  { name: "PostgreSQL",  color: "purple" },
  { name: "Docker",      color: "cyan"   },
  { name: "Go",          color: "teal"   },
  { name: "GraphQL",     color: "pink"   },
  { name: "AWS",         color: "orange" },
  { name: "Redis",       color: "red"    },
];

const STATS = [
  { value: "4",    label: "Resumes Created" },
  { value: "28",   label: "GitHub Repos"    },
  { value: "1.2k", label: "Profile Views"   },
  { value: "95%",  label: "ATS Pass Rate"   },
];

const ACTIVITY = [
  { action: "Created",  item: "Software Engineer Resume",  time: "2 days ago"   },
  { action: "Updated",  item: "Frontend Developer Resume", time: "5 days ago"   },
  { action: "Exported", item: "Full Stack Developer v2",   time: "1 week ago"   },
  { action: "Synced",   item: "GitHub repositories",       time: "2 weeks ago"  },
];

export default function Profile() {
  return (
    <div className="profilePage">
      {/* Header */}
      <div className="profileHeaderBar">
        <h1 className="profilePageTitle">My Profile</h1>
        <button className="btn primary sm">
          <IconEdit /> Edit Profile
        </button>
      </div>

      <div className="profileLayout">
        {/* Left column */}
        <div className="profileLeft">
          {/* Avatar card */}
          <div className="profileCard avatarCard">
            <div className="avatarWrap">
              <div className="avatarRing" aria-hidden="true" />
              <div className="avatar" aria-label="User avatar">JD</div>
            </div>
            <div className="profileName">John Doe</div>
            <div className="profileTitle">Full Stack Developer</div>
            <p className="profileBio">
              Building things for the web. Passionate about developer tools,
              open source, and clean UI. Open to new opportunities.
            </p>
            <div className="profileMeta">
              <div className="metaRow">
                <IconMapPin /><span>San Francisco, CA</span>
              </div>
              <div className="metaRow">
                <IconMail /><span>john@example.com</span>
              </div>
              <div className="metaRow">
                <IconGlobe /><span>johndoe.dev</span>
              </div>
              <div className="metaRow">
                <IconGitHub /><span>github.com/johndoe</span>
              </div>
            </div>
          </div>

          {/* Skills card */}
          <div className="profileCard">
            <div className="cardTitle">Skills</div>
            <div className="skillsGrid">
              {SKILLS.map(s => (
                <span key={s.name} className={`skillTag skill-${s.color}`}>{s.name}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="profileRight">
          {/* Stats */}
          <div className="statsGrid">
            {STATS.map((s, i) => (
              <div key={i} className="statCard" style={{ "--i": i }}>
                <div className="statVal">{s.value}</div>
                <div className="statLabel">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Recent activity */}
          <div className="profileCard activityCard">
            <div className="cardTitle">Recent Activity</div>
            <div className="activityList">
              {ACTIVITY.map((a, i) => (
                <div key={i} className="activityItem" style={{ "--i": i }}>
                  <div className="activityDot" aria-hidden="true" />
                  <div className="activityBody">
                    <span className="activityAction">{a.action}</span>
                    {" "}
                    <span className="activityItem_name">{a.item}</span>
                  </div>
                  <div className="activityTime">{a.time}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Account info card */}
          <div className="profileCard infoCard">
            <div className="cardTitle">Account Details</div>
            <div className="infoGrid">
              <div className="infoRow">
                <span className="infoLabel">Full name</span>
                <span className="infoValue">John Doe</span>
              </div>
              <div className="infoRow">
                <span className="infoLabel">Email</span>
                <span className="infoValue">john@example.com</span>
              </div>
              <div className="infoRow">
                <span className="infoLabel">GitHub</span>
                <span className="infoValue connected">
                  <span className="connectedDot" />
                  Connected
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
                <span className="infoValue">April 2026</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

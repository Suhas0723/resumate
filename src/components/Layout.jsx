import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { useUser } from "../hooks/useUser";
import "./Layout.css";

function IconResumes() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
    </svg>
  );
}
function IconGitHub() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
    </svg>
  );
}
function IconUser() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  );
}
function IconLogout() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  );
}

const NAV = [
  { to: "/resumes", label: "Resumes",   icon: <IconResumes /> },
  { to: "/github",  label: "GitHub",    icon: <IconGitHub /> },
  { to: "/profile", label: "Profile",   icon: <IconUser /> },
];

function getInitials(user) {
  const f = user?.first_name?.[0] || "";
  const l = user?.last_name?.[0] || "";
  if (f || l) return (f + l).toUpperCase();
  return user?.email?.[0]?.toUpperCase() || "?";
}

function getDisplayName(user) {
  const name = [user?.first_name, user?.last_name].filter(Boolean).join(" ");
  return name || user?.email || "";
}

export default function Layout() {
  const { user, loading, mutateUser } = useUser();
  const navigate = useNavigate();

  async function handleLogout() {
    await fetch("http://localhost:5000/api/auth/logout", {
      method: "POST",
      credentials: "include",
    }).catch(() => {});
    navigate("/auth", { replace: true });
  }

  return (
    <div className="layout">
      {/* Background shared with app pages */}
      <div className="layoutAurora" aria-hidden="true">
        <div className="lBlob lb1" />
        <div className="lBlob lb2" />
      </div>
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sideTop">
          <Link to="/" className="sBrand">
            <div className="brandMark" />
            <span className="sBrandName">AutoResume</span>
          </Link>

          <nav className="sideNav" aria-label="Main navigation">
            {NAV.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => "sNavItem" + (isActive ? " active" : "")}
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sideBottom">
          <div className="sUserCard">
            <div className="sAvatar" aria-hidden="true">
              {loading ? "…" : getInitials(user)}
            </div>
            <div className="sUserInfo">
              <div className="sUserName">{loading ? "" : getDisplayName(user)}</div>
              <div className="sUserEmail">{user?.email || ""}</div>
            </div>
            <button
              className="sLogout"
              title="Sign out"
              aria-label="Sign out"
              onClick={handleLogout}
            >
              <IconLogout />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="layoutMain">
        <Outlet context={{ user, mutateUser }} />
      </main>
    </div>
  );
}

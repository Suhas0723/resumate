import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Rendered at /api/auth/oauth/github — the exact callback URL registered in
 * the GitHub OAuth app.  GitHub appends ?code=xxx to this URL, and this
 * component forwards it to the Flask backend, then navigates to /dashboard.
 */
export default function GitHubCallback() {
  const navigate = useNavigate();
  const ran = useRef(false);

  useEffect(() => {
    // StrictMode double-fires effects; the ref prevents a duplicate exchange.
    if (ran.current) return;
    ran.current = true;

    const code = new URLSearchParams(window.location.search).get("code");

    if (!code) {
      navigate("/auth", { replace: true });
      return;
    }

    fetch("http://localhost:5000/api/auth/oauth/github", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ code }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) {
          navigate("/dashboard", { replace: true });
        } else {
          navigate("/auth", { replace: true });
        }
      })
      .catch(() => navigate("/auth", { replace: true }));
  }, [navigate]);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0B1020",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "rgba(234,240,255,.65)",
      fontFamily: "system-ui, sans-serif",
      fontSize: "14px",
      gap: "10px",
    }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "spin 1s linear infinite" }}>
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </svg>
      Signing you in with GitHub…
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

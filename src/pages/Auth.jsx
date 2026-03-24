import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./Auth.css";

function GoogleIcon(props) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.576 32.66 29.174 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.272 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.651-.389-3.917z" />
      <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.66 16.108 19.01 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.272 4 24 4c-7.682 0-14.35 4.327-17.694 10.691z" />
      <path fill="#4CAF50" d="M24 44c5.073 0 9.765-1.947 13.293-5.118l-6.152-5.206C29.11 35.091 26.676 36 24 36c-5.152 0-9.539-3.312-11.269-7.939l-6.522 5.025C9.504 39.556 16.227 44 24 44z" />
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a11.98 11.98 0 0 1-4.162 5.676l.003-.002 6.152 5.206C36.86 39.286 44 34 44 24c0-1.341-.138-2.651-.389-3.917z" />
    </svg>
  );
}

function GitHubIcon(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M12 .5C5.73.5.75 5.6.75 12c0 5.12 3.16 9.46 7.55 10.99.55.11.75-.24.75-.53 0-.26-.01-1.14-.02-2.07-3.07.69-3.72-1.35-3.72-1.35-.5-1.32-1.23-1.67-1.23-1.67-1.01-.71.08-.7.08-.7 1.12.08 1.7 1.18 1.7 1.18 1 .1.52 2.24 2.72 1.59.1-.74.39-1.24.71-1.53-2.45-.29-5.02-1.26-5.02-5.62 0-1.24.43-2.25 1.14-3.05-.11-.29-.49-1.45.11-3.02 0 0 .93-.3 3.05 1.16.88-.25 1.82-.37 2.76-.38.94.01 1.88.13 2.76.38 2.12-1.46 3.05-1.16 3.05-1.16.6 1.57.22 2.73.11 3.02.71.8 1.14 1.81 1.14 3.05 0 4.37-2.58 5.33-5.04 5.61.4.35.76 1.04.76 2.1 0 1.52-.01 2.75-.01 3.12 0 .29.2.65.76.53 4.39-1.53 7.55-5.87 7.55-10.99C23.25 5.6 18.27.5 12 .5Z"
      />
    </svg>
  );
}

function LinkedInIcon(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        d="M20.447 20.452H17.21v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.083V9h3.112v1.561h.044c.434-.823 1.494-1.69 3.073-1.69 3.286 0 3.894 2.164 3.894 4.977v6.604ZM5.337 7.433a1.82 1.82 0 1 1 0-3.64 1.82 1.82 0 0 1 0 3.64ZM6.956 20.452H3.719V9h3.237v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z"
      />
    </svg>
  );
}

function SocialButton({ provider, onClick }) {
  const cfg = useMemo(() => {
    switch (provider) {
      case "google":
        return { label: "Continue with Google", icon: <GoogleIcon className="socIcon" /> };
      case "github":
        return { label: "Continue with GitHub", icon: <GitHubIcon className="socIcon mono" /> };
      case "linkedin":
        return { label: "Continue with LinkedIn", icon: <LinkedInIcon className="socIcon mono" /> };
      default:
        return { label: "Continue", icon: null };
    }
  }, [provider]);

  return (
    <button type="button" className={`socBtn soc-${provider}`} onClick={onClick}>
      {cfg.icon}
      <span>{cfg.label}</span>
    </button>
  );
}

function Field({ label, type = "text", value, onChange, placeholder, right }) {
  return (
    <label className="field">
      <div className="fieldLabel">{label}</div>
      <div className="fieldWrap">
        <input
          className="fieldInput"
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
        />
        {right ? <div className="fieldRight">{right}</div> : null}
      </div>
    </label>
  );
}

export default function Auth() {
  const [mode, setMode] = useState("login"); // login | signup
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [showPw, setShowPw] = useState(false);

  function oauthStub(provider) {
    alert(`OAuth (stub): ${provider}`);
  }

async function submit(e) {
  e.preventDefault();

  if (mode === "signup") {
    if (!name.trim()) {
      alert("Please enter your full name.");
      return;
    }
    if (pw !== pw2) {
      alert("Passwords do not match.");
      return;
    }
    if (pw.length < 8) {
      alert("Password must be at least 8 characters.");
      return;
    }
  }

  const endpoint =
    mode === "login"
      ? "http://localhost:5000/api/auth/login"
      : "http://localhost:5000/api/auth/signup";

  const payload =
    mode === "login"
      ? { email, password: pw }
      : { name: name.trim(), email, password: pw };

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Something went wrong. Please try again.");
      return;
    }

    if (data.token) {
      localStorage.setItem("token", data.token);
    }

    console.log("Success:", data);
    alert(mode === "login" ? "Signed in!" : "Account created!");

  } catch (err) {
    console.error("Network error:", err);
    alert("Could not reach the server. Is the backend running?");
  }
}

  return (
    <div className="authPage">
      <div className="authBlob b1" />
      <div className="authBlob b2" />
      <div className="authBlob b3" />

      <div className="authLayout">
        <div className="authLeft">
          <div className="leftPill">
            <span className="leftDot" />
            Auto Resume
          </div>

          <h1 className="leftTitle">Build a clean, modern resume in minutes.</h1>
          <p className="leftSub">
            Sign in to continue editing, save versions, and export a one-page resume when you’re ready.
          </p>

          <div className="leftCards">
            <div className="miniInfo">
              <div className="miniInfoT">One-page templates</div>
              <div className="miniInfoD">Simple sections that look premium.</div>
            </div>
            <div className="miniInfo">
              <div className="miniInfoT">Fast edits</div>
              <div className="miniInfoD">Update bullets and reorder instantly.</div>
            </div>
            <div className="miniInfo">
              <div className="miniInfoT">ATS-friendly</div>
              <div className="miniInfoD">Clean structure, readable hierarchy.</div>
            </div>
            <div className="miniInfo">
              <div className="miniInfoT">Export-ready</div>
              <div className="miniInfoD">PDF download whenever you want.</div>
            </div>
          </div>
        </div>

        <div className="authRight">
          <div className="authCard">
            <div className="authTop">
              <div>
                <div className="authTitle">
                  {mode === "login" ? "Welcome back" : "Create your account"}
                </div>
                <div className="authHint">
                  {mode === "login" ? "Sign in to continue building." : "Start with OAuth or email."}
                </div>
              </div>
              <Link className="homeLink" to="/">
                Home
              </Link>
            </div>

            {/* Animated toggle */}
            <div className="toggle">
              <div className={`toggleIndicator ${mode}`} aria-hidden="true" />
              <button
                type="button"
                className={`toggleBtn ${mode === "login" ? "active" : ""}`}
                onClick={() => setMode("login")}
              >
                Sign in
              </button>
              <button
                type="button"
                className={`toggleBtn ${mode === "signup" ? "active" : ""}`}
                onClick={() => setMode("signup")}
              >
                Sign up
              </button>
            </div>

            <div className="socialStack">
              <SocialButton provider="google" onClick={() => oauthStub("Google")} />
              <div className="socialGrid">
              <SocialButton provider="github" onClick={() => window.location.href = "http://localhost:5000/api/auth/github"} />
                <SocialButton provider="linkedin" onClick={() => oauthStub("LinkedIn")} />
              </div>

              <div className="divider">
                <div className="hr" />
                <span>or</span>
                <div className="hr" />
              </div>
            </div>

            <form className="form" onSubmit={submit}>
              {mode === "signup" ? (
                <Field label="Full name" value={name} onChange={setName} placeholder="Jane Doe" />
              ) : null}

              <Field
                label="Email"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="you@domain.com"
              />

              <Field
                label="Password"
                type={showPw ? "text" : "password"}
                value={pw}
                onChange={setPw}
                placeholder="••••••••"
                right={
                  <button
                    type="button"
                    className="pwToggle"
                    onClick={() => setShowPw((v) => !v)}
                  >
                    {showPw ? "Hide" : "Show"}
                  </button>
                }
              />

              {mode === "signup" ? (
                <Field
                  label="Confirm password"
                  type={showPw ? "text" : "password"}
                  value={pw2}
                  onChange={setPw2}
                  placeholder="••••••••"
                />
              ) : null}

              <div className="formRow">
                <label className="check">
                  <input type="checkbox" />
                  <span>Remember me</span>
                </label>
                <button type="button" className="linkBtn">
                  Forgot password?
                </button>
              </div>

              <button type="submit" className="submitBtn">
                <span className="submitGlow" />
                <span className="submitText">{mode === "login" ? "Sign in" : "Create account"}</span>
              </button>

              <div className="legal">
                By continuing you agree to our <span>Terms</span> and <span>Privacy</span>.
              </div>
            </form>
          </div>

          <div className="authFoot">
            Tip: your OAuth buttons can later redirect to backend routes like <code>/api/auth/google</code>.
          </div>
        </div>
      </div>
    </div>
  );
}

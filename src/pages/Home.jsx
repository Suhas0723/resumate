import { Link } from "react-router-dom";
import "./Home.css";

/* ── deterministic "random" particles so the array is stable ── */
const PARTICLES = Array.from({ length: 55 }, (_, i) => ({
  id: i,
  top:  `${((i * 1997 + 317) % 9973) / 99.73}%`,
  left: `${((i * 3001 + 127) % 9983) / 99.83}%`,
  size: ((i * 7 + 2) % 3) + 1.5,
  delay:    `${((i * 370) % 5000) / 1000}s`,
  duration: `${5 + (i % 5)}s`,
  opacity:  0.06 + (i % 7) * 0.055,
}));

function Particles() {
  return (
    <div className="particles" aria-hidden="true">
      {PARTICLES.map((p) => (
        <span
          key={p.id}
          className="particle"
          style={{
            top: p.top,
            left: p.left,
            width:  p.size + "px",
            height: p.size + "px",
            animationDelay:    p.delay,
            animationDuration: p.duration,
            opacity: p.opacity,
          }}
        />
      ))}
    </div>
  );
}

/* ── SVG icons ── */
function IconArrowRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M12 5l7 7-7 7"/>
    </svg>
  );
}
function IconCheck() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  );
}
function IconGitHub() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
    </svg>
  );
}
function IconSparkles() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/>
    </svg>
  );
}
function IconLayout() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>
    </svg>
  );
}
function IconDownload() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  );
}
function IconGitHubLg() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
    </svg>
  );
}

const FEATURES = [
  { icon: <IconLayout />, title: "Beautiful Templates", desc: "Curated, ATS-optimized layouts designed to look great both on screen and as a PDF export.", accent: "cyan" },
  { icon: <IconGitHubLg />, title: "GitHub Integration", desc: "Auto-pull your repos, languages, and contribution graph straight into your resume.", accent: "purple" },
  { icon: <IconSparkles />, title: "AI-Powered Writing", desc: "Smart bullet suggestions that sharpen impact, boost keywords, and tailor tone per role.", accent: "pink" },
  { icon: <IconDownload />, title: "One-Click Export", desc: "Export a pixel-perfect PDF, Word doc, or plain-text version whenever you're ready.", accent: "violet" },
];

const STEPS = [
  { num: "01", title: "Connect GitHub", desc: "One OAuth click pulls in your projects, languages, stars, and contributions automatically." },
  { num: "02", title: "Pick a template", desc: "Choose a clean, modern layout built to pass every ATS parser and impress every recruiter." },
  { num: "03", title: "Export & apply", desc: "Fine-tune every line, then export a polished PDF that's interview-ready in seconds." },
];

export default function Home() {
  return (
    <div className="homePage">
      {/* Background layer */}
      <div className="homeAurora" aria-hidden="true">
        <div className="blob b1" />
        <div className="blob b2" />
        <div className="blob b3" />
      </div>
      <div className="homeGrid" aria-hidden="true" />
      <Particles />

      {/* ── Navbar ── */}
      <nav className="homeNav">
        <div className="homeNavInner">
          <div className="brand">
            <div className="brandMark" />
            <span className="brandName">AutoResume</span>
          </div>
          <div className="homeNavLinks">
            <a href="#features">Features</a>
            <a href="#steps">How it works</a>
          </div>
          <div className="homeNavBtns">
            <Link className="btn ghost" to="/auth">Sign in</Link>
            <Link className="btn primary" to="/auth">Get started</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="hero">
        <div className="heroLeft">
          <div className="heroBadge">
            <span className="heroBadgeDot" />
            <span>AI-powered · Free to start</span>
          </div>

          <h1 className="heroH1">
            Build Resumes<br />
            That <span className="gradText">Get You Hired</span>
          </h1>

          <p className="heroPara">
            Craft polished, ATS-friendly resumes in minutes. Connect your GitHub,
            let AI sharpen your bullets, and export when you're ready to apply.
          </p>

          <div className="heroBtns">
            <Link className="btn primary lg" to="/auth">
              Start building free <IconArrowRight />
            </Link>
            <Link className="btn ghost lg" to="/auth">See examples</Link>
          </div>

          <div className="heroStats">
            <div className="hStat">
              <span className="hNum">10k+</span>
              <span className="hLabel">Resumes created</span>
            </div>
            <span className="hDivider" aria-hidden="true" />
            <div className="hStat">
              <span className="hNum">95%</span>
              <span className="hLabel">ATS pass rate</span>
            </div>
            <span className="hDivider" aria-hidden="true" />
            <div className="hStat">
              <span className="hNum">3 min</span>
              <span className="hLabel">Avg. build time</span>
            </div>
          </div>
        </div>

        <div className="heroRight">
          <div className="previewGlow" aria-hidden="true" />

          {/* Resume mock card */}
          <div className="previewCard">
            <div className="pcWinBar">
              <span className="pcDot" style={{background:"#ff5f57"}} />
              <span className="pcDot" style={{background:"#febc2e"}} />
              <span className="pcDot" style={{background:"#28c840"}} />
              <span className="pcTitle">resume.pdf</span>
            </div>
            <div className="pcBody">
              <div className="pcNameBlock">
                <div className="pcName" />
                <div className="pcSubline" />
              </div>
              <div className="pcDivider" />
              <div className="pcSection">
                <div className="pcSectionHead" />
                <div className="pcLine w80" />
                <div className="pcLine w65" />
                <div className="pcLine w75" />
              </div>
              <div className="pcSection">
                <div className="pcSectionHead" />
                <div className="pcExpRow">
                  <span className="pcExpDot" style={{background:"rgba(34,211,238,.5)"}} />
                  <div className="pcExpLines">
                    <div className="pcLine w70" />
                    <div className="pcLine w55" />
                  </div>
                </div>
                <div className="pcExpRow">
                  <span className="pcExpDot" style={{background:"rgba(139,92,246,.5)"}} />
                  <div className="pcExpLines">
                    <div className="pcLine w60" />
                    <div className="pcLine w50" />
                  </div>
                </div>
              </div>
              <div className="pcSection">
                <div className="pcSectionHead" />
                <div className="pcSkills">
                  {["React","TypeScript","Node","Python"].map(s => (
                    <span key={s} className="pcSkillTag">{s}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Floating badges */}
          <div className="floatBadge fb1">
            <IconCheck /> <span>ATS-optimized</span>
          </div>
          <div className="floatBadge fb2">
            <IconGitHub /> <span>GitHub sync</span>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="homeSection">
        <div className="homeSectionHead">
          <div className="sectionTag">Features</div>
          <h2 className="sectionTitle">Everything you need to stand out</h2>
          <p className="sectionSub">Built for developers, designed for results.</p>
        </div>
        <div className="featGrid">
          {FEATURES.map((f, i) => (
            <div
              key={i}
              className={`featCard feat-${f.accent}`}
              style={{ "--i": i }}
            >
              <div className="featIconWrap">{f.icon}</div>
              <div className="featCardTitle">{f.title}</div>
              <div className="featCardDesc">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Steps ── */}
      <section id="steps" className="homeSection">
        <div className="homeSectionHead">
          <div className="sectionTag">How it works</div>
          <h2 className="sectionTitle">Launch-ready in three steps</h2>
        </div>
        <div className="stepsGrid">
          {STEPS.map((s, i) => (
            <div key={i} className="stepCard" style={{ "--i": i }}>
              <div className="stepNum">{s.num}</div>
              <div className="stepTitle">{s.title}</div>
              <div className="stepDesc">{s.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="ctaSection">
        <div className="ctaCard">
          <div className="ctaGlow" aria-hidden="true" />
          <h2 className="ctaTitle">Ready to land your next role?</h2>
          <p className="ctaSub">
            Join thousands of developers who've leveled up their resume game.
          </p>
          <Link className="btn primary lg" to="/auth">
            Get started for free <IconArrowRight />
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="homeFooter">
        <div className="homeFooterInner">
          <div className="brand">
            <div className="brandMark sm" />
            <span className="brandName">AutoResume</span>
          </div>
          <div className="footerLinks">
            <a href="#features">Features</a>
            <a href="#steps">How it works</a>
            <Link to="/auth">Sign in</Link>
          </div>
          <div className="footerCopy">
            © {new Date().getFullYear()} AutoResume. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

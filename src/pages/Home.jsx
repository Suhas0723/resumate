import { Link } from "react-router-dom";
import "./Home.css";

function FeatureCard({ title, desc }) {
  return (
    <div className="featureCard">
      <div className="featureTitle">{title}</div>
      <div className="featureDesc">{desc}</div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="homePage">
      <div className="blob blob1" />
      <div className="blob blob2" />
      <div className="blob blob3" />
      <div className="gridOverlay" />

      <div className="container">
        <div className="nav">
          <div className="brand">
            <div className="brandMark" />
            <div>
              <div className="brandName">Auto Resume</div>
              <div className="brandTag">Resume builder</div>
            </div>
          </div>

          <div className="navActions">
            <Link className="btn btnGhost" to="/auth">
              Sign in
            </Link>
            <Link className="btn btnPrimary" to="/auth">
              Get started
            </Link>
          </div>
        </div>

        <div className="hero">
          <div>
            <div className="pill">
              <span className="pillDot" />
              Vibrant, clean, ATS-friendly
            </div>

            <h1 className="heroTitle">
              Your resume, <span className="heroTitleSoft">but</span>{" "}
              <span className="heroTitleGrad">actually polished</span>.
            </h1>

            <p className="heroSub">
              Auto Resume helps you draft, refine, and export a modern one-page resume fast.
              The UI uses a dark neutral base with controlled “aurora” accents so it feels energetic
              without blasting your eyes.
            </p>

            <div className="heroActions">
              <Link className="btn btnPrimary" to="/auth">
                Create your resume
              </Link>
              <a className="btn btnGhost" href="#features">
                See features
              </a>
            </div>

            <div className="metaRow">
              <div className="metaItem">
                <span className="dot dotCyan" /> No clutter
              </div>
              <div className="metaItem">
                <span className="dot dotViolet" /> Clean hierarchy
              </div>
              <div className="metaItem">
                <span className="dot dotPink" /> Crisp exports
              </div>
            </div>
          </div>

          <div className="previewWrap">
            <div className="previewGlow" />
            <div className="previewCard">
              <div className="previewTop">
                <div className="previewTitle">Preview</div>
                <div className="previewTag">One-page</div>
              </div>

              <div className="lines">
                <div className="line w66" />
                <div className="line w50 dim" />
                <div className="line w85 dim" />
                <div className="line w70 dim" />
              </div>

              <div className="miniGrid">
                <div className="miniCard">
                  <div className="miniAccent aCyan" />
                  <div className="line w100 dim" />
                  <div className="line w85 dim" />
                </div>
                <div className="miniCard">
                  <div className="miniAccent aPink" />
                  <div className="line w100 dim" />
                  <div className="line w70 dim" />
                </div>
              </div>

              <div className="impactCard">
                <div className="impactTitle">“Impact bullets” style</div>
                <div className="line w92 dim" />
                <div className="line w84 dim" />
              </div>
            </div>
          </div>
        </div>

        <div id="features" className="features">
          <div className="sectionTitle">Features</div>
          <div className="sectionSub">
            Designed around a clear color hierarchy (primary actions pop, surfaces stay calm).
          </div>

          <div className="featureGrid">
            <FeatureCard
              title="Templates that don’t look generic"
              desc="Minimal, modern structure with spacing that reads well on screen and PDF."
            />
            <FeatureCard
              title="Version history"
              desc="Save variations for different roles without redoing everything."
            />
            <FeatureCard
              title="Fast export"
              desc="Export a clean one-pager when you’re ready to apply."
            />
          </div>
        </div>

        <div className="footer">
          © {new Date().getFullYear()} Auto Resume • Frontend sample
        </div>
      </div>
    </div>
  );
}

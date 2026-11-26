import { Link } from "react-router-dom";
import { getToken } from "../api.js";

const features = [
  ["Ask in plain language", "Type a question the way you would ask a colleague. No keywords, no folder hunting."],
  ["Answers with sources", "Every answer shows the document and passage it came from, so you can check it."],
  ["Access that follows your role", "You only see documents you uploaded or that an administrator shared with you."],
  ["Managed by administrators", "Admins manage accounts, roles and who can read each document."],
];
const steps = [
  "Sign in with your employee account",
  "Upload a PDF, DOCX or TXT document",
  "The text is extracted and indexed",
  "Ask a question and get a sourced answer",
];

export default function Landing() {
  const signedIn = !!getToken();
  return (
    <div className="landing">
      <header className="nav">
        <Link to="/" className="brand">DocQuery AI</Link>
        <nav>
          {signedIn ? (
            <Link className="btn-primary" to="/app">Open workspace</Link>
          ) : (
            <>
              <Link className="nav-link" to="/login">Log in</Link>
              <Link className="btn-primary" to="/signup">Sign up</Link>
            </>
          )}
        </nav>
      </header>

      <section className="hero">
        <h1>Company knowledge, one question away.</h1>
        <p>
          DocQuery AI searches your organization's documents and answers in plain language, with the source
          passage shown beside every answer.
        </p>
        <div className="hero-actions">
          <Link className="btn-primary" to={signedIn ? "/app" : "/signup"}>{signedIn ? "Open workspace" : "Get started"}</Link>
          {!signedIn && <Link className="btn-ghost" to="/login">I already have an account</Link>}
        </div>
        <figure className="sample" aria-label="Example answer">
          <div className="sample-q">How many days of paid leave do new hires get?</div>
          <div className="sample-a">New hires receive 25 days of paid leave per year, available after the first month.</div>
          <div className="sample-src"><span className="src-file">HR-Handbook.pdf</span></div>
        </figure>
      </section>

      <section className="section">
        <h2>Built for finding things fast, safely</h2>
        <div className="feature-grid">
          {features.map(([t, d]) => (
            <article key={t} className="card"><h3>{t}</h3><p>{d}</p></article>
          ))}
        </div>
      </section>

      <section className="section section-dark">
        <h2>How it works</h2>
        <ol className="steps">
          {steps.map((s, i) => (<li key={s}><span>{i + 1}</span>{s}</li>))}
        </ol>
      </section>

      <footer className="footer">
        <span>DocQuery AI, Secure Company Knowledge Assistant</span>
        <span>Team 13</span>
      </footer>
    </div>
  );
}

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api, { errorMessage, saveSession } from "../api.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Auth({ mode }) {
  const signup = mode === "signup";
  const navigate = useNavigate();
  const location = useLocation();
  const notice = location.state?.notice || (new URLSearchParams(location.search).has("expired") ? "Your session has expired. Please log in again." : "");
  const [f, setF] = useState({ fullName: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const validate = () => {
    const e = {};
    if (signup && f.fullName.trim().length < 2) e.fullName = "Enter your full name.";
    if (!EMAIL.test(f.email.trim())) e.email = "Enter a valid email address.";
    if (!f.password) e.password = "Enter your password.";
    else if (signup && f.password.length < 8) e.password = "Use at least 8 characters.";
    if (signup && f.confirm !== f.password) e.confirm = "Passwords do not match.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setFormError("");
    if (!validate()) return;
    setBusy(true);
    try {
      if (signup) {
        await api.post("/api/auth/register", { fullName: f.fullName.trim(), email: f.email.trim(), password: f.password });
        navigate("/login", { state: { notice: "Account created. You can now log in." } });
      } else {
        const { data } = await api.post("/api/auth/login", { email: f.email.trim(), password: f.password });
        saveSession(data.token, data.user);
        navigate("/app");
      }
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const field = (key, label, type = "text", extra = {}) => (
    <label>
      {label}
      <input type={type} value={f[key]} onChange={set(key)} aria-invalid={!!errors[key]} {...extra} />
      {errors[key] && <span className="field-error">{errors[key]}</span>}
    </label>
  );

  return (
    <main className="login">
      <section className="login-hero">
        <Link to="/" className="brand">DocQuery AI</Link>
        <h1>{signup ? "Join your team's knowledge base." : "Welcome back."}</h1>
        <p className="hero-lede">Ask questions in plain language and get answers from the documents you are allowed to read.</p>
      </section>
      <section className="login-panel">
        <form onSubmit={submit} className="login-form" noValidate>
          <h2>{signup ? "Create your account" : "Log in"}</h2>
          {notice && <p className="notice" role="status">{notice}</p>}
          {signup && field("fullName", "Full name", "text", { autoFocus: true, autoComplete: "name" })}
          {field("email", "Work email", "email", { autoFocus: !signup, autoComplete: "email" })}
          {field("password", "Password", "password", { autoComplete: signup ? "new-password" : "current-password" })}
          {signup && field("confirm", "Confirm password", "password", { autoComplete: "new-password" })}
          {formError && <p className="error" role="alert">{formError}</p>}
          <button className="btn-primary" disabled={busy}>{busy ? "Please wait…" : signup ? "Create account" : "Log in"}</button>
          <p className="switch">
            {signup ? <>Already have an account? <Link to="/login">Log in</Link></> : <>New here? <Link to="/signup">Create an account</Link></>}
          </p>
        </form>
      </section>
    </main>
  );
}

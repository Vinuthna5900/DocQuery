import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { clearSession, errorMessage, getUser, saveSession } from "../api.js";

const MAX_MB = 20;
const fmtSize = (b) => (b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1)} MB`);
const fmtDate = (s) => new Date(s).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
// history returns sources as "name [id], name [id]"
const parseSources = (s) => [...(s || "").matchAll(/(.+?) \[(\d+)\](?:, |$)/g)].map((m) => ({ documentName: m[1] }));

function Upload({ onDone }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [msg, setMsg] = useState(null);

  const upload = async (files) => {
    setMsg(null);
    setBusy(true);
    for (const file of files) {
      if (!/\.(pdf|docx|txt)$/i.test(file.name)) { setMsg({ bad: true, text: `${file.name}: only PDF, DOCX and TXT files are supported.` }); continue; }
      if (file.size > MAX_MB * 1048576) { setMsg({ bad: true, text: `${file.name}: larger than ${MAX_MB} MB.` }); continue; }
      const form = new FormData();
      form.append("file", file);
      try {
        await api.post("/api/documents/upload", form);
        setMsg({ text: `${file.name} was uploaded and processed.` });
        await onDone();
      } catch (err) {
        setMsg({ bad: true, text: `${file.name}: ${errorMessage(err)}` });
      }
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  };

  return (
    <div>
      <div
        className={`dropzone ${drag ? "drag" : ""} ${busy ? "busy" : ""}`}
        role="button" tabIndex={0}
        onClick={() => !busy && input.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && !busy && input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); if (!busy) upload([...e.dataTransfer.files]); }}
      >
        <strong>{busy ? "Processing your document…" : "Add documents"}</strong>
        <span>{busy ? "Extracting and indexing the text." : "Drop PDF, DOCX or TXT files here, or click to browse"}</span>
        <input ref={input} type="file" accept=".pdf,.docx,.txt" multiple hidden onChange={(e) => upload([...e.target.files])} />
      </div>
      {msg && <p className={msg.bad ? "error error-light" : "ok-light"} role={msg.bad ? "alert" : "status"}>{msg.text}</p>}
    </div>
  );
}

export default function Workspace() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getUser());
  const [tab, setTab] = useState("docs");
  const [docs, setDocs] = useState([]);
  const [history, setHistory] = useState([]);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef(null);

  const loadDocs = useCallback(async () => setDocs((await api.get("/api/documents")).data), []);
  const loadHistory = useCallback(async () => setHistory((await api.get("/api/chat/history")).data), []);

  useEffect(() => {
    loadDocs().catch(() => {});
    loadHistory().catch(() => {});
    api.get("/api/auth/me").then((r) => { setUser(r.data); saveSession(localStorage.getItem("token"), r.data); }).catch(() => {});
  }, [loadDocs, loadHistory]);

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, busy]);

  const ask = async (e) => {
    e.preventDefault();
    const q = question.trim();
    if (!q || busy) return;
    setQuestion("");
    setMessages((m) => [...m, { role: "user", text: q }]);
    setBusy(true);
    try {
      const { data } = await api.post("/api/chat/ask", { question: q });
      setMessages((m) => [...m, { role: "ai", text: data.answer, sources: data.sources }]);
      loadHistory().catch(() => {});
    } catch (err) {
      setMessages((m) => [...m, { role: "ai", text: errorMessage(err), failed: true }]);
    } finally {
      setBusy(false);
    }
  };

  const removeDoc = async (d) => {
    if (!window.confirm(`Remove "${d.name}"? It will no longer be searchable.`)) return;
    try { await api.delete(`/api/documents/${d.id}`); await loadDocs(); } catch (err) { window.alert(errorMessage(err)); }
  };

  const openHistory = (h) =>
    setMessages([{ role: "user", text: h.question }, { role: "ai", text: h.answer, sources: parseSources(h.sources) }]);

  const signOut = () => { clearSession(); navigate("/login"); };
  const canDelete = (d) => user?.role === "ADMIN" || d.uploadedBy === user?.email;
  const empty = docs.length === 0;
  const first = user?.name?.split(" ")[0];

  return (
    <div className="shell">
      <aside className="library">
        <Link to="/" className="brand brand-dark">DocQuery AI</Link>
        <Upload onDone={loadDocs} />

        <div className="tabs tabs-dark" role="tablist">
          <button role="tab" aria-selected={tab === "docs"} onClick={() => setTab("docs")}>Documents</button>
          <button role="tab" aria-selected={tab === "history"} onClick={() => setTab("history")}>History</button>
        </div>

        <div className="side-scroll">
          {tab === "docs" && (empty ? (
            <p className="library-empty">No documents yet. Upload one, or ask an administrator to share one with you.</p>
          ) : (
            <ul className="doc-list">
              {docs.map((d) => (
                <li key={d.id}>
                  <span className="doc-name" title={d.name}>{d.name}</span>
                  <span className="doc-meta">
                    {fmtSize(d.sizeBytes)}, {d.uploadedBy === user?.email ? "uploaded by you" : `shared by ${d.uploadedBy}`}
                  </span>
                  {canDelete(d) && <button className="btn-remove" onClick={() => removeDoc(d)} aria-label={`Remove ${d.name}`}>Remove</button>}
                </li>
              ))}
            </ul>
          ))}

          {tab === "history" && (history.length === 0 ? (
            <p className="library-empty">Your previous questions will appear here.</p>
          ) : (
            <ul className="doc-list">
              {history.map((h) => (
                <li key={h.id}>
                  <button className="hist-btn" onClick={() => openHistory(h)}>
                    <span className="doc-name">{h.question}</span>
                    <span className="doc-meta">{fmtDate(h.createdAt)}</span>
                  </button>
                </li>
              ))}
            </ul>
          ))}
        </div>

        <div className="account">
          <div className="who">
            <strong>{user?.name}</strong>
            <span>{user?.role === "ADMIN" ? "Administrator" : "Employee"}</span>
          </div>
          <div className="account-links">
            {user?.role === "ADMIN" && <Link to="/admin" className="btn-link btn-link-light">Admin</Link>}
            <button className="btn-link btn-link-light" onClick={signOut}>Sign out</button>
          </div>
        </div>
      </aside>

      <main className="chat">
        <div className="chat-bar">
          <span>{messages.length ? "Conversation" : ""}</span>
          {messages.length > 0 && <button className="btn-link" onClick={() => setMessages([])}>New question</button>}
        </div>
        <div className="thread">
          {messages.length === 0 && (
            <div className="chat-empty">
              <h2>{empty ? "Add a document to begin" : first ? `${first}, what do you need to know?` : "What do you need to know?"}</h2>
              <p>{empty ? "Upload a PDF, Word or text file on the left. Answers will show the passage they came from." : "Ask in plain language. I search only the documents you are allowed to read."}</p>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`msg msg-${m.role} ${m.failed ? "msg-failed" : ""}`}>
              <p>{m.text}</p>
              {m.sources?.length > 0 && (
                <details className="sources" open={m.sources.some((s) => s.excerpt) ? undefined : true}>
                  <summary>{m.sources.length} {m.sources.length === 1 ? "source" : "sources"}</summary>
                  {m.sources.map((s, j) => (
                    <blockquote key={j}>
                      <div className="src-head"><span className="src-file">{s.documentName}</span></div>
                      {s.excerpt && (s.excerpt.length > 320 ? s.excerpt.slice(0, 320) + "…" : s.excerpt)}
                    </blockquote>
                  ))}
                </details>
              )}
            </div>
          ))}
          {busy && <div className="msg msg-ai msg-wait">Searching your documents…</div>}
          <div ref={end} />
        </div>
        <form className="composer" onSubmit={ask}>
          <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={3500}
            placeholder={empty ? "Add a document first" : "Ask about your documents"} disabled={empty || busy} aria-label="Your question" />
          <button className="btn-primary" disabled={empty || busy || !question.trim()}>Ask</button>
        </form>
      </main>
    </div>
  );
}

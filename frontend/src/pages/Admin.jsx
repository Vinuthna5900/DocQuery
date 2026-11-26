import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { clearSession, errorMessage, getUser } from "../api.js";

const fmtDate = (s) => new Date(s).toLocaleDateString([], { dateStyle: "medium" });

export default function Admin() {
  const navigate = useNavigate();
  const me = getUser();
  const [tab, setTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [docs, setDocs] = useState([]);
  const [note, setNote] = useState(null);
  const [docId, setDocId] = useState("");
  const [userId, setUserId] = useState("");

  const load = useCallback(async () => {
    const [u, d] = await Promise.all([api.get("/api/admin/users"), api.get("/api/admin/documents")]);
    setUsers(u.data);
    setDocs(d.data);
  }, []);
  useEffect(() => { load().catch((e) => setNote({ bad: true, text: errorMessage(e) })); }, [load]);

  const run = async (fn, okText) => {
    setNote(null);
    try { const r = await fn(); setNote({ text: r?.data?.message || okText }); await load(); }
    catch (e) { setNote({ bad: true, text: errorMessage(e) }); }
  };

  const setRole = (u, role) => run(() => api.put(`/api/admin/users/${u.id}/role`, { role }), "Role updated");
  const archive = (d) => window.confirm(`Archive "${d.name}"? It will no longer be searchable.`) && run(() => api.delete(`/api/documents/${d.id}`), "Document archived");
  const access = (grant) => {
    if (!docId || !userId) return setNote({ bad: true, text: "Choose a document and an employee first." });
    const url = `/api/admin/documents/${docId}/permissions/${userId}`;
    run(() => (grant ? api.post(url) : api.delete(url)), grant ? "Document access granted" : "Document access revoked");
  };

  const employees = users.filter((u) => u.role === "EMPLOYEE");
  const activeDocs = docs.filter((d) => d.active);

  return (
    <div className="admin">
      <header className="nav nav-light">
        <Link to="/" className="brand">DocQuery AI</Link>
        <nav>
          <Link className="nav-link" to="/app">Workspace</Link>
          <button className="btn-link" onClick={() => { clearSession(); navigate("/login"); }}>Sign out</button>
        </nav>
      </header>

      <main className="admin-body">
        <h1>Admin dashboard</h1>
        <div className="stats">
          <div className="card"><strong>{users.length}</strong><span>Users</span></div>
          <div className="card"><strong>{activeDocs.length}</strong><span>Active documents</span></div>
          <div className="card"><strong>{users.filter((u) => u.role === "ADMIN").length}</strong><span>Administrators</span></div>
        </div>

        <div className="tabs" role="tablist">
          {[["users", "Users"], ["docs", "Documents"], ["access", "Access"]].map(([k, l]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setNote(null); }}>{l}</button>
          ))}
        </div>
        {note && <p className={note.bad ? "error" : "notice"} role={note.bad ? "alert" : "status"}>{note.text}</p>}

        {tab === "users" && (
          <div className="table-wrap"><table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
            <tbody>{users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td><td>{u.email}</td>
                <td>
                  <select value={u.role} disabled={u.email === me?.email} onChange={(e) => setRole(u, e.target.value)}
                    aria-label={`Role for ${u.name}`} title={u.email === me?.email ? "You cannot change your own role" : ""}>
                    <option value="EMPLOYEE">Employee</option><option value="ADMIN">Admin</option>
                  </select>
                </td>
                <td>{fmtDate(u.createdAt)}</td>
              </tr>))}
            </tbody>
          </table></div>
        )}

        {tab === "docs" && (
          <div className="table-wrap"><table>
            <thead><tr><th>Document</th><th>Uploaded by</th><th>Status</th><th></th></tr></thead>
            <tbody>{docs.map((d) => (
              <tr key={d.id}>
                <td>{d.name}</td><td>{d.uploadedBy}</td>
                <td><span className={`pill ${d.active ? "pill-on" : ""}`}>{d.active ? "Active" : "Archived"}</span></td>
                <td>{d.active && <button className="btn-link btn-danger" onClick={() => archive(d)}>Archive</button>}</td>
              </tr>))}
              {docs.length === 0 && <tr><td colSpan="4" className="muted">No documents uploaded yet.</td></tr>}
            </tbody>
          </table></div>
        )}

        {tab === "access" && (
          <div className="card access">
            <p className="muted">Employees can read documents they uploaded or that you share here. Administrators can already read everything.</p>
            <label>Document
              <select value={docId} onChange={(e) => setDocId(e.target.value)}>
                <option value="">Choose a document</option>
                {activeDocs.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </label>
            <label>Employee
              <select value={userId} onChange={(e) => setUserId(e.target.value)}>
                <option value="">Choose an employee</option>
                {employees.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
              </select>
            </label>
            <div className="row">
              <button className="btn-primary" onClick={() => access(true)}>Grant access</button>
              <button className="btn-ghost-dark" onClick={() => access(false)}>Revoke access</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

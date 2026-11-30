"use client";

import { useEffect, useState, useCallback } from "react";

const API = process.env.NEXT_PUBLIC_API_URL;

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  fontSize: "14px",
  color: "#0f172a",
  background: "white",
  outline: "none"
};

export default function Home() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [issueForm, setIssueForm] = useState({ title: "", description: "", category: "Network", priority: "Medium" });
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedToken = localStorage.getItem("cp_token");
    const savedUser = localStorage.getItem("cp_user");
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const refresh = useCallback(async () => {
    if (!token || !user) return;
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (statusFilter) params.set("status", statusFilter);
      const query = params.toString() ? `?${params.toString()}` : "";

      const res = await fetch(`${API}/issues${query}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setIssues(data);

      if (user.role === "admin") {
        const sres = await fetch(`${API}/analytics`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (sres.ok) setStats(await sres.json());
      }
    } catch (err) {
      setError(err.message);
    }
  }, [token, user, search, statusFilter]);

  useEffect(() => {
    if (token && user) refresh();
  }, [token, user, refresh]);

  async function handleAuth(e) {
    e.preventDefault();
    setError(""); setSuccess(""); setLoading(true);
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const response = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Request failed");

      if (mode === "register") {
        setSuccess("Account created! Please log in.");
        setMode("login");
        setForm({ name: "", email: form.email, password: "" });
      } else {
        localStorage.setItem("cp_token", data.token);
        localStorage.setItem("cp_user", JSON.stringify(data.user));
        setToken(data.token); setUser(data.user);
      }
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  async function createIssue(e) {
    e.preventDefault();
    setError(""); setSuccess("");
    try {
      const res = await fetch(`${API}/issues`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(issueForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setIssueForm({ title: "", description: "", category: "Network", priority: "Medium" });
      setSuccess("Complaint submitted successfully!");
      refresh();
    } catch (err) { setError(err.message); }
  }

  async function updateStatus(id, status) {
    try {
      const res = await fetch(`${API}/issues/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setSuccess("Status updated!");
      refresh();
    } catch (err) { setError(err.message); }
  }

  function logout() {
    localStorage.removeItem("cp_token");
    localStorage.removeItem("cp_user");
    setToken(""); setUser(null); setIssues([]); setStats(null);
  }

  // ---------- AUTH SCREEN ----------
  if (!user) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0f172a", padding: "20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", maxWidth: "900px", width: "100%", background: "white", borderRadius: "16px", overflow: "hidden" }}>
          <div style={{ background: "#1d4ed8", color: "white", padding: "48px" }}>
            <h1 style={{ fontSize: "32px", margin: 0 }}>CampusPulse</h1>
            <p style={{ marginTop: "16px", lineHeight: 1.6, color: "#dbeafe" }}>
              A smarter campus starts with your voice.
            </p>
          </div>
          <form onSubmit={handleAuth} style={{ padding: "48px" }}>
            <h2 style={{ fontSize: "28px", margin: "8px 0 4px", color: "#0f172a" }}>
              {mode === "login" ? "Welcome back" : "Create account"}
            </h2>
            {mode === "register" && (
              <input required placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                style={{ ...inputStyle, marginBottom: "12px" }} />
            )}
            <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              style={{ ...inputStyle, marginBottom: "12px" }} />
            <input required type="password" minLength={8} placeholder="Password (8+ chars)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
              style={{ ...inputStyle, marginBottom: "16px" }} />
            {error && <p style={{ color: "#dc2626", fontSize: "13px" }}>{error}</p>}
            {success && <p style={{ color: "#16a34a", fontSize: "13px" }}>{success}</p>}
            <button disabled={loading} style={{ width: "100%", padding: "12px", background: "#2563eb", color: "white", border: "none", borderRadius: "8px", fontWeight: 600, cursor: "pointer" }}>
              {loading ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
            </button>
            <p style={{ marginTop: "20px", fontSize: "13px", textAlign: "center", color: "#334155" }}>
              {mode === "login" ? "New student? " : "Already registered? "}
              <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); setSuccess(""); }}
                style={{ background: "none", border: "none", color: "#2563eb", fontWeight: 600, cursor: "pointer" }}>
                {mode === "login" ? "Register" : "Login"}
              </button>
            </p>
          </form>
        </div>
      </main>
    );
  }

  // ---------- DASHBOARD ----------
  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", padding: "20px" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "white", padding: "16px 24px", borderRadius: "12px", marginBottom: "20px" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "22px", color: "#0f172a" }}>CampusPulse</h1>
            <p style={{ margin: 0, fontSize: "13px", color: "#334155" }}>
              {user.name} · <strong style={{ color: user.role === "admin" ? "#7c3aed" : "#2563eb" }}>{user.role}</strong>
            </p>
          </div>
          <button onClick={logout} style={{ padding: "8px 16px", background: "#dc2626", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600 }}>
            Logout
          </button>
        </header>

        {stats && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "20px" }}>
            {[
              { label: "Total", value: stats.total, color: "#2563eb" },
              { label: "Resolved", value: stats.resolved, color: "#16a34a" },
              { label: "Pending", value: stats.pending, color: "#f59e0b" },
              { label: "Resolution Rate", value: `${stats.resolutionRate}%`, color: "#7c3aed" }
            ].map((s) => (
              <div key={s.label} style={{ background: "white", padding: "20px", borderRadius: "12px", borderLeft: `4px solid ${s.color}` }}>
                <p style={{ margin: 0, fontSize: "12px", color: "#475569", fontWeight: 600 }}>{s.label}</p>
                <p style={{ margin: "4px 0 0", fontSize: "28px", fontWeight: "bold", color: s.color }}>{s.value}</p>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: user.role === "admin" ? "1fr" : "1fr 1.5fr", gap: "20px" }}>
          {user.role !== "admin" && (
            <form onSubmit={createIssue} style={{ background: "white", padding: "24px", borderRadius: "12px", alignSelf: "start" }}>
              <h3 style={{ margin: "0 0 16px", fontSize: "16px", color: "#0f172a" }}>File a Complaint</h3>
              <input required placeholder="Title" value={issueForm.title} onChange={(e) => setIssueForm({ ...issueForm, title: e.target.value })}
                style={{ ...inputStyle, marginBottom: "10px" }} />
              <textarea required placeholder="Describe the issue..." value={issueForm.description} onChange={(e) => setIssueForm({ ...issueForm, description: e.target.value })}
                rows={4} style={{ ...inputStyle, marginBottom: "10px", fontFamily: "inherit", resize: "vertical" }} />
              <select value={issueForm.category} onChange={(e) => setIssueForm({ ...issueForm, category: e.target.value })}
                style={{ ...inputStyle, marginBottom: "10px" }}>
                {["Network", "Electricity", "Cleanliness", "Infrastructure", "Other"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select value={issueForm.priority} onChange={(e) => setIssueForm({ ...issueForm, priority: e.target.value })}
                style={{ ...inputStyle, marginBottom: "12px" }}>
                {["Low", "Medium", "High"].map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <button style={{ width: "100%", padding: "10px", background: "#2563eb", color: "white", border: "none", borderRadius: "8px", fontWeight: 600, cursor: "pointer" }}>
                Submit Complaint
              </button>
              {error && <p style={{ color: "#dc2626", fontSize: "13px", marginTop: "10px" }}>{error}</p>}
              {success && <p style={{ color: "#16a34a", fontSize: "13px", marginTop: "10px" }}>{success}</p>}
            </form>
          )}

          <div style={{ background: "white", padding: "24px", borderRadius: "12px" }}>
            <h3 style={{ margin: "0 0 14px", fontSize: "16px", color: "#0f172a" }}>
              {user.role === "admin" ? "All Complaints" : "My Complaints"}
            </h3>

            <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
              <input placeholder="🔍 Search by title..." value={search} onChange={(e) => setSearch(e.target.value)}
                style={{ ...inputStyle, flex: 1 }} />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                style={{ ...inputStyle, width: "160px" }}>
                <option value="">All statuses</option>
                {["Submitted", "Under Review", "In Progress", "Resolved"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <p style={{ margin: "0 0 10px", fontSize: "13px", color: "#475569" }}>
              Showing <strong>{issues.length}</strong> complaint{issues.length !== 1 ? "s" : ""}
              {search && ` matching "${search}"`}
              {statusFilter && ` · ${statusFilter}`}
            </p>

            {issues.length === 0 && <p style={{ color: "#64748b", fontSize: "14px", padding: "20px 0" }}>No complaints found.</p>}

            <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxHeight: "600px", overflowY: "auto" }}>
              {issues.map((issue) => (
                <div key={issue._id} style={{ padding: "14px", border: "1px solid #e2e8f0", borderRadius: "10px", background: "#fafbfc" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: "10px" }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: "14px", color: "#0f172a" }}>{issue.title}</p>
                      <p style={{ margin: "4px 0", fontSize: "13px", color: "#334155" }}>{issue.description}</p>
                      <p style={{ margin: "6px 0 0", fontSize: "11px", color: "#64748b" }}>
                        <strong>{issue.category}</strong> · {issue.priority} priority · by {issue.reporter?.name || "you"}
                      </p>
                    </div>
                    {user.role === "admin" ? (
                      <select value={issue.status} onChange={(e) => updateStatus(issue._id, e.target.value)}
                        style={{ padding: "6px 10px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "12px", color: "#0f172a", background: "white", cursor: "pointer" }}>
                        {["Submitted", "Under Review", "In Progress", "Resolved"].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    ) : (
                      <span style={{ padding: "4px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: 600, whiteSpace: "nowrap",
                        background: issue.status === "Resolved" ? "#dcfce7" : issue.status === "In Progress" ? "#fef3c7" : issue.status === "Under Review" ? "#fed7aa" : "#e0e7ff",
                        color: issue.status === "Resolved" ? "#16a34a" : issue.status === "In Progress" ? "#d97706" : issue.status === "Under Review" ? "#c2410c" : "#4f46e5" }}>
                        {issue.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
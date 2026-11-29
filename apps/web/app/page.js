"use client";

import { useEffect, useMemo, useState } from "react";\nimport { useDispatch, useSelector } from "react-redux";\nimport { addNote, editNote, fetchNotes, removeNote } from "../store/notesSlice";

const API_URL = "/api";
const COLORS = ["#f7f2e8", "#edf4ef", "#eef2f8", "#f5edf5", "#f8eee9"];

function formatDate(date) {
  if (!date) return "Just now";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

async function readResponse(res) {
  return res.json().catch(() => ({}));
}

export default function Home() {
  const dispatch = useDispatch();\n  const notes = useSelector((state) => state.notes.items);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [apiStatus, setApiStatus] = useState("checking");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);\n  const [stats, setStats] = useState(null);

  async function loadNotes() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(API_URL + "/notes", { cache: "no-store" });
      const json = await readResponse(res);
      if (!res.ok) throw new Error(json.message || "Unable to load notes.");
      setNotes(Array.isArray(json.data) ? json.data : []);
      setApiStatus("connected");
    } catch (err) {
      setApiStatus("offline");
      setError(err.message || "Could not connect to the API. Check that the server is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {\n    loadNotes();\n    fetch(API_URL + "/notes/stats").then(readResponse).then((json) => {\n      if (json.success) setStats(json.data.summary);\n    }).catch(() => {});\n  }, []);

  const filtered = useMemo(() => notes.filter((note) =>
    (note.title + " " + note.content).toLowerCase().includes(query.toLowerCase())
  ), [notes, query]);

  function openNew() {
    setEditing(null); setTitle(""); setContent(""); setError(""); setModal(true);
  }

  function openEdit(note) {
    setEditing(note); setTitle(note.title); setContent(note.content); setError(""); setModal(true);
  }

  async function saveNote(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanContent = content.trim();
    if (!cleanTitle || !cleanContent) return;
    setSaving(true); setError("");
    try {
      const res = await fetch(editing ? API_URL + "/notes/" + editing._id : API_URL + "/notes", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: cleanTitle, content: cleanContent }),
      });
      const json = await readResponse(res);
      if (!res.ok) throw new Error(json.message || "Unable to save note.");
      setModal(false);
      await loadNotes();
    } catch (err) {
      setError(err.message || "Unable to save note. Check your API connection.");
    } finally {
      setSaving(false);
    }
  }

  async function removeNote(note) {
    if (!window.confirm("Delete this note?")) return;
    setError("");
    try {
      const res = await fetch(API_URL + "/notes/" + note._id, { method: "DELETE" });
      const json = await readResponse(res);
      if (!res.ok) throw new Error(json.message || "Unable to delete note.");
      setNotes((current) => current.filter((item) => item._id !== note._id));
      setApiStatus("connected");
    } catch (err) {
      setApiStatus("offline");
      setError(err.message || "Unable to delete note. Check your API connection.");
    }
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <a className="brand" href="/" aria-label="Notes home"><span className="brand-mark">n.</span><span>notes</span></a>
        <div className="header-right">
          <span className={"connection " + apiStatus}><i />{apiStatus === "connected" ? "Connected" : apiStatus === "checking" ? "Connecting" : "Offline"}</span>
          <button className="new-note-button" onClick={openNew}><span>＋</span> New note</button>
        </div>
      </header>

      <section className="workspace">
        <div className="intro">
          <p className="overline">YOUR SPACE</p>
          <h1>Notes <span className="note-count">{notes.length}</span></h1>
          <p className="intro-copy">A home for your ideas, reminders, and everything in between.</p>
        </div>

        <div className="stats-row">\n          <div className="stat-card"><span>Notes saved</span><strong>{stats?.totalNotes ?? notes.length}</strong></div>\n          <div className="stat-card"><span>Characters written</span><strong>{(stats?.totalCharacters ?? 0).toLocaleString("en-IN")}</strong></div>\n          <div className="stat-card"><span>Avg. note length</span><strong>{(stats?.averageCharacters ?? 0).toLocaleString("en-IN")} <small>chars</small></strong></div>\n        </div>\n\n        <div className="toolbar">
          <label className="search-box">
            <span className="search-icon">⌕</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search notes" aria-label="Search notes" />
            {query && <button className="clear-search" onClick={() => setQuery("")} aria-label="Clear search">×</button>}
          </label>
          <span className="results-label">{query ? filtered.length + " results" : "Recently updated"}</span>
        </div>

        {error && <div className="error-banner" role="alert"><span>{error}</span><button onClick={loadNotes}>Retry</button></div>}

        {loading ? (
          <div className="notes-grid">{[1, 2, 3, 4].map((n) => <div className="skeleton" key={n} />)}</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-art">✎</div>
            <h2>{query ? "No notes found" : "Start with a blank page"}</h2>
            <p>{query ? "Try another keyword." : "Save an idea before it slips away."}</p>
            {!query && <button className="new-note-button" onClick={openNew}>＋ Create a note</button>}
          </div>
        ) : (
          <div className="notes-grid">
            {filtered.map((note, index) => (
              <article className="note-card" key={note._id} style={{ "--card-color": COLORS[index % COLORS.length] }}>
                <div className="card-meta"><span>{formatDate(note.updatedAt || note.createdAt)}</span><div className="card-actions">
                  <button title="Edit note" aria-label="Edit note" onClick={() => openEdit(note)}>✎</button>
                  <button title="Delete note" aria-label="Delete note" onClick={() => removeNote(note)}>×</button>
                </div></div>
                <button className="note-open" onClick={() => openEdit(note)} aria-label={"Open " + note.title}>
                  <h2>{note.title}</h2><p>{note.content}</p>
                </button>
                <div className="card-bottom"><span className="dot" /> Note <span className="card-arrow">↗</span></div>
              </article>
            ))}
          </div>
        )}
        <footer className="footer"><span>Made to keep your thoughts close.</span><span>Simple by design.</span></footer>
      </section>

      {modal && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(false); }}>
        <form className="note-modal" onSubmit={saveNote}>
          <div className="modal-header"><span>{editing ? "EDIT NOTE" : "NEW NOTE"}</span><button type="button" onClick={() => setModal(false)} aria-label="Close">×</button></div>
          <input className="title-input" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus maxLength={120} required />
          <textarea placeholder="Write something..." value={content} onChange={(e) => setContent(e.target.value)} rows={9} required />
          <div className="modal-error" role="alert">{modal && error && !saving ? error : ""}</div><div className="modal-footer"><span>{content.length} characters</span><div><button className="cancel-button" type="button" onClick={() => setModal(false)}>Cancel</button><button className="new-note-button" disabled={saving || !title.trim() || !content.trim()} type="submit">{saving ? "Saving…" : editing ? "Save changes" : "Create note"}</button></div></div>
        </form>
      </div>}
    </main>
  );
}

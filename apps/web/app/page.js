"use client";

import { useEffect, useMemo, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const COLORS = ["#fff2b8", "#d9f5e5", "#dceaff", "#f8ddf4", "#ffe1d4"];

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function Home() {
  const [notes, setNotes] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadNotes() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/notes`);
      if (!res.ok) throw new Error("Could not fetch notes. Is the API server running?");
      const json = await res.json();
      setNotes(json.data || []);
    } catch (err) {
      setError(err.message || "Unable to connect to the API.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadNotes(); }, []);

  const filtered = useMemo(() => notes.filter((note) =>
    (note.title + " " + note.content).toLowerCase().includes(query.toLowerCase())
  ), [notes, query]);

  function openNew() {
    setEditing(null); setTitle(""); setContent(""); setModal(true);
  }
  function openEdit(note) {
    setEditing(note); setTitle(note.title); setContent(note.content); setModal(true);
  }

  async function saveNote(event) {
    event.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSaving(true); setError("");
    try {
      const res = await fetch(editing ? `${API_URL}/notes/${editing._id}` : `${API_URL}/notes`, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Save failed");
      setModal(false); await loadNotes();
    } catch (err) {
      setError(err.message || "Could not save note");
    } finally { setSaving(false); }
  }

  async function removeNote(note) {
    if (!window.confirm(`Delete “${note.title}”?`)) return;
    try {
      const res = await fetch(`${API_URL}/notes/${note._id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Delete failed");
      setNotes((current) => current.filter((item) => item._id !== note._id));
    } catch (err) { setError(err.message); }
  }

  return (
    <main className="notes-app">
      <aside className="sidebar">
        <div className="brand"><span className="brand-icon">✦</span> Notely</div>
        <div className="side-label">WORKSPACE</div>
        <div className="nav-item active"><span>▤</span> All notes <span className="nav-count">{notes.length}</span></div>
        <div className="side-label side-bottom">YOUR SPACE</div>
        <div className="sidebar-tip"><div className="tip-icon">✧</div><strong>Ideas are worth keeping.</strong><p>Capture thoughts, plans and little moments in one place.</p></div>
        <div className="sidebar-footer"><span className="avatar">P</span><div><strong>Personal workspace</strong><small>Local development</small></div></div>
      </aside>

      <section className="main-area">
        <header className="topbar"><span className="breadcrumb">Workspace <span>/</span> All notes</span><span className="status"><i /> API connected when available</span></header>
        <div className="content-wrap">
          <div className="page-heading"><div><p className="eyebrow">YOUR THOUGHTS, ORGANIZED</p><h1>All notes <span>{notes.length}</span></h1><p className="subtitle">A little space for everything on your mind.</p></div><button className="primary-btn" onClick={openNew}>＋ <span>New note</span></button></div>
          <div className="toolbar"><div className="search"><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your notes..." /><kbd>⌘ K</kbd></div><div className="view-label">▦ <span>Grid view</span></div></div>
          {error && <div className="error-banner"><span>⚠</span> {error} <button onClick={loadNotes}>Retry</button></div>}
          {loading ? <div className="loading-grid">{[1,2,3].map((n)=><div className="skeleton" key={n}/>)}</div> :
            filtered.length === 0 ? <div className="empty-state"><div className="empty-icon">✎</div><h2>{query ? "No matching notes" : "Your page is blank—in a good way."}</h2><p>{query ? "Try a different search term." : "Start writing down something you don't want to forget."}</p>{!query && <button className="primary-btn" onClick={openNew}>＋ Create your first note</button>}</div> :
            <div className="notes-grid">{filtered.map((note, index)=><article className="note-card" key={note._id} style={{background: COLORS[index % COLORS.length]}}><div className="note-card-top"><span className="note-date">{formatDate(note.updatedAt || note.createdAt)}</span><div className="card-actions"><button title="Edit note" onClick={()=>openEdit(note)}>✎</button><button title="Delete note" onClick={()=>removeNote(note)}>×</button></div></div><h2>{note.title}</h2><p className="note-preview">{note.content}</p><div className="note-card-bottom"><span>Personal</span><span>↗</span></div></article>)}</div>}
          <footer className="page-footer">Made for the thoughts that matter <span>✦</span></footer>
        </div>
      </section>

      {modal && <div className="modal-backdrop" onMouseDown={(e)=>{if(e.target===e.currentTarget)setModal(false)}}><form className="note-modal" onSubmit={saveNote}><div className="modal-head"><span>{editing ? "EDIT NOTE" : "NEW NOTE"}</span><button type="button" onClick={()=>setModal(false)}>×</button></div><input className="title-input" placeholder="Give your note a title..." value={title} onChange={(e)=>setTitle(e.target.value)} autoFocus maxLength={120}/><textarea placeholder="Start writing something..." value={content} onChange={(e)=>setContent(e.target.value)} rows={9}/><div className="modal-footer"><span>{content.length} characters</span><div><button className="cancel-btn" type="button" onClick={()=>setModal(false)}>Cancel</button><button className="primary-btn" disabled={saving || !title.trim() || !content.trim()} type="submit">{saving ? "Saving..." : editing ? "Save changes" : "Create note"}</button></div></div></form></div>}
    </main>
  );
}

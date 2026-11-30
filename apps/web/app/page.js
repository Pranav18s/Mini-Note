"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { addNote, editNote, fetchNotes, removeNote as deleteNote } from "../store/notesSlice";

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
  const dispatch = useDispatch();
  const notes = useSelector((state) => state.notes.items);
  const status = useSelector((state) => state.notes.status);
  const storeError = useSelector((state) => state.notes.error);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [apiStatus, setApiStatus] = useState("checking");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState(null);

  const loadNotes = useCallback(async () => {
    try {
      await dispatch(fetchNotes()).unwrap();
      setError("");
      setApiStatus("connected");
    } catch (err) {
      setApiStatus("offline");
      setError(typeof err === "string" ? err : err.message || "Could not connect to the API. Check that the server is running.");
    }
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchNotes()).unwrap().then(() => {
      setError("");
      setApiStatus("connected");
    }).catch((err) => {
      setApiStatus("offline");
      setError(typeof err === "string" ? err : err.message || "Could not connect to the API. Check that the server is running.");
    });
    async function loadStats() {
      try {
        const response = await fetch(API_URL + "/notes/stats");
        const json = await readResponse(response);
        if (json.success) setStats(json.data.summary);
      } catch {
        // Stats are optional; the notes list remains usable without them.
      }
    }
    loadStats();
  }, [dispatch]);

  const filtered = useMemo(
    () => notes.filter((note) => (note.title + " " + note.content).toLowerCase().includes(query.toLowerCase())),
    [notes, query]
  );

  function openNew() {
    setEditing(null);
    setTitle("");
    setContent("");
    setError("");
    setModal(true);
  }

  function openEdit(note) {
    setEditing(note);
    setTitle(note.title);
    setContent(note.content);
    setError("");
    setModal(true);
  }

  async function saveNote(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanContent = content.trim();
    if (!cleanTitle || !cleanContent) return;
    setSaving(true);
    setError("");
    try {
      if (editing) {
        await dispatch(editNote({ id: editing._id, title: cleanTitle, content: cleanContent })).unwrap();
      } else {
        await dispatch(addNote({ title: cleanTitle, content: cleanContent })).unwrap();
      }
      setModal(false);
      setApiStatus("connected");
      const statsResponse = await fetch(API_URL + "/notes/stats").then(readResponse);
      if (statsResponse.success) setStats(statsResponse.data.summary);
    } catch (err) {
      setError(typeof err === "string" ? err : err.message || "Unable to save note. Check your API connection.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(note) {
    if (!window.confirm("Delete this note?")) return;
    setError("");
    try {
      await dispatch(deleteNote(note._id)).unwrap();
      setApiStatus("connected");
      const statsResponse = await fetch(API_URL + "/notes/stats").then(readResponse);
      if (statsResponse.success) setStats(statsResponse.data.summary);
    } catch (err) {
      setApiStatus("offline");
      setError(typeof err === "string" ? err : err.message || "Unable to delete note. Check your API connection.");
    }
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <Link className="brand" href="/" aria-label="Notes home"><span className="brand-mark">n.</span><span>notes</span></Link>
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

        <div className="stats-row">
          <div className="stat-card"><span>Notes saved</span><strong>{stats?.totalNotes ?? notes.length}</strong></div>
          <div className="stat-card"><span>Characters written</span><strong>{(stats?.totalCharacters ?? 0).toLocaleString("en-IN")}</strong></div>
          <div className="stat-card"><span>Avg. note length</span><strong>{(stats?.averageCharacters ?? 0).toLocaleString("en-IN")} <small>chars</small></strong></div>
        </div>

        <div className="toolbar">
          <label className="search-box">
            <span className="search-icon">⌕</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search notes" aria-label="Search notes" />
            {query && <button className="clear-search" onClick={() => setQuery("")} aria-label="Clear search">×</button>}
          </label>
          <span className="results-label">{query ? filtered.length + " results" : "Recently updated"}</span>
        </div>

        {(error || storeError) && <div className="error-banner" role="alert"><span>{error || storeError}</span><button onClick={loadNotes}>Retry</button></div>}

        {status === "loading" ? (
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
                  <button title="Delete note" aria-label="Delete note" onClick={() => handleDelete(note)}>×</button>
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

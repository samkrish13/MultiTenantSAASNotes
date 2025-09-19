'use client';
import { useEffect, useState } from 'react';

type Note = { id: number; title: string; content: string };

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<'FREE' | 'PRO'>('FREE');
  const [tenantSlug, setTenantSlug] = useState<string | null>(null);

  function getToken() {
    return typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  }

  async function fetchNotes() {
    setError(null);
    const token = getToken();
    const res = await fetch('/api/notes', { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) { setError('Failed to load notes'); return; }
    const data = await res.json();
    setNotes(data.notes);
    setPlan(data.plan);
  }

  async function createNote() {
    setError(null);
    const token = getToken();
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title, content })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data?.error || 'Create failed'); return; }
    setTitle(''); setContent('');
    await fetchNotes();
  }

  async function deleteNote(id: number) {
    if (!confirm('Delete this note?')) return;
    const token = getToken();
    await fetch(`/api/notes/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    await fetchNotes();
  }

  async function upgrade() {
    const token = getToken();
    const slug = localStorage.getItem('tenantSlug');
    if (!slug) return;
    const res = await fetch(`/api/tenants/${slug}/upgrade`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) {
      await fetchNotes();
    } else {
      setError('Upgrade failed');
    }
  }

  useEffect(() => {
    setTenantSlug(localStorage.getItem('tenantSlug'));
    fetchNotes();
  }, []);

  return (
    <main className="stack">
      <div className="spaced">
        <h1>Notes</h1>
        {tenantSlug && <span className="tag">{tenantSlug} · {plan}</span>}
      </div>
      {error && <div className="banner" style={{ borderColor: 'var(--danger)' }}>
        <span>Action failed</span>
        <span className="muted">{error}</span>
      </div>}
      <div className="card stack">
        <div className="grid">
          <div className="col">
            <label>Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="A bright new idea" />
          </div>
          <div className="col">
            <label>Content</label>
            <input value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write your note" />
          </div>
        </div>
        <div className="spaced">
          <span className="muted">Create a new note for this tenant</span>
          <button className="btn" onClick={createNote}>Create</button>
        </div>
        {plan === 'FREE' && notes.length >= 3 && (
          <div className="banner">
            <div className="stack">
              <strong>Free plan limit reached</strong>
              <span className="muted">Upgrade to Pro to create unlimited notes.</span>
            </div>
            <button className="btn" onClick={upgrade}>Upgrade to Pro</button>
          </div>
        )}
      </div>
      {notes.length === 0 ? (
        <div className="center muted" style={{ minHeight: '20vh' }}>No notes yet.</div>
      ) : (
        <div className="stack">
          {notes.map((n) => (
            <div key={n.id} className="card">
              <div className="spaced">
                <strong>{n.title}</strong>
                <div className="row">
                  <button className="btn secondary" onClick={() => alert('Edit coming soon')}>Edit</button>
                  <button className="btn danger" onClick={() => deleteNote(n.id)}>Delete</button>
                </div>
              </div>
              {n.content && <p className="muted" style={{ marginTop: '0.5rem' }}>{n.content}</p>}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

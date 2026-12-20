import { useEffect, useMemo, useState } from 'react';
import { useOS } from '../state';
import { uid } from '../hooks';
import { getLocale } from '../i18n';
import {
  ChevronLeftIcon,
  PencilIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from '../icons';

function formatNoteDate(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString(getLocale(), { hour: 'numeric', minute: '2-digit' });
  }
  return d.toLocaleDateString(getLocale(), { month: 'short', day: 'numeric' });
}

export function NotesApp() {
  const { state, update, lastLaunch } = useOS();
  const notes = state.notes;
  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id ?? null);
  const [query, setQuery] = useState('');
  const [mobileView, setMobileView] = useState<'list' | 'editor'>('list');
  const [deleteArmed, setDeleteArmed] = useState(false);

  useEffect(() => {
    if (lastLaunch?.app === 'notes' && lastLaunch.arg) {
      setSelectedId(lastLaunch.arg);
      setMobileView('editor');
      setQuery('');
    }
  }, [lastLaunch]);

  useEffect(() => {
    setDeleteArmed(false);
  }, [selectedId]);

  const selected = useMemo(
    () => notes.find((n) => n.id === selectedId) ?? null,
    [notes, selectedId],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...notes]
      .filter((n) => !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);
  }, [notes, query]);

  const newNote = () => {
    const id = uid('note');
    update((s) => ({
      notes: [{ id, title: '', body: '', updatedAt: Date.now(), pinned: false }, ...s.notes],
    }));
    setSelectedId(id);
    setMobileView('editor');
    setQuery('');
  };

  const selectNote = (id: string) => {
    setSelectedId(id);
    setMobileView('editor');
  };

  const editNote = (id: string, patch: { title?: string; body?: string }) => {
    update((s) => ({
      notes: s.notes.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n)),
    }));
  };

  const togglePin = (id: string) => {
    update((s) => ({
      notes: s.notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)),
    }));
  };

  const deleteNote = (id: string) => {
    if (!deleteArmed) {
      setDeleteArmed(true);
      return;
    }
    const remaining = notes.filter((n) => n.id !== id);
    update({ notes: remaining });
    setSelectedId(remaining[0]?.id ?? null);
    setDeleteArmed(false);
    setMobileView('list');
  };

  const pinnedCount = notes.filter((n) => n.pinned).length;

  return (
    <div className="notes-app">
      <aside className={`notes-sidebar ${mobileView === 'editor' ? 'mobile-hidden' : ''}`}>
        <div className="notes-side-head">
          <div>
            <h1>Notes</h1>
            <span className="notes-count">
              {notes.length} {notes.length === 1 ? 'note' : 'notes'}
              {pinnedCount > 0
                ? pinnedCount === 1
                  ? ' · 1 pinned'
                  : ` · ${pinnedCount} pinned`
                : ''}
            </span>
          </div>
          <button type="button" className="icon-btn accent" onClick={newNote} aria-label="New note" title="New note">
            <PencilIcon size={18} />
          </button>
        </div>
        <div className="notes-search">
          <SearchIcon size={15} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            aria-label="Search notes"
          />
        </div>
        <div className="notes-list" role="listbox" aria-label="Notes">
          {filtered.map((n) => (
            <button
              key={n.id}
              type="button"
              role="option"
              aria-selected={n.id === selectedId}
              className={`notes-item ${n.id === selectedId ? 'active' : ''}`}
              onClick={() => selectNote(n.id)}
            >
              <div className="notes-item-top">
                <span className="notes-item-title" data-no-i18n>
                  {n.title || 'New Note'}
                </span>
                {n.pinned && <PinIcon size={12} />}
              </div>
              <div className="notes-item-sub">
                <span className="notes-item-date">{formatNoteDate(n.updatedAt)}</span>
                <span className="notes-item-snippet" data-no-i18n>
                  {n.body.split('\n')[0] || 'No additional text'}
                </span>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="notes-empty-list">{query ? 'No Results' : 'No Notes'}</div>
          )}
        </div>
      </aside>

      <section className={`notes-editor ${mobileView === 'list' ? 'mobile-hidden' : ''}`}>
        {selected ? (
          <>
            <div className="notes-toolbar">
              <button
                type="button"
                className="icon-btn notes-back"
                onClick={() => setMobileView('list')}
                aria-label="Back to notes"
              >
                <ChevronLeftIcon size={20} />
              </button>
              <span className="notes-toolbar-date">
                {new Date(selected.updatedAt).toLocaleDateString(getLocale(), {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
              <div className="notes-toolbar-actions">
                <button
                  type="button"
                  className={`icon-btn ${selected.pinned ? 'active' : ''}`}
                  onClick={() => togglePin(selected.id)}
                  aria-label={selected.pinned ? 'Unpin note' : 'Pin note'}
                  title={selected.pinned ? 'Unpin note' : 'Pin note'}
                >
                  <PinIcon size={18} />
                </button>
                <button
                  type="button"
                  className={`icon-btn ${deleteArmed ? 'danger' : ''}`}
                  onClick={() => deleteNote(selected.id)}
                  aria-label={deleteArmed ? 'Tap again to delete' : 'Delete note'}
                  title={deleteArmed ? 'Tap again to delete' : 'Delete note'}
                >
                  <TrashIcon size={18} />
                </button>
              </div>
            </div>
            {deleteArmed && (
              <div className="notes-delete-hint">Tap the trash button again to delete this note.</div>
            )}
            <input
              className="notes-title-input"
              value={selected.title}
              onChange={(e) => editNote(selected.id, { title: e.target.value })}
              placeholder="Title"
              aria-label="Note title"
            />
            <textarea
              className="notes-body-input"
              value={selected.body}
              onChange={(e) => editNote(selected.id, { body: e.target.value })}
              placeholder="Start writing…"
              aria-label="Note body"
            />
          </>
        ) : (
          <div className="notes-empty">
            <PencilIcon size={34} />
            <h2>No Note Selected</h2>
            <p>Select a note from the list or create a new one.</p>
            <button type="button" className="btn primary" onClick={newNote}>
              <PlusIcon size={16} /> New Note
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

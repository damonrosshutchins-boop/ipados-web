import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useOS } from '../state';
import { uid } from '../hooks';
import { ChevronLeftIcon, SearchIcon } from '../icons';
import type { MessageThread } from '../types';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

function timeLabel(ts: number): string {
  return new Date(ts).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function dayLabel(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return timeLabel(ts);
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function lastTime(t: MessageThread): number {
  return t.messages.length ? t.messages[t.messages.length - 1].time : 0;
}

function lastText(t: MessageThread): string {
  const m = t.messages[t.messages.length - 1];
  return m ? m.text : 'No messages yet';
}

export function MessagesApp() {
  const { state, update } = useOS();
  const threads = [...state.threads].sort((a, b) => lastTime(b) - lastTime(a));
  const [activeId, setActiveId] = useState<string | null>(threads[0]?.id ?? null);
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list');
  const scrollRef = useRef<HTMLDivElement>(null);
  const active = state.threads.find((t) => t.id === activeId) ?? null;
  const msgCount = active?.messages.length ?? 0;

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [activeId, msgCount]);

  const openThread = (id: string) => {
    setActiveId(id);
    setMobileView('chat');
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !active) return;
    const msg = { id: uid('msg'), fromMe: true, text, time: Date.now() };
    update((s) => ({
      threads: s.threads.map((t) => (t.id === active.id ? { ...t, messages: [...t.messages, msg] } : t)),
    }));
    setDraft('');
  };

  const q = query.trim().toLowerCase();
  const shown = q
    ? threads.filter(
        (t) => t.name.toLowerCase().includes(q) || lastText(t).toLowerCase().includes(q),
      )
    : threads;

  return (
    <div className="messages-app">
      <aside className={`msg-sidebar ${mobileView === 'chat' ? 'mobile-hidden' : ''}`}>
        <header className="msg-side-head">
          <h1>Messages</h1>
        </header>
        <label className="msg-search">
          <SearchIcon size={15} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            aria-label="Search messages"
          />
        </label>
        <div className="msg-thread-list">
          {shown.length === 0 && <div className="msg-empty-list">No conversations found</div>}
          {shown.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`msg-thread-item ${t.id === activeId ? 'active' : ''}`}
              onClick={() => openThread(t.id)}
            >
              <span className="msg-avatar" style={{ background: t.color }}>
                {initials(t.name)}
              </span>
              <span className="msg-thread-text">
                <span className="msg-thread-top">
                  <b>{t.name}</b>
                  <small>{dayLabel(lastTime(t))}</small>
                </span>
                <span className="msg-thread-preview">{lastText(t)}</span>
              </span>
            </button>
          ))}
        </div>
      </aside>

      <section className={`msg-chat ${mobileView === 'list' ? 'mobile-hidden' : ''}`}>
        {active ? (
          <>
            <header className="msg-chat-head">
              <button
                type="button"
                className="msg-back"
                onClick={() => setMobileView('list')}
                aria-label="Back to conversations"
              >
                <ChevronLeftIcon size={22} />
              </button>
              <span className="msg-avatar small" style={{ background: active.color }}>
                {initials(active.name)}
              </span>
              <div className="msg-chat-name">
                <b>{active.name}</b>
                <small>Demo conversation · saved in this browser</small>
              </div>
            </header>

            <div className="msg-scroll" ref={scrollRef}>
              {active.messages.map((m) => (
                <div key={m.id} className={`msg-line ${m.fromMe ? 'me' : 'them'}`}>
                  <div className="msg-bubble">{m.text}</div>
                  <span className="msg-time">{timeLabel(m.time)}</span>
                </div>
              ))}
            </div>

            <form className="msg-compose" onSubmit={send}>
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="iMessage"
                aria-label="Write a message"
              />
              <button type="submit" className="msg-send" disabled={!draft.trim()} aria-label="Send">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 19V5" />
                  <path d="M6 11l6-6 6 6" />
                </svg>
              </button>
            </form>
          </>
        ) : (
          <div className="msg-empty-chat">Pick a conversation to read and reply.</div>
        )}
      </section>
    </div>
  );
}

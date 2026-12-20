import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useOS } from '../state';
import { uid } from '../hooks';
import { getLocale } from '../i18n';
import { ChevronLeftIcon, GlobeIcon, SearchIcon } from '../icons';
import { Modal } from '../components/ui';
import type { MessageThread } from '../types';
import {
  cleanName,
  MAX_CHAT_NAME,
  MAX_CHAT_TEXT,
  senderColor,
  useLiveChat,
  type LiveMessage,
} from './liveChat';

const LIVE_ID = '__live__';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

function timeLabel(ts: number): string {
  return new Date(ts).toLocaleTimeString(getLocale(), { hour: 'numeric', minute: '2-digit' });
}

function dayLabel(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return timeLabel(ts);
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return 'Yesterday';
  return d.toLocaleDateString(getLocale(), { month: 'short', day: 'numeric' });
}

function lastTime(t: MessageThread): number {
  return t.messages.length ? t.messages[t.messages.length - 1].time : 0;
}

function lastText(t: MessageThread): string {
  const m = t.messages[t.messages.length - 1];
  return m ? m.text : 'No messages yet';
}

const isSeedMessage = (id: string) => /^m\d+$/.test(id);

function SendGlyph() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 19V5" />
      <path d="M6 11l6-6 6 6" />
    </svg>
  );
}

function Avatar({ name, color, small = false }: { name: string; color: string; small?: boolean }) {
  return (
    <span className={`msg-avatar ${small ? 'small' : ''}`} style={{ background: color }} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

function ChatHead({
  name,
  subtitle,
  avatar,
  onBack,
  children,
}: {
  name: string;
  subtitle: string;
  avatar: ReactNode;
  onBack: () => void;
  children?: ReactNode;
}) {
  return (
    <header className="msg-chat-head">
      <button type="button" className="msg-back" onClick={onBack} aria-label="Back to conversations">
        <ChevronLeftIcon size={22} />
      </button>
      {avatar}
      <div className="msg-chat-name">
        <b>{name}</b>
        <small>{subtitle}</small>
      </div>
      {children}
    </header>
  );
}

function Composer({
  value,
  onChange,
  onSubmit,
  placeholder,
  sendDisabled,
  maxLength,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: (e: FormEvent) => void;
  placeholder: string;
  sendDisabled: boolean;
  maxLength?: number;
}) {
  return (
    <form className="msg-compose" onSubmit={onSubmit}>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Write a message"
        maxLength={maxLength}
      />
      <button type="submit" className="msg-send" disabled={sendDisabled} aria-label="Send">
        <SendGlyph />
      </button>
    </form>
  );
}

export function MessagesApp() {
  const { state, update, toast } = useOS();
  const threads = [...state.threads].sort((a, b) => lastTime(b) - lastTime(a));
  const [activeId, setActiveId] = useState<string>(LIVE_ID);
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list');
  const [nameDraft, setNameDraft] = useState(() =>
    state.account.signedIn ? state.account.name.slice(0, MAX_CHAT_NAME) : '',
  );
  const [nameOpen, setNameOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const isLive = activeId === LIVE_ID;
  const myName = state.chatName;
  const {
    messages: live,
    status: conn,
    historyReady,
    unread,
    announce,
    send: sendLive,
  } = useLiveChat(state.chatId, isLive);
  const active = state.threads.find((t) => t.id === activeId) ?? null;
  const msgCount = active?.messages.length ?? 0;

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [activeId, msgCount, live.length]);

  const openThread = (id: string) => {
    setActiveId(id);
    setMobileView('chat');
    setDraft('');
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    if (isLive) {
      if (!myName) return;
      const result = sendLive(text, myName);
      if (result === 'offline') toast('Live chat is offline. Your message was not sent.');
      else if (result === 'slow') toast('One message at a time. Wait a moment, then send again.');
      else setDraft('');
      return;
    }
    if (!active) return;
    const msg = { id: uid('msg'), fromMe: true, text, time: Date.now() };
    update((s) => ({
      threads: s.threads.map((t) => (t.id === active.id ? { ...t, messages: [...t.messages, msg] } : t)),
    }));
    setDraft('');
  };

  const joinChat = (e: FormEvent) => {
    e.preventDefault();
    const name = cleanName(nameDraft);
    if (!name) {
      toast('Enter a name first.');
      return;
    }
    update({ chatName: name });
    setNameDraft(name);
    toast(`You joined the chat as ${name}`);
  };

  const saveName = () => {
    const name = cleanName(nameDraft);
    if (!name) {
      toast('Enter a name first.');
      return;
    }
    update({ chatName: name });
    setNameDraft(name);
    setNameOpen(false);
    toast(`Your chat name is now ${name}`);
  };

  const q = query.trim().toLowerCase();
  const liveLast: LiveMessage | null = live.length ? live[live.length - 1] : null;
  const livePreview = liveLast
    ? `${liveLast.mine ? 'You' : liveLast.name}: ${liveLast.text}`
    : 'Say hello to everyone on this site.';
  const liveMatches =
    !q ||
    'everyone live chat public'.includes(q) ||
    live.some((m) => m.name.toLowerCase().includes(q) || m.text.toLowerCase().includes(q));
  const shown = q
    ? threads.filter((t) => t.name.toLowerCase().includes(q) || lastText(t).toLowerCase().includes(q))
    : threads;

  const connLabel = conn === 'live' ? 'Live' : conn === 'connecting' ? 'Connecting' : 'Offline';
  const liveSubtitle =
    conn === 'live'
      ? myName
        ? 'Live chat · Connected'
        : 'Live chat · Pick a name to join'
      : conn === 'connecting'
        ? 'Connecting to live chat…'
        : 'Offline · trying to reconnect…';

  return (
    <div className="messages-app">
      <span className="msg-sr" aria-live="polite">
        {announce}
      </span>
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
          {liveMatches && (
            <>
              <div className="msg-section-label">Live chat</div>
              <button
                type="button"
                className={`msg-thread-item ${isLive ? 'active' : ''}`}
                onClick={() => openThread(LIVE_ID)}
              >
                <span className="msg-avatar msg-avatar-live" aria-hidden="true">
                  <GlobeIcon size={22} />
                </span>
                <span className="msg-thread-text">
                  <span className="msg-thread-top">
                    <b>
                      <span className={`msg-status-dot ${conn}`} aria-hidden="true" />
                      Everyone
                    </b>
                    <small>{liveLast ? dayLabel(liveLast.time) : connLabel}</small>
                  </span>
                  <span className="msg-thread-preview-row">
                    {liveLast ? (
                      <span className="msg-thread-preview" data-no-i18n>
                        {livePreview}
                      </span>
                    ) : (
                      <span className="msg-thread-preview">Say hello to everyone on this site.</span>
                    )}
                    {unread > 0 && !isLive && (
                      <span
                        className="msg-unread"
                        aria-label={`${unread} ${unread === 1 ? 'unread message' : 'unread messages'}`}
                      >
                        {unread > 9 ? '9+' : unread}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            </>
          )}

          <div className="msg-section-label">Demo chats</div>
          {shown.length === 0 && !q && <div className="msg-empty-list">No conversations found</div>}
          {shown.map((t) => {
            const last = t.messages[t.messages.length - 1];
            const protectPreview = !last || !isSeedMessage(last.id);
            return (
              <button
                key={t.id}
                type="button"
                className={`msg-thread-item ${t.id === activeId ? 'active' : ''}`}
                onClick={() => openThread(t.id)}
              >
                <Avatar name={t.name} color={t.color} />
                <span className="msg-thread-text">
                  <span className="msg-thread-top">
                    <b>{t.name}</b>
                    <small>{dayLabel(lastTime(t))}</small>
                  </span>
                  <span className="msg-thread-preview" data-no-i18n={protectPreview ? '' : undefined}>
                    {lastText(t)}
                  </span>
                </span>
              </button>
            );
          })}
          {q && !liveMatches && shown.length === 0 && (
            <div className="msg-empty-list">No conversations found</div>
          )}
        </div>
      </aside>

      <section className={`msg-chat ${mobileView === 'list' ? 'mobile-hidden' : ''}`}>
        {isLive ? (
          <>
            <ChatHead
              name="Everyone"
              subtitle={liveSubtitle}
              onBack={() => setMobileView('list')}
              avatar={
                <span className="msg-avatar small msg-avatar-live" aria-hidden="true">
                  <GlobeIcon size={17} />
                </span>
              }
            >
              <div className="msg-chat-actions">
                {myName && (
                  <button
                    type="button"
                    className="msg-name-btn"
                    onClick={() => {
                      setNameDraft(myName);
                      setNameOpen(true);
                    }}
                  >
                    Change name
                  </button>
                )}
                <span className={`msg-conn ${conn}`}>
                  <span className={`msg-status-dot ${conn}`} aria-hidden="true" />
                  {connLabel}
                </span>
              </div>
            </ChatHead>
            <div className="msg-live-note">
              Public chat: everyone on this site can read it. It uses a public relay, so do not share
              private information.
            </div>

            {!myName ? (
              <div className="msg-join">
                <div className="msg-avatar msg-avatar-live msg-join-icon" aria-hidden="true">
                  <GlobeIcon size={30} />
                </div>
                <h2>Join the live chat</h2>
                <p>Pick a name so other people on this site know who is talking. Then say hello.</p>
                <form className="msg-join-form" onSubmit={joinChat}>
                  <input
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    placeholder="Your name"
                    aria-label="Your chat name"
                    maxLength={MAX_CHAT_NAME}
                  />
                  <button type="submit" className="btn primary" disabled={!nameDraft.trim()}>
                    Join chat
                  </button>
                </form>
                <p className="msg-join-note">Keep it friendly. Everyone can see these messages.</p>
              </div>
            ) : (
              <>
                <div className="msg-scroll" ref={scrollRef} role="log" aria-label="Live chat messages">
                  {live.length === 0 && (
                    <div className="msg-live-empty">
                      {conn === 'live'
                        ? historyReady
                          ? 'No messages yet. Say hello!'
                          : 'Loading recent messages…'
                        : conn === 'connecting'
                          ? 'Connecting to the live chat…'
                          : 'Live chat is offline. Trying to reconnect…'}
                    </div>
                  )}
                  {live.map((m, i) => {
                    const prev = live[i - 1];
                    const showSender =
                      !m.mine &&
                      (!prev || prev.mine || prev.cid !== m.cid || m.time - prev.time > 5 * 60000);
                    return (
                      <div
                        key={m.id}
                        className={`msg-line ${m.mine ? 'me' : 'them'} ${m.pending ? 'pending' : ''}`}
                      >
                        {showSender && (
                          <span className="msg-sender" style={{ color: senderColor(m.cid) }} data-no-i18n>
                            {m.name}
                          </span>
                        )}
                        <div className="msg-bubble" data-no-i18n>
                          {m.text}
                        </div>
                        <span className="msg-time">{m.pending ? 'Sending…' : timeLabel(m.time)}</span>
                      </div>
                    );
                  })}
                </div>

                <Composer
                  value={draft}
                  onChange={setDraft}
                  onSubmit={send}
                  placeholder={conn === 'live' ? 'Message everyone' : 'Waiting for the live chat…'}
                  sendDisabled={!draft.trim() || conn !== 'live'}
                  maxLength={MAX_CHAT_TEXT}
                />
              </>
            )}
          </>
        ) : active ? (
          <>
            <ChatHead
              name={active.name}
              subtitle="Demo conversation · saved in this browser"
              onBack={() => setMobileView('list')}
              avatar={<Avatar name={active.name} color={active.color} small />}
            />

            <div className="msg-scroll" ref={scrollRef}>
              {active.messages.map((m) => (
                <div key={m.id} className={`msg-line ${m.fromMe ? 'me' : 'them'}`}>
                  <div className="msg-bubble" data-no-i18n={isSeedMessage(m.id) ? undefined : ''}>
                    {m.text}
                  </div>
                  <span className="msg-time">{timeLabel(m.time)}</span>
                </div>
              ))}
            </div>

            <Composer
              value={draft}
              onChange={setDraft}
              onSubmit={send}
              placeholder="iMessage"
              sendDisabled={!draft.trim()}
            />
          </>
        ) : (
          <div className="msg-empty-chat">Pick a conversation to read and reply.</div>
        )}
      </section>

      {nameOpen && (
        <Modal title="Your chat name" onClose={() => setNameOpen(false)}>
          <label className="msg-name-field">
            <span>Name shown next to your messages</span>
            <input
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              maxLength={MAX_CHAT_NAME}
              aria-label="Your chat name"
            />
          </label>
          <p className="msg-join-note">This name is public. Other people on this site see it.</p>
          <div className="modal-actions">
            <button type="button" className="btn ghost" onClick={() => setNameOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn primary" onClick={saveName} disabled={!nameDraft.trim()}>
              Save
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

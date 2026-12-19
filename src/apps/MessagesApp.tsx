import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import type { MqttClient } from 'mqtt';
import { useOS } from '../state';
import { uid } from '../hooks';
import { ChevronLeftIcon, GlobeIcon, SearchIcon } from '../icons';
import { Modal } from '../components/ui';
import type { MessageThread } from '../types';

const LIVE_ID = '__live__';
const MAX_NAME = 24;
const MAX_TEXT = 500;
const MAX_MESSAGES = 120;
const MESSAGE_HOURS = 12;

/*
 * Live chat uses two free public MQTT test brokers. Anyone can read these topics,
 * so the chat is public and never private. Messages are kept as retained MQTT
 * messages for up to 12 hours, which gives new visitors recent chat history.
 */
const CHAT_PREFIX = 'ipadosweb/v1/room-damon-a7k2p9/m/';
const CHAT_BROKERS = [
  /* HiveMQ keeps the recent messages (retained), so it loads the chat history. */
  { name: 'HiveMQ', url: 'wss://broker.hivemq.com:8884/mqtt', history: true },
  { name: 'EMQX', url: 'wss://broker.emqx.io:8084/mqtt', history: false },
];

type Conn = 'connecting' | 'live' | 'offline';

interface LiveMessage {
  id: string;
  cid: string;
  name: string;
  text: string;
  time: number;
  mine: boolean;
  pending?: boolean;
}

interface Incoming {
  id: string;
  cid: string;
  name: string;
  text: string;
  time: number;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

function colorFor(seed: string): string {
  const palette = [
    '#ff9500',
    '#34c759',
    '#af52de',
    '#0a84ff',
    '#ff2d55',
    '#ffcc00',
    '#5ac8fa',
    '#ff6482',
    '#30b0c7',
    '#a2845e',
  ];
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return palette[h % palette.length];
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

/* Read a live chat payload. Drop anything that does not have the right shape. */
function parseLive(payload: Uint8Array): Incoming | null {
  try {
    const raw = JSON.parse(new TextDecoder().decode(payload)) as Record<string, unknown>;
    if (!raw || raw.v !== 1) return null;
    if (typeof raw.id !== 'string' || !/^[\w-]{4,48}$/.test(raw.id)) return null;
    if (typeof raw.cid !== 'string') return null;
    if (typeof raw.name !== 'string' || typeof raw.text !== 'string') return null;
    const name = raw.name.trim().slice(0, MAX_NAME);
    const text = raw.text.trim().slice(0, MAX_TEXT);
    if (!name || !text) return null;
    const time = typeof raw.t === 'number' && Number.isFinite(raw.t) ? raw.t : Date.now();
    return { id: raw.id, cid: raw.cid.slice(0, 40), name, text, time };
  } catch {
    return null;
  }
}

function sortLive(list: LiveMessage[]): LiveMessage[] {
  return [...list].sort((a, b) => a.time - b.time || a.id.localeCompare(b.id)).slice(-MAX_MESSAGES);
}

export function MessagesApp() {
  const { state, update, toast } = useOS();
  const threads = [...state.threads].sort((a, b) => lastTime(b) - lastTime(a));
  const [activeId, setActiveId] = useState<string>(LIVE_ID);
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list');
  const [live, setLive] = useState<LiveMessage[]>([]);
  const [conn, setConn] = useState<Conn>('connecting');
  const [historyReady, setHistoryReady] = useState(false);
  const [unread, setUnread] = useState(0);
  const [nameDraft, setNameDraft] = useState(() =>
    state.account.signedIn ? state.account.name.slice(0, MAX_NAME) : '',
  );
  const [nameOpen, setNameOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const myId = state.chatId;
  const myName = state.chatName;
  const myIdRef = useRef(myId);
  myIdRef.current = myId;
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;
  const joinedAtRef = useRef(Date.now());
  const clientsRef = useRef<MqttClient[]>([]);
  const lastSendRef = useRef(0);

  const active = state.threads.find((t) => t.id === activeId) ?? null;
  const isLive = activeId === LIVE_ID;
  const msgCount = active?.messages.length ?? 0;

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [activeId, msgCount, live.length]);

  const addIncoming = useCallback((m: Incoming) => {
    const mine = m.cid === myIdRef.current;
    setLive((prev) => {
      const idx = prev.findIndex((x) => x.id === m.id);
      if (idx >= 0) {
        const copy = prev.slice();
        copy[idx] = { id: m.id, cid: m.cid, name: m.name, text: m.text, time: m.time, mine: copy[idx].mine || mine };
        return copy;
      }
      return sortLive([
        ...prev,
        { id: m.id, cid: m.cid, name: m.name, text: m.text, time: m.time, mine },
      ]);
    });
    if (!mine && m.time > joinedAtRef.current && activeIdRef.current !== LIVE_ID) {
      setUnread((u) => Math.min(99, u + 1));
    }
  }, []);

  /* Keep one live connection open while Messages is open. Load the MQTT client only now. */
  useEffect(() => {
    let cancelled = false;
    let everConnected = false;
    let hadTrouble = false;
    const connected = new Set<string>();
    const clients: MqttClient[] = [];
    let historyTimer = 0;

    const markHistory = () => {
      if (cancelled) return;
      window.clearTimeout(historyTimer);
      setHistoryReady(true);
    };
    /* Do not wait forever for history if the history broker is down. */
    historyTimer = window.setTimeout(markHistory, 7000);

    const updateConn = () => {
      if (cancelled) return;
      if (connected.size > 0) setConn('live');
      else setConn(everConnected || hadTrouble ? 'offline' : 'connecting');
    };

    const start = async () => {
      let mqtt: typeof import('mqtt');
      try {
        mqtt = await import('mqtt');
      } catch {
        hadTrouble = true;
        updateConn();
        return;
      }
      if (cancelled) return;
      CHAT_BROKERS.forEach((broker, i) => {
        const client = mqtt.connect(broker.url, {
          clientId: `ipadosweb-${myId.slice(0, 18)}-${Math.random().toString(16).slice(2, 8)}-${i}`,
          clean: true,
          keepalive: 30,
          connectTimeout: 8000,
          reconnectPeriod: 4000,
          protocolVersion: 5,
          resubscribe: true,
        });
        clients.push(client);
        client.on('connect', () => {
          if (cancelled) return;
          everConnected = true;
          connected.add(broker.name);
          client.subscribe(`${CHAT_PREFIX}+`, { qos: 0 });
          if (broker.history) {
            /* Give the retained messages a moment to arrive before calling the chat empty. */
            window.clearTimeout(historyTimer);
            historyTimer = window.setTimeout(markHistory, 700);
          }
          updateConn();
        });
        client.on('message', (_topic, payload) => {
          if (cancelled) return;
          const m = parseLive(payload);
          if (m) addIncoming(m);
        });
        client.on('close', () => {
          connected.delete(broker.name);
          hadTrouble = true;
          updateConn();
        });
        client.on('offline', () => {
          connected.delete(broker.name);
          updateConn();
        });
        client.on('error', () => {
          connected.delete(broker.name);
          hadTrouble = true;
          updateConn();
        });
      });
      clientsRef.current = clients;
    };
    void start();

    return () => {
      cancelled = true;
      window.clearTimeout(historyTimer);
      clientsRef.current = [];
      clients.forEach((c) => {
        try {
          c.end(true);
        } catch {
          /* The client may already be closed. */
        }
      });
    };
  }, [myId, addIncoming]);

  const openThread = (id: string) => {
    activeIdRef.current = id;
    setActiveId(id);
    setMobileView('chat');
    setDraft('');
    if (id === LIVE_ID) setUnread(0);
  };

  const publish = (msg: LiveMessage): boolean => {
    const payload = JSON.stringify({
      v: 1,
      id: msg.id,
      cid: msg.cid,
      name: msg.name,
      text: msg.text,
      t: msg.time,
    });
    let sent = false;
    for (const c of clientsRef.current) {
      if (!c.connected) continue;
      c.publish(`${CHAT_PREFIX}${msg.id}`, payload, {
        qos: 0,
        retain: true,
        properties: { messageExpiryInterval: MESSAGE_HOURS * 3600 },
      });
      sent = true;
    }
    return sent;
  };

  const sendLive = (text: string) => {
    if (conn !== 'live') {
      toast('Live chat is offline. Your message was not sent.');
      return;
    }
    const now = Date.now();
    if (now - lastSendRef.current < 400) {
      toast('One message at a time. Wait a moment, then send again.');
      return;
    }
    const msg: LiveMessage = { id: uid('m'), cid: myId, name: myName, text, time: now, mine: true, pending: true };
    if (!publish(msg)) {
      toast('Live chat is offline. Your message was not sent.');
      return;
    }
    lastSendRef.current = now;
    setLive((prev) => sortLive([...prev, msg]));
    setDraft('');
    /* If no echo comes back, stop saying "Sending..." after a few seconds. */
    window.setTimeout(() => {
      setLive((prev) => prev.map((m) => (m.id === msg.id ? { ...m, pending: false } : m)));
    }, 5000);
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    if (isLive) {
      if (myName) sendLive(text.slice(0, MAX_TEXT));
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
    const name = nameDraft.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME);
    if (!name) {
      toast('Enter a name to join the chat.');
      return;
    }
    update({ chatName: name });
    setNameDraft(name);
    toast(`You joined the chat as ${name}`);
  };

  const saveName = () => {
    const name = nameDraft.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME);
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
  const liveLast = live.length ? live[live.length - 1] : null;
  const livePreview = liveLast
    ? `${liveLast.mine ? 'You' : liveLast.name}: ${liveLast.text}`
    : 'Say hello to everyone on this site.';
  const liveMatches =
    !q || 'everyone live chat public'.includes(q) || live.some((m) => m.name.toLowerCase().includes(q) || m.text.toLowerCase().includes(q));
  const shown = q
    ? threads.filter((t) => t.name.toLowerCase().includes(q) || lastText(t).toLowerCase().includes(q))
    : threads;

  const connLabel = conn === 'live' ? 'Live' : conn === 'connecting' ? 'Connecting' : 'Offline';
  const liveSubtitle =
    conn === 'live'
      ? myName
        ? `Live chat · You are ${myName}`
        : 'Live chat · Pick a name to join'
      : conn === 'connecting'
        ? 'Connecting to live chat…'
        : 'Offline · trying to reconnect…';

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
                    <span className="msg-thread-preview">{livePreview}</span>
                    {unread > 0 && !isLive && (
                      <span className="msg-unread" aria-label={`${unread} unread messages`}>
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
          {q && !liveMatches && shown.length === 0 && (
            <div className="msg-empty-list">No conversations found</div>
          )}
        </div>
      </aside>

      <section className={`msg-chat ${mobileView === 'list' ? 'mobile-hidden' : ''}`}>
        {isLive ? (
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
              <span className="msg-avatar small msg-avatar-live" aria-hidden="true">
                <GlobeIcon size={17} />
              </span>
              <div className="msg-chat-name">
                <b>Everyone</b>
                <small>{liveSubtitle}</small>
              </div>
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
            </header>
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
                    maxLength={MAX_NAME}
                  />
                  <button type="submit" className="btn primary" disabled={!nameDraft.trim()}>
                    Join chat
                  </button>
                </form>
                <p className="msg-join-note">Keep it friendly. Everyone can see these messages.</p>
              </div>
            ) : (
              <>
                <div className="msg-scroll" ref={scrollRef}>
                  {live.length === 0 && (
                    <div className="msg-live-empty">
                      {conn !== 'live'
                        ? 'Connecting to the live chat…'
                        : historyReady
                          ? 'No messages yet. Say hello!'
                          : 'Loading recent messages…'}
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
                          <span className="msg-sender" style={{ color: colorFor(m.cid) }}>
                            {m.name}
                          </span>
                        )}
                        <div className="msg-bubble">{m.text}</div>
                        <span className="msg-time">{m.pending ? 'Sending…' : timeLabel(m.time)}</span>
                      </div>
                    );
                  })}
                </div>

                <form className="msg-compose" onSubmit={send}>
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={conn === 'live' ? 'Message everyone' : 'Waiting for the live chat…'}
                    aria-label="Write a message"
                    maxLength={MAX_TEXT}
                  />
                  <button
                    type="submit"
                    className="msg-send"
                    disabled={!draft.trim() || conn !== 'live'}
                    aria-label="Send"
                  >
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
                  </button>
                </form>
              </>
            )}
          </>
        ) : active ? (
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
              </button>
            </form>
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
              maxLength={MAX_NAME}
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

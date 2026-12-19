import { useCallback, useEffect, useRef, useState } from 'react';
import type { MqttClient } from 'mqtt';
import { uid } from '../hooks';

/*
 * The live chat uses the free public HiveMQ MQTT test broker. Anyone can read
 * the chat topic, so the chat is public and never private. Each message is a
 * retained MQTT message with a 12-hour expiry, which gives new visitors recent
 * chat history. Messages are not stored in the browser.
 */
const BROKER_URL = 'wss://broker.hivemq.com:8884/mqtt';
const CHAT_PREFIX = 'ipadosweb/v1/room-damon-a7k2p9/m/';
const MAX_NAME = 24;
const MAX_TEXT = 500;
const MAX_MESSAGES = 120;
const MAX_PAYLOAD_BYTES = 2048;
const MESSAGE_HOURS = 12;
const RATE_LIMIT_MS = 400;
const SEND_TIMEOUT_MS = 5000;
const HISTORY_WAIT_MS = 700;
const HISTORY_FALLBACK_MS = 8000;
const SENDER_COLORS = 10;

export type ChatStatus = 'connecting' | 'live' | 'offline';
export type SendResult = 'sent' | 'offline' | 'slow';

export interface LiveMessage {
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

export const MAX_CHAT_NAME = MAX_NAME;
export const MAX_CHAT_TEXT = MAX_TEXT;

/** Pick one of the theme-aware sender name colors (see --msg-sender-N in the CSS). */
export function senderColor(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return `var(--msg-sender-${h % SENDER_COLORS})`;
}

/** Trim a chat name and cut it to the maximum length. */
export function cleanName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME);
}

/* Read a live chat payload. Drop anything that is too big or has the wrong shape. */
function parseLive(payload: Uint8Array): Incoming | null {
  try {
    if (payload.length > MAX_PAYLOAD_BYTES) return null;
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

/**
 * Live public chat connection and message list.
 * `liveActive` is true while the live chat is the open conversation.
 */
export function useLiveChat(chatId: string, liveActive: boolean) {
  const [messages, setMessages] = useState<LiveMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>('connecting');
  const [historyReady, setHistoryReady] = useState(false);
  const [unread, setUnread] = useState(0);
  const [announce, setAnnounce] = useState('');

  const chatIdRef = useRef(chatId);
  chatIdRef.current = chatId;
  const activeRef = useRef(liveActive);
  activeRef.current = liveActive;
  const joinedAtRef = useRef(Date.now());
  const clientRef = useRef<MqttClient | null>(null);
  const lastSendRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (liveActive) setUnread(0);
  }, [liveActive, messages.length]);

  useEffect(() => {
    if (status === 'offline') setAnnounce('Live chat is offline. Trying to reconnect.');
  }, [status]);

  const addIncoming = useCallback((m: Incoming) => {
    const mine = m.cid === chatIdRef.current;
    setMessages((prev) => {
      const idx = prev.findIndex((x) => x.id === m.id);
      if (idx >= 0) {
        const copy = prev.slice();
        copy[idx] = { id: m.id, cid: m.cid, name: m.name, text: m.text, time: m.time, mine: copy[idx].mine || mine };
        return copy;
      }
      return sortLive([...prev, { id: m.id, cid: m.cid, name: m.name, text: m.text, time: m.time, mine }]);
    });
    /* Only tell the user about messages that are new, not about loaded history. */
    if (!mine && m.time > joinedAtRef.current) {
      if (activeRef.current) setAnnounce(`${m.name}: ${m.text.slice(0, 100)}`);
      else setUnread((u) => Math.min(99, u + 1));
    }
  }, []);

  /* Keep one live connection open while Messages is open. Load the MQTT client only now. */
  useEffect(() => {
    let cancelled = false;
    let everConnected = false;
    let hadTrouble = false;
    let historyTimer = 0;
    let client: MqttClient | null = null;

    const markHistory = () => {
      if (cancelled) return;
      window.clearTimeout(historyTimer);
      setHistoryReady(true);
    };
    /* Do not wait forever for history if the subscription never answers. */
    historyTimer = window.setTimeout(markHistory, HISTORY_FALLBACK_MS);

    const updateStatus = () => {
      if (cancelled) return;
      if (client && client.connected) setStatus('live');
      else setStatus(everConnected || hadTrouble ? 'offline' : 'connecting');
    };

    const start = async () => {
      let mqtt: typeof import('mqtt');
      try {
        mqtt = await import('mqtt');
      } catch {
        hadTrouble = true;
        updateStatus();
        return;
      }
      if (cancelled) return;
      const c = mqtt.connect(BROKER_URL, {
        clientId: `ipadosweb-${chatId.slice(0, 18)}-${Math.random().toString(16).slice(2, 8)}`,
        clean: true,
        keepalive: 30,
        connectTimeout: 8000,
        reconnectPeriod: 4000,
        protocolVersion: 5,
        resubscribe: true,
      });
      client = c;
      clientRef.current = c;
      c.on('connect', () => {
        if (cancelled) return;
        everConnected = true;
        updateStatus();
        c.subscribe(`${CHAT_PREFIX}+`, { qos: 0 }, (err) => {
          if (cancelled || err) return;
          /* Give the retained messages a moment to arrive before calling the chat empty. */
          window.clearTimeout(historyTimer);
          historyTimer = window.setTimeout(markHistory, HISTORY_WAIT_MS);
        });
      });
      c.on('message', (_topic, payload) => {
        if (cancelled) return;
        const m = parseLive(payload);
        if (m) addIncoming(m);
      });
      c.on('close', () => {
        hadTrouble = true;
        updateStatus();
      });
      c.on('offline', updateStatus);
      c.on('error', () => {
        hadTrouble = true;
        updateStatus();
      });
    };
    void start();

    return () => {
      cancelled = true;
      window.clearTimeout(historyTimer);
      clientRef.current = null;
      if (client) {
        try {
          client.end(true);
        } catch {
          /* The client may already be closed. */
        }
      }
    };
  }, [chatId, addIncoming]);

  /* Clear the "Sending…" fallback timers when Messages closes. */
  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  const send = useCallback((rawText: string, rawName: string): SendResult => {
    const text = rawText.trim().slice(0, MAX_TEXT);
    const name = cleanName(rawName);
    const c = clientRef.current;
    if (!text || !name) return 'offline';
    if (!c || !c.connected) return 'offline';
    const now = Date.now();
    if (now - lastSendRef.current < RATE_LIMIT_MS) return 'slow';
    const msg: LiveMessage = {
      id: uid('m'),
      cid: chatIdRef.current,
      name,
      text,
      time: now,
      mine: true,
      pending: true,
    };
    c.publish(
      `${CHAT_PREFIX}${msg.id}`,
      JSON.stringify({ v: 1, id: msg.id, cid: msg.cid, name: msg.name, text: msg.text, t: msg.time }),
      { qos: 0, retain: true, properties: { messageExpiryInterval: MESSAGE_HOURS * 3600 } },
    );
    lastSendRef.current = now;
    setMessages((prev) => sortLive([...prev, msg]));
    /* If no echo comes back, stop saying "Sending…" after a few seconds. */
    const timer = window.setTimeout(() => {
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, pending: false } : m)));
    }, SEND_TIMEOUT_MS);
    timersRef.current.push(timer);
    return 'sent';
  }, []);

  return { messages, status, historyReady, unread, announce, send };
}

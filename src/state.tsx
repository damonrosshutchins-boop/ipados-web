import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  AppId,
  AppOrSystem,
  OSNotification,
  OSState,
  Phase,
} from './types';
import { dateKey, uid } from './hooks';

export const STORAGE_KEY = 'ipados-web-state-v1';
export const OS_VERSION = 1;

function dayKey(offset: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return dateKey(d);
}

const nowMinus = (mins: number) => Date.now() - mins * 60000;
const todayStamp = () => {
  const d = new Date();
  d.setHours(9, 41, 0, 0);
  return d.getTime();
};

export function createDefaultState(): OSState {
  return {
    version: OS_VERSION,
    setupComplete: false,
    account: { signedIn: false, name: '', email: '' },
    deviceName: "iPad",
    passcode: null,
    theme: 'auto',
    wallpaper: 'sequoia',
    brightness: 0.9,
    volume: 0.7,
    wifi: true,
    wifiNetwork: 'Home Wi-Fi',
    bluetooth: true,
    airplane: false,
    cellular: true,
    dnd: false,
    rotationLock: false,
    lowPower: false,
    trueTone: true,
    keyboardClicks: true,
    hour24: false,
    language: 'English',
    region: 'United States',
    autoLock: 5,
    textSize: 1,
    boldText: false,
    reduceMotion: false,
    showRecentInDock: true,
    chatName: '',
    chatId: uid('guest'),
    appNotifications: {
      notes: true,
      calendar: true,
      photos: true,
      camera: true,
      music: true,
      weather: true,
      settings: true,
      system: true,
      messages: true,
      mail: true,
      maps: true,
      reminders: true,
      files: true,
      stocks: true,
      freeform: true,
      appstore: true,
      tips: true,
    },
    notes: [
      {
        id: 'note-welcome',
        title: 'Welcome to iPadOS Web',
        body:
          'This is a fan-made simulation of iPadOS that runs in your browser.\n\n' +
          'Things to try:\n' +
          '• Open apps from the Home screen or the Dock.\n' +
          '• Swipe, drag, or click the page dots to see Today View and the App Library.\n' +
          '• Pull down from the top-right corner for Control Center.\n' +
          '• Pull down from the top-left corner for Notification Center.\n' +
          '• Open Settings to change the wallpaper, theme, passcode, and more.\n' +
          '• Drag up from the bottom bar to see all open apps. Swipe a card up or click × to close an app.\n' +
          '• Press the ••• button at the top of an app for Split View and the App Switcher.\n\n' +
          'Your notes, settings, and photos stay in this browser.',
        updatedAt: todayStamp(),
        pinned: true,
      },
      {
        id: 'note-groceries',
        title: 'Grocery list',
        body: 'Oat milk\nSourdough bread\nStrawberries\nCoffee beans\nDark chocolate',
        updatedAt: nowMinus(220),
        pinned: false,
      },
      {
        id: 'note-ideas',
        title: 'Weekend ideas',
        body: 'Hike the coastal trail\nTry the new ramen place\nFinish reading chapter 4\nCall Grandma',
        updatedAt: nowMinus(1500),
        pinned: false,
      },
    ],
    events: [
      { id: 'ev-1', title: 'Design review', date: dayKey(0), start: '10:30', color: 'blue' },
      { id: 'ev-2', title: 'Coffee with Alex', date: dayKey(1), start: '09:00', color: 'orange' },
      { id: 'ev-3', title: 'Team standup', date: dayKey(2), start: '11:00', color: 'green' },
      { id: 'ev-4', title: 'Movie night', date: dayKey(4), start: '20:00', color: 'purple' },
      { id: 'ev-5', title: 'Plan weekend trip', date: dayKey(7), start: '18:30', color: 'red' },
    ],
    photos: [
      ['Golden Hour', 0],
      ['Ocean Drive', 1],
      ['Blue Ridge', 2],
      ['Dune Sea', 3],
      ['Stargazer', 4],
      ['Misty Pines', 5],
      ['Northern Lights', 6],
      ['Mirror Lake', 7],
      ['Spring Bloom', 8],
      ['Tidal Pools', 9],
      ['Canyon Fire', 10],
      ['Violet Sky', 11],
    ].map(([title, style], i) => ({
      id: `photo-${i + 1}`,
      title: title as string,
      style: style as number,
      favorite: i === 0 || i === 6 || i === 7,
      date: `2026-12-${String(18 - i).padStart(2, '0')}`,
    })),
    reminders: [
      { id: 'rem-1', title: 'Pick up the iPad case', done: false, list: 'Reminders' },
      { id: 'rem-2', title: 'Reply to Maya about lunch', done: false, list: 'Reminders' },
      { id: 'rem-3', title: 'Try Split View with two apps', done: true, list: 'Reminders' },
    ],
    threads: [
      {
        id: 'thread-maya',
        name: 'Maya Chen',
        color: '#ff9500',
        messages: [
          { id: 'm1', fromMe: false, text: 'Are we still on for lunch at 12:30?', time: nowMinus(180) },
          { id: 'm2', fromMe: true, text: 'Yes! See you at the cafe.', time: nowMinus(170) },
          {
            id: 'm3',
            fromMe: false,
            text: 'Great. I will bring my iPad so you can see the new demo.',
            time: nowMinus(160),
          },
        ],
      },
      {
        id: 'thread-dad',
        name: 'Dad',
        color: '#34c759',
        messages: [
          { id: 'm4', fromMe: false, text: 'Did you see the game last night?', time: nowMinus(60 * 26) },
          { id: 'm5', fromMe: true, text: 'Yes! What a finish.', time: nowMinus(60 * 25) },
        ],
      },
      {
        id: 'thread-design',
        name: 'Design Team',
        color: '#af52de',
        messages: [
          { id: 'm6', fromMe: false, text: 'The new icons look much better.', time: nowMinus(60 * 50) },
          { id: 'm7', fromMe: true, text: 'Thanks! The passcode screen is next.', time: nowMinus(60 * 49) },
          { id: 'm8', fromMe: false, text: 'Send a screenshot when it is ready.', time: nowMinus(60 * 48) },
        ],
      },
    ],
    sketch: null,
    notifications: [
      {
        id: 'notif-1',
        app: 'calendar',
        title: 'Design review',
        body: 'Starts today at 10:30 AM',
        time: nowMinus(25),
      },
      {
        id: 'notif-2',
        app: 'notes',
        title: 'Welcome to iPadOS Web',
        body: 'Open Notes to see what you can do in this demo.',
        time: nowMinus(130),
      },
      {
        id: 'notif-3',
        app: 'system',
        title: 'Welcome',
        body: 'This is a fan-made simulation. It is not affiliated with Apple.',
        time: nowMinus(300),
      },
    ],
    recentApps: [],
  };
}

const APP_IDS: AppId[] = [
  'settings',
  'safari',
  'notes',
  'photos',
  'camera',
  'calculator',
  'weather',
  'clock',
  'music',
  'calendar',
  'messages',
  'mail',
  'maps',
  'reminders',
  'files',
  'stocks',
  'freeform',
  'appstore',
  'tips',
];

const WALLPAPER_IDS = ['sequoia', 'ocean', 'aurora', 'bloom', 'midnight', 'sahara', 'lagoon', 'graphite'];

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function clampNum(v: unknown, fallback: number, min: number, max: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
}

/** Merge saved data over defaults, and drop fields with the wrong shape. */
function sanitizeState(parsed: Partial<OSState>, base: OSState): OSState {
  const p = parsed as Record<string, unknown>;
  const merged: OSState = {
    ...base,
    ...parsed,
    version: OS_VERSION,
    setupComplete: typeof p.setupComplete === 'boolean' ? p.setupComplete : base.setupComplete,
    account: isRecord(p.account)
      ? {
          signedIn: p.account.signedIn === true,
          name: typeof p.account.name === 'string' ? p.account.name : '',
          email: typeof p.account.email === 'string' ? p.account.email : '',
        }
      : base.account,
    deviceName: typeof p.deviceName === 'string' && p.deviceName.trim() ? p.deviceName : base.deviceName,
    passcode: typeof p.passcode === 'string' && /^\d{4}$/.test(p.passcode) ? p.passcode : null,
    theme: p.theme === 'light' || p.theme === 'dark' || p.theme === 'auto' ? p.theme : base.theme,
    wallpaper: typeof p.wallpaper === 'string' && WALLPAPER_IDS.includes(p.wallpaper) ? p.wallpaper : base.wallpaper,
    brightness: clampNum(p.brightness, base.brightness, 0.25, 1),
    volume: clampNum(p.volume, base.volume, 0, 1),
    textSize: clampNum(p.textSize, base.textSize, 0.85, 1.3),
    autoLock: clampNum(p.autoLock, base.autoLock, 0, 60),
    hour24: typeof p.hour24 === 'boolean' ? p.hour24 : base.hour24,
    language: typeof p.language === 'string' ? p.language : base.language,
    region: typeof p.region === 'string' ? p.region : base.region,
    wifi: typeof p.wifi === 'boolean' ? p.wifi : base.wifi,
    wifiNetwork: typeof p.wifiNetwork === 'string' ? p.wifiNetwork : null,
    chatName: typeof p.chatName === 'string' ? p.chatName.trim().slice(0, 24) : base.chatName,
    chatId:
      typeof p.chatId === 'string' && /^[\w-]{4,40}$/.test(p.chatId) ? p.chatId : base.chatId,
    appNotifications: {
      ...base.appNotifications,
      ...(isRecord(p.appNotifications)
        ? (Object.fromEntries(
            Object.entries(p.appNotifications).filter(([, v]) => typeof v === 'boolean'),
          ) as Record<string, boolean>)
        : {}),
    },
  };
  merged.notes = Array.isArray(p.notes)
    ? p.notes
        .filter(isRecord)
        .filter((n) => typeof n.id === 'string' && typeof n.title === 'string' && typeof n.body === 'string')
        .map((n) => ({
          id: n.id as string,
          title: n.title as string,
          body: n.body as string,
          updatedAt: typeof n.updatedAt === 'number' ? n.updatedAt : Date.now(),
          pinned: n.pinned === true,
        }))
    : base.notes;
  merged.events = Array.isArray(p.events)
    ? p.events
        .filter(isRecord)
        .filter(
          (e) =>
            typeof e.id === 'string' &&
            typeof e.title === 'string' &&
            typeof e.date === 'string' &&
            /^\d{4}-\d{2}-\d{2}$/.test(e.date),
        )
        .map((e) => ({
          id: e.id as string,
          title: e.title as string,
          date: e.date as string,
          start: typeof e.start === 'string' && /^\d{2}:\d{2}$/.test(e.start) ? e.start : '09:00',
          color: typeof e.color === 'string' ? e.color : 'blue',
        }))
    : base.events;
  merged.reminders = Array.isArray(p.reminders)
    ? p.reminders
        .filter(isRecord)
        .filter((r) => typeof r.id === 'string' && typeof r.title === 'string')
        .map((r) => ({
          id: r.id as string,
          title: r.title as string,
          done: r.done === true,
          list: typeof r.list === 'string' ? r.list : 'Reminders',
        }))
    : base.reminders;
  merged.threads = Array.isArray(p.threads)
    ? p.threads
        .filter(isRecord)
        .filter((t) => typeof t.id === 'string' && typeof t.name === 'string')
        .map((t) => ({
          id: t.id as string,
          name: t.name as string,
          color: typeof t.color === 'string' ? t.color : '#0a84ff',
          messages: Array.isArray(t.messages)
            ? t.messages
                .filter(isRecord)
                .filter((m) => typeof m.id === 'string' && typeof m.text === 'string')
                .map((m) => ({
                  id: m.id as string,
                  fromMe: m.fromMe === true,
                  text: m.text as string,
                  time: typeof m.time === 'number' ? m.time : Date.now(),
                }))
            : [],
        }))
    : base.threads;
  merged.sketch =
    typeof p.sketch === 'string' && p.sketch.startsWith('data:image/') ? p.sketch : null;
  merged.photos = Array.isArray(p.photos)
    ? p.photos
        .filter(isRecord)
        .filter((ph) => typeof ph.id === 'string')
        .map((ph) => ({
          id: ph.id as string,
          title: typeof ph.title === 'string' ? ph.title : 'Photo',
          style: clampNum(ph.style, 0, 0, 11),
          favorite: ph.favorite === true,
          date: typeof ph.date === 'string' ? ph.date : '',
          ...(typeof ph.src === 'string' && ph.src.startsWith('data:image/')
            ? { src: ph.src }
            : {}),
        }))
    : base.photos;
  merged.notifications = Array.isArray(p.notifications)
    ? p.notifications
        .filter(isRecord)
        .filter((n) => typeof n.id === 'string' && typeof n.title === 'string')
        .map((n) => ({
          id: n.id as string,
          app: APP_IDS.includes(n.app as AppId) || n.app === 'system' ? (n.app as AppOrSystem) : 'system',
          title: n.title as string,
          body: typeof n.body === 'string' ? n.body : '',
          time: typeof n.time === 'number' ? n.time : Date.now(),
        }))
    : base.notifications;
  merged.recentApps = Array.isArray(p.recentApps)
    ? (p.recentApps.filter((a) => APP_IDS.includes(a as AppId)) as AppId[]).slice(0, APP_IDS.length)
    : base.recentApps;
  return merged;
}

function loadState(): OSState {
  const base = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (isRecord(parsed) && parsed.version === OS_VERSION) {
        return sanitizeState(parsed as Partial<OSState>, base);
      }
    }
  } catch {
    // Ignore broken saved data and start fresh.
  }
  return base;
}

export interface LaunchInfo {
  app: AppId;
  arg?: string;
  n: number;
}

interface UIState {
  phase: Phase;
  activeApp: AppId | null;
  splitApp: AppId | null;
  ccOpen: boolean;
  ncOpen: boolean;
  spotlightOpen: boolean;
  switcherOpen: boolean;
  lastLaunch: LaunchInfo | null;
}

interface OSContextValue {
  state: OSState;
  update: (patch: Partial<OSState> | ((s: OSState) => Partial<OSState>)) => void;
  resetAll: () => void;

  phase: Phase;
  activeApp: AppId | null;
  splitApp: AppId | null;
  ccOpen: boolean;
  ncOpen: boolean;
  spotlightOpen: boolean;
  switcherOpen: boolean;
  lastLaunch: LaunchInfo | null;

  openApp: (id: AppId, arg?: string) => void;
  goHome: () => void;
  lock: () => void;
  unlock: () => void;
  finishSetup: () => void;
  setSplitApp: (id: AppId | null) => void;
  closeApp: (id: AppId) => void;

  toggleCC: () => void;
  toggleNC: () => void;
  openSpotlight: () => void;
  closeSpotlight: () => void;
  openSwitcher: () => void;
  closeSwitcher: () => void;
  closeOverlays: () => void;

  notify: (n: { app: AppOrSystem; title: string; body: string }) => void;
  clearNotifications: () => void;
  dismissNotification: (id: string) => void;

  toast: (text: string) => void;
  toastMsg: string | null;
}

const OSContext = createContext<OSContextValue | null>(null);

export function OSProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<OSState>(() => loadState());
  const [ui, setUi] = useState<UIState>(() => ({
    phase: state.setupComplete ? 'lock' : 'setup',
    activeApp: null,
    splitApp: null,
    ccOpen: false,
    ncOpen: false,
    spotlightOpen: false,
    switcherOpen: false,
    lastLaunch: null,
  }));
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage may be full or blocked. The app still works in memory.
    }
  }, [state]);

  const update = useCallback((patch: Partial<OSState> | ((s: OSState) => Partial<OSState>)) => {
    setState((s) => {
      const part = typeof patch === 'function' ? patch(s) : patch;
      return { ...s, ...part };
    });
  }, []);

  const toast = useCallback((text: string) => {
    setToastMsg(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const notify = useCallback((n: { app: AppOrSystem; title: string; body: string }) => {
    setState((s) => {
      if (s.dnd || s.appNotifications[n.app] === false) return s;
      const item: OSNotification = { ...n, id: uid('notif'), time: Date.now() };
      return { ...s, notifications: [item, ...s.notifications].slice(0, 30) };
    });
  }, []);

  const clearNotifications = useCallback(() => {
    setState((s) => ({ ...s, notifications: [] }));
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setState((s) => ({ ...s, notifications: s.notifications.filter((n) => n.id !== id) }));
  }, []);

  const openApp = useCallback((id: AppId, arg?: string) => {
    setState((s) => ({
      ...s,
      recentApps: [id, ...s.recentApps.filter((a) => a !== id)].slice(0, APP_IDS.length),
    }));
    setUi((u) => ({
      ...u,
      phase: u.phase === 'setup' ? 'setup' : 'desktop',
      activeApp: id,
      splitApp: null,
      ccOpen: false,
      ncOpen: false,
      spotlightOpen: false,
      switcherOpen: false,
      lastLaunch: { app: id, arg, n: (u.lastLaunch?.n ?? 0) + 1 },
    }));
  }, []);

  const goHome = useCallback(() => {
    setUi((u) => ({
      ...u,
      activeApp: null,
      splitApp: null,
      ccOpen: false,
      ncOpen: false,
      spotlightOpen: false,
      switcherOpen: false,
    }));
  }, []);

  const lock = useCallback(() => {
    setUi((u) => ({
      ...u,
      phase: 'lock',
      splitApp: null,
      ccOpen: false,
      ncOpen: false,
      spotlightOpen: false,
      switcherOpen: false,
    }));
  }, []);

  const unlock = useCallback(() => {
    setUi((u) => ({ ...u, phase: 'desktop', ncOpen: false, ccOpen: false }));
  }, []);

  const finishSetup = useCallback(() => {
    setState((s) => ({
      ...s,
      setupComplete: true,
      notifications: [
        {
          id: uid('notif'),
          app: 'system',
          title: 'Welcome to iPadOS Web',
          body: 'This is a fan-made simulation. Your data stays in this browser.',
          time: Date.now(),
        },
        ...s.notifications,
      ],
    }));
    setUi((u) => ({ ...u, phase: 'desktop', activeApp: null, splitApp: null, lastLaunch: null }));
  }, []);

  const resetAll = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState(createDefaultState());
    setUi({
      phase: 'setup',
      activeApp: null,
      splitApp: null,
      ccOpen: false,
      ncOpen: false,
      spotlightOpen: false,
      switcherOpen: false,
      lastLaunch: null,
    });
  }, []);

  const setSplitApp = useCallback((id: AppId | null) => {
    if (id) {
      // The Split View app is an open app too, so give it a card in the App Switcher.
      setState((s) => ({
        ...s,
        recentApps: [id, ...s.recentApps.filter((a) => a !== id)].slice(0, APP_IDS.length),
      }));
    }
    setUi((u) => ({ ...u, splitApp: id }));
  }, []);

  const closeApp = useCallback((id: AppId) => {
    setState((s) => ({ ...s, recentApps: s.recentApps.filter((a) => a !== id) }));
    setUi((u) => {
      if (u.activeApp === id) return { ...u, activeApp: u.splitApp ?? null, splitApp: null };
      if (u.splitApp === id) return { ...u, splitApp: null };
      return u;
    });
  }, []);

  const toggleCC = useCallback(() => {
    setUi((u) => ({ ...u, ccOpen: !u.ccOpen, ncOpen: false, spotlightOpen: false, switcherOpen: false }));
  }, []);

  const toggleNC = useCallback(() => {
    setUi((u) => ({ ...u, ncOpen: !u.ncOpen, ccOpen: false, spotlightOpen: false, switcherOpen: false }));
  }, []);

  const openSpotlight = useCallback(() => {
    setUi((u) => ({ ...u, spotlightOpen: true, ccOpen: false, ncOpen: false, switcherOpen: false }));
  }, []);

  const closeSpotlight = useCallback(() => {
    setUi((u) => ({ ...u, spotlightOpen: false }));
  }, []);

  const openSwitcher = useCallback(() => {
    setUi((u) => ({ ...u, switcherOpen: true, ccOpen: false, ncOpen: false, spotlightOpen: false }));
  }, []);

  const closeSwitcher = useCallback(() => {
    setUi((u) => ({ ...u, switcherOpen: false }));
  }, []);

  const closeOverlays = useCallback(() => {
    setUi((u) => ({ ...u, ccOpen: false, ncOpen: false, spotlightOpen: false, switcherOpen: false }));
  }, []);

  // Auto-Lock: lock the iPad after a period without input.
  useEffect(() => {
    if (ui.phase !== 'desktop' || state.autoLock <= 0) return;
    const ms = state.autoLock * 60000;
    let timer = window.setTimeout(lock, ms);
    const reset = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(lock, ms);
    };
    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, [ui.phase, state.autoLock, lock]);

  const value = useMemo<OSContextValue>(
    () => ({
      state,
      update,
      resetAll,
      phase: ui.phase,
      activeApp: ui.activeApp,
      splitApp: ui.splitApp,
      ccOpen: ui.ccOpen,
      ncOpen: ui.ncOpen,
      spotlightOpen: ui.spotlightOpen,
      switcherOpen: ui.switcherOpen,
      lastLaunch: ui.lastLaunch,
      openApp,
      goHome,
      lock,
      unlock,
      finishSetup,
      setSplitApp,
      closeApp,
      toggleCC,
      toggleNC,
      openSpotlight,
      closeSpotlight,
      openSwitcher,
      closeSwitcher,
      closeOverlays,
      notify,
      clearNotifications,
      dismissNotification,
      toast,
      toastMsg,
    }),
    [
      state, update, resetAll, ui.phase, ui.activeApp, ui.splitApp, ui.ccOpen, ui.ncOpen,
      ui.spotlightOpen, ui.switcherOpen, ui.lastLaunch, openApp, goHome, lock, unlock,
      finishSetup, setSplitApp, closeApp, toggleCC, toggleNC, openSpotlight, closeSpotlight,
      openSwitcher, closeSwitcher, closeOverlays, notify, clearNotifications, dismissNotification,
      toast, toastMsg,
    ],
  );

  return <OSContext.Provider value={value}>{children}</OSContext.Provider>;
}

export function useOS(): OSContextValue {
  const ctx = useContext(OSContext);
  if (!ctx) throw new Error('useOS must be used inside OSProvider');
  return ctx;
}

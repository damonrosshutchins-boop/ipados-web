import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { useOS } from '../state';
import { dateKey, formatDateLong, formatHHMM, parseDateKey, useMediaQuery, useNow } from '../hooks';
import { APP_LIST, APP_NAMES, WIDGET_APP, WIDGET_NAMES } from '../apps/meta';
import type { AppId, HomeItem } from '../types';
import { homeGridDims, packHomeItems } from '../homeLayout';
import { AppIcon } from './AppIcon';
import { PhotoArt } from './PhotoArt';
import { Dock } from './Dock';
import { WidgetVisual } from './HomeWidgets';
import { WidgetGallery } from './WidgetGallery';
import { WEATHER_CITIES } from '../apps/weatherData';
import { GridIcon, MinusIcon, PencilIcon, PlusIcon, SearchIcon } from '../icons';

const PAGE_LABELS = ['Today View', 'Home Screen', 'App Library'];

export const LIBRARY_CATEGORIES: Array<{ name: string; apps: AppId[] }> = [
  { name: 'Suggestions', apps: ['safari', 'messages', 'notes', 'music'] },
  { name: 'Communication', apps: ['messages', 'mail'] },
  { name: 'Information', apps: ['weather', 'calendar', 'stocks', 'maps'] },
  { name: 'Creativity', apps: ['photos', 'camera', 'freeform', 'music'] },
  { name: 'Productivity', apps: ['notes', 'reminders', 'files'] },
  { name: 'Utilities', apps: ['calculator', 'clock', 'appstore', 'tips'] },
  { name: 'System', apps: ['settings'] },
];

/* ---------- Today View widgets ---------- */

function WeatherWidget() {
  const city = WEATHER_CITIES[0];
  return (
    <div className="widget widget-weather widget-span-2">
      <div className="widget-weather-main">
        <div>
          <div className="widget-weather-city">{city.name}</div>
          <div className="widget-weather-temp">{city.temp}°</div>
          <div className="widget-weather-cond">{city.condition}</div>
        </div>
        <div className="widget-weather-sun" aria-hidden="true" />
      </div>
      <div className="widget-weather-foot">
        <span className="widget-weather-hl">
          H:{city.high}° L:{city.low}°
        </span>
        <div className="widget-weather-hours">
          {city.hourly.slice(0, 6).map((h) => (
            <div key={h.time}>
              <small>{h.time}</small>
              <b>{h.temp}°</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CalendarWidget() {
  const { state } = useOS();
  const today = new Date();
  const todayK = dateKey(today);
  const upcoming = state.events
    .filter((e) => e.date >= todayK)
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
    .slice(0, 3);

  return (
    <div className="widget widget-calendar">
      <div className="widget-cal-top">
        <div>
          <div className="widget-kicker red">{today.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase()}</div>
          <div className="widget-day">{today.getDate()}</div>
        </div>
        <div className="widget-cal-month">
          {today.toLocaleDateString('en-US', { month: 'long' })}
          <small>Upcoming</small>
        </div>
      </div>
      <div className="widget-events">
        {upcoming.length === 0 && <div className="widget-empty">No upcoming events</div>}
        {upcoming.map((ev) => {
          const d = parseDateKey(ev.date);
          return (
            <div key={ev.id} className="widget-event">
              <span className={`ev-dot color-${ev.color}`} />
              <div className="widget-event-text">
                <b>{ev.title}</b>
                <small>
                  {d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} ·{' '}
                  {formatHHMM(ev.start, state.hour24)}
                </small>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BatteriesWidget() {
  const items = [
    { name: 'iPad', pct: 78, icon: <GridIcon size={16} /> },
    { name: 'AirPods Pro', pct: 64, icon: <span className="battery-device-dot" /> },
    { name: 'Apple Pencil', pct: 100, icon: <PencilIcon size={16} /> },
  ];
  return (
    <div className="widget widget-batteries">
      <div className="widget-title">Batteries</div>
      <div className="battery-list">
        {items.map((it) => (
          <div key={it.name} className="battery-row">
            <span className="battery-device">{it.icon}</span>
            <span className="battery-name">{it.name}</span>
            <span className="battery-pct">{it.pct}%</span>
            <span className="battery-mini">
              <span style={{ width: `${it.pct}%` }} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PhotosWidget() {
  const { openApp } = useOS();
  return (
    <div
      className="widget widget-photos widget-span-2 clickable"
      role="button"
      tabIndex={0}
      onClick={() => openApp('photos')}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') openApp('photos');
      }}
    >
      <div className="widget-title">Photos</div>
      <div className="widget-photo-grid">
        {[0, 6, 7, 2, 4, 11].map((s) => (
          <div key={s} className="widget-photo">
            <PhotoArt style={s} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Home Screen grid helpers ---------- */

function DockLabel({ id }: { id: AppId }) {
  return <span className="app-label">{APP_NAMES[id]}</span>;
}

export function HomeScreen() {
  const { state, activeApp, openApp, openSpotlight, openSwitcher, addHomeApp, removeHomeItem, moveHomeItem, toast } =
    useOS();
  const now = useNow(30000);
  const narrow = useMediaQuery('(max-width: 760px)');
  const tall = useMediaQuery('(min-height: 950px)');
  const { cols, rows } = homeGridDims(narrow, tall);
  const visible = packHomeItems(state.homeItems, cols, rows);
  const hiddenApps = state.homeItems.filter((it) => it.type === 'app' && !visible.has(it.id)).length;
  const hiddenWidgets = state.homeItems.filter((it) => it.type === 'widget' && !visible.has(it.id)).length;
  const hiddenCount = hiddenApps + hiddenWidgets;
  const hiddenNote =
    hiddenCount === 0
      ? null
      : hiddenWidgets > 0 && hiddenApps > 0
        ? `${hiddenCount} items do not fit on this page. Apps stay in the App Library; remove an item to show the hidden widgets.`
        : hiddenWidgets > 0
          ? `${hiddenWidgets === 1 ? '1 widget does not' : `${hiddenWidgets} widgets do not`} fit on this page. Remove an item to show ${hiddenWidgets === 1 ? 'it' : 'them'}.`
          : `${hiddenCount === 1 ? '1 item does not' : `${hiddenCount} items do not`} fit on this page. Apps stay in the App Library.`;
  const onHomeIds = new Set<string>();
  for (const it of state.homeItems) if (it.type === 'app') onHomeIds.add(it.app);

  const scrollerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);
  const pageRef = useRef(1);
  pageRef.current = page;

  /* Edit mode (jiggle) and the widget gallery. */
  const [editing, setEditing] = useState(false);
  const editingRef = useRef(editing);
  editingRef.current = editing;
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const addWidgetRef = useRef<HTMLButtonElement>(null);
  const galleryWasOpenRef = useRef(false);

  const dragRef = useRef<{
    id: number;
    startX: number;
    startLeft: number;
    startY: number;
    moved: boolean;
    vertical: boolean;
    touch: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);
  /* The page a click or drag asked for while the scroller is still moving there. */
  const targetRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  const longPressRef = useRef<{ timer: number; x: number; y: number } | null>(null);
  const longPressFiredRef = useRef(false);
  const reorderRef = useRef<{
    pointerId: number;
    id: string;
    startX: number;
    startY: number;
    active: boolean;
  } | null>(null);

  const clearTimer = (ref: { current: number | null }) => {
    if (ref.current) {
      window.clearTimeout(ref.current);
      ref.current = null;
    }
  };

  /* Keep the click that follows a drag from opening an app. */
  const blockNextClick = () => {
    suppressClickRef.current = true;
    clearTimer(suppressTimerRef);
    suppressTimerRef.current = window.setTimeout(() => {
      suppressClickRef.current = false;
      suppressTimerRef.current = null;
    }, 150);
  };

  const cancelLongPress = () => {
    if (longPressRef.current) {
      window.clearTimeout(longPressRef.current.timer);
      longPressRef.current = null;
    }
  };

  /* Finish a page move: turn scroll snapping back on at the target page. */
  const settle = () => {
    clearTimer(settleTimerRef);
    const el = scrollerRef.current;
    const target = targetRef.current;
    targetRef.current = null;
    if (!el) return;
    el.classList.remove('dragging');
    /* If the smooth scroll did not finish, jump to the target page. */
    if (target !== null) {
      const want = el.clientWidth * target;
      if (Math.abs(el.scrollLeft - want) > 1) el.scrollLeft = want;
    }
  };

  useEffect(() => {
    const el = scrollerRef.current;
    if (el) el.scrollLeft = el.clientWidth;
    const onResize = () => {
      targetRef.current = null;
      clearTimer(settleTimerRef);
      const e2 = scrollerRef.current;
      if (e2) {
        e2.classList.remove('dragging');
        e2.scrollLeft = e2.clientWidth * pageRef.current;
      }
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      clearTimer(settleTimerRef);
      clearTimer(suppressTimerRef);
      cancelLongPress();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Leave edit mode when an app opens. */
  useEffect(() => {
    if (activeApp) {
      setEditing(false);
      setGalleryOpen(false);
    }
  }, [activeApp]);

  /* Esc closes the gallery first, then edit mode. */
  useEffect(() => {
    if (!editing && !galleryOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (galleryOpen) setGalleryOpen(false);
      else setEditing(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editing, galleryOpen]);

  /* Put focus back on "Add Widget" when the gallery closes. */
  useEffect(() => {
    if (galleryWasOpenRef.current && !galleryOpen && editing) addWidgetRef.current?.focus();
    galleryWasOpenRef.current = galleryOpen;
  }, [galleryOpen, editing]);

  const goToPage = (p: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    const target = Math.max(0, Math.min(2, p));
    if (target !== 1) {
      setEditing(false);
      setGalleryOpen(false);
    }
    const want = el.clientWidth * target;
    setPage(target);
    targetRef.current = target;
    clearTimer(settleTimerRef);
    if (state.reduceMotion || Math.abs(el.scrollLeft - want) <= 1) {
      el.scrollLeft = want;
      settle();
      return;
    }
    /* Keep snapping off while the smooth scroll runs so it cannot pull back. */
    el.classList.add('dragging');
    el.scrollTo({ left: want, behavior: 'smooth' });
    settleTimerRef.current = window.setTimeout(settle, 1400);
  };

  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    cancelLongPress();
    if (dragRef.current?.moved) return;
    const target = targetRef.current;
    if (target !== null) {
      /* Ignore the pages passing by. Settle when the smooth scroll arrives. */
      if (Math.abs(el.scrollLeft - el.clientWidth * target) <= 1) settle();
      return;
    }
    const p = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
    if (p !== pageRef.current && p >= 0 && p <= 2) {
      if (p !== 1) {
        setEditing(false);
        setGalleryOpen(false);
      }
      setPage(p);
    }
  };

  const lastPage = PAGE_LABELS.length - 1;
  const clampPage = (p: number) => Math.max(0, Math.min(lastPage, p));

  /* A mouse or pen drag moves the page by hand. A drag up opens the App Switcher.
     Touch screens swipe pages natively, and a swipe up opens the App Switcher. */
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    suppressClickRef.current = false;
    if (editingRef.current) return;
    const el = scrollerRef.current;
    if (!el) return;
    if (e.pointerType === 'touch') {
      dragRef.current = { id: e.pointerId, startX: e.clientX, startLeft: 0, startY: e.clientY, moved: false, vertical: false, touch: true };
      return;
    }
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragRef.current = { id: e.pointerId, startX: e.clientX, startLeft: el.scrollLeft, startY: e.clientY, moved: false, vertical: false, touch: false };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    const el = scrollerRef.current;
    if (!d || !el || d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const up = d.startY - e.clientY;
    if (d.touch) {
      if (d.vertical) {
        if (up >= 70) {
          dragRef.current = null;
          blockNextClick();
          openSwitcher();
        }
      } else if (up > 16 && up > Math.abs(dx)) {
        cancelLongPress();
        d.vertical = true;
      }
      return;
    }
    if (!d.moved) {
      if (up > 8 && up > Math.abs(dx)) {
        d.moved = true;
        d.vertical = true;
        cancelLongPress();
        blockNextClick();
        return;
      }
      if (Math.abs(dx) < 8) return;
      d.moved = true;
      cancelLongPress();
      suppressClickRef.current = true;
      targetRef.current = null;
      clearTimer(settleTimerRef);
      el.classList.add('dragging');
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* The pointer may no longer be active. */
      }
    }
    if (d.vertical) {
      if (up >= 60) {
        dragRef.current = null;
        blockNextClick();
        openSwitcher();
      }
      return;
    }
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    el.scrollLeft = Math.max(0, Math.min(max, d.startLeft - dx));
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    const el = scrollerRef.current;
    cancelLongPress();
    if (!d || !el || d.id !== e.pointerId) return;
    dragRef.current = null;
    if (d.touch) {
      if (d.vertical) blockNextClick();
      return;
    }
    if (!d.moved) return;
    if (d.vertical) {
      blockNextClick();
      return;
    }
    try {
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    } catch {
      /* Ignore a pointer that is already gone. */
    }
    const w = Math.max(1, el.clientWidth);
    const dx = e.clientX - d.startX;
    const startPage = clampPage(Math.round(d.startLeft / w));
    const threshold = Math.max(48, w * 0.1);
    let target = startPage;
    if (dx <= -threshold) target = startPage + 1;
    else if (dx >= threshold) target = startPage - 1;
    goToPage(clampPage(target));
    blockNextClick();
  };

  const onPointerCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    const el = scrollerRef.current;
    cancelLongPress();
    if (!d || !el || d.id !== e.pointerId) return;
    dragRef.current = null;
    if (!d.moved || d.vertical || d.touch) return;
    goToPage(clampPage(Math.round(d.startLeft / Math.max(1, el.clientWidth))));
    clearTimer(suppressTimerRef);
    suppressClickRef.current = false;
  };

  const onScrollerClickCapture = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  /* ---------- Home Screen long-press and drag-to-reorder ---------- */

  const onGridPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (editingRef.current) {
      const target = e.target as HTMLElement;
      if (target.closest('.home-remove-btn')) return;
      const itemEl = target.closest<HTMLElement>('.home-item');
      const id = itemEl?.dataset.homeId;
      if (!itemEl || !id) return;
      reorderRef.current = {
        pointerId: e.pointerId,
        id,
        startX: e.clientX,
        startY: e.clientY,
        active: false,
      };
      try {
        gridRef.current?.setPointerCapture(e.pointerId);
      } catch {
        /* The pointer may no longer be active. */
      }
      return;
    }
    /* Press and hold on the grid to enter edit mode. */
    cancelLongPress();
    const startX = e.clientX;
    const startY = e.clientY;
    const timer = window.setTimeout(() => {
      longPressRef.current = null;
      longPressFiredRef.current = true;
      setEditing(true);
    }, 520);
    longPressRef.current = { timer, x: startX, y: startY };
  };

  const onGridPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (editingRef.current) {
      const r = reorderRef.current;
      if (!r || r.pointerId !== e.pointerId) return;
      if (!r.active) {
        if (Math.hypot(e.clientX - r.startX, e.clientY - r.startY) < 7) return;
        r.active = true;
        setDragId(r.id);
      }
      const under = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      const over = under?.closest<HTMLElement>('.home-item');
      const targetId = over?.dataset.homeId;
      if (!over || !targetId || targetId === r.id) return;
      const rect = over.getBoundingClientRect();
      const sameRow = e.clientY >= rect.top && e.clientY <= rect.bottom;
      const placeAfter = sameRow
        ? e.clientX > rect.left + rect.width / 2
        : e.clientY > rect.top + rect.height / 2;
      moveHomeItem(r.id, targetId, placeAfter);
      return;
    }
    const lp = longPressRef.current;
    if (lp && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) > 8) cancelLongPress();
  };

  const finishGridPointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    cancelLongPress();
    const r = reorderRef.current;
    if (r && r.pointerId === e.pointerId) {
      reorderRef.current = null;
      setDragId(null);
      try {
        if (gridRef.current?.hasPointerCapture(e.pointerId)) gridRef.current.releasePointerCapture(e.pointerId);
      } catch {
        /* Ignore a pointer that is already gone. */
      }
    }
  };

  const onGridPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    cancelLongPress();
    if (longPressFiredRef.current) {
      longPressFiredRef.current = false;
      blockNextClick();
    }
    finishGridPointer(e);
  };

  const onGridPointerCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    longPressFiredRef.current = false;
    finishGridPointer(e);
  };

  const openFromHome = (id: AppId) => {
    if (editingRef.current) return;
    setEditing(false);
    setGalleryOpen(false);
    openApp(id);
  };

  const handleRemove = (item: HomeItem) => {
    removeHomeItem(item.id);
    if (item.type === 'app') toast(`${APP_NAMES[item.app]} removed from Home Screen`);
    else toast(`${WIDGET_NAMES[item.kind]} widget removed`);
  };

  return (
    <div className={`home-screen${editing ? ' is-editing' : ''}`}>
      <div
        className="home-scroller"
        ref={scrollerRef}
        aria-hidden={galleryOpen || undefined}
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClickCapture={onScrollerClickCapture}
      >
        {/* ---------- Today View ---------- */}
        <section className="home-page today-page" aria-label="Today View">
          <div className="today-inner">
            <div className="today-head">
              <div>
                <div className="today-kicker">Today View</div>
                <h2 className="today-date">{formatDateLong(now)}</h2>
              </div>
              <button type="button" className="today-search" onClick={openSpotlight}>
                <SearchIcon size={16} />
                <span>Search</span>
              </button>
            </div>
            <div className="widget-grid">
              <WeatherWidget />
              <CalendarWidget />
              <BatteriesWidget />
              <PhotosWidget />
            </div>
          </div>
        </section>

        {/* ---------- Home Screen ---------- */}
        <section className="home-page apps-page" aria-label="Home Screen">
          {state.homeItems.length === 0 && (
            <div className="home-empty">
              <p>Your Home Screen is empty.</p>
              <p>Tap Edit, then Add Widget to place a widget. Apps stay in the App Library.</p>
            </div>
          )}
          <div
            className={`apps-grid${editing ? ' is-editing' : ''}`}
            ref={gridRef}
            onPointerDown={onGridPointerDown}
            onPointerMove={onGridPointerMove}
            onPointerUp={onGridPointerUp}
            onPointerCancel={onGridPointerCancel}
            onPointerLeave={cancelLongPress}
            onLostPointerCapture={() => {
              if (reorderRef.current) {
                reorderRef.current = null;
                setDragId(null);
              }
            }}
          >
            {state.homeItems.map((item) => {
              if (!visible.has(item.id)) return null;
              const cls = `home-item${item.type === 'widget' ? ` hw-item hw-item-${item.size}` : ''}${
                dragId === item.id ? ' is-drag-source' : ''
              }${editing ? ' is-editing' : ''}`;
              if (item.type === 'app') {
                return (
                  <div key={item.id} data-home-id={item.id} className={cls}>
                    <button
                      type="button"
                      className="home-app"
                      onClick={() => openFromHome(item.app)}
                      aria-label={`Open ${APP_NAMES[item.app]}`}
                      tabIndex={editing ? -1 : 0}
                    >
                      <AppIcon id={item.app} size={68} />
                      <DockLabel id={item.app} />
                    </button>
                    {editing && (
                      <button
                        type="button"
                        className="home-remove-btn"
                        onClick={() => handleRemove(item)}
                        aria-label={`Remove ${APP_NAMES[item.app]} from Home Screen`}
                      >
                        <MinusIcon size={14} />
                      </button>
                    )}
                  </div>
                );
              }
              return (
                <div key={item.id} data-home-id={item.id} className={cls}>
                  <button
                    type="button"
                    className="hw-button"
                    onClick={() => openFromHome(WIDGET_APP[item.kind])}
                    aria-label={`Open ${WIDGET_NAMES[item.kind]} widget`}
                    tabIndex={editing ? -1 : 0}
                  >
                    <WidgetVisual kind={item.kind} size={item.size} />
                  </button>
                  {editing && (
                    <button
                      type="button"
                      className="home-remove-btn"
                      onClick={() => handleRemove(item)}
                      aria-label={`Remove ${WIDGET_NAMES[item.kind]} widget`}
                    >
                      <MinusIcon size={14} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ---------- App Library ---------- */}
        <section className="home-page library-page" aria-label="App Library">
          <div className="library-inner">
            <button type="button" className="library-search" onClick={openSpotlight}>
              <SearchIcon size={18} />
              <span>App Library</span>
            </button>
            <div className="library-grid">
              {LIBRARY_CATEGORIES.map((cat) => (
                <div key={cat.name} className="library-card">
                  <div className="library-card-title">{cat.name}</div>
                  <div className="library-card-apps">
                    {cat.apps.map((id) => (
                      <div key={id} className="library-app-wrap">
                        <button
                          type="button"
                          className="library-app"
                          onClick={() => openApp(id)}
                          aria-label={`Open ${APP_NAMES[id]}`}
                        >
                          <AppIcon id={id} size={50} />
                          <span>{APP_NAMES[id]}</span>
                        </button>
                        {!onHomeIds.has(id) && (
                          <button
                            type="button"
                            className="library-add-btn"
                            onClick={() => {
                              addHomeApp(id);
                              toast(`${APP_NAMES[id]} added to Home Screen`);
                            }}
                            aria-label={`Add ${APP_NAMES[id]} to Home Screen`}
                          >
                            <PlusIcon size={10} />
                            <span>Add</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="library-count">All apps · {APP_LIST.length} in this demo</div>
          </div>
        </section>
      </div>

      {page === 1 && (
        <div
          className={`home-edit-ui${editing ? ' is-editing' : ''}`}
          aria-hidden={galleryOpen || undefined}
        >
          {editing && (
            <button
              type="button"
              className="home-edit-pill"
              onClick={() => setGalleryOpen(true)}
              ref={addWidgetRef}
            >
              <PlusIcon size={15} />
              <span>Add Widget</span>
            </button>
          )}
          <button
            type="button"
            className={`home-edit-pill${editing ? ' done' : ''}`}
            onClick={() => setEditing((v) => !v)}
          >
            {editing ? (
              <span>Done</span>
            ) : (
              <>
                <PencilIcon size={14} />
                <span>Edit</span>
              </>
            )}
          </button>
        </div>
      )}

      {page === 1 && editing && hiddenNote && (
        <div className="home-hidden-note" role="status" aria-hidden={galleryOpen || undefined}>
          {hiddenNote}
        </div>
      )}

      {galleryOpen && <WidgetGallery onClose={() => setGalleryOpen(false)} cols={cols} rows={rows} />}

      <div
        className="page-dots"
        role="tablist"
        aria-label="Home screen pages"
        aria-hidden={galleryOpen || undefined}
      >
        {PAGE_LABELS.map((label, i) => (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={page === i}
            aria-label={label}
            title={label}
            className={page === i ? 'active' : ''}
            onClick={() => goToPage(i)}
          />
        ))}
      </div>

      <Dock />
    </div>
  );
}

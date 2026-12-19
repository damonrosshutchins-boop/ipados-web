import { useEffect, useRef, useState } from 'react';
import { useOS } from '../state';
import { dateKey, formatDateLong, formatHHMM, parseDateKey, useNow } from '../hooks';
import { APP_LIST, APP_NAMES, HOME_APPS } from '../apps/meta';
import type { AppId } from '../types';
import { AppIcon } from './AppIcon';
import { PhotoArt } from './PhotoArt';
import { Dock } from './Dock';
import { WEATHER_CITIES } from '../apps/weatherData';
import { GridIcon, PencilIcon, SearchIcon } from '../icons';

const PAGE_LABELS = ['Today View', 'Home Screen', 'App Library'];

export const LIBRARY_CATEGORIES: Array<{ name: string; apps: AppId[] }> = [
  { name: 'Suggestions', apps: ['safari', 'messages', 'notes', 'music'] },
  { name: 'Communication', apps: ['messages', 'mail'] },
  { name: 'Information', apps: ['weather', 'calendar', 'stocks', 'maps'] },
  { name: 'Creativity', apps: ['photos', 'freeform', 'music'] },
  { name: 'Productivity', apps: ['notes', 'reminders', 'files'] },
  { name: 'Utilities', apps: ['calculator', 'clock', 'appstore', 'tips'] },
  { name: 'System', apps: ['settings'] },
];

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

function DockLabel({ id }: { id: AppId }) {
  return <span className="app-label">{APP_NAMES[id]}</span>;
}

export function HomeScreen() {
  const { state, openApp, openSpotlight } = useOS();
  const now = useNow(30000);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);
  const pageRef = useRef(1);
  pageRef.current = page;

  useEffect(() => {
    const el = scrollerRef.current;
    if (el) el.scrollLeft = el.clientWidth;
    const onResize = () => {
      const e2 = scrollerRef.current;
      if (e2) e2.scrollLeft = e2.clientWidth * pageRef.current;
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const goToPage = (p: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    const target = Math.max(0, Math.min(2, p));
    el.scrollTo({ left: el.clientWidth * target, behavior: state.reduceMotion ? 'auto' : 'smooth' });
    setPage(target);
  };

  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const p = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
    if (p !== pageRef.current && p >= 0 && p <= 2) setPage(p);
  };

  return (
    <div className="home-screen">
      <div className="home-scroller" ref={scrollerRef} onScroll={onScroll}>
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
          <div className="apps-grid">
            {HOME_APPS.map((id) => (
              <button
                key={id}
                type="button"
                className="home-app"
                onClick={() => openApp(id)}
                aria-label={`Open ${APP_NAMES[id]}`}
              >
                <AppIcon id={id} size={68} />
                <DockLabel id={id} />
              </button>
            ))}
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
                      <button
                        key={id}
                        type="button"
                        className="library-app"
                        onClick={() => openApp(id)}
                        aria-label={`Open ${APP_NAMES[id]}`}
                      >
                        <AppIcon id={id} size={50} />
                        <span>{APP_NAMES[id]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="library-count">All apps · {APP_LIST.length} in this demo</div>
          </div>
        </section>
      </div>

      <div className="page-dots" role="tablist" aria-label="Home screen pages">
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

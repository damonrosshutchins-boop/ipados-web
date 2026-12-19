import { useOS } from '../state';
import { dateKey, formatHHMM, formatRelative, formatTime, parseDateKey, useNow } from '../hooks';
import type { WidgetKind, WidgetSize } from '../types';
import { PhotoArt } from './PhotoArt';
import { BatteryIcon, GridIcon, PencilIcon } from '../icons';
import { WEATHER_CITIES, weatherIconChar } from '../apps/weatherData';

export const WIDGET_DESCRIPTIONS: Record<WidgetKind, string> = {
  clock: 'Analog clock with the time and date.',
  weather: 'Current conditions and the hourly forecast.',
  calendar: 'Today’s date and your upcoming events.',
  batteries: 'Battery levels for iPad and accessories.',
  photos: 'A mosaic of photos from your library.',
  notes: 'Your most recent note at a glance.',
};

/* ---------- Clock ---------- */

function AnalogClockFace({ now }: { now: Date }) {
  const h = now.getHours() % 12;
  const m = now.getMinutes();
  const s = now.getSeconds();
  const hourAngle = (h + m / 60) * 30;
  const minuteAngle = (m + s / 60) * 6;
  const secondAngle = s * 6;

  const numerals = Array.from({ length: 12 }, (_, i) => {
    const n = i + 1;
    const a = (n * 30 * Math.PI) / 180;
    return { n, x: 80 + Math.sin(a) * 55, y: 80 - Math.cos(a) * 55 };
  });

  const ticks = Array.from({ length: 60 }, (_, i) => {
    const a = (i * 6 * Math.PI) / 180;
    const major = i % 5 === 0;
    const r1 = major ? 66 : 69;
    const r2 = 73;
    return {
      i,
      major,
      x1: 80 + Math.sin(a) * r1,
      y1: 80 - Math.cos(a) * r1,
      x2: 80 + Math.sin(a) * r2,
      y2: 80 - Math.cos(a) * r2,
    };
  });

  return (
    <svg className="hw-clock-dial" viewBox="0 0 160 160" aria-hidden="true">
      <circle cx="80" cy="80" r="78" className="hw-clock-face" />
      {ticks.map((t) => (
        <line
          key={t.i}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          className={t.major ? 'hw-tick major' : 'hw-tick'}
        />
      ))}
      {numerals.map((p) => (
        <text key={p.n} x={p.x} y={p.y} className="hw-clock-numeral">
          {p.n}
        </text>
      ))}
      <line x1="80" y1="86" x2="80" y2="44" className="hw-hand-hour" transform={`rotate(${hourAngle} 80 80)`} />
      <line x1="80" y1="86" x2="80" y2="29" className="hw-hand-minute" transform={`rotate(${minuteAngle} 80 80)`} />
      <line x1="80" y1="92" x2="80" y2="24" className="hw-hand-second" transform={`rotate(${secondAngle} 80 80)`} />
      <circle cx="80" cy="80" r="4" className="hw-clock-pin" />
      <circle cx="80" cy="80" r="1.8" className="hw-clock-pin-inner" />
    </svg>
  );
}

function ClockWidget({ size }: { size: WidgetSize }) {
  const now = useNow(1000);
  const { state } = useOS();
  if (size === 'small') {
    return (
      <>
        <AnalogClockFace now={now} />
        <div className="hw-clock-city">Cupertino</div>
      </>
    );
  }
  return (
    <div className="hw-clock-wide">
      <AnalogClockFace now={now} />
      <div className="hw-clock-info">
        <div className="hw-clock-time">{formatTime(now, state.hour24)}</div>
        <div className="hw-clock-date">
          {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
        <div className="hw-clock-city">Cupertino</div>
      </div>
    </div>
  );
}

/* ---------- Weather ---------- */

const HOUR_LABELS: Record<string, string> = {};

function hourLabel(time: string, hour: number | null, hour24: boolean): string {
  if (time === 'Now' || hour === null) return time;
  const key = `${hour}-${hour24}`;
  if (!HOUR_LABELS[key]) {
    HOUR_LABELS[key] = new Date(2026, 0, 1, hour, 0).toLocaleTimeString('en-US', {
      hour: 'numeric',
      hourCycle: hour24 ? 'h23' : 'h12',
    });
  }
  return HOUR_LABELS[key];
}

function WeatherWidget({ size }: { size: WidgetSize }) {
  const { state } = useOS();
  const city = WEATHER_CITIES[0];
  if (size === 'small') {
    return (
      <>
        <div className="hw-w-top">
          <span className="hw-w-city">{city.name}</span>
          <span className="hw-w-sun" aria-hidden="true" />
        </div>
        <div className="hw-w-temp">{city.temp}°</div>
        <div className="hw-w-cond">{city.condition}</div>
        <div className="hw-w-hl">
          H:{city.high}°&nbsp;&nbsp;L:{city.low}°
        </div>
      </>
    );
  }
  return (
    <div className="hw-w-wide">
      <div className="hw-w-left">
        <div className="hw-w-city">{city.name}</div>
        <div className="hw-w-temp">{city.temp}°</div>
        <div className="hw-w-cond">
          {city.condition} · H:{city.high}° L:{city.low}°
        </div>
      </div>
      <div className="hw-w-hours">
        {city.hourly.slice(0, 6).map((h) => (
          <div key={h.time} className="hw-w-hour">
            <span className="hw-w-hour-label">{hourLabel(h.time, h.hour, state.hour24)}</span>
            <span className="hw-w-hour-icon" aria-hidden="true">
              {weatherIconChar(h.icon)}
            </span>
            <b>{h.temp}°</b>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Calendar ---------- */

function CalendarWidget({ size }: { size: WidgetSize }) {
  const { state } = useOS();
  const today = new Date();
  const todayK = dateKey(today);
  const upcoming = state.events
    .filter((e) => e.date >= todayK)
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
  const weekday = today.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const month = today.toLocaleDateString('en-US', { month: 'long' });

  if (size === 'small') {
    const next = upcoming[0];
    return (
      <>
        <div className="hw-cal-kicker">{weekday}</div>
        <div className="hw-cal-day">{today.getDate()}</div>
        <div className="hw-cal-month">{month}</div>
        <div className="hw-cal-next">
          {next ? (
            <>
              <span className={`ev-dot color-${next.color}`} />
              <span className="hw-cal-next-text">
                <b>{next.title}</b>
                <small>{formatHHMM(next.start, state.hour24)}</small>
              </span>
            </>
          ) : (
            <span className="hw-cal-none">No upcoming events</span>
          )}
        </div>
      </>
    );
  }

  const nextThree = upcoming.slice(0, 3);
  return (
    <div className="hw-cal-wide">
      <div className="hw-cal-datecol">
        <div className="hw-cal-kicker">{weekday}</div>
        <div className="hw-cal-day">{today.getDate()}</div>
        <div className="hw-cal-month">{month}</div>
      </div>
      <div className="hw-cal-divider" />
      <div className="hw-cal-list">
        <div className="hw-cal-list-title">Upcoming</div>
        {nextThree.length === 0 && <div className="hw-cal-none">No upcoming events</div>}
        {nextThree.map((ev) => {
          const d = parseDateKey(ev.date);
          return (
            <div key={ev.id} className="hw-cal-event">
              <span className={`ev-dot color-${ev.color}`} />
              <span className="hw-cal-event-text">
                <b>{ev.title}</b>
                <small>
                  {d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} ·{' '}
                  {formatHHMM(ev.start, state.hour24)}
                </small>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Batteries ---------- */

const BATTERY_ITEMS = [
  { name: 'iPad', pct: 78, icon: <GridIcon size={15} /> },
  { name: 'AirPods Pro', pct: 64, icon: <span className="battery-device-dot" /> },
  { name: 'Apple Pencil', pct: 100, icon: <PencilIcon size={15} /> },
];

function BatteriesWidget({ size }: { size: WidgetSize }) {
  if (size === 'small') {
    return (
      <>
        <div className="hw-bat-title">
          <span>Batteries</span>
          <BatteryIcon level={78} size={24} />
        </div>
        <div className="hw-bat-list">
          {BATTERY_ITEMS.map((it) => (
            <div key={it.name} className="hw-bat-row">
              <span className="hw-bat-icon">{it.icon}</span>
              <span className="hw-bat-name">{it.name}</span>
              <span className="hw-bat-pct">{it.pct}%</span>
              <span className="hw-bat-mini">
                <span style={{ width: `${it.pct}%` }} />
              </span>
            </div>
          ))}
        </div>
      </>
    );
  }
  return (
    <>
      <div className="hw-bat-title">
        <span>Batteries</span>
      </div>
      <div className="hw-bat-cards">
        {BATTERY_ITEMS.map((it) => (
          <div key={it.name} className="hw-bat-card">
            <div className="hw-bat-card-top">
              <span className="hw-bat-icon">{it.icon}</span>
              <span className="hw-bat-name">{it.name}</span>
            </div>
            <div className="hw-bat-big">{it.pct}%</div>
            <span className="hw-bat-mini">
              <span style={{ width: `${it.pct}%` }} />
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------- Photos ---------- */

function PhotosWidget({ size }: { size: WidgetSize }) {
  const scenes = [0, 6, 7, 2];
  return (
    <div className={`hw-photo-grid ${size === 'small' ? 'is-small' : 'is-medium'}`}>
      {scenes.map((s) => (
        <div key={s} className="hw-photo">
          <PhotoArt style={s} />
        </div>
      ))}
    </div>
  );
}

/* ---------- Notes ---------- */

function NotesWidget({ size }: { size: WidgetSize }) {
  const { state } = useOS();
  const now = useNow(60000);
  const notes = [...state.notes].sort((a, b) => b.updatedAt - a.updatedAt);
  const latest = notes[0];
  if (!latest) {
    return <div className="hw-cal-none">No notes yet</div>;
  }
  const lines = latest.body
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  if (size === 'small') {
    return (
      <>
        <div className="hw-notes-title">{latest.title || 'New Note'}</div>
        <div className="hw-notes-time">{formatRelative(latest.updatedAt, now.getTime())}</div>
        <div className="hw-notes-excerpt">
          {lines.slice(0, 4).map((l, i) => (
            <p key={i}>{l}</p>
          ))}
        </div>
      </>
    );
  }
  const others = notes.slice(1, 4);
  return (
    <div className="hw-notes-wide">
      <div className="hw-notes-main">
        <div className="hw-notes-title">{latest.title || 'New Note'}</div>
        <div className="hw-notes-time">{formatRelative(latest.updatedAt, now.getTime())}</div>
        <div className="hw-notes-excerpt">
          {lines.slice(0, 3).map((l, i) => (
            <p key={i}>{l}</p>
          ))}
        </div>
      </div>
      {others.length > 0 && (
        <div className="hw-notes-list">
          {others.map((n) => (
            <div key={n.id} className="hw-notes-row">
              <b>{n.title || 'New Note'}</b>
              <small>{formatRelative(n.updatedAt, now.getTime())}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Shared visual ---------- */

export function WidgetVisual({ kind, size }: { kind: WidgetKind; size: WidgetSize }) {
  return (
    <div className={`hw hw-${kind} hw-${size}`}>
      <div className="hw-body">
        {kind === 'clock' && <ClockWidget size={size} />}
        {kind === 'weather' && <WeatherWidget size={size} />}
        {kind === 'calendar' && <CalendarWidget size={size} />}
        {kind === 'batteries' && <BatteriesWidget size={size} />}
        {kind === 'photos' && <PhotosWidget size={size} />}
        {kind === 'notes' && <NotesWidget size={size} />}
      </div>
    </div>
  );
}

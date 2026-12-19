import { useId } from 'react';
import type { AppId } from '../types';
import { useNow } from '../hooks';

/* All icons are original SVG drawings. They are inspired by iPadOS, not copied
   from Apple. Each icon is drawn on a 64 x 64 grid. */

/** Point on a circle around the icon center. Degrees are clockwise from the top. */
function polar(r: number, deg: number): string {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(32 + r * Math.cos(a)).toFixed(2)} ${(32 + r * Math.sin(a)).toFixed(2)}`;
}

/** Outline of a spur gear with fine teeth. */
function gearPath(teeth: number, rootR: number, tipR: number): string {
  const pitch = 360 / teeth;
  const tipHalf = pitch * 0.13;
  const parts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const c = i * pitch;
    parts.push(`${i === 0 ? 'M' : 'L'}${polar(rootR, c - pitch / 2)}`);
    parts.push(`L${polar(tipR, c - tipHalf)}`);
    parts.push(`L${polar(tipR, c + tipHalf)}`);
    parts.push(`L${polar(rootR, c + pitch / 2)}`);
  }
  return `${parts.join(' ')} Z`;
}

/** Rounded annular sector, used for the cut-outs in the Settings rotor. */
function sectorPath(r1: number, r2: number, center: number, span: number): string {
  const a0 = center - span;
  const a1 = center + span;
  return [
    `M${polar(r2, a0)}`,
    `A${r2} ${r2} 0 0 1 ${polar(r2, a1)}`,
    `L${polar(r1, a1)}`,
    `A${r1} ${r1} 0 0 0 ${polar(r1, a0)}`,
    'Z',
  ].join(' ');
}

/** Smooth curve through points (Catmull-Rom to cubic Bezier). */
function smoothPath(pts: Array<[number, number]>): string {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

function ClockGlyph() {
  const now = useNow(10000);
  const sec = now.getSeconds();
  const min = now.getMinutes() + sec / 60;
  const hr = (now.getHours() % 12) + min / 60;
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  const hours = Array.from({ length: 12 }, (_, i) => i + 1);
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <circle cx="32" cy="32" r="28.8" fill="#fff" />
      {ticks.map((i) => {
        const major = i % 5 === 0;
        return (
          <line
            key={i}
            x1="32"
            y1="4.2"
            x2="32"
            y2={major ? '6.6' : '5.6'}
            stroke="#1c1c1e"
            strokeWidth={major ? 0.75 : 0.4}
            opacity={major ? 0.75 : 0.42}
            transform={`rotate(${i * 6} 32 32)`}
          />
        );
      })}
      {hours.map((h) => {
        const a = ((h * 30 - 90) * Math.PI) / 180;
        return (
          <text
            key={h}
            x={(32 + 21.4 * Math.cos(a)).toFixed(2)}
            y={(32 + 21.4 * Math.sin(a)).toFixed(2)}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="8.1"
            fontWeight="600"
            fill="#1c1c1e"
            fontFamily="-apple-system, 'SF Pro Text', 'Segoe UI', Roboto, sans-serif"
          >
            {h}
          </text>
        );
      })}
      <line x1="32" y1="36.2" x2="32" y2="10.6" stroke="#ff9500" strokeWidth="1.1" strokeLinecap="round" transform={`rotate(${sec * 6} 32 32)`} />
      <line x1="32" y1="34.4" x2="32" y2="19.6" stroke="#1c1c1e" strokeWidth="3.1" strokeLinecap="round" transform={`rotate(${hr * 30} 32 32)`} />
      <line x1="32" y1="34.8" x2="32" y2="13.4" stroke="#1c1c1e" strokeWidth="2.4" strokeLinecap="round" transform={`rotate(${min * 6} 32 32)`} />
      <circle cx="32" cy="32" r="2.3" fill="#1c1c1e" />
    </svg>
  );
}

function CalendarGlyph() {
  const now = useNow(60000);
  const weekday = now.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const day = now.getDate();
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <text x="32" y="22" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#ff3b30" letterSpacing="0.6">
        {weekday}
      </text>
      <text x="32" y="53" textAnchor="middle" fontSize="30" fontWeight="400" fill="#1c1c1e">
        {day}
      </text>
    </svg>
  );
}

function SettingsGlyph() {
  const outer = gearPath(46, 25.5, 29.8);
  const innerTeeth = Array.from({ length: 38 }, (_, i) => {
    const c = (i * 360) / 38;
    return `${polar(19.9, c - 2.3)} ${polar(19.9, c + 2.3)} ${polar(16, c)}`;
  });
  const rotorCut = [15, 135, 255].map((c) => sectorPath(4.4, 12, c, 39));
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      {/* Outer gear ring */}
      <path d={outer} fill="#3b3b3f" />
      <circle cx="32" cy="32" r="25.2" fill="#d9d9dd" />
      {/* Inner gear ring with teeth pointing in */}
      <circle cx="32" cy="32" r="21.8" fill="#3b3b3f" />
      <circle cx="32" cy="32" r="19.1" fill="#d9d9dd" />
      {innerTeeth.map((pts, i) => (
        <polygon key={i} points={pts} fill="#3b3b3f" />
      ))}
      {/* Rotor with three spokes */}
      <circle cx="32" cy="32" r="15.4" fill="#dedee2" />
      {rotorCut.map((d) => (
        <path key={d} d={d} fill="#3b3b3f" />
      ))}
      <circle cx="32" cy="32" r="4.4" fill="#3b3b3f" />
      <circle cx="32" cy="32" r="1.3" fill="#dedee2" />
    </svg>
  );
}

function SafariGlyph() {
  const uid = useId().replace(/:/g, '');
  const ticks = Array.from({ length: 60 }, (_, i) => i * 6);
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <defs>
        <radialGradient id={uid} cx="34%" cy="26%" r="88%">
          <stop offset="0" stopColor="#55d6ff" />
          <stop offset="0.5" stopColor="#1687ff" />
          <stop offset="1" stopColor="#0a5cde" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="28.6" fill={`url(#${uid})`} />
      {ticks.map((a, i) => (
        <line
          key={a}
          x1="32"
          y1={i % 5 === 0 ? '4.6' : '5.8'}
          x2="32"
          y2={i % 5 === 0 ? '10.2' : '8.8'}
          stroke="#fff"
          strokeWidth={i % 5 === 0 ? 1.2 : 0.8}
          strokeLinecap="round"
          opacity={i % 5 === 0 ? 0.95 : 0.8}
          transform={`rotate(${a} 32 32)`}
        />
      ))}
      <polygon points="49.4,14.6 34.1,34.1 29.9,29.9" fill="#ff3b30" />
      <polygon points="14.6,49.4 34.1,34.1 29.9,29.9" fill="#fff" />
      <circle cx="32" cy="32" r="1.3" fill="#fff" />
    </svg>
  );
}

const PINWHEEL_COLORS = ['#ff9500', '#ffcc00', '#34c759', '#00c7be', '#007aff', '#5856d6', '#af52de', '#ff2d55'];

function PhotosGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <g style={{ mixBlendMode: 'multiply' }}>
        {PINWHEEL_COLORS.map((c, i) => (
          <ellipse
            key={c}
            cx="32"
            cy="16"
            rx="6.6"
            ry="14"
            fill={c}
            opacity="0.8"
            transform={`rotate(${i * 45} 32 32)`}
          />
        ))}
      </g>
      <circle cx="32" cy="32" r="4.6" fill="#fff" opacity="0.7" />
    </svg>
  );
}

function CalculatorGlyph() {
  const rows = [27.4, 36.7, 46];
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <rect x="13" y="7.2" width="38" height="48.4" rx="4.8" fill="#1b1b1d" />
      <rect x="16.8" y="11" width="30.4" height="9" rx="2.2" fill="#4d4d52" />
      {/* Gray keys: two columns, two rows */}
      {rows.slice(0, 2).flatMap((y) =>
        [21.5, 32].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.45" fill="#e9e9eb" />),
      )}
      {/* Wide zero key */}
      <rect x="18.05" y={rows[2] - 3.45} width="17.4" height="6.9" rx="3.45" fill="#e9e9eb" />
      {/* Orange keys: right column */}
      {rows.map((y) => (
        <circle key={`o-${y}`} cx="42.5" cy={y} r="3.45" fill="#ff9f0a" />
      ))}
    </svg>
  );
}

function WeatherGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <circle cx="42.5" cy="21" r="10.8" fill="#ffd60a" />
      <g fill="#fff">
        <circle cx="24" cy="36" r="11.2" />
        <circle cx="13.6" cy="41.2" r="7" />
        <circle cx="36.6" cy="40.2" r="8.2" />
        <rect x="12" y="39.2" width="33" height="8.6" rx="4.3" />
      </g>
    </svg>
  );
}

function MusicGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <path d="M25.5 43.5V18L49 12.4v25" fill="none" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M25.5 18 49 12.4v7.2L25.5 25.2z" fill="#fff" />
      <ellipse cx="19.2" cy="45" rx="7.4" ry="5.4" fill="#fff" transform="rotate(-18 19.2 45)" />
      <ellipse cx="42.8" cy="39" rx="7.4" ry="5.4" fill="#fff" transform="rotate(-18 42.8 39)" />
    </svg>
  );
}

function NotesGlyph() {
  const dots = Array.from({ length: 21 }, (_, i) => 2.4 + i * 2.96);
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      {dots.map((x) => (
        <circle key={x} cx={x.toFixed(2)} cy="18.7" r="0.82" fill="#c9c9ce" />
      ))}
      <g stroke="#d1d1d6" strokeWidth="1.3">
        <line x1="0" y1="26.4" x2="64" y2="26.4" />
        <line x1="0" y1="39" x2="64" y2="39" />
        <line x1="0" y1="51.6" x2="64" y2="51.6" />
      </g>
    </svg>
  );
}

function MessagesGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <path
        d="M32 11 C43.8 11 53.5 19.3 53.5 29.6 C53.5 39.9 43.8 48.2 32 48.2 C29.9 48.2 27.9 47.9 26 47.4 C22.9 49.8 18.7 51.3 14 51.3 C16.4 48.6 17.7 45.2 17.5 41.6 C13 38.3 10.5 34.2 10.5 29.6 C10.5 19.3 20.2 11 32 11 Z"
        fill="#fff"
      />
    </svg>
  );
}

function MailGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <rect x="9" y="18" width="46" height="28" rx="3.4" fill="#fff" />
      <g fill="none" stroke="#1c7dff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11.5 21 32 34.4 52.5 21" />
        <path d="M11.8 43.2 32 34.4" />
        <path d="M52.2 43.2 32 34.4" />
      </g>
    </svg>
  );
}

function MapsGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <rect width="64" height="64" fill="#eef0f3" />
      {/* Green park at top-left */}
      <path d="M0 0 H14 L0 12 Z" fill="#61d871" />
      {/* Green park on the right */}
      <path d="M27 0 H64 V46 L54 52 L27 38 Z" fill="#61d871" />
      {/* Pink block at left */}
      <path d="M0 22 L13 22 L26 36 L34 64 H0 Z" fill="#f6a6d6" />
      {/* Yellow block at bottom center */}
      <path d="M26 41 L45 64 H20 Z" fill="#ffd21e" />
      {/* River */}
      <rect x="17" y="0" width="10.5" height="35" fill="#1f86f5" />
      <rect x="15.6" y="0" width="1.5" height="35" fill="#fff" />
      <rect x="27.5" y="0" width="1.5" height="35" fill="#fff" />
      {/* Main diagonal street */}
      <path d="M-2 7 L66 50" fill="none" stroke="#fff" strokeWidth="8" />
      {/* Street between pink and yellow blocks */}
      <path d="M23 39 L30 66" fill="none" stroke="#fff" strokeWidth="5" />
      {/* Curved gray road in the park */}
      <path d="M35 -2 C45 6 54 10 66 13" fill="none" stroke="#fff" strokeWidth="7.4" />
      <path d="M35 -2 C45 6 54 10 66 13" fill="none" stroke="#c7cad1" strokeWidth="4.8" />
      {/* Location badge */}
      <circle cx="22.6" cy="36" r="11.4" fill="#fff" />
      <circle cx="22.6" cy="36" r="9.4" fill="#0a84ff" />
      <path
        d="M22.6 29.6 L28.6 40.8 C28.9 41.4 28.3 42 27.7 41.7 L22.6 38.8 L17.5 41.7 C16.9 42 16.3 41.4 16.6 40.8 Z"
        fill="#fff"
        stroke="#fff"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RemindersGlyph() {
  const rows: Array<[number, string]> = [
    [15.5, '#0a84ff'],
    [30, '#ff3b30'],
    [44.5, '#ff9500'],
  ];
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      {rows.map(([y, c]) => (
        <g key={y}>
          <circle cx="11.2" cy={y} r="3.3" fill="none" stroke={c} strokeWidth="2.4" />
          <line x1="21.6" y1={y} x2="56" y2={y} stroke="#c4c4c9" strokeWidth="1.9" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

function FilesGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <path d="M9 20.5a3.5 3.5 0 0 1 3.5-3.5h12.2c1 0 2 .45 2.7 1.2l3 3.3h20.1a3.5 3.5 0 0 1 3.5 3.5V27H9v-6.5z" fill="#4db1ff" />
      <path d="M8 26.5h48a3 3 0 0 1 3 3.2l-1.6 16A4 4 0 0 1 53.4 49H10.6a4 4 0 0 1-4-3.3l-1.6-16a3 3 0 0 1 3-3.2z" fill="#1283ff" />
      <path d="M11 30h42" stroke="#fff" strokeOpacity="0.3" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function StocksGlyph() {
  const gridX = [7.7, 21, 32.6, 48, 57.6];
  const chart = smoothPath([
    [0, 37.1],
    [8.4, 39.8],
    [16.6, 33.7],
    [20.5, 36.0],
    [23.8, 27.1],
    [27.0, 36.9],
    [32.1, 40.2],
    [36.7, 31.6],
    [43.8, 22.5],
    [47.7, 29.7],
    [51.8, 26.6],
    [56.4, 34.8],
    [64, 23.0],
  ]);
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      {gridX.map((x) => (
        <line key={x} x1={x} y1="0" x2={x} y2="64" stroke="rgba(255,255,255,0.24)" strokeWidth="0.8" />
      ))}
      <line x1="43.8" y1="0" x2="43.8" y2="64" stroke="#0aa5ff" strokeWidth="1.5" />
      <path d={chart} fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="43.8" cy="22.5" r="2.9" fill="#0aa5ff" />
    </svg>
  );
}

function FreeformGlyph() {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffb84d" />
          <stop offset="0.55" stopColor="#ff7a59" />
          <stop offset="1" stopColor="#ff4d6d" />
        </linearGradient>
        <linearGradient id={`${uid}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5fd8ff" />
          <stop offset="1" stopColor="#2f8cff" />
        </linearGradient>
      </defs>
      <circle cx="23.5" cy="39.5" r="11.5" fill={`url(#${uid}a)`} />
      <rect x="28.5" y="11.5" width="24.5" height="25.5" rx="8" fill={`url(#${uid}b)`} />
      <path
        d="M11.8 39 C12.6 31.5 17.6 29.4 20.8 34.8 C23.6 39.4 26.8 40.8 29.4 36.2 C32 31.6 35.4 30 38.4 34.2 C41 37.8 44.2 37.2 47.2 32.2"
        fill="none"
        stroke="#1d2d68"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AppStoreGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <g fill="none" stroke="#fff" strokeWidth="6.4" strokeLinecap="round">
        <path d="M17.6 50.6 L35.2 13.2" />
        <path d="M46.4 50.6 L28.8 13.2" />
        <path d="M23.2 38.6 H40.8" />
      </g>
    </svg>
  );
}

function TipsGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <path
        d="M32 11c-8.6 0-15 6.4-15 14.6 0 5.2 2.6 8.7 5.9 11.4 1 .8 1.6 2 1.6 3.3V42h15v-1.7c0-1.3.6-2.5 1.6-3.3 3.3-2.7 5.9-6.2 5.9-11.4C47 17.4 40.6 11 32 11z"
        fill="#ffcc00"
      />
      <rect x="25.5" y="44.5" width="13" height="3.4" rx="1.7" fill="#8e8e93" />
      <rect x="27" y="50" width="10" height="3.2" rx="1.6" fill="#8e8e93" />
      <path d="M26 24c1.2-3.6 4-5.6 8-6" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function CameraGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <rect x="14.8" y="11.2" width="7.6" height="4.2" rx="1.2" fill="#2b2b2f" />
      <path
        d="M22.4 17.4 25.2 12.9a2.8 2.8 0 0 1 2.4-1.3h8.8a2.8 2.8 0 0 1 2.4 1.3l2.8 4.5h7.2a4.6 4.6 0 0 1 4.6 4.6v20.2a4.6 4.6 0 0 1-4.6 4.6H15a4.6 4.6 0 0 1-4.6-4.6V22a4.6 4.6 0 0 1 4.6-4.6h7.4z"
        fill="#2e2e32"
      />
      <circle cx="32" cy="33.4" r="10.2" fill="#c4c4c9" />
      <circle cx="32" cy="33.4" r="7.4" fill="#1e1e21" />
      <circle cx="46.2" cy="21.8" r="2.1" fill="#ffd60a" />
    </svg>
  );
}

function glyphFor(id: AppId) {
  switch (id) {
    case 'settings':
      return <SettingsGlyph />;
    case 'safari':
      return <SafariGlyph />;
    case 'notes':
      return <NotesGlyph />;
    case 'photos':
      return <PhotosGlyph />;
    case 'camera':
      return <CameraGlyph />;
    case 'calculator':
      return <CalculatorGlyph />;
    case 'weather':
      return <WeatherGlyph />;
    case 'clock':
      return <ClockGlyph />;
    case 'music':
      return <MusicGlyph />;
    case 'calendar':
      return <CalendarGlyph />;
    case 'messages':
      return <MessagesGlyph />;
    case 'mail':
      return <MailGlyph />;
    case 'maps':
      return <MapsGlyph />;
    case 'reminders':
      return <RemindersGlyph />;
    case 'files':
      return <FilesGlyph />;
    case 'stocks':
      return <StocksGlyph />;
    case 'freeform':
      return <FreeformGlyph />;
    case 'appstore':
      return <AppStoreGlyph />;
    case 'tips':
      return <TipsGlyph />;
  }
}

export function AppIcon({ id, size = 64, className = '' }: { id: AppId; size?: number; className?: string }) {
  return (
    <div className={`app-icon app-icon-${id} ${className}`} style={{ width: size, height: size }}>
      <span className="app-icon-glint" aria-hidden="true" />
      {glyphFor(id)}
    </div>
  );
}

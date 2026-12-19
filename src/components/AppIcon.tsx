import { useId } from 'react';
import type { AppId } from '../types';
import { useNow } from '../hooks';

/* All icons are original SVG drawings. They are inspired by iPadOS, not copied
   from Apple. Each icon is drawn on a 64 x 64 grid. */

function ClockGlyph() {
  const now = useNow(10000);
  const sec = now.getSeconds();
  const min = now.getMinutes() + sec / 60;
  const hr = (now.getHours() % 12) + min / 60;
  const ticks = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <circle cx="32" cy="32" r="26" fill="#fff" />
      <circle cx="32" cy="32" r="25.2" fill="none" stroke="#e5e5ea" strokeWidth="1.4" />
      {ticks.map((a) => (
        <line
          key={a}
          x1="32"
          y1="8.6"
          x2="32"
          y2={a % 90 === 0 ? '13.8' : '11.6'}
          stroke="#1c1c1e"
          strokeWidth={a % 90 === 0 ? 2 : 1.1}
          strokeLinecap="round"
          transform={`rotate(${a} 32 32)`}
        />
      ))}
      <line x1="32" y1="34" x2="32" y2="19" stroke="#1c1c1e" strokeWidth="3.2" strokeLinecap="round" transform={`rotate(${hr * 30} 32 32)`} />
      <line x1="32" y1="35" x2="32" y2="13" stroke="#1c1c1e" strokeWidth="2.2" strokeLinecap="round" transform={`rotate(${min * 6} 32 32)`} />
      <line x1="32" y1="37" x2="32" y2="11" stroke="#ff9500" strokeWidth="1.3" strokeLinecap="round" transform={`rotate(${sec * 6} 32 32)`} />
      <circle cx="32" cy="32" r="2.2" fill="#ff9500" />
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
  const uid = useId().replace(/:/g, '');
  const teeth = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <defs>
        <mask id={uid}>
          <rect width="64" height="64" fill="#fff" />
          <circle cx="32" cy="32" r="7" fill="#000" />
        </mask>
      </defs>
      <g mask={`url(#${uid})`}>
        {teeth.map((a) => (
          <rect
            key={a}
            x="28.4"
            y="5.2"
            width="7.2"
            height="10.4"
            rx="2.4"
            fill="#5b5b60"
            transform={`rotate(${a} 32 32)`}
          />
        ))}
        <circle cx="32" cy="32" r="21.4" fill="#5b5b60" />
        <circle cx="32" cy="32" r="14.6" fill="none" stroke="#3f3f44" strokeWidth="2.6" opacity="0.6" />
      </g>
    </svg>
  );
}

function SafariGlyph() {
  const ticks = Array.from({ length: 60 }, (_, i) => i * 6);
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <circle cx="32" cy="32" r="25.8" fill="rgba(255,255,255,0.10)" />
      {ticks.map((a, i) => (
        <line
          key={a}
          x1="32"
          y1={i % 5 === 0 ? '5.6' : '6.7'}
          x2="32"
          y2="9.2"
          stroke="#fff"
          strokeWidth={i % 5 === 0 ? 1.5 : 0.75}
          strokeLinecap="round"
          opacity={i % 5 === 0 ? 0.95 : 0.62}
          transform={`rotate(${a} 32 32)`}
        />
      ))}
      <circle cx="32" cy="32" r="22" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.1" />
      <polygon points="46.4,17.6 35.2,35.2 28.8,28.8" fill="#ff3b30" />
      <polygon points="17.6,46.4 28.8,28.8 35.2,35.2" fill="#f7f7fa" />
      <circle cx="32" cy="32" r="1.5" fill="#fff" />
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
  const keys: Array<[number, number, string]> = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      keys.push([14 + c * 9.6, 27 + r * 7.8, c === 3 ? '#ff9500' : '#9a9aa0']);
    }
  }
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <rect x="9" y="7" width="46" height="50" rx="9" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.1)" strokeWidth="0.8" />
      <rect x="14" y="12.5" width="36" height="10" rx="2.6" fill="#c7c7cc" />
      {keys.map(([x, y, fill], i) => (
        <rect key={i} x={x} y={y} width="7.4" height="5.9" rx="2.2" fill={fill} />
      ))}
    </svg>
  );
}

function WeatherGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <circle cx="24.5" cy="23.5" r="12" fill="#ffd60a" />
      <circle cx="24.5" cy="23.5" r="12" fill="none" stroke="#ffe869" strokeWidth="1.4" opacity="0.7" />
      <path d="M19 47a8.4 8.4 0 0 1 .9-16.7 11.4 11.4 0 0 1 22 3.2A6.8 6.8 0 0 1 45.5 47H19z" fill="#fff" />
      <path d="M22 44.5a5.2 5.2 0 0 1 .6-10.2 7.2 7.2 0 0 1 12.4-2.6 9 9 0 0 0-13 12.8z" fill="#dbeaff" opacity="0.55" />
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
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <g stroke="#c7c7cc" strokeWidth="2.3" strokeLinecap="round">
        <line x1="13" y1="41" x2="51" y2="41" />
        <line x1="13" y1="48.5" x2="51" y2="48.5" />
        <line x1="13" y1="56" x2="38" y2="56" />
      </g>
    </svg>
  );
}

function MessagesGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <path
        d="M32 13.5c-11.2 0-19.5 7.5-19.5 16.9 0 5.3 2.9 10 7.4 13-.3 2.5-1.4 5-3.3 7.1 3.7-.4 6.9-1.8 9.4-3.9 1.9.4 3.9.6 6 .6 11.2 0 19.5-7.5 19.5-16.8S43.2 13.5 32 13.5z"
        fill="#fff"
      />
    </svg>
  );
}

function MailGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <rect x="9.5" y="17.5" width="45" height="29" rx="5.5" fill="#fff" />
      <path
        d="M12.5 21.5 32 35.2l19.5-13.7"
        fill="none"
        stroke="#1a86ff"
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MapsGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <path d="M0 44 C 14 36, 22 50, 38 44 S 56 34, 64 40 L64 64 L0 64 Z" fill="#4fb7ea" opacity="0.85" />
      <path d="M-4 40 L68 12" stroke="#fff" strokeWidth="9" opacity="0.95" />
      <path d="M-4 40 L68 12" stroke="#ffd60a" strokeWidth="4.2" />
      <path d="M14 -4 L44 68" stroke="#fff" strokeWidth="6.5" opacity="0.9" />
      <path d="M50 -4 L34 68" stroke="#fff" strokeWidth="4.5" opacity="0.85" />
      <g transform="translate(32 22)">
        <path d="M0 16 C -7 8, -9.5 4.5, -9.5 0 A 9.5 9.5 0 1 1 9.5 0 C 9.5 4.5, 7 8, 0 16 Z" fill="#ff3b30" />
        <circle cx="0" cy="0" r="3.4" fill="#fff" />
      </g>
    </svg>
  );
}

function RemindersGlyph() {
  const rows: Array<[number, string]> = [
    [20, '#0a84ff'],
    [32, '#ff3b30'],
    [44, '#ff9500'],
  ];
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      {rows.map(([y, c]) => (
        <g key={y}>
          <circle cx="15" cy={y} r="3.4" fill={c} />
          <line x1="23" y1={y} x2="51" y2={y} stroke="#c7c7cc" strokeWidth="2.7" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

function FilesGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <path d="M9 20.5a3.5 3.5 0 0 1 3.5-3.5h12.2c1 0 2 .45 2.7 1.2l3 3.3h20.1a3.5 3.5 0 0 1 3.5 3.5V27H9v-6.5z" fill="#48a8ff" />
      <path d="M8 26.5h48a3 3 0 0 1 3 3.2l-1.6 16A4 4 0 0 1 53.4 49H10.6a4 4 0 0 1-4-3.3l-1.6-16a3 3 0 0 1 3-3.2z" fill="#0a7cff" />
      <path d="M11 30h42" stroke="#fff" strokeOpacity="0.28" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function StocksGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <path d="M7 43h50" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
      <path
        d="M9 43 L18 35 L25 39.5 L34 24.5 L42 29.5 L55 14"
        fill="none"
        stroke="#fff"
        strokeWidth="2.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="55" cy="14" r="2.6" fill="#30d158" />
      <path d="M9 51 L18 46.5 L25 49 L34 40 L42 43.5 L55 31" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FreeformGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <path
        d="M13 42 C 12 26, 24 14, 30 22 S 26 44, 34 44 S 42 20, 46 22 S 44 46, 52 38"
        fill="none"
        stroke="#ffcc00"
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <path
        d="M10 32 C 16 46, 28 50, 36 30 S 48 10, 55 22"
        fill="none"
        stroke="#0a84ff"
        strokeWidth="3.8"
        strokeLinecap="round"
        opacity="0.92"
      />
      <path d="M20 50 C 28 40, 36 52, 46 44" fill="none" stroke="#af52de" strokeWidth="3.4" strokeLinecap="round" opacity="0.9" />
    </svg>
  );
}

function AppStoreGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <path d="M18 47.5 L32.2 18" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M46 47.5 L31.8 18" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M23.5 38.5 H40.5" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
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
      <path
        d="M24 17.5l2.6-4.4a2.6 2.6 0 0 1 2.2-1.3h6.4a2.6 2.6 0 0 1 2.2 1.3l2.6 4.4h7.5A5.5 5.5 0 0 1 53 23v21.5A5.5 5.5 0 0 1 47.5 50h-31A5.5 5.5 0 0 1 11 44.5V23a5.5 5.5 0 0 1 5.5-5.5H24z"
        fill="#2c2c30"
      />
      <circle cx="32" cy="33.5" r="12.2" fill="#141416" />
      <circle cx="32" cy="33.5" r="9.4" fill="#3f5a86" />
      <circle cx="32" cy="33.5" r="6.4" fill="#0d1220" />
      <circle cx="32" cy="33.5" r="3.4" fill="#1f3358" />
      <circle cx="28.6" cy="30.2" r="1.7" fill="#fff" fillOpacity="0.85" />
      <circle cx="46.4" cy="23.6" r="1.9" fill="#ffcc00" />
      <rect x="17.5" y="21.6" width="6" height="2.6" rx="1.3" fill="#8e8e93" />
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

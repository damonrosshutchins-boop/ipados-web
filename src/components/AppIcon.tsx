import type { AppId } from '../types';
import { useNow } from '../hooks';
import { GearIcon } from '../icons';

function ClockGlyph() {
  const now = useNow(10000);
  const sec = now.getSeconds();
  const min = now.getMinutes() + sec / 60;
  const hr = (now.getHours() % 12) + min / 60;
  const ticks = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
      <circle cx="32" cy="32" r="26" fill="#fff" />
      <circle cx="32" cy="32" r="25" fill="none" stroke="#e5e5ea" strokeWidth="1.5" />
      {ticks.map((a) => (
        <line
          key={a}
          x1="32"
          y1="8.5"
          x2="32"
          y2={a % 90 === 0 ? '13.5' : '11.5'}
          stroke="#1c1c1e"
          strokeWidth={a % 90 === 0 ? 2 : 1.1}
          strokeLinecap="round"
          transform={`rotate(${a} 32 32)`}
        />
      ))}
      <line x1="32" y1="34" x2="32" y2="19" stroke="#1c1c1e" strokeWidth="3" strokeLinecap="round" transform={`rotate(${hr * 30} 32 32)`} />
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
      <text x="32" y="23" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ff3b30" letterSpacing="0.5">
        {weekday}
      </text>
      <text x="32" y="52" textAnchor="middle" fontSize="29" fontWeight="400" fill="#1c1c1e">
        {day}
      </text>
    </svg>
  );
}

const PINWHEEL_COLORS = ['#ff9500', '#ffcc00', '#34c759', '#00c7be', '#007aff', '#5856d6', '#af52de', '#ff2d55'];

function glyphFor(id: AppId) {
  switch (id) {
    case 'settings':
      return <GearIcon className="icon-glyph" />;
    case 'safari':
      return (
        <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
          <circle cx="32" cy="32" r="21" fill="none" stroke="#fff" strokeWidth="2.2" />
          <g stroke="#fff" strokeWidth="1.3" opacity="0.85">
            <line x1="32" y1="9" x2="32" y2="13" />
            <line x1="32" y1="51" x2="32" y2="55" />
            <line x1="9" y1="32" x2="13" y2="32" />
            <line x1="51" y1="32" x2="55" y2="32" />
          </g>
          <polygon points="45,19 34,30 28,28" fill="#ff3b30" />
          <polygon points="19,45 30,34 36,36" fill="#fff" />
          <circle cx="32" cy="32" r="2" fill="#fff" />
        </svg>
      );
    case 'notes':
      return (
        <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
          <g stroke="#c7c7cc" strokeWidth="2.4" strokeLinecap="round">
            <line x1="14" y1="37" x2="50" y2="37" />
            <line x1="14" y1="45" x2="50" y2="45" />
            <line x1="14" y1="53" x2="36" y2="53" />
          </g>
        </svg>
      );
    case 'photos':
      return (
        <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
          <g style={{ mixBlendMode: 'multiply' }} opacity="0.9">
            {PINWHEEL_COLORS.map((c, i) => (
              <ellipse key={c} cx="32" cy="16.5" rx="7" ry="13.5" fill={c} opacity="0.82" transform={`rotate(${i * 45} 32 32)`} />
            ))}
          </g>
          <circle cx="32" cy="32" r="4.5" fill="#fff" opacity="0.75" />
        </svg>
      );
    case 'calculator':
      return (
        <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
          <rect x="15" y="9" width="34" height="46" rx="7" fill="rgba(255,255,255,0.16)" />
          <rect x="20" y="14" width="24" height="9" rx="2.5" fill="#e5e5ea" />
          {[0, 1, 2].map((row) =>
            [0, 1].map((col) => (
              <circle key={`${row}-${col}`} cx={24.5 + col * 8} cy={31 + row * 7.5} r="2.6" fill="#8e8e93" />
            )),
          )}
          {[0, 1, 2].map((row) => (
            <circle key={`o-${row}`} cx="42" cy={31 + row * 7.5} r="2.8" fill="#ff9500" />
          ))}
          <rect x="21.9" y="49" width="13.2" height="4.4" rx="2.2" fill="#8e8e93" />
          <circle cx="42" cy="51.2" r="2.8" fill="#ff9500" />
        </svg>
      );
    case 'weather':
      return (
        <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
          <circle cx="25" cy="25" r="11" fill="#ffd60a" />
          <path d="M22 46a8 8 0 0 1 .6-16 11 11 0 0 1 21.3 3.2A6.5 6.5 0 0 1 44 46H22z" fill="#fff" />
        </svg>
      );
    case 'clock':
      return <ClockGlyph />;
    case 'music':
      return (
        <svg viewBox="0 0 64 64" className="full" aria-hidden="true">
          <path d="M25.5 43V17.5L49 12v25.5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M25.5 17.5 49 12v7l-23.5 5.5z" fill="#fff" />
          <ellipse cx="19.5" cy="44.5" rx="7" ry="5.2" fill="#fff" transform="rotate(-18 19.5 44.5)" />
          <ellipse cx="43" cy="38.5" rx="7" ry="5.2" fill="#fff" transform="rotate(-18 43 38.5)" />
        </svg>
      );
    case 'calendar':
      return <CalendarGlyph />;
  }
}

export function AppIcon({ id, size = 64, className = '' }: { id: AppId; size?: number; className?: string }) {
  return (
    <div className={`app-icon app-icon-${id} ${className}`} style={{ width: size, height: size }}>
      {glyphFor(id)}
    </div>
  );
}

import { useId } from 'react';

type Kind = 'mountain' | 'ocean' | 'dunes' | 'night' | 'forest' | 'aurora' | 'lake' | 'bloom';

interface Scene {
  kind: Kind;
  sky: string[];
  accent: string;
  far: string;
  near: string;
}

const SCENES: Scene[] = [
  { kind: 'mountain', sky: ['#1e1b4b', '#db2777', '#fb923c'], accent: '#fde68a', far: '#3b1d5e', near: '#160b2e' },
  { kind: 'ocean', sky: ['#0ea5e9', '#bae6fd'], accent: '#fef3c7', far: '#0369a1', near: '#0c4a6e' },
  { kind: 'mountain', sky: ['#0f172a', '#1d4ed8', '#93c5fd'], accent: '#ffffff', far: '#1e3a8a', near: '#0f172a' },
  { kind: 'dunes', sky: ['#f59e0b', '#fde68a'], accent: '#fffbeb', far: '#d97706', near: '#92400e' },
  { kind: 'night', sky: ['#020617', '#1e1b4b', '#4c1d95'], accent: '#e0e7ff', far: '#1e1b4b', near: '#020617' },
  { kind: 'forest', sky: ['#064e3b', '#6ee7b7', '#ecfdf5'], accent: '#fef9c3', far: '#047857', near: '#022c22' },
  { kind: 'aurora', sky: ['#020617', '#0f766e', '#4338ca'], accent: '#5eead4', far: '#34d399', near: '#020617' },
  { kind: 'lake', sky: ['#1e3a8a', '#f472b6', '#fbbf24'], accent: '#fff7ed', far: '#312e81', near: '#1e1b4b' },
  { kind: 'bloom', sky: ['#4c1d95', '#9d174d', '#fb7185'], accent: '#fbcfe8', far: '#c084fc', near: '#f472b6' },
  { kind: 'ocean', sky: ['#111827', '#0e7490', '#67e8f9'], accent: '#f0f9ff', far: '#155e75', near: '#083344' },
  { kind: 'mountain', sky: ['#7c2d12', '#f97316', '#fde68a'], accent: '#fffbeb', far: '#9a3412', near: '#431407' },
  { kind: 'aurora', sky: ['#111827', '#7c3aed', '#ec4899'], accent: '#f0abfc', far: '#c084fc', near: '#030712' },
];

const STARS: Array<[number, number, number, number]> = Array.from({ length: 44 }, (_, i) => {
  const x = (i * 97 + 13) % 400;
  const y = (i * 53 + 7) % 160;
  const r = 0.8 + ((i * 7) % 10) / 9;
  const o = 0.35 + ((i * 3) % 7) / 10;
  return [x, y, r, o] as [number, number, number, number];
});

const TREES: Array<[number, number, number]> = [
  [16, 118, 46],
  [56, 88, 40],
  [96, 140, 54],
  [142, 100, 42],
  [188, 150, 58],
  [238, 108, 46],
  [286, 136, 52],
  [332, 94, 42],
  [374, 146, 56],
];

export function PhotoArt({ style, className = '' }: { style: number; className?: string }) {
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const s = SCENES[((style % SCENES.length) + SCENES.length) % SCENES.length];
  const skyId = `sky${id}`;
  const accId = `acc${id}`;
  const blurId = `blur${id}`;

  return (
    <svg
      className={`photo-art ${className}`}
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Generated landscape artwork"
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          {s.sky.map((c, i) => (
            <stop
              key={i}
              offset={i === 0 ? '0%' : i === s.sky.length - 1 ? '100%' : '55%'}
              stopColor={c}
            />
          ))}
        </linearGradient>
        <radialGradient id={accId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={s.accent} stopOpacity="1" />
          <stop offset="100%" stopColor={s.accent} stopOpacity="0.55" />
        </radialGradient>
        <filter id={blurId} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="24" />
        </filter>
      </defs>

      <rect width="400" height="300" fill={`url(#${skyId})`} />

      {s.kind === 'mountain' && (
        <g>
          <circle cx="298" cy="84" r="54" fill={s.accent} opacity="0.22" />
          <circle cx="298" cy="84" r="33" fill={`url(#${accId})`} />
          <polygon points="0,224 68,152 132,196 212,106 292,188 350,138 400,192 400,300 0,300" fill={s.far} />
          <polygon points="212,106 228,122 214,126 202,116" fill="#ffffff" opacity="0.55" />
          <polygon points="0,262 82,200 152,244 242,170 322,236 400,206 400,300 0,300" fill={s.near} />
        </g>
      )}

      {s.kind === 'ocean' && (
        <g>
          <circle cx="310" cy="74" r="46" fill={s.accent} opacity="0.22" />
          <circle cx="310" cy="74" r="29" fill={`url(#${accId})`} />
          <rect x="0" y="170" width="400" height="130" fill={s.far} />
          <rect x="0" y="168" width="400" height="4" fill={s.accent} opacity="0.5" />
          <g stroke={s.accent} strokeOpacity="0.45" strokeWidth="3" fill="none" strokeLinecap="round">
            <path d="M18 202 q18 -10 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0" />
            <path d="M44 230 q18 -10 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0" />
            <path d="M10 258 q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" />
          </g>
          <rect x="0" y="276" width="400" height="24" fill={s.near} />
        </g>
      )}

      {s.kind === 'dunes' && (
        <g>
          <circle cx="92" cy="74" r="44" fill={s.accent} opacity="0.3" />
          <circle cx="92" cy="74" r="32" fill={`url(#${accId})`} />
          <path d="M0 214 C 80 150, 158 192, 240 170 C 312 150, 360 180, 400 158 L 400 300 L 0 300 Z" fill={s.far} />
          <path d="M0 252 C 100 210, 180 252, 262 224 C 332 202, 372 242, 400 228 L 400 300 L 0 300 Z" fill={s.near} />
          <path d="M40 236 C 120 206, 170 230, 230 214" stroke={s.accent} strokeOpacity="0.25" strokeWidth="3" fill="none" />
        </g>
      )}

      {s.kind === 'night' && (
        <g>
          {STARS.map(([x, y, r, o], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#ffffff" opacity={o} />
          ))}
          <circle cx="304" cy="76" r="30" fill={`url(#${accId})`} />
          <circle cx="318" cy="66" r="27" fill={s.sky[0]} />
          <path d="M0 232 C 70 190, 130 214, 200 196 C 270 178, 340 214, 400 190 L 400 300 L 0 300 Z" fill={s.far} />
          <path d="M0 262 C 90 238, 150 262, 230 244 C 310 226, 360 252, 400 240 L 400 300 L 0 300 Z" fill={s.near} />
        </g>
      )}

      {s.kind === 'forest' && (
        <g>
          <circle cx="306" cy="80" r="42" fill={s.accent} opacity="0.3" />
          <circle cx="306" cy="80" r="29" fill={`url(#${accId})`} />
          <path d="M0 226 C 80 198, 160 214, 240 200 C 320 186, 360 206, 400 196 L 400 300 L 0 300 Z" fill={s.far} />
          <g fill={s.far} opacity="0.7">
            {TREES.map(([x, h], i) => (
              <polygon key={`b${i}`} points={`${x - 20},${300} ${x - 20},${244 - h * 0.35} ${x + 2},${292 - h * 0.6} ${x + 24},${244 - h * 0.35} ${x + 24},${300}`} transform={`translate(${i % 2 ? 22 : -14} 8)`} />
            ))}
          </g>
          <g fill={s.near}>
            {TREES.map(([x, h, w], i) => (
              <g key={`f${i}`}>
                <polygon points={`${x - w * 0.36},${300} ${x},${300 - h} ${x + w * 0.36},${300}`} />
                <polygon points={`${x - w * 0.28},${300 - h * 0.36} ${x},${300 - h * 0.82} ${x + w * 0.28},${300 - h * 0.36}`} />
                <rect x={x - 3} y="292" width="6" height="10" />
              </g>
            ))}
          </g>
        </g>
      )}

      {s.kind === 'aurora' && (
        <g>
          {STARS.slice(0, 26).map(([x, y, r, o], i) => (
            <circle key={i} cx={x} cy={(y * 0.8) % 150} r={r} fill="#ffffff" opacity={o * 0.8} />
          ))}
          <g fill="none" strokeLinecap="round" filter={`url(#${blurId})`}>
            <path d="M-30 118 C 60 36, 140 150, 236 74 S 356 40, 430 104" stroke={s.accent} strokeWidth="40" opacity="0.55" />
            <path d="M-20 158 C 90 92, 170 176, 260 110 S 370 86, 430 140" stroke={s.far} strokeWidth="34" opacity="0.5" />
          </g>
          <g fill="none" strokeLinecap="round">
            <path d="M-30 118 C 60 36, 140 150, 236 74 S 356 40, 430 104" stroke={s.accent} strokeWidth="5" opacity="0.6" />
            <path d="M-20 158 C 90 92, 170 176, 260 110 S 370 86, 430 140" stroke="#ffffff" strokeWidth="2.5" opacity="0.35" />
          </g>
          <path d="M0 244 C 80 218, 150 238, 230 222 C 310 206, 360 232, 400 220 L 400 300 L 0 300 Z" fill={s.near} opacity="0.92" />
        </g>
      )}

      {s.kind === 'lake' && (
        <g>
          <circle cx="300" cy="96" r="46" fill={s.accent} opacity="0.25" />
          <circle cx="300" cy="96" r="30" fill={`url(#${accId})`} />
          <polygon points="0,190 62,130 118,168 178,102 246,164 300,132 360,170 400,146 400,204 0,204" fill={s.far} />
          <polygon points="178,102 190,114 180,118 170,110" fill="#ffffff" opacity="0.5" />
          <rect x="0" y="200" width="400" height="100" fill={s.far} opacity="0.62" />
          <rect x="0" y="200" width="400" height="3" fill={s.accent} opacity="0.55" />
          <rect x="278" y="203" width="44" height="86" fill={s.accent} opacity="0.22" />
          <g stroke={s.accent} strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round">
            <line x1="40" y1="224" x2="160" y2="224" />
            <line x1="200" y1="240" x2="360" y2="240" />
            <line x1="70" y1="258" x2="250" y2="258" />
          </g>
          <path d="M0 280 C 90 262, 160 286, 240 268 C 320 250, 360 272, 400 262 L 400 300 L 0 300 Z" fill={s.near} />
        </g>
      )}

      {s.kind === 'bloom' && (
        <g filter={`url(#${blurId})`}>
          <circle cx="90" cy="90" r="88" fill={s.accent} opacity="0.8" />
          <circle cx="310" cy="70" r="82" fill={s.far} opacity="0.85" />
          <circle cx="220" cy="220" r="110" fill={s.near} opacity="0.8" />
          <circle cx="360" cy="240" r="70" fill={s.accent} opacity="0.55" />
          <circle cx="40" cy="250" r="70" fill={s.far} opacity="0.6" />
        </g>
      )}
    </svg>
  );
}

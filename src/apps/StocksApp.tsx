import { useId, useMemo, useState } from 'react';
import { Segmented } from '../components/ui';

interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  pct: number;
  seed: number;
  sector: string;
}

const STOCKS: Stock[] = [
  { symbol: 'NOVA', name: 'Nova Labs', price: 214.62, change: 3.48, pct: 1.65, seed: 1.2, sector: 'Technology' },
  { symbol: 'ORBT', name: 'Orbit Systems', price: 88.15, change: -1.24, pct: -1.39, seed: 2.7, sector: 'Aerospace' },
  { symbol: 'KITE', name: 'Kite Theory', price: 142.3, change: 0.86, pct: 0.61, seed: 3.9, sector: 'Software' },
  { symbol: 'PIXL', name: 'Pixel Grove', price: 56.42, change: 2.12, pct: 3.9, seed: 5.1, sector: 'Games' },
  { symbol: 'LUMN', name: 'Lumen Works', price: 33.87, change: -0.42, pct: -1.22, seed: 6.4, sector: 'Energy' },
  { symbol: 'ATLS', name: 'Atlas & Ivy', price: 176.09, change: 1.15, pct: 0.66, seed: 7.6, sector: 'Retail' },
  { symbol: 'SOLR', name: 'Solaris Power', price: 64.53, change: -2.05, pct: -3.08, seed: 8.8, sector: 'Energy' },
];

const RANGES = ['1D', '1W', '1M', '3M', '1Y'] as const;
type Range = (typeof RANGES)[number];
const RANGE_FACTOR: Record<Range, number> = { '1D': 1, '1W': 1.8, '1M': 2.6, '3M': 3.5, '1Y': 4.6 };

function makeSeries(seed: number, rangeIdx: number, points: number): number[] {
  const out: number[] = [];
  let v = 50;
  const drift = [0.02, 0.12, 0.34, 0.7, 1.3][rangeIdx] ?? 0.02;
  for (let i = 0; i < points; i++) {
    v +=
      Math.sin(seed * 1.7 + i * 0.62) * 3.2 +
      Math.cos(seed * 0.9 + i * 0.23) * 1.7 +
      drift * (i / points) * 1.8 +
      (i > points / 2 ? drift * 0.9 : 0);
    out.push(v);
  }
  return out;
}

function sparkPoints(seed: number): string {
  const pts = makeSeries(seed, 0, 16);
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const span = Math.max(1, max - min);
  return pts
    .map((v, i) => `${((i / (pts.length - 1)) * 64).toFixed(1)},${(22 - ((v - min) / span) * 18).toFixed(1)}`)
    .join(' ');
}

const money = (n: number) => `$${n.toFixed(2)}`;

export function StocksApp() {
  const uid = useId().replace(/:/g, '');
  const [symbol, setSymbol] = useState(STOCKS[0].symbol);
  const [range, setRange] = useState<Range>('1D');
  const stock = STOCKS.find((s) => s.symbol === symbol) ?? STOCKS[0];
  const rangeIdx = RANGES.indexOf(range);
  const factor = RANGE_FACTOR[range];
  const change = stock.change * factor;
  const pct = stock.pct * factor;
  const up = change >= 0;

  const chart = useMemo(() => {
    const pts = makeSeries(stock.seed + rangeIdx * 0.7, rangeIdx, 44);
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    const span = Math.max(1, max - min);
    const W = 480;
    const H = 190;
    const padX = 6;
    const padTop = 14;
    const padBottom = 12;
    const xy = pts.map(
      (v, i) =>
        [
          padX + (i / (pts.length - 1)) * (W - padX * 2),
          padTop + (1 - (v - min) / span) * (H - padTop - padBottom),
        ] as const,
    );
    const line = xy.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const area = `${line} L${W - padX},${H} L${padX},${H} Z`;
    const last = xy[xy.length - 1];
    return { line, area, W, H, last };
  }, [stock.seed, rangeIdx]);

  const vol = (stock.seed * 7.3).toFixed(1);
  const stats: Array<{ label: string; value: string }> = [
    { label: 'Open', value: money(stock.price - stock.change) },
    { label: 'High', value: money(stock.price + Math.abs(stock.change) * 0.6 + 0.8) },
    { label: 'Low', value: money(stock.price - Math.abs(stock.change) * 0.6 - 0.8) },
    { label: 'Prev Close', value: money(stock.price - stock.change) },
    { label: 'Volume', value: `${vol}M` },
    { label: 'Market Cap', value: `$${(stock.price * (0.4 + stock.seed / 10)).toFixed(1)}B` },
  ];
  const news = [
    { title: `${stock.name} shares ${up ? 'rise' : 'slip'} as ${stock.sector.toLowerCase()} sector moves`, time: '2h ago', source: 'Market Demo' },
    { title: `What analysts say about ${stock.symbol} this ${range === '1D' ? 'week' : 'quarter'}`, time: '5h ago', source: 'Daily Ledger' },
    { title: `${stock.name} reports steady demand for its newest products`, time: 'Yesterday', source: 'Tech Brief' },
  ];

  return (
    <div className="stocks-app">
      <aside className="stocks-side">
        <h1>Stocks</h1>
        <div className="stocks-watch-title">Watchlist</div>
        <div className="stocks-list">
          {STOCKS.map((s) => {
            const isUp = s.change >= 0;
            return (
              <button
                key={s.symbol}
                type="button"
                className={`stocks-row ${s.symbol === symbol ? 'active' : ''}`}
                onClick={() => setSymbol(s.symbol)}
              >
                <span className="stocks-row-text">
                  <b>{s.symbol}</b>
                  <small>{s.name}</small>
                </span>
                <svg viewBox="0 0 64 24" className="stocks-spark" aria-hidden="true">
                  <polyline
                    points={sparkPoints(s.seed)}
                    fill="none"
                    stroke={isUp ? '#30d158' : '#ff453a'}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="stocks-row-num">
                  <b>{s.price.toFixed(2)}</b>
                  <span className={`stocks-pct ${isUp ? 'up' : 'down'}`}>
                    {isUp ? '+' : ''}
                    {s.pct.toFixed(2)}%
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="stocks-note">Sample data only. Not real market prices.</p>
      </aside>

      <section className="stocks-main">
        <div className="stocks-head">
          <div>
            <div className="stocks-symbol-row">
              <h2>{stock.symbol}</h2>
              <span className="stocks-sector">{stock.sector}</span>
            </div>
            <div className="stocks-name">{stock.name}</div>
          </div>
          <div className="stocks-price-box">
            <div className="stocks-price">{money(stock.price)}</div>
            <div className={`stocks-change ${up ? 'up' : 'down'}`}>
              {up ? '+' : ''}
              {change.toFixed(2)} ({up ? '+' : ''}
              {pct.toFixed(2)}%) {range}
            </div>
          </div>
        </div>

        <div className="stocks-chart-card">
          <svg viewBox={`0 0 ${chart.W} ${chart.H}`} className="stocks-chart" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={`fill-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={up ? '#30d158' : '#ff453a'} stopOpacity="0.34" />
                <stop offset="100%" stopColor={up ? '#30d158' : '#ff453a'} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={chart.area} fill={`url(#fill-${uid})`} />
            <path d={chart.line} fill="none" stroke={up ? '#30d158' : '#ff453a'} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <circle cx={chart.last[0]} cy={chart.last[1]} r="4" fill={up ? '#30d158' : '#ff453a'} />
          </svg>
          <div className="stocks-ranges">
            <Segmented<Range> value={range} onChange={setRange} options={RANGES.map((r) => ({ value: r, label: r }))} />
          </div>
        </div>

        <div className="stocks-stats">
          {stats.map((st) => (
            <div key={st.label} className="stocks-stat">
              <span>{st.label}</span>
              <b>{st.value}</b>
            </div>
          ))}
        </div>

        <div className="stocks-news">
          <h3>News</h3>
          {news.map((n) => (
            <div key={n.title} className="stocks-news-row">
              <span className="stocks-news-dot" data-up={up ? '1' : '0'} aria-hidden="true" />
              <div>
                <b>{n.title}</b>
                <small>
                  {n.source} · {n.time}
                </small>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

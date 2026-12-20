import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Segmented } from '../components/ui';
import { formatTime } from '../hooks';
import { CheckIcon, MinusIcon, PlusIcon, SearchIcon, XIcon } from '../icons';
import { useOS } from '../state';
import {
  MAX_WATCHLIST,
  RANGE_CONFIG,
  STOCK_RANGES,
  fetchChart,
  fetchNews,
  fetchQuotes,
  loadWatchlist,
  saveWatchlist,
  searchStocks,
  stockTypeLabel,
  type ChartData,
  type Quote,
  type SearchQuote,
  type StockNews,
  type StockRange,
} from './stocksData';

const RefreshGlyph = ({ size = 18 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20 11a8 8 0 0 0-14.9-3" />
    <path d="M4 4v4h4" />
    <path d="M4 13a8 8 0 0 0 14.9 3" />
    <path d="M20 20v-4h-4" />
  </svg>
);

const EmptyChartGlyph = () => (
  <svg
    width="28"
    height="28"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 19V5" />
    <path d="M4 19h16" />
    <path d="m7 15 4-4 3 2 5-6" />
  </svg>
);

function priceDecimals(value: number): number {
  return Math.abs(value) >= 1 ? 2 : 4;
}

function formatPrice(value: number, currency: string): string {
  const digits = priceDecimals(value);
  if (!/^[A-Z]{3}$/.test(currency)) {
    const suffix = currency ? ` ${currency}` : '';
    return `${value.toFixed(digits)}${suffix}`;
  }
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value);
  } catch {
    return `${value.toFixed(digits)} ${currency}`;
  }
}

function formatSigned(value: number, digits: number): string {
  return `${value >= 0 ? '+' : '-'}${Math.abs(value).toFixed(digits)}`;
}

function formatSignedPercent(value: number): string {
  return `${formatSigned(value, 2)}%`;
}

function formatVolume(value: number | null): string {
  if (value === null) return '—';
  const abs = Math.abs(value);
  if (abs >= 1e12) return `${(value / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${(value / 1e3).toFixed(1)}K`;
  return value.toLocaleString('en-US');
}

function sameLocalDay(a: number, b: number): boolean {
  return new Date(a).toDateString() === new Date(b).toDateString();
}

function formatMarketTime(ms: number, hour24: boolean): string {
  const date = new Date(ms);
  const now = new Date();
  const time = formatTime(date, hour24);
  if (sameLocalDay(ms, Date.now())) return time;
  const opts: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' };
  if (date.getFullYear() !== now.getFullYear()) opts.year = 'numeric';
  return `${date.toLocaleDateString('en-US', opts)}, ${time}`;
}

function formatRelativeTime(ms: number): string {
  if (!ms) return '';
  const diff = Date.now() - ms;
  if (diff < 60_000) return 'Just now';
  const mins = Math.floor(diff / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  if (hours < 48) return 'Yesterday';
  const date = new Date(ms);
  const now = new Date();
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  if (date.getFullYear() !== now.getFullYear()) opts.year = 'numeric';
  return date.toLocaleDateString('en-US', opts);
}

function formatPointTime(ms: number, range: StockRange, hour24: boolean): string {
  const date = new Date(ms);
  if (range === '1D' || range === '1W') {
    const time = formatTime(date, hour24);
    if (range === '1D') return time;
    return `${date.toLocaleDateString('en-US', { weekday: 'short' })} ${time}`;
  }
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  if (range === '1Y') opts.year = 'numeric';
  return date.toLocaleDateString('en-US', opts);
}

function sparkPath(values: number[]): string {
  if (values.length === 0) return '';
  const W = 64;
  const H = 24;
  const pad = 3;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min;
  if (span === 0) return `M${pad},${H / 2} L${W - pad},${H / 2}`;
  const n = values.length;
  return values
    .map((value, index) => {
      const x = n === 1 ? W / 2 : pad + (index / (n - 1)) * (W - pad * 2);
      const y = pad + (1 - (value - min) / span) * (H - pad * 2);
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

function PriceChart({
  data,
  baseline,
  up,
  currency,
  uid,
  hour24,
  label,
}: {
  data: ChartData;
  baseline: number;
  up: boolean;
  currency: string;
  uid: string;
  hour24: boolean;
  label: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  useEffect(() => {
    setHover(null);
  }, [data]);

  const W = 600;
  const H = 220;
  const padX = 8;
  const padTop = 18;
  const padBottom = 14;
  const points = data.points;
  const n = points.length;
  const prices = points.map((point) => point.price);
  const values = baseline > 0 ? [...prices, baseline] : prices;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || Math.max(0.01, Math.abs(max) * 0.001);
  const xFor = (index: number) => padX + (n <= 1 ? 0.5 : index / (n - 1)) * (W - padX * 2);
  const yFor = (value: number) => padTop + (1 - (value - min) / span) * (H - padTop - padBottom);
  const coords = points.map((point, index) => [xFor(index), yFor(point.price)] as const);
  const line = coords
    .map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ');
  const bottom = H - padBottom;
  const area =
    coords.length > 0
      ? `${line} L${coords[coords.length - 1][0].toFixed(1)},${bottom} L${coords[0][0].toFixed(1)},${bottom} Z`
      : '';
  const last = coords[coords.length - 1];
  const lastPrice = points.length > 0 ? points[points.length - 1].price : 0;
  const pct = baseline > 0 ? ((lastPrice - baseline) / baseline) * 100 : 0;
  const color = up ? '#1f9a45' : '#e0352b';
  const hoverPoint = hover !== null ? points[hover] : undefined;
  const hoverCoord = hover !== null ? coords[hover] : undefined;
  const hoverPct = hover !== null ? (xFor(hover) / W) * 100 : 0;
  const tipAlign = hover !== null && n > 1 ? (hover < n * 0.22 ? 'start' : hover > n * 0.78 ? 'end' : 'center') : 'center';
  const moveHover = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || n === 0) return;
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const t = (x - padX) / (W - padX * 2);
    const index = Math.max(0, Math.min(n - 1, Math.round(t * (n - 1))));
    setHover(index);
  };

  return (
    <div
      className="stocks-chart-wrap"
      onPointerMove={moveHover}
      onPointerDown={moveHover}
      onPointerLeave={() => setHover(null)}
      onPointerCancel={() => setHover(null)}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="stocks-chart"
        preserveAspectRatio="none"
        role="img"
        aria-label={`${data.symbol} price chart for ${label.toLowerCase()}, ${
          up ? 'up' : 'down'
        } ${Math.abs(pct).toFixed(2)} percent.`}
      >
        <defs>
          <linearGradient id={`fill-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.34" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {data.range === '1D' && baseline > 0 && (
          <line
            x1={padX}
            x2={W - padX}
            y1={yFor(baseline)}
            y2={yFor(baseline)}
            stroke="currentColor"
            strokeOpacity="0.16"
            strokeDasharray="4 4"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        )}
        <path d={area} fill={`url(#fill-${uid})`} />
        <path
          d={line}
          fill="none"
          stroke={color}
          strokeWidth="2.4"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {hover !== null && <div className="stocks-chart-crosshair" style={{ left: `${hoverPct}%` }} aria-hidden="true" />}
      {hover === null && last && (
        <span
          className="stocks-chart-dot"
          style={{ left: `${(last[0] / W) * 100}%`, top: `${(last[1] / H) * 100}%`, background: color }}
          aria-hidden="true"
        />
      )}
      {hoverPoint && hoverCoord && (
        <>
          <span
            className="stocks-chart-dot"
            style={{ left: `${hoverPct}%`, top: `${(hoverCoord[1] / H) * 100}%`, background: color }}
            aria-hidden="true"
          />
          <div className={`stocks-chart-tip ${tipAlign}`} style={{ left: `${hoverPct}%` }} aria-hidden="true">
            <b>{formatPrice(hoverPoint.price, currency)}</b>
            <small>{formatPointTime(hoverPoint.time, data.range, hour24)}</small>
          </div>
        </>
      )}
    </div>
  );
}

interface SearchState {
  query: string;
  loading: boolean;
  results: SearchQuote[];
  error: string | null;
}

interface NewsState {
  symbol: string | null;
  items: StockNews[];
  loading: boolean;
  error: string | null;
}

function isAbort(err: unknown): boolean {
  return typeof err === 'object' && err !== null && (err as { name?: string }).name === 'AbortError';
}

export function StocksApp() {
  const { state } = useOS();
  const hour24 = state.hour24;
  const uid = useId().replace(/:/g, '');
  const [watchlist, setWatchlist] = useState<string[]>(() => loadWatchlist());
  const [activeSymbol, setActiveSymbol] = useState<string | null>(() => watchlist[0] ?? null);
  const [known, setKnown] = useState<Record<string, { name: string; exchange: string; type: string }>>({});
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [quotesLoading, setQuotesLoading] = useState(watchlist.length > 0);
  const [quotesError, setQuotesError] = useState<string | null>(null);
  const [quotesUpdatedAt, setQuotesUpdatedAt] = useState<number | null>(null);
  const [range, setRange] = useState<StockRange>('1D');
  const [editing, setEditing] = useState(false);
  const [refresh, setRefresh] = useState({ n: 0, force: false });
  const [chart, setChart] = useState<ChartData | null>(null);
  const [chartLoading, setChartLoading] = useState(false);
  const [chartError, setChartError] = useState<string | null>(null);
  const [newsState, setNewsState] = useState<NewsState>({
    symbol: null,
    items: [],
    loading: false,
    error: null,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchState, setSearchState] = useState<SearchState>({
    query: '',
    loading: false,
    results: [],
    error: null,
  });
  const searchSeq = useRef(0);
  const searchTimer = useRef<number | null>(null);
  const mainRef = useRef<HTMLElement>(null);

  const refreshNow = useCallback(() => {
    setRefresh((current) => ({ n: current.n + 1, force: true }));
  }, []);

  const clearSearchTimer = useCallback(() => {
    if (searchTimer.current !== null) {
      window.clearTimeout(searchTimer.current);
      searchTimer.current = null;
    }
  }, []);

  const runSearch = useCallback(async (raw: string) => {
    const q = raw.trim();
    const seq = ++searchSeq.current;
    if (!q) {
      setSearchState({ query: '', loading: false, results: [], error: null });
      return;
    }
    setSearchState((prev) => ({
      query: q,
      loading: true,
      results: prev.query === q ? prev.results : [],
      error: null,
    }));
    try {
      const results = await searchStocks(q);
      if (seq !== searchSeq.current) return;
      setSearchState({ query: q, loading: false, results, error: null });
    } catch (err) {
      if (seq !== searchSeq.current) return;
      setSearchState({
        query: q,
        loading: false,
        results: [],
        error: err instanceof Error ? err.message : 'Search failed. Try again.',
      });
    }
  }, []);

  /* Refresh quotes and charts while the app stays open. */
  useEffect(() => {
    const bump = () => setRefresh((current) => ({ n: current.n + 1, force: false }));
    const id = window.setInterval(bump, 60_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') bump();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const watchlistKey = watchlist.join(',');

  useEffect(() => {
    if (watchlist.length === 0) {
      setQuotes({});
      setQuotesLoading(false);
      setQuotesError(null);
      return;
    }
    const ctrl = new AbortController();
    setQuotesLoading(true);
    setQuotesError(null);
    fetchQuotes(watchlist, ctrl.signal)
      .then((data) => {
        if (ctrl.signal.aborted) return;
        setQuotes((prev) => ({ ...prev, ...data }));
        setQuotesUpdatedAt(Date.now());
        setQuotesLoading(false);
      })
      .catch((err: unknown) => {
        if (isAbort(err) || ctrl.signal.aborted) return;
        setQuotesError(err instanceof Error ? err.message : 'Could not load prices.');
        setQuotesLoading(false);
      });
    return () => ctrl.abort();
    // `watchlistKey` stands in for the list content so equal lists do not refetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchlistKey, refresh.n]);

  useEffect(() => {
    if (!activeSymbol) {
      setChart(null);
      setChartError(null);
      setChartLoading(false);
      return;
    }
    const ctrl = new AbortController();
    setChart((prev) => (prev && prev.symbol === activeSymbol && prev.range === range ? prev : null));
    setChartLoading(true);
    setChartError(null);
    fetchChart(activeSymbol, range, refresh.force, ctrl.signal)
      .then((data) => {
        if (ctrl.signal.aborted) return;
        setChart(data);
        setChartLoading(false);
      })
      .catch((err: unknown) => {
        if (isAbort(err) || ctrl.signal.aborted) return;
        setChartError(err instanceof Error ? err.message : 'Could not load the chart.');
        setChartLoading(false);
      });
    return () => ctrl.abort();
    // `refresh.force` is read together with `refresh.n`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSymbol, range, refresh.n]);

  useEffect(() => {
    if (!activeSymbol) {
      setNewsState({ symbol: null, items: [], loading: false, error: null });
      return;
    }
    const ctrl = new AbortController();
    setNewsState((prev) => ({
      symbol: activeSymbol,
      items: prev.symbol === activeSymbol ? prev.items : [],
      loading: true,
      error: null,
    }));
    fetchNews(activeSymbol, refresh.force, ctrl.signal)
      .then((items) => {
        if (ctrl.signal.aborted) return;
        setNewsState({ symbol: activeSymbol, items, loading: false, error: null });
      })
      .catch((err: unknown) => {
        if (isAbort(err) || ctrl.signal.aborted) return;
        const message = err instanceof Error ? err.message : 'Could not load news.';
        setNewsState((prev) => ({
          symbol: activeSymbol,
          items: prev.symbol === activeSymbol ? prev.items : [],
          loading: false,
          error: message,
        }));
      });
    return () => ctrl.abort();
    // `refresh.force` is read together with `refresh.n`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSymbol, refresh.n]);

  /* A manual refresh bypasses caches once. Later range or symbol changes use the cache again. */
  useEffect(() => {
    if (refresh.force) {
      setRefresh((current) => (current.force ? { ...current, force: false } : current));
    }
  }, [refresh]);

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [activeSymbol]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      clearSearchTimer();
      searchSeq.current += 1;
      setSearchState({ query: '', loading: false, results: [], error: null });
      return;
    }
    clearSearchTimer();
    searchTimer.current = window.setTimeout(() => {
      searchTimer.current = null;
      void runSearch(q);
    }, 280);
    return clearSearchTimer;
  }, [searchQuery, runSearch, clearSearchTimer]);

  const activeQuote = activeSymbol ? quotes[activeSymbol] : undefined;
  const activeChart = chart && chart.symbol === activeSymbol && chart.range === range ? chart : null;
  const activeKnown = activeSymbol ? known[activeSymbol] : undefined;
  const activeName = activeQuote?.name ?? activeChart?.meta.name ?? activeKnown?.name ?? activeSymbol ?? '';
  const activeExchange = activeQuote?.exchange || activeChart?.meta.exchange || activeKnown?.exchange || '';
  const activeType = activeQuote?.type ?? activeChart?.meta.type ?? activeKnown?.type ?? 'EQUITY';
  const activeCurrency = activeQuote?.currency ?? activeChart?.meta.currency ?? 'USD';
  const lastPoint = activeChart && activeChart.points.length > 0 ? activeChart.points[activeChart.points.length - 1] : null;
  const chartBaseline =
    activeChart && lastPoint
      ? range === '1D'
        ? activeQuote?.previousClose ?? activeChart.meta.previousClose ?? activeChart.points[0]?.price ?? lastPoint.price
        : activeChart.points[0]?.price ?? lastPoint.price
      : null;
  const rangePct =
    activeChart && lastPoint && chartBaseline && chartBaseline !== 0
      ? ((lastPoint.price - chartBaseline) / chartBaseline) * 100
      : null;
  const rangeUp = (rangePct ?? 0) >= 0;
  const headerPrice = activeQuote?.price ?? lastPoint?.price ?? null;
  const headerChange = activeQuote
    ? activeQuote.change
    : range === '1D' && activeChart && lastPoint && activeChart.meta.previousClose
      ? lastPoint.price - activeChart.meta.previousClose
      : null;
  const headerPct = activeQuote
    ? activeQuote.changePercent
    : headerChange !== null && activeChart?.meta.previousClose
      ? (headerChange / activeChart.meta.previousClose) * 100
      : null;
  const activeMarketTime = activeQuote?.updatedAt ?? (activeChart?.range === '1D' ? activeChart.meta.updatedAt : null);
  const sessionStale = activeMarketTime !== null && !sameLocalDay(activeMarketTime, Date.now());
  const dayChangeLabel = sessionStale ? 'Last session' : 'Today';
  const chartLabel = range === '1D' && sessionStale ? 'Last session' : RANGE_CONFIG[range].label;
  let latestMarketTime: number | null = null;
  for (const sym of watchlist) {
    const quote = quotes[sym];
    if (quote && (latestMarketTime === null || quote.updatedAt > latestMarketTime)) latestMarketTime = quote.updatedAt;
  }
  const dayUp = (activeQuote?.change ?? headerChange ?? rangePct ?? 0) >= 0;
  const newsMatches = newsState.symbol === activeSymbol;
  const newsItems = newsMatches ? newsState.items : [];
  const newsLoading = !!activeSymbol && (!newsMatches || newsState.loading);
  const newsError = newsMatches ? newsState.error : null;
  const quoteMeta = activeQuote ?? activeChart?.meta ?? null;
  const dayPrevClose = activeQuote?.previousClose ?? (activeChart?.range === '1D' ? activeChart.meta.previousClose : null);
  const stats: Array<{ label: string; value: string }> = [
    { label: 'Prev Close', value: dayPrevClose !== null && dayPrevClose !== undefined ? formatPrice(dayPrevClose, activeCurrency) : '—' },
    { label: 'Day High', value: quoteMeta?.dayHigh != null ? formatPrice(quoteMeta.dayHigh, activeCurrency) : '—' },
    { label: 'Day Low', value: quoteMeta?.dayLow != null ? formatPrice(quoteMeta.dayLow, activeCurrency) : '—' },
    { label: 'Volume', value: formatVolume(quoteMeta?.volume ?? null) },
    { label: '52W High', value: quoteMeta?.fiftyTwoWeekHigh != null ? formatPrice(quoteMeta.fiftyTwoWeekHigh, activeCurrency) : '—' },
    { label: '52W Low', value: quoteMeta?.fiftyTwoWeekLow != null ? formatPrice(quoteMeta.fiftyTwoWeekLow, activeCurrency) : '—' },
    { label: 'Exchange', value: activeExchange || '—' },
    { label: 'Currency', value: activeCurrency },
    { label: 'Type', value: stockTypeLabel(activeType) },
  ];
  const quoteNote =
    watchlist.length === 0
      ? 'Search to add a symbol to your watchlist.'
      : quotesError
        ? quotesUpdatedAt !== null
          ? 'Could not refresh prices. Showing the last data.'
          : 'Live prices could not load.'
        : latestMarketTime !== null
          ? `As of ${formatMarketTime(latestMarketTime, hour24)}. Prices may be delayed.`
          : 'Loading live prices…';

  const trimmedQuery = searchQuery.trim();
  const searchActive = !!trimmedQuery && searchState.query === trimmedQuery;
  const searchResults = searchActive ? searchState.results : [];
  const searchError = searchActive ? searchState.error : null;
  const searchLoading = !!trimmedQuery && (!searchActive || (searchState.loading && searchResults.length === 0));
  const searchEmpty = searchActive && !searchState.loading && !searchError && searchResults.length === 0;

  const clearSearch = () => {
    clearSearchTimer();
    searchSeq.current += 1;
    setSearchQuery('');
    setSearchState({ query: '', loading: false, results: [], error: null });
  };

  const addStock = (item: SearchQuote) => {
    const sym = item.symbol.toUpperCase();
    if (!watchlist.includes(sym) && watchlist.length >= MAX_WATCHLIST) return;
    setKnown((prev) => ({
      ...prev,
      [sym]: { name: item.name, exchange: item.exchange, type: item.type },
    }));
    if (!watchlist.includes(sym)) {
      const next = [...watchlist, sym];
      setWatchlist(next);
      saveWatchlist(next);
    }
    setActiveSymbol(sym);
    setEditing(false);
    clearSearch();
  };

  const removeStock = (sym: string) => {
    const next = watchlist.filter((value) => value !== sym);
    setWatchlist(next);
    saveWatchlist(next);
    if (activeSymbol === sym) setActiveSymbol(next[0] ?? null);
    if (next.length === 0) setEditing(false);
  };

  const selectSymbol = (sym: string) => {
    setActiveSymbol(sym);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = trimmedQuery;
    if (!q) return;
    if (!searchLoading && !searchError && searchResults.length > 0) {
      addStock(searchResults[0]);
      return;
    }
    clearSearchTimer();
    void runSearch(q);
  };

  const handleSearchKeyDown = (e: { key: string }) => {
    if (e.key === 'Escape' && trimmedQuery) {
      clearSearch();
    }
  };

  const retrySearch = () => {
    clearSearchTimer();
    void runSearch(trimmedQuery);
  };

  return (
    <div className="stocks-app">
      <div className="stocks-layout">
        <aside className="stocks-side">
          <div className="stocks-side-head">
            <h1>Stocks</h1>
            <button
              type="button"
              className={`stocks-refresh${quotesLoading ? ' is-loading' : ''}`}
              onClick={refreshNow}
              disabled={watchlist.length === 0 || quotesLoading}
              aria-label="Refresh prices"
              title="Refresh prices"
            >
              <RefreshGlyph />
            </button>
          </div>

          <form className="stocks-search" role="search" onSubmit={handleSearchSubmit}>
            <SearchIcon size={15} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search stocks, ETFs, and more"
              aria-label="Search stocks and other symbols"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="search"
            />
            {searchQuery && (
              <button type="button" className="stocks-search-clear" onClick={clearSearch} aria-label="Clear search">
                <XIcon size={12} />
              </button>
            )}
          </form>

          {trimmedQuery ? (
            <div className="stocks-search-panel" role="region" aria-label="Search results">
              {searchLoading && (
                <div className="stocks-search-state" role="status">
                  <span className="safari-spinner" aria-hidden="true" /> Searching…
                </div>
              )}
              {!searchLoading && searchError && (
                <div className="stocks-search-state error" role="alert">
                  <span>{searchError}</span>
                  <button type="button" className="stocks-inline-btn" onClick={retrySearch}>
                    Try Again
                  </button>
                </div>
              )}
              {searchEmpty && <div className="stocks-search-state">No matching symbols.</div>}
              {!searchLoading && !searchError && searchResults.length > 0 && (
                <div className="stocks-results">
                  {searchResults.map((item) => {
                    const added = watchlist.includes(item.symbol);
                    return (
                      <button
                        key={item.symbol}
                        type="button"
                        className="stocks-result"
                        onClick={() => addStock(item)}
                        aria-label={`${added ? 'Open' : 'Add'} ${item.symbol} ${item.name}`}
                      >
                        <span className="stocks-result-icon" aria-hidden="true">
                          {added ? <CheckIcon size={14} /> : <PlusIcon size={14} />}
                        </span>
                        <span className="stocks-result-text">
                          <b>{item.symbol}</b>
                          <small>{item.name}</small>
                        </span>
                        <span className="stocks-result-meta">
                          <small>{item.exchange}</small>
                          <span>{item.typeLabel}</span>
                        </span>
                      </button>
                    );
                  })}
                  {watchlist.length >= MAX_WATCHLIST && (
                    <p className="stocks-search-hint">Watchlist is full. Remove a symbol to add another.</p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="stocks-watch-head">
                <div className="stocks-watch-title">Watchlist</div>
                {watchlist.length > 0 && (
                  <button type="button" className="stocks-edit-btn" onClick={() => setEditing((value) => !value)}>
                    {editing ? 'Done' : 'Edit'}
                  </button>
                )}
              </div>
              <div className="stocks-list">
                {watchlist.length === 0 ? (
                  <div className="stocks-empty-list">No symbols yet. Use the search field above to add one.</div>
                ) : (
                  watchlist.map((sym) => {
                    const q = quotes[sym];
                    const info = known[sym];
                    const rowUp = q ? q.change >= 0 : true;
                    const isActive = sym === activeSymbol;
                    return (
                      <div key={sym} className="stocks-row-wrap">
                        {editing && (
                          <button
                            type="button"
                            className="stocks-remove"
                            onClick={() => removeStock(sym)}
                            aria-label={`Remove ${sym} from watchlist`}
                            title="Remove from Watchlist"
                          >
                            <MinusIcon size={14} />
                          </button>
                        )}
                        <button
                          type="button"
                          className={`stocks-row${isActive ? ' active' : ''}${!q && quotesLoading ? ' is-loading' : ''}`}
                          onClick={() => selectSymbol(sym)}
                          aria-current={isActive ? 'true' : undefined}
                          aria-label={`${sym}${q ? `, ${q.name}, ${formatPrice(q.price, q.currency)}, ${formatSignedPercent(q.changePercent)}` : ''}`}
                        >
                          <span className="stocks-row-text">
                            <b>{sym}</b>
                            <small>{q?.name ?? info?.name ?? (quotesLoading ? 'Loading…' : 'No data')}</small>
                          </span>
                          {q && q.spark.length > 0 ? (
                            <svg viewBox="0 0 64 24" className="stocks-spark" aria-hidden="true">
                              <path
                                d={sparkPath(q.spark)}
                                fill="none"
                                stroke={rowUp ? '#1f9a45' : '#e0352b'}
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          ) : (
                            <span className="stocks-spark stocks-spark-empty" aria-hidden="true" />
                          )}
                          <span className="stocks-row-num">
                            {q ? (
                              <>
                                <b>{formatPrice(q.price, q.currency)}</b>
                                <span className={`stocks-pct ${rowUp ? 'up' : 'down'}`}>
                                  {formatSignedPercent(q.changePercent)}
                                </span>
                              </>
                            ) : (
                              <>
                                <b>—</b>
                                <span className="stocks-missing">{quotesLoading ? 'Loading' : 'Unavailable'}</span>
                              </>
                            )}
                          </span>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
              <p className="stocks-note">{quoteNote}</p>
              <p className="stocks-credit">Quotes, charts, and news from Yahoo Finance via cors.dev. For information only.</p>
            </>
          )}
        </aside>

        <section className="stocks-main" ref={mainRef} aria-label={activeSymbol ? `${activeSymbol} details` : 'Stocks'}>
          {activeSymbol ? (
            <>
              {quotesError && !activeQuote && (
                <div className="stocks-error-banner" role="alert">
                  <span>{quotesError}</span>
                  <button type="button" className="stocks-inline-btn" onClick={refreshNow}>
                    Try Again
                  </button>
                </div>
              )}

              <div className="stocks-head">
                <div>
                  <div className="stocks-symbol-row">
                    <h2>{activeSymbol}</h2>
                    <span className="stocks-sector">{stockTypeLabel(activeType)}</span>
                  </div>
                  <div className="stocks-name">
                    {activeName}
                    {activeExchange ? ` · ${activeExchange}` : ''}
                  </div>
                </div>
                <div className="stocks-price-box">
                  <div className="stocks-price">{headerPrice !== null ? formatPrice(headerPrice, activeCurrency) : '—'}</div>
                  {headerChange !== null && headerPct !== null ? (
                    <div className={`stocks-change ${headerChange >= 0 ? 'up' : 'down'}`}>
                      {formatSigned(headerChange, priceDecimals(headerPrice ?? Math.abs(headerChange)))}{' '}
                      ({formatSignedPercent(headerPct)}) {dayChangeLabel}
                    </div>
                  ) : (
                    <div className="stocks-change stocks-change-muted">
                      {quotesLoading || chartLoading ? 'Loading quote…' : 'Quote unavailable'}
                    </div>
                  )}
                </div>
              </div>

              <div className="stocks-chart-card">
                <div className="stocks-chart-head">
                  <span>
                    {chartLabel}
                    {activeChart && chartLoading ? ' · Updating…' : ''}
                  </span>
                  {rangePct !== null ? (
                    <b className={rangeUp ? 'up' : 'down'}>{formatSignedPercent(rangePct)}</b>
                  ) : (
                    <b className="stocks-chart-muted">{chartLoading ? 'Loading…' : '—'}</b>
                  )}
                </div>
                {activeChart ? (
                  <PriceChart
                    data={activeChart}
                    baseline={chartBaseline ?? activeChart.points[0]?.price ?? 0}
                    up={rangeUp}
                    currency={activeCurrency}
                    uid={uid}
                    hour24={hour24}
                    label={chartLabel}
                  />
                ) : chartError ? (
                  <div className="stocks-chart-state error" role="alert">
                    <p>{chartError}</p>
                    <button type="button" className="stocks-inline-btn" onClick={refreshNow}>
                      Try Again
                    </button>
                  </div>
                ) : (
                  <div className="stocks-chart-state" role="status">
                    <span className="safari-spinner" aria-hidden="true" /> Loading chart…
                  </div>
                )}
                {activeChart && chartError && (
                  <div className="stocks-chart-warning" role="status">
                    <span>Could not update the chart. {chartError}</span>
                    <button type="button" className="stocks-inline-btn" onClick={refreshNow}>
                      Retry
                    </button>
                  </div>
                )}
                <div className="stocks-ranges">
                  <Segmented<StockRange>
                    value={range}
                    onChange={setRange}
                    options={STOCK_RANGES.map((value) => ({ value, label: value }))}
                  />
                </div>
              </div>

              <div className="stocks-stats">
                {stats.map((stat) => (
                  <div key={stat.label} className="stocks-stat">
                    <span>{stat.label}</span>
                    <b>{stat.value}</b>
                  </div>
                ))}
              </div>

              <div className="stocks-news">
                <div className="stocks-news-head">
                  <h3>News</h3>
                  {newsLoading && newsItems.length > 0 && <span className="safari-spinner" aria-hidden="true" />}
                </div>
                {newsItems.length > 0 ? (
                  newsItems.map((item) => (
                    <a
                      key={item.link}
                      className="stocks-news-row"
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open article in a new tab"
                    >
                      <span className="stocks-news-dot" data-up={dayUp ? '1' : '0'} aria-hidden="true" />
                      <div>
                        <b>{item.title}</b>
                        <small>
                          {item.publisher}
                          {item.publishedAt ? ` · ${formatRelativeTime(item.publishedAt)}` : ''}
                        </small>
                      </div>
                    </a>
                  ))
                ) : newsLoading ? (
                  <div className="stocks-news-loading" role="status">
                    <span className="safari-spinner" aria-hidden="true" /> Loading news…
                  </div>
                ) : newsError ? (
                  <div className="stocks-news-empty" role="status">
                    <span>News could not load.</span>
                    <button type="button" className="stocks-inline-btn" onClick={refreshNow}>
                      Try Again
                    </button>
                  </div>
                ) : (
                  <div className="stocks-news-empty">No recent news for this symbol.</div>
                )}
                {newsItems.length > 0 && newsError && (
                  <div className="stocks-news-empty">Could not refresh news. Showing earlier stories.</div>
                )}
              </div>
            </>
          ) : (
            <div className="stocks-empty-main">
              <div className="stocks-empty-glyph" aria-hidden="true">
                <EmptyChartGlyph />
              </div>
              <h2>No Stocks Yet</h2>
              <p>Search for a company, ETF, or index by name or symbol to add it to your watchlist.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

/* Live stock market data for the Stocks app.
   Quotes, charts, search, and news come from Yahoo Finance's public chart and
   search endpoints. Browsers block direct calls to Yahoo Finance (no CORS
   headers), so requests go through the free cors.dev proxy. No API key is
   needed. You can point VITE_STOCKS_PROXY at another Yahoo-compatible proxy. */

export type StockRange = '1D' | '1W' | '1M' | '3M' | '1Y';

export const STOCK_RANGES: StockRange[] = ['1D', '1W', '1M', '3M', '1Y'];

export const RANGE_CONFIG: Record<
  StockRange,
  { range: string; interval: string; ttl: number; label: string }
> = {
  '1D': { range: '1d', interval: '5m', ttl: 20_000, label: 'Today' },
  '1W': { range: '5d', interval: '15m', ttl: 60_000, label: 'Past week' },
  '1M': { range: '1mo', interval: '60m', ttl: 300_000, label: 'Past month' },
  '3M': { range: '3mo', interval: '1d', ttl: 600_000, label: 'Past 3 months' },
  '1Y': { range: '1y', interval: '1d', ttl: 600_000, label: 'Past year' },
};

export const MAX_WATCHLIST = 30;
export const DEFAULT_WATCHLIST = ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'TSLA', 'SPY'];
export const WATCHLIST_STORAGE_KEY = 'ipados-web-stocks-watchlist-v1';

export interface Quote {
  symbol: string;
  name: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  currency: string;
  exchange: string;
  type: string;
  updatedAt: number;
  dayHigh: number | null;
  dayLow: number | null;
  volume: number | null;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  spark: number[];
}

export interface PricePoint {
  time: number;
  price: number;
}

export interface ChartMeta {
  name: string;
  currency: string;
  exchange: string;
  type: string;
  /** Previous close for 1D charts. For longer ranges Yahoo returns the prior period close. */
  previousClose: number | null;
  dayHigh: number | null;
  dayLow: number | null;
  volume: number | null;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  updatedAt: number;
}

export interface ChartData {
  symbol: string;
  range: StockRange;
  points: PricePoint[];
  meta: ChartMeta;
}

export interface StockNews {
  title: string;
  publisher: string;
  link: string;
  publishedAt: number;
}

export interface SearchQuote {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
  typeLabel: string;
}

interface YahooMeta {
  symbol?: string;
  currency?: string;
  exchangeName?: string;
  fullExchangeName?: string;
  instrumentType?: string;
  regularMarketTime?: number;
  regularMarketPrice?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  regularMarketDayHigh?: number;
  regularMarketDayLow?: number;
  regularMarketVolume?: number;
  longName?: string;
  shortName?: string;
  chartPreviousClose?: number;
  previousClose?: number;
}

interface YahooQuoteArrays {
  close?: Array<number | null>;
}

interface YahooChartResult {
  meta?: YahooMeta;
  timestamp?: number[];
  indicators?: { quote?: YahooQuoteArrays[] };
}

interface YahooChartResponse {
  chart?: {
    result?: YahooChartResult[];
    error?: { description?: string } | null;
  };
}

interface YahooSparkItem {
  symbol?: string;
  response?: YahooChartResult[];
}

interface YahooSparkResponse {
  spark?: {
    result?: YahooSparkItem[];
    error?: { description?: string } | null;
  };
}

interface YahooSearchQuote {
  symbol?: string;
  shortname?: string;
  longname?: string;
  exchange?: string;
  exchDisp?: string;
  quoteType?: string;
}

interface YahooSearchNews {
  title?: string;
  publisher?: string;
  link?: string;
  providerPublishTime?: number;
}

interface YahooSearchResponse {
  quotes?: YahooSearchQuote[];
  news?: YahooSearchNews[];
  finance?: { error?: { description?: string } | null };
}

const PROXY_PREFIX = `${(
  (import.meta.env.VITE_STOCKS_PROXY as string | undefined) ?? 'https://proxy.cors.dev/'
).replace(/\/+$/, '')}/`;
/* Yahoo rate-limits each host separately. Try query2 first, then query1. */
const YAHOO_HOSTS = ['query2.finance.yahoo.com', 'query1.finance.yahoo.com'];
const NEWS_TTL = 300_000;
const SEARCH_TTL = 300_000;
const ALLOWED_SEARCH_TYPES = new Set(['EQUITY', 'ETF', 'INDEX', 'CRYPTOCURRENCY', 'MUTUALFUND']);
const TYPE_LABELS: Record<string, string> = {
  EQUITY: 'Stock',
  ETF: 'ETF',
  INDEX: 'Index',
  CRYPTOCURRENCY: 'Crypto',
  MUTUALFUND: 'Fund',
};

const chartCache = new Map<string, { at: number; data: ChartData }>();
const newsCache = new Map<string, { at: number; data: StockNews[] }>();
const searchCache = new Map<string, { at: number; data: SearchQuote[] }>();

export function stockTypeLabel(type: string): string {
  const key = type.toUpperCase();
  return TYPE_LABELS[key] ?? (type ? `${type.charAt(0).toUpperCase()}${type.slice(1).toLowerCase()}` : 'Stock');
}

function isAbortError(err: unknown): boolean {
  return typeof err === 'object' && err !== null && (err as { name?: string }).name === 'AbortError';
}

function numberOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function parseTime(value: unknown): number {
  const seconds = numberOrNull(value);
  return seconds !== null && seconds > 0 ? seconds * 1000 : Date.now();
}

class RateLimitError extends Error {
  constructor() {
    super('Too many requests. Wait a moment, then try again.');
    this.name = 'RateLimitError';
  }
}

async function fetchFromHost<T>(host: string, path: string, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${PROXY_PREFIX}https://${host}${path}`, { credentials: 'omit', signal });
  } catch (err) {
    if (isAbortError(err)) throw err;
    throw new Error('Could not reach the market data service. Check your internet connection and try again.');
  }
  const proxyError = res.headers.get('x-cors-error');
  if (proxyError === 'rate_limited' || res.status === 429) throw new RateLimitError();
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    /* Keep body as null and report the HTTP status below. */
  }
  if (!res.ok) {
    const errorBody = body as
      | {
          chart?: { error?: { description?: string } | null };
          finance?: { error?: { description?: string } | null };
          spark?: { error?: { description?: string } | null };
        }
      | null;
    const detail =
      errorBody?.chart?.error?.description ??
      errorBody?.finance?.error?.description ??
      errorBody?.spark?.error?.description ??
      '';
    if (detail) throw new Error(detail);
    if (res.status === 404) throw new Error('No market data found for this symbol.');
    throw new Error(`Market data is not available right now (error ${res.status}). Try again later.`);
  }
  if (body === null || typeof body !== 'object') {
    throw new Error('Market data service returned an unexpected response. Try again later.');
  }
  return body as T;
}

async function yahooFetch<T>(path: string, signal?: AbortSignal): Promise<T> {
  let lastError: unknown = null;
  for (const host of YAHOO_HOSTS) {
    try {
      return await fetchFromHost<T>(host, path, signal);
    } catch (err) {
      if (isAbortError(err)) throw err;
      if (err instanceof RateLimitError) {
        lastError = err;
        continue;
      }
      throw err;
    }
  }
  throw lastError instanceof Error ? lastError : new RateLimitError();
}

function parseQuote(meta: YahooMeta, result: YahooChartResult | undefined, fallbackSymbol: string): Quote | null {
  const symbol = (meta.symbol ?? fallbackSymbol).trim().toUpperCase();
  const price = numberOrNull(meta.regularMarketPrice);
  if (!symbol || price === null) return null;
  const previousClose = numberOrNull(meta.chartPreviousClose) ?? numberOrNull(meta.previousClose) ?? price;
  const change = price - previousClose;
  const changePercent = previousClose !== 0 ? (change / previousClose) * 100 : 0;
  const closes = result?.indicators?.quote?.[0]?.close ?? [];
  const spark = closes.filter((value): value is number => typeof value === 'number' && Number.isFinite(value));
  return {
    symbol,
    name: meta.longName ?? meta.shortName ?? symbol,
    price,
    previousClose,
    change,
    changePercent,
    currency: meta.currency ?? 'USD',
    exchange: meta.fullExchangeName ?? meta.exchangeName ?? '',
    type: meta.instrumentType ?? 'EQUITY',
    updatedAt: parseTime(meta.regularMarketTime),
    dayHigh: numberOrNull(meta.regularMarketDayHigh),
    dayLow: numberOrNull(meta.regularMarketDayLow),
    volume: numberOrNull(meta.regularMarketVolume),
    fiftyTwoWeekHigh: numberOrNull(meta.fiftyTwoWeekHigh),
    fiftyTwoWeekLow: numberOrNull(meta.fiftyTwoWeekLow),
    spark,
  };
}

function parseChart(result: YahooChartResult, symbol: string, range: StockRange): ChartData {
  const meta = result.meta ?? {};
  const timestamps = result.timestamp ?? [];
  const closes = result.indicators?.quote?.[0]?.close ?? [];
  const points: PricePoint[] = [];
  for (let i = 0; i < timestamps.length; i++) {
    const price = numberOrNull(closes[i]);
    const time = numberOrNull(timestamps[i]);
    if (price !== null && time !== null) points.push({ time: time * 1000, price });
  }
  return {
    symbol: symbol.toUpperCase(),
    range,
    points,
    meta: {
      name: meta.longName ?? meta.shortName ?? symbol,
      currency: meta.currency ?? 'USD',
      exchange: meta.fullExchangeName ?? meta.exchangeName ?? '',
      type: meta.instrumentType ?? 'EQUITY',
      previousClose: numberOrNull(meta.chartPreviousClose) ?? numberOrNull(meta.previousClose),
      dayHigh: numberOrNull(meta.regularMarketDayHigh),
      dayLow: numberOrNull(meta.regularMarketDayLow),
      volume: numberOrNull(meta.regularMarketVolume),
      fiftyTwoWeekHigh: numberOrNull(meta.fiftyTwoWeekHigh),
      fiftyTwoWeekLow: numberOrNull(meta.fiftyTwoWeekLow),
      updatedAt: parseTime(meta.regularMarketTime),
    },
  };
}

export async function fetchQuotes(symbols: string[], signal?: AbortSignal): Promise<Record<string, Quote>> {
  const out: Record<string, Quote> = {};
  let fallbackError: unknown = null;
  for (let start = 0; start < symbols.length; start += 20) {
    const chunk = symbols.slice(start, start + 20);
    const encoded = chunk.map((symbol) => encodeURIComponent(symbol)).join(',');
    const body = await yahooFetch<YahooSparkResponse>(
      `/v7/finance/spark?symbols=${encoded}&range=1d&interval=5m`,
      signal,
    );
    const results = body.spark?.result;
    if (!Array.isArray(results)) {
      throw new Error(
        body.spark?.error?.description ?? 'Market data is not available right now. Try again later.',
      );
    }
    for (const item of results) {
      const result = item.response?.[0];
      if (!result?.meta) continue;
      const quote = parseQuote(result.meta, result, item.symbol ?? '');
      if (quote) out[quote.symbol] = quote;
    }
    /* Fill gaps from the chart endpoint (some symbols are left out of spark). */
    for (const raw of chunk) {
      const sym = raw.toUpperCase();
      if (out[sym]) continue;
      try {
        const chart = await fetchChart(sym, '1D', false, signal);
        const last = chart.points[chart.points.length - 1];
        if (!last) continue;
        const previousClose = chart.meta.previousClose ?? last.price;
        const change = last.price - previousClose;
        out[sym] = {
          symbol: sym,
          name: chart.meta.name,
          price: last.price,
          previousClose,
          change,
          changePercent: previousClose !== 0 ? (change / previousClose) * 100 : 0,
          currency: chart.meta.currency,
          exchange: chart.meta.exchange,
          type: chart.meta.type,
          updatedAt: chart.meta.updatedAt,
          dayHigh: chart.meta.dayHigh,
          dayLow: chart.meta.dayLow,
          volume: chart.meta.volume,
          fiftyTwoWeekHigh: chart.meta.fiftyTwoWeekHigh,
          fiftyTwoWeekLow: chart.meta.fiftyTwoWeekLow,
          spark: chart.points.map((point) => point.price),
        };
      } catch (err) {
        if (isAbortError(err)) throw err;
        fallbackError = err;
      }
    }
  }
  if (symbols.length > 0 && Object.keys(out).length === 0) {
    throw fallbackError instanceof Error
      ? fallbackError
      : new Error('Market data is not available right now. Try again later.');
  }
  return out;
}

export async function fetchChart(
  symbol: string,
  range: StockRange,
  force = false,
  signal?: AbortSignal,
): Promise<ChartData> {
  const key = `${symbol}:${range}`;
  const hit = chartCache.get(key);
  if (!force && hit && Date.now() - hit.at < RANGE_CONFIG[range].ttl) return hit.data;
  const config = RANGE_CONFIG[range];
  const body = await yahooFetch<YahooChartResponse>(
    `/v8/finance/chart/${encodeURIComponent(symbol)}?range=${config.range}&interval=${config.interval}`,
    signal,
  );
  const result = body.chart?.result?.[0];
  if (!result) throw new Error(body.chart?.error?.description ?? 'No chart data found for this symbol.');
  const data = parseChart(result, symbol, range);
  if (data.points.length === 0) throw new Error('No price history found for this range.');
  chartCache.set(key, { at: Date.now(), data });
  return data;
}

export async function fetchNews(symbol: string, force = false, signal?: AbortSignal): Promise<StockNews[]> {
  const key = symbol.toUpperCase();
  const hit = newsCache.get(key);
  if (!force && hit && Date.now() - hit.at < NEWS_TTL) return hit.data;
  const body = await yahooFetch<YahooSearchResponse>(
    `/v1/finance/search?q=${encodeURIComponent(key)}&quotesCount=0&newsCount=10`,
    signal,
  );
  const financeError = body.finance?.error?.description;
  if (financeError) throw new Error(financeError);
  if (!Array.isArray(body.news)) throw new Error('News is not available right now. Try again later.');
  const seen = new Set<string>();
  const items: StockNews[] = [];
  for (const raw of body.news ?? []) {
    const title = typeof raw.title === 'string' ? raw.title.trim() : '';
    const link = typeof raw.link === 'string' && /^https?:\/\//i.test(raw.link) ? raw.link : '';
    if (!title || !link || seen.has(title)) continue;
    seen.add(title);
    items.push({
      title,
      publisher: raw.publisher?.trim() || 'Yahoo Finance',
      link,
      publishedAt: typeof raw.providerPublishTime === 'number' ? raw.providerPublishTime * 1000 : 0,
    });
  }
  const data = items.slice(0, 5);
  newsCache.set(key, { at: Date.now(), data });
  return data;
}

export async function searchStocks(query: string): Promise<SearchQuote[]> {
  const q = query.trim();
  if (!q) return [];
  const cacheKey = q.toLowerCase();
  const hit = searchCache.get(cacheKey);
  if (hit && Date.now() - hit.at < SEARCH_TTL) return hit.data;
  const body = await yahooFetch<YahooSearchResponse>(
    `/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=10&newsCount=0`,
  );
  const financeError = body.finance?.error?.description;
  if (financeError) throw new Error(financeError);
  if (!Array.isArray(body.quotes)) throw new Error('Search is not available right now. Try again later.');
  const list: SearchQuote[] = [];
  const seen = new Set<string>();
  for (const raw of body.quotes ?? []) {
    const symbol = (raw.symbol ?? '').trim().toUpperCase();
    const type = (raw.quoteType ?? '').trim().toUpperCase();
    if (!symbol || !ALLOWED_SEARCH_TYPES.has(type) || seen.has(symbol)) continue;
    seen.add(symbol);
    list.push({
      symbol,
      name: raw.longname ?? raw.shortname ?? symbol,
      exchange: raw.exchDisp ?? raw.exchange ?? '',
      type,
      typeLabel: stockTypeLabel(type),
    });
    if (list.length >= 8) break;
  }
  /* Do not cache empty results: a throttled upstream reply can return HTTP 200 with no quotes. */
  if (list.length > 0) searchCache.set(cacheKey, { at: Date.now(), data: list });
  return list;
}

export function loadWatchlist(): string[] {
  try {
    const raw = window.localStorage.getItem(WATCHLIST_STORAGE_KEY);
    if (raw !== null) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.every((value) => typeof value === 'string')) {
        return Array.from(
          new Set(
            parsed
              .map((value) => value.trim().toUpperCase())
              .filter((value) => value.length > 0),
          ),
        ).slice(0, MAX_WATCHLIST);
      }
    }
  } catch {
    /* Private mode or bad stored data: use the default list. */
  }
  return [...DEFAULT_WATCHLIST];
}

export function saveWatchlist(symbols: string[]): void {
  try {
    window.localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(symbols));
  } catch {
    /* Storage may be full or blocked; the list still works for this session. */
  }
}

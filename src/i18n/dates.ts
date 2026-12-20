import { getLocale } from './index';

const MONTH_KEYS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** Format a library date like "18 Oct 2024" or "3 weeks ago" for the active language. */
export function formatLibraryDate(raw: string): string {
  const rel = /^(\d+) weeks? ago$/i.exec(raw);
  if (rel) {
    try {
      return new Intl.RelativeTimeFormat(getLocale(), { numeric: 'auto' }).format(-Number(rel[1]), 'week');
    } catch {
      return raw;
    }
  }
  const m = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(raw);
  if (!m) return raw;
  const idx = MONTH_KEYS.indexOf(m[2].slice(0, 3).toLowerCase());
  if (idx < 0) return raw;
  try {
    return new Intl.DateTimeFormat(getLocale(), { day: 'numeric', month: 'short', year: 'numeric' }).format(
      new Date(Number(m[3]), idx, Number(m[1])),
    );
  } catch {
    return raw;
  }
}

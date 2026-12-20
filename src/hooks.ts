import { useEffect, useState } from 'react';
import { getLocale } from './i18n';

export function useNow(intervalMs = 1000): Date {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return new Date(now);
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia(query).matches;
  });
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    /* Some browsers and webviews fire resize more reliably than media query changes. */
    window.addEventListener('resize', onChange);
    window.addEventListener('orientationchange', onChange);
    return () => {
      mql.removeEventListener('change', onChange);
      window.removeEventListener('resize', onChange);
      window.removeEventListener('orientationchange', onChange);
    };
  }, [query]);
  return matches;
}

export function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function formatTime(date: Date, hour24: boolean, withSeconds = false): string {
  const opts: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: hour24 ? 'h23' : 'h12',
  };
  if (withSeconds) opts.second = '2-digit';
  return date.toLocaleTimeString(getLocale(), opts);
}

export function formatHHMM(hhmm: string, hour24: boolean): string {
  const [h, m] = hhmm.split(':').map(Number);
  return formatTime(new Date(2026, 0, 1, h || 0, m || 0), hour24);
}

export function formatDateLong(date: Date): string {
  return date.toLocaleDateString(getLocale(), { weekday: 'long', month: 'long', day: 'numeric' });
}

export function formatDateMedium(date: Date): string {
  return date.toLocaleDateString(getLocale(), { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatRelative(timestamp: number, now: number): string {
  const diff = Math.max(0, now - timestamp);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? 'Yesterday' : `${days} days ago`;
}

/** Grid of weeks for a month view. Returns 42 Date objects (6 weeks, Sunday first). */
export function monthGrid(year: number, month: number): Date[] {
  const first = new Date(year, month, 1, 12, 0, 0, 0);
  const start = new Date(first);
  start.setDate(1 - first.getDay());
  const days: Date[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    days.push(d);
  }
  return days;
}

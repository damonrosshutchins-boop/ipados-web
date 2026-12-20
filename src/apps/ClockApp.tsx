import { useEffect, useRef, useState } from 'react';
import { useOS } from '../state';
import { getLocale } from '../i18n';
import { dateKey, formatHHMM, useNow } from '../hooks';
import { Segmented, Toggle } from '../components/ui';
import { AlarmIcon, GlobeIcon, StopwatchIcon } from '../icons';

type ClockTab = 'world' | 'alarms' | 'stopwatch';

const WORLD_CITIES = [
  { city: 'Cupertino', tz: 'America/Los_Angeles' },
  { city: 'New York', tz: 'America/New_York' },
  { city: 'London', tz: 'Europe/London' },
  { city: 'Paris', tz: 'Europe/Paris' },
  { city: 'Dubai', tz: 'Asia/Dubai' },
  { city: 'Tokyo', tz: 'Asia/Tokyo' },
  { city: 'Sydney', tz: 'Australia/Sydney' },
];

function tzDateKey(tz: string, d: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
}

function tzDayLabel(tz: string, d: Date): string {
  const tzMs = new Date(`${tzDateKey(tz, d)}T12:00:00Z`).getTime();
  const localMs = new Date(`${dateKey(d)}T12:00:00Z`).getTime();
  const diff = Math.round((tzMs - localMs) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return diff > 0 ? `+${diff} days` : `${diff} days`;
}

function tzTime(tz: string, d: Date, hour24: boolean): string {
  return new Intl.DateTimeFormat(getLocale(), {
    timeZone: tz,
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: hour24 ? 'h23' : 'h12',
  }).format(d);
}

function fmtStopwatch(ms: number): string {
  const total = Math.max(0, Math.floor(ms));
  const cs = Math.floor((total % 1000) / 10);
  const s = Math.floor(total / 1000) % 60;
  const m = Math.floor(total / 60000);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

interface Alarm {
  id: string;
  time: string;
  label: string;
  days: string;
  on: boolean;
}

export function ClockApp() {
  const { state, lastLaunch } = useOS();
  const now = useNow(1000);
  const [tab, setTab] = useState<ClockTab>(
    lastLaunch?.app === 'clock' && lastLaunch.arg === 'stopwatch' ? 'stopwatch' : 'world',
  );

  useEffect(() => {
    if (lastLaunch?.app === 'clock' && lastLaunch.arg === 'stopwatch') setTab('stopwatch');
  }, [lastLaunch]);

  const [alarms, setAlarms] = useState<Alarm[]>([
    { id: 'a1', time: '07:00', label: 'Wake Up', days: 'Every Day', on: true },
    { id: 'a2', time: '08:30', label: 'Standup', days: 'Mon – Fri', on: true },
    { id: 'a3', time: '10:00', label: 'Weekend', days: 'Sat – Sun', on: false },
  ]);

  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef(0);
  const [laps, setLaps] = useState<number[]>([]);

  useEffect(() => {
    if (!running) return;
    startRef.current = performance.now() - elapsed;
    const id = window.setInterval(() => {
      setElapsed(performance.now() - startRef.current);
    }, 31);
    return () => window.clearInterval(id);
    // Only restart the timer when running flips. "elapsed" is read on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const toggleAlarm = (id: string) => {
    setAlarms((prev) => prev.map((a) => (a.id === id ? { ...a, on: !a.on } : a)));
  };

  return (
    <div className="clock-app">
      <div className="clock-inner">
        <header className="clock-head">
          <h1>Clock</h1>
          <Segmented<ClockTab>
            className="clock-tabs"
            value={tab}
            onChange={setTab}
            options={[
              {
                value: 'world',
                label: (
                  <>
                    <GlobeIcon size={16} /> World Clock
                  </>
                ),
              },
              {
                value: 'alarms',
                label: (
                  <>
                    <AlarmIcon size={16} /> Alarms
                  </>
                ),
              },
              {
                value: 'stopwatch',
                label: (
                  <>
                    <StopwatchIcon size={16} /> Stopwatch
                  </>
                ),
              },
            ]}
          />
        </header>

        {tab === 'world' && (
          <div className="world-list">
            {WORLD_CITIES.map((c) => (
              <div key={c.city} className="world-row">
                <div className="world-city">
                  <b>{c.city}</b>
                  <small>{tzDayLabel(c.tz, now)}</small>
                </div>
                <div className="world-time">{tzTime(c.tz, now, state.hour24)}</div>
              </div>
            ))}
            <p className="clock-note">Times use your device clock and real time zones.</p>
          </div>
        )}

        {tab === 'alarms' && (
          <div className="alarms-list">
            {alarms.map((a) => (
              <div key={a.id} className={`alarm-row ${a.on ? '' : 'off'}`}>
                <div className="alarm-text">
                  <div className="alarm-time">{formatHHMM(a.time, state.hour24)}</div>
                  <div className="alarm-label">
                    {a.label} · <span>{a.days}</span>
                  </div>
                </div>
                <Toggle checked={a.on} onChange={() => toggleAlarm(a.id)} ariaLabel={`Toggle alarm ${a.label}`} />
              </div>
            ))}
            <p className="clock-note">Alarms are visual only in this demo. They do not ring.</p>
          </div>
        )}

        {tab === 'stopwatch' && (
          <div className="stopwatch-panel">
            <div className="stopwatch-display" aria-live="off">
              {fmtStopwatch(elapsed)}
            </div>
            <div className="stopwatch-buttons">
              <button
                type="button"
                className="stopwatch-btn secondary"
                disabled={!running && elapsed === 0}
                onClick={() => {
                  if (running) {
                    setLaps((prev) => [...prev, elapsed]);
                  } else {
                    setElapsed(0);
                    setLaps([]);
                  }
                }}
              >
                {running ? 'Lap' : 'Reset'}
              </button>
              <button
                type="button"
                className={`stopwatch-btn ${running ? 'stop' : 'start'}`}
                onClick={() => setRunning((r) => !r)}
              >
                {running ? 'Stop' : 'Start'}
              </button>
            </div>
            {laps.length > 0 && (
              <div className="laps-list">
                {laps
                  .map((t, i) => ({ t, i, split: t - (i > 0 ? laps[i - 1] : 0) }))
                  .reverse()
                  .map(({ t, i, split }) => (
                    <div key={i} className="lap-row">
                      <span>Lap {i + 1}</span>
                      <span className="lap-split">+{fmtStopwatch(split)}</span>
                      <b>{fmtStopwatch(t)}</b>
                    </div>
                  ))}
              </div>
            )}
            <p className="clock-note">The stopwatch runs in this browser tab only.</p>
          </div>
        )}
      </div>
    </div>
  );
}

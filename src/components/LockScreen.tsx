import { useRef, useState } from 'react';
import { useOS } from '../state';
import { formatDateLong, formatTime, useNow } from '../hooks';
import { wallpaperCss } from '../wallpapers';
import { LockStatusBar } from './StatusBar';
import { NotificationCard } from './NotificationCard';
import { PasscodePad } from './PasscodePad';
import { CameraIcon, ChevronDownIcon, FlashlightIcon } from '../icons';
import type { AppId } from '../types';

export function LockScreen() {
  const { state, unlock, toast, openApp } = useOS();
  const now = useNow(1000);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');
  const [resetKey, setResetKey] = useState(0);
  const [flash, setFlash] = useState(false);
  const swipeStart = useRef<number | null>(null);
  const pendingApp = useRef<AppId | null>(null);
  const hasPasscode = !!state.passcode;

  /* Open an app after unlock. The lock screen Camera button uses this. */
  const startUnlock = (then?: AppId) => {
    if (hasPasscode) {
      pendingApp.current = then ?? null;
      setError('');
      setResetKey((k) => k + 1);
      setAsking(true);
    } else {
      unlock();
      if (then) openApp(then);
    }
  };

  const tryCode = (code: string) => {
    if (code === state.passcode) {
      const next = pendingApp.current;
      pendingApp.current = null;
      setAsking(false);
      unlock();
      if (next) openApp(next);
    } else {
      setError('Incorrect Passcode. Try Again.');
      setResetKey((k) => k + 1);
    }
  };

  return (
    <div
      className="lock-screen"
      style={{ background: wallpaperCss(state.wallpaper) }}
      onPointerDown={(e) => {
        if (!asking) swipeStart.current = e.clientY;
      }}
      onPointerUp={(e) => {
        if (!asking && swipeStart.current !== null && swipeStart.current - e.clientY > 70) {
          startUnlock();
        }
        swipeStart.current = null;
      }}
    >
      <div className={`lock-flash ${flash ? 'on' : ''}`} aria-hidden="true" />
      <LockStatusBar />

      {!asking ? (
        <>
          <div className="lock-top">
            <div className="lock-date">{formatDateLong(now)}</div>
            <div className="lock-time">{formatTime(now, state.hour24)}</div>
            <div className="lock-weather-chip">☀️ 72° Sunny · Cupertino</div>
          </div>

          <div className="lock-notifs">
            {state.notifications.slice(0, 3).map((n) => (
              <NotificationCard key={n.id} notif={n} now={now.getTime()} />
            ))}
            {state.notifications.length > 3 && (
              <div className="lock-more">+{state.notifications.length - 3} more notifications</div>
            )}
          </div>

          <div className="lock-disclaimer">Fan-made demo · Not affiliated with Apple</div>

          <div className="lock-bottom">
            <button
              type="button"
              className="lock-corner"
              onClick={() => {
                setFlash((f) => !f);
                toast(flash ? 'Flashlight off' : 'Flashlight on');
              }}
              aria-label="Flashlight"
              title="Flashlight"
            >
              <FlashlightIcon size={22} />
            </button>
            <button type="button" className="lock-unlock-btn" onClick={() => startUnlock()}>
              <ChevronDownIcon size={16} style={{ transform: 'rotate(180deg)' }} />
              <span>Swipe up or click to unlock</span>
            </button>
            <button
              type="button"
              className="lock-corner"
              onClick={() => startUnlock('camera')}
              aria-label="Camera"
              title="Camera"
            >
              <CameraIcon size={22} />
            </button>
          </div>
        </>
      ) : (
        <div className="lock-passcode">
          <PasscodePad
            title="Enter Passcode"
            error={error}
            resetKey={resetKey}
            onComplete={tryCode}
            onCancel={() => {
              pendingApp.current = null;
              setAsking(false);
              setError('');
            }}
            cancelLabel="Cancel"
          />
        </div>
      )}
    </div>
  );
}

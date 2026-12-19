import { useEffect } from 'react';
import { useOS } from '../state';
import { formatDateLong, formatTime, useNow } from '../hooks';
import { NotificationCard } from './NotificationCard';
import { SunIcon } from '../icons';

export function NotificationCenter() {
  const {
    ncOpen,
    toggleNC,
    state,
    clearNotifications,
    dismissNotification,
    openApp,
  } = useOS();
  const now = useNow(30000);

  useEffect(() => {
    if (!ncOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggleNC();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ncOpen, toggleNC]);

  if (!ncOpen) return null;

  return (
    <div
      className="overlay-layer nc-layer"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) toggleNC();
      }}
    >
      <aside className="notification-center" role="dialog" aria-label="Notification Center">
        <div className="nc-head">
          <div>
            <div className="nc-date">{formatDateLong(now)}</div>
            <div className="nc-time">{formatTime(now, state.hour24)}</div>
          </div>
          <div className="nc-weather">
            <SunIcon size={24} />
            <div>
              <b>72°</b>
              <span>Sunny · Cupertino</span>
            </div>
          </div>
        </div>

        <div className="nc-list-head">
          <h3>Notifications</h3>
          {state.notifications.length > 0 && (
            <button type="button" className="nc-clear" onClick={clearNotifications}>
              Clear All
            </button>
          )}
        </div>

        <div className="nc-list">
          {state.notifications.length === 0 ? (
            <div className="nc-empty">No Notifications</div>
          ) : (
            state.notifications.map((n) => (
              <NotificationCard
                key={n.id}
                notif={n}
                now={now.getTime()}
                onDismiss={() => dismissNotification(n.id)}
                onClick={() => {
                  openApp(n.app === 'system' ? 'settings' : n.app);
                }}
              />
            ))
          )}
        </div>
      </aside>
    </div>
  );
}

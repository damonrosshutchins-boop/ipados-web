import type { OSNotification } from '../types';
import { formatRelative } from '../hooks';
import { AppIcon } from './AppIcon';
import { GearIcon, XIcon } from '../icons';

export function NotificationCard({
  notif,
  now,
  onDismiss,
  onClick,
}: {
  notif: OSNotification;
  now: number;
  onDismiss?: () => void;
  onClick?: () => void;
}) {
  return (
    <div
      className={`notif-card ${onClick ? 'clickable' : ''}`}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {notif.app === 'system' ? (
        <div className="notif-icon notif-icon-system">
          <GearIcon size={18} />
        </div>
      ) : (
        <AppIcon id={notif.app} size={38} />
      )}
      <div className="notif-main">
        <div className="notif-top">
          <span className="notif-title">{notif.title}</span>
          <span className="notif-time">{formatRelative(notif.time, now)}</span>
        </div>
        <div className="notif-body">{notif.body}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="notif-dismiss"
          aria-label={`Dismiss ${notif.title}`}
          onClick={(e) => {
            e.stopPropagation();
            onDismiss();
          }}
        >
          <XIcon size={12} />
        </button>
      )}
    </div>
  );
}

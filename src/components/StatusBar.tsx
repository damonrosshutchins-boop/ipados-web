import { useOS } from '../state';
import { useNow, formatTime } from '../hooks';
import {
  AirplaneIcon,
  BatteryIcon,
  LockIcon,
  MoonIcon,
  WifiIcon,
} from '../icons';

const DARK_APPS = new Set(['calculator', 'camera', 'photos', 'weather']);

export function StatusBar() {
  const { state, activeApp, splitApp, toggleCC, toggleNC } = useOS();
  const now = useNow(10000);
  const onWallpaper = activeApp === null;
  // White text on the wallpaper, and on apps that stay dark in both themes.
  // In Split View, use white only when both panes are dark apps.
  const dark =
    onWallpaper ||
    (activeApp !== null &&
      DARK_APPS.has(activeApp) &&
      (splitApp === null || DARK_APPS.has(splitApp)));

  return (
    <div className={`status-bar ${dark ? 'status-light' : ''}`}>
      <button type="button" className="status-zone status-zone-left" onClick={toggleNC} aria-label="Open Notification Center">
        <span className="status-time">{formatTime(now, state.hour24)}</span>
      </button>
      <div className="status-center" aria-hidden="true" />
      <button type="button" className="status-zone status-zone-right" onClick={toggleCC} aria-label="Open Control Center">
        {state.dnd && <MoonIcon size={14} />}
        {state.rotationLock && <LockIcon size={13} />}
        {state.airplane ? (
          <AirplaneIcon size={15} />
        ) : state.wifi ? (
          <WifiIcon size={17} />
        ) : (
          <span className="status-dim">
            <WifiIcon size={17} />
          </span>
        )}
        <span className="status-battery">
          {!state.lowPower && <span className="status-battery-pct">78%</span>}
          <BatteryIcon level={78} lowPower={state.lowPower} size={27} />
        </span>
      </button>
    </div>
  );
}

export function LockStatusBar() {
  const { state } = useOS();
  const now = useNow(10000);
  return (
    <div className="status-bar status-light lock-status-bar">
      <div className="status-zone status-zone-left">
        <span className="status-time">{formatTime(now, state.hour24)}</span>
      </div>
      <div className="status-zone status-zone-right">
        {state.dnd && <MoonIcon size={14} />}
        {state.airplane ? (
          <AirplaneIcon size={15} />
        ) : state.wifi ? (
          <WifiIcon size={17} />
        ) : (
          <span className="status-dim">
            <WifiIcon size={17} />
          </span>
        )}
        <span className="status-battery">
          {!state.lowPower && <span className="status-battery-pct">78%</span>}
          <BatteryIcon level={78} lowPower={state.lowPower} size={27} />
        </span>
      </div>
    </div>
  );
}

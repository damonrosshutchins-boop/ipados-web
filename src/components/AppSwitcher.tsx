import { useEffect } from 'react';
import { useOS } from '../state';
import { APP_NAMES } from '../apps/meta';
import { AppIcon } from './AppIcon';
import { GridIcon, XIcon } from '../icons';

export function AppSwitcher() {
  const { switcherOpen, closeSwitcher, state, openApp, removeRecent, goHome } = useOS();

  useEffect(() => {
    if (!switcherOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSwitcher();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [switcherOpen, closeSwitcher]);

  if (!switcherOpen) return null;
  const recents = state.recentApps;

  return (
    <div
      className="switcher-layer"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) closeSwitcher();
      }}
    >
      <div className="switcher-inner" role="dialog" aria-label="App Switcher">
        {recents.length === 0 ? (
          <div className="switcher-empty">
            <div className="switcher-empty-title">App Switcher</div>
            <p>Open an app first. It will show here so you can switch back to it.</p>
          </div>
        ) : (
          <div className="switcher-cards">
            {recents.map((id) => (
              <div
                key={id}
                className="switcher-card"
                role="button"
                tabIndex={0}
                onClick={() => {
                  closeSwitcher();
                  openApp(id);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    closeSwitcher();
                    openApp(id);
                  }
                }}
              >
                <div className={`switcher-preview preview-${id}`}>
                  <AppIcon id={id} size={72} />
                  <span className="switcher-preview-name">{APP_NAMES[id]}</span>
                  <span className="switcher-preview-hint">Tap to open</span>
                </div>
                <div className="switcher-meta">
                  <AppIcon id={id} size={22} />
                  <span className="switcher-meta-name">{APP_NAMES[id]}</span>
                  <button
                    type="button"
                    className="switcher-x"
                    aria-label={`Remove ${APP_NAMES[id]} from recents`}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeRecent(id);
                    }}
                  >
                    <XIcon size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="switcher-actions">
          <button
            type="button"
            className="switcher-home-btn"
            onClick={() => {
              closeSwitcher();
              goHome();
            }}
          >
            <GridIcon size={16} />
            <span>Home</span>
          </button>
          <span className="switcher-tip">Press Esc or click outside to close</span>
        </div>
      </div>
    </div>
  );
}

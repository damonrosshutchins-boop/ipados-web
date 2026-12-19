import { useEffect, useState } from 'react';
import { useOS } from '../state';
import { APP_LIST, APP_NAMES } from '../apps/meta';
import { APP_COMPONENTS } from '../apps';
import type { AppId } from '../types';
import { AppIcon } from './AppIcon';
import { MoreIcon } from '../icons';

function AppWindow({ id }: { id: AppId }) {
  const Cmp = APP_COMPONENTS[id];
  return (
    <section className={`app-window app-window-${id}`} aria-label={APP_NAMES[id]}>
      <Cmp />
    </section>
  );
}

export function AppShell() {
  const { activeApp, splitApp, phase, goHome, openSwitcher, setSplitApp } = useOS();
  const [menuOpen, setMenuOpen] = useState(false);
  const [splitPicker, setSplitPicker] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    setSplitPicker(false);
  }, [activeApp, splitApp]);

  useEffect(() => {
    if (!menuOpen && !splitPicker) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setSplitPicker(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen, splitPicker]);

  if (phase !== 'desktop' || !activeApp) return null;

  return (
    <div className="app-layer">
      <div className={`app-workspace ${splitApp ? 'split' : ''}`}>
        <AppWindow id={activeApp} />
        {splitApp && (
          <>
            <div className="split-divider" aria-hidden="true" />
            <AppWindow id={splitApp} />
          </>
        )}
      </div>

      <div className="window-controls">
        <button
          type="button"
          className="window-pill"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Window controls"
          aria-expanded={menuOpen}
          title="Window controls"
        >
          <MoreIcon size={18} />
        </button>

        {menuOpen && (
          <>
            <div className="menu-backdrop" onClick={() => setMenuOpen(false)} />
            <div className="window-menu" role="menu">
              {splitApp ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setSplitApp(null);
                    setMenuOpen(false);
                  }}
                >
                  Full Screen
                </button>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setSplitPicker(true);
                    setMenuOpen(false);
                  }}
                >
                  Split View…
                </button>
              )}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  openSwitcher();
                }}
              >
                App Switcher
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  goHome();
                }}
              >
                Close
              </button>
            </div>
          </>
        )}

        {splitPicker && (
          <div
            className="split-picker-backdrop"
            onPointerDown={(e) => {
              if (e.target === e.currentTarget) setSplitPicker(false);
            }}
          >
            <div className="split-picker" role="dialog" aria-label="Split View">
              <h3>Split View</h3>
              <p>Choose an app to place beside {APP_NAMES[activeApp]}.</p>
              <div className="split-picker-grid">
                {APP_LIST.filter((a) => a.id !== activeApp && a.id !== splitApp).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className="split-picker-app"
                    onClick={() => {
                      setSplitApp(a.id);
                      setSplitPicker(false);
                    }}
                  >
                    <AppIcon id={a.id} size={52} />
                    <span>{a.name}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="btn ghost" onClick={() => setSplitPicker(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      <button type="button" className="home-gesture" onClick={goHome} aria-label="Go Home" title="Home">
        <span />
      </button>
    </div>
  );
}

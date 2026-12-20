import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useOS } from '../state';
import { APP_LIST, APP_NAMES } from '../apps/meta';
import { APP_COMPONENTS } from '../apps';
import type { AppId } from '../types';
import { AppIcon } from './AppIcon';
import { ExpandIcon, MoreIcon, XIcon } from '../icons';

type WindowPicker = 'split' | 'slide';

function AppWindow({ id }: { id: AppId }) {
  const Cmp = APP_COMPONENTS[id];
  return (
    <section className={`app-window app-window-${id}`} aria-label={APP_NAMES[id]}>
      <Cmp />
    </section>
  );
}

export function AppShell() {
  const {
    activeApp,
    splitApp,
    slideOverApp,
    phase,
    goHome,
    openSwitcher,
    openApp,
    setSplitApp,
    setSlideOverApp,
    closeApp,
  } = useOS();
  const [menuOpen, setMenuOpen] = useState(false);
  const [picker, setPicker] = useState<WindowPicker | null>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const [cardOffset, setCardOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    baseX: number;
    baseY: number;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  } | null>(null);

  useEffect(() => {
    setMenuOpen(false);
    setPicker(null);
  }, [activeApp, splitApp, slideOverApp]);

  /* Keep each Slide Over app at its default spot when it opens or changes. */
  useEffect(() => {
    setCardOffset({ x: 0, y: 0 });
    dragRef.current = null;
    setDragging(false);
  }, [slideOverApp]);

  useEffect(() => {
    if (!menuOpen && !picker) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setPicker(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen, picker]);

  /* Put the card back on the screen if the window size changes. */
  useEffect(() => {
    if (!slideOverApp) return;
    const resetSpot = () => {
      dragRef.current = null;
      setDragging(false);
      setCardOffset({ x: 0, y: 0 });
    };
    window.addEventListener('resize', resetSpot);
    return () => window.removeEventListener('resize', resetSpot);
  }, [slideOverApp]);

  if (phase !== 'desktop' || !activeApp) return null;

  const onSlideBarPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    const card = cardRef.current;
    const layer = layerRef.current;
    if (!card || !layer) return;
    const cardRect = card.getBoundingClientRect();
    const layerRect = layer.getBoundingClientRect();
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      baseX: cardOffset.x,
      baseY: cardOffset.y,
      minX: cardOffset.x + (layerRect.left + 8 - cardRect.left),
      maxX: cardOffset.x + (layerRect.right - 8 - cardRect.right),
      minY: cardOffset.y + (layerRect.top + 48 - cardRect.top),
      maxY: cardOffset.y + (layerRect.bottom - 28 - cardRect.bottom),
    };
    setDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* The pointer may no longer be active. */
    }
  };

  const onSlideBarPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const loX = Math.min(d.minX, d.maxX);
    const hiX = Math.max(d.minX, d.maxX);
    const loY = Math.min(d.minY, d.maxY);
    const hiY = Math.max(d.minY, d.maxY);
    setCardOffset({
      x: Math.min(hiX, Math.max(loX, d.baseX + e.clientX - d.startX)),
      y: Math.min(hiY, Math.max(loY, d.baseY + e.clientY - d.startY)),
    });
  };

  const endSlideDrag = (e: ReactPointerEvent<HTMLElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDragging(false);
  };

  const pickerApps = APP_LIST.filter(
    (a) =>
      a.id !== activeApp &&
      a.id !== splitApp &&
      !(picker === 'slide' && a.id === slideOverApp),
  );

  return (
    <div className="app-layer" ref={layerRef}>
      <div className={`app-workspace ${splitApp ? 'split' : ''}`}>
        <AppWindow id={activeApp} />
        {splitApp && (
          <>
            <div className="split-divider" aria-hidden="true" />
            <AppWindow id={splitApp} />
          </>
        )}
      </div>

      {slideOverApp && (
        <aside
          key={slideOverApp}
          ref={cardRef}
          className={`slide-over${dragging ? ' is-dragging' : ''}`}
          style={{ transform: `translate(${cardOffset.x}px, ${cardOffset.y}px)` }}
          aria-label={`Slide Over: ${APP_NAMES[slideOverApp]}`}
        >
          <header
            className="slide-over-bar"
            onPointerDown={onSlideBarPointerDown}
            onPointerMove={onSlideBarPointerMove}
            onPointerUp={endSlideDrag}
            onPointerCancel={endSlideDrag}
            onLostPointerCapture={endSlideDrag}
          >
            <div className="slide-over-title">
              <AppIcon id={slideOverApp} size={22} />
              <span>{APP_NAMES[slideOverApp]}</span>
            </div>
            <div className="slide-over-actions">
              <button
                type="button"
                className="slide-over-btn"
                onClick={() => openApp(slideOverApp)}
                aria-label={`Open ${APP_NAMES[slideOverApp]} in full screen`}
                title="Full Screen"
              >
                <ExpandIcon size={14} />
              </button>
              <button
                type="button"
                className="slide-over-btn"
                onClick={() => closeApp(slideOverApp)}
                aria-label={`Close ${APP_NAMES[slideOverApp]}`}
                title="Close"
              >
                <XIcon size={14} />
              </button>
            </div>
          </header>
          <div className="slide-over-body">
            <AppWindow id={slideOverApp} />
          </div>
        </aside>
      )}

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
                    setPicker('split');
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
                  setPicker('slide');
                  setMenuOpen(false);
                }}
              >
                {slideOverApp ? 'Change Slide Over App…' : 'Slide Over…'}
              </button>
              {slideOverApp && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    closeApp(slideOverApp);
                    setMenuOpen(false);
                  }}
                >
                  Close Slide Over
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

        {picker && (
          <div
            className="split-picker-backdrop"
            onPointerDown={(e) => {
              if (e.target === e.currentTarget) setPicker(null);
            }}
          >
            <div
              className="split-picker"
              role="dialog"
              aria-modal="true"
              aria-label={picker === 'split' ? 'Split View' : 'Slide Over'}
            >
              <h3>{picker === 'split' ? 'Split View' : 'Slide Over'}</h3>
              <p>
                {picker === 'split'
                  ? `Choose an app to place beside ${APP_NAMES[activeApp]}.`
                  : `Choose an app to float over ${APP_NAMES[activeApp]}. Drag its top bar to move it.`}
              </p>
              <div className="split-picker-grid">
                {pickerApps.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className="split-picker-app"
                    onClick={() => {
                      if (picker === 'split') setSplitApp(a.id);
                      else setSlideOverApp(a.id);
                      setPicker(null);
                    }}
                  >
                    <AppIcon id={a.id} size={52} />
                    <span>{a.name}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="btn ghost" onClick={() => setPicker(null)}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

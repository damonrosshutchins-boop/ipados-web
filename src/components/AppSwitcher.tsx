import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { useOS } from '../state';
import { APP_NAMES } from '../apps/meta';
import type { AppId } from '../types';
import { AppIcon } from './AppIcon';
import { GridIcon, XIcon } from '../icons';

const CLOSE_SWIPE_PX = 70;
const MAX_PULL_PX = 260;

interface CardDrag {
  id: AppId;
  dy: number;
}

export function AppSwitcher() {
  const { switcherOpen, closeSwitcher, state, openApp, closeApp, goHome } = useOS();
  const [drag, setDrag] = useState<CardDrag | null>(null);
  const dragRef = useRef<CardDrag | null>(null);
  const startRef = useRef<{ id: AppId; y: number; x: number; pointerId: number } | null>(null);
  const movedRef = useRef(false);
  const suppressClickRef = useRef<AppId | null>(null);

  useEffect(() => {
    if (!switcherOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSwitcher();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [switcherOpen, closeSwitcher]);

  useEffect(() => {
    if (!switcherOpen) {
      startRef.current = null;
      dragRef.current = null;
      movedRef.current = false;
      suppressClickRef.current = null;
      setDrag(null);
    }
  }, [switcherOpen]);

  if (!switcherOpen) return null;
  const recents = state.recentApps;

  const onCardPointerDown = (e: ReactPointerEvent<HTMLDivElement>, id: AppId) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('.switcher-x')) return;
    startRef.current = { id, y: e.clientY, x: e.clientX, pointerId: e.pointerId };
    movedRef.current = false;
    suppressClickRef.current = null;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* The pointer may no longer be active. */
    }
  };

  const onCardPointerMove = (e: ReactPointerEvent<HTMLDivElement>, id: AppId) => {
    const s = startRef.current;
    if (!s || s.id !== id || s.pointerId !== e.pointerId) return;
    const dy = s.y - e.clientY;
    const dx = Math.abs(s.x - e.clientX);
    if (!movedRef.current) {
      if (dy > 7 && dy > dx) movedRef.current = true;
      else if (dx > 7) {
        // Sideways drag: let the row scroll instead.
        startRef.current = null;
        return;
      } else return;
    }
    const next: CardDrag = { id, dy: Math.max(0, Math.min(dy, MAX_PULL_PX)) };
    dragRef.current = next;
    setDrag(next);
  };

  const onCardPointerEnd = (e: ReactPointerEvent<HTMLDivElement>, id: AppId) => {
    const s = startRef.current;
    if (!s || s.id !== id || s.pointerId !== e.pointerId) return;
    startRef.current = null;
    const d = dragRef.current;
    dragRef.current = null;
    setDrag(null);
    if (movedRef.current) {
      suppressClickRef.current = id;
      if (d && d.dy >= CLOSE_SWIPE_PX) closeApp(id);
    }
    movedRef.current = false;
  };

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
            <p>
              No apps are open. Open an app, then drag up from the bottom bar to see it here. Swipe a
              card up or click × to close an app.
            </p>
          </div>
        ) : (
          <div className="switcher-cards">
            {recents.map((id) => {
              const isDragging = drag?.id === id;
              const dy = isDragging ? drag.dy : 0;
              return (
                <div
                  key={id}
                  className={`switcher-card ${isDragging ? 'is-dragging' : ''}`}
                  role="button"
                  tabIndex={0}
                  style={
                    isDragging
                      ? { transform: `translateY(${-dy}px)`, opacity: Math.max(0.25, 1 - dy / 320) }
                      : undefined
                  }
                  onPointerDown={(e) => onCardPointerDown(e, id)}
                  onPointerMove={(e) => onCardPointerMove(e, id)}
                  onPointerUp={(e) => onCardPointerEnd(e, id)}
                  onPointerCancel={(e) => onCardPointerEnd(e, id)}
                  onClick={() => {
                    if (suppressClickRef.current === id) {
                      suppressClickRef.current = null;
                      return;
                    }
                    closeSwitcher();
                    openApp(id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      closeSwitcher();
                      openApp(id);
                    } else if (e.key === 'Delete' || e.key === 'Backspace') {
                      e.preventDefault();
                      closeApp(id);
                    }
                  }}
                >
                  <div className={`switcher-preview preview-${id}`}>
                    <button
                      type="button"
                      className="switcher-x"
                      aria-label={`Close ${APP_NAMES[id]}`}
                      title={`Close ${APP_NAMES[id]}`}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        closeApp(id);
                      }}
                    >
                      <XIcon size={13} />
                    </button>
                    <AppIcon id={id} size={72} />
                    <span className="switcher-preview-name">{APP_NAMES[id]}</span>
                    <span className="switcher-preview-hint">Click to open · Swipe up to close</span>
                  </div>
                  <div className="switcher-meta">
                    <AppIcon id={id} size={22} />
                    <span className="switcher-meta-name">{APP_NAMES[id]}</span>
                  </div>
                </div>
              );
            })}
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
          <span className="switcher-tip">
            Drag up from the bottom bar to see open apps · Esc or click outside to close
          </span>
        </div>
      </div>
    </div>
  );
}

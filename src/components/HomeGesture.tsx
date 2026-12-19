import { useEffect, useRef, useState } from 'react';
import { useOS } from '../state';

/* Bottom Home bar. Tap it to go Home (or to see open apps from Home).
   Drag it up to see all open apps in the App Switcher. */
const SWIPE_OPEN_PX = 46;
const EDGE_ZONE_PX = 44;

export function HomeGesture() {
  const { phase, activeApp, switcherOpen, goHome, openSwitcher, closeSwitcher } = useOS();
  const [dragging, setDragging] = useState(false);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    if (phase !== 'desktop') return;
    let start: { id: number; x: number; y: number } | null = null;
    let fired = false;
    let moved = false;
    let clearTimer = 0;

    /* A click that follows a drag must not act as a tap. */
    const blockNextClick = () => {
      suppressClickRef.current = true;
      window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 500);
    };

    const onDown = (e: PointerEvent) => {
      if (!e.isPrimary) return;
      const target = e.target instanceof Element ? e.target : null;
      const bar = target?.closest<HTMLElement>('.home-gesture');
      if (bar) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        try {
          bar.setPointerCapture(e.pointerId);
        } catch {
          /* The pointer may no longer be active. */
        }
      } else if (!(e.pointerType === 'touch' && e.clientY >= window.innerHeight - EDGE_ZONE_PX)) {
        return;
      }
      start = { id: e.pointerId, x: e.clientX, y: e.clientY };
      fired = false;
      moved = false;
      suppressClickRef.current = false;
    };

    const onMove = (e: PointerEvent) => {
      if (!start || start.id !== e.pointerId || fired) return;
      const dy = start.y - e.clientY;
      const dx = Math.abs(start.x - e.clientX);
      if (dy > 8 && dy > dx) {
        moved = true;
        setDragging(true);
      }
      if (dy >= SWIPE_OPEN_PX && dy > dx) {
        fired = true;
        start = null;
        setDragging(false);
        blockNextClick();
        openSwitcher();
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!start || start.id !== e.pointerId) return;
      start = null;
      if (moved) blockNextClick();
      moved = false;
      setDragging(false);
    };

    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.clearTimeout(clearTimer);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [phase, openSwitcher]);

  if (phase !== 'desktop') return null;

  const handleClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    if (switcherOpen) {
      closeSwitcher();
      goHome();
      return;
    }
    if (activeApp) {
      goHome();
      return;
    }
    openSwitcher();
  };

  return (
    <button
      type="button"
      className={`home-gesture ${dragging ? 'dragging' : ''}`}
      onClick={handleClick}
      aria-label={activeApp || switcherOpen ? 'Home. Drag up to see open apps' : 'See open apps. Drag up or click'}
      title={activeApp || switcherOpen ? 'Home · drag up for open apps' : 'Drag up or click for open apps'}
    >
      <span className="home-gesture-hint" aria-hidden="true">
        Drag up to see open apps
      </span>
      <span className="home-gesture-pill" aria-hidden="true" />
    </button>
  );
}

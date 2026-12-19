import { useEffect, useRef, useState } from 'react';
import { useOS } from '../state';

/* Bottom Home bar. Tap it to go Home (or to see open apps from Home).
   Drag it up to see all open apps in the App Switcher. */
const SWIPE_OPEN_PX = 46;

export function HomeGesture() {
  const { phase, activeApp, switcherOpen, goHome, openSwitcher, closeSwitcher } = useOS();
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef(false);
  const startRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const firedRef = useRef(false);
  const suppressClickRef = useRef(false);

  const begin = (id: number, x: number, y: number) => {
    startRef.current = { id, x, y };
    firedRef.current = false;
    suppressClickRef.current = false;
  };

  const move = (id: number, x: number, y: number) => {
    const s = startRef.current;
    if (!s || s.id !== id || firedRef.current) return;
    const dy = s.y - y;
    const dx = Math.abs(s.x - x);
    if (dy > 8 && dy > dx && !dragRef.current) {
      dragRef.current = true;
      setDragging(true);
    }
    if (dy >= SWIPE_OPEN_PX && dy > dx) {
      firedRef.current = true;
      suppressClickRef.current = true;
      dragRef.current = false;
      startRef.current = null;
      setDragging(false);
      openSwitcher();
      // If no click follows the drag, do not swallow a later one (for example from a keyboard).
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 500);
    }
  };

  const end = (id: number) => {
    const s = startRef.current;
    if (!s || s.id !== id) return;
    startRef.current = null;
    if (dragRef.current) suppressClickRef.current = true;
    dragRef.current = false;
    setDragging(false);
  };

  // Touch devices: a swipe up from anywhere along the bottom edge also works.
  useEffect(() => {
    if (phase !== 'desktop') return;
    let edgeId: number | null = null;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      if (e.clientY < window.innerHeight - 44) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('.home-gesture')) return;
      edgeId = e.pointerId;
      begin(e.pointerId, e.clientX, e.clientY);
    };
    const onMove = (e: PointerEvent) => {
      if (edgeId !== e.pointerId) return;
      move(e.pointerId, e.clientX, e.clientY);
    };
    const onUp = (e: PointerEvent) => {
      if (edgeId !== e.pointerId) return;
      edgeId = null;
      end(e.pointerId);
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    // The handlers only use refs and stable callbacks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, openSwitcher]);

  if (phase !== 'desktop') return null;

  return (
    <button
      type="button"
      className={`home-gesture ${dragging ? 'dragging' : ''}`}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          /* The pointer may no longer be active. */
        }
        begin(e.pointerId, e.clientX, e.clientY);
      }}
      onPointerMove={(e) => move(e.pointerId, e.clientX, e.clientY)}
      onPointerUp={(e) => end(e.pointerId)}
      onPointerCancel={(e) => end(e.pointerId)}
      onClick={() => {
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
      }}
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

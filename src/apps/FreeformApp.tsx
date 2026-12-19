import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useOS } from '../state';
import { TrashIcon } from '../icons';

const COLORS = ['#1c1c1e', '#0a84ff', '#ff3b30', '#34c759', '#ff9500', '#af52de', '#ffcc00'];
const SIZES = [3, 6, 11];

interface Stroke {
  color: string;
  width: number;
  points: Array<{ x: number; y: number }>;
}

function drawStroke(ctx: CanvasRenderingContext2D, s: Stroke) {
  if (s.points.length === 0) return;
  ctx.strokeStyle = s.color;
  ctx.fillStyle = s.color;
  ctx.lineWidth = s.width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (s.points.length === 1) {
    const p = s.points[0];
    ctx.beginPath();
    ctx.arc(p.x, p.y, s.width / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(s.points[0].x, s.points[0].y);
  for (let i = 1; i < s.points.length; i++) {
    ctx.lineTo(s.points[i].x, s.points[i].y);
  }
  ctx.stroke();
}

function UndoGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
    </svg>
  );
}

export function FreeformApp() {
  const { state, update } = useOS();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const currentRef = useRef<Stroke | null>(null);
  const baseImgRef = useRef<HTMLImageElement | null>(null);
  const [color, setColor] = useState(COLORS[1]);
  const [size, setSize] = useState(SIZES[1]);
  const [strokeCount, setStrokeCount] = useState(0);

  const ctx2d = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    return { canvas, ctx };
  };

  const redraw = useCallback(() => {
    const c = ctx2d();
    if (!c) return;
    const { canvas, ctx } = c;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (baseImgRef.current) {
      ctx.drawImage(baseImgRef.current, 0, 0, w, h);
    }
    for (const s of strokesRef.current) drawStroke(ctx, s);
    ctx.restore();
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      redraw();
    };

    if (state.sketch && !baseImgRef.current) {
      const img = new Image();
      img.onload = () => {
        baseImgRef.current = img;
        redraw();
      };
      img.src = state.sketch;
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
    // Only set up once. The saved image is read on mount on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = () => {
    const c = ctx2d();
    if (!c) return;
    const hasContent = strokesRef.current.length > 0 || baseImgRef.current !== null;
    if (!hasContent) {
      update({ sketch: null });
      return;
    }
    /* Cap the saved size so a large drawing does not fill browser storage. */
    const src = c.canvas;
    const maxSide = 1600;
    let out: HTMLCanvasElement = src;
    if (src.width > maxSide || src.height > maxSide) {
      const scale = Math.min(maxSide / src.width, maxSide / src.height);
      const tmp = document.createElement('canvas');
      tmp.width = Math.max(1, Math.round(src.width * scale));
      tmp.height = Math.max(1, Math.round(src.height * scale));
      const tctx = tmp.getContext('2d');
      if (tctx) {
        tctx.drawImage(src, 0, 0, tmp.width, tmp.height);
        out = tmp;
      }
    }
    update({ sketch: out.toDataURL('image/png') });
  };

  const posOf = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const onDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Some browsers throw when a pointer is no longer active. Drawing still works.
    }
    const p = posOf(e);
    const stroke: Stroke = { color, width: size, points: [p] };
    currentRef.current = stroke;
    const c = ctx2d();
    if (c) {
      const { ctx } = c;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const onMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const cur = currentRef.current;
    if (!cur) return;
    const p = posOf(e);
    const last = cur.points[cur.points.length - 1];
    cur.points.push(p);
    const c = ctx2d();
    if (!c) return;
    const { ctx } = c;
    ctx.strokeStyle = cur.color;
    ctx.lineWidth = cur.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const onUp = () => {
    const cur = currentRef.current;
    if (!cur) return;
    currentRef.current = null;
    strokesRef.current = [...strokesRef.current, cur];
    setStrokeCount(strokesRef.current.length);
    persist();
  };

  const undo = () => {
    if (strokesRef.current.length > 0) {
      strokesRef.current = strokesRef.current.slice(0, -1);
      setStrokeCount(strokesRef.current.length);
      redraw();
      persist();
      return;
    }
    if (baseImgRef.current) {
      baseImgRef.current = null;
      redraw();
      persist();
    }
  };

  const clearAll = () => {
    strokesRef.current = [];
    baseImgRef.current = null;
    setStrokeCount(0);
    redraw();
    update({ sketch: null });
  };

  const showHint = !state.sketch && strokeCount === 0;

  return (
    <div className="freeform-app">
      <header className="freeform-head">
        <h1>Freeform</h1>
        <span>Draw with a mouse, pen, or finger · saved in this browser</span>
      </header>

      <div className="freeform-stage">
        <div className="freeform-canvas-wrap" ref={wrapRef}>
          {showHint && <div className="freeform-hint">Draw here</div>}
          <canvas
            ref={canvasRef}
            className="freeform-canvas"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            aria-label="Drawing canvas"
          />
        </div>

        <div className="freeform-tools" role="toolbar" aria-label="Drawing tools">
          <div className="freeform-colors">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                className={`freeform-color ${color === c ? 'active' : ''}`}
                style={{ background: c }}
                onClick={() => setColor(c)}
                aria-label={`Color ${c}`}
                aria-pressed={color === c}
              />
            ))}
          </div>
          <span className="freeform-divider" aria-hidden="true" />
          <div className="freeform-sizes">
            {SIZES.map((s) => (
              <button
                key={s}
                type="button"
                className={`freeform-size ${size === s ? 'active' : ''}`}
                onClick={() => setSize(s)}
                aria-label={`Line size ${s}`}
                aria-pressed={size === s}
              >
                <span style={{ width: s + 4, height: s + 4 }} />
              </button>
            ))}
          </div>
          <span className="freeform-divider" aria-hidden="true" />
          <button
            type="button"
            className="freeform-tool-btn"
            onClick={undo}
            disabled={strokeCount === 0 && !state.sketch}
            aria-label="Undo"
            title="Undo"
          >
            <UndoGlyph />
          </button>
          <button
            type="button"
            className="freeform-tool-btn"
            onClick={clearAll}
            disabled={strokeCount === 0 && !state.sketch}
            aria-label="Clear canvas"
            title="Clear canvas"
          >
            <TrashIcon size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}

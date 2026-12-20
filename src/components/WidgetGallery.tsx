import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useOS } from '../state';
import {
  MAX_HOME_WIDGETS,
  WIDGET_APP,
  WIDGET_DESCRIPTIONS,
  WIDGET_KINDS,
  WIDGET_NAMES,
} from '../apps/meta';
import { packHomeItems, WIDGET_BOX } from '../homeLayout';
import type { HomeItem, WidgetKind, WidgetSize } from '../types';
import { AppIcon } from './AppIcon';
import { WidgetVisual } from './HomeWidgets';
import { BatteryIcon, PlusIcon, XIcon } from '../icons';

export function WidgetGallery({
  onClose,
  cols,
  rows,
}: {
  onClose: () => void;
  cols: number;
  rows: number;
}) {
  const { state, addHomeWidget, toast } = useOS();
  const [kind, setKind] = useState<WidgetKind>('clock');
  const [size, setSize] = useState<WidgetSize>('small');
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const segRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  const widgetCount = state.homeItems.filter((it) => it.type === 'widget').length;
  const full = widgetCount >= MAX_HOME_WIDGETS;
  const box = WIDGET_BOX[size];

  /* How many items on this page would move off screen if this widget is added at the front. */
  const visibleNow = packHomeItems(state.homeItems, cols, rows);
  const candidate: HomeItem = { id: 'widget-preview', type: 'widget', kind, size };
  const visibleNext = packHomeItems([candidate, ...state.homeItems], cols, rows);
  const newlyHidden = state.homeItems.filter((it) => visibleNow.has(it.id) && !visibleNext.has(it.id)).length;

  const hint = full
    ? `You can have up to ${MAX_HOME_WIDGETS} widgets on the Home Screen. Remove one first.`
    : newlyHidden > 0
      ? newlyHidden === 1
        ? 'Adding this widget will push 1 item off this page. Apps stay in the App Library.'
        : `Adding this widget will push ${newlyHidden} items off this page. Apps stay in the App Library.`
      : 'New widgets go to the top left of the Home Screen. Drag items in edit mode to move them.';

  const selectKind = (next: WidgetKind, focus = false) => {
    setKind(next);
    if (focus) {
      listRef.current
        ?.querySelectorAll<HTMLButtonElement>('.wg-item')
        [WIDGET_KINDS.indexOf(next)]?.focus();
    }
  };

  const onListKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const dir =
      e.key === 'ArrowDown' || e.key === 'ArrowRight'
        ? 1
        : e.key === 'ArrowUp' || e.key === 'ArrowLeft'
          ? -1
          : 0;
    if (!dir) return;
    e.preventDefault();
    const idx = WIDGET_KINDS.indexOf(kind);
    selectKind(WIDGET_KINDS[(idx + dir + WIDGET_KINDS.length) % WIDGET_KINDS.length], true);
  };

  const selectSize = (next: WidgetSize, focus = false) => {
    setSize(next);
    if (focus) {
      segRef.current?.querySelectorAll<HTMLButtonElement>('button')[next === 'small' ? 0 : 1]?.focus();
    }
  };

  const onSegKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') {
      return;
    }
    e.preventDefault();
    selectSize(size === 'small' ? 'medium' : 'small', true);
  };

  /* Keep keyboard focus inside the dialog while it is open. */
  const onPanelKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab') return;
    const panel = panelRef.current;
    if (!panel) return;
    const focusables = [...panel.querySelectorAll<HTMLElement>('button:not([disabled])')].filter(
      (el) => el.offsetParent !== null,
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === panel)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const handleAdd = () => {
    if (full) return;
    addHomeWidget(kind, size);
    toast(`${WIDGET_NAMES[kind]} widget added`);
    onClose();
  };

  return (
    <div
      className="wg-overlay"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="wg-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Add Widget"
        tabIndex={-1}
        ref={panelRef}
        onKeyDown={onPanelKeyDown}
      >
        <div className="wg-head">
          <div>
            <div className="wg-kicker">Home Screen</div>
            <h2 className="wg-title">Add Widget</h2>
          </div>
          <button type="button" className="wg-close" onClick={onClose} aria-label="Close widget gallery">
            <XIcon size={18} />
          </button>
        </div>

        <div className="wg-body">
          <div
            className="wg-list"
            role="radiogroup"
            aria-label="Widget type"
            ref={listRef}
            onKeyDown={onListKeyDown}
          >
            {WIDGET_KINDS.map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={k === kind}
                className={`wg-item${k === kind ? ' active' : ''}`}
                onClick={() => selectKind(k)}
              >
                {k === 'batteries' ? (
                  <span className="wg-icon-tile" aria-hidden="true">
                    <BatteryIcon level={78} size={26} />
                  </span>
                ) : (
                  <AppIcon id={WIDGET_APP[k]} size={36} />
                )}
                <span className="wg-item-text">
                  <b>{WIDGET_NAMES[k]}</b>
                  <small>{WIDGET_DESCRIPTIONS[k]}</small>
                </span>
              </button>
            ))}
          </div>

          <div className="wg-stage">
            <div className="wg-preview-wrap">
              <div
                className={`wg-preview ${size === 'small' ? 'is-small' : 'is-medium'}`}
                style={{ width: box.width, height: box.height }}
                role="img"
                aria-label={`${WIDGET_NAMES[kind]} widget preview, ${size} size`}
              >
                <WidgetVisual kind={kind} size={size} />
              </div>
            </div>
            <div className="wg-scale-note">
              {WIDGET_NAMES[kind]} · {size === 'small' ? 'Small' : 'Medium'}
            </div>
            <div className="wg-controls">
              <div
                className="wg-seg"
                role="radiogroup"
                aria-label="Widget size"
                ref={segRef}
                onKeyDown={onSegKeyDown}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={size === 'small'}
                  className={size === 'small' ? 'active' : ''}
                  onClick={() => selectSize('small')}
                >
                  Small
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={size === 'medium'}
                  className={size === 'medium' ? 'active' : ''}
                  onClick={() => selectSize('medium')}
                >
                  Medium
                </button>
              </div>
              <button type="button" className="wg-add" onClick={handleAdd} disabled={full}>
                <PlusIcon size={16} />
                <span>Add Widget</span>
              </button>
            </div>
            <p className="wg-hint">{hint}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

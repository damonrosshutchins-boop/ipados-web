import { useEffect, useRef, useState } from 'react';
import { useOS } from '../state';
import { WIDGET_APP, WIDGET_KINDS, WIDGET_NAMES } from '../apps/meta';
import type { WidgetKind, WidgetSize } from '../types';
import { AppIcon } from './AppIcon';
import { WidgetVisual, WIDGET_DESCRIPTIONS } from './HomeWidgets';
import { BatteryIcon, PlusIcon, XIcon } from '../icons';

export const MAX_WIDGETS = 12;
export const MAX_HOME_ITEMS = 60;

const SMALL_SIZE = { width: 242, height: 230 };
const MEDIUM_SIZE = { width: 514, height: 230 };

export function WidgetGallery({ onClose }: { onClose: () => void }) {
  const { state, addHomeWidget, toast } = useOS();
  const [kind, setKind] = useState<WidgetKind>('clock');
  const [size, setSize] = useState<WidgetSize>('small');
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  const widgetCount = state.homeItems.filter((it) => it.type === 'widget').length;
  const full = widgetCount >= MAX_WIDGETS || state.homeItems.length >= MAX_HOME_ITEMS;
  const box = size === 'small' ? SMALL_SIZE : MEDIUM_SIZE;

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
      <div className="wg-panel" role="dialog" aria-modal="true" aria-label="Add Widget" tabIndex={-1} ref={panelRef}>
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
          <div className="wg-list" role="tablist" aria-label="Widget type">
            {WIDGET_KINDS.map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={k === kind}
                className={`wg-item${k === kind ? ' active' : ''}`}
                onClick={() => setKind(k)}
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
                aria-live="polite"
              >
                <WidgetVisual kind={kind} size={size} />
              </div>
            </div>
            <div className="wg-scale-note">
              {WIDGET_NAMES[kind]} · {size === 'small' ? 'Small' : 'Medium'}
            </div>
            <div className="wg-controls">
              <div className="wg-seg" role="radiogroup" aria-label="Widget size">
                <button
                  type="button"
                  role="radio"
                  aria-checked={size === 'small'}
                  className={size === 'small' ? 'active' : ''}
                  onClick={() => setSize('small')}
                >
                  Small
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={size === 'medium'}
                  className={size === 'medium' ? 'active' : ''}
                  onClick={() => setSize('medium')}
                >
                  Medium
                </button>
              </div>
              <button type="button" className="wg-add" onClick={handleAdd} disabled={full}>
                <PlusIcon size={16} />
                <span>Add Widget</span>
              </button>
            </div>
            <p className="wg-hint">
              {full
                ? `You can have up to ${MAX_WIDGETS} widgets on the Home Screen. Remove one first.`
                : 'New widgets go to the top left of the Home Screen. Drag items in edit mode to move them.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

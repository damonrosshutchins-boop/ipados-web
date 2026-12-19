import { useEffect, useRef, useState } from 'react';

function DeleteGlyph() {
  return (
    <svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8.6 4.5h10.2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8.6L3 12l5.6-7.5z" />
      <line x1="11.6" y1="9.4" x2="16.4" y2="14.6" />
      <line x1="16.4" y1="9.4" x2="11.6" y2="14.6" />
    </svg>
  );
}

export function PasscodePad({
  title,
  subtitle,
  error = '',
  length = 4,
  resetKey = 0,
  onComplete,
  onCancel,
  cancelLabel = 'Cancel',
}: {
  title?: string;
  subtitle?: string;
  error?: string;
  length?: number;
  resetKey?: number;
  onComplete: (code: string) => void;
  onCancel?: () => void;
  cancelLabel?: string;
}) {
  const [digits, setDigits] = useState('');
  const cbRef = useRef(onComplete);
  cbRef.current = onComplete;

  useEffect(() => {
    setDigits('');
  }, [resetKey]);

  useEffect(() => {
    if (digits.length === length) {
      const t = window.setTimeout(() => cbRef.current(digits), 140);
      return () => window.clearTimeout(t);
    }
  }, [digits, length]);

  const press = (d: string) => setDigits((prev) => (prev.length < length ? prev + d : prev));
  const del = () => setDigits((prev) => prev.slice(0, -1));

  return (
    <div className="passcode-panel">
      {title && <h2 className="passcode-title">{title}</h2>}
      {subtitle && <p className="passcode-sub">{subtitle}</p>}
      <div
        className={`pass-dots ${error ? 'shake' : ''}`}
        key={resetKey}
        role="status"
        aria-label={`${digits.length} of ${length} digits entered`}
      >
        {Array.from({ length }).map((_, i) => (
          <span key={i} className={`pass-dot ${i < digits.length ? 'filled' : ''}`} />
        ))}
      </div>
      <div className="pass-error" role="alert">
        {error || '\u00A0'}
      </div>
      <div className="keypad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} type="button" className="passkey" onClick={() => press(d)} aria-label={d}>
            <span className="passkey-num">{d}</span>
          </button>
        ))}
        <div className="passkey-spacer" aria-hidden="true" />
        <button type="button" className="passkey" onClick={() => press('0')} aria-label="0">
          <span className="passkey-num">0</span>
        </button>
        <button type="button" className="passkey passkey-del" onClick={del} aria-label="Delete last digit">
          <DeleteGlyph />
        </button>
      </div>
      {onCancel && (
        <button type="button" className="pass-cancel" onClick={onCancel}>
          {cancelLabel}
        </button>
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';

const LETTERS: Record<string, string> = {
  '0': '',
  '1': '',
  '2': 'ABC',
  '3': 'DEF',
  '4': 'GHI',
  '5': 'JKL',
  '6': 'MNO',
  '7': 'PQRS',
  '8': 'TUV',
  '9': 'WXYZ',
};

function DeleteGlyph() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-6-8 6-8z" />
      <line x1="12" y1="9.5" x2="17" y2="14.5" />
      <line x1="17" y1="9.5" x2="12" y2="14.5" />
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
            <span className="passkey-letters">{LETTERS[d]}</span>
          </button>
        ))}
        <div className="passkey-spacer" aria-hidden="true" />
        <button type="button" className="passkey" onClick={() => press('0')} aria-label="0">
          <span className="passkey-num">0</span>
          <span className="passkey-letters" />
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

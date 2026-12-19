import { useState } from 'react';

type Operator = '+' | '−' | '×' | '÷';

function compute(a: number, b: number, op: Operator): number {
  switch (op) {
    case '+':
      return a + b;
    case '−':
      return a - b;
    case '×':
      return a * b;
    case '÷':
      return b === 0 ? NaN : a / b;
  }
}

function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return 'Error';
  const rounded = parseFloat(n.toPrecision(10));
  if (Math.abs(rounded) >= 1e12) {
    return rounded.toExponential(5);
  }
  return String(rounded);
}

export function CalculatorApp() {
  const [display, setDisplay] = useState('0');
  const [previous, setPrevious] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [evaluated, setEvaluated] = useState(false);

  const isError = display === 'Error';

  const clearAll = () => {
    setDisplay('0');
    setPrevious(null);
    setOperator(null);
    setWaiting(false);
    setEvaluated(false);
  };

  const inputDigit = (digit: string) => {
    if (isError) {
      clearAll();
      setDisplay(digit);
      return;
    }
    if (waiting || evaluated) {
      setDisplay(digit);
      setWaiting(false);
      setEvaluated(false);
      return;
    }
    if (display === '0') {
      setDisplay(digit);
    } else if (display.replace('-', '').replace('.', '').length < 10) {
      setDisplay(display + digit);
    }
  };

  const inputDot = () => {
    if (isError) {
      clearAll();
      setDisplay('0.');
      return;
    }
    if (waiting || evaluated) {
      setDisplay('0.');
      setWaiting(false);
      setEvaluated(false);
      return;
    }
    if (!display.includes('.')) setDisplay(display + '.');
  };

  const toggleSign = () => {
    if (isError || display === '0') return;
    setDisplay(display.startsWith('-') ? display.slice(1) : '-' + display);
  };

  const percent = () => {
    if (isError) return;
    setDisplay(formatNumber(parseFloat(display) / 100));
  };

  const chooseOperator = (next: Operator) => {
    if (isError) return;
    const current = parseFloat(display);
    if (operator && waiting) {
      setOperator(next);
      return;
    }
    if (previous === null) {
      setPrevious(current);
    } else if (operator) {
      const result = compute(previous, current, operator);
      setDisplay(formatNumber(result));
      setPrevious(Number.isFinite(result) ? result : null);
      if (!Number.isFinite(result)) {
        setOperator(null);
        setWaiting(false);
        return;
      }
    } else {
      setPrevious(current);
    }
    setOperator(next);
    setWaiting(true);
    setEvaluated(false);
  };

  const equals = () => {
    if (isError || operator === null || previous === null) return;
    const current = parseFloat(display);
    const result = compute(previous, current, operator);
    setDisplay(formatNumber(result));
    setPrevious(null);
    setOperator(null);
    setWaiting(false);
    setEvaluated(true);
  };

  const key = (label: string, cls: string, onClick: () => void, extraClass = '') => (
    <button
      type="button"
      className={`calc-key ${cls} ${extraClass}`}
      onClick={onClick}
      aria-label={label === '+/-' ? 'Toggle sign' : label}
    >
      {label}
    </button>
  );

  return (
    <div className="calc-app">
      <div className="calc-shell">
        <div className="calc-display" aria-live="polite" aria-label="Calculator display">
          <span className={`calc-value ${display.length > 9 ? 'small' : ''}`}>{display}</span>
        </div>
        <div className="calc-keys">
          {key('AC', 'fn', clearAll)}
          {key('+/-', 'fn', toggleSign)}
          {key('%', 'fn', percent)}
          {key('÷', `op ${operator === '÷' && waiting ? 'selected' : ''}`, () => chooseOperator('÷'))}

          {key('7', 'num', () => inputDigit('7'))}
          {key('8', 'num', () => inputDigit('8'))}
          {key('9', 'num', () => inputDigit('9'))}
          {key('×', `op ${operator === '×' && waiting ? 'selected' : ''}`, () => chooseOperator('×'))}

          {key('4', 'num', () => inputDigit('4'))}
          {key('5', 'num', () => inputDigit('5'))}
          {key('6', 'num', () => inputDigit('6'))}
          {key('−', `op ${operator === '−' && waiting ? 'selected' : ''}`, () => chooseOperator('−'))}

          {key('1', 'num', () => inputDigit('1'))}
          {key('2', 'num', () => inputDigit('2'))}
          {key('3', 'num', () => inputDigit('3'))}
          {key('+', `op ${operator === '+' && waiting ? 'selected' : ''}`, () => chooseOperator('+'))}

          {key('0', 'num zero', () => inputDigit('0'), 'zero')}
          {key('.', 'num', inputDot)}
          {key('=', 'op equals', equals)}
        </div>
        <p className="calc-note">Tap the keys to calculate. Divide by zero shows Error.</p>
      </div>
    </div>
  );
}

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { useOS } from '../state';
import { MicIcon } from '../icons';
import { getLanguageCode } from '../i18n';
import { KEYBOARD_SUGGESTIONS } from '../i18n/keyboardWords';

/* A system-wide iPad-style on-screen keyboard. It opens when any text field
   takes focus and writes into that field, so it works in every app. */

type Editable = HTMLInputElement | HTMLTextAreaElement;
type Layer = 'letters' | 'numbers' | 'more';
type Shift = 'off' | 'shift' | 'caps';

const TEXT_INPUT_TYPES = new Set(['text', 'search', 'email', 'password', 'url', 'tel']);

const LETTER_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const NUMBER_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['-', '/', ':', ';', '(', ')', '$', '&', '@', '"'],
  ['.', ',', '?', '!', "'"],
];

const MORE_ROWS = [
  ['[', ']', '{', '}', '#', '%', '^', '*', '+', '='],
  ['_', '\\', '|', '~', '<', '>', '€', '£', '¥', '•'],
  ['.', ',', '?', '!', "'"],
];

const EMOJI_ROWS = [
  ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🙂'],
  ['🙃', '😉', '😊', '😍', '🥰', '😘', '😎', '🤩'],
  ['🥳', '🤔', '🤭', '😴', '😢', '🔥', '👍', '❤️'],
];

const EMOJI_QUICK = ['❤️', '😂', '👍'];

/* Common words for the prediction bar. The order sets which words come first. */
const WORD_SOURCE = `
i the and to a is in it you that for on with as are be this have from or one had by
but not what all were we when your can said there use an each which she do how their
if will up other about out many then them these so some her would make like him into
time has look two more write go see number no way could people my than first water
been call who its now find long down day did get come made may part
about after again air all also any around art ask at away back because before big
came day did do down each even every eye first from get give good great had has he
her here him his just know like little long look made make man many me more most
much must my name new no not now of off old on one only or other our out over own
part people place play please put said same saw say school see she should so some
still such take tell than that the their them then there these they thing think
this time to two up us use very want was water way we well went were what when where
which who why will with work would write year you your
music song songs playlist playlists search note notes reminder reminders reminder
message messages mail email inbox subject hello hi hey thanks thank meeting coffee
lunch dinner breakfast today tomorrow morning evening night weekend happy love home
review design grocery milk oat walk trail friend friends family travel photo camera
weather calendar event events settings password sign out
`.split(/\s+/).filter((word, index, list) => word.length > 0 && list.indexOf(word) === index);

const DEFAULT_WORDS = ['i', 'the', 'and'];

function isEditable(target: EventTarget | null): target is Editable {
  const el = target instanceof HTMLElement ? target : null;
  if (!el) return false;
  if (el instanceof HTMLTextAreaElement) return !el.disabled && !el.readOnly;
  if (el instanceof HTMLInputElement) {
    return !el.disabled && !el.readOnly && TEXT_INPUT_TYPES.has(el.type);
  }
  return false;
}

/* Text fields with inputMode numeric or decimal get the number pad. */
function isNumericField(el: Editable): boolean {
  return el instanceof HTMLInputElement && (el.inputMode === 'numeric' || el.inputMode === 'decimal');
}

function selectionOf(el: Editable): [number, number] {
  try {
    const start = el.selectionStart;
    const end = el.selectionEnd;
    if (start === null || end === null) return [el.value.length, el.value.length];
    return [start, end];
  } catch {
    return [el.value.length, el.value.length];
  }
}

function setCaret(el: Editable, pos: number) {
  try {
    el.setSelectionRange(pos, pos);
  } catch {
    /* Some input types do not support selection ranges. */
  }
}

function nativeSetValue(el: Editable, value: string) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (setter) setter.call(el, value);
  else el.value = value;
}

function emitInput(el: Editable) {
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function commitValue(el: Editable, value: string, caret: number) {
  nativeSetValue(el, value);
  emitInput(el);
  setCaret(el, caret);
  /* React may move the caret when it writes the controlled value back. */
  queueMicrotask(() => {
    if (el.isConnected && document.activeElement === el) setCaret(el, caret);
  });
}

function insertTextInto(el: Editable, text: string) {
  if (!el.isConnected) return;
  const [start, end] = selectionOf(el);
  let insert = text;
  if (isNumericField(el)) {
    const allowed = el.inputMode === 'numeric' ? /[0-9]/ : /[0-9.-]/;
    insert = insert
      .split('')
      .filter((ch) => allowed.test(ch))
      .join('');
    if (!insert) return;
  }
  if (el.maxLength >= 0) {
    const room = el.maxLength - (el.value.length - (end - start));
    if (room <= 0) return;
    insert = insert.slice(0, room);
  }
  commitValue(el, el.value.slice(0, start) + insert + el.value.slice(end), start + insert.length);
}

const graphemeSegmenter = (() => {
  try {
    return typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  } catch {
    return null;
  }
})();

/* Find the start of the last visible character before `end`. This keeps emoji
   with variation selectors, skin tones, or joiners whole when deleting. */
function lastGraphemeStart(text: string, end: number): number {
  const prefix = text.slice(0, end);
  if (graphemeSegmenter) {
    let lastStart = 0;
    for (const part of graphemeSegmenter.segment(prefix)) lastStart = part.index;
    return lastStart;
  }
  const chars = Array.from(prefix);
  const last = chars[chars.length - 1] ?? '';
  return end - last.length;
}

function deleteBackwardIn(el: Editable) {
  if (!el.isConnected) return;
  const [start, end] = selectionOf(el);
  if (start === end && start === 0) return;
  const from = start === end ? lastGraphemeStart(el.value, start) : start;
  commitValue(el, el.value.slice(0, from) + el.value.slice(end), from);
}

function tokenBeforeCaret(el: Editable) {
  const [start, end] = selectionOf(el);
  if (start !== end) return null;
  const match = /[A-Za-z']+$/.exec(el.value.slice(0, start));
  if (!match) return null;
  return { start: start - match[0].length, end: start, word: match[0] };
}

function formatSuggestion(word: string, cap: boolean) {
  if (word === 'i') return 'I';
  return cap ? word[0].toUpperCase() + word.slice(1) : word;
}

function suggestionSource(): string[] {
  const code = getLanguageCode();
  if (code === 'en') return WORD_SOURCE;
  const local = KEYBOARD_SUGGESTIONS[code];
  return local ? [...local, ...WORD_SOURCE] : WORD_SOURCE;
}

function defaultSuggestionWords(): string[] {
  const code = getLanguageCode();
  if (code === 'en') return DEFAULT_WORDS;
  return KEYBOARD_SUGGESTIONS[code]?.slice(0, 3) ?? DEFAULT_WORDS;
}

function computeSuggestions(el: Editable): string[] {
  if (isNumericField(el) || el.type === 'password') return [];
  const defaults = defaultSuggestionWords();
  const info = tokenBeforeCaret(el);
  if (!info) return defaults.map((word) => formatSuggestion(word, false));
  const lower = info.word.toLowerCase();
  const cap = info.word[0] !== info.word[0].toLowerCase();
  const matches = suggestionSource()
    .filter((word) => word !== lower && word.startsWith(lower))
    .slice(0, 3);
  const fill = defaults.filter((word) => !matches.includes(word));
  return [...matches, ...fill].slice(0, 3).map((word) => formatSuggestion(word, cap));
}

function returnKeyLabel(el: Editable): string {
  if (el instanceof HTMLTextAreaElement) return 'return';
  const label = `${el.placeholder} ${el.getAttribute('aria-label') ?? ''}`.toLowerCase();
  if (el.type === 'url' || el.inputMode === 'url') return 'go';
  if (/message|mensaje|nachricht|messaggio|信息|消息|メッセージ|메시지|mensagem/.test(label)) return 'send';
  if (el.type === 'search' || /search|buscar|busca|recherch|suche|suchen|cerca|cercare|搜索|検索|검색|pesquis/.test(label)) {
    return 'search';
  }
  return 'return';
}

const ShiftGlyph = ({ filled }: { filled: boolean }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 4 4 13h4.5v6h7v-6H20L12 4Z" />
  </svg>
);

const BackspaceGlyph = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinejoin="round"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M9 5h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7 6-7Z" />
    <path d="m12 9.5 5 5m0-5-5 5" />
  </svg>
);

const EmojiGlyph = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M8.5 14.2a4.2 4.2 0 0 0 7 0" strokeLinecap="round" />
    <circle cx="9" cy="9.6" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="9.6" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const ChevronDownGlyph = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export function TouchKeyboard() {
  const { phase, toast, state } = useOS();
  const [active, setActive] = useState<Editable | null>(null);
  const [layer, setLayer] = useState<Layer>('letters');
  const [shift, setShift] = useState<Shift>('off');
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const targetRef = useRef<Editable | null>(null);
  const kbRef = useRef<HTMLDivElement>(null);
  const holdTimerRef = useRef<number | null>(null);
  const repeatTimerRef = useRef<number | null>(null);

  const stopRepeat = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (repeatTimerRef.current !== null) {
      window.clearInterval(repeatTimerRef.current);
      repeatTimerRef.current = null;
    }
  }, []);

  const resetModes = useCallback(() => {
    setEmojiOpen(false);
    setShift('off');
  }, []);

  const hideKeyboard = useCallback(() => {
    stopRepeat();
    const el = targetRef.current;
    targetRef.current = null;
    if (el && el.isConnected && document.activeElement === el) el.blur();
    setActive(null);
    resetModes();
  }, [resetModes, stopRepeat]);

  /* Show the keyboard when any text field takes focus. */
  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const el = e.target;
      if (!isEditable(el) || !el.isConnected) return;
      targetRef.current = el;
      setActive(el);
      setLayer(isNumericField(el) ? 'numbers' : 'letters');
      setSuggestions(computeSuggestions(el));
      resetModes();
    };
    const onFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget;
      if (next instanceof HTMLElement && next.closest('.touch-keyboard')) return;
      if (isEditable(next)) return;
      stopRepeat();
      targetRef.current = null;
      setActive(null);
      resetModes();
    };
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, [resetModes, stopRepeat]);

  useEffect(() => stopRepeat, [stopRepeat]);

  /* Never leave the keyboard on the lock screen. */
  useEffect(() => {
    if (phase !== 'lock') return;
    stopRepeat();
    targetRef.current = null;
    setActive(null);
    resetModes();
  }, [phase, resetModes, stopRepeat]);

  /* Refresh predictions when the interface language changes. */
  useEffect(() => {
    if (active) setSuggestions(computeSuggestions(active));
  }, [state.language, active]);

  /* Keep the suggestion bar in step with typing and caret moves. */
  useEffect(() => {
    if (!active) return;
    const el = active;
    const refresh = () => {
      if (targetRef.current === el) setSuggestions(computeSuggestions(el));
    };
    el.addEventListener('input', refresh);
    el.addEventListener('keyup', refresh);
    el.addEventListener('click', refresh);
    el.addEventListener('select', refresh);
    return () => {
      el.removeEventListener('input', refresh);
      el.removeEventListener('keyup', refresh);
      el.removeEventListener('click', refresh);
      el.removeEventListener('select', refresh);
    };
  }, [active]);

  /* Hardware Escape closes the on-screen keyboard. */
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && document.activeElement === targetRef.current) hideKeyboard();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active, hideKeyboard]);

  /* Tapping outside the field or keyboard dismisses it, as on iPadOS. */
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!targetRef.current) return;
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest('.touch-keyboard')) return;
      if (isEditable(target)) return;
      hideKeyboard();
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [hideKeyboard]);

  /* If the focused field is removed (app closes, view changes), close too. */
  useEffect(() => {
    const observer = new MutationObserver(() => {
      const el = targetRef.current;
      if (!el || el.isConnected) return;
      stopRepeat();
      targetRef.current = null;
      setActive(null);
      resetModes();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [resetModes, stopRepeat]);

  /* Make the app area fit above the keyboard and scroll the field into view. */
  useLayoutEffect(() => {
    const root = document.querySelector<HTMLElement>('.app-root');
    if (!root) return;
    if (!active) {
      root.classList.remove('kb-open');
      root.style.removeProperty('--kb-height');
      return;
    }
    const sync = () => {
      const height = Math.round(kbRef.current?.getBoundingClientRect().height ?? 0);
      root.style.setProperty('--kb-height', `${height}px`);
    };
    const reveal = () => {
      const el = targetRef.current;
      if (el && el.isConnected) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    const onResize = () => {
      sync();
      reveal();
    };
    root.classList.add('kb-open');
    sync();
    reveal();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      root.classList.remove('kb-open');
      root.style.removeProperty('--kb-height');
    };
  }, [active]);

  if (!active) return null;

  const typeText = (text: string) => {
    const el = targetRef.current;
    if (!el || !el.isConnected) {
      hideKeyboard();
      return;
    }
    insertTextInto(el, text);
    if (shift === 'shift') setShift('off');
  };

  const pressLetter = (char: string) => {
    typeText(shift === 'off' ? char : char.toUpperCase());
  };

  const backspace = () => {
    const el = targetRef.current;
    if (!el || !el.isConnected) {
      hideKeyboard();
      return;
    }
    deleteBackwardIn(el);
  };

  const startRepeat = () => {
    stopRepeat();
    const el = targetRef.current;
    if (!el || !el.isConnected) return;
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      if (!el.isConnected || targetRef.current !== el) {
        stopRepeat();
        return;
      }
      repeatTimerRef.current = window.setInterval(() => {
        if (!el.isConnected || targetRef.current !== el) {
          stopRepeat();
          return;
        }
        deleteBackwardIn(el);
      }, 65);
    }, 450);
  };

  const applySuggestion = (word: string) => {
    const el = targetRef.current;
    if (!el || !el.isConnected) {
      hideKeyboard();
      return;
    }
    const info = tokenBeforeCaret(el);
    const insert = `${word} `;
    if (info) {
      commitValue(el, el.value.slice(0, info.start) + insert + el.value.slice(info.end), info.start + insert.length);
    } else {
      insertTextInto(el, insert);
    }
    if (shift === 'shift') setShift('off');
  };

  const pressReturn = () => {
    const el = targetRef.current;
    if (!el || !el.isConnected) {
      hideKeyboard();
      return;
    }
    if (el instanceof HTMLTextAreaElement) {
      insertTextInto(el, '\n');
      return;
    }
    const allowed = el.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }),
    );
    if (!el.isConnected) {
      hideKeyboard();
      return;
    }
    if (!allowed) return;
    if (el.form) {
      if (typeof el.form.requestSubmit === 'function') el.form.requestSubmit();
      else el.form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      queueMicrotask(() => {
        if (!el.isConnected) hideKeyboard();
      });
      return;
    }
    el.blur();
    stopRepeat();
    targetRef.current = null;
    setActive(null);
    resetModes();
  };

  const toggleShift = () => {
    setShift((s) => (s === 'off' ? 'shift' : s === 'shift' ? 'caps' : 'off'));
  };

  const showLetters = () => {
    setLayer('letters');
    resetModes();
  };

  const showNumbers = () => {
    setLayer('numbers');
    resetModes();
  };

  const showMore = () => {
    setLayer('more');
    resetModes();
  };

  const toggleEmoji = () => {
    setEmojiOpen((open) => !open);
    setShift('off');
  };

  /* Keep focus in the text field for taps anywhere on the keyboard. */
  const keepFocus = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const renderBackspace = () => (
    <button
      type="button"
      tabIndex={-1}
      className="touch-kb-key special action"
      aria-label="Delete"
      onPointerDown={(e) => {
        e.preventDefault();
        startRepeat();
      }}
      onPointerUp={stopRepeat}
      onPointerLeave={stopRepeat}
      onPointerCancel={stopRepeat}
      onClick={backspace}
    >
      <BackspaceGlyph />
    </button>
  );

  const renderCharKey = (char: string, letters = false) => (
    <button
      key={char}
      type="button"
      tabIndex={-1}
      className="touch-kb-key"
      onClick={() => (letters ? pressLetter(char) : typeText(char))}
    >
      {letters ? char.toUpperCase() : char}
    </button>
  );

  const emojiButton = (
    <button
      type="button"
      tabIndex={-1}
      className={`touch-kb-key special action${emojiOpen ? ' is-active' : ''}`}
      onClick={toggleEmoji}
      aria-label="Emoji keyboard"
      aria-pressed={emojiOpen}
      title="Emoji"
    >
      <EmojiGlyph />
    </button>
  );

  const micButton = (
    <button
      type="button"
      tabIndex={-1}
      className="touch-kb-key special action"
      onClick={() => toast('Dictation is not part of this demo.')}
      aria-label="Dictation"
      title="Dictation"
    >
      <MicIcon size={18} />
    </button>
  );

  const spaceButton = (
    <button
      type="button"
      tabIndex={-1}
      className="touch-kb-key space"
      onClick={() => typeText(' ')}
      aria-label="Space"
    >
      space
    </button>
  );

  const returnLabel = returnKeyLabel(active);

  const bottomLeft = emojiOpen || layer !== 'letters' ? (
    <button type="button" tabIndex={-1} className="touch-kb-key special action" onClick={showLetters} aria-label="Letters">
      ABC
    </button>
  ) : (
    <button
      type="button"
      tabIndex={-1}
      className="touch-kb-key special action"
      onClick={showNumbers}
      aria-label="Numbers and symbols"
    >
      123
    </button>
  );

  const bottomRight = emojiOpen ? (
    renderBackspace()
  ) : (
    <button type="button" tabIndex={-1} className="touch-kb-key special return" onClick={pressReturn} aria-label={returnLabel}>
      {returnLabel}
    </button>
  );

  return (
    <div
      ref={kbRef}
      className="touch-keyboard"
      role="group"
      aria-label="On-screen keyboard"
      onPointerDown={keepFocus}
    >
      <div className="touch-kb-suggest" role="group" aria-label="Predictions">
        {emojiOpen ? (
          EMOJI_QUICK.map((emoji) => (
            <button
              key={emoji}
              type="button"
              tabIndex={-1}
              className="touch-kb-suggest-item emoji-quick"
              onClick={() => typeText(emoji)}
              aria-label={`Insert ${emoji}`}
            >
              {emoji}
            </button>
          ))
        ) : active.type === 'password' ? (
          <span className="touch-kb-suggest-note">Passwords</span>
        ) : isNumericField(active) ? (
          <span className="touch-kb-suggest-note">Numbers</span>
        ) : (
          suggestions.map((word, index) => (
            <button
              key={`${index}-${word}`}
              type="button"
              tabIndex={-1}
              className="touch-kb-suggest-item"
              onClick={() => applySuggestion(word)}
              aria-label={`Insert ${word}`}
            >
              {word}
            </button>
          ))
        )}
      </div>

      <div className="touch-kb-keys">
        {emojiOpen ? (
          <>
            <div className="touch-kb-emoji" role="group" aria-label="Emoji">
              {EMOJI_ROWS.flat().map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  tabIndex={-1}
                  className="touch-kb-key"
                  onClick={() => typeText(emoji)}
                  aria-label={`Insert ${emoji}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </>
        ) : layer === 'letters' ? (
          <>
            <div className="touch-kb-row">{LETTER_ROWS[0].map((char) => renderCharKey(char, true))}</div>
            <div className="touch-kb-row r2">{LETTER_ROWS[1].map((char) => renderCharKey(char, true))}</div>
            <div className="touch-kb-row">
              <button
                type="button"
                tabIndex={-1}
                className={`touch-kb-key special action${shift !== 'off' ? ' is-active' : ''}`}
                onClick={toggleShift}
                aria-label={shift === 'off' ? 'Shift' : shift === 'shift' ? 'Shift on' : 'Caps Lock on'}
                aria-pressed={shift !== 'off'}
                title={shift === 'caps' ? 'Caps Lock' : 'Shift'}
              >
                <ShiftGlyph filled={shift !== 'off'} />
                {shift === 'caps' && <span className="touch-kb-caps-dot" aria-hidden="true" />}
              </button>
              {LETTER_ROWS[2].map((char) => renderCharKey(char, true))}
              {renderBackspace()}
            </div>
          </>
        ) : (
          <>
            {(layer === 'numbers' ? NUMBER_ROWS : MORE_ROWS).map((row, rowIndex) => (
              <div className="touch-kb-row" key={rowIndex}>
                {rowIndex === 2 && (
                  <button
                    type="button"
                    tabIndex={-1}
                    className="touch-kb-key special action"
                    onClick={layer === 'numbers' ? showMore : showNumbers}
                    aria-label={layer === 'numbers' ? 'More symbols' : 'Numbers'}
                  >
                    {layer === 'numbers' ? '#+=' : '123'}
                  </button>
                )}
                {row.map((char) => renderCharKey(char))}
                {rowIndex === 2 && renderBackspace()}
              </div>
            ))}
          </>
        )}
        <div className="touch-kb-row">
          {bottomLeft}
          {emojiButton}
          {micButton}
          {spaceButton}
          {bottomRight}
        </div>
      </div>

      <div className="touch-kb-strip">
        <button
          type="button"
          tabIndex={-1}
          className="touch-kb-dismiss"
          onClick={hideKeyboard}
          aria-label="Hide keyboard"
          title="Hide keyboard"
        >
          <ChevronDownGlyph />
        </button>
      </div>
    </div>
  );
}

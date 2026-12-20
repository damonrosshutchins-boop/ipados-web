import {
  languageInfo,
  normalizeLanguageName,
  type LocaleCode,
} from './languages';

/* ------------------------------------------------------------------ */
/* Locale formatting state                                             */
/* ------------------------------------------------------------------ */

let formatLocale = 'en-US';
let formatCode: LocaleCode = 'en';

/** Set the locale used by date, time, and number formatters for this render. */
export function setFormatLanguage(name: string): void {
  const info = languageInfo(name);
  formatLocale = info.locale;
  formatCode = info.code;
}

export function getLocale(): string {
  return formatLocale;
}

export function getLanguageCode(): LocaleCode {
  return formatCode;
}

/* ------------------------------------------------------------------ */
/* Dictionaries (lazy loaded, one chunk per language)                  */
/* ------------------------------------------------------------------ */

type Dictionary = Record<string, string>;

const dictionaries = new Map<LocaleCode, Dictionary>();

const loaders: Record<Exclude<LocaleCode, 'en'>, () => Promise<{ default: Dictionary }>> = {
  es: () => import('./locales/es'),
  fr: () => import('./locales/fr'),
  de: () => import('./locales/de'),
  it: () => import('./locales/it'),
  zh: () => import('./locales/zh'),
  ja: () => import('./locales/ja'),
  ko: () => import('./locales/ko'),
  pt: () => import('./locales/pt'),
};

export async function loadDictionary(code: LocaleCode): Promise<Dictionary> {
  if (code === 'en') return {};
  const cached = dictionaries.get(code);
  if (cached) return cached;
  const mod = await loaders[code]();
  const dict = mod.default ?? {};
  dictionaries.set(code, dict);
  return dict;
}

/* ------------------------------------------------------------------ */
/* Text lookup                                                         */
/* ------------------------------------------------------------------ */

interface CompiledPattern {
  key: string;
  regex: RegExp;
  holes: number;
  specificity: number;
}

const compiledPatterns = new WeakMap<Dictionary, CompiledPattern[]>();

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function patternsFor(dict: Dictionary): CompiledPattern[] {
  const cached = compiledPatterns.get(dict);
  if (cached) return cached;
  const list: CompiledPattern[] = [];
  for (const key of Object.keys(dict)) {
    if (!key.includes('#')) continue;
    const parts = key.split('#');
    const holes = parts.length - 1;
    if ((dict[key].match(/#/g) ?? []).length !== holes) continue;
    let source = '^';
    parts.forEach((part, index) => {
      source += escapeRegExp(part);
      if (index < parts.length - 1) source += '(.+?)';
    });
    source += '$';
    list.push({
      key,
      regex: new RegExp(source),
      holes,
      specificity: key.replace(/#/g, '').length,
    });
  }
  list.sort((a, b) => b.specificity - a.specificity);
  compiledPatterns.set(dict, list);
  return list;
}

function lookup(text: string, dict: Dictionary, depth = 0): string | null {
  const exact = dict[text];
  if (exact !== undefined) return exact;
  if (/\d/.test(text)) {
    const numbers: string[] = [];
    const normalized = text.replace(/\d+(?:[.,:]\d+)*/g, (match) => {
      numbers.push(match);
      return '#';
    });
    const pattern = dict[normalized];
    if (pattern && (pattern.match(/#/g) ?? []).length === numbers.length) {
      let index = 0;
      return pattern.replace(/#/g, () => numbers[index++] ?? '');
    }
  }
  for (const pat of patternsFor(dict)) {
    const match = pat.regex.exec(text);
    if (!match) continue;
    const translation = dict[pat.key];
    let index = 1;
    return translation.replace(/#/g, () => {
      const captured = match[index++] ?? '';
      if (Object.prototype.hasOwnProperty.call(dict, captured)) return dict[captured];
      if (depth < 1) {
        const inner = lookup(captured, dict, depth + 1);
        if (inner !== null) return inner;
      }
      return captured;
    });
  }
  return null;
}

function translateCore(core: string, dict: Dictionary): string {
  const direct = lookup(core, dict);
  if (direct !== null) return direct;
  for (const bullet of ['• ', '· ']) {
    if (!core.startsWith(bullet)) continue;
    const rest = core.slice(bullet.length);
    const inner = translateCore(rest, dict);
    if (inner !== rest) return bullet + inner;
  }
  for (const separator of [' · ', ' • ']) {
    if (!core.includes(separator)) continue;
    const parts = core.split(separator);
    let changed = false;
    const out = parts.map((part) => {
      let hit = lookup(part, dict);
      if (hit === null || hit === part) {
        const bulletHit = lookup(`• ${part}`, dict);
        if (bulletHit !== null) {
          const stripped = bulletHit.startsWith('• ') ? bulletHit.slice(2) : bulletHit;
          if (stripped !== part) hit = stripped;
        }
      }
      if (hit !== null && hit !== part) {
        changed = true;
        return hit;
      }
      return part;
    });
    if (changed) return out.join(separator);
  }
  return core;
}

/** Translate one string. Returns null when no translation changed it. */
function translateString(raw: string, dict: Dictionary): string | null {
  const lead = raw.match(/^\s*/)?.[0] ?? '';
  const trail = raw.match(/\s*$/)?.[0] ?? '';
  const core = raw.slice(lead.length, raw.length - trail.length);
  if (!core) return null;
  const normalized = core.replace(/\s+/g, ' ');
  const out = translateCore(normalized, dict);
  if (out === normalized) return null;
  return lead + out + trail;
}

/* ------------------------------------------------------------------ */
/* Live DOM translation layer                                          */
/* ------------------------------------------------------------------ */

const TRANSLATED_ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-valuetext'] as const;
const TEXT_SKIP_SELECTOR =
  '[data-no-i18n], script, style, noscript, textarea, svg, [contenteditable="true"], .touch-kb-suggest-item, .lang-native';
const ATTR_SKIP_SELECTOR =
  '[data-no-i18n], script, style, noscript, [contenteditable="true"], .lang-native';

interface Entry {
  source: string;
  applied: string;
}

let observer: MutationObserver | null = null;
let rootElement: HTMLElement | null = null;
let currentLanguage = 'English';
let currentCode: LocaleCode = 'en';
let activeDictionary: Dictionary = {};

const textEntries = new Map<Text, Entry>();
const attrEntries = new Map<Element, Map<string, Entry>>();

function isSkippedText(node: Node): boolean {
  const el = node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
  return !!el?.closest(TEXT_SKIP_SELECTOR);
}

function isSkippedAttr(el: Element): boolean {
  return el.closest(ATTR_SKIP_SELECTOR) !== null;
}

function translateTextNode(node: Text): void {
  const current = node.data;
  if (!/\p{L}/u.test(current)) return;
  if (isSkippedText(node)) return;

  let entry = textEntries.get(node);
  if (!entry) {
    entry = { source: current, applied: current };
    textEntries.set(node, entry);
  } else if (current !== entry.applied) {
    entry.source = current;
  }

  let target = entry.source;
  if (currentCode !== 'en') {
    const translated = translateString(entry.source, activeDictionary);
    if (translated !== null) target = translated;
  }
  entry.applied = target;
  if (target !== current) node.data = target;
}

function translateAttr(el: Element, attr: string): void {
  if (isSkippedAttr(el)) return;
  const current = el.getAttribute(attr);
  let map = attrEntries.get(el);
  if (current === null) {
    if (map) {
      map.delete(attr);
      if (map.size === 0) attrEntries.delete(el);
    }
    return;
  }
  if (!map) {
    map = new Map();
    attrEntries.set(el, map);
  }
  let entry = map.get(attr);
  if (!entry) {
    entry = { source: current, applied: current };
    map.set(attr, entry);
  } else if (current !== entry.applied) {
    entry.source = current;
  }
  let target = entry.source;
  if (currentCode !== 'en') {
    const translated = translateString(entry.source, activeDictionary);
    if (translated !== null) target = translated;
  }
  entry.applied = target;
  if (target !== current) el.setAttribute(attr, target);
}

function translateAttributes(el: Element): void {
  for (const attr of TRANSLATED_ATTRS) {
    if (el.hasAttribute(attr)) translateAttr(el, attr);
  }
}

function walk(root: Node): void {
  if (root.nodeType === Node.TEXT_NODE) {
    translateTextNode(root as Text);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) {
    return;
  }
  if (root.nodeType === Node.ELEMENT_NODE) {
    const rootEl = root as Element;
    translateAttributes(rootEl);
    for (const el of rootEl.querySelectorAll('*')) translateAttributes(el);
  }
  if (root.nodeType === Node.ELEMENT_NODE && (root as Element).matches(TEXT_SKIP_SELECTOR)) {
    return;
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      return isSkippedText(node) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    },
  });
  let node = walker.nextNode();
  while (node) {
    translateTextNode(node as Text);
    node = walker.nextNode();
  }
}

function pruneEntries(root: HTMLElement): void {
  for (const node of textEntries.keys()) {
    if (!root.contains(node)) textEntries.delete(node);
  }
  for (const el of attrEntries.keys()) {
    if (!root.contains(el)) attrEntries.delete(el);
  }
}

function retranslateAll(): void {
  if (!rootElement) return;
  pruneEntries(rootElement);
  walk(rootElement);
}

function handleMutations(mutations: MutationRecord[]): void {
  for (const mutation of mutations) {
    if (mutation.type === 'characterData') {
      if (mutation.target.nodeType === Node.TEXT_NODE) translateTextNode(mutation.target as Text);
    } else if (mutation.type === 'childList') {
      for (const added of mutation.addedNodes) walk(added);
    } else if (mutation.type === 'attributes' && mutation.attributeName) {
      const target = mutation.target as Element;
      if (!isSkippedAttr(target)) translateAttr(target, mutation.attributeName);
    }
  }
}

/** Activate a loaded dictionary and update every tracked node. */
export function setActiveDictionary(languageName: string, dict: Dictionary): void {
  const info = languageInfo(languageName);
  currentLanguage = info.name;
  currentCode = info.code;
  activeDictionary = dict;
  if (document.documentElement.lang !== info.locale) document.documentElement.lang = info.locale;
  retranslateAll();
}

export function getActiveLanguage(): string {
  return currentLanguage;
}

/** Observe the app root and translate existing and new nodes. */
export function startTranslator(root: HTMLElement): void {
  if (observer && rootElement === root) return;
  if (observer) stopTranslator();
  rootElement = root;
  observer = new MutationObserver(handleMutations);
  observer.observe(root, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: [...TRANSLATED_ATTRS],
  });
  retranslateAll();
}

/** Stop observing and restore original English text. */
export function stopTranslator(root?: HTMLElement): void {
  if (root && rootElement !== root) return;
  observer?.disconnect();
  observer = null;
  currentLanguage = 'English';
  currentCode = 'en';
  activeDictionary = {};
  if (rootElement) {
    retranslateAll();
    pruneEntries(rootElement);
  }
  rootElement = null;
  document.documentElement.lang = 'en-US';
}

export { normalizeLanguageName };

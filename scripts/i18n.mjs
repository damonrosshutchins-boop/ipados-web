#!/usr/bin/env node
/**
 * Check or rebuild the UI dictionaries in src/i18n/locales/.
 *
 *   node scripts/i18n.mjs check
 *   node scripts/i18n.mjs rebuild [--dry-run]
 *
 * Dictionary keys are the English UI text shown in the app. `check` verifies
 * every dictionary and looks for UI text in src/ that has no translation in
 * any dictionary yet. `rebuild` adds machine translations for that new text
 * to every language. Existing entries are never changed, so hand-polished
 * translations stay in place.
 */
import ts from 'typescript';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(root, 'src');
const LOCALES = join(SRC, 'i18n', 'locales');

const LANGS = [
  { code: 'es', google: 'es' },
  { code: 'fr', google: 'fr' },
  { code: 'de', google: 'de' },
  { code: 'it', google: 'it' },
  { code: 'zh', google: 'zh-CN' },
  { code: 'ja', google: 'ja' },
  { code: 'ko', google: 'ko' },
  { code: 'pt', google: 'pt' },
];

/* Object properties whose text is shown to the user (tabs, filters, menus). */
const LABEL_PROPS = new Set([
  'label',
  'name',
  'title',
  'subtitle',
  'caption',
  'captions',
  'titles',
  'text',
  'body',
  'placeholder',
  'ariaLabel',
  'links',
  'tagline',
  'category',
  'action',
  'desc',
  'description',
  'fallback',
  'fallbackTitle',
  'condition',
  'detail',
  'source',
  'type',
  'subject',
  'from',
  'to',
  'region',
  'days',
  'dateAdded',
  'datePlayed',
  'date',
  'city',
  'error',
]);

/* JSX attributes whose text is shown to the user. */
const TEXT_ATTRS = new Set([
  'placeholder',
  'aria-label',
  'title',
  'alt',
  'aria-valuetext',
  'ariaLabel',
  'label',
  'subtitle',
  'submitLabel',
  'heading',
]);

/* Words that are the same in every language, sample data, or not UI text. */
const IGNORE = new Set([
  'iPadOS',
  'iPad',
  'iPhone',
  'iCloud',
  'Apple',
  'Siri',
  'Safari',
  'Spotify',
  'App Store',
  'OpenStreetMap',
  'OpenStreetMap.org',
  'Weather.gov',
  'iMessage',
  'Demo Mobile',
  'Apple Pencil',
  'AirPods Pro',
  'iPadOS 26',
  '26.2 (Demo)',
  'iPad (Web Demo)',
  'ABC', // Keyboard layer label.
  // Native language names are shown as-is in pickers.
  'Español',
  'Français',
  'Deutsch',
  'Italiano',
  '简体中文',
  '日本語',
  '한국어',
  'Português',
  // Sample Wi-Fi network names are proper nouns.
  'Home Wi-Fi',
  'Cafe Guest',
  'Library Public',
  'Neighbor 5G',
  'iPhone Hotspot',
  // Crash fallback text in main.tsx is outside the translated app root.
  'Something went wrong',
  'Saved demo data may be damaged. Reset the demo to start again.',
  'Reset demo data',
]);

const ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

/* ------------------------------------------------------------------ */
/* Locale files                                                        */
/* ------------------------------------------------------------------ */

function parseLocale(lang) {
  const file = join(LOCALES, `${lang.code}.ts`);
  const text = readFileSync(file, 'utf8');
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const diagnostics = source.parseDiagnostics ?? [];
  if (diagnostics.length > 0) {
    const pos = source.getLineAndCharacterOfPosition(diagnostics[0].start ?? 0);
    throw new Error(
      `${relative(root, file)}: syntax error at line ${pos.line + 1}: ${ts.flattenDiagnosticMessageText(diagnostics[0].messageText, ' ')}`,
    );
  }
  const entries = new Map();
  let seen = 0;
  let found = false;

  const visit = (node) => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === 'dictionary' &&
      node.initializer &&
      ts.isObjectLiteralExpression(node.initializer)
    ) {
      found = true;
      for (const prop of node.initializer.properties) {
        if (!ts.isPropertyAssignment(prop)) continue;
        if (!ts.isStringLiteral(prop.name) || !ts.isStringLiteral(prop.initializer)) continue;
        seen += 1;
        entries.set(prop.name.text, prop.initializer.text);
      }
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(source);

  if (!found) throw new Error(`${relative(root, file)}: no dictionary object found`);
  if (seen !== entries.size) throw new Error(`${relative(root, file)}: duplicate keys`);
  return { ...lang, file, text, entries };
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function patternRegExp(key) {
  const parts = key.split('#');
  let source = '^';
  parts.forEach((part, index) => {
    source += escapeRegExp(part);
    if (index < parts.length - 1) source += '(.+?)';
  });
  return new RegExp(source + '$');
}

function coverIndex(entries) {
  const patterns = [];
  for (const key of entries.keys()) {
    if (key.includes('#')) patterns.push({ key, holes: key.split('#').length - 1, regex: patternRegExp(key) });
  }
  return patterns;
}

function isCovered(text, locale, index) {
  if (locale.entries.has(text)) return true;
  if (/\d/.test(text)) {
    const numbers = [];
    const normalized = text.replace(/\d+(?:[.,:]\d+)*/g, (match) => {
      numbers.push(match);
      return '#';
    });
    const pattern = locale.entries.get(normalized);
    if (pattern && (pattern.match(/#/g) ?? []).length === numbers.length) return true;
  }
  return index.some((item) => item.regex.test(text));
}

/* ------------------------------------------------------------------ */
/* Source text extraction                                              */
/* ------------------------------------------------------------------ */

function decodeEntities(text) {
  return text.replace(/&(#\d+|#x[\da-f]+|[a-z]+);/gi, (all, name) => {
    if (name[0] === '#') {
      const code = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : all;
    }
    return ENTITIES[name.toLowerCase()] ?? all;
  });
}

function normalize(text) {
  return text.replace(/\s+/g, ' ').trim();
}

function isUiText(raw, allowCase = false) {
  const text = normalize(raw);
  if (text.length < 2 || !/\p{L}/u.test(text)) return false;
  if (IGNORE.has(text)) return false;
  if (text === text.toUpperCase()) {
    if (!allowCase || !/^\p{Lu}{3,}(?: \p{Lu}{3,})*$/u.test(text)) return false; // acronyms, codes, serial numbers
  }
  if (/^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(text)) return false; // colors
  if (/\.(?:txt|md|pdf|png|jpe?g|gif|webp|svg|zip|csv|json|html?)$/i.test(text)) return false; // file names
  if (/^(https?:|mailto:|www\.)/i.test(text) || text.includes('://')) return false;
  if (/^[\w.+-]+@[\w.-]+$/.test(text)) return false;
  if (/^[a-z0-9_.-]+(?:\/[a-z0-9_.-]*)+$/.test(text)) return false; // paths and topic names
  if (/^(?:var|rgba?|hsla?|linear-gradient|radial-gradient|url|translate|rotate|scale|calc)\(/i.test(text)) return false; // CSS
  if (text.includes('#') && /^[a-z]/.test(text)) return false; // code templates such as class names
  if (!allowCase && /^[a-z0-9_.-]+$/.test(text)) return false;
  if (/^[\d\s#.,:%°+\-–—/]+$/.test(text)) return false;
  if (/\d/.test(text) && /^(?:(?:\d[\d.,]*|KB|MB|GB|TB|GHz|MHz|h|m|s|%|°)\s*)+$/.test(text)) return false;
  return true;
}

function hasStaticNoI18n(opening) {
  return opening.attributes.properties.some(
    (prop) =>
      ts.isJsxAttribute(prop) &&
      ts.isIdentifier(prop.name) &&
      prop.name.text === 'data-no-i18n' &&
      (!prop.initializer || (ts.isStringLiteral(prop.initializer) && prop.initializer.text === '')),
  );
}

function extractSourceStrings() {
  const found = new Map();
  let visit;

  const add = (raw, sf, node, allowCase = false) => {
    if (!isUiText(raw, allowCase)) return;
    const text = normalize(raw);
    if (found.has(text)) return;
    const pos = sf.getLineAndCharacterOfPosition(node.getStart(sf));
    found.set(text, `${relative(root, sf.fileName)}:${pos.line + 1}`);
  };

  const unwrap = (node) => {
    let current = node;
    while (
      current &&
      (ts.isAsExpression(current) || ts.isSatisfiesExpression(current) || ts.isParenthesizedExpression(current))
    ) {
      current = current.expression;
    }
    return current;
  };

  const collectArrayStrings = (node, sf, add, allowCase = false) => {
    if (!node || !ts.isArrayLiteralExpression(node)) return;
    for (const element of node.elements) collectExpr(unwrap(element), sf, add, allowCase);
  };

  const collectExpr = (node, sf, add, allowCase = false) => {
    if (!node) return;
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      add(node.text, sf, node, allowCase);
      return;
    }
    if (ts.isTemplateExpression(node)) {
      let key = node.head.text;
      for (const span of node.templateSpans) {
        key += '#' + span.literal.text;
        collectExpr(span.expression, sf, add, allowCase);
      }
      add(key, sf, node, allowCase);
      return;
    }
    if (ts.isConditionalExpression(node)) {
      collectExpr(node.whenTrue, sf, add, allowCase);
      collectExpr(node.whenFalse, sf, add, allowCase);
      return;
    }
    if (ts.isBinaryExpression(node)) {
      const op = node.operatorToken.kind;
      if (
        op === ts.SyntaxKind.EqualsEqualsEqualsToken ||
        op === ts.SyntaxKind.ExclamationEqualsEqualsToken ||
        op === ts.SyntaxKind.EqualsEqualsToken ||
        op === ts.SyntaxKind.ExclamationEqualsToken
      ) {
        return;
      }
      collectExpr(node.left, sf, add, allowCase);
      collectExpr(node.right, sf, add, allowCase);
      return;
    }
    if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isNonNullExpression(node)) {
      collectExpr(node.expression, sf, add, allowCase);
      return;
    }
    if (ts.isArrayLiteralExpression(node)) {
      collectArrayStrings(node, sf, add, allowCase);
      return;
    }
    if (ts.isObjectLiteralExpression(node)) {
      for (const prop of node.properties) {
        if (!ts.isPropertyAssignment(prop)) continue;
        const name = ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name) ? prop.name.text : '';
        if (LABEL_PROPS.has(name)) {
          collectExpr(unwrap(prop.initializer), sf, add, allowCase && name !== 'type' && name !== 'name');
        }
      }
      return;
    }
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node)) {
      visitJsx(node, sf, add);
    }
  };

  const visitJsx = (node, sf, add) => {
    if (ts.isJsxText(node)) {
      add(decodeEntities(node.text), sf, node, true);
      return;
    }
    if (ts.isJsxExpression(node)) {
      if (node.expression) {
        collectExpr(node.expression, sf, add, true);
        /* Find UI text and toast calls inside callbacks, handlers, and nested JSX. */
        visit(node.expression);
      }
      return;
    }
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      const opening = ts.isJsxElement(node) ? node.openingElement : node;
      if (hasStaticNoI18n(opening)) return;
      const tag = ts.isIdentifier(opening.tagName) ? opening.tagName.text : '';
      for (const prop of opening.attributes.properties) {
        if (!ts.isJsxAttribute(prop)) continue;
        const name = ts.isIdentifier(prop.name) ? prop.name.text : '';
        const allow = TEXT_ATTRS.has(name) || (name === 'value' && /^[A-Z]/.test(tag));
        if (!prop.initializer) continue;
        if (allow) {
          if (ts.isStringLiteral(prop.initializer)) add(prop.initializer.text, sf, prop.initializer, true);
          else if (ts.isJsxExpression(prop.initializer)) collectExpr(prop.initializer.expression, sf, add, true);
        }
        if (ts.isJsxExpression(prop.initializer) && prop.initializer.expression) {
          visit(prop.initializer.expression);
        }
      }
      if (tag === 'svg') return;
      if (ts.isJsxElement(node)) {
        for (const child of node.children) visitJsx(child, sf, add);
      }
      return;
    }
    if (ts.isJsxFragment(node)) {
      for (const child of node.children) visitJsx(child, sf, add);
    }
  };

  const files = [];
  const walkFiles = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) {
        if (full === join(SRC, 'i18n')) {
          /* Language names are shown in pickers; skip only the locale dictionaries. */
          files.push(join(full, 'languages.ts'));
          continue;
        }
        walkFiles(full);
      } else if (/\.tsx?$/.test(name) && !name.endsWith('.d.ts')) {
        files.push(full);
      }
    }
  };
  walkFiles(SRC);

  for (const file of files) {
    const code = readFileSync(file, 'utf8');
    const kind = file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
    const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, kind);

    visit = (node) => {
      if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node)) {
        visitJsx(node, sf, add);
        return;
      }
      if (ts.isPropertyAssignment(node)) {
        const name = ts.isIdentifier(node.name) || ts.isStringLiteral(node.name) ? node.name.text : '';
        if (LABEL_PROPS.has(name)) {
          const allowCase = name !== 'type' && name !== 'name';
          if (ts.isArrayLiteralExpression(node.initializer)) {
            collectArrayStrings(node.initializer, sf, add, allowCase);
          } else {
            collectExpr(unwrap(node.initializer), sf, add, allowCase);
          }
        }
      }
      if (ts.isVariableDeclaration(node) && node.initializer) {
        const constant = ts.isIdentifier(node.name) && /^[A-Z][A-Z0-9_]*$/.test(node.name.text);
        const init = unwrap(node.initializer);
        if (constant && ts.isObjectLiteralExpression(init)) {
          for (const prop of init.properties) {
            if (ts.isPropertyAssignment(prop) && ts.isStringLiteral(prop.initializer)) {
              collectExpr(prop.initializer, sf, add);
            }
          }
        }
        collectExpr(init, sf, add);
      }
      if (ts.isArrayLiteralExpression(node)) {
        collectArrayStrings(node, sf, add);
      }
      if (ts.isReturnStatement(node) && node.expression) {
        collectExpr(unwrap(node.expression), sf, add);
      }
      if (
        ts.isBinaryExpression(node) &&
        node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
        ts.isIdentifier(node.left) &&
        /^(?:message|error|errorMsg|hint|label|title|subtitle|text|body|desc|description|caption|action|announce)$/.test(
          node.left.text,
        )
      ) {
        collectExpr(unwrap(node.right), sf, add, true);
      }
      if (ts.isCallExpression(node)) {
        if (node.expression.kind === ts.SyntaxKind.SuperKeyword && node.arguments[0]) {
          collectExpr(node.arguments[0], sf, add);
        }
        if (ts.isIdentifier(node.expression)) {
          const fn = node.expression.text;
          if (fn === 'toast' && node.arguments[0]) collectExpr(node.arguments[0], sf, add, true);
          if (/^set[A-Z]/.test(fn) && node.arguments[0]) collectExpr(node.arguments[0], sf, add);
          if (fn === 'notify' && node.arguments[0] && ts.isObjectLiteralExpression(node.arguments[0])) {
            for (const prop of node.arguments[0].properties) {
              if (
                ts.isPropertyAssignment(prop) &&
                ts.isIdentifier(prop.name) &&
                (prop.name.text === 'title' || prop.name.text === 'body')
              ) {
                collectExpr(prop.initializer, sf, add, true);
              }
            }
          }
        }
      }
      if (
        ts.isNewExpression(node) &&
        ts.isIdentifier(node.expression) &&
        (node.expression.text === 'Error' || node.expression.text === 'DOMException') &&
        node.arguments?.[0]
      ) {
        collectExpr(node.arguments[0], sf, add);
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
  }

  return found;
}

/* ------------------------------------------------------------------ */
/* Translation                                                         */
/* ------------------------------------------------------------------ */

async function translate(text, target) {
  const url =
    'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&dt=t&tl=' +
    encodeURIComponent(target) +
    '&q=' +
    encodeURIComponent(text);
  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'ipados-web-i18n-script' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data?.[0])) throw new Error('unexpected response');
      return data[0].map((part) => part[0]).join('');
    } catch (err) {
      lastError = err;
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
  throw lastError;
}

function appendEntries(text, entries) {
  const index = text.lastIndexOf('};');
  if (index < 0) throw new Error('no closing brace');
  let before = text.slice(0, index);
  if (!/,\s*$/.test(before)) before = before.replace(/\s*$/, ',\n');
  const body = entries.map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)},`).join('\n');
  return `${before}\n${body}\n${text.slice(index)}`;
}

/* ------------------------------------------------------------------ */
/* Commands                                                            */
/* ------------------------------------------------------------------ */

function runCheck(locales, sourceStrings) {
  let errors = 0;
  const fail = (message) => {
    errors += 1;
    console.error(`ERROR: ${message}`);
  };

  let total = 0;
  for (const locale of locales) {
    total += locale.entries.size;
  }
  console.log(`Checked ${locales.length} dictionaries (${total} entries).`);

  for (const locale of locales) {
    for (const [key, value] of locale.entries) {
      if (!value.trim()) fail(`${locale.code}.ts: empty value for ${JSON.stringify(key)}`);
      const holes = key.split('#').length - 1;
      const used = value.split('#').length - 1;
      if (holes !== used) {
        fail(`${locale.code}.ts: ${JSON.stringify(key)} needs ${holes} # placeholder(s), value has ${used}`);
      }
    }
    console.log(`  ${locale.code}: ${locale.entries.size} entries`);
  }

  const indexes = locales.map((locale) => coverIndex(locale.entries));
  const missing = [];
  for (const [text, where] of sourceStrings) {
    if (locales.some((locale, i) => isCovered(text, locale, indexes[i]))) continue;
    missing.push([text, where]);
  }

  if (missing.length > 0) {
    fail(`${missing.length} UI text item(s) have no translation in any dictionary:`);
    for (const [text, where] of missing.slice(0, 60)) console.error(`  ${JSON.stringify(text)}  (${where})`);
    if (missing.length > 60) console.error(`  ... and ${missing.length - 60} more`);
    console.error('Run `npm run i18n:rebuild` to add machine translations for them.');
  }

  if (errors > 0) {
    console.error(`\nCheck failed with ${errors} problem(s).`);
    return 1;
  }
  console.log('All dictionaries are valid and all UI text has a translation.');
  return 0;
}

async function runRebuild(locales, sourceStrings, dryRun) {
  const indexes = locales.map((locale) => coverIndex(locale.entries));
  const missing = [...sourceStrings.keys()].filter(
    (text) => !locales.some((locale, i) => isCovered(text, locale, indexes[i])),
  );
  if (missing.length === 0) {
    console.log('Nothing to rebuild. Every UI text item has a translation.');
    return 0;
  }
  console.log(`Adding translations for ${missing.length} new UI text item(s) to ${locales.length} dictionaries.`);

  const additions = new Map(locales.map((locale) => [locale.code, []]));
  let failures = 0;
  for (const text of missing) {
    const holes = text.split('#').length - 1;
    for (const locale of locales) {
      try {
        const translated = normalize(await translate(text, locale.google));
        if (!translated) {
          failures += 1;
          console.error(`ERROR: empty translation in ${locale.code}: ${JSON.stringify(text)}`);
          continue;
        }
        if ((translated.match(/#/g) ?? []).length !== holes) {
          failures += 1;
          console.error(`ERROR: placeholder count changed in ${locale.code}: ${JSON.stringify(text)} -> ${JSON.stringify(translated)}`);
          continue;
        }
        additions.get(locale.code).push([text, translated]);
        if (dryRun) console.log(`  ${locale.code}: ${JSON.stringify(text)} -> ${JSON.stringify(translated)}`);
      } catch (err) {
        failures += 1;
        console.error(`ERROR: could not translate ${JSON.stringify(text)} to ${locale.code}: ${err.message}`);
      }
    }
  }

  if (dryRun) {
    if (failures > 0) console.error(`Dry run finished with ${failures} translation problem(s).`);
    console.log('Dry run: no files were changed.');
    return failures > 0 ? 1 : 0;
  }
  if (failures > 0) {
    console.error(`Rebuild stopped with ${failures} translation problem(s). No files were changed.`);
    return 1;
  }

  for (const locale of locales) {
    const entries = additions.get(locale.code);
    if (entries.length === 0) continue;
    const text = appendEntries(locale.text, entries);
    writeFileSync(locale.file, text.endsWith('\n') ? text : `${text}\n`);
    console.log(`  ${locale.code}: added ${entries.length} entries`);
  }
  console.log('Rebuild complete. Review and polish the new values in src/i18n/locales/.');
  return 0;
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] ?? 'check';
  if (command === '--help' || command === '-h' || command === 'help') {
    console.log('Usage:\n  node scripts/i18n.mjs check\n  node scripts/i18n.mjs rebuild [--dry-run]');
    return 0;
  }
  if (command !== 'check' && command !== 'rebuild') {
    console.error(`Unknown command: ${command}`);
    return 1;
  }

  let locales;
  try {
    locales = LANGS.map(parseLocale);
  } catch (err) {
    console.error(`ERROR: ${err.message}`);
    return 1;
  }
  const sourceStrings = extractSourceStrings();

  if (command === 'check') {
    const code = runCheck(locales, sourceStrings);
    process.exitCode = code;
    return;
  }
  const dryRun = args.includes('--dry-run');
  const code = await runRebuild(locales, sourceStrings, dryRun);
  process.exitCode = code;
}

await main();

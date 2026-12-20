import { useEffect, useState, type FormEvent } from 'react';
import { useOS } from '../state';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  InfoIcon,
  LockIcon,
  ReloadIcon,
  SearchIcon,
  ShareIcon,
} from '../icons';

type Page = { kind: 'start' } | { kind: 'web'; url: string };

interface Favorite {
  name: string;
  domain: string;
  url: string;
  bg: string;
  letter: string;
}

const FAVORITES: Favorite[] = [
  {
    name: 'Wikipedia',
    domain: 'wikipedia.org',
    url: 'https://www.wikipedia.org/',
    bg: 'linear-gradient(160deg,#6b8cff,#274b9f)',
    letter: 'W',
  },
  {
    name: 'Bing',
    domain: 'bing.com',
    url: 'https://www.bing.com/',
    bg: 'linear-gradient(160deg,#3fd2c7,#0b7a9e)',
    letter: 'B',
  },
  {
    name: 'Example',
    domain: 'example.com',
    url: 'https://example.com/',
    bg: 'linear-gradient(160deg,#2f9bff,#0a5fd0)',
    letter: 'E',
  },
  {
    name: 'OpenStreetMap',
    domain: 'openstreetmap.org',
    url: 'https://www.openstreetmap.org/export/embed.html?bbox=-122.06,37.30,-122.00,37.35&layer=mapnik&marker=37.33,-122.03',
    bg: 'linear-gradient(160deg,#8fd9a8,#2f8f5b)',
    letter: 'O',
  },
  {
    name: 'Weather.gov',
    domain: 'weather.gov',
    url: 'https://www.weather.gov/',
    bg: 'linear-gradient(160deg,#5aa9ff,#0b4fa8)',
    letter: 'W',
  },
];

const READING_LIST = [
  { title: 'iPadOS', url: 'https://en.wikipedia.org/wiki/IPadOS', note: 'Wikipedia' },
  { title: 'iPad', url: 'https://en.wikipedia.org/wiki/IPad', note: 'Wikipedia' },
  { title: 'Web browser', url: 'https://en.wikipedia.org/wiki/Web_browser', note: 'Wikipedia' },
];

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return '';
  }
}

function prettyUrl(url: string): string {
  return url.replace(/^https?:\/\//i, '').replace(/\/$/, '');
}

/** Turn typed text into a web page URL: a URL if it looks like one, or a Bing search. */
function parseInput(raw: string): string {
  const s = raw.trim();
  if (/^https?:\/\//i.test(s)) return s;
  const looksLikeDomain =
    /^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?([/?#].*)?$/i.test(s) ||
    /^localhost(:\d+)?([/?#].*)?$/i.test(s);
  if (looksLikeDomain) return `https://${s}`;
  return `https://www.bing.com/search?q=${encodeURIComponent(s)}`;
}

function ExternalGlyph() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 4h6v6" />
      <path d="M20 4 11 13" />
      <path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />
    </svg>
  );
}

function StartPage({ onOpen }: { onOpen: (url: string) => void }) {
  return (
    <div className="safari-start">
      <section className="safari-start-section">
        <h2>Favorites</h2>
        <div className="safari-favorites">
          {FAVORITES.map((f) => (
            <button key={f.name} type="button" className="safari-fav" onClick={() => onOpen(f.url)}>
              <span className="safari-fav-tile" style={{ background: f.bg }}>
                {f.letter}
              </span>
              <span className="safari-fav-name">{f.name}</span>
              <span className="safari-fav-domain">{f.domain}</span>
            </button>
          ))}
          {READING_LIST.map((r) => (
            <button key={r.url} type="button" className="safari-fav" onClick={() => onOpen(r.url)}>
              <span className="safari-fav-tile" style={{ background: 'linear-gradient(160deg,#8e8e93,#48484a)' }}>
                {r.title[0]}
              </span>
              <span className="safari-fav-name">{r.title}</span>
              <span className="safari-fav-domain">{r.note}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="safari-start-cards">
        <section className="safari-card">
          <h2>Reading List</h2>
          {READING_LIST.map((r) => (
            <button key={r.url} type="button" className="safari-reading-item" onClick={() => onOpen(r.url)}>
              <b>{r.title}</b>
              <span>{r.note}</span>
            </button>
          ))}
        </section>
        <section className="safari-card">
          <h2>Real Web Pages</h2>
          <p>
            This browser loads real websites. Type an address or a search in the bar above.
          </p>
          <p className="safari-card-small">
            Web pages load inside Safari. If a page stays blank, tap Open in New Tab in the bar above.
          </p>
        </section>
      </div>
      <p className="safari-start-note">
        <InfoIcon size={15} /> Pages come from the internet. This demo is not made by Apple. Search
        uses Bing. No browsing data leaves this browser except the requests to the sites you open.
      </p>
    </div>
  );
}

export function SafariApp() {
  const { toast } = useOS();
  const [history, setHistory] = useState<Page[]>([{ kind: 'start' }]);
  const [index, setIndex] = useState(0);
  const [address, setAddress] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const current = history[index];

  useEffect(() => {
    setAddress(current.kind === 'web' ? prettyUrl(current.url) : '');
  }, [current]);

  const navigate = (p: Page) => {
    setHistory((h) => [...h.slice(0, index + 1), p]);
    setIndex(index + 1);
  };

  const openWebsite = (url: string) => {
    navigate({ kind: 'web', url });
  };

  const go = (e: FormEvent) => {
    e.preventDefault();
    const raw = address.trim();
    if (!raw) return;
    openWebsite(parseInput(raw));
  };

  const back = () => {
    if (index > 0) setIndex(index - 1);
  };

  const forward = () => {
    if (index < history.length - 1) setIndex(index + 1);
  };

  const reload = () => {
    if (current.kind === 'web') setReloadKey((k) => k + 1);
  };

  const openCurrent = () => {
    if (current.kind === 'web') {
      window.open(current.url, '_blank', 'noopener,noreferrer');
    }
  };

  const share = () => {
    if (current.kind !== 'web') {
      toast('Open a page first. Then you can copy its link.');
      return;
    }
    const url = current.url;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(
        () => toast('Link copied'),
        () => toast(url),
      );
    } else {
      toast(url);
    }
  };

  return (
    <div className="safari-app">
      <div className="safari-toolbar">
        <button
          type="button"
          className="safari-nav"
          disabled={index === 0}
          onClick={back}
          aria-label="Back"
          title="Back"
        >
          <ChevronLeftIcon size={20} />
        </button>
        <button
          type="button"
          className="safari-nav"
          disabled={index >= history.length - 1}
          onClick={forward}
          aria-label="Forward"
          title="Forward"
        >
          <ChevronRightIcon size={20} />
        </button>
        <form className="safari-address" onSubmit={go}>
          {current.kind === 'web' && current.url.startsWith('https://') ? (
            <LockIcon size={13} />
          ) : (
            <SearchIcon size={14} />
          )}
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Search or enter website name"
            aria-label="Address and search"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
        </form>
        <button
          type="button"
          className="safari-nav"
          onClick={reload}
          disabled={current.kind !== 'web'}
          aria-label="Reload"
          title="Reload"
        >
          <ReloadIcon size={18} />
        </button>
        <button
          type="button"
          className="safari-nav"
          onClick={share}
          aria-label="Copy link"
          title="Copy link"
        >
          <ShareIcon size={17} />
        </button>
        <button
          type="button"
          className="safari-nav safari-nav-ext"
          onClick={openCurrent}
          disabled={current.kind !== 'web'}
          aria-label="Open in new tab"
          title="Open in new tab"
        >
          <ExternalGlyph />
        </button>
      </div>

      {current.kind === 'web' && (
        <div className="safari-fallback" role="note">
          <span>Page stays blank? Some sites block embedding.</span>
          <button type="button" className="safari-fallback-btn" onClick={openCurrent}>
            Open in New Tab
          </button>
        </div>
      )}

      <div className={`safari-content ${current.kind === 'web' ? 'safari-content-frame' : ''}`}>
        {current.kind === 'start' && <StartPage onOpen={openWebsite} />}
        {current.kind === 'web' && (
          <iframe
            key={`${current.url}-${reloadKey}`}
            src={current.url}
            className="safari-frame"
            title={`Web page: ${hostOf(current.url)}`}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
            referrerPolicy="no-referrer-when-downgrade"
            allow="fullscreen; autoplay; encrypted-media; clipboard-write"
          />
        )}
      </div>
    </div>
  );
}

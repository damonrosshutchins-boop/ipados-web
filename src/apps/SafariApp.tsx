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

/* These real sites allow other pages to show them inside a frame. */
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

/* Well-known sites that refuse to load inside a frame. */
const BLOCKED_HOSTS = [
  'apple.com',
  'github.com',
  'google.com',
  'youtube.com',
  'facebook.com',
  'instagram.com',
  'x.com',
  'twitter.com',
  'amazon.com',
  'netflix.com',
  'reddit.com',
  'linkedin.com',
  'tiktok.com',
  'microsoft.com',
  'yahoo.com',
  'pinterest.com',
  'whatsapp.com',
  'zoom.us',
  'dropbox.com',
  'spotify.com',
  'openai.com',
  'chatgpt.com',
  'duckduckgo.com',
  'ecosia.org',
  'ebay.com',
  'twitch.tv',
  'discord.com',
  'stackoverflow.com',
  'stackexchange.com',
  'walmart.com',
];

/* Sites that are tested to load inside a frame. Other sites get a fallback bar. */
const TRUSTED_HOSTS = ['wikipedia.org', 'bing.com', 'example.com', 'openstreetmap.org', 'weather.gov'];

function isTrustedEmbed(url: string): boolean {
  const host = hostOf(url);
  return TRUSTED_HOSTS.some((b) => host === b || host.endsWith(`.${b}`));
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return '';
  }
}

function isBlocked(url: string): boolean {
  const host = hostOf(url);
  return BLOCKED_HOSTS.some((b) => host === b || host.endsWith(`.${b}`));
}

function prettyUrl(url: string): string {
  return url.replace(/^https?:\/\//i, '').replace(/\/$/, '');
}

/** Turn typed text into a web page: a URL if it looks like one, a Bing search if not. */
function parseInput(raw: string): Page {
  const s = raw.trim();
  if (/^https?:\/\//i.test(s)) return { kind: 'web', url: s };
  const looksLikeDomain =
    /^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?([/?#].*)?$/i.test(s) ||
    /^localhost(:\d+)?([/?#].*)?$/i.test(s);
  if (looksLikeDomain) return { kind: 'web', url: `https://${s}` };
  return { kind: 'web', url: `https://www.bing.com/search?q=${encodeURIComponent(s)}` };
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
            Some sites, like apple.com and github.com, block other pages from showing them. Safari
            Web shows a note for those. For other sites, if the page stays blank, use the Open in New
            Tab button in the bar above the page.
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

function BlockedPage({
  url,
  onBack,
}: {
  url: string;
  onBack: () => void;
}) {
  const host = hostOf(url);
  return (
    <div className="safari-blocked">
      <div className="safari-blocked-icon" aria-hidden="true">
        <InfoIcon size={30} />
      </div>
      <h2>{host} opens in a new tab</h2>
      <p>
        This website does not let other pages show it inside a frame. You can open it in a new tab
        with the button below, or go back and try another site.
      </p>
      <div className="safari-blocked-actions">
        <a className="btn primary" href={url} target="_blank" rel="noopener noreferrer">
          <ExternalGlyph />
          <span>Open in New Tab</span>
        </a>
        <button type="button" className="btn ghost" onClick={onBack}>
          Go Back
        </button>
      </div>
      <p className="safari-blocked-url">{url}</p>
    </div>
  );
}

export function SafariApp() {
  const { toast } = useOS();
  const [history, setHistory] = useState<Page[]>([{ kind: 'start' }]);
  const [index, setIndex] = useState(0);
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const current = history[index];
  const blocked = current.kind === 'web' && isBlocked(current.url);
  const showFallback = current.kind === 'web' && !blocked && !isTrustedEmbed(current.url);

  useEffect(() => {
    if (current.kind === 'web') {
      setAddress(prettyUrl(current.url));
      setLoading(!isBlocked(current.url));
    } else {
      setAddress('');
      setLoading(false);
    }
  }, [current, reloadKey]);

  const navigate = (p: Page) => {
    setHistory((h) => [...h.slice(0, index + 1), p]);
    setIndex(index + 1);
  };

  const go = (e: FormEvent) => {
    e.preventDefault();
    const raw = address.trim();
    if (!raw) return;
    navigate(parseInput(raw));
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

  const openInNewTab = () => {
    if (current.kind === 'web') {
      window.open(current.url, '_blank', 'noopener,noreferrer');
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
          {loading && <span className="safari-spinner" aria-hidden="true" />}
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
          onClick={openInNewTab}
          disabled={current.kind !== 'web'}
          aria-label="Open in new tab"
          title="Open in new tab"
        >
          <ExternalGlyph />
        </button>
      </div>
      {loading && <div className="safari-loading-bar" aria-hidden="true" />}
      {showFallback && (
        <div className="safari-fallback" role="note">
          <span>Page stays blank? Some sites block embedding.</span>
          <button type="button" className="safari-fallback-btn" onClick={openInNewTab}>
            Open in New Tab
          </button>
        </div>
      )}

      <div className={`safari-content ${current.kind === 'web' && !blocked ? 'safari-content-frame' : ''}`}>
        {current.kind === 'start' && (
          <StartPage onOpen={(url) => navigate({ kind: 'web', url })} />
        )}
        {current.kind === 'web' && blocked && <BlockedPage url={current.url} onBack={back} />}
        {current.kind === 'web' && !blocked && (
          <iframe
            key={`${current.url}-${reloadKey}`}
            src={current.url}
            className="safari-frame"
            title={`Web page: ${hostOf(current.url)}`}
            onLoad={() => setLoading(false)}
            referrerPolicy="no-referrer-when-downgrade"
            allow="fullscreen; autoplay; encrypted-media; clipboard-write"
          />
        )}
      </div>
    </div>
  );
}

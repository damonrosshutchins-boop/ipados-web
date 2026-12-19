import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useOS } from '../state';
import { PhotoArt } from '../components/PhotoArt';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  InfoIcon,
  LockIcon,
  ReloadIcon,
  SearchIcon,
  ShareIcon,
} from '../icons';

type SiteId = 'apple' | 'wikipedia' | 'github' | 'example';

const SITES: Array<{ id: SiteId; name: string; domain: string; url: string }> = [
  { id: 'apple', name: 'Apple', domain: 'apple.com', url: 'https://www.apple.com' },
  { id: 'wikipedia', name: 'Wikipedia', domain: 'wikipedia.org', url: 'https://en.wikipedia.org/wiki/IPadOS' },
  { id: 'github', name: 'GitHub', domain: 'github.com', url: 'https://github.com' },
  { id: 'example', name: 'Example', domain: 'example.com', url: 'https://example.com' },
];

type Page =
  | { type: 'start' }
  | { type: 'site'; id: SiteId }
  | { type: 'search'; query: string };

function addressFor(page: Page): string {
  if (page.type === 'site') return SITES.find((s) => s.id === page.id)?.url ?? '';
  if (page.type === 'search') return page.query;
  return '';
}

const FAVORITES: Array<{ id: SiteId; name: string; domain: string; bg: string; letter: string }> = [
  { id: 'apple', name: 'Apple', domain: 'apple.com', bg: 'linear-gradient(160deg,#4a4a4f,#1c1c1e)', letter: 'A' },
  { id: 'wikipedia', name: 'Wikipedia', domain: 'wikipedia.org', bg: 'linear-gradient(160deg,#5b8def,#274b9f)', letter: 'W' },
  { id: 'github', name: 'GitHub', domain: 'github.com', bg: 'linear-gradient(160deg,#3b4048,#161b22)', letter: 'G' },
  { id: 'example', name: 'Example', domain: 'example.com', bg: 'linear-gradient(160deg,#2f9bff,#0a5fd0)', letter: 'E' },
];

function StartPage({
  onOpenSite,
}: {
  onOpenSite: (id: SiteId) => void;
}) {
  return (
    <div className="safari-start">
      <section className="safari-start-section">
        <h2>Favorites</h2>
        <div className="safari-favorites">
          {FAVORITES.map((f) => (
            <button key={f.id} type="button" className="safari-fav" onClick={() => onOpenSite(f.id)}>
              <span className="safari-fav-tile" style={{ background: f.bg }}>
                {f.letter}
              </span>
              <span className="safari-fav-name">{f.name}</span>
              <span className="safari-fav-domain">{f.domain}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="safari-start-cards">
        <section className="safari-card">
          <h2>Privacy Report</h2>
          <p className="safari-card-big">27</p>
          <p>trackers prevented from profiling you in the last seven days (sample data).</p>
        </section>
        <section className="safari-card">
          <h2>Reading List</h2>
          <button type="button" className="safari-reading-item" onClick={() => onOpenSite('wikipedia')}>
            <b>iPadOS — Wikipedia (mock)</b>
            <span>A short summary of the iPad operating system.</span>
          </button>
          <button type="button" className="safari-reading-item" onClick={() => onOpenSite('github')}>
            <b>Sample projects on GitHub (mock)</b>
            <span>ipados-web, androidInReact, and webXash.</span>
          </button>
        </section>
      </div>
      <p className="safari-start-note">
        <InfoIcon size={15} /> Simulated browser: pages are built into this demo. Real websites do not
        load here. Type in the address bar to try a search.
      </p>
    </div>
  );
}

function SitePage({ id, onOpenSite }: { id: SiteId; onOpenSite: (id: SiteId) => void }) {
  if (id === 'apple') {
    return (
      <div className="web web-apple">
        <div className="web-nav">
          <b>Apple</b>
          <span>Store · iPad · iPhone · Watch · Support</span>
        </div>
        <section className="web-hero">
          <h1>iPad</h1>
          <h2>A whole new canvas.</h2>
          <p>Powerful, thin, and ready for anything. This is a mock page inside the iPadOS Web demo.</p>
        </section>
        <div className="web-cards">
          <div className="web-card">
            <h3>iPad Pro</h3>
            <p>Ultra Retina XDR display and the fastest chip in this simulated lineup.</p>
            <b>From $999</b>
          </div>
          <div className="web-card">
            <h3>iPad Air</h3>
            <p>Light, colorful, and great for notes, drawing, and Split View.</p>
            <b>From $599</b>
          </div>
          <div className="web-card">
            <h3>Apple Pencil</h3>
            <p>Write, sketch, and mark up anything. Try the Notes app in this demo.</p>
            <b>From $99</b>
          </div>
          <div className="web-card">
            <h3>Keyboard</h3>
            <p>Turn iPad into a laptop-style setup with a keyboard case.</p>
            <b>From $299</b>
          </div>
        </div>
        <p className="web-note">Mock page for this demo. Prices and text are sample data and not real offers.</p>
      </div>
    );
  }

  if (id === 'wikipedia') {
    return (
      <div className="web web-wiki">
        <div className="web-wiki-head">
          <span className="web-wiki-logo">W</span>
          <div>
            <b>Wikipedia</b>
            <small>The Free Encyclopedia (mock page)</small>
          </div>
        </div>
        <h1>iPadOS</h1>
        <p className="web-sub">From Wikipedia, the free encyclopedia — simulated for this demo</p>
        <div className="web-wiki-layout">
          <div className="web-wiki-text">
            <p>
              <b>iPadOS</b> is the tablet operating system made by Apple for the iPad. It started in 2019
              as a version of iOS made for the larger iPad screen, and it now has its own name and
              features.
            </p>
            <h2>History</h2>
            <p>
              iPadOS 13 arrived in 2019 and added a home screen with widgets. Later versions added the App
              Library, Scribble with Apple Pencil, and desktop-class Safari. In 2024, iPadOS 18 added a
              Calculator built for iPad. In 2025, iPadOS 26 introduced a new glass-like design.
            </p>
            <h2>Features</h2>
            <ul>
              <li>Home Screen with widgets and the App Library</li>
              <li>Dock with recent apps</li>
              <li>Split View and Slide Over for two apps at once</li>
              <li>Apple Pencil support and Scribble</li>
              <li>Control Center, Notification Center, and Spotlight</li>
            </ul>
            <p>
              This demo copies many of these ideas in the browser. Try Control Center, Notification
              Center, Split View, and the App Switcher.
            </p>
          </div>
          <aside className="web-infobox">
            <div className="web-infobox-art">
              <PhotoArt style={2} />
            </div>
            <b>iPadOS</b>
            <dl>
              <dt>Developer</dt>
              <dd>Apple Inc.</dd>
              <dt>First release</dt>
              <dd>24 September 2019</dd>
              <dt>Latest release</dt>
              <dd>iPadOS 26</dd>
              <dt>Kernel type</dt>
              <dd>Hybrid (XNU)</dd>
            </dl>
          </aside>
        </div>
        <p className="web-note">Mock page for this demo. This text is a short summary written for the demo.</p>
      </div>
    );
  }

  if (id === 'github') {
    return (
      <div className="web web-github">
        <div className="web-gh-head">
          <b>GitHub</b>
          <span>Where the world builds software — mock page</span>
        </div>
        <div className="web-gh-repos">
          <div className="web-gh-repo">
            <b>damonrosshutchins-boop/ipados-web</b>
            <p>iPadOS-style experience in the browser, built with React. You are looking at it.</p>
            <span>TypeScript · React · Vite</span>
          </div>
          <div className="web-gh-repo">
            <b>blueedgetechno/androidInReact</b>
            <p>Android in React — the project that inspired this demo.</p>
            <span>JavaScript · React · Redux</span>
          </div>
          <div className="web-gh-repo">
            <b>x8BitRain/webXash</b>
            <p>Xash3D FWGS and Counter-Strike 1.6 in WebAssembly.</p>
            <span>TypeScript · WebAssembly</span>
          </div>
        </div>
        <p className="web-note">Mock page for this demo. Nothing here is connected to github.com.</p>
      </div>
    );
  }

  return (
    <div className="web web-example">
      <h1>Example Domain</h1>
      <p>
        This domain is for use in illustrative examples in documents. You may use this domain in
        literature without prior coordination or asking for permission.
      </p>
      <p>
        <b>Simulated page:</b> the buttons below open other built-in mock pages.
      </p>
      <div className="web-links">
        <button type="button" onClick={() => onOpenSite('wikipedia')}>
          Learn about iPadOS
        </button>
        <button type="button" onClick={() => onOpenSite('github')}>
          See sample projects
        </button>
      </div>
    </div>
  );
}

function SearchResults({
  query,
  onOpenSite,
}: {
  query: string;
  onOpenSite: (id: SiteId) => void;
}) {
  const results: Array<{ site: SiteId; title: string; url: string; snippet: string }> = [
    {
      site: 'wikipedia',
      title: 'iPadOS — Wikipedia (mock)',
      url: 'en.wikipedia.org › wiki › iPadOS',
      snippet:
        'iPadOS is the tablet operating system made by Apple for the iPad. It supports widgets, Split View, and Apple Pencil.',
    },
    {
      site: 'apple',
      title: 'iPad — Apple (mock)',
      url: 'apple.com › ipad',
      snippet: 'Explore the iPad lineup: iPad Pro, iPad Air, Apple Pencil, and keyboards.',
    },
    {
      site: 'github',
      title: 'ipados-web: an iPadOS-style demo (mock)',
      url: 'github.com › damonrosshutchins-boop › ipados-web',
      snippet: 'A fan-made iPadOS experience in the browser, built with React, TypeScript, and Vite.',
    },
  ];

  return (
    <div className="web web-search">
      <div className="web-search-head">
        <SearchIcon size={18} />
        <span>Simulated results for “{query}”</span>
      </div>
      <p className="web-search-note">
        Real websites do not load in this demo. Pick a built-in mock page below to continue.
      </p>
      <div className="web-search-results">
        {results.map((r) => (
          <button key={r.site} type="button" className="web-result" onClick={() => onOpenSite(r.site)}>
            <span className="web-result-url">{r.url}</span>
            <b>{r.title}</b>
            <p>{r.snippet}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

export function SafariApp() {
  const { toast } = useOS();
  const [history, setHistory] = useState<Page[]>([{ type: 'start' }]);
  const [index, setIndex] = useState(0);
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const loadTimer = useRef<number | undefined>(undefined);
  const current = history[index];

  useEffect(() => {
    setAddress(addressFor(current));
  }, [current]);

  useEffect(() => () => window.clearTimeout(loadTimer.current), []);

  const simulateLoad = () => {
    setLoading(true);
    window.clearTimeout(loadTimer.current);
    loadTimer.current = window.setTimeout(() => setLoading(false), 420);
  };

  const navigate = (p: Page) => {
    setHistory((h) => [...h.slice(0, index + 1), p]);
    setIndex(index + 1);
    simulateLoad();
  };

  const back = () => {
    if (index > 0) {
      setIndex(index - 1);
      simulateLoad();
    }
  };

  const forward = () => {
    if (index < history.length - 1) {
      setIndex(index + 1);
      simulateLoad();
    }
  };

  const go = (e: FormEvent) => {
    e.preventDefault();
    const raw = address.trim();
    if (!raw) return;
    const q = raw.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
    const site = SITES.find((s) => q === s.domain || q === s.id || q === s.name.toLowerCase());
    if (site) {
      navigate({ type: 'site', id: site.id });
      return;
    }
    if (q === 'ipados' || q === 'wiki') {
      navigate({ type: 'site', id: 'wikipedia' });
      return;
    }
    navigate({ type: 'search', query: raw.replace(/^https?:\/\//, '').replace(/^www\./, '') });
  };

  return (
    <div className="safari-app">
      <div className="safari-toolbar">
        <button type="button" className="safari-nav" disabled={index === 0} onClick={back} aria-label="Back" title="Back">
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
          {current.type === 'site' ? <LockIcon size={13} /> : <SearchIcon size={14} />}
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Search or enter website name"
            aria-label="Address and search"
          />
          {loading && <span className="safari-spinner" aria-hidden="true" />}
        </form>
        <button
          type="button"
          className="safari-nav"
          onClick={simulateLoad}
          aria-label="Reload"
          title="Reload"
        >
          <ReloadIcon size={18} />
        </button>
        <button
          type="button"
          className="safari-nav"
          onClick={() => toast('Sharing is not available in this demo.')}
          aria-label="Share"
          title="Share"
        >
          <ShareIcon size={17} />
        </button>
      </div>
      {loading && <div className="safari-loading-bar" aria-hidden="true" />}

      <div className="safari-content">
        {current.type === 'start' && <StartPage onOpenSite={(id) => navigate({ type: 'site', id })} />}
        {current.type === 'site' && (
          <SitePage id={current.id} onOpenSite={(id) => navigate({ type: 'site', id })} />
        )}
        {current.type === 'search' && (
          <SearchResults query={current.query} onOpenSite={(id) => navigate({ type: 'site', id })} />
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useOS } from '../state';
import { Segmented } from '../components/ui';

interface StoreApp {
  id: string;
  name: string;
  tagline: string;
  category: string;
  rating: number;
  size: string;
  bg: string;
  letter: string;
}

const APPS: StoreApp[] = [
  { id: 'focus', name: 'Focus Flow', tagline: 'A calm timer for deep work', category: 'Productivity', rating: 4.8, size: '18 MB', bg: 'linear-gradient(160deg,#8b6cff,#3a1fb8)', letter: 'F' },
  { id: 'pixel', name: 'Pixel Paint', tagline: 'Draw with big, bright brushes', category: 'Creativity', rating: 4.7, size: '64 MB', bg: 'linear-gradient(160deg,#ff7ab8,#7c3aed)', letter: 'P' },
  { id: 'puzzle', name: 'Puzzle Pop', tagline: 'Match colors, clear the board', category: 'Games', rating: 4.6, size: '92 MB', bg: 'linear-gradient(160deg,#ffb347,#ff5e3a)', letter: 'P' },
  { id: 'trail', name: 'Trail Maps', tagline: 'Find quiet walks near you', category: 'Travel', rating: 4.5, size: '38 MB', bg: 'linear-gradient(160deg,#79e08e,#1f8f4d)', letter: 'T' },
  { id: 'brew', name: 'Brew Notes', tagline: 'Track your best coffee recipes', category: 'Food', rating: 4.9, size: '22 MB', bg: 'linear-gradient(160deg,#c58b5a,#6b3f22)', letter: 'B' },
  { id: 'star', name: 'Star Gaze', tagline: 'See tonight’s sky from anywhere', category: 'Education', rating: 4.8, size: '74 MB', bg: 'linear-gradient(160deg,#3b4fb8,#0c1033)', letter: 'S' },
  { id: 'word', name: 'Word Wave', tagline: 'A daily word puzzle', category: 'Games', rating: 4.4, size: '28 MB', bg: 'linear-gradient(160deg,#4fb8ff,#0a52c9)', letter: 'W' },
  { id: 'chef', name: 'Chef Timer', tagline: 'Simple timers for every dish', category: 'Food', rating: 4.6, size: '12 MB', bg: 'linear-gradient(160deg,#ff6b6b,#b81d2c)', letter: 'C' },
];

type Tab = 'today' | 'apps';

export function AppStoreApp() {
  const { toast } = useOS();
  const [tab, setTab] = useState<Tab>('today');
  const [installed, setInstalled] = useState<Record<string, boolean>>({});
  const featured = APPS[0];

  const get = (app: StoreApp) => {
    if (installed[app.id]) {
      toast(`${app.name} is a demo app and has no screen.`);
      return;
    }
    setInstalled((m) => ({ ...m, [app.id]: true }));
    toast(`${app.name} installed (demo)`);
  };

  const getButton = (app: StoreApp) => (
    <button
      type="button"
      className={`as-get ${installed[app.id] ? 'installed' : ''}`}
      onClick={() => get(app)}
    >
      {installed[app.id] ? 'OPEN' : 'GET'}
    </button>
  );

  const row = (app: StoreApp) => (
    <div key={app.id} className="as-row">
      <span className="as-tile small" style={{ background: app.bg }} aria-hidden="true">
        {app.letter}
      </span>
      <div className="as-row-text">
        <b>{app.name}</b>
        <small>{app.tagline}</small>
        <span>
          {app.category} · ★ {app.rating.toFixed(1)} · <span data-no-i18n>{app.size}</span>
        </span>
      </div>
      {getButton(app)}
    </div>
  );

  return (
    <div className="appstore-app">
      <div className="appstore-inner">
        <header className="as-head">
          <div>
            <h1>App Store</h1>
            <p>Demo storefront · no real downloads or payments</p>
          </div>
          <Segmented<Tab>
            className="as-tabs"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'today', label: 'Today' },
              { value: 'apps', label: 'Top Apps' },
            ]}
          />
        </header>

        {tab === 'today' ? (
          <>
            <section className="as-feature">
              <div className="as-feature-top">
                <span className="as-tile big" style={{ background: featured.bg }} aria-hidden="true">
                  {featured.letter}
                </span>
                <div className="as-feature-text">
                  <div className="as-kicker">App of the Day</div>
                  <h2>{featured.name}</h2>
                  <p>{featured.tagline}</p>
                </div>
                {getButton(featured)}
              </div>
              <p className="as-feature-body">
                Focus Flow helps you plan a block of quiet work, start a timer, and see where the day
                went. A made-up app for this demo storefront.
              </p>
              <div className="as-feature-meta">
                <span>Productivity</span>
                <span>★ {featured.rating.toFixed(1)}</span>
                <span data-no-i18n>{featured.size}</span>
                <span>Age 4+</span>
              </div>
            </section>

            <h2 className="as-section-title">Editors’ Choice</h2>
            <div className="as-list">{APPS.slice(1, 5).map(row)}</div>
          </>
        ) : (
          <>
            <h2 className="as-section-title">Top Free Apps</h2>
            <div className="as-list">{APPS.map(row)}</div>
          </>
        )}
      </div>
    </div>
  );
}

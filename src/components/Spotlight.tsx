import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useOS } from '../state';
import { APP_LIST, SETTINGS_INDEX } from '../apps/meta';
import { AppIcon } from './AppIcon';
import { SearchIcon } from '../icons';

function SpotGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="spot-group">
      <div className="spot-group-title">{title}</div>
      {children}
    </div>
  );
}

export function Spotlight() {
  const { state, spotlightOpen, closeSpotlight, openApp } = useOS();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (spotlightOpen) {
      setQuery('');
      const t = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(t);
    }
  }, [spotlightOpen]);

  useEffect(() => {
    if (!spotlightOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSpotlight();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [spotlightOpen, closeSpotlight]);

  if (!spotlightOpen) return null;

  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const raw = query.trim().toLowerCase();
  const q = norm(raw);
  const apps = q
    ? APP_LIST.filter((a) => norm(a.name).includes(q) || norm(a.keywords).includes(q))
    : [];
  const notes = q
    ? state.notes
        .filter((n) => norm(n.title).includes(q) || norm(n.body).includes(q))
        .slice(0, 3)
    : [];
  const settings = q
    ? SETTINGS_INDEX.filter((s) => norm(s.title).includes(q) || norm(s.keywords).includes(q)).slice(0, 3)
    : [];
  const events = q
    ? state.events.filter((e) => norm(e.title).includes(q)).slice(0, 3)
    : [];
  const hasResults = apps.length + notes.length + settings.length + events.length > 0;

  const openFirst = () => {
    if (apps[0]) {
      openApp(apps[0].id);
    } else if (notes[0]) {
      openApp('notes', notes[0].id);
    } else if (settings[0]) {
      openApp('settings', settings[0].pane);
    } else if (events[0]) {
      openApp('calendar');
    }
  };

  return (
    <div
      className="spotlight-layer"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) closeSpotlight();
      }}
    >
      <div className="spotlight-panel" role="dialog" aria-label="Search">
        <div className="spotlight-search">
          <SearchIcon size={20} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps, notes, events, and settings"
            aria-label="Search"
            onKeyDown={(e) => {
              if (e.key === 'Enter') openFirst();
            }}
          />
          <button type="button" className="spotlight-cancel" onClick={closeSpotlight}>
            Cancel
          </button>
        </div>

        {!q && (
          <div className="spotlight-hint">
            Type to search. Try "notes", "Wi-Fi", "wallpaper", or "calculator".
          </div>
        )}

        {q && (
          <div className="spotlight-results">
            {!hasResults && (
              <div className="spotlight-empty">
                No Results for “<span data-no-i18n>{query.trim()}</span>”
              </div>
            )}

            {apps.length > 0 && (
              <SpotGroup title="Applications">
                {apps.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className="spot-row"
                    onClick={() => {
                      closeSpotlight();
                      openApp(a.id);
                    }}
                  >
                    <AppIcon id={a.id} size={38} />
                    <span>{a.name}</span>
                    <small>Application</small>
                  </button>
                ))}
              </SpotGroup>
            )}

            {notes.length > 0 && (
              <SpotGroup title="Notes">
                {notes.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    className="spot-row"
                    onClick={() => {
                      closeSpotlight();
                      openApp('notes', n.id);
                    }}
                  >
                    <span className="spot-glyph">
                      <AppIcon id="notes" size={38} />
                    </span>
                    <span>
                      {n.title ? <span data-no-i18n>{n.title}</span> : 'New Note'}
                      <small className="spot-sub" data-no-i18n>
                        {n.body.slice(0, 60)}
                      </small>
                    </span>
                  </button>
                ))}
              </SpotGroup>
            )}

            {settings.length > 0 && (
              <SpotGroup title="Settings">
                {settings.map((s) => (
                  <button
                    key={s.pane}
                    type="button"
                    className="spot-row"
                    onClick={() => {
                      closeSpotlight();
                      openApp('settings', s.pane);
                    }}
                  >
                    <span className="spot-glyph">
                      <AppIcon id="settings" size={38} />
                    </span>
                    <span>{s.title}</span>
                    <small>Settings</small>
                  </button>
                ))}
              </SpotGroup>
            )}

            {events.length > 0 && (
              <SpotGroup title="Calendar">
                {events.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    className="spot-row"
                    onClick={() => {
                      closeSpotlight();
                      openApp('calendar');
                    }}
                  >
                    <span className="spot-glyph">
                      <AppIcon id="calendar" size={38} />
                    </span>
                    <span data-no-i18n={/^ev-\d+$/.test(ev.id) ? undefined : ''}>{ev.title}</span>
                    <small>{ev.date}</small>
                  </button>
                ))}
              </SpotGroup>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

import { useState, type FormEvent } from 'react';
import { useOS } from '../state';
import { SearchIcon } from '../icons';

interface Place {
  id: string;
  name: string;
  detail: string;
  lat: number;
  lon: number;
  span: number;
}

const PLACES: Place[] = [
  { id: 'cupertino', name: 'Cupertino', detail: 'California, United States', lat: 37.323, lon: -122.0322, span: 0.045 },
  { id: 'sanfrancisco', name: 'San Francisco', detail: 'California, United States', lat: 37.7749, lon: -122.4194, span: 0.09 },
  { id: 'london', name: 'London', detail: 'United Kingdom', lat: 51.5072, lon: -0.1276, span: 0.18 },
  { id: 'paris', name: 'Paris', detail: 'France', lat: 48.8566, lon: 2.3522, span: 0.14 },
  { id: 'tokyo', name: 'Tokyo', detail: 'Japan', lat: 35.6762, lon: 139.6503, span: 0.16 },
  { id: 'newyork', name: 'New York', detail: 'New York, United States', lat: 40.7128, lon: -74.006, span: 0.14 },
  { id: 'sydney', name: 'Sydney', detail: 'Australia', lat: -33.8688, lon: 151.2093, span: 0.16 },
];

function embedUrl(lat: number, lon: number, span: number): string {
  const lonSpan = span;
  const latSpan = span / 1.6;
  const bbox = `${(lon - lonSpan).toFixed(4)},${(lat - latSpan).toFixed(4)},${(lon + lonSpan).toFixed(4)},${(lat + latSpan).toFixed(4)}`;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`;
}

function osmLink(lat: number, lon: number): string {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=13/${lat}/${lon}`;
}

export function MapsApp() {
  const { toast } = useOS();
  const [place, setPlace] = useState<Place>(PLACES[0]);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);

  const search = async (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q || searching) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`,
        { headers: { Accept: 'application/json' } },
      );
      if (!res.ok) throw new Error('Search failed');
      const data = (await res.json()) as Array<{
        lat: string;
        lon: string;
        display_name: string;
        boundingbox?: [string, string, string, string];
      }>;
      if (!Array.isArray(data) || data.length === 0) {
        toast('No place found for', `"${q}"`);
        return;
      }
      const r = data[0];
      const lat = parseFloat(r.lat);
      const lon = parseFloat(r.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error('Bad result');
      let span = 0.08;
      if (r.boundingbox && r.boundingbox.length === 4) {
        const dLat = Math.abs(parseFloat(r.boundingbox[1]) - parseFloat(r.boundingbox[0]));
        if (Number.isFinite(dLat) && dLat > 0) span = Math.min(25, Math.max(0.02, dLat * 2.4));
      }
      const parts = r.display_name.split(',').map((p) => p.trim());
      setPlace({
        id: 'search',
        name: parts[0] || q,
        detail: parts.slice(1, 3).join(', ') || 'Search result',
        lat,
        lon,
        span,
      });
      setQuery('');
    } catch {
      toast('Search failed. Check your connection, or pick a place below.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="maps-app">
      <aside className="maps-side">
        <header className="maps-head">
          <h1>Maps</h1>
        </header>
        <form className="maps-search" onSubmit={search}>
          <SearchIcon size={15} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for a place"
            aria-label="Search Maps"
          />
          {searching && <span className="safari-spinner" aria-hidden="true" />}
        </form>
        <div className="maps-side-title">Places</div>
        <div className="maps-places">
          {PLACES.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`maps-place ${p.id === place.id ? 'active' : ''}`}
              onClick={() => setPlace(p)}
            >
              <span className="maps-place-pin" aria-hidden="true" />
              <span className="maps-place-text">
                <b>{p.name}</b>
                <small>{p.detail}</small>
              </span>
            </button>
          ))}
        </div>
        <p className="maps-note">
          Real maps from OpenStreetMap. Search uses the OpenStreetMap search service.
        </p>
      </aside>

      <section className="maps-main">
        <header className="maps-bar">
          <div className="maps-bar-text">
            <b data-no-i18n={place.id === 'search' ? '' : undefined}>{place.name}</b>
            <span data-no-i18n={place.id === 'search' ? '' : undefined}>{place.detail}</span>
          </div>
          <a className="maps-open" href={osmLink(place.lat, place.lon)} target="_blank" rel="noopener noreferrer">
            OpenStreetMap.org
          </a>
        </header>
        <iframe
          key={`${place.lat}-${place.lon}-${place.span}`}
          className="maps-frame"
          data-no-i18n={place.id === 'search' ? '' : undefined}
          title={place.id === 'search' ? place.name : `Map of ${place.name}`}
          src={embedUrl(place.lat, place.lon, place.span)}
        />
        <div className="maps-foot">Map data © OpenStreetMap contributors</div>
      </section>
    </div>
  );
}

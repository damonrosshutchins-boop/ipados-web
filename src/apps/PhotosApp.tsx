import { useState } from 'react';
import { useOS } from '../state';
import { PhotoArt } from '../components/PhotoArt';
import { Segmented } from '../components/ui';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  XIcon,
} from '../icons';

type Tab = 'library' | 'favorites' | 'albums';

function formatPhotoDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function PhotosApp() {
  const { state, update } = useOS();
  const photos = state.photos;
  const [tab, setTab] = useState<Tab>('library');
  const [album, setAlbum] = useState<string | null>(null);
  const [viewerId, setViewerId] = useState<string | null>(null);

  const albums = [
    {
      name: 'Recents',
      cover: photos[0]?.style ?? 0,
      ids: photos.map((p) => p.id),
    },
    {
      name: 'Favorites',
      cover: photos.find((p) => p.favorite)?.style ?? 1,
      ids: photos.filter((p) => p.favorite).map((p) => p.id),
    },
    {
      name: 'Nature',
      cover: 5,
      ids: photos.filter((p) => [2, 3, 5, 7, 9, 10].includes(p.style)).map((p) => p.id),
    },
    {
      name: 'Sunsets',
      cover: 0,
      ids: photos.filter((p) => [0, 4, 7, 10, 11].includes(p.style)).map((p) => p.id),
    },
  ];

  const visible = album
    ? photos.filter((p) => albums.find((a) => a.name === album)?.ids.includes(p.id))
    : tab === 'favorites'
      ? photos.filter((p) => p.favorite)
      : photos;

  const viewerIndex = viewerId ? visible.findIndex((p) => p.id === viewerId) : -1;
  const viewer = viewerIndex >= 0 ? visible[viewerIndex] : null;

  const toggleFavorite = (id: string) => {
    update((s) => ({
      photos: s.photos.map((p) => (p.id === id ? { ...p, favorite: !p.favorite } : p)),
    }));
  };

  const stepViewer = (dir: 1 | -1) => {
    if (viewerIndex < 0 || visible.length === 0) return;
    const next = visible[(viewerIndex + dir + visible.length) % visible.length];
    setViewerId(next.id);
  };

  const switchTab = (t: Tab) => {
    setTab(t);
    setAlbum(null);
    setViewerId(null);
  };

  const title = album ?? (tab === 'favorites' ? 'Favorites' : 'Photos');

  return (
    <div className="photos-app">
      <header className="photos-head">
        <div className="photos-title-row">
          {album && (
            <button
              type="button"
              className="photos-back"
              onClick={() => {
                setAlbum(null);
                setViewerId(null);
              }}
              aria-label="Back to Albums"
            >
              <ChevronLeftIcon size={22} />
              <span>Albums</span>
            </button>
          )}
          <div>
            <h1>{title}</h1>
            <p>
              {visible.length} {visible.length === 1 ? 'item' : 'items'} · Generated artwork, no real photos
            </p>
          </div>
        </div>
        <Segmented<Tab>
          className="photos-tabs"
          options={[
            { value: 'library', label: 'Library' },
            { value: 'favorites', label: 'Favorites' },
            { value: 'albums', label: 'Albums' },
          ]}
          value={tab}
          onChange={switchTab}
        />
      </header>

      <div className="photos-scroll">
        {tab === 'albums' && !album ? (
          <div className="albums-grid">
            {albums.map((a) => (
              <button
                key={a.name}
                type="button"
                className="album-card"
                onClick={() => {
                  setAlbum(a.name);
                  setViewerId(null);
                }}
              >
                <div className="album-cover">
                  <PhotoArt style={a.cover} />
                </div>
                <div className="album-meta">
                  <b>{a.name}</b>
                  <span>
                    {a.ids.length} {a.ids.length === 1 ? 'item' : 'items'}
                  </span>
                </div>
              </button>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="photos-empty">
            <HeartIcon size={34} />
            <h2>No Favorites Yet</h2>
            <p>Open a photo and tap the heart to add it here.</p>
          </div>
        ) : (
          <div className="photo-grid">
            {visible.map((p) => (
              <button
                key={p.id}
                type="button"
                className="photo-thumb"
                onClick={() => setViewerId(p.id)}
                aria-label={`Open ${p.title}`}
                title={p.title}
              >
                <PhotoArt style={p.style} />
                {p.favorite && (
                  <span className="photo-thumb-heart">
                    <HeartIcon size={13} filled />
                  </span>
                )}
                <span className="photo-thumb-title">{p.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {viewer && (
        <div className="photo-viewer" role="dialog" aria-label={viewer.title}>
          <div className="photo-viewer-bar">
            <button
              type="button"
              className="photo-viewer-close"
              onClick={() => setViewerId(null)}
              aria-label="Close photo"
            >
              <XIcon size={20} />
            </button>
            <div className="photo-viewer-info">
              <b>{viewer.title}</b>
              <span>
                {formatPhotoDate(viewer.date)} · Generated artwork
              </span>
            </div>
            <button
              type="button"
              className={`photo-viewer-fav ${viewer.favorite ? 'active' : ''}`}
              onClick={() => toggleFavorite(viewer.id)}
              aria-label={viewer.favorite ? 'Remove from Favorites' : 'Add to Favorites'}
              aria-pressed={viewer.favorite}
            >
              <HeartIcon size={20} filled={viewer.favorite} />
            </button>
          </div>
          <div className="photo-viewer-stage">
            <button type="button" className="photo-viewer-nav prev" onClick={() => stepViewer(-1)} aria-label="Previous photo">
              <ChevronLeftIcon size={26} />
            </button>
            <div className="photo-viewer-art">
              <PhotoArt style={viewer.style} />
            </div>
            <button type="button" className="photo-viewer-nav next" onClick={() => stepViewer(1)} aria-label="Next photo">
              <ChevronRightIcon size={26} />
            </button>
          </div>
          <div className="photo-viewer-count">
            {viewerIndex + 1} of {visible.length}
          </div>
        </div>
      )}
    </div>
  );
}

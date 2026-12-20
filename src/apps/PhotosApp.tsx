import { useState } from 'react';
import { useOS } from '../state';
import { PhotoArt } from '../components/PhotoArt';
import { Segmented } from '../components/ui';
import { getLocale } from '../i18n';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  TrashIcon,
  XIcon,
} from '../icons';
import type { Photo } from '../types';

type Tab = 'library' | 'favorites' | 'albums';

function formatPhotoDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12).toLocaleDateString(getLocale(), {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/** Show a camera photo, or generated artwork when there is no saved image. */
function PhotoMedia({ photo }: { photo: Photo }) {
  if (photo.src) return <img className="photo-img" src={photo.src} alt={photo.title} />;
  return <PhotoArt style={photo.style} />;
}

export function PhotosApp() {
  const { state, update, toast } = useOS();
  const photos = state.photos;
  const [tab, setTab] = useState<Tab>('library');
  const [album, setAlbum] = useState<string | null>(null);
  const [viewerId, setViewerId] = useState<string | null>(null);

  const isArt = (p: Photo) => !p.src;
  const albums = [
    {
      name: 'Recents',
      cover: photos[0] ?? null,
      fallback: 0,
      ids: photos.map((p) => p.id),
    },
    {
      name: 'Favorites',
      cover: photos.find((p) => p.favorite) ?? null,
      fallback: 1,
      ids: photos.filter((p) => p.favorite).map((p) => p.id),
    },
    {
      name: 'Nature',
      cover: photos.find((p) => isArt(p) && p.style === 5) ?? null,
      fallback: 5,
      ids: photos
        .filter((p) => isArt(p) && [2, 3, 5, 7, 9, 10].includes(p.style))
        .map((p) => p.id),
    },
    {
      name: 'Sunsets',
      cover: photos.find((p) => isArt(p) && p.style === 0) ?? null,
      fallback: 0,
      ids: photos
        .filter((p) => isArt(p) && [0, 4, 7, 10, 11].includes(p.style))
        .map((p) => p.id),
    },
  ];

  const visible = album
    ? photos.filter((p) => albums.find((a) => a.name === album)?.ids.includes(p.id))
    : tab === 'favorites'
      ? photos.filter((p) => p.favorite)
      : photos;

  const viewerIndex = viewerId ? visible.findIndex((p) => p.id === viewerId) : -1;
  const viewer = viewerIndex >= 0 ? visible[viewerIndex] : null;
  const camInView = visible.filter((p) => p.src).length;

  const toggleFavorite = (id: string) => {
    update((s) => ({
      photos: s.photos.map((p) => (p.id === id ? { ...p, favorite: !p.favorite } : p)),
    }));
  };

  const deletePhoto = (id: string) => {
    update((s) => ({ photos: s.photos.filter((p) => p.id !== id) }));
    setViewerId(null);
    toast('Photo deleted');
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
              {`${visible.length} ${visible.length === 1 ? 'item' : 'items'}`}
              {' · '}
              {camInView > 0 ? `${camInView} from Camera` : 'Generated artwork'}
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
                  {a.cover ? <PhotoMedia photo={a.cover} /> : <PhotoArt style={a.fallback} />}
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
                <PhotoMedia photo={p} />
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
                {formatPhotoDate(viewer.date)} · {viewer.src ? 'Taken with Camera' : 'Generated artwork'}
              </span>
            </div>
            {viewer.src && (
              <button
                type="button"
                className="photo-viewer-del"
                onClick={() => deletePhoto(viewer.id)}
                aria-label="Delete photo"
                title="Delete photo"
              >
                <TrashIcon size={18} />
              </button>
            )}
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
              <PhotoMedia photo={viewer} />
            </div>
            <button type="button" className="photo-viewer-nav next" onClick={() => stepViewer(1)} aria-label="Next photo">
              <ChevronRightIcon size={26} />
            </button>
          </div>
          <div className="photo-viewer-count">
            {`Photo ${viewerIndex + 1} of ${visible.length}`}
          </div>
        </div>
      )}
    </div>
  );
}

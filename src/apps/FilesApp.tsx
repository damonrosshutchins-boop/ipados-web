import { useState } from 'react';
import { PhotoArt } from '../components/PhotoArt';
import { ChevronLeftIcon, XIcon } from '../icons';

type Kind = 'folder' | 'text' | 'pdf' | 'image';

interface Entry {
  id: string;
  parent: string;
  name: string;
  kind: Kind;
  size: string;
  date: string;
  body?: string;
  art?: number;
}

const LOCATIONS: Array<{ id: string; name: string }> = [
  { id: 'recents', name: 'Recents' },
  { id: 'icloud', name: 'iCloud Drive' },
  { id: 'ipad', name: 'On My iPad' },
];

const ENTRIES: Entry[] = [
  /* iCloud Drive folders */
  { id: 'f-documents', parent: 'icloud', name: 'Documents', kind: 'folder', size: '--', date: 'Today' },
  { id: 'f-projects', parent: 'icloud', name: 'Projects', kind: 'folder', size: '--', date: 'Yesterday' },
  { id: 'f-photos', parent: 'icloud', name: 'Photos', kind: 'folder', size: '--', date: 'Dec 12' },
  /* On My iPad folders */
  { id: 'f-notes', parent: 'ipad', name: 'Notes', kind: 'folder', size: '--', date: 'Today' },
  { id: 'f-downloads', parent: 'ipad', name: 'Downloads', kind: 'folder', size: '--', date: 'Today' },
  /* Recents */
  {
    id: 'r1',
    parent: 'recents',
    name: 'Welcome.txt',
    kind: 'text',
    size: '1 KB',
    date: 'Today',
    body: 'Welcome to Files.\n\nThis is a simple demo file browser. Open folders, read text files, and look at pictures.\n\nAll files here are sample data.',
  },
  { id: 'r2', parent: 'recents', name: 'Garden Sketch.png', kind: 'image', size: '248 KB', date: 'Yesterday', art: 8 },
  {
    id: 'r3',
    parent: 'recents',
    name: 'Project Plan.pdf',
    kind: 'pdf',
    size: '96 KB',
    date: 'Yesterday',
    body: 'Project Plan\n\n1. Sketch the layout.\n2. Build the screens.\n3. Test on a tablet.\n4. Share with the team.',
  },
  /* Documents */
  {
    id: 'd1',
    parent: 'f-documents',
    name: 'Recipe Ideas.txt',
    kind: 'text',
    size: '2 KB',
    date: 'Dec 15',
    body: 'Recipe Ideas\n\n- Lemon pasta with peas\n- Roast tomato soup\n- Overnight oats with berries\n- Vegetable curry with rice',
  },
  {
    id: 'd2',
    parent: 'f-documents',
    name: 'Reading List.pdf',
    kind: 'pdf',
    size: '64 KB',
    date: 'Dec 10',
    body: 'Reading List\n\nThe Design of Everyday Things\nThinking in Systems\nThe Pragmatic Programmer',
  },
  /* Projects */
  {
    id: 'p1',
    parent: 'f-projects',
    name: 'ipados-notes.txt',
    kind: 'text',
    size: '3 KB',
    date: 'Yesterday',
    body: 'iPadOS demo notes\n\n- Setup Assistant has 8 steps.\n- Split View opens from the ••• menu.\n- Safari loads real web pages.',
  },
  /* Photos folder */
  { id: 'ph1', parent: 'f-photos', name: 'Sunset.png', kind: 'image', size: '312 KB', date: 'Dec 12', art: 0 },
  { id: 'ph2', parent: 'f-photos', name: 'Mountain.png', kind: 'image', size: '286 KB', date: 'Dec 12', art: 2 },
  { id: 'ph3', parent: 'f-photos', name: 'Lake.png', kind: 'image', size: '274 KB', date: 'Dec 11', art: 7 },
  /* Notes folder */
  {
    id: 'n1',
    parent: 'f-notes',
    name: 'Ideas.txt',
    kind: 'text',
    size: '1 KB',
    date: 'Today',
    body: 'Ideas\n\n- A weather widget for the lock screen\n- Shared shopping list in Reminders\n- More colors for Freeform pens',
  },
  /* Downloads */
  {
    id: 'dl1',
    parent: 'f-downloads',
    name: 'Tablet Manual.pdf',
    kind: 'pdf',
    size: '184 KB',
    date: 'Today',
    body: 'Tablet Manual (demo)\n\n1. Press the side button to wake the iPad.\n2. Swipe up on the lock screen to unlock.\n3. Swipe up from the bottom to go Home.\n4. Tap ••• in an app for Split View.',
  },
];

function KindGlyph({ kind }: { kind: Kind }) {
  if (kind === 'folder') {
    return (
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h7l2.5 2.5h11.5A2.5 2.5 0 0 1 29 11v13a2.5 2.5 0 0 1-2.5 2.5h-21A2.5 2.5 0 0 1 3 24V8.5z" fill="#4aa8ff" />
        <path d="M3 12h26v11.5A2.5 2.5 0 0 1 26.5 26h-21A2.5 2.5 0 0 1 3 23.5V12z" fill="#0a7cff" />
      </svg>
    );
  }
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
      <rect x="6" y="3" width="20" height="26" rx="3.5" fill={kind === 'image' ? '#e9d5ff' : kind === 'pdf' ? '#ffe0de' : '#e5e5ea'} />
      <path d="M22 3v6a2 2 0 0 1-2 2h-6" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="1.2" />
      {kind === 'text' && (
        <g stroke="#8e8e93" strokeWidth="1.6" strokeLinecap="round">
          <line x1="10" y1="13" x2="22" y2="13" />
          <line x1="10" y1="17" x2="22" y2="17" />
          <line x1="10" y1="21" x2="18" y2="21" />
        </g>
      )}
      {kind === 'pdf' && (
        <text x="16" y="21" textAnchor="middle" fontSize="8" fontWeight="700" fill="#ff3b30">
          PDF
        </text>
      )}
      {kind === 'image' && (
        <g>
          <circle cx="13" cy="13" r="2.4" fill="#af52de" />
          <path d="M9 23l5-6 4 4 3-3.5 3 5.5z" fill="#7e3ff2" />
        </g>
      )}
    </svg>
  );
}

export function FilesApp() {
  const [location, setLocation] = useState('recents');
  const [folderId, setFolderId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const currentParent = folderId ?? location;
  const items = ENTRIES.filter((e) => e.parent === currentParent);
  const selected = ENTRIES.find((e) => e.id === selectedId && e.kind !== 'folder') ?? null;
  const folder = ENTRIES.find((e) => e.id === folderId && e.kind === 'folder') ?? null;
  const locName = LOCATIONS.find((l) => l.id === location)?.name ?? 'Files';
  const title = folder ? folder.name : locName;

  const openLocation = (id: string) => {
    setLocation(id);
    setFolderId(null);
    setSelectedId(null);
  };

  const goBack = () => {
    if (folder && folder.parent !== 'icloud' && folder.parent !== 'ipad' && folder.parent !== 'recents') {
      /* deeper nesting would go to the parent folder; all demo folders are one level deep */
      setFolderId(null);
    }
    setFolderId(null);
    setSelectedId(null);
  };

  const openEntry = (entry: Entry) => {
    if (entry.kind === 'folder') {
      setFolderId(entry.id);
      setSelectedId(null);
    } else {
      setSelectedId(entry.id);
    }
  };

  return (
    <div className="files-app">
      <aside className="files-side">
        <h1>Files</h1>
        <div className="files-side-title">Locations</div>
        <div className="files-locations">
          {LOCATIONS.map((l) => (
            <button
              key={l.id}
              type="button"
              className={`files-location ${location === l.id && !folder ? 'active' : ''}`}
              onClick={() => openLocation(l.id)}
            >
              <KindGlyph kind={l.id === 'recents' ? 'text' : 'folder'} />
              <span>{l.name}</span>
            </button>
          ))}
        </div>
        <p className="files-note">Demo files. Changes are not saved.</p>
      </aside>

      <section className="files-main">
        <header className="files-head">
          {folder ? (
            <button type="button" className="files-back" onClick={goBack}>
              <ChevronLeftIcon size={18} />
              <span>{locName}</span>
            </button>
          ) : (
            <span className="files-crumb">{locName}</span>
          )}
          <h2>{title}</h2>
          <span className="files-count">
            {items.length} item{items.length === 1 ? '' : 's'}
          </span>
        </header>

        <div className="files-body">
          <div className="files-list">
            <div className="files-cols">
              <span>Name</span>
              <span>Size</span>
              <span>Date Modified</span>
            </div>
            {items.length === 0 && <div className="files-empty">This folder is empty.</div>}
            {items.map((e) => (
              <button
                key={e.id}
                type="button"
                className={`files-row ${e.id === selectedId ? 'active' : ''}`}
                onClick={() => openEntry(e)}
              >
                <span className="files-icon">
                  <KindGlyph kind={e.kind} />
                </span>
                <span className="files-name">{e.name}</span>
                <span className="files-size">{e.size}</span>
                <span className="files-date">{e.date}</span>
              </button>
            ))}
          </div>

          {selected && (
            <aside className="files-preview">
              <div className="files-preview-head">
                <b>{selected.name}</b>
                <button
                  type="button"
                  className="files-preview-close"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close preview"
                >
                  <XIcon size={14} />
                </button>
              </div>
              <div className="files-preview-meta">
                {selected.kind.toUpperCase()} · {selected.size} · {selected.date}
              </div>
              {selected.kind === 'image' && selected.art !== undefined ? (
                <div className="files-preview-art">
                  <PhotoArt style={selected.art} />
                </div>
              ) : (
                <div className="files-preview-text">
                  {(selected.body ?? '').split('\n').map((p, i) => (
                    <p key={i}>{p || '\u00A0'}</p>
                  ))}
                </div>
              )}
            </aside>
          )}
        </div>
      </section>
    </div>
  );
}

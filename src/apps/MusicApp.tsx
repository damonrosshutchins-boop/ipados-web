import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useOS } from '../state';
import { formatLibraryDate } from '../i18n/dates';
import {
  BellIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ExpandIcon,
  MicIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  ShuffleIcon,
  VolumeIcon,
  VolumeMuteIcon,
  XIcon,
} from '../icons';

/* The layout and sample data are ported from the fan-made SpotifyClone project
   (github.com/shubhamsinghshubham777/SpotifyClone). No audio plays in this demo. */

const asset = (name: string) => `${import.meta.env.BASE_URL}music/${name}`;

type GlyphProps = { size?: number };

function Glyph({
  size = 16,
  children,
  viewBox = '0 0 24 24',
}: {
  size?: number;
  children: ReactNode;
  viewBox?: string;
}) {
  return (
    <svg width={size} height={size} viewBox={viewBox} fill="currentColor" aria-hidden="true">
      {children}
    </svg>
  );
}

const HomeGlyph = ({ size = 24, filled }: GlyphProps & { filled: boolean }) =>
  filled ? (
    <Glyph size={size}>
      <path d="M12 3 2.5 10.5V21h6.8v-6h5.4v6h6.8V10.5L12 3Z" />
    </Glyph>
  ) : (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3.6 3.5 10.4V20.5h5.8v-6h5.4v6h5.8V10.4L12 3.6Z" />
    </svg>
  );

const BrowseGlyph = ({ size = 24 }: GlyphProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M3 8.5h18" />
    <circle cx="12" cy="14" r="2.4" />
    <path d="M8 6.3h.01M10.6 6.3h.01" />
  </svg>
);

const DownloadGlyph = ({ size = 16 }: GlyphProps) => (
  <Glyph size={size}>
    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16Zm.9 2.6v5l1.7-1.7 1.3 1.3-4 4-4-4 1.3-1.3 1.7 1.7v-5h2Z" />
  </Glyph>
);

const LibraryGlyph = ({ size = 24 }: GlyphProps) => (
  <Glyph size={size}>
    <path d="M3.5 4h2.2v16H3.5zM8.2 4h2.2v16H8.2zM12.6 4.9l2.1-.6 4.9 15.2-2.1.6z" />
  </Glyph>
);

const RecentsGlyph = ({ size = 16 }: GlyphProps) => (
  <Glyph size={size}>
    <path d="M3 5h18v2H3zM3 11h12v2H3zM3 17h8v2H3zM17 11l4 3-4 3v-6Z" />
  </Glyph>
);

const PlayGlyph = ({ size = 16 }: GlyphProps) => (
  <Glyph size={size}>
    <path d="M8 5v14l11-7z" />
  </Glyph>
);

const PauseGlyph = ({ size = 16 }: GlyphProps) => (
  <Glyph size={size}>
    <path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z" />
  </Glyph>
);

const PrevGlyph = ({ size = 16 }: GlyphProps) => (
  <Glyph size={size}>
    <path d="M6 5h2v14H6zM18.5 5v14L8.5 12z" />
  </Glyph>
);

const NextGlyph = ({ size = 16 }: GlyphProps) => (
  <Glyph size={size}>
    <path d="M16 5h2v14h-2zM5.5 5v14l10-7z" />
  </Glyph>
);

const RepeatGlyph = ({ size = 16, one = false }: GlyphProps & { one?: boolean }) => (
  <Glyph size={size}>
    <path d="M7 5h10a4 4 0 0 1 4 4v1h-2V9a2 2 0 0 0-2-2H7v2.5L3 6.5 7 3.5V5Zm10 14H7a4 4 0 0 1-4-4v-1h2v1a2 2 0 0 0 2 2h10v-2.5l4 3-4 3V19Z" />
    {one && <path d="M11.4 9.3h1.8V15h-2v-4.2h-1.3V9.3h1.5Z" />}
  </Glyph>
);

const NowPlayingGlyph = ({ size = 16 }: GlyphProps) => (
  <Glyph size={size}>
    <path d="M5.5 3h13A2.5 2.5 0 0 1 21 5.5v10a2.5 2.5 0 0 1-2.5 2.5H14l1.8 2.4-1.6 1.2L12 18.5l-2.2 3.1-1.6-1.2L10 18H5.5A2.5 2.5 0 0 1 3 15.5v-10A2.5 2.5 0 0 1 5.5 3Zm0 2a.5.5 0 0 0-.5.5v10a.5.5 0 0 0 .5.5h13a.5.5 0 0 0 .5-.5v-10a.5.5 0 0 0-.5-.5h-13Zm5.2 2.6 5.2 3.4-5.2 3.4V7.6Z" />
  </Glyph>
);

const QueueGlyph = ({ size = 16 }: GlyphProps) => (
  <Glyph size={size}>
    <path d="M3 5h18v2H3zM3 11h12v2H3zM3 17h9v2H3zM17.5 10.5 22 13.5l-4.5 3v-6Z" />
  </Glyph>
);

const DeviceGlyph = ({ size = 16 }: GlyphProps) => (
  <Glyph size={size}>
    <path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-6v2h3v2H7v-2h3v-2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 2v9h16V6H4Z" />
  </Glyph>
);

const MiniGlyph = ({ size = 16 }: GlyphProps) => (
  <Glyph size={size}>
    <path
      fillRule="evenodd"
      d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm1 2v10h14V7H5Zm6 5h6v4h-6v-4Z"
    />
  </Glyph>
);

const InstagramGlyph = ({ size = 16 }: GlyphProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    aria-hidden="true"
  >
    <rect x="1.6" y="1.6" width="12.8" height="12.8" rx="3.6" />
    <circle cx="8" cy="8" r="3" />
    <circle cx="11.7" cy="4.3" r="0.7" fill="currentColor" stroke="none" />
  </svg>
);

const TwitterGlyph = ({ size = 16 }: GlyphProps) => (
  <Glyph size={size} viewBox="0 0 16 16">
    <path d="M1.5 1.5h3.3l2.9 4 3.4-4h2.2L9.1 6.9l4.6 7.6h-3.3L7.3 10l-3.7 4.5H1.4l4.8-5.9-4.7-7.1Zm2.3 1.3 7 10.4h1L4.8 2.8h-1Z" />
  </Glyph>
);

const FacebookGlyph = ({ size = 16 }: GlyphProps) => (
  <Glyph size={size} viewBox="0 0 16 16">
    <path d="M16 8a8 8 0 1 0-9.25 7.9v-5.59H4.72V8H6.75V6.24c0-2 1.19-3.11 3.02-3.11.88 0 1.79.15 1.79.15V5.25h-1.01c-.99 0-1.3.62-1.3 1.25V8h2.22l-.36 2.31H9.25v5.59A8 8 0 0 0 16 8Z" />
  </Glyph>
);

const SpotifyLogo = () => (
  <img src={asset('spotify-logo.svg')} alt="" draggable={false} />
);

/* ---------- Data ---------- */

interface QuickLink {
  title: string;
  caption: string;
  image: string;
  duration: number;
}

const QUICK_LINKS: QuickLink[] = [
  { title: 'The PropheC Radio', caption: 'The PropheC', image: 'quick-01.webp', duration: 192 },
  { title: 'New Music Hindi', caption: 'Fresh Hindi hits', image: 'quick-02.webp', duration: 188 },
  { title: 'Arijit Singh Radio', caption: 'Arijit Singh', image: 'quick-03.webp', duration: 205 },
  { title: 'Daily Mix 5', caption: 'Daily Mix', image: 'quick-04.webp', duration: 176 },
  { title: 'Emraan Hashmi 2003 to 2020', caption: 'Emraan Hashmi hits', image: 'quick-05.webp', duration: 214 },
  { title: 'This Is Sanam', caption: 'Sanam', image: 'quick-06.webp', duration: 181 },
  { title: 'Happy Vibes', caption: 'Feel-good mix', image: 'quick-07.webp', duration: 169 },
  { title: 'Daily Mix 6', caption: 'Daily Mix', image: 'quick-08.webp', duration: 197 },
];

const GLOW_COLORS = ['#3b5c56', '#3b4650', '#461610', '#301a17', '#4f5e2b', '#561b26', '#202020', '#614c3d'];

interface CategoryRow {
  title: string;
  captions: string[];
  fallback: string;
  titles?: Array<string | null>;
  fallbackTitle?: string;
}

const CATEGORY_ROWS: CategoryRow[] = [
  {
    title: 'Made For You',
    captions: [
      'Pritam, Shankar-Ehsaan-Loy, Vishal Shekhar',
      'Manavgeet Gill, Diljit Dosanjh, Akhil, and more',
      'Garciia, Luna Novina, Deep Vibrations and more',
      'Adnan Sami, Ghulam Ali, Shankar-Ehsaan-Loy and more',
      'Olivia Line, Ageena, Aksel Møller and more',
      'Your weekly mixtape of fresh music',
    ],
    fallback: 'Catch all the latest music from artists',
  },
  {
    title: 'Your top mixes',
    captions: [
      'Pritam, Abhijeet and Yusuf Mohammed',
      'Darshan Raval, Vishal Mishra, Adnan Sami',
      'AKASA, David Guetta and more',
      'Sachin-Jigar, Salim-Sulaiman, Benny Dayal',
      'Sia, Ava Max, Shakira and more',
      'Faris Shafi, David Guetta, Wajid and more',
    ],
    fallback: 'Vishal-Shekhar, Pritam, Salim-Sulaiman',
  },
  {
    title: 'Recently played',
    captions: [
      'Pritam, Shankar-Ehsaan-Loy, Vishal Shekhar',
      'AKASA, David Guetta and more',
      'With Tegi Pannu, Harnoor, AP Dhillon and more',
      "Groove with the tribe because 'Naina da kehna'",
      'Aditi Rikhari, Wajid and Vishal Mishra',
      'With Atif Aslam, Vishal-Shekhar, and more',
    ],
    fallback: 'This is Sanam. The essential tracks, all here.',
    titles: [
      'Daily Mix 1',
      'Dance/Electronic Mix',
      'The PropheC Radio',
      'New Music Hindi',
      'Shreya Ghoshal Mix',
      'Arijit Singh Radio',
    ],
    fallbackTitle: 'This Is Sanam',
  },
  {
    title: 'Recommended Stations',
    captions: [
      'With Karan Aujla, Shubh, Sidhu Moosewala',
      'With Uttam Singh, Lata Mangeshkar, and more',
      'With Pritam, Mohit Chauhan, Vishal-Shekhar',
      'With Mustafa Zahid, Atif Aslam, Vishal-Shekhar',
      'With Darshan Raval, Sachet Tandon, Atif Aslam',
      'With Pritam, Sachin-Jigar, Mohit Chauhan',
    ],
    fallback: 'With Darshan Raval, Ankit Tiwari, Vishal Mishra',
  },
  {
    title: 'Jump back in',
    captions: [
      '2003 to 2020 emraan hashmi hits',
      "Fall in love with 00's Bollywood like never before",
      'Adnan Sami',
      'Hottest tracks from Coke Studio',
      'Artist',
      'Pritam',
    ],
    fallback: 'Artist',
    titles: ['Emraan Hashmi 2003 to 2020', null, 'Tera Chehra', null, 'Adnan Sami', 'Laal Singh Chadha'],
    fallbackTitle: 'Harsh Kargeti',
  },
  {
    title: 'Popular radio',
    captions: [
      'With A.R. Rahman, Vishal-Shekhar, Atif Aslam',
      'With Pritam, Mohit Chauhan, Armaan Malik',
      'With Harris Jayaraj, Anirudh...',
      'With Anuradha Paudwal, Asha Bhosale',
      'With A.R. Rahman, Swarnalatha,...',
      'With Shubh, Diljit Dosanjh, Sidhu Moosewala',
    ],
    fallback: 'With Badshah, Diljit Dosanjh, Guru Randhawa',
  },
  {
    title: '2024 India Wrapped',
    captions: [
      'The most streamed songs of 2024 in India',
      'The most streamed songs of 2024 in Hindi',
      'I-Pop tracks we loved the most in 2024',
      'The most streamed tracks of 2024 in Punjabi',
      'The most streamed tracks of 2024 in Telugu',
      'The most streamed tracks of 2024 in Tamil',
    ],
    fallback: 'The most streamed tracks of 2024 in Malayalam',
  },
  {
    title: "More like 00's Love Hits",
    captions: [
      "Bollywood songs that ruled hearts in 00's",
      'Soulful tunes for the heart that has love',
      'Celebrate the Queen of melodies Shreya Ghoshal',
      'Essential tracks of Emraan Hashmi, all in one playlist',
      'Essential tracks of Shah Rukh Khan, all in one playlist',
      "Bollywood's mesmerising ode to sufi",
    ],
    fallback: 'Essential tracks of Alia Bhatt all in one playlist',
  },
  {
    title: 'More of what you like',
    captions: [
      'Turn down the lights, these are the...',
      'Catch all the celebrations and dancing',
      'A perfect travel mix for your journey.',
      "Bollywood's mesmerising ode to sufi.",
      'Let these songs help you walk that extra mile',
      'Essential tracks of Alia Bhatt all in one playlist',
    ],
    fallback: 'Essential tracks of Shahid Kapoor all in one playlist',
  },
  {
    title: "Today's biggest hits",
    captions: [
      "Every track you're listening/should be listening to",
      'Hottest Hindi music that India is listening to',
      'Hottest tracks from your favourite I-Pop icons',
      'Catch the hottest Punjabi tracks. Cover Diljit Dosanjh.',
      'Catch all the top Haryanvi hits. Cover',
      'Ultimate 101 Punjabi Hits with Arjan Velly',
    ],
    fallback: "Our editor's picks for best Malayalam songs in 2024",
  },
];

interface LibraryItem {
  name: string;
  type: 'Playlist' | 'Artist' | 'Album' | 'Podcast';
  source: string | null;
  pinned?: boolean;
  dateAdded: string | null;
  datePlayed: string | null;
}

const LIBRARY_ITEMS: LibraryItem[] = [
  { name: 'Liked Songs', type: 'Playlist', source: '42 songs', pinned: true, dateAdded: null, datePlayed: null },
  { name: 'New Music Hindi', type: 'Playlist', source: 'Spotify', dateAdded: '11 May 2019', datePlayed: '3 weeks ago' },
  { name: 'Adnan Sami', type: 'Artist', source: null, dateAdded: '18 Oct 2024', datePlayed: '18 Oct 2024' },
  { name: '2000s Mix', type: 'Playlist', source: 'Spotify', dateAdded: '8 Jun 2024', datePlayed: '15 Sept 2024' },
  { name: '2010s Mix', type: 'Playlist', source: 'Spotify', dateAdded: '8 Jun 2024', datePlayed: null },
  { name: 'Vishal Mishra', type: 'Artist', source: null, dateAdded: '24 Mar 2024', datePlayed: null },
  { name: 'Pop Mix', type: 'Playlist', source: 'Spotify', dateAdded: '22 Jun 2022', datePlayed: null },
  { name: 'This Is Amit Trivedi', type: 'Playlist', source: 'Spotify', dateAdded: '8 May 2021', datePlayed: null },
  { name: 'Punjabi Hits', type: 'Playlist', source: 'Demo listener', dateAdded: '23 Mar 2021', datePlayed: null },
  { name: 'Jacob Collier', type: 'Artist', source: null, dateAdded: '3 Jan 2021', datePlayed: null },
  { name: 'Bollywood Jazz', type: 'Playlist', source: 'Spotify', dateAdded: '1 Jan 2021', datePlayed: null },
  { name: 'P&B', type: 'Playlist', source: 'Spotify', dateAdded: '18 Dec 2020', datePlayed: null },
  { name: 'Amit Trivedi', type: 'Artist', source: null, dateAdded: '15 Nov 2020', datePlayed: null },
  { name: 'Pritam', type: 'Artist', source: null, dateAdded: '15 Nov 2020', datePlayed: null },
  { name: 'FrivolousFox ASMR', type: 'Artist', source: null, dateAdded: '20 Aug 2020', datePlayed: null },
  { name: 'Unheard Gems - Ghulam Ali', type: 'Playlist', source: 'Ghulam Ali', dateAdded: '7 Aug 2020', datePlayed: null },
  { name: 'G.O.A.T.', type: 'Album', source: 'Diljit Dosanjh', dateAdded: '1 Aug 2020', datePlayed: null },
  { name: 'The PropheC', type: 'Artist', source: null, dateAdded: '31 Jul 2020', datePlayed: null },
  { name: 'Diljit Dosanjh', type: 'Artist', source: null, dateAdded: '28 Jun 2020', datePlayed: null },
  { name: 'Punjabi Pyar', type: 'Playlist', source: 'Spotify', dateAdded: '3 Jun 2020', datePlayed: null },
  { name: 'The Ranveer Show', type: 'Podcast', source: 'BeerBiceps', dateAdded: '27 Apr 2020', datePlayed: null },
  { name: 'Armaan Malik', type: 'Artist', source: null, dateAdded: '10 Mar 2019', datePlayed: null },
  { name: 'Ankit Tiwari', type: 'Artist', source: null, dateAdded: '10 Mar 2019', datePlayed: null },
  { name: 'Arijit Singh', type: 'Artist', source: null, dateAdded: '10 Mar 2019', datePlayed: null },
];

const LIB_FILTERS: Array<{ label: string; type: LibraryItem['type'] }> = [
  { label: 'Playlists', type: 'Playlist' },
  { label: 'Artists', type: 'Artist' },
  { label: 'Albums', type: 'Album' },
  { label: 'Podcasts & Shows', type: 'Podcast' },
];

const MAIN_TABS = [
  { id: 'all', label: 'All' },
  { id: 'music', label: 'Music' },
  { id: 'podcasts', label: 'Podcasts' },
] as const;

type MainTab = (typeof MAIN_TABS)[number]['id'];

const FOOTER_COLUMNS: Array<{ title: string; links: string[] }> = [
  { title: 'Company', links: ['About', 'Jobs', 'For the Record'] },
  { title: 'Communities', links: ['For Artists', 'Developers', 'Advertising', 'Investors', 'Vendors'] },
  { title: 'Useful links', links: ['Support', 'Free Mobile App'] },
  { title: 'Spotify Plans', links: ['Premium Individual', 'Premium Duo', 'Premium Family', 'Premium Student', 'Spotify Free'] },
];

const LEGAL_LINKS = ['Legal', 'Safety & Privacy Center', 'Privacy Policy', 'Cookies', 'About Ads', 'Accessibility'];

interface Track {
  key: string;
  title: string;
  subtitle: string;
  image: string;
  duration: number;
}

const FEATURED_TRACK: Track = {
  key: 'featured',
  title: "I'm Good (Blue)",
  subtitle: 'David Guetta, Bebe Rexha',
  image: 'now-playing.webp',
  duration: 175,
};

const QUICK_TRACKS: Track[] = QUICK_LINKS.map((link, index) => ({
  key: `quick-${index}`,
  title: link.title,
  subtitle: link.caption,
  image: link.image,
  duration: link.duration,
}));

const TRACKS: Track[] = [FEATURED_TRACK, ...QUICK_TRACKS];

function libImage(index: number): string {
  return `library-${String(index + 1).padStart(2, '0')}.webp`;
}

function libSubtitle(item: LibraryItem): string {
  return `${item.type}${item.source ? ` • ${item.source}` : ''}`;
}

function libTrack(item: LibraryItem, index: number): Track {
  return {
    key: `lib-${index}`,
    title: item.name,
    subtitle: libSubtitle(item),
    image: libImage(index),
    duration: 162 + ((index * 13) % 58),
  };
}

interface CardData {
  key: string;
  image: string;
  caption: string;
  cardTitle: string | null;
  track: Track;
}

function buildCards(rowIndex: number): CardData[] {
  const row = CATEGORY_ROWS[rowIndex];
  return Array.from({ length: 15 }, (_, i) => {
    const caption = i < 6 ? row.captions[i] : row.fallback;
    const cardTitle = row.titles ? (i < 6 ? row.titles[i] : (row.fallbackTitle ?? null)) : null;
    const image = `playlist-${String(((rowIndex * 11 + i * 3) % 40) + 1).padStart(2, '0')}.webp`;
    const title = cardTitle ?? row.title;
    return {
      key: `card-${rowIndex}-${i}`,
      image,
      caption,
      cardTitle,
      track: {
        key: `card-${rowIndex}-${i}`,
        title,
        subtitle: caption,
        image,
        duration: 168 + ((rowIndex * 17 + i * 11) % 58),
      },
    };
  });
}

function fmt(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/* ---------- Rows and cards ---------- */

function PlaylistRow({
  title,
  cards,
  nowPlaying,
  playing,
  onPlayTrack,
}: {
  title: string;
  cards: CardData[];
  nowPlaying: Track;
  playing: boolean;
  onPlayTrack: (track: Track) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [edges, setEdges] = useState({ left: false, right: false });
  const trackRef = useRef<HTMLDivElement>(null);

  const updateEdges = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const left = el.scrollLeft > 2;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
    setEdges((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  useEffect(() => {
    updateEdges();
    const el = trackRef.current;
    if (!el) return;
    const observer = new ResizeObserver(updateEdges);
    observer.observe(el);
    return () => observer.disconnect();
  }, [updateEdges, expanded, cards.length]);

  const scrollRow = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(220, el.clientWidth * 0.85), behavior: 'smooth' });
  };

  return (
    <section className={`music-row-wrap${expanded ? ' is-expanded' : ''}`} aria-label={title}>
      <div className="music-section-head">
        <h2>{title}</h2>
        <button
          type="button"
          className="music-showall"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-label={expanded ? `Show fewer items in ${title}` : `Show all items in ${title}`}
        >
          {expanded ? 'Show less' : 'Show all'}
        </button>
      </div>
      <div className="music-row-track" ref={trackRef} onScroll={updateEdges}>
        {cards.map((card) => {
          const isCurrent = card.track.key === nowPlaying.key;
          const isPlayingThis = isCurrent && playing;
          return (
            <button
              key={card.key}
              type="button"
              className={`music-card${isCurrent ? ' is-current' : ''}`}
              onClick={() => onPlayTrack(card.track)}
              aria-label={
                isPlayingThis
                  ? `Pause ${card.track.title} — ${card.caption}`
                  : `Play ${card.track.title} — ${card.caption}`
              }
              aria-current={isCurrent ? 'true' : undefined}
            >
              <span className="music-card-art">
                <img src={asset(card.image)} alt="" loading="lazy" decoding="async" draggable={false} />
                <span className="music-card-play" aria-hidden="true">
                  {isPlayingThis ? <PauseGlyph size={20} /> : <PlayGlyph size={20} />}
                </span>
              </span>
              {card.cardTitle && <span className="music-card-title">{card.cardTitle}</span>}
              <span className="music-card-caption">{card.caption}</span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        className="music-row-arrow prev"
        onClick={() => scrollRow(-1)}
        disabled={!edges.left || expanded}
        aria-label={`Scroll ${title} left`}
      >
        <ChevronLeftIcon size={20} />
      </button>
      <button
        type="button"
        className="music-row-arrow next"
        onClick={() => scrollRow(1)}
        disabled={!edges.right || expanded}
        aria-label={`Scroll ${title} right`}
      >
        <ChevronRightIcon size={20} />
      </button>
    </section>
  );
}

function MusicFooter() {
  return (
    <footer className="music-foot">
      <div className="music-foot-cols">
        {FOOTER_COLUMNS.map((col) => (
          <div className="music-foot-col" key={col.title}>
            <h3>{col.title}</h3>
            {col.links.map((link) => (
              <span key={link}>{link}</span>
            ))}
          </div>
        ))}
        <div className="music-foot-social" aria-hidden="true">
          <span className="music-social">
            <InstagramGlyph size={16} />
          </span>
          <span className="music-social">
            <TwitterGlyph size={16} />
          </span>
          <span className="music-social">
            <FacebookGlyph size={16} />
          </span>
        </div>
      </div>
      <div className="music-foot-rule" />
      <div className="music-foot-bottom">
        {LEGAL_LINKS.map((link) => (
          <span key={link}>{link}</span>
        ))}
        <span className="music-foot-note">Fan-made Spotify-style demo · Not affiliated with Spotify</span>
      </div>
    </footer>
  );
}

/* ---------- App ---------- */

export function MusicApp() {
  const { toast } = useOS();
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const sideRef = useRef<HTMLElement>(null);
  const libTopRef = useRef<HTMLButtonElement>(null);
  const lastVolumeRef = useRef(30);

  const [isNarrow, setIsNarrow] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeLibFilter, setActiveLibFilter] = useState<number | null>(null);
  const [libSearchOpen, setLibSearchOpen] = useState(false);
  const [libQuery, setLibQuery] = useState('');
  const [sortRecent, setSortRecent] = useState(false);

  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<MainTab>('all');
  const [focusArea, setFocusArea] = useState<'home' | 'search' | 'bell' | null>('home');
  const [glowIndex, setGlowIndex] = useState(0);

  const [nowPlaying, setNowPlaying] = useState<Track>(FEATURED_TRACK);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(13);
  const [shuffle, setShuffle] = useState(true);
  const [repeat, setRepeat] = useState<'off' | 'all' | 'one'>('one');
  const [saved, setSaved] = useState(false);
  const [volume, setVolume] = useState(30);
  const [nowPlayingView, setNowPlayingView] = useState(true);
  const [lyrics, setLyrics] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const [devicesOpen, setDevicesOpen] = useState(false);
  const [mini, setMini] = useState(false);

  /* Track the app width so the sidebar switches between rail and drawer. */
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? el.clientWidth;
      const narrow = width <= 760;
      setIsNarrow(narrow);
      if (!narrow) setDrawerOpen(false);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    sideRef.current?.querySelector<HTMLButtonElement>('.music-side-title button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (previouslyFocused && document.contains(previouslyFocused)) previouslyFocused.focus();
      else libTopRef.current?.focus();
    };
  }, [drawerOpen]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setProgress((p) => Math.min(nowPlaying.duration, p + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing, nowPlaying.duration]);

  useEffect(() => {
    if (progress < nowPlaying.duration) return;
    if (repeat === 'one') {
      setProgress(0);
      return;
    }
    if (repeat === 'off') {
      setPlaying(false);
      return;
    }
    const index = TRACKS.findIndex((t) => t.key === nowPlaying.key);
    setNowPlaying(TRACKS[index === -1 ? 0 : (index + 1) % TRACKS.length]);
    setProgress(0);
  }, [progress, nowPlaying, repeat]);

  const playTrack = (track: Track) => {
    if (track.key === nowPlaying.key) {
      if (!playing && progress >= nowPlaying.duration) setProgress(0);
      setPlaying((p) => !p);
      return;
    }
    setNowPlaying(track);
    setProgress(0);
    setPlaying(true);
  };

  const togglePlay = () => {
    if (!playing && progress >= nowPlaying.duration) setProgress(0);
    setPlaying((p) => !p);
  };

  const stepTrack = (dir: 1 | -1) => {
    const currentIndex = TRACKS.findIndex((t) => t.key === nowPlaying.key);
    let nextIndex = currentIndex;
    if (currentIndex === -1) {
      nextIndex = dir === 1 ? 0 : TRACKS.length - 1;
    } else if (shuffle && dir === 1 && TRACKS.length > 1) {
      do {
        nextIndex = Math.floor(Math.random() * TRACKS.length);
      } while (nextIndex === currentIndex);
    } else {
      nextIndex = (currentIndex + dir + TRACKS.length) % TRACKS.length;
    }
    setNowPlaying(TRACKS[nextIndex]);
    setProgress(0);
    setPlaying(true);
  };

  const prevTrack = () => {
    if (progress > 3) {
      setProgress(0);
      return;
    }
    stepTrack(-1);
  };

  const cycleRepeat = () => {
    setRepeat((r) => (r === 'one' ? 'off' : r === 'off' ? 'all' : 'one'));
  };

  const toggleMute = () => {
    if (volume > 0) {
      lastVolumeRef.current = volume;
      setVolume(0);
    } else {
      setVolume(lastVolumeRef.current || 30);
    }
  };

  const changeVolume = (value: number) => {
    setVolume(value);
    if (value > 0) lastVolumeRef.current = value;
  };

  const goHomeView = () => {
    setQuery('');
    setTab('all');
    setFocusArea('home');
    setDrawerOpen(false);
    searchRef.current?.blur();
    scrollRef.current?.scrollTo({ top: 0 });
  };

  const selectTab = (next: MainTab) => {
    setTab(next);
    setFocusArea(null);
    scrollRef.current?.scrollTo({ top: 0 });
  };

  const filteredLibrary = (() => {
    const q = libQuery.trim().toLowerCase();
    const type = activeLibFilter === null ? null : LIB_FILTERS[activeLibFilter].type;
    const rows = LIBRARY_ITEMS.map((item, index) => ({ item, index })).filter(
      ({ item }) => (!type || item.type === type) && (!q || item.name.toLowerCase().includes(q)),
    );
    if (!sortRecent) return rows;
    const played = rows.filter(({ item }) => item.datePlayed);
    const rest = rows
      .filter(({ item }) => !item.datePlayed)
      .sort(
        (a, b) =>
          (Date.parse(b.item.dateAdded ?? '') || 0) - (Date.parse(a.item.dateAdded ?? '') || 0),
      );
    return [...played, ...rest];
  })();

  const trimmed = query.trim();
  const searching = trimmed.length > 0;
  const norm = trimmed.toLowerCase();

  const quickItems = QUICK_TRACKS.map((_, index) => ({
    glow: index,
    track: QUICK_TRACKS[index],
  }));
  const quickHits = quickItems.filter(
    ({ track }) =>
      track.title.toLowerCase().includes(norm) || track.subtitle.toLowerCase().includes(norm),
  );
  const libraryHits = LIBRARY_ITEMS.map((item, index) => ({ item, index })).filter(({ item }) =>
    item.name.toLowerCase().includes(norm),
  );
  const podcastHits = LIBRARY_ITEMS.map((item, index) => ({ item, index })).filter(
    ({ item }) =>
      item.type === 'Podcast' && (!searching || item.name.toLowerCase().includes(norm)),
  );
  const rowHits = CATEGORY_ROWS.map((row, rowIndex) => {
    const cards = buildCards(rowIndex).filter(
      (card) =>
        row.title.toLowerCase().includes(norm) ||
        card.caption.toLowerCase().includes(norm) ||
        card.track.title.toLowerCase().includes(norm),
    );
    return { row, rowIndex, cards };
  }).filter(({ cards }) => cards.length > 0);

  const noSearchResults = quickHits.length === 0 && libraryHits.length === 0 && rowHits.length === 0;

  const renderQuick = ({
    track,
    glow,
  }: {
    track: Track;
    glow: number | null;
  }) => {
    const isCurrent = track.key === nowPlaying.key;
    const isPlayingThis = isCurrent && playing;
    return (
      <button
        key={track.key}
        type="button"
        className={`music-quick${isCurrent ? ' is-current' : ''}`}
        onClick={() => playTrack(track)}
        onMouseEnter={() => setGlowIndex(glow ?? 0)}
        onMouseLeave={() => setGlowIndex(0)}
        onFocus={() => setGlowIndex(glow ?? 0)}
        onBlur={() => setGlowIndex(0)}
        aria-label={isPlayingThis ? `Pause ${track.title}` : `Play ${track.title}`}
      >
        <img src={asset(track.image)} alt="" loading="lazy" decoding="async" draggable={false} />
        <span className="music-quick-title">{track.title}</span>
        <span className="music-quick-play" aria-hidden="true">
          {isPlayingThis ? <PauseGlyph size={14} /> : <PlayGlyph size={14} />}
        </span>
      </button>
    );
  };

  const renderPodcastCard = (index: number) => {
    const item = LIBRARY_ITEMS[index];
    const track = libTrack(item, index);
    const isCurrent = track.key === nowPlaying.key;
    const isPlayingThis = isCurrent && playing;
    return (
      <button
        key={track.key}
        type="button"
        className={`music-card music-podcast-card${isCurrent ? ' is-current' : ''}`}
        onClick={() => playTrack(track)}
        aria-label={isPlayingThis ? `Pause ${item.name}` : `Play ${item.name}`}
        aria-current={isCurrent ? 'true' : undefined}
      >
        <span className="music-card-art">
          <img src={asset(track.image)} alt="" loading="lazy" decoding="async" draggable={false} />
          <span className="music-card-play" aria-hidden="true">
            {isPlayingThis ? <PauseGlyph size={20} /> : <PlayGlyph size={20} />}
          </span>
        </span>
        <span className="music-card-title">{item.name}</span>
        <span className="music-card-caption">{libSubtitle(item)}</span>
      </button>
    );
  };

  const sideClass = `music-side${drawerOpen ? ' drawer-open' : ''}${
    !isNarrow && !libraryOpen && !drawerOpen ? ' rail' : ''
  }`;

  return (
    <div className="music-app" ref={rootRef}>
      <header className="music-top">
        <button type="button" className="music-logo-btn" onClick={goHomeView} aria-label="Music home" title="Music home">
          <SpotifyLogo />
        </button>

        <div className="music-top-center">
          <button
            type="button"
            className={`music-home-btn${focusArea === 'home' ? ' is-active' : ''}`}
            onClick={goHomeView}
            aria-label="Home"
            title="Home"
          >
            <HomeGlyph size={24} filled={focusArea === 'home'} />
          </button>

          <div className="music-search">
            <SearchIcon size={22} />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim()) setTab('all');
              }}
              onFocus={() => setFocusArea('search')}
              onBlur={() => setFocusArea((f) => (f === 'search' ? null : f))}
              placeholder="What do you want to play?"
              aria-label="Search music"
              autoComplete="off"
              spellCheck={false}
            />
            {query && (
              <button
                type="button"
                className="music-search-clear"
                onClick={() => {
                  setQuery('');
                  searchRef.current?.focus();
                }}
                aria-label="Clear search"
              >
                <XIcon size={14} />
              </button>
            )}
            <span className="music-search-divider" aria-hidden="true" />
            <button
              type="button"
              className="music-browse-btn"
              onClick={() => searchRef.current?.focus()}
              aria-label="Browse"
              title="Browse"
            >
              <BrowseGlyph size={24} />
            </button>
          </div>
        </div>

        <div className="music-top-right">
          <button
            type="button"
            className="music-premium"
            onClick={() => toast('Premium is not part of this demo.')}
          >
            Explore Premium
          </button>
          <button
            type="button"
            className="music-install"
            onClick={() => toast('Install App is not part of this demo.')}
          >
            <DownloadGlyph size={16} />
            <span>Install App</span>
          </button>
          <button
            type="button"
            className={`music-icon-btn music-bell${focusArea === 'bell' ? ' is-active' : ''}`}
            onClick={() => {
              setFocusArea((f) => (f === 'bell' ? null : 'bell'));
              toast('No new notifications.');
            }}
            aria-label="Notifications"
            title="Notifications"
            aria-pressed={focusArea === 'bell'}
          >
            <BellIcon size={18} />
          </button>
          <button
            type="button"
            className="music-avatar"
            onClick={() => toast('Demo profile: S')}
            aria-label="Account: S"
            title="Account"
          >
            <span>S</span>
          </button>
        </div>

        <button
          ref={libTopRef}
          type="button"
          className="music-icon-btn music-lib-top"
          onClick={() => setDrawerOpen((o) => !o)}
          aria-label={drawerOpen ? 'Close Your Library' : 'Open Your Library'}
          aria-expanded={drawerOpen}
          title={drawerOpen ? 'Close Your Library' : 'Open Your Library'}
        >
          <LibraryGlyph size={22} />
        </button>
      </header>

      <div className="music-body">
        {drawerOpen && (
          <button
            type="button"
            className="music-side-backdrop"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close Your Library"
          />
        )}

        <aside
          ref={sideRef}
          className={sideClass}
          aria-label="Your Library"
          role={drawerOpen ? 'dialog' : undefined}
          aria-modal={drawerOpen ? true : undefined}
        >
          <div className="music-side-head">
            <div className="music-side-title">
              <button
                type="button"
                className="music-icon-btn"
                onClick={() => {
                  if (drawerOpen) setDrawerOpen(false);
                  else setLibraryOpen((o) => !o);
                }}
                aria-label={
                  drawerOpen
                    ? 'Close Your Library'
                    : libraryOpen
                      ? 'Collapse Your Library'
                      : 'Expand Your Library'
                }
                aria-expanded={drawerOpen ? true : libraryOpen}
                title={
                  drawerOpen
                    ? 'Close library'
                    : libraryOpen
                      ? 'Collapse library'
                      : 'Expand library'
                }
              >
                <LibraryGlyph size={24} />
              </button>
              <span>Your Library</span>
            </div>
            <button
              type="button"
              className="music-icon-btn music-side-plus"
              onClick={() => toast('Creating playlists is not part of this demo.')}
              aria-label="Create playlist or folder"
              title="Create playlist or folder"
            >
              <PlusIcon size={18} />
            </button>
          </div>

          <div className="music-filters" role="group" aria-label="Filter Your Library">
            {LIB_FILTERS.map((filter, index) => {
              const selected = activeLibFilter === index;
              return (
                <button
                  key={filter.label}
                  type="button"
                  className={`music-chip${selected ? ' is-selected' : ''}`}
                  onClick={() => setActiveLibFilter((v) => (v === index ? null : index))}
                  aria-pressed={selected}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          <div className="music-side-tools">
            <button
              type="button"
              className={`music-icon-btn${libSearchOpen ? ' is-active' : ''}`}
              onClick={() =>
                setLibSearchOpen((open) => {
                  if (open) setLibQuery('');
                  return !open;
                })
              }
              aria-label="Search Your Library"
              aria-expanded={libSearchOpen}
              title="Search Your Library"
            >
              <SearchIcon size={16} />
            </button>
            <button
              type="button"
              className={`music-recents-btn${sortRecent ? ' is-active' : ''}`}
              onClick={() => setSortRecent((o) => !o)}
              aria-pressed={sortRecent}
              title="Sort by recently played"
            >
              Recents
              <RecentsGlyph size={14} />
            </button>
          </div>

          {libSearchOpen && (
            <div className="music-side-search">
              <input
                value={libQuery}
                onChange={(e) => setLibQuery(e.target.value)}
                placeholder="Search in Your Library"
                aria-label="Search in Your Library"
                autoFocus
              />
            </div>
          )}

          <div className="music-side-scroll">
            {filteredLibrary.length === 0 ? (
              <p className="music-side-empty">
                Nothing matches here.
                <br />
                Try another filter or search.
              </p>
            ) : (
              filteredLibrary.map(({ item, index }) => {
                const track = libTrack(item, index);
                const isCurrent = nowPlaying.key === track.key;
                const isPlayingThis = isCurrent && playing;
                const meta = `${item.name} • ${item.type}${item.source ? ` • ${item.source}` : ''}${
                  item.datePlayed
                    ? ` • Played ${formatLibraryDate(item.datePlayed)}`
                    : item.dateAdded
                      ? ` • Added ${formatLibraryDate(item.dateAdded)}`
                      : ''
                }`;
                return (
                  <button
                    key={item.name}
                    type="button"
                    className={`music-lib-item${isCurrent ? ' is-current' : ''}`}
                    onClick={() => {
                      playTrack(track);
                      setDrawerOpen(false);
                    }}
                    title={meta}
                    aria-current={isCurrent ? 'true' : undefined}
                  >
                    <span className={`music-lib-pic${item.type === 'Artist' ? ' is-artist' : ''}`}>
                      <img
                        src={asset(track.image)}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                      />
                      <span className="music-lib-play" aria-hidden="true">
                        {isPlayingThis ? <PauseGlyph size={16} /> : <PlayGlyph size={16} />}
                      </span>
                    </span>
                    <span className="music-lib-text">
                      <span className="music-lib-name">{item.name}</span>
                      <span className="music-lib-sub">
                        {item.pinned && <PinIcon size={12} />}
                        {item.type}
                        {item.source ? ` • ${item.source}` : ''}
                      </span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        <main className="music-main" style={{ '--music-glow': GLOW_COLORS[glowIndex] } as CSSProperties}>
          <div className="music-main-scroll" ref={scrollRef}>
            <div className="music-media-tabs" role="group" aria-label="Media type">
              {MAIN_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`music-chip${tab === t.id ? ' is-selected' : ''}`}
                  onClick={() => selectTab(t.id)}
                  aria-pressed={tab === t.id}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {tab === 'podcasts' ? (
              <section className="music-section" aria-label="Podcasts and shows">
                <div className="music-section-head">
                  <h2>Podcasts &amp; Shows</h2>
                </div>
                {podcastHits.length === 0 ? (
                  <div className="music-empty">
                    <p>
                      No podcasts match “<span data-no-i18n>{trimmed}</span>”.
                    </p>
                    <button
                      type="button"
                      className="music-clear"
                      onClick={() => {
                        setQuery('');
                        searchRef.current?.focus();
                      }}
                    >
                      Clear search
                    </button>
                  </div>
                ) : (
                  <div className="music-podcast-grid">
                    {podcastHits.map(({ index }) => renderPodcastCard(index))}
                  </div>
                )}
              </section>
            ) : searching ? (
              <div className="music-results">
                {noSearchResults ? (
                  <div className="music-empty">
                    <p>
                      No results found for “<span data-no-i18n>{trimmed}</span>”.
                    </p>
                    <button
                      type="button"
                      className="music-clear"
                      onClick={() => {
                        setQuery('');
                        searchRef.current?.focus();
                      }}
                    >
                      Clear search
                    </button>
                  </div>
                ) : (
                  <h2 className="music-results-title">
                    Search results for “<span data-no-i18n>{trimmed}</span>”
                  </h2>
                )}

                {quickHits.length > 0 && (
                  <div className="music-quick-grid">
                    {quickHits.map(({ track, glow }) => renderQuick({ track, glow }))}
                  </div>
                )}

                {libraryHits.length > 0 && (
                  <div className="music-results-group">
                    <h3 className="music-results-sub">From Your Library</h3>
                    <div className="music-quick-grid">
                      {libraryHits.map(({ item, index }) =>
                        renderQuick({ track: libTrack(item, index), glow: null }),
                      )}
                    </div>
                  </div>
                )}

                {rowHits.map(({ row, rowIndex, cards }) => (
                  <PlaylistRow
                    key={`search-${rowIndex}`}
                    title={row.title}
                    cards={cards}
                    nowPlaying={nowPlaying}
                    playing={playing}
                    onPlayTrack={playTrack}
                  />
                ))}
              </div>
            ) : (
              <>
                <div className="music-quick-grid">
                  {quickItems.map((item) =>
                    renderQuick({ track: item.track, glow: item.glow }),
                  )}
                </div>
                {CATEGORY_ROWS.map((row, rowIndex) => (
                  <PlaylistRow
                    key={row.title}
                    title={row.title}
                    cards={buildCards(rowIndex)}
                    nowPlaying={nowPlaying}
                    playing={playing}
                    onPlayTrack={playTrack}
                  />
                ))}
                {tab === 'all' && podcastHits.length > 0 && (
                  <section className="music-section" aria-label="Podcasts and shows">
                    <div className="music-section-head">
                      <h2>Podcasts &amp; Shows</h2>
                    </div>
                    <div className="music-podcast-grid">
                      {podcastHits.map(({ index }) => renderPodcastCard(index))}
                    </div>
                  </section>
                )}
              </>
            )}

            <MusicFooter />
          </div>
        </main>
      </div>

      <footer className="music-player" aria-label="Player">
        <div className="music-now">
          <img
            className="music-now-art"
            src={asset(nowPlaying.image)}
            alt=""
            draggable={false}
            decoding="async"
          />
          <div className="music-now-text">
            <span className="music-now-title" title={nowPlaying.title}>
              {nowPlaying.title}
            </span>
            <span className="music-now-artist" title={nowPlaying.subtitle}>
              {nowPlaying.subtitle}
            </span>
          </div>
          <button
            type="button"
            className={`music-icon-btn music-save-btn${saved ? ' is-active' : ''}`}
            onClick={() => setSaved((s) => !s)}
            aria-label={saved ? 'Remove from Your Library' : 'Save to Your Library'}
            aria-pressed={saved}
            title={saved ? 'Remove from Your Library' : 'Save to Your Library'}
          >
            {saved ? <CheckIcon size={16} /> : <PlusIcon size={16} />}
          </button>
        </div>

        <div className="music-play">
          <div className="music-controls" role="group" aria-label="Playback controls">
            <button
              type="button"
              className={`music-ctl music-ctl-extra${shuffle ? ' is-active' : ''}`}
              onClick={() => setShuffle((s) => !s)}
              aria-label={shuffle ? 'Turn shuffle off' : 'Turn shuffle on'}
              aria-pressed={shuffle}
              title="Shuffle"
            >
              <ShuffleIcon size={16} />
            </button>
            <button
              type="button"
              className="music-ctl"
              onClick={prevTrack}
              aria-label="Previous"
              title="Previous"
            >
              <PrevGlyph size={16} />
            </button>
            <button
              type="button"
              className="music-play-btn"
              onClick={togglePlay}
              aria-label={playing ? 'Pause' : 'Play'}
              title={playing ? 'Pause' : 'Play'}
            >
              {playing ? <PauseGlyph size={16} /> : <PlayGlyph size={16} />}
            </button>
            <button
              type="button"
              className="music-ctl"
              onClick={() => stepTrack(1)}
              aria-label="Next"
              title="Next"
            >
              <NextGlyph size={16} />
            </button>
            <button
              type="button"
              className={`music-ctl music-ctl-extra${repeat !== 'off' ? ' is-active' : ''}`}
              onClick={cycleRepeat}
              aria-label={`Repeat: ${repeat === 'off' ? 'off' : repeat === 'all' ? 'all' : 'one'}`}
              title={`Repeat ${repeat === 'off' ? 'off' : repeat === 'all' ? 'all' : 'one'}`}
            >
              <RepeatGlyph size={16} one={repeat === 'one'} />
            </button>
          </div>
          <div className="music-progress">
            <span>{fmt(progress)}</span>
            <input
              className="music-range"
              type="range"
              min={0}
              max={nowPlaying.duration}
              step={1}
              value={Math.min(progress, nowPlaying.duration)}
              onChange={(e) => setProgress(Number(e.target.value))}
              aria-label="Playback position"
              style={
                {
                  '--pct': `${Math.min(100, (Math.min(progress, nowPlaying.duration) / nowPlaying.duration) * 100)}%`,
                } as CSSProperties
              }
            />
            <span>{fmt(nowPlaying.duration)}</span>
          </div>
        </div>

        <div className="music-player-right">
          <button
            type="button"
            className={`music-icon-btn${nowPlayingView ? ' is-active' : ''}`}
            onClick={() => setNowPlayingView((v) => !v)}
            aria-label="Now playing view"
            aria-pressed={nowPlayingView}
            title="Now playing view"
          >
            <NowPlayingGlyph size={16} />
          </button>
          <button
            type="button"
            className={`music-icon-btn${lyrics ? ' is-active' : ''}`}
            onClick={() => setLyrics((v) => !v)}
            aria-label="Lyrics"
            aria-pressed={lyrics}
            title="Lyrics"
          >
            <MicIcon size={16} />
          </button>
          <button
            type="button"
            className={`music-icon-btn${queueOpen ? ' is-active' : ''}`}
            onClick={() => setQueueOpen((v) => !v)}
            aria-label="Queue"
            aria-pressed={queueOpen}
            title="Queue"
          >
            <QueueGlyph size={16} />
          </button>
          <button
            type="button"
            className={`music-icon-btn${devicesOpen ? ' is-active' : ''}`}
            onClick={() => setDevicesOpen((v) => !v)}
            aria-label="Connect to a device"
            aria-pressed={devicesOpen}
            title="Connect to a device"
          >
            <DeviceGlyph size={16} />
          </button>
          <div className="music-volume">
            <button
              type="button"
              className="music-icon-btn"
              onClick={toggleMute}
              aria-label={volume === 0 ? 'Unmute' : 'Mute'}
              title={volume === 0 ? 'Unmute' : 'Mute'}
            >
              {volume === 0 ? <VolumeMuteIcon size={16} /> : <VolumeIcon size={16} />}
            </button>
            <input
              className="music-range"
              type="range"
              min={0}
              max={100}
              step={1}
              value={volume}
              onChange={(e) => changeVolume(Number(e.target.value))}
              aria-label="Volume slider"
              style={{ '--pct': `${volume}%` } as CSSProperties}
            />
          </div>
          <button
            type="button"
            className={`music-icon-btn music-opt${mini ? ' is-active' : ''}`}
            onClick={() => setMini((v) => !v)}
            aria-label="Mini player"
            aria-pressed={mini}
            title="Mini player"
          >
            <MiniGlyph size={16} />
          </button>
          <button
            type="button"
            className="music-icon-btn music-opt"
            onClick={() => toast('Use ••• → Full Screen or Slide Over to move this app.')}
            aria-label="Full screen"
            title="Full screen"
          >
            <ExpandIcon size={15} />
          </button>
        </div>
      </footer>
    </div>
  );
}

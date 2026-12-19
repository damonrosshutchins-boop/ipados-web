import { useOS } from '../state';
import type { AppId } from '../types';

interface Tip {
  id: string;
  icon: AppId;
  title: string;
  text: string;
  action: string;
  run: () => void;
}

export function TipsApp() {
  const { openApp, setSplitApp, toggleCC, openSpotlight } = useOS();

  const tips: Tip[] = [
    {
      id: 'control-center',
      icon: 'settings',
      title: 'Open Control Center',
      text: 'Click the top-right corner of the status bar. Change Wi-Fi, brightness, volume, and more in one place.',
      action: 'Open Control Center',
      run: () => toggleCC(),
    },
    {
      id: 'split-view',
      icon: 'safari',
      title: 'Try Split View',
      text: 'Open two apps side by side. This tip opens Safari with Notes next to it. Use ••• at the top to go back to full screen.',
      action: 'Try Split View',
      run: () => {
        openApp('safari');
        setSplitApp('notes');
      },
    },
    {
      id: 'spotlight',
      icon: 'notes',
      title: 'Search with Spotlight',
      text: 'Find apps, notes, events, and settings in one search. The Search button in the Dock opens it.',
      action: 'Open Search',
      run: () => openSpotlight(),
    },
    {
      id: 'lock',
      icon: 'settings',
      title: 'Lock your iPad',
      text: 'Open Settings, go to Passcode, and tap Lock Now. You need your passcode to get back in.',
      action: 'Open Passcode Settings',
      run: () => openApp('settings', 'passcode'),
    },
    {
      id: 'wallpaper',
      icon: 'photos',
      title: 'Change the wallpaper',
      text: 'Pick a new background for the Home and Lock screens. Try the eight designs in Settings.',
      action: 'Open Wallpaper',
      run: () => openApp('settings', 'wallpaper'),
    },
    {
      id: 'draw',
      icon: 'freeform',
      title: 'Draw in Freeform',
      text: 'Sketch with a mouse, pen, or finger. Your drawing is saved in this browser.',
      action: 'Open Freeform',
      run: () => openApp('freeform'),
    },
    {
      id: 'real-web',
      icon: 'safari',
      title: 'Browse real websites',
      text: 'Safari loads real web pages. Type an address or a search. Some sites open in a new tab instead.',
      action: 'Open Safari',
      run: () => openApp('safari'),
    },
    {
      id: 'text-size',
      icon: 'settings',
      title: 'Make text bigger',
      text: 'Settings → Accessibility → Text Size scales the whole screen, up to 130%.',
      action: 'Open Accessibility',
      run: () => openApp('settings', 'accessibility'),
    },
  ];

  return (
    <div className="tips-app">
      <div className="tips-inner">
        <header className="tips-head">
          <h1>Tips</h1>
          <p>Quick ways to use this fan-made iPadOS demo.</p>
        </header>
        <div className="tips-grid">
          {tips.map((t) => (
            <article key={t.id} className="tip-card">
              <div className="tip-card-head">
                <TipIcon id={t.icon} />
                <h2>{t.title}</h2>
              </div>
              <p>{t.text}</p>
              <button type="button" className="tip-card-btn" onClick={t.run}>
                {t.action}
              </button>
            </article>
          ))}
        </div>
        <p className="tips-note">
          Tip: press Esc to close open menus. Click the top-left of the status bar for Notification
          Center.
        </p>
      </div>
    </div>
  );
}

function TipIcon({ id }: { id: AppId }) {
  const bg: Record<string, string> = {
    settings: 'linear-gradient(160deg,#e8e8ed,#8e8e93)',
    safari: 'linear-gradient(160deg,#64d2ff,#0a6cff)',
    notes: 'linear-gradient(160deg,#fff3b0,#ffc800)',
    photos: 'conic-gradient(from 210deg at 50% 40%, #ff9500, #ff2d55, #af52de, #007aff, #34c759, #ffcc00, #ff9500)',
    freeform: 'linear-gradient(160deg,#ffffff,#cfd8f0)',
  };
  return (
    <span className="tip-icon" style={{ background: bg[id] ?? 'linear-gradient(160deg,#8e8e93,#48484a)' }} aria-hidden="true">
      {id === 'safari' && (
        <svg viewBox="0 0 32 32" width="26" height="26">
          <circle cx="16" cy="16" r="11" fill="none" stroke="#fff" strokeWidth="1.8" />
          <polygon points="22,10 17.2,17.2 14.8,14.8" fill="#ff3b30" />
          <polygon points="10,22 14.8,14.8 17.2,17.2" fill="#fff" />
        </svg>
      )}
      {id === 'notes' && (
        <svg viewBox="0 0 32 32" width="26" height="26">
          <g stroke="#8e8e93" strokeWidth="1.8" strokeLinecap="round">
            <line x1="8" y1="16" x2="24" y2="16" />
            <line x1="8" y1="21" x2="24" y2="21" />
            <line x1="8" y1="26" x2="18" y2="26" />
          </g>
        </svg>
      )}
      {id === 'settings' && (
        <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
          <circle cx="16" cy="16" r="6" fill="none" stroke="#3f3f44" strokeWidth="3" />
          <g stroke="#3f3f44" strokeWidth="3.2" strokeLinecap="round">
            <line x1="16" y1="4.5" x2="16" y2="8" />
            <line x1="16" y1="24" x2="16" y2="27.5" />
            <line x1="4.5" y1="16" x2="8" y2="16" />
            <line x1="24" y1="16" x2="27.5" y2="16" />
            <line x1="8" y1="8" x2="10.5" y2="10.5" />
            <line x1="21.5" y1="21.5" x2="24" y2="24" />
            <line x1="24" y1="8" x2="21.5" y2="10.5" />
            <line x1="10.5" y1="21.5" x2="8" y2="24" />
          </g>
        </svg>
      )}
      {id === 'photos' && <span className="tip-icon-white" />}
      {id === 'freeform' && (
        <svg viewBox="0 0 32 32" width="26" height="26" fill="none" strokeLinecap="round" aria-hidden="true">
          <path d="M7 21c-1-8 5-13 8-9s-2 11 2 11 4-12 6-11 1 12 5 8" stroke="#ffcc00" strokeWidth="2.6" />
          <path d="M5 16c3 7 9 9 13-1s6-10 10-4" stroke="#0a84ff" strokeWidth="2.2" />
        </svg>
      )}
    </span>
  );
}

import { useOS } from '../state';
import type { AppId } from '../types';
import { AppIcon } from '../components/AppIcon';

interface Tip {
  id: string;
  icon: AppId;
  title: string;
  text: string;
  action: string;
  run: () => void;
}

export function TipsApp() {
  const { openApp, setSplitApp, setSlideOverApp, toggleCC, openSpotlight } = useOS();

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
      id: 'slide-over',
      icon: 'safari',
      title: 'Try Slide Over',
      text: 'Keep one app in a small floating card over another app. This tip opens Safari with Notes in Slide Over. Drag the top bar to move the card. Use ••• to change or close it.',
      action: 'Try Slide Over',
      run: () => {
        openApp('safari');
        setSlideOverApp('notes');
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
      id: 'camera',
      icon: 'camera',
      title: 'Take a real photo',
      text: 'Camera uses your device camera. Tap the shutter to save a picture to Photos. Your browser asks for permission first.',
      action: 'Open Camera',
      run: () => openApp('camera'),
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
                <AppIcon id={t.icon} size={40} />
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


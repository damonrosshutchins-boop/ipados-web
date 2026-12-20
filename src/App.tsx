import { useEffect } from 'react';
import { useOS } from './state';
import { useMediaQuery } from './hooks';
import { wallpaperCss } from './wallpapers';
import { SetupAssistant } from './components/SetupAssistant';
import { LockScreen } from './components/LockScreen';
import { HomeScreen } from './components/HomeScreen';
import { StatusBar } from './components/StatusBar';
import { AppShell } from './components/AppShell';
import { ControlCenter } from './components/ControlCenter';
import { NotificationCenter } from './components/NotificationCenter';
import { AppSwitcher } from './components/AppSwitcher';
import { HomeGesture } from './components/HomeGesture';
import { Spotlight } from './components/Spotlight';
import { TouchKeyboard } from './components/TouchKeyboard';
import { LanguageLayer } from './i18n/LanguageLayer';
import { setFormatLanguage } from './i18n';

export default function App() {
  const { state, phase, toastMsg } = useOS();
  setFormatLanguage(state.language);
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)');
  const resolvedTheme = state.theme === 'auto' ? (systemDark ? 'dark' : 'light') : state.theme;

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = `${16 * state.textSize}px`;
    return () => {
      root.style.fontSize = '16px';
    };
  }, [state.textSize]);

  const dim = Math.min(0.65, Math.max(0, (1 - state.brightness) * 1.1));

  return (
    <div
      className="app-root"
      data-theme={resolvedTheme}
      data-reduce-motion={state.reduceMotion ? 'true' : 'false'}
      data-bold={state.boldText ? 'true' : 'false'}
    >
      <div className="wallpaper-layer" style={{ background: wallpaperCss(state.wallpaper) }} aria-hidden="true" />

      {phase === 'setup' && <SetupAssistant />}
      {phase === 'lock' && <LockScreen />}
      {phase === 'desktop' && (
        <>
          <HomeScreen />
          <AppShell />
          <StatusBar />
          <ControlCenter />
          <NotificationCenter />
          <AppSwitcher />
          <HomeGesture />
          <Spotlight />
        </>
      )}

      <TouchKeyboard />
      <LanguageLayer />

      {dim > 0.005 && <div className="brightness-layer" style={{ opacity: dim }} aria-hidden="true" />}
      {toastMsg && (
        <div className="toast" role="status">
          {toastMsg.text}
          {toastMsg.literal && (
            <>
              {' '}
              <span data-no-i18n>{toastMsg.literal}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}

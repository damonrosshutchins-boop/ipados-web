import { useOS } from '../state';
import { APP_NAMES, DOCK_APPS } from '../apps/meta';
import { AppIcon } from './AppIcon';
import { SearchIcon } from '../icons';

export function Dock() {
  const { state, openApp, openSpotlight } = useOS();
  const dockRecents = state.showRecentInDock
    ? state.recentApps.filter((id) => !DOCK_APPS.includes(id)).slice(0, 2)
    : [];

  return (
    <div className="dock-wrap">
      <div className="dock" role="toolbar" aria-label="Dock">
        {DOCK_APPS.map((id) => (
          <button
            key={id}
            type="button"
            className="dock-item"
            onClick={() => openApp(id)}
            aria-label={APP_NAMES[id]}
            title={APP_NAMES[id]}
          >
            <AppIcon id={id} size={54} />
          </button>
        ))}
        {dockRecents.length > 0 && <div className="dock-sep" />}
        {dockRecents.map((id) => (
          <button
            key={id}
            type="button"
            className="dock-item"
            onClick={() => openApp(id)}
            aria-label={APP_NAMES[id]}
            title={APP_NAMES[id]}
          >
            <AppIcon id={id} size={54} />
          </button>
        ))}
        <div className="dock-sep" />
        <button type="button" className="dock-search" onClick={openSpotlight} aria-label="Search" title="Search">
          <SearchIcon size={18} />
          <span>Search</span>
        </button>
      </div>
    </div>
  );
}

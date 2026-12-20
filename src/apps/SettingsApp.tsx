import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useOS } from '../state';
import { LANGUAGES } from '../i18n/languages';
import { getLocale } from '../i18n';
import {
  APP_LIST,
  APP_NAMES,
  LIBRARY_CATEGORIES,
  SETTINGS_INDEX,
  type SettingsPane,
} from './meta';
import { WALLPAPERS, wallpaperCss, wallpaperName } from '../wallpapers';
import { SignInForm } from '../components/SignInForm';
import { PasscodePad } from '../components/PasscodePad';
import { Modal, Segmented, Slider, Toggle } from '../components/ui';
import {
  BellIcon,
  BluetoothIcon,
  BoltIcon,
  CellularIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  GearIcon,
  GridIcon,
  ImageIcon,
  LockIcon,
  MicIcon,
  MoonIcon,
  PencilIcon,
  SearchIcon,
  ShieldIcon,
  SunIcon,
  TimerIcon,
  UserIcon,
  VolumeIcon,
  WifiIcon,
} from '../icons';

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

const PANE_COLORS: Record<SettingsPane, string> = {
  account: '#0a84ff',
  wifi: '#0a84ff',
  bluetooth: '#0a84ff',
  cellular: '#34c759',
  notifications: '#ff3b30',
  sounds: '#ff2d55',
  focus: '#5856d6',
  screentime: '#af52de',
  general: '#8e8e93',
  display: '#0a84ff',
  home: '#5e5ce6',
  multitasking: '#0a84ff',
  accessibility: '#0a84ff',
  wallpaper: '#00c7be',
  battery: '#34c759',
  privacy: '#3a82f7',
  passcode: '#ff3b30',
  pencil: '#ff9f0a',
  siri: '#af52de',
};

function PaneIcon({ pane }: { pane: SettingsPane }) {
  const props = { size: 16 };
  let icon: ReactNode;
  switch (pane) {
    case 'wifi':
      icon = <WifiIcon {...props} />;
      break;
    case 'bluetooth':
      icon = <BluetoothIcon {...props} />;
      break;
    case 'cellular':
      icon = <CellularIcon {...props} />;
      break;
    case 'notifications':
      icon = <BellIcon {...props} />;
      break;
    case 'sounds':
      icon = <VolumeIcon {...props} />;
      break;
    case 'focus':
      icon = <MoonIcon {...props} />;
      break;
    case 'screentime':
      icon = <TimerIcon {...props} />;
      break;
    case 'display':
      icon = <SunIcon {...props} />;
      break;
    case 'home':
      icon = <GridIcon {...props} />;
      break;
    case 'multitasking':
      icon = <GridIcon {...props} />;
      break;
    case 'accessibility':
      icon = <UserIcon {...props} />;
      break;
    case 'wallpaper':
      icon = <ImageIcon {...props} />;
      break;
    case 'battery':
      icon = <BoltIcon {...props} />;
      break;
    case 'privacy':
      icon = <ShieldIcon {...props} />;
      break;
    case 'passcode':
      icon = <LockIcon {...props} />;
      break;
    case 'pencil':
      icon = <PencilIcon {...props} />;
      break;
    case 'siri':
      icon = <MicIcon {...props} />;
      break;
    case 'general':
      icon = <GearIcon {...props} />;
      break;
    case 'account':
      icon = <UserIcon {...props} />;
      break;
  }
  return (
    <span className="s-pane-icon" style={{ background: PANE_COLORS[pane] }}>
      {icon}
    </span>
  );
}

function paneTitle(pane: SettingsPane): string {
  return SETTINGS_INDEX.find((s) => s.pane === pane)?.title ?? 'Settings';
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'A';
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function Row({
  title,
  subtitle,
  value,
  onClick,
  danger = false,
  children,
}: {
  title: string;
  subtitle?: string;
  value?: ReactNode;
  onClick?: () => void;
  danger?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      className={`s-row ${onClick ? 'clickable' : ''} ${danger ? 'danger' : ''}`}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <span className="s-row-text">
        <span className="s-row-title">{title}</span>
        {subtitle && <span className="s-row-sub">{subtitle}</span>}
      </span>
      {value !== undefined && <span className="s-row-value">{value}</span>}
      {children}
      {onClick && <ChevronRightIcon size={15} className="s-chevron" />}
    </div>
  );
}

function Group({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <div className="s-group-wrap">
      {title && <div className="s-group-title">{title}</div>}
      <div className="s-group">{children}</div>
    </div>
  );
}

function SliderRow({
  title,
  value,
  min,
  max,
  step,
  onChange,
  display,
}: {
  title: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  display: string;
}) {
  return (
    <div className="s-slider-row">
      <div className="s-slider-head">
        <span className="s-row-title">{title}</span>
        <span className="s-row-value">{display}</span>
      </div>
      <Slider value={value} min={min} max={max} step={step} onChange={onChange} ariaLabel={title} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Account                                                             */
/* ------------------------------------------------------------------ */

function AccountPane() {
  const { state, update, toast } = useOS();

  if (!state.account.signedIn) {
    return (
      <div className="s-account-signin">
        <div className="s-account-hero">
          <div className="s-account-avatar big">
            <UserIcon size={30} />
          </div>
          <h2>Sign in with your Apple Account</h2>
          <p>
            Use your Apple Account for iCloud, the App Store, and more. This is a local demo account:
            nothing is sent to Apple.
          </p>
        </div>
        <SignInForm
          submitLabel="Sign In"
          onDone={(acc) => {
            update({ account: { signedIn: true, name: acc.name, email: acc.email } });
            toast('Signed in as', acc.name);
          }}
        />
      </div>
    );
  }

  return (
    <div className="s-account">
      <div className="s-account-card">
        <div className="s-account-avatar">{initialsOf(state.account.name)}</div>
        <div className="s-account-card-text">
          <b data-no-i18n>{state.account.name}</b>
          <span data-no-i18n>{state.account.email}</span>
        </div>
        <span className="s-badge">Demo account</span>
      </div>
      <Group>
        <Row title="Full Name" value={<span data-no-i18n>{state.account.name}</span>} />
        <Row title="Email" value={<span data-no-i18n>{state.account.email}</span>} />
        <Row title="Account Type" value="Local demo" />
      </Group>
      <Group>
        <Row
          title="Sign Out"
          danger
          onClick={() => {
            update({ account: { signedIn: false, name: '', email: '' } });
            toast('Signed out');
          }}
        />
      </Group>
      <p className="s-note">
        This account exists only in this browser. It is not connected to Apple or iCloud. Sign out and
        sign in again any time.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Network                                                             */
/* ------------------------------------------------------------------ */

function WifiPane() {
  const { state, update, toast } = useOS();
  const [askJoin, setAskJoin] = useState(true);
  const networks = ['Home Wi-Fi', 'Cafe Guest', 'Library Public', 'Neighbor 5G', 'iPhone Hotspot'];

  const connect = (ssid: string) => {
    update({ wifiNetwork: ssid, wifi: true });
    toast(`Connected to ${ssid}`);
  };

  return (
    <>
      <Group>
        <Row title="Wi-Fi" subtitle={state.wifi ? 'On' : 'Off'}>
          <Toggle checked={state.wifi} onChange={(v) => update({ wifi: v })} ariaLabel="Wi-Fi" />
        </Row>
      </Group>

      {state.wifi ? (
        <Group title="My Networks">
          {networks.map((ssid) => {
            const current = state.wifiNetwork === ssid;
            return (
              <Row
                key={ssid}
                title={ssid}
                subtitle={current ? 'Connected' : undefined}
                onClick={current ? undefined : () => connect(ssid)}
              >
                {current && (
                  <span className="s-check">
                    <CheckIcon size={16} />
                  </span>
                )}
              </Row>
            );
          })}
          <Row title="Ask to Join Networks" subtitle="Demo networks connect without a password.">
            <Toggle checked={askJoin} onChange={setAskJoin} ariaLabel="Ask to Join Networks" />
          </Row>
        </Group>
      ) : (
        <div className="s-empty-card">Wi-Fi is off. Turn it on to see networks.</div>
      )}

      <Group title="Details">
        <Row title="Wi-Fi Address" value="8C:2D:AA:1F:9B:42" />
        <Row title="Private Wi-Fi Address" value="Fixed" />
      </Group>
      <p className="s-note">Demo only: no real Wi-Fi scan or connection happens here.</p>
    </>
  );
}

function BluetoothPane() {
  const { state, update, toast } = useOS();
  const initial: Record<string, boolean> = {
    'AirPods Pro': true,
    'Apple Pencil': true,
    'Magic Keyboard': false,
    'Logitech Mouse': false,
  };
  const [connected, setConnected] = useState<Record<string, boolean>>(initial);
  const devices = Object.keys(initial);

  return (
    <>
      <Group>
        <Row title="Bluetooth" subtitle={state.bluetooth ? 'On' : 'Off'}>
          <Toggle checked={state.bluetooth} onChange={(v) => update({ bluetooth: v })} ariaLabel="Bluetooth" />
        </Row>
      </Group>

      {state.bluetooth ? (
        <Group title="My Devices">
          {devices.map((name) => {
            const isOn = !!connected[name];
            return (
              <Row
                key={name}
                title={name}
                subtitle={isOn ? 'Connected' : 'Not Connected'}
                value={name === 'Apple Pencil' ? '100%' : undefined}
                onClick={() => {
                  setConnected((c) => ({ ...c, [name]: !c[name] }));
                  toast(isOn ? `${name} disconnected` : `${name} connected`);
                }}
              >
                {isOn && (
                  <span className="s-check">
                    <CheckIcon size={16} />
                  </span>
                )}
              </Row>
            );
          })}
        </Group>
      ) : (
        <div className="s-empty-card">Bluetooth is off. Turn it on to see devices.</div>
      )}
      <p className="s-note">Demo devices only. No real Bluetooth connection happens here.</p>
    </>
  );
}

function CellularPane() {
  const { state, update } = useOS();
  return (
    <>
      <Group>
        <Row title="Cellular Data" subtitle={state.cellular ? 'On' : 'Off'}>
          <Toggle checked={state.cellular} onChange={(v) => update({ cellular: v })} ariaLabel="Cellular Data" />
        </Row>
      </Group>
      <Group title="Cellular">
        <Row title="Carrier" value="Demo Mobile" />
        <Row title="Data Mode" value="5G Auto" />
        <Row title="Current Period" value="2.4 GB" />
        <Row title="Current Period Reset" value="1st of month" />
      </Group>
      <p className="s-note">Demo only: no SIM or mobile network is used by this page.</p>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Notifications, Sounds, Focus, Screen Time                           */
/* ------------------------------------------------------------------ */

function NotificationsPane() {
  const { state, update, clearNotifications, toast } = useOS();
  const [summary, setSummary] = useState(true);
  const apps: Array<{ key: string; label: string }> = [
    ...APP_LIST.map((a) => ({ key: a.id, label: APP_NAMES[a.id] })),
    { key: 'system', label: 'System' },
  ];

  return (
    <>
      <Group title="Notification Style">
        {apps.map((a) => (
          <Row key={a.key} title={a.label} subtitle="Banners, Sounds, Badges">
            <Toggle
              checked={state.appNotifications[a.key] !== false}
              onChange={(v) => update((s) => ({ appNotifications: { ...s.appNotifications, [a.key]: v } }))}
              ariaLabel={`${a.label} notifications`}
            />
          </Row>
        ))}
      </Group>
      <Group title="Options">
        <Row title="Show Previews" value="Always" />
        <Row title="Notification Summary" subtitle="Group alerts into a summary.">
          <Toggle checked={summary} onChange={setSummary} ariaLabel="Notification Summary" />
        </Row>
        <Row
          title="Clear All Notifications"
          danger
          onClick={() => {
            clearNotifications();
            toast('All notifications cleared');
          }}
        />
      </Group>
      <p className="s-note">
        {state.notifications.length === 1
          ? '1 notification saved right now. Toggle an app off to stop new alerts from it in this demo.'
          : `${state.notifications.length} notifications saved right now. Toggle an app off to stop new alerts from it in this demo.`}
      </p>
    </>
  );
}

function SoundsPane() {
  const { state, update, toast } = useOS();
  const [changeWithButtons, setChangeWithButtons] = useState(true);
  const [ringtone, setRingtone] = useState('Reflection');
  return (
    <>
      <Group title="Sound">
        <SliderRow
          title="Ringer and Alerts"
          value={state.volume}
          min={0}
          max={1}
          step={0.01}
          onChange={(v) => update({ volume: v })}
          display={`${Math.round(state.volume * 100)}%`}
        />
        <Row title="Change with Buttons" subtitle="Use the volume buttons to change alert volume.">
          <Toggle checked={changeWithButtons} onChange={setChangeWithButtons} ariaLabel="Change with Buttons" />
        </Row>
      </Group>
      <Group title="Sounds and Haptics">
        <Row
          title="Ringtone"
          value={<span data-no-i18n>{ringtone}</span>}
          onClick={() => {
            const next = ringtone === 'Reflection' ? 'Opening' : ringtone === 'Opening' ? 'Apex' : 'Reflection';
            setRingtone(next);
            toast('Ringtone set to', next);
          }}
        />
        <Row title="Text Tone" value={<span data-no-i18n>Note</span>} />
        <Row title="Keyboard Clicks">
          <Toggle
            checked={state.keyboardClicks}
            onChange={(v) => update({ keyboardClicks: v })}
            ariaLabel="Keyboard Clicks"
          />
        </Row>
      </Group>
      <p className="s-note">This demo has no sound. Volume changes here affect Control Center only.</p>
    </>
  );
}

function FocusPane() {
  const { state, update } = useOS();
  const [shareAcross, setShareAcross] = useState(true);
  return (
    <>
      <Group>
        <Row title="Do Not Disturb" subtitle="Hold new notifications and show a moon in the status bar.">
          <Toggle checked={state.dnd} onChange={(v) => update({ dnd: v })} ariaLabel="Do Not Disturb" />
        </Row>
      </Group>
      <Group title="Options">
        <Row title="Share Across Devices" subtitle="Use this Focus on all your devices (demo).">
          <Toggle checked={shareAcross} onChange={setShareAcross} ariaLabel="Share Across Devices" />
        </Row>
        <Row title="Focus Status" value={state.dnd ? 'On' : 'Off'} />
        <Row title="Allowed Notifications" value="People: Everyone" />
      </Group>
      <p className="s-note">When Do Not Disturb is on, a moon icon appears in the status bar.</p>
    </>
  );
}

function ScreenTimePane() {
  const bars = [42, 68, 35, 82, 58, 74, 46];
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  return (
    <>
      <div className="s-screentime-card">
        <div className="s-screentime-top">
          <div>
            <span>Today</span>
            <b>2 h 14 m</b>
          </div>
          <div className="s-screentime-badge">Sample data</div>
        </div>
        <div className="s-screentime-chart" aria-hidden="true">
          {bars.map((h, i) => (
            <div key={i} className={`s-st-bar ${i === 4 ? 'today' : ''}`}>
              <span style={{ height: `${h}%` }} />
              <small>{days[i]}</small>
            </div>
          ))}
        </div>
      </div>
      <Group title="Limits">
        <Row title="App Limits" value="None" />
        <Row title="Downtime" value="Off" />
        <Row title="Screen Distance" value="Off" />
        <Row title="Communication Limits" value="Everyone" />
      </Group>
      <p className="s-note">Screen Time numbers in this demo are sample data.</p>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* General                                                             */
/* ------------------------------------------------------------------ */

type GeneralSub = null | 'about' | 'softwareupdate' | 'storage' | 'datetime' | 'language' | 'reset';

const GENERAL_SUB_TITLES: Record<Exclude<GeneralSub, null>, string> = {
  about: 'About',
  softwareupdate: 'Software Update',
  storage: 'iPad Storage',
  datetime: 'Date & Time',
  language: 'Language & Region',
  reset: 'Transfer or Reset iPad',
};

const REGIONS = [
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'Germany',
  'France',
  'Japan',
  'South Korea',
  'Brazil',
  'India',
];

const AUTO_LOCK_OPTIONS = [
  { value: 1, label: '1 minute' },
  { value: 2, label: '2 minutes' },
  { value: 5, label: '5 minutes' },
  { value: 10, label: '10 minutes' },
  { value: 15, label: '15 minutes' },
  { value: 0, label: 'Never' },
];

const STORAGE_ITEMS = [
  { name: 'Apps', size: 6.2, color: '#0a84ff' },
  { name: 'Photos', size: 1.8, color: '#ff9f0a' },
  { name: 'iPadOS', size: 8.4, color: '#8e8e93' },
];

function GeneralPane({
  sub,
  setSub,
  openReset,
}: {
  sub: GeneralSub;
  setSub: (s: GeneralSub) => void;
  openReset: () => void;
}) {
  const { state, update, toast } = useOS();
  const [checkState, setCheckState] = useState<'idle' | 'checking' | 'done'>('idle');
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  if (sub === 'about') {
    return (
      <>
        <Group>
          <Row title="Name" value={state.deviceName} />
          <Row title="iPadOS Version" value="26.2 (Demo)" />
          <Row title="Model Name" value="iPad (Web Demo)" />
          <Row title="Model Number" value="WEB-2026" />
          <Row title="Serial Number" value="DEMO1234IPAD" />
        </Group>
        <Group>
          <Row title="Capacity" value="64 GB" />
          <Row title="Available" value="47.6 GB" />
          <Row title="Wi-Fi Address" value="8C:2D:AA:1F:9B:42" />
          <Row title="Bluetooth" value="8C:2D:AA:1F:9B:43" />
        </Group>
        <p className="s-note">
          iPadOS Web is a fan-made simulation built with React. It is not affiliated with Apple Inc. All
          values on this page are sample data.
        </p>
      </>
    );
  }

  if (sub === 'softwareupdate') {
    return (
      <>
        <div className="s-update-card">
          <div className="s-update-icon">
            <GearIcon size={26} />
          </div>
          <div className="s-update-text">
            <b>iPadOS 26.2</b>
            <span>
              {checkState === 'checking'
                ? 'Checking for updates…'
                : checkState === 'done'
                  ? "You're up to date."
                  : 'This demo is already up to date.'}
            </span>
          </div>
        </div>
        <Group>
          <Row title="Automatic Updates" value="On" />
          <Row title="Beta Updates" value="Off" />
        </Group>
        <button
          type="button"
          className="btn primary s-wide-btn"
          disabled={checkState === 'checking'}
          onClick={() => {
            setCheckState('checking');
            toast('Checking for updates…');
            timerRef.current = window.setTimeout(() => {
              setCheckState('done');
              toast('iPadOS 26.2 is up to date');
            }, 900);
          }}
        >
          {checkState === 'checking' ? 'Checking…' : checkState === 'done' ? 'Check Again' : 'Check for Updates'}
        </button>
        <p className="s-note">This demo has no real software updates. Checking is simulated.</p>
      </>
    );
  }

  if (sub === 'storage') {
    const used = STORAGE_ITEMS.reduce((a, b) => a + b.size, 0);
    const free = 64 - used;
    return (
      <>
        <div className="s-storage-card">
          <div className="s-storage-bar" aria-hidden="true">
            {STORAGE_ITEMS.map((it) => (
              <span key={it.name} style={{ width: `${(it.size / 64) * 100}%`, background: it.color }} />
            ))}
            <span className="s-storage-free" style={{ width: `${(free / 64) * 100}%` }} />
          </div>
          <div className="s-storage-legend">
            {STORAGE_ITEMS.map((it) => (
              <div key={it.name} className="s-storage-row">
                <span className="s-storage-dot" style={{ background: it.color }} />
                <span className="s-storage-name">{it.name}</span>
                <span className="s-storage-size">{it.size.toFixed(1)} GB</span>
              </div>
            ))}
            <div className="s-storage-row free">
              <span className="s-storage-dot" />
              <span className="s-storage-name">Free</span>
              <span className="s-storage-size">{free.toFixed(1)} GB</span>
            </div>
          </div>
        </div>
        <Group title="Recommendations">
          <Row title="Review Large Attachments" subtitle="Photos in this demo are generated art, so they take no space." value="None" />
          <Row title="Offload Unused Apps" subtitle="Not available in this demo." value="Off" />
        </Group>
        <p className="s-note">Storage numbers are sample data.</p>
      </>
    );
  }

  if (sub === 'datetime') {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';
    return (
      <>
        <Group>
          <Row title="24-Hour Time" subtitle="Show times like 21:41 instead of 9:41 PM.">
            <Toggle checked={state.hour24} onChange={(v) => update({ hour24: v })} ariaLabel="24-Hour Time" />
          </Row>
          <Row title="Set Automatically" value="On" />
          <Row title="Time Zone" value={tz} />
        </Group>
        <p className="s-note">
          Times use your device clock. The time zone comes from this browser. The 24-hour setting changes
          the clock everywhere in this demo.
        </p>
      </>
    );
  }

  if (sub === 'language') {
    return (
      <>
        <Group>
          <div className="s-select-row">
            <span className="s-row-title">Language</span>
            <select
              className="s-select"
              value={state.language}
              onChange={(e) => update({ language: e.target.value })}
              aria-label="Language"
            >
              {LANGUAGES.map((l) => (
                <option key={l.name} value={l.name} data-no-i18n>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
          <div className="s-select-row">
            <span className="s-row-title">Region</span>
            <select
              className="s-select"
              value={state.region}
              onChange={(e) => update({ region: e.target.value })}
              aria-label="Region"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </Group>
        <Group>
          <Row title="Language" value={state.language} />
          <Row title="Region" value={state.region} />
        </Group>
        <p className="s-note">
          The interface language changes right away. These choices are saved with your settings.
        </p>
      </>
    );
  }

  if (sub === 'reset') {
    return (
      <>
        <div className="s-empty-card">
          <b>Erase this iPad</b>
          <p>
            Erase All Content and Settings removes your demo account, notes, events, photos, messages,
            reminders, your Freeform sketch, and every setting from this browser. The iPad starts again
            at the setup screen.
          </p>
        </div>
        <Group>
          <Row title="Erase All Content and Settings" danger onClick={openReset} />
        </Group>
        <Group>
          <Row
            title="Reset Notifications"
            subtitle="Remove all notifications from Notification Center."
            onClick={() => {
              update({ notifications: [] });
              toast('Notifications cleared');
            }}
          />
          <Row
            title="Reset Home Screen Recents"
            subtitle="Clear the recent apps list used by the Dock and App Switcher."
            onClick={() => {
              update({ recentApps: [] });
              toast('Recent apps cleared');
            }}
          />
        </Group>
        <p className="s-note">Erasing cannot be undone. There is no backup in this demo.</p>
      </>
    );
  }

  return (
    <>
      <Group>
        <Row title="About" subtitle="Name, iPadOS version, model, and serial number." onClick={() => setSub('about')} />
        <Row title="Software Update" value="Up to date" onClick={() => setSub('softwareupdate')} />
        <Row title="iPad Storage" value="16.4 GB used" onClick={() => setSub('storage')} />
      </Group>
      <Group>
        <Row title="Date & Time" value={state.hour24 ? '24-Hour Time' : '12-Hour Time'} onClick={() => setSub('datetime')} />
        <Row title="Language & Region" value={`${state.language} · ${state.region}`} onClick={() => setSub('language')} />
      </Group>
      <Group>
        <Row title="Transfer or Reset iPad" onClick={() => setSub('reset')} />
      </Group>
      <p className="s-note">
        iPadOS Web demo · built with React. Not affiliated with Apple Inc. Erasing resets this browser
        only.
      </p>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Display, Home Screen, Multitasking, Accessibility                   */
/* ------------------------------------------------------------------ */

function DisplayPane() {
  const { state, update, toast } = useOS();
  const [autoBrightness, setAutoBrightness] = useState(true);
  return (
    <>
      <Group title="Appearance">
        <div className="s-segment-row">
          <span className="s-row-title">Theme</span>
          <Segmented
            value={state.theme}
            onChange={(v) => update({ theme: v })}
            options={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
              { value: 'auto', label: 'Automatic' },
            ]}
          />
        </div>
      </Group>
      <Group title="Brightness">
        <SliderRow
          title="Brightness"
          value={state.brightness}
          min={0.25}
          max={1}
          step={0.01}
          onChange={(v) => update({ brightness: v })}
          display={`${Math.round(state.brightness * 100)}%`}
        />
        <Row title="True Tone" subtitle="Adapt colors to the light around you (simulated).">
          <Toggle
            checked={state.trueTone}
            onChange={(v) => {
              update({ trueTone: v });
              toast(v ? 'True Tone on' : 'True Tone off');
            }}
            ariaLabel="True Tone"
          />
        </Row>
        <Row title="Night Shift" value="Off" />
        <Row title="Auto-Brightness">
          <Toggle checked={autoBrightness} onChange={setAutoBrightness} ariaLabel="Auto-Brightness" />
        </Row>
      </Group>
      <Group title="Lock">
        <div className="s-select-row">
          <span className="s-row-title">Auto-Lock</span>
          <select
            className="s-select"
            value={state.autoLock}
            onChange={(e) => update({ autoLock: Number(e.target.value) })}
            aria-label="Auto-Lock"
          >
            {AUTO_LOCK_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </Group>
      <p className="s-note">
        Brightness dims the whole screen right away. True Tone is simulated and changes nothing on your
        real display.
      </p>
    </>
  );
}

function HomePane() {
  const { state, update, resetHomeLayout, toast } = useOS();
  const [newApps, setNewApps] = useState<'home' | 'library'>('home');
  const widgetCount = state.homeItems.filter((it) => it.type === 'widget').length;
  return (
    <>
      <Group title="Dock">
        <Row title="Show Recent Apps in Dock" subtitle="Recent apps appear beside the dock apps.">
          <Toggle
            checked={state.showRecentInDock}
            onChange={(v) => update({ showRecentInDock: v })}
            ariaLabel="Show Recent Apps in Dock"
          />
        </Row>
      </Group>
      <Group title="Newly Downloaded Apps">
        <div className="s-segment-row">
          <span className="s-row-title">Add to</span>
          <Segmented
            value={newApps}
            onChange={setNewApps}
            options={[
              { value: 'home', label: 'Home Screen' },
              { value: 'library', label: 'App Library Only' },
            ]}
          />
        </div>
      </Group>
      <Group title="Home Screen">
        <Row title="Widgets on Home Screen" value={String(widgetCount)} />
        <Row
          title="Reset Home Screen Layout"
          subtitle="Restore all apps and remove widgets."
          onClick={() => {
            resetHomeLayout();
            toast('Home Screen reset');
          }}
        />
      </Group>
      <Group title="App Library">
        <Row title="All apps in this demo" value={String(APP_LIST.length)} />
        <Row title="Categories" value={String(LIBRARY_CATEGORIES.length)} />
      </Group>
      <p className="s-note">
        Tap Edit (or press and hold) on the Home Screen to add widgets and move items. Swipe or use the page
        dots to move between Today View, the Home Screen, and the App Library. Tap ••• at the top of an app
        for Split View, Slide Over, or window controls.
      </p>
    </>
  );
}

function MultitaskingPane() {
  const [multiple, setMultiple] = useState(true);
  const [gestures, setGestures] = useState(true);
  const [slideOver, setSlideOver] = useState(true);
  return (
    <>
      <Group title="Multitasking">
        <Row title="Allow Multiple Windows" subtitle="Open more than one app at a time.">
          <Toggle checked={multiple} onChange={setMultiple} ariaLabel="Allow Multiple Windows" />
        </Row>
        <Row title="Split View" subtitle="Place two apps side by side from the ••• menu.">
          <Toggle checked={multiple} onChange={setMultiple} ariaLabel="Split View" />
        </Row>
        <Row title="Slide Over" subtitle="Keep one app in a floating card over another app.">
          <Toggle checked={slideOver} onChange={setSlideOver} ariaLabel="Slide Over" />
        </Row>
      </Group>
      <Group title="Gestures">
        <Row title="Multitasking Gestures" subtitle="Drag up from the bottom bar to see open apps.">
          <Toggle checked={gestures} onChange={setGestures} ariaLabel="Multitasking Gestures" />
        </Row>
      </Group>
      <p className="s-note">
        The switches on this screen are visual only. Drag up on the bottom bar at any time to see all
        open apps in the App Switcher. Swipe a card up or click its × to close that app. Tap the bottom
        bar to go Home. In an app, tap ••• at the top center of the screen for Split View, Slide Over,
        or Close.
      </p>
    </>
  );
}

function AccessibilityPane() {
  const { state, update, toast } = useOS();
  const [contrast, setContrast] = useState(false);
  return (
    <>
      <Group title="Text">
        <SliderRow
          title="Text Size"
          value={state.textSize}
          min={0.85}
          max={1.3}
          step={0.05}
          onChange={(v) => update({ textSize: Number(v.toFixed(2)) })}
          display={`${Math.round(state.textSize * 100)}%`}
        />
        <Row
          title="Reset Text Size"
          onClick={() => {
            update({ textSize: 1 });
            toast('Text size reset to 100%');
          }}
        />
        <Row title="Bold Text" subtitle="Use heavier text in apps and widgets.">
          <Toggle checked={state.boldText} onChange={(v) => update({ boldText: v })} ariaLabel="Bold Text" />
        </Row>
      </Group>
      <Group title="Vision">
        <Row title="Reduce Motion" subtitle="Turn off sliding animations in this demo.">
          <Toggle
            checked={state.reduceMotion}
            onChange={(v) => update({ reduceMotion: v })}
            ariaLabel="Reduce Motion"
          />
        </Row>
        <Row title="Increase Contrast" subtitle="Stronger borders (visual toggle only).">
          <Toggle checked={contrast} onChange={setContrast} ariaLabel="Increase Contrast" />
        </Row>
        <Row title="VoiceOver" value="Not included" />
      </Group>
      <p className="s-note">Text Size scales the whole interface, up to 130%. Reset at any time.</p>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Wallpaper, Battery, Privacy, Passcode, Pencil, Siri                 */
/* ------------------------------------------------------------------ */

function WallpaperPane() {
  const { state, update } = useOS();
  return (
    <>
      <div className="wallpaper-preview" style={{ background: wallpaperCss(state.wallpaper) }}>
        <span className="wp-time">9:41</span>
        <span className="wp-date">
          {new Date().toLocaleDateString(getLocale(), { weekday: 'long', month: 'long', day: 'numeric' })}
        </span>
        <div className="wp-dock" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>
      <div className="wallpaper-current">
        <b>{wallpaperName(state.wallpaper)}</b>
        <span>Home Screen and Lock Screen</span>
      </div>

      <Group title="Choose a Wallpaper">
        <div className="wallpaper-grid">
          {WALLPAPERS.map((w) => (
            <button
              key={w.id}
              type="button"
              className={`wallpaper-swatch ${state.wallpaper === w.id ? 'selected' : ''}`}
              style={{ background: w.css }}
              onClick={() => update({ wallpaper: w.id })}
              aria-label={`Set wallpaper ${w.name}`}
              aria-pressed={state.wallpaper === w.id}
              title={w.name}
            >
              {state.wallpaper === w.id && (
                <span className="wallpaper-check">
                  <CheckIcon size={16} />
                </span>
              )}
              <span className="wallpaper-swatch-name">{w.name}</span>
            </button>
          ))}
        </div>
      </Group>
      <p className="s-note">
        Wallpapers are generated with CSS gradients, so nothing is downloaded. Your choice is saved in this
        browser.
      </p>
    </>
  );
}

function BatteryPane() {
  const { state, update } = useOS();
  const bars = [45, 70, 35, 60, 80, 30, 55, 65, 40, 75, 50, 60];
  return (
    <>
      <div className="battery-hero">
        <div className="battery-big-row">
          <b>78%</b>
          <span>{state.lowPower ? 'Low Power Mode is on' : 'Battery level'}</span>
        </div>
        <div className="battery-big" aria-hidden="true">
          <span style={{ width: '78%' }} className={state.lowPower ? 'low' : ''} />
        </div>
      </div>
      <Group>
        <Row title="Low Power Mode" subtitle="Reduces background activity (visual in this demo).">
          <Toggle
            checked={state.lowPower}
            onChange={(v) => update({ lowPower: v })}
            ariaLabel="Low Power Mode"
          />
        </Row>
      </Group>
      <Group title="Battery Usage">
        <div className="battery-chart" aria-hidden="true">
          {bars.map((h, i) => (
            <span key={i} style={{ height: `${h}%` }} />
          ))}
        </div>
        <Row title="Last 24 Hours" value="Sample data" />
      </Group>
      <Group title="Battery Health">
        <Row title="Maximum Capacity" value="100%" />
        <Row title="Peak Performance Capability" value="Normal" />
      </Group>
      <p className="s-note">Battery numbers are sample data. Low Power Mode turns the status bar battery yellow.</p>
    </>
  );
}

function PrivacyPane() {
  const [location, setLocation] = useState(true);
  const [analytics, setAnalytics] = useState(false);
  const [ads, setAds] = useState(true);
  return (
    <>
      <Group title="Location">
        <Row title="Location Services" subtitle="Allow apps to use your location (demo only).">
          <Toggle checked={location} onChange={setLocation} ariaLabel="Location Services" />
        </Row>
      </Group>
      <Group title="Tracking & Data">
        <Row title="Analytics & Improvements" subtitle="Share analytics with the developer.">
          <Toggle checked={analytics} onChange={setAnalytics} ariaLabel="Analytics & Improvements" />
        </Row>
        <Row title="Personalized Ads" subtitle="Demo toggle.">
          <Toggle checked={ads} onChange={setAds} ariaLabel="Personalized Ads" />
        </Row>
        <Row title="Allow Apps to Request to Track" value="Off" />
      </Group>
      <p className="s-note">
        Safari and Maps load real websites when you open them. Camera uses your device camera only after
        you allow it. The Messages live chat sends your chat name and messages through a free public test
        broker, where anyone can read them. Notes, events, photos, settings, and your demo account stay in
        this browser's local storage.
      </p>
    </>
  );
}

function PasscodePane({ openPassModal }: { openPassModal: (mode: 'set' | 'change' | 'off') => void }) {
  const { state, lock, toast } = useOS();
  return (
    <>
      <Group>
        <Row title="Passcode" value={state.passcode ? 'On' : 'Off'} />
        {state.passcode ? (
          <>
            <Row title="Change Passcode" onClick={() => openPassModal('change')} />
            <Row title="Turn Passcode Off" danger onClick={() => openPassModal('off')} />
          </>
        ) : (
          <Row
            title="Turn Passcode On"
            subtitle="Ask for a 4-digit passcode when you unlock the iPad."
            onClick={() => openPassModal('set')}
          />
        )}
      </Group>
      <Group>
        <Row title="Require Passcode" value="Immediately" />
      </Group>
      <button
        type="button"
        className="btn primary s-wide-btn"
        onClick={() => {
          lock();
          toast('iPad locked');
        }}
      >
        <LockIcon size={16} /> Lock Now
      </button>
      <p className="s-note">
        Lock the iPad any time with “Lock Now”. If a passcode is set, you must enter it on the Lock
        Screen. Auto-Lock is in Display &amp; Brightness.
      </p>
    </>
  );
}

function PencilPane() {
  const [scribble, setScribble] = useState(true);
  const [drawOnly, setDrawOnly] = useState(false);
  return (
    <>
      <div className="s-pencil-card">
        <div className="s-pencil-art">
          <PencilIcon size={30} />
        </div>
        <div>
          <b>Apple Pencil</b>
          <span>Connected · 100% battery (demo)</span>
        </div>
      </div>
      <Group>
        <Row title="Scribble" subtitle="Write in any text field and watch it turn into typed text.">
          <Toggle checked={scribble} onChange={setScribble} ariaLabel="Scribble" />
        </Row>
        <Row title="Only Draw with Apple Pencil" subtitle="Ignore finger input in drawing apps.">
          <Toggle checked={drawOnly} onChange={setDrawOnly} ariaLabel="Only Draw with Apple Pencil" />
        </Row>
      </Group>
      <p className="s-note">Apple Pencil is a demo device in this browser. Freeform accepts pen, finger, and mouse input.</p>
    </>
  );
}

function SiriPane() {
  const [heySiri, setHeySiri] = useState(true);
  const [locked, setLocked] = useState(false);
  const [suggestions, setSuggestions] = useState(true);
  return (
    <>
      <Group>
        <Row title="Listen for “Hey Siri”" subtitle="Demo toggle only.">
          <Toggle checked={heySiri} onChange={setHeySiri} ariaLabel="Listen for Hey Siri" />
        </Row>
        <Row title="Allow Siri When Locked">
          <Toggle checked={locked} onChange={setLocked} ariaLabel="Allow Siri When Locked" />
        </Row>
        <Row title="Suggestions" subtitle="Show app suggestions in Spotlight and the Dock.">
          <Toggle checked={suggestions} onChange={setSuggestions} ariaLabel="Suggestions" />
        </Row>
      </Group>
      <p className="s-note">Siri is not included in this demo. These toggles are here to show the Settings layout.</p>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Passcode modal                                                      */
/* ------------------------------------------------------------------ */

function PasscodeModal({
  mode,
  current,
  onClose,
  onResult,
}: {
  mode: 'set' | 'change' | 'off';
  current: string | null;
  onClose: () => void;
  onResult: (code: string | null) => void;
}) {
  const [stage, setStage] = useState<'verify' | 'enter' | 'confirm'>(mode === 'set' ? 'enter' : 'verify');
  const [first, setFirst] = useState('');
  const [error, setError] = useState('');
  const [resetKey, setResetKey] = useState(0);

  const title =
    stage === 'verify'
      ? 'Enter Current Passcode'
      : stage === 'enter'
        ? mode === 'change'
          ? 'New Passcode'
          : 'Create a Passcode'
        : 'Confirm New Passcode';
  const subtitle =
    stage === 'verify'
      ? mode === 'off'
        ? 'Enter your passcode to turn it off.'
        : 'Enter your current passcode to change it.'
      : stage === 'enter'
        ? 'Enter a new 4-digit passcode.'
        : 'Enter the same passcode again.';

  const onComplete = (code: string) => {
    if (stage === 'verify') {
      if (code === current) {
        if (mode === 'off') {
          onResult(null);
          return;
        }
        setStage('enter');
        setError('');
        setResetKey((k) => k + 1);
      } else {
        setError('Incorrect Passcode. Try Again.');
        setResetKey((k) => k + 1);
      }
    } else if (stage === 'enter') {
      setFirst(code);
      setStage('confirm');
      setError('');
      setResetKey((k) => k + 1);
    } else if (code === first) {
      onResult(first);
    } else {
      setError('Passcodes did not match. Try again.');
      setFirst('');
      setStage('enter');
      setResetKey((k) => k + 1);
    }
  };

  return (
    <PasscodePad
      title={title}
      subtitle={subtitle}
      error={error}
      resetKey={resetKey}
      onComplete={onComplete}
      onCancel={onClose}
      cancelLabel="Cancel"
    />
  );
}

/* ------------------------------------------------------------------ */
/* Settings shell                                                      */
/* ------------------------------------------------------------------ */

const SIDEBAR_GROUPS: Array<{ title: string; panes: SettingsPane[] }> = [
  { title: 'Network', panes: ['wifi', 'bluetooth', 'cellular'] },
  { title: 'Notifications & Focus', panes: ['notifications', 'sounds', 'focus', 'screentime'] },
  {
    title: 'General',
    panes: [
      'general',
      'display',
      'home',
      'multitasking',
      'accessibility',
      'wallpaper',
      'battery',
      'privacy',
      'passcode',
      'pencil',
      'siri',
    ],
  },
];

export function SettingsApp() {
  const { state, update, resetAll, lastLaunch, toast } = useOS();
  const [pane, setPane] = useState<SettingsPane>('account');
  const [query, setQuery] = useState('');
  const [generalSub, setGeneralSub] = useState<GeneralSub>(null);
  const [passModal, setPassModal] = useState<'set' | 'change' | 'off' | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (lastLaunch?.app === 'settings' && lastLaunch.arg) {
      if (SETTINGS_INDEX.some((s) => s.pane === lastLaunch.arg)) {
        setPane(lastLaunch.arg as SettingsPane);
        setGeneralSub(null);
        setQuery('');
      }
    }
  }, [lastLaunch]);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pane, generalSub]);

  const selectPane = (p: SettingsPane) => {
    setPane(p);
    setGeneralSub(null);
    setQuery('');
  };

  const paneValue = (p: SettingsPane): string | undefined => {
    switch (p) {
      case 'wifi':
        return state.wifi ? (state.wifiNetwork ?? 'On') : 'Off';
      case 'bluetooth':
        return state.bluetooth ? 'On' : 'Off';
      case 'cellular':
        return state.cellular ? 'On' : 'Off';
      case 'focus':
        return state.dnd ? 'On' : 'Off';
      case 'display':
        return state.theme === 'dark' ? 'Dark' : state.theme === 'light' ? 'Light' : 'Auto';
      case 'wallpaper':
        return wallpaperName(state.wallpaper);
      case 'battery':
        return state.lowPower ? 'Low Power' : '78%';
      case 'passcode':
        return state.passcode ? 'On' : 'Off';
      case 'general':
        return 'iPadOS 26.2';
      default:
        return undefined;
    }
  };

  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const q = norm(query);
  const searchResults = q
    ? SETTINGS_INDEX.filter((s) => norm(s.title).includes(q) || norm(s.keywords).includes(q))
    : [];

  const initials = state.account.signedIn ? initialsOf(state.account.name) : '';
  const title = pane === 'general' && generalSub ? GENERAL_SUB_TITLES[generalSub] : paneTitle(pane);

  let paneContent: ReactNode;
  switch (pane) {
    case 'account':
      paneContent = <AccountPane />;
      break;
    case 'wifi':
      paneContent = <WifiPane />;
      break;
    case 'bluetooth':
      paneContent = <BluetoothPane />;
      break;
    case 'cellular':
      paneContent = <CellularPane />;
      break;
    case 'notifications':
      paneContent = <NotificationsPane />;
      break;
    case 'sounds':
      paneContent = <SoundsPane />;
      break;
    case 'focus':
      paneContent = <FocusPane />;
      break;
    case 'screentime':
      paneContent = <ScreenTimePane />;
      break;
    case 'general':
      paneContent = (
        <GeneralPane sub={generalSub} setSub={setGeneralSub} openReset={() => setResetOpen(true)} />
      );
      break;
    case 'display':
      paneContent = <DisplayPane />;
      break;
    case 'home':
      paneContent = <HomePane />;
      break;
    case 'multitasking':
      paneContent = <MultitaskingPane />;
      break;
    case 'accessibility':
      paneContent = <AccessibilityPane />;
      break;
    case 'wallpaper':
      paneContent = <WallpaperPane />;
      break;
    case 'battery':
      paneContent = <BatteryPane />;
      break;
    case 'privacy':
      paneContent = <PrivacyPane />;
      break;
    case 'passcode':
      paneContent = <PasscodePane openPassModal={setPassModal} />;
      break;
    case 'pencil':
      paneContent = <PencilPane />;
      break;
    case 'siri':
      paneContent = <SiriPane />;
      break;
  }

  return (
    <div className="settings-app">
      <aside className="settings-sidebar">
        <div className="settings-side-title">Settings</div>

        <button
          type="button"
          className={`s-account-banner ${pane === 'account' ? 'active' : ''}`}
          onClick={() => selectPane('account')}
        >
          <span className={`s-account-avatar small ${state.account.signedIn ? '' : 'empty'}`}>
            {state.account.signedIn ? initials : <UserIcon size={18} />}
          </span>
          <span className="s-account-banner-text">
            <b>{state.account.signedIn ? state.account.name : 'Sign in to your Apple Account'}</b>
            <small>{state.account.signedIn ? state.account.email : 'Set up iCloud, the App Store, and more.'}</small>
          </span>
          <ChevronRightIcon size={14} className="s-side-chev" />
        </button>

        <div className="s-side-search">
          <SearchIcon size={15} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search settings"
            aria-label="Search settings"
          />
          {query && (
            <button
              type="button"
              className="s-side-search-clear"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <div className="settings-side-scroll">
          {q ? (
            <div className="s-side-results">
              <div className="s-side-group-title">Results</div>
              {searchResults.length === 0 && <div className="s-side-no-results">No settings found</div>}
              {searchResults.map((r) => (
                <button
                  key={r.pane}
                  type="button"
                  className="s-side-row"
                  onClick={() => selectPane(r.pane)}
                >
                  <PaneIcon pane={r.pane} />
                  <span className="s-side-label">{r.title}</span>
                  <ChevronRightIcon size={14} className="s-side-chev" />
                </button>
              ))}
            </div>
          ) : (
            SIDEBAR_GROUPS.map((g) => (
              <div key={g.title} className="s-side-group">
                <div className="s-side-group-title">{g.title}</div>
                {g.panes.map((p) => {
                  const val = paneValue(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      className={`s-side-row ${pane === p ? 'active' : ''}`}
                      onClick={() => selectPane(p)}
                    >
                      <PaneIcon pane={p} />
                      <span className="s-side-label">{paneTitle(p)}</span>
                      {val && <span className="s-side-value">{val}</span>}
                      <ChevronRightIcon size={14} className="s-side-chev" />
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </aside>

      <main className="settings-main" ref={mainRef}>
        <div className="settings-main-inner">
          {pane === 'general' && generalSub && (
            <button type="button" className="settings-back" onClick={() => setGeneralSub(null)}>
              <ChevronLeftIcon size={16} /> General
            </button>
          )}
          <h1 className="settings-title">{title}</h1>
          <div className="settings-pane" key={`${pane}-${generalSub ?? ''}`}>
            {paneContent}
          </div>
        </div>
      </main>

      {passModal && (
        <Modal title="Passcode" onClose={() => setPassModal(null)}>
          <PasscodeModal
            mode={passModal}
            current={state.passcode}
            onClose={() => setPassModal(null)}
            onResult={(code) => {
              update({ passcode: code });
              setPassModal(null);
              toast(code ? 'Passcode saved' : 'Passcode turned off');
            }}
          />
        </Modal>
      )}

      {resetOpen && (
        <Modal title="Erase All Content and Settings" onClose={() => setResetOpen(false)}>
          <div className="reset-confirm">
            <p>
              This erases all notes, events, photos, messages, reminders, your Freeform sketch, settings,
              notifications, and your demo account from this browser. The iPad returns to the setup
              screen.
            </p>
            <p className="reset-warn">This cannot be undone.</p>
            <div className="modal-actions">
              <button type="button" className="btn ghost" onClick={() => setResetOpen(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn danger"
                onClick={() => {
                  setResetOpen(false);
                  resetAll();
                }}
              >
                Erase iPad
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

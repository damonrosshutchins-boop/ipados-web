export type AppId =
  | 'settings'
  | 'safari'
  | 'notes'
  | 'photos'
  | 'camera'
  | 'calculator'
  | 'weather'
  | 'clock'
  | 'music'
  | 'calendar'
  | 'messages'
  | 'mail'
  | 'maps'
  | 'reminders'
  | 'files'
  | 'stocks'
  | 'freeform'
  | 'appstore'
  | 'tips';

export type AppOrSystem = AppId | 'system';

export type ThemeMode = 'light' | 'dark' | 'auto';

export type Phase = 'setup' | 'lock' | 'desktop';

export interface Account {
  signedIn: boolean;
  name: string;
  email: string;
}

export interface Note {
  id: string;
  title: string;
  body: string;
  updatedAt: number;
  pinned: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  /** Local date, YYYY-MM-DD */
  date: string;
  start: string;
  color: string;
}

export interface Photo {
  id: string;
  style: number;
  title: string;
  favorite: boolean;
  date: string;
  /** JPEG data URL for photos taken with Camera. Not set for generated artwork. */
  src?: string;
}

export interface OSNotification {
  id: string;
  app: AppOrSystem;
  title: string;
  body: string;
  time: number;
}

export interface Reminder {
  id: string;
  title: string;
  done: boolean;
  list: string;
}

export interface ChatMessage {
  id: string;
  fromMe: boolean;
  text: string;
  time: number;
}

export interface MessageThread {
  id: string;
  name: string;
  color: string;
  messages: ChatMessage[];
}

export type WidgetKind = 'clock' | 'weather' | 'calendar' | 'batteries' | 'photos' | 'notes';

export type WidgetSize = 'small' | 'medium';

export interface HomeAppItem {
  id: string;
  type: 'app';
  app: AppId;
}

export interface HomeWidgetItem {
  id: string;
  type: 'widget';
  kind: WidgetKind;
  size: WidgetSize;
}

export type HomeItem = HomeAppItem | HomeWidgetItem;

export interface OSState {
  version: number;
  setupComplete: boolean;
  account: Account;
  deviceName: string;
  passcode: string | null;
  theme: ThemeMode;
  wallpaper: string;
  brightness: number;
  volume: number;
  wifi: boolean;
  wifiNetwork: string | null;
  bluetooth: boolean;
  airplane: boolean;
  cellular: boolean;
  dnd: boolean;
  rotationLock: boolean;
  lowPower: boolean;
  trueTone: boolean;
  keyboardClicks: boolean;
  hour24: boolean;
  language: string;
  region: string;
  autoLock: number;
  textSize: number;
  boldText: boolean;
  reduceMotion: boolean;
  showRecentInDock: boolean;
  /** Display name for the public live chat in Messages. Empty until the user joins. */
  chatName: string;
  /** Random id that marks which live chat messages are yours. */
  chatId: string;
  appNotifications: Record<string, boolean>;
  notes: Note[];
  events: CalendarEvent[];
  reminders: Reminder[];
  threads: MessageThread[];
  sketch: string | null;
  photos: Photo[];
  notifications: OSNotification[];
  recentApps: AppId[];
  /** Ordered items on the Home Screen page: apps and widgets. */
  homeItems: HomeItem[];
}

import type { AppId, HomeItem, WidgetKind } from '../types';

export const APP_NAMES: Record<AppId, string> = {
  settings: 'Settings',
  safari: 'Safari',
  notes: 'Notes',
  photos: 'Photos',
  camera: 'Camera',
  calculator: 'Calculator',
  weather: 'Weather',
  clock: 'Clock',
  music: 'Music',
  calendar: 'Calendar',
  messages: 'Messages',
  mail: 'Mail',
  maps: 'Maps',
  reminders: 'Reminders',
  files: 'Files',
  stocks: 'Stocks',
  freeform: 'Freeform',
  appstore: 'App Store',
  tips: 'Tips',
};

export const APP_KEYWORDS: Record<AppId, string> = {
  settings: 'settings preferences options system',
  safari: 'safari browser web internet',
  notes: 'notes writing text memo',
  photos: 'photos gallery pictures images camera roll',
  camera: 'camera photo picture take shot capture lens selfie',
  calculator: 'calculator math numbers',
  weather: 'weather forecast temperature rain',
  clock: 'clock alarm stopwatch timer world time',
  music: 'music songs player playlist audio',
  calendar: 'calendar events schedule dates',
  messages: 'messages chat texting sms talk',
  mail: 'mail email inbox send messages',
  maps: 'maps directions places location navigation',
  reminders: 'reminders lists tasks to do checklist',
  files: 'files documents folders storage drive',
  stocks: 'stocks markets shares charts finance',
  freeform: 'freeform draw sketch canvas whiteboard',
  appstore: 'app store apps download install',
  tips: 'tips help guide how to learn',
};

export interface AppMeta {
  id: AppId;
  name: string;
  keywords: string;
}

export const APP_LIST: AppMeta[] = (Object.keys(APP_NAMES) as AppId[]).map((id) => ({
  id,
  name: APP_NAMES[id],
  keywords: APP_KEYWORDS[id],
}));

export const HOME_APPS: AppId[] = [
  'safari',
  'messages',
  'mail',
  'maps',
  'notes',
  'reminders',
  'files',
  'stocks',
  'freeform',
  'appstore',
  'tips',
  'photos',
  'camera',
  'calendar',
  'calculator',
  'clock',
  'weather',
  'music',
  'settings',
];

export const WIDGET_KINDS: WidgetKind[] = [
  'clock',
  'weather',
  'calendar',
  'batteries',
  'photos',
  'notes',
];

export const WIDGET_NAMES: Record<WidgetKind, string> = {
  clock: 'Clock',
  weather: 'Weather',
  calendar: 'Calendar',
  batteries: 'Batteries',
  photos: 'Photos',
  notes: 'Notes',
};

export const WIDGET_DESCRIPTIONS: Record<WidgetKind, string> = {
  clock: 'Analog clock with the time and date.',
  weather: 'Current conditions and the hourly forecast.',
  calendar: 'Today’s date and your upcoming events.',
  batteries: 'Battery levels for iPad and accessories.',
  photos: 'A mosaic of photos from your library.',
  notes: 'Your most recent note at a glance.',
};

export const MAX_HOME_WIDGETS = 12;

/** The app that opens when you tap a widget on the Home Screen. */
export const WIDGET_APP: Record<WidgetKind, AppId> = {
  clock: 'clock',
  weather: 'weather',
  calendar: 'calendar',
  batteries: 'settings',
  photos: 'photos',
  notes: 'notes',
};

/** The default Home Screen: every app, in the original order. */
export function defaultHomeItems(): HomeItem[] {
  return HOME_APPS.map((id) => ({ id: `app-${id}`, type: 'app' as const, app: id }));
}

export const DOCK_APPS: AppId[] = [
  'safari',
  'messages',
  'mail',
  'notes',
  'photos',
  'music',
  'calculator',
  'settings',
];

export type SettingsPane =
  | 'account'
  | 'wifi'
  | 'bluetooth'
  | 'cellular'
  | 'notifications'
  | 'sounds'
  | 'focus'
  | 'screentime'
  | 'general'
  | 'display'
  | 'home'
  | 'multitasking'
  | 'accessibility'
  | 'wallpaper'
  | 'battery'
  | 'privacy'
  | 'pencil'
  | 'siri'
  | 'passcode';

export interface SettingIndexItem {
  pane: SettingsPane;
  title: string;
  keywords: string;
  group: string;
}

export const SETTINGS_INDEX: SettingIndexItem[] = [
  { pane: 'account', title: 'Apple Account', keywords: 'sign in account apple id email password name', group: 'account' },
  { pane: 'wifi', title: 'Wi-Fi', keywords: 'wireless network internet router', group: 'network' },
  { pane: 'bluetooth', title: 'Bluetooth', keywords: 'airpods pencil keyboard devices', group: 'network' },
  { pane: 'cellular', title: 'Cellular', keywords: 'mobile data sim roaming', group: 'network' },
  { pane: 'notifications', title: 'Notifications', keywords: 'alerts banners badges previews', group: 'notifications' },
  { pane: 'sounds', title: 'Sounds', keywords: 'volume ringtone keyboard clicks', group: 'notifications' },
  { pane: 'focus', title: 'Focus', keywords: 'do not disturb dnd quiet', group: 'notifications' },
  { pane: 'screentime', title: 'Screen Time', keywords: 'usage limits downtime app limits', group: 'notifications' },
  { pane: 'general', title: 'General', keywords: 'about software update storage date time language reset erase', group: 'general' },
  { pane: 'display', title: 'Display & Brightness', keywords: 'light dark auto true tone auto-lock brightness', group: 'general' },
  { pane: 'home', title: 'Home Screen & App Library', keywords: 'dock recents icons', group: 'general' },
  { pane: 'multitasking', title: 'Multitasking & Gestures', keywords: 'split view gestures stage', group: 'general' },
  { pane: 'accessibility', title: 'Accessibility', keywords: 'text size bold reduce motion contrast voiceover', group: 'general' },
  { pane: 'wallpaper', title: 'Wallpaper', keywords: 'background lock screen home screen theme', group: 'general' },
  { pane: 'battery', title: 'Battery', keywords: 'low power mode charge usage', group: 'general' },
  { pane: 'privacy', title: 'Privacy & Security', keywords: 'location analytics tracking security', group: 'general' },
  { pane: 'passcode', title: 'Passcode', keywords: 'lock screen lock code security', group: 'general' },
  { pane: 'pencil', title: 'Apple Pencil', keywords: 'stylus scribble battery', group: 'general' },
  { pane: 'siri', title: 'Siri', keywords: 'assistant voice suggestions', group: 'general' },
];

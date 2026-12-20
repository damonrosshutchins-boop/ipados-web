import type { HomeItem, WidgetKind } from '../types';

export const LIBRARY_CATEGORY_NAMES = [
  'Communication',
  'Information',
  'Creativity',
  'Productivity',
  'Utilities',
  'System',
] as const;

export type LibraryCategory = (typeof LIBRARY_CATEGORY_NAMES)[number];

interface AppDefinition {
  id: string;
  name: string;
  keywords: string;
  /** App Library group. Leave out for apps that only show in Suggestions. */
  category?: LibraryCategory;
  /** Shows in the App Library "Suggestions" category. */
  suggested?: boolean;
  /** Dock position, from left to right. */
  dock?: number;
  /** Order inside the App Library group. Unranked apps come after ranked ones. */
  libraryRank?: number;
}

/**
 * The single app list. Array order is the default Home Screen order.
 * A new app also needs its glyph (AppIcon.tsx), its screen (apps/index.tsx),
 * its `.app-icon-<id>` background, and its `.preview-<id>` App Switcher card
 * style (both in base.css).
 */
export const APPS = [
  { id: 'safari', name: 'Safari', keywords: 'safari browser web internet', suggested: true, dock: 1 },
  { id: 'messages', name: 'Messages', keywords: 'messages chat texting sms talk', category: 'Communication', suggested: true, dock: 2 },
  { id: 'mail', name: 'Mail', keywords: 'mail email inbox send messages', category: 'Communication', dock: 3 },
  { id: 'maps', name: 'Maps', keywords: 'maps directions places location navigation', category: 'Information', libraryRank: 4 },
  { id: 'notes', name: 'Notes', keywords: 'notes writing text memo', category: 'Productivity', suggested: true, dock: 4 },
  { id: 'reminders', name: 'Reminders', keywords: 'reminders lists tasks to do checklist', category: 'Productivity' },
  { id: 'files', name: 'Files', keywords: 'files documents folders storage drive', category: 'Productivity' },
  { id: 'stocks', name: 'Stocks', keywords: 'stocks markets shares charts finance', category: 'Information', libraryRank: 3 },
  { id: 'freeform', name: 'Freeform', keywords: 'freeform draw sketch canvas whiteboard', category: 'Creativity', libraryRank: 3 },
  { id: 'appstore', name: 'App Store', keywords: 'app store apps download install', category: 'Utilities', libraryRank: 3 },
  { id: 'tips', name: 'Tips', keywords: 'tips help guide how to learn', category: 'Utilities', libraryRank: 4 },
  { id: 'photos', name: 'Photos', keywords: 'photos gallery pictures images camera roll', category: 'Creativity', libraryRank: 1, dock: 5 },
  { id: 'camera', name: 'Camera', keywords: 'camera photo picture take shot capture lens selfie', category: 'Creativity', libraryRank: 2 },
  { id: 'calendar', name: 'Calendar', keywords: 'calendar events schedule dates', category: 'Information', libraryRank: 2 },
  { id: 'calculator', name: 'Calculator', keywords: 'calculator math numbers', category: 'Utilities', libraryRank: 1, dock: 7 },
  { id: 'clock', name: 'Clock', keywords: 'clock alarm stopwatch timer world time', category: 'Utilities', libraryRank: 2 },
  { id: 'weather', name: 'Weather', keywords: 'weather forecast temperature rain', category: 'Information', libraryRank: 1 },
  { id: 'music', name: 'Music', keywords: 'music songs player playlist audio', category: 'Creativity', libraryRank: 4, suggested: true, dock: 6 },
  { id: 'settings', name: 'Settings', keywords: 'settings preferences options system', category: 'System', dock: 8 },
] as const satisfies readonly AppDefinition[];

export type AppId = (typeof APPS)[number]['id'];

export interface AppMeta {
  id: AppId;
  name: string;
  keywords: string;
}

interface AppMetadata extends AppMeta {
  category: LibraryCategory | null;
  suggested: boolean;
  dock: number | null;
  libraryRank: number | null;
}

const APP_META: AppMetadata[] = APPS.map((app) => ({
  id: app.id,
  name: app.name,
  keywords: app.keywords,
  category: 'category' in app ? app.category : null,
  suggested: 'suggested' in app && app.suggested,
  dock: 'dock' in app ? app.dock : null,
  libraryRank: 'libraryRank' in app ? app.libraryRank : null,
}));

export const APP_LIST: AppMeta[] = APP_META.map(({ id, name, keywords }) => ({
  id,
  name,
  keywords,
}));

export const APP_IDS: AppId[] = APP_META.map((app) => app.id);

export const APP_NAMES = Object.fromEntries(
  APP_META.map((app) => [app.id, app.name]),
) as Record<AppId, string>;

export const DOCK_APPS: AppId[] = APP_META.flatMap((app) =>
  app.dock === null ? [] : [{ id: app.id, dock: app.dock }],
)
  .sort((a, b) => a.dock - b.dock)
  .map((app) => app.id);

export const LIBRARY_CATEGORIES: Array<{ name: string; apps: AppId[] }> = [
  {
    name: 'Suggestions',
    apps: APP_META.filter((app) => app.suggested).map((app) => app.id),
  },
  ...LIBRARY_CATEGORY_NAMES.map((name) => ({
    name,
    apps: APP_META.filter((app) => app.category === name)
      .sort(
        (a, b) =>
          (a.libraryRank ?? Number.MAX_SAFE_INTEGER) - (b.libraryRank ?? Number.MAX_SAFE_INTEGER),
      )
      .map((app) => app.id),
  })),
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
  return APP_LIST.map((app) => ({ id: `app-${app.id}`, type: 'app' as const, app: app.id }));
}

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

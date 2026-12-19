import type { AppId } from '../types';

export const APP_NAMES: Record<AppId, string> = {
  settings: 'Settings',
  safari: 'Safari',
  notes: 'Notes',
  photos: 'Photos',
  calculator: 'Calculator',
  weather: 'Weather',
  clock: 'Clock',
  music: 'Music',
  calendar: 'Calendar',
};

export const APP_KEYWORDS: Record<AppId, string> = {
  settings: 'settings preferences options system',
  safari: 'safari browser web internet',
  notes: 'notes writing text memo',
  photos: 'photos gallery pictures images camera roll',
  calculator: 'calculator math numbers',
  weather: 'weather forecast temperature rain',
  clock: 'clock alarm stopwatch timer world time',
  music: 'music songs player playlist audio',
  calendar: 'calendar events schedule dates',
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
  'notes',
  'photos',
  'weather',
  'calendar',
  'calculator',
  'clock',
  'music',
  'settings',
];

export const DOCK_APPS: AppId[] = ['safari', 'notes', 'photos', 'calculator', 'music', 'settings'];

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

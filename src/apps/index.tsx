import type { ComponentType } from 'react';
import type { AppId } from '../types';
import { SettingsApp } from './SettingsApp';
import { SafariApp } from './SafariApp';
import { NotesApp } from './NotesApp';
import { PhotosApp } from './PhotosApp';
import { CameraApp } from './CameraApp';
import { CalculatorApp } from './CalculatorApp';
import { WeatherApp } from './WeatherApp';
import { ClockApp } from './ClockApp';
import { MusicApp } from './MusicApp';
import { CalendarApp } from './CalendarApp';
import { MessagesApp } from './MessagesApp';
import { MailApp } from './MailApp';
import { MapsApp } from './MapsApp';
import { RemindersApp } from './RemindersApp';
import { FilesApp } from './FilesApp';
import { StocksApp } from './StocksApp';
import { FreeformApp } from './FreeformApp';
import { AppStoreApp } from './AppStoreApp';
import { TipsApp } from './TipsApp';

export const APP_COMPONENTS: Record<AppId, ComponentType> = {
  settings: SettingsApp,
  safari: SafariApp,
  notes: NotesApp,
  photos: PhotosApp,
  camera: CameraApp,
  calculator: CalculatorApp,
  weather: WeatherApp,
  clock: ClockApp,
  music: MusicApp,
  calendar: CalendarApp,
  messages: MessagesApp,
  mail: MailApp,
  maps: MapsApp,
  reminders: RemindersApp,
  files: FilesApp,
  stocks: StocksApp,
  freeform: FreeformApp,
  appstore: AppStoreApp,
  tips: TipsApp,
};

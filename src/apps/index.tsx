import type { ComponentType } from 'react';
import type { AppId } from '../types';
import { SettingsApp } from './SettingsApp';
import { SafariApp } from './SafariApp';
import { NotesApp } from './NotesApp';
import { PhotosApp } from './PhotosApp';
import { CalculatorApp } from './CalculatorApp';
import { WeatherApp } from './WeatherApp';
import { ClockApp } from './ClockApp';
import { MusicApp } from './MusicApp';
import { CalendarApp } from './CalendarApp';

export const APP_COMPONENTS: Record<AppId, ComponentType> = {
  settings: SettingsApp,
  safari: SafariApp,
  notes: NotesApp,
  photos: PhotosApp,
  calculator: CalculatorApp,
  weather: WeatherApp,
  clock: ClockApp,
  music: MusicApp,
  calendar: CalendarApp,
};

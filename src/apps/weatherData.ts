export type WeatherIconKind = 'sun' | 'partly' | 'cloud' | 'rain';

export interface HourForecast {
  /** "Now" for the first slot, or a 24-hour hour number such as "15" rendered by the app. */
  time: string;
  /** Hour of day (0–23) for later slots; null for the "Now" slot. */
  hour: number | null;
  temp: number;
  icon: WeatherIconKind;
}

export interface DayForecast {
  day: string;
  low: number;
  high: number;
  icon: WeatherIconKind;
}

export interface CityWeather {
  id: string;
  name: string;
  region: string;
  temp: number;
  condition: string;
  high: number;
  low: number;
  feels: number;
  humidity: number;
  wind: string;
  uv: number;
  sunset: string;
  gradient: string;
  hourly: HourForecast[];
  daily: DayForecast[];
}

function makeHourly(base: number, icons: WeatherIconKind[]): HourForecast[] {
  const start = new Date().getHours();
  return icons.map((icon, i) => {
    const d = new Date();
    d.setHours(start + i, 0, 0, 0);
    const hour = d.getHours();
    return {
      time: i === 0 ? 'Now' : String(hour),
      hour: i === 0 ? null : hour,
      temp: i === 0 ? base : base + Math.round(Math.sin((i / (icons.length - 1)) * Math.PI) * 7) - 2,
      icon,
    };
  });
}

function makeDaily(low: number, high: number, icons: WeatherIconKind[]): DayForecast[] {
  const base = new Date();
  return icons.map((icon, i) => {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    return {
      day: i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' }),
      low: low + ((i % 3) - 1) * 2,
      high: high + (i % 2) * 2,
      icon,
    };
  });
}

export const WEATHER_CITIES: CityWeather[] = [
  {
    id: 'cupertino',
    name: 'Cupertino',
    region: 'My Location',
    temp: 72,
    condition: 'Sunny',
    high: 76,
    low: 58,
    feels: 74,
    humidity: 42,
    wind: '8 mph NW',
    uv: 4,
    sunset: '4:52 PM',
    gradient:
      'radial-gradient(80% 55% at 78% 6%, rgba(255,236,170,0.7) 0%, rgba(255,236,170,0) 62%), linear-gradient(180deg, #1f6fd0 0%, #5aa2ec 48%, #bfe0ff 100%)',
    hourly: makeHourly(72, ['sun', 'sun', 'sun', 'partly', 'partly', 'sun', 'sun', 'partly', 'cloud']),
    daily: makeDaily(58, 76, ['sun', 'sun', 'partly', 'partly', 'sun', 'sun', 'cloud']),
  },
  {
    id: 'london',
    name: 'London',
    region: 'United Kingdom',
    temp: 46,
    condition: 'Cloudy',
    high: 49,
    low: 41,
    feels: 43,
    humidity: 81,
    wind: '12 mph W',
    uv: 1,
    sunset: '3:54 PM',
    gradient:
      'radial-gradient(80% 55% at 70% 6%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 62%), linear-gradient(180deg, #3f4c63 0%, #6b7c93 50%, #a8b6c8 100%)',
    hourly: makeHourly(46, ['cloud', 'cloud', 'rain', 'rain', 'cloud', 'cloud', 'cloud', 'rain', 'cloud']),
    daily: makeDaily(41, 49, ['cloud', 'rain', 'rain', 'cloud', 'cloud', 'rain', 'cloud']),
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    region: 'Japan',
    temp: 54,
    condition: 'Partly Cloudy',
    high: 58,
    low: 47,
    feels: 52,
    humidity: 63,
    wind: '9 mph NE',
    uv: 2,
    sunset: '4:32 PM',
    gradient:
      'radial-gradient(80% 55% at 78% 6%, rgba(255,240,200,0.45) 0%, rgba(255,240,200,0) 62%), linear-gradient(180deg, #1c3f6e 0%, #4d7fb5 50%, #c7dcf2 100%)',
    hourly: makeHourly(54, ['partly', 'partly', 'sun', 'partly', 'cloud', 'cloud', 'partly', 'partly', 'cloud']),
    daily: makeDaily(47, 58, ['partly', 'sun', 'partly', 'cloud', 'rain', 'partly', 'sun']),
  },
  {
    id: 'newyork',
    name: 'New York',
    region: 'United States',
    temp: 39,
    condition: 'Light Rain',
    high: 43,
    low: 34,
    feels: 34,
    humidity: 88,
    wind: '14 mph NW',
    uv: 0,
    sunset: '4:31 PM',
    gradient:
      'radial-gradient(80% 55% at 78% 6%, rgba(255,214,150,0.45) 0%, rgba(255,214,150,0) 62%), linear-gradient(180deg, #264b8a 0%, #6e88c9 50%, #ffd9b8 100%)',
    hourly: makeHourly(39, ['rain', 'rain', 'cloud', 'cloud', 'partly', 'partly', 'cloud', 'rain', 'rain']),
    daily: makeDaily(34, 43, ['rain', 'cloud', 'partly', 'sun', 'partly', 'cloud', 'rain']),
  },
];

export function weatherIconChar(kind: WeatherIconKind): string {
  switch (kind) {
    case 'sun':
      return '☀️';
    case 'partly':
      return '⛅';
    case 'cloud':
      return '☁️';
    case 'rain':
      return '🌧️';
  }
}

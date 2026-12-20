import { useState } from 'react';
import { useOS } from '../state';
import { getLocale } from '../i18n';
import { WEATHER_CITIES, weatherIconChar } from './weatherData';

function hourLabel(hour: number, hour24: boolean): string {
  if (hour24) return `${String(hour).padStart(2, '0')}:00`;
  return new Date(2026, 0, 1, hour, 0).toLocaleTimeString(getLocale(), {
    hour: 'numeric',
    hourCycle: 'h12',
  });
}

export function WeatherApp() {
  const { state } = useOS();
  const [cityId, setCityId] = useState(WEATHER_CITIES[0].id);
  const [pickerOpen, setPickerOpen] = useState(false);
  const city = WEATHER_CITIES.find((c) => c.id === cityId) ?? WEATHER_CITIES[0];

  const maxT = Math.max(...city.daily.map((d) => d.high));
  const minT = Math.min(...city.daily.map((d) => d.low));
  const span = Math.max(1, maxT - minT);

  const details = [
    { label: 'Feels Like', value: `${city.feels}°` },
    { label: 'Humidity', value: `${city.humidity}%` },
    { label: 'Wind', value: city.wind },
    { label: 'UV Index', value: String(city.uv) },
    { label: 'Sunset', value: city.sunset },
    { label: 'Condition', value: city.condition },
  ];

  return (
    <div className="weather-app" style={{ background: city.gradient }}>
      <header className="weather-top">
        <span className="weather-top-title">Weather</span>
        <button type="button" className="weather-cities-btn" onClick={() => setPickerOpen(true)}>
          Cities
        </button>
      </header>

      <div className="weather-scroll">
        <div className="weather-inner">
          <div className="weather-hero">
            <div className="weather-city-name">{city.name}</div>
            <div className="weather-region">{city.region}</div>
            <div className="weather-temp">{city.temp}°</div>
            <div className="weather-cond">{city.condition}</div>
            <div className="weather-hl">
              H: {city.high}° &nbsp; L: {city.low}°
            </div>
          </div>

          <div className="weather-card">
            <div className="weather-card-label">Hourly Forecast</div>
            <div className="weather-hours-row">
              {city.hourly.map((h, i) => (
                <div key={h.hour ?? `now-${i}`} className="weather-hour">
                  <span className="weather-hour-time">
                    {h.hour === null ? 'Now' : hourLabel(h.hour, state.hour24)}
                  </span>
                  <span className="weather-emoji" aria-hidden="true">
                    {weatherIconChar(h.icon)}
                  </span>
                  <b>{h.temp}°</b>
                </div>
              ))}
            </div>
          </div>

          <div className="weather-card">
            <div className="weather-card-label">7-Day Forecast</div>
            <div className="weather-days">
              {city.daily.map((d) => {
                const left = ((d.low - minT) / span) * 100;
                const width = Math.max(8, ((d.high - d.low) / span) * 100);
                return (
                  <div key={d.day} className="weather-day">
                    <span className="weather-day-name">{d.day}</span>
                    <span className="weather-emoji" aria-hidden="true">
                      {weatherIconChar(d.icon)}
                    </span>
                    <span className="weather-day-low">{d.low}°</span>
                    <span className="weather-day-bar">
                      <span style={{ left: `${left}%`, width: `${Math.min(width, 100 - left)}%` }} />
                    </span>
                    <span className="weather-day-high">{d.high}°</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="weather-details-grid">
            {details.map((d) => (
              <div key={d.label} className="weather-card weather-detail">
                <span className="weather-detail-label">{d.label}</span>
                <b>{d.value}</b>
              </div>
            ))}
          </div>

          <p className="weather-note">Sample weather data for this demo. No live weather service is used.</p>
        </div>
      </div>

      {pickerOpen && (
        <div
          className="weather-picker-backdrop"
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) setPickerOpen(false);
          }}
        >
          <div className="weather-picker" role="dialog" aria-label="Choose a city">
            <h3>Cities</h3>
            <div className="weather-picker-list">
              {WEATHER_CITIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`weather-city-row ${c.id === cityId ? 'active' : ''}`}
                  onClick={() => {
                    setCityId(c.id);
                    setPickerOpen(false);
                  }}
                >
                  <span className="weather-city-row-text">
                    <b>{c.name}</b>
                    <small>
                      {c.region} · {c.condition}
                    </small>
                  </span>
                  <span className="weather-city-row-temp">{c.temp}°</span>
                </button>
              ))}
            </div>
            <button type="button" className="btn ghost" onClick={() => setPickerOpen(false)}>
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

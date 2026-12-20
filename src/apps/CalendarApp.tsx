import { useMemo, useState } from 'react';
import { useOS } from '../state';
import { dateKey, formatHHMM, monthGrid, parseDateKey, uid, useNow } from '../hooks';
import type { CalendarEvent } from '../types';
import { Modal } from '../components/ui';
import { getLocale } from '../i18n';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
  TrashIcon,
} from '../icons';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const COLORS = ['red', 'orange', 'green', 'blue', 'purple'];

function AddEventForm({
  defaultDate,
  onSave,
  onCancel,
}: {
  defaultDate: string;
  onSave: (ev: Omit<CalendarEvent, 'id'>) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [start, setStart] = useState('09:00');
  const [color, setColor] = useState('blue');
  const [error, setError] = useState('');

  const submit = () => {
    if (!title.trim()) {
      setError('Enter a title for the event.');
      return;
    }
    if (!date) {
      setError('Choose a date for the event.');
      return;
    }
    onSave({ title: title.trim(), date, start: start || '09:00', color });
  };

  return (
    <form
      className="event-form"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label className="field">
        <span>Title</span>
        <input
          autoFocus
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError('');
          }}
          placeholder="Event title"
        />
      </label>
      <div className="event-form-row">
        <label className="field">
          <span>Date</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="field">
          <span>Starts</span>
          <input type="time" value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
      </div>
      <div className="field">
        <span>Color</span>
        <div className="color-swatches" role="radiogroup" aria-label="Event color">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={color === c}
              aria-label={c}
              title={c}
              className={`swatch color-${c} ${color === c ? 'active' : ''}`}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
      </div>
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      <div className="modal-actions">
        <button type="button" className="btn ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn primary">
          Add Event
        </button>
      </div>
    </form>
  );
}

export function CalendarApp() {
  const { state, update } = useOS();
  const now = useNow(60000);
  const today = new Date();
  const todayK = dateKey(today);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedKey, setSelectedKey] = useState(todayK);
  const [formOpen, setFormOpen] = useState(false);
  const [formSeed, setFormSeed] = useState(0);

  const days = useMemo(() => monthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const ev of state.events) {
      const arr = map.get(ev.date) ?? [];
      arr.push(ev);
      map.set(ev.date, arr);
    }
    for (const arr of map.values()) arr.sort((a, b) => a.start.localeCompare(b.start));
    return map;
  }, [state.events]);

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString(getLocale(), {
    month: 'long',
    year: 'numeric',
  });

  const stepMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const goToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedKey(todayK);
  };

  const selectedDate = parseDateKey(selectedKey);
  const selectedLabel = selectedDate.toLocaleDateString(getLocale(), {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  const selectedEvents = eventsByDate.get(selectedKey) ?? [];

  const addEvent = (ev: Omit<CalendarEvent, 'id'>) => {
    update((s) => ({ events: [...s.events, { ...ev, id: uid('ev') }] }));
    setSelectedKey(ev.date);
    const d = parseDateKey(ev.date);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setFormOpen(false);
  };

  const deleteEvent = (id: string) => {
    update((s) => ({ events: s.events.filter((e) => e.id !== id) }));
  };

  return (
    <div className="calendar-app">
      <header className="calendar-head">
        <div className="calendar-title-wrap">
          <h1>{monthTitle}</h1>
          <span className="calendar-today-label">{now.toLocaleDateString(getLocale(), { weekday: 'long' })}</span>
        </div>
        <div className="calendar-nav">
          <button type="button" className="calendar-nav-btn" onClick={() => stepMonth(-1)} aria-label="Previous month">
            <ChevronLeftIcon size={18} />
          </button>
          <button type="button" className="calendar-today-btn" onClick={goToday}>
            Today
          </button>
          <button type="button" className="calendar-nav-btn" onClick={() => stepMonth(1)} aria-label="Next month">
            <ChevronRightIcon size={18} />
          </button>
        </div>
      </header>

      <div className="calendar-layout">
        <div className="calendar-month">
          <div className="calendar-weekdays" aria-hidden="true">
            {WEEKDAYS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <div className="calendar-grid" role="grid" aria-label={monthTitle}>
            {days.map((d) => {
              const k = dateKey(d);
              const inMonth = d.getMonth() === viewMonth;
              const isToday = k === todayK;
              const isSelected = k === selectedKey;
              const list = eventsByDate.get(k) ?? [];
              return (
                <button
                  key={k}
                  type="button"
                  role="gridcell"
                  className={`cal-cell ${inMonth ? '' : 'outside'} ${isToday ? 'today' : ''} ${
                    isSelected ? 'selected' : ''
                  }`}
                  onClick={() => setSelectedKey(k)}
                  aria-label={`${d.toLocaleDateString(getLocale(), {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}, ${list.length} ${list.length === 1 ? 'event' : 'events'}`}
                  aria-selected={isSelected}
                >
                  <span className="cal-daynum">{d.getDate()}</span>
                  <span className="cal-cell-events">
                    {list.slice(0, 2).map((ev) => (
                      <span
                        key={ev.id}
                        className={`cal-event color-${ev.color}`}
                        data-no-i18n={/^ev-\d+$/.test(ev.id) ? undefined : ''}
                      >
                        {ev.title}
                      </span>
                    ))}
                    {list.length > 2 && <span className="cal-more">+{list.length - 2} more</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="calendar-day-panel" aria-label="Events for selected day">
          <div className="calendar-day-head">
            <div>
              <h2>{selectedLabel}</h2>
              <span>
                {selectedEvents.length} {selectedEvents.length === 1 ? 'event' : 'events'}
              </span>
            </div>
          </div>
          <div className="calendar-day-events">
            {selectedEvents.length === 0 && (
              <div className="calendar-no-events">
                <b>No Events</b>
                <span>Tap “Add Event” to plan something for this day.</span>
              </div>
            )}
            {selectedEvents.map((ev) => (
              <div key={ev.id} className="calendar-event-row">
                <span className={`cal-event-bar color-${ev.color}`} />
                <div className="calendar-event-text">
                  <b data-no-i18n={/^ev-\d+$/.test(ev.id) ? undefined : ''}>{ev.title}</b>
                  <small>{formatHHMM(ev.start, state.hour24)}</small>
                </div>
                <button
                  type="button"
                  className="icon-btn small"
                  onClick={() => deleteEvent(ev.id)}
                  aria-label="Delete event"
                  title="Delete event"
                >
                  <TrashIcon size={15} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn primary calendar-add-btn"
            onClick={() => {
              setFormSeed((s) => s + 1);
              setFormOpen(true);
            }}
          >
            <PlusIcon size={16} /> Add Event
          </button>
        </aside>
      </div>

      {formOpen && (
        <Modal title="New Event" onClose={() => setFormOpen(false)}>
          <AddEventForm
            key={formSeed}
            defaultDate={selectedKey}
            onSave={addEvent}
            onCancel={() => setFormOpen(false)}
          />
        </Modal>
      )}
    </div>
  );
}

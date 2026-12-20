import { useState, type FormEvent } from 'react';
import { useOS } from '../state';
import { formatDateLong, uid } from '../hooks';
import { CheckIcon, PlusIcon, TrashIcon } from '../icons';

const isSeedReminder = (id: string) => /^rem-\d+$/.test(id);

export function RemindersApp() {
  const { state, update, toast } = useOS();
  const [draft, setDraft] = useState('');
  const open = state.reminders.filter((r) => !r.done);
  const done = state.reminders.filter((r) => r.done);

  const add = (e: FormEvent) => {
    e.preventDefault();
    const title = draft.trim();
    if (!title) return;
    update((s) => ({
      reminders: [...s.reminders, { id: uid('rem'), title, done: false, list: 'Reminders' }],
    }));
    setDraft('');
  };

  const toggle = (id: string) => {
    update((s) => ({
      reminders: s.reminders.map((r) => (r.id === id ? { ...r, done: !r.done } : r)),
    }));
  };

  const remove = (id: string) => {
    update((s) => ({ reminders: s.reminders.filter((r) => r.id !== id) }));
    toast('Reminder deleted');
  };

  const row = (r: (typeof state.reminders)[number]) => (
    <div key={r.id} className={`reminder-row ${r.done ? 'done' : ''}`}>
      <button
        type="button"
        className={`reminder-check ${r.done ? 'checked' : ''}`}
        onClick={() => toggle(r.id)}
        aria-label={r.done ? 'Mark as not done' : 'Mark as done'}
        aria-pressed={r.done}
      >
        {r.done && <CheckIcon size={13} />}
      </button>
      <span className="reminder-title" data-no-i18n={isSeedReminder(r.id) ? undefined : ''}>
        {r.title}
      </span>
      <button
        type="button"
        className="reminder-del"
        onClick={() => remove(r.id)}
        aria-label="Delete reminder"
      >
        <TrashIcon size={15} />
      </button>
    </div>
  );

  return (
    <div className="reminders-app">
      <div className="reminders-inner">
        <header className="reminders-head">
          <div className="reminders-date">{formatDateLong(new Date())}</div>
          <h1>Reminders</h1>
          <p className="reminders-sub">
            {`${open.length} open · ${done.length} done · saved in this browser`}
          </p>
        </header>

        <form className="reminder-add" onSubmit={add}>
          <button
            type="button"
            className="reminder-add-btn"
            onClick={() => {
              const input = document.getElementById('reminder-input') as HTMLInputElement | null;
              input?.focus();
            }}
            aria-label="New reminder"
            tabIndex={-1}
          >
            <PlusIcon size={18} />
          </button>
          <input
            id="reminder-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="New Reminder"
            aria-label="New reminder"
          />
          {draft.trim() && (
            <button type="submit" className="btn primary small reminder-save">
              Add
            </button>
          )}
        </form>

        <div className="reminders-group-title">To Do</div>
        <div className="reminders-list">
          {open.length === 0 ? (
            <div className="reminders-empty">All done. Add a new reminder above.</div>
          ) : (
            open.map(row)
          )}
        </div>

        {done.length > 0 && (
          <>
            <div className="reminders-group-title">Completed</div>
            <div className="reminders-list">{done.map(row)}</div>
          </>
        )}
      </div>
    </div>
  );
}

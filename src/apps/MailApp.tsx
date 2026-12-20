import { useState, type FormEvent } from 'react';
import { useOS } from '../state';
import { uid } from '../hooks';
import { getLocale } from '../i18n';
import { Modal } from '../components/ui';
import { ChevronLeftIcon, PencilIcon, ReloadIcon, TrashIcon } from '../icons';

type BoxId = 'inbox' | 'sent' | 'drafts' | 'trash';

interface Mail {
  id: string;
  box: BoxId;
  from: string;
  fromEmail: string;
  to: string;
  subject: string;
  body: string;
  time: number;
  read: boolean;
}

const BOXES: Array<{ id: BoxId; name: string }> = [
  { id: 'inbox', name: 'Inbox' },
  { id: 'sent', name: 'Sent' },
  { id: 'drafts', name: 'Drafts' },
  { id: 'trash', name: 'Trash' },
];

const minsAgo = (m: number) => Date.now() - m * 60000;

function makeMails(): Mail[] {
  return [
    {
      id: 'mail-1',
      box: 'inbox',
      from: 'Maya Chen',
      fromEmail: 'maya@example.com',
      to: 'Alex Rivera',
      subject: 'Lunch today?',
      body: 'Hi Alex,\n\nAre we still on for lunch at 12:30? There is a new cafe near the library with outdoor tables.\n\nSee you there!\nMaya',
      time: minsAgo(42),
      read: false,
    },
    {
      id: 'mail-2',
      box: 'inbox',
      from: 'Design Weekly',
      fromEmail: 'news@example.com',
      to: 'Alex Rivera',
      subject: 'Five ideas for a cleaner home screen',
      body: 'This week we look at icon grids, widget sizes, and how to keep a home screen calm.\n\n1. Use fewer colors on one page.\n2. Group apps by task, not by name.\n3. Let widgets show one thing well.\n\nRead the full issue on the web.',
      time: minsAgo(60 * 5),
      read: false,
    },
    {
      id: 'mail-3',
      box: 'inbox',
      from: 'City Library',
      fromEmail: 'library@example.com',
      to: 'Alex Rivera',
      subject: 'Your hold is ready',
      body: 'Hello,\n\nThe book you put on hold is ready to pick up. Please collect it at the front desk within seven days.\n\nThank you,\nCity Library',
      time: minsAgo(60 * 26),
      read: true,
    },
    {
      id: 'mail-4',
      box: 'inbox',
      from: 'Dr. Patel',
      fromEmail: 'clinic@example.com',
      to: 'Alex Rivera',
      subject: 'Appointment reminder',
      body: 'This is a reminder for your check-up next Tuesday at 9:00 AM.\n\nPlease arrive ten minutes early and bring your list of questions.',
      time: minsAgo(60 * 50),
      read: true,
    },
    {
      id: 'mail-5',
      box: 'inbox',
      from: 'Trail Gear Shop',
      fromEmail: 'orders@example.com',
      to: 'Alex Rivera',
      subject: 'Your order has shipped',
      body: 'Good news! Your order is on the way.\n\nItems: 1 x day pack, 1 x water bottle\nExpected delivery: 3 to 5 days\n\nThank you for shopping with us.',
      time: minsAgo(60 * 74),
      read: true,
    },
    {
      id: 'mail-6',
      box: 'sent',
      from: 'Alex Rivera',
      fromEmail: 'alex@example.com',
      to: 'Sam Lee',
      subject: 'Notes from the meeting',
      body: 'Hi Sam,\n\nHere are the notes from today. I saved the action items in the Reminders app.\n\nThanks,\nAlex',
      time: minsAgo(60 * 30),
      read: true,
    },
    {
      id: 'mail-7',
      box: 'drafts',
      from: 'Alex Rivera',
      fromEmail: 'alex@example.com',
      to: 'team@example.com',
      subject: 'Ideas for Friday',
      body: 'A short draft that is not sent yet.\n\n- Bring the demo iPad\n- Try Split View with Maps and Safari',
      time: minsAgo(60 * 12),
      read: true,
    },
  ];
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

function isSeedMail(id: string): boolean {
  return /^mail-\d+$/.test(id);
}

function fmtDate(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString(getLocale(), { hour: 'numeric', minute: '2-digit' });
  }
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return 'Yesterday';
  return d.toLocaleDateString(getLocale(), { month: 'short', day: 'numeric' });
}

export function MailApp() {
  const { toast } = useOS();
  const [mails, setMails] = useState<Mail[]>(() => makeMails());
  const [box, setBox] = useState<BoxId>('inbox');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'read'>('list');
  const [composeOpen, setComposeOpen] = useState(false);
  const [draftTo, setDraftTo] = useState('');
  const [draftSubject, setDraftSubject] = useState('');
  const [draftBody, setDraftBody] = useState('');

  const visible = mails.filter((m) => m.box === box).sort((a, b) => b.time - a.time);
  const selected = visible.find((m) => m.id === selectedId) ?? null;
  const unread = (b: BoxId) => mails.filter((m) => m.box === b && !m.read).length;

  const select = (m: Mail) => {
    setSelectedId(m.id);
    setMobileView('read');
    if (!m.read) {
      setMails((list) => list.map((x) => (x.id === m.id ? { ...x, read: true } : x)));
    }
  };

  const openBox = (b: BoxId) => {
    setBox(b);
    setSelectedId(null);
    setMobileView('list');
  };

  const deleteSelected = () => {
    if (!selected) return;
    setMails((list) => list.map((m) => (m.id === selected.id ? { ...m, box: 'trash' } : m)));
    setSelectedId(null);
    setMobileView('list');
    toast('Message moved to Trash');
  };

  const toggleUnread = () => {
    if (!selected) return;
    setMails((list) => list.map((m) => (m.id === selected.id ? { ...m, read: !m.read } : m)));
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    const to = draftTo.trim();
    const subject = draftSubject.trim() || '(No Subject)';
    const body = draftBody.trim();
    if (!to || !body) {
      toast('Add a recipient and a message.');
      return;
    }
    setMails((list) => [
      {
        id: uid('mail'),
        box: 'sent',
        from: 'Alex Rivera',
        fromEmail: 'alex@example.com',
        to,
        subject,
        body,
        time: Date.now(),
        read: true,
      },
      ...list,
    ]);
    setComposeOpen(false);
    setDraftTo('');
    setDraftSubject('');
    setDraftBody('');
    toast('Message sent (demo)');
  };

  return (
    <div className="mail-app">
      <aside className="mail-sidebar">
        <header className="mail-side-head">
          <h1>Mail</h1>
          <button
            type="button"
            className="mail-compose-btn"
            onClick={() => setComposeOpen(true)}
            aria-label="New message"
            title="New message"
          >
            <PencilIcon size={16} />
          </button>
        </header>
        <div className="mail-boxes">
          <div className="mail-boxes-title">Mailboxes</div>
          {BOXES.map((b) => (
            <button
              key={b.id}
              type="button"
              className={`mail-box ${box === b.id ? 'active' : ''}`}
              onClick={() => openBox(b.id)}
            >
              <span>{b.name}</span>
              {unread(b.id) > 0 && <b className="mail-box-count">{unread(b.id)}</b>}
            </button>
          ))}
        </div>
        <p className="mail-note">
          Demo mailbox. New messages and read marks are kept while this tab is open.
        </p>
      </aside>

      <div className="mail-body">
      <section className={`mail-list-pane ${mobileView === 'read' ? 'mobile-hidden' : ''}`}>
        <header className="mail-list-head">
          <h2>{BOXES.find((b) => b.id === box)?.name}</h2>
          <span>
            {visible.length} {visible.length === 1 ? 'message' : 'messages'}
          </span>
        </header>
        <div className="mail-list">
          {visible.length === 0 && <div className="mail-empty">No messages in this mailbox.</div>}
          {visible.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`mail-row ${m.read ? '' : 'unread'} ${m.id === selectedId ? 'active' : ''}`}
              onClick={() => select(m)}
            >
              <span className="mail-dot" aria-hidden="true" />
              <span className="mail-row-main">
                <span className="mail-row-top">
                  <b data-no-i18n={isSeedMail(m.id) ? undefined : ''}>{m.from}</b>
                  <small>{fmtDate(m.time)}</small>
                </span>
                <span className="mail-row-subject" data-no-i18n={isSeedMail(m.id) ? undefined : ''}>
                  {m.subject}
                </span>
                <span className="mail-row-snippet" data-no-i18n={isSeedMail(m.id) ? undefined : ''}>
                  {m.body}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className={`mail-reader ${mobileView === 'list' ? 'mobile-hidden' : ''}`}>
        {selected ? (
          <>
            <div className="mail-reader-tools">
              <button
                type="button"
                className="mail-tool mail-back"
                onClick={() => setMobileView('list')}
                aria-label="Back to messages"
              >
                <ChevronLeftIcon size={20} />
              </button>
              <div className="mail-tool-spacer" />
              <button
                type="button"
                className="mail-tool"
                onClick={toggleUnread}
                title={selected.read ? 'Mark as unread' : 'Mark as read'}
                aria-label={selected.read ? 'Mark as unread' : 'Mark as read'}
              >
                <ReloadIcon size={17} />
              </button>
              <button
                type="button"
                className="mail-tool"
                onClick={deleteSelected}
                title="Move to Trash"
                aria-label="Move to Trash"
              >
                <TrashIcon size={17} />
              </button>
            </div>
            <div className="mail-reader-scroll">
              <h2 className="mail-subject" data-no-i18n={isSeedMail(selected.id) ? undefined : ''}>
                {selected.subject}
              </h2>
              <div className="mail-from">
                <span className="msg-avatar small" style={{ background: '#8e8e93' }}>
                  {initialsOf(selected.from)}
                </span>
                <div className="mail-from-text">
                  <b data-no-i18n={isSeedMail(selected.id) ? undefined : ''}>{selected.from}</b>
                  <small>
                    To: <span data-no-i18n={isSeedMail(selected.id) ? undefined : ''}>{selected.to}</span>
                  </small>
                </div>
                <span className="mail-date">{fmtDate(selected.time)}</span>
              </div>
              <div className="mail-body">
                <p style={{ whiteSpace: 'pre-wrap' }} data-no-i18n={isSeedMail(selected.id) ? undefined : ''}>
                  {selected.body}
                </p>
              </div>
            </div>
          </>
        ) : (
          <div className="mail-reader-empty">Select a message to read it here.</div>
        )}
      </section>
      </div>

      {composeOpen && (
        <Modal title="New Message" onClose={() => setComposeOpen(false)}>
          <form className="mail-compose-form" onSubmit={send}>
            <label className="field">
              <span>To</span>
              <input
                value={draftTo}
                onChange={(e) => setDraftTo(e.target.value)}
                placeholder="name@example.com"
                autoFocus
              />
            </label>
            <label className="field">
              <span>Subject</span>
              <input
                value={draftSubject}
                onChange={(e) => setDraftSubject(e.target.value)}
                placeholder="Subject"
              />
            </label>
            <label className="field">
              <span>Message</span>
              <textarea
                rows={5}
                value={draftBody}
                onChange={(e) => setDraftBody(e.target.value)}
                placeholder="Write your message"
              />
            </label>
            <div className="modal-actions">
              <button type="button" className="btn ghost" onClick={() => setComposeOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn primary">
                Send
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

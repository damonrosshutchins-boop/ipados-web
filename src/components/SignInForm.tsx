import { useState, type FormEvent } from 'react';
import { UserIcon } from '../icons';

export function SignInForm({
  onDone,
  onSkip,
  submitLabel = 'Sign In',
  showName = true,
}: {
  onDone: (account: { name: string; email: string }) => void;
  onSkip?: () => void;
  submitLabel?: string;
  showName?: boolean;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const em = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Your password must have at least 6 characters.');
      return;
    }
    const displayName =
      name.trim() ||
      em
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
    onDone({ name: displayName, email: em });
  };

  return (
    <form className="signin-form" onSubmit={submit} noValidate>
      <div className="signin-mark" aria-hidden="true">
        <UserIcon size={26} />
      </div>
      {showName && (
        <label className="field">
          <span>Full Name</span>
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            placeholder="Alex Rivera"
            autoComplete="name"
          />
        </label>
      )}
      <label className="field">
        <span>Email</span>
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError('');
          }}
          placeholder="alex@example.com"
          autoComplete="email"
        />
      </label>
      <label className="field">
        <span>Password</span>
        <input
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError('');
          }}
          placeholder="At least 6 characters"
          autoComplete="new-password"
        />
      </label>
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      <button type="submit" className="btn primary">
        {submitLabel}
      </button>
      {onSkip && (
        <button type="button" className="btn ghost" onClick={onSkip}>
          Continue without an Apple Account
        </button>
      )}
      <p className="fine-print">
        Demo only. This does not contact Apple. Your details stay in this browser and your password is
        never saved.
      </p>
    </form>
  );
}

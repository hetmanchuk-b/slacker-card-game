import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { playerName, playerPin } from '../protocol/player-auth.ts';

export type AuthMode = 'register' | 'login' | 'signout';
type Fields = 'name' | 'pin' | 'confirmPin';
type Errors = Partial<Record<Fields, string | undefined>>;

function PinInput({
  name,
  label,
  registration,
  busy,
  error,
  onChange,
}: {
  name: 'pin' | 'confirmPin';
  label: string;
  registration: boolean;
  busy: boolean;
  error: string | undefined;
  onChange: () => void;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="auth-field">
      <label htmlFor={`player-${name}`}>{label} (required)</label>
      <div className="auth-pin">
        <input
          id={`player-${name}`}
          name={name}
          type={visible ? 'text' : 'password'}
          required
          inputMode="numeric"
          pattern="[0-9]{6,12}"
          minLength={6}
          maxLength={12}
          autoComplete={registration ? 'new-password' : 'current-password'}
          readOnly={busy}
          aria-invalid={!!error}
          aria-describedby={`pin-help${error ? ` ${name}-error` : ''}`}
          onChange={onChange}
        />
        <button
          type="button"
          className="pin-visibility"
          disabled={busy}
          aria-label={`${visible ? 'Hide' : 'Show'} ${label}`}
          aria-pressed={visible}
          onClick={() => setVisible((value) => !value)}
        >
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {visible ? <path d="m3 3 18 18" /> : null}
          </svg>
        </button>
      </div>
      {error ? (
        <p id={`${name}-error`} className="auth-field-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function PlayerAccess({
  busy,
  secure,
  message,
  error,
  mode,
  onModeChange,
  onAuth,
}: {
  busy: boolean;
  secure: boolean;
  message: string;
  error: boolean;
  mode: 'register' | 'login';
  onModeChange: (mode: 'register' | 'login') => void;
  onAuth: (mode: AuthMode, name: string, pin: string) => Promise<void>;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const status = useRef<HTMLParagraphElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const registration = mode === 'register';
  useEffect(() => {
    if (message && !busy) status.current?.focus();
  }, [message, busy]);
  function clear(field: Fields) {
    setErrors((current) => ({
      ...current,
      [field]: undefined,
      ...(field === 'pin' ? { confirmPin: undefined } : {}),
    }));
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !secure) return;
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get('name') ?? '');
    const pin = String(fields.get('pin') ?? '');
    const confirmation = String(fields.get('confirmPin') ?? '');
    const next: Errors = {};
    if (!playerName(name))
      next.name = 'Enter 1–32 characters, without control or formatting characters.';
    if (!playerPin(pin)) next.pin = 'Enter 6–12 digits (0–9). Leading zeros are allowed.';
    if (registration && confirmation !== pin)
      next.confirmPin = 'PINs do not match. Enter the same PIN in both fields.';
    else if (registration && !playerPin(confirmation))
      next.confirmPin = 'Confirm your 6–12 digit PIN.';
    setErrors(next);
    const first = (['name', 'pin', 'confirmPin'] as const).find((field) => next[field]);
    if (first) {
      (event.currentTarget.elements.namedItem(first) as HTMLInputElement)?.focus();
      return;
    }
    // Only the original PIN is dispatched. Confirmation and secrets never enter storage or retries.
    event.currentTarget.reset();
    void onAuth(mode, name, pin);
  }
  function switchMode(next: 'register' | 'login') {
    form.current?.reset();
    setErrors({});
    onModeChange(next);
  }
  return (
    <section className="auth-card" aria-labelledby="player-title" aria-busy={busy}>
      <div className="auth-brand" aria-label="Penky">
        Penky<span aria-hidden="true">♠</span>
      </div>
      <p className="auth-tagline">A seat at the table.</p>
      <div className="auth-modes" aria-label="Player access modes">
        <button
          type="button"
          aria-pressed={!registration}
          disabled={busy}
          onClick={() => switchMode('login')}
        >
          Sign in
        </button>
        <button
          type="button"
          aria-pressed={registration}
          disabled={busy}
          onClick={() => switchMode('register')}
        >
          Create account
        </button>
      </div>
      <h1 id="player-title">{registration ? 'Create your account' : 'Welcome back'}</h1>
      <p className="auth-intro">
        {registration
          ? 'Choose the name your friends will see at the table.'
          : 'Sign in with your player name and PIN.'}
      </p>
      <form
        key={mode}
        ref={form}
        action={`/api/player/${mode}`}
        method="post"
        noValidate
        aria-labelledby="player-title"
        onSubmit={submit}
      >
        <div className="auth-field">
          <label htmlFor="player-name">Player name (required)</label>
          <input
            id="player-name"
            name="name"
            type="text"
            required
            autoComplete="username"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            readOnly={busy}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'name-error' : undefined}
            onChange={() => clear('name')}
          />
          {errors.name ? (
            <p id="name-error" className="auth-field-error">
              {errors.name}
            </p>
          ) : null}
        </div>
        <p id="pin-help" className="auth-hint">
          Any 6–12 digits, including leading zeros.
        </p>
        <PinInput
          name="pin"
          label="PIN"
          registration={registration}
          busy={busy}
          error={errors.pin}
          onChange={() => clear('pin')}
        />
        {registration ? (
          <PinInput
            name="confirmPin"
            label="Confirm PIN"
            registration
            busy={busy}
            error={errors.confirmPin}
            onChange={() => clear('confirmPin')}
          />
        ) : null}
        <p className="auth-recovery">Forgotten PINs cannot be recovered in the MVP.</p>
        <button type="submit" className="auth-submit" disabled={busy || !secure}>
          {busy
            ? registration
              ? 'Creating account…'
              : 'Signing in…'
            : registration
              ? 'Create account'
              : 'Sign in'}
        </button>
      </form>
      <p
        ref={status}
        tabIndex={-1}
        data-testid="auth-status"
        className={error ? 'auth-feedback auth-error' : 'auth-feedback'}
        role={error ? 'alert' : 'status'}
      >
        {!secure
          ? 'Open Penky over HTTPS to continue.'
          : busy
            ? 'Confirming player access…'
            : message}
      </p>
      <button
        type="button"
        className="auth-switch-player"
        disabled={busy}
        onClick={() => void onAuth('signout', '', '')}
      >
        Sign out of this browser
      </button>
    </section>
  );
}

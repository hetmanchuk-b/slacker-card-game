import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { playerName } from '../protocol/player-auth.ts';

export type AuthMode = 'register' | 'login' | 'signout';

export function PlayerAccess({
  busy,
  secure,
  message,
  onAuth,
}: {
  busy: boolean;
  secure: boolean;
  message: string;
  onAuth: (mode: AuthMode, name: string, pin: string) => Promise<void>;
}) {
  const [mode, setMode] = useState<'register' | 'login'>('login');
  const [showPin, setShowPin] = useState(false);
  const [invalidName, setInvalidName] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (message) status.current?.focus();
  }, [message]);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get('name') ?? '');
    const input = event.currentTarget.elements.namedItem('name') as HTMLInputElement;
    if (!playerName(name)) {
      input.setCustomValidity('Enter 1–32 characters, without control or formatting characters.');
      setInvalidName(true);
      input.reportValidity();
      return;
    }
    const pin = String(fields.get('pin') ?? '');
    // Clear secrets even when the server rejects or the reply is lost. Never persist or auto-retry.
    event.currentTarget.reset();
    setShowPin(false);
    void onAuth(mode, name, pin);
  }
  return (
    <details className="player-access" open={busy || !!message || undefined}>
      <summary>Player access</summary>
      <h2 id="player-title">
        {mode === 'register' ? 'Register a player' : 'Log in with name and PIN'}
      </h2>
      <p id="auth-help" className="quiet">
        Names keep their display casing, with 1–32 characters. Use any 6–12 digit PIN, including
        leading zeros or simple combinations.
      </p>
      <p id="no-recovery" className="notice">
        Forgotten PINs cannot be recovered in the MVP.
      </p>
      <form
        ref={form}
        action={`/api/player/${mode}`}
        method="post"
        aria-labelledby="player-title"
        onSubmit={submit}
      >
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
          aria-describedby="auth-help"
          aria-invalid={invalidName || undefined}
          onChange={(event) => {
            event.target.setCustomValidity('');
            setInvalidName(false);
          }}
        />
        <label htmlFor="player-pin">PIN (required)</label>
        <input
          id="player-pin"
          name="pin"
          type={showPin ? 'text' : 'password'}
          required
          inputMode="numeric"
          pattern="[0-9]{6,12}"
          minLength={6}
          maxLength={12}
          autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
          readOnly={busy}
          aria-describedby="auth-help no-recovery"
        />
        <button
          type="button"
          aria-pressed={showPin}
          disabled={busy}
          onClick={() => setShowPin((value) => !value)}
        >
          Show PIN
        </button>
        <button type="submit" disabled={busy || !secure}>
          {mode === 'register' ? 'Register player' : 'Log in'}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            form.current?.reset();
            setShowPin(false);
            setInvalidName(false);
            const input = form.current?.elements.namedItem('name') as HTMLInputElement | null;
            input?.setCustomValidity('');
            setMode(mode === 'login' ? 'register' : 'login');
          }}
        >
          {mode === 'login' ? 'Register instead' : 'Log in instead'}
        </button>
      </form>
      <p className="quiet">
        Registration keeps an active guest’s identity. To switch players, sign out first. Sign-out
        ends this session across tabs/devices and clears private views and local retry references,
        not seats. Keep your lobby link; lost unregistered guest access cannot be recovered.
      </p>
      <button
        type="button"
        disabled={busy || !secure}
        onClick={() => {
          form.current?.reset();
          setShowPin(false);
          void onAuth('signout', '', '');
        }}
      >
        Sign out
      </button>
      <p role="status" ref={status} tabIndex={-1} data-testid="auth-status">
        {busy ? 'Confirming player access…' : message}
      </p>
    </details>
  );
}

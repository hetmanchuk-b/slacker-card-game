import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { CREATION_REFERENCE, LobbyCreation } from './lobby-creation.ts';
import type { CreationResult } from './lobby-creation.ts';
import {
  LobbyMembershipClient,
  lobbyFragment,
  readLobbyLocator,
  validLobbyLocator,
} from './lobby-membership.ts';
import type { MembershipResult } from './lobby-membership.ts';
import { LobbyAgreements } from './LobbyAgreements.tsx';
import { GameConnectionView } from './GameConnectionView.tsx';
import { PlayerAccess } from './PlayerAccess.tsx';
import type { AuthMode } from './PlayerAccess.tsx';
import { PlayerAuth } from './player-auth.ts';

const IDENTITY_BOUNDARY = 'penky.identity-boundary.v1';
function syncIdentityRetries() {
  const boundary = localStorage.getItem(IDENTITY_BOUNDARY);
  if (sessionStorage.getItem(IDENTITY_BOUNDARY) === boundary) return;
  for (const key of Object.keys(sessionStorage))
    if (key === CREATION_REFERENCE || key.startsWith('penky.first-start.v1.'))
      sessionStorage.removeItem(key);
  if (boundary === null) sessionStorage.removeItem(IDENTITY_BOUNDARY);
  else sessionStorage.setItem(IDENTITY_BOUNDARY, boundary);
}

const messages = {
  unavailable:
    'The request could not be confirmed. Check the lobby reference and retry the same operation.',
  'session-unavailable':
    'The original guest session is unavailable. We have not replaced it. Lost guest access cannot be recovered by lobby reference.',
  'rate-limited': 'Too many requests. Wait a minute, then retry the same operation.',
  'storage-unavailable':
    'This tab cannot save its creation reference. Allow site storage before creating a lobby.',
  'invalid-reference':
    'This tab has an unreadable creation reference. No new lobby request was sent. Do not discard it while a previous request is uncertain.',
  'invalid-response':
    'The lobby response could not be verified. Retry to confirm the original lobby.',
  'invalid-locator':
    'Enter the exact lobby reference: nonblank, at most 256 characters, without invalid Unicode or NUL.',
  'locator-unavailable':
    'This browser cannot retain the lobby address. No join was sent. Keep the exact reference and retry.',
  'admission-unavailable':
    'This lobby cannot admit a new member. It may be full or have a match in progress. Existing members must use their original guest session.',
} as const;

export function App() {
  const [identityStorageBlocked, setIdentityStorageBlocked] = useState(() => {
    try {
      syncIdentityRetries();
      return false;
    } catch {
      return true;
    }
  });
  const identityGeneration = useRef(0);
  const [renderedGeneration, setRenderedGeneration] = useState(0);
  const requestAbort = useRef(new AbortController());
  function beginHttp(): typeof fetch {
    const controller = new AbortController();
    requestAbort.current = controller;
    return (input, init) =>
      fetch(input, {
        ...init,
        signal: AbortSignal.any([controller.signal, ...(init?.signal ? [init.signal] : [])]),
      });
  }
  function finish(generation: number) {
    if (generation !== identityGeneration.current) return;
    setBusy(false);
    inFlight.current = false;
  }
  const [authMessage, setAuthMessage] = useState('');
  const [authError, setAuthError] = useState(false);
  const [authMode, setAuthMode] = useState<'register' | 'login'>('login');
  const [registeredName, setRegisteredName] = useState<string | null>(null);
  const [checkingPlayer, setCheckingPlayer] = useState(true);
  useEffect(() => {
    const generation = identityGeneration.current;
    const controller = new AbortController();
    const client = new PlayerAuth({
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          signal: AbortSignal.any([controller.signal, ...(init?.signal ? [init.signal] : [])]),
        }),
    });
    void client.session().then((session) => {
      if (controller.signal.aborted || generation !== identityGeneration.current) return;
      setRegisteredName(session.type === 'registered' ? session.name : null);
      if (session.type === 'error') {
        setAuthError(true);
        setAuthMessage('Player access could not be checked. Sign in to continue.');
      }
      setCheckingPlayer(false);
    });
    return () => controller.abort();
  }, []);
  const [locator, setLocator] = useState(() => readLobbyLocator(window.location.hash));
  const [joinTarget, setJoinTarget] = useState(() => readLobbyLocator(window.location.hash) ?? '');
  const [invalidTarget, setInvalidTarget] = useState(false);
  const [navigationWarning, setNavigationWarning] = useState(false);
  const targetInput = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);
  function locate(lobbyId: string) {
    window.history.replaceState(null, '', lobbyFragment(lobbyId));
    setLocator(lobbyId);
    setJoinTarget(lobbyId);
    targetInput.current?.setCustomValidity('');
    setInvalidTarget(false);
  }
  const [hasReference, setHasReference] = useState(() => {
    try {
      return window.sessionStorage.getItem(CREATION_REFERENCE) !== null;
    } catch {
      return false;
    }
  });
  const [busy, setBusy] = useState(false);
  const [agreementGeneration, setAgreementGeneration] = useState(0);
  const [atTable, setAtTable] = useState(false);
  const [result, setResult] = useState<CreationResult | MembershipResult | null>(null);
  const secure = window.isSecureContext && window.location.protocol === 'https:';
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!secure || identityStorageBlocked || inFlight.current || !registeredName) return;
    const generation = identityGeneration.current;
    const client = new LobbyCreation({
      fetch: beginHttp(),
      allowGuestIssuance: false,
      storage: {
        getItem: (key) => window.sessionStorage.getItem(key),
        setItem: (key, value) => window.sessionStorage.setItem(key, value),
      },
      requestId: () => crypto.randomUUID(),
    });
    inFlight.current = true;
    setBusy(true);
    setAuthMessage('');
    setNavigationWarning(false);
    setResult(null);
    const next = await client.create();
    if (next.type === 'created' && generation === identityGeneration.current) {
      try {
        locate(next.membership.lobbyId);
      } catch {
        setNavigationWarning(true);
      }
    }
    if (generation !== identityGeneration.current) return;
    if (next.type === 'error' && next.code === 'session-unavailable') {
      requireSignIn();
      return;
    }
    setResult(next);
    try {
      setHasReference(window.sessionStorage.getItem(CREATION_REFERENCE) !== null);
    } catch {
      /* Reported by client. */
    }
    finish(generation);
  }
  async function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!secure || identityStorageBlocked || inFlight.current || !registeredName) return;
    const generation = identityGeneration.current;
    const membershipClient = new LobbyMembershipClient({
      fetch: beginHttp(),
      locate,
      hasCreationReference: () => window.sessionStorage.getItem(CREATION_REFERENCE) !== null,
    });
    if (!validLobbyLocator(joinTarget)) {
      targetInput.current?.setCustomValidity(messages['invalid-locator']);
      setInvalidTarget(true);
      targetInput.current?.reportValidity();
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setAuthMessage('');
    setResult(null);
    setNavigationWarning(false);
    const next = await membershipClient.join(joinTarget, false);
    if (generation === identityGeneration.current) {
      if (next.type === 'error' && next.code === 'session-unavailable') {
        requireSignIn();
        return;
      }
      setResult(next);
    }
    finish(generation);
  }
  function requireSignIn() {
    clearIdentityView();
    setAuthMode('login');
    setAuthError(true);
    setAuthMessage(
      'Your session ended. Sign in again to restore your seat. No replacement guest was created.',
    );
  }
  function clearIdentityView() {
    requestAbort.current.abort();
    identityGeneration.current++;
    setRenderedGeneration(identityGeneration.current);
    inFlight.current = false;
    setBusy(false);
    setRegisteredName(null);
    setCheckingPlayer(false);
    setResult(null);
    setAtTable(false);
    setNavigationWarning(false);
    setHasReference(false);
  }
  useEffect(() => {
    const changed = (event: StorageEvent) => {
      if (
        event.storageArea !== localStorage ||
        (event.key !== IDENTITY_BOUNDARY && event.key !== null)
      )
        return;
      clearIdentityView();
      setAuthMode('login');
      setAuthError(false);
      setAuthMessage(
        'Player access changed in another tab. Log in or restore your seat explicitly.',
      );
      try {
        syncIdentityRetries();
        setIdentityStorageBlocked(false);
      } catch {
        setIdentityStorageBlocked(true);
      }
    };
    window.addEventListener('storage', changed);
    return () => window.removeEventListener('storage', changed);
  }, []);
  async function authenticate(mode: AuthMode, name: string, pin: string) {
    if (!secure || inFlight.current) return;
    // Fence old widgets/callbacks before any cookie-changing request, even a lost reply.
    clearIdentityView();
    setAuthMode(mode === 'signout' ? 'login' : mode);
    setAuthError(true);
    const generation = identityGeneration.current;
    const authFetch = beginHttp();
    const authClient = new PlayerAuth({ fetch: authFetch });
    setAuthMessage('');
    inFlight.current = true;
    setBusy(true);
    try {
      if (mode === 'signout') localStorage.setItem(IDENTITY_BOUNDARY, crypto.randomUUID());
      syncIdentityRetries();
      setHasReference(sessionStorage.getItem(CREATION_REFERENCE) !== null);
      setIdentityStorageBlocked(false);
    } catch {
      setIdentityStorageBlocked(true);
      setAuthMessage(
        'Site storage is unavailable. No authentication request was sent. Allow storage and retry.',
      );
      setBusy(false);
      inFlight.current = false;
      return;
    }
    if (mode !== 'signout') {
      // A fresh valid cookie proves registration keeps this identity and login
      // may only rotate this same identity (the server rejects active switching).
      // Otherwise invalidate retries before either route can establish an identity.
      let status: number;
      try {
        status = (
          await authFetch('/api/guest/session/refresh', {
            method: 'POST',
            credentials: 'same-origin',
            redirect: 'error',
            cache: 'no-store',
            signal: AbortSignal.timeout(15000),
          })
        ).status;
      } catch {
        status = 503;
      }
      if (generation !== identityGeneration.current) return;
      if (status === 401) {
        try {
          localStorage.setItem(IDENTITY_BOUNDARY, crypto.randomUUID());
          syncIdentityRetries();
          setHasReference(false);
        } catch {
          setIdentityStorageBlocked(true);
          setAuthMessage(
            'Site storage is unavailable. No player authentication request was sent. Allow storage and retry.',
          );
          finish(generation);
          return;
        }
      } else if (status !== 204) {
        setAuthMessage(
          'The current session could not be confirmed. No player authentication request was sent. Retry explicitly.',
        );
        finish(generation);
        return;
      }
    }
    if (generation !== identityGeneration.current) return;
    const next =
      mode === 'signout' ? await authClient.signOut() : await authClient.submit(mode, name, pin);
    if (
      generation === identityGeneration.current &&
      next.type === 'success' &&
      mode !== 'signout'
    ) {
      const session = await authClient.session();
      if (generation !== identityGeneration.current) return;
      if (session.type === 'registered') setRegisteredName(session.name);
      else {
        setAuthMessage('Authentication could not be confirmed. Sign in to continue.');
        finish(generation);
        return;
      }
    }
    if (generation === identityGeneration.current) {
      setAuthError(next.type === 'error');
      setAuthMessage(
        next.type === 'success'
          ? mode === 'signout'
            ? 'Signed out. Log in to restore a registered player’s seat.'
            : mode === 'register'
              ? 'Registered. Restore your seat or choose a lobby.'
              : 'Logged in. Restore your seat or choose a lobby.'
          : next.code === 'conflict'
            ? 'Player access conflicts with this request. The name may be taken or this browser may need to sign out first.'
            : next.code === 'invalid-credentials'
              ? 'Name or PIN could not be verified.'
              : next.code === 'invalid-input'
                ? 'Use a name of 1–32 characters and any 6–12 digit PIN.'
                : next.code === 'rate-limited'
                  ? 'Too many attempts. Wait before trying again; repeated login failures may require 15 minutes.'
                  : 'Player access could not be confirmed. No request will be retried automatically. Log in or sign out explicitly.',
      );
    }
    finish(generation);
  }
  const playerAccess = (
    <PlayerAccess
      key={`player:${renderedGeneration}`}
      busy={busy || checkingPlayer}
      secure={secure}
      message={authMessage}
      error={authError}
      mode={authMode}
      onModeChange={(mode) => {
        setAuthMode(mode);
        setAuthMessage('');
        setAuthError(false);
      }}
      onAuth={authenticate}
    />
  );
  const membership = result && result.type !== 'error' ? result.membership : null;
  const EntryTitle = membership ? 'h2' : 'h1';
  const placeTitle = useRef<HTMLHeadingElement>(null);
  const lobbyId = membership?.lobbyId;
  const seatId = membership?.seatId;
  useEffect(() => {
    // Admission is an explicit workflow change, not a background panel update.
    if (lobbyId && seatId) placeTitle.current?.focus();
  }, [lobbyId, seatId]);
  useEffect(() => {
    if (registeredName) document.getElementById('welcome-title')?.focus();
  }, [registeredName]);
  const playerSession = (
    <div className="player-session">
      <span data-testid="registered-player">{registeredName}</span>
      <button type="button" disabled={busy} onClick={() => void authenticate('signout', '', '')}>
        Sign out
      </button>
    </div>
  );
  if (!registeredName)
    return (
      <div className="auth-entry">
        <main className="auth-screen">
          {checkingPlayer ? (
            <p className="auth-checking" role="status">
              Checking your session…
            </p>
          ) : (
            playerAccess
          )}
        </main>
      </div>
    );
  return (
    <div className={atTable ? 'app at-table' : membership ? 'app in-room' : 'app'}>
      <header className="masthead" hidden={atTable}>
        <span className="brand">Penky</span>
        <span>A place for your next game</span>
      </header>
      <main>
        {!membership ? playerSession : null}
        {identityStorageBlocked ? (
          <p role="alert" className="error">
            Site storage cannot safely separate player retry references. Allow storage before
            continuing.
          </p>
        ) : null}
        <details className="room-access" open={!membership} hidden={atTable}>
          <summary hidden={!membership}>Lobby access</summary>
          <section className="welcome" aria-labelledby="welcome-title">
            <EntryTitle id="welcome-title" tabIndex={-1}>
              Create a lobby
            </EntryTitle>
            <p className="intro">
              Create a room or join your friends. Your player name and PIN keep your place.
            </p>
            <form
              action="/api/lobbies"
              method="post"
              aria-labelledby="welcome-title"
              onSubmit={create}
            >
              <p id="guest-warning" className="notice">
                Keep your player name, PIN and lobby link to restore your seat and owner controls.
              </p>
              <button
                type="submit"
                disabled={busy || !secure || identityStorageBlocked}
                aria-describedby="guest-warning"
              >
                {busy
                  ? 'Confirming…'
                  : result?.type === 'created'
                    ? 'Confirm lobby identity'
                    : hasReference
                      ? 'Resume lobby creation'
                      : 'Create lobby'}
              </button>
            </form>
            <section className="join" aria-labelledby="join-title">
              <h2 id="join-title">Join or restore a lobby</h2>
              <form
                action="/api/lobbies/join"
                method="post"
                aria-labelledby="join-title"
                onSubmit={join}
              >
                <label htmlFor="lobby-reference">Lobby reference (required)</label>
                <input
                  ref={targetInput}
                  id="lobby-reference"
                  name="lobbyId"
                  type="text"
                  required
                  maxLength={256}
                  value={joinTarget}
                  readOnly={busy}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="go"
                  aria-invalid={invalidTarget || undefined}
                  aria-describedby="join-help"
                  onInvalid={() => setInvalidTarget(true)}
                  onChange={(event) => {
                    setJoinTarget(event.target.value);
                    event.target.setCustomValidity('');
                    setInvalidTarget(false);
                    setResult(null);
                  }}
                />
                <p id="join-help" className="quiet">
                  Use the exact reference or open a lobby link. Confirm with your original browser
                  session to restore your seat. A link is not a recovery credential.
                </p>
                <button type="submit" disabled={busy || !secure || identityStorageBlocked}>
                  {locator === joinTarget ? 'Restore my seat' : 'Join lobby'}
                </button>
              </form>
            </section>
            {!secure ? (
              <p role="alert" className="error">
                Open Penky over HTTPS before creating a lobby.
              </p>
            ) : null}
            <p role="status">{busy ? 'Confirming the request with the server.' : ''}</p>
            {result?.type === 'error' ? (
              <p role="alert" className="error">
                {messages[result.code]}
              </p>
            ) : null}
          </section>
        </details>
        <section
          className={membership ? 'place lobby-place' : 'place'}
          aria-labelledby="place-title"
          hidden={!membership}
        >
          <h1 id="place-title" ref={placeTitle} tabIndex={-1} hidden={atTable}>
            Your lobby
          </h1>
          {navigationWarning ? (
            <p role="alert" className="notice" hidden={atTable}>
              Lobby confirmed, but its address could not be saved. Keep the lobby reference or open
              its link in another tab.
            </p>
          ) : null}
          {membership ? (
            <GameConnectionView
              key={`game:${membership.lobbyId}:${membership.seatId}`}
              onRouteChange={() => setAgreementGeneration((value) => value + 1)}
              onMatchChange={setAtTable}
              membership={membership}
              busy={busy}
              onBusy={(value) => {
                if (renderedGeneration !== identityGeneration.current) return;
                inFlight.current = value;
                setBusy(value);
              }}
              room={
                <>
                  {playerSession}
                  <div className="seat" aria-hidden="true">
                    {membership.position + 1}
                  </div>
                  <p role="status">
                    {membership.isOwner
                      ? 'Lobby confirmed. You are its owner.'
                      : 'Lobby confirmed. You are a member.'}
                  </p>
                  <a href={lobbyFragment(membership.lobbyId)} target="_blank" rel="noopener">
                    Open lobby in another tab
                  </a>
                  <dl className="room-identity">
                    <dt>Lobby reference</dt>
                    <dd data-testid="lobby-id" className="reference">
                      {membership.lobbyId}
                    </dd>
                    <dt>Your seat</dt>
                    <dd data-testid="seat-number">{membership.position + 1}</dd>
                    <dt>Seat reference</dt>
                    <dd data-testid="seat-id" className="reference">
                      {membership.seatId}
                    </dd>
                    <dt>Role</dt>
                    <dd data-testid="seat-role">{membership.isOwner ? 'Owner' : 'Member'}</dd>
                  </dl>
                  <p className="quiet">
                    Seat numbers identify places in the lobby, not whose turn it is.
                  </p>
                  <LobbyAgreements
                    key={`${membership.lobbyId}:${membership.seatId}:ui:${agreementGeneration}`}
                    membership={membership}
                    busy={busy}
                    onBusy={(value) => {
                      if (renderedGeneration !== identityGeneration.current) return;
                      inFlight.current = value;
                      setBusy(value);
                    }}
                  />
                </>
              }
            />
          ) : (
            <p className="quiet">
              Your lobby reference and server-assigned seat will appear here after confirmation.
            </p>
          )}
        </section>
      </main>
      <footer hidden={atTable}>Penky — multiplayer tabletop.</footer>
    </div>
  );
}

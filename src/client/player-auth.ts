import { playerName, playerPin } from '../protocol/player-auth.ts';

export type AuthResult =
  | Readonly<{ type: 'success' }>
  | Readonly<{
      type: 'error';
      code: 'invalid-input' | 'invalid-credentials' | 'conflict' | 'rate-limited' | 'unavailable';
    }>;

export type PlayerSession =
  | Readonly<{ type: 'registered'; name: string }>
  | Readonly<{ type: 'anonymous' }>
  | Extract<AuthResult, { type: 'error' }>;

/** Secrets live only in the caller's form and this bounded HTTPS request. */
export class PlayerAuth {
  readonly #fetch: typeof fetch;
  constructor(dependencies: { fetch: typeof fetch }) {
    this.#fetch = dependencies.fetch;
  }

  async submit(mode: 'register' | 'login', name: string, pin: string): Promise<AuthResult> {
    const normalized = playerName(name);
    if (!normalized || !playerPin(pin)) return { type: 'error', code: 'invalid-input' };
    return this.#request(`/api/player/${mode}`, 'POST', JSON.stringify({ name: normalized, pin }));
  }

  async session(): Promise<PlayerSession> {
    try {
      const response = await this.#fetch('/api/player/session', {
        method: 'POST',
        credentials: 'same-origin',
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 401) return { type: 'anonymous' };
      if (response.status === 200) {
        const value: unknown = await response.json();
        if (
          value &&
          typeof value === 'object' &&
          !Array.isArray(value) &&
          Object.keys(value).length === 1 &&
          'name' in value &&
          typeof value.name === 'string' &&
          playerName(value.name) === value.name
        )
          return { type: 'registered', name: value.name };
      }
    } catch {
      /* Never reflect response/input diagnostics. */
    }
    return { type: 'error', code: 'unavailable' };
  }

  signOut(): Promise<AuthResult> {
    return this.#request('/api/guest/session', 'DELETE');
  }

  async #request(path: string, method: string, body?: string): Promise<AuthResult> {
    try {
      const response = await this.#fetch(path, {
        method,
        credentials: 'same-origin',
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
        ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body }),
      });
      if (response.status === 204 || (method === 'DELETE' && response.status === 401))
        return { type: 'success' };
      return {
        type: 'error',
        code:
          response.status === 400
            ? 'invalid-input'
            : response.status === 401
              ? 'invalid-credentials'
              : response.status === 409
                ? 'conflict'
                : response.status === 429
                  ? 'rate-limited'
                  : 'unavailable',
      };
    } catch {
      return { type: 'error', code: 'unavailable' };
    }
  }
}

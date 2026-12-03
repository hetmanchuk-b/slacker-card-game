import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import { playerName, playerPin } from '../protocol/player-auth.ts';
import { createGuestToken, guestTokenHash, GUEST_TTL_MS } from './guest-session.ts';
import type { GuestGrant } from './guest-access.ts';

type AuthCode =
  | 'invalid-input'
  | 'invalid-credentials'
  | 'conflict'
  | 'signout-required'
  | 'busy'
  | 'unavailable';
export class PlayerAuthError extends Error {
  readonly code: AuthCode;
  constructor(code: AuthCode) {
    super(code);
    this.code = code;
    this.name = 'PlayerAuthError';
  }
}
/** Private grant. The previous verifier is only for local socket invalidation. */
export type PlayerGrant = GuestGrant & Readonly<{ previousTokenHash: string | null }>;

// Version1: OWASP scrypt minimum N=2^17,r=8,p=1 (~128MiB each).
// Refuse excess work rather than accumulating a queue of secrets or SQL clients.
const COST = { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 };
let active = 0;
async function bounded<T>(operation: () => Promise<T>): Promise<T> {
  if (active >= 2) throw new PlayerAuthError('busy');
  active++;
  try {
    return await operation();
  } catch (error) {
    if (error instanceof PlayerAuthError) throw error;
    throw new PlayerAuthError('unavailable');
  } finally {
    active--;
  }
}
async function derive(pin: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(pin, Buffer.from(salt, 'hex'), 32, COST, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });
}
function input(name: unknown, pin: unknown, now: number): { name: string; pin: string } {
  const display = playerName(name);
  if (
    !display ||
    !playerPin(pin) ||
    !Number.isSafeInteger(now) ||
    now < 0 ||
    now > Number.MAX_SAFE_INTEGER - GUEST_TTL_MS
  )
    throw new PlayerAuthError('invalid-input');
  return { name: display, pin };
}
async function transaction<T>(
  pool: Pool,
  operation: (client: PoolClient) => Promise<T>,
): Promise<T> {
  let client: PoolClient | undefined;
  let broken = false;
  const onError = () => {
    broken = true;
  };
  try {
    client = await pool.connect();
    client.on('error', onError);
    await client.query('BEGIN');
    const value = await operation(client);
    await client.query('COMMIT');
    return value;
  } catch (error) {
    if (client)
      await client.query('ROLLBACK').catch(() => {
        broken = true;
      });
    if (error instanceof PlayerAuthError) throw error;
    throw new PlayerAuthError('unavailable');
  } finally {
    client?.removeListener('error', onError);
    client?.release(broken);
  }
}
type Identity = {
  session_id: string;
  token_hash: string;
  created_at_ms: string;
  last_seen_at_ms: string;
  expires_at_ms: string;
  revoked_at_ms: string | null;
};
type Player = {
  session_id: string;
  name_key: string;
  pin_version: number;
  pin_salt: string;
  pin_key: string;
  failure_start_ms: string;
  failures: number;
};
function current(row: Identity, now: number): boolean {
  return (
    row.revoked_at_ms === null &&
    Number(row.created_at_ms) <= now &&
    Number(row.expires_at_ms) > now
  );
}
const KEY_SQL = 'normalize(casefold($1::text COLLATE pg_unicode_fast), NFC)';

export async function registerPlayer(
  pool: Pool,
  token: unknown,
  name: unknown,
  pin: unknown,
  now: number,
): Promise<PlayerGrant> {
  const fields = input(name, pin, now);
  if (token !== null && guestTokenHash(token) === null)
    throw new PlayerAuthError('invalid-credentials');
  return bounded(async () => {
    const salt = randomBytes(16).toString('hex');
    const key = await derive(fields.pin, salt);
    return transaction(pool, async (client) => {
      const secret = token === null ? createGuestToken() : (token as string);
      let sessionId: string;
      let expires = now + GUEST_TTL_MS;
      if (token === null) {
        sessionId = randomUUID();
        await client.query(
          'INSERT INTO penky_guest_sessions(session_id,token_hash,created_at_ms,last_seen_at_ms,expires_at_ms) VALUES($1,$2,$3,$3,$4)',
          [sessionId, guestTokenHash(secret), now, expires],
        );
      } else {
        const result = await client.query<Identity>(
          'SELECT * FROM penky_guest_sessions WHERE token_hash=$1 FOR UPDATE',
          [guestTokenHash(secret)],
        );
        const row = result.rows[0];
        if (!row || !current(row, now)) throw new PlayerAuthError('invalid-credentials');
        sessionId = row.session_id;
        expires = Math.max(expires, Number(row.expires_at_ms));
        await client.query(
          'UPDATE penky_guest_sessions SET last_seen_at_ms=GREATEST(last_seen_at_ms,$2), expires_at_ms=$3 WHERE session_id=$1',
          [sessionId, now, expires],
        );
      }
      const result = await client.query(
        'INSERT INTO penky_players(session_id,display_name,pin_salt,pin_key) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING session_id',
        [sessionId, fields.name, salt, key.toString('hex')],
      );
      if (!result.rowCount) throw new PlayerAuthError('conflict');
      return { token: secret, expiresAtMs: expires, previousTokenHash: null };
    });
  });
}

export async function loginPlayer(
  pool: Pool,
  token: unknown,
  name: unknown,
  pin: unknown,
  now: number,
): Promise<PlayerGrant> {
  const fields = input(name, pin, now);
  if (token !== null && guestTokenHash(token) === null)
    throw new PlayerAuthError('invalid-credentials');
  return bounded(async () => {
    const grant = await transaction(pool, async (client) => {
      // Credential -> player lock order matches registration and guest access.
      const canonical = (
        await client.query<{ name_key: string }>(`SELECT ${KEY_SQL} AS name_key`, [fields.name])
      ).rows[0]!.name_key;
      const found = (
        await client.query<Player>('SELECT * FROM penky_players WHERE name_key=$1', [canonical])
      ).rows[0];
      const identities = found
        ? await client.query<Identity>(
            'SELECT * FROM penky_guest_sessions WHERE session_id=$1 FOR UPDATE',
            [found.session_id],
          )
        : null;
      const identity = identities?.rows[0];
      const player = found
        ? (
            await client.query<Player>(
              'SELECT * FROM penky_players WHERE session_id=$1 FOR UPDATE',
              [found.session_id],
            )
          ).rows[0]
        : undefined;
      const bucket = createHash('sha256').update(canonical).digest()[0]!;
      const attempts =
        player ??
        (
          await client.query<{ failures: number; failure_start_ms: string }>(
            'SELECT * FROM penky_unknown_logins WHERE bucket=$1 FOR UPDATE',
            [bucket],
          )
        ).rows[0]!;
      const expired =
        attempts.failures === 0 || now - Number(attempts.failure_start_ms) >= 15 * 60 * 1000;
      const salt = player?.pin_salt ?? '00'.repeat(16);
      if (
        player &&
        (player.pin_version !== 1 ||
          !/^[0-9a-f]{32}$/.test(salt) ||
          !/^[0-9a-f]{64}$/.test(player.pin_key))
      )
        throw new PlayerAuthError('unavailable');
      const key = await derive(fields.pin, salt);
      // Keep comparable KDF work for known/unknown/cooled names; only the
      // admitted decision budget, never a timing shortcut, controls login.
      if (!expired && attempts.failures >= 5) return null;
      if (!player || !identity || !timingSafeEqual(key, Buffer.from(player.pin_key, 'hex'))) {
        const params = [
          player ? player.session_id : bucket,
          expired ? now : Number(attempts.failure_start_ms),
          expired ? 1 : attempts.failures + 1,
        ];
        await client.query(
          player
            ? 'UPDATE penky_players SET failure_start_ms=$2,failures=$3 WHERE session_id=$1'
            : 'UPDATE penky_unknown_logins SET failure_start_ms=$2,failures=$3 WHERE bucket=$1',
          params,
        );
        // Return, do not throw: failed-attempt accounting must commit durably.
        return null;
      }
      // A backward wall clock must not replace a credential with one that the
      // existing authenticator cannot yet accept. Keep the original untouched.
      if (now < Number(identity.created_at_ms)) return null;
      if (token !== null) {
        const existing = (
          await client.query<Identity>('SELECT * FROM penky_guest_sessions WHERE token_hash=$1', [
            guestTokenHash(token),
          ])
        ).rows[0];
        if (existing && current(existing, now) && existing.session_id !== player.session_id)
          throw new PlayerAuthError('signout-required');
      }
      const secret = createGuestToken();
      const expires = Math.max(now, Number(identity.last_seen_at_ms)) + GUEST_TTL_MS;
      if (!Number.isSafeInteger(expires)) throw new PlayerAuthError('invalid-input');
      await client.query(
        'UPDATE penky_guest_sessions SET token_hash=$2,last_seen_at_ms=GREATEST(last_seen_at_ms,$3),expires_at_ms=$4,revoked_at_ms=NULL WHERE session_id=$1',
        [player.session_id, guestTokenHash(secret), now, expires],
      );
      await client.query(
        'UPDATE penky_players SET failures=0,failure_start_ms=$2 WHERE session_id=$1',
        [player.session_id, now],
      );
      return { token: secret, expiresAtMs: expires, previousTokenHash: identity.token_hash };
    });
    if (!grant) throw new PlayerAuthError('invalid-credentials');
    return grant;
  });
}

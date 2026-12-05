import type { Pool } from 'pg';
import type { ServerOptions } from 'node:https';
import { verifyMigrations } from '../persistence/postgres.ts';
import { PostgresGuestAccess } from '../server/guest-access.ts';
import { PostgresGameHost } from '../server/game-host.ts';
import { PenkyTransport } from '../server/transport.ts';
import { allowedGuestOrigin } from '../server/guest-session.ts';
import { productionHttp } from './http.ts';

/** Caller owns the pool and explicit migrations; only one loopback HTTPS listener.
 * No Vite, plaintext backend, forwarded-header trust or implicit public exposure.
 */
export async function startProductionServer(
  options: Readonly<{
    pool: Pool;
    tls: Pick<ServerOptions, 'key' | 'cert'>;
    origin: string;
    directory: string;
    port?: number;
  }>,
) {
  if (
    !allowedGuestOrigin(options.origin, [options.origin]) ||
    new URL(options.origin).hostname.includes('*')
  )
    throw new Error('Invalid production configuration');
  await verifyMigrations(options.pool);
  const publicHttp = await productionHttp(options.directory, async () => {
    await verifyMigrations(options.pool);
    return true;
  });
  const host = new PostgresGameHost(options.pool);
  let transport: PenkyTransport | undefined;
  let closing: Promise<void> | undefined;
  const close = () => {
    closing ??= (async () => {
      try {
        await transport?.close();
      } finally {
        await host.close();
      }
    })();
    return closing;
  };
  try {
    transport = new PenkyTransport({
      tls: options.tls,
      origins: [options.origin],
      access: new PostgresGuestAccess(options.pool),
      host,
      publicHttp,
    });
    const address = await transport.listen(options.port ?? 8443, '127.0.0.1');
    return { address, close };
  } catch (error) {
    await close();
    throw error;
  }
}

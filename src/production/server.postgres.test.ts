import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { request } from 'node:https';
import type { IncomingHttpHeaders } from 'node:http';
import { test } from 'node:test';
import { Pool } from 'pg';
import { io } from 'socket.io-client';
import { migrate } from '../persistence/postgres.ts';
import { startProductionServer } from './server.ts';

const database = process.env.PENKY_TEST_DATABASE_URL;
const tls = {
  key: await readFile(new URL('../server/testing/localhost-key.pem', import.meta.url)),
  cert: await readFile(new URL('../server/testing/localhost-cert.pem', import.meta.url)),
};
const publicOrigin = 'https://localhost';

test(
  'production listener requires explicit migrations, serves a static fixture and preserves TLS/auth/socket/rate boundaries',
  { skip: !database },
  async () => {
    assert.ok(database && new URL(database).pathname.endsWith('_test'));
    const admin = new Pool({ connectionString: database, max: 2 });
    const schema = `launcher_${randomUUID().replaceAll('-', '')}`;
    await admin.query(`CREATE SCHEMA ${schema}`);
    const pool = new Pool({
      connectionString: database,
      options: `-c search_path=${schema}`,
      max: 10,
      connectionTimeoutMillis: 3000,
      statement_timeout: 5000,
    });
    pool.on('error', () => {});
    // npm run check runs Node tests before build, including in DB-enabled CI.
    // Actual built-client behavior is covered separately by production.spec.ts.
    const directory = await mkdtemp(join(tmpdir(), 'penky-production-pg-'));
    await mkdir(join(directory, 'assets'));
    await writeFile(join(directory, 'index.html'), '<!doctype html><div id="root"></div>');
    await writeFile(join(directory, 'assets', 'app.js'), 'console.log("static fixture")');
    const options = { pool, tls, origin: publicOrigin, directory, port: 0 };
    let app: Awaited<ReturnType<typeof startProductionServer>> | undefined;
    async function send(
      path: string,
      method = 'GET',
      body = '',
      headers: Record<string, string> = {},
    ) {
      assert.ok(app);
      const address = app.address;
      return new Promise<{
        status: number;
        headers: IncomingHttpHeaders;
        body: string;
      }>((resolve, reject) => {
        const req = request(
          new URL(path, address),
          {
            method,
            ca: tls.cert,
            headers: { 'Content-Length': Buffer.byteLength(body), ...headers },
          },
          (res) => {
            let text = '';
            res.setEncoding('utf8');
            res.on('data', (chunk: string) => {
              text += chunk;
            });
            res.on('end', () =>
              resolve({ status: res.statusCode!, headers: res.headers, body: text }),
            );
          },
        );
        req.on('error', reject);
        req.end(body);
      });
    }
    try {
      await assert.rejects(() => startProductionServer(options));
      assert.equal(
        (await pool.query("SELECT to_regclass('penky_schema_migrations') AS name")).rows[0].name,
        null,
        'startup never runs DDL',
      );
      await migrate(pool);
      app = await startProductionServer(options);
      assert.equal((await send('/')).status, 200);
      const home = await send('/');
      assert.match(home.body, /<div id="root">/);
      assert.doesNotMatch(home.body, /@vite|src\/client|PENKY_RETAINED_CHAT_TEST_UI/);
      assert.equal((await send('/healthz')).status, 200);
      assert.equal((await send('/readyz')).status, 200);
      assert.equal((await send('/api/guest/session', 'POST')).status, 403);
      assert.equal(
        (
          await send('/api/guest/session', 'POST', '', {
            Origin: 'https://evil.invalid',
            'X-Forwarded-Proto': 'https',
          })
        ).status,
        403,
      );
      const registered = await send(
        '/api/player/register',
        'POST',
        JSON.stringify({ name: 'Launcher player', pin: '000000' }),
        { Origin: publicOrigin, 'Content-Type': 'application/json' },
      );
      assert.equal(registered.status, 204);
      const cookie = registered.headers['set-cookie']?.[0];
      assert.ok(cookie);
      assert.match(cookie, /; Secure; HttpOnly; SameSite=Lax/);
      const credentials = { Origin: publicOrigin, Cookie: cookie.split(';', 1)[0]! };
      assert.equal(
        (await send('/api/player/session', 'POST', '', credentials)).body,
        '{"name":"Launcher player"}',
      );
      const socket = io(app.address, {
        transports: ['websocket'],
        ca: tls.cert.toString(),
        extraHeaders: credentials,
        reconnection: false,
        autoConnect: false,
      });
      try {
        await new Promise<void>((resolve, reject) => {
          socket.once('connect', resolve);
          socket.once('connect_error', reject);
          socket.connect();
        });
        const disconnected = new Promise<void>((resolve) =>
          socket.once('disconnect', () => resolve()),
        );
        await Promise.all([app.close(), app.close()]);
        await disconnected;
      } finally {
        socket.disconnect();
      }
      app = await startProductionServer(options);
      assert.equal(
        (await send('/api/player/session', 'POST', '', credentials)).body,
        '{"name":"Launcher player"}',
        'restart retains registered identity',
      );
      for (let index = 0; index < 7; index++) {
        assert.equal(
          (
            await send('/api/guest/session', 'POST', '', {
              Origin: publicOrigin,
              'CF-Connecting-IP': `192.0.2.${index + 1}`,
              'X-Forwarded-For': `192.0.2.${index + 1}`,
            })
          ).status,
          index < 6 ? 204 : 429,
          'spoofed proxy headers cannot escape direct-IP budgets',
        );
      }
      await pool.query('UPDATE penky_schema_migrations SET checksum = $1 WHERE version = 6', [
        'bad',
      ]);
      assert.equal((await send('/healthz')).status, 200);
      const notReady = await send('/readyz');
      assert.equal(notReady.status, 503);
      assert.equal(notReady.body, '');
      await app.close();
      app = undefined;
      await assert.rejects(() => startProductionServer(options));
    } finally {
      await app?.close();
      await pool.end();
      await admin.query(`DROP SCHEMA ${schema} CASCADE`);
      await admin.end();
      await rm(directory, { recursive: true, force: true });
    }
  },
);

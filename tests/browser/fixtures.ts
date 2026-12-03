import { test as base } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { Pool } from 'pg';
import { migrate } from '../../src/persistence/postgres.ts';
import { startBrowserDevServer } from '../../src/dev/server.ts';

const tls = {
  key: readFileSync(new URL('../../src/server/testing/localhost-key.pem', import.meta.url)),
  cert: readFileSync(new URL('../../src/server/testing/localhost-cert.pem', import.meta.url)),
};
export const test = base.extend<{
  pool: Pool;
  origin: string;
  wall: { now: number };
  retainedChatTestUi: boolean;
}>({
  retainedChatTestUi: [false, { option: true }],
  wall: async ({ browserName: _browserName }, use) => {
    await use({ now: Date.now() });
  },
  pool: async ({ browserName: _browserName }, use) => {
    const pool = new Pool({
      connectionString: process.env.PENKY_TEST_DATABASE_URL,
      max: 10,
      connectionTimeoutMillis: 3000,
      statement_timeout: 5000,
    });
    pool.on('error', () => {});
    try {
      await migrate(pool);
      await use(pool);
    } finally {
      await pool.end();
    }
  },
  origin: async ({ wall, pool, retainedChatTestUi }, use) => {
    const server = await startBrowserDevServer({
      pool,
      tls,
      port: 0,
      now: () => wall.now,
      retainedChatTestUi,
    });
    try {
      await use(server.origin);
    } finally {
      await server.close();
    }
  },
});

// Retain the original chat/storage/privacy and Chat-specific shell regressions.
// These opt-in tests are not evidence that Chat is available in the player MVP.
export const legacyChatTest = test.extend({ retainedChatTestUi: true });

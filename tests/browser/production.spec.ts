import { expect } from '@playwright/test';
import { createServer } from 'node:net';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { test as base } from './fixtures.ts';
import { setupGraphical, initialRecipient, nativeControls } from './dealing-helpers.ts';
import { startProductionServer } from '../../src/production/server.ts';

const test = base.extend<{ production: { origin: string; restart: () => Promise<void> } }>({
  production: async ({ pool }, use) => {
    const reservation = createServer();
    await new Promise<void>((resolve) => reservation.listen(0, '127.0.0.1', resolve));
    const address = reservation.address();
    if (!address || typeof address === 'string') throw new Error('Missing test port');
    await new Promise<void>((resolve, reject) =>
      reservation.close((error) => (error ? reject(error) : resolve())),
    );
    const origin = `https://127.0.0.1:${address.port}`;
    const options = {
      pool,
      origin,
      port: address.port,
      directory: fileURLToPath(new URL('../../dist/client/', import.meta.url)),
      tls: {
        key: await readFile(new URL('../../src/server/testing/localhost-key.pem', import.meta.url)),
        cert: await readFile(
          new URL('../../src/server/testing/localhost-cert.pem', import.meta.url),
        ),
      },
    };
    let server = await startProductionServer(options);
    try {
      await use({
        origin,
        restart: async () => {
          await server.close();
          server = await startProductionServer(options);
        },
      });
    } finally {
      await server.close();
    }
  },
  origin: async ({ production }, use) => {
    await use(production.origin);
  },
});

test('built production UI creates and joins, starts, draws once and restores the same seats and match after graceful restart', async ({
  browser,
  origin,
  wall,
  production,
}) => {
  test.setTimeout(60000);
  let draws = 0;
  const { contexts, pages } = await setupGraphical(
    browser,
    origin,
    wall,
    2,
    async (page) => {
      page.on('websocket', (socket) => {
        socket.on('framesent', ({ payload }) => {
          if (typeof payload !== 'string' || !payload.startsWith('42')) return;
          const tuple = JSON.parse(payload.slice(payload.indexOf('[')));
          if (tuple[0] === 'client-message' && tuple[1]?.intent?.type === 'draw-card') draws++;
        });
      });
    },
    true,
  );
  try {
    for (const page of pages) {
      await expect(page.getByTestId('game-shell')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Chat', exact: true })).toHaveCount(0);
      expect(
        await page.evaluate(() =>
          [...document.scripts].every((script) => !script.src.includes('/@vite')),
        ),
      ).toBe(true);
    }
    const game = await pages[0]!.getByTestId('game-id').innerText();
    const seats = await Promise.all(pages.map((page) => page.getByTestId('seat-id').innerText()));
    const actor = pages[await initialRecipient(pages)]!;
    await nativeControls(actor);
    await actor.getByRole('button', { name: 'Draw card', exact: true }).click();
    await expect(actor.getByTestId('draw-result')).toHaveText('Draw accepted.');
    for (const page of pages) await expect(page.getByTestId('deck-count')).toHaveText('35');
    await production.restart();
    for (const [index, page] of pages.entries()) {
      await page.reload();
      await page.getByRole('button', { name: 'Restore my seat', exact: true }).click();
      await expect(page.getByTestId('seat-id')).toHaveText(seats[index]!);
      await page.getByRole('button', { name: 'Connect game', exact: true }).click();
      await expect(page.getByTestId('game-id')).toHaveText(game);
      await expect(page.getByTestId('deck-count')).toHaveText('35');
    }
    for (const page of pages) await expect(page.getByTestId('game-paused')).toHaveText('Running');
    expect(draws).toBe(1);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

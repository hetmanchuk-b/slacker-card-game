import { expect } from '@playwright/test';
import type { BrowserContext } from '@playwright/test';
import { test } from './fixtures.ts';
import { roomAction, setupGraphical } from './dealing-helpers.ts';

test('eight-seat automatic entry and recovery resyncs keep viewers current under bounded receipt latency', async ({
  browser,
  origin,
  wall,
}) => {
  test.setTimeout(120000);
  const contexts: BrowserContext[] = [];
  const commands: string[][] = [];
  const cancelRoutes: (() => void)[] = [];
  let delayed = 0;
  try {
    const result = await setupGraphical(
      browser,
      origin,
      wall,
      8,
      async (page) => {
        const seat = commands.length;
        const sent: string[] = [];
        commands.push(sent);
        await page.routeWebSocket('**/socket.io/**', (route) => {
          const server = route.connectToServer();
          const timers = new Set<ReturnType<typeof setTimeout>>();
          let closed = false;
          const cancel = () => {
            closed = true;
            for (const timer of timers) clearTimeout(timer);
            timers.clear();
          };
          cancelRoutes.push(cancel);
          route.onClose(async () => {
            cancel();
            await server.close();
          });
          server.onClose(async () => {
            cancel();
            await route.close();
          });
          route.onMessage((frame) => {
            if (typeof frame === 'string' && /^42\d*\[/.test(frame)) {
              const [event, message] = JSON.parse(frame.slice(frame.indexOf('[')));
              if (event === 'client-message') sent.push(message.intent.type);
            }
            if (seat === 0 && typeof frame === 'string' && /^43\d*\[/.test(frame)) {
              delayed++;
              // Test only: leave margin for one reconnect's baseline/pause/
              // resume packets under the unchanged 2000ms queued-age bound.
              // Multiple unchecked reconnect batches can still exhaust it.
              // No payload/nonce is archived or fabricated.
              const timer = setTimeout(() => {
                timers.delete(timer);
                if (!closed) server.send(frame);
              }, 400);
              timers.add(timer);
            } else if (!closed) server.send(frame);
          });
        });
      },
      true,
    );
    contexts.push(...result.contexts);
    // Only the host's successful start acknowledgment reconnects/resyncs.
    // Members enter on their original lobby connections, without another intent.
    expect(commands.map((sent) => sent.filter((type) => type === 'resync').length)).toEqual([
      2, 1, 1, 1, 1, 1, 1, 1,
    ]);
    // Preserve the explicit recovery/receipt-latency regression separately from
    // normal entry. Each reconnect's pause/resume must reach all other viewers.
    for (const page of result.pages.slice(1)) {
      await roomAction(page, 'Resync game');
      await expect(page.getByTestId('game-paused')).toHaveText('Running');
      const version = await page.getByTestId('game-version').innerText();
      for (const observer of result.pages) {
        await expect(observer.getByTestId('game-version')).toHaveText(version);
        await expect(observer.getByTestId('game-paused')).toHaveText('Running');
      }
    }
    for (const page of result.pages) {
      await expect(page.getByTestId('connection-status')).toHaveText('observing');
      await expect(page.getByTestId('game-paused')).toHaveText('Running');
      await expect(page.getByTestId('deck-count')).toHaveText('36');
    }
    expect(delayed).toBeGreaterThan(1);
    expect(commands.map((sent) => sent.filter((type) => type === 'resync').length)).toEqual(
      Array(8).fill(2),
    );
    expect(commands.flat().filter((type) => type === 'start-match')).toHaveLength(1);
    expect(
      commands
        .flat()
        .filter((type) => ['draw-card', 'play-card', 'take-bottom', 'open-stump'].includes(type)),
    ).toEqual([]);
  } finally {
    for (const cancel of cancelRoutes) cancel();
    await Promise.all(contexts.map((context) => context.close()));
  }
});

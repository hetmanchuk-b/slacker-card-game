import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { test } from './fixtures.ts';
import { setupGraphical, deal } from './dealing-helpers.ts';

for (const configuration of [
  { name: 'wide', viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' },
  { name: 'narrow', viewport: { width: 360, height: 800 }, reducedMotion: 'reduce' },
] as const) {
  test(`real pending play never paints unfocused native source masks over the scene (${configuration.name})`, async ({
    browser,
    origin,
    wall,
  }) => {
    test.setTimeout(90000); // Real manual dealing and server-owned trump-reveal deadline.
    const gates = new Map<Page, { arm: boolean; release: (() => void) | null; plays: number }>();
    const { pages, contexts } = await setupGraphical(
      browser,
      origin,
      wall,
      2,
      async (page) => {
        await page.setViewportSize(configuration.viewport);
        await page.emulateMedia({ reducedMotion: configuration.reducedMotion });
        const gate = { arm: false, release: null as (() => void) | null, plays: 0 };
        gates.set(page, gate);
        await page.routeWebSocket('**/socket.io/**', (route) => {
          const server = route.connectToServer();
          route.onMessage((frame) => {
            if (typeof frame === 'string' && frame.startsWith('42')) {
              const tuple = JSON.parse(frame.slice(frame.indexOf('[')));
              if (tuple[0] === 'client-message' && tuple[1]?.intent?.type === 'play-card') {
                gate.plays++;
                if (gate.arm) {
                  gate.arm = false;
                  // Hold the actual outgoing intent, not server packets/transport receipts.
                  gate.release = () => {
                    gate.release = null;
                    server.send(frame);
                  };
                  return;
                }
              }
            }
            server.send(frame);
          });
          server.onMessage((frame) => route.send(frame));
        });
      },
      true,
    );
    try {
      const { leader } = await deal(pages);
      for (const page of pages)
        await expect(page.getByTestId('game-phase')).toHaveText('between-rounds', {
          timeout: 15000,
        });
      const actor = pages[leader]!;
      const hand = actor.getByTestId('table-private-hand').getByRole('button');
      const stumps = actor.getByTestId('table-stump-source');
      const presentation = actor.getByTestId('table-presentation');
      await expect(actor.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
      const count = await hand.count();
      expect(count).toBeGreaterThan(1);
      await expect(stumps).toHaveCount(2);
      const canvas = await actor.locator('.table-field canvas').elementHandle();
      const bounds = await actor.locator('.table-field canvas').boundingBox();
      await presentation.screenshot({ path: test.info().outputPath('before.png') });
      const beforeHand = await hand.first().screenshot();
      const beforeStump = await stumps.first().screenshot();
      const source = hand.first();
      const label = (await source.innerText()).replace(/^Play /, '');
      const gate = gates.get(actor)!;
      gate.arm = true;
      await source.click();
      await expect.poll(() => gate.release !== null).toBe(true);
      await expect(actor.getByTestId('move-result')).toHaveText('Move awaiting confirmation.');
      await expect(actor.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
      await expect(hand).toHaveCount(count); // No optimistic ownership before server delivery.
      await expect(hand.first()).toBeDisabled();
      await expect(stumps.first()).toBeDisabled();
      await expect(actor.getByRole('button', { name: 'Take bottom card', exact: true })).toHaveCSS(
        'opacity',
        '0.6',
      ); // Actual visible HTML controls retain their normal pending treatment.
      await presentation.screenshot({ path: test.info().outputPath('pending.png') });
      expect(await canvas!.evaluate((node) => node.isConnected)).toBe(true);
      expect(await actor.locator('.table-field canvas').boundingBox()).toEqual(bounds);
      const opacity = await actor
        .locator('.table-hand-card button, .table-stump-source')
        .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).opacity));
      expect(new Set(opacity)).toEqual(new Set(['0']));
      // Pending feedback text legitimately changes elsewhere, not the unchanged card faces/backs.
      expect((await hand.first().screenshot()).equals(beforeHand)).toBe(true);
      expect((await stumps.first().screenshot()).equals(beforeStump)).toBe(true);
      gate.release!();
      await expect(actor.getByTestId('move-result')).toHaveText('Move accepted.');
      await expect(actor.getByTestId('public-table')).toContainText(label);
      await expect(hand).toHaveCount(count - 1);
      await expect(hand.first()).toBeEnabled();
      await presentation.screenshot({ path: test.info().outputPath('settled.png') });
      expect(gate.plays).toBe(1);
      await hand.first().focus();
      await actor.keyboard.press('Tab');
      const focused = actor.locator('.table-hand-card button:focus-visible');
      await expect(focused).toHaveCount(1);
      await expect(focused).toHaveCSS('opacity', '1');
      expect(gate.plays).toBe(1);
    } finally {
      for (const gate of gates.values()) gate.release?.();
      await Promise.all(contexts.map((context) => context.close()));
    }
  });
}

import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { test } from './fixtures.ts';
import { setupGraphical, initialRecipient, deal, roomAction } from './dealing-helpers.ts';

async function cardStockPixels(
  page: Page,
  clip: { x: number; y: number; width: number; height: number },
) {
  const png = await page.screenshot({ clip });
  return page.evaluate(async (base64) => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + base64;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, image.width, image.height).data;
    let count = 0;
    for (let i = 0; i < pixels.length; i += 4)
      if (pixels[i]! > 235 && pixels[i + 1]! > 230 && pixels[i + 2]! > 215) count++;
    return count;
  }, png.toString('base64'));
}

for (const viewport of [
  { width: 1440, height: 900, background: false, resync: false },
  { width: 360, height: 800, background: false, resync: false },
  { width: 1440, height: 900, background: true, resync: false },
  { width: 1440, height: 900, background: false, resync: true },
]) {
  for (const action of ['draw', 'play'] as const)
    test(`real ${action} preserves the committed table across an ordinary state gap with input blocked (${viewport.width}${viewport.background ? ' hidden' : ''}${viewport.resync ? ' resync' : ''})`, async ({
      browser,
      origin,
      wall,
    }, info) => {
      test.setTimeout(90000);
      const gates = new Map<
        Page,
        {
          armed: boolean;
          release: (() => void) | null;
          action: (() => void) | null;
          commands: number;
        }
      >();
      const { pages, contexts } = await setupGraphical(
        browser,
        origin,
        wall,
        2,
        async (page) => {
          await page.setViewportSize({ width: viewport.width, height: viewport.height });
          const gate = {
            armed: false,
            release: null as (() => void) | null,
            action: null as (() => void) | null,
            commands: 0,
          };
          gates.set(page, gate);
          await page.routeWebSocket('**/socket.io/**', (route) => {
            const server = route.connectToServer();
            route.onMessage((frame) => {
              if (typeof frame === 'string' && frame.startsWith('42')) {
                const tuple = JSON.parse(frame.slice(frame.indexOf('[')));
                if (
                  tuple[0] === 'client-message' &&
                  ['draw-card', 'play-card', 'open-stump', 'take-bottom'].includes(
                    tuple[1]?.intent?.type,
                  )
                )
                  gate.commands++;
              }
              server.send(frame);
            });
            server.onMessage((frame) => {
              if (typeof frame === 'string' && frame.startsWith('42')) {
                const tuple = JSON.parse(frame.slice(frame.indexOf('[')));
                if (
                  viewport.background &&
                  gate.armed &&
                  tuple[0] === 'server-message' &&
                  tuple[1]?.type === 'action'
                ) {
                  gate.action = () => {
                    gate.action = null;
                    route.send(frame);
                  };
                  return;
                }
                if (gate.armed && tuple[0] === 'server-message' && tuple[1]?.type === 'state') {
                  gate.armed = false;
                  gate.release = () => {
                    gate.release = null;
                    route.send(frame);
                  };
                  return;
                }
              }
              route.send(frame);
            });
          });
        },
        true,
      );
      try {
        const index =
          action === 'play' ? (await deal(pages)).leader : await initialRecipient(pages);
        if (action === 'play')
          for (const page of pages)
            await expect(page.getByTestId('game-phase')).toHaveText('between-rounds', {
              timeout: 15000,
            });
        const actor = pages[index]!;
        const canvas = actor.locator('.table-field canvas');
        await expect(actor.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
        const surface = (await canvas.elementHandle())!;
        const box = (await canvas.boundingBox())!;
        // A wood-only patch, away from piles, labels and the recovery notice.
        const patch = {
          x: box.x + box.width * 0.7,
          y: box.y + box.height * 0.4,
          width: 16,
          height: 16,
        };
        const wood = await actor.screenshot({ clip: patch });
        const hand = actor.getByTestId('table-private-hand').getByRole('button');
        const beforeHand = await hand.count();
        const stumps = actor.getByTestId('table-stump-source');
        const beforeStumps = await stumps.count();
        const seatText = await actor.getByTestId('table-seat').allTextContents();
        const handBox = action === 'play' ? (await hand.first().boundingBox())! : null;
        const cardBox = handBox ?? (await actor.getByTestId('table-deck-source').boundingBox())!;
        const cardPixels = await actor.screenshot({ clip: cardBox });
        if (handBox) expect(await cardStockPixels(actor, handBox)).toBeGreaterThan(100);
        const label =
          action === 'play' ? (await hand.first().innerText()).replace(/^Play /, '') : '';
        const gate = gates.get(actor)!;
        const commands = gate.commands;
        gate.armed = true;
        if (action === 'draw')
          await actor.getByRole('button', { name: 'Draw card', exact: true }).click();
        else await hand.first().click();
        if (viewport.background) {
          await expect.poll(() => gate.action !== null).toBe(true);
          // Synthetic visibility boundary, not physical background-tab certification.
          await actor.evaluate(() => {
            Object.defineProperty(document, 'hidden', { configurable: true, value: true });
            document.dispatchEvent(new Event('visibilitychange'));
          });
          gate.action!();
        }
        await expect.poll(() => gate.release !== null).toBe(true);
        await expect(actor.getByTestId('game-update-status')).toHaveText('Updating game');
        await expect(actor.getByRole('heading', { name: 'Current game unavailable' })).toHaveCount(
          0,
        );
        await expect(actor.getByRole('button', { name: 'Connect game', exact: true })).toHaveCount(
          0,
        );
        // Last committed graphics are display-only, never a command baseline.
        await expect(hand).toHaveCount(beforeHand);
        for (const button of await hand.all()) await expect(button).toBeDisabled();
        await expect(stumps).toHaveCount(beforeStumps);
        for (const button of await stumps.all()) await expect(button).toBeDisabled();
        await expect(actor.getByTestId('table-presentation')).toHaveAttribute('inert', '');
        await expect(actor.getByTestId('table-seat')).toHaveText(seatText);
        await expect(actor.getByTestId('table-deck-source')).toHaveCount(0);
        await expect(actor.locator('.table-motion-card')).toHaveCount(0);
        await expect(canvas).toHaveCount(1);
        if (viewport.background)
          await actor.evaluate(() => {
            Reflect.deleteProperty(document, 'hidden');
            document.dispatchEvent(new Event('visibilitychange'));
          });
        expect(await surface.evaluate((node) => node.isConnected)).toBe(true);
        expect(await canvas.boundingBox()).toEqual(box);
        expect(
          (await actor.screenshot({ clip: patch })).equals(wood),
          'Neutral wood pixels must not blink',
        ).toBe(true);
        await actor.screenshot({
          path: info.outputPath(
            `gap-${action}-${viewport.width}${viewport.background ? '-hidden' : ''}${viewport.resync ? '-resync' : ''}.png`,
          ),
        });
        expect(
          (await actor.screenshot({ clip: cardBox })).equals(cardPixels),
          'Committed card pixels must not disappear in an ordinary gap',
        ).toBe(true);
        if (handBox) expect(await cardStockPixels(actor, handBox)).toBeGreaterThan(100);
        await actor.mouse.click(cardBox.x + cardBox.width / 2, cardBox.y + cardBox.height / 2);
        await actor.keyboard.press('Enter');
        expect(gate.commands).toBe(commands + 1);
        if (viewport.resync) {
          // Abandon the old physical connection and hold its replacement baseline.
          gate.release = null;
          gate.armed = true;
          await actor.getByRole('button', { name: 'Room', exact: true }).click();
          await actor.getByRole('button', { name: 'Resync game', exact: true }).click();
          await expect.poll(() => gate.release !== null).toBe(true);
          await expect(actor.getByTestId('table-presentation')).toHaveCount(0);
          expect(await surface.evaluate((node) => node.isConnected)).toBe(false);
          if (handBox) expect(await cardStockPixels(actor, handBox)).toBe(0);
          await actor.screenshot({
            path: info.outputPath(`resync-${action}-${viewport.width}.png`),
          });
        }
        gate.release!();
        if (action === 'draw') await expect(actor.getByTestId('deck-count')).toHaveText('35');
        else {
          await expect(hand).toHaveCount(beforeHand - 1);
          await expect(actor.getByTestId('public-table')).toContainText(label);
        }
        await expect(actor.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
        await expect(actor.getByTestId('game-update-status')).toHaveCount(0);
        expect(await surface.evaluate((node) => node.isConnected)).toBe(!viewport.resync);
        expect(gate.commands).toBe(commands + 1);
        await expect(actor.getByTestId('table-stump-source')).toHaveCount(
          action === 'draw' ? 1 : 2,
        );
        await actor.screenshot({
          path: info.outputPath(
            `settled-${action}-${viewport.width}${viewport.background ? '-hidden' : ''}${viewport.resync ? '-resync' : ''}.png`,
          ),
        });
        await roomAction(actor, 'Disconnect game');
        await expect(
          actor.getByRole('heading', { name: 'Current game unavailable' }),
        ).toBeVisible();
        await expect(actor.getByTestId('game-update-status')).toHaveCount(0);
        await expect(
          actor.getByRole('button', { name: 'Connect game', exact: true }),
        ).toBeEnabled();
        await expect(actor.getByTestId('table-presentation')).toHaveCount(0);
        expect(await surface.evaluate((node) => node.isConnected)).toBe(false);
      } finally {
        for (const gate of gates.values()) {
          gate.action?.();
          gate.release?.();
        }
        await Promise.all(contexts.map((context) => context.close()));
      }
    });
}

import { readFileSync } from 'node:fs';
import { expect } from '@playwright/test';
import { test } from './fixtures.ts';
import { setupGraphical } from './dealing-helpers.ts';
import { installScenario } from './play-fixture.ts';
import { scenario, heart, spade } from '../../src/game/testing/scenarios.ts';
import { createDeck } from '../../src/game/cards.ts';

const faceSvg = (rank: number, suit: string) => {
  const name = ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' } as Record<number, string>)[rank] ?? rank;
  return readFileSync(
    new URL(`../../docs/design/variant-a/faces/${name}-${suit}.svg`, import.meta.url),
    'utf8',
  );
};

test('all 36 authorized hand faces render the accepted Variant A artwork without face asset requests', async ({
  browser,
  origin,
  wall,
}, info) => {
  test.setTimeout(120_000);
  const requests: string[] = [];
  const { pages, contexts } = await setupGraphical(browser, origin, wall, 2, async (page) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    page.on('request', (request) => requests.push(request.url()));
  });
  try {
    const page = pages[0]!;
    const fixture = await installScenario(pages, scenario({ hands: [[heart(13)], [spade(6)]] }));
    // Start with a court: the old single-symbol placeholder cannot pass this comparison.
    const deck = [heart(13), ...createDeck().filter((c) => c.rank !== 13 || c.suit !== 'hearts')];
    for (const card of deck) {
      fixture.replaceState(
        scenario({
          hands: [[card], [card.rank === 6 && card.suit === 'spades' ? heart(6) : spade(6)]],
        }),
      );
      const hand = page.getByTestId('table-private-hand');
      await expect(hand.locator('[title]')).toHaveAttribute(
        'title',
        new RegExp(`of ${card.suit}$`),
      );
      await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
      const slot = (await hand.locator('[title]').boundingBox())!;
      // Compare actual framebuffer pixels with an independently rasterized approved source.
      // Ignore the rounded edge/shadow; retain indices, court/pips and both opposing halves.
      const error = async () => {
        const png = await page.screenshot({
          clip: { x: slot.x + 3, y: slot.y + 3, width: slot.width - 6, height: slot.height - 6 },
        });
        return page.evaluate(
          async ({ png, svg, width, height }) => {
            const actual = new Image();
            actual.src = 'data:image/png;base64,' + png;
            const expected = new Image();
            expected.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
            await Promise.all([actual.decode(), expected.decode()]);
            const canvas = document.createElement('canvas');
            canvas.width = actual.width;
            canvas.height = actual.height;
            const c = canvas.getContext('2d')!;
            c.drawImage(actual, 0, 0);
            const a = c.getImageData(0, 0, canvas.width, canvas.height).data;
            c.clearRect(0, 0, canvas.width, canvas.height);
            c.drawImage(expected, -3, -3, width, height);
            const b = c.getImageData(0, 0, canvas.width, canvas.height).data;
            let difference = 0;
            for (let i = 0; i < a.length; i += 4)
              for (let channel = 0; channel < 3; channel++)
                difference += Math.abs(a[i + channel]! - b[i + channel]!);
            return difference / ((a.length / 4) * 3);
          },
          {
            png: png.toString('base64'),
            svg: faceSvg(card.rank, card.suit),
            width: slot.width,
            height: slot.height,
          },
        );
      };
      await expect
        .poll(error, {
          message: `${card.rank} of ${card.suit}: approved face pixels`,
          timeout: 5000,
        })
        .toBeLessThan(12);
      if (card.rank === 13 && card.suit === 'hearts')
        await page.screenshot({ path: info.outputPath('variant-a-king-desktop.png') });
    }
    expect(fixture.intents).toEqual([]);
    // Artwork is bundled locally, never requested according to an unknown card's identity.
    expect(
      requests.filter((url) => /\/faces\/.*\.svg(?:\?|$)/.test(url) && !url.includes('raw')),
    ).toEqual([]);
    await expect(pages[1]!.getByTestId('table-private-hand')).not.toContainText('King of hearts');
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
  }
});

for (const mode of ['failure', 'late'] as const) {
  test(`face asset ${mode} preserves fallback or releases stale decoding without GPU resurrection`, async ({
    browser,
    origin,
    wall,
  }, info) => {
    const { pages, contexts } = await setupGraphical(browser, origin, wall, 2, async (page) => {
      await page.addInitScript((mode) => {
        const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')!;
        const deferred: (() => Promise<void>)[] = [];
        const counts = { failures: 0, pending: 0, draws: 0, deleted: 0 };
        Object.assign(window, {
          faceAssets: counts,
          releaseFaceAssets: () => Promise.all(deferred.splice(0).map((release) => release())),
        });
        Object.defineProperty(HTMLImageElement.prototype, 'src', {
          ...src,
          set(value: string) {
            const image = this as HTMLImageElement;
            if (!value.startsWith('data:image/svg+xml')) return src.set!.call(image, value);
            if (mode === 'failure') {
              image.addEventListener(
                'error',
                () => {
                  counts.failures++;
                },
                { once: true },
              );
              src.set!.call(image, 'data:image/svg+xml,invalid');
            } else {
              counts.pending++;
              deferred.push(async () => {
                src.set!.call(image, value);
                await image.decode();
                counts.pending--;
              });
            }
          },
        });
        for (const method of ['drawArrays', 'drawElements', 'deleteTexture'] as const) {
          const original = WebGL2RenderingContext.prototype[method];
          Object.defineProperty(WebGL2RenderingContext.prototype, method, {
            value: function (...args: unknown[]) {
              if (method === 'deleteTexture') counts.deleted++;
              else counts.draws++;
              return Reflect.apply(original, this, args);
            },
          });
        }
      }, mode);
    });
    try {
      const page = pages[0]!;
      const fixture = await installScenario(pages, scenario({ hands: [[heart(13)], [spade(6)]] }), {
        rejectPlays: true,
      });
      const counts = () =>
        page.evaluate(
          () =>
            (
              window as Window & {
                faceAssets?: { failures: number; pending: number; draws: number; deleted: number };
              }
            ).faceAssets!,
        );
      await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
      const source = page.getByRole('button', {
        name: 'Play King of hearts from table hand',
        exact: true,
      });
      await expect(source).toBeEnabled();
      if (mode === 'failure') {
        await expect.poll(async () => (await counts()).failures).toBeGreaterThan(0);
        await expect(page.getByTestId('table-render-status')).toHaveText('Table ready');
        const slot = (await source.boundingBox())!;
        const png = await page.screenshot({
          clip: slot,
          path: info.outputPath('readable-fallback.png'),
        });
        const ink = await page.evaluate(async (base64) => {
          const image = new Image();
          image.src = 'data:image/png;base64,' + base64;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = image.width;
          canvas.height = image.height;
          const c = canvas.getContext('2d')!;
          c.drawImage(image, 0, 0);
          const data = c.getImageData(0, 0, canvas.width, canvas.height).data;
          let ink = 0;
          for (let i = 0; i < data.length; i += 4)
            if (data[i]! > 80 && data[i]! < 210 && data[i + 1]! < 100) ink++;
          return ink;
        }, png.toString('base64'));
        expect(ink).toBeGreaterThan(100);
        await source.press('Enter');
        await expect.poll(() => fixture.intents.length).toBe(1);
      } else {
        await expect.poll(async () => (await counts()).pending).toBeGreaterThan(0);
        fixture.replaceState(scenario({ hands: [[heart(12)], [spade(6)]] }));
        await expect(
          page.getByRole('button', { name: 'Play Queen of hearts from table hand', exact: true }),
        ).toBeEnabled();
        fixture.refresh(true); // Epoch reset cancels the earlier materials too.
        await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
        await page.getByRole('button', { name: 'Room', exact: true }).click();
        await page.getByRole('button', { name: 'Disconnect game', exact: true }).click();
        await expect(page.getByTestId('table-presentation')).toHaveCount(0);
        const before = await counts();
        await page.evaluate(async () => {
          await (window as Window & { releaseFaceAssets?: () => Promise<void> })
            .releaseFaceAssets!();
        });
        const after = await counts();
        expect(after.pending).toBe(0);
        expect(after.draws).toBe(before.draws);
        expect(after.deleted).toBe(before.deleted);
        expect(fixture.intents).toEqual([]);
      }
    } finally {
      await Promise.all(contexts.map((c) => c.close()));
    }
  });
}

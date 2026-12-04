import { expect } from '@playwright/test';
import { test } from './fixtures.ts';
import { setupGraphical as setup } from './dealing-helpers.ts';
import { installScenario } from './play-fixture.ts';
import { scenario, heart, club, spade } from '../../src/game/testing/scenarios.ts';
import { publicFaceBounds } from './table-public-helpers.ts';
import { createDeck } from '../../src/game/cards.ts';

test('large-hand focus scrolling and panels preserve the public pile without commands', async ({
  browser,
  origin,
  wall,
}, info) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2);
  try {
    const deck = createDeck();
    const fixture = await installScenario(
      pages,
      scenario({
        hands: [deck.slice(0, 34), deck.slice(34, 35)],
        table: deck.slice(35),
        turn: 0,
      }),
    );
    const page = pages[0]!;
    for (const width of [1280, 360]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
      const before = await publicFaceBounds(page);
      const card = page.getByTestId('table-private-hand').getByRole('button').last();
      await card.focus();
      await expect(card).toBeInViewport({ ratio: 1 });
      await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
      const after = await publicFaceBounds(page);
      for (const key of ['x', 'y', 'width', 'height'] as const)
        expect(Math.abs(after[key] - before[key])).toBeLessThanOrEqual(2);
      await page.getByRole('button', { name: 'Procedures', exact: true }).click();
      await expect(page.getByLabel('Evidence type', { exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'Close panel', exact: true }).click();
      await expect(card).toBeInViewport({ ratio: 1 });
      await page.screenshot({ path: info.outputPath(`public-large-hand-${width}.png`) });
      expect(fixture.commands).toHaveLength(0);
    }
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

// Real guest bootstrap; explicitly projected late-game public-card checkpoints.
for (const count of [2, 4, 8]) {
  test(`${count}-seat public faces stay hand-readable and their label identifies the pile, not local stumps`, async ({
    browser,
    origin,
    wall,
  }, info) => {
    test.setTimeout(120000);
    const { pages, contexts } = await setup(browser, origin, wall, count);
    try {
      const page = pages[0]!;
      const ranks = [6, 7, 8, 9, 10, 11, 12, 13] as const;
      const fixture = await installScenario(
        pages,
        scenario({
          hands: ranks.slice(0, count).map((rank) => [heart(rank)]),
          stumps: ranks.slice(0, count).map((rank) => [spade(rank), { suit: 'diamonds', rank }]),
          table: ranks.slice(0, count - 1).map(club),
        }),
      );
      for (const viewport of [
        { width: 1280, height: 1000 },
        { width: 360, height: 800 },
        { width: 320, height: 640 },
      ]) {
        await page.setViewportSize(viewport);
        await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
        const face = await publicFaceBounds(page);
        const label = (await page.locator('.table-zone-stack').boundingBox())!;
        await page.screenshot({ path: info.outputPath(`public-${count}-${viewport.width}.png`) });
        // Full-size own-card readability floor, allowing rasterized edges.
        // Height prevents a wide fan of tiny cards from satisfying the width check.
        expect(face.width, 'Rendered public face width').toBeGreaterThanOrEqual(
          viewport.width >= 1000 ? 86 : 76,
        );
        expect(face.height, 'Rendered public face height').toBeGreaterThanOrEqual(84);
        expect(label.y + label.height, 'Stack label above actual public faces').toBeLessThanOrEqual(
          face.y - 2,
        );
        expect(face.y - label.y - label.height, 'Stack label adjacent to faces').toBeLessThan(20);
        expect(Math.abs(label.x + label.width / 2 - face.x - face.width / 2)).toBeLessThan(12);
        for (const source of await page.getByTestId('table-stump-source').all()) {
          const b = (await source.boundingBox())!;
          expect(
            face.x + face.width <= b.x ||
              b.x + b.width <= face.x ||
              face.y + face.height <= b.y ||
              b.y + b.height <= face.y,
            'Public pile must not cover own stump targets',
          ).toBe(true);
        }
        for (const seat of await page.getByTestId('table-seat').all()) {
          const b = (await seat.boundingBox())!;
          expect(
            label.x + label.width <= b.x ||
              b.x + b.width <= label.x ||
              label.y + label.height <= b.y ||
              b.y + b.height <= label.y,
            'Public label must not cover seat status',
          ).toBe(true);
        }
        await expect(page.getByTestId('public-table')).toContainText('6 of clubs');
        await expect(pages[1]!.getByTestId('table-private-hand')).not.toContainText('6 of hearts');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
        const canvas = (await page.locator('.table-field canvas').boundingBox())!;
        await page.getByRole('button', { name: 'Procedures', exact: true }).click();
        await expect(page.getByLabel('Evidence type', { exact: true })).toBeVisible();
        expect(await page.locator('.table-field canvas').boundingBox()).toEqual(canvas);
        await page.getByRole('button', { name: 'Close panel', exact: true }).click();
        // Identical authorized state and reset baselines must not reshuffle cosmetics.
        for (const reset of [false, true]) {
          fixture.refresh(reset);
          await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
          const repeated = await publicFaceBounds(page);
          for (const key of ['x', 'y', 'width', 'height'] as const)
            expect(Math.abs(repeated[key] - face[key])).toBeLessThanOrEqual(2);
          await expect(page.locator('.table-motion-card')).toHaveCount(0);
        }
        await page.setViewportSize({ width: viewport.width + 12, height: viewport.height });
        await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
        await page.setViewportSize(viewport);
        await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
        const resized = await publicFaceBounds(page);
        for (const key of ['x', 'y', 'width', 'height'] as const)
          expect(Math.abs(resized[key] - face[key])).toBeLessThanOrEqual(2);
        expect(fixture.commands).toHaveLength(0);
      }
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  });
}

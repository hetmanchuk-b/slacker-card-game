import { expect } from '@playwright/test';
import { test } from './fixtures.ts';
import { setupGraphical as setup } from './dealing-helpers.ts';
import { installScenario } from './play-fixture.ts';
import { scenario, heart, club, spade } from '../../src/game/testing/scenarios.ts';
import { createDeck } from '../../src/game/cards.ts';

test('real two-seat table is idle, locally oriented and clears on disconnect', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2, async (page) => {
    await page.addInitScript(() => {
      const counters = { draws: 0, texturesDeleted: 0 };
      Object.assign(window, { tableGL: counters });
      for (const method of ['drawArrays', 'drawElements', 'deleteTexture'] as const) {
        const original = WebGL2RenderingContext.prototype[method];
        Object.defineProperty(WebGL2RenderingContext.prototype, method, {
          value: function (...args: unknown[]) {
            if (method === 'deleteTexture') counters.texturesDeleted++;
            else counters.draws++;
            return Reflect.apply(original, this, args);
          },
        });
      }
    });
  });
  try {
    for (let i = 0; i < pages.length; i++) {
      const page = pages[i]!;
      const table = page.getByTestId('table-presentation');
      await table.scrollIntoViewIfNeeded();
      await expect(table).toBeVisible();
      await expect(table.getByTestId('table-render-status')).toHaveText('Table ready');
      await expect(table.locator('canvas')).toHaveAttribute('aria-hidden', 'true');
      await expect(table.getByTestId('table-seat')).toHaveCount(2);
      await expect(table.getByTestId('table-seat').filter({ hasText: '(you)' })).toContainText(
        `Seat ${i + 1}`,
      );
      await expect(table.getByTestId('table-seat').filter({ hasText: '(you)' })).toHaveAttribute(
        'data-position',
        '0',
      );
      await expect(table.getByTestId('table-zones')).toContainText('Deck: 36');
      await expect(table.getByRole('button')).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Draw card', exact: true })).toBeEnabled();
    }
    const page = pages[0]!;
    const counters = () =>
      page.evaluate(
        () =>
          (window as Window & { tableGL?: { draws: number; texturesDeleted: number } }).tableGL!,
      );
    const before = await counters();
    expect(before.draws).toBeGreaterThan(0);
    await page.waitForTimeout(250); // Observe actual idle GPU calls, not a gameplay clock.
    expect((await counters()).draws).toBe(before.draws);
    await page.getByRole('button', { name: 'Room', exact: true }).click();
    await page.getByRole('button', { name: 'Disconnect game', exact: true }).click();
    await expect(page.getByTestId('table-presentation')).toHaveCount(0);
    await expect
      .poll(async () => (await counters()).texturesDeleted)
      .toBeGreaterThan(before.texturesDeleted);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

for (const count of [3, 4, 5, 6, 7, 8]) {
  test(`${count}-seat real bootstrap / projected scenario: readable private tray, ordered public table, resize and context recovery`, async ({
    browser,
    origin,
    wall,
  }, info) => {
    test.setTimeout(120000);
    const { pages, contexts } = await setup(browser, origin, wall, count);
    try {
      const page = pages[0]!;
      await expect(page.getByTestId('table-seat').filter({ hasText: 'Turn' })).toHaveCount(0);
      const ranks = [6, 7, 8, 9, 10, 11, 12, 13] as const;
      // Registered bootstrap plus the fixture's per-seat reload/restore can exhaust
      // the real direct-IP HTTP window at six seats. Advance the injected auth wall
      // before that separate fixture phase; never enlarge production limits or skip restores.
      wall.now += 60001;
      const fixture = await installScenario(
        pages,
        scenario({
          hands: ranks.slice(0, count).map((rank) => [heart(rank)]),
          stumps: ranks.slice(0, count).map((rank) => [spade(rank)]),
          table: [club(6), club(7)],
          turn: 1,
        }),
      );
      const table = page.getByTestId('table-presentation');
      await table.scrollIntoViewIfNeeded();
      await expect(table.getByTestId('table-render-status')).toHaveText('Table ready');
      await expect(table.getByTestId('table-seat')).toHaveCount(count);
      await expect(table.getByTestId('table-private-hand').locator('[title]')).toHaveAttribute(
        'title',
        '6 of hearts',
      );
      await expect(page.getByTestId('public-table')).toContainText('6 of clubs — bottom');
      await expect(page.getByTestId('public-table')).toContainText('7 of clubs — top');
      await expect(table.getByTestId('table-seat').filter({ hasText: 'Turn' })).toContainText(
        'Seat 2',
      );
      for (const viewport of [
        { width: 1280, height: 1000 },
        { width: 768, height: 900 },
        { width: 360, height: 800 },
      ]) {
        await page.setViewportSize(viewport);
        await expect
          .poll(async () =>
            table
              .locator('canvas')
              .evaluate(
                (c) =>
                  (c as HTMLCanvasElement).width > 0 &&
                  c.clientWidth === c.parentElement!.clientWidth,
              ),
          )
          .toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
        const field = await table.locator('.table-field').boundingBox();
        expect(field).not.toBeNull();
        const boxes = await table.getByTestId('table-seat').evaluateAll((labels) =>
          labels.map((l) => {
            const r = l.getBoundingClientRect();
            return { x: r.x, y: r.y, right: r.right, bottom: r.bottom };
          }),
        );
        for (const a of boxes) {
          expect(a.x).toBeGreaterThanOrEqual(field!.x);
          expect(a.y).toBeGreaterThanOrEqual(field!.y);
          expect(a.right).toBeLessThanOrEqual(field!.x + field!.width);
          expect(a.bottom).toBeLessThanOrEqual(field!.y + field!.height);
        }
        for (const [i, a] of boxes.entries())
          for (const b of boxes.slice(i + 1))
            expect(a.right <= b.x || b.right <= a.x || a.bottom <= b.y || b.bottom <= a.y).toBe(
              true,
            );
        await table.screenshot({ path: info.outputPath(`table-${count}-${viewport.width}.png`) });
      }
      await table
        .locator('canvas')
        .evaluate((c) =>
          (c as HTMLCanvasElement)
            .getContext('webgl2')!
            .getExtension('WEBGL_lose_context')!
            .loseContext(),
        );
      await expect(table.getByTestId('table-render-status')).toContainText('Table unavailable');
      await expect(
        page.getByRole('button', { name: 'Play 6 of hearts', exact: true }),
      ).toBeEnabled();
      await page.getByRole('button', { name: 'Restore table graphics', exact: true }).click();
      await expect(table.getByTestId('table-render-status')).toHaveText('Table ready');
      await expect(table.getByTestId('table-private-hand').locator('[title]')).toHaveAttribute(
        'title',
        '6 of hearts',
      );
      expect(fixture.commands).toHaveLength(0);
      await page.getByRole('button', { name: 'Controls', exact: true }).click();
      await page.getByRole('button', { name: 'Play 6 of hearts', exact: true }).click();
      await expect(page.getByTestId('move-result')).toContainText('violation');
      expect(fixture.commands).toEqual([{ type: 'play-card', actor: 0 }]);
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  });
}

test('large private hands remain reachable and state-only resets rebuild without commands', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2);
  try {
    const deck = createDeck();
    const fixture = await installScenario(
      pages,
      scenario({ hands: [deck.slice(0, 35), deck.slice(35)] }),
    );
    await pages[0]!.setViewportSize({ width: 360, height: 800 });
    expect(await pages[0]!.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    const tray = pages[0]!.getByTestId('table-private-hand');
    await expect(tray.locator('[title]')).toHaveCount(35);
    await expect(tray).toHaveAttribute('data-fan', 'false');
    await tray.getByRole('button').last().focus();
    await expect(tray.locator('[title]').last()).toBeInViewport();
    await expect(pages[1]!.getByTestId('table-private-hand').locator('[title]')).toHaveCount(1);
    const before = await tray.locator('[title]').allTextContents();
    fixture.refresh(true);
    await expect(tray.locator('[title]')).toHaveText(before);
    expect(fixture.commands).toHaveLength(0);
    await pages[0]!.getByRole('button', { name: 'Room', exact: true }).click();
    await pages[0]!.getByRole('button', { name: 'Disconnect game', exact: true }).click();
    await expect(tray).toHaveCount(0);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('WebGL initialization failure leaves real HTML drawing operational', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2, async (page) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
        value: function (kind: string, ...args: unknown[]) {
          return kind.startsWith('webgl') ? null : Reflect.apply(original, this, [kind, ...args]);
        },
      });
    });
  });
  try {
    await pages[0]!.getByTestId('table-presentation').scrollIntoViewIfNeeded();
    await expect(pages[0]!.getByTestId('table-render-status')).toContainText('Table unavailable');
    const actor = (await pages[0]!.getByTestId('initial-recipient').count())
      ? pages[0]!
      : pages[1]!;
    await actor.getByRole('button', { name: 'Draw card', exact: true }).click();
    for (const page of pages) await expect(page.getByTestId('deck-count')).toHaveText('35');
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

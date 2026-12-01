import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { test } from './fixtures.ts';
import { expectPhysicalHandEndpoint } from './table-motion-helpers.ts';
import { publicFaceBounds } from './table-public-helpers.ts';
import { setupGraphical as setup, deal, roomAction } from './dealing-helpers.ts';
import { installScenario } from './play-fixture.ts';
import { scenario, heart, club } from '../../src/game/testing/scenarios.ts';

async function freeze(page: Page) {
  await page.setViewportSize({ width: 1280, height: 1200 });
  await page.addInitScript(() => {
    const original = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      const animation = Reflect.apply(original, this, args) as Animation;
      if (
        this.classList.contains('table-pickup-card') ||
        this.classList.contains('table-play-card')
      )
        animation.pause();
      return animation;
    };
  });
}
async function ready(page: Page) {
  await page.getByTestId('table-presentation').scrollIntoViewIfNeeded();
  await expect(page.getByTestId('table-render-status')).toHaveText('Table ready');
  await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
}
async function take(page: Page) {
  await page.getByRole('button', { name: 'Take bottom card', exact: true }).press('Enter');
}

test('projected manual bottom pickup commits ownership before motion, with only the recipient face and no replay', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2, freeze, true);
  try {
    const fixture = await installScenario(
      pages,
      scenario({ hands: [[heart(9)], [heart(8)]], table: [heart(6)], turn: 0 }),
    );
    for (const page of pages) await ready(page);
    await take(pages[0]!);
    const own = pages[0]!.getByTestId('table-pickup-card');
    const other = pages[1]!.getByTestId('table-pickup-card');
    await expect(own).toHaveText('6 of hearts');
    await expect(other).toBeEmpty();
    await expect(other).toHaveAttribute('data-face', 'back');
    await expect(pages[0]!.getByTestId('table-private-hand')).toContainText('6 of hearts');
    await expect(pages[1]!.getByTestId('table-private-hand')).not.toContainText('6 of hearts');
    await expect(pages[0]!.getByTestId('move-result')).toContainText('accepted');
    for (const page of pages) {
      const overlay = page.getByTestId('table-pickup-card');
      await expect(page.getByTestId('public-table').getByRole('listitem')).toHaveCount(0);
      await expect(overlay).toHaveCSS('pointer-events', 'none');
      await expect(overlay).toHaveAttribute('aria-hidden', 'true');
      expect(
        await overlay.evaluate((el) => el.getAnimations()[0]!.effect!.getTiming().duration),
      ).toBe(220);
      await overlay.evaluate((el) => {
        el.getAnimations()[0]!.currentTime = 220;
      });
      if (page === pages[0]) {
        await expectPhysicalHandEndpoint(page, overlay, true);
        const tray = (await page.getByTestId('table-private-hand').boundingBox())!;
        const box = (await overlay.boundingBox())!;
        expect(Math.abs(box.x + box.width / 2 - tray.x - tray.width / 2)).toBeLessThan(1);
      }
      await overlay.evaluate((el) => el.getAnimations()[0]!.finish());
      await expect(overlay).toHaveCount(0);
    }
    fixture.refresh();
    fixture.refresh(true);
    for (const page of pages) await expect(page.getByTestId('table-pickup-card')).toHaveCount(0);
    expect(fixture.commands).toEqual([{ type: 'take-bottom', actor: 0 }]);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('projected play and two automatic pickups share one atomic lifetime across the empty-table round boundary', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 4, freeze, true);
  try {
    const fixture = await installScenario(
      pages,
      scenario({ hands: [[], [], [club(7)], [heart(8), club(6)]], table: [heart(6)], turn: 3 }),
    );
    for (const page of pages) await ready(page);
    await pages[3]!
      .getByRole('button', { name: 'Play 8 of hearts from table hand', exact: true })
      .press('Enter');
    for (const [index, page] of pages.entries()) {
      await expect(page.getByTestId('table-play-card')).toHaveText('8 of hearts');
      const pickups = page.getByTestId('table-pickup-card');
      await expect(pickups).toHaveCount(2);
      await expect(pickups.nth(0)).toHaveText(index === 0 ? '6 of hearts' : '');
      await expect(pickups.nth(1)).toHaveText(index === 1 ? '8 of hearts' : '');
      await expect(page.getByTestId('game-phase')).toHaveText('between-rounds');
      await expect(page.getByTestId('public-table').getByRole('listitem')).toHaveCount(0);
    }
    fixture.refresh(true);
    for (const page of pages) {
      await expect(page.getByTestId('table-pickup-card')).toHaveCount(0);
      await expect(page.getByTestId('table-play-card')).toHaveCount(0);
    }
    expect(fixture.commands).toEqual([{ type: 'play-card', actor: 3 }]);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('new pickup supersedes the old group; reduced motion cancels and never replays skipped travel', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 4, freeze, true);
  try {
    const fixture = await installScenario(
      pages,
      scenario({
        hands: [[club(6)], [club(7)], [club(8)], [club(9)]],
        table: [heart(6), heart(7), heart(8)],
        turn: 0,
      }),
    );
    for (const page of pages) await ready(page);
    await take(pages[0]!);
    await expect(pages[0]!.getByTestId('table-pickup-card')).toHaveText('6 of hearts');
    await take(pages[1]!);
    await expect(pages[0]!.getByTestId('table-pickup-card')).toBeEmpty();
    await expect(pages[1]!.getByTestId('table-pickup-card')).toHaveText('7 of hearts');
    for (const page of pages) {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(page.getByTestId('table-pickup-card')).toHaveCount(0);
    }
    await take(pages[2]!);
    await expect(pages[2]!.getByTestId('move-result')).toContainText('accepted');
    for (const page of pages) {
      await expect(page.getByTestId('table-pickup-card')).toHaveCount(0);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
    }
    fixture.refresh();
    for (const page of pages) await expect(page.getByTestId('table-pickup-card')).toHaveCount(0);
    expect(fixture.commands.map((c) => c.type)).toEqual([
      'take-bottom',
      'take-bottom',
      'take-bottom',
    ]);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

for (const [count, width, height] of [
  [4, 1280, 1600],
  [8, 360, 800],
] as const) {
  test(`projected ${count}-seat pickup uses the old bottom position and scales its face at ${width}px`, async ({
    browser,
    origin,
    wall,
  }) => {
    test.setTimeout(90000);
    const { pages, contexts } = await setup(
      browser,
      origin,
      wall,
      count,
      async (page) => {
        await freeze(page);
        await page.setViewportSize({ width, height });
      },
      true,
    );
    try {
      const ranks = [6, 7, 8, 9, 10, 11, 12, 13] as const;
      await installScenario(
        pages,
        scenario({
          hands: ranks.slice(0, count).map((rank) => [club(rank)]),
          table: [heart(6), heart(7), heart(8)],
          turn: 0,
        }),
      );
      const page = pages[0]!;
      await ready(page);
      const oldPile = await publicFaceBounds(page);
      await take(page);
      const overlay = page.getByTestId('table-pickup-card');
      await expect(overlay).toHaveText('6 of hearts');
      // The bottom card starts at the left edge of the actual pre-action pile,
      // independent of viewport-dependent fan spacing or the new table size.
      const source = (await overlay.boundingBox())!;
      expect(Math.abs(source.x - oldPile.x)).toBeLessThan(2);
      expect(Math.abs(source.y - oldPile.y)).toBeLessThan(2);
      expect(Math.abs(source.height - oldPile.height)).toBeLessThan(2);
      expect(source.width).toBeGreaterThanOrEqual(70);
      expect(
        await overlay.evaluate(
          (el) => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth,
        ),
      ).toBe(true);
      await expect(page.getByTestId('round-context')).toContainText(`fixed target: ${count}`);
      await overlay.evaluate((el) => {
        el.getAnimations()[0]!.currentTime = 110;
      });
      await expect(overlay).toBeVisible();
      await page
        .getByTestId('table-presentation')
        .screenshot({ path: test.info().outputPath(`pickup-${count}-${width}.png`) });
      await expect(overlay).toBeVisible();
      await page.setViewportSize({ width: width + 10, height });
      await expect(overlay).toHaveCount(0);
      await ready(page);
      await expect(overlay).toHaveCount(0);
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  });
}

test('real HTTPS/PostgreSQL bottom pickup uses one native command, immediate receipts and state-only resync without replay', async ({
  browser,
  origin,
  wall,
}) => {
  test.setTimeout(90000);
  const sent: string[] = [];
  const { pages, contexts } = await setup(
    browser,
    origin,
    wall,
    2,
    async (page) => {
      await freeze(page);
      page.on('websocket', (socket) =>
        socket.on('framesent', ({ payload }) => {
          if (typeof payload !== 'string' || !payload.startsWith('42')) return;
          const tuple = JSON.parse(payload.slice(payload.indexOf('[')));
          if (tuple[0] === 'client-message') sent.push(tuple[1]?.intent?.type);
        }),
      );
    },
    true,
  );
  try {
    const { leader } = await deal(pages);
    for (const page of pages)
      await expect(page.getByTestId('game-phase')).toHaveText('between-rounds', { timeout: 15000 });
    for (const page of pages) await ready(page);
    const actor = pages[leader]!;
    const source = actor.getByRole('button', { name: /from table hand$/ }).first();
    const label = (await source.innerText()).replace(/^Play /, '');
    await source.press('Enter');
    for (const page of pages) await expect(page.getByTestId('public-table')).toContainText(label);
    const recipient = pages[1 - leader]!;
    await take(recipient);
    await expect(recipient.getByTestId('table-pickup-card')).toHaveText(label);
    await expect(actor.getByTestId('table-pickup-card')).toBeEmpty();
    await expect(actor.getByTestId('table-pickup-card')).toHaveAttribute('data-face', 'back');
    await expect(recipient.getByTestId('table-private-hand')).toContainText(label);
    await expect(recipient.getByTestId('move-result')).toContainText('accepted');
    await expect(
      recipient.getByRole('button', { name: 'Take bottom card', exact: true }),
    ).toBeEnabled();
    expect(sent.filter((type) => type === 'take-bottom')).toHaveLength(1);
    await roomAction(recipient, 'Resync game');
    await expect(recipient.getByTestId('table-pickup-card')).toHaveCount(0);
    await expect(recipient.getByTestId('game-phase')).toHaveText('between-rounds');
    await expect(recipient.getByTestId('table-private-hand')).toContainText(label);
    expect(sent.filter((type) => type === 'take-bottom')).toHaveLength(1);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

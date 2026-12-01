import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { test } from './fixtures.ts';
import { expectPhysicalHandEndpoint } from './table-motion-helpers.ts';
import { setupGraphical as setup, deal, roomAction } from './dealing-helpers.ts';
import { installScenario } from './play-fixture.ts';
import { scenario, heart, club } from '../../src/game/testing/scenarios.ts';

async function freeze(page: Page) {
  await page.setViewportSize({ width: 1280, height: 1200 });
  await page.addInitScript(() => {
    const original = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      const animation = Reflect.apply(original, this, args) as Animation;
      if (this.classList.contains('table-open-card')) animation.pause();
      return animation;
    };
  });
}
async function ready(page: Page) {
  await page.getByTestId('table-presentation').scrollIntoViewIfNeeded();
  await expect(page.getByTestId('table-render-status')).toHaveText('Table ready');
  await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
}
async function open(page: Page, index = 1) {
  await page.getByRole('button', { name: `Use closed stump ${index}`, exact: true }).press('Enter');
}

test('projected off-turn legal opening uses the chosen old own slot, only owner face and immediate committed hand without replay', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2, freeze, true);
  try {
    const fixture = await installScenario(
      pages,
      scenario({
        hands: [[], [heart(8)]],
        stumps: [[club(6), club(7)], []],
        openingSeats: [0],
        leader: 1,
      }),
    );
    for (const page of pages) await ready(page);
    const oldSlot = (await pages[0]!.getByTestId('table-stump-source').nth(1).boundingBox())!;
    await open(pages[0]!, 2);
    const own = pages[0]!.getByTestId('table-open-card');
    const other = pages[1]!.getByTestId('table-open-card');
    // The hand starts empty. Observe the newly painted, enabled card before
    // measuring its endpoint; dispatch completion alone is not painted delivery.
    await expect(
      pages[0]!.getByRole('button', { name: 'Play 7 of clubs from table hand', exact: true }),
    ).toBeEnabled();
    await expectPhysicalHandEndpoint(pages[0]!, own, true);
    await expect(own).toHaveText('7 of clubs');
    await expect(other).toBeEmpty();
    await expect(other).toHaveAttribute('data-face', 'back');
    await expect(other).not.toHaveAttribute('data-suit');
    await expect(pages[0]!.getByTestId('table-private-hand')).toContainText('7 of clubs');
    await expect(pages[0]!.getByTestId('table-stump-source')).toHaveCount(1);
    await expect(pages[0]!.getByTestId('move-result')).toContainText('accepted');
    await expect(pages[1]!.getByTestId('table-presentation')).not.toContainText('7 of clubs');
    expect(JSON.stringify(fixture.packets[1])).not.toContain('"rank":7');
    const source = (await own.boundingBox())!;
    // Preserve the actual chosen old slot, including narrow-layout safe scaling.
    // Reconstructing from the final single stump would incorrectly be centered.
    expect(Math.abs(source.x + source.width / 2 - oldSlot.x - oldSlot.width / 2)).toBeLessThan(1);
    expect(Math.abs(source.y + source.height / 2 - oldSlot.y - oldSlot.height / 2)).toBeLessThan(1);
    expect(Math.abs(source.width - oldSlot.width)).toBeLessThan(1);
    for (const page of pages) {
      const overlay = page.getByTestId('table-open-card');
      await expect(overlay).toHaveCSS('pointer-events', 'none');
      await expect(overlay).toHaveAttribute('aria-hidden', 'true');
      expect(
        await overlay.evaluate((el) => el.getAnimations()[0]!.effect!.getTiming().duration),
      ).toBe(220);
      await overlay.evaluate((el) => el.getAnimations()[0]!.finish());
      await expect(overlay).toHaveCount(0);
    }
    fixture.refresh();
    fixture.refresh(true);
    for (const page of pages) await expect(page.getByTestId('table-open-card')).toHaveCount(0);
    expect(fixture.commands).toEqual([{ type: 'open-stump', actor: 0 }]);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('opening travel cancels on newer actions, resize, epoch, reduced motion and graphics failure without recovery replay', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 4, freeze, true);
  try {
    const fixture = await installScenario(
      pages,
      scenario({
        hands: [[], [], [], []],
        stumps: [[club(6)], [club(7)], [club(8)], [club(9)]],
        openingSeats: [0, 1, 2, 3],
      }),
    );
    for (const page of pages) await ready(page);
    await open(pages[0]!);
    await expect(pages[0]!.getByTestId('table-open-card')).toHaveText('6 of clubs');
    await open(pages[1]!);
    await expect(pages[0]!.getByTestId('table-open-card')).toBeEmpty();
    await expect(pages[1]!.getByTestId('table-open-card')).toHaveText('7 of clubs');
    await pages[0]!.setViewportSize({ width: 1250, height: 1200 });
    await expect(pages[0]!.getByTestId('table-open-card')).toHaveCount(0);
    fixture.refresh(true);
    for (const page of pages) await expect(page.getByTestId('table-open-card')).toHaveCount(0);
    await pages[2]!.emulateMedia({ reducedMotion: 'reduce' });
    await open(pages[2]!);
    await expect(pages[2]!.getByTestId('move-result')).toContainText('accepted');
    await expect(pages[2]!.getByTestId('table-open-card')).toHaveCount(0);
    await pages[2]!.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(pages[2]!.getByTestId('table-open-card')).toHaveCount(0);
    await open(pages[3]!);
    await expect(pages[3]!.getByTestId('table-open-card')).toHaveText('9 of clubs');
    await pages[3]!
      .locator('.table-field canvas')
      .evaluate((el) =>
        (el as HTMLCanvasElement)
          .getContext('webgl2')!
          .getExtension('WEBGL_lose_context')!
          .loseContext(),
      );
    await expect(pages[3]!.getByTestId('table-render-status')).toContainText('Table unavailable');
    await expect(pages[3]!.getByTestId('table-open-card')).toHaveCount(0);
    await pages[3]!.getByRole('button', { name: 'Restore table graphics', exact: true }).click();
    await ready(pages[3]!);
    await expect(pages[3]!.getByTestId('table-open-card')).toHaveCount(0);
    expect(fixture.commands.map((c) => c.type)).toEqual(Array(4).fill('open-stump'));
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

for (const [count, width, height] of [
  [4, 1280, 1600],
  [8, 360, 800],
] as const) {
  test(`projected ${count}-seat opening retains the old slot and readable owner face at ${width}px`, async ({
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
          hands: ranks.slice(0, count).map((rank, i) => (i === 0 ? [] : [heart(rank)])),
          stumps: [[club(6), club(7)]],
          openingSeats: [0],
          leader: 1,
        }),
      );
      const page = pages[0]!;
      await ready(page);
      const oldSlot = (await page.getByTestId('table-stump-source').nth(1).boundingBox())!;
      await open(page, 2);
      const overlay = page.getByTestId('table-open-card');
      await expect(overlay).toHaveText('7 of clubs');
      const source = (await overlay.boundingBox())!;
      expect(Math.abs(source.x + source.width / 2 - oldSlot.x - oldSlot.width / 2)).toBeLessThan(1);
      expect(Math.abs(source.y + source.height / 2 - oldSlot.y - oldSlot.height / 2)).toBeLessThan(
        1,
      );
      expect(Math.abs(source.width - oldSlot.width)).toBeLessThan(1);
      expect(
        await overlay.evaluate(
          (el) => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth,
        ),
      ).toBe(true);
      await overlay.evaluate((el) => {
        el.getAnimations()[0]!.currentTime = 110;
      });
      await expect(overlay).toBeVisible();
      await page
        .getByTestId('table-presentation')
        .screenshot({ path: test.info().outputPath(`stump-${count}-${width}.png`) });
      await expect(overlay).toBeVisible();
      await roomAction(page, 'Resync game');
      await expect(overlay).toHaveCount(0);
      await ready(page);
      await expect(overlay).toHaveCount(0);
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  });
}

test('real HTTPS/PostgreSQL illegal stump peek remains a dismissible private notice, never opening motion or replay', async ({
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
    await deal(pages);
    for (const page of pages)
      await expect(page.getByTestId('game-phase')).toHaveText('between-rounds', { timeout: 15000 });
    for (const page of pages) await ready(page);
    await open(pages[0]!);
    await expect(pages[0]!.getByTestId('fresh-peek')).toBeVisible();
    await expect(pages[0]!.getByTestId('move-result')).toContainText('violation');
    await expect(pages[0]!.getByTestId('table-stump-source')).toHaveCount(2);
    for (const page of pages) await expect(page.getByTestId('table-open-card')).toHaveCount(0);
    await expect(pages[1]!.getByTestId('fresh-peek')).toHaveCount(0);
    await pages[0]!.getByRole('button', { name: 'Dismiss private peek', exact: true }).click();
    await expect(pages[0]!.getByTestId('fresh-peek')).toHaveCount(0);
    await roomAction(pages[0]!, 'Resync game');
    await expect(pages[0]!.getByTestId('game-phase')).toHaveText('between-rounds');
    await expect(pages[0]!.getByTestId('fresh-peek')).toHaveCount(0);
    await expect(pages[0]!.getByTestId('table-open-card')).toHaveCount(0);
    expect(sent.filter((type) => type === 'open-stump')).toHaveLength(1);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

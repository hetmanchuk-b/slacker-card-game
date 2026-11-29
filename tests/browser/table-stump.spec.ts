import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { test } from './fixtures.ts';
import { setup, deal } from './dealing-helpers.ts';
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
  await page
    .getByRole('button', { name: `Use closed stump ${index}`, exact: true })
    .evaluate((el: HTMLButtonElement) => el.click());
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
    await open(pages[0]!, 2);
    const own = pages[0]!.getByTestId('table-open-card');
    const other = pages[1]!.getByTestId('table-open-card');
    await expect(own).toHaveText('7 of clubs');
    await expect(other).toBeEmpty();
    await expect(other).toHaveAttribute('data-face', 'back');
    await expect(other).not.toHaveAttribute('data-suit');
    await expect(pages[0]!.getByTestId('table-private-hand')).toContainText('7 of clubs');
    await expect(pages[0]!.getByTestId('own-stumps').getByRole('listitem')).toHaveCount(1);
    await expect(pages[0]!.getByTestId('move-result')).toContainText('accepted');
    await expect(
      pages[0]!.getByRole('button', { name: 'Play 7 of clubs from table hand', exact: true }),
    ).toBeEnabled();
    await expect(pages[1]!.getByTestId('table-presentation')).not.toContainText('7 of clubs');
    expect(JSON.stringify(fixture.packets[1])).not.toContain('"rank":7');
    const field = (await pages[0]!.locator('.table-field').boundingBox())!;
    const source = (await own.boundingBox())!;
    // Selected second source is 0.8 world units right, with a 1.3-unit own stump.
    // A path reconstructed from the final single stump would incorrectly be centered.
    expect((source.x + source.width / 2 - field.x - field.width / 2) / source.width).toBeCloseTo(
      0.8 / 1.3,
      2,
    );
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
      await open(page, 2);
      const overlay = page.getByTestId('table-open-card');
      await expect(overlay).toHaveText('7 of clubs');
      const field = (await page.locator('.table-field').boundingBox())!;
      const source = (await overlay.boundingBox())!;
      expect((source.x + source.width / 2 - field.x - field.width / 2) / source.width).toBeCloseTo(
        0.8 / 1.3,
        2,
      );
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
      await page
        .getByRole('button', { name: 'Resync game', exact: true })
        .evaluate((el: HTMLButtonElement) => el.click());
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
    await expect(pages[0]!.getByTestId('own-stumps').getByRole('listitem')).toHaveCount(2);
    for (const page of pages) await expect(page.getByTestId('table-open-card')).toHaveCount(0);
    await expect(pages[1]!.getByTestId('fresh-peek')).toHaveCount(0);
    await pages[0]!.getByRole('button', { name: 'Dismiss private peek', exact: true }).click();
    await expect(pages[0]!.getByTestId('fresh-peek')).toHaveCount(0);
    await pages[0]!
      .getByRole('button', { name: 'Resync game', exact: true })
      .evaluate((el: HTMLButtonElement) => el.click());
    await expect(pages[0]!.getByTestId('game-phase')).toHaveText('between-rounds');
    await expect(pages[0]!.getByTestId('fresh-peek')).toHaveCount(0);
    await expect(pages[0]!.getByTestId('table-open-card')).toHaveCount(0);
    expect(sent.filter((type) => type === 'open-stump')).toHaveLength(1);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

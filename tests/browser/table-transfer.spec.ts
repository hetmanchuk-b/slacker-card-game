import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { test } from './fixtures.ts';
import { expectPhysicalHandEndpoint } from './table-motion-helpers.ts';
import { setupGraphical as setup, deal, roomAction } from './dealing-helpers.ts';
import { installScenario } from './play-fixture.ts';
import { scenario, step, cardId, seat, heart, club } from '../../src/game/testing/scenarios.ts';
import { id } from '../../src/game/ids.ts';

async function freeze(page: Page) {
  await page.setViewportSize({ width: 1280, height: 1600 });
  await page.addInitScript(() => {
    const original = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      const animation = Reflect.apply(original, this, args) as Animation;
      if (this.classList.contains('table-transfer-card')) animation.pause();
      return animation;
    };
  });
}
async function ready(page: Page) {
  await page.getByTestId('table-presentation').scrollIntoViewIfNeeded();
  await expect(page.getByTestId('table-render-status')).toHaveText('Table ready');
  await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
}
function penalty(count = 4) {
  const ranks = [6, 7, 8, 9, 10, 11, 12, 13] as const;
  const state = scenario({
    hands: ranks.slice(0, count).map((rank) => [heart(rank), club(rank)]),
    stumps: [[{ suit: 'spades', rank: 6 }]],
  });
  return step(state, {
    type: 'open-stump',
    id: id('command', 'peek'),
    actorId: seat(0),
    cardId: cardId(state, { suit: 'spades', rank: 6 }),
  });
}
async function reserve(page: Page) {
  await page.getByRole('button', { name: 'Procedures', exact: true }).click();
  const select = page.getByLabel('Card to reserve (required)');
  const label = await select.locator('option').nth(1).innerText();
  await select.selectOption({ label });
  await page.getByRole('button', { name: 'Reserve selected card', exact: true }).click();
  await expect(page.getByTestId('own-reservation')).toContainText(label);
  await page.getByRole('button', { name: 'Close panel', exact: true }).click();
  return label;
}
async function refuse(page: Page) {
  await page.getByRole('button', { name: 'Procedures', exact: true }).click();
  await page.getByRole('button', { name: 'Refuse contribution', exact: true }).click();
  // Either this own response is confirmed or it completes the procedure.
  await expect(page.getByRole('button', { name: 'Refuse contribution', exact: true })).toHaveCount(
    0,
  );
  await page.getByRole('button', { name: 'Close panel', exact: true }).click();
}

test('projected completed donations animate only to donor and recipient after reservations commit, with immediate ownership and no replay', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 4, freeze, true);
  try {
    const fixture = await installScenario(pages, penalty());
    for (const page of pages) await ready(page);
    const first = await reserve(pages[1]!);
    const second = await reserve(pages[2]!);
    for (const page of pages) await expect(page.getByTestId('table-transfer-card')).toHaveCount(0);
    await expect(pages[1]!.getByTestId('table-private-hand')).toContainText(first);
    await expect(pages[0]!.getByTestId('table-presentation')).not.toContainText(first);
    await refuse(pages[3]!);
    await expect(pages[0]!.getByTestId('table-transfer-card')).toHaveText([first, second]);
    await expect(pages[1]!.getByTestId('table-transfer-card')).toHaveText(first);
    await expect(pages[2]!.getByTestId('table-transfer-card')).toHaveText(second);
    await expect(pages[3]!.getByTestId('table-transfer-card')).toHaveCount(0);
    await expect(pages[3]!.getByTestId('table-presentation')).not.toContainText(first);
    await expect(pages[3]!.getByTestId('penalty-transfers')).toBeEmpty();
    await expect(pages[1]!.getByTestId('table-private-hand')).not.toContainText(first);
    await expect(pages[0]!.getByTestId('table-private-hand')).toContainText(first);
    await expect(pages[0]!.getByRole('button', { name: /from table hand$/ }).first()).toBeEnabled();
    for (const page of pages.slice(0, 3)) {
      for (const overlay of await page.getByTestId('table-transfer-card').all()) {
        await expectPhysicalHandEndpoint(page, overlay, page === pages[0]);
        await expect(overlay).toHaveCSS('pointer-events', 'none');
        await expect(overlay).toHaveAttribute('aria-hidden', 'true');
        expect(
          await overlay.evaluate((el) => el.getAnimations()[0]!.effect!.getTiming().duration),
        ).toBe(220);
        await overlay.evaluate((el) => el.getAnimations()[0]!.finish());
      }
      await expect(page.getByTestId('table-transfer-card')).toHaveCount(0);
    }
    fixture.refresh();
    fixture.refresh(true);
    for (const page of pages) await expect(page.getByTestId('table-transfer-card')).toHaveCount(0);
    expect(fixture.commands.map((c) => c.type)).toEqual(Array(3).fill('penalty-response'));
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('reduced motion and already-unavailable graphics skip completed transfers without revealing them on recovery', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 4, freeze, true);
  try {
    const fixture = await installScenario(pages, penalty());
    for (const page of pages) await ready(page);
    const first = await reserve(pages[1]!);
    const second = await reserve(pages[2]!);
    await pages[0]!.emulateMedia({ reducedMotion: 'reduce' });
    await pages[1]!
      .locator('.table-field canvas')
      .evaluate((el) =>
        (el as HTMLCanvasElement)
          .getContext('webgl2')!
          .getExtension('WEBGL_lose_context')!
          .loseContext(),
      );
    await expect(pages[1]!.getByTestId('table-render-status')).toContainText('Table unavailable');
    await refuse(pages[3]!);
    await expect(pages[0]!.getByTestId('table-private-hand')).toContainText(first);
    await expect(pages[0]!.getByTestId('table-transfer-card')).toHaveCount(0);
    await expect(pages[1]!.getByTestId('table-transfer-card')).toHaveCount(0);
    await expect(pages[2]!.getByTestId('table-transfer-card')).toHaveText(second);
    await pages[0]!.emulateMedia({ reducedMotion: 'no-preference' });
    await pages[1]!.getByRole('button', { name: 'Restore table graphics', exact: true }).click();
    await ready(pages[1]!);
    await expect(pages[1]!.getByTestId('table-transfer-card')).toHaveCount(0);
    fixture.refresh(true);
    for (const page of pages) await expect(page.getByTestId('table-transfer-card')).toHaveCount(0);
    expect(fixture.commands.map((c) => c.type)).toEqual(Array(3).fill('penalty-response'));
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

for (const [count, width, height] of [
  [4, 1280, 1600],
  [8, 360, 800],
] as const) {
  test(`projected ${count}-seat transfer scales the authorized face at ${width}px and cancels on resize`, async ({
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
      await installScenario(pages, penalty(count));
      for (const page of pages) await ready(page);
      const label = await reserve(pages[1]!);
      for (const page of pages.slice(2)) await refuse(page);
      const page = pages[0]!;
      const overlay = page.getByTestId('table-transfer-card');
      await expect(overlay).toHaveText(label);
      expect(
        await overlay.evaluate(
          (el) => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth,
        ),
      ).toBe(true);
      await overlay.evaluate((el) => {
        el.getAnimations()[0]!.currentTime = 220;
      });
      const box = (await overlay.boundingBox())!;
      const tray = (await page.getByTestId('table-private-hand').boundingBox())!;
      expect(Math.abs(box.x + box.width / 2 - tray.x - tray.width / 2)).toBeLessThan(1);
      await overlay.evaluate((el) => {
        el.getAnimations()[0]!.currentTime = 110;
      });
      await expect(overlay).toBeVisible();
      await page
        .getByTestId('table-presentation')
        .screenshot({ path: test.info().outputPath(`transfer-${count}-${width}.png`) });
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

test('real HTTPS/PostgreSQL reservations stay private and still until grouped completion, then disconnect/resync removes faces without replay', async ({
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
    4,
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
    await pages[0]!.getByRole('button', { name: 'Use closed stump 1', exact: true }).press('Enter');
    for (const page of pages) {
      await page.getByRole('button', { name: 'Procedures', exact: true }).click();
      await expect(page.getByTestId('penalty-procedure')).toBeVisible();
      await page.getByRole('button', { name: 'Close panel', exact: true }).click();
    }
    const first = await reserve(pages[1]!);
    const second = await reserve(pages[2]!);
    for (const page of pages) await expect(page.getByTestId('table-transfer-card')).toHaveCount(0);
    await expect(pages[1]!.getByTestId('table-private-hand')).toContainText(first);
    await expect(pages[0]!.getByTestId('table-presentation')).not.toContainText(first);
    await refuse(pages[3]!);
    await expect(pages[0]!.getByTestId('table-transfer-card')).toHaveText([first, second]);
    await expect(pages[1]!.getByTestId('table-transfer-card')).toHaveText(first);
    await expect(pages[2]!.getByTestId('table-transfer-card')).toHaveText(second);
    await expect(pages[3]!.getByTestId('table-transfer-card')).toHaveCount(0);
    await expect(pages[3]!.getByTestId('penalty-transfers')).toBeEmpty();
    await expect(pages[1]!.getByTestId('table-private-hand')).not.toContainText(first);
    await expect(pages[0]!.getByTestId('table-private-hand')).toContainText(first);
    await expect(pages[0]!.getByRole('button', { name: /from table hand$/ }).first()).toBeEnabled();
    expect(sent.filter((type) => type === 'penalty-response')).toHaveLength(3);
    await roomAction(pages[0]!, 'Disconnect game');
    for (const page of pages) await expect(page.getByTestId('table-transfer-card')).toHaveCount(0);
    await pages[0]!.getByRole('button', { name: 'Connect game', exact: true }).click();
    await expect(pages[0]!.getByTestId('connection-status')).toHaveText('observing');
    for (const page of pages) await expect(page.getByTestId('table-transfer-card')).toHaveCount(0);
    expect(sent.filter((type) => type === 'penalty-response')).toHaveLength(3);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

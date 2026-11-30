import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { test } from './fixtures.ts';
import { setupGraphical as setup, initialRecipient, deal } from './dealing-helpers.ts';
import { installScenario } from './play-fixture.ts';
import { scenario, heart, spade } from '../../src/game/testing/scenarios.ts';

async function point(page: Page, x: number, y: number) {
  const canvas = page.getByTestId('table-presentation').locator('canvas');
  await canvas.scrollIntoViewIfNeeded();
  await expect(page.getByTestId('table-render-status')).toHaveText('Table ready');
  await expect(page.getByTestId('table-presentation').locator('.table-field')).toHaveAttribute(
    'aria-busy',
    'false',
  );
  const box = (await canvas.boundingBox())!;
  return { x: box.x + box.width * x, y: box.y + box.height * y };
}
function observe(page: Page, requests: string[]) {
  page.on('websocket', (socket) =>
    socket.on('framesent', ({ payload }) => {
      if (typeof payload !== 'string' || !payload.startsWith('42')) return;
      const tuple = JSON.parse(payload.slice(payload.indexOf('[')));
      if (tuple[0] === 'client-message') requests.push(tuple[1]?.intent?.type);
    }),
  );
}

test('real raycast deck clicks send one existing draw, including a deliberate wrong-turn attempt', async ({
  browser,
  origin,
  wall,
}) => {
  const requests: string[][] = [];
  const { pages, contexts } = await setup(
    browser,
    origin,
    wall,
    2,
    async (page) => {
      const sent: string[] = [];
      requests.push(sent);
      observe(page, sent);
      await page.setViewportSize({ width: 1280, height: 1000 });
    },
    true,
  );
  try {
    const first = await initialRecipient(pages);
    const actor = pages[first]!;
    const deck = await point(actor, 0.342, 0.46);
    await actor.mouse.click(deck.x, deck.y);
    for (const page of pages) await expect(page.getByTestId('deck-count')).toHaveText('35');
    await expect(actor.getByTestId('draw-result')).toHaveText('Draw accepted.');
    expect(requests[first]!.filter((t) => t === 'draw-card')).toHaveLength(1);
    const again = await point(actor, 0.342, 0.46);
    await actor.mouse.click(again.x, again.y);
    await expect(actor.getByTestId('draw-result')).toContainText('violation');
    await expect(actor.getByTestId('deck-count')).toHaveText('35');
    expect(requests[first]!.filter((t) => t === 'draw-card')).toHaveLength(2);
    await pages[1 - first]!.getByRole('button', { name: 'Draw card', exact: true }).press('Enter');
    await expect(actor.getByTestId('deck-count')).toHaveText('34');
    expect(requests[1 - first]!.filter((t) => t === 'draw-card')).toHaveLength(1);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('real own-stump ray click is one deliberate punishable private peek, not a confirmation', async ({
  browser,
  origin,
  wall,
}) => {
  test.setTimeout(90000);
  const requests: string[][] = [];
  const { pages, contexts } = await setup(
    browser,
    origin,
    wall,
    4,
    async (page) => {
      const sent: string[] = [];
      requests.push(sent);
      observe(page, sent);
      await page.setViewportSize({ width: 1280, height: 1000 });
    },
    true,
  );
  try {
    await deal(pages);
    for (const page of pages)
      await expect(page.getByTestId('game-phase')).toHaveText('between-rounds', { timeout: 15000 });
    const actor = pages[0]!;
    const stump = await point(actor, 0.467, 0.68);
    await actor.mouse.click(stump.x, stump.y);
    await expect(actor.getByTestId('fresh-peek')).toBeVisible();
    await expect(actor.getByTestId('table-stump-source')).toHaveCount(2);
    expect(requests[0]!.filter((t) => t === 'open-stump')).toHaveLength(1);
    for (const page of pages.slice(1)) await expect(page.getByTestId('fresh-peek')).toHaveCount(0);
    await actor.getByRole('button', { name: 'Dismiss private peek', exact: true }).click();
    await actor.mouse.move(stump.x, stump.y);
    await expect(actor.getByTestId('fresh-peek')).toHaveCount(0);
    expect(requests[0]!.filter((t) => t === 'open-stump')).toHaveLength(1);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('projected legal stump opening and native table-hand Space reuse open/play commands once', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2);
  try {
    const fixture = await installScenario(
      pages,
      scenario({ hands: [[], [heart(7)]], stumps: [[spade(6)], []], openingSeats: [0] }),
    );
    const actor = pages[0]!;
    await actor.setViewportSize({ width: 1280, height: 1000 });
    const stump = await point(actor, 0.5, 0.68);
    await actor.mouse.click(stump.x, stump.y);
    const card = actor.getByRole('button', {
      name: 'Play 6 of spades from table hand',
      exact: true,
    });
    await expect(card).toBeEnabled();
    await expect(pages[1]!.getByTestId('table-private-hand')).not.toContainText('spades');
    await card.focus();
    await card.press('Space');
    await expect(actor.getByTestId('public-table')).toContainText('6 of spades');
    expect(fixture.commands).toEqual([
      { type: 'open-stump', actor: 0 },
      { type: 'play-card', actor: 0 },
    ]);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('held mesh presses cancel on movement, Escape, competing contacts, publications, resize and graphics loss', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2);
  try {
    const fixture = await installScenario(
      pages,
      scenario({ hands: [[], [heart(7)]], stumps: [[spade(6)], [spade(7)]], openingSeats: [0] }),
    );
    const page = pages[0]!;
    await page.setViewportSize({ width: 1280, height: 1000 });
    async function hold() {
      const at = await point(page, 0.5, 0.68);
      await page.mouse.move(at.x + 1, at.y);
      await page.mouse.move(at.x, at.y);
      await expect(page.locator('.table-hover')).toBeVisible();
      await page.mouse.down();
      return at;
    }
    for (const [x, y] of [
      [0.5, 0.24],
      [0.658, 0.46],
      [0.5, 0.46],
    ]) {
      const other = await point(page, x!, y!);
      await page.mouse.click(other.x, other.y);
      expect(fixture.commands).toHaveLength(0);
    }
    const at = await hold();
    await page.mouse.move(at.x + 9, at.y);
    await page.mouse.move(at.x, at.y);
    await page.mouse.up();
    expect(fixture.commands).toHaveLength(0);
    await hold();
    await page.keyboard.press('Escape');
    await page.mouse.up();
    expect(fixture.commands).toHaveLength(0);
    await hold();
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await page.mouse.up();
    expect(fixture.commands).toHaveLength(0);
    await hold();
    await page.evaluate(() =>
      document.dispatchEvent(
        new PointerEvent('pointerdown', { pointerId: 777, isPrimary: true, pointerType: 'touch' }),
      ),
    );
    await page.mouse.up();
    await page.evaluate(() =>
      document.dispatchEvent(
        new PointerEvent('pointerup', { pointerId: 777, isPrimary: true, pointerType: 'touch' }),
      ),
    );
    expect(fixture.commands).toHaveLength(0);
    for (const rotate of [false, true]) {
      await hold();
      fixture.refresh(rotate);
      await expect(page.locator('.table-hover')).toHaveCount(0);
      await page.mouse.up();
      expect(fixture.commands).toHaveLength(0);
    }
    await hold();
    await page.setViewportSize({ width: 1200, height: 900 });
    await expect(page.locator('.table-hover')).toHaveCount(0);
    await page.mouse.up();
    expect(fixture.commands).toHaveLength(0);
    await hold();
    await page
      .getByTestId('table-presentation')
      .locator('canvas')
      .evaluate((el) =>
        (el as HTMLCanvasElement)
          .getContext('webgl2')!
          .getExtension('WEBGL_lose_context')!
          .loseContext(),
      );
    await expect(page.getByTestId('table-render-status')).toContainText('Table unavailable');
    await page.mouse.up();
    expect(fixture.commands).toHaveLength(0);
    await page.getByRole('button', { name: 'Restore table graphics', exact: true }).click();
    const fresh = await point(page, 0.5, 0.68);
    await page.mouse.click(fresh.x, fresh.y);
    await expect(
      page.getByRole('button', { name: 'Play 6 of spades from table hand', exact: true }),
    ).toBeEnabled();
    expect(fixture.commands).toEqual([{ type: 'open-stump', actor: 0 }]);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('real touch deck taps send once at wide and narrow safe targets; native alternatives remain available', async ({
  browser,
  origin,
  wall,
}) => {
  const requests: string[][] = [];
  const { pages, contexts } = await setup(
    browser,
    origin,
    wall,
    2,
    async (page) => {
      const sent: string[] = [];
      requests.push(sent);
      observe(page, sent);
      await page.setViewportSize({ width: 1280, height: 1000 });
    },
    true,
  );
  try {
    const first = await initialRecipient(pages);
    const actor = pages[first]!;
    const session = await actor.context().newCDPSession(actor);
    await session.send('Emulation.setTouchEmulationEnabled', { enabled: true });
    const tap = async (x: number, y: number) => {
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x, y }],
      });
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    const wide = await point(actor, 0.342, 0.46);
    await tap(wide.x, wide.y);
    await expect(actor.getByTestId('deck-count')).toHaveText('35');
    await expect(actor.getByTestId('draw-result')).toHaveText('Draw accepted.');
    expect(requests[first]!.filter((t) => t === 'draw-card')).toHaveLength(1);
    await actor.setViewportSize({ width: 360, height: 800 });
    const narrow = await point(actor, 0.342, 0.46);
    const target = (await actor.getByTestId('table-deck-source').boundingBox())!;
    expect(target.width).toBeGreaterThanOrEqual(44);
    expect(target.height).toBeGreaterThanOrEqual(44);
    await tap(narrow.x, narrow.y);
    await expect(actor.getByTestId('draw-result')).toContainText('violation');
    expect(requests[first]!.filter((t) => t === 'draw-card')).toHaveLength(2);
    await expect(actor.getByTestId('deck-count')).toHaveText('35');
    await pages[1 - first]!.getByRole('button', { name: 'Draw card', exact: true }).press('Enter');
    await expect(actor.getByTestId('deck-count')).toHaveText('34');
    await actor.getByRole('button', { name: 'Controls', exact: true }).click();
    await expect(actor.getByRole('button', { name: 'Draw card', exact: true })).toBeEnabled();
    expect(await actor.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await session.detach();
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('mixed canvas and native-hand primary contacts cancel the whole cohort before fresh input', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2);
  try {
    const fixture = await installScenario(
      pages,
      scenario({ hands: [[heart(6)], [heart(7)]], stumps: [[spade(6)], []] }),
    );
    const page = pages[0]!;
    await page.setViewportSize({ width: 1280, height: 1800 });
    const session = await page.context().newCDPSession(page);
    await session.send('Emulation.setTouchEmulationEnabled', { enabled: true });
    const hand = page.getByRole('button', {
      name: 'Play 6 of hearts from table hand',
      exact: true,
    });
    await hand.scrollIntoViewIfNeeded();
    await point(page, 0.5, 0.68);
    const stump = (await page.getByTestId('table-stump-source').boundingBox())!;
    const canvas = { x: stump.x + stump.width / 2, y: stump.y + stump.height / 2 };
    await expect(hand).toBeInViewport();
    const box = (await hand.boundingBox())!;
    const card = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const touch = async (at: { x: number; y: number }) => {
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ ...at }],
      });
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    await page.mouse.move(canvas.x, canvas.y);
    await page.mouse.down();
    await touch(card);
    await page.mouse.up();
    expect(fixture.commands).toHaveLength(0);
    await page.mouse.move(card.x, card.y);
    await page.mouse.down();
    await touch(canvas);
    await page.mouse.up();
    expect(fixture.commands).toHaveLength(0);
    await hand.focus();
    await hand.press('Space');
    await expect(page.getByTestId('public-table')).toContainText('6 of hearts');
    expect(fixture.commands).toEqual([{ type: 'play-card', actor: 0 }]);
    await session.detach();
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('table-hand clicks permit punishable out-of-turn play without optimistic movement', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2);
  try {
    const fixture = await installScenario(
      pages,
      scenario({ hands: [[heart(6)], [heart(7)]], leader: 1 }),
    );
    const actor = pages[0]!;
    const card = actor.getByRole('button', {
      name: 'Play 6 of hearts from table hand',
      exact: true,
    });
    await expect(card).toBeEnabled();
    await card.click();
    await expect(actor.getByTestId('move-result')).toContainText('violation');
    await expect(actor.getByTestId('table-private-hand')).toContainText('6 of hearts');
    await expect(actor.getByTestId('public-table').getByRole('listitem')).toHaveCount(0);
    expect(fixture.commands).toEqual([{ type: 'play-card', actor: 0 }]);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

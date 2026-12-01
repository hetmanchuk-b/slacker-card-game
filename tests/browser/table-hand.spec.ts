import { expect } from '@playwright/test';
import { test } from './fixtures.ts';
import { setupGraphical } from './dealing-helpers.ts';
import { installScenario } from './play-fixture.ts';
import { scenario, heart, club, spade } from '../../src/game/testing/scenarios.ts';
import { createDeck } from '../../src/game/cards.ts';
import type { StateMessage } from '../../src/protocol/contracts.ts';

test('overlapping fan pointer targets agree with the frontmost projected card and send its exact opaque handle', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setupGraphical(browser, origin, wall, 2, async (page) => {
    await page.setViewportSize({ width: 1440, height: 900 });
  });
  try {
    const deck = createDeck();
    const fixture = await installScenario(
      pages,
      scenario({ hands: [deck.slice(0, 8), deck.slice(8, 9)] }),
      { rejectPlays: true },
    );
    const page = pages[0]!;
    const hand = page.getByTestId('table-private-hand');
    await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
    await expect(hand).toHaveAttribute('data-fan', 'true');
    await expect(hand.getByRole('button').first()).toBeInViewport();
    await expect(hand.getByRole('button').last()).toBeInViewport();
    const baseline = fixture.packets[0]!.find(
      (m) => (m as StateMessage).type === 'state',
    ) as StateMessage;
    const overlaps = await hand.evaluate((el) => {
      const buttons = [...el.querySelectorAll('button')];
      const points = new Map<number, { x: number; y: number; index: number }>();
      for (const button of buttons) {
        const r = button.getBoundingClientRect();
        for (let x = r.left + 4; x < r.right - 4; x += 4) {
          const y = r.top + r.height / 2;
          const hits = document
            .elementsFromPoint(x, y)
            .filter((node) => buttons.includes(node as HTMLButtonElement));
          const index = buttons.indexOf(hits[0] as HTMLButtonElement);
          if (hits.length > 1 && !points.has(index)) points.set(index, { x, y, index });
        }
      }
      return [...points.values()];
    });
    expect(overlaps.length).toBeGreaterThanOrEqual(3);
    for (const [count, point] of overlaps.entries()) {
      await page.mouse.click(point.x, point.y);
      await expect.poll(() => fixture.intents.length).toBe(count + 1);
      expect(fixture.intents[count]).toEqual({
        type: 'play-card',
        gameId: baseline.view.head.gameId,
        branchId: baseline.view.head.branchId,
        cardId: baseline.view.state!.own!.hand[point.index]!.id,
      });
      await expect(page.getByTestId('move-result')).toContainText('technically rejected');
    }
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
  }
});

test('all 36 full-size hand sources remain reachable on narrow touch layout without scroll or focus commands', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setupGraphical(browser, origin, wall, 2);
  try {
    const fixture = await installScenario(
      pages,
      scenario({ hands: [createDeck(), []], wonSeats: [1] }),
      { rejectPlays: true },
    );
    const page = pages[0]!;
    await page.setViewportSize({ width: 360, height: 800 });
    const hand = page.getByTestId('table-private-hand');
    await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
    await expect(hand).toHaveAttribute('data-fan', 'false');
    const buttons = hand.getByRole('button');
    await expect(buttons).toHaveCount(36);
    await page.getByRole('button', { name: 'Later cards', exact: true }).click();
    await page.getByRole('button', { name: 'Earlier cards', exact: true }).click();
    for (const button of await buttons.all()) {
      await button.focus();
      await expect(button).toBeInViewport({ ratio: 1 });
      const box = (await button.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(72);
      expect(box.height).toBeGreaterThanOrEqual(100);
    }
    expect(fixture.intents).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    const last = (await buttons.last().boundingBox())!;
    const session = await page.context().newCDPSession(page);
    await session.send('Emulation.setTouchEmulationEnabled', { enabled: true });
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: last.x + last.width / 2, y: last.y + last.height / 2 }],
    });
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => fixture.intents.length).toBe(1);
    const baseline = fixture.packets[0]!.find(
      (m) => (m as StateMessage).type === 'state',
    ) as StateMessage;
    expect(fixture.intents).toEqual([
      {
        type: 'play-card',
        gameId: baseline.view.head.gameId,
        branchId: baseline.view.head.branchId,
        cardId: baseline.view.state!.own!.hand[35]!.id,
      },
    ]);
    await session.detach();
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
  }
});

for (const viewport of [
  { width: 360, height: 800 },
  { width: 800, height: 360 },
  // Reduced-height and reflow emulation, not a physical phone/keyboard or native browser zoom.
  { width: 360, height: 320 },
  { width: 320, height: 640 },
]) {
  test(`sequential keyboard traversal reveals all 36 hand sources without moves at ${viewport.width}x${viewport.height}`, async ({
    browser,
    origin,
    wall,
  }) => {
    const { pages, contexts } = await setupGraphical(browser, origin, wall, 2);
    try {
      const fixture = await installScenario(
        pages,
        scenario({ hands: [createDeck(), []], wonSeats: [1] }),
        { rejectPlays: true },
      );
      const page = pages[0]!;
      await page.setViewportSize(viewport);
      const hand = page.getByTestId('table-private-hand');
      const buttons = hand.getByRole('button');
      await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
      await expect(buttons).toHaveCount(36);
      // Seed focus once outside the hand; all HUD/hand transitions use native Tab.
      await page.getByRole('button', { name: 'Room', exact: true }).focus();
      for (const [index, name] of ['Room', 'Chat', 'Procedures', 'Controls', 'History'].entries()) {
        if (index > 0) await page.keyboard.press('Tab');
        const button = page.getByRole('button', { name, exact: true });
        await expect(button).toBeFocused();
        await expect(button).toBeInViewport({ ratio: 1 });
      }
      const visibleFocus = async (index: number) => {
        const button = buttons.nth(index);
        await expect(button).toBeFocused();
        await expect(button).toBeInViewport({ ratio: 1 });
        await expect
          .poll(() =>
            button.evaluate((node) => {
              const box = node.getBoundingClientRect();
              const style = getComputedStyle(node);
              return (
                node.matches(':focus-visible') &&
                !node.closest('[hidden], [inert], [aria-hidden="true"]') &&
                style.opacity === '1' &&
                style.outlineStyle !== 'none' &&
                document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2) === node
              );
            }),
          )
          .toBe(true);
      };
      for (let index = 0; index < 36; index++) {
        await page.keyboard.press('Tab');
        await visibleFocus(index);
      }
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name: 'Earlier cards', exact: true })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name: 'Later cards', exact: true })).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Shift+Tab');
      for (let index = 35; index >= 0; index--) {
        await visibleFocus(index);
        if (index > 0) await page.keyboard.press('Shift+Tab');
      }
      expect(fixture.intents).toEqual([]);
      await page.screenshot({
        path: test.info().outputPath(`keyboard-${viewport.width}x${viewport.height}.png`),
      });
      await page.keyboard.press('Space');
      await expect.poll(() => fixture.intents.length).toBe(1);
      const baseline = fixture.packets[0]!.find(
        (message) => (message as StateMessage).type === 'state',
      ) as StateMessage;
      expect(fixture.intents[0]).toEqual({
        type: 'play-card',
        gameId: baseline.view.head.gameId,
        branchId: baseline.view.head.branchId,
        cardId: baseline.view.state!.own!.hand[0]!.id,
      });
      await expect(page.getByTestId('move-result')).toContainText('technically rejected');
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  });
}

test('same-count state-only hand replacement and reorder repaint current faces, cancel held input and release obsolete textures without idle redraws', async ({
  browser,
  origin,
  wall,
}, info) => {
  const { pages, contexts } = await setupGraphical(browser, origin, wall, 2, async (page) => {
    await page.addInitScript(() => {
      const counts = { created: 0, deleted: 0, draws: 0 };
      Object.assign(window, { handGL: counts });
      for (const method of [
        'createTexture',
        'deleteTexture',
        'drawArrays',
        'drawElements',
      ] as const) {
        const original = WebGL2RenderingContext.prototype[method];
        Object.defineProperty(WebGL2RenderingContext.prototype, method, {
          value: function (...args: unknown[]) {
            const result = Reflect.apply(original, this, args);
            if (method === 'createTexture' && result) counts.created++;
            else if (method === 'deleteTexture' && args[0]) counts.deleted++;
            else if (method === 'drawArrays' || method === 'drawElements') counts.draws++;
            return result;
          },
        });
      }
    });
  });
  try {
    const fixture = await installScenario(
      pages,
      scenario({ hands: [[heart(6), club(7)], [spade(8)]] }),
      { rejectPlays: true },
    );
    const page = pages[0]!;
    const hand = page.getByTestId('table-private-hand');
    const canvas = page.locator('.table-field canvas');
    const counts = () =>
      page.evaluate(
        () =>
          (window as Window & { handGL?: { created: number; deleted: number; draws: number } })
            .handGL!,
      );
    await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
    const before = await counts();
    let image = await canvas.screenshot({ path: info.outputPath('before.png') });
    const source = (await hand.getByRole('button').first().boundingBox())!;
    await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2);
    await page.mouse.down();
    await page.mouse.move(source.x + source.width / 2 + 12, source.y + source.height / 2);
    await expect(page.getByTestId('card-drag-preview')).toContainText('6 of hearts');
    const hands = [
      [heart(9), club(7)],
      [club(7), heart(9)],
    ];
    for (const [index, next] of hands.entries()) {
      fixture.replaceState(scenario({ hands: [next, [spade(8)]] }));
      await expect(hand.locator('[title]').first()).toHaveAttribute(
        'title',
        index === 0 ? '9 of hearts' : '7 of clubs',
      );
      await expect(page.getByTestId('card-drag-preview')).toHaveCount(0);
      await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
      if (index === 0) await page.mouse.up();
      const nextImage = await canvas.screenshot({ path: info.outputPath(`after-${index}.png`) });
      expect(nextImage.equals(image)).toBe(false);
      image = nextImage;
      const current = await counts();
      expect(current.created - current.deleted).toBe(before.created - before.deleted);
      expect(current.deleted).toBeGreaterThan(before.deleted);
      expect(fixture.intents).toEqual([]);
      await expect(page.locator('.table-motion-card')).toHaveCount(0);
    }
    const stable = await counts();
    fixture.refresh();
    await page.waitForTimeout(250); // Actual idle GPU/resource observation, not a gameplay deadline.
    expect(await counts()).toEqual(stable);
    const baseline = fixture.packets[0]!.at(-1) as StateMessage;
    await hand.getByRole('button').first().press('Space');
    await expect.poll(() => fixture.intents.length).toBe(1);
    expect(fixture.intents[0]).toEqual({
      type: 'play-card',
      gameId: baseline.view.head.gameId,
      branchId: baseline.view.head.branchId,
      cardId: baseline.view.state!.own!.hand[0]!.id,
    });
    await expect(pages[1]!.getByTestId('table-private-hand')).not.toContainText('9 of hearts');
    await expect(pages[1]!.getByTestId('table-private-hand')).not.toContainText('7 of clubs');
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
  }
});

test('projected hand keyboard input waits for the current painted baseline, including same-head updates', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setupGraphical(browser, origin, wall, 2);
  try {
    const fixture = await installScenario(pages, scenario({ hands: [[heart(6)], [heart(7)]] }));
    const page = pages[0]!;
    const field = page.locator('.table-field');
    const card = page.getByRole('button', {
      name: 'Play 6 of hearts from table hand',
      exact: true,
    });
    await expect(field).toHaveAttribute('aria-busy', 'false');
    await expect(card).toBeEnabled();
    await card.focus();
    // Freeze only browser timers: wire delivery/React can install the new
    // baseline, but the coalesced scene paint cannot run until explicitly released.
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 100));
    fixture.refresh();
    await expect(field).toHaveAttribute('aria-busy', 'true');
    await expect(card).toHaveAttribute('aria-disabled', 'true');
    await expect(card).toBeFocused();
    await page.keyboard.press('Space');
    expect(fixture.commands).toEqual([]);
    await page.clock.runFor(16);
    await expect(field).toHaveAttribute('aria-busy', 'false');
    await expect(card).toBeEnabled();
    // A geometry-only reset must fence the old frame too, without a new view.
    await page.setViewportSize({ width: 1200, height: 900 });
    await expect(field).toHaveAttribute('aria-busy', 'true');
    await expect(card).toHaveAttribute('aria-disabled', 'true');
    await expect(card).toBeFocused();
    await page.keyboard.press('Space');
    expect(fixture.commands).toEqual([]);
    await page.clock.runFor(16);
    await expect(field).toHaveAttribute('aria-busy', 'false');
    await expect(card).toBeEnabled();
    await expect(card).toBeFocused();
    await page.keyboard.press('Space');
    await expect(page.getByTestId('move-result')).toHaveText('Move accepted.');
    expect(fixture.commands).toEqual([{ type: 'play-card', actor: 0 }]);
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
  }
});

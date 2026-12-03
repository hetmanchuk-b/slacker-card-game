import { expect } from '@playwright/test';
import { legacyChatTest as test } from './fixtures.ts';
import { setupGraphical as setup, setup as nativeSetup, deal } from './dealing-helpers.ts';
import { installScenario } from './play-fixture.ts';
import { scenario, heart, club, spade } from '../../src/game/testing/scenarios.ts';
import { createDeck } from '../../src/game/cards.ts';

test('active match is a viewport game with stable composition and on-demand native panels', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 4);
  try {
    const page = pages[0]!;
    await page.setViewportSize({ width: 1440, height: 900 });
    const fixture = await installScenario(
      pages,
      scenario({
        hands: [[heart(6), heart(9)], [club(7)], [club(8)], [club(9)]],
        stumps: [[spade(6)], [], [], []],
        table: [spade(8)],
        turn: 1,
      }),
    );
    const shell = page.getByTestId('game-shell');
    await expect(shell).toHaveAttribute('data-active', 'true');
    await expect(shell).toHaveJSProperty('clientHeight', 900);
    await expect(page.getByRole('heading', { name: 'Create a lobby', exact: true })).toBeHidden();
    await expect(page.getByTestId('table-render-status')).toHaveText('Table ready');
    const canvas = page.locator('.table-field canvas');
    const before = await canvas.boundingBox();
    await page.getByRole('button', { name: 'Chat', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: 'Retained lobby chat', exact: true }),
    ).toBeVisible();
    expect(await canvas.boundingBox()).toEqual(before);
    await page.getByRole('button', { name: 'Close panel', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: 'Retained lobby chat', exact: true }),
    ).toBeHidden();
    await page.getByRole('button', { name: 'Controls', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Play 6 of hearts', exact: true })).toBeEnabled();
    await page.getByRole('button', { name: 'Close panel', exact: true }).click();
    const hand = page.getByRole('button', {
      name: 'Play 6 of hearts from table hand',
      exact: true,
    });
    await hand.focus();
    await expect(hand).toBeFocused();
    await hand.press('Space');
    await expect(page.getByTestId('move-result')).toContainText('violation');
    expect(fixture.commands).toEqual([{ type: 'play-card', actor: 0 }]);
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
  }
});

test('physical hand pointer play dispatches once and narrow panels preserve D002 and modal focus', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2);
  try {
    const page = pages[0]!;
    const fixture = await installScenario(
      pages,
      scenario({ hands: [[heart(6), heart(9)], [club(7)]], stumps: [[spade(8)], []], turn: 0 }),
    );
    await page
      .getByRole('button', { name: 'Play 6 of hearts from table hand', exact: true })
      .click();
    await expect(page.getByTestId('move-result')).toHaveText('Move accepted.');
    expect(fixture.commands).toEqual([{ type: 'play-card', actor: 0 }]);
    await page.setViewportSize({ width: 360, height: 800 });
    await page.getByRole('button', { name: 'Controls', exact: true }).click();
    await page.getByRole('button', { name: 'Use closed stump 1', exact: true }).click();
    await expect(page.getByTestId('fresh-peek')).toContainText('8 of spades');
    await page.getByRole('button', { name: 'Close panel', exact: true }).click();
    await page.getByRole('button', { name: 'Chat', exact: true }).click();
    await expect(page.locator('dialog:modal')).toBeVisible();
    await expect(page.locator('dialog:modal').getByTestId('fresh-peek')).toBeVisible();
    await expect(pages[1]!.getByTestId('fresh-peek')).toHaveCount(0);
    await page.getByRole('button', { name: 'Dismiss private peek', exact: true }).click();
    await expect(page.getByTestId('fresh-peek')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog:modal')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Chat', exact: true })).toBeFocused();
    await page.getByRole('button', { name: 'Chat', exact: true }).click();
    await expect(page.getByTestId('fresh-peek')).toHaveCount(0);
    expect(fixture.commands).toEqual([
      { type: 'play-card', actor: 0 },
      { type: 'open-stump', actor: 0 },
    ]);
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
  }
});

test('large scene hand scrolls without commands; keyboard reveals offscreen sources; graphics loss exposes HTML controls', async ({
  browser,
  origin,
  wall,
}, info) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2);
  try {
    const deck = createDeck();
    const fixture = await installScenario(
      pages,
      scenario({ hands: [deck.slice(0, 35), deck.slice(35)] }),
    );
    const page = pages[0]!;
    await page.setViewportSize({ width: 360, height: 800 });
    const hand = page.getByTestId('table-private-hand');
    await expect(hand.locator('button')).toHaveCount(35);
    await expect(hand).toHaveAttribute('data-fan', 'false');
    await page.getByRole('button', { name: 'Later cards', exact: true }).click();
    await hand.locator('button').last().focus();
    await expect(hand.locator('button').last()).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    expect(fixture.commands).toHaveLength(0);
    await page.locator('.game-brand').click();
    await page.screenshot({ path: info.outputPath('running-large-hand.png') });
    await page
      .locator('.table-field canvas')
      .evaluate((c) =>
        (c as HTMLCanvasElement)
          .getContext('webgl2')!
          .getExtension('WEBGL_lose_context')!
          .loseContext(),
      );
    await expect(
      page.getByRole('heading', { name: 'HTML table controls', exact: true }),
    ).toBeVisible();
    await expect(page.getByTestId('own-hand').getByRole('button')).toHaveCount(35);
    await page.getByRole('button', { name: 'Restore table graphics', exact: true }).click();
    await expect(page.getByTestId('table-render-status')).toHaveText('Table ready');
    expect(fixture.commands).toHaveLength(0);
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
  }
});

test('short compact chat panel keeps native keyboard traversal modal and restores its trigger without moves', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2);
  try {
    const fixture = await installScenario(pages, scenario({ hands: [[heart(6)], [club(7)]] }));
    const page = pages[0]!;
    await page.setViewportSize({ width: 800, height: 360 });
    const trigger = page.getByRole('button', { name: 'Chat', exact: true });
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dialog = page.locator('dialog:modal');
    const close = dialog.getByRole('button', { name: 'Close panel', exact: true });
    await expect(close).toBeFocused();
    await page.keyboard.press('Tab');
    const input = dialog.getByRole('textbox', { name: 'Chat message (required)', exact: true });
    await expect(input).toBeFocused();
    await expect(input).toBeInViewport({ ratio: 1 });
    await page.keyboard.type('Retained keyboard draft');
    for (const name of ['Post chat message', 'Read chat from beginning', 'Read next chat page']) {
      await page.keyboard.press('Tab');
      const button = dialog.getByRole('button', { name, exact: true });
      await expect(button).toBeFocused();
      await expect(button).toBeInViewport({ ratio: 1 });
    }
    // Native dialogs may let Tab visit browser chrome; do not require a custom wrap trap.
    for (const target of [
      dialog.getByRole('button', { name: 'Read chat from beginning', exact: true }),
      dialog.getByRole('button', { name: 'Post chat message', exact: true }),
      input,
      close,
    ]) {
      await page.keyboard.press('Shift+Tab');
      await expect(target).toBeFocused();
      await expect(target).toBeInViewport({ ratio: 1 });
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(input).toHaveValue('Retained keyboard draft');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    expect(fixture.intents).toEqual([]);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('physical card edge cannot cover the opaque navy deck surface', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2);
  try {
    const page = pages[0]!;
    await page.setViewportSize({ width: 1440, height: 900 });
    // Resize invalidates projected sources until the new backing frame is painted.
    await expect
      .poll(() =>
        page.locator('.table-field canvas').evaluate((c) => {
          const canvas = c as HTMLCanvasElement;
          const dpr = Math.min(devicePixelRatio, 2);
          return (
            canvas.width === Math.floor(canvas.clientWidth * dpr) &&
            canvas.height === Math.floor(canvas.clientHeight * dpr)
          );
        }),
      )
      .toBe(true);
    await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
    const source = page.getByTestId('table-deck-source');
    await expect(source).toBeVisible();
    const png = await source.screenshot();
    const ratio = await page.evaluate(async (base64) => {
      const image = new Image();
      image.src = 'data:image/png;base64,' + base64;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const c = canvas.getContext('2d')!;
      c.drawImage(image, 0, 0);
      const p = c.getImageData(0, 0, canvas.width, canvas.height).data;
      let navy = 0,
        total = 0;
      for (let y = Math.ceil(image.height * 0.2); y < image.height * 0.8; y++)
        for (let x = Math.ceil(image.width * 0.2); x < image.width * 0.8; x++) {
          const i = (y * image.width + x) * 4;
          total++;
          if (p[i + 2]! > p[i]!) navy++;
        }
      return navy / total;
    }, png.toString('base64'));
    expect(ratio).toBeGreaterThan(0.85);
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
  }
});

for (const mode of ['native', 'wide', 'narrow'] as const)
  test(`owner rollback modal keeps the current private notice reachable without extending or replaying it (${mode})`, async ({
    browser,
    origin,
    wall,
  }) => {
    test.setTimeout(90000);
    const { pages, contexts } = await test.step('real two-seat native bootstrap', () =>
      nativeSetup(browser, origin, wall, 2));
    try {
      const owner = pages[0]!;
      owner.setDefaultTimeout(8000);
      await test.step('deal and await ordinary play', async () => {
        await deal(pages);
        await expect(owner.getByTestId('game-phase')).toHaveText('between-rounds', {
          timeout: 15000,
        });
      });
      await test.step('produce actor-only penalty-bound peek', async () => {
        await owner
          .getByRole('button', { name: 'Use closed stump 1', exact: true })
          .click({ timeout: 8000 });
        await expect(owner.getByTestId('fresh-peek')).toBeVisible();
      });
      if (mode !== 'native') {
        await owner.getByRole('button', { name: 'Close panel', exact: true }).click();
        await owner.setViewportSize(
          mode === 'wide' ? { width: 1440, height: 900 } : { width: 360, height: 800 },
        );
        await owner.getByRole('button', { name: 'History', exact: true }).click();
      }
      await test.step('obtain a complete owner history snapshot', async () => {
        // The injected server wall is frozen during 18 draws, resync and peek.
        // Start a new ingress window for this separate operation; keep real limits.
        wall.now += 1001;
        await owner
          .getByRole('button', { name: 'Refresh owner history', exact: true })
          .click({ timeout: 8000 });
        await expect(owner.getByText('History: complete.', { exact: false })).toBeVisible({
          timeout: 8000,
        });
      });
      await test.step('select and open native rollback confirmation', async () => {
        await owner
          .getByLabel('Select branch 1 action 1', { exact: true })
          .check({ timeout: 5000 });
        await owner
          .getByRole('button', { name: 'Review selected rollback', exact: true })
          .click({ timeout: 5000 });
      });
      const modal = owner.getByRole('dialog', { name: 'Confirm owner rollback', exact: true });
      await test.step('current notice is reachable inside the modal', async () => {
        await expect(
          modal.getByRole('button', { name: 'Cancel rollback', exact: true }),
        ).toBeFocused();
        await expect(modal.getByTestId('fresh-peek')).toBeVisible();
        await expect(owner.getByTestId('fresh-peek')).toHaveCount(1);
        const notice = (await modal.getByTestId('fresh-peek').textContent())!;
        await modal.getByRole('button', { name: 'Cancel rollback', exact: true }).click();
        await expect(owner.getByTestId('fresh-peek')).toBeVisible();
        await expect(owner.getByTestId('fresh-peek')).toHaveText(notice);
        await owner.getByRole('button', { name: 'Review selected rollback', exact: true }).click();
        await modal.getByRole('button', { name: 'Dismiss private peek', exact: true }).focus();
        await expect(
          modal.getByRole('button', { name: 'Dismiss private peek', exact: true }),
        ).toBeFocused();
        await owner.keyboard.press('Enter');
        await modal.getByRole('button', { name: 'Cancel rollback', exact: true }).click();
        await expect(owner.getByTestId('fresh-peek')).toHaveCount(0);
        await expect(pages[1]!.getByTestId('fresh-peek')).toHaveCount(0);
        await owner.getByRole('button', { name: 'Review selected rollback', exact: true }).click();
        await expect(owner.getByTestId('fresh-peek')).toHaveCount(0);
        await modal.getByRole('button', { name: 'Respond to procedure', exact: true }).click();
        await expect(modal).not.toBeVisible();
        await expect(
          owner.getByRole('heading', { name: 'Penalty contribution', exact: true }),
        ).toBeVisible();
        await expect(owner.getByTestId('rollback-status')).toHaveText('Rollback: none.');
      });
    } finally {
      await Promise.all(contexts.map((c) => c.close()));
    }
  });

for (const count of [4, 8])
  test(`real ${count}-seat dealing to graphical shell, stable panels and browser visual evidence`, async ({
    browser,
    origin,
    wall,
  }, info) => {
    test.setTimeout(120000);
    const { pages, contexts } = await setup(browser, origin, wall, count);
    try {
      await deal(pages);
      const page = pages[0]!;
      await page.setViewportSize({ width: 1440, height: 900 });
      await expect(page.getByTestId('table-render-status')).toHaveText('Table ready');
      await expect(page.getByTestId('table-seat')).toHaveCount(count);
      await page.screenshot({ path: info.outputPath(`running-${count}.png`) });
      const field = await page.locator('.table-field canvas').boundingBox();
      await page.getByRole('button', { name: 'Chat', exact: true }).click();
      await expect(
        page.getByRole('heading', { name: 'Retained lobby chat', exact: true }),
      ).toBeVisible();
      expect(await page.locator('.table-field canvas').boundingBox()).toEqual(field);
      await page.screenshot({ path: info.outputPath(`running-chat-${count}.png`) });
      await page.getByRole('button', { name: 'Close panel', exact: true }).click();
      await page.setViewportSize({ width: 360, height: 800 });
      await expect(page.getByTestId('table-presentation').locator('.table-field')).toHaveAttribute(
        'aria-busy',
        'false',
      );
      await page.screenshot({ path: info.outputPath(`running-mobile-${count}.png`) });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    } finally {
      await Promise.all(contexts.map((c) => c.close()));
    }
  });

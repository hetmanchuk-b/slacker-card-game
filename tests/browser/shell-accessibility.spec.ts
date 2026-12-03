import { expect } from '@playwright/test';
import type { Locator } from '@playwright/test';
import { legacyChatTest as test } from './fixtures.ts';
import { setupGraphical, initialRecipient } from './dealing-helpers.ts';

// Scope: opaque sRGB HTML text on the opaque panel, not canvas/gradient/composited colors.
async function textContrast(text: Locator, panel: Locator) {
  expect(
    await text.evaluate((node) => {
      let current: Element | null = node;
      while (current && !current.matches('dialog.game-panels')) {
        const style = getComputedStyle(current);
        if (
          style.opacity !== '1' ||
          style.backgroundColor !== 'rgba(0, 0, 0, 0)' ||
          style.backgroundImage !== 'none'
        )
          return false;
        current = current.parentElement;
      }
      return current !== null;
    }),
  ).toBe(true);
  await expect(panel).toHaveCSS('opacity', '1');
  await expect(panel).toHaveCSS('background-image', 'none');
  const foreground = await text.evaluate((node) => getComputedStyle(node).color);
  const background = await panel.evaluate((node) => getComputedStyle(node).backgroundColor);
  const luminance = (color: string) => {
    expect(color).toMatch(/^rgb\(/);
    const channels = color.match(/[\d.]+/g)!.map(Number);
    expect(channels).toHaveLength(3);
    const [r, g, b] = channels.map((channel) => {
      const value = channel / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const first = luminance(foreground),
    second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

for (const viewport of [
  { width: 1280, height: 900 },
  { width: 360, height: 800 },
]) {
  test(`active panel error contrast and 200-percent text keyboard access at ${viewport.width}px`, async ({
    browser,
    origin,
    wall,
  }) => {
    const { pages, contexts } = await setupGraphical(browser, origin, wall, 2);
    try {
      // Use the publicly identified recipient to exercise its long native-scroll feedback too.
      const page = pages[await initialRecipient(pages)]!;
      await page.setViewportSize(viewport);
      // Explicit HTTP failure fixture after genuine lobby/start bootstrap; game transport is real.
      await page.route('**/api/lobbies/state', (route) =>
        route.fulfill({ status: 503, contentType: 'application/json', body: '{}' }),
      );
      await page.getByRole('button', { name: 'Room', exact: true }).click();
      const panel = page.getByRole('dialog', { name: 'Game panel', exact: true });
      await panel.getByRole('button', { name: 'Refresh agreements', exact: true }).click();
      const problem = panel.getByRole('alert');
      await expect(problem).toBeVisible();
      await problem.scrollIntoViewIfNeeded();
      await page.screenshot({ path: test.info().outputPath('error.png') });
      expect(await textContrast(problem, panel)).toBeGreaterThanOrEqual(4.5);
      expect(await textContrast(panel.locator('.quiet').first(), panel)).toBeGreaterThanOrEqual(
        4.5,
      );
      expect(await textContrast(panel.getByRole('link').first(), panel)).toBeGreaterThanOrEqual(
        4.5,
      );
      await panel.getByRole('button', { name: 'Close panel', exact: true }).click();
      await expect(panel).toHaveCount(0);
      // Text-resize emulation only: not native browser zoom, OS text settings or device coverage.
      await page.evaluate(() => {
        document.documentElement.style.fontSize = '200%';
      });
      const trigger = page.getByRole('button', { name: 'Chat', exact: true });
      await trigger.focus();
      await expect(trigger).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('Enter');
      const close = panel.getByRole('button', { name: 'Close panel', exact: true });
      await expect(close).toBeFocused();
      await expect(close).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('Tab');
      const input = panel.getByRole('textbox', { name: 'Chat message (required)', exact: true });
      const feedback = panel.locator('.game-feedback');
      // Chromium natively tabs to overflowing feedback when this seat is the initial recipient.
      // Preserve that readable scroll stop rather than imposing a custom focus order.
      if (
        (await feedback.count()) === 1 &&
        (await feedback.evaluate((node) => node === document.activeElement))
      ) {
        await expect(feedback).toBeFocused();
        await expect(feedback).toBeInViewport({ ratio: 1 });
        expect(await feedback.evaluate((node) => node.scrollHeight > node.clientHeight)).toBe(true);
        await page.keyboard.press('ArrowDown');
        await expect.poll(() => feedback.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
        await page.keyboard.press('Tab');
      }
      await expect(input).toBeFocused();
      await expect(input).toBeInViewport({ ratio: 1 });
      await expect(input).toHaveCSS('font-size', '32px');
      await expect
        .poll(() =>
          input.evaluate((node) => {
            const box = node.getBoundingClientRect();
            return (
              document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2) === node
            );
          }),
        )
        .toBe(true);
      await page.keyboard.type('Enlarged text draft');
      for (const name of ['Post chat message', 'Read chat from beginning', 'Read next chat page']) {
        await page.keyboard.press('Tab');
        const button = panel.getByRole('button', { name, exact: true });
        await expect(button).toBeFocused();
        await expect(button).toBeInViewport({ ratio: 1 });
        await expect(button).toHaveCSS('outline-style', 'solid');
        await expect
          .poll(() =>
            button.evaluate((node) => {
              const box = node.getBoundingClientRect();
              return [box.top + 4, box.top + box.height / 2, box.bottom - 4].every(
                (y) => document.elementFromPoint(box.x + box.width / 2, y) === node,
              );
            }),
          )
          .toBe(true);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await page.screenshot({ path: test.info().outputPath('text-200.png') });
      await page.keyboard.press('Escape');
      if (viewport.width >= 1100) {
        // Nonmodal panels use their existing explicit Close action, not a custom Escape trap.
        await close.click();
      }
      await expect(panel).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect(trigger).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('Enter');
      await expect(input).toHaveValue('Enlarged text draft');
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  });
}

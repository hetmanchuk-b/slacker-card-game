import { expect } from '@playwright/test';
import { openLobbyEntry } from './player-helpers.ts';
import type { Page } from '@playwright/test';
import { test } from './fixtures.ts';
import { setupGraphical } from './dealing-helpers.ts';

async function noChat(page: Page) {
  // Absence, not CSS hiding: no keyboard, find-in-page or fallback entry point.
  await expect(
    page.getByRole('button', { name: 'Chat', exact: true, includeHidden: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'Retained lobby chat', exact: true, includeHidden: true }),
  ).toHaveCount(0);
  await expect(page.locator('[data-testid^="chat-"]')).toHaveCount(0);
  await expect(page.locator('option[value="chat"]')).toHaveCount(0);
}

for (const width of [1440, 360]) {
  test(`default room excludes Chat and retains explicit entry controls at ${width}px`, async ({
    browser,
    origin,
  }) => {
    const context = await browser.newContext({ ignoreHTTPSErrors: true });
    try {
      const page = await context.newPage();
      await page.setViewportSize({ width, height: 900 });
      await openLobbyEntry(page, origin);
      await noChat(page);
      await page.getByRole('button', { name: 'Create lobby', exact: true }).click();
      await expect(page.getByTestId('lobby-id')).toBeVisible();
      await noChat(page);
      await expect(
        page.getByRole('button', { name: 'Refresh agreements', exact: true }),
      ).toBeVisible();
      await expect(page.getByRole('button', { name: 'Connect game', exact: true })).toBeEnabled();
    } finally {
      await context.close();
    }
  });

  test(`default match excludes Chat in graphical, procedure, native and disconnected views at ${width}px`, async ({
    browser,
    origin,
    wall,
  }, info) => {
    const { pages, contexts } = await setupGraphical(browser, origin, wall, 2, async (page) => {
      await page.setViewportSize({ width, height: 900 });
    });
    try {
      const page = pages[0]!;
      await noChat(page);
      const navigation = page.getByRole('navigation', { name: 'Game panels' });
      await expect(navigation.getByRole('button')).toHaveText([
        'Room',
        'Procedures',
        'Controls',
        'History',
      ]);
      await page.getByRole('button', { name: 'Procedures', exact: true }).click();
      await expect(page.getByLabel('Evidence type', { exact: true })).toBeVisible();
      await expect(page.getByLabel('Evidence type', { exact: true }).locator('option')).toHaveText([
        'Spoken episode',
        'Observed action',
      ]);
      await noChat(page);
      await page.getByRole('button', { name: 'Close panel', exact: true }).click();
      await expect(page.getByRole('button', { name: 'Procedures', exact: true })).toBeFocused();
      await page.screenshot({ path: info.outputPath(`no-chat-match-${width}.png`) });
      await page.locator('.table-field canvas').evaluate((element) => {
        (element as HTMLCanvasElement)
          .getContext('webgl2')!
          .getExtension('WEBGL_lose_context')!
          .loseContext();
      });
      await expect(page.getByTestId('table-render-status')).toContainText('Table unavailable');
      await expect(page.getByTestId('game-shell')).toHaveAttribute('data-native', 'true');
      await noChat(page);
      await page.getByRole('button', { name: 'Room', exact: true }).click();
      await page.getByRole('button', { name: 'Disconnect game', exact: true }).click();
      await expect(page.getByTestId('table-presentation')).toHaveCount(0);
      await noChat(page);
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  });
}

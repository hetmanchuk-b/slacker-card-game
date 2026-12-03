import { expect } from '@playwright/test';
import { ensureRegistered, openLobbyEntry } from './player-helpers.ts';
import { legacyChatTest as test } from './fixtures.ts';

// Real HTTPS/registered-player/database flow, not projected game-state fixtures.
for (const width of [1280, 360]) {
  test(`room creation/join stays coherent, preserves drafts and enters a real match at ${width}px`, async ({
    page,
    browser,
    origin,
  }, info) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: width === 360 ? 800 : 900 });
    const mutations: string[] = [];
    page.on('request', (request) => {
      if (request.method() === 'POST') mutations.push(new URL(request.url()).pathname);
    });
    await openLobbyEntry(page, origin);
    await page.screenshot({ path: info.outputPath(`entry-${width}.png`) });
    await page.getByRole('button', { name: 'Create lobby', exact: true }).click();
    await expect(page.getByTestId('lobby-id')).toBeVisible();
    const lobbyId = await page.getByTestId('lobby-id').innerText();
    const identity = await page.getByTestId('seat-id').innerText();
    await page.screenshot({ path: info.outputPath(`owner-${width}.png`) });
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight),
      'Room uses its viewport rather than a long inactive document',
    ).toBe(true);
    await expect(
      page.getByRole('heading', { name: 'HTML table controls', exact: true }),
    ).toBeHidden();
    await expect(page.getByLabel('Chat message (required)')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Connect game', exact: true })).toBeInViewport();
    await expect(page.getByRole('heading', { name: 'Create a lobby', exact: true })).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Your lobby', exact: true })).toBeFocused();
    await page.getByRole('button', { name: 'Refresh agreements', exact: true }).click();
    await page.getByLabel('Edit lobby agreements').fill('Unposted house-rule draft');
    await page.getByRole('button', { name: 'Chat', exact: true }).click();
    await page.getByLabel('Chat message (required)').fill('Unposted room message');
    await page.getByRole('button', { name: 'Room', exact: true }).click();
    await expect(page.getByLabel('Edit lobby agreements')).toHaveValue('Unposted house-rule draft');
    const beforeDisclosure = mutations.length;
    await page.getByText('Lobby access', { exact: true }).press('Space');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(
      page.getByRole('button', { name: 'Confirm lobby identity', exact: true }),
    ).toBeVisible();
    await page.getByText('Lobby access', { exact: true }).press('Space');
    await expect(page.getByLabel('Edit lobby agreements')).toHaveValue('Unposted house-rule draft');
    expect(mutations.length).toBe(beforeDisclosure); // Showing forms must not issue/retry requests.
    await page.getByRole('button', { name: 'Chat', exact: true }).click();
    await expect(page.getByLabel('Chat message (required)')).toHaveValue('Unposted room message');
    await page.getByRole('button', { name: 'Room', exact: true }).click();
    if (width === 360) {
      // Root-text emulation, not native browser zoom, OS scaling or a device test.
      await page.setViewportSize({ width: 320, height: 640 });
      const largeText = await page.addStyleTag({ content: 'html { font-size: 200%; }' });
      await page.getByRole('heading', { name: 'Your lobby', exact: true }).focus();
      const refresh = page.getByRole('button', { name: 'Refresh agreements', exact: true });
      for (
        let step = 0;
        step < 30 && !(await refresh.evaluate((button) => button === document.activeElement));
        step++
      )
        await page.keyboard.press('Tab');
      await expect(refresh).toBeFocused();
      await expect(refresh).toBeInViewport();
      const control = (await refresh.boundingBox())!;
      const workspace = (await page.locator('main').boundingBox())!;
      expect(control.x).toBeGreaterThanOrEqual(workspace.x);
      expect(control.x + control.width).toBeLessThanOrEqual(workspace.x + workspace.width);
      expect(control.y).toBeGreaterThanOrEqual(workspace.y);
      expect(control.y + control.height).toBeLessThanOrEqual(workspace.y + workspace.height);
      expect(
        await page.locator('main').evaluate((main) => main.scrollWidth <= main.clientWidth),
      ).toBe(true);
      expect(await refresh.evaluate((button) => button.scrollWidth <= button.clientWidth)).toBe(
        true,
      );
      expect(
        await refresh.evaluate((button) => {
          const text = button.firstChild!;
          const start = text.textContent!.indexOf('agreements');
          const range = document.createRange();
          range.setStart(text, start);
          range.setEnd(text, start + 'agreements'.length);
          return range.getClientRects().length === 1;
        }),
        'Room actions wrap between words, not through their labels',
      ).toBe(true);
      expect(
        await refresh.evaluate((button) => {
          const r = button.getBoundingClientRect();
          return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === button;
        }),
      ).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await page.screenshot({ path: info.outputPath('room-320-text-200.png') });
      await largeText.evaluate((style) => style.parentNode?.removeChild(style));
      await page.setViewportSize({ width, height: 800 });
    }
    const friendContext = await browser.newContext({
      ignoreHTTPSErrors: true,
      viewport: { width, height: width === 360 ? 800 : 900 },
    });
    try {
      const friend = await friendContext.newPage();
      await ensureRegistered(friend, origin);
      await friend.goto(`${origin}#lobby=${encodeURIComponent(lobbyId)}`);
      await expect(friend.getByTestId('registered-player')).toBeVisible();
      await friend.getByRole('button', { name: 'Restore my seat', exact: true }).click();
      await expect(friend.getByTestId('seat-role')).toHaveText('Member');
      await expect(friend.getByRole('heading', { name: 'Your lobby', exact: true })).toBeFocused();
      await expect(
        friend.getByRole('button', { name: 'Attempt first start', exact: true }),
      ).toHaveCount(0);
      await friend.screenshot({ path: info.outputPath(`joined-${width}.png`) });
      for (const view of [page, friend]) {
        await view.getByRole('button', { name: 'Refresh agreements', exact: true }).click();
        await expect(
          view.getByRole('button', { name: 'Accept current agreements', exact: true }),
        ).toBeEnabled();
        await view.getByRole('button', { name: 'Accept current agreements', exact: true }).click();
        await expect(
          view.getByRole('button', { name: 'Withdraw acceptance', exact: true }),
        ).toBeVisible();
        await view.getByRole('button', { name: 'Connect game', exact: true }).click();
        await expect(view.getByTestId('connection-status')).toHaveText('attached');
      }
      await page.getByRole('button', { name: 'Attempt first start', exact: true }).click();
      await expect(page.getByTestId('game-phase')).toHaveText('dealing');
      await friend.getByRole('button', { name: 'Room', exact: true }).click();
      await friend.getByRole('button', { name: 'Resync game', exact: true }).click();
      for (const view of [page, friend]) {
        await expect(view.getByTestId('game-shell')).toHaveAttribute('data-active', 'true');
        await expect(view.getByTestId('game-paused')).toHaveText('Running');
        const close = view.getByRole('button', { name: 'Close panel', exact: true });
        if (await close.isVisible()) await close.click();
        await expect(view.getByTestId('table-render-status')).toHaveText('Table ready');
      }
      const actor = (await page.getByTestId('initial-recipient').count()) ? page : friend;
      await actor.getByRole('button', { name: 'Draw card', exact: true }).click();
      for (const view of [page, friend])
        await expect(view.getByTestId('deck-count')).toHaveText('35');
      await page.getByRole('button', { name: 'Chat', exact: true }).click();
      await expect(page.getByLabel('Chat message (required)')).toHaveValue('Unposted room message');
      await page.getByRole('button', { name: 'Close panel', exact: true }).click();
      expect(await page.getByTestId('seat-id').innerText()).toBe(identity);
      expect(mutations.filter((path) => path === '/api/lobbies')).toHaveLength(1);
      await page.screenshot({ path: info.outputPath(`started-${width}.png`) });
    } finally {
      await friendContext.close();
    }
  });
}

test('confirmed admission keeps an address-save warning visible outside collapsed lobby access', async ({
  page,
  origin,
}, info) => {
  await page.addInitScript(() => {
    History.prototype.replaceState = () => {
      throw new DOMException('Fixture address write denied', 'SecurityError');
    };
  });
  await openLobbyEntry(page, origin);
  await page.getByRole('button', { name: 'Create lobby', exact: true }).click();
  await expect(page.getByTestId('lobby-id')).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('address could not be saved');
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Create a lobby', exact: true })).toBeHidden();
  const lobby = await page.getByTestId('lobby-id').innerText();
  await expect(
    page.getByRole('link', { name: 'Open lobby in another tab', exact: true }),
  ).toHaveAttribute('href', `#lobby=${encodeURIComponent(lobby)}`);
  expect(new URL(page.url()).hash).toBe('');
  await page.screenshot({ path: info.outputPath('address-save-warning.png') });
});

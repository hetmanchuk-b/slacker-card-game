import { expect, test } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { watchBootstrap } from './bootstrap-diagnostics.ts';
import type { Browser, BrowserContext, Page } from '@playwright/test';

export async function setup(
  browser: Browser,
  origin: string,
  wall: { now: number },
  count: number,
  prepare?: (page: Page) => Promise<void>,
  prepareEach = false,
  presentation: 'native' | 'graphical' = 'native',
) {
  const contexts: BrowserContext[] = [];
  const pages: Page[] = [];
  const diagnostics: ReturnType<typeof watchBootstrap>[] = [];
  try {
    let lobbyId = '';
    for (let index = 0; index < count; index++) {
      if (index === 6) wall.now += 60001; // Existing guest issuance policy, not a bypass.
      const context = await browser.newContext({ ignoreHTTPSErrors: true });
      contexts.push(context);
      const page = await context.newPage();
      pages.push(page);
      diagnostics.push(watchBootstrap(page));
      await page.clock.install();
      if (index === 0 || prepareEach) await prepare?.(page);
      await page.goto(origin);
      if (index === 0) {
        await page.getByRole('button', { name: 'Create lobby', exact: true }).click();
        await expect(page.getByTestId('lobby-id')).toBeVisible();
        lobbyId = await page.getByTestId('lobby-id').innerText();
      } else {
        await page.getByLabel('Lobby reference (required)').fill(lobbyId);
        await page.getByRole('checkbox').check();
        await page.getByRole('button', { name: 'Join as a new guest' }).click();
        await expect(page.getByTestId('seat-id')).toBeVisible();
      }
    }
    for (const page of pages) {
      await page.getByRole('button', { name: 'Refresh agreements', exact: true }).click();
      await expect(
        page.getByRole('button', { name: 'Accept current agreements', exact: true }),
      ).toBeEnabled();
      await page.getByRole('button', { name: 'Accept current agreements', exact: true }).click();
      await expect(
        page.getByRole('button', { name: 'Withdraw acceptance', exact: true }),
      ).toBeVisible();
      await page.getByRole('button', { name: 'Connect game', exact: true }).click();
      await expect(page.getByTestId('connection-status')).toHaveText('attached');
    }
    await pages[0]!.getByRole('button', { name: 'Attempt first start', exact: true }).click();
    await expect(pages[0]!.getByTestId('game-phase')).toHaveText('dealing');
    for (let index = 1; index < pages.length; index++) {
      const page = pages[index]!;
      await page.getByRole('button', { name: 'Resync game', exact: true }).click();
      await expect(page.getByTestId('game-phase')).toHaveText('dealing');
      await expect(page.getByTestId('game-paused')).toHaveText('Running');
      const version = await page.getByTestId('game-version').innerText();
      // Resync replaces a real socket and may publish pause/resume actions.
      // Let existing viewers observe this reconnect before starting the next;
      // a new seat's baseline alone does not prove their queues caught up.
      for (const observer of pages.slice(0, index)) {
        await expect(observer.getByTestId('game-version')).toHaveText(version);
        await expect(observer.getByTestId('game-paused')).toHaveText('Running');
      }
    }
    for (const page of pages) await expect(page.getByTestId('game-paused')).toHaveText('Running');
    await initialRecipient(pages);
    // Existing functional suites exercise the explicit native alternative, not
    // an assumed document-style default. Graphical suites opt in below.
    if (presentation === 'native') for (const page of pages) await nativeControls(page);
    return { contexts, pages };
  } catch (error) {
    try {
      const info = test.info();
      const path = info.outputPath('bootstrap-metadata.json');
      await writeFile(
        path,
        JSON.stringify(
          await Promise.all(diagnostics.map(async (read, page) => ({ page, ...(await read()) }))),
          null,
          2,
        ),
      );
      await info.attach('bootstrap-metadata', { path, contentType: 'application/json' });
    } catch {
      // Evidence failure must not replace the bootstrap error or skip cleanup.
    } finally {
      await Promise.allSettled(contexts.map((context) => context.close()));
    }
    throw error;
  }
}
export async function nativeControls(page: Page) {
  if ((await page.getByTestId('game-shell').getAttribute('data-native')) !== 'true')
    await page.getByRole('button', { name: 'Controls', exact: true }).click();
}
export async function roomAction(page: Page, name: 'Resync game' | 'Disconnect game') {
  await page.getByRole('button', { name: 'Room', exact: true }).click();
  await page.getByRole('button', { name, exact: true }).click();
  if (name === 'Resync game') {
    await expect(page.getByTestId('connection-status')).toHaveText('observing');
    await page.getByRole('button', { name: 'Close panel', exact: true }).click();
  }
}
export async function graphicalControls(page: Page) {
  if ((await page.getByTestId('game-shell').getAttribute('data-native')) === 'true')
    await page.getByRole('button', { name: 'Close panel', exact: true }).click();
}
export async function setupGraphical(
  browser: Browser,
  origin: string,
  wall: { now: number },
  count: number,
  prepare?: (page: Page) => Promise<void>,
  prepareEach = false,
) {
  return setup(browser, origin, wall, count, prepare, prepareEach, 'graphical');
}
export async function initialRecipient(pages: Page[]) {
  let first = -1;
  await expect
    .poll(async () => {
      first = (
        await Promise.all(pages.map((p) => p.getByTestId('initial-recipient').count()))
      ).indexOf(1);
      return first;
    })
    .toBeGreaterThanOrEqual(0);
  return first;
}
export async function deal(pages: Page[]) {
  const first = await initialRecipient(pages);
  for (let draw = 0; draw < 36; draw++) {
    await pages[(first + draw) % pages.length]!.getByRole('button', {
      name: 'Draw card',
      exact: true,
    }).click();
    for (const page of pages)
      await expect(page.getByTestId('deck-count')).toHaveText(String(35 - draw));
  }
  return { first, leader: (first + 35) % pages.length };
}

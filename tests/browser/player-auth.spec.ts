import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { test } from './fixtures.ts';
import { setupGraphical, roomAction } from './dealing-helpers.ts';
import { openLobbyEntry, registerInUi, signIn } from './player-helpers.ts';
import { installScenario } from './play-fixture.ts';
import { scenario, heart, spade, club } from '../../src/game/testing/scenarios.ts';

const uniqueName = () => `Player-${randomUUID().slice(0, 16)}`;
const submit = (page: Page, mode: 'register' | 'login') =>
  page
    .getByRole('form', { name: mode === 'register' ? 'Create your account' : 'Welcome back' })
    .getByRole('button', { name: mode === 'register' ? 'Create account' : 'Sign in', exact: true })
    .click();

/** Existing guest/public HTTP contracts model an old installation's retained seat;
 * no private identity row or trusted membership is injected into the new UI. */
async function legacyGuestLobby(page: Page, origin: string) {
  const issued = await page.request.post(`${origin}/api/guest/session`, {
    headers: { Origin: origin },
  });
  expect(issued.status()).toBe(204);
  const requestId = randomUUID();
  const response = await page.request.post(`${origin}/api/lobbies`, {
    headers: { Origin: origin },
    data: { requestId },
  });
  expect(response.status()).toBe(200);
  const member = (await response.json()) as { lobbyId: string; seatId: string };
  await page.goto(`${origin}/#lobby=${encodeURIComponent(member.lobbyId)}`);
  const reference = JSON.stringify({ version: 1, requestId });
  await page.evaluate(
    (value) => sessionStorage.setItem('penky.lobby-creation.v1', value),
    reference,
  );
  return { ...member, reference };
}

for (const count of [2, 4, 8]) {
  test(`${count}-seat named table: public names, safe layout and reconnect`, async ({
    browser,
    origin,
    wall,
  }, info) => {
    test.setTimeout(180000);
    const suffix = randomUUID().slice(0, 8);
    const names = Array.from({ length: count }, (_, i) =>
      `${i === 0 ? '<b>Élodie</b>' : 'W'.repeat(12)}-${i}-${suffix}`.padEnd(32, 'W'),
    );
    names[1] = '🂡'.repeat(21) + `-${suffix}-1`;
    let index = 0;
    const { pages, contexts } = await setupGraphical(
      browser,
      origin,
      wall,
      count,
      async (page) => {
        await page.goto(origin);
        const player = names[index++]!;
        await registerInUi(page, player, index % 2 ? '123456' : '012345678901');
      },
      true,
    );
    try {
      const page = pages[0]!;
      for (const p of pages)
        for (let i = 0; i < count; i++)
          await expect(p.getByTestId('table-seat').nth(i).locator('.table-player-name')).toHaveText(
            names[i]!,
          );
      const ranks = [6, 7, 8, 9, 10, 11, 12, 13] as const;
      await installScenario(
        pages,
        scenario({
          hands: ranks.slice(0, count).map((rank) => [heart(rank)]),
          stumps: ranks.slice(0, count).map((rank) => [spade(rank)]),
          table: count === 2 ? [club(6)] : [club(6), club(7)],
          turn: 1,
        }),
        { playerNames: names },
      );
      const table = page.getByTestId('table-presentation');
      for (let i = 0; i < count; i++)
        await expect(
          table.getByTestId('table-seat').nth(i).locator('.table-player-name'),
        ).toHaveText(names[i]!);
      expect(await table.locator('.table-player-name b').count()).toBe(0);
      for (const viewport of [
        { width: 1440, height: 1000 },
        { width: 768, height: 900 },
        { width: 360, height: 800 },
        { width: 320, height: 740 },
      ]) {
        await page.setViewportSize(viewport);
        await expect(table.getByTestId('table-render-status')).toHaveText('Table ready');
        await expect
          .poll(async () =>
            table
              .locator('canvas')
              .evaluate(
                (c) =>
                  (c as HTMLCanvasElement).width ===
                  Math.floor(c.parentElement!.clientWidth * Math.min(devicePixelRatio, 2)),
              ),
          )
          .toBe(true);
        const geometry = await table.evaluate((root) => {
          const rect = (node: Element) => {
            const r = node.getBoundingClientRect();
            return { x: r.x, y: r.y, right: r.right, bottom: r.bottom };
          };
          return {
            field: rect(root.querySelector('.table-field')!),
            labels: [...root.querySelectorAll('.table-seat')].map(rect),
            cards: [
              ...root.querySelectorAll('.table-deck-source, .table-stump-source, .table-hand-card'),
            ].map(rect),
          };
        });
        const overlap = (a: typeof geometry.field, b: typeof geometry.field) =>
          a.x < b.right && a.right > b.x && a.y < b.bottom && a.bottom > b.y;
        for (const [i, a] of geometry.labels.entries()) {
          expect(a.x).toBeGreaterThanOrEqual(geometry.field.x);
          expect(a.right).toBeLessThanOrEqual(geometry.field.right);
          expect(a.y).toBeGreaterThanOrEqual(geometry.field.y);
          expect(a.bottom).toBeLessThanOrEqual(geometry.field.bottom);
          for (const b of geometry.labels.slice(i + 1)) expect(overlap(a, b)).toBe(false);
          for (const b of geometry.cards)
            expect(overlap(a, b), JSON.stringify({ viewport, label: i, a, b })).toBe(false);
        }
        await table.screenshot({ path: info.outputPath(`names-${count}-${viewport.width}.png`) });
      }
      await roomAction(page, 'Resync game');
      await expect(
        table.getByTestId('table-seat').first().locator('.table-player-name'),
      ).toHaveText(names[0]!);
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  });
}

test('named login from another browser restores the owner and revokes the old live private table', async ({
  browser,
  origin,
  wall,
}) => {
  const name = uniqueName();
  const { pages, contexts } = await setupGraphical(browser, origin, wall, 2, async (page) => {
    await page.goto(origin);
    await registerInUi(page, name, '111111');
  });
  const returning = await browser.newContext({ ignoreHTTPSErrors: true });
  try {
    const owner = pages[0]!;
    const lobby = await owner.getByTestId('lobby-id').innerText();
    const seat = await owner.getByTestId('seat-id').innerText();
    const game = await owner.getByTestId('game-id').innerText();
    const page = await returning.newPage();
    await page.goto(`${origin}/#lobby=${encodeURIComponent(lobby)}`);
    await signIn(page, name.toUpperCase(), '111111');
    await expect(owner.getByTestId('table-seat')).toHaveCount(0);
    await expect(owner.getByTestId('table-private-hand')).toHaveCount(0);
    await page.getByRole('button', { name: 'Restore my seat', exact: true }).click();
    await expect(page.getByTestId('seat-id')).toHaveText(seat);
    await expect(page.getByTestId('seat-role')).toHaveText('Owner');
    await page.getByRole('button', { name: 'Connect game', exact: true }).click();
    await expect(page.getByTestId('game-id')).toHaveText(game);
    await expect(page.getByTestId('table-seat').first().locator('.table-player-name')).toHaveText(
      name,
    );
    await roomAction(page, 'Resync game');
    await expect(page.getByTestId('table-seat').first().locator('.table-player-name')).toHaveText(
      name,
    );
  } finally {
    await returning.close();
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('auth fields support Unicode code points, numeric PIN text, keyboard submission and narrow reflow', async ({
  page,
  origin,
}, info) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto(origin);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  const name = page.getByLabel('Player name (required)');
  const pin = page.getByLabel('PIN (required)', { exact: true });
  await name.fill('🂡'.repeat(33));
  await pin.fill('000000');
  await page.getByLabel('Confirm PIN (required)').fill('000000');
  await submit(page, 'register');
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await name.fill('🂡'.repeat(23) + randomUUID().slice(0, 9));
  await expect(name).toHaveAttribute('aria-invalid', 'false');
  await pin.fill('00000');
  await submit(page, 'register');
  await expect(pin).toBeFocused();
  await pin.fill('0000000');
  await page.getByLabel('Confirm PIN (required)').fill('0000000');
  await pin.press('Enter');
  await expect(page.getByTestId('registered-player')).toBeVisible();
  await expect(page.getByLabel('PIN (required)', { exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await page.screenshot({ path: info.outputPath('player-access-320-text200.png') });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '100%';
  });
  await page.screenshot({ path: info.outputPath('player-access-320.png') });
});

test('cross-tab sign-out fences a pending creation before it can continue under a new cookie', async ({
  page,
  context,
  origin,
}) => {
  await openLobbyEntry(page, origin);
  await page.getByRole('button', { name: 'Create lobby', exact: true }).click();
  await expect(page.getByTestId('seat-id')).toBeVisible();
  const other = await context.newPage();
  await other.goto(origin);
  await expect(other.getByTestId('registered-player')).toBeVisible();
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  let entered!: () => void;
  const started = new Promise<void>((resolve) => {
    entered = resolve;
  });
  const posts: string[] = [];
  other.on('request', (request) => {
    if (request.method() === 'POST') posts.push(new URL(request.url()).pathname);
  });
  await other.route('**/api/guest/session/refresh', async (route) => {
    const response = await route.fetch();
    entered();
    await held;
    await route.fulfill({ response }).catch(() => {});
  });
  await other.getByRole('button', { name: 'Create lobby', exact: true }).click();
  await started;
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page.getByTestId('auth-status')).toContainText('Signed out');
  await expect(other.getByTestId('auth-status')).toContainText('another tab');
  release();
  await expect(
    other
      .getByRole('form', { name: 'Welcome back' })
      .getByRole('button', { name: 'Sign in', exact: true }),
  ).toBeEnabled();
  expect(posts).toEqual(['/api/guest/session/refresh']);
  await expect(other.getByTestId('seat-id')).toHaveCount(0);
  expect(await other.evaluate(() => sessionStorage.getItem('penky.lobby-creation.v1'))).toBeNull();
  await other.getByLabel('PIN (required)', { exact: true }).fill('999999');
  // An idle tab must clear new drafts on a repeated sign-out boundary too.
  await page.getByRole('button', { name: 'Sign out of this browser', exact: true }).click();
  await expect(other.getByLabel('PIN (required)', { exact: true })).toHaveValue('');
});

test('a boundary releases a pending child workflow without reviving its old membership', async ({
  page,
  context,
  origin,
}) => {
  await openLobbyEntry(page, origin);
  await page.getByRole('button', { name: 'Create lobby', exact: true }).click();
  await expect(page.getByTestId('seat-id')).toBeVisible();
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  let entered!: () => void;
  const started = new Promise<void>((resolve) => {
    entered = resolve;
  });
  await page.route('**/api/lobbies/state', async (route) => {
    const response = await route.fetch();
    entered();
    await held;
    await route.fulfill({ response }).catch(() => {});
  });
  await page.getByRole('button', { name: 'Refresh agreements', exact: true }).click();
  await started;
  const other = await context.newPage();
  await other.goto(origin);
  await expect(other.getByTestId('registered-player')).toBeVisible();
  await other.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(other.getByTestId('auth-status')).toContainText('Signed out');
  release();
  await expect(
    page
      .getByRole('form', { name: 'Welcome back' })
      .getByRole('button', { name: 'Sign in', exact: true }),
  ).toBeEnabled();
  await expect(page.getByTestId('seat-id')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Create lobby', exact: true })).toHaveCount(0);
});

test('cookie-less registration invalidates a lost guest creation reference instead of retargeting it', async ({
  page,
  context,
  origin,
}) => {
  const original = await legacyGuestLobby(page, origin);
  expect(
    await page.evaluate(() => sessionStorage.getItem('penky.lobby-creation.v1')),
  ).not.toBeNull();
  await context.clearCookies();
  await page.reload();
  await registerInUi(page, uniqueName(), '000000');
  expect(await page.evaluate(() => sessionStorage.getItem('penky.lobby-creation.v1'))).toBeNull();
  await expect(
    page.getByRole('button', { name: 'Resume lobby creation', exact: true }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Restore my seat', exact: true }).click();
  await expect(page.getByTestId('lobby-id')).toHaveText(original.lobbyId);
  await expect(page.getByTestId('seat-role')).toHaveText('Member');
  await expect(page.getByTestId('seat-number')).toHaveText('2');
});

test('cross-tab sign-out aborts an obsolete pending login before it can install a cookie', async ({
  page,
  context,
  origin,
}) => {
  await page.goto(origin);
  const name = uniqueName();
  await registerInUi(page, name, '000000');
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page.getByTestId('auth-status')).toContainText('Signed out');
  const other = await context.newPage();
  await other.goto(origin);
  await other.getByLabel('PIN (required)', { exact: true }).fill('999999');
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  let entered!: () => void;
  const started = new Promise<void>((resolve) => {
    entered = resolve;
  });
  await page.route('**/api/player/login', async (route) => {
    entered();
    await held;
    await route.continue().catch(() => {});
  });
  await page.getByLabel('Player name (required)').fill(name);
  await page.getByLabel('PIN (required)', { exact: true }).fill('000000');
  await submit(page, 'login');
  await started;
  await expect(other.getByLabel('PIN (required)', { exact: true })).toHaveValue('');
  await other.getByRole('button', { name: 'Sign out of this browser', exact: true }).click();
  await expect(other.getByTestId('auth-status')).toContainText('Signed out');
  release();
  await expect(page.getByTestId('auth-status')).toContainText('another tab');
  await expect(
    page
      .getByRole('form', { name: 'Welcome back' })
      .getByRole('button', { name: 'Sign in', exact: true }),
  ).toBeEnabled();
  expect((await context.cookies()).length).toBe(0);
});

test('lost committed registration reply never auto-retries or restores private membership; explicit login recovers the same owner', async ({
  page,
  origin,
}) => {
  const original = await legacyGuestLobby(page, origin);
  const name = uniqueName();
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  await page.getByLabel('Player name (required)').fill(name);
  await page.getByLabel('PIN (required)', { exact: true }).fill('123456789012');
  await page.getByLabel('Confirm PIN (required)').fill('123456789012');
  let requests = 0;
  await page.route('**/api/player/register', async (route) => {
    requests++;
    const response = await route.fetch();
    expect(response.status()).toBe(204);
    await route.abort('failed');
  });
  await submit(page, 'register');
  await expect(page.getByTestId('auth-status')).toContainText('could not be confirmed');
  await expect(page.getByTestId('seat-id')).toHaveCount(0);
  await expect(page.getByLabel('PIN (required)', { exact: true })).toHaveValue('');
  expect(requests).toBe(1);
  const stored = await page.evaluate(() =>
    JSON.stringify([Object.entries(sessionStorage), Object.entries(localStorage)]),
  );
  expect(stored).not.toContain('123456789012');
  expect(stored).not.toContain(name);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await signIn(page, name, '123456789012');
  await page.getByRole('button', { name: 'Restore my seat', exact: true }).click();
  await expect(page.getByTestId('seat-id')).toHaveText(original.seatId);
  await expect(page.getByTestId('seat-role')).toHaveText('Owner');
});

test('registration binds a guest owner and returning login restores the same seat without automatic mutations', async ({
  page,
  context,
  origin,
}) => {
  const original = await legacyGuestLobby(page, origin);
  const name = uniqueName();
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  await expect(page.getByLabel('PIN (required)', { exact: true })).toHaveAttribute(
    'autocomplete',
    'new-password',
  );
  await expect(
    page.getByText('Forgotten PINs cannot be recovered in the MVP.', { exact: true }),
  ).toBeVisible();
  await page.getByLabel('Player name (required)').fill(name);
  await page.getByLabel('PIN (required)', { exact: true }).fill('000000');
  await page.getByLabel('Confirm PIN (required)').fill('000000');
  await submit(page, 'register');
  await expect(page.getByTestId('registered-player')).toHaveText(name);
  await expect(page.getByTestId('seat-id')).toHaveCount(0);
  expect(await page.evaluate(() => sessionStorage.getItem('penky.lobby-creation.v1'))).toBe(
    original.reference,
  );
  // Reload proves a registered session, not a mount-time create/join retry.
  await page.reload();
  await expect(page.getByTestId('registered-player')).toHaveText(name);
  await expect(page.getByTestId('seat-id')).toHaveCount(0);
  expect(await page.evaluate(() => sessionStorage.getItem('penky.lobby-creation.v1'))).toBe(
    original.reference,
  );
  await page.getByRole('button', { name: 'Restore my seat', exact: true }).click();
  await expect(page.getByTestId('seat-id')).toHaveText(original.seatId);
  await expect(page.getByTestId('seat-role')).toHaveText('Owner');
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page.getByTestId('auth-status')).toContainText('Signed out');
  await expect(page.getByTestId('seat-id')).toHaveCount(0);
  expect((await context.cookies()).length).toBe(0);
  expect(await page.evaluate(() => sessionStorage.getItem('penky.lobby-creation.v1'))).toBeNull();
  await expect(page.getByLabel('PIN (required)', { exact: true })).toHaveAttribute(
    'autocomplete',
    'current-password',
  );
  await signIn(page, name.toLowerCase(), '000000');
  await expect(page.getByTestId('seat-id')).toHaveCount(0);
  await page.getByRole('button', { name: 'Restore my seat', exact: true }).click();
  await expect(page.getByTestId('lobby-id')).toHaveText(original.lobbyId);
  await expect(page.getByTestId('seat-id')).toHaveText(original.seatId);
  await expect(page.getByTestId('seat-role')).toHaveText('Owner');
});

import { expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { test } from './fixtures.ts';

const name = () => `Entry-${randomUUID().slice(0, 16)}`;

test('registration confirms the PIN, keeps leading zeros and enters the lobby automatically', async ({
  page,
  origin,
}) => {
  await page.goto(origin);
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Create lobby', exact: true })).toHaveCount(0);
  await expect(page.getByLabel('Lobby reference (required)')).toHaveCount(0);
  await expect(page.locator('details.player-access')).toHaveCount(0);
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  const player = name();
  await page.getByLabel('Player name (required)').fill(player);
  await page.getByLabel('PIN (required)', { exact: true }).fill('000000');
  await page.getByLabel('Confirm PIN (required)', { exact: true }).fill('000001');
  const form = page.getByRole('form', { name: 'Create your account' });
  await form.getByRole('button', { name: 'Create account', exact: true }).click();
  await expect(
    page.getByText('PINs do not match. Enter the same PIN in both fields.', { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel('Confirm PIN (required)', { exact: true })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Create lobby', exact: true })).toHaveCount(0);
  await page.getByLabel('Confirm PIN (required)', { exact: true }).fill('000000');
  await form.getByRole('button', { name: 'Create account', exact: true }).click();
  await expect(page.getByTestId('registered-player')).toHaveText(player);
  await expect(page.getByRole('button', { name: 'Create lobby', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await expect(page.getByLabel('Confirm PIN (required)', { exact: true })).toHaveCount(0);
  await page.getByLabel('Player name (required)').fill(player);
  await page.getByLabel('PIN (required)', { exact: true }).fill('000000');
  await page
    .getByRole('form', { name: 'Welcome back' })
    .getByRole('button', { name: 'Sign in', exact: true })
    .click();
  await expect(page.getByTestId('registered-player')).toHaveText(player);
});

test('a revoked registered session cannot silently create a new guest through lobby creation', async ({
  page,
  origin,
}) => {
  const registered = await page.request.post(`${origin}/api/player/register`, {
    headers: { Origin: origin },
    data: { name: name(), pin: '123456' },
  });
  expect(registered.status()).toBe(204);
  await page.goto(origin);
  await expect(page.getByTestId('registered-player')).toBeVisible();
  await page.request.delete(`${origin}/api/guest/session`, { headers: { Origin: origin } });
  const issuance: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'POST' && new URL(request.url()).pathname === '/api/guest/session')
      issuance.push('issued');
  });
  await page.getByRole('button', { name: 'Create lobby', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  expect(issuance).toEqual([]);
});

test('session proof is name-only, cookie-bound and enforces Origin, method and empty-body limits', async ({
  page,
  origin,
}) => {
  const post = (path: string, options = {}) =>
    page.request.post(`${origin}${path}`, { headers: { Origin: origin }, ...options });
  expect((await post('/api/player/session')).status()).toBe(401);
  expect((await post('/api/guest/session')).status()).toBe(204);
  expect((await post('/api/player/session')).status()).toBe(401);
  const player = name();
  expect(
    (await post('/api/player/register', { data: { name: player, pin: '000000' } })).status(),
  ).toBe(204);
  const proof = await post('/api/player/session');
  expect(proof.status()).toBe(200);
  expect(await proof.json()).toEqual({ name: player });
  expect(proof.headers()['cache-control']).toBe('no-store');
  expect(
    (
      await page.request.post(`${origin}/api/player/session`, {
        headers: { Origin: 'https://evil.example' },
      })
    ).status(),
  ).toBe(403);
  expect((await post('/api/player/session', { data: { sessionId: 'forged' } })).status()).toBe(400);
  expect(
    (
      await page.request.get(`${origin}/api/player/session`, { headers: { Origin: origin } })
    ).status(),
  ).toBe(405);
  await page.request.delete(`${origin}/api/guest/session`, { headers: { Origin: origin } });
  expect((await post('/api/player/session')).status()).toBe(401);
});

test('trailing visibility controls are keyboard-operable and do not submit or change PIN values', async ({
  page,
  origin,
}) => {
  await page.goto(origin);
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  const pin = page.getByLabel('PIN (required)', { exact: true });
  await pin.fill('012345');
  const eye = page.getByRole('button', { name: 'Show PIN', exact: true });
  expect(await eye.locator('..').locator('input').count()).toBe(1);
  await eye.focus();
  await page.keyboard.press('Enter');
  await expect(pin).toHaveAttribute('type', 'text');
  await expect(pin).toHaveValue('012345');
  await expect(page.getByRole('button', { name: 'Hide PIN', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.keyboard.press('Space');
  await expect(pin).toHaveAttribute('type', 'password');
  await page.getByLabel('Confirm PIN (required)', { exact: true }).fill('012345');
  await page.getByRole('button', { name: 'Show Confirm PIN', exact: true }).click();
  await expect(page.getByLabel('Confirm PIN (required)', { exact: true })).toHaveAttribute(
    'type',
    'text',
  );
  await expect(page.getByRole('button', { name: 'Create lobby', exact: true })).toHaveCount(0);
});

test('late initial session proof cannot revive a view after another tab signs out', async ({
  page,
  context,
  origin,
}) => {
  expect(
    (
      await page.request.post(`${origin}/api/player/register`, {
        headers: { Origin: origin },
        data: { name: name(), pin: '123456' },
      })
    ).status(),
  ).toBe(204);
  let entered!: () => void;
  const started = new Promise<void>((resolve) => {
    entered = resolve;
  });
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/player/session', async (route) => {
    const response = await route.fetch();
    entered();
    await gate;
    await route.fulfill({ response }).catch(() => {});
  });
  await page.goto(origin);
  await started;
  await expect(page.getByRole('button', { name: 'Create lobby', exact: true })).toHaveCount(0);
  const other = await context.newPage();
  await other.goto(origin);
  await expect(other.getByTestId('registered-player')).toBeVisible();
  await other.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page.getByTestId('auth-status')).toContainText('another tab');
  release();
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await expect(page.getByTestId('registered-player')).toHaveCount(0);
});

test('a retained registered cookie restores the lobby screen instead of offering identity rebinding', async ({
  page,
  origin,
}) => {
  const player = name();
  const registered = await page.request.post(`${origin}/api/player/register`, {
    headers: { Origin: origin },
    data: { name: player, pin: '000000' },
  });
  expect(registered.status()).toBe(204);
  await page.goto(origin);
  await expect(page.getByTestId('registered-player')).toHaveText(player);
  await expect(page.getByRole('button', { name: 'Create lobby', exact: true })).toBeVisible();
  await expect(page.getByLabel('PIN (required)', { exact: true })).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId('registered-player')).toHaveText(player);
});

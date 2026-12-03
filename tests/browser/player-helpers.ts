import { expect } from '@playwright/test';
import type { BrowserContext, Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';

const accounts = new WeakMap<BrowserContext, { name: string; pin: string }>();

/** Real public HTTPS fixture setup, not a client gate bypass or private identity injection.
 * UI auth behavior is exercised separately in player-entry/player-auth. */
export async function ensureRegistered(page: Page, origin: string) {
  const response = await page.request.post(`${origin}/api/player/session`, {
    headers: { Origin: origin },
  });
  if (response.status() === 200) {
    const value = (await response.json()) as { name: string };
    // Never reconstruct an unknown PIN for an account registered by the test's own UI setup.
    return accounts.get(page.context()) ?? { name: value.name, pin: '' };
  }
  expect(response.status()).toBe(401);
  const account = { name: `Test-${randomUUID().slice(0, 20)}`, pin: '000000' };
  const registered = await page.request.post(`${origin}/api/player/register`, {
    headers: { Origin: origin },
    data: account,
  });
  expect(registered.status()).toBe(204);
  accounts.set(page.context(), account);
  return account;
}

export async function openLobbyEntry(page: Page, origin: string) {
  const account = await ensureRegistered(page, origin);
  await page.goto(origin);
  await expect(page.getByTestId('registered-player')).toHaveText(account.name);
  return account;
}

/** Development StrictMode probes mount effects twice; both requests must be read-only
 * session checks, never automatic credential/lobby mutation or unbounded polling. */
export function expectOnlySessionChecks(paths: readonly string[]) {
  expect(paths.length).toBeGreaterThan(0);
  expect(paths.length).toBeLessThanOrEqual(2);
  expect([...new Set(paths)]).toEqual(['/api/player/session']);
}

export async function signIn(page: Page, name: string, pin: string) {
  await page.getByLabel('Player name (required)').fill(name);
  await page.getByLabel('PIN (required)', { exact: true }).fill(pin);
  await page
    .getByRole('form', { name: 'Welcome back' })
    .getByRole('button', { name: 'Sign in', exact: true })
    .click();
  await expect(page.getByTestId('registered-player')).toBeVisible();
}

export async function registerInUi(page: Page, name: string, pin: string) {
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  await page.getByLabel('Player name (required)').fill(name);
  await page.getByLabel('PIN (required)', { exact: true }).fill(pin);
  await page.getByLabel('Confirm PIN (required)', { exact: true }).fill(pin);
  await page
    .getByRole('form', { name: 'Create your account' })
    .getByRole('button', { name: 'Create account', exact: true })
    .click();
  await expect(page.getByTestId('registered-player')).toHaveText(name);
  accounts.set(page.context(), { name, pin });
}

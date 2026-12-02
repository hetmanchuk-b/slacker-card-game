import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { test } from './fixtures.ts';
import { setupGraphical as setup, initialRecipient } from './dealing-helpers.ts';
import { installScenario } from './play-fixture.ts';
import { scenario, heart, club } from '../../src/game/testing/scenarios.ts';

async function deckPoint(page: Page) {
  const canvas = page.getByTestId('table-presentation').locator('canvas');
  await canvas.scrollIntoViewIfNeeded();
  await expect(page.getByTestId('table-render-status')).toHaveText('Table ready');
  await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
  const box = (await canvas.boundingBox())!;
  return { x: box.x + box.width * 0.342, y: box.y + box.height * 0.46 };
}
async function releaseOnStrip(page: Page) {
  const box = (await page.getByTestId('gesture-drop-target').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.up();
}

test('real mesh deck drag previews only a back, leaves ownership unchanged and draws once on release', async ({
  browser,
  origin,
  wall,
}) => {
  const commands: string[][] = [];
  const { pages, contexts } = await setup(
    browser,
    origin,
    wall,
    2,
    async (page) => {
      const sent: string[] = [];
      commands.push(sent);
      page.on('websocket', (socket) =>
        socket.on('framesent', ({ payload }) => {
          if (typeof payload !== 'string' || !payload.startsWith('42')) return;
          const tuple = JSON.parse(payload.slice(payload.indexOf('[')));
          if (tuple[0] === 'client-message') sent.push(tuple[1]?.intent?.type);
        }),
      );
      await page.setViewportSize({ width: 1280, height: 1000 });
    },
    true,
  );
  try {
    const first = await initialRecipient(pages);
    const page = pages[first]!;
    page.setDefaultTimeout(8000);
    const start = await deckPoint(page);
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x + 7, start.y);
    await expect(page.getByTestId('card-drag-preview')).toHaveCount(0);
    await page.mouse.move(start.x + 12, start.y);
    const preview = page.getByTestId('card-drag-preview');
    await expect(preview).toBeVisible();
    await expect(preview).toHaveAttribute('data-face', 'back');
    await expect(preview).toHaveText('');
    await expect(page.getByTestId('deck-count')).toHaveText('36');
    expect(commands[first]!.filter((t) => t === 'draw-card')).toHaveLength(0);
    await page.mouse.move(start.x + 70, start.y + 40);
    expect(parseFloat(await preview.evaluate((el) => getComputedStyle(el).left))).toBeCloseTo(
      start.x + 70,
      3,
    );
    await expect(preview).toHaveCSS('pointer-events', 'none');
    await releaseOnStrip(page);
    await expect(preview).toHaveCount(0);
    await expect(page.getByTestId('draw-result')).toHaveText('Draw accepted.');
    await expect(page.getByTestId('deck-count')).toHaveText('35');
    await expect(page.getByTestId('table-stump-source')).toHaveCount(1);
    expect(commands[first]!.filter((t) => t === 'draw-card')).toHaveLength(1);
    // A fresh deliberate tap still follows the existing punishable command path.
    const again = await deckPoint(page);
    await page.mouse.click(again.x, again.y);
    await expect(page.getByTestId('draw-result')).toContainText('violation');
    expect(commands[first]!.filter((t) => t === 'draw-card')).toHaveLength(2);
    // The trailing native click is never another command, even after acknowledgment.
    await page
      .getByTestId('table-presentation')
      .locator('canvas')
      .dispatchEvent('click', { detail: 1 });
    expect(commands[first]!.filter((t) => t === 'draw-card')).toHaveLength(2);
    for (const cancel of ['Escape', 'outside', 'resize', 'resync']) {
      const at = await deckPoint(page);
      await page.mouse.move(at.x, at.y);
      await page.mouse.down();
      await page.mouse.move(at.x + 12, at.y);
      await expect(preview).toBeVisible();
      if (cancel === 'Escape') await page.keyboard.press('Escape');
      if (cancel === 'outside') await page.mouse.move(2, 2);
      if (cancel === 'resize') await page.setViewportSize({ width: 1300, height: 1000 });
      if (cancel === 'resync') {
        await page.getByRole('button', { name: 'Room', exact: true }).press('Enter');
        await page.getByRole('button', { name: 'Resync game', exact: true }).press('Enter');
        await expect(page.getByTestId('connection-status')).toHaveText('observing');
        await page.getByRole('button', { name: 'Close panel', exact: true }).press('Enter');
      }
      if (cancel !== 'outside') await expect(preview).toHaveCount(0);
      await page.mouse.up();
      await expect(preview).toHaveCount(0);
      expect(commands[first]!.filter((t) => t === 'draw-card')).toHaveLength(2);
      await expect(page.getByTestId('game-phase')).toHaveText('dealing');
    }
    await pages[1 - first]!.getByRole('button', { name: 'Draw card', exact: true }).click();
    await expect(page.getByTestId('deck-count')).toHaveText('34');
    const at = await deckPoint(page);
    const session = await page.context().newCDPSession(page);
    await session.send('Emulation.setTouchEmulationEnabled', { enabled: true });
    await expect(page.getByTestId('table-deck-source')).toHaveCSS('touch-action', 'none');
    await expect(page.getByTestId('table-presentation').locator('canvas')).toHaveCSS(
      'touch-action',
      'auto',
    );
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at] });
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: at.x, y: at.y + 40 }],
    });
    await expect(preview).toBeVisible();
    const strip = (await page.getByTestId('gesture-drop-target').boundingBox())!;
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: strip.x + strip.width / 2, y: strip.y + strip.height / 2 }],
    });
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(preview).toHaveCount(0);
    await expect(page.getByTestId('deck-count')).toHaveText('33');
    await expect(page.getByTestId('draw-result')).toHaveText('Draw accepted.');
    expect(commands[first]!.filter((t) => t === 'draw-card')).toHaveLength(3);
    await session.detach();
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
  }
});

test('table hand preview uses only the authorized face and disappears on every publication, Escape and invalid drop', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2);
  try {
    const fixture = await installScenario(
      pages,
      scenario({
        hands: [
          [heart(6), club(6)],
          [heart(7), club(7)],
        ],
      }),
    );
    const page = pages[0]!;
    await page.setViewportSize({ width: 1280, height: 1200 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const source = page.getByRole('button', {
      name: 'Play 6 of hearts from table hand',
      exact: true,
    });
    const preview = page.getByTestId('card-drag-preview');
    async function begin() {
      await source.scrollIntoViewIfNeeded();
      const box = (await source.boundingBox())!;
      const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      await page.mouse.move(start.x, start.y);
      await page.mouse.down();
      await page.mouse.move(start.x + 12, start.y);
      await expect(preview).toHaveText('6 of hearts');
      await expect(preview.locator('img')).toHaveAttribute('src', /^data:image\/svg\+xml/);
      await expect
        .poll(() =>
          preview.locator('img').evaluate((img) => (img as HTMLImageElement).naturalWidth),
        )
        .toBe(240);
      await expect(page.getByTestId('table-private-hand')).toContainText('6 of hearts');
      await expect(pages[1]!.getByTestId('card-drag-preview')).toHaveCount(0);
    }
    for (const rotate of [false, true]) {
      await begin();
      fixture.refresh(rotate);
      await expect(preview).toHaveCount(0);
      await page.mouse.up();
      expect(fixture.commands).toHaveLength(0);
    }
    await begin();
    await page.keyboard.press('Escape');
    await expect(preview).toHaveCount(0);
    await page.mouse.up();
    await begin();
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
    await expect(preview).toHaveCount(0);
    await page.mouse.up();
    expect(fixture.commands).toHaveLength(0);
    await page.getByRole('button', { name: 'Restore table graphics', exact: true }).click();
    await begin();
    await page.mouse.move(2, 2);
    await page.mouse.up();
    await expect(preview).toHaveCount(0);
    expect(fixture.commands).toHaveLength(0);
    await begin();
    await releaseOnStrip(page);
    await expect(preview).toHaveCount(0);
    await expect(page.getByTestId('public-table')).toContainText('6 of hearts');
    expect(fixture.commands).toEqual([{ type: 'play-card', actor: 0 }]);
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
  }
});

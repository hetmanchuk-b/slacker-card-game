import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { test } from './fixtures.ts';
import { expectPhysicalHandEndpoint } from './table-motion-helpers.ts';
import { setupGraphical as setup, initialRecipient, roomAction } from './dealing-helpers.ts';

async function ready(page: Page) {
  await page.getByTestId('table-presentation').scrollIntoViewIfNeeded();
  await expect(page.getByTestId('table-render-status')).toHaveText('Table ready');
  await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
}
async function activate(page: Page, name: string) {
  if (name === 'Resync game' || name === 'Disconnect game') await roomAction(page, name);
  else await page.getByRole('button', { name, exact: true }).click();
}
async function freezeDealing(page: Page) {
  await page.setViewportSize({ width: 1280, height: 1200 });
  await page.addInitScript(() => {
    const original = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      const animation = Reflect.apply(original, this, args) as Animation;
      if (this.classList.contains('table-dealing-card')) animation.pause();
      return animation;
    };
  });
}

test('real committed dealing moves only a back to the observed actor, without locking input or replay on resync', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2, freezeDealing, true);
  try {
    for (const page of pages) await ready(page);
    const first = await initialRecipient(pages);
    const actor = pages[first]!;
    // Native activation avoids scrolling the overview away from the viewport.
    await activate(actor, 'Draw card');
    for (const page of pages) {
      await expect(page.getByTestId('deck-count')).toHaveText('35');
      const card = page.getByTestId('table-dealing-card');
      await expect(card).toBeVisible();
      await expect(card).toHaveText('');
      await expect(card).toHaveAttribute('aria-hidden', 'true');
      await expect(card).toHaveAttribute('data-destination', 'stump');
      await expect(card).toHaveAttribute('data-seat', String(first + 1));
      await expect(card).toHaveCSS('pointer-events', 'none');
      const deck = page.getByTestId('table-deck-source');
      await expect(deck).toBeVisible();
      expect(
        Math.abs((await card.boundingBox())!.width - (await deck.boundingBox())!.width),
      ).toBeLessThan(1);
      const path = await card.evaluate((el) => {
        const animation = el.getAnimations()[0]!;
        return {
          frames: (animation.effect as KeyframeEffect)
            .getKeyframes()
            .map((frame) => frame.transform),
          duration: animation.effect!.getTiming().duration,
        };
      });
      expect(path.duration).toBe(220);
      expect(path.frames[0]).not.toBe(path.frames[1]);
      const end = await card.evaluate((el) => {
        const animation = el.getAnimations()[0]!;
        animation.currentTime = 220;
        const rect = el.getBoundingClientRect();
        const field = el
          .closest('.table-presentation')!
          .querySelector('.table-field')!
          .getBoundingClientRect();
        const position = {
          x: (rect.left + rect.width / 2 - field.left) / field.width,
          y: (rect.top + rect.height / 2 - field.top) / field.height,
        };
        animation.currentTime = 110;
        return position;
      });
      expect(Math.abs(end.x - 0.5)).toBeLessThan(0.03);
      if (pages.indexOf(page) === first) expect(end.y).toBeGreaterThan(0.6);
      else expect(end.y).toBeLessThan(0.4);
    }
    await expect(actor.getByTestId('draw-result')).toHaveText('Draw accepted.');
    await expect(actor.getByRole('button', { name: 'Draw card', exact: true })).toBeEnabled();
    await actor.getByTestId('table-dealing-card').evaluate((el) => el.getAnimations()[0]!.finish());
    await expect(actor.getByTestId('table-dealing-card')).toHaveCount(0);
    await activate(actor, 'Resync game');
    await expect(actor.getByTestId('game-phase')).toHaveText('dealing');
    await ready(actor);
    await expect(actor.getByTestId('table-dealing-card')).toHaveCount(0);
    await expect(actor.getByTestId('deck-count')).toHaveText('35');
    await activate(pages[1 - first]!, 'Disconnect game');
    await expect(pages[1 - first]!.getByTestId('table-dealing-card')).toHaveCount(0);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('real dealing overlays snap on resize, graphics loss, hidden state and reduced motion; rejected draws never move a card', async ({
  browser,
  origin,
  wall,
}) => {
  const sent: string[] = [];
  const { pages, contexts } = await setup(
    browser,
    origin,
    wall,
    2,
    async (page) => {
      await freezeDealing(page);
      page.on('websocket', (socket) =>
        socket.on('framesent', ({ payload }) => {
          if (typeof payload !== 'string' || !payload.startsWith('42')) return;
          const tuple = JSON.parse(payload.slice(payload.indexOf('[')));
          if (tuple[0] === 'client-message') sent.push(tuple[1]?.intent?.type);
        }),
      );
    },
    true,
  );
  try {
    for (const page of pages) await ready(page);
    const first = await initialRecipient(pages);
    const observer = pages[first]!;
    const card = observer.getByTestId('table-dealing-card');
    for (let draw = 0; draw < 6; draw++) {
      await activate(pages[(first + draw) % 2]!, 'Draw card');
      for (const page of pages)
        await expect(page.getByTestId('deck-count')).toHaveText(String(35 - draw));
      if (draw === 5) {
        await expect(card).toHaveCount(0);
        await observer.emulateMedia({ reducedMotion: 'no-preference' });
        await expect(card).toHaveCount(0);
        continue;
      }
      await expect(card, `committed draw ${draw + 1}`).toBeVisible();
      if (draw === 0) {
        await observer.setViewportSize({ width: 1250, height: 1100 });
        await expect(card).toHaveCount(0);
        await ready(observer);
        await expect(card).toHaveCount(0);
      }
      if (draw === 1) {
        await observer
          .getByTestId('table-presentation')
          .locator('canvas')
          .evaluate((el) =>
            (el as HTMLCanvasElement)
              .getContext('webgl2')!
              .getExtension('WEBGL_lose_context')!
              .loseContext(),
          );
        await expect(observer.getByTestId('table-render-status')).toContainText(
          'Table unavailable',
        );
        await expect(card).toHaveCount(0);
        await activate(observer, 'Restore table graphics');
        await ready(observer);
        await expect(card).toHaveCount(0);
      }
      if (draw === 2) {
        // Synthetic visibility event tests lifecycle; not physical background-tab certification.
        await observer.evaluate(() => {
          Object.defineProperty(document, 'hidden', { configurable: true, value: true });
          document.dispatchEvent(new Event('visibilitychange'));
        });
        await expect(card).toHaveCount(0);
        await observer.evaluate(() => {
          Reflect.deleteProperty(document, 'hidden');
          document.dispatchEvent(new Event('visibilitychange'));
        });
        await ready(observer);
        await expect(card).toHaveCount(0);
      }
      if (draw === 3) {
        // Fullscreen tables cannot leave the viewport by document scrolling.
        // Explicit layout fixture exercises the actual IntersectionObserver boundary.
        await observer.locator('.table-field').evaluate((el) => {
          (el as HTMLElement).style.transform = 'translateY(200vh)';
        });
        await expect(observer.locator('.table-field')).not.toBeInViewport();
        await expect(card).toHaveCount(0);
        await observer.locator('.table-field').evaluate((el) => {
          (el as HTMLElement).style.removeProperty('transform');
        });
        await ready(observer);
        await expect(card).toHaveCount(0);
      }
      if (draw === 4) {
        await expect(card).toHaveAttribute('data-destination', 'hand');
        await expect(observer.getByTestId('table-private-hand')).not.toHaveText('');
        const privateFace = await observer.getByTestId('table-private-hand').innerText();
        await expect(pages[1 - first]!.getByTestId('table-private-hand')).not.toContainText(
          privateFace,
        );
        await expect(card).toHaveText('');
        await activate(observer, 'Draw card'); // Same actor: deliberate wrong-turn attempt.
        await expect(observer.getByTestId('draw-result')).toContainText('violation');
        await expect(card).toHaveCount(0);
        await expect(observer.getByTestId('deck-count')).toHaveText('31');
        await observer.emulateMedia({ reducedMotion: 'reduce' });
      }
    }
    expect(sent.filter((type) => type === 'draw-card')).toHaveLength(7);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('draws received while already offscreen or graphics-unavailable are not replayed on return or recovery', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2, freezeDealing, true);
  try {
    for (const page of pages) await ready(page);
    const first = await initialRecipient(pages);
    const observer = pages[(first + 1) % 2]!;
    await observer.locator('.table-field').evaluate((el) => {
      (el as HTMLElement).style.transform = 'translateY(200vh)';
    });
    await expect(observer.locator('.table-field')).not.toBeInViewport();
    await activate(pages[first]!, 'Draw card');
    await expect(observer.getByTestId('deck-count')).toHaveText('35');
    await observer.locator('.table-field').evaluate((el) => {
      (el as HTMLElement).style.removeProperty('transform');
    });
    await ready(observer);
    await expect(observer.getByTestId('table-dealing-card')).toHaveCount(0);
    await observer
      .getByTestId('table-presentation')
      .locator('canvas')
      .evaluate((el) =>
        (el as HTMLCanvasElement)
          .getContext('webgl2')!
          .getExtension('WEBGL_lose_context')!
          .loseContext(),
      );
    await expect(observer.getByTestId('table-render-status')).toContainText('Table unavailable');
    await activate(observer, 'Draw card');
    await expect(observer.getByTestId('deck-count')).toHaveText('34');
    const restore = observer.getByRole('button', { name: 'Restore table graphics', exact: true });
    // An action/state gap may remount graphics itself; otherwise use explicit recovery.
    if (await restore.count()) await activate(observer, 'Restore table graphics');
    await ready(observer);
    await expect(observer.getByTestId('table-dealing-card')).toHaveCount(0);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

for (const [count, width, height] of [
  [4, 1280, 1200],
  [8, 360, 800],
] as const) {
  test(`real ${count}-seat dealing uses a scaled back at ${width}px without changing the local orientation`, async ({
    browser,
    origin,
    wall,
  }) => {
    test.setTimeout(90000);
    const { pages, contexts } = await setup(
      browser,
      origin,
      wall,
      count,
      async (page) => {
        await freezeDealing(page);
        await page.setViewportSize({ width, height });
      },
      true,
    );
    try {
      for (const page of pages) await ready(page);
      const first = await initialRecipient(pages);
      await activate(pages[first]!, 'Draw card');
      const page = pages[0]!;
      await expect(page.getByTestId('deck-count')).toHaveText('35');
      const card = page.getByTestId('table-dealing-card');
      await expect(card).toBeVisible();
      await expect(card).toHaveText('');
      await expect(card).toHaveAttribute('data-seat', String(first + 1));
      await expect(page.getByTestId('table-seat').filter({ hasText: '(you)' })).toHaveAttribute(
        'data-position',
        '0',
      );
      const field = (await page.locator('.table-field').boundingBox())!;
      expect((await card.boundingBox())!.width).toBeLessThan(field.width * 0.08);
      await card.evaluate((el) => {
        el.getAnimations()[0]!.currentTime = 110;
      });
      await page
        .getByTestId('table-presentation')
        .screenshot({ path: test.info().outputPath(`dealing-${count}-${width}.png`) });
      await card.evaluate((el) => el.getAnimations()[0]!.finish());
      await expect(card).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  });
}

test('real final deal still explains the last committed hand draw when the deck mesh disappears', async ({
  browser,
  origin,
  wall,
}) => {
  test.setTimeout(60000);
  const { pages, contexts } = await setup(browser, origin, wall, 2, freezeDealing, true);
  try {
    for (const page of pages) await ready(page);
    const first = await initialRecipient(pages);
    for (let draw = 0; draw < 36; draw++) {
      await activate(pages[(first + draw) % 2]!, 'Draw card');
      for (const page of pages)
        await expect(page.getByTestId('deck-count')).toHaveText(String(35 - draw));
    }
    const actor = (first + 35) % 2;
    for (const page of pages) {
      await expect(page.getByTestId('game-phase')).toHaveText('trump-reveal');
      const card = page.getByTestId('table-dealing-card');
      await expect(card).toBeVisible();
      await expect(card).toHaveAttribute('data-seat', String(actor + 1));
      await expect(card).toHaveAttribute('data-destination', 'hand');
      await expect(card).toHaveText('');
      if (page === pages[actor]) await expectPhysicalHandEndpoint(page, card, true);
      await expect(page.getByTestId('table-deck-source')).toHaveCount(0);
      await card.evaluate((el) => {
        const animation = el.getAnimations()[0]!;
        const rect = el.getBoundingClientRect();
        animation.currentTime = 220;
        const end = el.getBoundingClientRect();
        if (end.left === rect.left && end.top === rect.top)
          throw Error('Final draw has no movement');
        animation.finish();
      });
      await expect(card).toHaveCount(0);
      expect(
        await page
          .getByTestId('table-presentation')
          .evaluate(
            (el) =>
              el
                .getAnimations({ subtree: true })
                .filter(
                  (animation) =>
                    !(
                      (animation.effect as KeyframeEffect | null)?.target as Element | null
                    )?.matches('.table-reveal-card'),
                ).length,
          ),
      ).toBe(0);
      // Draw completion must not clear the independent live disclosure.
      await expect(page.getByTestId('table-reveal-card')).toBeVisible();
    }
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

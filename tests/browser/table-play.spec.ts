import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { test } from './fixtures.ts';
import { expectPhysicalHandEndpoint } from './table-motion-helpers.ts';
import { setupGraphical as setup, deal, roomAction } from './dealing-helpers.ts';
import { installScenario } from './play-fixture.ts';
import { scenario, heart, club } from '../../src/game/testing/scenarios.ts';

async function freeze(page: Page) {
  await page.setViewportSize({ width: 1280, height: 1200 });
  await page.addInitScript(() => {
    const original = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      const animation = Reflect.apply(original, this, args) as Animation;
      if (
        this.classList.contains('table-play-card') ||
        this.classList.contains('table-return-card')
      )
        animation.pause();
      return animation;
    };
  });
}
async function ready(page: Page) {
  await page.getByTestId('table-presentation').scrollIntoViewIfNeeded();
  await expect(page.getByTestId('table-render-status')).toHaveText('Table ready');
  await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
}
async function preference(page: Page, reducedMotion: 'reduce' | 'no-preference') {
  await page.evaluate(() => {
    const state = window as Window & { motionPreferenceChanged?: boolean };
    state.motionPreferenceChanged = false;
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener(
      'change',
      () => {
        state.motionPreferenceChanged = true;
      },
      { once: true },
    );
  });
  await page.emulateMedia({ reducedMotion });
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as Window & { motionPreferenceChanged?: boolean }).motionPreferenceChanged,
      ),
    )
    .toBe(true);
}
async function play(page: Page, label: string) {
  await page
    .getByRole('button', { name: `Play ${label} from table hand`, exact: true })
    .press('Enter');
}

test('projected legal play explains the fresh public face once without moving ownership optimistically or delaying receipts', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2, freeze, true);
  try {
    const fixture = await installScenario(
      pages,
      scenario({
        hands: [
          [heart(6), heart(9)],
          [heart(7), heart(8)],
        ],
      }),
    );
    for (const page of pages) await ready(page);
    await play(pages[0]!, '6 of hearts');
    await expectPhysicalHandEndpoint(pages[0]!, pages[0]!.getByTestId('table-play-card'), false);
    for (const page of pages) {
      const overlay = page.getByTestId('table-play-card');
      await expect(page.getByTestId('public-table')).toContainText('6 of hearts');
      await expect(overlay).toHaveText('6 of hearts');
      await expect(overlay.locator('img')).toHaveAttribute('src', /^data:image\/svg\+xml/);
      await expect
        .poll(() =>
          overlay.locator('img').evaluate((img) => (img as HTMLImageElement).naturalWidth),
        )
        .toBe(240);
      await expect(overlay).toHaveAttribute('aria-hidden', 'true');
      await expect(overlay).toHaveCSS('pointer-events', 'none');
      const timing = await overlay.evaluate((el) => el.getAnimations()[0]!.effect!.getTiming());
      expect(timing.duration).toBe(220);
    }
    await expect(pages[0]!.getByTestId('table-private-hand')).not.toContainText('6 of hearts');
    await expect(pages[1]!.getByTestId('table-private-hand')).not.toContainText('6 of hearts');
    await expect(pages[0]!.getByTestId('move-result')).toContainText('accepted');
    expect(fixture.commands).toEqual([{ type: 'play-card', actor: 0 }]);
    for (const page of pages) {
      await page.getByTestId('table-play-card').evaluate((el) => el.getAnimations()[0]!.finish());
      await expect(page.getByTestId('table-play-card')).toHaveCount(0);
    }
    fixture.refresh();
    for (const page of pages) await expect(page.getByTestId('table-play-card')).toHaveCount(0);
    fixture.refresh(true);
    for (const page of pages) await expect(page.getByTestId('table-play-card')).toHaveCount(0);
    expect(fixture.commands).toHaveLength(1);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('explicit technical-refusal fixture settles only the attempted own slot, never a public or opponent face', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2, freeze, true);
  try {
    const fixture = await installScenario(
      pages,
      scenario({
        hands: [
          [heart(6), heart(9)],
          [heart(7), heart(8)],
        ],
      }),
      { rejectPlays: true },
    );
    for (const page of pages) await ready(page);
    const source = pages[0]!.getByTestId('table-private-hand').locator('.table-hand-card').first();
    await play(pages[0]!, '6 of hearts');
    await expect(pages[0]!.getByTestId('move-result')).toContainText('rejected');
    const overlay = pages[0]!.getByTestId('table-return-card');
    await expect(overlay).toHaveText('6 of hearts');
    await expect(pages[1]!.getByTestId('table-return-card')).toHaveCount(0);
    await expect(pages[1]!.getByTestId('table-presentation')).not.toContainText('6 of hearts');
    await expect(pages[0]!.getByTestId('public-table')).not.toContainText('6 of hearts');
    await expect(source).toContainText('6 of hearts');
    expect(
      await overlay.evaluate((el) => el.getAnimations()[0]!.effect!.getTiming().duration),
    ).toBe(120);
    await overlay.evaluate((el) => {
      el.getAnimations()[0]!.currentTime = 120;
    });
    const a = (await source.boundingBox())!,
      b = (await overlay.boundingBox())!;
    expect(Math.abs(a.x + a.width / 2 - b.x - b.width / 2)).toBeLessThan(1);
    expect(Math.abs(a.y + a.height / 2 - b.y - b.height / 2)).toBeLessThan(1);
    await overlay.evaluate((el) => el.getAnimations()[0]!.finish());
    fixture.refresh();
    await expect(overlay).toHaveCount(0);
    await pages[0]!.getByRole('button', { name: 'Take bottom card', exact: true }).press('Enter');
    await expect(overlay).toHaveCount(0);
    expect(fixture.commands.map((c) => c.type)).toEqual(['play-card', 'take-bottom']);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('local rejection faces cancel on preference, resize, graphics failure and epoch reset, without replaying skipped attempts', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2, freeze, true);
  try {
    const fixture = await installScenario(
      pages,
      scenario({
        hands: [
          [heart(6), heart(9)],
          [heart(7), heart(8)],
        ],
      }),
      { rejectPlays: true },
    );
    const page = pages[0]!;
    await ready(page);
    const overlay = page.getByTestId('table-return-card');
    await play(page, '6 of hearts');
    await expect(overlay).toHaveText('6 of hearts');
    await preference(page, 'reduce');
    await expect(overlay).toHaveCount(0);
    await play(page, '9 of hearts');
    await expect(page.getByTestId('move-result')).toContainText('rejected');
    await expect(overlay).toHaveCount(0);
    await preference(page, 'no-preference');
    await expect(overlay).toHaveCount(0);
    await play(page, '6 of hearts');
    await expect(overlay).toBeVisible();
    await page.setViewportSize({ width: 1250, height: 1100 });
    await expect(overlay).toHaveCount(0);
    await ready(page);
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
    await page.getByRole('button', { name: 'Play 9 of hearts', exact: true }).press('Enter');
    await expect(page.getByTestId('move-result')).toContainText('rejected');
    await page.getByRole('button', { name: 'Restore table graphics', exact: true }).click();
    await ready(page);
    await expect(overlay).toHaveCount(0);
    // Settling is deliberately skipped for an original slot outside the viewport.
    await page.getByTestId('table-private-hand').scrollIntoViewIfNeeded();
    await expect(page.locator('.table-field')).toBeInViewport();
    await play(page, '6 of hearts');
    await expect(overlay).toBeVisible();
    fixture.refresh(true);
    await expect(overlay).toHaveCount(0);
    await expect(pages[1]!.getByTestId('table-presentation')).not.toContainText('6 of hearts');
    expect(fixture.commands.map((c) => c.type)).toEqual(Array(5).fill('play-card'));
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('projected play faces survive an atomic discard only as fresh feedback, then cancel on epoch reset and procedure suspension', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2, freeze, true);
  try {
    const fixture = await installScenario(
      pages,
      scenario({
        hands: [
          [heart(6), heart(9)],
          [heart(7), heart(8)],
        ],
      }),
    );
    for (const page of pages) await ready(page);
    await play(pages[0]!, '6 of hearts');
    for (const page of pages)
      await expect(page.getByTestId('table-play-card')).toHaveText('6 of hearts');
    await play(pages[1]!, '7 of hearts');
    for (const page of pages) {
      await expect(page.getByTestId('public-table').getByRole('listitem')).toHaveCount(0);
      await expect(page.getByTestId('table-play-card')).toHaveText('7 of hearts');
    }
    fixture.refresh(true);
    for (const page of pages) await expect(page.getByTestId('table-play-card')).toHaveCount(0);
    expect(fixture.commands).toEqual([
      { type: 'play-card', actor: 0 },
      { type: 'play-card', actor: 1 },
    ]);
    await installScenario(
      pages,
      scenario({
        hands: [
          [heart(9), heart(10)],
          [club(6), club(7)],
        ],
      }),
    );
    for (const page of pages) await ready(page);
    await play(pages[0]!, '9 of hearts');
    for (const page of pages)
      await expect(page.getByTestId('table-play-card')).toHaveText('9 of hearts');
    await play(pages[1]!, '6 of clubs');
    await expect(pages[1]!.getByTestId('penalty-recipient')).toContainText('Reason: invalid beat.');
    for (const page of pages) {
      await expect(page.getByTestId('table-play-card')).toHaveCount(0);
      await expect(page.getByTestId('table-return-card')).toHaveCount(0);
    }
    await expect(pages[0]!.getByTestId('table-presentation')).not.toContainText('6 of clubs');
    await expect(pages[1]!.getByTestId('table-private-hand')).toContainText('6 of clubs');
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

for (const [count, width, height] of [
  [4, 1280, 1600],
  [8, 360, 800],
] as const) {
  test(`projected ${count}-seat play face stays within its scaled card at ${width}px`, async ({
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
        await freeze(page);
        await page.setViewportSize({ width, height });
      },
      true,
    );
    try {
      const ranks = [6, 7, 8, 9, 10, 11, 12, 13] as const;
      await installScenario(
        pages,
        scenario({
          hands: ranks.slice(0, count).map((rank) => [heart(rank), club(rank)]),
          table: [heart(14)],
          turn: 0,
        }),
      );
      const page = pages[0]!;
      await ready(page);
      await play(page, '6 of hearts');
      const overlay = page.getByTestId('table-play-card');
      await expect(overlay).toHaveText('6 of hearts');
      expect(
        await overlay.evaluate(
          (el) => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth,
        ),
      ).toBe(true);
      const poseProbe = await overlay.evaluate(async (el) => {
        const animation = el.getAnimations()[0]!;
        await animation.ready;
        animation.currentTime = 219;
        return {
          playState: animation.playState,
          currentTime: animation.currentTime,
          keyframes: (animation.effect as KeyframeEffect)
            .getKeyframes()
            .map(({ transform, offset }) => ({ transform, offset })),
          transform: getComputedStyle(el).transform,
        };
      });
      // Numeric pose evidence survives whole-test teardown if this gate stalls.
      console.log(
        'Public play pose probe:',
        JSON.stringify({
          ...poseProbe,
          table: await page.getByTestId('public-table').innerText(),
          observations: await page.getByTestId('play-observations').innerText(),
        }),
      );
      await expect
        .poll(
          () =>
            overlay.evaluate((el) => {
              const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform);
              return Math.abs(matrix.b) + Math.abs(matrix.c);
            }),
          { message: 'Committed play ends at the rotated public-card pose' },
        )
        .toBeGreaterThan(0.02);
      await overlay.evaluate((el) => {
        el.getAnimations()[0]!.currentTime = 110;
      });
      await expect(overlay).toBeVisible();
      await page
        .getByTestId('table-presentation')
        .screenshot({ path: test.info().outputPath(`play-${count}-${width}.png`) });
      await expect(overlay).toBeVisible();
      await page.setViewportSize({ width: width + 10, height });
      await expect(overlay).toHaveCount(0);
      await ready(page);
      await expect(overlay).toHaveCount(0);
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  });
}

test('real HTTPS/PostgreSQL play animates its authorized public face once, with native input and receipt independent of motion', async ({
  browser,
  origin,
  wall,
}, info) => {
  test.setTimeout(90000);
  const sent: string[] = [];
  const { pages, contexts } = await setup(
    browser,
    origin,
    wall,
    2,
    async (page) => {
      await freeze(page);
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
    const { leader } = await deal(pages);
    for (const page of pages)
      await expect(page.getByTestId('game-phase')).toHaveText('between-rounds', { timeout: 15000 });
    for (const page of pages) await ready(page);
    const actor = pages[leader]!;
    const source = actor.getByRole('button', { name: /from table hand$/ }).first();
    const label = (await source.innerText()).replace(/^Play /, '');
    await source.press('Enter');
    for (const page of pages) {
      await expect(page.getByTestId('public-table')).toContainText(label);
      await expect(page.getByTestId('table-play-card')).toHaveText(label);
    }
    await expect(actor.getByTestId('move-result')).toContainText('accepted');
    await expect(actor.getByRole('button', { name: /from table hand$/ }).first()).toBeEnabled();
    expect(sent.filter((type) => type === 'play-card')).toHaveLength(1);
    await roomAction(actor, 'Resync game');
    await expect(actor.getByTestId('table-play-card')).toHaveCount(0);
    await expect(actor.getByTestId('game-phase')).toHaveText('round');
    await expect(actor.getByTestId('public-table')).toContainText(label);
    expect(sent.filter((type) => type === 'play-card')).toHaveLength(1);
    await actor.screenshot({ path: info.outputPath('real-public-play.png') });
    for (const viewport of [
      { width: 1280, height: 1000 },
      { width: 360, height: 800 },
    ]) {
      await actor.setViewportSize(viewport);
      await expect(actor.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
      await actor.screenshot({ path: info.outputPath(`real-wood-${viewport.width}.png`) });
    }
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

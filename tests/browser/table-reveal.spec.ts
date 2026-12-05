import { expect } from '@playwright/test';
import { test } from './fixtures.ts';
import { setupGraphical as setup, deal, roomAction, graphicalControls } from './dealing-helpers.ts';
import { installScenario } from './play-fixture.ts';
import { decide, applyAction } from '../../src/game/engine.ts';
import { id } from '../../src/game/ids.ts';
import { step } from '../../src/game/testing/scenarios.ts';

function revealedGame() {
  const seatIds = [id('seat', 'seat-0'), id('seat', 'seat-1')];
  const start = decide(
    null,
    {
      type: 'start-game',
      id: id('command', 'start'),
      gameId: id('game', 'reveal'),
      ownerId: seatIds[0]!,
      seatIds,
      cardIds: Array.from({ length: 36 }, (_, i) => id('card', `card-${i}`)),
    },
    { nowMs: 1000, randomInt: (upper) => upper - 1 },
  );
  if (start.type !== 'accepted') throw Error('Invalid reveal fixture');
  let state = applyAction(null, start.action);
  for (let i = 0; i < 36; i++) {
    if (state.phase.type !== 'dealing') throw Error('Dealing ended early');
    state = step(state, {
      type: 'draw-card',
      id: id('command', `draw-${i}`),
      actorId: state.phase.nextSeatId,
    });
  }
  if (state.phase.type !== 'trump-reveal') throw Error('Missing reveal');
  return { state, phase: state.phase };
}

for (const count of [2, 4, 8]) {
  test(`real ${count}-seat final deal presents one readable central face to every seat without extending disclosure`, async ({
    browser,
    origin,
    wall,
  }, info) => {
    test.setTimeout(120000);
    const { pages, contexts } = await setup(browser, origin, wall, count);
    try {
      await deal(pages);
      let label = '';
      for (const page of pages) {
        const text = page.getByTestId('final-reveal');
        await expect(text).toBeVisible();
        const current = (await text.innerText()).match(/^Final card: (.+)\. Remember/)![1]!;
        if (label) expect(current).toBe(label);
        label = current;
        const face = page.getByTestId('table-reveal-card');
        await expect(face).toHaveText(label);
        await expect(face).toHaveAttribute('aria-hidden', 'true');
        await expect(face.locator('img')).toBeVisible();
      }
      const page = pages[0]!;
      const face = page.getByTestId('table-reveal-card');
      for (const viewport of [
        { width: 1280, height: 1000 },
        { width: 360, height: 800 },
      ]) {
        await page.setViewportSize(viewport);
        await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
        await expect(face).toBeVisible();
        // ResizeObserver cancels the old projection before painting the new one.
        // Sample one settled pose, not a disappearing old node between awaits.
        await expect(async () => {
          const bounds = await face.boundingBox();
          const canvas = (await page.locator('.table-field canvas').boundingBox())!;
          expect(bounds).not.toBeNull();
          expect(bounds!.width).toBeGreaterThanOrEqual(130);
          expect(bounds!.height).toBeGreaterThanOrEqual(180);
          expect(
            Math.abs(bounds!.x + bounds!.width / 2 - canvas.x - canvas.width / 2),
          ).toBeLessThan(3);
          // The fixed camera aims slightly below the tabletop origin.
          expect(
            Math.abs(bounds!.y + bounds!.height / 2 - canvas.y - canvas.height / 2),
          ).toBeLessThan(canvas.height * 0.1);
        }).toPass({ intervals: [50, 100, 250], timeout: 2000 });
        await page.screenshot({
          path: info.outputPath(`real-reveal-${count}-${viewport.width}.png`),
        });
      }
      if (count === 2) {
        await roomAction(page, 'Disconnect game');
        await expect(face).toHaveCount(0);
        await expect(pages[1]!.getByTestId('game-paused')).toHaveText('Paused');
        await expect(pages[1]!.getByTestId('table-reveal-card')).toHaveCount(0);
        await page.getByRole('button', { name: 'Connect game', exact: true }).click();
        for (const participant of pages) {
          await expect(participant.getByTestId('game-paused')).toHaveText('Running');
          await expect(participant.getByTestId('table-reveal-card')).toHaveText(label);
        }
      }
      for (const participant of pages) {
        // Browser removal does not issue an authoritative timer command.
        await participant.clock.fastForward(10001);
        await expect(participant.getByTestId('final-reveal')).toHaveCount(0);
        await expect(participant.getByTestId('table-reveal-card')).toHaveCount(0);
      }
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  });
}

test('projected reveal duplicates, epoch resets, suspension and expiry cancel faces even during dismissal', async ({
  browser,
  origin,
  wall,
}) => {
  test.setTimeout(90000);
  const { pages, contexts } = await setup(browser, origin, wall, 2);
  try {
    const { state, phase } = revealedGame();
    const fixture = await installScenario(pages, state);
    const page = pages[0]!;
    const face = page.getByTestId('table-reveal-card');
    await expect(face).toBeVisible();
    const original = await face.elementHandle();
    fixture.refresh();
    await expect(face).toBeVisible();
    expect(await original!.evaluate((el) => el.isConnected)).toBe(true);
    // A state-only baseline does not replay entry; its initial opacity is one.
    expect(
      await face.evaluate(
        (el) => (el.getAnimations()[0]!.effect as KeyframeEffect).getKeyframes()[0]!.opacity,
      ),
    ).toBe('1');
    fixture.refresh(true);
    await expect.poll(() => original!.evaluate((el) => el.isConnected)).toBe(false);
    expect(await original!.evaluate((el) => el.textContent)).toBe('');
    await expect(face).toBeVisible();
    await face.evaluate((el) => {
      const animation = el.getAnimations()[0]!;
      animation.pause();
      animation.currentTime = Number(animation.effect!.getTiming().duration) - 80;
    });
    const retiring = await face.elementHandle();
    fixture.replaceState({
      ...state,
      clock: { type: 'suspended', timerIds: [phase.timer.id] },
      phase: { ...phase, timer: { ...phase.timer, remainingMs: 600, startedAtMs: null } },
    });
    for (const participant of pages) {
      await expect(participant.getByTestId('table-reveal-card')).toHaveCount(0);
      await expect(participant.getByTestId('final-reveal')).toHaveCount(0);
    }
    expect(await retiring!.evaluate((el) => el.textContent)).toBe('');
    fixture.replaceState({
      ...state,
      phase: { ...phase, timer: { ...phase.timer, remainingMs: 600 } },
    });
    await expect(face).toBeVisible();
    await face.evaluate((el) => {
      const animation = el.getAnimations()[0]!;
      if (Number(animation.effect!.getTiming().duration) > 600)
        throw Error('Resume extended disclosure');
      animation.pause(); // Authority must clear a face even when animation cannot finish.
      animation.currentTime = 0;
    });
    await page.clock.fastForward(601);
    await expect(face).toHaveCount(0);
    fixture.refresh();
    await expect(face).toHaveCount(0); // Same running timer cannot resurrect after expiry.
    expect(fixture.commands).toHaveLength(0);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('projected reveal stays static with reduced motion or missing animation API, and art failure retains text', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2, async (page) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      Object.defineProperty(HTMLImageElement.prototype, 'src', {
        configurable: true,
        set() {
          queueMicrotask(() => this.dispatchEvent(new Event('error')));
        },
        get() {
          return '';
        },
      });
    });
  });
  try {
    const { state } = revealedGame();
    const fixture = await installScenario(pages, state);
    const page = pages[0]!;
    const face = page.getByTestId('table-reveal-card');
    await expect(face).toBeVisible();
    await expect(face).toHaveText(/of (hearts|diamonds|clubs|spades)/);
    expect(await face.evaluate((el) => el.getAnimations().length)).toBe(0);
    await expect(face.locator('img')).toHaveCSS('opacity', '0');
    // A normal-motion API-less browser also retains the static authorized face.
    await pages[1]!.evaluate(() =>
      Object.defineProperty(Element.prototype, 'animate', { value: undefined }),
    );
    await pages[1]!.emulateMedia({ reducedMotion: 'reduce' });
    await expect(pages[1]!.getByTestId('table-reveal-card')).toBeVisible();
    await pages[1]!.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(pages[1]!.getByTestId('table-reveal-card')).toBeVisible();
    // Media-query changes reconcile asynchronously; don't sample the old card.
    await expect
      .poll(() =>
        pages[1]!.getByTestId('table-reveal-card').evaluate((el) => el.getAnimations().length),
      )
      .toBe(0);
    await page.clock.fastForward(10001);
    await expect(face).toHaveCount(0);
    expect(fixture.commands).toHaveLength(0);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('projected reveal survives non-layout resize and hidden return but clears on graphics loss and expired resync', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2);
  try {
    const { state, phase } = revealedGame();
    const fixture = await installScenario(pages, state);
    const page = pages[0]!;
    const face = page.getByTestId('table-reveal-card');
    await expect(face).toBeVisible();
    await page.evaluate(() => window.dispatchEvent(new Event('resize')));
    await expect(face).toBeVisible();
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect(face).toHaveCount(0);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: false });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect(face).toBeVisible();
    expect(
      await face.evaluate(
        (el) => (el.getAnimations()[0]!.effect as KeyframeEffect).getKeyframes()[0]!.opacity,
      ),
    ).toBe('1');
    await page
      .locator('.table-field canvas')
      .evaluate((canvas) =>
        (canvas as HTMLCanvasElement)
          .getContext('webgl2')!
          .getExtension('WEBGL_lose_context')!
          .loseContext(),
      );
    await expect(face).toHaveCount(0);
    await expect(page.getByTestId('final-reveal')).toBeVisible();
    await page.getByRole('button', { name: 'Restore table graphics', exact: true }).click();
    await graphicalControls(page);
    await expect(face).toBeVisible();
    const expired = step(
      state,
      { type: 'expire-reveal', id: id('command', 'expire'), timerId: phase.timer.id },
      11000,
    );
    fixture.replaceState(expired);
    await expect(face).toHaveCount(0);
    fixture.refresh(true);
    await expect(face).toHaveCount(0);
    expect(fixture.commands).toHaveLength(0);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

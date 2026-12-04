import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { test } from './fixtures.ts';
import {
  setupGraphical as setup,
  deal,
  nativeControls,
  graphicalControls,
  roomAction,
} from './dealing-helpers.ts';
import { installScenario } from './play-fixture.ts';
import { discardPileBounds } from './table-public-helpers.ts';
import { scenario, heart, club } from '../../src/game/testing/scenarios.ts';

async function freeze(page: Page) {
  await page.setViewportSize({ width: 1280, height: 1600 });
  await page.addInitScript(() => {
    const original = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      const animation = Reflect.apply(original, this, args) as Animation;
      if (
        this.classList.contains('table-discard-card') ||
        this.classList.contains('table-play-card')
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
function face(label: string) {
  const match = /(6|7|8|9|10|Jack|Queen|King|Ace) of (clubs|diamonds|hearts|spades)/.exec(label);
  if (!match) throw Error('Missing authorized visible face');
  return {
    rank:
      Number(match[1]) ||
      ({ Jack: 11, Queen: 12, King: 13, Ace: 14 } as Record<string, number>)[match[1]!]!,
    suit: match[2]!,
  };
}
async function play(page: Page, label: string) {
  await page
    .getByRole('button', { name: `Play ${label} from table hand`, exact: true })
    .press('Enter');
}

test('projected discard is one back-only committed stack cue alongside the fresh played face, never delaying input or replaying', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2, freeze, true);
  try {
    const fixture = await installScenario(
      pages,
      scenario({ hands: [[heart(9)], [heart(7), heart(8)]], table: [heart(6)], turn: 1 }),
    );
    for (const page of pages) await ready(page);
    await play(pages[1]!, '7 of hearts');
    for (const page of pages) {
      const overlay = page.getByTestId('table-discard-card');
      await expect(overlay).toBeEmpty();
      await expect(overlay).toHaveAttribute('data-count', '2');
      await expect(overlay).toHaveAttribute('data-face', 'back');
      await expect(overlay).not.toHaveAttribute('data-suit');
      await expect(overlay).toHaveAttribute('aria-hidden', 'true');
      await expect(overlay).toHaveCSS('pointer-events', 'none');
      expect(
        await overlay.evaluate((el) => el.getAnimations()[0]!.effect!.getTiming().duration),
      ).toBe(180);
      await expect(page.getByTestId('public-table').getByRole('listitem')).toHaveCount(0);
      await expect(page.getByTestId('table-zones')).toContainText('discard: 34');
      await expect(page.getByTestId('table-play-card')).toHaveText('7 of hearts');
    }
    await expect(pages[1]!.getByTestId('move-result')).toContainText('accepted');
    await expect(
      pages[1]!.getByRole('button', { name: 'Play 8 of hearts from table hand', exact: true }),
    ).toBeEnabled();
    expect(fixture.commands).toEqual([{ type: 'play-card', actor: 1 }]);
    for (const page of pages) {
      await page
        .getByTestId('table-discard-card')
        .evaluate((el) => el.getAnimations()[0]!.finish());
      await expect(page.getByTestId('table-play-card')).toBeVisible();
      await page.getByTestId('table-play-card').evaluate((el) => el.getAnimations()[0]!.finish());
      await expect(page.getByTestId('table-discard-card')).toHaveCount(0);
    }
    fixture.refresh();
    fixture.refresh(true);
    for (const page of pages) await expect(page.getByTestId('table-discard-card')).toHaveCount(0);
    expect(fixture.commands).toHaveLength(1);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('projected pickup-empty boundary never becomes discard motion, including automatic pickup chains', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 4, freeze, true);
  try {
    const fixture = await installScenario(
      pages,
      scenario({ hands: [[], [], [club(7)], [heart(8), club(6)]], table: [heart(6)], turn: 3 }),
    );
    for (const page of pages) await ready(page);
    await play(pages[3]!, '8 of hearts');
    for (const page of pages) {
      await expect(page.getByTestId('game-phase')).toHaveText('between-rounds');
      await expect(page.getByTestId('public-table').getByRole('listitem')).toHaveCount(0);
      await expect(page.getByTestId('table-zones')).toContainText('discard: 32');
      await expect(page.getByTestId('table-discard-card')).toHaveCount(0);
    }
    fixture.refresh(true);
    for (const page of pages) await expect(page.getByTestId('table-discard-card')).toHaveCount(0);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

for (const [count, width, height] of [
  [4, 1280, 1600],
  [8, 360, 800],
] as const) {
  test(`projected ${count}-seat discard retains fixed N through exits and a back-only path at ${width}px`, async ({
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
      const fixture = await installScenario(
        pages,
        scenario({
          hands: ranks
            .slice(0, count)
            .map((rank, index) =>
              index === 0 ? [] : index === count - 1 ? [heart(rank)] : [club(rank)],
            ),
          table: ranks.slice(0, count - 1).map(heart),
          turn: count - 1,
        }),
      );
      for (const page of pages) await ready(page);
      const actor = pages[count - 1]!;
      const name = count === 4 ? '9 of hearts' : 'King of hearts';
      await play(actor, name);
      for (const page of pages) {
        await expect(page.getByTestId('table-discard-card')).toHaveAttribute(
          'data-count',
          String(count),
        );
        await expect(page.getByTestId('table-discard-card')).toHaveAttribute('data-face', 'back');
      }
      const page = pages[0]!;
      const overlay = page.getByTestId('table-discard-card');
      const field = (await page.locator('.table-field').boundingBox())!;
      const from = (await overlay.boundingBox())!;
      expect(Math.abs(from.x + from.width / 2 - field.x - field.width / 2)).toBeLessThan(1);
      expect(from.width).toBeGreaterThanOrEqual(70);
      const discard = await discardPileBounds(page);
      await overlay.evaluate((el) => {
        el.getAnimations()[0]!.currentTime = 180;
      });
      const to = (await overlay.boundingBox())!;
      // Destination is the actual closed pile, not a multiple of the now
      // enlarged public-face width. Its own hidden backs stay standard-sized.
      expect(Math.abs(to.x + to.width / 2 - discard.x - discard.width / 2)).toBeLessThan(2);
      expect(Math.abs(to.y + to.height / 2 - discard.y - discard.height / 2)).toBeLessThan(2);
      await overlay.evaluate((el) => {
        el.getAnimations()[0]!.currentTime = 90;
      });
      await expect(overlay).toBeVisible();
      await page
        .getByTestId('table-presentation')
        .screenshot({ path: test.info().outputPath(`discard-${count}-${width}.png`) });
      await expect(overlay).toBeVisible();
      await page.setViewportSize({ width: width + 10, height });
      await expect(overlay).toHaveCount(0);
      fixture.refresh(true);
      for (const page of pages) await expect(page.getByTestId('table-discard-card')).toHaveCount(0);
      expect(fixture.commands).toEqual([{ type: 'play-card', actor: count - 1 }]);
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  });
}

test('real HTTPS/PostgreSQL native play reaches a committed discard with immediate input and state-only resync without replay', async ({
  browser,
  origin,
  wall,
}) => {
  test.setTimeout(120000);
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
    // Localize a stalled pointer/navigation action before whole-test teardown
    // erases its call log; production and assertion deadlines stay unchanged.
    for (const page of pages) page.setDefaultTimeout(10000);
    await deal(pages);
    const revealed = face(await pages[0]!.getByTestId('final-reveal').innerText());
    const trump = revealed.suit === 'spades' ? null : revealed.suit;
    for (const page of pages)
      await expect(page.getByTestId('game-phase')).toHaveText('between-rounds', { timeout: 15000 });
    for (const page of pages) await ready(page);
    let completed = false;
    const expected: string[] = [];
    // Decisions use only the acting seat's own DOM, public top/turn and remembered
    // authorized reveal. No engine, authority fixture or cross-seat hand solver.
    for (let step = 0; step < 40; step++) {
      await nativeControls(pages[0]!);
      const phase = await pages[0]!.getByTestId('game-phase').innerText();
      const context = await pages[0]!
        .getByTestId(phase === 'round' ? 'round-context' : 'round-leader')
        .innerText();
      const index = Number(/(?:turn:|Next lead:) Seat (\d+)/.exec(context)?.[1]) - 1;
      await graphicalControls(pages[0]!);
      const actor = pages[index]!;
      await nativeControls(actor);
      const labels = await actor.getByTestId('own-hand').getByRole('button').allTextContents();
      const table = await actor.getByTestId('public-table').getByRole('listitem').allTextContents();
      const top = table.length ? face(table.at(-1)!) : null;
      const choice = top
        ? labels.find((label) => {
            const card = face(label);
            return card.suit === top.suit
              ? card.rank > top.rank || (top.rank === 14 && card.rank === 6)
              : top.suit !== 'spades' && card.suit === trump;
          })
        : [...labels].sort((a, b) => face(a).rank - face(b).rank)[0];
      const name = choice
        ? `${choice} from table hand`
        : labels.length
          ? 'Take bottom card'
          : 'Use closed stump 1';
      expected.push(choice ? 'play-card' : labels.length ? 'take-bottom' : 'open-stump');
      const version = Number(await actor.getByTestId('game-version').innerText());
      wall.now += 1001; // Existing rate-policy clock, never gameplay deadlines.
      await graphicalControls(actor);
      await ready(actor);
      await actor.getByRole('button', { name, exact: true }).click();
      await expect
        .poll(
          () => sent.filter((type) => ['play-card', 'take-bottom', 'open-stump'].includes(type)),
          'each deliberate move must reach the existing transport exactly once',
        )
        .toEqual(expected);
      await expect
        .poll(async () => Number(await actor.getByTestId('game-version').innerText()))
        .toBeGreaterThan(version);
      const next = await actor.getByTestId('game-version').innerText();
      for (const page of pages) await expect(page.getByTestId('game-version')).toHaveText(next);
      await expect(actor.getByTestId('move-result')).toHaveText('Move accepted.');
      if (choice && top) {
        for (const page of pages) {
          await expect(page.getByTestId('table-discard-card')).toHaveAttribute('data-count', '2');
          await expect(page.getByTestId('table-discard-card')).toHaveAttribute('data-face', 'back');
          await expect(page.getByTestId('public-table').getByRole('listitem')).toHaveCount(0);
        }
        await expect(
          actor.getByRole('button', { name: 'Take bottom card', exact: true }),
        ).toBeEnabled();
        completed = true;
        break;
      }
    }
    expect(completed, 'finite native command budget must reach a real discard').toBe(true);
    expect(
      sent.filter((type) => ['play-card', 'take-bottom', 'open-stump'].includes(type)),
    ).toEqual(expected);
    await roomAction(pages[0]!, 'Resync game');
    await expect(pages[0]!.getByTestId('table-discard-card')).toHaveCount(0);
    await expect(pages[0]!.getByTestId('game-phase')).toHaveText('between-rounds');
    expect(
      sent.filter((type) => ['play-card', 'take-bottom', 'open-stump'].includes(type)),
    ).toEqual(expected);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('projected final discard survives match completion only as a fresh cue and clears on reduced motion and graphics recovery', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2, freeze, true);
  try {
    await installScenario(pages, scenario({ hands: [[], [heart(7)]], table: [heart(6)], turn: 1 }));
    for (const page of pages) await ready(page);
    await play(pages[1]!, '7 of hearts');
    for (const page of pages) {
      await expect(page.getByTestId('game-phase')).toHaveText('finished');
      await expect(page.getByTestId('table-discard-card')).toHaveAttribute('data-count', '2');
    }
    await pages[0]!.emulateMedia({ reducedMotion: 'reduce' });
    await expect(pages[0]!.getByTestId('table-discard-card')).toHaveCount(0);
    await pages[0]!.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(pages[0]!.getByTestId('table-discard-card')).toHaveCount(0);
    await pages[1]!
      .locator('.table-field canvas')
      .evaluate((el) =>
        (el as HTMLCanvasElement)
          .getContext('webgl2')!
          .getExtension('WEBGL_lose_context')!
          .loseContext(),
      );
    await expect(pages[1]!.getByTestId('table-render-status')).toContainText('Table unavailable');
    await expect(pages[1]!.getByTestId('table-discard-card')).toHaveCount(0);
    await pages[1]!.getByRole('button', { name: 'Restore table graphics', exact: true }).click();
    await ready(pages[1]!);
    await expect(pages[1]!.getByTestId('table-discard-card')).toHaveCount(0);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

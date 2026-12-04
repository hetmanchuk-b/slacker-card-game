import { expect } from '@playwright/test';
import { test } from './fixtures.ts';
import { setupGraphical, deal } from './dealing-helpers.ts';
import { installScenario } from './play-fixture.ts';
import {
  scenario,
  step,
  cardId,
  seat,
  heart,
  club,
  spade,
} from '../../src/game/testing/scenarios.ts';
import { id } from '../../src/game/ids.ts';
import type { StateMessage } from '../../src/protocol/contracts.ts';

function penalty(restricted = false, count = 4) {
  const state = scenario({
    hands: restricted
      ? [[heart(6), club(6)], [heart(7)], [], [heart(9), club(9)]]
      : ([6, 7, 8, 9, 10, 11, 12, 13] as const)
          .slice(0, count)
          .map((rank) => [heart(rank), club(rank)]),
    stumps: restricted ? [[spade(6)], [spade(7)], [spade(8)]] : [[spade(6)]],
  });
  return step(state, {
    type: 'open-stump',
    id: id('command', 'peek'),
    actorId: seat(0),
    cardId: cardId(state, spade(6)),
  });
}

for (const width of [1440, 360]) {
  test(`graphical penalty hand click reserves once without play or early transfer at ${width}px`, async ({
    browser,
    origin,
    wall,
  }, info) => {
    const { pages, contexts } = await setupGraphical(
      browser,
      origin,
      wall,
      4,
      async (page) => {
        await page.setViewportSize({ width, height: 900 });
      },
      true,
    );
    try {
      const fixture = await installScenario(pages, penalty(), {
        playerNames: ['Alex <host>', 'Blair', 'Casey', 'Devon'],
      });
      const donor = pages[1]!;
      const prompt = donor.getByTestId('penalty-prompt');
      await expect(prompt).toBeVisible();
      await expect(prompt.getByTestId('penalty-recipient')).toContainText('Seat 1 — Alex <host>');
      await expect(prompt).toContainText('Click a card in your hand');
      await expect(prompt).toContainText('undesirable');
      await expect(prompt.getByRole('button', { name: 'Reject', exact: true })).toBeEnabled();
      await expect(prompt.getByTestId('procedure-time')).toHaveCount(1);
      await expect(prompt.getByTestId('procedure-time')).toContainText(/: (?:5\d|60)s/);
      await expect(prompt.locator('host')).toHaveCount(0);
      expect(await prompt.locator('dialog, [aria-modal="true"]').count()).toBe(0);
      const shellBox = (await donor.getByTestId('game-shell').boundingBox())!;
      const promptBox = (await prompt.boundingBox())!;
      expect(
        Math.abs(promptBox.x + promptBox.width / 2 - shellBox.x - shellBox.width / 2),
      ).toBeLessThan(2);
      await expect(pages[0]!.getByTestId('penalty-prompt')).not.toContainText(
        'Click a card in your hand',
      );
      const contrast = await prompt.locator('.quiet').evaluate((node) => {
        const luminance = (color: string) => {
          const [r, g, b] = color
            .match(/[\d.]+/g)!
            .map(Number)
            .slice(0, 3)
            .map((channel) => {
              const value = channel / 255;
              return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
            });
          return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
        };
        const foreground = luminance(getComputedStyle(node).color);
        const background = luminance(
          getComputedStyle(node.closest('.penalty-prompt')!).backgroundColor,
        );
        return (
          (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05)
        );
      });
      expect(contrast).toBeGreaterThanOrEqual(4.5);
      await expect(donor.getByTestId('game-shell')).toHaveAttribute('data-penalty', 'true');
      const card = donor.getByRole('button', {
        name: 'Contribute 7 of hearts from table hand',
        exact: true,
      });
      await expect(card).toBeEnabled();
      const baseline = fixture.packets[1]!.at(-1) as StateMessage;
      expect(baseline.view.procedure!.timer.remainingMs).toBe(60000);
      const handle = baseline.view.state!.own!.hand[0]!.id;
      const box = (await card.boundingBox())!;
      const notice = (await prompt.boundingBox())!;
      expect(
        notice.x + notice.width <= box.x ||
          box.x + box.width <= notice.x ||
          notice.y + notice.height <= box.y ||
          box.y + box.height <= notice.y,
      ).toBe(true);
      await donor.screenshot({ path: info.outputPath(`penalty-hand-${width}.png`) });
      if (width === 360) {
        const cdp = await donor.context().newCDPSession(donor);
        const touch = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touch] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await cdp.detach();
      } else await card.click();
      await expect(donor.getByTestId('own-reservation')).toContainText('7 of hearts');
      await expect(prompt).not.toContainText('Click a card in your hand');
      expect(fixture.intents).toEqual([
        {
          type: 'penalty-response',
          gameId: baseline.view.head.gameId,
          branchId: baseline.view.head.branchId,
          procedureId: baseline.view.procedure!.timer.id,
          cardId: handle,
        },
      ]);
      await expect(donor.getByTestId('table-private-hand').getByRole('button')).toHaveCount(2);
      await expect(card).toBeDisabled();
      await card.press('Enter');
      expect(fixture.intents).toHaveLength(1);
      await expect(pages[0]!.getByTestId('table-private-hand')).not.toContainText('7 of hearts');
      await expect(pages[2]!.getByTestId('table-presentation')).not.toContainText('7 of hearts');
      for (const page of pages)
        await expect(page.getByTestId('table-transfer-card')).toHaveCount(0);
      for (const page of [pages[2]!, pages[3]!]) {
        await page.getByRole('button', { name: 'Reject', exact: true }).click();
        await expect(page.getByRole('button', { name: 'Reject', exact: true })).toHaveCount(0);
      }
      for (const page of pages) {
        await expect(page.getByTestId('penalty-prompt')).toHaveCount(0);
        await expect(page.getByTestId('game-shell')).toHaveAttribute('data-penalty', 'false');
      }
      await expect(pages[0]!.getByTestId('table-private-hand')).toContainText('7 of hearts');
      await expect(donor.getByTestId('table-private-hand')).not.toContainText('7 of hearts');
      for (const response of fixture.intents.slice(1))
        expect(response).toMatchObject({ type: 'penalty-response', cardId: null });
      expect(fixture.commands.map((command) => command.type)).toEqual([
        'penalty-response',
        'penalty-response',
        'penalty-response',
      ]);
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  });
}

for (const count of [2, 8]) {
  test(`centered ${count}-seat penalty wraps a full name and Reject sends one private refusal`, async ({
    browser,
    origin,
    wall,
  }, info) => {
    const { pages, contexts } = await setupGraphical(
      browser,
      origin,
      wall,
      count,
      async (page) => {
        await page.setViewportSize({ width: count === 2 ? 1440 : 360, height: 900 });
      },
      true,
    );
    try {
      const name = 'N'.repeat(32);
      const fixture = await installScenario(pages, penalty(false, count), {
        playerNames: [name, ...Array.from({ length: count - 1 }, (_, i) => `Donor ${i + 1}`)],
      });
      const donor = pages[1]!;
      const prompt = donor.getByTestId('penalty-prompt');
      await expect(prompt.getByTestId('penalty-recipient')).toContainText(`Seat 1 — ${name}`);
      expect(await prompt.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
      const recipient = pages[0]!.getByTestId('penalty-prompt');
      await expect(recipient).toContainText('Waiting for other participants to respond');
      await expect(recipient.getByRole('button', { name: 'Reject', exact: true })).toHaveCount(0);
      const reject = prompt.getByRole('button', { name: 'Reject', exact: true });
      await reject.focus();
      await expect(reject).toBeFocused();
      await expect(reject).toBeInViewport({ ratio: 1 });
      await donor.screenshot({ path: info.outputPath(`penalty-name-${count}.png`) });
      await reject.press('Enter');
      await expect.poll(() => fixture.intents.length).toBe(1);
      expect(fixture.intents[0]).toMatchObject({ type: 'penalty-response', cardId: null });
      if (count === 2) await expect(prompt).toHaveCount(0);
      else {
        await expect(prompt).toContainText('Your refusal is confirmed');
        await expect(prompt).toContainText('Your response is recorded');
        await expect(prompt.getByRole('button', { name: 'Reject', exact: true })).toHaveCount(0);
        await expect(recipient).not.toContainText('Your refusal is confirmed');
      }
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  });
}

test('penalty hand restrictions, held reset/pause and local expiry never send a play or settle the procedure', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setupGraphical(browser, origin, wall, 4);
  try {
    let state = penalty(true);
    const fixture = await installScenario(pages, state);
    for (const index of [0, 1]) {
      const hand = pages[index]!.getByTestId('table-private-hand');
      for (const button of await hand.getByRole('button').all())
        await expect(button).toBeDisabled();
      for (const stump of await pages[index]!.getByTestId('table-stump-source').all())
        await expect(stump).toBeDisabled();
    }
    await expect(pages[1]!.getByTestId('penalty-prompt')).toContainText(
      'Your last hand card cannot be donated',
    );
    await expect(pages[2]!.getByTestId('table-private-hand').getByRole('button')).toHaveCount(0);
    await expect(pages[2]!.getByTestId('penalty-prompt')).toContainText('Your hand is empty');
    for (const index of [1, 2])
      await expect(
        pages[index]!.getByRole('button', { name: 'Reject', exact: true }),
      ).toBeEnabled();
    const page = pages[3]!;
    const card = page.getByRole('button', {
      name: 'Contribute 9 of hearts from table hand',
      exact: true,
    });
    for (const reset of [false, true]) {
      await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
      const box = (await card.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      fixture.refresh(reset);
      await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
      await page.mouse.up();
      expect(fixture.intents).toEqual([]);
    }
    state = step(state, { type: 'suspend-clock', id: id('command', 'pause') });
    fixture.replaceState(state);
    await expect(card).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Reject', exact: true })).toBeDisabled();
    state = step(state, { type: 'resume-clock', id: id('command', 'resume') });
    fixture.replaceState(state);
    await expect(card).toBeEnabled();
    // Expire the display without fast-forwarding the transport heartbeat.
    await page.evaluate(() => {
      const now = performance.now.bind(performance);
      performance.now = () => now() + 60001;
    });
    await page.clock.runFor(250);
    await expect(card).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Reject', exact: true })).toBeDisabled();
    await expect(page.getByTestId('penalty-prompt')).toBeVisible();
    expect(fixture.intents).toEqual([]);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('penalty hand keyboard activation uses one existing response; Procedures retains native selection and refusal', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setupGraphical(browser, origin, wall, 4);
  try {
    const fixture = await installScenario(pages, penalty());
    const page = pages[1]!;
    await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
    await page
      .getByRole('button', { name: 'Contribute 7 of hearts from table hand', exact: true })
      .press('Space');
    await expect(page.getByTestId('own-reservation')).toContainText('7 of hearts');
    expect(fixture.commands).toEqual([{ type: 'penalty-response', actor: 1 }]);
    const other = pages[2]!;
    await other.getByRole('button', { name: 'Procedures', exact: true }).click();
    await expect(other.getByTestId('penalty-prompt')).toHaveCount(0);
    await expect(other.getByLabel('Card to reserve (required)')).toBeEnabled();
    await expect(
      other.getByRole('button', { name: 'Refuse contribution', exact: true }),
    ).toBeEnabled();
    await other.getByRole('button', { name: 'Close panel', exact: true }).click();
    await expect(other.getByTestId('penalty-prompt')).toBeVisible();
    await expect(
      other.getByRole('button', { name: 'Contribute 8 of hearts from table hand', exact: true }),
    ).toBeEnabled();
    expect(fixture.commands).toHaveLength(1);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('fresh narrow illegal peek stays unobscured and dismissible with the penalty prompt', async ({
  browser,
  origin,
  wall,
}, info) => {
  const { pages, contexts } = await setupGraphical(browser, origin, wall, 4, async (page) => {
    await page.setViewportSize({ width: 360, height: 900 });
  });
  try {
    const fixture = await installScenario(
      pages,
      scenario({
        hands: ([6, 7, 8, 9] as const).map((rank) => [heart(rank), club(rank)]),
        stumps: [[spade(6)]],
      }),
    );
    const page = pages[0]!;
    await page.getByRole('button', { name: 'Use closed stump 1', exact: true }).press('Enter');
    await expect(page.getByTestId('fresh-peek')).toBeVisible();
    await expect(page.getByTestId('penalty-prompt')).toBeVisible();
    const dismiss = page.getByRole('button', { name: 'Dismiss private peek', exact: true });
    await dismiss.scrollIntoViewIfNeeded();
    expect(
      await dismiss.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return (
          document
            .elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
            ?.closest('button') === el
        );
      }),
    ).toBe(true);
    await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
    await page.screenshot({ path: info.outputPath('penalty-fresh-peek-360.png') });
    await dismiss.click();
    await expect(page.getByTestId('fresh-peek')).toHaveCount(0);
    fixture.refresh();
    await expect(page.getByTestId('fresh-peek')).toHaveCount(0);
    expect(fixture.commands).toEqual([{ type: 'open-stump', actor: 0 }]);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('real HTTPS/PostgreSQL penalty hand reserves an own card before completion and never sends ordinary play', async ({
  browser,
  origin,
  wall,
}, info) => {
  test.setTimeout(90000);
  const sent: string[] = [];
  const { pages, contexts } = await setupGraphical(
    browser,
    origin,
    wall,
    4,
    async (page) => {
      page.on('websocket', (socket) =>
        socket.on('framesent', ({ payload }) => {
          if (typeof payload !== 'string' || !payload.startsWith('42')) return;
          const [event, message] = JSON.parse(payload.slice(payload.indexOf('[')));
          if (event === 'client-message') sent.push(message.intent.type);
        }),
      );
    },
    true,
  );
  try {
    await deal(pages);
    for (const page of pages)
      await expect(page.getByTestId('game-phase')).toHaveText('between-rounds', { timeout: 15000 });
    await pages[0]!.getByRole('button', { name: 'Use closed stump 1', exact: true }).press('Enter');
    const donor = pages[1]!;
    const prompt = donor.getByTestId('penalty-prompt');
    await expect(prompt).toBeVisible();
    const offenderName = await pages[0]!
      .locator('[data-position="0"] .table-player-name')
      .innerText();
    await expect(prompt.getByTestId('penalty-recipient')).toContainText(`Seat 1 — ${offenderName}`);
    const reject = prompt.getByRole('button', { name: 'Reject', exact: true });
    await expect(reject).toBeEnabled();
    await expect(reject).toBeInViewport({ ratio: 1 });
    await expect(prompt.getByTestId('procedure-time')).toBeInViewport({ ratio: 1 });
    await donor.screenshot({ path: info.outputPath('real-centered-penalty.png') });
    const hand = donor.getByTestId('table-private-hand');
    const card = hand.getByRole('button').first();
    const label = await hand.locator('[title]').first().getAttribute('title');
    const count = await hand.getByRole('button').count();
    await card.press('Enter');
    await expect(donor.getByTestId('own-reservation')).toContainText(label!);
    await expect(hand.getByRole('button')).toHaveCount(count);
    expect(sent.filter((type) => type === 'penalty-response')).toHaveLength(1);
    expect(sent).not.toContain('play-card');
    await donor.screenshot({ path: info.outputPath('real-penalty-reservation.png') });
    await pages[0]!.screenshot({ path: info.outputPath('real-penalty-recipient.png') });
    await expect(pages[0]!.getByTestId('table-presentation')).not.toContainText(label!);
    for (const page of [pages[2]!, pages[3]!]) {
      await page.getByRole('button', { name: 'Reject', exact: true }).click();
      await expect(page.getByRole('button', { name: 'Reject', exact: true })).toHaveCount(0);
    }
    await expect(donor.getByTestId('penalty-prompt')).toHaveCount(0);
    await expect(hand.getByRole('button')).toHaveCount(count - 1);
    await expect(pages[0]!.getByTestId('table-private-hand')).toContainText(label!);
    expect(sent.filter((type) => type === 'penalty-response')).toHaveLength(3);
    expect(sent).not.toContain('play-card');
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

test('short penalty prompt keeps hand and explicit refusal reachable without hiding focus', async ({
  browser,
  origin,
  wall,
}, info) => {
  const { pages, contexts } = await setupGraphical(browser, origin, wall, 4);
  try {
    const fixture = await installScenario(pages, penalty());
    const page = pages[1]!;
    for (const viewport of [
      { width: 360, height: 320 },
      { width: 800, height: 360 },
      { width: 1440, height: 360 },
    ]) {
      await page.setViewportSize(viewport);
      await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
      const card = page.getByRole('button', {
        name: 'Contribute 7 of hearts from table hand',
        exact: true,
      });
      await card.focus();
      await expect(card).toBeInViewport({ ratio: 1 });
      const a = (await card.boundingBox())!;
      const b = (await page.getByTestId('penalty-prompt').boundingBox())!;
      expect(
        a.y + a.height <= b.y ||
          b.y + b.height <= a.y ||
          a.x + a.width <= b.x ||
          b.x + b.width <= a.x,
      ).toBe(true);
      const refuse = page.getByRole('button', { name: 'Reject', exact: true });
      await refuse.focus();
      await expect(refuse).toBeInViewport({ ratio: 1 });
      await page.screenshot({ path: info.outputPath(`penalty-short-${viewport.width}.png`) });
    }
    expect(fixture.intents).toEqual([]);
    await page.getByRole('button', { name: 'Reject', exact: true }).press('Enter');
    await expect(page.getByTestId('own-reservation')).toContainText('Your refusal is confirmed');
    expect(fixture.commands).toEqual([{ type: 'penalty-response', actor: 1 }]);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

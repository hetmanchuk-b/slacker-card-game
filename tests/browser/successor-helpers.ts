import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { io } from 'socket.io-client';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import type { ServerMessage, StateMessage } from '../../src/protocol/contracts.ts';

/** Authenticated Node seat driver precondition, NOT a browser/UI-completed match.
 * Choices use only each seat's own wire hand, public table and remembered reveal. */
export async function finishThroughSeats(pages: Page[], origin: string, wall: { now: number }) {
  // Freeze observers before any Node connections/resync clock advances. A new
  // member need not have attached to this game; an observer is never dropped
  // later merely because delivery disconnects/falls behind.
  await expect(pages[0]!.getByTestId('connection-status')).toHaveText('observing');
  const observedGame = await pages[0]!.getByTestId('game-id').innerText();
  const observers: Page[] = [];
  for (const page of pages) {
    if ((await page.getByTestId('connection-status').innerText()) !== 'observing') continue;
    const game = page.getByTestId('game-id');
    if ((await game.count()) && (await game.innerText()) === observedGame) observers.push(page);
  }
  expect(observers.includes(pages[0]!), 'The owner observes the Node-driven precondition').toBe(
    true,
  );
  const peers = await Promise.all(
    pages.map(async (page) => {
      const cookie = (await page.context().cookies(origin)).find(
        (c) => c.name === '__Host-penky_guest',
      )!;
      const seatId = await page.getByTestId('seat-id').innerText();
      const lobbyId = await page.getByTestId('lobby-id').innerText();
      const socket = io(origin, {
        ca: readFileSync(
          new URL('../../src/server/testing/localhost-cert.pem', import.meta.url),
        ).toString(),
        transports: ['websocket'],
        reconnection: false,
        autoConnect: false,
        extraHeaders: { Origin: origin, Cookie: `${cookie.name}=${cookie.value}` },
      });
      const peer = {
        socket,
        seatId,
        lobbyId,
        state: null as StateMessage | null,
        trump: undefined as string | null | undefined,
        messages: [] as ServerMessage[],
      };
      socket.on(
        'server-message',
        (message: ServerMessage, receipt: string, ack: (r: string) => void) => {
          peer.messages.push(message);
          if (message.type === 'state') {
            peer.state = message;
            const reveal = message.view.transient.reveal;
            if (reveal)
              peer.trump = reveal.card.face.suit === 'spades' ? null : reveal.card.face.suit;
          }
          ack(receipt);
        },
      );
      await new Promise<void>((resolve, reject) => {
        socket.once('connect', resolve);
        socket.once('connect_error', reject);
        socket.connect();
      });
      return peer;
    }),
  );
  async function rpc(peer: (typeof peers)[number], intent: object, requestId = randomUUID()) {
    wall.now += 1001;
    return new Promise<ServerMessage>((resolve, reject) => {
      const timer = setTimeout(() => {
        peer.socket.off('server-message', receive);
        reject(Error('Node precondition response missing'));
      }, 10000);
      function receive(m: ServerMessage) {
        if (
          m.type !== 'error' &&
          ((intent as { type: string }).type === 'resync'
            ? m.type !== 'state'
            : !('requestId' in m) || m.requestId !== requestId)
        )
          return;
        clearTimeout(timer);
        peer.socket.off('server-message', receive);
        resolve(m);
      }
      peer.socket.on('server-message', receive);
      peer.socket.emit('client-message', { protocolVersion: 1, requestId, intent });
    });
  }
  try {
    for (const peer of peers) {
      const baseline = await rpc(peer, { type: 'resync', lobbyId: peer.lobbyId });
      expect(baseline.type).toBe('state');
      if (baseline.type !== 'state') throw Error('No Node precondition baseline');
      expect(baseline.view.head.gameId).toBe(observedGame);
      // Resync/presence effects also require browser delivery before advancing
      // the injected policy clock for the next peer, not just ordinary moves.
      for (const page of observers)
        await expect(page.getByTestId('game-version')).toHaveText(
          String(baseline.view.head.version),
        );
    }
    const first = peers.findIndex((p) => p.state!.view.transient.initialRecipientNotice);
    expect(first).toBeGreaterThanOrEqual(0);
    async function command(peer: (typeof peers)[number], intent: object) {
      const ack = await rpc(peer, intent);
      expect(ack.type).toBe('command-ack');
      if (ack.type !== 'command-ack' || ack.result.type !== 'accepted')
        throw Error(`Precondition command rejected ${JSON.stringify(ack)}`);
      const version = ack.result.head.version;
      await expect
        .poll(() => peers.every((p) => p.state?.view.head.version === version))
        .toBe(true);
      // Node acknowledgments/peer state are not browser delivery barriers.
      // Observe each browser's committed baseline before the next injected
      // rate-policy clock advance, preserving real outbound age/credit limits.
      for (const page of observers)
        await expect(page.getByTestId('game-version')).toHaveText(String(version));
    }
    for (let n = 0; n < 36; n++) {
      const peer = peers[(first + n) % peers.length]!;
      const head = peer.state!.view.head;
      await command(peer, { type: 'draw-card', gameId: head.gameId, branchId: head.branchId });
    }
    expect(peers.every((p) => p.trump !== undefined)).toBe(true);
    await expect
      .poll(() => peers[0]!.state?.view.state?.phase.type, { timeout: 15000 })
      .not.toBe('trump-reveal');
    for (let n = 0; n < 1000; n++) {
      const publicView = peers[0]!.state!.view;
      const phase = publicView.state!.phase;
      if (phase.type === 'finished')
        return {
          peers,
          rpc,
          head: publicView.head,
          close: () => peers.forEach((p) => p.socket.disconnect()),
        };
      if (phase.type !== 'round' && phase.type !== 'between-rounds')
        throw Error(`Unexpected phase ${phase.type}`);
      const actor = peers.find(
        (p) => p.seatId === (phase.type === 'round' ? phase.turnSeatId : phase.leaderId),
      )!;
      const view = actor.state!.view;
      const own = view.state!.own!;
      const route = { gameId: view.head.gameId, branchId: view.head.branchId };
      if (!own.hand.length) {
        await command(actor, { type: 'open-stump', ...route, cardId: own.stumps[0] });
        continue;
      }
      const top = view.state!.table.at(-1)?.face;
      const card = own.hand.find(
        ({ face }) =>
          !top ||
          (top.suit === face.suit
            ? face.rank > top.rank || (top.rank === 14 && face.rank === 6)
            : top.suit !== 'spades' && face.suit === actor.trump),
      );
      await command(
        actor,
        card ? { type: 'play-card', ...route, cardId: card.id } : { type: 'take-bottom', ...route },
      );
    }
    throw Error('Node precondition exceeded 1000 moves');
  } catch (error) {
    peers.forEach((p) => p.socket.disconnect());
    throw error;
  }
}

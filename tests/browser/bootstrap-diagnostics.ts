import type { Page } from '@playwright/test';
import type { ServerMessage } from '../../src/protocol/contracts.ts';

/** Failure-only test evidence. Never retain raw frames, receipts, credentials,
 * observations, cards, procedure payloads or arbitrary nested projection fields. */
export class BootstrapDiagnostics {
  readonly entries: unknown[] = [];
  #order = 0;
  #record(socket: number, entry: object) {
    this.entries.push({ order: ++this.#order, socket, ...entry });
    if (this.entries.length > 80) this.entries.shift();
  }
  closed(socket: number) {
    this.#record(socket, { type: 'socket-close' });
  }
  frame(socket: number, direction: 'sent' | 'received', payload: string | Buffer) {
    // Socket.IO EVENT, with an optional numeric acknowledgement id. Handshakes
    // and ACK frames (including their unpredictable receipt nonces) are ignored.
    const match = /^42\d*(\[.*)$/s.exec(String(payload));
    if (!match) return;
    try {
      const [event, message] = JSON.parse(match[1]!) as [string, ServerMessage];
      if (direction === 'sent') {
        if (
          event === 'client-message' &&
          (message as unknown as { intent?: { type?: string } })?.intent?.type === 'resync'
        )
          this.#record(socket, { type: 'resync-sent' });
        return;
      }
      if (event !== 'server-message' || !message) return;
      if (message.type === 'error') {
        if (
          [
            'invalid-message',
            'unsupported-version',
            'unauthorized',
            'wrong-game',
            'unavailable',
          ].includes(message.code)
        )
          this.#record(socket, { type: 'error', code: message.code });
        return;
      }
      if (message.type === 'match-start-ack') {
        const result = message.result.type;
        if (result === 'started') this.#record(socket, { type: message.type, result });
        else if (
          result === 'rejected' &&
          [
            'owner-only',
            'wrong-game',
            'wrong-phase',
            'invalid-configuration',
            'command-id-reused',
            'version-conflict',
            'not-ready',
          ].includes(message.result.code)
        )
          this.#record(socket, { type: message.type, result, code: message.result.code });
        return;
      }
      if (message.type !== 'state') return;
      const { delivery, view } = message;
      const { head, control } = view;
      const phase = view.state?.phase.type ?? null;
      if (
        typeof delivery.epoch !== 'string' ||
        !Number.isSafeInteger(delivery.sequence) ||
        typeof head.gameId !== 'string' ||
        typeof head.branchId !== 'string' ||
        !Number.isSafeInteger(head.version) ||
        typeof control.paused !== 'boolean' ||
        !Array.isArray(control.connections) ||
        !control.connections.every(
          (c) =>
            typeof c.seatId === 'string' &&
            typeof c.connected === 'boolean' &&
            ['human', 'bot'].includes(c.controller),
        ) ||
        (phase !== null &&
          ![
            'dealing',
            'trump-reveal',
            'pre-game-penalties',
            'between-rounds',
            'round',
            'finished',
          ].includes(phase))
      )
        return;
      this.#record(socket, {
        type: 'state',
        delivery: { epoch: delivery.epoch, sequence: delivery.sequence },
        head: { gameId: head.gameId, branchId: head.branchId, version: head.version },
        phase,
        paused: control.paused,
        connections: control.connections.map((c) => ({
          seatId: c.seatId,
          connected: c.connected,
          controller: c.controller,
        })),
      });
    } catch {
      // Diagnostics must neither fail bootstrap nor archive malformed content.
    }
  }
}

export function watchBootstrap(page: Page) {
  const diagnostics = new BootstrapDiagnostics();
  let ordinal = 0;
  page.on('websocket', (socket) => {
    const id = ++ordinal;
    socket.on('framesent', ({ payload }) => diagnostics.frame(id, 'sent', payload));
    socket.on('framereceived', ({ payload }) => diagnostics.frame(id, 'received', payload));
    socket.on('close', () => diagnostics.closed(id));
  });
  return async () => ({
    // allTextContents reads the current DOM without waiting for absent selectors.
    // This also works for a failure before membership or the first game view.
    status: await page
      .getByTestId('connection-status')
      .allTextContents()
      .catch(() => []),
    paused: await page
      .getByTestId('game-paused')
      .allTextContents()
      .catch(() => []),
    entries: [...diagnostics.entries],
  });
}

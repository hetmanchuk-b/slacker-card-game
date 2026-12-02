import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameConnection } from './game-connection.ts';
import { TableMotion } from './table-motion.ts';
import { TableDisplay } from './table-display.ts';
import type { GameSocket } from './game-connection.ts';
class FakeSocket implements GameSocket {
  connected = false;
  listeners = new Map<string, (...args: unknown[]) => void>();
  sent: object[] = [];
  on(event: string, listener: (...args: unknown[]) => void) {
    this.listeners.set(event, listener);
  }
  connect() {
    assert.ok(this.listeners.has('server-message'));
    this.connected = true;
    this.listeners.get('connect')?.();
  }
  disconnect() {
    this.connected = false;
    this.listeners.get('disconnect')?.();
  }
  send(message: object) {
    assert.equal(this.connected, true);
    this.sent.push(message);
  }
  deliver(message: object) {
    let receipt = '';
    this.listeners.get('server-message')?.(message, 'opaque-nonce', (value: string) => {
      receipt = value;
    });
    assert.equal(receipt, 'opaque-nonce');
  }
}
function currentView(client: GameConnection) {
  return client.current.view;
}
function fixture(
  saved?: string,
  timing: {
    now?: () => number;
    scheduleReveal?: (callback: () => void, delay: number) => () => void;
  } = {},
) {
  const sockets: FakeSocket[] = [];
  const storage = new Map<string, string>();
  if (saved !== undefined) storage.set('penky.first-start.v1.lobby', saved);
  let timeout = () => {};
  let id = 0;
  const busy: boolean[] = [];
  const makeClient = () =>
    new GameConnection({
      lobbyId: 'lobby',
      seatId: 'own',
      isOwner: true,
      ...timing,
      onBusy: (value) => {
        busy.push(value);
      },
      factory: () => {
        const socket = new FakeSocket();
        sockets.push(socket);
        return socket;
      },
      requestId: () => `request-${++id}`,
      storage: {
        getItem: (key) => storage.get(key) ?? null,
        setItem: (key, value) => {
          storage.set(key, value);
        },
      },
      schedule: (callback) => {
        timeout = callback;
        return () => {};
      },
    });
  const client = makeClient();
  return { client, sockets, storage, makeClient, busy, timeout: () => timeout() };
}
test('receipt handler precedes connect; unavailable attach is not proof of an empty lobby and start retries keep the exact intent', () => {
  const { client, sockets } = fixture();
  client.connect();
  sockets[0]!.deliver({ protocolVersion: 1, type: 'error', code: 'unavailable' });
  assert.equal(client.current.status, 'attached');
  assert.equal(currentView(client), null);
  client.startFirst();
  const original = sockets[0]!.sent.at(-1);
  sockets[0]!.disconnect();
  client.connect();
  sockets[1]!.deliver({ protocolVersion: 1, type: 'error', code: 'unavailable' });
  client.startFirst();
  assert.deepEqual(sockets[1]!.sent.at(-1), original);
  const requestId = (original as { requestId: string }).requestId;
  sockets[1]!.deliver({
    protocolVersion: 1,
    type: 'match-start-ack',
    requestId,
    result: { type: 'started', gameId: 'historical-game', duplicate: true },
  });
  assert.equal(sockets.length, 3, 'a fresh fenced connection explicitly resyncs after the ack');
  assert.equal(currentView(client), null, 'ack game identity is not a baseline');
  assert.equal((sockets[2]!.sent[0] as { intent: { type: string } }).intent.type, 'resync');
  sockets[2]!.deliver({
    protocolVersion: 1,
    type: 'state',
    delivery: { epoch: 'fresh', sequence: 1 },
    view: {
      head: { gameId: 'current-game', branchId: 'current-branch', version: 0 },
      state: null,
      transient: { initialRecipientNotice: false, reveal: null },
      procedure: null,
      control: { paused: true, connections: [], replacementVote: null },
    },
  });
  assert.equal(client.current.view?.head.gameId, 'current-game');
  sockets[1]!.deliver({
    protocolVersion: 1,
    type: 'match-start-ack',
    requestId,
    result: { type: 'started', gameId: 'historical-game', duplicate: true },
  });
  assert.equal(client.current.view?.head.gameId, 'current-game');
  client.close();
});
test('unreadable saved start references cannot be replaced after an unavailable attachment', () => {
  const { client, sockets } = fixture('{"version":1,"requestId":"old","expected":{}}');
  client.connect();
  sockets[0]!.deliver({ protocolVersion: 1, type: 'error', code: 'unavailable' });
  client.startFirst();
  assert.equal(sockets[0]!.sent.length, 1);
  client.close();
});
const baseline = (sequence = 1, paused = false) => ({
  protocolVersion: 1,
  type: 'state',
  delivery: { epoch: 'opaque', sequence },
  view: {
    head: { gameId: 'assigned-game', branchId: 'branch', version: 0 },
    state: null,
    transient: { initialRecipientNotice: false, reveal: null },
    procedure: null,
    control: { paused, connections: [], replacementVote: null },
  },
});
test('assigned null baseline blocks a new null-head start and disconnect clears display without replay', () => {
  const { client, sockets } = fixture();
  client.startFirst();
  assert.equal(sockets.length, 0);
  client.connect();
  sockets[0]!.deliver(baseline());
  assert.equal(client.current.assigned, true);
  assert.equal(client.current.view?.state, null);
  client.startFirst();
  assert.equal(sockets[0]!.sent.length, 1);
  client.close();
  sockets[0]!.deliver(baseline(2));
  assert.equal(client.current.view, null);
  assert.equal(client.current.assigned, true);
});
test('timeouts and uncorrelated errors fence late acks and never enqueue offline starts', () => {
  const { client, sockets, timeout } = fixture();
  client.connect();
  sockets[0]!.deliver({ protocolVersion: 1, type: 'error', code: 'unavailable' });
  client.startFirst();
  const original = sockets[0]!.sent.at(-1) as { requestId: string };
  timeout();
  assert.equal(client.current.status, 'uncertain');
  client.startFirst();
  assert.equal(sockets[0]!.sent.length, 2);
  client.connect();
  sockets[0]!.deliver({
    protocolVersion: 1,
    type: 'match-start-ack',
    requestId: original.requestId,
    result: { type: 'started', gameId: 'old', duplicate: true },
  });
  assert.equal(sockets.length, 2);
  sockets[1]!.deliver({ protocolVersion: 1, type: 'error', code: 'unavailable' });
  client.startFirst();
  assert.deepEqual(sockets[1]!.sent.at(-1), original);
  sockets[1]!.deliver({ protocolVersion: 1, type: 'error', code: 'unavailable', cause: 'PRIVATE' });
  assert.equal(client.current.status, 'uncertain');
  assert.equal(JSON.stringify(client.current).includes('PRIVATE'), false);
  client.close();
});
test('a new controller restores only the immutable nonsecret first-start intent', () => {
  const { client, sockets, makeClient, storage } = fixture();
  client.connect();
  sockets[0]!.deliver({ protocolVersion: 1, type: 'error', code: 'unavailable' });
  client.startFirst();
  const original = sockets[0]!.sent.at(-1);
  client.close();
  const reloaded = makeClient();
  reloaded.connect();
  sockets[1]!.deliver({ protocolVersion: 1, type: 'error', code: 'unavailable' });
  reloaded.startFirst();
  assert.deepEqual(sockets[1]!.sent.at(-1), original);
  const saved = JSON.parse([...storage.values()][0]!);
  assert.deepEqual(Object.keys(saved).sort(), ['expected', 'requestId', 'version']);
  reloaded.close();
});
function dealing(sequence = 1) {
  const wire = baseline(sequence);
  Object.assign(wire.view, {
    state: {
      viewer: { type: 'participant', seatId: 'own' },
      players: [
        { id: 'own', status: 'active', handCount: 0, stumpCount: 0 },
        { id: 'other', status: 'active', handCount: 0, stumpCount: 0 },
      ],
      own: { seatId: 'own', hand: [], stumps: [] },
      deckCount: 36,
      table: [],
      discardCount: 0,
      phase: { type: 'dealing' },
    },
    transient: { initialRecipientNotice: true, reveal: null },
  });
  return wire;
}
test('draw sends only the confirmed route, permits out-of-turn attempts and never applies acknowledgment heads', () => {
  const { client, sockets } = fixture();
  client.drawCard();
  assert.equal(sockets.length, 0);
  client.connect();
  const socket = sockets[0]!;
  socket.deliver(dealing());
  client.drawCard();
  const command = socket.sent.at(-1) as { requestId: string };
  assert.deepEqual(command, {
    protocolVersion: 1,
    requestId: command.requestId,
    intent: { type: 'draw-card', gameId: 'assigned-game', branchId: 'branch' },
  });
  assert.equal(client.current.view?.state?.deckCount, 36);
  client.drawCard();
  assert.equal(socket.sent.length, 2, 'only one pending draw');
  socket.deliver({
    protocolVersion: 1,
    type: 'command-ack',
    requestId: 'unrelated',
    result: {
      type: 'accepted',
      outcome: 'played',
      head: { gameId: 'old', branchId: 'old', version: 100 },
      duplicate: false,
    },
  });
  assert.equal(client.current.drawStatus, 'pending');
  socket.deliver({
    protocolVersion: 1,
    type: 'command-ack',
    requestId: command.requestId,
    result: {
      type: 'accepted',
      outcome: 'violation',
      head: { gameId: 'old', branchId: 'old', version: 100 },
      duplicate: false,
    },
  });
  assert.equal(client.current.drawStatus, 'violation');
  assert.equal(client.current.view?.head.version, 0);
  client.drawCard();
  const next = socket.sent.at(-1) as { requestId: string };
  socket.deliver({
    protocolVersion: 1,
    type: 'command-ack',
    requestId: next.requestId,
    result: {
      type: 'rejected',
      code: 'wrong-phase',
      head: { gameId: 'assigned-game', branchId: 'branch', version: 0 },
    },
  });
  assert.equal(client.current.drawStatus, 'rejected');
  client.close();
});
test('committed display clears on every reset publication before a replacement baseline arrives', () => {
  for (const reset of ['epoch', 'branch', 'game', 'rollback']) {
    const { client, sockets } = fixture();
    const display = new TableDisplay();
    const currentFrame = () => display.current;
    const frames: (number | null)[] = [];
    client.subscribe((next) => {
      display.receive(next);
      frames.push(display.current?.head.version ?? null);
    });
    client.connect();
    const socket = sockets[0]!;
    socket.deliver(dealing());
    assert.equal(display.current?.head.version, 0);
    frames.length = 0;
    if (reset === 'rollback')
      socket.deliver({
        protocolVersion: 1,
        type: 'rollback-notice',
        delivery: { epoch: 'rollback', sequence: 1 },
        notice: {
          actorId: 'own',
          target: {
            expected: { gameId: 'assigned-game', branch: 1, version: 10 },
            beforeActionVersion: 1,
          },
          head: { gameId: 'assigned-game', branch: 2, version: 0 },
        },
      });
    else
      socket.deliver({
        protocolVersion: 1,
        type: 'action',
        delivery: {
          epoch: reset === 'epoch' ? 'replacement' : 'opaque',
          sequence: reset === 'epoch' ? 1 : 2,
        },
        view: {
          head: {
            gameId: reset === 'game' ? 'next-game' : 'assigned-game',
            branchId: reset === 'branch' ? 'next-branch' : 'branch',
            version: 1,
          },
          commandId: 'action',
          observations: [],
        },
      });
    assert.equal(client.current.view, null);
    assert.equal(display.current, null, `${reset} cannot retain the pre-reset table`);
    assert.ok(frames.length > 0);
    assert.ok(
      frames.every((frame) => frame === null),
      `${reset} cannot republish an old view under a fresh revision`,
    );
    const next = dealing(reset === 'epoch' || reset === 'rollback' ? 2 : 3);
    next.delivery.epoch =
      reset === 'epoch' ? 'replacement' : reset === 'rollback' ? 'rollback' : 'opaque';
    next.view.head = {
      gameId: reset === 'game' ? 'next-game' : 'assigned-game',
      branchId: reset === 'branch' ? 'next-branch' : 'branch',
      version: 1,
    };
    socket.deliver(next);
    assert.equal(currentFrame()?.head.version, 1);
    client.close();
  }
});

test('dealing presentation consumes fresh connection observations once after their baseline, never receipts, retained feedback or resets', () => {
  const { client, sockets } = fixture();
  const motion = new TableMotion();
  const currentMotion = () => motion.current;
  client.subscribe((next) => motion.receive(next));
  client.connect();
  const socket = sockets[0]!;
  socket.deliver(dealing());
  const state = (sequence: number, version: number, paused = false) => {
    const wire = dealing(sequence);
    wire.view.head.version = version;
    wire.view.control.paused = paused;
    return wire;
  };
  const action = (sequence: number, version: number, key: string, draw = true) => ({
    protocolVersion: 1,
    type: 'action',
    delivery: { epoch: 'opaque', sequence },
    view: {
      head: { gameId: 'assigned-game', branchId: 'branch', version },
      commandId: key,
      observations: draw
        ? [{ type: 'card-drawn', seatId: 'other', destination: 'stump', card: null }]
        : [],
    },
  });
  let receipt = false;
  socket.listeners.get('server-message')!(action(2, 1, 'draw-1'), 'nonce', (value: string) => {
    assert.equal(value, 'nonce');
    assert.equal(motion.current, null, 'receipt does not wait for visual work');
    receipt = true;
  });
  assert.equal(receipt, true);
  assert.equal(motion.current, null, 'action/state gap cannot invent a committed destination');
  socket.deliver(state(3, 1));
  assert.deepEqual(motion.current, {
    type: 'draw',
    head: { gameId: 'assigned-game', branchId: 'branch', version: 1 },
    key: 'draw-1',
    seatId: 'other',
    destination: 'stump',
  });
  const original = motion.current;
  socket.deliver(state(4, 1));
  assert.equal(motion.current, original, 'same-head publication does not restart motion');
  motion.consume('draw-1');
  socket.deliver(state(5, 1));
  assert.equal(motion.current, null, 'finished motion never restarts from retained draw feedback');
  socket.deliver(action(6, 2, 'other-action', false));
  socket.deliver(state(7, 2));
  assert.equal(motion.current, null, 'a newer non-draw action does not reuse old draw feedback');
  socket.deliver(action(8, 3, 'draw-2'));
  socket.deliver(state(9, 3));
  assert.equal(currentMotion()?.key, 'draw-2');
  socket.deliver(state(10, 3, true));
  assert.equal(motion.current, null, 'same-head suspension cancels immediately');
  socket.deliver(state(11, 3));
  assert.equal(motion.current, null, 'resume cannot replay a cancelled draw');
  socket.deliver(action(12, 4, 'draw-3'));
  socket.deliver(state(13, 4));
  assert.equal(currentMotion()?.key, 'draw-3');
  socket.deliver(state(14, 5));
  assert.equal(
    motion.current,
    null,
    'a state-only head jump snaps without inferring or replaying motion',
  );
  socket.deliver(action(15, 6, 'draw-4'));
  socket.deliver(state(16, 6));
  assert.equal(currentMotion()?.key, 'draw-4');
  const epoch = state(1, 6);
  epoch.delivery.epoch = 'new-epoch';
  socket.deliver(epoch);
  assert.equal(motion.current, null);
  client.close();
});

test('dealing motion rejects an observation whose validated action head does not match the following baseline', () => {
  const { client, sockets } = fixture();
  const motion = new TableMotion();
  client.subscribe((next) => motion.receive(next));
  client.connect();
  const socket = sockets[0]!;
  socket.deliver(dealing());
  socket.deliver({
    protocolVersion: 1,
    type: 'action',
    delivery: { epoch: 'opaque', sequence: 2 },
    view: {
      head: { gameId: 'assigned-game', branchId: 'branch', version: 99 },
      commandId: 'mismatched-draw',
      observations: [{ type: 'card-drawn', seatId: 'other', destination: 'stump', card: null }],
    },
  });
  const next = dealing(3);
  next.view.head.version = 1;
  socket.deliver(next);
  assert.equal(client.current.view?.head.version, 1, 'current state remains authoritative');
  assert.equal(motion.current, null, 'no motion from mismatched commit metadata');
  client.close();
});

test('uncertain draws are not retried offline or silently retargeted after reconnect', () => {
  const { client, sockets, timeout } = fixture();
  client.connect();
  sockets[0]!.deliver(dealing());
  client.drawCard();
  timeout();
  assert.equal(client.current.drawStatus, 'uncertain');
  assert.equal(client.current.view, null);
  client.drawCard();
  assert.equal(sockets[0]!.sent.length, 2);
  client.connect();
  sockets[1]!.deliver(dealing());
  assert.equal(sockets[1]!.sent.length, 1, 'resync only, never automatic draw replay');
  client.close();
});
test('a rotated rollback stream invalidates an old pending draw and its late acknowledgment', () => {
  const { client, sockets } = fixture();
  client.connect();
  sockets[0]!.deliver(dealing());
  client.drawCard();
  const original = sockets[0]!.sent.at(-1) as { requestId: string };
  sockets[0]!.deliver({
    protocolVersion: 1,
    type: 'rollback-notice',
    delivery: { epoch: 'rollback', sequence: 1 },
    notice: {
      actorId: 'own',
      target: {
        expected: { gameId: 'assigned-game', branch: 1, version: 10 },
        beforeActionVersion: 1,
      },
      head: { gameId: 'assigned-game', branch: 2, version: 0 },
    },
  });
  assert.notEqual(client.current.drawStatus, 'pending');
  const next = dealing(2);
  next.delivery.epoch = 'rollback';
  sockets[0]!.deliver(next);
  sockets[0]!.deliver({
    protocolVersion: 1,
    type: 'command-ack',
    requestId: original.requestId,
    result: {
      type: 'accepted',
      outcome: 'played',
      duplicate: false,
      head: { gameId: 'assigned-game', branchId: 'old', version: 100 },
    },
  });
  assert.notEqual(client.current.drawStatus, 'played');
  client.drawCard();
  assert.equal(sockets[0]!.sent.length, 3);
  client.close();
});
test('malformed matching draw acknowledgments fail closed without diagnostics', () => {
  const { client, sockets } = fixture();
  client.connect();
  sockets[0]!.deliver(dealing());
  client.drawCard();
  const command = sockets[0]!.sent.at(-1) as { requestId: string };
  sockets[0]!.deliver({
    protocolVersion: 1,
    type: 'command-ack',
    requestId: command.requestId,
    result: { type: 'accepted', outcome: ['played'], duplicate: false, secret: 'PRIVATE' },
  });
  assert.equal(client.current.status, 'uncertain');
  assert.equal(client.current.view, null);
  assert.equal(JSON.stringify(client.current).includes('PRIVATE'), false);
  client.close();
});
const donationCard = { id: 'donation', face: { suit: 'hearts', rank: 9 } };
function penaltyBaseline(sequence = 1, id = 'penalty', size = 2) {
  return {
    protocolVersion: 1,
    type: 'state',
    delivery: { epoch: 'opaque', sequence },
    view: {
      head: { gameId: 'assigned-game', branchId: 'branch', version: 1 },
      state: {
        viewer: { type: 'participant', seatId: 'own' },
        players: [
          { id: 'own', status: 'active', handCount: size, stumpCount: 1 },
          { id: 'other', status: 'active', handCount: 3, stumpCount: 2 },
          { id: 'third', status: 'active', handCount: 3, stumpCount: 2 },
        ],
        own: {
          seatId: 'own',
          hand:
            size === 0
              ? []
              : size === 1
                ? [donationCard]
                : [donationCard, { id: 'second', face: { suit: 'clubs', rank: 6 } }],
          stumps: ['stump'],
        },
        deckCount: 0,
        table: [],
        discardCount: 0,
        phase: { type: 'pre-game-penalties' },
      },
      transient: { initialRecipientNotice: false, reveal: null },
      procedure: {
        type: 'penalty',
        recipientId: 'other',
        reason: 'draw-out-of-turn',
        eligibleSeatIds: ['own', 'third'],
        ownResponse: null as object | null,
        timer: { id, remainingMs: 10000, paused: false },
      },
      control: { paused: false, connections: [], replacementVote: null },
    },
  };
}
test('penalty selection sends captured own reservation intent only once and ack never creates a reservation', () => {
  const { client, sockets } = fixture();
  client.connect();
  const socket = sockets[0]!;
  socket.deliver(penaltyBaseline());
  client.selectPenaltyCard('stump');
  assert.equal(client.current.selectedCardId, null);
  client.selectPenaltyCard('foreign');
  assert.equal(client.current.selectedCardId, null);
  client.selectPenaltyCard('donation');
  assert.equal(client.current.selectedCardId, 'donation');
  client.respondToPenalty('donation');
  const sent = socket.sent.at(-1) as { requestId: string };
  assert.deepEqual(sent, {
    protocolVersion: 1,
    requestId: sent.requestId,
    intent: {
      type: 'penalty-response',
      gameId: 'assigned-game',
      branchId: 'branch',
      procedureId: 'penalty',
      cardId: 'donation',
    },
  });
  client.respondToPenalty(null);
  assert.equal(socket.sent.length, 2);
  assert.equal(client.current.view?.state?.own.hand.length, 2);
  socket.deliver({
    protocolVersion: 1,
    type: 'command-ack',
    requestId: sent.requestId,
    result: {
      type: 'accepted',
      outcome: 'played',
      duplicate: false,
      head: { gameId: 'old', branchId: 'old', version: 99 },
    },
  });
  assert.equal(client.current.penaltyStatus, 'accepted');
  assert.equal(client.current.view?.penalty?.ownResponse, null);
  const reservation = penaltyBaseline(2);
  reservation.view.procedure.ownResponse = { type: 'card', card: donationCard };
  socket.deliver(reservation);
  assert.equal(client.current.selectedCardId, null);
  client.respondToPenalty(null);
  assert.equal(socket.sent.length, 2, 'authoritative ownResponse disables a second answer');
  socket.deliver(penaltyBaseline(3, 'next-penalty'));
  assert.equal(
    client.current.penaltyStatus,
    'none',
    'previous acceptance is not feedback for the next procedure',
  );
  client.close();
});
test('zero/one-card donors can refuse but cannot reserve a last card or a closed stump', () => {
  for (const size of [0, 1]) {
    const { client, sockets } = fixture();
    client.connect();
    const socket = sockets[0]!;
    socket.deliver(penaltyBaseline(1, 'penalty', size));
    client.selectPenaltyCard('donation');
    client.respondToPenalty('donation');
    client.respondToPenalty('stump');
    assert.equal(socket.sent.length, 1);
    assert.equal(client.current.selectedCardId, null);
    client.respondToPenalty(null);
    assert.equal((socket.sent.at(-1) as { intent: { cardId: unknown } }).intent.cardId, null);
    client.close();
  }
});
test('new procedure and rotated stream clear obsolete penalty drafts/pending commands and ignore late acks', () => {
  const { client, sockets } = fixture();
  client.connect();
  const socket = sockets[0]!;
  socket.deliver(penaltyBaseline());
  client.selectPenaltyCard('donation');
  socket.deliver(penaltyBaseline(2, 'next'));
  assert.equal(client.current.selectedCardId, null);
  client.respondToPenalty(null);
  const old = socket.sent.at(-1) as { requestId: string };
  socket.deliver(penaltyBaseline(3, 'third'));
  assert.notEqual(client.current.penaltyStatus, 'pending');
  client.respondToPenalty(null);
  const newer = socket.sent.at(-1);
  socket.deliver({
    protocolVersion: 1,
    type: 'command-ack',
    requestId: old.requestId,
    result: {
      type: 'accepted',
      outcome: 'played',
      duplicate: false,
      head: { gameId: 'old', branchId: 'old', version: 99 },
    },
  });
  assert.equal(client.current.penaltyStatus, 'pending');
  assert.notDeepEqual(newer, old);
  socket.deliver({
    protocolVersion: 1,
    type: 'rollback-notice',
    delivery: { epoch: 'rollback', sequence: 1 },
    notice: {
      actorId: 'own',
      target: {
        expected: { gameId: 'assigned-game', branch: 1, version: 10 },
        beforeActionVersion: 1,
      },
      head: { gameId: 'assigned-game', branch: 2, version: 0 },
    },
  });
  assert.notEqual(client.current.penaltyStatus, 'pending');
  assert.equal(client.current.selectedCardId, null);
  client.close();
});
test('local penalty expiry clears an unsent selection without manufacturing refusal, transfer or completion', () => {
  let now = 0;
  let expire = () => {};
  const { client, sockets } = fixture(undefined, {
    now: () => now,
    scheduleReveal: (callback, delay) => {
      assert.equal(delay, 10000);
      expire = callback;
      return () => {};
    },
  });
  client.connect();
  sockets[0]!.deliver(penaltyBaseline());
  client.selectPenaltyCard('donation');
  now = 10001;
  expire();
  assert.equal(client.current.selectedCardId, null);
  assert.equal(client.current.view?.penalty?.ownResponse, null);
  assert.deepEqual(client.current.transfers, []);
  client.respondToPenalty(null);
  assert.equal(sockets[0]!.sent.length, 1, 'no expiry command or late response');
  client.close();
});
test('penalty uncertainty drops selection and observations; reconnect sends only resync', () => {
  const { client, sockets, timeout } = fixture();
  client.connect();
  sockets[0]!.deliver(penaltyBaseline());
  client.selectPenaltyCard('donation');
  client.respondToPenalty('donation');
  timeout();
  assert.equal(client.current.penaltyStatus, 'uncertain');
  assert.equal(client.current.selectedCardId, null);
  assert.deepEqual(client.current.transfers, []);
  assert.equal(client.current.view, null);
  client.connect();
  sockets[1]!.deliver(penaltyBaseline());
  assert.equal(sockets[1]!.sent.length, 1);
  assert.equal(client.current.selectedCardId, null);
  client.close();
});
function playing(sequence = 1) {
  const value = penaltyBaseline(sequence);
  Object.assign(value.view, { procedure: null });
  Object.assign(value.view.state, {
    phase: { type: 'round', number: 1, targetSize: 3, turnSeatId: 'other' },
    table: [{ id: 'bottom', face: { suit: 'spades', rank: 14 } }],
  });
  return value;
}
test('play/take/stump clicks capture exact routes without turn, beat or opening-right solvers', () => {
  const { client, sockets } = fixture();
  client.connect();
  const socket = sockets[0]!;
  socket.deliver(playing());
  for (const [type, cardId] of [
    ['play-card', 'donation'],
    ['take-bottom', undefined],
    ['open-stump', 'stump'],
  ] as const) {
    if (type === 'play-card') client.playCard(cardId!);
    else if (type === 'take-bottom') client.takeBottom();
    else client.openStump(cardId!);
    const command = socket.sent.at(-1) as { requestId: string };
    assert.deepEqual(command, {
      protocolVersion: 1,
      requestId: command.requestId,
      intent: { type, gameId: 'assigned-game', branchId: 'branch', ...(cardId ? { cardId } : {}) },
    });
    const count = socket.sent.length;
    client.takeBottom();
    assert.equal(socket.sent.length, count, 'single flight');
    assert.equal(client.current.view?.state?.own.hand.length, 2, 'no optimistic movement');
    socket.deliver({
      protocolVersion: 1,
      type: 'command-ack',
      requestId: command.requestId,
      result: {
        type: 'accepted',
        outcome: 'violation',
        duplicate: false,
        head: { gameId: 'historical', branchId: 'old', version: 99 },
      },
    });
    assert.equal(client.current.moveStatus, 'violation');
    assert.equal(client.current.view?.head.version, 1);
  }
  const count = socket.sent.length;
  client.playCard('stump');
  client.openStump('foreign');
  assert.equal(socket.sent.length, count, 'only own command handles');
  const blocked = playing(2);
  Object.assign(blocked.view, { procedure: penaltyBaseline().view.procedure });
  socket.deliver(blocked);
  client.playCard('donation');
  client.takeBottom();
  client.openStump('stump');
  assert.equal(socket.sent.length, count, 'procedures block gameplay');
  client.close();
});
test('technical play settling is bound to one own attempt, never a pending, unrelated or uncertain command', () => {
  const { client, sockets, timeout } = fixture();
  const motion = new TableMotion();
  const visible = () => motion.current;
  client.subscribe((next) => motion.receive(next));
  client.connect();
  const socket = sockets[0]!;
  socket.deliver(playing());
  client.playCard('donation');
  const request = socket.sent.at(-1) as { requestId: string };
  assert.equal(motion.current, null, 'no optimistic return or success');
  assert.deepEqual(client.current.playAttempt, {
    requestId: request.requestId,
    head: { gameId: 'assigned-game', branchId: 'branch', version: 1 },
    seatId: 'own',
    cardId: 'donation',
    index: 0,
  });
  const reject = (requestId: string) => ({
    protocolVersion: 1,
    type: 'command-ack',
    requestId,
    result: {
      type: 'rejected',
      code: 'wrong-phase',
      head: { gameId: 'assigned-game', branchId: 'branch', version: 1 },
    },
  });
  socket.deliver(reject('unrelated'));
  assert.equal(motion.current, null);
  let receipt = false;
  socket.listeners.get('server-message')!(reject(request.requestId), 'nonce', (nonce: string) => {
    assert.equal(nonce, 'nonce');
    assert.equal(motion.current, null, 'receipt precedes cosmetic publication');
    receipt = true;
  });
  assert.equal(receipt, true);
  const returned = visible();
  assert.ok(returned?.type === 'return');
  assert.equal(returned.card.id, 'donation');
  assert.equal(client.current.view?.state?.own.hand.length, 2);
  motion.consume(request.requestId);
  socket.deliver(playing(2));
  assert.equal(motion.current, null, 'same-head publication cannot restart settling');
  client.takeBottom();
  assert.equal(client.current.playAttempt, null);
  socket.deliver(reject((socket.sent.at(-1) as { requestId: string }).requestId));
  assert.equal(motion.current, null, 'non-play rejection never reuses an old card');
  client.playCard('donation');
  timeout();
  assert.equal(client.current.playAttempt, null);
  assert.equal(motion.current, null);
  client.connect();
  sockets[1]!.deliver(playing());
  assert.equal(motion.current, null);
  assert.equal(sockets[1]!.sent.length, 1, 'state-only resync, no retry or movement');
  client.close();
});

test('play motion requires exact fresh commit metadata; accepted violations settle only a retained own slot without conflating technical rejection', () => {
  const { client, sockets } = fixture();
  const motion = new TableMotion();
  const visible = () => motion.current;
  client.subscribe((next) => motion.receive(next));
  client.connect();
  const socket = sockets[0]!;
  socket.deliver(playing());
  const state = (sequence: number, version: number, paused = false) => {
    const message = playing(sequence);
    message.view.head.version = version;
    message.view.control.paused = paused;
    return message;
  };
  const action = (
    sequence: number,
    version: number,
    commandId: string,
    observations: object[],
  ) => ({
    protocolVersion: 1,
    type: 'action',
    delivery: { epoch: 'opaque', sequence },
    view: {
      head: { gameId: 'assigned-game', branchId: 'branch', version },
      commandId,
      observations,
    },
  });
  socket.deliver(
    action(2, 99, 'bad-head', [{ type: 'card-played', seatId: 'other', card: donationCard }]),
  );
  socket.deliver(state(3, 2));
  assert.equal(motion.current, null);
  client.playCard('donation');
  const request = socket.sent.at(-1) as { requestId: string };
  socket.deliver(
    action(4, 3, request.requestId, [{ type: 'violation', seatId: 'own', reason: 'invalid-beat' }]),
  );
  assert.equal(motion.current, null, 'ordinary action/state gap does not commit motion');
  socket.deliver(state(5, 3));
  assert.equal(visible()?.type, 'return');
  const original = visible();
  socket.deliver({
    protocolVersion: 1,
    type: 'command-ack',
    requestId: request.requestId,
    result: {
      type: 'accepted',
      outcome: 'violation',
      duplicate: false,
      head: { gameId: 'assigned-game', branchId: 'branch', version: 3 },
    },
  });
  assert.equal(client.current.moveStatus, 'violation');
  assert.equal(motion.current, original, 'ack does not restart a committed violation cue');
  socket.deliver(
    action(6, 4, 'fresh-play', [{ type: 'card-played', seatId: 'other', card: donationCard }]),
  );
  socket.deliver(state(7, 4));
  assert.equal(visible()?.type, 'play');
  socket.deliver(state(8, 4, true));
  assert.equal(motion.current, null, 'same-head suspension clears even a still-public face');
  socket.deliver(state(9, 4));
  assert.equal(motion.current, null, 'resume cannot replay retained observations');
  client.close();
});

test('bottom pickup waits for its exact committed baseline, consumes feedback once and cancels on suspension', () => {
  const { client, sockets } = fixture();
  const motion = new TableMotion();
  const visible = () => motion.current;
  client.subscribe((next) => motion.receive(next));
  client.connect();
  const socket = sockets[0]!;
  socket.deliver(playing());
  const action = (sequence: number, version: number, commandId: string) => ({
    protocolVersion: 1,
    type: 'action',
    delivery: { epoch: 'opaque', sequence },
    view: {
      head: { gameId: 'assigned-game', branchId: 'branch', version },
      commandId,
      observations: [{ type: 'bottom-taken', seatId: 'own', card: donationCard, automatic: false }],
    },
  });
  const state = (sequence: number, version: number, paused = false) => {
    const message = playing(sequence);
    message.view.head.version = version;
    message.view.control.paused = paused;
    return message;
  };
  socket.deliver(action(2, 99, 'wrong-head'));
  socket.deliver(state(3, 2));
  assert.equal(motion.current, null);
  client.takeBottom();
  const request = socket.sent.at(-1) as { requestId: string };
  socket.deliver(action(4, 3, request.requestId));
  assert.equal(motion.current, null, 'fresh feedback is not yet a commit');
  socket.deliver(state(5, 3));
  assert.equal(visible()?.type, 'pickup');
  const original = visible();
  socket.deliver({
    protocolVersion: 1,
    type: 'command-ack',
    requestId: request.requestId,
    result: {
      type: 'accepted',
      outcome: 'played',
      duplicate: false,
      head: client.current.view!.head,
    },
  });
  assert.equal(
    client.current.moveStatus,
    'played',
    'receipt is independent of cosmetic completion',
  );
  assert.equal(motion.current, original);
  motion.consume(request.requestId);
  socket.deliver(state(6, 3));
  assert.equal(motion.current, null, 'same-head state cannot replay pickup');
  socket.deliver(action(7, 4, 'fresh-take'));
  socket.deliver(state(8, 4));
  assert.equal(visible()?.type, 'pickup');
  socket.deliver(state(9, 4, true));
  assert.equal(motion.current, null);
  socket.deliver(state(10, 4));
  assert.equal(motion.current, null, 'resume cannot replay pickup');
  client.close();
});

test('one committed play can explain multiple automatic pickups without changing the fixed round target', () => {
  const { client, sockets } = fixture();
  const motion = new TableMotion();
  const visible = () => motion.current;
  client.subscribe((next) => motion.receive(next));
  client.connect();
  const socket = sockets[0]!;
  socket.deliver(playing());
  socket.deliver({
    protocolVersion: 1,
    type: 'action',
    delivery: { epoch: 'opaque', sequence: 2 },
    view: {
      head: { gameId: 'assigned-game', branchId: 'branch', version: 2 },
      commandId: 'play-and-pickups',
      observations: [
        { type: 'card-played', seatId: 'other', card: donationCard },
        {
          type: 'bottom-taken',
          seatId: 'own',
          card: playing().view.state.table[0],
          automatic: true,
        },
        { type: 'bottom-taken', seatId: 'other', card: donationCard, automatic: true },
      ],
    },
  });
  assert.equal(motion.current, null);
  const after = playing(3);
  after.view.head.version = 2;
  socket.deliver(after);
  assert.equal(visible()?.type, 'play', 'existing play explanation is preserved');
  assert.deepEqual(
    visible()?.pickups?.map((p) => [p.seatId, p.tableSize]),
    [
      ['own', 2],
      ['other', 1],
    ],
  );
  assert.equal(client.current.view?.state?.round?.targetSize, 3);
  socket.disconnect();
  assert.equal(motion.current, null, 'the whole atomic group cancels together');
  client.close();
});

test('pickup groups fail closed on unavailable rendering, uncertainty, rollback, procedure, epoch and state-only jumps', () => {
  for (const interruption of [
    'unavailable',
    'uncertain',
    'rollback',
    'procedure',
    'epoch',
    'jump',
  ] as const) {
    const { client, sockets, timeout } = fixture();
    const motion = new TableMotion();
    client.subscribe((next) => motion.receive(next));
    client.connect();
    const socket = sockets[0]!;
    socket.deliver(playing());
    const action = (sequence: number, version: number, commandId: string) => ({
      protocolVersion: 1,
      type: 'action',
      delivery: { epoch: 'opaque', sequence },
      view: {
        head: { gameId: 'assigned-game', branchId: 'branch', version },
        commandId,
        observations: [
          {
            type: 'bottom-taken',
            seatId: 'own',
            card: playing().view.state.table[0],
            automatic: false,
          },
        ],
      },
    });
    socket.deliver(action(2, 2, 'take'));
    const after = playing(3);
    after.view.head.version = 2;
    socket.deliver(after);
    assert.equal(motion.current?.type, 'pickup', interruption);
    if (interruption === 'unavailable') motion.setAvailable(client.current.view!, false);
    else if (interruption === 'uncertain') {
      client.takeBottom();
      timeout();
    } else if (interruption === 'rollback')
      socket.deliver({
        protocolVersion: 1,
        type: 'rollback-notice',
        delivery: { epoch: 'rollback', sequence: 1 },
        notice: {
          actorId: 'own',
          target: {
            expected: { gameId: 'assigned-game', branch: 1, version: 2 },
            beforeActionVersion: 1,
          },
          head: { gameId: 'assigned-game', branch: 2, version: 0 },
        },
      });
    else if (interruption === 'procedure') {
      const message = penaltyBaseline(4);
      message.view.head.version = 2;
      socket.deliver(message);
    } else {
      const message = playing(4);
      message.view.head.version = interruption === 'jump' ? 3 : 2;
      if (interruption === 'epoch') {
        message.delivery.epoch = 'replacement';
        message.delivery.sequence = 1;
      }
      socket.deliver(message);
    }
    assert.equal(motion.current, null, interruption);
    if (interruption === 'unavailable') {
      // A fresh action received while unavailable must not be replayed on recovery.
      socket.deliver(action(4, 3, 'unpainted-take'));
      const message = playing(5);
      message.view.head.version = 3;
      socket.deliver(message);
      motion.setAvailable(client.current.view!, true);
      assert.equal(motion.current, null);
    }
    client.close();
  }
});

test('legal stump motion waits for the exact commit and retains the chosen old own slot without delaying receipts or replaying', () => {
  const { client, sockets } = fixture();
  const motion = new TableMotion();
  const visible = () => motion.current;
  client.subscribe((next) => motion.receive(next));
  client.connect();
  const socket = sockets[0]!;
  const card = { ...donationCard, id: 'second-stump' };
  const state = (sequence: number, version: number, opened = false, paused = false) => {
    const message = playing(sequence);
    message.view.head.version = version;
    message.view.control.paused = paused;
    message.view.state.own.hand = opened ? [card] : [];
    message.view.state.own.stumps = opened ? ['first-stump'] : ['first-stump', 'second-stump'];
    message.view.state.players[0]!.handCount = opened ? 1 : 0;
    message.view.state.players[0]!.stumpCount = opened ? 1 : 2;
    return message;
  };
  const action = (sequence: number, version: number, commandId: string) => ({
    protocolVersion: 1,
    type: 'action',
    delivery: { epoch: 'opaque', sequence },
    view: {
      head: { gameId: 'assigned-game', branchId: 'branch', version },
      commandId,
      observations: [{ type: 'stump-opened', seatId: 'own', card }],
    },
  });
  socket.deliver(state(1, 1));
  socket.deliver(action(2, 99, 'wrong-head'));
  socket.deliver(state(3, 2));
  assert.equal(motion.current, null);
  client.openStump('second-stump');
  const request = socket.sent.at(-1) as { requestId: string };
  socket.deliver(action(4, 3, request.requestId));
  assert.equal(motion.current, null, 'fresh legal feedback is not the committed destination');
  socket.deliver(state(5, 3, true));
  assert.deepEqual(visible(), {
    type: 'open',
    key: request.requestId,
    head: { gameId: 'assigned-game', branchId: 'branch', version: 3 },
    seatId: 'own',
    card,
    index: 1,
    stumpCount: 2,
  });
  const original = visible();
  socket.deliver({
    protocolVersion: 1,
    type: 'command-ack',
    requestId: request.requestId,
    result: {
      type: 'accepted',
      outcome: 'played',
      duplicate: false,
      head: client.current.view!.head,
    },
  });
  assert.equal(client.current.moveStatus, 'played');
  assert.equal(motion.current, original, 'acknowledgment neither waits nor restarts');
  socket.deliver(state(6, 3, true));
  assert.equal(motion.current, original);
  motion.consume(request.requestId);
  socket.deliver(state(7, 3, true));
  assert.equal(motion.current, null, 'same-head feedback cannot replay the opening');
  client.close();
});

test('opponent opening uses no private face or guessed slot and fails closed on missing commit, count-only updates and reset boundaries', () => {
  for (const interruption of [
    'pause',
    'disconnect',
    'uncertain',
    'epoch',
    'rollback',
    'procedure',
    'jump',
    'unavailable',
    'unchanged-count',
    'count-only',
  ] as const) {
    const { client, sockets, timeout } = fixture();
    const motion = new TableMotion();
    const visible = () => motion.current;
    client.subscribe((next) => motion.receive(next));
    client.connect();
    const socket = sockets[0]!;
    const state = (sequence: number, version: number, opened = false) => {
      const message = playing(sequence);
      message.view.head.version = version;
      message.view.state.players[1]!.stumpCount = opened ? 1 : 2;
      message.view.state.players[1]!.handCount = opened ? 4 : 3;
      return message;
    };
    const action = (sequence: number, version: number, commandId: string) => ({
      protocolVersion: 1,
      type: 'action',
      delivery: { epoch: 'opaque', sequence },
      view: {
        head: { gameId: 'assigned-game', branchId: 'branch', version },
        commandId,
        observations: [{ type: 'stump-opened', seatId: 'other', card: null }],
      },
    });
    socket.deliver(state(1, 1));
    if (interruption === 'count-only') {
      socket.deliver(state(2, 2, true));
      assert.equal(motion.current, null, 'counts never establish movement');
      client.close();
      continue;
    }
    socket.deliver(action(2, 2, 'open'));
    socket.deliver(state(3, 2, interruption !== 'unchanged-count'));
    if (interruption === 'unchanged-count') {
      assert.equal(motion.current, null, 'a stale destination cannot commit the effect');
      client.close();
      continue;
    }
    assert.equal(visible()?.type, 'open');
    assert.deepEqual(visible(), {
      type: 'open',
      key: 'open',
      head: client.current.view!.head,
      seatId: 'other',
      card: null,
      index: null,
      stumpCount: 2,
    });
    if (interruption === 'disconnect') socket.disconnect();
    else if (interruption === 'uncertain') {
      client.openStump('stump');
      timeout();
    } else if (interruption === 'unavailable') motion.setAvailable(client.current.view!, false);
    else if (interruption === 'procedure') {
      const message = penaltyBaseline(4);
      message.view.head.version = 2;
      socket.deliver(message);
    } else if (interruption === 'rollback')
      socket.deliver({
        protocolVersion: 1,
        type: 'rollback-notice',
        delivery: { epoch: 'rollback', sequence: 1 },
        notice: {
          actorId: 'own',
          target: {
            expected: { gameId: 'assigned-game', branch: 1, version: 2 },
            beforeActionVersion: 1,
          },
          head: { gameId: 'assigned-game', branch: 2, version: 0 },
        },
      });
    else {
      const message = state(4, interruption === 'jump' ? 3 : 2, true);
      if (interruption === 'pause') message.view.control.paused = true;
      if (interruption === 'epoch') {
        message.delivery.epoch = 'new';
        message.delivery.sequence = 1;
      }
      socket.deliver(message);
    }
    assert.equal(motion.current, null, interruption);
    if (interruption === 'unavailable') {
      socket.deliver(action(4, 3, 'unpainted'));
      socket.deliver(state(5, 3, true));
      motion.setAvailable(client.current.view!, true);
      assert.equal(motion.current, null, 'render recovery cannot replay a skipped opening');
    }
    client.close();
  }
});

test('penalty reservations stay put; a fresh completed transfer waits for the exact commit and never delays receipts or replays', () => {
  const { client, sockets } = fixture();
  const motion = new TableMotion();
  const visible = () => motion.current;
  client.subscribe((next) => motion.receive(next));
  client.connect();
  const socket = sockets[0]!;
  socket.deliver(penaltyBaseline());
  client.selectPenaltyCard('donation');
  client.respondToPenalty('donation');
  const request = socket.sent.at(-1) as { requestId: string };
  socket.deliver({
    protocolVersion: 1,
    type: 'command-ack',
    requestId: request.requestId,
    result: {
      type: 'accepted',
      outcome: 'played',
      duplicate: false,
      head: client.current.view!.head,
    },
  });
  assert.equal(client.current.penaltyStatus, 'accepted');
  const reserved = penaltyBaseline(2);
  reserved.view.procedure.ownResponse = { type: 'card', card: donationCard };
  socket.deliver(reserved);
  assert.equal(motion.current, null, 'acknowledgment and reservation never move a card');
  assert.equal(client.current.view?.state?.own.hand.length, 2);
  socket.deliver({
    protocolVersion: 1,
    type: 'action',
    delivery: { epoch: 'opaque', sequence: 3 },
    view: {
      head: { gameId: 'assigned-game', branchId: 'branch', version: 2 },
      commandId: 'complete',
      observations: [
        { type: 'penalty-transfer', fromSeatId: 'own', toSeatId: 'other', card: donationCard },
      ],
    },
  });
  assert.equal(motion.current, null, 'the observation alone is not the committed destination');
  const after = playing(4);
  after.view.head.version = 2;
  after.view.state.own.hand = [after.view.state.own.hand[1]!];
  after.view.state.players[0]!.handCount = 1;
  socket.deliver(after);
  assert.deepEqual(visible(), {
    type: 'transfer',
    key: 'complete',
    head: after.view.head,
    seatId: 'other',
    fromSeatId: 'own',
    card: donationCard,
  });
  const original = visible();
  const same = playing(5);
  same.view.head.version = 2;
  socket.deliver(same);
  assert.equal(motion.current, original, 'same-head publication cannot restart motion');
  motion.consume('complete');
  const again = playing(6);
  again.view.head.version = 2;
  socket.deliver(again);
  assert.equal(motion.current, null);
  client.close();
});

test('recipient transfer motion groups all authorized completed donations from one exact action', () => {
  const { client, sockets } = fixture();
  const motion = new TableMotion();
  const visible = () => motion.current;
  client.subscribe((next) => motion.receive(next));
  client.connect();
  const socket = sockets[0]!;
  const before = penaltyBaseline();
  before.view.procedure.recipientId = 'own';
  before.view.procedure.eligibleSeatIds = ['other', 'third'];
  socket.deliver(before);
  const gifts = [
    { fromSeatId: 'other', toSeatId: 'own', card: { ...donationCard, id: 'gift-1' } },
    {
      fromSeatId: 'third',
      toSeatId: 'own',
      card: { id: 'gift-2', face: { suit: 'spades', rank: 6 } },
    },
  ];
  socket.deliver({
    protocolVersion: 1,
    type: 'action',
    delivery: { epoch: 'opaque', sequence: 2 },
    view: {
      head: { gameId: 'assigned-game', branchId: 'branch', version: 2 },
      commandId: 'complete',
      observations: gifts.map((gift) => ({ type: 'penalty-transfer', ...gift })),
    },
  });
  const after = playing(3);
  after.view.head.version = 2;
  after.view.state.own.hand.push(...gifts.map((gift) => gift.card));
  after.view.state.players[0]!.handCount = 4;
  socket.deliver(after);
  assert.equal(visible()?.type, 'transfer');
  assert.deepEqual(visible()?.transfers, [{ head: after.view.head, ...gifts[1] }]);
  socket.disconnect();
  assert.equal(motion.current, null, 'all private faces cancel together');
  client.close();
});

test('transfer motion rejects mismatched heads, missing/paused sources and blocked destinations, then cancels on every reset boundary', () => {
  for (const boundary of [
    'wrong-head',
    'no-source',
    'paused-source',
    'next-procedure',
    'count-only',
    'epoch',
    'pause',
    'rollback',
    'uncertain',
    'unavailable',
  ] as const) {
    const { client, sockets, timeout } = fixture();
    const motion = new TableMotion();
    const visible = () => motion.current;
    client.subscribe((next) => motion.receive(next));
    client.connect();
    const socket = sockets[0]!;
    const source = boundary === 'no-source' ? playing() : penaltyBaseline();
    if (boundary === 'paused-source') {
      source.view.control.paused = true;
      source.view.procedure.timer.paused = true;
    }
    socket.deliver(source);
    assert.equal(client.current.status, 'observing', 'source must be a valid authorized baseline');
    if (boundary === 'unavailable') motion.setAvailable(client.current.view!, false);
    if (boundary !== 'count-only')
      socket.deliver({
        protocolVersion: 1,
        type: 'action',
        delivery: { epoch: 'opaque', sequence: 2 },
        view: {
          head: {
            gameId: 'assigned-game',
            branchId: 'branch',
            version: boundary === 'wrong-head' ? 99 : 2,
          },
          commandId: 'complete',
          observations: [
            { type: 'penalty-transfer', fromSeatId: 'own', toSeatId: 'other', card: donationCard },
          ],
        },
      });
    const after =
      boundary === 'next-procedure'
        ? penaltyBaseline(3, 'queued')
        : playing(boundary === 'count-only' ? 2 : 3);
    after.view.head.version = 2;
    socket.deliver(after);
    if (
      [
        'wrong-head',
        'no-source',
        'paused-source',
        'next-procedure',
        'count-only',
        'unavailable',
      ].includes(boundary)
    ) {
      assert.equal(motion.current, null, boundary);
      if (boundary === 'unavailable') motion.setAvailable(client.current.view!, true);
      const refreshed = playing(boundary === 'count-only' ? 3 : 4);
      refreshed.view.head.version = 2;
      socket.deliver(refreshed);
      assert.equal(motion.current, null, 'skipped feedback cannot replay');
      client.close();
      continue;
    }
    assert.equal(visible()?.type, 'transfer');
    if (boundary === 'uncertain') {
      client.takeBottom();
      timeout();
    } else if (boundary === 'rollback')
      socket.deliver({
        protocolVersion: 1,
        type: 'rollback-notice',
        delivery: { epoch: 'rollback', sequence: 1 },
        notice: {
          actorId: 'own',
          target: {
            expected: { gameId: 'assigned-game', branch: 1, version: 2 },
            beforeActionVersion: 1,
          },
          head: { gameId: 'assigned-game', branch: 2, version: 0 },
        },
      });
    else {
      const message = playing(4);
      message.view.head.version = 2;
      if (boundary === 'epoch') {
        message.delivery.epoch = 'replacement';
        message.delivery.sequence = 1;
      }
      if (boundary === 'pause') message.view.control.paused = true;
      socket.deliver(message);
    }
    assert.equal(motion.current, null, boundary);
    client.close();
  }
});

test('discard motion requires a fresh exact committed public stack completion, keeps the prior fixed target and never delays receipts or replays', () => {
  const { client, sockets } = fixture();
  const motion = new TableMotion();
  const visible = () => motion.current;
  client.subscribe((next) => motion.receive(next));
  client.connect();
  const socket = sockets[0]!;
  const before = playing();
  Object.assign(before.view.state, {
    table: [
      { id: 'bottom', face: { suit: 'hearts', rank: 6 } },
      { id: 'middle', face: { suit: 'hearts', rank: 7 } },
    ],
  });
  socket.deliver(before);
  client.playCard('donation');
  const request = socket.sent.at(-1) as { requestId: string };
  socket.deliver({
    protocolVersion: 1,
    type: 'action',
    delivery: { epoch: 'opaque', sequence: 2 },
    view: {
      head: { gameId: 'assigned-game', branchId: 'branch', version: 2 },
      commandId: request.requestId,
      observations: [{ type: 'card-played', seatId: 'own', card: donationCard }],
    },
  });
  assert.equal(motion.current, null, 'no departure during the action/state gap');
  socket.deliver({
    protocolVersion: 1,
    type: 'command-ack',
    requestId: request.requestId,
    result: {
      type: 'accepted',
      outcome: 'played',
      duplicate: false,
      head: { gameId: 'assigned-game', branchId: 'branch', version: 2 },
    },
  });
  assert.equal(client.current.moveStatus, 'played', 'acknowledgment never waits for motion');
  assert.equal(motion.current, null, 'acknowledgment is not a baseline');
  const after = playing(3);
  after.view.head.version = 2;
  after.view.state.table = [];
  after.view.state.discardCount = 3;
  after.view.state.players[2]!.status = 'won';
  after.view.state.players[2]!.handCount = 0;
  after.view.state.players[2]!.stumpCount = 0;
  Object.assign(after.view.state, {
    phase: { type: 'between-rounds', leaderId: 'own', nextRoundNumber: 2 },
  });
  socket.deliver(after);
  assert.equal(visible()?.type, 'play', 'fresh played-face explanation remains in the same group');
  assert.equal(
    visible()?.discard,
    3,
    'completion uses the prior target, not the two remaining active seats',
  );
  const original = visible();
  const same = structuredClone(after);
  same.delivery.sequence = 4;
  socket.deliver(same);
  assert.equal(motion.current, original);
  motion.consume(request.requestId);
  same.delivery.sequence = 5;
  socket.deliver(same);
  assert.equal(motion.current, null, 'same-head state never replays the departure');
  client.close();
});

test('discard proof fails closed for count-only changes, pickups, mismatched heads and ambiguous public stack transitions', () => {
  for (const variant of [
    'state-only',
    'no-observation',
    'pickup',
    'wrong-head',
    'head-jump',
    'wrong-delta',
    'short-source',
    'duplicate-card',
    'mixed-feedback',
    'retained-table',
    'unfinished-round',
    'paused',
    'unavailable',
  ] as const) {
    const { client, sockets } = fixture();
    const motion = new TableMotion();
    const visible = () => motion.current;
    client.subscribe((next) => motion.receive(next));
    client.connect();
    const socket = sockets[0]!;
    const before = playing();
    Object.assign(before.view.state, {
      table: [
        { id: 'bottom', face: { suit: 'hearts', rank: 6 } },
        { id: 'middle', face: { suit: 'hearts', rank: 7 } },
      ],
    });
    if (variant === 'pickup' || variant === 'short-source') before.view.state.table.pop();
    socket.deliver(before);
    assert.equal(client.current.status, 'observing');
    if (variant === 'unavailable') motion.setAvailable(client.current.view!, false);
    if (variant !== 'state-only') {
      let observations: object[] = [{ type: 'card-played', seatId: 'own', card: donationCard }];
      if (variant === 'no-observation') observations = [];
      if (variant === 'pickup')
        observations = [
          {
            type: 'bottom-taken',
            seatId: 'own',
            card: before.view.state.table[0],
            automatic: false,
          },
        ];
      if (variant === 'duplicate-card')
        observations = [{ type: 'card-played', seatId: 'other', card: before.view.state.table[1] }];
      if (variant === 'mixed-feedback')
        observations.push({ type: 'stump-opened', seatId: 'other', card: null });
      socket.deliver({
        protocolVersion: 1,
        type: 'action',
        delivery: { epoch: 'opaque', sequence: 2 },
        view: {
          head: {
            gameId: 'assigned-game',
            branchId: 'branch',
            version: variant === 'wrong-head' ? 99 : 2,
          },
          commandId: 'candidate',
          observations,
        },
      });
    }
    const after = playing(variant === 'state-only' ? 2 : 3);
    after.view.head.version = variant === 'head-jump' ? 3 : 2;
    after.view.state.table =
      variant === 'retained-table' ? before.view.state.table.slice(0, 1) : [];
    after.view.state.discardCount = variant === 'wrong-delta' ? 2 : variant === 'pickup' ? 0 : 3;
    after.view.control.paused = variant === 'paused';
    if (variant !== 'unfinished-round')
      Object.assign(after.view.state, {
        phase: { type: 'between-rounds', leaderId: 'own', nextRoundNumber: 2 },
      });
    socket.deliver(after);
    assert.equal(
      client.current.status,
      'observing',
      `${variant}: used fields must be valid, not decoder rejection`,
    );
    assert.equal(visible()?.discard, undefined, variant);
    if (variant === 'unavailable') motion.setAvailable(client.current.view!, true);
    after.delivery.sequence++;
    socket.deliver(after);
    assert.equal(
      visible()?.discard,
      undefined,
      'same-head refresh cannot turn skipped feedback into movement',
    );
    client.close();
  }
});

test('committed discard groups cancel together on newer actions, pause, rollback, epoch, uncertainty and renderer availability', () => {
  for (const boundary of [
    'new-action',
    'pause',
    'rollback',
    'epoch',
    'uncertainty',
    'unavailable',
  ] as const) {
    const { client, sockets, timeout } = fixture();
    const motion = new TableMotion();
    const visible = () => motion.current;
    client.subscribe((next) => motion.receive(next));
    client.connect();
    const socket = sockets[0]!;
    const before = playing();
    Object.assign(before.view.state, {
      table: [
        { id: 'bottom', face: { suit: 'hearts', rank: 6 } },
        { id: 'middle', face: { suit: 'hearts', rank: 7 } },
      ],
    });
    socket.deliver(before);
    const action = (
      sequence: number,
      version: number,
      commandId: string,
      observations: object[],
    ) => ({
      protocolVersion: 1,
      type: 'action',
      delivery: { epoch: 'opaque', sequence },
      view: {
        head: { gameId: 'assigned-game', branchId: 'branch', version },
        commandId,
        observations,
      },
    });
    socket.deliver(
      action(2, 2, 'complete', [
        {
          type: 'card-played',
          seatId: 'other',
          card: { id: 'played-other', face: { suit: 'hearts', rank: 10 } },
        },
      ]),
    );
    const after = playing(3);
    after.view.head.version = 2;
    after.view.state.table = [];
    after.view.state.discardCount = 3;
    Object.assign(after.view.state, {
      phase: { type: 'between-rounds', leaderId: 'own', nextRoundNumber: 2 },
    });
    socket.deliver(after);
    assert.equal(visible()?.discard, 3);
    if (boundary === 'new-action') socket.deliver(action(4, 3, 'unrelated', []));
    if (boundary === 'pause') {
      after.delivery.sequence = 4;
      after.view.control.paused = true;
      socket.deliver(after);
    }
    if (boundary === 'rollback')
      socket.deliver({
        protocolVersion: 1,
        type: 'rollback-notice',
        delivery: { epoch: 'rollback', sequence: 1 },
        notice: {
          actorId: 'own',
          target: {
            expected: { gameId: 'assigned-game', branch: 1, version: 2 },
            beforeActionVersion: 1,
          },
          head: { gameId: 'assigned-game', branch: 2, version: 0 },
        },
      });
    if (boundary === 'epoch') {
      after.delivery.epoch = 'replacement';
      after.delivery.sequence = 1;
      socket.deliver(after);
    }
    if (boundary === 'uncertainty') {
      client.takeBottom();
      timeout();
    }
    if (boundary === 'unavailable') motion.setAvailable(client.current.view!, false);
    assert.equal(motion.current, null, boundary);
    client.close();
  }
});

test('uncertain moves clear face feedback and are not replayed; reset invalidates late acknowledgments', () => {
  const { client, sockets, timeout } = fixture();
  client.connect();
  sockets[0]!.deliver(playing());
  client.playCard('donation');
  const original = sockets[0]!.sent.at(-1) as { requestId: string };
  timeout();
  assert.equal(client.current.status, 'uncertain');
  assert.equal(client.current.moveStatus, 'uncertain');
  assert.equal(client.current.peek, null);
  client.connect();
  sockets[1]!.deliver(playing());
  assert.equal(sockets[1]!.sent.length, 1);
  client.takeBottom();
  sockets[1]!.deliver({
    protocolVersion: 1,
    type: 'rollback-notice',
    delivery: { epoch: 'rollback', sequence: 1 },
    notice: {
      actorId: 'own',
      target: {
        expected: { gameId: 'assigned-game', branch: 1, version: 10 },
        beforeActionVersion: 1,
      },
      head: { gameId: 'assigned-game', branch: 2, version: 0 },
    },
  });
  assert.notEqual(client.current.moveStatus, 'pending');
  sockets[1]!.deliver({
    protocolVersion: 1,
    type: 'command-ack',
    requestId: original.requestId,
    result: {
      type: 'accepted',
      outcome: 'played',
      duplicate: true,
      head: { gameId: 'old', branchId: 'old', version: 99 },
    },
  });
  assert.notEqual(client.current.moveStatus, 'played');
  client.close();
});
test('lobby chat survives denied game visibility on the same socket and never installs post context as game state', () => {
  const { client, sockets } = fixture();
  client.connect();
  const socket = sockets[0]!;
  socket.deliver({ protocolVersion: 1, type: 'error', code: 'unauthorized' });
  assert.equal(client.current.status, 'attached');
  client.postChat('hello');
  const post = socket.sent.at(-1) as { requestId: string; intent: { messageId: string } };
  socket.deliver({
    protocolVersion: 1,
    type: 'rollback-notice',
    delivery: { epoch: 'rollback', sequence: 1 },
    notice: {
      actorId: 'own',
      target: {
        expected: { gameId: 'assigned-game', branch: 1, version: 10 },
        beforeActionVersion: 1,
      },
      head: { gameId: 'assigned-game', branch: 2, version: 0 },
    },
  });
  socket.deliver({
    protocolVersion: 1,
    type: 'chat-page',
    requestId: post.requestId,
    messages: [
      {
        id: post.intent.messageId,
        lobbyId: 'lobby',
        authorSeatId: 'own',
        text: 'hello',
        sequence: '9',
        atMs: 1000,
        context: {
          head: { gameId: 'abandoned', branchId: 'old', version: 99 },
          scope: 'round',
          scopeNumber: 2,
        },
      },
    ],
  });
  assert.equal(client.current.view, null);
  assert.equal(client.current.chat.lastPost?.context.head?.gameId, 'abandoned');
  assert.equal(client.current.chat.cursor, '0');
  client.close();
});
test('lost chat reply retains exact durable message identity across fenced reconnect without automatic replay', () => {
  const { client, sockets, timeout } = fixture();
  client.connect();
  sockets[0]!.deliver({ protocolVersion: 1, type: 'error', code: 'unavailable' });
  client.postChat('verbatim\r\n');
  const first = sockets[0]!.sent.at(-1) as { intent: object };
  timeout();
  assert.equal(client.current.chat.retry, true);
  client.connect();
  sockets[1]!.deliver({ protocolVersion: 1, type: 'error', code: 'unavailable' });
  assert.equal(sockets[1]!.sent.length, 1);
  client.postChat('changed');
  assert.equal(sockets[1]!.sent.length, 1);
  client.retryChat();
  assert.deepEqual((sockets[1]!.sent.at(-1) as { intent: object }).intent, first.intent);
  client.close();
});
test('idle stream updates cannot release another UI operation guard; malformed receipts fail closed', () => {
  const { client, sockets, busy } = fixture();
  client.connect();
  sockets[0]!.deliver(baseline());
  const transitions = [...busy];
  sockets[0]!.deliver(baseline(2, true));
  assert.deepEqual(busy, transitions);
  sockets[0]!.listeners.get('server-message')?.(baseline(3), 17, () =>
    assert.fail('Invalid nonce'),
  );
  assert.equal(client.current.status, 'failed');
  assert.equal(client.current.view, null);
  client.close();
});
function finished(sequence = 1, result: object = { type: 'last-player', loserId: 'other' }) {
  const value = dealing(sequence);
  const state = (
    value.view as unknown as { state: { phase: object; players: { status: string }[] } }
  ).state;
  state.phase = { type: 'finished', result };
  state.players[0]!.status = 'won';
  value.view.transient.initialRecipientNotice = false;
  return value;
}
test('successor captures exact finished raw head, survives failed start and reconnect/fork, never installs historical acknowledgment', () => {
  const { client, sockets, storage, makeClient } = fixture();
  client.connect();
  sockets[0]!.deliver(finished());
  client.startNext();
  const original = sockets[0]!.sent.at(-1) as { requestId: string; intent: { expected: object } };
  assert.deepEqual(original.intent.expected, {
    gameId: 'assigned-game',
    branchId: 'branch',
    version: 0,
  });
  assert.equal(storage.size, 0, 'successor adds no persistence format');
  sockets[0]!.deliver({
    protocolVersion: 1,
    type: 'match-start-ack',
    requestId: original.requestId,
    result: { type: 'rejected', code: 'unavailable' },
  });
  assert.equal(client.current.view?.state?.phase, 'finished');
  client.startNext();
  assert.deepEqual(sockets[0]!.sent.at(-1), original);
  sockets[0]!.disconnect();
  client.connect();
  const fork = finished();
  fork.view.head.branchId = 'fork';
  sockets[1]!.deliver(fork);
  assert.equal(sockets[1]!.sent.length, 1, 'no automatic resend');
  client.startNext();
  assert.deepEqual(sockets[1]!.sent.at(-1), original, 'explicit retry never retargets fork');
  sockets[1]!.deliver({
    protocolVersion: 1,
    type: 'match-start-ack',
    requestId: original.requestId,
    result: { type: 'started', gameId: 'historical-game', duplicate: true },
  });
  assert.equal(client.current.view, null);
  const successor = dealing();
  successor.view.head.gameId = 'actual-successor';
  sockets[2]!.deliver(successor);
  assert.equal(currentView(client)?.head.gameId, 'actual-successor');
  assert.equal(client.current.draw, null);
  client.startNext();
  assert.deepEqual(
    sockets[2]!.sent.at(-1),
    original,
    'receipt remains explicitly retryable after actual adoption',
  );
  assert.equal(makeClient().current.successorRetry, false, 'reload loses mounted-memory locator');
  client.close();
});
test('successor requires owner confirmed finished baseline, never assigned null or ongoing game', () => {
  const { client, sockets } = fixture();
  client.startNext();
  client.connect();
  sockets[0]!.deliver(baseline());
  client.startNext();
  assert.equal(sockets[0]!.sent.length, 1);
  sockets[0]!.deliver(dealing(2));
  client.startNext();
  assert.equal(sockets[0]!.sent.length, 1);
  client.close();
});

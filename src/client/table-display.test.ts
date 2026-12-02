import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TableDisplay } from './table-display.ts';
import type { GameSnapshot } from './game-stream.ts';
import type { ConnectionState } from './game-connection.ts';

type Publication = Pick<
  ConnectionState,
  'view' | 'status' | 'assigned' | 'interactionRevision' | 'actionHead'
>;
function view(): GameSnapshot {
  return {
    head: { gameId: 'game', branchId: 'branch', version: 10 },
    paused: false,
    hasProcedure: false,
    initialRecipientNotice: true,
    reveal: {
      card: { id: 'reveal', face: { rank: 8, suit: 'clubs' } },
      recipientId: 'other',
      expiresAt: 2000,
    },
    penalty: null,
    ballot: null,
    withdrawal: null,
    replacementVote: null,
    connections: [{ seatId: 'own', connected: true, controller: 'human' }],
    state: {
      own: { hand: [{ id: 'own-card', face: { rank: 9, suit: 'hearts' } }], stumps: ['closed'] },
      phase: 'round',
      result: null,
      table: [],
      leaderId: null,
      round: { number: 1, targetSize: 2, turnSeatId: 'own' },
      deckCount: 0,
      tableCount: 0,
      discardCount: 0,
      players: [{ id: 'own', status: 'active', handCount: 1, stumpCount: 1 }],
    },
  };
}
function publication(overrides: Partial<Publication> = {}): Publication {
  return {
    view: view(),
    status: 'observing',
    assigned: true,
    interactionRevision: 1,
    actionHead: null,
    ...overrides,
  };
}
const head = { gameId: 'game', branchId: 'branch', version: 11 };
const gap = (overrides: Partial<Publication> = {}) =>
  publication({ view: null, actionHead: head, ...overrides });

test('ordinary adjacent action gaps retain only the last committed table, never transient disclosures', () => {
  const display = new TableDisplay();
  display.receive(publication());
  const committed = display.current;
  assert.equal(committed?.state?.own.hand[0]?.id, 'own-card');
  assert.equal(committed?.reveal, null);
  assert.equal(committed?.initialRecipientNotice, false);
  display.receive(gap());
  assert.equal(display.current, committed);
  const next: GameSnapshot = {
    ...view(),
    head,
    state: { ...view().state!, own: { hand: [], stumps: ['closed'] } },
  };
  display.receive(publication({ view: next }));
  assert.equal(display.current?.head.version, 11);
  assert.equal(display.current?.state?.own.hand.length, 0);
});

test('retention cannot cross reset revisions, routes, missing heads or nonadjacent actions', () => {
  for (const change of [
    { interactionRevision: 2 },
    { actionHead: null },
    { actionHead: { ...head, gameId: 'other' } },
    { actionHead: { ...head, branchId: 'rollback' } },
    { actionHead: { ...head, version: 10 } },
    { actionHead: { ...head, version: 12 } },
  ]) {
    const display = new TableDisplay();
    display.receive(publication());
    display.receive(gap(change));
    assert.equal(display.current, null);
    display.receive(gap());
    assert.equal(display.current, null, 'A cleared frame cannot resurrect without a new state');
  }
});

test('disconnect, uncertainty, failure, attaching and unassignment clear the display immediately', () => {
  for (const status of [
    'disconnected',
    'uncertain',
    'failed',
    'connecting',
    'attaching',
    'attached',
    'starting',
  ] as const) {
    const display = new TableDisplay();
    display.receive(publication());
    display.receive(gap({ status }));
    assert.equal(display.current, null);
  }
  const display = new TableDisplay();
  display.receive(publication());
  display.receive(gap({ assigned: false }));
  assert.equal(display.current, null);
});

test('paused/procedure/reveal/finished sources are not retained across gaps; assigned-null state clears', () => {
  for (const changes of [
    { paused: true },
    { hasProcedure: true },
    { state: { ...view().state!, phase: 'trump-reveal' } },
    { state: { ...view().state!, phase: 'finished' } },
  ]) {
    const display = new TableDisplay();
    display.receive(publication({ view: { ...view(), ...changes } }));
    display.receive(gap());
    assert.equal(display.current, null);
  }
  const display = new TableDisplay();
  display.receive(publication());
  display.receive(publication({ view: { ...view(), state: null } }));
  assert.equal(display.current, null);
});

test('dealing and between-rounds frames retain without restoring any procedure payload', () => {
  for (const phase of ['dealing', 'between-rounds']) {
    const display = new TableDisplay();
    display.receive(publication({ view: { ...view(), state: { ...view().state!, phase } } }));
    display.receive(gap());
    assert.equal(display.current?.state?.phase, phase);
    assert.equal(display.current?.penalty, null);
    assert.equal(display.current?.ballot, null);
    assert.equal(display.current?.withdrawal, null);
    assert.equal(display.current?.replacementVote, null);
  }
});

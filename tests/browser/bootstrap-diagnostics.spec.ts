import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { BootstrapDiagnostics, watchBootstrap } from './bootstrap-diagnostics.ts';
import { test as browserTest } from './fixtures.ts';
import { setupGraphical } from './dealing-helpers.ts';

test('bootstrap diagnostics correlate sockets and retain only bounded public lifecycle metadata', () => {
  const diagnostics = new BootstrapDiagnostics();
  diagnostics.frame(
    1,
    'sent',
    '42["client-message",{"requestId":"SECRET","intent":{"type":"resync","lobbyId":"SECRET"}}]',
  );
  diagnostics.frame(
    1,
    'received',
    '421["server-message",{"type":"state","delivery":{"epoch":"epoch","sequence":1,"secret":"SECRET"},"view":{"head":{"gameId":"game","branchId":"branch","version":2,"secret":"SECRET"},"state":{"phase":{"type":"dealing","secret":"SECRET"},"own":{"hand":["SECRET"]}},"control":{"paused":true,"connections":[{"seatId":"seat","connected":false,"controller":"human","secret":"SECRET"}]}}},"SECRET"]',
  );
  diagnostics.closed(1);
  diagnostics.frame(
    2,
    'received',
    '422["server-message",{"type":"error","code":"unavailable","secret":"SECRET"},"SECRET"]',
  );
  expect(diagnostics.entries).toEqual([
    { order: 1, socket: 1, type: 'resync-sent' },
    {
      order: 2,
      socket: 1,
      type: 'state',
      delivery: { epoch: 'epoch', sequence: 1 },
      head: { gameId: 'game', branchId: 'branch', version: 2 },
      phase: 'dealing',
      paused: true,
      connections: [{ seatId: 'seat', connected: false, controller: 'human' }],
    },
    { order: 3, socket: 1, type: 'socket-close' },
    { order: 4, socket: 2, type: 'error', code: 'unavailable' },
  ]);
  expect(JSON.stringify(diagnostics.entries)).not.toContain('SECRET');
  for (let i = 0; i < 100; i++) diagnostics.closed(2);
  expect(diagnostics.entries).toHaveLength(80);
  expect(diagnostics.entries.at(-1)).toEqual({ order: 104, socket: 2, type: 'socket-close' });
});

browserTest(
  'bootstrap failure attaches current metadata before closing every context and preserves the error',
  async ({ browser, origin, wall }, info) => {
    const before = browser.contexts().length;
    const failure = new Error('Deliberate bootstrap preparation failure');
    let prepared = 0;
    let caught: unknown;
    try {
      await setupGraphical(
        browser,
        origin,
        wall,
        2,
        async () => {
          if (++prepared === 2) throw failure;
        },
        true,
      );
    } catch (error) {
      caught = error;
    }
    expect(caught).toBe(failure);
    expect(browser.contexts()).toHaveLength(before);
    const attachment = info.attachments.find((a) => a.name === 'bootstrap-metadata');
    expect(attachment?.path).toBeDefined();
    const metadata = JSON.parse(await readFile(attachment!.path!, 'utf8'));
    expect(metadata).toEqual([
      { page: 0, status: ['disconnected'], paused: [], entries: [] },
      { page: 1, status: [], paused: [], entries: [] },
    ]);
  },
);

browserTest(
  'bootstrap watcher records actual authenticated state without faces or receipt data',
  async ({ browser, origin, wall }) => {
    const readers: ReturnType<typeof watchBootstrap>[] = [];
    const { pages, contexts } = await setupGraphical(
      browser,
      origin,
      wall,
      2,
      async (page) => {
        readers.push(watchBootstrap(page));
      },
      true,
    );
    try {
      for (const read of readers) {
        const current = await read();
        expect(current.status).toEqual(['observing']);
        expect(current.paused).toEqual(['Running']);
        expect(current.entries).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ type: 'resync-sent' }),
            expect.objectContaining({ type: 'state', phase: 'dealing', paused: false }),
          ]),
        );
        expect(JSON.stringify(current.entries)).not.toMatch(/hand|face|receipt|token|requestId/);
      }
      await pages[1]!.getByRole('button', { name: 'Room', exact: true }).click();
      await pages[1]!.getByRole('button', { name: 'Disconnect game', exact: true }).click();
      await expect(pages[0]!.getByTestId('game-paused')).toHaveText('Paused');
      const paused = await readers[0]!();
      expect(paused.entries.at(-1)).toEqual(
        expect.objectContaining({
          type: 'state',
          paused: true,
          connections: expect.arrayContaining([expect.objectContaining({ connected: false })]),
        }),
      );
      await expect
        .poll(async () => (await readers[1]!()).entries)
        .toEqual(expect.arrayContaining([expect.objectContaining({ type: 'socket-close' })]));
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  },
);

test('bootstrap diagnostics retain start rejection metadata without request identity or arbitrary codes', () => {
  const diagnostics = new BootstrapDiagnostics();
  diagnostics.frame(
    1,
    'received',
    '421["server-message",{"type":"match-start-ack","requestId":"SECRET","result":{"type":"rejected","code":"not-ready","secret":"SECRET"}},"SECRET"]',
  );
  diagnostics.frame(
    1,
    'received',
    '422["server-message",{"type":"match-start-ack","requestId":"SECRET","result":{"type":"started","gameId":"SECRET","duplicate":false}},"SECRET"]',
  );
  diagnostics.frame(
    1,
    'received',
    '423["server-message",{"type":"match-start-ack","result":{"type":"rejected","code":"SECRET"}}]',
  );
  expect(diagnostics.entries).toEqual([
    { order: 1, socket: 1, type: 'match-start-ack', result: 'rejected', code: 'not-ready' },
    { order: 2, socket: 1, type: 'match-start-ack', result: 'started' },
  ]);
});

test('bootstrap diagnostics ignore credentials, receipt frames, private observations and malformed packets', () => {
  const diagnostics = new BootstrapDiagnostics();
  for (const payload of [
    '0{"sid":"SECRET"}',
    '431["SECRET"]',
    '42["server-message",{"type":"action","view":{"card":{"face":"SECRET"}}}]',
    '42["server-message",{"type":"state","view":{"head":"SECRET"}}]',
    '42["server-message",{"type":"error","code":"SECRET"}]',
    '42["server-message",{"type":"SECRET"}]',
    '42["SECRET"]',
    '42[',
  ])
    diagnostics.frame(1, 'received', payload);
  expect(diagnostics.entries).toEqual([]);
});

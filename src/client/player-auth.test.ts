import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PlayerAuth } from './player-auth.ts';

test('cookie-only authentication preserves all allowed PINs and normalizes only the name', async () => {
  const calls: { path: string; init: RequestInit }[] = [];
  const client = new PlayerAuth({
    fetch: async (path, init) => {
      calls.push({ path: String(path), init: init! });
      return new Response(null, { status: 204 });
    },
  });
  for (const pin of [
    '000000',
    '123456',
    '111111',
    '012345678901',
    ...Array.from({ length: 7 }, (_, i) => '0'.repeat(i + 6)),
  ]) {
    assert.deepEqual(await client.submit('register', ' E\u0301lodie ', pin), { type: 'success' });
    const call = calls.at(-1)!;
    assert.equal(call.path, '/api/player/register');
    assert.equal(call.init.method, 'POST');
    assert.equal(call.init.credentials, 'same-origin');
    assert.equal(call.init.redirect, 'error');
    assert.equal(call.init.cache, 'no-store');
    assert.equal(call.init.body, JSON.stringify({ name: 'Élodie', pin }));
  }
  assert.deepEqual(await client.submit('login', '🂡'.repeat(32), '000000'), { type: 'success' });
  assert.equal(calls.at(-1)!.path, '/api/player/login');
  assert.deepEqual(await client.signOut(), { type: 'success' });
  assert.equal(calls.at(-1)!.path, '/api/guest/session');
  assert.equal(calls.at(-1)!.init.method, 'DELETE');
  assert.equal(calls.at(-1)!.init.body, undefined);
});

test('registered session inspection accepts only a canonical name and never trusts guest refresh', async () => {
  for (const [body, type] of [
    [{ name: 'Élodie' }, 'registered'],
    [{ name: ' x ' }, 'error'],
    [{ name: 'x', sessionId: 'PRIVATE' }, 'error'],
  ] as const) {
    const client = new PlayerAuth({
      fetch: async (path, init) => {
        assert.equal(path, '/api/player/session');
        assert.equal(init?.method, 'POST');
        assert.equal(init?.credentials, 'same-origin');
        return Response.json(body);
      },
    });
    assert.equal((await client.session()).type, type);
  }
  const guest = new PlayerAuth({ fetch: async () => new Response(null, { status: 401 }) });
  assert.deepEqual(await guest.session(), { type: 'anonymous' });
});

test('invalid inputs dispatch nothing and errors never reflect diagnostics or response bodies', async () => {
  const client = new PlayerAuth({ fetch: async () => assert.fail('No request') });
  for (const [name, pin] of [
    ['x'.repeat(33), '000000'],
    ['x', ' 000000'],
    ['x', '12345'],
    ['x', '1234567890123'],
    ['x\u0000', '000000'],
  ])
    assert.deepEqual(await client.submit('login', name!, pin!), {
      type: 'error',
      code: 'invalid-input',
    });
  for (const [status, code] of [
    [400, 'invalid-input'],
    [401, 'invalid-credentials'],
    [409, 'conflict'],
    [429, 'rate-limited'],
    [503, 'unavailable'],
    [200, 'unavailable'],
  ] as const) {
    const failing = new PlayerAuth({ fetch: async () => new Response('PRIVATE', { status }) });
    assert.deepEqual(await failing.submit('login', 'player', '000000'), { type: 'error', code });
  }
  const lost = new PlayerAuth({
    fetch: async () => {
      throw new Error('PRIVATE');
    },
  });
  assert.deepEqual(await lost.signOut(), { type: 'error', code: 'unavailable' });
  const absent = new PlayerAuth({ fetch: async () => new Response(null, { status: 401 }) });
  assert.deepEqual(await absent.signOut(), { type: 'success' });
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decodePlayerAuth, playerName, playerPin } from './player-auth.ts';

test('auth input retains display casing, normalizes Unicode and counts code points', () => {
  assert.equal(playerName('  E\u0301lodie  '), 'Élodie');
  assert.equal(playerName('🂡'.repeat(32)), '🂡'.repeat(32));
  for (const name of [
    '',
    ' '.repeat(4),
    'a'.repeat(33),
    '🂡'.repeat(33),
    'a\0b',
    'a\u202Eb',
    '\uD800',
  ])
    assert.equal(playerName(name), null);
});
test('any six to twelve ASCII digits are accepted without PIN complexity or coercion', () => {
  for (const pin of ['000000', '111111', '123456', '654321', '012345678901', '999999999999'])
    assert.equal(playerPin(pin), true);
  for (const pin of [
    123456,
    null,
    '',
    '12345',
    '1234567890123',
    ' 123456',
    '123456 ',
    '１２３４５６',
    '١٢٣٤٥٦',
    'abcdef',
  ])
    assert.equal(playerPin(pin), false);
  assert.deepEqual(decodePlayerAuth({ name: ' Alice ', pin: '000000' }), {
    name: 'Alice',
    pin: '000000',
  });
});
test('auth HTTP input rejects identity fields, prototypes, accessors and extra keys without invoking them', () => {
  for (const value of [
    null,
    [],
    { name: 'a', pin: '000000', sessionId: 'forged' },
    { name: 'a' },
    Object.assign(Object.create({}), { name: 'a', pin: '000000' }),
    {
      get name() {
        throw Error('getter');
      },
      pin: '000000',
    },
  ])
    assert.equal(decodePlayerAuth(value), null);
});

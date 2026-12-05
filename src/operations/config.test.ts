import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { storageConfig, storageSecret } from './config.ts';

test('storage operations use explicit safe database/owner identifiers, never a supplied connection URL', () => {
  assert.deepEqual(
    storageConfig({ PENKY_DATABASE: 'penky_ops_test', PENKY_DATABASE_OWNER: 'penky_owner' }),
    { database: 'penky_ops_test', owner: 'penky_owner' },
  );
  for (const database of [
    '',
    'postgres',
    'template0',
    'template1',
    'penky;drop',
    '../db',
    'dbname=x',
    'A',
    'penky_ops_test\n',
    'a'.repeat(49),
  ]) {
    assert.throws(
      () => storageConfig({ PENKY_DATABASE: database, PENKY_DATABASE_OWNER: 'penky_owner' }),
      /Invalid storage configuration/,
    );
  }
  for (const owner of ['', 'postgres', 'pg_admin', 'x;drop', 'penky_owner\n', 'a'.repeat(49)]) {
    assert.throws(
      () => storageConfig({ PENKY_DATABASE: 'penky_ops_test', PENKY_DATABASE_OWNER: owner }),
      /Invalid storage configuration/,
    );
  }
  assert.throws(
    () => storageConfig({ DATABASE_URL: 'postgresql://secret@outside/live' }),
    /Invalid storage configuration/,
  );
});

test('storage secret files require exactly 64 hex bytes without BOM, newline or diagnostic echo', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'penky-secret-'));
  const file = join(directory, 'secret');
  try {
    const value = 'ab'.repeat(32);
    await writeFile(file, value);
    assert.equal(await storageSecret(file), value);
    for (const text of [
      value + '\n',
      value + '\r\n',
      '\uFEFF' + value,
      'short',
      value.slice(1),
      value + '\0',
      "';DROP DATABASE live;",
    ]) {
      await writeFile(file, text);
      await assert.rejects(
        () => storageSecret(file),
        (error: Error) => {
          assert.equal(error.message, 'Invalid storage secret');
          return true;
        },
      );
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

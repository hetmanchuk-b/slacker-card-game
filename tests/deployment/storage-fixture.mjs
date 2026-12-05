/* global console, process */
// Trusted backup dataset/replay fixture only; not a UI-completed match or production tool.
// Mounted explicitly at /app/storage-fixture.mjs in disposable rehearsal containers.
import assert from 'node:assert/strict';
import { randomUUID, createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import pg from 'pg';
import { storageConfig, storageSecret } from './dist/operations/config.js';
import { PostgresGuestAccess } from './dist/server/guest-access.js';
import { PostgresSession, verifyMigrations } from './dist/persistence/postgres.js';
import { jsonDigest } from './dist/persistence/json-digest.js';
import { decide } from './dist/game/engine.js';
import { GameRuntime } from './dist/runtime/runtime.js';
import { systemInputs } from './dist/runtime/system.js';

const config = storageConfig(process.env);
assert.ok(config.database.endsWith('_test'), 'Fixture requires disposable *_test storage');
const pool = new pg.Pool({
  host: 'postgres',
  user: config.owner,
  database: config.database,
  password: await storageSecret('/run/secrets/owner_password'),
  max: 4,
  connectionTimeoutMillis: 5000,
  statement_timeout: 5000,
});
pool.on('error', () => {});
const mode = process.argv[2];
const file = '/fixture/proof.json';
async function fingerprint() {
  const tables = await pool.query(
    "SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename",
  );
  const result = {};
  for (const { tablename } of tables.rows) {
    assert.match(tablename, /^penky_[a-z_]+$/);
    const data = await pool.query(
      `SELECT COALESCE(jsonb_agg(to_jsonb(t) ORDER BY to_jsonb(t)::text),'[]'::jsonb)::text AS data FROM "${tablename}" t`,
    );
    result[tablename] = createHash('sha256').update(data.rows[0].data).digest('hex');
  }
  return result;
}
try {
  if (mode === 'seed') {
    await verifyMigrations(pool);
    const access = new PostgresGuestAccess(pool);
    const now = Date.now();
    const first = await access.registerPlayer(null, 'Backup owner Φ', '000000', now);
    const second = await access.registerPlayer(null, 'Backup member Ψ', '000000', now);
    const room = await access.createLobbyFromIntent(first.token, randomUUID(), now);
    const joined = await access.joinLobby(second.token, room.lobbyId, now);
    const seats = [room.seatId, joined.seatId];
    const game = randomUUID(),
      branch = randomUUID();
    const session = await PostgresSession.open(pool, game, branch);
    let runtime;
    let proof;
    try {
      const decision = decide(
        null,
        {
          type: 'start-game',
          id: randomUUID(),
          gameId: game,
          ownerId: seats[0],
          seatIds: seats,
          cardIds: Array.from({ length: 36 }, () => randomUUID()),
        },
        { nowMs: now, randomInt: (upper) => upper - 1 },
      );
      assert.equal(decision.type, 'accepted');
      assert.equal(
        session.history.append(session.history.read().head, decision.action).type,
        'committed',
      );
      runtime = await GameRuntime.create({
        ...systemInputs(() => {
          throw new Error('Fixture runtime failure');
        }),
        history: session.history,
        commit: session.commit,
        connectedSeatIds: seats,
      });
      const command = {
        type: 'draw-card',
        id: randomUUID(),
        actorId: runtime.read().state.phase.nextSeatId,
      };
      assert.equal((await runtime.dispatch(command)).type, 'accepted');
      assert.equal(runtime.read().state.deck.length, 35);
      await runtime.checkpoint();
      await pool.query('UPDATE penky_lobbies SET current_game_id=$1 WHERE lobby_id=$2', [
        game,
        room.lobbyId,
      ]);
      proof = {
        game,
        branch,
        seats,
        command,
        session: room.sessionId,
        state: jsonDigest(runtime.read().state),
      };
    } finally {
      await runtime?.dispose();
      await session.close();
    }
    proof.source = await fingerprint();
    await writeFile(file, JSON.stringify(proof));
    console.log(
      'Trusted account/lobby/game/frame/receipt fixture seeded; private values not logged',
    );
  } else if (mode === 'empty') {
    assert.equal(
      (await pool.query("SELECT count(*)::int AS count FROM pg_tables WHERE schemaname='public'"))
        .rows[0].count,
      0,
    );
    console.log('Restore database remains empty');
  } else {
    const proof = JSON.parse(await readFile(file, 'utf8'));
    const before = await fingerprint();
    assert.deepEqual(before, mode === 'check-restored' ? proof.restored : proof.source);
    if (mode === 'recover') {
      const access = new PostgresGuestAccess(pool);
      const login = await access.loginPlayer(null, 'BACKUP OWNER Φ', '000000', Date.now());
      assert.equal((await access.authenticate(login.token, Date.now())).sessionId, proof.session);
      const session = await PostgresSession.open(pool, proof.game, proof.branch, {
        recovery: 'replay',
      });
      // Exact replay is checked before legitimate restart presence reconciliation.
      assert.equal(jsonDigest(session.history.read().state), proof.state);
      let runtime;
      try {
        runtime = await GameRuntime.restore(
          {
            ...systemInputs(() => {
              throw new Error('Fixture recovery failure');
            }),
            randomInt: () => {
              throw new Error('Replay must not reroll');
            },
            history: session.history,
            commit: session.commit,
            connectedSeatIds: proof.seats,
          },
          session.checkpoint,
        );
        assert.equal(runtime.read().paused, true, 'restart must not invent connected humans');
        for (const seatId of proof.seats) {
          assert.equal(
            (await runtime.dispatch({ type: 'reconnect', id: randomUUID(), seatId })).type,
            'accepted',
          );
        }
        assert.equal(runtime.read().paused, false);
        const retry = await runtime.dispatch(proof.command);
        assert.equal(retry.type, 'accepted');
        assert.equal(retry.duplicate, true);
        assert.equal(runtime.read().state.deck.length, 35);
      } finally {
        await runtime?.dispose();
        await session.close();
      }
      proof.restored = await fingerprint();
      await writeFile(file, JSON.stringify(proof));
      console.log(
        'Restored tables match; Unicode login identity, exact replay and duplicate receipt recovered',
      );
    } else {
      assert.ok(['check-source', 'check-restored'].includes(mode));
      console.log('Private table fingerprints unchanged');
    }
  }
} finally {
  await pool.end();
}

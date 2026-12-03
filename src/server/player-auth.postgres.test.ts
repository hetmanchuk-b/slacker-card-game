import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
import { test } from 'node:test';
import type { TestContext } from 'node:test';
import { Pool } from 'pg';
import { id } from '../game/ids.ts';
import { migrate } from '../persistence/postgres.ts';
import { PostgresGuestAccess } from './guest-access.ts';
import { guestTokenHash, GUEST_TTL_MS } from './guest-session.ts';

const url = process.env.PENKY_TEST_DATABASE_URL;
const options = { skip: !url };
async function fixture(t: TestContext) {
  assert.ok(new URL(url!).pathname.endsWith('_test'));
  const pool = new Pool({
    connectionString: url,
    max: 8,
    connectionTimeoutMillis: 3000,
    statement_timeout: 5000,
  });
  pool.on('error', () => {});
  t.after(() => pool.end());
  await migrate(pool);
  return { pool, access: new PostgresGuestAccess(pool), name: `Player${randomUUID().slice(0, 8)}` };
}

test(
  'named authentication preserves guest seat and owner through Unicode login and durable cooldown',
  options,
  async (t) => {
    const { access, pool } = await fixture(t);
    const guest = await access.issue(1000);
    const original = await access.createLobby(guest.token, id('lobby', randomUUID()), 1000);
    const suffix = randomUUID().slice(0, 8);
    const registered = await access.registerPlayer(
      guest.token,
      `  Straße${suffix}  `,
      '000000',
      1001,
    );
    assert.equal(registered.token, guest.token);
    const logged = await new PostgresGuestAccess(pool).loginPlayer(
      null,
      `STRASSE${suffix}`,
      '000000',
      1002,
    );
    assert.notEqual(logged.token, guest.token);
    assert.equal(await access.inspect(guest.token, 1002), null);
    const restored = await access.membership(logged.token, original.lobbyId, 1002);
    assert.equal(restored.sessionId, original.sessionId);
    assert.equal(restored.seatId, original.seatId);
    assert.equal(restored.isOwner, true);
    for (let i = 0; i < 5; i++)
      await assert.rejects(access.loginPlayer(null, `strasse${suffix}`, '111111', 2000), {
        code: 'invalid-credentials',
      });
    await assert.rejects(access.loginPlayer(null, `STRAẞE${suffix}`, '000000', 901999), {
      code: 'invalid-credentials',
    });
    const afterCooldown = await access.loginPlayer(null, `STRASSE${suffix}`, '000000', 902000);
    assert.equal(
      (await access.membership(afterCooldown.token, original.lobbyId, 902000)).seatId,
      original.seatId,
    );
  },
);

test(
  'database Unicode uniqueness rejects concurrent equivalent names and preserves display casing',
  options,
  async (t) => {
    const { pool, access, name } = await fixture(t);
    const results = await Promise.allSettled([
      access.registerPlayer(null, `É${name}`, '123456', 1000),
      new PostgresGuestAccess(pool).registerPlayer(
        null,
        `e\u0301${name.toUpperCase()}`,
        '123456',
        1000,
      ),
    ]);
    assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
    const failure = results.find((r) => r.status === 'rejected');
    assert.equal(failure?.status === 'rejected' && failure.reason.code, 'conflict');
    const winner = results.find((r) => r.status === 'fulfilled');
    if (winner?.status !== 'fulfilled') assert.fail();
    const identity = await access.inspect(winner.value.token, 1000);
    const stored = (
      await pool.query(
        'SELECT display_name,pin_salt,pin_key,pin_version FROM penky_players WHERE session_id=$1',
        [identity!.sessionId],
      )
    ).rows[0]!;
    assert.ok([`É${name}`, `é${name.toUpperCase()}`].includes(stored.display_name));
    assert.match(stored.pin_salt, /^[0-9a-f]{32}$/);
    assert.match(stored.pin_key, /^[0-9a-f]{64}$/);
    assert.notEqual(stored.pin_key, '123456');
    assert.equal(stored.pin_version, 1);
    await assert.rejects(access.registerPlayer(null, `é${name}`, '000000', 1001), {
      code: 'conflict',
    });
  },
);

test(
  'Unicode sigma folds consistently, dotless i remains distinct, and simple PINs including leading zeros all work',
  options,
  async (t) => {
    const { access, name } = await fixture(t);
    await access.registerPlayer(null, `Σ${name}`, '111111', 1000);
    await assert.rejects(access.registerPlayer(null, `ς${name}`, '111111', 1000), {
      code: 'conflict',
    });
    for (const [index, pin] of [
      '000000',
      '123456',
      '654321',
      '999999999999',
      '012345678901',
    ].entries()) {
      const n = index === 0 ? `ı${name}` : index === 1 ? `i${name}` : `${name}${index}`;
      const initial = await access.registerPlayer(null, n, pin, 1000);
      const identity = await access.inspect(initial.token, 1000);
      const login = await access.loginPlayer(null, n, pin, 1001);
      assert.equal((await access.inspect(login.token, 1001))!.sessionId, identity!.sessionId);
    }
  },
);

test(
  'two concurrent logins leave one active token and cannot switch or reclaim another active guest identity',
  options,
  async (t) => {
    const { access, name } = await fixture(t);
    const registered = await access.registerPlayer(null, name, '000000', 1000);
    const original = await access.inspect(registered.token, 1000);
    const other = await access.issue(1000);
    await assert.rejects(access.loginPlayer(other.token, name, '000000', 1001), {
      code: 'signout-required',
    });
    assert.ok(await access.inspect(other.token, 1001));
    const grants = await Promise.all([
      access.loginPlayer(null, name, '000000', 2000),
      access.loginPlayer(null, name, '000000', 2000),
    ]);
    const current = await Promise.all(grants.map((g) => access.inspect(g.token, 2000)));
    assert.equal(current.filter(Boolean).length, 1);
    assert.equal(current.find(Boolean)!.sessionId, original!.sessionId);
    assert.equal(await access.inspect(registered.token, 2000), null);
    const survivor = grants[current.findIndex(Boolean)]!;
    await access.revoke(survivor.token, 2001);
    const restored = await access.loginPlayer(survivor.token, name, '000000', 2002);
    assert.equal((await access.inspect(restored.token, 2002))!.sessionId, original!.sessionId);
    const afterExpiry = await access.loginPlayer(
      restored.token,
      name,
      '000000',
      2003 + GUEST_TTL_MS,
    );
    assert.equal(
      (await access.inspect(afterExpiry.token, 2003 + GUEST_TTL_MS))!.sessionId,
      original!.sessionId,
    );
    await assert.rejects(
      access.registerPlayer(other.token, `${name}x`, '000000', 2003 + GUEST_TTL_MS),
      { code: 'invalid-credentials' },
    );
  },
);

test(
  'hashing admission refuses excess jobs without queueing; unknown names retain only fixed bucket rows',
  options,
  async (t) => {
    const { access, pool, name } = await fixture(t);
    const results = await Promise.allSettled(
      Array.from({ length: 3 }, (_, i) =>
        access.registerPlayer(null, `${name}${i}`, '000000', 1000),
      ),
    );
    assert.equal(results.filter((r) => r.status === 'fulfilled').length, 2);
    assert.equal(
      results.filter((r) => r.status === 'rejected' && r.reason.code === 'busy').length,
      1,
    );
    for (let i = 0; i < 6; i++)
      await assert.rejects(access.loginPlayer(null, `${name}-unknown-${i}`, '000000', 1000), {
        code: 'invalid-credentials',
      });
    assert.equal(
      (await pool.query('SELECT count(*)::int AS count FROM penky_unknown_logins')).rows[0]!.count,
      256,
    );
  },
);

test(
  'registration and login storage failure roll back credentials and expose only fixed errors',
  options,
  async (t) => {
    const { pool, access, name } = await fixture(t);
    const guest = await access.issue(1000);
    const identity = (await access.inspect(guest.token, 1000))!;
    const trigger = `auth_fail_${randomUUID().replaceAll('-', '')}`;
    await pool.query(
      `CREATE FUNCTION ${trigger}() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.session_id='${identity.sessionId}' THEN RAISE EXCEPTION 'PRIVATE SQL failure'; END IF; RETURN NEW; END $$; CREATE TRIGGER ${trigger} BEFORE INSERT ON penky_players FOR EACH ROW EXECUTE FUNCTION ${trigger}()`,
    );
    try {
      await assert.rejects(access.registerPlayer(guest.token, name, '000000', 1001), {
        code: 'unavailable',
        message: 'unavailable',
      });
      assert.deepEqual(await access.inspect(guest.token, 1000), identity);
    } finally {
      await pool.query(`DROP TRIGGER ${trigger} ON penky_players; DROP FUNCTION ${trigger}()`);
    }
    await access.registerPlayer(guest.token, name, '000000', 1001);
    await pool.query(
      `CREATE FUNCTION ${trigger}() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.session_id='${identity.sessionId}' AND NEW.token_hash<>OLD.token_hash THEN RAISE EXCEPTION 'PRIVATE PIN failure'; END IF; RETURN NEW; END $$; CREATE TRIGGER ${trigger} BEFORE UPDATE ON penky_guest_sessions FOR EACH ROW EXECUTE FUNCTION ${trigger}()`,
    );
    try {
      await assert.rejects(access.loginPlayer(null, name, '000000', 1002), {
        code: 'unavailable',
        message: 'unavailable',
      });
      assert.equal((await access.inspect(guest.token, 1002))!.sessionId, identity.sessionId);
      assert.equal(
        (
          await pool.query('SELECT token_hash FROM penky_guest_sessions WHERE session_id=$1', [
            identity.sessionId,
          ])
        ).rows[0]!.token_hash,
        guestTokenHash(guest.token),
      );
    } finally {
      await pool.query(
        `DROP TRIGGER ${trigger} ON penky_guest_sessions; DROP FUNCTION ${trigger}()`,
      );
    }
    assert.ok(await access.loginPlayer(null, name, '000000', 1003));
  },
);

test(
  'concurrent failed logins cannot bypass or overrun the durable five-decision budget',
  options,
  async (t) => {
    const { access, pool, name } = await fixture(t);
    await access.registerPlayer(null, name, '000000', 1000);
    for (let i = 0; i < 4; i++)
      await assert.rejects(access.loginPlayer(null, name, '111111', 2000), {
        code: 'invalid-credentials',
      });
    const results = await Promise.allSettled([
      access.loginPlayer(null, name, '111111', 2000),
      new PostgresGuestAccess(pool).loginPlayer(null, name.toUpperCase(), '111111', 2000),
    ]);
    assert.ok(
      results.every((r) => r.status === 'rejected' && r.reason.code === 'invalid-credentials'),
    );
    await assert.rejects(access.loginPlayer(null, name, '000000', 2001), {
      code: 'invalid-credentials',
    });
    assert.ok(await access.loginPlayer(null, name, '000000', 902000));
  },
);

test(
  'a pre-creation login timestamp cannot rotate or strand the original credential',
  options,
  async (t) => {
    const { access, name } = await fixture(t);
    const original = await access.registerPlayer(null, name, '000000', 1000);
    const identity = await access.inspect(original.token, 1000);
    await assert.rejects(access.loginPlayer(null, name, '000000', 999), {
      code: 'invalid-credentials',
    });
    assert.deepEqual(await access.inspect(original.token, 1000), identity);
    const login = await access.loginPlayer(null, name, '000000', 1001);
    assert.equal((await access.inspect(login.token, 1001))!.sessionId, identity!.sessionId);
  },
);

async function freshProcess(input: object): Promise<unknown> {
  const moduleUrl = new URL('./guest-access.ts', import.meta.url).href;
  const program = `import {Pool} from 'pg'; import {PostgresGuestAccess} from ${JSON.stringify(moduleUrl)};
    let text=''; for await(const chunk of process.stdin) text+=chunk; const x=JSON.parse(text);
    const pool=new Pool({connectionString:process.env.PENKY_TEST_DATABASE_URL,max:2}); pool.on('error',()=>{});
    try { const a=new PostgresGuestAccess(pool); const g=await a.loginPlayer(null,x.name,x.pin,x.now); const m=await a.membership(g.token,x.lobby,x.now); process.stdout.write(JSON.stringify({seat:m.seatId,owner:m.isOwner})); }
    catch(e) { process.stdout.write(JSON.stringify({code:e.code})); } finally {await pool.end();}`;
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['--input-type=module', '-e', program], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let output = '';
    child.stdout.on('data', (chunk) => {
      output += chunk;
    });
    child.stderr.resume();
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code !== 0) reject(Error('Fresh auth process failed'));
      else {
        try {
          resolve(JSON.parse(output));
        } catch {
          reject(Error('Invalid auth result'));
        }
      }
    });
    child.stdin.end(JSON.stringify(input));
  });
}
test(
  'fresh processes retain canonical-name cooldown and restore the same durable owner after expiry',
  options,
  async (t) => {
    const { access, name } = await fixture(t);
    const grant = await access.registerPlayer(null, name, '012345', 1000);
    const member = await access.createLobby(grant.token, id('lobby', randomUUID()), 1000);
    for (let i = 0; i < 5; i++)
      await assert.rejects(access.loginPlayer(null, name, '111111', 2000), {
        code: 'invalid-credentials',
      });
    const input = { name: name.toUpperCase(), pin: '012345', lobby: member.lobbyId };
    assert.deepEqual(await freshProcess({ ...input, now: 2001 }), { code: 'invalid-credentials' });
    assert.deepEqual(await freshProcess({ ...input, now: 1001 + GUEST_TTL_MS }), {
      seat: member.seatId,
      owner: true,
    });
  },
);

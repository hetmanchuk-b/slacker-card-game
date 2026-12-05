import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, writeFile, rm, stat } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const exec = promisify(execFile);
const token = randomBytes(6).toString('hex');
const source = `penky-storage-test-${token}`;
const target = `penky-restore-test-${token}`;
const root = resolve('.local', `storage-test-${token}`);
const backups = join(root, 'backups');
const fixture = join(root, 'fixture');
const envSource = join(root, 'source.env');
const envTarget = join(root, 'restore.env');
const override = join(root, 'fixture.compose.json');
const projects = [source, target];
const owned = new Set<string>();
const forward = (path: string) => path.replaceAll('\\', '/');
const dockerEnvironment: NodeJS.ProcessEnv = { ...process.env, MSYS_NO_PATHCONV: '1' };
// Host operator settings must never override this rehearsal's private env files.
for (const key of Object.keys(dockerEnvironment)) {
  if (/^(PENKY_|COMPOSE_)/i.test(key)) delete dockerEnvironment[key];
}
async function docker(args: string[]) {
  return (
    await exec('docker', args, {
      maxBuffer: 2 * 1024 * 1024,
      timeout: 600000,
      env: dockerEnvironment,
    })
  ).stdout;
}
function compose(project: string) {
  assert.ok(
    projects.includes(project) && /^penky-(storage|restore)-test-[a-f0-9]{12}$/.test(project),
  );
  return [
    'compose',
    '--project-directory',
    process.cwd(),
    '-p',
    project,
    '--env-file',
    project === source ? envSource : envTarget,
    '-f',
    'compose.storage.yml',
    '-f',
    override,
  ];
}
async function run(project: string, args: string[]) {
  return docker([...compose(project), ...args]);
}
async function expectFailure(
  project: string,
  args: string[],
  extraFiles: string[] = [],
  reason?: RegExp,
) {
  let failed = false;
  try {
    await docker([...compose(project), ...extraFiles, ...args]);
  } catch (error) {
    assert.ok(
      error && typeof error === 'object' && 'code' in error && typeof error.code === 'number',
      'must be an exited failure, not timeout',
    );
    if (reason) {
      assert.ok('stderr' in error && typeof error.stderr === 'string');
      assert.match(error.stderr, reason);
    }
    failed = true;
  }
  assert.ok(failed, 'unsafe operation must fail');
}
async function data(project: string, mode: string) {
  const result = await run(project, [
    'run',
    '--rm',
    '--no-deps',
    '--entrypoint',
    'node',
    'tools',
    '/app/storage-fixture.mjs',
    mode,
  ]);
  console.log(result.trim());
}
async function inspectPrivate(project: string) {
  const network = JSON.parse(await docker(['network', 'inspect', `${project}_storage`]))[0];
  assert.equal(network.Internal, true);
  const container = (await run(project, ['ps', '-q', 'postgres'])).trim();
  const inspected = JSON.parse(await docker(['inspect', container]))[0];
  assert.deepEqual(inspected.HostConfig.PortBindings ?? {}, {});
  assert.deepEqual(Object.keys(inspected.NetworkSettings.Networks), [`${project}_storage`]);
  assert.ok(
    inspected.Mounts.some(
      (mount: { Type: string; Name?: string; Destination: string }) =>
        mount.Type === 'volume' &&
        mount.Name === `${project}_pgdata` &&
        mount.Destination === '/var/lib/postgresql',
    ),
  );
}
let completed = false;
let failure: unknown;
let cleanupError: unknown;
try {
  assert.ok(
    !process.env.DOCKER_HOST,
    'Rehearsal requires a selected local Docker context, not DOCKER_HOST',
  );
  const endpoint = JSON.parse(
    await docker(['context', 'inspect', '--format', '{{json .Endpoints.docker.Host}}']),
  );
  assert.ok(
    /^(unix|npipe):\/\//.test(endpoint),
    'Rehearsal must not provision a remote Docker daemon',
  );
  await mkdir(backups, { recursive: true, mode: 0o700 });
  await mkdir(fixture, { mode: 0o777 });
  for (const name of ['admin', 'owner'])
    await writeFile(join(root, `${name}.txt`), randomBytes(32).toString('hex'), {
      mode: 0o444,
      flag: 'wx',
    });
  const shared = `PENKY_DATABASE_OWNER=penky_owner\nPENKY_ADMIN_PASSWORD_FILE=${forward(join(root, 'admin.txt'))}\nPENKY_OWNER_PASSWORD_FILE=${forward(join(root, 'owner.txt'))}\nPENKY_BACKUP_DIR=${forward(backups)}\nPENKY_OPS_UID=${process.getuid?.() ?? 1000}\nPENKY_OPS_GID=${process.getgid?.() ?? 1000}\n`;
  await writeFile(envSource, `PENKY_DATABASE=penky_compose_test\n${shared}`);
  await writeFile(envTarget, `PENKY_DATABASE=penky_restore_test\n${shared}`);
  await writeFile(
    override,
    JSON.stringify({
      services: {
        tools: {
          image: `${source}-tools:local`,
          volumes: [
            {
              type: 'bind',
              source: forward(resolve('tests/deployment/storage-fixture.mjs')),
              target: '/app/storage-fixture.mjs',
              read_only: true,
              bind: { create_host_path: false },
            },
            {
              type: 'bind',
              source: forward(fixture),
              target: '/fixture',
              bind: { create_host_path: false },
            },
          ],
        },
      },
    }),
  );
  for (const project of projects) {
    assert.equal(
      (
        await docker(['ps', '-aq', '--filter', `label=com.docker.compose.project=${project}`])
      ).trim(),
      '',
    );
    assert.equal(
      (
        await docker([
          'volume',
          'ls',
          '-q',
          '--filter',
          `label=com.docker.compose.project=${project}`,
        ])
      ).trim(),
      '',
    );
    const config = JSON.parse(
      await run(project, ['--profile', 'ops', 'config', '--format', 'json']),
    );
    assert.equal(config.name, project);
    assert.equal(config.networks.storage.internal, true);
    assert.equal(config.services.postgres.ports, undefined);
    assert.equal(
      config.services.tools.environment.PENKY_DATABASE,
      project === source ? 'penky_compose_test' : 'penky_restore_test',
    );
    assert.equal(config.services.tools.environment.PENKY_DATABASE_OWNER, 'penky_owner');
    assert.equal(forward(config.secrets.admin_password.file), forward(join(root, 'admin.txt')));
    assert.equal(forward(config.secrets.owner_password.file), forward(join(root, 'owner.txt')));
    assert.equal(
      forward(
        config.services.backup.volumes.find(
          (mount: { target: string }) => mount.target === '/backups',
        ).source,
      ),
      forward(backups),
    );
    assert.equal(
      config.services.app,
      undefined,
      'no unusable bridge-published app or launcher change',
    );
  }
  console.log(
    'Disposable project identities/configuration confirmed: internal network, no published DB/app ports',
  );
  await run(source, ['build', 'tools']);
  console.log(
    (
      await docker([
        'run',
        '--rm',
        '--network',
        'none',
        '--entrypoint',
        'node',
        `${source}-tools:local`,
        '--input-type=module',
        '-e',
        `import assert from 'node:assert/strict'; import fs from 'node:fs'; for(const path of ['/app/src','/app/tests','/app/.env','/app/deploy/local','/app/dist/server/testing','/run/secrets']) assert.equal(fs.existsSync(path),false,path); assert.equal(fs.existsSync('/app/dist/operations/cli.js'),true); assert.notEqual(process.getuid(),0); console.log('Non-root tools artifact inspected; Node '+process.version);`,
      ])
    ).trim(),
  );
  owned.add(source);
  await run(source, ['up', '-d', '--wait', 'postgres']);
  await inspectPrivate(source);
  await run(source, ['run', '--rm', 'tools', 'init']);
  await run(source, ['run', '--rm', 'tools', 'init']);
  await expectFailure(source, ['run', '--rm', 'tools', 'verify']);
  await run(source, ['run', '--rm', 'tools', 'migrate']);
  await run(source, ['run', '--rm', 'tools', 'migrate']);
  await run(source, ['run', '--rm', 'tools', 'verify']);
  await data(source, 'seed');
  console.log(
    'Explicit init/migrations are repeatable; limited owner can commit a durable fixture',
  );
  await run(source, ['down']);
  await run(source, ['up', '-d', '--wait', 'postgres']);
  await data(source, 'check-source');
  console.log('Named-volume persistence survived container/network recreation');
  if (process.argv.includes('--bootstrap-only')) {
    completed = true;
  } else {
    const missingScript = join(root, 'missing-script.compose.json');
    await writeFile(
      missingScript,
      JSON.stringify({
        services: {
          backup: {
            volumes: [
              {
                type: 'bind',
                source: forward(fixture),
                target: '/ops/backup.sh',
                read_only: true,
                bind: { create_host_path: false },
              },
            ],
          },
        },
      }),
    );
    await expectFailure(
      source,
      ['run', '--rm', 'backup', 'penky-noscript'],
      ['-f', missingScript],
      /Storage scripts unavailable/,
    );
    await assert.rejects(() => stat(join(backups, 'penky-noscript')), { code: 'ENOENT' });
    await run(source, ['run', '--rm', 'backup', 'penky-rehearsal']);
    const dumpPath = join(backups, 'penky-rehearsal', 'archive.dump');
    const dump = await readFile(dumpPath);
    assert.equal(dump.subarray(0, 5).toString(), 'PGDMP');
    assert.ok(dump.includes(0), 'custom archive remains binary, not a PowerShell text pipeline');
    await expectFailure(
      source,
      ['run', '--rm', 'backup', 'penky-rehearsal'],
      [],
      /Backup destination already exists or is unavailable/,
    );
    assert.deepEqual(await readFile(dumpPath), dump, 'existing backup is not overwritten');
    await expectFailure(source, ['run', '--rm', 'backup', '../bad'], [], /Invalid backup name/);
    await expectFailure(
      source,
      ['run', '--rm', 'restore', 'penky-rehearsal'],
      [],
      /Restore requires an isolated restore database/,
    );
    await data(source, 'check-source');
    owned.add(target);
    await run(target, ['up', '-d', '--wait', 'postgres']);
    await inspectPrivate(target);
    await run(target, ['run', '--rm', 'tools', 'init']);
    const checksum = join(backups, 'penky-rehearsal', 'sha256.txt');
    const original = await readFile(checksum);
    await writeFile(checksum, `${'0'.repeat(64)}  archive.dump\n`);
    await expectFailure(
      target,
      ['run', '--rm', 'restore', 'penky-rehearsal'],
      [],
      /Backup checksum mismatch/,
    );
    await data(target, 'empty');
    await writeFile(checksum, original);
    await run(target, ['run', '--rm', 'restore', 'penky-rehearsal']);
    await run(target, ['run', '--rm', 'tools', 'verify']);
    await data(target, 'recover');
    await expectFailure(
      target,
      ['run', '--rm', 'restore', 'penky-rehearsal'],
      [],
      /Restore destination is not empty/,
    );
    await data(target, 'check-restored');
    await data(source, 'check-source');
    console.log(
      'Isolated restore, checksum rejection, no overwrite and source preservation passed',
    );
    completed = true;
  }
} catch (error) {
  failure = error;
} finally {
  // Only these newly-created, explicitly disposable projects may be removed.
  for (const project of owned) {
    try {
      await run(project, ['down', '--volumes', '--remove-orphans']);
      assert.equal(
        (
          await docker(['ps', '-aq', '--filter', `label=com.docker.compose.project=${project}`])
        ).trim(),
        '',
      );
      assert.equal(
        (
          await docker([
            'volume',
            'ls',
            '-q',
            '--filter',
            `label=com.docker.compose.project=${project}`,
          ])
        ).trim(),
        '',
      );
    } catch (error) {
      cleanupError ??= error;
    }
  }
  if (cleanupError) {
    console.error(`Rehearsal cleanup failed; private configuration retained in ${root}`);
  } else if (completed) {
    await rm(root, { recursive: true, force: true });
    console.log('Only task-owned disposable projects/volumes/private files removed');
  } else
    console.error(
      `Failed rehearsal private files retained in ${root}; no deployment project was targeted`,
    );
}
const failures = [failure, cleanupError].filter((error) => error !== undefined);
if (failures.length) throw new AggregateError(failures, 'Private storage rehearsal failed');

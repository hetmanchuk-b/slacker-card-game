import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { randomBytes } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { request } from 'node:https';

const exec = promisify(execFile);
const token = randomBytes(6).toString('hex');
const network = `penky-network-probe-${token}`;
const container = `${network}-server`;
const image = 'sha256:ca0d5ff651040d83e78635cceb6d3ef56183b0ac0f2ef87c1b557a1cf9a7fa53';
const env = { ...process.env, MSYS_NO_PATHCONV: '1' };
const docker = async (args) =>
  (await exec('docker', args, { env, timeout: 30000, maxBuffer: 1024 * 1024 })).stdout.trim();
const mount = (source, target) => [
  '--mount',
  `type=bind,source=${resolve(source)},target=${target},readonly`,
];
const ca = await readFile('src/server/testing/localhost-cert.pem');
const serverFile = '.local/network-probe-server.mjs';
await writeFile(
  serverFile,
  `import https from 'node:https';import fs from 'node:fs';const tls={key:fs.readFileSync('/fixture/key.pem'),cert:fs.readFileSync('/fixture/cert.pem')};for(const [port,host]of[[8443,'127.0.0.1'],[8444,'0.0.0.0']])https.createServer(tls,(req,res)=>{res.end(JSON.stringify({peer:req.socket.remoteAddress,header:req.headers['cf-connecting-ip']??null}));}).listen(port,host,()=>console.log('ready '+port));`,
);
function get(port, extra = {}) {
  return new Promise((res, rej) => {
    const req = request(
      { host: '127.0.0.1', port, servername: 'localhost', ca, timeout: 2000, ...extra },
      (r) => {
        let data = '';
        r.on('data', (x) => (data += x));
        r.on('end', () => res(JSON.parse(data)));
      },
    );
    req.on('error', rej);
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.end();
  });
}
let madeNetwork = false,
  madeContainer = false;
let failure;
const cleanup = [];
try {
  assert.ok(!process.env.DOCKER_HOST, 'Local context required');
  const endpoint = JSON.parse(
    await docker(['context', 'inspect', '--format', '{{json .Endpoints.docker.Host}}']),
  );
  assert.match(endpoint, /^(npipe|unix):\/\//);
  assert.equal(await docker(['ps', '-aq', '--filter', `name=^/${container}$`]), '');
  assert.equal(await docker(['network', 'ls', '-q', '--filter', `name=^${network}$`]), '');
  await docker(['network', 'create', '--label', 'penky.probe=stage-12-1c', network]);
  madeNetwork = true;
  // This is an inert disposable HTTPS fixture, never the production launcher.
  madeContainer = true;
  await docker([
    'run',
    '-d',
    '--name',
    container,
    '--label',
    'penky.probe=stage-12-1c',
    '--network',
    network,
    '--read-only',
    '--user',
    '1000:1000',
    '--cap-drop',
    'ALL',
    '--security-opt',
    'no-new-privileges',
    '-p',
    '127.0.0.1::8443',
    '-p',
    '127.0.0.1::8444',
    ...mount(serverFile, '/fixture/server.mjs'),
    ...mount('src/server/testing/localhost-key.pem', '/fixture/key.pem'),
    ...mount('src/server/testing/localhost-cert.pem', '/fixture/cert.pem'),
    '--entrypoint',
    'node',
    image,
    '/fixture/server.mjs',
  ]);
  for (let i = 0; i < 20; i++) {
    if ((await docker(['logs', container])).includes('ready 8444')) break;
    await new Promise((r) => setTimeout(r, 100));
  }
  const inspected = JSON.parse(await docker(['inspect', container]))[0];
  await writeFile('.local/network-probe-inspect.json', JSON.stringify(inspected, null, 2));
  console.log('HostConfig.PortBindings=' + JSON.stringify(inspected.HostConfig.PortBindings));
  console.log('NetworkSettings.Ports=' + JSON.stringify(inspected.NetworkSettings.Ports));
  const port = (internal) => Number(inspected.NetworkSettings.Ports[`${internal}/tcp`][0].HostPort);
  for (const internal of [8443, 8444])
    assert.equal(inspected.NetworkSettings.Ports[`${internal}/tcp`][0].HostIp, '127.0.0.1');
  await assert.rejects(get(port(8443)));
  console.log(
    'PASS: container loopback listener is unreachable through host loopback port publishing',
  );
  const host = await get(port(8444), { headers: { 'CF-Connecting-IP': '198.51.100.10' } });
  console.log(
    'PASS: explicit container-interface listener reachable with verified TLS; host peer=' +
      host.peer,
  );
  assert.equal(host.header, '198.51.100.10');
  console.log(
    'OBSERVED: a direct host request can supply CF-Connecting-IP; header presence is not trust',
  );
  await assert.rejects(get(port(8444), { servername: 'wrong.invalid' }));
  await assert.rejects(get(port(8444), { ca: undefined }));
  console.log('PASS: wrong TLS name and untrusted CA rejected');
  const peer = JSON.parse(
    await docker([
      'run',
      '--rm',
      '--network',
      network,
      '--read-only',
      '--user',
      '1000:1000',
      '--cap-drop',
      'ALL',
      '--security-opt',
      'no-new-privileges',
      ...mount('src/server/testing/localhost-cert.pem', '/fixture/cert.pem'),
      '--entrypoint',
      'node',
      image,
      '--input-type=module',
      '-e',
      `import https from 'node:https';import fs from 'node:fs';https.get({host:'${container}',port:8444,servername:'localhost',ca:fs.readFileSync('/fixture/cert.pem'),headers:{'CF-Connecting-IP':'198.51.100.11'}},r=>{r.pipe(process.stdout)}).on('error',()=>process.exit(1));`,
    ]),
  );
  assert.notEqual(peer.peer, host.peer);
  assert.equal(peer.header, '198.51.100.11');
  const net = JSON.parse(await docker(['network', 'inspect', network]))[0];
  assert.equal(net.Internal, false);
  console.log(
    'PASS: adjacent disposable container has a distinct peer=' +
      peer.peer +
      '; network internal=' +
      net.Internal,
  );
  console.log(
    'LIMIT: no real cloudflared, public tunnel, app, DB or authenticated transport was exercised',
  );
} catch (error) {
  failure = error;
} finally {
  if (madeContainer) {
    try {
      await docker(['rm', '-f', container]);
    } catch (e) {
      cleanup.push(e);
    }
  }
  if (madeNetwork) {
    try {
      await docker(['network', 'rm', network]);
    } catch (e) {
      cleanup.push(e);
    }
  }
}
if (failure || cleanup.length)
  throw new AggregateError(
    [failure, ...cleanup].filter(Boolean),
    'Disposable network probe failed',
  );
console.log('PASS: owned disposable fixture container/network removed');

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer, request } from 'node:https';
import type { IncomingHttpHeaders } from 'node:http';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { productionHttp } from './http.ts';

const tls = {
  key: await readFile(new URL('../server/testing/localhost-key.pem', import.meta.url)),
  cert: await readFile(new URL('../server/testing/localhost-cert.pem', import.meta.url)),
};

async function fixture(ready: () => Promise<boolean> = async () => true) {
  const directory = await mkdtemp(join(tmpdir(), 'penky-web-'));
  await mkdir(join(directory, 'assets'));
  await writeFile(join(directory, 'index.html'), '<!doctype html><title>Penky</title>');
  await writeFile(join(directory, 'assets', 'app.js'), 'console.log("Penky")');
  await writeFile(join(directory, 'assets', 'app.js.map'), 'private source');
  await writeFile(join(directory, '.env'), 'secret');
  const handler = await productionHttp(directory, ready);
  const server = createServer(tls, (req, res) => {
    void handler(req, res);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  return {
    async send(path: string, method = 'GET') {
      return new Promise<{
        status: number;
        headers: IncomingHttpHeaders;
        body: string;
      }>((resolve, reject) => {
        const req = request(
          { hostname: '127.0.0.1', port: address.port, path, method, ca: tls.cert },
          (res) => {
            let body = '';
            res.setEncoding('utf8');
            res.on('data', (chunk: string) => {
              body += chunk;
            });
            res.on('end', () => resolve({ status: res.statusCode!, headers: res.headers, body }));
          },
        );
        req.on('error', reject);
        req.end();
      });
    },
    async close() {
      await new Promise<void>((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      );
      await rm(directory, { recursive: true, force: true });
    },
  };
}

test('built assets navigate without Origin while source files, traversal and unknown paths stay private', async () => {
  const app = await fixture();
  try {
    const home = await app.send('/?lobby=public-reference');
    assert.equal(home.status, 200);
    assert.match(home.body, /<title>Penky<\/title>/);
    assert.equal(home.headers['cache-control'], 'no-store');
    assert.equal(home.headers['x-content-type-options'], 'nosniff');
    const head = await app.send('/assets/app.js', 'HEAD');
    assert.equal(head.status, 200);
    assert.equal(head.body, '');
    assert.equal(head.headers['content-length'], '20');
    assert.match(head.headers['content-type']!, /javascript/);
    for (const path of [
      '/.env',
      '/assets/app.js.map',
      '/../package.json',
      '/%2e%2e/package.json',
      '/assets/%2e%2e/index.html',
      '/src/client/App.tsx',
      '/api/unknown',
      '/socket.io-missing',
      '/missing',
    ]) {
      const response = await app.send(path);
      assert.equal(response.status, 404, path);
      assert.equal(response.body, '');
    }
    assert.equal((await app.send('/', 'POST')).status, 405);
  } finally {
    await app.close();
  }
});

import { lstat, readFile, readdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';

export type PublicHttp = (req: IncomingMessage, res: ServerResponse) => Promise<void>;
const types: Readonly<Record<string, string>> = {
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

/** Snapshot only the built index/assets, never a request-derived filesystem path.
 * No SPA catch-all, source maps, dotfiles, symlinks, Vite or authority endpoints.
 */
export async function productionHttp(
  directory: string,
  ready: () => Promise<boolean>,
): Promise<PublicHttp> {
  const assets = new Map<string, { bytes: Buffer; type: string }>();
  const index = join(directory, 'index.html');
  if (!(await lstat(index)).isFile()) throw new Error('Built client unavailable');
  const home = { bytes: await readFile(index), type: 'text/html; charset=utf-8' };
  assets.set('/', home);
  assets.set('/index.html', home);
  async function load(path: string, prefix: string): Promise<void> {
    if (!(await lstat(path)).isDirectory()) throw new Error('Built client unavailable');
    for (const entry of await readdir(path, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) throw new Error('Built client unavailable');
      if (entry.name.startsWith('.')) continue;
      const filename = join(path, entry.name);
      const url = `${prefix}/${encodeURIComponent(entry.name)}`;
      if (entry.isDirectory()) await load(filename, url);
      else if (entry.isFile()) {
        const type = types[extname(entry.name)];
        if (type) assets.set(url, { bytes: await readFile(filename), type });
      }
    }
  }
  await load(join(directory, 'assets'), '/assets');
  let checking: Promise<boolean> | undefined;
  const isReady = () => {
    // Concurrent probes share bounded DB work; do not enqueue one query per caller.
    checking ??= Promise.resolve()
      .then(ready)
      .catch(() => false)
      .finally(() => {
        checking = undefined;
      });
    return checking;
  };
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    req.resume();
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    const path = req.url?.split('?', 1)[0];
    if (path === '/healthz' || path === '/readyz') {
      const healthy = path === '/healthz' || (await isReady());
      res.writeHead(healthy ? 200 : 503).end();
      return;
    }
    const asset = path ? assets.get(path) : undefined;
    if (!asset) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': asset.type, 'Content-Length': asset.bytes.length });
    res.end(req.method === 'HEAD' ? undefined : asset.bytes);
  };
}

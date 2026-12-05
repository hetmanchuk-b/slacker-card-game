import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Pool } from 'pg';
import { productionConfig } from './config.ts';
import { startProductionServer } from './server.ts';

async function main() {
  const config = productionConfig(process.env);
  const [key, cert] = await Promise.all([readFile(config.keyPath), readFile(config.certPath)]);
  const pool = new Pool({
    connectionString: config.database,
    max: 10,
    connectionTimeoutMillis: 3000,
    statement_timeout: 5000,
  });
  pool.on('error', () => {
    console.error('Production database unavailable');
  });
  try {
    const server = await startProductionServer({
      pool,
      tls: { key, cert },
      origin: config.origin,
      directory: fileURLToPath(new URL('../client/', import.meta.url)),
      port: config.port,
    });
    console.log('Penky production listener ready on loopback');
    let stopping: Promise<void> | undefined;
    const stop = () => {
      stopping ??= (async () => {
        try {
          await server.close();
        } finally {
          await pool.end();
        }
      })();
      void stopping.catch(() => {
        console.error('Production shutdown failed');
        process.exitCode = 1;
      });
    };
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
  } catch (error) {
    await pool.end();
    throw error;
  }
}
void main().catch(() => {
  console.error(
    'Production startup failed. Check configuration, built assets, TLS and explicit migrations.',
  );
  process.exitCode = 1;
});

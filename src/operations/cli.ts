import { Pool } from 'pg';
import { migrate, verifyMigrations } from '../persistence/postgres.ts';
import { storageConfig, storageSecret } from './config.ts';

async function main() {
  const command = process.argv[2];
  if (command === 'help') {
    console.log('Storage operations: init, migrate, verify');
    return;
  }
  if (process.argv.length !== 3 || !['init', 'migrate', 'verify'].includes(command ?? ''))
    throw new Error('Invalid storage command');
  const config = storageConfig(process.env);
  const password = await storageSecret('/run/secrets/owner_password');
  const owner = new Pool({
    host: 'postgres',
    port: 5432,
    user: config.owner,
    password,
    database: command === 'init' ? 'postgres' : config.database,
    max: 2,
    connectionTimeoutMillis: 5000,
    statement_timeout: 30000,
  });
  owner.on('error', () => {});
  try {
    if (command === 'init') {
      const admin = new Pool({
        host: 'postgres',
        port: 5432,
        user: 'postgres',
        database: 'postgres',
        password: await storageSecret('/run/secrets/admin_password'),
        max: 1,
        connectionTimeoutMillis: 5000,
        statement_timeout: 30000,
      });
      admin.on('error', () => {});
      const client = await admin.connect().catch(async (error: unknown) => {
        await admin.end();
        throw error;
      });
      try {
        await client.query("SELECT pg_advisory_lock(hashtextextended('penky:storage-init', 0))");
        const prior = await client.query('SELECT 1 FROM pg_roles WHERE rolname=$1', [config.owner]);
        if (!prior.rowCount) {
          // Both identifiers and the 64-hex password have already been validated.
          await client.query(
            `CREATE ROLE "${config.owner}" LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD '${password}'`,
          );
        }
        const role = await client.query<{ safe: boolean }>(
          `SELECT rolcanlogin AND NOT (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls)
           AND NOT EXISTS (SELECT 1 FROM pg_auth_members WHERE member=pg_roles.oid) AS safe
           FROM pg_roles WHERE rolname=$1`,
          [config.owner],
        );
        if (role.rows[0]?.safe !== true) throw new Error('Unsafe existing owner');
        // Never rotate an existing credential or silently adopt a conflicting database.
        await owner.query('SELECT 1');
        const database = await client.query<{ owner: string }>(
          'SELECT pg_get_userbyid(datdba) AS owner FROM pg_database WHERE datname=$1',
          [config.database],
        );
        if (database.rows[0] && database.rows[0].owner !== config.owner)
          throw new Error('Conflicting database');
        if (!database.rowCount)
          await client.query(
            `CREATE DATABASE "${config.database}" OWNER "${config.owner}" TEMPLATE template0 ENCODING 'UTF8'`,
          );
      } finally {
        await client
          .query("SELECT pg_advisory_unlock(hashtextextended('penky:storage-init', 0))")
          .catch(() => {});
        client.release();
        await admin.end();
      }
    } else if (command === 'migrate') {
      await migrate(owner);
    } else {
      await verifyMigrations(owner);
    }
    console.log(`Storage ${command} complete`);
  } finally {
    await owner.end();
  }
}
void main().catch(() => {
  // Never echo a password, SQL, connection string or private restored data.
  console.error('Storage operation failed; check private configuration and database state.');
  process.exitCode = 1;
});

import { readFile } from 'node:fs/promises';

/** Compose-private operations only: no host/URL inference or arbitrary SQL identifiers. */
export function storageConfig(env: NodeJS.ProcessEnv) {
  const database = env.PENKY_DATABASE ?? '';
  const owner = env.PENKY_DATABASE_OWNER ?? '';
  const identifier = /^[a-z][a-z0-9_]{0,47}$/;
  if (
    !identifier.test(database) ||
    !identifier.test(owner) ||
    ['postgres', 'template0', 'template1'].includes(database) ||
    owner === 'postgres' ||
    owner.startsWith('pg_') ||
    env.DATABASE_URL !== undefined
  )
    throw new Error('Invalid storage configuration');
  return { database, owner };
}

export async function storageSecret(file: string): Promise<string> {
  try {
    const text = await readFile(file, 'utf8');
    if (text.length !== 64 || !/^[0-9a-f]+$/i.test(text)) throw new Error();
    return text;
  } catch {
    throw new Error('Invalid storage secret');
  }
}

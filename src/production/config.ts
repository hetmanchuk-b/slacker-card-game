export type ProductionConfig = Readonly<{
  database: string;
  origin: string;
  keyPath: string;
  certPath: string;
  port: number;
}>;

/** No inferred Origin, wildcard, plaintext mode or proxy trust. Loopback only. */
export function productionConfig(env: NodeJS.ProcessEnv): ProductionConfig {
  try {
    const database = env.DATABASE_URL ?? '';
    const origin = env.PENKY_PUBLIC_ORIGIN ?? '';
    const keyPath = env.PENKY_TLS_KEY ?? '';
    const certPath = env.PENKY_TLS_CERT ?? '';
    const portText = env.PENKY_PORT ?? '8443';
    const url = new URL(origin);
    const db = new URL(database);
    if (
      !['postgres:', 'postgresql:'].includes(db.protocol) ||
      !db.hostname ||
      db.pathname.length < 2 ||
      url.protocol !== 'https:' ||
      url.origin !== origin ||
      url.hostname.includes('*') ||
      !keyPath.trim() ||
      !certPath.trim() ||
      !/^[1-9]\d{0,4}$/.test(portText) ||
      Number(portText) > 65535 ||
      env.PENKY_HOST !== undefined ||
      env.PENKY_TRUST_PROXY !== undefined
    )
      throw new Error();
    return { database, origin, keyPath, certPath, port: Number(portText) };
  } catch {
    // Never echo URLs, credentials, paths or malformed environment values.
    throw new Error('Invalid production configuration');
  }
}

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { productionConfig } from './config.ts';

const valid = {
  DATABASE_URL: 'postgresql://operator:private@localhost/penky_playtest',
  PENKY_PUBLIC_ORIGIN: 'https://localhost:8443',
  PENKY_TLS_KEY: '/private/key.pem',
  PENKY_TLS_CERT: '/private/cert.pem',
};

test('production configuration requires explicit HTTPS origin and credentials without guessing a host', () => {
  assert.deepEqual(productionConfig(valid), {
    database: valid.DATABASE_URL,
    origin: 'https://localhost:8443',
    keyPath: '/private/key.pem',
    certPath: '/private/cert.pem',
    port: 8443,
  });
  assert.equal(productionConfig({ ...valid, PENKY_PORT: '9443' }).port, 9443);
  for (const changes of [
    { DATABASE_URL: '' },
    { DATABASE_URL: 'https://operator:private@localhost/db' },
    { PENKY_PUBLIC_ORIGIN: '' },
    { PENKY_PUBLIC_ORIGIN: 'http://localhost:8443' },
    { PENKY_PUBLIC_ORIGIN: 'https://*.trycloudflare.com' },
    { PENKY_PUBLIC_ORIGIN: 'https://localhost:8443/' },
    { PENKY_PUBLIC_ORIGIN: 'https://localhost:8443/path' },
    { PENKY_PUBLIC_ORIGIN: 'https://operator:private@localhost' },
    { PENKY_TLS_KEY: '' },
    { PENKY_TLS_CERT: '' },
    { PENKY_PORT: '0' },
    { PENKY_PORT: '65536' },
    { PENKY_PORT: '08443' },
    { PENKY_PORT: '8443junk' },
    { PENKY_HOST: '0.0.0.0' },
    { PENKY_TRUST_PROXY: 'true' },
  ]) {
    assert.throws(
      () => productionConfig({ ...valid, ...changes }),
      (error: Error) => {
        assert.equal(error.message, 'Invalid production configuration');
        return true;
      },
    );
  }
});

-- PostgreSQL18 built-in Unicode default case folding; independent of database
-- libc locale. Display casing remains separate from the unique login key.
CREATE TABLE penky_players (
  session_id text PRIMARY KEY REFERENCES penky_guest_sessions(session_id),
  display_name text NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 32 AND display_name IS NFC NORMALIZED),
  name_key text COLLATE "C" GENERATED ALWAYS AS (normalize(casefold(display_name COLLATE pg_unicode_fast), NFC)) STORED NOT NULL UNIQUE,
  pin_version smallint NOT NULL DEFAULT 1 CHECK (pin_version=1),
  pin_salt text NOT NULL CHECK (pin_salt ~ '^[0-9a-f]{32}$'),
  pin_key text NOT NULL CHECK (pin_key ~ '^[0-9a-f]{64}$'),
  failure_start_ms bigint NOT NULL DEFAULT 0 CHECK (failure_start_ms BETWEEN 0 AND 9007199254740991),
  failures smallint NOT NULL DEFAULT 0 CHECK (failures BETWEEN 0 AND 5)
);

-- Fixed cardinality for unknown-name attempts: no attacker-controlled row growth.
CREATE TABLE penky_unknown_logins (
  bucket smallint PRIMARY KEY CHECK (bucket BETWEEN 0 AND 255),
  failure_start_ms bigint NOT NULL DEFAULT 0 CHECK (failure_start_ms BETWEEN 0 AND 9007199254740991),
  failures smallint NOT NULL DEFAULT 0 CHECK (failures BETWEEN 0 AND 5)
);
INSERT INTO penky_unknown_logins(bucket) SELECT generate_series(0,255);

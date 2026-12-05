#!/bin/sh
# These clients run inside the private Compose network, never against a URL.
storage_fail() { echo "$1" >&2; exit 1; }

storage_name() {
  case "$1" in penky-*) ;; *) storage_fail 'Invalid backup name' ;; esac
  case "$1" in *[!a-z0-9-]*) storage_fail 'Invalid backup name' ;; esac
  [ "${#1}" -gt 6 ] && [ "${#1}" -le 80 ] || storage_fail 'Invalid backup name'
}

storage_prepare() {
  for value in "${PENKY_DATABASE:-}" "${PENKY_DATABASE_OWNER:-}"; do
    case "$value" in ''|[!a-z]*|*[!a-z0-9_]*) storage_fail 'Invalid storage configuration' ;; esac
    [ "${#value}" -le 48 ] || storage_fail 'Invalid storage configuration'
  done
  case "$PENKY_DATABASE" in postgres|template0|template1) storage_fail 'Invalid storage configuration' ;; esac
  case "$PENKY_DATABASE_OWNER" in postgres|pg_*) storage_fail 'Invalid storage configuration' ;; esac
  [ -f /run/secrets/owner_password ] || storage_fail 'Invalid storage secret'
  [ "$(wc -c < /run/secrets/owner_password)" -eq 64 ] || storage_fail 'Invalid storage secret'
  PGPASSWORD=$(cat /run/secrets/owner_password)
  case "$PGPASSWORD" in *[!0-9a-fA-F]*) storage_fail 'Invalid storage secret' ;; esac
  [ "${#PGPASSWORD}" -eq 64 ] || storage_fail 'Invalid storage secret'
  PGHOST=postgres PGPORT=5432 PGDATABASE=$PENKY_DATABASE PGUSER=$PENKY_DATABASE_OWNER
  PGCONNECT_TIMEOUT=5 PGOPTIONS='-c lock_timeout=5000'
  export PGHOST PGPORT PGDATABASE PGUSER PGPASSWORD PGCONNECT_TIMEOUT PGOPTIONS
  safe=$(psql -XAt -v ON_ERROR_STOP=1 -c "SELECT r.rolcanlogin AND NOT (r.rolsuper OR r.rolcreatedb OR r.rolcreaterole OR r.rolreplication OR r.rolbypassrls) AND NOT EXISTS (SELECT 1 FROM pg_auth_members WHERE member=r.oid) AND d.datdba=r.oid FROM pg_roles r JOIN pg_database d ON d.datname=current_database() WHERE r.rolname=current_user" 2>/dev/null) || storage_fail 'Storage connection unavailable'
  [ "$safe" = t ] || storage_fail 'Unsafe storage owner'
  clients=$(psql -XAt -v ON_ERROR_STOP=1 -c "SELECT count(*) FROM pg_stat_activity WHERE datname=current_database() AND pid<>pg_backend_pid() AND backend_type='client backend'" 2>/dev/null) || storage_fail 'Storage connection unavailable'
  [ "$clients" = 0 ] || storage_fail 'Stop database clients before this operation'
}

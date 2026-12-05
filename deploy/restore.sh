#!/bin/sh
set -eu
. /ops/storage-common.sh
[ "$#" -eq 1 ] || storage_fail 'Supply one trusted backup name'
storage_name "$1"
case "${PENKY_DATABASE:-}" in *_restore|*_restore_test) ;; *) storage_fail 'Restore requires an isolated restore database' ;; esac
archive=/backups/$1
[ -d "$archive" ] && [ ! -L "$archive" ] && [ -f "$archive/archive.dump" ] && [ ! -L "$archive/archive.dump" ] && [ -f "$archive/sha256.txt" ] && [ ! -L "$archive/sha256.txt" ] || storage_fail 'Backup files unavailable'
[ "$(wc -c < "$archive/sha256.txt")" -eq 79 ] && grep -Eq '^[0-9a-f]{64}  archive[.]dump$' "$archive/sha256.txt" || storage_fail 'Invalid backup checksum format'
(cd "$archive" && sha256sum -c sha256.txt) >/dev/null 2>&1 || storage_fail 'Backup checksum mismatch'
pg_restore --list "$archive/archive.dump" >/dev/null 2>&1 || storage_fail 'Invalid backup archive'
storage_prepare
# No --clean, --create, DROP, termination of other clients, or overwrite path.
objects=$(psql -XAt -v ON_ERROR_STOP=1 -c "SELECT (SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname !~ '^pg_' AND n.nspname<>'information_schema') + (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname !~ '^pg_' AND n.nspname<>'information_schema') + (SELECT count(*) FROM pg_type t JOIN pg_namespace n ON n.oid=t.typnamespace WHERE n.nspname !~ '^pg_' AND n.nspname<>'information_schema') + (SELECT count(*) FROM pg_namespace WHERE nspname !~ '^pg_' AND nspname NOT IN ('public','information_schema')) + (SELECT count(*) FROM pg_collation c JOIN pg_namespace n ON n.oid=c.collnamespace WHERE n.nspname !~ '^pg_' AND n.nspname<>'information_schema') + (SELECT count(*) FROM pg_extension WHERE extname<>'plpgsql') + (SELECT count(*) FROM pg_largeobject_metadata) + (SELECT count(*) FROM pg_event_trigger)" 2>/dev/null) || storage_fail 'Restore emptiness check failed'
[ "$objects" = 0 ] || storage_fail 'Restore destination is not empty'
pg_restore --single-transaction --exit-on-error --no-owner --no-privileges --dbname="$PENKY_DATABASE" "$archive/archive.dump" 2>/dev/null || storage_fail 'Restore failed; inspect the isolated target privately'
echo 'Isolated restore complete; run read-only verification before use'

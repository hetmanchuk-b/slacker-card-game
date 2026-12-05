#!/bin/sh
set -eu
. /ops/storage-common.sh
[ "$#" -eq 1 ] || storage_fail 'Supply one new backup name'
storage_name "$1"
storage_prepare
umask 077
destination=/backups/$1
# mkdir is exclusive: never replace or remove an existing backup.
mkdir "$destination" 2>/dev/null || storage_fail 'Backup destination already exists or is unavailable'
trap 'rm -rf "$destination"' 0
trap 'exit 1' 1 2 15
pg_dump --format=custom --no-owner --no-privileges --lock-wait-timeout=5000 --file="$destination/archive.dump" 2>/dev/null || storage_fail 'Backup failed'
pg_restore --list "$destination/archive.dump" >/dev/null 2>&1 || storage_fail 'Backup validation failed'
(cd "$destination" && sha256sum archive.dump > sha256.txt) || storage_fail 'Backup checksum failed'
trap - 0 1 2 15
echo 'Private backup archive and checksum complete'

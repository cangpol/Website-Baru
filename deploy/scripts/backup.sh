#!/usr/bin/env bash
# Daily backup: every app database (pg_dump) + uploaded files.
# Keeps the last KEEP_DAYS days (default 14) and deletes older files.
#
#   ./scripts/backup.sh                 # run by hand
#   crontab: 30 2 * * * /opt/upitra/Website-Baru/deploy/scripts/backup.sh >> /opt/upitra/backups/backup.log 2>&1
#
# Backups stay on this server. Copy them somewhere else too (see README).
set -euo pipefail
cd "$(dirname "$0")/.."

BACKUP_DIR=${BACKUP_DIR:-/opt/upitra/backups}
KEEP_DAYS=${KEEP_DAYS:-14}
stamp=$(date +%Y%m%d-%H%M%S)

mkdir -p "$BACKUP_DIR/db" "$BACKUP_DIR/uploads"
umask 077   # backups contain personal data: owner-only

echo "[$(date -Is)] backup start"

# 1. Databases: every non-template database except the postgres admin DB.
dbs=$(docker compose -f infra.yml exec -T postgres psql -U postgres -d postgres -At \
  -c "SELECT datname FROM pg_database WHERE NOT datistemplate AND datname <> 'postgres' ORDER BY 1")
for db in $dbs; do
  out="$BACKUP_DIR/db/${db}_${stamp}.dump"
  docker compose -f infra.yml exec -T postgres pg_dump -U postgres -Fc "$db" > "$out.part"
  mv "$out.part" "$out"
  echo "  db $db -> $out ($(du -h "$out" | cut -f1))"
done

# 2. Uploaded files, read straight from the Docker volumes (works whether or not
#    the app stack is running). name:volume
for item in pmb-api:upitra_pmb-uploads website:upitra_website-uploads; do
  svc=${item%%:*}; vol=${item#*:}
  docker volume inspect "$vol" >/dev/null 2>&1 || { echo "  skip $vol (no such volume)"; continue; }
  out="$BACKUP_DIR/uploads/${svc}_${stamp}.tar.gz"
  docker run --rm -v "$vol":/data:ro postgres:16-alpine tar czf - -C /data . > "$out.part"
  mv "$out.part" "$out"
  echo "  files $svc -> $out ($(du -h "$out" | cut -f1))"
done

# 3. Rotate
find "$BACKUP_DIR/db" "$BACKUP_DIR/uploads" -type f -mtime +"$KEEP_DAYS" -print -delete

echo "[$(date -Is)] backup done"

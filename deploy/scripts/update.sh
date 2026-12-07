#!/usr/bin/env bash
# Tarik kode terbaru dari GitHub lalu bangun ulang & jalankan ulang container website.
# Dipanggil oleh GitHub Actions (.github/workflows/ci-cd.yml) atau manual di VPS.
#
# Seluruh isi dibungkus { ... } agar bash membaca semuanya sebelum dijalankan:
# `git pull` bisa mengganti file ini sendiri saat sedang berjalan.
{
set -euo pipefail

REPO_DIR="${REPO_DIR:-/opt/upitra/Website-Baru}"

# Hanya satu update dalam satu waktu (dua push berturut-turut / manual + Actions).
exec 9>/tmp/upitra-website-update.lock
flock 9

echo "==> $(date -Is) update $REPO_DIR"
cd "$REPO_DIR"
git pull --ff-only origin main
git log -1 --oneline

cd deploy
docker compose build website website-migrate
# website-migrate (prisma migrate) jalan otomatis sebelum website karena depends_on.
docker compose up -d website
docker image prune -f
docker compose ps website
exit 0
}

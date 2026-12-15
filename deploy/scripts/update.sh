#!/usr/bin/env bash
# Tarik kode terbaru dari GitHub lalu bangun ulang & jalankan ulang stack website saja
# (project upitra-website). PMB, Caddy, dan PostgreSQL tidak disentuh.
# Dipanggil oleh GitHub Actions (.github/workflows/ci-cd.yml) atau manual di VPS.
set -euo pipefail

REPO_DIR="${REPO_DIR:-/opt/upitra/Website-Baru}"
cd "$REPO_DIR"
git pull --ff-only origin main

cd deploy
docker compose build website website-migrate
# website-migrate (prisma migrate) jalan otomatis sebelum website karena depends_on.
docker compose up -d website
docker image prune -f
docker compose ps website

#!/usr/bin/env bash
# Pull the latest main and rebuild/restart only the website container.
#
#   Run by GitHub Actions (.github/workflows/deploy.yml) on every push to main,
#   through an SSH key whose authorized_keys line forces this script.
#   Can also be run by hand on the VPS:
#     /opt/upitra/Website-Baru/deploy/scripts/update.sh
#
# The whole body is inside { ... } so bash reads it completely before running:
# `git pull` may replace this very file while it runs.
{
set -euo pipefail

REPO_DIR=/opt/upitra/Website-Baru

# Only one update at a time (two quick pushes in a row).
exec 9>/tmp/upitra-website-update.lock
flock 9

echo "==> $(date -Is) updating $REPO_DIR"
cd "$REPO_DIR"
git pull --ff-only origin main
git log -1 --oneline

cd deploy
# website-migrate (prisma db push) is built from the same code, so rebuild it
# too: `up -d website` runs it first and the schema stays in step with the app.
docker compose build website website-migrate
docker compose up -d website
docker image prune -f

echo "==> $(date -Is) done"
exit 0
}

#!/usr/bin/env bash
# Siapkan VPS Ubuntu 24.04 LTS: Docker, firewall, kode, dan berkas .env.
# Jalankan sebagai root:  sudo bash setup-vps.sh
set -euo pipefail

[ "$(id -u)" -eq 0 ] || { echo "Jalankan dengan sudo."; exit 1; }
. /etc/os-release
[ "${ID}" = "ubuntu" ] || { echo "Skrip ini untuk Ubuntu."; exit 1; }

DEPLOY_USER="${SUDO_USER:-root}"
BASE=/opt/upitra
REPO_URL="${REPO_URL:-https://github.com/cangpol/Website-Baru.git}"

echo "==> Paket dasar"
apt-get update -y
apt-get install -y ca-certificates curl git ufw dnsutils openssl cron

if ! command -v docker >/dev/null; then
  echo "==> Docker (repositori resmi)"
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu ${VERSION_CODENAME} stable" \
    > /etc/apt/sources.list.d/docker.list
  apt-get update -y
  apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
systemctl enable --now docker
[ "$DEPLOY_USER" = root ] || usermod -aG docker "$DEPLOY_USER"

echo "==> Firewall: hanya SSH, HTTP, HTTPS"
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo "==> Kode di $BASE"
mkdir -p "$BASE/backups"
chown -R "$DEPLOY_USER":"$DEPLOY_USER" "$BASE"
if [ ! -d "$BASE/Website-Baru/.git" ]; then
  sudo -u "$DEPLOY_USER" git clone "$REPO_URL" "$BASE/Website-Baru"
fi

ENVF="$BASE/Website-Baru/deploy/.env"
if [ ! -f "$ENVF" ]; then
  echo "==> Membuat deploy/.env dengan secret acak"
  sudo -u "$DEPLOY_USER" cp "$BASE/Website-Baru/deploy/.env.example" "$ENVF"
  while grep -q CHANGE_ME_openssl_rand_hex_32 "$ENVF"; do
    sed -i "0,/CHANGE_ME_openssl_rand_hex_32/s//$(openssl rand -hex 32)/" "$ENVF"
  done
  # Seed admin tidak dipakai (login hanya SSO); isi nilai acak agar validasi lolos.
  sed -i "s/^WEBSITE_SEED_ADMIN_PASSWORD=.*/WEBSITE_SEED_ADMIN_PASSWORD=$(openssl rand -hex 16)/" "$ENVF"
  chmod 600 "$ENVF"; chown "$DEPLOY_USER":"$DEPLOY_USER" "$ENVF"
fi

echo "==> Backup harian 02:30"
CRON="30 2 * * * $BASE/Website-Baru/deploy/scripts/backup.sh >> $BASE/backups/backup.log 2>&1"
(sudo -u "$DEPLOY_USER" crontab -l 2>/dev/null | grep -vF backup.sh; echo "$CRON") | sudo -u "$DEPLOY_USER" crontab -

cat <<EOM

Selesai. Langkah berikutnya (sebagai $DEPLOY_USER; login ulang dulu agar grup docker aktif):
  1. nano $ENVF    -> isi ACME_EMAIL, AZURE_AD_* (SSO), cek MAIN_DOMAIN
  2. cd $BASE/Website-Baru/deploy && docker compose -f infra.yml up -d   (Caddy + PostgreSQL)
     lalu: docker compose build && docker compose up -d                   (website)
     PMB: lihat /opt/upitra/PMB/deploy/README.md (stack terpisah)
  3. docker compose ps   (website harus healthy), lalu buka https://<MAIN_DOMAIN>/u-gate
Update berikutnya: deploy/scripts/update.sh (atau otomatis lewat GitHub Actions).
EOM

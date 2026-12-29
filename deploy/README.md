# UPITRA VPS deployment

One server runs every UPITRA site in Docker:

| Address | Container | Code |
|---|---|---|
| `https://upitra.ac.id` (and `www.` which redirects) | `website` | this repo |
| `https://pmb.upitra.ac.id` | `pmb-web` + `pmb-api` | `cangpol/PMB` |
| (private, no address) | `postgres` | one database per app |
| ports 80 and 443 | `caddy` | gets HTTPS certificates by itself |

Until the cutover the sites run on the test names `new.upitra.ac.id` and
`pmb-new.upitra.ac.id` (set in `.env`).

The server runs **three separate Docker Compose projects**, so each site can be
updated, restarted or stopped without touching the other:

| Project | Compose file | Services |
|---|---|---|
| `upitra` (shared) | `Website-Baru/deploy/infra.yml` | `caddy`, `postgres` |
| `upitra-website` | `Website-Baru/deploy/docker-compose.yml` | `website`, `website-migrate` |
| `upitra-pmb` | `PMB/deploy/docker-compose.yml` | `pmb-api`, `pmb-web` |

They share two Docker networks made by the shared stack: `upitra_web` (Caddy to
the apps) and `upitra_db` (apps to PostgreSQL). Start the shared stack first.
If an app stack is stopped, only its own site answers 502.

Only Caddy is reachable from the internet. PostgreSQL has no open port; each app
has its own database and login and cannot read the others.

Commands below are typed in the VPS Terminal (after `ssh raisokerjo@202.155.136.95`).
Lines starting with `#` are comments; you do not type them.

---

## 0. Before you start: DNS

The real names (`upitra.ac.id`, `pmb.upitra.ac.id`) still point at the old
servers, so the stack first runs on **test names**. These A records already exist:

| Name | Value |
|---|---|
| `new` (new.upitra.ac.id) | `202.155.136.95` |
| `pmb-new` (pmb-new.upitra.ac.id) | `202.155.136.95` |

`.env.example` is already set to these names. Check from the VPS (each line must
print `202.155.136.95`):

```bash
dig +short new.upitra.ac.id
dig +short pmb-new.upitra.ac.id
```

If `dig` is missing: `sudo apt install -y dnsutils`. Moving the real names over
is a separate step at the end: see **Going live** below.

## Cara cepat (Ubuntu 24.04 LTS)

Di VPS baru, satu perintah menyiapkan Docker, firewall, kode, dan `.env`:

```bash
curl -fsSL https://raw.githubusercontent.com/cangpol/Website-Baru/main/deploy/scripts/setup-vps.sh -o setup-vps.sh
less setup-vps.sh      # baca dulu sebelum menjalankan
sudo bash setup-vps.sh
```

Skrip berhenti sebelum `docker compose up` agar Anda mengisi `.env` (domain, SSO). Sesudahnya update lewat GitHub Actions (tab Actions → CI/CD → Run workflow; push ke `main` hanya menjalankan tes, tidak deploy) atau `deploy/scripts/update.sh`.
Langkah manual di bawah tetap berlaku bila Anda tidak memakai skrip.

## 1. Let your user run Docker (once)

```bash
sudo usermod -aG docker $USER
# log out and back in, then check:
docker ps
```

## 2. Get the code (once)

Everything lives in `/opt/upitra`:

```bash
sudo mkdir -p /opt/upitra
sudo chown $USER:$USER /opt/upitra
cd /opt/upitra
```

**Main website** (public repo):

```bash
git clone https://github.com/cangpol/Website-Baru.git
```

**PMB** is a private repo, so the server needs a read-only "deploy key":

```bash
ssh-keygen -t ed25519 -f ~/.ssh/pmb_deploy -N "" -C "upitra-vps"
cat ~/.ssh/pmb_deploy.pub
```

Copy the printed line. On GitHub open **cangpol/PMB → Settings → Deploy keys →
Add deploy key**, paste it, leave "Allow write access" **unticked**, save. Then:

```bash
cat >> ~/.ssh/config <<'EOF'
Host github-pmb
  HostName github.com
  User git
  IdentityFile ~/.ssh/pmb_deploy
EOF
git clone git@github-pmb:cangpol/PMB.git
```

You should now have `/opt/upitra/Website-Baru` and `/opt/upitra/PMB`.

## 3. Fill in the settings (once)

```bash
cd /opt/upitra/Website-Baru/deploy
cp .env.example .env
chmod 600 .env
```

Make a random secret for every line that says `CHANGE_ME_openssl_rand_hex_32`.
Run this once per secret and paste the output into the file:

```bash
openssl rand -hex 32
```

Open the file and edit it (save with `Ctrl+O`, `Enter`, exit with `Ctrl+X`):

```bash
nano .env
```

At minimum set: `ACME_EMAIL`, the three database passwords,
`WEBSITE_SESSION_SECRET`, `WEBSITE_SEED_ADMIN_PASSWORD`.

PMB has its own settings file:

```bash
cd /opt/upitra/PMB/deploy
cp .env.example .env
chmod 600 .env
nano .env
```

Set `PMB_DB_PASSWORD` to the **same value** as in `Website-Baru/deploy/.env`,
`PMB_SESSION_SECRET` to a new `openssl rand -hex 32`, and `PMB_DOMAIN` to the same
name as in `Website-Baru/deploy/.env`. SMTP, Midtrans and Microsoft SSO can be
filled in later (then run `docker compose up -d` again in that folder).

> The database passwords are used only the first time the database is created.
> Keep a copy of `.env` somewhere safe (a password manager), never in Git.

## 4. Build and start

```bash
# 1. Shared stack: Caddy + PostgreSQL (creates the shared networks)
cd /opt/upitra/Website-Baru/deploy
docker compose -f infra.yml up -d

# 2. Main website
docker compose build
docker compose up -d

# 3. PMB (first build takes 5 to 10 minutes: Rust compile)
cd /opt/upitra/PMB/deploy
docker compose build
docker compose up -d

docker ps --format 'table {{.Names}}\t{{.Status}}'
```

After a minute every container should be `Up`, with `(healthy)` on `postgres`,
`pmb-api` and `website`. `website-migrate` shows `Exited (0)`: that is normal,
it only sets up the website tables and stops.

Watch Caddy get the certificates:

```bash
cd /opt/upitra/Website-Baru/deploy
docker compose -f infra.yml logs -f caddy      # Ctrl+C to stop watching
```

Look for `certificate obtained successfully` for each domain. Then open
`https://new.upitra.ac.id` and `https://pmb-new.upitra.ac.id` in a browser.

## 5. First admin accounts

**Main website** (only on a new, empty database). This creates the admin from
`WEBSITE_SEED_ADMIN_EMAIL` / `WEBSITE_SEED_ADMIN_PASSWORD` plus starter content
(faculties, programs, sample news and events) that you can edit or delete later:

```bash
docker compose run --rm website-migrate npx prisma db seed
# (Login admin kini hanya SSO Microsoft; akun seed tidak bisa login. Super Admin
#  dibuat otomatis saat SSO_SUPERADMIN_EMAIL login pertama kali.)
```

Log in at `https://new.upitra.ac.id/admin/login` and change the password.

**PMB:** create the first Super Admin with the `buat-superadmin` command
(use the real name, email and phone number):

```bash
cd /opt/upitra/PMB/deploy
docker compose exec pmb-api /app/buat-superadmin --email admin@upitra.ac.id --nama "Nama Lengkap" --no-hp 081234567890
```

It prints a random temporary password once. Write it down, log in at
`https://pmb-new.upitra.ac.id/login`, and change it. If the password is lost, run
the same command with `--reset` at the end to get a new one.

Do **not** run the PMB `seed` program on this server: it creates demo accounts
with a publicly known password.

## 6. Daily backups

The script dumps every database and archives uploaded files into
`/opt/upitra/backups`, keeping 14 days.

```bash
mkdir -p /opt/upitra/backups
/opt/upitra/Website-Baru/deploy/scripts/backup.sh     # try it once by hand
ls -lh /opt/upitra/backups/db
```

Run it every night at 02:30 (server time):

```bash
crontab -e
```

Add this line at the bottom, save and exit:

```
30 2 * * * /opt/upitra/Website-Baru/deploy/scripts/backup.sh >> /opt/upitra/backups/backup.log 2>&1
```

**Important:** these backups are on the same disk as the sites. Copy them
off the server regularly (for example `rclone` to Google Drive, or `scp` to
another machine). A backup only on the VPS is lost with the VPS.

**Restore** a database (example: PMB, replace the file name):

```bash
cd /opt/upitra/PMB/deploy && docker compose stop
cd /opt/upitra/Website-Baru/deploy
docker compose -f infra.yml exec -T postgres dropdb -U postgres pmb
docker compose -f infra.yml exec -T postgres createdb -U postgres -O pmb pmb
docker compose -f infra.yml exec -T postgres pg_restore -U postgres -d pmb --no-owner --role=pmb < /opt/upitra/backups/db/pmb_YYYYMMDD-HHMMSS.dump
cd /opt/upitra/PMB/deploy && docker compose start
```

## 7. Updating a site after new code is pushed

Each site updates on its own; the other site keeps running.

```bash
/opt/upitra/Website-Baru/deploy/scripts/backup.sh   # safety copy first
/opt/upitra/Website-Baru/deploy/scripts/update.sh   # main website only
/opt/upitra/PMB/deploy/update.sh                    # PMB only
```

Caddy or PostgreSQL settings changed (`Caddyfile`, `infra.yml`):
`cd /opt/upitra/Website-Baru/deploy && git pull && docker compose -f infra.yml up -d`
(after a Caddyfile-only change also `docker compose -f infra.yml restart caddy`).

PMB users are
logged out when `pmb-api` restarts (sessions are kept in memory), so update
PMB outside busy hours.

## 8. Adding another site later (for example the LMS)

1. Clone its repo into `/opt/upitra/`.
2. Create its database: `./scripts/add-database.sh lms` (prints the connection string).
3. Give it its own compose file (copy `PMB/deploy/docker-compose.yml` as a
   model): its own `name:`, joined to the external networks `upitra_web` and,
   if it uses the database, `upitra_db`. Do not add `ports:`; Caddy reaches it
   inside Docker by service name, so pick a name no other stack uses.
4. Add a `lms.{$MAIN_DOMAIN} { ... }` block to `Caddyfile` (an example is at the bottom).
5. Add a DNS A record for `lms` pointing at the VPS, and an AAAA record if the
   VPS already serves IPv6 (section 9).
6. `docker compose up -d --build` in its folder, then
   `docker compose -f infra.yml restart caddy` here.

## 9. IPv6

Only Caddy talks IPv6. It joins the dual-stack Docker network `upitra_edge`; the
apps stay on IPv4 behind it. Do these in order, DNS last, because browsers prefer
IPv6 as soon as an AAAA record exists.

1. The server itself needs a working IPv6 address and default route:
   `ping -6 -c 3 2606:4700:4700::1111`. Use a static route in netplan: Docker turns on
   IPv6 forwarding, and the kernel then ignores router advertisements by default.
2. `sudo ufw status` must list `80/tcp (v6)` and `443/tcp (v6)`.
3. `cd /opt/upitra/Website-Baru/deploy && git pull && docker compose -f infra.yml up -d caddy`
   (needs Docker 28+; all sites blink for a few seconds). If it fails on IPv6,
   the old Caddy container keeps running.
4. From a different network that has IPv6:
   `curl -6 -I --resolve upitra.ac.id:443:[<VPS IPv6>] https://upitra.ac.id/`
5. Add the AAAA records.

Undo: remove the AAAA records first.

## Moving from the old single stack (once, Dec 2026)

Before this change everything ran as one project from this folder. These
commands switch the running server to the three stacks. Data stays where it is:
the database, certificates and uploaded files keep their Docker volumes, and
PostgreSQL and Caddy keep running. The sites are down for about a minute.

```bash
# 0. Safety copy (uses the old layout, so run it before pulling)
cd /opt/upitra/Website-Baru/deploy && ./scripts/backup.sh

# 1. New code
cd /opt/upitra/Website-Baru && git pull --ff-only origin main
cd /opt/upitra/PMB && git pull --ff-only origin main

# 2. PMB gets its own .env, copied from the existing one
cd /opt/upitra/PMB/deploy
grep -E '^(PMB_|MS_|SMTP_|WAJIB_|NETSUITE_)' /opt/upitra/Website-Baru/deploy/.env > .env
chmod 600 .env

# 3. Build the images while the old containers still serve the sites
docker compose build
cd /opt/upitra/Website-Baru/deploy && docker compose build

# 4. Switch over (downtime starts here)
docker rm -f upitra-website-1 upitra-website-migrate-1 upitra-pmb-api-1 upitra-pmb-web-1
docker compose -f infra.yml up -d --remove-orphans
docker compose up -d
cd /opt/upitra/PMB/deploy && docker compose up -d

# 5. Check, then remove the old PMB-only network
docker ps --format 'table {{.Names}}\t{{.Status}}'
docker network rm upitra_pmb
```

Step 4 may say "No such container" for one that was never started; that is fine.
The first `up` of each app stack warns that its uploads volume "was created for
project upitra": expected, it is the same volume with the files in it.

## Going live (cutover) and rolling back

Do this only after everything works on the test names. Pick a quiet time.
Below, "old" values are what the DNS panel shows today; write them down first.

| Record | Old value (today) | New value |
|---|---|---|
| `upitra.ac.id` A | `117.20.58.44` | `202.155.136.95` |
| `www` | (none, or whatever it is) | A `202.155.136.95` |
| `pmb` | CNAME `lbpmb.civitas.id` | A `202.155.136.95` (delete the CNAME first) |
| `mail` | CNAME `upitra.ac.id` | A `117.20.58.44` (see step 2) |

Leave every other record alone (`sign`, `siper`, `sisdm`, `vote`, `ucc`,
`immersion`, `spmi`, `backup`, `adminpmb`, the TXT records for email).

**1. A day before: lower the TTL.** Set the TTL of the `upitra.ac.id` A record
(and `www` if it exists) to `300`, then wait at least 4 hours (the old TTL is
14400 seconds). This makes the switch, and any rollback, take minutes instead of hours.

**2. Protect `mail`.** `mail.upitra.ac.id` is a CNAME to `upitra.ac.id`, so moving
the main record would silently move `mail` to the new VPS too. Change `mail` to an
**A record `117.20.58.44`** before the switch, so it keeps going where it goes today.

**3. Back up.** On the VPS: `./scripts/backup.sh`.

**4. Change DNS** to the new values in the table above.

**5. Switch the stack to the real names.** On the VPS:

```bash
cd /opt/upitra/Website-Baru/deploy
nano .env
#   MAIN_DOMAIN=upitra.ac.id
#   WWW_DOMAIN=www.upitra.ac.id
#   PMB_DOMAIN=pmb.upitra.ac.id
docker compose -f infra.yml up -d     # Caddy picks up the new names
docker compose up -d                  # website (NEXTAUTH_URL)
docker compose -f infra.yml logs -f caddy   # wait for "certificate obtained successfully"

cd /opt/upitra/PMB/deploy
nano .env                             # PMB_DOMAIN=pmb.upitra.ac.id (and MS_REDIRECT_URI)
docker compose up -d                  # PMB (CORS_ORIGIN)
```

**6. Check** `https://upitra.ac.id`, `https://www.upitra.ac.id` (should jump to
`upitra.ac.id`), `https://pmb.upitra.ac.id`, and that log in works on both.
Also check one old subdomain still works, for example `https://sign.upitra.ac.id`.

**Rollback** (if something is wrong): put the old DNS values back
(`upitra.ac.id` A `117.20.58.44`, `pmb` CNAME `lbpmb.civitas.id`). With TTL 300
visitors are back on the old servers within minutes. Nothing on the VPS needs
to change; anything saved on the new sites in the meantime stays in its database.

**Afterwards:** the `new` and `pmb-new` records can be deleted, and the TTLs raised again.

### Before and after the switch: login, search engines, DNS security

- **SSO:** in the Azure app registration add the redirect URI
  `https://upitra.ac.id/api/auth/sso/callback` *before* the switch.
- **Search engines:** `robots.txt` blocks everything until the site runs as
  `upitra.ac.id`. Afterwards check `/robots.txt`, then submit
  `https://upitra.ac.id/sitemap.xml` in Google Search Console.
- **DKIM first:** enable it for `upitra.ac.id` in Microsoft 365 Defender and add the
  two `selector1`/`selector2._domainkey` CNAME records it shows.
- **DMARC** (TXT `_dmarc`): start with
  `v=DMARC1; p=quarantine; pct=100; rua=mailto:<mailbox for reports>`. After a few
  weeks of clean reports change `p=quarantine` to `p=reject`.
- **CAA** (both are needed; the subdomains use Let's Encrypt, ZeroSSL and Sectigo):
  `0 issue "letsencrypt.org"` and `0 issue "sectigo.com"`. Check that no other
  certificate authority is in use before adding them.

## Useful commands

In `/opt/upitra/Website-Baru/deploy`, plain `docker compose` means the website
stack and `docker compose -f infra.yml` the shared stack. PMB commands run in
`/opt/upitra/PMB/deploy`.

| What | Command |
|---|---|
| Status of everything | `docker ps --format 'table {{.Names}}\t{{.Status}}'` |
| Website logs | `docker compose logs --tail 100 website` |
| PMB logs (in `PMB/deploy`) | `docker compose logs --tail 100 pmb-api` |
| Caddy logs | `docker compose -f infra.yml logs -f caddy` |
| Restart the website | `docker compose restart website` |
| Stop only the website / only PMB | `docker compose stop` in its folder (data is kept) |
| Open a database shell | `docker compose -f infra.yml exec postgres psql -U postgres -d pmb` |
| Disk usage | `df -h` and `docker system df` |
| Free disk from old builds | `docker image prune -f` |

Never run `docker compose down -v` in any of the three folders: the `-v` deletes
the database or uploaded files.

## Troubleshooting

- **Browser says the certificate is invalid / site not reachable:** check DNS
  (step 0), then `docker compose -f infra.yml logs caddy`. Let's Encrypt limits
  retries, so fix DNS first and then `docker compose -f infra.yml restart caddy`.
- **`network upitra_web declared as external, but could not be found`:** start the
  shared stack first: `docker compose -f infra.yml up -d`.
- **`pmb-api` keeps restarting:** `docker compose logs pmb-api` in `PMB/deploy`. A line
  with `KONFIGURASI PRODUKSI TIDAK AMAN` names the setting in `PMB/deploy/.env` to fix.
- **`website` is unhealthy:** `docker compose logs website website-migrate`; usually
  a wrong `WEBSITE_DB_PASSWORD` or a secret shorter than 32 characters.
- **Changed a database password in `.env` after the first start:** it does not
  change inside PostgreSQL. Change it there too:
  `docker compose -f infra.yml exec postgres psql -U postgres -c "ALTER ROLE pmb PASSWORD 'new-password'"`.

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

At minimum set: `ACME_EMAIL`, the three database passwords, `PMB_SESSION_SECRET`,
`WEBSITE_SESSION_SECRET`, `WEBSITE_SEED_ADMIN_PASSWORD`. SMTP and Midtrans can be
filled in later (then run `docker compose up -d` again).

> The database passwords are used only the first time the database is created.
> Keep a copy of `.env` somewhere safe (a password manager), never in Git.

## 4. Build and start

```bash
cd /opt/upitra/Website-Baru/deploy
docker compose build        # first time takes 5 to 10 minutes (Rust compile)
docker compose up -d
docker compose ps
```

After a minute every service should be `Up`, with `(healthy)` on `postgres`,
`pmb-api` and `website`. `website-migrate` shows `Exited (0)`: that is normal,
it only sets up the website tables and stops.

Watch Caddy get the certificates:

```bash
docker compose logs -f caddy      # Ctrl+C to stop watching
```

Look for `certificate obtained successfully` for each domain. Then open
`https://new.upitra.ac.id` and `https://pmb-new.upitra.ac.id` in a browser.

## 5. First admin accounts

**Main website** (only on a new, empty database). This creates the admin from
`WEBSITE_SEED_ADMIN_EMAIL` / `WEBSITE_SEED_ADMIN_PASSWORD` plus starter content
(faculties, programs, sample news and events) that you can edit or delete later:

```bash
docker compose run --rm website-migrate npx prisma db seed
```

Log in at `https://new.upitra.ac.id/admin/login` and change the password.

**PMB:** create the first Super Admin with the `buat-superadmin` command
(use the real name, email and phone number):

```bash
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
docker compose stop pmb-api pmb-web
docker compose exec -T postgres dropdb -U postgres pmb
docker compose exec -T postgres createdb -U postgres -O pmb pmb
docker compose exec -T postgres pg_restore -U postgres -d pmb --no-owner --role=pmb < /opt/upitra/backups/db/pmb_YYYYMMDD-HHMMSS.dump
docker compose start pmb-api pmb-web
```

## 7. Updating a site after new code is pushed

```bash
cd /opt/upitra/PMB && git pull                  # if PMB changed
cd /opt/upitra/Website-Baru && git pull         # if the website changed
cd /opt/upitra/Website-Baru/deploy
./scripts/backup.sh                             # safety copy first
docker compose up -d --build
```

Only the containers whose code changed are rebuilt and restarted. PMB users are
logged out when `pmb-api` restarts (sessions are kept in memory), so update
PMB outside busy hours.

### Automatic deploy of the website (GitHub Actions)

Every push to `main` of this repo runs `.github/workflows/deploy.yml`, which
connects to the VPS over SSH and runs `deploy/scripts/update.sh`: `git pull`,
rebuild `website` (and `website-migrate`, so database changes are applied),
restart it, and delete old images. PMB is not touched. You can also start it by
hand from **Actions → Deploy to VPS → Run workflow**, or run the script on the VPS.

The deploy key can only run that one script (a "forced command"), so even if
the key leaked it could not open a shell on the server. Set it up once:

**On the VPS** (as the user that owns `/opt/upitra`, e.g. `raisokerjo`):

```bash
ssh-keygen -t ed25519 -f ~/.ssh/github_deploy -N "" -C "github-actions-deploy"
# allow that key to run ONLY the update script:
echo "restrict,command=\"/opt/upitra/Website-Baru/deploy/scripts/update.sh\" $(cat ~/.ssh/github_deploy.pub)" >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
cat ~/.ssh/github_deploy            # private key: copy for VPS_SSH_KEY
ssh-keyscan -t ed25519 202.155.136.95 2>/dev/null   # copy for VPS_KNOWN_HOSTS
```

Then delete the private key from the server: `rm ~/.ssh/github_deploy` (keep the `.pub`).

**On GitHub**, open **cangpol/Website-Baru → Settings → Secrets and variables →
Actions → New repository secret** and add:

| Secret | Value |
|---|---|
| `VPS_HOST` | `202.155.136.95` |
| `VPS_USER` | `raisokerjo` |
| `VPS_SSH_KEY` | the whole private key, including the `BEGIN` and `END` lines |
| `VPS_KNOWN_HOSTS` | the line `ssh-keyscan` printed (starts with `202.155.136.95 ssh-ed25519`) |

`VPS_KNOWN_HOSTS` pins the server's identity: if it ever changes (for example the
VPS is reinstalled) the deploy fails instead of trusting an unknown server. Run
the `ssh-keyscan` line again and update the secret. If SSH is not on port 22, add
a repository **variable** `VPS_PORT`, and scan with `ssh-keyscan -p PORT ...`.

**Check:** push a commit to `main` (or use **Run workflow**) and watch the log
under **Actions**. It shows the script's output; a failed build stops the deploy
and the running site stays as it was.

Notes:

- The script runs `git pull --ff-only`. If someone edits files in
  `/opt/upitra/Website-Baru` on the server and the pull fails, undo those edits
  (`git status`, `git checkout -- FILE`). `deploy/.env` is not in Git and is safe.
- It does not run `backup.sh` first; the nightly backup still runs.
- Changes to `docker-compose.yml` or `Caddyfile` for other services still need
  `docker compose up -d` by hand.

## 8. Adding another site later (for example the LMS)

1. Clone its repo into `/opt/upitra/`.
2. Create its database: `./scripts/add-database.sh lms` (prints the connection string).
3. Add a service for it in `docker-compose.yml` on the `web` network (and `db`
   if it uses the database). Do not add `ports:`; Caddy reaches it inside Docker.
4. Add a `lms.{$MAIN_DOMAIN} { ... }` block to `Caddyfile` (an example is at the bottom).
5. Add a DNS A record for `lms` pointing at the VPS.
6. `docker compose up -d --build` and `docker compose restart caddy`.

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
docker compose up -d
docker compose logs -f caddy      # wait for "certificate obtained successfully"
```

**6. Check** `https://upitra.ac.id`, `https://www.upitra.ac.id` (should jump to
`upitra.ac.id`), `https://pmb.upitra.ac.id`, and that log in works on both.
Also check one old subdomain still works, for example `https://sign.upitra.ac.id`.

**Rollback** (if something is wrong): put the old DNS values back
(`upitra.ac.id` A `117.20.58.44`, `pmb` CNAME `lbpmb.civitas.id`). With TTL 300
visitors are back on the old servers within minutes. Nothing on the VPS needs
to change; anything saved on the new sites in the meantime stays in its database.

**Afterwards:** the `new` and `pmb-new` records can be deleted, and the TTLs raised again.

## Useful commands

All from `/opt/upitra/Website-Baru/deploy`:

| What | Command |
|---|---|
| Status of everything | `docker compose ps` |
| Logs of one service | `docker compose logs --tail 100 pmb-api` |
| Follow logs live | `docker compose logs -f website` |
| Restart one service | `docker compose restart website` |
| Stop everything | `docker compose down` (data is kept) |
| Open a database shell | `docker compose exec postgres psql -U postgres -d pmb` |
| Disk usage | `df -h` and `docker system df` |
| Free disk from old builds | `docker image prune -f` |

Never run `docker compose down -v`: the `-v` deletes the database and uploaded files.

## Troubleshooting

- **Browser says the certificate is invalid / site not reachable:** check DNS
  (step 0), then `docker compose logs caddy`. Let's Encrypt limits retries, so fix
  DNS first and then `docker compose restart caddy`.
- **`pmb-api` keeps restarting:** `docker compose logs pmb-api`. A line with
  `KONFIGURASI PRODUKSI TIDAK AMAN` names the setting in `.env` to fix.
- **`website` is unhealthy:** `docker compose logs website website-migrate`; usually
  a wrong `WEBSITE_DB_PASSWORD` or a secret shorter than 32 characters.
- **Changed a database password in `.env` after the first start:** it does not
  change inside PostgreSQL. Change it there too:
  `docker compose exec postgres psql -U postgres -c "ALTER ROLE pmb PASSWORD 'new-password'"`.

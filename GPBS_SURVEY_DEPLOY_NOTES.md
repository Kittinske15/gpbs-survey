# GPBS Survey — Deployment Notes

A lightweight webinar-topic survey on `ibsdo.com`. Frontend is a static React
build (like `gpbs-portal`); it also has a tiny Express backend that stores
responses in a JSON file and powers the passcode-protected `/results` admin
page (like `gpbs-pms`, but with no MySQL — just a file). Nothing in the other
systems changes; the survey gets its own URL paths, port, and PM2 process.

## Allocation summary

| Item | Value |
|---|---|
| Frontend URL | `https://ibsdo.com/gpbs-survey/` |
| Admin results page | `https://ibsdo.com/gpbs-survey/#results` |
| API URL (public) | `https://ibsdo.com/gpbs-survey-api/` |
| Backend port (internal) | `8082` |
| Web root (Apache serves from) | `/var/www/html/gpbs-survey/` |
| Git checkout (SSH) | `/home/kittinv/gpbs-survey/` |
| Data store | `server/data/responses.json` (auto-created) |
| PM2 process name | `gpbs-survey-api` |
| GitHub repo | `https://github.com/Kittinske15/gpbs-survey.git` |
| Admin passcode | set `ADMIN_PASSCODE` in `server/.env` |

The `homepage` field in `client/package.json` is set to `/gpbs-survey`, so the
build's asset paths match the URL above. If you change the URL path, change
`homepage` and rebuild.

## 1. First-time SSH setup

SSH in as `kittinv@ibsdo.com` then:

```bash
cd /home/kittinv
git clone https://github.com/Kittinske15/gpbs-survey.git
cd gpbs-survey/server
cp .env.example .env
nano .env          # set PORT=8082 and a strong ADMIN_PASSCODE
npm install --production
```

## 2. Apache reverse-proxy block

Edit (with sudo) the existing SSL vhost for `ibsdo.com` and add inside
`<VirtualHost *:443>`:

```apache
ProxyPass        "/gpbs-survey-api/" "http://127.0.0.1:8082/"
ProxyPassReverse "/gpbs-survey-api/" "http://127.0.0.1:8082/"
<Location "/gpbs-survey-api/">
    Require all granted
</Location>

Alias /gpbs-survey /var/www/html/gpbs-survey
<Directory /var/www/html/gpbs-survey>
    Options -Indexes +FollowSymLinks
    AllowOverride All
    Require all granted
</Directory>
```

Then:

```bash
sudo apache2ctl configtest
sudo systemctl reload apache2
```

(The `proxy` and `proxy_http` modules are already enabled — used by gpbs-pms.)

## 3. Deploy the frontend build

The repo contains `client/build/` (committed for this reason). Copy it into the
web root:

```bash
sudo mkdir -p /var/www/html/gpbs-survey
sudo cp -r /home/kittinv/gpbs-survey/client/build/. /var/www/html/gpbs-survey/
sudo chown -R www-data:www-data /var/www/html/gpbs-survey
```

## 4. Start the backend with PM2

```bash
cd /home/kittinv/gpbs-survey/server
pm2 start app.js --name "gpbs-survey-api"
pm2 save
pm2 logs gpbs-survey-api --lines 20   # should print "GPBS Survey API listening on port 8082"
```

## 5. Smoke test

- Open `https://ibsdo.com/gpbs-survey/` — should show the GPBS blue hero, the 5
  topic cards, and an email field. Pick topics, submit → thank-you screen.
- Open `https://ibsdo.com/gpbs-survey/#results`, enter the passcode → vote bars,
  the respondent table, and an "Export CSV" button.
- Network tab: API requests go to `https://ibsdo.com/gpbs-survey-api/...` → 200.

## Re-deploy after an update

On your dev machine:

```powershell
cd client
npm run build
cd ..
git add .
git commit -m "..."
git push
```

On the server:

```bash
cd /home/kittinv/gpbs-survey
git pull
sudo cp -r client/build/. /var/www/html/gpbs-survey/
pm2 restart gpbs-survey-api   # only if server/ changed
```

## Changing the topics

Edit `client/src/data/topics.js`, rebuild, and re-deploy. Each topic needs a
stable `id` (used in stored responses), a `title`, and a `tagline`.

## Where the data lives

Responses are stored in `server/data/responses.json` (one entry per email; a
repeat submission from the same email overwrites the previous one). Back it up
by copying that file. It is git-ignored so it is never overwritten by `git pull`.

# Deployment (Docker, Ubuntu LAN server)

The app runs in Docker (PHP 8.5 + nginx). MySQL stays on the Ubuntu host.
The frontend is built inside the image, and **no IP address is baked into the build**:
the server's address lives only in the server's `.env`, which is read when the container starts.

## What lives where on the server

| Thing | Location | In the image? |
|---|---|---|
| Code, `vendor/`, built JS/CSS | Docker image `woodmaster:latest` | yes |
| Settings (IP, DB password, printer) | `.env` next to `docker-compose.yml` | no (mounted) |
| Uploads, docs, logs | `storage/` (or `STORAGE_PATH`) | no (mounted) |
| Database | MySQL on the host | no |

## One-time server setup (needs internet)

1. Install Docker Engine + the compose plugin:
   ```sh
   curl -fsSL https://get.docker.com | sudo sh
   sudo usermod -aG docker $USER   # log out and back in
   ```
2. In the project folder on the server, create `.env` from `.env.example` and fill in:
   - `APP_KEY`: reuse the key from the old `.env` (keeps existing sessions and encrypted data valid).
   - `APP_URL`: `http://<server-ip>` (add `:<port>` if `APP_PORT` is not 80).
   - `APP_PORT`: the port users open. Use `8000` to keep the old bookmarks working.
   - `DB_*`: the host MySQL credentials. `DB_HOST=127.0.0.1` works because the container uses host networking.
   - `PRINTER_HOST` / `PRINTER_PORT`.
3. Stop whatever served the old app on that port (`php artisan serve`, Apache or nginx), or pick another `APP_PORT`.
4. Existing uploads: the default `STORAGE_PATH` is `./storage`, so if you deploy from the same folder as the old app, the files are already in place. Otherwise set `STORAGE_PATH=/path/to/old/storage` in `.env`.

> When switching an existing checkout to this version, `git pull` deletes the committed
> `public/js/app.js` and `public/css/app.css`. The old (non-Docker) setup stops working at
> that moment, so start the containers in the same step.

## Deploying

### Server online (build on the server)
```sh
docker/deploy.sh
```
This pulls the code, builds the image, restarts the containers and runs migrations.

### Server offline (build elsewhere, copy the image)
On a machine with internet and this repo:
```sh
docker/export-image.sh            # creates woodmaster.tar.gz (linux/amd64)
```
Copy `woodmaster.tar.gz`, `docker-compose.yml` and `docker/deploy.sh` to the server, then run:
```sh
docker/deploy.sh woodmaster.tar.gz
```

## Common tasks

| Task | Command |
|---|---|
| Change server IP / port | edit `.env`, then `docker compose up -d --force-recreate` (no rebuild) |
| Logs | `docker compose logs -f app` and `storage/logs/laravel.log` |
| Artisan | `docker compose exec app gosu www-data php artisan <command>` |
| Enable the e-mail queue worker | `docker compose --profile worker up -d` |
| Stop | `docker compose down` |

Back up MySQL before deployments that include migrations:
```sh
mysqldump -u root -p woodstock > backup-$(date +%F).sql
```

## One-time check: first deploy of the Laravel 13 upgrade

Sanctum used to load its `personal_access_tokens` migration from the package; it now lives in
`database/migrations`. Before the first Laravel 13 deploy, confirm the existing database has it recorded:

```sh
mysql -u root -p woodstock -e "SELECT migration FROM migrations WHERE migration LIKE '%personal_access_tokens%';"
```

It should list `2019_12_14_000001_create_personal_access_tokens_table`. If the table exists but the row
is missing, insert it so `migrate` does not try to create the table again:

```sh
mysql -u root -p woodstock -e "INSERT INTO migrations (migration, batch) VALUES ('2019_12_14_000001_create_personal_access_tokens_table', 1);"
```

## Local development

Frontend assets are built with Vite (Node 22.12+ / 24 LTS):

```sh
npm install
npm run dev     # dev server with hot reload (keep running while using the app)
npm run build   # production build into public/build (the Docker image does this itself)
npm run lint
```

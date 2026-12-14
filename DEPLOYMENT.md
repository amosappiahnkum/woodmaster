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

## Label printer (TSC TTP-2410M Pro)

The app sends labels in **TSPL**, the printer's own language, over the network (port 9100).
`printer:calibrate` stores the label size, gap and position from `.env` in the printer and
calibrates its gap sensor; print jobs then carry only the label content. (Sending the size
and gap with every label made the printer lose the gap and report a paper jam.)

**After changing any `PRINTER_*` setting, restart the app and run `printer:calibrate` again.**

**Daily use:** after loading a new roll, clearing a jam, or pulling/tearing the label strip by
hand, recalibrate with the **Calibrate printer** button (top of the *Add record* card on a
pallet's page), or `printer:calibrate`. Without that the printer can lose track of the gaps.

### First-time setup, and whenever you change to a different label roll

1. Set the label measurements in `.env` (one label, without the gap):
   ```
   PRINTER_HOST=192.168.8.102
   PRINTER_LABEL_WIDTH=80
   PRINTER_LABEL_HEIGHT=30
   PRINTER_LABEL_GAP=3
   ```
   Then apply: `docker compose restart app`
2. Check the back of the label roll. A black line printed between labels means black-mark
   media: set `PRINTER_SENSOR=black_mark` (and `PRINTER_LABEL_GAP` to the line's height).
   Otherwise leave `PRINTER_SENSOR=gap`.
3. Store the settings in the printer and calibrate. It feeds a few labels; that is expected:
   ```sh
   docker compose exec app gosu www-data php artisan printer:calibrate
   ```
4. Print a sample label:
   ```sh
   docker compose exec app gosu www-data php artisan printer:test
   ```

### Adjusting the position

Change these in `.env`, run `docker compose restart app`, then `printer:calibrate`, and print
`printer:test` again:

| Problem | Setting |
|---|---|
| Content too far left / right | `PRINTER_SHIFT_X` (dots, 8 = 1 mm; negative moves left) |
| Content too high / low | `PRINTER_SHIFT_Y` (dots, 8 = 1 mm; negative moves up) |
| Label stops in the wrong place at the tear bar | `PRINTER_OFFSET` (mm, can be negative) |
| Print is upside down | `PRINTER_DIRECTION` (`1` or `0`) |
| Print too light / too dark | `PRINTER_DENSITY` (0–15, default 6) |

### Troubleshooting

- **Jam / no-paper errors after a label or two**: usually mechanical. Check, in this order:
  print head closed until it clicks on **both** sides; ribbon threaded per the diagram and
  smooth; gap sensor slid under the **middle** of the label; platen roller clean. Then run
  `printer:calibrate` again. Speed 4 / darkness 6 (the defaults) is what works reliably; speed 6 lost the gap.

- **The label shows text like `SIZE 80 mm,30 mm`**: the printer is set to ZPL-only emulation.
  Set its language to *Auto* or TSPL (printer menu / TSC Console), or set `PRINTER_LANGUAGE=zpl`
  to go back to the old ZPL format.
- **Check what the printer reports** (ready, paper jam, out of paper, head open, ...):
  `docker compose exec app gosu www-data php artisan printer:status`
- **Paper jam / no paper errors, or still feeds blank labels**: the printer's idea of the label
  does not match the roll.
  1. Measure one label and the gap with a ruler and correct `PRINTER_LABEL_*` in `.env`.
  2. Check the gap sensor sits under the labels (not at the edge where there is only liner),
     and that the label guides hold the roll straight.
  3. Run `printer:calibrate` again. It uses the `.env` size; `printer:calibrate --measure`
     lets the printer measure the label itself instead.
  4. Print the printer's self-test page (power on while holding FEED) to see the label size
     and gap it measured, and compare with `.env`.
- **"Label not printed: Cannot reach the printer"** in the app: check the printer is on, and that
  the server can reach `PRINTER_HOST` on port 9100.
- `--dry-run` on either command shows the exact commands without printing.

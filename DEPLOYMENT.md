# Deployment (Docker, Ubuntu LAN server)

The app runs in Docker (PHP 8.5 + nginx). MySQL stays on the Ubuntu host.
The frontend is built inside the image, and **no IP address is baked into the build**:
the server's address lives only in the server's `.env`, which is read when the container starts.

## Deploying an update (or the first install)

Three steps. The server needs no internet.

1. **On your Mac** (with internet and Docker running), in the project folder:
   ```sh
   docker/package.sh
   ```
   This creates one file: `dist/woodmaster-deploy-<date>-<commit>.tar`.
2. **Copy that file** into the app folder on the server (the folder with `.env`), by scp or USB.
3. **On the server**, in the app folder:
   ```sh
   tar xf woodmaster-deploy-*.tar && ./deploy.sh
   ```

`deploy.sh` stops with a clear message, before changing anything, when something is wrong.
It then works through these steps:
1. It checks `.env`: missing values, `localhost` instead of `127.0.0.1`, duplicate lines and Windows line endings.
2. It checks the database login and that the port is free.
3. It backs up the database to `backups/` (the last 10 are kept).
4. It runs the migrations.
5. It restarts the app so it re-reads `.env`, and checks that the app answers.

After the deploy, delete the copied `.tar` and `woodmaster-image.tar.gz` if you need the disk space.

### Going back

```sh
./rollback.sh                                       # previous version of the app
./rollback.sh backups/woodstock-<date>.sql.gz       # ... and the database as it was then
```

With a backup, everything entered since that backup is lost. It asks you to type YES first.

### First install on a new server (needs internet once)

1. Install Docker and the MySQL client tools (the client tools are used for backups):
   ```sh
   curl -fsSL https://get.docker.com | sudo sh
   sudo usermod -aG docker $USER      # log out and back in
   sudo apt install mysql-client
   ```
2. Create a MySQL user for the app. Don't use root: on Ubuntu it usually can't log in with a password.
   ```sh
   sudo mysql -e "CREATE USER 'woodstock'@'localhost' IDENTIFIED BY 'a-password'; GRANT ALL ON woodstock.* TO 'woodstock'@'localhost';"
   ```
3. Copy the package into the app folder and unpack it, as in steps 2–3 above. Then `cp .env.example .env`
   and fill in `.env`; the comments in it explain each setting. The main ones:
   - `APP_KEY`: copy it from the old app's `.env`, which keeps existing logins and data valid.
   - `APP_URL=http://<server-ip>:8000` and `APP_PORT=8000`, so old bookmarks keep working.
   - `DB_HOST=127.0.0.1` (not `localhost`), plus `DB_DATABASE`, `DB_USERNAME` and `DB_PASSWORD` from step 2.
   - `PRINTER_*` (see *Label printer* below).
4. Stop whatever served the old app on that port (`php artisan serve`, Apache or nginx). `deploy.sh` tells you if the port is still in use.
5. Existing uploads: `storage/` in the app folder is used by default. If they are elsewhere, set `STORAGE_PATH=/path/to/old/storage` in `.env`.
6. Run `./deploy.sh`.

You don't need PHP, Composer or Node on the server: everything is in the image.

### What lives where on the server

| Thing | Location |
|---|---|
| Code, built JS/CSS | Docker image `woodmaster:latest` (`woodmaster:previous` is the last version) |
| Settings (IP, DB password, printer) | `.env` in the app folder |
| Uploads, logs | `storage/` (or `STORAGE_PATH`) |
| Pallet reports already made (PDF, Excel) | `storage/app/reports`: rebuilt by itself when a pallet changes; safe to delete |
| Database backups | `backups/` in the app folder |
| Database | MySQL on the host |

## Common tasks

| Task | Command (in the app folder) |
|---|---|
| Change server IP, port or any `.env` setting | edit `.env`, then `./deploy.sh` (re-reads it, no package needed) |
| Which version is running | `cat .deployed-version` |
| Logs | `docker compose logs -f app` and `storage/logs/laravel.log` |
| Artisan | `docker compose exec app gosu www-data php artisan <command>` |
| Migration status | `docker compose exec app gosu www-data php artisan migrate:status` |
| Queue worker | Not needed: nothing uses the queue now. (`docker compose --profile worker up -d` if that changes.) |
| Stop | `docker compose down` |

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

#!/usr/bin/env bash
# Install or update Woodmaster on the server.
#
# Put this folder's files (from docker/package.sh) in the app folder, next to .env, and run:
#   ./deploy.sh
#
# It checks .env and the database login before changing anything, backs up the
# database, runs migrations, restarts the app and checks that it answers. If a step
# fails, the running app is left as it was (or ./rollback.sh brings back the last one).
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
DIR=$(pwd)

red() { printf '\033[31m%s\033[0m\n' "$*"; }
green() { printf '\033[32m%s\033[0m\n' "$*"; }
step() { printf '\n\033[1m==> %s\033[0m\n' "$*"; }
fail() { red "ERROR: $*"; exit 1; }
warn() { printf '\033[33mWARNING: %s\033[0m\n' "$*"; }

# Value of a setting in .env, without quotes (does not run the file).
env_get() {
    local line
    line=$(grep -E "^[[:space:]]*$1[[:space:]]*=" .env | head -n1 || true)
    line=${line#*=}
    line=${line%$'\r'}
    line=$(printf '%s' "$line" | sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//')
    case $line in
        \"*\") line=${line:1:${#line}-2} ;;
        \'*\') line=${line:1:${#line}-2} ;;
    esac
    printf '%s' "$line"
}

# ---------------------------------------------------------------- files
step "Checking files in $DIR"
[ -f docker-compose.yml ] || fail "docker-compose.yml is missing in $DIR. Copy all files from the deploy package here."
if [ ! -f .env ]; then
    fail ".env is missing in $DIR.
       First install: cp .env.example .env, then fill it in (see the comments in it)."
fi
command -v docker >/dev/null || fail "Docker is not installed."
docker compose version >/dev/null 2>&1 || fail "The Docker compose plugin is not installed (docker compose)."
docker info >/dev/null 2>&1 || fail "$(whoami) may not use Docker. Run it as: sudo ./deploy.sh
       (or once: sudo usermod -aG docker $(whoami), then log out and back in)."

# ---------------------------------------------------------------- .env
step "Checking .env"
problems=0
problem() { red "  - $*"; problems=$((problems + 1)); }

if grep -q $'\r' .env; then
    problem ".env has Windows line endings. Fix with: sed -i 's/\r\$//' .env"
fi

dupes=$(grep -E '^[[:space:]]*[A-Z_][A-Z0-9_]*[[:space:]]*=' .env | sed -E 's/^[[:space:]]*([A-Z0-9_]+).*/\1/' | sort | uniq -d || true)
if [ -n "$dupes" ]; then
    problem "These settings appear more than once: $(echo $dupes). Keep one line for each (the app uses the first)."
fi

[ -n "$(env_get APP_KEY)" ] || problem "APP_KEY is empty. Copy it from the old app's .env. For a new install, make one with:
      echo \"APP_KEY=base64:\$(openssl rand -base64 32)\""
[ -n "$(env_get APP_URL)" ] || problem "APP_URL is empty (e.g. http://192.168.1.10:8000)."

DB_HOST=$(env_get DB_HOST)
DB_PORT=$(env_get DB_PORT); DB_PORT=${DB_PORT:-3306}
DB_DATABASE=$(env_get DB_DATABASE)
DB_USERNAME=$(env_get DB_USERNAME)
DB_PASSWORD=$(env_get DB_PASSWORD)
APP_PORT=$(env_get APP_PORT); APP_PORT=${APP_PORT:-80}

case $DB_HOST in
    127.0.0.1) ;;
    localhost) problem "DB_HOST=localhost does not work in the container. Use DB_HOST=127.0.0.1" ;;
    "") problem "DB_HOST is empty. Use DB_HOST=127.0.0.1 (MySQL on this server)." ;;
esac
[ -n "$DB_DATABASE" ] || problem "DB_DATABASE is empty."
[ -n "$DB_USERNAME" ] || problem "DB_USERNAME is empty."
if [ "$DB_USERNAME" = root ]; then
    warn "DB_USERNAME=root: on Ubuntu, MySQL's root often cannot log in with a password. If the login check below fails, create an app user:
    sudo mysql -e \"CREATE USER 'woodmaster'@'localhost' IDENTIFIED BY 'a-password'; GRANT ALL ON \\\`$DB_DATABASE\\\`.* TO 'woodmaster'@'localhost';\"
    and set DB_USERNAME=woodmaster and DB_PASSWORD in .env."
fi

[ "$problems" -eq 0 ] || fail "Fix .env ($problems problem(s) above), then run ./deploy.sh again."
echo "  OK: database $DB_DATABASE as $DB_USERNAME@$DB_HOST:$DB_PORT, app on port $APP_PORT"

# ---------------------------------------------------------------- image
IMAGE_FILE=${1:-}
[ -n "$IMAGE_FILE" ] || IMAGE_FILE=$(ls -t woodmaster-image*.tar.gz 2>/dev/null | head -n1 || true)

if [ -n "$IMAGE_FILE" ]; then
    [ -f "$IMAGE_FILE" ] || fail "$IMAGE_FILE not found."
    step "Loading the new version from $IMAGE_FILE"
    old_id=$(docker image inspect -f '{{.Id}}' woodmaster:latest 2>/dev/null || true)
    gunzip -c "$IMAGE_FILE" | docker load
    new_id=$(docker image inspect -f '{{.Id}}' woodmaster:latest)
    # Keep the version that ran until now, so ./rollback.sh can bring it back.
    # (Running deploy again with the same file must not overwrite it.)
    if [ -n "$old_id" ] && [ "$old_id" != "$new_id" ]; then
        docker tag "$old_id" woodmaster:previous
    elif [ "$old_id" = "$new_id" ]; then
        echo "  Same version as already loaded."
    fi
elif ! docker image inspect woodmaster:latest >/dev/null 2>&1; then
    fail "No woodmaster-image*.tar.gz in $DIR and no image loaded yet. Copy the deploy package here."
else
    step "No image file here: redeploying the version already loaded"
fi
[ -f VERSION ] && echo "  Version: $(cat VERSION)"

# ---------------------------------------------------------------- port
if ! docker compose ps --status running --services 2>/dev/null | grep -qx app; then
    if command -v ss >/dev/null && ss -ltn "sport = :$APP_PORT" | grep -q LISTEN; then
        fail "Port $APP_PORT is already used by another program (the old app?). Stop it, or set another APP_PORT in .env.
       See what uses it: sudo ss -ltnp 'sport = :$APP_PORT'"
    fi
fi

# ---------------------------------------------------------------- database login
step "Checking the database login (with the new version)"
# A throw-away container with the same .env; the running app is not touched.
if ! status=$(docker compose run --rm --no-deps -T app gosu www-data php artisan migrate:status 2>&1) \
    && ! echo "$status" | grep -q "Migration table not found"; then   # an empty database: login is fine
    echo "$status" | grep -E "SQLSTATE|Access denied|Unknown database|refused|ERROR" | awk '!seen[$0]++' | head -n 5 >&2 || echo "$status" | tail -n 15 >&2
    fail "Cannot use the database $DB_DATABASE as $DB_USERNAME. Check DB_* in .env.
       Test the same login by hand: mysql -h 127.0.0.1 -P $DB_PORT -u $DB_USERNAME -p $DB_DATABASE"
fi
if echo "$status" | grep -q "Migration table not found"; then
    pending=all
    echo "  OK: logged in. The database is empty: all migrations will run."
else
    pending=$(echo "$status" | grep -c "Pending" || true)
    echo "  OK: logged in. Migrations to run: $pending"
fi

# ---------------------------------------------------------------- backup
step "Backing up the database"
mkdir -p backups
BACKUP="backups/$DB_DATABASE-$(date +%Y%m%d-%H%M%S).sql.gz"
if command -v mysqldump >/dev/null; then
    if MYSQL_PWD="$DB_PASSWORD" mysqldump -h 127.0.0.1 -P "$DB_PORT" -u "$DB_USERNAME" \
        --single-transaction --no-tablespaces "$DB_DATABASE" | gzip > "$BACKUP"; then
        echo "  Saved $BACKUP ($(du -h "$BACKUP" | cut -f1))"
        ls -t backups/*.sql.gz 2>/dev/null | tail -n +11 | xargs -r rm --   # keep the last 10
    else
        rm -f "$BACKUP"
        fail "Database backup failed (see above). Nothing was changed."
    fi
else
    warn "mysqldump is not installed on this server: no backup made. Install it with: sudo apt install mysql-client"
    read -r -p "Continue without a backup? [y/N] " answer
    [ "$answer" = y ] || [ "$answer" = Y ] || fail "Stopped. Nothing was changed."
fi

# ---------------------------------------------------------------- migrate
if [ "$pending" != 0 ]; then
    step "Running migrations ($pending)"
    docker compose run --rm --no-deps -T app gosu www-data php artisan migrate --force \
        || fail "Migration failed. The app was not restarted. Restore with: ./rollback.sh $BACKUP"
fi

# ---------------------------------------------------------------- start
step "Starting the app"
# --force-recreate: the container reads .env again (settings are cached at start-up).
docker compose up -d --no-build --force-recreate --remove-orphans

step "Checking that the app answers on port $APP_PORT"
for _ in $(seq 1 30); do
    if curl -fsS -o /dev/null "http://127.0.0.1:$APP_PORT/login" 2>/dev/null; then
        docker compose exec -T app gosu www-data php artisan queue:restart >/dev/null 2>&1 || true
        [ -f VERSION ] && cp VERSION .deployed-version
        docker image prune -f >/dev/null
        echo
        green "Done. Woodmaster is running: $(env_get APP_URL)"
        echo "If the printer was moved or the roll changed, press 'Calibrate printer' in the app."
        exit 0
    fi
    sleep 2
done

red "The app did not answer within 60 seconds. Last log lines:"
docker compose logs --tail 30 app
fail "Go back to the previous version with: ./rollback.sh   (add $BACKUP to also restore the database)"

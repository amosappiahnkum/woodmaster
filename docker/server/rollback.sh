#!/usr/bin/env bash
# Go back to the version that ran before the last ./deploy.sh.
#
#   ./rollback.sh                                   # app only
#   ./rollback.sh backups/woodstock-....sql.gz      # app and database (undoes new data too!)
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"

fail() { printf '\033[31mERROR: %s\033[0m\n' "$*"; exit 1; }
env_get() { grep -E "^[[:space:]]*$1[[:space:]]*=" .env | head -n1 | cut -d= -f2- | tr -d '\r' | sed -E "s/^[[:space:]]+//; s/[[:space:]]+\$//; s/^[\"'](.*)[\"']\$/\1/"; }

docker info >/dev/null 2>&1 || fail "$(whoami) may not use Docker. Run it as: sudo ./rollback.sh"
docker image inspect woodmaster:previous >/dev/null 2>&1 \
    || fail "No previous version kept on this server (woodmaster:previous)."

DB=$(env_get DB_DATABASE)
DB_PORT=$(env_get DB_PORT)
sql() { MYSQL_PWD="$(env_get DB_PASSWORD)" mysql -h 127.0.0.1 -P "${DB_PORT:-3306}" -u "$(env_get DB_USERNAME)" "$@"; }

BACKUP=${1:-}
if [ -n "$BACKUP" ]; then
    [ -f "$BACKUP" ] || fail "$BACKUP not found."
    command -v mysql >/dev/null || fail "The mysql client is not installed: sudo apt install mysql-client"
    gunzip -t "$BACKUP" || fail "$BACKUP is damaged."
    sql -e "SELECT 1" "$DB" >/dev/null || fail "Cannot log in to the database with the DB_* settings in .env."
    echo "This replaces the database $DB with $BACKUP."
    echo "Everything entered since that backup is lost."
    read -r -p "Type YES to continue: " answer
    [ "$answer" = YES ] || fail "Stopped. Nothing was changed."
fi

echo "==> Switching back to the previous version"
docker tag woodmaster:latest woodmaster:rolled-back
docker tag woodmaster:previous woodmaster:latest

if [ -n "$BACKUP" ]; then
    echo "==> Restoring $BACKUP"
    docker compose stop app
    # Empty the database first: tables added by the newer version are not in the
    # backup, and would make the next deploy fail ("table already exists").
    drops=$(sql -N -e "SELECT CONCAT('DROP TABLE IF EXISTS \`', table_name, '\`;') FROM information_schema.tables WHERE table_schema = DATABASE();" "$DB")
    sql -e "SET FOREIGN_KEY_CHECKS=0; $drops SET FOREIGN_KEY_CHECKS=1;" "$DB"
    gunzip -c "$BACKUP" | sql "$DB"
fi

docker compose up -d --no-build --force-recreate

APP_PORT=$(env_get APP_PORT)
for _ in $(seq 1 30); do
    if curl -fsS -o /dev/null "http://127.0.0.1:${APP_PORT:-80}/login" 2>/dev/null; then
        echo "Done. The previous version is running. (The version you left is kept as woodmaster:rolled-back.)"
        exit 0
    fi
    sleep 2
done
docker compose logs --tail 30 app
fail "The previous version did not answer within 60 seconds (see the log above)."

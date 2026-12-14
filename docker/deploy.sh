#!/usr/bin/env bash
# Deploy on the Ubuntu server.
#
#   docker/deploy.sh                      # online: git pull + build on the server
#   docker/deploy.sh woodmaster.tar.gz    # offline: load an image built elsewhere (docker/export-image.sh)
#
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
    echo "Missing .env in $(pwd). Copy .env.example to .env and fill it in first." >&2
    exit 1
fi

if [ $# -ge 1 ]; then
    echo "==> Loading image from $1"
    gunzip -c "$1" | docker load
    BUILD_FLAG="--no-build"
else
    echo "==> Pulling latest code"
    git pull --ff-only
    echo "==> Building image"
    docker compose build
    BUILD_FLAG=""
fi

echo "==> Starting containers"
docker compose up -d $BUILD_FLAG --remove-orphans

echo "==> Running migrations"
docker compose exec -T app gosu www-data php artisan migrate --force

# Restart the worker (if enabled) so it picks up the new code.
docker compose exec -T app gosu www-data php artisan queue:restart >/dev/null || true

docker image prune -f >/dev/null
echo "==> Done. App is running on port $(grep -E '^APP_PORT=' .env | cut -d= -f2 || echo 80)."

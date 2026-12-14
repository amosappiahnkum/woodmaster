#!/bin/sh
set -e

cd /var/www/html

if [ ! -f .env ]; then
    echo "ERROR: /var/www/html/.env is missing. Mount the server's .env (see docker-compose.yml)." >&2
    exit 1
fi

# storage/ is a bind mount from the host: make sure the expected folders exist
# and that php-fpm (www-data) can write to them.
mkdir -p storage/app/public \
         storage/framework/cache/data \
         storage/framework/sessions \
         storage/framework/views \
         storage/logs
find storage bootstrap/cache ! -user www-data -exec chown www-data:www-data {} +

# Settings come from .env at start-up, so changing the IP/port only needs a restart.
gosu www-data php artisan config:cache
gosu www-data php artisan route:cache || {
    echo "WARNING: route:cache failed; continuing without a route cache." >&2
    gosu www-data php artisan route:clear
}

if [ "${CONTAINER_ROLE:-app}" = "app" ]; then
    gosu www-data php artisan view:cache

    sed "s/__APP_PORT__/${APP_PORT:-80}/" \
        /etc/nginx/templates/woodmaster.conf.template > /etc/nginx/conf.d/woodmaster.conf
fi

exec "$@"

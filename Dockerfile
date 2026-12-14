# syntax=docker/dockerfile:1

############################################
# 1) Frontend assets (Laravel Mix / webpack)
############################################
FROM node:20-trixie-slim AS assets
WORKDIR /app

COPY package.json package-lock.json .npmrc ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund --loglevel=error

COPY webpack.mix.js tailwind.config.js postcss.config.js ./
COPY resources ./resources
COPY public ./public
RUN NODE_OPTIONS=--max-old-space-size=4096 npm run production

############################################
# 2) PHP runtime: php-fpm + nginx in one image
############################################
FROM php:8.5-fpm-trixie AS app

COPY --from=mlocati/php-extension-installer:2 /usr/bin/install-php-extensions /usr/local/bin/
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

RUN apt-get update \
    && apt-get install -y --no-install-recommends nginx supervisor gosu unzip \
    && install-php-extensions pdo_mysql gd zip sockets bcmath intl opcache exif pcntl \
    && rm -rf /var/lib/apt/lists/* /etc/nginx/sites-enabled/default \
    && mkdir -p /run/php /var/www/.config \
    && chown www-data:www-data /var/www/.config \
    && cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"

COPY docker/php.ini "$PHP_INI_DIR/conf.d/zz-woodmaster.ini"
COPY docker/php-fpm.conf /usr/local/etc/php-fpm.d/zzz-woodmaster.conf
COPY docker/nginx.conf.template /etc/nginx/templates/woodmaster.conf.template
COPY docker/supervisord.conf /etc/supervisor/conf.d/woodmaster.conf
COPY docker/entrypoint.sh /usr/local/bin/entrypoint
RUN chmod +x /usr/local/bin/entrypoint

WORKDIR /var/www/html

# Dependencies first, so code-only changes reuse this layer.
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction --no-progress

COPY . .
COPY --from=assets /app/public ./public

RUN composer dump-autoload --optimize --no-dev \
    && php artisan package:discover --ansi \
    && php artisan storage:link \
    && chown -R www-data:www-data storage bootstrap/cache

ENTRYPOINT ["entrypoint"]
CMD ["supervisord", "-n", "-c", "/etc/supervisor/supervisord.conf"]

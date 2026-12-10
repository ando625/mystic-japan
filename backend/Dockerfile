FROM php:8.5.12-cli-alpine AS base

RUN apk add --no-cache \
    bash \
    icu-dev \
    libzip-dev \
    oniguruma-dev \
    postgresql-dev \
    && docker-php-ext-install pdo_pgsql

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

FROM base AS dev

COPY composer.json composer.lock ./
RUN composer install --no-interaction --prefer-dist --no-scripts

COPY . .
RUN composer dump-autoload

EXPOSE 8000

CMD ["sh", "docker/start.sh"]

FROM base AS production

COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader --no-scripts

COPY . .
RUN composer dump-autoload --optimize
RUN php artisan config:clear && php artisan route:clear && php artisan view:clear

# 管理者（root）ではなく一般ユーザー www-data で動かします。
# ログやキャッシュを書き込む storage と bootstrap/cache だけ、www-data が書けるようにします。
RUN chown -R www-data:www-data storage bootstrap/cache
USER www-data

EXPOSE 8000

CMD ["sh", "docker/start.sh"]

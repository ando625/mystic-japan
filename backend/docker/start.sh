#!/bin/sh
set -e

# 開発用の APP_KEY（.env.example・docker-compose.yml に公開されている値）は、本番では使わせません。
# 公開されている鍵だと、暗号化したデータを第三者に読まれたり偽造されたりするためです。
DEV_APP_KEY="base64:3nVOZ/HG2RFnnl86kCAnW64mJ70Cc9JL849r+c94G1Y="
if [ "${APP_ENV:-}" = "production" ] && [ "${APP_KEY:-}" = "$DEV_APP_KEY" ]; then
  echo "エラー: 本番で開発用の APP_KEY が使われています。php artisan key:generate --show で新しい鍵を作り、Render の APP_KEY に設定してください。" >&2
  exit 1
fi

if [ ! -d vendor ]; then
  composer install --no-interaction --prefer-dist
fi

php artisan config:clear
php artisan migrate --force

if [ "${RUN_DATABASE_SEEDER:-true}" = "true" ]; then
  php artisan db:seed --force
fi

php artisan serve --host=0.0.0.0 --port="${PORT:-8000}"

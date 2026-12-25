#!/usr/bin/env bash
set -euo pipefail

release_dir="$(cd "$(dirname "$0")/.." && pwd)"
app_dir="${1:-$HOME/kwings-app}"
public_dir="${2:-}"
php_bin="${PHP_BIN:-php}"

if [ ! -f "$app_dir/.env" ] || [ ! -f "$app_dir/artisan" ]; then
    echo "The existing Laravel application and its production .env must be present at $app_dir."
    exit 1
fi
if [ "$(cd "$app_dir" && pwd)" = "$release_dir" ]; then
    echo "The release repository and live application must be separate directories."
    exit 1
fi
command -v rsync >/dev/null
"$php_bin" -r 'exit(PHP_VERSION_ID >= 80300 ? 0 : 1);'
test -f "$release_dir/vendor/autoload.php"
test -f "$release_dir/public/build/manifest.json"

for directory in app config resources routes vendor; do
    mkdir -p "$app_dir/$directory"
    rsync -a --checksum --delete "$release_dir/$directory/" "$app_dir/$directory/"
done
mkdir -p "$app_dir/bootstrap" "$app_dir/database/migrations" "$app_dir/public"
rsync -a --exclude cache/ "$release_dir/bootstrap/" "$app_dir/bootstrap/"
rsync -a --delete "$release_dir/database/migrations/" "$app_dir/database/migrations/"
rsync -a --checksum --exclude storage --exclude hot "$release_dir/public/" "$app_dir/public/"
cp "$release_dir/artisan" "$release_dir/composer.json" "$release_dir/composer.lock" "$app_dir/"
mkdir -p "$app_dir"/storage/{app/private,app/public,framework/cache/data,framework/cache/locks,framework/sessions,framework/views,logs} "$app_dir/bootstrap/cache"

cd "$app_dir"
"$php_bin" artisan config:clear
"$php_bin" artisan route:clear
"$php_bin" artisan view:clear
"$php_bin" artisan event:clear
"$php_bin" artisan package:discover
"$php_bin" artisan migrate --force
"$php_bin" artisan optimize

if [ -n "$public_dir" ]; then
    mkdir -p "$public_dir"
    rsync -a --checksum --exclude storage --exclude hot "$app_dir/public/" "$public_dir/"
fi
echo "cPanel release deployed."

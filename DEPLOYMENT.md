# cPanel deployment

For GitHub builds and routine cPanel deployments, follow [Deploy Kwings from GitHub to cPanel](GITHUB-CPANEL-DEPLOYMENT.md). The ZIP instructions below remain available for first-time setup and manual recovery.

This application uses Laravel 13, Inertia 2, React 19, and Vite 8. Laravel handles the routes and server-side page props; React pages are built into `public/build/`. The cPanel package includes those prebuilt assets and a production-only `vendor/` directory, so the server needs PHP but not Node.js, npm, or Composer.

## Build and package locally

Run these commands from the project folder in Windows PowerShell. The PowerShell packaging script only creates and validates a ZIP; it does not install dependencies, compile assets, run Composer, or run migrations.

```powershell
Set-Location C:\projects\kwings-php
npm ci
npm run build
composer install --no-dev --optimize-autoloader
.\deployment\prepare-cpanel.ps1
```

With no `-OutputPath`, the script saves a timestamped ZIP such as `deployment/kwings-cpanel-20261212-221500.zip` in the project's `deployment/` folder. Each run uses a new filename and does not overwrite an earlier package.

The Composer command prepares the local `vendor/` folder with production packages only. Run it locally when `vendor/autoload.php` is missing or when the current vendor tree contains development dependencies. The packaging script checks that condition and stops with an instruction instead of including test and development packages.

Save the one-time setup key printed by the packaging script in a password manager. The ZIP contains only its SHA-256 hash at `deployment/setup-key.sha256`; it does not contain the key itself. Choose a new ZIP output filename for each run because the script will not overwrite an existing archive.

The script checks `public/build/manifest.json`, every file and manifest entry it references, Laravel's entry points, and `vendor/autoload.php`. It then checks the finished ZIP for required paths, local `.env` files, development folders, cache/session/log files, and common secret files. It never adds the build output to the project root or changes `.gitignore`; the Vite build remains under `public/build/` and is tracked by Git.

## Create the cPanel account resources

1. In cPanel, create a MySQL database and user, then assign that user all privileges for the database. Use the complete prefixed database and username shown by cPanel.
2. Enable PHP 8.3 or newer and `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `xml`, `ctype`, `curl`, and `tokenizer` in cPanel's PHP Selector.
3. Enable HTTPS for the domain before submitting installer credentials.
4. Make sure the account owner can write to the Laravel application folder, `storage/`, and `bootstrap/cache/`.

## Preferred layout: domain points to Laravel `public/`

Upload the ZIP to a private folder outside `public_html`, for example `/home/CPANEL_USERNAME/kwings-app/`, and extract it there. The package folders go in these exact locations:

| Package path | Extracted location | Public over HTTP? |
| --- | --- | --- |
| `app/`, `bootstrap/`, `config/`, `database/`, `resources/`, `routes/`, `vendor/`, `artisan`, `composer.json` | `/home/CPANEL_USERNAME/kwings-app/` | No |
| `storage/` | `/home/CPANEL_USERNAME/kwings-app/storage/` | No |
| `deployment/setup-key.sha256` | `/home/CPANEL_USERNAME/kwings-app/deployment/` | No |
| `public/index.php`, `public/.htaccess`, `public/install.php`, `public/build/`, `public/assets/`, and the remaining `public/` contents | `/home/CPANEL_USERNAME/kwings-app/public/` | Yes |

In cPanel **Domains**, set the domain's document root to:

```text
/home/CPANEL_USERNAME/kwings-app/public
```

Do not point the domain at `kwings-app/`. The Laravel source, `.env`, `vendor/`, `storage/`, and setup-key hash must stay outside the web root.

## Compatibility layout: the domain is fixed to the project root

Some cPanel hosts do not let you change a domain's document root from the account's project folder. The package also includes a root `index.php`, root `.htaccess`, and the Composer application metadata Laravel needs at runtime for that case. Extract the ZIP into the domain's document root only when cPanel cannot point the domain at `public/`. The root rules disable directory listings, send Laravel requests through `public/index.php`, serve existing files from `public/` (including `public/build/`), and block web access to Laravel source folders, configuration files, and `composer.json`. An unfinished first install redirects to `/install.php`.

This compatibility layout keeps the React build in the nested `public/build/` directory; it does not copy or flatten the build into the Laravel source root. The source folders physically remain under the document root, so the `public/` document-root layout above is still preferable. After extracting the ZIP, verify that visiting the domain opens the installer and that requesting `/app/`, `/vendor/`, or `/.env` is denied. Do not manually open `/public/`; the root rules redirect it to the correct public URL.

## If the host requires `public_html`

Keep the complete extracted application in `/home/CPANEL_USERNAME/kwings-app/`, beside `public_html`, not inside it. In File Manager, enable **Show Hidden Files**, then copy only the contents of:

```text
/home/CPANEL_USERNAME/kwings-app/public/
```

into:

```text
/home/CPANEL_USERNAME/public_html/
```

`public_html/` must contain the public files such as `index.php`, `.htaccess`, `install.php`, `build/`, and `assets/`. Do not copy `app/`, `vendor/`, `.env`, `storage/`, or any other application source into `public_html`. The included front controller and installer resolve the private sibling folder named `kwings-app`.

## Run first-time setup

1. Open `https://YOUR_DOMAIN/install.php`.
2. Paste the one-time setup key printed during packaging.
3. Enter the HTTPS site URL, cPanel MySQL host/port/database/user/password, and the name, email, and password for the first administrator.
4. Submit once and review the stage-by-stage result. The installer checks the database connection and requires an empty database, creates a production `.env` only when no `.env` exists, runs Laravel migrations, and creates a `SUPERADMIN` account. It never calls the application seeder.
5. After success, sign in at `https://YOUR_DOMAIN/login`. The installer removes the setup-key hash and writes an installed lock. Reopening the installer reports that setup is complete; it will not replace `.env` or change the database.

The installer accepts credentials only over HTTPS and uses a CSRF token. If setup stops partway through, return to `/install.php` and enter the database details again with the same setup key. The installer tests the connection and, only when it can verify that the incomplete setup created `.env`, updates its five `DB_*` settings while preserving `APP_KEY` and every other setting. It never changes an existing production `.env`; when ownership cannot be verified, update the private `.env` in File Manager and retry. The error report includes the failing setup stage and sanitized PHP, PDO/SQLSTATE, or migration output. It redacts submitted passwords and account identifiers and does not show stack traces.

The installer attempts to create `public/storage` for public uploads. If cPanel blocks PHP symlinks, create a link from the public web root's `storage` path to the private app's `storage/app/public` folder, or use the host's supported symlink feature. Keep all other `storage/` data private.

The generated production environment defaults mail to Laravel's `log` mailer so setup does not send mail with placeholder settings. To enable email, edit the private `.env` with the cPanel SMTP values and use `MAIL_MAILER=smtp`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS`, and `MAIL_FROM_NAME`. Never put these values in `public_html`.

## Future releases

1. Back up the database and the private `storage/` folder before each update.
2. Repeat the local build and packaging commands with a new ZIP filename.
3. Upload and extract the ZIP to a temporary private folder outside `public_html`.
4. Copy the updated application code, `vendor/`, `public/` files (including the new `public/build/manifest.json` and assets), `resources/views/`, `routes/`, and migrations into the existing private app folder. In the `public_html` layout, copy the updated `public/` contents into `public_html/` as well.
5. Preserve the live `.env`, all existing `storage/` contents and uploads, `public/storage`, and generated files under `bootstrap/cache/`. Do not copy the new `deployment/` directory over the live one. Do not delete old hashed build assets during an update; the new manifest switches the app to the new assets.
6. Keep the same domain document root. Confirm the site and `/login` load after the update.

The installer is only for a fresh deployment or a retry of an interrupted first install. It will not replace an existing `.env` during future releases. Releases that add database migrations need those migrations applied through the hosting account's approved database operations before relying on the new schema.

## Deployment contents and private data

The ZIP contains Laravel source, production `vendor/`, migration files, server-rendered Inertia views, public images and static files, and the existing Vite build in `public/build/`. It excludes `.env*`, `node_modules/`, `.git/`, tests, local database files, logs, session/cache/view output, uploaded `storage/` contents, development seeders/factories, and Composer development dependencies.

Keep the production `.env`, database, and private `storage/` backups outside Git and outside the public document root. This project intentionally tracks `public/build/` for deployment packaging.

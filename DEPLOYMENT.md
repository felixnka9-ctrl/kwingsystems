# Kwing Systems Laravel deployment

This project is the Laravel + Inertia React + MySQL migration of the original Kwing Systems application. The original Next.js project at `C:\projects\kwings` remains a read-only reference.

## Local Laragon verification

1. Start Apache and MySQL in Laragon.
2. Confirm MySQL is listening on `127.0.0.1:3306`.
3. Create the empty database if required:

   ```sql
   CREATE DATABASE IF NOT EXISTS kwings CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

4. Copy `.env.example` to `.env` and set the local application key and database values.
5. Install PHP dependencies:

   ```bash
   composer install
   ```

6. Install/build the React frontend:

   ```bash
   npm install
   npm run build
   ```

7. Start the application with Laragon’s virtual host or:

   ```bash
   php artisan serve
   ```

8. Open the protected migration runner in a browser:

   ```text
   http://kwings-php.test/system/run-migrations?token=kwings-migrate-2026
   ```

   The page displays the connection, database, pending migrations, executed migrations, execution time, full Artisan output, and any exception stack trace. Do not run `php artisan migrate` separately when validating the browser workflow.

9. After the schema exists, seed the initial administrator if needed:

   ```bash
   php artisan db:seed
   ```

   Change the seeded password immediately. The default seed account is `admin@kwingsystems.com` with the temporary password `change-this-password`.

## Importing the PostgreSQL export

Export the source Prisma data as a JSON object keyed by model/table name, then run:

```bash
php artisan app:import-postgres-json storage/app/postgres-export.json
```

The importer converts Prisma camelCase fields to Laravel snake_case fields, keeps UUIDs, converts JSON/array values, imports posts and tags, and preserves relationships represented by foreign keys. Run it only after the migrations have been applied.

## cPanel Git deployment without terminal access

1. Build the release locally:

   ```bash
   composer install --no-dev --optimize-autoloader
   npm install
   npm run build
   ```

2. Commit the tracked `vendor/` and `public/build/` directories because this project is configured for a zero-terminal cPanel deployment.
3. Push the repository to GitHub.
4. In cPanel Git Version Control, clone or pull the repository into a directory outside the public document root.
5. Point the domain document root at the repository’s `public` directory.
6. Create the production `.env` manually. Never commit `.env` or production credentials.
7. Set:

   ```env
   APP_ENV=production
   APP_DEBUG=false
   APP_URL=https://your-domain.example
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=your_cpanel_database
   DB_USERNAME=your_cpanel_user
   DB_PASSWORD=your_cpanel_password
   MIGRATION_SECRET_TOKEN=use-a-long-production-only-token
   ```

8. Ensure `storage/` and `bootstrap/cache/` are writable by the web server.
9. Configure R2 with `AWS_ENDPOINT`, `AWS_URL`, `AWS_BUCKET`, `AWS_ACCESS_KEY_ID`, and `AWS_SECRET_ACCESS_KEY` if cloud storage is enabled.
10. Open the production migration runner once:

    ```text
    https://your-domain.example/system/run-migrations?token=use-a-long-production-only-token
    ```

11. Save the migration result page or its logs as the deployment record, then remove or restrict the route if your operational policy requires it.

## cPanel web server notes

- Use PHP 8.3 or newer with `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `xml`, `ctype`, `curl`, and `tokenizer` enabled.
- Keep `APP_DEBUG=false` in production.
- Use cPanel SMTP, Resend, or the configured failover mail transport.
- If a queue worker is unavailable, use the log or synchronous queue configuration for critical notifications.
- Confirm the domain resolves to the cPanel document root and that `public/build/manifest.json` exists after every frontend release.

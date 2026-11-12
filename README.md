# Kwing Systems — Laravel migration

This is the Laravel + Inertia.js + React + TypeScript + MySQL implementation of the Kwing Systems application. It includes the public website, admin CMS, careers portal, diaspora project portal, uploads, mail hooks, API compatibility routes, UUID-aware Eloquent models, and the PostgreSQL JSON importer.

The source Next.js project is kept separately at `C:\projects\kwings` and is not modified by this project.

## Local setup

```bash
composer install
npm install
npm run build
php artisan serve
```

Set the Laragon MySQL values in `.env`. The database is intentionally not migrated automatically. After MySQL is running, open:

```text
/system/run-migrations?token=kwings-migrate-2026
```

The route shows pending migrations, executed migrations, full Artisan output, timing, and exception details. The token must be changed for production.

See [DEPLOYMENT.md](DEPLOYMENT.md) for Laragon, PostgreSQL JSON import, and zero-terminal cPanel/Git deployment instructions.

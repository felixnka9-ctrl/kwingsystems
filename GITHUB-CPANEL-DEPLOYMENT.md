# Deploy Kwings from GitHub to cPanel

The source branch is `main`. GitHub Actions builds the React assets and installs production PHP dependencies, then publishes the complete release to `cpanel-release`. cPanel pulls that branch and runs the deployment tasks in `.cpanel.yml`.

## Before the first deployment

1. Confirm your hosting plan provides **Git Version Control**, PHP CLI 8.3 or newer, Bash and rsync. The PHP CLI version must match the version supported by the application. Check with your host if these tools are unavailable. 
2. Keep the existing production Laravel application in a private directory. The default deployment target is `$HOME/kwings-app`, with its existing `.env`, `artisan`, database connection and storage. This workflow updates an installed application. Complete the first-run installation separately for a new site.
3. Prefer a domain document root of `/home/CPANEL_USERNAME/kwings-app/public`. If the host requires `public_html`, use the alternate configuration below.
4. Back up the production database, `.env` and storage before the first deployment. Ensure the PHP account can write to `storage/` and `bootstrap/cache/`.
5. In GitHub, make sure Actions is enabled and the repository allows the workflow to write the release branch. Branch rules must permit that workflow to update `cpanel-release`.

## Publish the first release

1. Commit and push the workflow, deployment scripts, application changes and lockfiles to `main`.
2. Open **GitHub → Actions → Build cPanel release**. Wait for the run to succeed. The `cpanel-release` branch will contain `vendor/`, `public/build/`, the manifest and application files.
3. In cPanel open **Files → Git Version Control → Create** and clone this repository to a separate private directory such as `/home/CPANEL_USERNAME/kwings-repository`. Select the `cpanel-release` branch in **Manage**. For a private repository, arrange repository access using cPanel's supported private repository setup.
4. Open **Manage → Pull or Deploy** and click **Update from Remote**, then **Deploy HEAD Commit**. Review the deployment output and visit the site and login page.

The repository directory and the live application directory must be separate. If your live app is elsewhere, change the task in `.cpanel.yml` on `main` to pass its absolute path as the first argument to `deploy-cpanel.sh`. Commit and publish that change before deploying.

For a domain fixed to `public_html`, the task can pass both paths:

```yaml
---
deployment:
  tasks:
    - /bin/bash deployment/deploy-cpanel.sh "$HOME/kwings-app" "$HOME/public_html"
```

The second path receives the contents of the Laravel `public/` directory. The included front controller expects the private sibling folder `kwings-app` for this layout. For an addon domain, confirm its actual public directory and front-controller location before using this option.

If the host uses a versioned PHP executable, prefix the task with `PHP_BIN=/path/to/php` using the path supplied by the host.

## Routine and small updates

1. Edit the source locally and commit the changes to `main`.
2. Push to GitHub and wait for **Build cPanel release** to finish successfully. You can also run it manually from the Actions tab on `main`.
3. In cPanel select the repository, click **Update from Remote**, then **Deploy HEAD Commit**.
4. Check the deployment output and the live page.

The same process handles a one-line edit and a larger release. The deployment compares file contents when syncing application directories, applies pending migrations and refreshes Laravel caches. You do not need to run Composer, npm or Artisan manually on cPanel.

## What the deployment does

The cPanel task syncs application code, production libraries and public assets to the private app. It creates required runtime directories, clears compiled configuration, route, view and event caches, discovers packages, runs pending migrations and rebuilds optimized caches. It leaves the live `.env`, `storage/`, database and existing public uploads in place. It retains older hashed build assets for browsers using the previous release.

The task requires an existing live `.env` and stops on command failure. It does not seed the database. Review migrations and back up before deploying changes to the database. Deployment updates files in place, so a failed migration can leave new code present. Use a maintenance window for changes that cannot safely run with the previous schema.

## If a deployment fails

- Check the GitHub Actions log first. A failed build does not publish a new release.
- Check cPanel's deployment output for the failing task. Confirm the app path, PHP CLI, rsync and directory permissions with the host.
- If a migration fails, review the error and database state before retrying. Restore from backup if the migration requires it.
- For a code rollback, revert the source change on `main`, build a new release and deploy it. Database migrations may require a separate recovery plan.

## Git tracking

`vendor/` is ignored on `main` and deliberately included in the generated release branch. The workflow builds `public/build/` afresh even though the repository also tracks it on `main`. The initial removal of previously tracked `vendor/` files from Git's index is included with this setup. Local files remain in place. Never commit the production `.env`, database exports or customer uploads.

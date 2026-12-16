# IMMS production deployment

Production uses PHP 8.4 (CLI and FPM), PostgreSQL 16, Redis 7, and Nginx. PHP requires `pdo_pgsql`, `fileinfo`, `mbstring`, `xml`, `curl`, `gd`, and `redis`. CI builds the frontend with Node.js 22 and installs PHP dependencies with Composer 2. Deploy the CI artifact to a host with the PHP runtime and a PostgreSQL 16 client.

## Release approval

On the `IMMS-App` branch ruleset, require **Quality and tests**, **Dependency audit**, and **PostgreSQL migration and restore** before merging. The workflow packages pushes to `IMMS-App` after those jobs pass. Download `imms-<commit-sha>` from that workflow run, verify its checksum, and use the same archive in staging and production.

The quality job runs ESLint against the checked-in suppression baseline and Pint against changed PHP files. Existing ESLint suppressions should shrink as the related code is corrected. The PostgreSQL job exercises the performance-index rollback and restores an archive into a second database to check the seeded roles and indexes.

## Host layout

```text
/var/www/imms/
  current -> releases/<commit-sha>
  releases/<commit-sha>/
  shared/.env
  shared/storage/
```

Set Nginx `root` to `/var/www/imms/current/public`, and use `$realpath_root$fastcgi_script_name` for the PHP script filename with the PHP 8.4 FPM socket. Serve the app over HTTPS. Give the FPM and worker user write access to shared storage and the candidate's `bootstrap/cache`. Restrict `shared/.env` and database dumps to their operators.

Configure `shared/.env` from [the production template](.env.production.example). Reuse the existing `APP_KEY` across upgrades. For the initial installation, set up a PostgreSQL database owned by a dedicated application role. Run `php artisan key:generate` once through the initial candidate, `php artisan migrate --force`, then `php artisan db:seed --class=RolesAndPermissionsSeeder --force`. Create the initial account with `php artisan imms:create-super-admin <email>` from a trusted terminal.

Before restoring traffic on an existing installation that used the old `UserSeeder`, audit super-admin assignments. Rotate the legacy account's password or retire the account after accessing another authorized super-admin. Revoke the legacy account's active sessions, remember-me token, pending password reset tokens, and Sanctum tokens.

## Stage a candidate

Run as the deployment operator. Set `sha` to the full commit ID and run from the directory containing the downloaded archive and checksum. Use a fresh candidate directory on the same filesystem as `current`.

```bash
set -euo pipefail
root=/var/www/imms
release="$root/releases/$sha"
sha256sum --check "imms-$sha.tar.gz.sha256"
mkdir "$release"
tar -xzf "imms-$sha.tar.gz" -C "$release"
test "$(cat "$release/REVISION")" = "$sha"
mkdir -p "$release/bootstrap/cache" "$root/shared/storage/app/public" \
  "$root/shared/storage/framework/cache/data" "$root/shared/storage/framework/sessions" \
  "$root/shared/storage/framework/views" "$root/shared/storage/logs"
mv "$release/storage" "$release/storage-template"
ln -s "$root/shared/storage" "$release/storage"
ln -s "$root/shared/.env" "$release/.env"
cd "$release"
php artisan storage:link --relative
php artisan optimize
```

For an initial installation, generate the key and initialize the database after linking `.env`, then run `php artisan optimize`. Confirm the manifest is present at `public/build/manifest.json`. Create `current` with `ln -s "$release" "$root/current"` before enabling Nginx and starting workers.

## Upgrade and verify

Keep one deployment operator active at a time. Record the previous target of `current` and the database migration status. Use the database service name or a secure libpq credential source for database commands.

1. Put the current app into maintenance mode with `php "$root/current/artisan" down`, then stop the Supervisor group with `sudo supervisorctl stop 'imms-worker:*'`. Wait for workers to exit and pause any other writers.
2. Take a consistent database backup with `pg_dump -Fc --dbname=service=imms_production --file="$backup"`, where `backup` is a newly named file in protected storage. Confirm `pg_restore --list "$backup"` succeeds. Keep a matching snapshot of shared application uploads when the release changes them.
3. Run `php "$release/artisan" migrate --force` and `php "$release/artisan" migrate:status`. If migration fails, leave maintenance mode active and follow the rollback procedure.
4. Switch the symlink using `ln -s "$release" "$root/current.next" && mv -Tf "$root/current.next" "$root/current"`. Reload PHP-FPM with `sudo systemctl reload php8.4-fpm`. Start the Supervisor group with `sudo supervisorctl start 'imms-worker:*'` and run `php "$root/current/artisan" up`.
5. Run `curl --fail --silent --show-error --max-time 10 "$APP_URL/up"` and `curl --fail --silent --show-error --max-time 10 "$APP_URL/login"`. Check that a verified user can sign in and view an authorized store. In staging, exercise QR generation, PNG download, scan, and history using a dedicated test store.
6. Check `sudo supervisorctl status 'imms-worker:*'`, `php "$root/current/artisan" queue:monitor redis:default --max=100`, and `php "$root/current/artisan" queue:failed`. Route `Illuminate\Queue\Events\QueueBusy` to the deployment's alerting integration if using the scheduled queue monitor. Check the failed-job baseline before declaring the deployment healthy.

This procedure uses a maintenance window. The Laravel `/up` endpoint checks application boot, so keep the authenticated smoke check and queue checks in the runbook. See the [Laravel deployment guide](https://laravel.com/docs/12.x/deployment) and [queue monitoring guide](https://laravel.com/docs/12.x/queues#monitoring-your-queues).

## Worker configuration

```ini
[program:imms-worker]
command=/usr/bin/php /var/www/imms/current/artisan queue:work redis --queue=default --sleep=3 --tries=3 --timeout=120
directory=/var/www/imms/current
user=www-data
autostart=true
autorestart=true
stopasgroup=true
killasgroup=true
stopwaitsecs=135
redirect_stderr=true
stdout_logfile=/var/www/imms/shared/storage/logs/worker.log
```

Set `REDIS_QUEUE_RETRY_AFTER=150`. Reload the Supervisor configuration with `supervisorctl reread` and `supervisorctl update` during host setup.

## Roll back and rehearse recovery

Keep the previous release, app key, and database backup available until the new release has passed its release checks. If a smoke check fails, put the app back into maintenance mode and stop workers before switching targets.

- If the previous release is compatible with the migrated schema, repoint `current` to the recorded previous directory with the same symlink switch. Reload PHP-FPM, start workers, run `artisan up`, and repeat all smoke checks.
- For the performance-index migration alone, rollback from the candidate with `php artisan migrate:rollback --step=1 --path=database/migrations/2025_08_02_000000_add_performance_indexes.php --force` only when it is the latest migration. Confirm migration status and the original QR-code and SKU uniqueness constraints before switching releases.
- If a migration requires restoring data, restore the approved backup into an **empty recovery database** with `pg_restore --exit-on-error --no-owner --dbname=service=imms_recovery "$backup"`. Verify the migration history, data, and access with the matching previous release pointed at that database. Record any writes made after the snapshot and reconcile them before cutover. Point `shared/.env` to the verified recovery database, regenerate configuration cache for the previous release, switch `current`, and rerun the smoke checks before accepting traffic. Restore the matching upload snapshot if required. [PostgreSQL backup](https://www.postgresql.org/docs/16/app-pgdump.html), [PostgreSQL restore](https://www.postgresql.org/docs/16/app-pgrestore.html)

In staging, rehearse both the symlink switch and recovery from a backup to a separate database before the first production rollout. Record the commit SHAs, backup path, smoke results, and recovery duration. The CI database restore uses disposable data and is complementary to this rehearsal.

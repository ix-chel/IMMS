<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Enable Row Level Security on Laravel tables in Supabase's exposed `public` schema.
 *
 * No policies are added: the anon/authenticated roles used by the Supabase Data API
 * get no access, while Laravel connects as `postgres` (BYPASSRLS) and is unaffected.
 */
return new class extends Migration
{
    private const TABLES = [
        'migrations', 'users', 'password_reset_tokens', 'sessions',
        'cache', 'cache_locks', 'jobs', 'job_batches', 'failed_jobs',
        'companies', 'stores', 'store_qrs', 'maintenance_reports', 'filter_qrs',
        'qr_scan_histories', 'maintenance_schedules', 'inventory_items', 'feedback',
        'permissions', 'roles', 'model_has_permissions', 'model_has_roles',
        'role_has_permissions', 'personal_access_tokens',
    ];

    public function up(): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            return;
        }

        foreach (self::TABLES as $table) {
            DB::statement("ALTER TABLE \"{$table}\" ENABLE ROW LEVEL SECURITY");
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() !== 'pgsql') {
            return;
        }

        foreach (self::TABLES as $table) {
            DB::statement("ALTER TABLE \"{$table}\" DISABLE ROW LEVEL SECURITY");
        }
    }
};

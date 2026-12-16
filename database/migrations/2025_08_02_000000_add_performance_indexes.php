<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const INDEXES = [
        'filter_qrs' => ['store_id', 'status', 'expiry_date'],
        'maintenance_reports' => ['store_id', 'technician_id', 'status'],
        'inventory_items' => ['store_id', 'type'],
        'qr_scan_histories' => ['store_qr_id', 'user_id', 'scanned_at'],
        'stores' => ['company_id'],
        'users' => ['company_id'],
    ];

    public function up(): void
    {
        foreach (self::INDEXES as $table => $columns) {
            foreach ($columns as $column) {
                $index = "{$table}_{$column}_index";

                if (! Schema::hasIndex($table, $index)) {
                    Schema::table($table, fn (Blueprint $blueprint) => $blueprint->index($column, $index));
                }
            }
        }
    }

    public function down(): void
    {
        foreach (self::INDEXES as $table => $columns) {
            foreach ($columns as $column) {
                $index = "{$table}_{$column}_index";

                if (Schema::hasIndex($table, $index)) {
                    Schema::table($table, fn (Blueprint $blueprint) => $blueprint->dropIndex($index));
                }
            }
        }
    }
};

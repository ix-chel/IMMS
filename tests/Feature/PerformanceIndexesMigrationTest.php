<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class PerformanceIndexesMigrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_rollback_preserves_unique_constraints_from_earlier_migrations(): void
    {
        $migration = require database_path('migrations/2025_08_02_000000_add_performance_indexes.php');

        $this->assertTrue(Schema::hasIndex('filter_qrs', 'filter_qrs_status_index'));
        $migration->down();
        $this->assertFalse(Schema::hasIndex('filter_qrs', 'filter_qrs_status_index'));
        $this->assertTrue(Schema::hasIndex('filter_qrs', ['qr_code'], 'unique'));
        $this->assertTrue(Schema::hasIndex('inventory_items', ['sku'], 'unique'));
        $migration->up();
        $this->assertTrue(Schema::hasIndex('filter_qrs', 'filter_qrs_status_index'));
    }
}

<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use RuntimeException;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new RuntimeException('Demo data can only be seeded in local and testing environments.');
        }

        $this->call([
            CompanySeeder::class,
            StoreSeeder::class,
            InventoryItemSeeder::class,
            MaintenanceScheduleSeeder::class,
            FeedbackSeeder::class,
        ]);
    }
}

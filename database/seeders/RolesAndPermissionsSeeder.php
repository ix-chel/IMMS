<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // Create roles
        $superAdmin = Role::findOrCreate('super-admin', 'web');
        $admin = Role::findOrCreate('admin', 'web');
        $technician = Role::findOrCreate('technician', 'web');
        $client = Role::findOrCreate('client', 'web');

        // Company permissions
        $viewCompanies = Permission::findOrCreate('view companies', 'web');
        $createCompany = Permission::findOrCreate('create company', 'web');
        $updateCompany = Permission::findOrCreate('update company', 'web');
        $deleteCompany = Permission::findOrCreate('delete company', 'web');

        // Store permissions
        $viewStores = Permission::findOrCreate('view stores', 'web');
        $createStore = Permission::findOrCreate('create store', 'web');
        $updateStore = Permission::findOrCreate('update store', 'web');
        $deleteStore = Permission::findOrCreate('delete store', 'web');

        // Inventory permissions
        $viewInventory = Permission::findOrCreate('view inventory', 'web');
        $createInventory = Permission::findOrCreate('create inventory', 'web');
        $updateInventory = Permission::findOrCreate('update inventory', 'web');
        $deleteInventory = Permission::findOrCreate('delete inventory', 'web');

        // Maintenance Schedule permissions
        $viewSchedules = Permission::findOrCreate('view schedules', 'web');
        $createSchedule = Permission::findOrCreate('create schedule', 'web');
        $updateSchedule = Permission::findOrCreate('update schedule', 'web');
        $deleteSchedule = Permission::findOrCreate('delete schedule', 'web');

        // Feedback permissions
        $viewFeedback = Permission::findOrCreate('view feedback', 'web');
        $createFeedback = Permission::findOrCreate('create feedback', 'web');
        $updateFeedback = Permission::findOrCreate('update feedback', 'web');
        $deleteFeedback = Permission::findOrCreate('delete feedback', 'web');

        // Assign permissions to roles

        // Super Admin gets all permissions
        $superAdmin->givePermissionTo(Permission::all());

        // Admin permissions
        $admin->givePermissionTo([
            $viewCompanies, $createCompany, $updateCompany,
            $viewStores, $createStore, $updateStore, $deleteStore,
            $viewInventory, $createInventory, $updateInventory, $deleteInventory,
            $viewSchedules, $createSchedule, $updateSchedule, $deleteSchedule,
            $viewFeedback, $createFeedback, $updateFeedback, $deleteFeedback,
        ]);

        // technician permissions
        $technician->givePermissionTo([
            $viewStores,
            $viewInventory,
            $viewSchedules, $updateSchedule,
            $viewFeedback, $createFeedback,
        ]);

        // Client permissions
        $client->givePermissionTo([
            $viewStores,
            $viewSchedules,
            $viewFeedback, $createFeedback, $updateFeedback, $deleteFeedback,
        ]);
    }
}

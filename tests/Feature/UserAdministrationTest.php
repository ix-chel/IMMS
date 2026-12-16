<?php

namespace Tests\Feature;

use App\Models\Company;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class UserAdministrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_cannot_create_or_promote_a_super_admin(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        $admin = User::factory()->for(Company::factory())->create()->assignRole('admin');
        $client = User::factory()->for($admin->company)->create()->assignRole('client');

        $this->actingAs($admin)->post(route('users.store'), [
            'name' => 'New account', 'email' => 'new@example.test', 'role' => 'super-admin',
            'password' => 'test-account-only', 'password_confirmation' => 'test-account-only',
        ])->assertForbidden();
        $this->assertDatabaseMissing('users', ['email' => 'new@example.test']);

        $this->put(route('users.update', $client), [
            'name' => 'Changed name', 'email' => 'changed@example.test', 'role' => 'super-admin',
        ])->assertForbidden();
        $this->assertSame($client->email, $client->fresh()->email);
        $this->assertSame(['client'], $client->fresh()->getRoleNames()->all());

        $superAdmin = User::factory()->create()->assignRole('super-admin');
        $this->actingAs($superAdmin)->put(route('users.update', $client), [
            'name' => $client->name, 'email' => $client->email, 'role' => 'super-admin',
        ])->assertRedirectToRoute('users.index');
        $this->assertTrue($client->fresh()->hasRole('super-admin'));
    }

    public function test_admin_can_manage_users_only_in_their_company(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        $admin = User::factory()->for(Company::factory())->create()->assignRole('admin');
        $outsider = User::factory()->for(Company::factory())->create()->assignRole('client');
        $account = [
            'name' => 'New account', 'email' => 'new@example.test', 'role' => 'client',
            'password' => 'test-account-only', 'password_confirmation' => 'test-account-only',
        ];

        $this->actingAs($admin)->post(route('users.store'), $account + ['company_id' => $outsider->company_id])->assertForbidden();
        $this->put(route('users.update', $outsider), $account)->assertForbidden();
        $this->post(route('users.store'), $account)->assertRedirectToRoute('users.index');
        $client = User::where('email', $account['email'])->firstOrFail();
        $this->assertSame($admin->company_id, $client->company_id);
        $this->assertTrue($client->hasRole('client'));

        $this->put(route('users.update', $client), $account + ['company_id' => $outsider->company_id])->assertForbidden();
        $this->assertSame($admin->company_id, $client->fresh()->company_id);
    }

    public function test_default_seeding_creates_only_roles_and_console_provisions_new_accounts(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->seed(DatabaseSeeder::class);
        $this->assertDatabaseCount('users', 0);
        $this->assertDatabaseCount('roles', 4);

        $password = 'unique test-only passphrase';
        $arguments = ['email' => 'operator@example.test'];
        $this->artisan('imms:create-super-admin', $arguments)
            ->expectsQuestion('Unique password (at least 16 characters)', $password)
            ->expectsQuestion('Confirm password', 'different test-only passphrase')
            ->assertFailed();
        $this->assertDatabaseCount('users', 0);

        $this->artisan('imms:create-super-admin', $arguments)
            ->expectsQuestion('Unique password (at least 16 characters)', $password)
            ->expectsQuestion('Confirm password', $password)
            ->assertSuccessful();

        $user = User::sole();
        $this->assertTrue($user->hasRole('super-admin'));
        $this->assertTrue($user->hasVerifiedEmail());
        $this->assertTrue(Hash::check($password, $user->password));
        $this->artisan('imms:create-super-admin', $arguments)->assertFailed();
        $this->assertDatabaseCount('users', 1);
    }
}

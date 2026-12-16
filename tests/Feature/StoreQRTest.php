<?php

namespace Tests\Feature;

use App\Models\Company;
use App\Models\Store;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class StoreQRTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_company_can_generate_download_scan_and_deactivate_its_codes(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        $this->withoutVite();
        $store = Store::factory()->create(['status' => 'verified']);
        $admin = User::factory()->for($store->company)->create()->assignRole('admin');
        Sanctum::actingAs($admin);

        $qr = $this->postJson("/api/stores/{$store->id}/qrcode/generate")
            ->assertCreated()->assertJsonPath('data.generated_by', $admin->id)->json('data');
        $id = $qr['id'];
        $this->getJson("/api/stores/{$store->id}/qrcodes")->assertOk()->assertJsonCount(1, 'data');
        $this->getJson("/api/stores/qrcode/{$id}")->assertOk()->assertJsonPath('data.status', 'active');
        $image = $this->get("/api/stores/qrcode/{$id}/download")->assertOk()->assertHeader('Content-Type', 'image/png');
        $this->assertStringStartsWith("\x89PNG\r\n\x1a\n", $image->getContent());

        $technician = User::factory()->for($store->company)->create()->assignRole('technician');
        Sanctum::actingAs($technician);
        $this->postJson('/api/qrcode/scan', ['qr_code' => $qr['scan_url'], 'notes' => 'Routine service'])
            ->assertOk()->assertJsonPath('data.store.id', $store->id)->assertJsonPath('data.scan.user_id', $technician->id);
        $this->getJson("/api/qrcode/{$id}/history")->assertForbidden();

        Sanctum::actingAs($admin);
        $this->getJson("/api/qrcode/{$id}/history?per_page=1")->assertOk()
            ->assertJsonPath('data.data.0.scanner.id', $technician->id)->assertJsonPath('data.data.0.notes', 'Routine service');
        $this->getJson("/api/qrcode/{$id}/history?per_page=101")->assertUnprocessable();
        $this->patchJson("/api/stores/qrcode/{$id}/toggle-status", ['status' => 'inactive'])
            ->assertOk()->assertJsonPath('data.status', 'inactive');
        $this->patchJson("/api/stores/qrcode/{$id}/toggle-status", ['status' => 'inactive'])
            ->assertOk()->assertJsonPath('data.status', 'inactive');
        $this->postJson('/api/qrcode/scan', ['qr_code' => $qr['qr_code']])->assertNotFound();
        $this->assertDatabaseCount('qr_scan_histories', 1);

        $this->actingAs($admin, 'web')->get(route('stores.qrcodes.store', $store))->assertOk()
            ->assertInertia(fn ($page) => $page->component('stores/qrcodes/index')->has('qrs.data', 1));
        $this->get($qr['scan_url'])->assertNotFound();
    }

    public function test_other_companies_cannot_scan_or_manage_a_code(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        $store = Store::factory()->create(['status' => 'verified']);
        $qr = $store->qrCodes()->create([
            'qr_code' => 'existing-test-code',
            'scan_url' => route('store-qrcodes.open', ['code' => 'existing-test-code']),
        ]);
        $outsider = User::factory()->for(Company::factory())->create()->assignRole('admin');
        Sanctum::actingAs($outsider);

        $this->getJson("/api/stores/{$store->id}/qrcodes")->assertForbidden();
        $this->postJson("/api/stores/{$store->id}/qrcode/generate")->assertForbidden();
        $this->getJson("/api/stores/qrcode/{$qr->id}")->assertForbidden();
        $this->getJson("/api/stores/qrcode/{$qr->id}/download")->assertForbidden();
        $this->patchJson("/api/stores/qrcode/{$qr->id}/toggle-status")->assertForbidden();
        $this->getJson("/api/qrcode/{$qr->id}/history")->assertForbidden();
        $this->postJson('/api/qrcode/scan', ['qr_code' => $qr->qr_code])->assertForbidden();
        $this->assertDatabaseCount('qr_scan_histories', 0);

        $superAdmin = User::factory()->create()->assignRole('super-admin');
        Sanctum::actingAs($superAdmin);
        $this->getJson("/api/stores/qrcode/{$qr->id}")->assertOk();
        $this->actingAs($superAdmin, 'web')->get($qr->scan_url)->assertRedirectToRoute('stores.show', $store);
    }

    public function test_qr_api_requires_authentication_and_verified_stores_for_generation(): void
    {
        $store = Store::factory()->create(['status' => 'pending']);
        $this->postJson('/api/qrcode/scan', ['qr_code' => 'example-code'])->assertUnauthorized();

        $this->seed(RolesAndPermissionsSeeder::class);
        Sanctum::actingAs(User::factory()->for($store->company)->create()->assignRole('admin'));

        $this->postJson("/api/stores/{$store->id}/qrcode/generate")->assertForbidden();
        $this->assertDatabaseCount('store_qrs', 0);
    }
}

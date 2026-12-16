<?php

namespace Tests\Feature;

use App\Models\Company;
use App\Models\Feedback;
use App\Models\Store;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class FeedbackTest extends TestCase
{
    use RefreshDatabase;

    private User $client;

    private Store $store;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->seed(RolesAndPermissionsSeeder::class);

        $this->client = User::factory()->for(Company::factory())->create()->assignRole('client');
        $this->store = Store::factory()->for($this->client->company)->create();
    }

    public function test_clients_only_see_their_own_feedback_and_admins_are_company_scoped(): void
    {
        $own = Feedback::factory()->for($this->client)->for($this->store)->create(['message' => 'Matching feedback']);
        $colleague = User::factory()->for($this->client->company)->create();
        $sameCompany = Feedback::factory()->for($colleague)->for($this->store)->create(['message' => 'Matching feedback']);
        $otherCompany = Company::factory()->create();
        $otherStore = Store::factory()->for($otherCompany)->create();
        $outsider = User::factory()->for($otherCompany)->create();
        $outside = Feedback::factory()->for($outsider)->for($otherStore)->create(['message' => 'Matching feedback']);
        $mismatched = Feedback::factory()->for($this->client)->for($otherStore)->create(['message' => 'Matching feedback']);

        $this->actingAs($this->client)->get(route('feedback.index', ['search' => 'Matching']))
            ->assertInertia(fn (AssertableInertia $page) => $page->component('feedback/index')
                ->has('feedbackItems.data', 1)->where('feedbackItems.data.0.id', $own->id)
                ->missing('clients')->missing('feedbackItems.data.0.admin_response'));
        $this->get(route('feedback.show', $own))
            ->assertInertia(fn (AssertableInertia $page) => $page->component('feedback/show')->missing('feedback.user.email'));
        $this->get(route('feedback.show', $sameCompany))->assertForbidden();
        $this->get(route('feedback.show', $mismatched))->assertForbidden();

        $admin = User::factory()->for($this->client->company)->create()->assignRole('admin');
        $this->actingAs($admin)->get(route('feedback.index', ['search' => 'Matching']))
            ->assertInertia(fn (AssertableInertia $page) => $page->has('feedbackItems.data', 2));
        $this->get(route('feedback.show', $sameCompany))->assertOk();
        $this->get(route('feedback.show', $outside))->assertForbidden();
        $this->delete(route('feedback.destroy', $outside))->assertForbidden();

        $unassigned = User::factory()->create()->assignRole('admin');
        $this->actingAs($unassigned)->get(route('feedback.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page->has('feedbackItems.data', 0));

        $superAdmin = User::factory()->create()->assignRole('super-admin');
        $this->actingAs($superAdmin)->get(route('feedback.show', $outside))->assertOk();
    }

    public function test_only_authorized_moderators_can_change_response_and_status(): void
    {
        $feedback = Feedback::factory()->for($this->client)->for($this->store)->create([
            'status' => 'pending',
            'admin_response' => null,
        ]);
        $changes = ['status' => 'resolved', 'admin_response' => 'Thank you for the report.'];

        $this->actingAs($this->client)->get(route('feedback.edit', $feedback))->assertForbidden();
        $this->put(route('feedback.update', $feedback), $changes)->assertForbidden();
        $outsideAdmin = User::factory()->for(Company::factory())->create()->assignRole('admin');
        $this->actingAs($outsideAdmin)->put(route('feedback.update', $feedback), $changes)->assertForbidden();
        $this->assertDatabaseHas('feedback', ['id' => $feedback->id, 'status' => 'pending', 'admin_response' => null]);

        $admin = User::factory()->for($this->client->company)->create()->assignRole('admin');
        $this->actingAs($admin)->get(route('feedback.edit', $feedback))->assertOk();
        $this->put(route('feedback.update', $feedback), $changes)->assertRedirectToRoute('feedback.index');
        $this->assertDatabaseHas('feedback', ['id' => $feedback->id] + $changes);
    }

    public function test_feedback_creation_only_accepts_stores_in_the_company_and_blocks_moderation_fields(): void
    {
        $outsideStore = Store::factory()->create();
        $url = route('feedback.store');
        $input = ['store_id' => $this->store->id, 'type' => 'suggestion', 'comment' => 'Please improve the maintenance schedule.'];

        $this->actingAs($this->client)->get(route('feedback.create'))
            ->assertInertia(fn (AssertableInertia $page) => $page->component('feedback/create')->has('stores', 1)
                ->where('stores.0.id', $this->store->id));
        $this->postJson($url, ['store_id' => $outsideStore->id] + $input)->assertUnprocessable()->assertJsonValidationErrors('store_id');
        $this->postJson($url, $input + ['status' => 'closed', 'admin_response' => 'Untrusted'])
            ->assertUnprocessable()->assertJsonValidationErrors(['status', 'admin_response']);
        $this->assertDatabaseCount('feedback', 0);

        $this->post($url, $input)->assertRedirectToRoute('dashboard')->assertSessionHas('success');
        $this->assertDatabaseHas('feedback', [
            'user_id' => $this->client->id,
            'store_id' => $this->store->id,
            'message' => $input['comment'],
            'status' => 'pending',
            'admin_response' => null,
        ]);
    }

    public function test_guest_cannot_access_feedback(): void
    {
        $this->get(route('feedback.create'))->assertRedirect('/login');
        $this->post(route('feedback.store'), [])->assertRedirect('/login');
    }
}

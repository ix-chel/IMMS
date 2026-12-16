<?php

namespace Database\Seeders;

use App\Models\Feedback;
use App\Models\Store;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class FeedbackSeeder extends Seeder
{
    public function run(): void
    {
        $store = Store::first() ?? Store::factory()->create();
        $user = User::factory()->create([
            'company_id' => $store->company_id,
            'password' => Str::random(32),
        ]);

        Feedback::factory()->for($user)->for($store)->count(20)->create();
    }
}

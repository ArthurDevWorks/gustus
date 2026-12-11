<?php

namespace Tests\Feature;

use App\Models\CompanionProfile;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DossierMultiCompanionApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_create_solo_dossier_with_zero_companions(): void
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/dossiers', [
            'mode' => 'both',
            'companion_ids' => [],
            'occasion_context' => 'Noite tranquila para mim',
        ]);

        $response
            ->assertStatus(201)
            ->assertJsonPath('data.experience_type', 'solo')
            ->assertJsonPath('data.companion_id', null)
            ->assertJsonCount(0, 'data.companions')
            ->assertJsonCount(0, 'data.companion_ids')
            ->assertJsonPath('data.generated_payload.home.servings', 1)
            ->assertJsonPath('data.generated_payload.out.occasion_headline', 'Experiência Individual Curada na Capital');

        $whatsappUrl = $response->json('data.generated_payload.out.primary.actions.whatsapp_reservation_url');
        $this->assertStringContainsString(rawurlencode('para 1 pessoa'), $whatsappUrl);
    }

    public function test_user_can_create_group_dossier_with_multiple_companions_and_merged_restrictions(): void
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::factory()->create();

        $firstCompanion = CompanionProfile::create([
            'user_id' => $user->id,
            'name' => 'Helena',
            'relationship_label' => 'Esposa',
            'dietary_restrictions' => ['Sem Glúten'],
            'drink_preferences' => ['Pinot Noir'],
        ]);

        $secondCompanion = CompanionProfile::create([
            'user_id' => $user->id,
            'name' => 'Rafael',
            'relationship_label' => 'Amigo',
            'dietary_restrictions' => ['Sem Lactose'],
            'food_preferences' => ['Cogumelos'],
        ]);

        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/dossiers', [
            'mode' => 'both',
            'companion_ids' => [$firstCompanion->id, $secondCompanion->id],
            'occasion_context' => 'Jantar entre amigos',
        ]);

        $response
            ->assertStatus(201)
            ->assertJsonPath('data.experience_type', 'group')
            ->assertJsonPath('data.companion_id', null)
            ->assertJsonCount(2, 'data.companions')
            ->assertJsonPath('data.companion_ids.0', $firstCompanion->id)
            ->assertJsonPath('data.companion_ids.1', $secondCompanion->id)
            ->assertJsonPath('data.generated_payload.home.servings', 3)
            ->assertJsonPath('data.generated_payload.out.occasion_headline', 'Experiência Curada com Helena e Rafael');

        $badges = $response->json('data.generated_payload.home.dietary_badges');
        $this->assertContains('Sem Glúten', $badges);
        $this->assertContains('Sem Lactose', $badges);

        $whatsappUrl = $response->json('data.generated_payload.out.primary.actions.whatsapp_reservation_url');
        $this->assertStringContainsString(rawurlencode('para 3 pessoas'), $whatsappUrl);
    }

    public function test_user_cannot_include_another_users_companion_in_companion_ids(): void
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $otherCompanion = CompanionProfile::create([
            'user_id' => $otherUser->id,
            'name' => 'Intruso',
        ]);

        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/dossiers', [
            'mode' => 'home',
            'companion_ids' => [$otherCompanion->id],
        ]);

        $response
            ->assertStatus(422)
            ->assertJsonValidationErrors(['companion_ids.0']);
    }
}

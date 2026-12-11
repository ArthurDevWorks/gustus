<?php

namespace Tests\Feature;

use App\Models\CompanionProfile;
use App\Models\Dossier;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DossierHomeApiTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Ensure dossier endpoints require Sanctum authentication.
     */
    public function test_dossier_endpoints_require_authentication(): void
    {
        $this->getJson('/api/v1/dossiers')->assertStatus(401);
        $this->postJson('/api/v1/dossiers', ['mode' => 'home'])->assertStatus(401);
    }

    /**
     * Ensure an authenticated user can generate, persist, list, and view a Modo Casa dossier.
     */
    public function test_authenticated_user_can_create_list_and_view_home_dossier(): void
    {
        $this->seed(DatabaseSeeder::class);
        config(['services.llm.api_key' => null]);

        $user = User::factory()->create();
        $companion = CompanionProfile::create([
            'user_id' => $user->id,
            'name' => 'Mariana',
            'relationship_label' => 'Namorada',
            'dietary_restrictions' => ['Sem Glúten'],
            'drink_preferences' => ['Pinot Noir'],
            'ambience_preferences' => ['Luz de Velas'],
        ]);

        Sanctum::actingAs($user);

        $createResponse = $this->postJson('/api/v1/dossiers', [
            'mode' => 'home',
            'companion_id' => $companion->id,
            'occasion_context' => 'Clima calmo e intimista para sexta-feira',
        ]);

        $createResponse
            ->assertStatus(201)
            ->assertJsonPath('data.mode', 'home')
            ->assertJsonPath('data.companion_id', $companion->id)
            ->assertJsonPath('data.companion.name', 'Mariana')
            ->assertJsonPath('data.generated_payload.generation_source', 'deterministic_fallback')
            ->assertJsonPath('data.generated_payload.servings', 2);

        $dossierId = $createResponse->json('data.id');
        $this->assertDatabaseHas('dossiers', [
            'id' => $dossierId,
            'user_id' => $user->id,
            'mode' => 'home',
        ]);

        $indexResponse = $this->getJson('/api/v1/dossiers');
        $indexResponse
            ->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $dossierId);

        $showResponse = $this->getJson("/api/v1/dossiers/{$dossierId}");
        $showResponse
            ->assertStatus(200)
            ->assertJsonPath('data.id', $dossierId)
            ->assertJsonPath('data.generated_payload.beverage_pairing.beverage_slug', 'garzon-reserva-pinot-noir');
    }

    /**
     * Ensure users cannot view dossiers owned by another user or use another user's companion.
     */
    public function test_dossier_access_and_companion_ownership_are_strictly_enforced(): void
    {
        $this->seed(DatabaseSeeder::class);

        $owner = User::factory()->create();
        $intruder = User::factory()->create();

        $ownerCompanion = CompanionProfile::create([
            'user_id' => $owner->id,
            'name' => 'Beatriz',
            'dietary_restrictions' => ['Sem Álcool'],
        ]);

        $ownerDossier = Dossier::create([
            'user_id' => $owner->id,
            'companion_id' => $ownerCompanion->id,
            'mode' => 'home',
            'occasion_context' => 'Jantar privado',
            'generated_payload' => [
                'dossier_title' => 'Noite Privada',
                'generation_source' => 'deterministic_fallback',
            ],
        ]);

        Sanctum::actingAs($intruder);

        $this->getJson("/api/v1/dossiers/{$ownerDossier->id}")->assertStatus(403);

        $this->postJson('/api/v1/dossiers', [
            'mode' => 'home',
            'companion_id' => $ownerCompanion->id,
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['companion_id']);
    }
}

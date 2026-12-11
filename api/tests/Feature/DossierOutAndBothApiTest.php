<?php

namespace Tests\Feature;

use App\Models\City;
use App\Models\CompanionProfile;
use App\Models\Region;
use App\Models\User;
use App\Services\Dossier\HomeDossierPayloadValidator;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DossierOutAndBothApiTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Ensure POST /api/v1/dossiers with mode=out persists primary #1, alternatives #2/#3, courtesy, and actions.
     */
    public function test_authenticated_user_can_create_out_dossier_with_region_and_dietary_filters(): void
    {
        $this->seed(DatabaseSeeder::class);

        $lagoSul = Region::query()->where('name', 'Lago Sul')->firstOrFail();
        $user = User::factory()->create();
        $companion = CompanionProfile::create([
            'user_id' => $user->id,
            'name' => 'Helena',
            'relationship_label' => 'Esposa',
            'dietary_restrictions' => ['Sem Glúten'],
            'drink_preferences' => ['Pinot Noir'],
            'ambience_preferences' => ['Vista para o Lago'],
        ]);

        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/dossiers', [
            'mode' => 'out',
            'companion_id' => $companion->id,
            'region_id' => $lagoSul->id,
            'latitude' => -15.8261,
            'longitude' => -47.8712,
            'occasion_context' => 'Aniversário de namoro com vista para o Lago',
        ]);

        $response
            ->assertStatus(201)
            ->assertJsonPath('data.mode', 'out')
            ->assertJsonPath('data.companion_id', $companion->id)
            ->assertJsonPath('data.generated_payload.city_name', 'Brasília')
            ->assertJsonPath('data.generated_payload.state_uf', 'DF')
            ->assertJsonPath('data.generated_payload.primary.region_name', 'Lago Sul')
            ->assertJsonCount(2, 'data.generated_payload.alternatives');

        $payload = $response->json('data.generated_payload');

        $this->assertNotEmpty($payload['primary']['courtesy']['benefit_id']);
        $this->assertStringStartsWith('https://wa.me/', $payload['primary']['actions']['whatsapp_reservation_url']);
        $this->assertStringStartsWith('https://www.google.com/maps/', $payload['primary']['actions']['google_maps_url']);
        $this->assertStringStartsWith('https://waze.com/ul', $payload['primary']['actions']['waze_url']);

        foreach (array_merge([$payload['primary']], $payload['alternatives']) as $place) {
            $this->assertContains('sem-gluten', $place['dietary_support']);
        }

        $dossierId = $response->json('data.id');
        $this->assertDatabaseHas('dossiers', [
            'id' => $dossierId,
            'user_id' => $user->id,
            'mode' => 'out',
        ]);
    }

    /**
     * Ensure POST /api/v1/dossiers with mode=both persists both home and out payloads in the same record.
     */
    public function test_authenticated_user_can_create_and_retrieve_both_mode_dossier(): void
    {
        $this->seed(DatabaseSeeder::class);
        config(['services.llm.api_key' => null]);

        $user = User::factory()->create();
        $companion = CompanionProfile::create([
            'user_id' => $user->id,
            'name' => 'Lucas',
            'dietary_restrictions' => ['Sem Glúten'],
            'drink_preferences' => ['Whisky Single Malt'],
            'ambience_preferences' => ['Luz de Velas'],
        ]);

        Sanctum::actingAs($user);

        $createResponse = $this->postJson('/api/v1/dossiers', [
            'mode' => 'both',
            'companion_id' => $companion->id,
            'occasion_context' => 'Sexta-feira especial para decidir entre casa ou fora',
        ]);

        $createResponse
            ->assertStatus(201)
            ->assertJsonPath('data.mode', 'both')
            ->assertJsonPath('data.generated_payload.home.generation_source', 'deterministic_fallback')
            ->assertJsonPath('data.generated_payload.out.city_name', 'Brasília')
            ->assertJsonCount(2, 'data.generated_payload.out.alternatives');

        $dossierId = $createResponse->json('data.id');

        /** @var HomeDossierPayloadValidator $validator */
        $validator = app(HomeDossierPayloadValidator::class);
        $this->assertTrue($validator->validate($createResponse->json('data.generated_payload.home')));

        $showResponse = $this->getJson("/api/v1/dossiers/{$dossierId}");
        $showResponse
            ->assertStatus(200)
            ->assertJsonPath('data.id', $dossierId)
            ->assertJsonPath('data.mode', 'both')
            ->assertJsonStructure([
                'data' => [
                    'id',
                    'mode',
                    'generated_payload' => [
                        'home' => ['dossier_title', 'menu', 'beverage_pairing', 'atmosphere', 'shopping_list'],
                        'out' => ['city_name', 'state_uf', 'primary', 'alternatives'],
                    ],
                ],
            ]);
    }

    /**
     * Ensure GET /api/v1/regions returns the 5 active DF regions dynamically from the database.
     */
    public function test_regions_endpoint_returns_active_city_regions_dynamically(): void
    {
        $this->seed(DatabaseSeeder::class);

        $response = $this->getJson('/api/v1/regions');

        $response
            ->assertStatus(200)
            ->assertJsonCount(5, 'data');

        $names = collect($response->json('data'))->pluck('name')->all();

        $this->assertEqualsCanonicalizing(
            ['Asa Sul', 'Asa Norte', 'Lago Sul', 'Sudoeste', 'Águas Claras'],
            $names
        );

        // Verify RNF-06: user bound to another city receives that city's regions without hardcoding.
        $otherCity = City::create([
            'name' => 'Curitiba',
            'state_uf' => 'PR',
            'is_active' => true,
            'center_lat' => -25.4284,
            'center_lng' => -49.2733,
        ]);
        Region::create(['city_id' => $otherCity->id, 'name' => 'Batel']);

        $otherUser = User::factory()->create(['city_id' => $otherCity->id]);
        Sanctum::actingAs($otherUser);

        $this->getJson('/api/v1/regions')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Batel')
            ->assertJsonPath('data.0.city_name', 'Curitiba');
    }

    /**
     * Ensure invalid mode, region_id, or coordinates are rejected with HTTP 422.
     */
    public function test_store_dossier_validates_mode_region_and_coordinates(): void
    {
        $this->seed(DatabaseSeeder::class);
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/v1/dossiers', [
            'mode' => 'invalid_mode',
            'region_id' => 99999,
            'latitude' => 120,
            'longitude' => -220,
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['mode', 'region_id', 'latitude', 'longitude']);
    }
}

<?php

namespace Tests\Unit;

use App\Models\Benefit;
use App\Models\City;
use App\Models\CompanionProfile;
use App\Models\Partner;
use App\Models\Place;
use App\Models\Region;
use App\Models\User;
use App\Services\Dossier\OutingDossierService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class OutingDossierServiceTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Ensure OutingDossierService returns primary #1 and up to 2 distinct alternatives with complete contract fields.
     */
    public function test_generates_primary_and_two_distinct_alternatives_from_seeded_df_partners(): void
    {
        $this->seed(DatabaseSeeder::class);

        /** @var OutingDossierService $service */
        $service = app(OutingDossierService::class);
        $payload = $service->generate(null, 'Noite especial para celebrar');

        $this->assertSame('Brasília', $payload['city_name']);
        $this->assertSame('DF', $payload['state_uf']);
        $this->assertCount(2, $payload['alternatives']);

        $primary = $payload['primary'];
        $this->assertNotEmpty($primary['place_id']);
        $this->assertNotEmpty($primary['name']);
        $this->assertNotEmpty($primary['why_go_here']);
        $this->assertGreaterThanOrEqual(0.0, $primary['distance_km']);
        $this->assertGreaterThanOrEqual(4, $primary['estimated_drive_minutes']);

        $this->assertArrayHasKey('starter', $primary['suggested_menu']);
        $this->assertArrayHasKey('main_course', $primary['suggested_menu']);
        $this->assertArrayHasKey('beverage', $primary['suggested_menu']);
        $this->assertNotEmpty($primary['suggested_menu']['starter']['title']);
        $this->assertNotEmpty($primary['suggested_menu']['beverage']['note']);

        $this->assertNotEmpty($primary['courtesy']['benefit_id']);
        $this->assertNotEmpty($primary['courtesy']['title']);
        $this->assertStringStartsWith('https://wa.me/', $primary['actions']['whatsapp_reservation_url']);
        $this->assertStringStartsWith('https://www.google.com/maps/', $primary['actions']['google_maps_url']);
        $this->assertStringStartsWith('https://waze.com/ul', $primary['actions']['waze_url']);

        $returnedIds = [
            $primary['place_id'],
            $payload['alternatives'][0]['place_id'],
            $payload['alternatives'][1]['place_id'],
        ];
        $this->assertCount(3, array_unique($returnedIds));
    }

    /**
     * Ensure critical dietary restrictions are strictly preserved across primary and alternatives.
     */
    public function test_strictly_filters_by_companion_dietary_restrictions(): void
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::factory()->create();
        $glutenFreeCompanion = CompanionProfile::create([
            'user_id' => $user->id,
            'name' => 'Mariana',
            'dietary_restrictions' => ['Sem Glúten', 'Sem Lactose'],
            'drink_preferences' => ['Sem Álcool'],
            'ambience_preferences' => ['Luz de Velas'],
        ]);

        /** @var OutingDossierService $service */
        $service = app(OutingDossierService::class);
        $payload = $service->generate($glutenFreeCompanion, 'Jantar tranquilo');

        $this->assertContains('Sem Glúten', $payload['applied_dietary_filters']);
        $this->assertContains('Sem Lactose', $payload['applied_dietary_filters']);
        $this->assertStringContainsString('Sem Álcool', $payload['primary']['suggested_menu']['beverage']['title']);

        $allReturned = array_merge([$payload['primary']], $payload['alternatives']);
        $this->assertNotEmpty($allReturned);

        foreach ($allReturned as $place) {
            $this->assertContains('sem-gluten', $place['dietary_support']);
            $this->assertContains('sem-lactose', $place['dietary_support']);
        }
    }

    /**
     * Ensure Haversine distance reflects user-supplied coordinates accurately.
     */
    public function test_calculates_haversine_distance_from_user_coordinates(): void
    {
        $this->seed(DatabaseSeeder::class);

        $taypa = Place::query()->where('slug', 'taypa-sabores-del-peru')->firstOrFail();

        /** @var OutingDossierService $service */
        $service = app(OutingDossierService::class);

        // Coordinates very close to Taypá (-15.8458, -47.8849)
        $payload = $service->generate(
            null,
            null,
            $taypa->region_id,
            (float) $taypa->latitude,
            (float) $taypa->longitude
        );

        $taypaResult = collect(array_merge([$payload['primary']], $payload['alternatives']))
            ->firstWhere('slug', 'taypa-sabores-del-peru');

        $this->assertNotNull($taypaResult);
        $this->assertSame(0.0, $taypaResult['distance_km']);
    }

    /**
     * Ensure ordered relaxation handles narrow region+context intersections without breaking dietary guards.
     */
    public function test_ordered_relaxation_preserves_dietary_constraints_when_region_pool_is_narrow(): void
    {
        $this->seed(DatabaseSeeder::class);

        $sudoeste = Region::query()->where('name', 'Sudoeste')->firstOrFail();
        $user = User::factory()->create();
        $companion = CompanionProfile::create([
            'user_id' => $user->id,
            'name' => 'Camila',
            'dietary_restrictions' => ['Sem Glúten'],
            'ambience_preferences' => ['Vista para o Lago'],
        ]);

        /** @var OutingDossierService $service */
        $service = app(OutingDossierService::class);
        $payload = $service->generate(
            $companion,
            'Mesa ao ar livre com vista para o Lago',
            $sudoeste->id
        );

        // Sudoeste only has 1 gluten-free partner (Bloco C Cozinha), so #1 comes from Sudoeste
        // and #2/#3 relax region while preserving sem-gluten.
        $this->assertSame('Sudoeste', $payload['primary']['region_name']);
        $this->assertCount(2, $payload['alternatives']);

        foreach (array_merge([$payload['primary']], $payload['alternatives']) as $place) {
            $this->assertContains('sem-gluten', $place['dietary_support']);
        }
    }

    /**
     * Ensure OutingDossierService uses the user's configured city dynamically without hardcoding Brasília (RNF-06).
     */
    public function test_resolves_city_dynamically_from_user_profile(): void
    {
        $this->seed(DatabaseSeeder::class);

        $goiania = City::create([
            'name' => 'Goiânia',
            'state_uf' => 'GO',
            'is_active' => true,
            'center_lat' => -16.68690000,
            'center_lng' => -49.26480000,
        ]);

        $marista = Region::create([
            'city_id' => $goiania->id,
            'name' => 'Setor Marista',
        ]);

        $place = Place::create([
            'region_id' => $marista->id,
            'name' => 'Bistrô Cerrado Marista',
            'slug' => 'bistro-cerrado-marista',
            'place_type' => Place::TYPE_RESTAURANT,
            'cuisine_type' => 'Contemporânea',
            'price_tier' => 3,
            'ambience_tags' => ['meia-luz', 'intimista'],
            'dietary_support' => ['sem-gluten'],
            'latitude' => -16.70100000,
            'longitude' => -49.26700000,
            'rating' => 4.9,
            'is_partner' => true,
            'address' => 'Rua 147, Setor Marista',
            'description' => 'Salão intimista no Setor Marista.',
        ]);

        $partner = Partner::create([
            'place_id' => $place->id,
            'pin_code_hash' => Hash::make('1234'),
            'contact_whatsapp' => '5562999990000',
            'active' => true,
        ]);

        Benefit::create([
            'partner_id' => $partner->id,
            'title' => '2 Taças de Boas-Vindas',
            'rules_text' => 'Válido no jantar.',
            'valid_days' => ['fri', 'sat'],
            'active' => true,
        ]);

        $user = User::factory()->create(['city_id' => $goiania->id]);

        /** @var OutingDossierService $service */
        $service = app(OutingDossierService::class);
        $payload = $service->generate(null, null, null, null, null, $user);

        $this->assertSame('Goiânia', $payload['city_name']);
        $this->assertSame('GO', $payload['state_uf']);
        $this->assertSame('Bistrô Cerrado Marista', $payload['primary']['name']);
        $this->assertSame([], $payload['alternatives']);
    }

    /**
     * Ensure simplified companion drink and ambience preferences map cleanly to outing suggestions.
     */
    public function test_supports_simplified_drink_and_ambience_preferences(): void
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::factory()->create();
        $companion = CompanionProfile::create([
            'user_id' => $user->id,
            'name' => 'Lucas',
            'drink_preferences' => ['Cerveja'],
            'ambience_preferences' => ['Animado', 'Dança'],
        ]);

        /** @var OutingDossierService $service */
        $service = app(OutingDossierService::class);
        $payload = $service->generate($companion, 'Noite descontraída');

        $this->assertStringContainsString('Cerveja', $payload['primary']['suggested_menu']['beverage']['title']);
        $this->assertCount(2, $payload['alternatives']);
    }

    /**
     * Ensure companion food preferences and taste notes enrich outing justification and venue scoring.
     */
    public function test_uses_companion_food_preferences_and_taste_notes_in_outing_curation(): void
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::factory()->create();
        $companion = CompanionProfile::create([
            'user_id' => $user->id,
            'name' => 'Bianca',
            'food_preferences' => ['Frutos do Mar', 'Batata Frita', 'Chocolate'],
            'drink_preferences' => ['Vinho'],
            'ambience_preferences' => ['Romântico'],
            'taste_notes' => 'Gosta muito de frutos do mar, batata frita e chocolate.',
        ]);

        /** @var OutingDossierService $service */
        $service = app(OutingDossierService::class);
        $payload = $service->generate($companion, 'Jantar especial');

        $this->assertStringContainsString('Frutos do Mar', $payload['primary']['why_go_here']);
        $this->assertStringContainsString('Bianca', $payload['primary']['why_go_here']);
    }

    /**
     * Ensure whisky/pub/jazz/blues/country requests recommend a whisky pub with drinks, cowboy pours, and bar snacks instead of dinner.
     */
    public function test_whisky_and_pub_request_returns_pub_with_drinks_cowboy_pours_and_snacks(): void
    {
        $this->seed(DatabaseSeeder::class);

        config(['services.llm.api_key' => '']);

        /** @var OutingDossierService $service */
        $service = app(OutingDossierService::class);
        $payload = $service->generate(
            null,
            'Quero um local com música controlada que toque musica country ou jazz/blues para tomar um bom whisky, ou seja um ambiente semelhante a um pub.'
        );

        $this->assertContains($payload['primary']['slug'], [
            'orilley-jazz-whisky-pub',
            'the-oak-blues-speakeasy',
            'old-barrel-country-malt',
        ]);
        $this->assertSame('Drinks com Whisky', $payload['primary']['suggested_menu']['starter']['label']);
        $this->assertSame('Doses Cowboy & Com Gelo', $payload['primary']['suggested_menu']['main_course']['label']);
        $this->assertSame('Petiscos para Acompanhar', $payload['primary']['suggested_menu']['beverage']['label']);
        $this->assertNotEmpty($payload['primary']['available_beverages']);
    }
}

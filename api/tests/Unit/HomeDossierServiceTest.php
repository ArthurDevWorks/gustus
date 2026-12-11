<?php

namespace Tests\Unit;

use App\Models\CompanionProfile;
use App\Models\User;
use App\Services\Dossier\HomeDossierPayloadValidator;
use App\Services\Dossier\HomeDossierService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class HomeDossierServiceTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Ensure HomeDossierService falls back deterministically when LLM_API_KEY is absent.
     */
    public function test_generates_valid_deterministic_dossier_without_llm_key(): void
    {
        $this->seed(DatabaseSeeder::class);
        config(['services.llm.api_key' => null]);

        /** @var HomeDossierService $service */
        $service = app(HomeDossierService::class);
        /** @var HomeDossierPayloadValidator $validator */
        $validator = app(HomeDossierPayloadValidator::class);

        $payload = $service->generate(null, 'Jantar calmo em casa');

        $this->assertTrue($validator->validate($payload));
        $this->assertSame('deterministic_fallback', $payload['generation_source']);
        $this->assertNotEmpty($payload['menu']['starter']['steps']);
        $this->assertNotEmpty($payload['menu']['main_course']['steps']);
        $this->assertNotEmpty($payload['menu']['dessert']['steps']);
        $this->assertNotEmpty($payload['beverage_pairing']['partner_store_name']);
        $this->assertNotEmpty($payload['shopping_list']);
    }

    /**
     * Ensure deterministic fallback respects dietary restrictions and beverage preferences.
     */
    public function test_deterministic_fallback_respects_gluten_free_non_alcoholic_and_whisky_preferences(): void
    {
        $this->seed(DatabaseSeeder::class);
        config(['services.llm.api_key' => null]);

        $user = User::factory()->create();

        $nonAlcoholicCompanion = CompanionProfile::create([
            'user_id' => $user->id,
            'name' => 'Clara',
            'dietary_restrictions' => ['Sem Glúten', 'Sem Álcool'],
            'drink_preferences' => ['Pinot Noir'],
            'ambience_preferences' => ['Luz de Velas'],
        ]);

        $whiskyCompanion = CompanionProfile::create([
            'user_id' => $user->id,
            'name' => 'Rafael',
            'dietary_restrictions' => ['Sem Lactose'],
            'drink_preferences' => ['Whisky Single Malt'],
            'ambience_preferences' => ['Jardim Secreto'],
        ]);

        /** @var HomeDossierService $service */
        $service = app(HomeDossierService::class);

        $nonAlcoholicPayload = $service->generate($nonAlcoholicCompanion, 'Noite tranquila');
        $this->assertContains('Sem Glúten', $nonAlcoholicPayload['dietary_badges']);
        $this->assertContains('Sem Álcool', $nonAlcoholicPayload['dietary_badges']);
        $this->assertSame('non_alcoholic', $nonAlcoholicPayload['beverage_pairing']['category']);

        $whiskyPayload = $service->generate($whiskyCompanion, 'Degustação especial');
        $this->assertContains('Sem Lactose', $whiskyPayload['dietary_badges']);
        $this->assertSame('whisky', $whiskyPayload['beverage_pairing']['category']);
        $this->assertSame('Casa do Malte Brasília', $whiskyPayload['beverage_pairing']['partner_store_name']);
    }

    /**
     * Ensure configured LLM response passing JSON schema is returned with generation_source=llm.
     */
    public function test_uses_llm_payload_when_api_key_is_configured_and_schema_is_valid(): void
    {
        $this->seed(DatabaseSeeder::class);

        config([
            'services.llm.api_key' => 'test-secret-key',
            'services.llm.api_url' => 'https://llm.example.test/v1/chat/completions',
        ]);

        $validLlmJson = [
            'dossier_title' => 'Noite de Outono no Lago',
            'prep_time_minutes' => 40,
            'servings' => 2,
            'dietary_badges' => ['Sem Glúten'],
            'menu' => [
                'starter' => [
                    'title' => 'Crudo de Salmão com Azeite de Endro',
                    'time' => '10 min',
                    'summary' => 'Lâminas frescas com limão siciliano.',
                    'steps' => ['Fatie o salmão bem fino.', 'Finalize com azeite e endro.'],
                ],
                'main_course' => [
                    'title' => 'Risotto de Limão Siciliano',
                    'time' => '20 min',
                    'summary' => 'Arroz carnaroli cremoso e cítrico.',
                    'steps' => ['Cozinhe o arroz com caldo quente.', 'Incorpore raspas de limão.'],
                ],
                'dessert' => [
                    'title' => 'Morangos Flambados com Baunilha',
                    'time' => '10 min',
                    'summary' => 'Morangos frescos caramelizados.',
                    'steps' => ['Salteie os morangos.', 'Sirva com creme de baunilha.'],
                ],
            ],
            'beverage_pairing' => [
                'beverage_slug' => 'cloudy-bay-sauvignon-blanc',
                'label' => 'Cloudy Bay Sauvignon Blanc',
                'category' => 'wine',
                'origin' => 'Marlborough, Nova Zelândia',
                'vintage_or_age' => '2023',
                'ideal_temp' => '9°C',
                'glassware' => 'Taça Vinho Branco',
                'sensory_profile' => [
                    'visual' => 'Amarelo palha límpido.',
                    'aroma' => 'Maracujá fresco e lima.',
                    'palate' => 'Crocante e com acidez elétrica.',
                    'finish' => 'Cítrico e salino.',
                ],
                'tasting_ritual' => 'Sirva bem gelado em balde com gelo.',
                'tasting_note' => 'A acidez cítrica realça o risotto de limão.',
                'partner_store_name' => 'Cave Planalto Seleções',
                'purchase_url' => 'https://wa.me/5561992002003',
            ],
            'atmosphere' => [
                'playlist_title' => 'Jazz Suave',
                'spotify_query' => 'Soft Jazz Dinner',
                'apple_music_query' => 'Soft Jazz Dinner',
                'lighting_tip' => 'Meia-luz com velas baixas.',
            ],
            'shopping_list' => [
                [
                    'aisle' => 'Hortifrúti',
                    'items' => [
                        ['name' => 'Limão siciliano', 'qty' => '2 unidades'],
                    ],
                ],
            ],
            'generation_source' => 'llm',
        ];

        Http::fake([
            'https://llm.example.test/*' => Http::response([
                'choices' => [
                    [
                        'message' => [
                            'content' => json_encode($validLlmJson),
                        ],
                    ],
                ],
            ], 200),
        ]);

        /** @var HomeDossierService $service */
        $service = app(HomeDossierService::class);
        $payload = $service->generate(null, 'Noite especial');

        $this->assertSame('llm', $payload['generation_source']);
        $this->assertSame('Noite de Outono no Lago', $payload['dossier_title']);
    }

    /**
     * Ensure HTTP 500, timeout, or malformed LLM JSON falls back safely to deterministic generation.
     */
    public function test_falls_back_to_deterministic_on_llm_error_timeout_or_invalid_schema(): void
    {
        $this->seed(DatabaseSeeder::class);

        config([
            'services.llm.api_key' => 'test-secret-key',
            'services.llm.api_url' => 'https://llm.example.test/v1/chat/completions',
        ]);

        /** @var HomeDossierService $service */
        $service = app(HomeDossierService::class);

        Http::fake([
            'https://llm.example.test/*' => Http::response(['error' => 'upstream error'], 500),
        ]);
        $fromError = $service->generate(null, 'Teste erro 500');
        $this->assertSame('deterministic_fallback', $fromError['generation_source']);

        Http::fake([
            'https://llm.example.test/*' => static function (): never {
                throw new ConnectionException('Request timed out');
            },
        ]);
        $fromTimeout = $service->generate(null, 'Teste timeout');
        $this->assertSame('deterministic_fallback', $fromTimeout['generation_source']);

        Http::fake([
            'https://llm.example.test/*' => Http::response([
                'choices' => [
                    [
                        'message' => [
                            'content' => json_encode(['dossier_title' => 'Incompleto']),
                        ],
                    ],
                ],
            ], 200),
        ]);
        $fromInvalidSchema = $service->generate(null, 'Teste schema invalido');
        $this->assertSame('deterministic_fallback', $fromInvalidSchema['generation_source']);
    }

    /**
     * Ensure simplified ambience options like Animado and Dança generate matching home atmosphere.
     */
    public function test_deterministic_fallback_adapts_atmosphere_for_simplified_ambience_preferences(): void
    {
        $this->seed(DatabaseSeeder::class);
        config(['services.llm.api_key' => null]);

        $user = User::factory()->create();
        $companion = CompanionProfile::create([
            'user_id' => $user->id,
            'name' => 'Beatriz',
            'drink_preferences' => ['Vinho', 'Espumante'],
            'ambience_preferences' => ['Animado', 'Dança'],
        ]);

        /** @var HomeDossierService $service */
        $service = app(HomeDossierService::class);
        $payload = $service->generate($companion, 'Sexta para comemorar');

        $this->assertSame('wine', $payload['beverage_pairing']['category']);
        $this->assertStringContainsString('Animada', $payload['atmosphere']['playlist_title']);

        $sparklingCompanion = CompanionProfile::create([
            'user_id' => $user->id,
            'name' => 'Sofia',
            'drink_preferences' => ['Espumante'],
            'ambience_preferences' => ['Calmo'],
        ]);

        $sparklingPayload = $service->generate($sparklingCompanion, 'Jantar calmo');
        $this->assertSame('sparkling', $sparklingPayload['beverage_pairing']['category']);
    }

    /**
     * Ensure companion food preferences and taste notes customize the menu while still honoring dietary guards.
     */
    public function test_deterministic_fallback_customizes_menu_from_food_preferences_and_taste_notes(): void
    {
        $this->seed(DatabaseSeeder::class);
        config(['services.llm.api_key' => null]);

        $user = User::factory()->create();
        $companion = CompanionProfile::create([
            'user_id' => $user->id,
            'name' => 'Bianca',
            'food_preferences' => ['Batata Frita', 'Frutos do Mar', 'Chocolate'],
            'drink_preferences' => ['Espumante'],
            'ambience_preferences' => ['Romântico'],
            'taste_notes' => 'Ama batata frita crocante, frutos do mar e sobremesa de chocolate.',
        ]);

        /** @var HomeDossierService $service */
        $service = app(HomeDossierService::class);
        $payload = $service->generate($companion, 'Noite especial a dois');

        $this->assertStringContainsString('Frutos do Mar', $payload['dossier_title']);
        $this->assertStringContainsString('Fritas', $payload['menu']['starter']['title']);
        $this->assertStringContainsString('Camarões', $payload['menu']['main_course']['title']);
        $this->assertStringContainsString('Chocolate', $payload['menu']['dessert']['title']);

        $restrictedCompanion = CompanionProfile::create([
            'user_id' => $user->id,
            'name' => 'Bianca Restrita',
            'dietary_restrictions' => ['Sem Frutos do Mar'],
            'food_preferences' => ['Frutos do Mar', 'Chocolate'],
        ]);

        $restrictedPayload = $service->generate($restrictedCompanion, 'Jantar em casa');
        $this->assertStringNotContainsString('Frutos do Mar', $restrictedPayload['dossier_title']);
        $this->assertStringContainsString('Chocolate', $restrictedPayload['menu']['dessert']['title']);
    }
}

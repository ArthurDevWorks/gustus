<?php

namespace Tests\Feature;

use App\Services\Dossier\HomeDossierPayloadValidator;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MvpEndToEndJourneyTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Execute the full Gustus MVP API journey over the seeded DF catalog.
     */
    public function test_complete_mvp_api_journey_from_register_to_voucher_wallet_and_logout(): void
    {
        $this->seed(DatabaseSeeder::class);
        config(['services.llm.api_key' => null]);

        // 1. Register without CPF
        $registerResponse = $this->postJson('/api/v1/auth/register', [
            'name' => 'Mariana Vasconcelos',
            'email' => 'mariana.e2e@gustus.com.br',
            'password' => 'segredo1234',
            'password_confirmation' => 'segredo1234',
        ]);

        $registerResponse
            ->assertStatus(201)
            ->assertJsonPath('user.has_cpf', false)
            ->assertJsonMissingPath('user.cpf_hash');

        $token = (string) $registerResponse->json('token');
        $this->assertNotEmpty($token);

        // 2. Create companion profile with dietary restriction and whisky preference
        $companionResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/v1/companions', [
                'name' => 'Rafael',
                'relationship_label' => 'Namorado',
                'dietary_restrictions' => ['Sem Glúten'],
                'drink_preferences' => ['Whisky Single Malt'],
                'ambience_preferences' => ['Meia-luz'],
            ]);

        $companionResponse
            ->assertStatus(201)
            ->assertJsonPath('data.name', 'Rafael');

        $companionId = (string) $companionResponse->json('data.id');

        // 3. Browse sensory beverage guide (whisky category + detail)
        $beveragesResponse = $this->getJson('/api/v1/beverages?category=whisky');
        $beveragesResponse->assertStatus(200);

        $whiskies = $beveragesResponse->json('data');
        $this->assertNotEmpty($whiskies);

        $whiskySlug = (string) $whiskies[0]['slug'];
        $this->getJson("/api/v1/beverages/{$whiskySlug}")
            ->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'id',
                    'name',
                    'slug',
                    'category',
                    'sensory_profile' => ['visual', 'aroma', 'palate', 'finish', 'intensity'],
                    'tasting_ritual',
                ],
            ]);

        // 4. Generate dossiers in home, out, and both modes
        /** @var HomeDossierPayloadValidator $homeValidator */
        $homeValidator = app(HomeDossierPayloadValidator::class);

        $homeDossier = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/v1/dossiers', [
                'mode' => 'home',
                'companion_id' => $companionId,
                'occasion_context' => 'Noite intimista de degustação em casa',
            ]);

        $homeDossier
            ->assertStatus(201)
            ->assertJsonPath('data.mode', 'home')
            ->assertJsonPath('data.generated_payload.generation_source', 'deterministic_fallback');
        $this->assertTrue($homeValidator->validate($homeDossier->json('data.generated_payload')));

        $outDossier = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/v1/dossiers', [
                'mode' => 'out',
                'companion_id' => $companionId,
                'occasion_context' => 'Jantar especial em Brasília',
            ]);

        $outDossier
            ->assertStatus(201)
            ->assertJsonPath('data.mode', 'out')
            ->assertJsonPath('data.generated_payload.city_name', 'Brasília')
            ->assertJsonCount(2, 'data.generated_payload.alternatives');

        $outPayload = $outDossier->json('data.generated_payload');
        foreach (array_merge([$outPayload['primary']], $outPayload['alternatives']) as $place) {
            $this->assertContains('sem-gluten', $place['dietary_support']);
        }

        $firstBenefitId = (string) $outPayload['primary']['courtesy']['benefit_id'];
        $secondBenefitId = (string) $outPayload['alternatives'][0]['courtesy']['benefit_id'];
        $this->assertNotEmpty($firstBenefitId);
        $this->assertNotEmpty($secondBenefitId);
        $this->assertNotSame($firstBenefitId, $secondBenefitId);

        $bothDossier = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/v1/dossiers', [
                'mode' => 'both',
                'companion_id' => $companionId,
                'occasion_context' => 'Comparar jantar fora ou em casa',
            ]);

        $bothDossier
            ->assertStatus(201)
            ->assertJsonPath('data.mode', 'both')
            ->assertJsonPath('data.generated_payload.out.city_name', 'Brasília');
        $this->assertTrue($homeValidator->validate($bothDossier->json('data.generated_payload.home')));

        // 5. Redeem vouchers: invalid CPF (422), valid CPF (201), duplicate (409), 2nd benefit without CPF (201)
        $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/v1/vouchers/redeem', [
                'benefit_id' => $firstBenefitId,
                'cpf' => '111.111.111-11',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['cpf']);

        $firstRedeem = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/v1/vouchers/redeem', [
                'benefit_id' => $firstBenefitId,
                'cpf' => '529.982.247-25',
            ]);

        $firstRedeem
            ->assertStatus(201)
            ->assertJsonPath('user.has_cpf', true)
            ->assertJsonPath('voucher.status', 'active')
            ->assertJsonMissingPath('user.cpf_hash')
            ->assertJsonMissingPath('voucher.place.pin_code_hash');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/v1/vouchers/redeem', [
                'benefit_id' => $firstBenefitId,
            ])
            ->assertStatus(409)
            ->assertJsonPath('code', 'DUPLICATE_ACTIVE_VOUCHER');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/v1/vouchers/redeem', [
                'benefit_id' => $secondBenefitId,
            ])
            ->assertStatus(201)
            ->assertJsonPath('user.has_cpf', true)
            ->assertJsonPath('voucher.benefit.id', $secondBenefitId)
            ->assertJsonMissingPath('user.cpf_hash');

        // 6. Inspect wallet & signed collections
        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/vouchers')
            ->assertStatus(200)
            ->assertJsonCount(2, 'vouchers')
            ->assertJsonPath('loyalty_summary.active_vouchers_count', 2)
            ->assertJsonPath('loyalty_summary.dates_this_month', 2)
            ->assertJsonPath('loyalty_summary.estimated_savings_brl', 180)
            ->assertJsonMissingPath('vouchers.0.place.pin_code_hash');

        $this->getJson('/api/v1/collections')
            ->assertStatus(200)
            ->assertJsonCount(3, 'data');

        // 7. Logout & verify token revocation
        $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/v1/auth/logout')
            ->assertStatus(204);

        $this->app['auth']->forgetGuards();

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/auth/me')
            ->assertStatus(401);
    }
}

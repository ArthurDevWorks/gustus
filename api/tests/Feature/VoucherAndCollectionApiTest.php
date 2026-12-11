<?php

namespace Tests\Feature;

use App\Models\Benefit;
use App\Models\Collection;
use App\Models\User;
use App\Models\Voucher;
use App\Services\Voucher\CpfValidator;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class VoucherAndCollectionApiTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Ensure voucher endpoints require Sanctum authentication.
     */
    public function test_voucher_endpoints_require_authentication(): void
    {
        $this->seed(DatabaseSeeder::class);
        $benefit = Benefit::query()->where('active', true)->firstOrFail();

        $this->getJson('/api/v1/vouchers')->assertStatus(401);
        $this->postJson('/api/v1/vouchers/redeem', [
            'benefit_id' => $benefit->id,
            'cpf' => '529.982.247-25',
        ])->assertStatus(401);
    }

    /**
     * Ensure first redemption enforces valid CPF, returns 201, hides hashes, blocks duplicate 409, and skips CPF on 2nd benefit.
     */
    public function test_redeem_flow_enforces_cpf_on_first_redemption_and_blocks_duplicates(): void
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::factory()->create(['cpf_hash' => null]);
        $benefits = Benefit::query()->where('active', true)->take(2)->get();
        $firstBenefit = $benefits[0];
        $secondBenefit = $benefits[1];

        Sanctum::actingAs($user);

        // Missing CPF on 1st redemption -> 422
        $this->postJson('/api/v1/vouchers/redeem', [
            'benefit_id' => $firstBenefit->id,
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['cpf']);

        // Invalid CPF -> 422
        $this->postJson('/api/v1/vouchers/redeem', [
            'benefit_id' => $firstBenefit->id,
            'cpf' => '111.111.111-11',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['cpf']);

        // Valid CPF -> 201 Created
        $firstResponse = $this->postJson('/api/v1/vouchers/redeem', [
            'benefit_id' => $firstBenefit->id,
            'cpf' => '529.982.247-25',
        ]);

        $firstResponse
            ->assertStatus(201)
            ->assertJsonStructure([
                'voucher' => [
                    'id',
                    'code',
                    'qr_token',
                    'status',
                    'expires_at',
                    'redeemed_at',
                    'created_at',
                    'benefit' => ['id', 'title', 'rules_text', 'valid_days'],
                    'place' => ['id', 'name', 'slug', 'address', 'region_name', 'whatsapp', 'google_maps_url', 'waze_url'],
                ],
                'user' => ['id', 'name', 'email', 'city_id', 'membership_tier', 'has_cpf'],
            ])
            ->assertJsonPath('voucher.status', 'active')
            ->assertJsonPath('voucher.benefit.id', $firstBenefit->id)
            ->assertJsonPath('user.has_cpf', true)
            ->assertJsonMissingPath('user.cpf_hash')
            ->assertJsonMissingPath('user.password')
            ->assertJsonMissingPath('voucher.place.pin_code_hash')
            ->assertJsonMissingPath('voucher.partner.pin_code_hash');

        $this->assertMatchesRegularExpression('/^BSB-NOITE-[A-Z0-9]{4}$/', $firstResponse->json('voucher.code'));
        $this->assertNotEmpty($firstResponse->json('voucher.qr_token'));

        // Duplicate active redemption of the same benefit -> 409 Conflict
        $this->postJson('/api/v1/vouchers/redeem', [
            'benefit_id' => $firstBenefit->id,
        ])
            ->assertStatus(409)
            ->assertJsonPath('code', 'DUPLICATE_ACTIVE_VOUCHER');

        // 2nd benefit redeemed without sending CPF -> 201 Created
        $this->postJson('/api/v1/vouchers/redeem', [
            'benefit_id' => $secondBenefit->id,
        ])
            ->assertStatus(201)
            ->assertJsonPath('voucher.benefit.id', $secondBenefit->id)
            ->assertJsonPath('user.has_cpf', true)
            ->assertJsonMissingPath('user.cpf_hash');
    }

    /**
     * Ensure another user cannot redeem using a CPF already bound to an existing account.
     */
    public function test_redeem_rejects_cpf_already_bound_to_another_user(): void
    {
        $this->seed(DatabaseSeeder::class);

        User::factory()->create([
            'cpf_hash' => app(CpfValidator::class)->hash('52998224725'),
        ]);

        $otherUser = User::factory()->create(['cpf_hash' => null]);
        $benefit = Benefit::query()->where('active', true)->firstOrFail();

        Sanctum::actingAs($otherUser);

        $this->postJson('/api/v1/vouchers/redeem', [
            'benefit_id' => $benefit->id,
            'cpf' => '529.982.247-25',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['cpf']);
    }

    /**
     * Ensure GET /api/v1/vouchers isolates records per user, orders active first, derives expired status, and computes loyalty summary.
     */
    public function test_vouchers_index_returns_only_user_vouchers_ordered_with_loyalty_summary(): void
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::factory()->create([
            'cpf_hash' => app(CpfValidator::class)->hash('52998224725'),
        ]);
        $otherUser = User::factory()->create([
            'cpf_hash' => app(CpfValidator::class)->hash('11144477735'),
        ]);

        $benefits = Benefit::query()->where('active', true)->take(3)->get();

        // Expired voucher for user
        Voucher::create([
            'user_id' => $user->id,
            'benefit_id' => $benefits[0]->id,
            'code' => 'BSB-NOITE-EXP1',
            'qr_token' => bin2hex(random_bytes(24)),
            'status' => 'active',
            'expires_at' => now()->subDay(),
        ]);

        // Active voucher for user
        $activeVoucher = Voucher::create([
            'user_id' => $user->id,
            'benefit_id' => $benefits[1]->id,
            'code' => 'BSB-NOITE-ACT1',
            'qr_token' => bin2hex(random_bytes(24)),
            'status' => 'active',
            'expires_at' => now()->addDays(10),
        ]);

        // Voucher belonging to another user (must not leak)
        Voucher::create([
            'user_id' => $otherUser->id,
            'benefit_id' => $benefits[2]->id,
            'code' => 'BSB-NOITE-OTH1',
            'qr_token' => bin2hex(random_bytes(24)),
            'status' => 'active',
            'expires_at' => now()->addDays(10),
        ]);

        Sanctum::actingAs($user);

        $response = $this->getJson('/api/v1/vouchers');

        $response
            ->assertStatus(200)
            ->assertJsonCount(2, 'vouchers')
            ->assertJsonPath('vouchers.0.id', $activeVoucher->id)
            ->assertJsonPath('vouchers.0.status', 'active')
            ->assertJsonPath('vouchers.1.status', 'expired')
            ->assertJsonPath('loyalty_summary.active_vouchers_count', 1)
            ->assertJsonPath('loyalty_summary.dates_this_month', 2)
            ->assertJsonPath('loyalty_summary.estimated_savings_brl', 90)
            ->assertJsonMissingPath('vouchers.0.place.pin_code_hash');
    }

    /**
     * Ensure GET /api/v1/collections returns seeded DF collections with curator, ordered places, and active benefit counts.
     */
    public function test_collections_endpoint_returns_seeded_collections_with_ordered_places_and_benefits_count(): void
    {
        $this->seed(DatabaseSeeder::class);

        $response = $this->getJson('/api/v1/collections');

        $response
            ->assertStatus(200)
            ->assertJsonCount(3, 'data')
            ->assertJsonStructure([
                'data' => [
                    '*' => [
                        'id',
                        'title',
                        'subtitle',
                        'cover_image_url',
                        'curator' => ['id', 'display_name', 'bio', 'specialty', 'social_handle'],
                        'places' => [
                            '*' => ['id', 'name', 'slug', 'place_type', 'region_name', 'active_benefit'],
                        ],
                        'places_count',
                        'benefits_count',
                    ],
                ],
            ]);

        $collections = $response->json('data');
        $bistroCollection = collect($collections)->firstWhere('title', 'Os 5 Bistrôs mais Intimistas da Asa Sul');

        $this->assertNotNull($bistroCollection);
        $this->assertSame('Clara Vasconcelos', $bistroCollection['curator']['display_name']);
        $this->assertSame('@clara.sommelierdf', $bistroCollection['curator']['social_handle']);
        $this->assertSame(5, $bistroCollection['places_count']);
        $this->assertSame(5, $bistroCollection['benefits_count']);

        $dbCollection = Collection::query()->where('title', 'Os 5 Bistrôs mais Intimistas da Asa Sul')->firstOrFail();
        $returnedPlaceIds = array_column($bistroCollection['places'], 'id');
        $this->assertSame($dbCollection->places_order, $returnedPlaceIds);
    }
}

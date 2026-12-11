<?php

namespace Tests\Feature;

use App\Models\Benefit;
use App\Models\Beverage;
use App\Models\City;
use App\Models\Collection;
use App\Models\CompanionProfile;
use App\Models\Curator;
use App\Models\Dossier;
use App\Models\Partner;
use App\Models\Place;
use App\Models\Region;
use App\Models\User;
use App\Models\Voucher;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class DatabaseSchemaTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Ensure all 12 domain tables and key columns exist.
     */
    public function test_all_domain_tables_exist_with_expected_columns(): void
    {
        $expectedTables = [
            'cities',
            'regions',
            'places',
            'partners',
            'beverages',
            'users',
            'companion_profiles',
            'dossiers',
            'benefits',
            'curators',
            'vouchers',
            'collections',
        ];

        foreach ($expectedTables as $table) {
            $this->assertTrue(Schema::hasTable($table), "Missing table: {$table}");
        }

        $this->assertTrue(Schema::hasColumns('places', ['id', 'region_id', 'slug', 'place_type', 'ambience_tags', 'dietary_support']));
        $this->assertTrue(Schema::hasColumns('beverages', ['id', 'slug', 'category', 'sensory_profile', 'tasting_ritual', 'partner_place_id']));
        $this->assertTrue(Schema::hasColumns('users', ['id', 'email', 'cpf_hash', 'city_id', 'membership_tier', 'oauth_provider', 'oauth_provider_id']));
    }

    /**
     * Ensure all core Eloquent relationships and casts operate properly.
     */
    public function test_core_eloquent_relationships_and_casts_work(): void
    {
        $city = City::create([
            'name' => 'Brasília',
            'state_uf' => 'DF',
            'is_active' => true,
            'center_lat' => -15.79388900,
            'center_lng' => -47.88277800,
        ]);

        $region = Region::create([
            'city_id' => $city->id,
            'name' => 'Asa Sul',
        ]);

        $restaurant = Place::create([
            'region_id' => $region->id,
            'name' => 'Bistrô Cerrado',
            'slug' => 'bistro-cerrado',
            'place_type' => Place::TYPE_RESTAURANT,
            'cuisine_type' => 'Contemporânea',
            'price_tier' => 3,
            'ambience_tags' => ['meia-luz', 'romantico'],
            'dietary_support' => ['sem-gluten'],
            'latitude' => -15.81234567,
            'longitude' => -47.90123456,
            'rating' => 4.8,
            'is_partner' => true,
        ]);

        $store = Place::create([
            'region_id' => $region->id,
            'name' => 'Adega Planalto',
            'slug' => 'adega-planalto',
            'place_type' => Place::TYPE_BEVERAGE_STORE,
            'cuisine_type' => 'Adega & Destilados',
            'price_tier' => 3,
            'ambience_tags' => ['curadoria-vinhos'],
            'dietary_support' => [],
            'latitude' => -15.81500000,
            'longitude' => -47.90500000,
            'rating' => 4.9,
            'is_partner' => true,
        ]);

        $partner = Partner::create([
            'place_id' => $restaurant->id,
            'pin_code_hash' => Hash::make('1234'),
            'contact_whatsapp' => '5561999990001',
            'active' => true,
        ]);

        $benefit = Benefit::create([
            'partner_id' => $partner->id,
            'title' => '2 Taças de Espumante Brut',
            'rules_text' => 'Válido de terça a quinta mediante reserva.',
            'valid_days' => ['tue', 'wed', 'thu'],
            'active' => true,
        ]);

        $beverage = Beverage::create([
            'name' => 'Garzón Reserva Pinot Noir',
            'slug' => 'garzon-reserva-pinot-noir',
            'category' => 'wine',
            'style_or_grape' => 'Pinot Noir',
            'origin' => 'Maldonado, Uruguai',
            'vintage_or_age' => '2022',
            'abv' => 13.5,
            'ideal_temp' => '15°C',
            'glassware' => 'Taça Borgonha',
            'sensory_profile' => [
                'visual' => 'Rubi translúcido brilhante',
                'aroma' => 'Cereja fresca, framboesa e leve toque terroso',
                'palate' => 'Acidez vibrante com taninos sedosos',
                'finish' => 'Persistência média com notas frutadas',
                'intensity' => 3,
            ],
            'tasting_ritual' => 'Resfriar por 20 minutos e girar suavemente na taça.',
            'pairing_tags' => ['risotto', 'massas-leves'],
            'partner_place_id' => $store->id,
            'purchase_url' => 'https://adega.example.com/garzon-pinot',
        ]);

        $user = User::factory()->create([
            'city_id' => $city->id,
            'cpf_hash' => hash('sha256', '12345678901'),
        ]);

        $companion = CompanionProfile::create([
            'user_id' => $user->id,
            'name' => 'Mariana',
            'relationship_label' => 'Namorada',
            'dietary_restrictions' => ['sem-gluten'],
            'drink_preferences' => ['pinot-noir', 'whisky'],
            'ambience_preferences' => ['luz-de-velas'],
        ]);

        $dossier = Dossier::create([
            'user_id' => $user->id,
            'companion_id' => $companion->id,
            'mode' => 'home',
            'occasion_context' => 'Aniversário de namoro',
            'generated_payload' => ['dossier_title' => 'Noite Italiana'],
        ]);

        $curator = Curator::create([
            'user_id' => $user->id,
            'display_name' => 'Clara Sommelière',
            'bio' => 'Curadora de vinhos e destilados em Brasília.',
            'specialty' => 'Sommelier DF',
            'social_handle' => '@claradf',
            'commission_rate' => 10.00,
        ]);

        $voucher = Voucher::create([
            'user_id' => $user->id,
            'benefit_id' => $benefit->id,
            'curator_id' => $curator->id,
            'code' => 'BSB-NOITE-1001',
            'qr_token' => 'qr-token-unique-1001',
            'status' => 'active',
            'expires_at' => now()->addDays(15),
        ]);

        $collection = Collection::create([
            'curator_id' => $curator->id,
            'city_id' => $city->id,
            'title' => 'Os 5 Bistrôs mais Intimistas da Asa Sul',
            'subtitle' => 'Roteiro curado para noites a dois.',
            'places_order' => [$restaurant->id],
        ]);

        $this->assertTrue($city->regions->contains($region));
        $this->assertTrue($region->places->contains($restaurant));
        $this->assertSame($partner->id, $restaurant->partner->id);
        $this->assertTrue($partner->benefits->contains($benefit));
        $this->assertSame($store->id, $beverage->partnerPlace->id);
        $this->assertTrue($user->companions->contains($companion));
        $this->assertTrue($user->dossiers->contains($dossier));
        $this->assertTrue($user->vouchers->contains($voucher));
        $this->assertTrue($curator->collections->contains($collection));
        $this->assertSame('Rubi translúcido brilhante', $beverage->fresh()->sensory_profile['visual']);
    }

    /**
     * Ensure unique constraints prevent duplicate natural keys.
     */
    public function test_unique_constraints_reject_duplicate_records(): void
    {
        $city = City::create(['name' => 'Brasília', 'state_uf' => 'DF']);
        $region = Region::create(['city_id' => $city->id, 'name' => 'Lago Sul']);

        Place::create([
            'region_id' => $region->id,
            'name' => 'Villa Lago',
            'slug' => 'villa-lago',
            'place_type' => Place::TYPE_RESTAURANT,
            'latitude' => -15.83000000,
            'longitude' => -47.88000000,
        ]);

        $this->expectException(QueryException::class);

        Place::create([
            'region_id' => $region->id,
            'name' => 'Villa Lago Duplicado',
            'slug' => 'villa-lago',
            'place_type' => Place::TYPE_RESTAURANT,
            'latitude' => -15.83000000,
            'longitude' => -47.88000000,
        ]);
    }

    /**
     * Ensure unique constraints also protect beverages, curators, users, and vouchers.
     */
    public function test_unique_constraints_protect_beverages_curators_and_vouchers(): void
    {
        Beverage::create([
            'name' => 'Whisky Single Malt',
            'slug' => 'whisky-single-malt',
            'category' => 'whisky',
            'sensory_profile' => ['visual' => 'Âmbar dourado'],
        ]);

        try {
            Beverage::create([
                'name' => 'Outro Whisky',
                'slug' => 'whisky-single-malt',
                'category' => 'whisky',
                'sensory_profile' => ['visual' => 'Âmbar'],
            ]);
            $this->fail('Expected duplicate beverage slug to fail.');
        } catch (QueryException $exception) {
            $this->assertNotEmpty($exception->getMessage());
        }

        Curator::create([
            'display_name' => 'Curador 1',
            'social_handle' => '@curador_df',
        ]);

        try {
            Curator::create([
                'display_name' => 'Curador 2',
                'social_handle' => '@curador_df',
            ]);
            $this->fail('Expected duplicate curator social_handle to fail.');
        } catch (QueryException $exception) {
            $this->assertNotEmpty($exception->getMessage());
        }

        $user = User::factory()->create([
            'email' => 'host@gustus.local',
            'cpf_hash' => 'hash-cpf-1',
        ]);

        try {
            User::factory()->create([
                'email' => 'other@gustus.local',
                'cpf_hash' => 'hash-cpf-1',
            ]);
            $this->fail('Expected duplicate cpf_hash to fail.');
        } catch (QueryException $exception) {
            $this->assertNotEmpty($exception->getMessage());
        }

        $city = City::create(['name' => 'Brasília', 'state_uf' => 'DF']);
        $region = Region::create(['city_id' => $city->id, 'name' => 'Asa Norte']);
        $place = Place::create([
            'region_id' => $region->id,
            'name' => 'Casa Norte',
            'slug' => 'casa-norte',
            'place_type' => Place::TYPE_RESTAURANT,
            'latitude' => -15.76000000,
            'longitude' => -47.88000000,
        ]);
        $partner = Partner::create([
            'place_id' => $place->id,
            'pin_code_hash' => Hash::make('9999'),
        ]);
        $benefit = Benefit::create([
            'partner_id' => $partner->id,
            'title' => 'Sobremesa cortesia',
        ]);

        Voucher::create([
            'user_id' => $user->id,
            'benefit_id' => $benefit->id,
            'code' => 'BSB-CODE-01',
            'qr_token' => 'qr-token-01',
            'expires_at' => now()->addDays(7),
        ]);

        $this->expectException(QueryException::class);

        Voucher::create([
            'user_id' => $user->id,
            'benefit_id' => $benefit->id,
            'code' => 'BSB-CODE-01',
            'qr_token' => 'qr-token-02',
            'expires_at' => now()->addDays(7),
        ]);
    }
}

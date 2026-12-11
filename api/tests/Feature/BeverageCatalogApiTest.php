<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BeverageCatalogApiTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Ensure GET /api/v1/beverages returns all seeded labels with full sensory profiles and DF partner store.
     */
    public function test_beverages_index_returns_seeded_catalog_with_sensory_profiles(): void
    {
        $this->seed(DatabaseSeeder::class);

        $response = $this->getJson('/api/v1/beverages');

        $response->assertStatus(200);

        $items = $response->json('data');
        $this->assertIsArray($items);
        $this->assertGreaterThanOrEqual(12, count($items));

        $first = $items[0];
        $this->assertArrayHasKey('id', $first);
        $this->assertArrayHasKey('name', $first);
        $this->assertArrayHasKey('slug', $first);
        $this->assertArrayHasKey('category', $first);
        $this->assertArrayHasKey('ideal_temp', $first);
        $this->assertArrayHasKey('glassware', $first);
        $this->assertArrayHasKey('tasting_ritual', $first);
        $this->assertArrayHasKey('pairing_tags', $first);
        $this->assertArrayHasKey('purchase_url', $first);
        $this->assertArrayHasKey('image_url', $first);
        $this->assertNotNull($first['image_url']);
        $this->assertArrayHasKey('bottle_image_url', $first);
        $this->assertArrayHasKey('partner_place', $first);

        $this->assertArrayHasKey('visual', $first['sensory_profile']);
        $this->assertArrayHasKey('aroma', $first['sensory_profile']);
        $this->assertArrayHasKey('palate', $first['sensory_profile']);
        $this->assertArrayHasKey('finish', $first['sensory_profile']);
        $this->assertArrayHasKey('intensity', $first['sensory_profile']);

        $this->assertNotNull($first['partner_place']);
        $this->assertArrayHasKey('region', $first['partner_place']);
        $this->assertArrayHasKey('image_url', $first['partner_place']);
        $this->assertNotNull($first['partner_place']['image_url']);
    }

    /**
     * Ensure category, text search, and pairing_tag filters narrow results accurately.
     */
    public function test_beverages_index_filters_by_category_search_and_pairing_tag(): void
    {
        $this->seed(DatabaseSeeder::class);

        $whiskyResponse = $this->getJson('/api/v1/beverages?category=whisky');
        $whiskyResponse->assertStatus(200);
        $whiskies = $whiskyResponse->json('data');
        $this->assertNotEmpty($whiskies);
        foreach ($whiskies as $item) {
            $this->assertSame('whisky', $item['category']);
        }

        $wineResponse = $this->getJson('/api/v1/beverages?category=wine');
        $wineResponse->assertStatus(200);
        $wines = $wineResponse->json('data');
        $this->assertNotEmpty($wines);
        foreach ($wines as $item) {
            $this->assertSame('wine', $item['category']);
        }

        $searchResponse = $this->getJson('/api/v1/beverages?q=PINOT');
        $searchResponse->assertStatus(200);
        $searchNames = array_column($searchResponse->json('data'), 'slug');
        $this->assertContains('garzon-reserva-pinot-noir', $searchNames);

        $pairingResponse = $this->getJson('/api/v1/beverages?pairing_tag=risotto-cogumelos');
        $pairingResponse->assertStatus(200);
        $pairingSlugs = array_column($pairingResponse->json('data'), 'slug');
        $this->assertContains('garzon-reserva-pinot-noir', $pairingSlugs);
    }

    /**
     * Ensure invalid category filter returns 422 validation error.
     */
    public function test_beverages_index_rejects_unknown_category(): void
    {
        $this->getJson('/api/v1/beverages?category=beer')
            ->assertStatus(422)
            ->assertJsonValidationErrors(['category']);
    }

    /**
     * Ensure GET /api/v1/beverages/{slug} returns complete sensory sheet or 404 when missing.
     */
    public function test_beverage_show_returns_detail_or_404(): void
    {
        $this->seed(DatabaseSeeder::class);

        $response = $this->getJson('/api/v1/beverages/garzon-reserva-pinot-noir');

        $response
            ->assertStatus(200)
            ->assertJsonPath('data.slug', 'garzon-reserva-pinot-noir')
            ->assertJsonPath('data.category', 'wine')
            ->assertJsonPath('data.glassware', 'Taça Borgonha de bojo amplo')
            ->assertJsonPath('data.partner_place.slug', 'adega-emporio-cerrado');

        $this->getJson('/api/v1/beverages/rotulo-inexistente')
            ->assertStatus(404);
    }

    /**
     * Ensure original beverages and drinks can be filtered separately with history, ingredients,
     * offering establishments, and recommended base labels.
     */
    public function test_original_beverages_and_drinks_are_separated_with_rich_metadata(): void
    {
        $this->seed(DatabaseSeeder::class);

        $originalsResponse = $this->getJson('/api/v1/beverages?kind=original&category=whisky');
        $originalsResponse->assertStatus(200);
        $whiskySlugs = array_column($originalsResponse->json('data'), 'slug');

        $this->assertContains('old-parr-12-anos', $whiskySlugs);
        $this->assertContains('buchanans-deluxe-12-anos', $whiskySlugs);
        $this->assertContains('jack-daniels-old-no-7', $whiskySlugs);

        foreach ($originalsResponse->json('data') as $whisky) {
            $this->assertSame('original', $whisky['kind']);
            $this->assertNotEmpty($whisky['history']);
            $this->assertNotEmpty($whisky['sensory_profile']['aroma']);
        }

        $drinksResponse = $this->getJson('/api/v1/beverages?kind=drink');
        $drinksResponse->assertStatus(200);
        $drinks = $drinksResponse->json('data');
        $this->assertNotEmpty($drinks);

        foreach ($drinks as $drink) {
            $this->assertSame('drink', $drink['kind']);
            $this->assertNotEmpty($drink['ingredients']);
            $this->assertNotEmpty($drink['offering_places']);
            $this->assertNotEmpty($drink['recommended_base_beverages']);
        }

        $whiskySourResponse = $this->getJson('/api/v1/beverages/whisky-sour');
        $whiskySourResponse
            ->assertStatus(200)
            ->assertJsonPath('data.kind', 'drink');

        $recommendedSlugs = array_column(
            $whiskySourResponse->json('data.recommended_base_beverages'),
            'slug'
        );
        $this->assertContains('woodford-reserve-double-oaked', $recommendedSlugs);
        $this->assertContains('jack-daniels-old-no-7', $recommendedSlugs);
        $this->assertContains('old-parr-12-anos', $recommendedSlugs);
        $this->assertContains('buchanans-deluxe-12-anos', $recommendedSlugs);

        $this->getJson('/api/v1/beverages?kind=invalid')
            ->assertStatus(422)
            ->assertJsonValidationErrors(['kind']);
    }
}

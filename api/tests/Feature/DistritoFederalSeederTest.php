<?php

namespace Tests\Feature;

use App\Models\Benefit;
use App\Models\Beverage;
use App\Models\City;
use App\Models\Collection;
use App\Models\Curator;
use App\Models\Partner;
use App\Models\Place;
use App\Models\Region;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DistritoFederalSeederTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Ensure DatabaseSeeder populates all expected DF entities, beverages, and collections.
     */
    public function test_database_seeder_populates_required_df_and_beverage_counts(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->assertSame(1, City::query()->where('is_active', true)->where('state_uf', 'DF')->count());
        $this->assertSame(5, Region::query()->count());

        $restaurantCount = Place::query()
            ->where('place_type', Place::TYPE_RESTAURANT)
            ->where('is_partner', true)
            ->count();
        $this->assertGreaterThanOrEqual(15, $restaurantCount);

        $activeRestaurantBenefits = Benefit::query()
            ->where('active', true)
            ->whereHas('partner.place', function ($query): void {
                $query->where('place_type', Place::TYPE_RESTAURANT);
            })
            ->count();
        $this->assertGreaterThanOrEqual(15, $activeRestaurantBenefits);

        $beverageStoreCount = Place::query()
            ->where('place_type', Place::TYPE_BEVERAGE_STORE)
            ->where('is_partner', true)
            ->count();
        $this->assertGreaterThanOrEqual(3, $beverageStoreCount);

        $this->assertGreaterThanOrEqual(12, Beverage::query()->count());

        $categories = Beverage::query()->distinct()->pluck('category')->all();
        $this->assertContains('wine', $categories);
        $this->assertContains('whisky', $categories);
        $this->assertContains('sparkling', $categories);
        $this->assertContains('cocktail', $categories);
        $this->assertContains('spirit', $categories);
        $this->assertContains('non_alcoholic', $categories);

        $beverages = Beverage::query()->get();
        foreach ($beverages as $beverage) {
            $profile = $beverage->sensory_profile;
            $this->assertIsArray($profile);
            $this->assertArrayHasKey('visual', $profile);
            $this->assertArrayHasKey('aroma', $profile);
            $this->assertArrayHasKey('palate', $profile);
            $this->assertArrayHasKey('finish', $profile);
            $this->assertArrayHasKey('intensity', $profile);
            $this->assertNotEmpty($beverage->tasting_ritual);
        }

        $this->assertGreaterThanOrEqual(2, Curator::query()->count());
        $this->assertGreaterThanOrEqual(2, Collection::query()->count());
    }

    /**
     * Ensure running DatabaseSeeder twice consecutively stays strictly idempotent.
     */
    public function test_database_seeder_is_idempotent_across_repeated_runs(): void
    {
        $this->seed(DatabaseSeeder::class);

        $firstCounts = [
            'cities' => City::query()->count(),
            'regions' => Region::query()->count(),
            'places' => Place::query()->count(),
            'partners' => Partner::query()->count(),
            'benefits' => Benefit::query()->count(),
            'beverages' => Beverage::query()->count(),
            'curators' => Curator::query()->count(),
            'collections' => Collection::query()->count(),
        ];

        $this->seed(DatabaseSeeder::class);

        $secondCounts = [
            'cities' => City::query()->count(),
            'regions' => Region::query()->count(),
            'places' => Place::query()->count(),
            'partners' => Partner::query()->count(),
            'benefits' => Benefit::query()->count(),
            'beverages' => Beverage::query()->count(),
            'curators' => Curator::query()->count(),
            'collections' => Collection::query()->count(),
        ];

        $this->assertSame($firstCounts, $secondCounts);
    }
}

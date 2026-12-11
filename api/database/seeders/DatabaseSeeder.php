<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

/**
 * Root database seeder orchestrating DF geography, beverages, and collections.
 */
class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database idempotently.
     */
    public function run(): void
    {
        $this->call([
            DistritoFederalSeeder::class,
            BeverageCatalogSeeder::class,
            CollectionSeeder::class,
        ]);
    }
}

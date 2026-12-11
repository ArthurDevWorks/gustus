<?php

namespace Database\Seeders;

use App\Models\City;
use App\Models\Collection;
use App\Models\Curator;
use App\Models\Place;
use Illuminate\Database\Seeder;

/**
 * Idempotent seeder for local curators and signed city collections.
 */
class CollectionSeeder extends Seeder
{
    /**
     * Seed local DF curators and signed collections referencing curated places.
     */
    public function run(): void
    {
        $city = City::query()
            ->where('state_uf', 'DF')
            ->firstOrFail();

        $placesBySlug = Place::query()
            ->pluck('id', 'slug')
            ->all();

        $clara = Curator::updateOrCreate(
            ['social_handle' => '@clara.sommelierdf'],
            [
                'display_name' => 'Clara Vasconcelos',
                'bio' => 'Sommelière especializada em harmonizações intimistas, vinhos sul-americanos e destilados nobres no DF.',
                'specialty' => 'Sommelier DF',
                'commission_rate' => 12.00,
            ]
        );

        $rafael = Curator::updateOrCreate(
            ['social_handle' => '@rafael.mixologiadf'],
            [
                'display_name' => 'Rafael Moura',
                'bio' => 'Curador de coquetelaria autoral e roteiros gastronômicos à beira do Lago Paranoá.',
                'specialty' => 'Mixologia & Alta Cozinha',
                'commission_rate' => 10.00,
            ]
        );

        $collections = [
            [
                'curator_id' => $clara->id,
                'city_id' => $city->id,
                'title' => 'Os 5 Bistrôs mais Intimistas da Asa Sul',
                'subtitle' => 'Meia-luz, serviço acolhedor e cartas de vinho pensadas para conversas sem pressa.',
                'cover_image_url' => null,
                'places_order' => array_values(array_filter([
                    $placesBySlug['villa-tevere'] ?? null,
                    $placesBySlug['authoral-cozinha'] ?? null,
                    $placesBySlug['canton-bistro-peruano'] ?? null,
                    $placesBySlug['nossa-cozinha-bistro'] ?? null,
                    $placesBySlug['bloco-c-cozinha'] ?? null,
                ])),
            ],
            [
                'curator_id' => $rafael->id,
                'city_id' => $city->id,
                'title' => 'Guia de Drinks Autorais e Pôr do Sol no Lago',
                'subtitle' => 'Roteiro curado para brindar à beira do Lago Paranoá com cortesias exclusivas.',
                'cover_image_url' => null,
                'places_order' => array_values(array_filter([
                    $placesBySlug['soho-pontao'] ?? null,
                    $placesBySlug['sante-lago'] ?? null,
                    $placesBySlug['oliver-brasilia'] ?? null,
                    $placesBySlug['taypa-sabores-del-peru'] ?? null,
                ])),
            ],
            [
                'curator_id' => $clara->id,
                'city_id' => $city->id,
                'title' => 'Degustação em Casa: Adegas & Single Malts do DF',
                'subtitle' => 'As melhores lojas parceiras da capital para montar sua noite autoral em casa.',
                'cover_image_url' => null,
                'places_order' => array_values(array_filter([
                    $placesBySlug['adega-emporio-cerrado'] ?? null,
                    $placesBySlug['casa-do-malte-brasilia'] ?? null,
                    $placesBySlug['cave-planalto-selecoes'] ?? null,
                ])),
            ],
        ];

        foreach ($collections as $collection) {
            Collection::updateOrCreate(
                [
                    'curator_id' => $collection['curator_id'],
                    'title' => $collection['title'],
                ],
                $collection
            );
        }
    }
}

<?php

namespace App\Http\Resources\Api\V1;

use App\Models\Beverage;
use App\Models\Place;
use App\Models\Region;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Collection;

/**
 * Serializes an original beverage or curated drink with sensory profile, history, ingredients,
 * offering establishments, and recommended base labels.
 */
class BeverageResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $partnerPlace = $this->whenLoaded('partnerPlace');
        $partnerPayload = $partnerPlace instanceof Place
            ? $this->formatPlaceSummary($partnerPlace)
            : null;

        $offeringPlacesPayload = [];
        if ($this->relationLoaded('offeringPlaces') && $this->offeringPlaces instanceof Collection) {
            $offeringPlacesPayload = $this->offeringPlaces
                ->map(fn (Place $place): array => $this->formatPlaceSummary($place))
                ->values()
                ->all();
        }

        $recommendedBasesPayload = [];
        if ($this->relationLoaded('recommendedBaseBeverages') && $this->recommendedBaseBeverages instanceof Collection) {
            $recommendedBasesPayload = $this->recommendedBaseBeverages
                ->map(fn (Beverage $base): array => [
                    'id' => $base->id,
                    'name' => $base->name,
                    'slug' => $base->slug,
                    'category' => $base->category,
                    'style_or_grape' => $base->style_or_grape,
                    'origin' => $base->origin,
                    'vintage_or_age' => $base->vintage_or_age,
                    'image_url' => $base->image_url,
                    'note' => $base->pivot?->note,
                ])
                ->values()
                ->all();
        }

        $usedInDrinksPayload = [];
        if ($this->relationLoaded('usedInDrinks') && $this->usedInDrinks instanceof Collection) {
            $usedInDrinksPayload = $this->usedInDrinks
                ->map(fn (Beverage $drink): array => [
                    'id' => $drink->id,
                    'name' => $drink->name,
                    'slug' => $drink->slug,
                    'style_or_grape' => $drink->style_or_grape,
                    'image_url' => $drink->image_url,
                    'note' => $drink->pivot?->note,
                ])
                ->values()
                ->all();
        }

        $sensory = is_array($this->sensory_profile) ? $this->sensory_profile : [];
        $ingredients = is_array($this->ingredients) ? array_values($this->ingredients) : [];

        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'category' => $this->category,
            'kind' => $this->kind ?? Beverage::KIND_ORIGINAL,
            'style_or_grape' => $this->style_or_grape,
            'origin' => $this->origin,
            'vintage_or_age' => $this->vintage_or_age,
            'abv' => $this->abv !== null ? (float) $this->abv : null,
            'ideal_temp' => $this->ideal_temp,
            'glassware' => $this->glassware,
            'sensory_profile' => [
                'visual' => $sensory['visual'] ?? '',
                'aroma' => $sensory['aroma'] ?? '',
                'palate' => $sensory['palate'] ?? '',
                'finish' => $sensory['finish'] ?? '',
                'intensity' => isset($sensory['intensity']) ? (int) $sensory['intensity'] : 3,
            ],
            'tasting_ritual' => $this->tasting_ritual,
            'history' => $this->history,
            'ingredients' => $ingredients,
            'pairing_tags' => $this->pairing_tags ?? [],
            'purchase_url' => $this->purchase_url,
            'image_url' => $this->image_url,
            'bottle_image_url' => $this->bottle_image_url,
            'partner_place' => $partnerPayload,
            'offering_places' => $offeringPlacesPayload,
            'recommended_base_beverages' => $recommendedBasesPayload,
            'used_in_drinks' => $usedInDrinksPayload,
        ];
    }

    /**
     * Format a Place model summary including optional loaded region.
     *
     * @return array<string, mixed>
     */
    private function formatPlaceSummary(Place $place): array
    {
        $regionPayload = null;
        $region = $place->relationLoaded('region') ? $place->region : null;

        if ($region instanceof Region) {
            $regionPayload = [
                'id' => $region->id,
                'name' => $region->name,
            ];
        }

        return [
            'id' => $place->id,
            'name' => $place->name,
            'slug' => $place->slug,
            'cuisine_type' => $place->cuisine_type,
            'address' => $place->address,
            'image_url' => $place->image_url,
            'region' => $regionPayload,
        ];
    }
}

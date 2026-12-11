<?php

namespace App\Http\Resources\Api\V1;

use App\Models\Benefit;
use App\Models\Curator;
use App\Models\Place;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Collection as SupportCollection;

/**
 * Serializes a signed city collection with curator metadata, ordered places, and courtesy count.
 */
class CollectionResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var SupportCollection<int, Place> $resolvedPlaces */
        $resolvedPlaces = $this->getAttribute('resolved_places') instanceof SupportCollection
            ? $this->getAttribute('resolved_places')
            : collect();

        $formattedPlaces = [];
        $benefitsCount = 0;

        foreach ($resolvedPlaces as $place) {
            $activeBenefit = $this->resolveActiveBenefit($place);

            if ($activeBenefit !== null) {
                $benefitsCount++;
            }

            $formattedPlaces[] = [
                'id' => $place->id,
                'name' => $place->name,
                'slug' => $place->slug,
                'place_type' => $place->place_type,
                'cuisine_type' => $place->cuisine_type,
                'region_name' => $place->region?->name ?? '',
                'address' => $place->address,
                'rating' => $place->rating !== null ? round((float) $place->rating, 1) : null,
                'image_url' => $place->image_url,
                'active_benefit' => $activeBenefit,
            ];
        }

        $curator = $this->whenLoaded('curator');
        $curatorPayload = null;

        if ($curator instanceof Curator) {
            $curatorPayload = [
                'id' => $curator->id,
                'display_name' => $curator->display_name,
                'bio' => $curator->bio,
                'specialty' => $curator->specialty,
                'social_handle' => $curator->social_handle,
            ];
        }

        return [
            'id' => $this->id,
            'title' => $this->title,
            'subtitle' => $this->subtitle,
            'cover_image_url' => $this->cover_image_url,
            'curator' => $curatorPayload,
            'places' => $formattedPlaces,
            'places_count' => count($formattedPlaces),
            'benefits_count' => $benefitsCount,
        ];
    }

    /**
     * Extract the first active courtesy benefit from an active partner venue.
     *
     * @return array{id: string, title: string}|null
     */
    private function resolveActiveBenefit(Place $place): ?array
    {
        $partner = $place->partner;

        if ($partner === null || $partner->active !== true) {
            return null;
        }

        $benefit = $partner->benefits
            ->first(static fn (Benefit $item): bool => $item->active === true);

        if (! $benefit instanceof Benefit) {
            return null;
        }

        return [
            'id' => $benefit->id,
            'title' => $benefit->title,
        ];
    }
}

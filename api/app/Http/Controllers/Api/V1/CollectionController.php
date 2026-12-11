<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\CollectionResource;
use App\Models\City;
use App\Models\Collection;
use App\Models\Place;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Exposes signed city collections authored by local curators for the active city.
 */
class CollectionController extends Controller
{
    /**
     * List signed collections for the user's or default active city with ordered places.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $city = $this->resolveActiveCity($request);

        if (! $city instanceof City) {
            return CollectionResource::collection(collect());
        }

        $collections = Collection::query()
            ->where('city_id', $city->id)
            ->with('curator')
            ->orderBy('created_at')
            ->orderBy('id')
            ->get();

        $placeIds = $collections
            ->pluck('places_order')
            ->flatten()
            ->filter()
            ->unique()
            ->values()
            ->all();

        $placesById = Place::query()
            ->whereIn('id', $placeIds)
            ->with([
                'region',
                'partner' => static function ($query): void {
                    $query->where('active', true)
                        ->with([
                            'benefits' => static function ($benefitQuery): void {
                                $benefitQuery->where('active', true)->orderBy('id');
                            },
                        ]);
                },
            ])
            ->get()
            ->keyBy('id');

        foreach ($collections as $collection) {
            $orderedIds = is_array($collection->places_order) ? $collection->places_order : [];
            $orderedPlaces = collect($orderedIds)
                ->map(static fn (mixed $placeId): ?Place => $placesById->get((string) $placeId))
                ->filter(static fn (?Place $place): bool => $place instanceof Place)
                ->values();

            $collection->setAttribute('resolved_places', $orderedPlaces);
        }

        return CollectionResource::collection($collections);
    }

    /**
     * Resolve the active city from the authenticated user or active city catalog (RNF-06).
     */
    private function resolveActiveCity(Request $request): ?City
    {
        $user = $request->user('sanctum');

        if ($user?->city_id !== null) {
            $userCity = City::query()->find($user->city_id);

            if ($userCity instanceof City) {
                return $userCity;
            }
        }

        return City::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->first();
    }
}

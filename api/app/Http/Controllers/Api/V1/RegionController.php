<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\City;
use App\Models\Region;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Exposes active geographic regions for the current city without hardcoding city names.
 */
class RegionController extends Controller
{
    /**
     * List active regions belonging to the user's city or default active city.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user('sanctum');
        $city = null;

        if ($user?->city_id !== null) {
            $city = City::query()->find($user->city_id);
        }

        if (! $city instanceof City) {
            $city = City::query()
                ->where('is_active', true)
                ->orderBy('id')
                ->first();
        }

        if (! $city instanceof City) {
            return response()->json(['data' => []]);
        }

        $regions = $city->regions()
            ->orderBy('id')
            ->get()
            ->map(static fn (Region $region): array => [
                'id' => $region->id,
                'city_id' => $region->city_id,
                'name' => $region->name,
                'city_name' => $city->name,
                'state_uf' => $city->state_uf,
            ])
            ->values();

        return response()->json(['data' => $regions]);
    }
}

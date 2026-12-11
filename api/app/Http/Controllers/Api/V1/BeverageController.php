<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\BeverageResource;
use App\Models\Beverage;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

/**
 * Exposes public endpoints for original beverages and signature drinks.
 */
class BeverageController extends Controller
{
    public const VALID_CATEGORIES = [
        'wine',
        'whisky',
        'sparkling',
        'cocktail',
        'spirit',
        'non_alcoholic',
    ];

    public const VALID_KINDS = [
        Beverage::KIND_ORIGINAL,
        Beverage::KIND_DRINK,
    ];

    /**
     * List curated beverages with optional kind, category, text search, and pairing tag filters.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $validated = $request->validate([
            'kind' => ['nullable', 'string', Rule::in(self::VALID_KINDS)],
            'category' => ['nullable', 'string', Rule::in(self::VALID_CATEGORIES)],
            'q' => ['nullable', 'string', 'max:120'],
            'pairing_tag' => ['nullable', 'string', 'max:60'],
        ]);

        $query = Beverage::query()->with([
            'partnerPlace.region',
            'offeringPlaces.region',
            'recommendedBaseBeverages',
            'usedInDrinks',
        ]);

        if (! empty($validated['kind'])) {
            $query->where('kind', $validated['kind']);
        }

        if (! empty($validated['category'])) {
            $query->where('category', $validated['category']);
        }

        if (! empty($validated['q'])) {
            $search = trim((string) $validated['q']);

            if ($search !== '') {
                $needle = '%'.mb_strtolower($search, 'UTF-8').'%';

                $query->where(function (Builder $subQuery) use ($needle): void {
                    $subQuery
                        ->whereRaw('LOWER(name) LIKE ?', [$needle])
                        ->orWhereRaw("LOWER(COALESCE(style_or_grape, '')) LIKE ?", [$needle])
                        ->orWhereRaw("LOWER(COALESCE(origin, '')) LIKE ?", [$needle])
                        ->orWhereRaw("LOWER(COALESCE(tasting_ritual, '')) LIKE ?", [$needle])
                        ->orWhereRaw("LOWER(COALESCE(history, '')) LIKE ?", [$needle]);
                });
            }
        }

        if (! empty($validated['pairing_tag'])) {
            $pairingTag = trim((string) $validated['pairing_tag']);

            if ($pairingTag !== '') {
                $query->whereJsonContains('pairing_tags', $pairingTag);
            }
        }

        $beverages = $query
            ->orderBy('kind')
            ->orderBy('category')
            ->orderBy('name')
            ->get();

        return BeverageResource::collection($beverages);
    }

    /**
     * Display the complete sensory sheet, history, ingredients, offering places, and recommended bases by slug.
     */
    public function show(string $slug): BeverageResource
    {
        $beverage = Beverage::query()
            ->with([
                'partnerPlace.region',
                'offeringPlaces.region',
                'recommendedBaseBeverages',
                'usedInDrinks',
            ])
            ->where('slug', $slug)
            ->firstOrFail();

        return new BeverageResource($beverage);
    }
}

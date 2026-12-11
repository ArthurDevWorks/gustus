<?php

namespace App\Services\Dossier;

use App\Models\Benefit;
use App\Models\Beverage;
use App\Models\City;
use App\Models\CompanionProfile;
use App\Models\Partner;
use App\Models\Place;
use App\Models\Region;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Curates and ranks DF partner restaurants for Modo Sair with strict dietary filtering and Haversine distance.
 */
class OutingDossierService
{
    private const EARTH_RADIUS_KM = 6371.0;

    private const NON_ALCOHOLIC_TOKENS = [
        'sem-alcool',
        'zero-alcool',
        'non-alcoholic',
        'sem-alcohol',
    ];

    private readonly LlmOutingDossierClient $llmClient;

    public function __construct(?LlmOutingDossierClient $llmClient = null)
    {
        $this->llmClient = $llmClient ?? new LlmOutingDossierClient;
    }

    /**
     * Generate a ranked Modo Sair dossier payload (#1 primary + up to 2 alternatives).
     *
     * @param  CompanionProfile|Collection<int, CompanionProfile>|array<int, CompanionProfile>|null  $companions
     * @return array<string, mixed>
     */
    public function generate(
        CompanionProfile|Collection|array|null $companions,
        ?string $occasionContext,
        ?int $regionId = null,
        ?float $latitude = null,
        ?float $longitude = null,
        ?User $user = null
    ): array {
        $ctx = CompanionContext::from($companions);
        $city = $this->resolveTargetCity($user, $regionId);
        $originCoords = $this->resolveOriginCoordinates($city, $latitude, $longitude);

        $candidates = $this->loadEligiblePartners($city);

        if ($candidates->isEmpty()) {
            throw new RuntimeException('Nenhum restaurante parceiro ativo disponível para a cidade selecionada.');
        }

        $rawRestrictions = $ctx->dietaryRestrictions();
        $dietaryState = $this->extractDietaryState($rawRestrictions, $ctx->drinkPreferences(), $occasionContext);

        $dietaryFiltered = $this->filterByCriticalDietaryRestrictions(
            $candidates,
            $dietaryState['required_food_tags']
        );

        if ($dietaryFiltered->isEmpty()) {
            throw new RuntimeException('Nenhum restaurante parceiro compatível com todas as restrições alimentares críticas.');
        }

        $scoredPool = $this->scoreCandidates(
            $dietaryFiltered,
            $ctx,
            $occasionContext,
            $regionId,
            $originCoords['lat'],
            $originCoords['lng']
        );

        $selected = $this->selectTopThreeWithOrderedRelaxation($scoredPool, $regionId);

        $llmCurated = null;
        if ($this->llmClient !== null && trim((string) config('services.llm.api_key', '')) !== '') {
            $llmPool = $regionId !== null
                ? $scoredPool->filter(static fn (array $entry): bool => $entry['region_match'])->values()
                : $scoredPool;

            if ($llmPool->isEmpty()) {
                $llmPool = $scoredPool;
            }

            $llmCurated = $this->llmClient->curate(
                $llmPool,
                $ctx,
                $occasionContext,
                $dietaryState['requires_non_alcoholic']
            );
        }

        if ($llmCurated !== null) {
            $poolBySlug = $scoredPool->keyBy(static fn (array $entry): string => (string) $entry['place']->slug);
            $primaryEntry = $poolBySlug->get($llmCurated['primary_slug']) ?? $selected->first();

            $alternativeEntries = collect();
            foreach ($llmCurated['alternative_slugs'] as $altSlug) {
                $matched = $poolBySlug->get($altSlug);
                if ($matched !== null && $primaryEntry !== null && $matched['place']->id !== $primaryEntry['place']->id) {
                    $alternativeEntries->push($matched);
                }
            }

            if ($alternativeEntries->count() < 2 && $primaryEntry !== null) {
                foreach ($selected as $fallbackEntry) {
                    if (
                        $fallbackEntry['place']->id !== $primaryEntry['place']->id
                        && ! $alternativeEntries->contains(static fn (array $e): bool => $e['place']->id === $fallbackEntry['place']->id)
                    ) {
                        $alternativeEntries->push($fallbackEntry);
                    }
                    if ($alternativeEntries->count() >= 2) {
                        break;
                    }
                }
            }
        } else {
            $primaryEntry = $selected->first();
            $alternativeEntries = $selected->slice(1, 2)->values();
        }

        if ($primaryEntry === null) {
            throw new RuntimeException('Não foi possível selecionar um restaurante parceiro.');
        }

        $generationSource = $llmCurated !== null ? 'llm' : 'deterministic_fallback';

        return [
            'city_name' => $city->name,
            'state_uf' => $city->state_uf,
            'applied_dietary_filters' => $dietaryState['applied_labels'],
            'occasion_headline' => $llmCurated['occasion_headline'] ?? $this->buildOccasionHeadline($ctx, $occasionContext),
            'generation_source' => $generationSource,
            'primary' => $this->formatPrimaryPlace(
                $primaryEntry,
                $ctx,
                $occasionContext,
                $dietaryState['requires_non_alcoholic'],
                $llmCurated
            ),
            'alternatives' => $alternativeEntries
                ->values()
                ->map(fn (array $entry, int $index): array => $this->formatAlternativePlace(
                    $entry,
                    $index + 2,
                    $ctx,
                    $occasionContext,
                    $llmCurated['alternative_reasons'][(string) $entry['place']->slug] ?? null
                ))
                ->all(),
        ];
    }

    /**
     * Resolve the target city from the user profile, optional region, or active city fallback (RNF-06).
     */
    private function resolveTargetCity(?User $user, ?int $regionId): City
    {
        if ($user?->city_id !== null) {
            $userCity = City::query()->find($user->city_id);

            if ($userCity instanceof City) {
                return $userCity;
            }
        }

        if ($regionId !== null) {
            $region = Region::query()->with('city')->find($regionId);

            if ($region?->city instanceof City) {
                return $region->city;
            }
        }

        $activeCity = City::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->first();

        if ($activeCity instanceof City) {
            return $activeCity;
        }

        $fallbackCity = City::query()->orderBy('id')->first();

        if ($fallbackCity instanceof City) {
            return $fallbackCity;
        }

        throw new RuntimeException('Nenhuma cidade configurada no catálogo.');
    }

    /**
     * Resolve origin coordinates from request GPS coordinates or city center fallback.
     *
     * @return array{lat: float, lng: float}
     */
    private function resolveOriginCoordinates(City $city, ?float $latitude, ?float $longitude): array
    {
        if ($latitude !== null && $longitude !== null) {
            return ['lat' => $latitude, 'lng' => $longitude];
        }

        return [
            'lat' => (float) ($city->center_lat ?? 0.0),
            'lng' => (float) ($city->center_lng ?? 0.0),
        ];
    }

    /**
     * Load all active partner restaurants with active courtesy benefits inside the target city.
     *
     * @return Collection<int, Place>
     */
    private function loadEligiblePartners(City $city): Collection
    {
        return Place::query()
            ->where('place_type', Place::TYPE_RESTAURANT)
            ->where('is_partner', true)
            ->whereHas('region', static function ($query) use ($city): void {
                $query->where('city_id', $city->id);
            })
            ->whereHas('partner', static function ($query): void {
                $query->where('active', true)
                    ->whereHas('benefits', static function ($benefitQuery): void {
                        $benefitQuery->where('active', true);
                    });
            })
            ->with([
                'region.city',
                'offeredBeverages',
                'partner' => static function ($query): void {
                    $query->where('active', true)
                        ->with([
                            'benefits' => static function ($benefitQuery): void {
                                $benefitQuery->where('active', true)->orderBy('id');
                            },
                        ]);
                },
            ])
            ->get();
    }

    /**
     * Normalize companion dietary restrictions and detect non-alcoholic requirements.
     *
     * @param  array<int, string>  $restrictions
     * @param  array<int, string>  $drinkPreferences
     * @return array{
     *     required_food_tags: list<string>,
     *     applied_labels: list<string>,
     *     requires_non_alcoholic: bool
     * }
     */
    private function extractDietaryState(
        array $restrictions,
        array $drinkPreferences,
        ?string $occasionContext
    ): array {
        $aliasMap = [
            'sem-gluten' => 'sem-gluten',
            'gluten-free' => 'sem-gluten',
            'sem-lactose' => 'sem-lactose',
            'lactose-free' => 'sem-lactose',
            'vegetariano' => 'vegetariano',
            'vegetarian' => 'vegetariano',
            'vegano' => 'vegano',
            'vegan' => 'vegano',
            'sem-frutos-do-mar' => 'sem-frutos-do-mar',
            'sem-frutos-mar' => 'sem-frutos-do-mar',
        ];

        $requiredFoodTags = [];
        $appliedLabels = [];
        $requiresNonAlcoholic = false;

        foreach ($restrictions as $rawLabel) {
            $trimmed = trim($rawLabel);

            if ($trimmed === '') {
                continue;
            }

            if (! in_array($trimmed, $appliedLabels, true)) {
                $appliedLabels[] = $trimmed;
            }

            $slug = Str::slug($trimmed);

            if (in_array($slug, self::NON_ALCOHOLIC_TOKENS, true)) {
                $requiresNonAlcoholic = true;

                continue;
            }

            $normalizedTag = $aliasMap[$slug] ?? $slug;

            if (! in_array($normalizedTag, $requiredFoodTags, true)) {
                $requiredFoodTags[] = $normalizedTag;
            }
        }

        foreach ($drinkPreferences as $drink) {
            if (in_array(Str::slug($drink), self::NON_ALCOHOLIC_TOKENS, true)) {
                $requiresNonAlcoholic = true;
            }
        }

        $contextSlug = Str::slug((string) ($occasionContext ?? ''));

        if (str_contains($contextSlug, 'sem-alcool') || str_contains($contextSlug, 'zero-alcool')) {
            $requiresNonAlcoholic = true;
        }

        return [
            'required_food_tags' => $requiredFoodTags,
            'applied_labels' => $appliedLabels,
            'requires_non_alcoholic' => $requiresNonAlcoholic,
        ];
    }

    /**
     * Strictly filter restaurants so every returned venue satisfies all critical food restrictions.
     *
     * @param  Collection<int, Place>  $candidates
     * @param  list<string>  $requiredFoodTags
     * @return Collection<int, Place>
     */
    private function filterByCriticalDietaryRestrictions(
        Collection $candidates,
        array $requiredFoodTags
    ): Collection {
        if ($requiredFoodTags === []) {
            return $candidates;
        }

        return $candidates->filter(function (Place $place) use ($requiredFoodTags): bool {
            $supportedTags = array_map(
                static fn (string $tag): string => Str::slug($tag),
                $place->dietary_support ?? []
            );

            foreach ($requiredFoodTags as $requiredTag) {
                $hasDirectSupport = in_array($requiredTag, $supportedTags, true);
                $veganSatisfiesVegetarian = $requiredTag === 'vegetariano'
                    && in_array('vegano', $supportedTags, true);

                if (! $hasDirectSupport && ! $veganSatisfiesVegetarian) {
                    return false;
                }
            }

            return true;
        })->values();
    }

    /**
     * Score every dietary-eligible partner using region, ambience, context keywords, rating, and distance.
     *
     * @param  Collection<int, Place>  $places
     * @return Collection<int, array{
     *     place: Place,
     *     score: float,
     *     distance_km: float,
     *     drive_minutes: int,
     *     region_match: bool,
     *     ambience_hits: int
     * }>
     */
    private function scoreCandidates(
        Collection $places,
        CompanionContext $ctx,
        ?string $occasionContext,
        ?int $regionId,
        float $originLat,
        float $originLng
    ): Collection {
        $ambienceTokens = $this->resolveAmbienceTokens($ctx->ambiencePreferences());
        $contextKeywords = $this->resolveContextKeywords($occasionContext);
        $drinkTokens = $this->resolveDrinkAffinityTokens($ctx->drinkPreferences());
        $foodTokens = $this->resolveFoodAffinityTokens(
            $ctx->foodPreferences(),
            $ctx->tasteNotes()
        );

        return $places->map(function (Place $place) use (
            $regionId,
            $originLat,
            $originLng,
            $ambienceTokens,
            $contextKeywords,
            $drinkTokens,
            $foodTokens
        ): array {
            $placeLat = (float) ($place->latitude ?? $originLat);
            $placeLng = (float) ($place->longitude ?? $originLng);
            $distanceKm = $this->calculateHaversineKm($originLat, $originLng, $placeLat, $placeLng);
            $driveMinutes = max(4, (int) round($distanceKm * 2.0 + 2));

            $placeTags = array_map(
                static fn (string $tag): string => Str::slug($tag),
                $place->ambience_tags ?? []
            );
            $placeHaystack = Str::slug(
                implode(' ', [
                    $place->name,
                    $place->cuisine_type ?? '',
                    $place->description ?? '',
                    $place->region?->name ?? '',
                    implode(' ', $placeTags),
                ])
            );

            $regionMatch = $regionId !== null && $place->region_id === $regionId;
            $ambienceHits = 0;

            foreach ($ambienceTokens as $token) {
                if (in_array($token, $placeTags, true) || str_contains($placeHaystack, $token)) {
                    $ambienceHits++;
                }
            }

            $contextHits = 0;

            foreach ($contextKeywords as $keyword) {
                if (str_contains($placeHaystack, $keyword)) {
                    $contextHits++;
                }
            }

            $drinkHits = 0;

            foreach ($drinkTokens as $token) {
                if (str_contains($placeHaystack, $token)) {
                    $drinkHits++;
                }
            }

            $foodHits = 0;

            foreach ($foodTokens as $token) {
                if (str_contains($placeHaystack, $token)) {
                    $foodHits++;
                }
            }

            $ratingScore = ((float) ($place->rating ?? 4.5)) * 5.0;
            $proximityBonus = max(0.0, 10.0 - ($distanceKm * 0.5));

            $score = $ratingScore
                + $proximityBonus
                + ($regionMatch ? 50.0 : 0.0)
                + ($ambienceHits * 12.0)
                + ($contextHits * 8.0)
                + ($foodHits * 8.0)
                + ($drinkHits * 6.0);

            return [
                'place' => $place,
                'score' => round($score, 2),
                'distance_km' => $distanceKm,
                'drive_minutes' => $driveMinutes,
                'region_match' => $regionMatch,
                'ambience_hits' => $ambienceHits + $contextHits,
            ];
        })->sort(function (array $a, array $b): int {
            $scoreCmp = $b['score'] <=> $a['score'];

            if ($scoreCmp !== 0) {
                return $scoreCmp;
            }

            $ratingCmp = ((float) ($b['place']->rating ?? 0)) <=> ((float) ($a['place']->rating ?? 0));

            if ($ratingCmp !== 0) {
                return $ratingCmp;
            }

            $distanceCmp = $a['distance_km'] <=> $b['distance_km'];

            if ($distanceCmp !== 0) {
                return $distanceCmp;
            }

            return strcmp((string) $a['place']->slug, (string) $b['place']->slug);
        })->values();
    }

    /**
     * Select up to 3 distinct restaurants using ordered relaxation on region/ambience only.
     *
     * @param  Collection<int, array<string, mixed>>  $scoredPool
     * @return Collection<int, array<string, mixed>>
     */
    private function selectTopThreeWithOrderedRelaxation(Collection $scoredPool, ?int $regionId): Collection
    {
        if ($scoredPool->count() <= 3) {
            return $scoredPool;
        }

        if ($regionId === null) {
            $strictAmbience = $scoredPool->filter(static fn (array $entry): bool => $entry['ambience_hits'] > 0);

            if ($strictAmbience->count() >= 3) {
                return $strictAmbience->take(3)->values();
            }

            return $scoredPool->take(3)->values();
        }

        $tierOne = $scoredPool->filter(
            static fn (array $entry): bool => $entry['region_match'] && $entry['ambience_hits'] > 0
        );
        $tierTwo = $scoredPool->filter(
            static fn (array $entry): bool => $entry['region_match'] && $entry['ambience_hits'] === 0
        );
        $tierThree = $scoredPool->filter(
            static fn (array $entry): bool => ! $entry['region_match'] && $entry['ambience_hits'] > 0
        );
        $tierFour = $scoredPool->filter(
            static fn (array $entry): bool => ! $entry['region_match'] && $entry['ambience_hits'] === 0
        );

        return $tierOne
            ->concat($tierTwo)
            ->concat($tierThree)
            ->concat($tierFour)
            ->take(3)
            ->values();
    }

    /**
     * Calculate great-circle distance in kilometers using the Haversine formula.
     */
    private function calculateHaversineKm(float $latA, float $lngA, float $latB, float $lngB): float
    {
        $latDelta = deg2rad($latB - $latA);
        $lngDelta = deg2rad($lngB - $lngA);

        $a = (sin($latDelta / 2) ** 2)
            + cos(deg2rad($latA)) * cos(deg2rad($latB)) * (sin($lngDelta / 2) ** 2);

        $c = 2 * atan2(sqrt($a), sqrt(max(0.0, 1.0 - $a)));

        return round(self::EARTH_RADIUS_KM * $c, 1);
    }

    /**
     * Expand companion ambience preferences into normalized tag tokens.
     *
     * @param  array<int, string>  $ambiencePreferences
     * @return list<string>
     */
    private function resolveAmbienceTokens(array $ambiencePreferences): array
    {
        $tokens = [];

        foreach ($ambiencePreferences as $preference) {
            $slug = Str::slug($preference);

            if ($slug === '') {
                continue;
            }

            $tokens[] = $slug;

            if (str_contains($slug, 'velas') || str_contains($slug, 'meia-luz') || str_contains($slug, 'romantico')) {
                $tokens[] = 'meia-luz';
                $tokens[] = 'luz-de-velas';
                $tokens[] = 'intimista';
                $tokens[] = 'romantico';
            }

            if (str_contains($slug, 'calmo')) {
                $tokens[] = 'calmo';
                $tokens[] = 'intimista';
            }

            if (str_contains($slug, 'animado') || str_contains($slug, 'danca')) {
                $tokens[] = 'celebracao';
                $tokens[] = 'coquetelaria-autoral';
                $tokens[] = 'por-do-sol';
            }

            if (str_contains($slug, 'descontraido')) {
                $tokens[] = 'descontraido';
                $tokens[] = 'varanda';
                $tokens[] = 'por-do-sol';
            }

            if (str_contains($slug, 'lago')) {
                $tokens[] = 'vista-lago';
                $tokens[] = 'por-do-sol';
            }

            if (str_contains($slug, 'jardim') || str_contains($slug, 'ar-livre')) {
                $tokens[] = 'jardim-secreto';
                $tokens[] = 'varanda';
                $tokens[] = 'vista-lago';
            }
        }

        return array_values(array_unique($tokens));
    }

    /**
     * Extract relevant culinary and atmosphere keywords from the free-text occasion context.
     *
     * @return list<string>
     */
    private function resolveContextKeywords(?string $occasionContext): array
    {
        $slug = Str::slug((string) ($occasionContext ?? ''));

        if ($slug === '') {
            return [];
        }

        $knownKeywords = [
            'calmo',
            'intimista',
            'romantico',
            'celebracao',
            'aniversario',
            'lago',
            'vista',
            'jardim',
            'varanda',
            'velas',
            'meia-luz',
            'vinho',
            'adega',
            'whisky',
            'whiskey',
            'bourbon',
            'scotch',
            'malt',
            'pub',
            'speakeasy',
            'jazz',
            'blues',
            'country',
            'petisco',
            'petiscos',
            'cowboy',
            'drink',
            'drinks',
            'coquetel',
            'italiana',
            'peruana',
            'japonesa',
            'bistro',
            'carnes',
        ];

        $matched = [];

        foreach ($knownKeywords as $keyword) {
            if (str_contains($slug, $keyword)) {
                $matched[] = $keyword;
            }
        }

        if (str_contains($slug, 'whisky') || str_contains($slug, 'whiskey') || str_contains($slug, 'bourbon')) {
            $matched[] = 'whisky-bar';
            $matched[] = 'single-malt';
            $matched[] = 'pub';
        }

        if (str_contains($slug, 'pub') || str_contains($slug, 'jazz') || str_contains($slug, 'blues') || str_contains($slug, 'country')) {
            $matched[] = 'pub';
            $matched[] = 'whisky-bar';
            $matched[] = 'musica-controlada';
        }

        if (str_contains($slug, 'musica-controlada') || str_contains($slug, 'sem-som-alto')) {
            $matched[] = 'musica-controlada';
            $matched[] = 'calmo';
        }

        if (str_contains($slug, 'anivers')) {
            $matched[] = 'celebracao';
            $matched[] = 'romantico';
        }

        if (str_contains($slug, 'descompress')) {
            $matched[] = 'calmo';
            $matched[] = 'intimista';
        }

        return array_values(array_unique($matched));
    }

    /**
     * Map companion drink preferences to venue tags and cuisine clues.
     *
     * @param  array<int, string>  $drinkPreferences
     * @return list<string>
     */
    private function resolveDrinkAffinityTokens(array $drinkPreferences): array
    {
        $tokens = [];

        foreach ($drinkPreferences as $drink) {
            $slug = Str::slug($drink);

            if (str_contains($slug, 'whisky') || str_contains($slug, 'malt')) {
                $tokens[] = 'single-malts';
                $tokens[] = 'carnes';
                $tokens[] = 'adega-autoral';
            } elseif (str_contains($slug, 'drink') || str_contains($slug, 'coquetel')) {
                $tokens[] = 'coquetelaria-autoral';
                $tokens[] = 'pisco';
            } elseif (str_contains($slug, 'cerveja')) {
                $tokens[] = 'cerveja';
                $tokens[] = 'chopp';
                $tokens[] = 'descontraido';
                $tokens[] = 'varanda';
            } elseif (str_contains($slug, 'vinho') || str_contains($slug, 'pinot') || str_contains($slug, 'espumante')) {
                $tokens[] = 'adega-autoral';
                $tokens[] = 'vinhos';
                $tokens[] = 'italiana';
            }
        }

        return array_values(array_unique($tokens));
    }

    /**
     * Map companion favorite foods and open-ended taste notes to venue cuisine and menu tokens.
     *
     * @param  array<int, string>  $foodPreferences
     * @return list<string>
     */
    private function resolveFoodAffinityTokens(array $foodPreferences, ?string $tasteNotes): array
    {
        $combined = array_filter([
            ...$foodPreferences,
            trim((string) ($tasteNotes ?? '')),
        ]);

        $tokens = [];

        foreach ($combined as $entry) {
            $slug = Str::slug($entry);

            if ($slug === '') {
                continue;
            }

            if (
                str_contains($slug, 'frutos-do-mar')
                || str_contains($slug, 'camarao')
                || str_contains($slug, 'peixe')
                || str_contains($slug, 'salmao')
                || str_contains($slug, 'ceviche')
                || str_contains($slug, 'polvo')
            ) {
                $tokens[] = 'peruana';
                $tokens[] = 'nikkei';
                $tokens[] = 'japonesa';
                $tokens[] = 'frutos-do-mar';
                $tokens[] = 'ceviche';
                $tokens[] = 'paella';
            }

            if (str_contains($slug, 'massa') || str_contains($slug, 'ital') || str_contains($slug, 'pizza') || str_contains($slug, 'risotto')) {
                $tokens[] = 'italiana';
                $tokens[] = 'massas';
                $tokens[] = 'risotto';
            }

            if (str_contains($slug, 'carne') || str_contains($slug, 'churrasco') || str_contains($slug, 'batata-frita') || str_contains($slug, 'hamburguer') || str_contains($slug, 'petisco')) {
                $tokens[] = 'carnes';
                $tokens[] = 'parrilla';
                $tokens[] = 'bistro';
                $tokens[] = 'contemporanea';
            }

            if (str_contains($slug, 'japon') || str_contains($slug, 'sushi') || str_contains($slug, 'sashimi')) {
                $tokens[] = 'japonesa';
                $tokens[] = 'nikkei';
            }

            if (str_contains($slug, 'chocolate') || str_contains($slug, 'doce') || str_contains($slug, 'sobremesa') || str_contains($slug, 'queijo')) {
                $tokens[] = 'bistro';
                $tokens[] = 'francesa';
                $tokens[] = 'italiana';
            }
        }

        return array_values(array_unique($tokens));
    }

    /**
     * Build an editorial headline for the Modo Sair dossier header.
     */
    private function buildOccasionHeadline(CompanionContext $ctx, ?string $occasionContext): string
    {
        $contextLower = Str::lower((string) ($occasionContext ?? ''));

        if (str_contains($contextLower, 'anivers')) {
            return match ($ctx->experienceType()) {
                'solo' => 'Celebração de Aniversário Individual',
                'couple' => 'Celebração de Aniversário a Dois',
                'group' => 'Celebração de Aniversário em Grupo',
            };
        }

        if (str_contains($contextLower, 'celeb')) {
            return match ($ctx->experienceType()) {
                'solo' => 'Celebração Especial',
                'couple' => 'Celebração a Dois',
                'group' => 'Celebração em Grupo',
            };
        }

        if (! $ctx->isSolo()) {
            return "Experiência Curada com {$ctx->formattedNames()}";
        }

        return 'Experiência Individual Curada na Capital';
    }

    /**
     * Format the #1 primary recommendation payload including tailored suggestions, courtesy, and actions.
     *
     * @param  array{place: Place, distance_km: float, drive_minutes: int}  $entry
     * @param  array<string, mixed>|null  $llmCurated
     * @return array<string, mixed>
     */
    private function formatPrimaryPlace(
        array $entry,
        CompanionContext $ctx,
        ?string $occasionContext,
        bool $requiresNonAlcoholic,
        ?array $llmCurated = null
    ): array {
        $place = $entry['place'];
        $partner = $place->partner;
        $benefit = $partner?->benefits->first();

        $base = $this->formatBasePlaceSummary($place, $entry['distance_km'], $entry['drive_minutes']);

        $isBarWhiskyFocus = $this->isWhiskyOrBarContext($place, $occasionContext, $requiresNonAlcoholic);

        $base['why_go_here'] = $llmCurated['primary_why_go_here']
            ?? $this->buildWhyGoHere($place, $ctx, $occasionContext);
        $base['section_subtitle'] = $llmCurated['section_subtitle']
            ?? ($isBarWhiskyFocus ? 'Carta de Whisky, Drinks & Petiscos' : 'Sugestão do Sommelier');
        $base['suggested_menu'] = $llmCurated['suggested_menu']
            ?? $this->buildSuggestedMenu($place, $ctx, $requiresNonAlcoholic, $occasionContext);
        $base['available_beverages'] = $this->formatAvailableBeverages($place, $requiresNonAlcoholic);
        $base['courtesy'] = $this->formatCourtesy($benefit);
        $base['actions'] = $this->buildActions($place, $partner, $ctx);

        return $base;
    }

    /**
     * Format an alternative (#2 or #3) recommendation summary payload.
     *
     * @param  array{place: Place, distance_km: float, drive_minutes: int}  $entry
     * @return array<string, mixed>
     */
    private function formatAlternativePlace(
        array $entry,
        int $rank,
        CompanionContext $ctx,
        ?string $occasionContext,
        ?string $llmReason = null
    ): array {
        $place = $entry['place'];
        $partner = $place->partner;
        $benefit = $partner?->benefits->first();

        $summary = $this->formatBasePlaceSummary($place, $entry['distance_km'], $entry['drive_minutes']);
        $summary['rank'] = $rank;
        $summary['why_go_here'] = $llmReason ?? $this->buildWhyGoHere($place, $ctx, $occasionContext);
        $summary['courtesy'] = $this->formatCourtesy($benefit);
        $summary['actions'] = $this->buildActions($place, $partner, $ctx);

        return $summary;
    }

    /**
     * Serialize real catalog beverages and drinks offered by the selected venue for quick linking.
     *
     * @return list<array{slug: string, name: string, kind: string, category: string}>
     */
    private function formatAvailableBeverages(Place $place, bool $requiresNonAlcoholic): array
    {
        if (! $place->relationLoaded('offeredBeverages')) {
            return [];
        }

        return $place->offeredBeverages
            ->filter(static function (Beverage $beverage) use ($requiresNonAlcoholic): bool {
                if ($requiresNonAlcoholic) {
                    return $beverage->category === 'non_alcoholic';
                }

                return true;
            })
            ->map(static fn (Beverage $beverage): array => [
                'slug' => $beverage->slug,
                'name' => $beverage->name,
                'kind' => $beverage->kind ?? Beverage::KIND_ORIGINAL,
                'category' => $beverage->category,
            ])
            ->values()
            ->all();
    }

    /**
     * Detect whether the user request is focused on whisky, pub/bar atmosphere, or drinks + snacks rather than dinner.
     */
    private function isWhiskyOrBarContext(Place $place, ?string $occasionContext, bool $requiresNonAlcoholic): bool
    {
        if ($requiresNonAlcoholic) {
            return false;
        }

        $contextSlug = Str::slug((string) ($occasionContext ?? ''));
        $explicitDinner = str_contains($contextSlug, 'jantar') || str_contains($contextSlug, 'almoco');

        if ($explicitDinner) {
            return false;
        }

        $barKeywords = ['whisky', 'whiskey', 'bourbon', 'scotch', 'pub', 'speakeasy', 'jazz', 'blues', 'country', 'cowboy', 'petisco', 'petiscos'];
        foreach ($barKeywords as $keyword) {
            if (str_contains($contextSlug, $keyword)) {
                return true;
            }
        }

        $placeTags = array_map(static fn (string $tag): string => Str::slug($tag), $place->ambience_tags ?? []);

        return in_array('pub', $placeTags, true) || in_array('whisky-bar', $placeTags, true);
    }

    /**
     * Extract common place metadata fields shared across primary and alternative entries.
     *
     * @return array<string, mixed>
     */
    private function formatBasePlaceSummary(Place $place, float $distanceKm, int $driveMinutes): array
    {
        return [
            'place_id' => $place->id,
            'name' => $place->name,
            'slug' => $place->slug,
            'region_id' => $place->region_id,
            'region_name' => $place->region?->name ?? '',
            'cuisine_type' => $place->cuisine_type ?? 'Gastronomia Autoral',
            'price_tier' => (int) ($place->price_tier ?? 3),
            'rating' => round((float) ($place->rating ?? 4.8), 1),
            'distance_km' => $distanceKm,
            'estimated_drive_minutes' => $driveMinutes,
            'address' => $place->address ?? '',
            'description' => $place->description ?? '',
            'image_url' => $place->image_url,
            'ambience_tags' => array_values($place->ambience_tags ?? []),
            'dietary_support' => array_values($place->dietary_support ?? []),
        ];
    }

    /**
     * Build a personalized editorial justification explaining why the venue fits this guest configuration and occasion.
     */
    private function buildWhyGoHere(
        Place $place,
        CompanionContext $ctx,
        ?string $occasionContext
    ): string {
        $regionName = $place->region?->name ?? 'região selecionada';
        $parts = [];

        if (! $ctx->isSolo()) {
            $restrictions = $ctx->dietaryRestrictions();
            $foodLikes = $ctx->foodPreferences();
            $names = $ctx->formattedNames();

            if ($restrictions !== [] && $foodLikes !== []) {
                $restrictionLabel = implode(' e ', array_slice($restrictions, 0, 2));
                $likesLabel = implode(', ', array_slice($foodLikes, 0, 3));
                $parts[] = "A cozinha respeita as restrições de {$names} ({$restrictionLabel}) e conversa com os favoritos ({$likesLabel})";
            } elseif ($restrictions !== []) {
                $restrictionLabel = implode(' e ', array_slice($restrictions, 0, 2));
                $parts[] = "A cozinha garante preparo atento às preferências de {$names} ({$restrictionLabel})";
            } elseif ($foodLikes !== []) {
                $likesLabel = implode(', ', array_slice($foodLikes, 0, 3));
                $parts[] = "Experiência pensada sob medida para {$names}, considerando gostos como {$likesLabel}";
            } else {
                $parts[] = "Experiência desenhada sob medida para o momento com {$names}";
            }
        } else {
            $parts[] = "Curadoria exclusiva em {$regionName} com serviço discreto para sua experiência individual";
        }

        $description = trim((string) ($place->description ?? ''));

        if ($description !== '') {
            $parts[] = $description;
        }

        if ($occasionContext !== null && trim($occasionContext) !== '') {
            $cleanContext = rtrim(trim($occasionContext), '.');
            $parts[] = "Ideal para o momento pedido: {$cleanContext}.";
        }

        return implode(' ', $parts);
    }

    /**
     * Build a 3-item suggestion tailored to venue cuisine, occasion intent (bar/whisky vs dinner), and constraints.
     *
     * @return array<string, array{label?: string, title: string, note: string}>
     */
    private function buildSuggestedMenu(
        Place $place,
        CompanionContext $ctx,
        bool $requiresNonAlcoholic,
        ?string $occasionContext = null
    ): array {
        $restrictions = array_map(
            static fn (string $item): string => Str::slug($item),
            $ctx->dietaryRestrictions()
        );

        $isVegan = in_array('vegano', $restrictions, true);
        $isVegetarian = $isVegan || in_array('vegetariano', $restrictions, true);
        $isGlutenFree = in_array('sem-gluten', $restrictions, true);
        $isDairyFree = $isVegan || in_array('sem-lactose', $restrictions, true);
        $noSeafood = in_array('sem-frutos-do-mar', $restrictions, true);

        if ($this->isWhiskyOrBarContext($place, $occasionContext, $requiresNonAlcoholic)) {
            $offeredDrinks = $place->relationLoaded('offeredBeverages')
                ? $place->offeredBeverages->where('kind', Beverage::KIND_DRINK)->pluck('name')->values()->all()
                : [];
            $offeredWhiskies = $place->relationLoaded('offeredBeverages')
                ? $place->offeredBeverages
                    ->where('kind', Beverage::KIND_ORIGINAL)
                    ->where('category', 'whisky')
                    ->pluck('name')
                    ->values()
                    ->all()
                : [];

            $drinkNames = $offeredDrinks !== []
                ? implode(', ', array_slice($offeredDrinks, 0, 3))
                : 'Whisky Sour Clássico, Old Fashioned & Boulevardier';

            $cowboyNames = $offeredWhiskies !== []
                ? implode(', ', array_slice($offeredWhiskies, 0, 4))
                : "Woodford Reserve Double Oaked, Jack Daniel's Old No. 7, Old Parr 12 Anos ou Buchanan's 12 Anos";

            $petiscoTitle = $isVegan || $isVegetarian
                ? 'Mix de Castanhas Defumadas, Azeitonas Marinadas & Batatas Rústicas'
                : ($isDairyFree
                    ? 'Tiras de Costela Defumada na Brasa & Castanhas Tostadas'
                    : 'Croquetas de Costela Defumada, Queijos Curados & Castanhas Tostadas');

            $petiscoNote = $isGlutenFree
                ? 'Opções de bar sem glúten pensadas para beliscar enquanto aprecia whisky, sem pesar como um jantar.'
                : 'Porções ideais para acompanhar doses puras ou drinks de whisky no ritmo de um pub.';

            return [
                'starter' => [
                    'label' => 'Drinks com Whisky',
                    'title' => $drinkNames,
                    'note' => 'Coquetelaria clássica e autoral à base de whisky preparada na hora no balcão da casa.',
                ],
                'main_course' => [
                    'label' => 'Doses Cowboy & Com Gelo',
                    'title' => $cowboyNames,
                    'note' => 'Servidos puros (cowboy) ou apenas com cubo grande de gelo cristalino para diluição lenta.',
                ],
                'beverage' => [
                    'label' => 'Petiscos para Acompanhar',
                    'title' => $petiscoTitle,
                    'note' => $petiscoNote,
                ],
            ];
        }

        $cuisineLower = Str::lower((string) ($place->cuisine_type ?? ''));

        if ($isVegan || $isVegetarian) {
            $starter = [
                'title' => 'Carpaccio de Beterraba Assada com Pistache',
                'note' => 'Lâminas doces na brasa, redução cítrica e ervas frescas do jardim.',
            ];
            $mainCourse = [
                'title' => $isDairyFree
                    ? 'Nhoque de Mandioquinha ao Ragù de Cogumelos Silvestres'
                    : 'Risotto de Cogumelos Trufados e Aspargos',
                'note' => 'Textura aveludada e aroma terroso de trufa negra com toque de tomilho.',
            ];
        } elseif (str_contains($cuisineLower, 'peru') || str_contains($cuisineLower, 'nikkei')) {
            $starter = [
                'title' => $noSeafood
                    ? 'Causa Limeña de Palmito Pupunha e Abacate'
                    : 'Ceviche Clássico em Leche de Tigre Cítrica',
                'note' => 'Frescor equilibrado com pimenta ají amarillo e crocância de milho tostado.',
            ];
            $mainCourse = [
                'title' => 'Lomo Saltado em Fogo Alto com Arroz Cremoso',
                'note' => 'Tiras suculentas salteadas no wok com especiarias peruanas e coentro fresco.',
            ];
        } elseif (str_contains($cuisineLower, 'japon') || str_contains($cuisineLower, 'asiat')) {
            $starter = [
                'title' => $noSeafood
                    ? 'Gyoza Artesanal de Cogumelos Shitake no Vapor'
                    : 'Carpaccio de Salmão com Azeite de Trufa Branca',
                'note' => 'Finalização delicada com flor de sal, raspas de yuzu e cebolinha fina.',
            ];
            $mainCourse = [
                'title' => $noSeafood
                    ? 'Teppanyaki de Filé Mignon com Legumes Tostados'
                    : 'Combinado Autoral do Chef com Peixes Nobres do Dia',
                'note' => 'Equilíbrio preciso entre umami, acidez sutil e textura macia.',
            ];
        } elseif (str_contains($cuisineLower, 'ital')) {
            $starter = [
                'title' => $isDairyFree
                    ? 'Bruschetta Sem Glúten de Tomate Confitado e Manjericão'
                    : 'Burrata Cremosa ao Pesto de Pistache',
                'note' => $isGlutenFree
                    ? 'Servida com lâminas crocantes de polenta tostada e azeite extravirgem.'
                    : 'Acompanhada de tomates confitados na brasa e focaccia artesanal quente.',
            ];
            $mainCourse = [
                'title' => $isGlutenFree
                    ? 'Risotto de Filé Mignon ao Vinho Tinto e Sálvia'
                    : 'Tagliolini Tartufato com Medalhão na Manteiga de Ervas',
                'note' => 'Cozimento al dente envolvido em molho sedoso com aroma marcante.',
            ];
        } else {
            $starter = [
                'title' => 'Crudo de Palmito Assado com Azeite de Castanhas',
                'note' => 'Entrada leve e aromática com notas tostadas e acidez refrescante.',
            ];
            $mainCourse = [
                'title' => 'Tournedo de Filé Mignon ao Molho Poivre e Purê Rústico',
                'note' => 'Ponto rosado perfeito, pimenta moída na hora e finalização amanteigada.',
            ];
        }

        return [
            'starter' => ['label' => 'Entrada', ...$starter],
            'main_course' => ['label' => 'Prato Principal', ...$mainCourse],
            'beverage' => ['label' => 'Harmonização', ...$this->buildSuggestedBeverage($ctx, $requiresNonAlcoholic)],
        ];
    }

    /**
     * Build the recommended beverage item with a brief sensory tasting note.
     *
     * @return array{title: string, note: string}
     */
    private function buildSuggestedBeverage(CompanionContext $ctx, bool $requiresNonAlcoholic): array
    {
        if ($requiresNonAlcoholic) {
            return [
                'title' => 'Elixir Botânico de Hibisco, Alecrim e Yuzu (Sem Álcool)',
                'note' => 'Notas florais vibrantes, acidez cítrica elegante e final refrescante sem álcool.',
            ];
        }

        $drinksSlug = Str::slug(implode(' ', $ctx->drinkPreferences()));

        if (str_contains($drinksSlug, 'whisky') || str_contains($drinksSlug, 'malt')) {
            return [
                'title' => 'Single Malt 12 Anos ou Old Fashioned Defumado',
                'note' => 'Aromas de mel, baunilha de carvalho e finalização longa e calorosa.',
            ];
        }

        if (str_contains($drinksSlug, 'espumante') || str_contains($drinksSlug, 'brut')) {
            return [
                'title' => 'Espumante Brut Método Tradicional (Taça ou Garrafa)',
                'note' => 'Perlage fina e persistente com notas de brioche tostado e maçã verde.',
            ];
        }

        if (str_contains($drinksSlug, 'drink') || str_contains($drinksSlug, 'coquetel')) {
            return [
                'title' => 'Negroni Envelhecido em Carvalho ou Pisco Sour Autoral',
                'note' => 'Equilíbrio sedoso entre amargor botânico, casca de laranja e textura cremosa.',
            ];
        }

        if (str_contains($drinksSlug, 'cerveja')) {
            return [
                'title' => 'Cerveja Artesanal Especial ou Pilsen Puro Malte',
                'note' => 'Notas maltadas equilibradas, amargor suave e refrescância gastronômica.',
            ];
        }

        return [
            'title' => 'Pinot Noir Reserva ou Tinto de Corpo Médio',
            'note' => 'Frutas vermelhas frescas no nariz, taninos macios e finalização elegante.',
        ];
    }

    /**
     * Format the active courtesy benefit attached to the partner venue.
     *
     * @return array{
     *     benefit_id: string,
     *     title: string,
     *     rules_text: string,
     *     valid_days: list<string>
     * }
     */
    private function formatCourtesy(?Benefit $benefit): array
    {
        if (! $benefit instanceof Benefit) {
            return [
                'benefit_id' => '',
                'title' => 'Cortesia Especial Gustus',
                'rules_text' => 'Consulte disponibilidade no salão mediante voucher ativo.',
                'valid_days' => [],
            ];
        }

        return [
            'benefit_id' => $benefit->id,
            'title' => $benefit->title,
            'rules_text' => $benefit->rules_text ?? 'Cortesia válida para consumo no salão.',
            'valid_days' => array_values($benefit->valid_days ?? []),
        ];
    }

    /**
     * Build deep links for WhatsApp reservation, Google Maps, and Waze navigation.
     *
     * @return array{
     *     whatsapp_reservation_url: string,
     *     google_maps_url: string,
     *     waze_url: string
     * }
     */
    private function buildActions(
        Place $place,
        ?Partner $partner,
        CompanionContext $ctx
    ): array {
        $rawPhone = preg_replace('/\D+/', '', (string) ($partner?->contact_whatsapp ?? '')) ?: '5561999999999';
        $guestDetail = match ($ctx->experienceType()) {
            'solo' => ' para 1 pessoa',
            'couple' => " para mim e {$ctx->formattedNames()}",
            'group' => " para {$ctx->partySize()} pessoas (com {$ctx->formattedNames()})",
        };
        $message = "Olá! Gostaria de reservar uma mesa no {$place->name}{$guestDetail} pelo concierge Gustus.";
        $whatsappUrl = 'https://wa.me/'.$rawPhone.'?text='.rawurlencode($message);

        $cityName = $place->region?->city?->name ?? '';
        $regionName = $place->region?->name ?? '';
        $queryParts = array_filter([$place->name, $place->address, $regionName, $cityName]);
        $encodedQuery = rawurlencode(implode(', ', $queryParts));

        $googleMapsUrl = "https://www.google.com/maps/search/?api=1&query={$encodedQuery}";

        $wazeUrl = ($place->latitude !== null && $place->longitude !== null)
            ? sprintf('https://waze.com/ul?ll=%s,%s&navigate=yes', $place->latitude, $place->longitude)
            : "https://waze.com/ul?q={$encodedQuery}&navigate=yes";

        return [
            'whatsapp_reservation_url' => $whatsappUrl,
            'google_maps_url' => $googleMapsUrl,
            'waze_url' => $wazeUrl,
        ];
    }
}

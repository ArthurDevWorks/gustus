<?php

namespace App\Services\Dossier;

use App\Models\Beverage;
use App\Models\CompanionProfile;
use App\Models\Place;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/**
 * Generates deterministic, restriction-aware Modo Casa dossiers backed by the DF beverage catalog.
 */
class DeterministicHomeDossierGenerator
{
    /**
     * Build a complete Modo Casa dossier payload without calling any external API.
     *
     * @param  CompanionProfile|Collection<int, CompanionProfile>|array<int, CompanionProfile>|null  $companions
     * @param  Collection<int, Beverage>|null  $catalogBeverages
     * @return array<string, mixed>
     */
    public function generate(
        CompanionProfile|Collection|array|null $companions,
        ?string $occasionContext,
        ?Collection $catalogBeverages = null
    ): array {
        $ctx = CompanionContext::from($companions);
        $beverages = $catalogBeverages ?? Beverage::query()->with('partnerPlace')->get();
        $restrictions = $ctx->dietaryRestrictions();
        $foodPrefs = $ctx->foodPreferences();
        $drinkPrefs = $ctx->drinkPreferences();
        $ambiencePrefs = $ctx->ambiencePreferences();
        $tasteNotes = $ctx->tasteNotes();

        $normalizedRestrictions = $this->normalizeList($restrictions);
        $normalizedFoodLikes = $this->normalizeList(array_filter([...$foodPrefs, $tasteNotes]));
        $normalizedDrinks = $this->normalizeList($drinkPrefs);
        $normalizedContext = Str::lower((string) ($occasionContext ?? ''));

        $requiresNonAlcoholic = $this->containsAny($normalizedRestrictions, ['sem-alcool', 'sem alcool', 'zero-alcool', 'zero alcool'])
            || $this->containsAny($normalizedDrinks, ['sem-alcool', 'sem alcool', 'zero-alcool', 'zero alcool', 'non_alcoholic'])
            || str_contains($normalizedContext, 'sem alcool')
            || str_contains($normalizedContext, 'sem álcool');

        $selectedMenu = $this->selectMenuTemplate($normalizedRestrictions, $normalizedFoodLikes, $occasionContext);
        $selectedBeverage = $this->selectCompatibleBeverage($beverages, $normalizedDrinks, $requiresNonAlcoholic);

        $dietaryBadges = $this->buildDietaryBadges($restrictions, $requiresNonAlcoholic);
        $beveragePairing = $this->buildBeveragePairing($selectedBeverage, $selectedMenu['menu']['main_course']['title']);
        $atmosphere = $this->buildAtmosphere($ambiencePrefs, $occasionContext);

        return [
            'dossier_title' => $selectedMenu['dossier_title'],
            'prep_time_minutes' => $selectedMenu['prep_time_minutes'],
            'servings' => $ctx->partySize(),
            'dietary_badges' => $dietaryBadges,
            'menu' => $selectedMenu['menu'],
            'beverage_pairing' => $beveragePairing,
            'atmosphere' => $atmosphere,
            'shopping_list' => $selectedMenu['shopping_list'],
            'generation_source' => 'deterministic_fallback',
        ];
    }

    /**
     * Normalize string arrays into lowercase ASCII-friendly tokens for matching.
     *
     * @param  array<int, string>  $values
     * @return list<string>
     */
    private function normalizeList(array $values): array
    {
        return array_values(array_map(
            static fn (string $value): string => Str::slug($value, ' '),
            $values
        ));
    }

    /**
     * Check whether any normalized item matches any target needle.
     *
     * @param  list<string>  $haystack
     * @param  list<string>  $needles
     */
    private function containsAny(array $haystack, array $needles): bool
    {
        foreach ($haystack as $item) {
            foreach ($needles as $needle) {
                if (str_contains($item, Str::slug($needle, ' '))) {
                    return true;
                }
            }
        }

        return false;
    }

    /**
     * Build clean dietary badges reflecting companion restrictions and non-alcoholic rules.
     *
     * @param  array<int, string>  $restrictions
     * @return list<string>
     */
    private function buildDietaryBadges(array $restrictions, bool $requiresNonAlcoholic): array
    {
        $badges = [];

        foreach ($restrictions as $restriction) {
            $trimmed = trim($restriction);

            if ($trimmed !== '' && ! in_array($trimmed, $badges, true)) {
                $badges[] = $trimmed;
            }
        }

        if ($requiresNonAlcoholic && ! $this->containsAny($this->normalizeList($badges), ['sem alcool', 'zero alcool'])) {
            $badges[] = 'Sem Álcool';
        }

        if ($badges === []) {
            $badges[] = 'Curadoria Clássica';
        }

        return $badges;
    }

    /**
     * Select a 3-course menu template that respects all active dietary restrictions and companion likes.
     *
     * @param  list<string>  $normalizedRestrictions
     * @param  list<string>  $normalizedFoodLikes
     * @return array{
     *     dossier_title: string,
     *     prep_time_minutes: int,
     *     menu: array<string, array<string, mixed>>,
     *     shopping_list: list<array<string, mixed>>
     * }
     */
    private function selectMenuTemplate(
        array $normalizedRestrictions,
        array $normalizedFoodLikes,
        ?string $occasionContext
    ): array {
        $isVegan = $this->containsAny($normalizedRestrictions, ['vegano', 'vegan']);
        $isDairyFree = $isVegan || $this->containsAny($normalizedRestrictions, ['sem lactose', 'lactose']);
        $isVegetarian = $isVegan || $this->containsAny($normalizedRestrictions, ['vegetariano', 'vegetarian']);
        $noSeafood = $isVegan || $isVegetarian || $this->containsAny($normalizedRestrictions, ['sem frutos do mar', 'frutos do mar']);

        if ($isDairyFree || $isVegan) {
            return $this->dairyFreeBotanicalMenu($isVegan || $isVegetarian);
        }

        $wantsSeafood = ! $noSeafood && $this->containsAny($normalizedFoodLikes, [
            'frutos do mar',
            'camarao',
            'salmao',
            'peixe',
            'polvo',
            'lula',
            'ceviche',
        ]);
        $wantsChocolate = $this->containsAny($normalizedFoodLikes, ['chocolate', 'cacau', 'brownie', 'doce', 'sobremesa']);
        $wantsFries = $this->containsAny($normalizedFoodLikes, ['batata frita', 'fritas', 'petisco', 'hamburguer']);

        if ($wantsSeafood) {
            return $this->seafoodCoastalMenu($wantsFries, $wantsChocolate);
        }

        if ($isVegetarian || $this->containsAny($normalizedRestrictions, ['sem gluten', 'gluten'])) {
            $menu = $this->italianContemporaryMenu();

            if ($wantsChocolate) {
                $menu['menu']['dessert'] = $this->belgianChocolateDessert();
            }

            return $menu;
        }

        $contextLower = Str::lower((string) ($occasionContext ?? ''));

        if ($wantsFries || $wantsChocolate || str_contains($contextLower, 'celeb') || str_contains($contextLower, 'anivers')) {
            $menu = $this->celebrationBistroMenu();

            if ($wantsFries) {
                $menu['menu']['starter'] = [
                    'title' => 'Fritas Artesanais Crocantes com Alecrim, Alho Assado e Aioli Cítrico',
                    'time' => '15 min',
                    'summary' => 'Batatas rústicas douradas de casca crocante servidas quentinhas com flor de sal, alecrim fresco e aioli de limão siciliano.',
                    'steps' => [
                        'Corte batatas asterix em palitos uniformes, seque muito bem e asse em forno alto ou airfryer com azeite até dourar.',
                        'Misture maionese artesanal com raspas de limão siciliano e um toque de alho assado para o aioli.',
                        'Finalize as fritas ainda quentes com folhas de alecrim fresco e flor de sal.',
                    ],
                ];
            }

            return $menu;
        }

        return $this->italianContemporaryMenu();
    }

    /**
     * Select a real beverage from the DF catalog matching drink preferences and alcohol constraints.
     *
     * @param  Collection<int, Beverage>  $beverages
     * @param  list<string>  $normalizedDrinks
     */
    private function selectCompatibleBeverage(
        Collection $beverages,
        array $normalizedDrinks,
        bool $requiresNonAlcoholic
    ): Beverage {
        if ($requiresNonAlcoholic) {
            $nonAlcoholic = $beverages->firstWhere('category', 'non_alcoholic');

            if ($nonAlcoholic instanceof Beverage) {
                return $nonAlcoholic;
            }
        }

        foreach ($normalizedDrinks as $drinkLabel) {
            $itemCategories = $this->resolvePreferredCategories([$drinkLabel]);

            if ($itemCategories !== []) {
                $matchedInCategory = $beverages->first(function (Beverage $beverage) use ($drinkLabel, $itemCategories, $requiresNonAlcoholic): bool {
                    if ($requiresNonAlcoholic && $beverage->category !== 'non_alcoholic') {
                        return false;
                    }

                    if (! in_array($beverage->category, $itemCategories, true)) {
                        return false;
                    }

                    $haystack = Str::slug(
                        $beverage->name.' '.$beverage->style_or_grape.' '.$beverage->category,
                        ' '
                    );

                    return str_contains($haystack, $drinkLabel);
                });

                if ($matchedInCategory instanceof Beverage) {
                    return $matchedInCategory;
                }

                foreach ($itemCategories as $category) {
                    $matchedByCategory = $beverages->firstWhere('category', $category);

                    if ($matchedByCategory instanceof Beverage) {
                        return $matchedByCategory;
                    }
                }

                continue;
            }

            $matchedByKeyword = $beverages->first(function (Beverage $beverage) use ($drinkLabel, $requiresNonAlcoholic): bool {
                if ($requiresNonAlcoholic && $beverage->category !== 'non_alcoholic') {
                    return false;
                }

                $haystack = Str::slug(
                    $beverage->name.' '.$beverage->style_or_grape.' '.$beverage->category,
                    ' '
                );

                return str_contains($haystack, $drinkLabel);
            });

            if ($matchedByKeyword instanceof Beverage) {
                return $matchedByKeyword;
            }
        }

        $defaultBeverage = $beverages->firstWhere('slug', 'garzon-reserva-pinot-noir') ?? $beverages->first();

        if ($defaultBeverage instanceof Beverage) {
            return $defaultBeverage;
        }

        return $this->fallbackCatalogRecord();
    }

    /**
     * Map user drink preferences to catalog beverage categories in priority order.
     *
     * @param  list<string>  $normalizedDrinks
     * @return list<string>
     */
    private function resolvePreferredCategories(array $normalizedDrinks): array
    {
        $categories = [];

        $mapping = [
            'whisky' => 'whisky',
            'single malt' => 'whisky',
            'bourbon' => 'whisky',
            'espumante' => 'sparkling',
            'brut' => 'sparkling',
            'champagne' => 'sparkling',
            'drink' => 'cocktail',
            'coquetel' => 'cocktail',
            'negroni' => 'cocktail',
            'gin' => 'spirit',
            'destilado' => 'spirit',
            'vinho' => 'wine',
            'pinot' => 'wine',
            'malbec' => 'wine',
            'rose' => 'wine',
        ];

        foreach ($normalizedDrinks as $drink) {
            foreach ($mapping as $keyword => $category) {
                if (str_contains($drink, $keyword) && ! in_array($category, $categories, true)) {
                    $categories[] = $category;
                }
            }
        }

        return $categories;
    }

    /**
     * Transform the selected Beverage model into the strict beverage_pairing schema.
     *
     * @return array<string, mixed>
     */
    private function buildBeveragePairing(Beverage $beverage, string $mainCourseTitle): array
    {
        $sensory = is_array($beverage->sensory_profile) ? $beverage->sensory_profile : [];
        $partnerStore = $beverage->partnerPlace;

        if (! $partnerStore instanceof Place) {
            $partnerStore = Place::query()
                ->where('place_type', Place::TYPE_BEVERAGE_STORE)
                ->first();
        }

        $storeName = $partnerStore?->name ?? 'Adega & Empório Cerrado';
        $purchaseUrl = $beverage->purchase_url ?: 'https://wa.me/5561992002001';

        $tastingNote = sprintf(
            '%s harmoniza com %s graças ao equilíbrio descrito em boca (%s), mantendo o final %s.',
            $beverage->name,
            $mainCourseTitle,
            Str::lower((string) ($sensory['palate'] ?? 'elegante e equilibrado')),
            Str::lower((string) ($sensory['finish'] ?? 'limpo e persistente'))
        );

        return [
            'beverage_slug' => $beverage->slug,
            'label' => $beverage->name,
            'category' => $beverage->category,
            'origin' => $beverage->origin ?? 'Curadoria Gustus DF',
            'vintage_or_age' => $beverage->vintage_or_age ?? 'Seleção Atual',
            'ideal_temp' => $beverage->ideal_temp ?? '12°C',
            'glassware' => $beverage->glassware ?? 'Taça de Cristal',
            'sensory_profile' => [
                'visual' => (string) ($sensory['visual'] ?? 'Límpido e brilhante na taça.'),
                'aroma' => (string) ($sensory['aroma'] ?? 'Notas aromáticas complexas e convidativas.'),
                'palate' => (string) ($sensory['palate'] ?? 'Equilibrado, elegante e gastronômico.'),
                'finish' => (string) ($sensory['finish'] ?? 'Persistência agradável e limpa.'),
            ],
            'tasting_ritual' => (string) ($beverage->tasting_ritual ?: 'Sirva na temperatura indicada e aprecie em pequenos goles.'),
            'tasting_note' => $tastingNote,
            'partner_store_name' => $storeName,
            'purchase_url' => $purchaseUrl,
        ];
    }

    /**
     * Build the atmosphere and soundtrack suggestions tailored to ambience preferences.
     *
     * @param  array<int, string>  $ambiencePrefs
     * @return array<string, string>
     */
    private function buildAtmosphere(array $ambiencePrefs, ?string $occasionContext): array
    {
        $normalizedAmbience = $this->normalizeList($ambiencePrefs);
        $hasDanceOrLively = $this->containsAny($normalizedAmbience, ['danca', 'animado']);

        if ($hasDanceOrLively) {
            return [
                'playlist_title' => 'Experiência Animada: Nu-Disco, Groove & Soul',
                'spotify_query' => 'Upbeat Soul Nu Disco Lounge',
                'apple_music_query' => 'Groove Soul Lounge Clima Animado',
                'lighting_tip' => 'Iluminação indireta vibrante em tons quentes e espaço livre na sala para curtir e dançar.',
            ];
        }

        $hasGarden = $this->containsAny($normalizedAmbience, ['jardim', 'varanda', 'ar livre', 'descontraido']);

        if ($hasGarden) {
            return [
                'playlist_title' => 'Varanda em Brasília: Bossa & Nu-Jazz',
                'spotify_query' => 'Bossa Nova Acoustic Jazz Evening',
                'apple_music_query' => 'Bossa Nova Jantar Intimista',
                'lighting_tip' => 'Iluminação indireta quente na varanda ou sala com lanternas baixas e brisa leve.',
            ];
        }

        $contextLower = Str::lower((string) ($occasionContext ?? ''));

        if (str_contains($contextLower, 'celeb') || str_contains($contextLower, 'especial')) {
            return [
                'playlist_title' => 'Momento de Brinde: Soul & Jazz',
                'spotify_query' => 'Midnight Jazz Dinner Romance',
                'apple_music_query' => 'Candlelight Jazz Soul Dinner',
                'lighting_tip' => 'Apenas abajur quente lateral e duas velas cilíndricas sem aroma no centro da mesa.',
            ];
        }

        return [
            'playlist_title' => 'Jantar à Luz de Velas: Acoustic Jazz & Bossa',
            'spotify_query' => 'Acoustic Jazz Bossa Dinner',
            'apple_music_query' => 'Acoustic Jazz Bossa Nova Jantar',
            'lighting_tip' => 'Meia-luz aconchegante com luminária quente e duas velas baixas sem perfume na mesa.',
        ];
    }

    /**
     * Return the default 100% gluten-free & vegetarian-friendly Italian contemporary 3-course menu.
     *
     * @return array<string, mixed>
     */
    private function italianContemporaryMenu(): array
    {
        return [
            'dossier_title' => 'Experiência Italiana Contemporânea',
            'prep_time_minutes' => 47,
            'menu' => [
                'starter' => [
                    'title' => 'Carpaccio de Beterraba Assada com Queijo de Cabra e Amêndoas',
                    'time' => '12 min',
                    'summary' => 'Lâminas delicadas infusionadas em azeite de alecrim, finalizadas com queijo de cabra artesanal e amêndoas tostadas.',
                    'steps' => [
                        'Pré-aqueça a frigideira e torre 50g de amêndoas laminadas com uma ponta de manteiga até dourarem.',
                        'Fatie as beterrabas pré-assadas em lâminas finas e disponha em espiral sobre dois pratos rasos.',
                        'Regue com azeite extra virgem infusionado em alecrim, flor de sal e pimenta moída na hora.',
                        'Finalize com quenelles suaves de queijo de cabra e as amêndoas crocantes por cima.',
                    ],
                ],
                'main_course' => [
                    'title' => 'Risotto de Cogumelos Frescos com Azeite Trufado e Tomilho Limão',
                    'time' => '25 min',
                    'summary' => 'Arroz carnaroli envolto em caldo aromático caseiro, mix de shimeji e portobello salteados e azeite de trufas brancas.',
                    'steps' => [
                        'Aqueça 1 litro de caldo de legumes em fogo baixo e mantenha-o sempre fumegante.',
                        'Salteie 300g de cogumelos shimeji e portobello fatiados em azeite bem quente com tomilho limão; reserve.',
                        'Na mesma panela, doure cebola picada finamente, junte 240g de arroz carnaroli e toste por 2 minutos.',
                        'Adicione o caldo aos poucos, mexendo sempre por cerca de 16 minutos até atingir ponto al dente cremoso.',
                        'Desligue o fogo, incorpore os cogumelos reservados, manteiga gelada ou parmesão e finalize com gotas de azeite trufado.',
                    ],
                ],
                'dessert' => [
                    'title' => 'Panna Cotta com Calda Rústica de Frutas Vermelhas e Flor de Sal',
                    'time' => '10 min',
                    'summary' => 'Creme sedoso de baunilha coberto por compota morna de amoras e framboesas equilibrada com flor de sal.',
                    'steps' => [
                        'Hidrate 1 folha de gelatina incolor em água fria e aqueça 350ml de creme de leite fresco com baunilha sem ferver.',
                        'Dissolva a gelatina no creme morno, divida em dois ramequins e leve para gelar firme antes de servir.',
                        'Em frigideira pequena, reduza 200g de frutas vermelhas com 1 colher de açúcar demerara por 5 minutos.',
                        'Sirva a calda morna sobre o creme frio finalizando com alguns cristais de flor de sal.',
                    ],
                ],
            ],
            'shopping_list' => [
                [
                    'aisle' => 'Hortifrúti & Ervas Frescas',
                    'items' => [
                        ['name' => 'Beterrabas médias pré-assadas ou orgânicas', 'qty' => '2 unidades'],
                        ['name' => 'Cogumelos frescos (Shimeji e Portobello)', 'qty' => '300g'],
                        ['name' => 'Tomilho fresco, alecrim e limão siciliano', 'qty' => '1 maço / 1 un'],
                    ],
                ],
                [
                    'aisle' => 'Mercearia Fina & Queijos',
                    'items' => [
                        ['name' => 'Arroz Carnaroli italiano', 'qty' => '1 pacote (300g uso)'],
                        ['name' => 'Queijo de Cabra Chèvre macio', 'qty' => '120g'],
                        ['name' => 'Azeite trufado e amêndoas laminadas', 'qty' => '1 frasco / 50g'],
                    ],
                ],
                [
                    'aisle' => 'Laticínios & Sobremesa',
                    'items' => [
                        ['name' => 'Creme de leite fresco pasteurizado', 'qty' => '350ml'],
                        ['name' => 'Frutas vermelhas e flor de sal', 'qty' => '200g / 1 pote'],
                    ],
                ],
            ],
        ];
    }

    /**
     * Return a gluten-free and dairy-free botanical menu safe for lactose-intolerant or vegan guests.
     *
     * @return array<string, mixed>
     */
    private function dairyFreeBotanicalMenu(bool $plantOnly): array
    {
        $mainCourse = $plantOnly
            ? [
                'title' => 'Risotto Cremoso de Cogumelos Silvestres ao Leite de Castanhas e Ervas',
                'time' => '24 min',
                'summary' => 'Arroz arbório envolvido em caldo tostado de legumes, cogumelos dourados e creme aveludado de castanha-de-caju.',
                'steps' => [
                    'Mantenha 1 litro de caldo de legumes quente em panela auxiliar.',
                    'Doure 300g de cogumelos variados no azeite extra virgem com alho laminado e tomilho; reserve.',
                    'Refogue chalota em azeite, junte 240g de arroz arbório e vá incorporando o caldo quente concha a concha.',
                    'Nos últimos 2 minutos, envolva 3 colheres de creme de castanha-de-caju, raspas de limão siciliano e os cogumelos.',
                ],
            ]
            : [
                'title' => 'Tornedor ao Molho Poivre de Vinho & Purê de Mandioquinha ao Azeite',
                'time' => '25 min',
                'summary' => 'Corte alto selado na frigideira com redução aromática de pimenta-do-reino e purê sedoso sem laticínios.',
                'steps' => [
                    'Cozinhe 400g de mandioquinha até ficar bem macia e amasse com azeite extra virgem e caldo quente.',
                    'Sele dois medalhões em frigideira de ferro bem quente por 3 minutos de cada lado e deixe descansar.',
                    'Deglaceie a frigideira com caldo escuro, pimenta-do-reino quebrada e alecrim até encorpar.',
                    'Monte os pratos com o purê sedoso, a carne fatiada e o molho brilhante por cima.',
                ],
            ];

        return [
            'dossier_title' => 'Experiência Botânica & Terroir Sem Lácteos',
            'prep_time_minutes' => 45,
            'menu' => [
                'starter' => [
                    'title' => 'Carpaccio de Abobrinha Grelhada com Pesto de Castanha-do-Pará e Romã',
                    'time' => '11 min',
                    'summary' => 'Fitas grelhadas servidas mornas com pesto fresco de manjericão, castanhas crocantes e sementes de romã.',
                    'steps' => [
                        'Fatie 2 abobrinhas italianas no sentido do comprimento e grelhe rapidamente com azeite e flor de sal.',
                        'Processe manjericão fresco, castanha-do-pará, azeite e suco de limão até formar um pesto rústico.',
                        'Disponha as fitas nos pratos, espalhe o pesto por cima e finalize com sementes de romã.',
                    ],
                ],
                'main_course' => $mainCourse,
                'dessert' => [
                    'title' => 'Mousse Intensa de Cacau 70% com Laranja Cristalizada e Flor de Sal',
                    'time' => '10 min',
                    'summary' => 'Ganache leve 100% livre de lactose batida com infusão cítrica de laranja e toque mineral de flor de sal.',
                    'steps' => [
                        'Derreta 150g de chocolate 70% sem leite em banho-maria com 100ml de leite de coco culinário.',
                        'Misture raspas finas de laranja-baía e leve às taças para firmar na geladeira por 20 minutos.',
                        'Finalize com flor de sal e lascas de cacau antes de servir.',
                    ],
                ],
            ],
            'shopping_list' => [
                [
                    'aisle' => 'Hortifrúti & Ervas Frescas',
                    'items' => [
                        ['name' => 'Abobrinha italiana, manjericão e romã', 'qty' => '2 un / 1 maço'],
                        ['name' => $plantOnly ? 'Cogumelos variados frescos' : 'Mandioquinha fresca e alecrim', 'qty' => '400g'],
                    ],
                ],
                [
                    'aisle' => 'Mercearia & Empório Natural',
                    'items' => [
                        ['name' => 'Castanha-do-pará e azeite extra virgem', 'qty' => '100g / 1 un'],
                        ['name' => 'Chocolate 70% sem leite e leite de coco', 'qty' => '150g / 200ml'],
                    ],
                ],
            ],
        ];
    }

    /**
     * Return a celebratory bistro menu when no dietary restrictions are active.
     *
     * @return array<string, mixed>
     */
    private function celebrationBistroMenu(): array
    {
        return [
            'dossier_title' => 'Celebração Gastronômica no Planalto',
            'prep_time_minutes' => 50,
            'menu' => [
                'starter' => [
                    'title' => 'Burrata Cremosa com Tomates Confit e Manjericão Fresco',
                    'time' => '12 min',
                    'summary' => 'Queijo artesanal fresco acompanhado de tomates-cereja assados lentamente no azeite com alho doce.',
                    'steps' => [
                        'Asse os tomates-cereja com azeite, sal e alho inteiro por 10 minutos em forno alto.',
                        'Disponha a burrata no centro de um prato raso aquecido.',
                        'Cubra com os tomates confitados mornos, folhas de manjericão e pimenta-do-reino.',
                    ],
                ],
                'main_course' => [
                    'title' => 'Tornedor de Filé ao Molho de Vinho com Risotto de Parmesão',
                    'time' => '28 min',
                    'summary' => 'Medalhão macio em crosta dourada servido sobre risotto clássico mantecato de parmesão maturado.',
                    'steps' => [
                        'Prepare a base do risotto de parmesão incorporando caldo quente gradualmente por 16 minutos.',
                        'Sele os medalhões em frigideira quente com manteiga e tomilho até o ponto desejado.',
                        'Sirva o risotto cremoso com o medalhão fatiado e redução do próprio cozimento.',
                    ],
                ],
                'dessert' => [
                    'title' => 'Ganache Morna de Chocolate Belga com Framboesas e Pistache',
                    'time' => '10 min',
                    'summary' => 'Sobremesa rápida e intensa finalizada com pistaches tostados e acidez fresca das framboesas.',
                    'steps' => [
                        'Aqueça creme de leite fresco e despeje sobre chocolate meio amargo picado até emulsionar.',
                        'Divida em taças pequenas e decore com framboesas frescas e pistache picado.',
                    ],
                ],
            ],
            'shopping_list' => [
                [
                    'aisle' => 'Hortifrúti & Ervas Frescas',
                    'items' => [
                        ['name' => 'Tomates-cereja, manjericão e framboesas', 'qty' => '250g / 1 maço'],
                    ],
                ],
                [
                    'aisle' => 'Açougue & Queijos Especiais',
                    'items' => [
                        ['name' => 'Medalhões de filé mignon', 'qty' => '2 unidades (400g)'],
                        ['name' => 'Burrata fresca e parmesão maturado', 'qty' => '1 un / 120g'],
                    ],
                ],
                [
                    'aisle' => 'Mercearia Fina',
                    'items' => [
                        ['name' => 'Arroz Arbório ou Carnaroli e chocolate 70%', 'qty' => '300g / 150g'],
                    ],
                ],
            ],
        ];
    }

    /**
     * Return a seafood-focused menu tailored when the companion loves seafood, with optional fries & chocolate touches.
     *
     * @return array<string, mixed>
     */
    private function seafoodCoastalMenu(bool $wantsFries, bool $wantsChocolate): array
    {
        $starter = $wantsFries
            ? [
                'title' => 'Fritas Artesanais Crocantes com Alecrim e Aioli de Limão Siciliano',
                'time' => '15 min',
                'summary' => 'Batatas asterix bem crocantes servidas para compartilhar com aioli cítrico fresco e toque de flor de sal.',
                'steps' => [
                    'Corte as batatas em palitos finos, seque bem e leve ao forno alto ou airfryer com azeite até ficarem bem douradas.',
                    'Misture aioli leve com raspas e gotas de limão siciliano.',
                    'Finalize as batatas com alecrim fresco picado e flor de sal na hora de servir.',
                ],
            ]
            : [
                'title' => 'Ceviche Fresco de Peixe Branco com Manga, Coentro e Limão',
                'time' => '12 min',
                'summary' => 'Cubos frescos marinados na hora em leche de tigre cítrica com cebola roxa crocante.',
                'steps' => [
                    'Corte 250g de peixe branco fresco em cubos pequenos e mantenha bem gelado.',
                    'Misture suco de limão tahiti, sal, cebola roxa em pétalas finas e coentro fresco.',
                    'Sirva imediatamente em taças geladas com fios de azeite extra virgem.',
                ],
            ];

        $dessert = $wantsChocolate
            ? $this->belgianChocolateDessert()
            : [
                'title' => 'Panna Cotta de Baunilha com Calda Cítrica de Maracujá',
                'time' => '10 min',
                'summary' => 'Creme leve e sedoso contrastado pela acidez aromática do maracujá fresco.',
                'steps' => [
                    'Aqueça creme de leite fresco com baunilha, dissolva gelatina hidratada e leve para gelar.',
                    'Reduza polpa de maracujá com açúcar por 4 minutos e cubra o creme frio ao servir.',
                ],
            ];

        return [
            'dossier_title' => 'Experiência de Frutos do Mar Sob Medida',
            'prep_time_minutes' => 45,
            'menu' => [
                'starter' => $starter,
                'main_course' => [
                    'title' => 'Camarões Salteados na Manteiga de Alho e Limão com Risotto Cremoso',
                    'time' => '22 min',
                    'summary' => 'Camarões suculentos selados em fogo alto servidos sobre risotto aveludado de limão siciliano e ervas frescas.',
                    'steps' => [
                        'Cozinhe 240g de arroz carnaroli em caldo quente de legumes ou peixe até ponto al dente cremoso.',
                        'Tempere 350g de camarões limpos com sal, pimenta e raspas de limão siciliano.',
                        'Sele os camarões em manteiga e azeite por 2 minutos de cada lado com alho laminado.',
                        'Monte os pratos com o risotto cremoso, os camarões dourados e salsinha fresca por cima.',
                    ],
                ],
                'dessert' => $dessert,
            ],
            'shopping_list' => [
                [
                    'aisle' => 'Peixaria & Frutos do Mar',
                    'items' => [
                        ['name' => 'Camarões grandes limpos', 'qty' => '350g'],
                    ],
                ],
                [
                    'aisle' => 'Hortifrúti & Ervas Frescas',
                    'items' => [
                        ['name' => $wantsFries ? 'Batata asterix, alecrim e limão siciliano' : 'Limão siciliano, coentro e cebola roxa', 'qty' => $wantsFries ? '500g / 2 un' : '3 un / 1 maço'],
                    ],
                ],
                [
                    'aisle' => 'Mercearia & Sobremesa',
                    'items' => [
                        ['name' => 'Arroz Carnaroli ou Arbório', 'qty' => '300g'],
                        ['name' => $wantsChocolate ? 'Chocolate meio amargo 70% e creme de leite fresco' : 'Creme de leite fresco e maracujá', 'qty' => '150g / 250ml'],
                    ],
                ],
            ],
        ];
    }

    /**
     * Return a rich Belgian chocolate dessert course for chocolate lovers.
     *
     * @return array<string, mixed>
     */
    private function belgianChocolateDessert(): array
    {
        return [
            'title' => 'Ganache Morna de Chocolate Belga com Flor de Sal e Frutas Vermelhas',
            'time' => '10 min',
            'summary' => 'Creme intenso e aveludado de chocolate meio amargo finalizado com contraste delicado de flor de sal.',
            'steps' => [
                'Aqueça 200ml de creme de leite fresco sem ferver e despeje sobre 150g de chocolate meio amargo picado.',
                'Misture delicadamente até formar uma ganache brilhante e lisa.',
                'Divida em taças pequenas e finalize com flor de sal e frutas vermelhas frescas.',
            ],
        ];
    }

    /**
     * Build an in-memory Beverage fallback record if the database has not been seeded yet.
     */
    private function fallbackCatalogRecord(): Beverage
    {
        $beverage = new Beverage([
            'name' => 'Garzón Reserva Pinot Noir',
            'slug' => 'garzon-reserva-pinot-noir',
            'category' => 'wine',
            'style_or_grape' => 'Pinot Noir',
            'origin' => 'Maldonado, Uruguai',
            'vintage_or_age' => '2022',
            'ideal_temp' => '15°C',
            'glassware' => 'Taça Borgonha de bojo amplo',
            'sensory_profile' => [
                'visual' => 'Rubi translúcido brilhante com reflexos granada.',
                'aroma' => 'Cereja fresca, framboesa silvestre e leve toque mineral.',
                'palate' => 'Corpo médio-leve, acidez vibrante e taninos sedosos.',
                'finish' => 'Final limpo e persistente com notas de frutas vermelhas.',
                'intensity' => 3,
            ],
            'tasting_ritual' => 'Refrigere a garrafa por 20 minutos antes de servir na taça Borgonha.',
            'purchase_url' => 'https://wa.me/5561992002001?text=Pedido+Gustus:+Garzon+Reserva+Pinot+Noir',
        ]);

        return $beverage;
    }
}

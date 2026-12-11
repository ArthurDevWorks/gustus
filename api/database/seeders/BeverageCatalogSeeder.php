<?php

namespace Database\Seeders;

use App\Models\Beverage;
use App\Models\Place;
use Illuminate\Database\Seeder;

/**
 * Idempotent seeder for original beverages (wines, whiskies, sparkling, spirits, zero-alcohol)
 * and curated drinks with ingredients, Brasília offering establishments, and recommended base labels.
 */
class BeverageCatalogSeeder extends Seeder
{
    /**
     * Seed original beverages and signature drinks with relational links to places and base labels.
     */
    public function run(): void
    {
        $placesBySlug = Place::query()
            ->pluck('id', 'slug')
            ->all();

        $definitions = $this->beverageDefinitions($placesBySlug);
        $beveragesBySlug = [];

        $webPublicDir = base_path('../web/public');
        $canInspectWebPublic = is_dir($webPublicDir);

        foreach ($definitions as $entry) {
            $data = $entry['attributes'];
            $slug = $data['slug'];

            $relativeImagePath = "/images/beverages/{$slug}.jpg";
            $fallbackImagePath = $entry['fallback_image_url'] ?? null;

            if ($canInspectWebPublic) {
                if (is_file($webPublicDir.$relativeImagePath)) {
                    $data['image_url'] = $relativeImagePath;
                } elseif (is_string($fallbackImagePath) && is_file($webPublicDir.$fallbackImagePath)) {
                    $data['image_url'] = $fallbackImagePath;
                } else {
                    $data['image_url'] ??= null;
                }
            } else {
                $data['image_url'] = $fallbackImagePath ?? $relativeImagePath;
            }

            $relativeBottlePath = "/images/bottles/{$slug}.jpg";
            if ($canInspectWebPublic && is_file($webPublicDir.$relativeBottlePath)) {
                $data['bottle_image_url'] = $relativeBottlePath;
            } else {
                $data['bottle_image_url'] ??= null;
            }

            $beverage = Beverage::updateOrCreate(
                ['slug' => $slug],
                $data
            );

            $beveragesBySlug[$slug] = $beverage;
        }

        foreach ($definitions as $entry) {
            $slug = $entry['attributes']['slug'];
            $beverage = $beveragesBySlug[$slug] ?? null;

            if (! $beverage instanceof Beverage) {
                continue;
            }

            $offeringPlaceIds = [];
            foreach ($entry['offering_place_slugs'] ?? [] as $placeSlug) {
                if (isset($placesBySlug[$placeSlug])) {
                    $offeringPlaceIds[] = $placesBySlug[$placeSlug];
                }
            }

            $beverage->offeringPlaces()->sync($offeringPlaceIds);

            $recommendedSync = [];
            foreach ($entry['recommended_bases'] ?? [] as $index => $baseRecommendation) {
                $baseSlug = $baseRecommendation['slug'];
                $baseModel = $beveragesBySlug[$baseSlug] ?? null;

                if ($baseModel instanceof Beverage) {
                    $recommendedSync[$baseModel->id] = [
                        'note' => $baseRecommendation['note'] ?? null,
                        'sort_order' => $index + 1,
                    ];
                }
            }

            $beverage->recommendedBaseBeverages()->sync($recommendedSync);
        }
    }

    /**
     * Build original beverage labels and signature drinks definitions.
     *
     * @param  array<string, string>  $placesBySlug
     * @return list<array<string, mixed>>
     */
    private function beverageDefinitions(array $placesBySlug): array
    {
        $adegaCerradoId = $placesBySlug['adega-emporio-cerrado'] ?? null;
        $casaMalteId = $placesBySlug['casa-do-malte-brasilia'] ?? null;
        $cavePlanaltoId = $placesBySlug['cave-planalto-selecoes'] ?? null;

        return [
            // =====================================================================
            // BEBIDAS ORIGINAIS — WHISKIES
            // =====================================================================
            [
                'attributes' => [
                    'name' => 'Old Parr 12 Anos',
                    'slug' => 'old-parr-12-anos',
                    'category' => 'whisky',
                    'kind' => Beverage::KIND_ORIGINAL,
                    'style_or_grape' => 'Blended Scotch Whisky',
                    'origin' => 'Speyside & Highlands, Escócia',
                    'vintage_or_age' => '12 Anos',
                    'abv' => 40.0,
                    'ideal_temp' => '18°C',
                    'glassware' => 'Copo Glencairn ou Tumbler baixo',
                    'sensory_profile' => [
                        'visual' => 'Âmbar dourado luminoso com reflexos de mel silvestre.',
                        'aroma' => 'Folhas frescas, maçã verde madura, mel floral, caramelo suave e leve toque defumado de turfa.',
                        'palate' => 'Macio, aveludado e frutado, combinando pêssego maduro, framboesa, malte doce e carvalho equilibrado.',
                        'finish' => 'Limpo, quente e levemente apimentado com final persistente de baunilha.',
                        'intensity' => 3,
                    ],
                    'tasting_ritual' => 'Aprecie puro em copo Glencairn ou com uma única pedra grande de gelo translúcido. Após o primeiro gole, adicione algumas gotas de água mineral sem gás para abrir as notas de frutas maduras e mel.',
                    'history' => 'Criado em 1871 pelos irmãos James e Samuel Greenlees em homenagem a Thomas Parr — lendário inglês que teria vivido 152 anos —, o Old Parr 12 Anos tem como coração o malte Cragganmore de Speyside. Sua garrafa craquelada de vidro âmbar tornou-se ícone de longevidade e celebração na América Latina.',
                    'ingredients' => null,
                    'pairing_tags' => ['queijos-curados', 'carnes-grelhadas', 'chocolate-ao-leite', 'whisky-sour'],
                    'partner_place_id' => $casaMalteId,
                    'purchase_url' => 'https://wa.me/5561992002002?text=Pedido+Gustus:+Old+Parr+12+Anos',
                ],
                'fallback_image_url' => '/images/beverages/glenmorangie-lasanta-12.jpg',
                'offering_place_slugs' => ['casa-do-malte-brasilia', 'orilley-jazz-whisky-pub', 'the-oak-blues-speakeasy', 'old-barrel-country-malt', 'oliver-brasilia', 'vino-e-brasa-bistro'],
            ],
            [
                'attributes' => [
                    'name' => "Buchanan's DeLuxe 12 Anos",
                    'slug' => 'buchanans-deluxe-12-anos',
                    'category' => 'whisky',
                    'kind' => Beverage::KIND_ORIGINAL,
                    'style_or_grape' => 'Blended Scotch Whisky',
                    'origin' => 'Speyside, Escócia',
                    'vintage_or_age' => '12 Anos',
                    'abv' => 40.0,
                    'ideal_temp' => '17°C',
                    'glassware' => 'Copo Glencairn ou Old Fashioned',
                    'sensory_profile' => [
                        'visual' => 'Ouro velho brilhante e cristalino.',
                        'aroma' => 'Casca de laranja fresca, tangerina, mel de flor de laranjeira e toque sutil de chocolate ao leite.',
                        'palate' => 'Leve, cítrico e sedoso, destacando notas de laranja cristalizada, caramelo fino e madeira doce.',
                        'finish' => 'Suave, refrescante e equilibrado, com retrogosto cítrico e discreto defumado.',
                        'intensity' => 3,
                    ],
                    'tasting_ritual' => 'Sirva puro ou sobre gelo translúcido com uma fina torção de casca de laranja-bahia para ressaltar o caráter cítrico característico do blend.',
                    'history' => 'Fundada em 1884 por James Buchanan em Londres, a casa nasceu com a missão de criar um Scotch elegante e acessível aos salões britânicos — chegando a fornecer para a Câmara dos Comuns e para a Família Real. Seu corte clássico privilegia maltes delicados de Speyside, como Dalwhinnie.',
                    'ingredients' => null,
                    'pairing_tags' => ['entradas-defumadas', 'queijos-medios', 'frutas-citricas', 'whisky-sour'],
                    'partner_place_id' => $casaMalteId,
                    'purchase_url' => 'https://wa.me/5561992002002?text=Pedido+Gustus:+Buchanans+DeLuxe+12+Anos',
                ],
                'fallback_image_url' => '/images/beverages/lagavulin-16-anos.jpg',
                'offering_place_slugs' => ['casa-do-malte-brasilia', 'orilley-jazz-whisky-pub', 'the-oak-blues-speakeasy', 'old-barrel-country-malt', 'sante-lago', 'oliver-brasilia'],
            ],
            [
                'attributes' => [
                    'name' => "Jack Daniel's Old No. 7",
                    'slug' => 'jack-daniels-old-no-7',
                    'category' => 'whisky',
                    'kind' => Beverage::KIND_ORIGINAL,
                    'style_or_grape' => 'Tennessee Whiskey',
                    'origin' => 'Lynchburg, Tennessee - EUA',
                    'vintage_or_age' => 'Old No. 7',
                    'abv' => 40.0,
                    'ideal_temp' => '16°C',
                    'glassware' => 'Copo Old Fashioned',
                    'sensory_profile' => [
                        'visual' => 'Âmbar acobreado intenso.',
                        'aroma' => 'Baunilha tostada, caramelo de milho, banana madura e madeira de carvalho carbonizado.',
                        'palate' => 'Equilíbrio marcante entre doçura de caramelo, notas de nozes, especiarias quentes e suavidade aveludada.',
                        'finish' => 'Médio, limpo e levemente defumado pela filtragem em carvão de bordo.',
                        'intensity' => 3,
                    ],
                    'tasting_ritual' => 'Aprecie com um cubo grande de gelo para evidenciar a baunilha e o caramelo, ou utilize como base clássica em coquetéis cítricos como o Whisky Sour.',
                    'history' => 'Registrada oficialmente em 1866 por Jasper Newton "Jack" Daniel em Lynchburg, é a destilaria mais antiga registrada nos Estados Unidos. Seu diferencial histórico é o Lincoln County Process: antes de descansar em barris novos de carvalho americano, o destilado passa gota a gota por três metros de carvão de madeira de bordo.',
                    'ingredients' => null,
                    'pairing_tags' => ['costela', 'churrasco', 'sobremesas-caramelo', 'whisky-sour'],
                    'partner_place_id' => $casaMalteId,
                    'purchase_url' => 'https://wa.me/5561992002002?text=Pedido+Gustus:+Jack+Daniels+Old+No+7',
                ],
                'fallback_image_url' => '/images/beverages/woodford-reserve-double-oaked.jpg',
                'offering_place_slugs' => ['casa-do-malte-brasilia', 'old-barrel-country-malt', 'orilley-jazz-whisky-pub', 'the-oak-blues-speakeasy', 'bloco-c-cozinha', 'vino-e-brasa-bistro'],
            ],
            [
                'attributes' => [
                    'name' => 'Glenmorangie Lasanta 12 Anos',
                    'slug' => 'glenmorangie-lasanta-12',
                    'category' => 'whisky',
                    'kind' => Beverage::KIND_ORIGINAL,
                    'style_or_grape' => 'Single Malt Highland (Sherry Cask)',
                    'origin' => 'Highlands, Escócia',
                    'vintage_or_age' => '12 Anos',
                    'abv' => 43.0,
                    'ideal_temp' => '18°C',
                    'glassware' => 'Copo Glencairn',
                    'sensory_profile' => [
                        'visual' => 'Âmbar dourado intenso com reflexos acobreados.',
                        'aroma' => 'Passas, mel de laranjeira, nozes tostadas e chocolate ao leite.',
                        'palate' => 'Cremoso e quente, revelando caramelo salgado, especiarias doces e laranja cristalizada.',
                        'finish' => 'Longo e aveludado com notas persistentes de jerez e avelã.',
                        'intensity' => 4,
                    ],
                    'tasting_ritual' => 'Sirva 40ml no copo Glencairn sem gelo. Aqueça levemente a base com as mãos, cheire com a boca entreaberta para evitar o choque alcoólico e adicione 3 gotas de água filtrada após o primeiro gole para abrir os aromas de jerez.',
                    'history' => 'Destilado desde 1843 em Tain nos alambiques de cobre mais altos da Escócia (com 5,14 metros, altura equivalente à de uma girafa), o Lasanta significa "calor e paixão" em gaélico escocês. Amadurece 10 anos em barris de bourbon e finaliza 2 anos em cascos de jerez Oloroso e Pedro Ximénez.',
                    'ingredients' => null,
                    'pairing_tags' => ['chocolate-amargo', 'queijos-azuis', 'sobremesas', 'digestivo'],
                    'partner_place_id' => $casaMalteId,
                    'purchase_url' => 'https://wa.me/5561992002002?text=Pedido+Gustus:+Glenmorangie+Lasanta+12',
                ],
                'offering_place_slugs' => ['casa-do-malte-brasilia', 'orilley-jazz-whisky-pub', 'the-oak-blues-speakeasy', 'authoral-cozinha'],
            ],
            [
                'attributes' => [
                    'name' => 'Lagavulin 16 Anos Islay Single Malt',
                    'slug' => 'lagavulin-16-anos',
                    'category' => 'whisky',
                    'kind' => Beverage::KIND_ORIGINAL,
                    'style_or_grape' => 'Single Malt Turfa (Islay)',
                    'origin' => 'Islay, Escócia',
                    'vintage_or_age' => '16 Anos',
                    'abv' => 43.0,
                    'ideal_temp' => '19°C',
                    'glassware' => 'Copo Glencairn ou Tumbler baixo',
                    'sensory_profile' => [
                        'visual' => 'Âmbar escuro profundo como chá preto concentrado.',
                        'aroma' => 'Fumaça de lareira, brisa marinha, iodo elegante e figo seco.',
                        'palate' => 'Rico e oleoso, equilibrando turfa defumada com doçura de malte e frutas secas.',
                        'finish' => 'Muito longo, defumado e levemente salino.',
                        'intensity' => 5,
                    ],
                    'tasting_ritual' => 'Beba em ambiente calmo à meia-luz. Faça uma primeira cheirada a 2cm da borda do copo, dê um gole minúsculo para acostumar o paladar à turfa e saboreie a evolução da fumaça com o calor.',
                    'history' => 'Localizada na baía rochosa da costa sul de Islay desde 1816, a destilaria Lagavulin é célebre pela destilação extraordinariamente lenta em alambiques em formato de pera. Seus 16 anos de maturação à beira-mar definem o arquétipo do single malt turfado escocês.',
                    'ingredients' => null,
                    'pairing_tags' => ['carnes-defumadas', 'queijo-roquefort', 'chocolate-70', 'noite-fria'],
                    'partner_place_id' => $casaMalteId,
                    'purchase_url' => 'https://wa.me/5561992002002?text=Pedido+Gustus:+Lagavulin+16',
                ],
                'offering_place_slugs' => ['casa-do-malte-brasilia', 'the-oak-blues-speakeasy', 'orilley-jazz-whisky-pub', 'vino-e-brasa-bistro'],
            ],
            [
                'attributes' => [
                    'name' => 'Woodford Reserve Double Oaked',
                    'slug' => 'woodford-reserve-double-oaked',
                    'category' => 'whisky',
                    'kind' => Beverage::KIND_ORIGINAL,
                    'style_or_grape' => 'Kentucky Straight Bourbon',
                    'origin' => 'Kentucky, EUA',
                    'vintage_or_age' => 'Dupla Maturação',
                    'abv' => 43.2,
                    'ideal_temp' => '18°C',
                    'glassware' => 'Copo Tumbler pesado ou Glencairn',
                    'sensory_profile' => [
                        'visual' => 'Mogno escuro luminoso.',
                        'aroma' => 'Xarope de bordo, baunilha intensa, açúcar mascavo e carvalho tostado.',
                        'palate' => 'Encorpado e macio, com notas de crème brûlée, maçã assada e noz-moscada.',
                        'finish' => 'Cremoso, doce-especiado e prolongado.',
                        'intensity' => 4,
                    ],
                    'tasting_ritual' => 'Pode ser apreciado puro ou sobre uma única esfera grande de gelo cristalino, permitindo diluição lenta enquanto acompanha a sobremesa.',
                    'history' => 'Produzido na histórica destilaria de pedra calcária em Versailles, Kentucky (cujas origens remontam a 1812), o Double Oaked passa por dois barris novos de carvalho branco americano — o segundo profundamente tostado e levemente carbonizado para extrair camadas extras de baunilha e caramelo.',
                    'ingredients' => null,
                    'pairing_tags' => ['sobremesas-caramelo', 'pecan-pie', 'costela', 'old-fashioned'],
                    'partner_place_id' => $casaMalteId,
                    'purchase_url' => 'https://wa.me/5561992002002?text=Pedido+Gustus:+Woodford+Double+Oaked',
                ],
                'offering_place_slugs' => ['casa-do-malte-brasilia', 'old-barrel-country-malt', 'the-oak-blues-speakeasy', 'orilley-jazz-whisky-pub', 'authoral-cozinha', 'bloco-c-cozinha'],
            ],

            // =====================================================================
            // BEBIDAS ORIGINAIS — VINHOS
            // =====================================================================
            [
                'attributes' => [
                    'name' => 'Garzón Reserva Pinot Noir',
                    'slug' => 'garzon-reserva-pinot-noir',
                    'category' => 'wine',
                    'kind' => Beverage::KIND_ORIGINAL,
                    'style_or_grape' => 'Pinot Noir',
                    'origin' => 'Maldonado, Uruguai',
                    'vintage_or_age' => '2022',
                    'abv' => 13.5,
                    'ideal_temp' => '15°C',
                    'glassware' => 'Taça Borgonha de bojo amplo',
                    'sensory_profile' => [
                        'visual' => 'Rubi translúcido brilhante com reflexos granada.',
                        'aroma' => 'Cereja fresca, framboesa silvestre, pétala de rosa e leve toque mineral.',
                        'palate' => 'Corpo médio-leve, acidez vibrante e taninos sedosos muito elegantes.',
                        'finish' => 'Final limpo e persistente com notas de frutas vermelhas e especiarias suaves.',
                        'intensity' => 3,
                    ],
                    'tasting_ritual' => 'Refrigere a garrafa por 20 minutos antes de abrir. Sirva até um terço do bojo da taça Borgonha e gire suavemente para liberar os aromas florais antes do primeiro gole.',
                    'history' => 'Nascido nas colinas graníticas de Maldonado a apenas 18 quilômetros do Oceano Atlântico, este Pinot Noir da Bodega Garzón reflete a brisa marítima constante que preserva a frescura e a delicadeza aromática da uva, com consultoria do renomado enólogo italiano Alberto Antonini.',
                    'ingredients' => null,
                    'pairing_tags' => ['risotto-cogumelos', 'pato', 'carpaccio', 'massas-leves'],
                    'partner_place_id' => $adegaCerradoId,
                    'purchase_url' => 'https://wa.me/5561992002001?text=Pedido+Gustus:+Garzon+Reserva+Pinot+Noir',
                ],
                'offering_place_slugs' => ['adega-emporio-cerrado', 'villa-tevere', 'nossa-cozinha-bistro'],
            ],
            [
                'attributes' => [
                    'name' => 'Catena Zapata Malbec Argentino',
                    'slug' => 'catena-zapata-malbec',
                    'category' => 'wine',
                    'kind' => Beverage::KIND_ORIGINAL,
                    'style_or_grape' => 'Malbec',
                    'origin' => 'Mendoza, Argentina',
                    'vintage_or_age' => '2021',
                    'abv' => 14.0,
                    'ideal_temp' => '17°C',
                    'glassware' => 'Taça Bordeaux',
                    'sensory_profile' => [
                        'visual' => 'Púrpura profundo e opaco com halo violáceo.',
                        'aroma' => 'Amora madura, violeta, cacau amargo e baunilha discreta do carvalho.',
                        'palate' => 'Aveludado e estruturado, com taninos maduros e ótima suculência.',
                        'finish' => 'Longo e envolvente com retrogosto de fruta negra e chocolate.',
                        'intensity' => 5,
                    ],
                    'tasting_ritual' => 'Decante por 30 minutos para oxigenar o vinho e suavizar a estrutura. Aprecie em pequenos goles intercalando com carnes ou queijos curados.',
                    'history' => 'A família Catena, imigrante italiana estabelecida em Mendoza desde 1902, revolucionou o vinho sul-americano ao plantar Malbec em altitudes extremas nos Andes. O rótulo homenageia a trajetória histórica da casta da França à Argentina, simbolizando a maturidade dos vinhedos de altitude.',
                    'ingredients' => null,
                    'pairing_tags' => ['carnes-vermelhas', 'cordeiro', 'queijos-curados'],
                    'partner_place_id' => $adegaCerradoId,
                    'purchase_url' => 'https://wa.me/5561992002001?text=Pedido+Gustus:+Catena+Malbec',
                ],
                'offering_place_slugs' => ['adega-emporio-cerrado', 'vino-e-brasa-bistro', 'oliver-brasilia'],
            ],
            [
                'attributes' => [
                    'name' => 'Cloudy Bay Sauvignon Blanc',
                    'slug' => 'cloudy-bay-sauvignon-blanc',
                    'category' => 'wine',
                    'kind' => Beverage::KIND_ORIGINAL,
                    'style_or_grape' => 'Sauvignon Blanc',
                    'origin' => 'Marlborough, Nova Zelândia',
                    'vintage_or_age' => '2023',
                    'abv' => 13.0,
                    'ideal_temp' => '9°C',
                    'glassware' => 'Taça Vinho Branco',
                    'sensory_profile' => [
                        'visual' => 'Amarelo palha límpido com reflexos esverdeados.',
                        'aroma' => 'Maracujá fresco, lima da pérsia, folha de tomate e toque herbáceo.',
                        'palate' => 'Crocante, refrescante e com acidez elétrica perfeitamente equilibrada.',
                        'finish' => 'Cítrico e salino, deixando o paladar limpo para a próxima garfada.',
                        'intensity' => 4,
                    ],
                    'tasting_ritual' => 'Mantenha a garrafa em balde com água e gelo durante o jantar. Sinta primeiro o aroma cítrico intenso antes de provar.',
                    'history' => 'Fundada em 1985 como uma das cinco primeiras vinícolas de Marlborough, a Cloudy Bay colocou a Nova Zelândia no mapa mundial do vinho com sua primeira safra de Sauvignon Blanc, definindo o estilo vibrante, tropical e mineral celebrado em todo o mundo.',
                    'ingredients' => null,
                    'pairing_tags' => ['ceviche', 'peixes-grelhados', 'queijo-de-cabra', 'saladas'],
                    'partner_place_id' => $cavePlanaltoId,
                    'purchase_url' => 'https://wa.me/5561992002003?text=Pedido+Gustus:+Cloudy+Bay+Sauvignon+Blanc',
                ],
                'offering_place_slugs' => ['cave-planalto-selecoes', 'taypa-sabores-del-peru', 'soho-pontao'],
            ],
            [
                'attributes' => [
                    'name' => 'Whispering Angel Côtes de Provence',
                    'slug' => 'whispering-angel-rose',
                    'category' => 'wine',
                    'kind' => Beverage::KIND_ORIGINAL,
                    'style_or_grape' => 'Grenache, Cinsault & Rolle',
                    'origin' => 'Provence, França',
                    'vintage_or_age' => '2023',
                    'abv' => 13.0,
                    'ideal_temp' => '10°C',
                    'glassware' => 'Taça Tulipa de Branco',
                    'sensory_profile' => [
                        'visual' => 'Rosa pálido translúcido, quase salmão cristalino.',
                        'aroma' => 'Pêssego branco, morango fresco e flores brancas delicadas.',
                        'palate' => 'Seco, macio e refrescante, sem arestas nem dulçor residual.',
                        'finish' => 'Delicado e mineral com leve toque cítrico.',
                        'intensity' => 2,
                    ],
                    'tasting_ritual' => 'Sirva bem gelado ao abrir a noite. Ideal para harmonizar conversas iniciais com entradas frias ou tábuas leves.',
                    'history' => 'Elaborado no histórico Château d’Esclans, na Provença francesa, o Whispering Angel transformou a percepção global dos vinhos rosés a partir de 2006, provando que o estilo pálido e seco pode entregar finesse gastronômica de altíssimo nível.',
                    'ingredients' => null,
                    'pairing_tags' => ['entradas-frias', 'frutos-do-mar', 'queijos-frescos'],
                    'partner_place_id' => $adegaCerradoId,
                    'purchase_url' => 'https://wa.me/5561992002001?text=Pedido+Gustus:+Whispering+Angel',
                ],
                'offering_place_slugs' => ['adega-emporio-cerrado', 'sante-lago', 'dom-francisco-orla'],
            ],

            // =====================================================================
            // BEBIDAS ORIGINAIS — ESPUMANTES
            // =====================================================================
            [
                'attributes' => [
                    'name' => 'Cave Geisse Blanc de Blancs Brut',
                    'slug' => 'cave-geisse-blanc-de-blancs',
                    'category' => 'sparkling',
                    'kind' => Beverage::KIND_ORIGINAL,
                    'style_or_grape' => 'Chardonnay (Método Tradicional)',
                    'origin' => 'Pinto Bandeira, RS - Brasil',
                    'vintage_or_age' => '2020',
                    'abv' => 12.0,
                    'ideal_temp' => '7°C',
                    'glassware' => 'Taça Tulipa de Espumante',
                    'sensory_profile' => [
                        'visual' => 'Dourado claro com perlage fino, contínuo e cremoso.',
                        'aroma' => 'Brioche tostado, maçã verde, amêndoas e casca de limão siciliano.',
                        'palate' => 'Cremoso na entrada com acidez vibrante e textura elegante.',
                        'finish' => 'Refrescante e sofisticado com toque de panificação.',
                        'intensity' => 3,
                    ],
                    'tasting_ritual' => 'Prefira taça tulipa em vez de flute estreita para sentir toda a complexidade aromática de brioche. Gire o fundo da garrafa suavemente ao abrir.',
                    'history' => 'Fundada em 1979 pelo enólogo chileno Mario Geisse em Pinto Bandeira (RS), a Cave Geisse foi pioneira no terroir que conquistou a primeira Denominação de Origem exclusiva para espumantes do Novo Mundo, usando segunda fermentação em garrafa com longo contato sobre borras.',
                    'ingredients' => null,
                    'pairing_tags' => ['celebracao', 'boas-vindas', 'ostras', 'risotto-limao'],
                    'partner_place_id' => $adegaCerradoId,
                    'purchase_url' => 'https://wa.me/5561992002001?text=Pedido+Gustus:+Cave+Geisse+Blanc+de+Blancs',
                ],
                'offering_place_slugs' => ['adega-emporio-cerrado', 'villa-tevere', 'dom-francisco-orla'],
            ],
            [
                'attributes' => [
                    'name' => 'Chandon Excellence Cuvée Prestige',
                    'slug' => 'chandon-excellence-cuvee',
                    'category' => 'sparkling',
                    'kind' => Beverage::KIND_ORIGINAL,
                    'style_or_grape' => 'Pinot Noir & Chardonnay',
                    'origin' => 'Garibaldi, RS - Brasil',
                    'vintage_or_age' => '24 meses sur lie',
                    'abv' => 12.0,
                    'ideal_temp' => '8°C',
                    'glassware' => 'Taça Tulipa',
                    'sensory_profile' => [
                        'visual' => 'Amarelo dourado brilhante com borbulhas delicadas.',
                        'aroma' => 'Pera madura, mel silvestre, frutas secas e pão quente.',
                        'palate' => 'Estruturado e equilibrado, unindo frescor e cremosidade.',
                        'finish' => 'Elegante com persistência frutada.',
                        'intensity' => 3,
                    ],
                    'tasting_ritual' => 'Resfrie por pelo menos 3 horas na geladeira antes de servir. Excelente para brindar datas comemorativas no início ou ao longo do jantar.',
                    'history' => 'Trazida pela maison Moët & Chandon à Serra Gaúcha em 1973, a linha Excellence combina uvas Chardonnay e Pinot Noir selecionadas em Garibaldi com maturação prolongada sobre leveduras, celebrando mais de cinco décadas de savoir-faire francês em solo brasileiro.',
                    'ingredients' => null,
                    'pairing_tags' => ['celebracao', 'entradas', 'aves', 'massas-cremosas'],
                    'partner_place_id' => $cavePlanaltoId,
                    'purchase_url' => 'https://wa.me/5561992002003?text=Pedido+Gustus:+Chandon+Excellence',
                ],
                'fallback_image_url' => '/images/beverages/cave-geisse-blanc-de-blancs.jpg',
                'offering_place_slugs' => ['cave-planalto-selecoes', 'sante-lago', 'osteria-sudoeste'],
            ],

            // =====================================================================
            // BEBIDAS ORIGINAIS — DESTILADOS & ZERO ÁLCOOL
            // =====================================================================
            [
                'attributes' => [
                    'name' => 'Gin Botânico Amázzoni Rio Negro',
                    'slug' => 'gin-amazzoni-rio-negro',
                    'category' => 'spirit',
                    'kind' => Beverage::KIND_ORIGINAL,
                    'style_or_grape' => 'London Dry Botânico Brasileiro',
                    'origin' => 'Rio de Janeiro, Brasil',
                    'vintage_or_age' => 'Lote Artesanal',
                    'abv' => 51.0,
                    'ideal_temp' => '6°C (em drink)',
                    'glassware' => 'Taça Balão ou Copo Martini',
                    'sensory_profile' => [
                        'visual' => 'Cristalino e brilhante.',
                        'aroma' => 'Zimbro intenso, maxixe, cacau, castanha-do-pará e limão cravo.',
                        'palate' => 'Potente, sedoso e exuberante em botânicos amazônicos.',
                        'finish' => 'Longo, cítrico e levemente apimentado.',
                        'intensity' => 4,
                    ],
                    'tasting_ritual' => 'Para apreciar os botânicos puros, prepare um Dry Martini bem gelado ou um Gin Tônica com tônica seca neutra e apenas uma fita de casca de limão siciliano.',
                    'history' => 'Nascido em uma fazenda histórica de 1753 no Vale do Paraíba fluminense, o Amázzoni foi a primeira destilaria artesanal dedicada exclusivamente ao gin no Brasil. A edição Rio Negro intensifica o zimbro e os botânicos nativos como cipó-cravo, vitória-régia, cacau e castanha-do-pará.',
                    'ingredients' => null,
                    'pairing_tags' => ['ceviches', 'crudos', 'azeitonas', 'tarde-quente'],
                    'partner_place_id' => $casaMalteId,
                    'purchase_url' => 'https://wa.me/5561992002002?text=Pedido+Gustus:+Amazzoni+Rio+Negro',
                ],
                'offering_place_slugs' => ['casa-do-malte-brasilia', 'soho-pontao', 'taypa-sabores-del-peru'],
            ],
            [
                'attributes' => [
                    'name' => 'Elixir Botânico de Hibisco & Zimbro (Zero Álcool)',
                    'slug' => 'elixir-hibisco-zimbro-zero',
                    'category' => 'non_alcoholic',
                    'kind' => Beverage::KIND_ORIGINAL,
                    'style_or_grape' => 'Destilado Botânico Não Alcoólico',
                    'origin' => 'Curadoria Botânica Brasil',
                    'vintage_or_age' => 'Fresco',
                    'abv' => 0.0,
                    'ideal_temp' => '6°C',
                    'glassware' => 'Taça Copa ou Tumbler alto',
                    'sensory_profile' => [
                        'visual' => 'Rubi intenso translúcido com espuma leve ao servir com água com gás.',
                        'aroma' => 'Flor de hibisco, zimbro fresco, cardamomo e toranja rosa.',
                        'palate' => 'Seco, complexo e gastronomicamente equilibrado sem excesso de açúcar.',
                        'finish' => 'Refrescante com leve adstringência floral.',
                        'intensity' => 3,
                    ],
                    'tasting_ritual' => 'Misture 50ml do elixir com 100ml de água tônica seca e gelo abundante. Finalize com um ramo de alecrim levemente batido nas mãos.',
                    'history' => 'Inspirado no movimento contemporâneo de destilados botânicos zero álcool, este elixir macera flores secas de hibisco, bagas de zimbro e especiarias aromáticas a frio para oferecer a mesma complexidade de um aperitivo clássico sem teor alcoólico.',
                    'ingredients' => null,
                    'pairing_tags' => ['sem-alcool', 'entradas-leves', 'vegetariano', 'peixes'],
                    'partner_place_id' => $cavePlanaltoId,
                    'purchase_url' => 'https://wa.me/5561992002003?text=Pedido+Gustus:+Elixir+Hibisco+Zero',
                ],
                'fallback_image_url' => '/images/beverages/negroni-sbagliato-cerrado.jpg',
                'offering_place_slugs' => ['cave-planalto-selecoes', 'lumina-cozinha-afetiva', 'nossa-cozinha-bistro'],
            ],
            [
                'attributes' => [
                    'name' => 'Suco Integral Uva Bordô Reserva & Especiarias (Zero Álcool)',
                    'slug' => 'uva-bordo-reserva-zero',
                    'category' => 'non_alcoholic',
                    'kind' => Beverage::KIND_ORIGINAL,
                    'style_or_grape' => 'Uva Bordô Prensagem a Frio',
                    'origin' => 'Serra Gaúcha, Brasil',
                    'vintage_or_age' => 'Safra 2024',
                    'abv' => 0.0,
                    'ideal_temp' => '12°C',
                    'glassware' => 'Taça de Vinho Tinto',
                    'sensory_profile' => [
                        'visual' => 'Violáceo profundo e denso.',
                        'aroma' => 'Uva madura fresca, amora e leve nuance de especiaria.',
                        'palate' => 'Aveludado e natural, sem adição de açúcares ou conservantes.',
                        'finish' => 'Frutado e equilibrado, com boa acidez gastronômica.',
                        'intensity' => 4,
                    ],
                    'tasting_ritual' => 'Sirva em taça de vinho tinto resfriada a 12°C com um toque mínimo de água com gás caso prefira textura mais leve.',
                    'history' => 'Elaborado a partir de vinhedos familiares da Serra Gaúcha com uvas Bordô colhidas no auge da maturação fenólica, segue prensagem suave que preserva polifenóis, cor intensa e frescor natural para acompanhar jantares sem álcool.',
                    'ingredients' => null,
                    'pairing_tags' => ['sem-alcool', 'massas', 'risottos', 'queijos'],
                    'partner_place_id' => $cavePlanaltoId,
                    'purchase_url' => 'https://wa.me/5561992002003?text=Pedido+Gustus:+Uva+Bordo+Zero',
                ],
                'fallback_image_url' => '/images/beverages/catena-zapata-malbec.jpg',
                'offering_place_slugs' => ['cave-planalto-selecoes', 'lumina-cozinha-afetiva', 'casa-baco-norte'],
            ],

            // =====================================================================
            // DRINKS & COQUETÉIS (SEPARADOS DAS BEBIDAS ORIGINAIS)
            // =====================================================================
            [
                'attributes' => [
                    'name' => 'Whisky Sour Clássico',
                    'slug' => 'whisky-sour',
                    'category' => 'cocktail',
                    'kind' => Beverage::KIND_DRINK,
                    'style_or_grape' => 'Coquetel Cítrico Clássico (Sour)',
                    'origin' => 'Coquetelaria Clássica Internacional',
                    'vintage_or_age' => 'Preparado na hora',
                    'abv' => 17.5,
                    'ideal_temp' => '4°C',
                    'glassware' => 'Copo Old Fashioned ou Taça Coupe',
                    'sensory_profile' => [
                        'visual' => 'Âmbar dourado luminoso coroado por espuma sedosa de clara e gotas aromáticas de Angostura.',
                        'aroma' => 'Limão siciliano recém-espremido, baunilha do carvalho, especiarias doces e toque floral do bitter.',
                        'palate' => 'Equilíbrio impecável entre a acidez cítrica viva, dulçor macio e a estrutura quente do whisky.',
                        'finish' => 'Cremoso, refrescante e com retrogosto amadeirado limpo.',
                        'intensity' => 3,
                    ],
                    'tasting_ritual' => 'Execute primeiro um dry shake (sem gelo) para emulsificar a espuma, depois bata vigorosamente com gelo cristalino por 12 segundos, faça dupla coagem e finalize com 2 gotas de Angostura desenhadas sobre a espuma.',
                    'history' => 'Nascido no século XIX a partir do costume de marinheiros britânicos de combinar destilados com sucos cítricos e açúcar nas longas travessias, teve sua primeira receita impressa em 1862 no lendário manual "How to Mix Drinks", de Jerry Thomas. Hoje é um dos pilares da coquetelaria mundial.',
                    'ingredients' => [
                        ['name' => 'Whisky (Bourbon, Tennessee ou Blended Scotch)', 'amount' => '60 ml', 'notes' => 'Base estrutural do drink'],
                        ['name' => 'Suco de limão siciliano fresco', 'amount' => '25 ml', 'notes' => 'Acidez vibrante e aroma cítrico'],
                        ['name' => 'Xarope simples de açúcar (1:1)', 'amount' => '20 ml', 'notes' => 'Equilibra o cítrico sem pesar'],
                        ['name' => 'Clara de ovo pasteurizada ou aquafaba', 'amount' => '15 ml', 'notes' => 'Textura aveludada e espuma clássica'],
                        ['name' => 'Angostura Aromatic Bitters', 'amount' => '2 dashes', 'notes' => 'Finalização aromática sobre a espuma'],
                        ['name' => 'Gelo cristalino', 'amount' => 'Q.B.', 'notes' => 'Para batida vigorosa e resfriamento'],
                    ],
                    'pairing_tags' => ['aperitivo', 'entradas-grelhadas', 'queijos-semiduros', 'whisky-sour'],
                    'partner_place_id' => $casaMalteId,
                    'purchase_url' => 'https://wa.me/5561992002002?text=Pedido+Gustus:+Kit+Whisky+Sour',
                ],
                'fallback_image_url' => '/images/beverages/boulevardier-envelhecido.jpg',
                'offering_place_slugs' => [
                    'orilley-jazz-whisky-pub',
                    'the-oak-blues-speakeasy',
                    'old-barrel-country-malt',
                    'authoral-cozinha',
                    'oliver-brasilia',
                    'sante-lago',
                    'bloco-c-cozinha',
                    'casa-do-malte-brasilia',
                ],
                'recommended_bases' => [
                    [
                        'slug' => 'woodford-reserve-double-oaked',
                        'note' => 'Traz baunilha intensa e caramelo tostado que criam contraste rico com o limão siciliano.',
                    ],
                    [
                        'slug' => 'jack-daniels-old-no-7',
                        'note' => 'Clássico acessível e macio graças à filtragem em carvão de bordo, ideal para um sour equilibrado.',
                    ],
                    [
                        'slug' => 'buchanans-deluxe-12-anos',
                        'note' => 'As notas naturais de laranja e mel dialogam diretamente com a acidez cítrica do preparo.',
                    ],
                    [
                        'slug' => 'old-parr-12-anos',
                        'note' => 'Entrega corpo aveludado e frutas maduras para uma leitura mais encorpada do Whisky Sour.',
                    ],
                ],
            ],
            [
                'attributes' => [
                    'name' => 'Boulevardier Envelhecido em Carvalho',
                    'slug' => 'boulevardier-envelhecido',
                    'category' => 'cocktail',
                    'kind' => Beverage::KIND_DRINK,
                    'style_or_grape' => 'Coquetel Clássico Stirred (Bourbon, Vermute & Bitter)',
                    'origin' => 'Paris / Mixologia Clássica',
                    'vintage_or_age' => 'Descansado 30 dias',
                    'abv' => 24.0,
                    'ideal_temp' => '5°C',
                    'glassware' => 'Copo Old Fashioned ou Taça Coupe',
                    'sensory_profile' => [
                        'visual' => 'Rubi acobreado profundo e brilhante.',
                        'aroma' => 'Baunilha do bourbon, cereja marasca, raízes amargas e laranja caramelizada.',
                        'palate' => 'Denso e complexo, onde a doçura especiada abraça o amargor elegante.',
                        'finish' => 'Quente e prolongado com notas de madeira e especiarias.',
                        'intensity' => 5,
                    ],
                    'tasting_ritual' => 'Mexa em mixing glass com gelo por 20 segundos sem bater. Coe para copo resfriado com gelo translúcido e decore com casca de laranja ou cereja amarena.',
                    'history' => 'Criado na Paris dos anos 1920 pelo escritor americano Erskine Gwynne — fundador da revista literária The Boulevardier — e registrado por Harry McElhone no livro "Barflies and Cocktails" (1927). É a versão mais calorosa e amadeirada do Negroni, trocando o gin por whisky americano.',
                    'ingredients' => [
                        ['name' => 'Whisky Bourbon ou Tennessee', 'amount' => '45 ml', 'notes' => 'Traz corpo, baunilha e calor amadeirado'],
                        ['name' => 'Vermute tinto italiano (Rosso)', 'amount' => '30 ml', 'notes' => 'Complexidade vínica e especiarias'],
                        ['name' => 'Bitter italiano (Campari)', 'amount' => '30 ml', 'notes' => 'Amargor cítrico e cor rubi'],
                        ['name' => 'Casca de laranja-bahia ou cereja amarena', 'amount' => '1 unid.', 'notes' => 'Guarnição aromática'],
                    ],
                    'pairing_tags' => ['noite-intimista', 'chocolate', 'antepastos'],
                    'partner_place_id' => $casaMalteId,
                    'purchase_url' => 'https://wa.me/5561992002002?text=Pedido+Gustus:+Kit+Boulevardier',
                ],
                'offering_place_slugs' => [
                    'the-oak-blues-speakeasy',
                    'orilley-jazz-whisky-pub',
                    'villa-tevere',
                    'authoral-cozinha',
                    'same-same-izakaya',
                    'casa-do-malte-brasilia',
                ],
                'recommended_bases' => [
                    [
                        'slug' => 'woodford-reserve-double-oaked',
                        'note' => 'A dupla maturação em carvalho sustenta o amargor do bitter com camadas de caramelo e baunilha.',
                    ],
                    [
                        'slug' => 'jack-daniels-old-no-7',
                        'note' => 'Confere perfil levemente adocicado e macio, destacando as especiarias do vermute tinto.',
                    ],
                    [
                        'slug' => 'old-parr-12-anos',
                        'note' => 'Alternativa elegante com toque frutado escocês para quem prefere menos doçura.',
                    ],
                ],
            ],
            [
                'attributes' => [
                    'name' => 'Negroni Sbagliato do Cerrado',
                    'slug' => 'negroni-sbagliato-cerrado',
                    'category' => 'cocktail',
                    'kind' => Beverage::KIND_DRINK,
                    'style_or_grape' => 'Aperitivo Amargo & Espumante',
                    'origin' => 'Milão / Receita Autoral DF',
                    'vintage_or_age' => 'Pronto para servir',
                    'abv' => 14.5,
                    'ideal_temp' => '4°C',
                    'glassware' => 'Copo Old Fashioned com gelo cubo grande',
                    'sensory_profile' => [
                        'visual' => 'Vermelho rubi translúcido com efervescência sutil e zest de laranja.',
                        'aroma' => 'Casca de laranja-da-terra, ervas amargas, canela e notas florais.',
                        'palate' => 'Equilíbrio vibrante entre o amargor herbáceo do Campari e a leveza do espumante.',
                        'finish' => 'Seco, aromático e estimulante para o apetite.',
                        'intensity' => 3,
                    ],
                    'tasting_ritual' => 'Coloque um cubo grande de gelo no copo, despeje o bitter e o vermute tinto e finalize completando suavemente com espumante brut. Torça uma casca de laranja sobre a borda.',
                    'history' => 'Nascido por um feliz "engano" (sbagliato em italiano) no histórico Bar Basso, em Milão, em 1972, quando o bartender Mirko Stocchetto pegou uma garrafa de espumante em vez de gin ao montar um Negroni. Esta releitura brasiliense adiciona perfumes cítricos do Cerrado.',
                    'ingredients' => [
                        ['name' => 'Bitter italiano (Campari)', 'amount' => '30 ml', 'notes' => 'Base amarga e vibrante'],
                        ['name' => 'Vermute tinto italiano', 'amount' => '30 ml', 'notes' => 'Notas herbáceas e dulçor equilibrado'],
                        ['name' => 'Espumante Brut bem gelado', 'amount' => '60 ml', 'notes' => 'Traz leveza, frescor e perlage'],
                        ['name' => 'Casca de laranja-da-terra', 'amount' => '1 zest', 'notes' => 'Óleos essenciais aromáticos'],
                    ],
                    'pairing_tags' => ['aperitivo', 'charcutaria', 'queijos-semiduros'],
                    'partner_place_id' => $cavePlanaltoId,
                    'purchase_url' => 'https://wa.me/5561992002003?text=Pedido+Gustus:+Kit+Negroni+Cerrado',
                ],
                'offering_place_slugs' => [
                    'villa-tevere',
                    'osteria-sudoeste',
                    'sante-lago',
                    'cave-planalto-selecoes',
                ],
                'recommended_bases' => [
                    [
                        'slug' => 'cave-geisse-blanc-de-blancs',
                        'note' => 'Acidez crocante e perlage fino que elevam a refrescância do Sbagliato.',
                    ],
                    [
                        'slug' => 'chandon-excellence-cuvee',
                        'note' => 'Adiciona textura cremosa e notas frutadas maduras ao perfil amargo.',
                    ],
                ],
            ],
            [
                'attributes' => [
                    'name' => 'Old Fashioned Clássico',
                    'slug' => 'old-fashioned-classico',
                    'category' => 'cocktail',
                    'kind' => Beverage::KIND_DRINK,
                    'style_or_grape' => 'Coquetel Clássico Stirred (Whisky & Bitters)',
                    'origin' => 'Kentucky, EUA / Coquetelaria Clássica',
                    'vintage_or_age' => 'Montado no copo',
                    'abv' => 30.0,
                    'ideal_temp' => '6°C',
                    'glassware' => 'Copo Old Fashioned com gelo cubo grande',
                    'sensory_profile' => [
                        'visual' => 'Âmbar profundo e brilhante com reflexos dourados.',
                        'aroma' => 'Óleo essencial de casca de laranja, cravo, baunilha e madeira tostada.',
                        'palate' => 'Estruturado, sedoso e intenso, destacando o caráter puro do whisky escolhido.',
                        'finish' => 'Longo, aquecido e aromático com leve toque cítrico.',
                        'intensity' => 5,
                    ],
                    'tasting_ritual' => 'Dissolva o xarope demerara e os bitters com o whisky diretamente sobre um cubo grande de gelo cristalino, mexendo suavemente por 15 segundos. Finalize expressando a casca de laranja sobre o copo.',
                    'history' => 'Considerado o arquétipo original do termo "cocktail" definido em 1806 (destilado, açúcar, água e bitters), ganhou nome e fama no final do século XIX quando apreciadores pediam seu drink "à moda antiga" (old-fashioned), sem licores modernos.',
                    'ingredients' => [
                        ['name' => 'Whisky Bourbon ou Blended Scotch encorpado', 'amount' => '60 ml', 'notes' => 'Protagonista absoluto do drink'],
                        ['name' => 'Xarope de açúcar demerara (2:1)', 'amount' => '10 ml', 'notes' => 'Dulçor rico e textura aveludada'],
                        ['name' => 'Angostura Aromatic Bitters', 'amount' => '3 dashes', 'notes' => 'Especiarias e profundidade aromática'],
                        ['name' => 'Casca de laranja-bahia', 'amount' => '1 zest', 'notes' => 'Perfume cítrico na superfície'],
                    ],
                    'pairing_tags' => ['digestivo', 'carnes-vermelhas', 'chocolate-amargo', 'old-fashioned'],
                    'partner_place_id' => $casaMalteId,
                    'purchase_url' => 'https://wa.me/5561992002002?text=Pedido+Gustus:+Kit+Old+Fashioned',
                ],
                'fallback_image_url' => '/images/beverages/woodford-reserve-double-oaked.jpg',
                'offering_place_slugs' => [
                    'old-barrel-country-malt',
                    'the-oak-blues-speakeasy',
                    'orilley-jazz-whisky-pub',
                    'authoral-cozinha',
                    'bloco-c-cozinha',
                    'vino-e-brasa-bistro',
                    'casa-do-malte-brasilia',
                ],
                'recommended_bases' => [
                    [
                        'slug' => 'woodford-reserve-double-oaked',
                        'note' => 'Escolha de referência: suas notas de xarope de bordo e carvalho pedem mínimo açúcar.',
                    ],
                    [
                        'slug' => 'old-parr-12-anos',
                        'note' => 'Cria um Scotch Old Fashioned sedoso com notas de mel e frutas maduras.',
                    ],
                    [
                        'slug' => 'jack-daniels-old-no-7',
                        'note' => 'Entrega perfil clássico americano com baunilha marcante e final suave.',
                    ],
                ],
            ],
            [
                'attributes' => [
                    'name' => 'Gin Tônica Botânico do Cerrado',
                    'slug' => 'gin-tonica-botanico-cerrado',
                    'category' => 'cocktail',
                    'kind' => Beverage::KIND_DRINK,
                    'style_or_grape' => 'Highball Botânico Refrescante',
                    'origin' => 'Mixologia Contemporânea DF',
                    'vintage_or_age' => 'Montado na hora',
                    'abv' => 12.5,
                    'ideal_temp' => '3°C',
                    'glassware' => 'Taça Balão (Copa) bem gelada',
                    'sensory_profile' => [
                        'visual' => 'Cristalino com borbulhas finas, bagas de zimbro e fatia cítrica.',
                        'aroma' => 'Zimbro fresco, pimenta-rosa, casca de limão-tahiti e ervas aromáticas.',
                        'palate' => 'Leve, seco e efervescente com amargor limpo do quinino.',
                        'finish' => 'Muito refrescante, herbal e aromático.',
                        'intensity' => 2,
                    ],
                    'tasting_ritual' => 'Encha a taça balão com bastante gelo grande para minimizar diluição, adicione o gin gelado, complete delicadamente com água tônica pela lateral para preservar o gás e finalize com os botânicos.',
                    'history' => 'Criado no século XIX na Índia britânica para tornar o consumo preventivo de água tônica com quinino mais agradável, o Gin Tônica renasceu na Espanha na década de 2000 servido em grandes taças copa e ganhou em Brasília versões com botânicos brasileiros.',
                    'ingredients' => [
                        ['name' => 'Gin artesanal brasileiro', 'amount' => '50 ml', 'notes' => 'Base aromática de zimbro e botânicos'],
                        ['name' => 'Água tônica seca premium', 'amount' => '150 ml', 'notes' => 'Efervescência e amargor equilibrado'],
                        ['name' => 'Bagas de zimbro e pimenta-rosa', 'amount' => '5 unid.', 'notes' => 'Acentuam o perfume especiado'],
                        ['name' => 'Limão-tahiti ou limão siciliano', 'amount' => '1 rodela', 'notes' => 'Frescor cítrico imediato'],
                    ],
                    'pairing_tags' => ['ceviche', 'tarde-quente', 'aperitivo', 'frutos-do-mar'],
                    'partner_place_id' => $cavePlanaltoId,
                    'purchase_url' => 'https://wa.me/5561992002003?text=Pedido+Gustus:+Kit+Gin+Tonica+Cerrado',
                ],
                'fallback_image_url' => '/images/beverages/gin-amazzoni-rio-negro.jpg',
                'offering_place_slugs' => [
                    'soho-pontao',
                    'taypa-sabores-del-peru',
                    'sante-lago',
                    'cave-planalto-selecoes',
                ],
                'recommended_bases' => [
                    [
                        'slug' => 'gin-amazzoni-rio-negro',
                        'note' => 'Graduado a 51% ABV, mantém presença intensa de zimbro e botânicos amazônicos mesmo com gelo e tônica.',
                    ],
                ],
            ],
        ];
    }
}

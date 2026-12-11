<?php

namespace Database\Seeders;

use App\Models\Beverage;
use App\Models\Place;
use Illuminate\Database\Seeder;

/**
 * Idempotent seeder for the curated beverage and sensory tasting catalog.
 */
class BeverageCatalogSeeder extends Seeder
{
    /**
     * Seed 14 curated beverages across wine, whisky, sparkling, cocktail, spirit, and non-alcoholic categories.
     */
    public function run(): void
    {
        $storesBySlug = Place::query()
            ->where('place_type', Place::TYPE_BEVERAGE_STORE)
            ->pluck('id', 'slug')
            ->all();

        $beverages = $this->beverageDefinitions($storesBySlug);

        foreach ($beverages as $beverage) {
            Beverage::updateOrCreate(
                ['slug' => $beverage['slug']],
                $beverage
            );
        }
    }

    /**
     * Build the curated sensory beverage catalog entries linked to DF partner stores.
     *
     * @param  array<string, string>  $storesBySlug
     * @return list<array<string, mixed>>
     */
    private function beverageDefinitions(array $storesBySlug): array
    {
        $adegaCerradoId = $storesBySlug['adega-emporio-cerrado'] ?? null;
        $casaMalteId = $storesBySlug['casa-do-malte-brasilia'] ?? null;
        $cavePlanaltoId = $storesBySlug['cave-planalto-selecoes'] ?? null;

        return [
            [
                'name' => 'Garzón Reserva Pinot Noir',
                'slug' => 'garzon-reserva-pinot-noir',
                'category' => 'wine',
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
                'pairing_tags' => ['risotto-cogumelos', 'pato', 'carpaccio', 'massas-leves'],
                'partner_place_id' => $adegaCerradoId,
                'purchase_url' => 'https://wa.me/5561992002001?text=Pedido+Gustus:+Garzon+Reserva+Pinot+Noir',
            ],
            [
                'name' => 'Catena Zapata Malbec Argentino',
                'slug' => 'catena-zapata-malbec',
                'category' => 'wine',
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
                'pairing_tags' => ['carnes-vermelhas', 'cordeiro', 'queijos-curados'],
                'partner_place_id' => $adegaCerradoId,
                'purchase_url' => 'https://wa.me/5561992002001?text=Pedido+Gustus:+Catena+Malbec',
            ],
            [
                'name' => 'Cloudy Bay Sauvignon Blanc',
                'slug' => 'cloudy-bay-sauvignon-blanc',
                'category' => 'wine',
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
                'pairing_tags' => ['ceviche', 'peixes-grelhados', 'queijo-de-cabra', 'saladas'],
                'partner_place_id' => $cavePlanaltoId,
                'purchase_url' => 'https://wa.me/5561992002003?text=Pedido+Gustus:+Cloudy+Bay+Sauvignon+Blanc',
            ],
            [
                'name' => 'Whispering Angel Côtes de Provence',
                'slug' => 'whispering-angel-rose',
                'category' => 'wine',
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
                'pairing_tags' => ['entradas-frias', 'frutos-do-mar', 'queijos-frescos'],
                'partner_place_id' => $adegaCerradoId,
                'purchase_url' => 'https://wa.me/5561992002001?text=Pedido+Gustus:+Whispering+Angel',
            ],
            [
                'name' => 'Glenmorangie Lasanta 12 Anos',
                'slug' => 'glenmorangie-lasanta-12',
                'category' => 'whisky',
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
                'pairing_tags' => ['chocolate-amargo', 'queijos-azuis', 'sobremesas', 'digestivo'],
                'partner_place_id' => $casaMalteId,
                'purchase_url' => 'https://wa.me/5561992002002?text=Pedido+Gustus:+Glenmorangie+Lasanta+12',
            ],
            [
                'name' => 'Lagavulin 16 Anos Islay Single Malt',
                'slug' => 'lagavulin-16-anos',
                'category' => 'whisky',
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
                'pairing_tags' => ['carnes-defumadas', 'queijo-roquefort', 'chocolate-70', 'noite-fria'],
                'partner_place_id' => $casaMalteId,
                'purchase_url' => 'https://wa.me/5561992002002?text=Pedido+Gustus:+Lagavulin+16',
            ],
            [
                'name' => 'Woodford Reserve Double Oaked',
                'slug' => 'woodford-reserve-double-oaked',
                'category' => 'whisky',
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
                'pairing_tags' => ['sobremesas-caramelo', 'pecan-pie', 'costela', 'old-fashioned'],
                'partner_place_id' => $casaMalteId,
                'purchase_url' => 'https://wa.me/5561992002002?text=Pedido+Gustus:+Woodford+Double+Oaked',
            ],
            [
                'name' => 'Cave Geisse Blanc de Blancs Brut',
                'slug' => 'cave-geisse-blanc-de-blancs',
                'category' => 'sparkling',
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
                'pairing_tags' => ['celebracao', 'boas-vindas', 'ostras', 'risotto-limao'],
                'partner_place_id' => $adegaCerradoId,
                'purchase_url' => 'https://wa.me/5561992002001?text=Pedido+Gustus:+Cave+Geisse+Blanc+de+Blancs',
            ],
            [
                'name' => 'Chandon Excellence Cuvée Prestige',
                'slug' => 'chandon-excellence-cuvee',
                'category' => 'sparkling',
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
                'pairing_tags' => ['celebracao', 'entradas', 'aves', 'massas-cremosas'],
                'partner_place_id' => $cavePlanaltoId,
                'purchase_url' => 'https://wa.me/5561992002003?text=Pedido+Gustus:+Chandon+Excellence',
            ],
            [
                'name' => 'Negroni Sbagliato do Cerrado',
                'slug' => 'negroni-sbagliato-cerrado',
                'category' => 'cocktail',
                'style_or_grape' => 'Aperitivo Amargo & Espumante',
                'origin' => 'Receita Autoral DF',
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
                'pairing_tags' => ['aperitivo', 'charcutaria', 'queijos-semiduros'],
                'partner_place_id' => $cavePlanaltoId,
                'purchase_url' => 'https://wa.me/5561992002003?text=Pedido+Gustus:+Kit+Negroni+Cerrado',
            ],
            [
                'name' => 'Boulevardier Envelhecido em Carvalho',
                'slug' => 'boulevardier-envelhecido',
                'category' => 'cocktail',
                'style_or_grape' => 'Bourbon, Vermute & Bitter',
                'origin' => 'Mixologia Clássica',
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
                'tasting_ritual' => 'Mexa em mixing glass com gelo por 20 segundos sem bater. Coe para copo resfriado com gelo translúcido e decore com cereja amarena.',
                'pairing_tags' => ['noite-intimista', 'chocolate', 'antepastos'],
                'partner_place_id' => $casaMalteId,
                'purchase_url' => 'https://wa.me/5561992002002?text=Pedido+Gustus:+Kit+Boulevardier',
            ],
            [
                'name' => 'Gin Botânico Amázzoni Rio Negro',
                'slug' => 'gin-amazzoni-rio-negro',
                'category' => 'spirit',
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
                'pairing_tags' => ['ceviches', 'crudos', 'azeitonas', 'tarde-quente'],
                'partner_place_id' => $casaMalteId,
                'purchase_url' => 'https://wa.me/5561992002002?text=Pedido+Gustus:+Amazzoni+Rio+Negro',
            ],
            [
                'name' => 'Elixir Botânico de Hibisco & Zimbro (Zero Álcool)',
                'slug' => 'elixir-hibisco-zimbro-zero',
                'category' => 'non_alcoholic',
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
                'pairing_tags' => ['sem-alcool', 'entradas-leves', 'vegetariano', 'peixes'],
                'partner_place_id' => $cavePlanaltoId,
                'purchase_url' => 'https://wa.me/5561992002003?text=Pedido+Gustus:+Elixir+Hibisco+Zero',
            ],
            [
                'name' => 'Suco Integral Uva Bordô Reserva & Especiarias (Zero Álcool)',
                'slug' => 'uva-bordo-reserva-zero',
                'category' => 'non_alcoholic',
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
                'pairing_tags' => ['sem-alcool', 'massas', 'risottos', 'queijos'],
                'partner_place_id' => $cavePlanaltoId,
                'purchase_url' => 'https://wa.me/5561992002003?text=Pedido+Gustus:+Uva+Bordo+Zero',
            ],
        ];
    }
}

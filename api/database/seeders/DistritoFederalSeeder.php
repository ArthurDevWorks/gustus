<?php

namespace Database\Seeders;

use App\Models\Benefit;
use App\Models\City;
use App\Models\Partner;
use App\Models\Place;
use App\Models\Region;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Idempotent seeder for Distrito Federal geography, partner restaurants, and beverage stores.
 */
class DistritoFederalSeeder extends Seeder
{
    /**
     * Seed Brasília/DF, its regions, 15 partner restaurants, and 3 beverage stores.
     */
    public function run(): void
    {
        $city = City::updateOrCreate(
            ['name' => 'Brasília', 'state_uf' => 'DF'],
            [
                'is_active' => true,
                'center_lat' => -15.79388900,
                'center_lng' => -47.88277800,
            ]
        );

        $regions = $this->seedRegions($city);

        $this->seedRestaurants($regions);
        $this->seedBeverageStores($regions);
    }

    /**
     * Create or update the five MVP administrative regions in Brasília.
     *
     * @return array<string, Region>
     */
    private function seedRegions(City $city): array
    {
        $regionNames = [
            'Asa Sul',
            'Asa Norte',
            'Lago Sul',
            'Sudoeste',
            'Águas Claras',
        ];

        $regions = [];

        foreach ($regionNames as $name) {
            $regions[$name] = Region::updateOrCreate(
                ['city_id' => $city->id, 'name' => $name]
            );
        }

        return $regions;
    }

    /**
     * Seed 15 curated partner restaurants with active partner profiles and courtesy benefits.
     *
     * @param  array<string, Region>  $regions
     */
    private function seedRestaurants(array $regions): void
    {
        $restaurants = [
            [
                'region' => 'Asa Sul',
                'name' => 'Villa Tevere',
                'slug' => 'villa-tevere',
                'cuisine_type' => 'Italiana Contemporânea',
                'price_tier' => 4,
                'ambience_tags' => ['meia-luz', 'jardim-secreto', 'romantico'],
                'dietary_support' => ['sem-gluten', 'vegetariano'],
                'latitude' => -15.80241000,
                'longitude' => -47.89352000,
                'rating' => 4.9,
                'address' => 'CLS 115 Bloco A Loja 02, Asa Sul',
                'description' => 'Casa italiana clássica com jardim iluminado e carta premiada de rótulos.',
                'whatsapp' => '5561991001001',
                'benefit_title' => '2 Taças de Espumante Brut de boas-vindas',
                'benefit_rules' => 'Cortesia válida para o casal mediante consumo de prato principal.',
            ],
            [
                'region' => 'Asa Sul',
                'name' => 'Authoral Cozinha',
                'slug' => 'authoral-cozinha',
                'cuisine_type' => 'Contemporânea Brasileira',
                'price_tier' => 4,
                'ambience_tags' => ['meia-luz', 'intimista', 'menu-degustacao'],
                'dietary_support' => ['sem-gluten', 'sem-lactose', 'vegetariano'],
                'latitude' => -15.81650000,
                'longitude' => -47.90410000,
                'rating' => 4.9,
                'address' => 'CLS 302 Bloco A Loja 10, Asa Sul',
                'description' => 'Gastronomia autoral com ingredientes do Cerrado e serviço intimista.',
                'whatsapp' => '5561991001002',
                'benefit_title' => 'Amuse-bouche do Chef + 1 Welcome Drink',
                'benefit_rules' => 'Válido de terça a sexta no jantar.',
            ],
            [
                'region' => 'Asa Sul',
                'name' => 'Cantón Bistrô Peruano',
                'slug' => 'canton-bistro-peruano',
                'cuisine_type' => 'Nikkei & Peruana',
                'price_tier' => 3,
                'ambience_tags' => ['meia-luz', 'coquetelaria-autoral', 'romantico'],
                'dietary_support' => ['sem-gluten', 'sem-lactose'],
                'latitude' => -15.81120000,
                'longitude' => -47.89980000,
                'rating' => 4.8,
                'address' => 'CLS 408 Bloco C Loja 18, Asa Sul',
                'description' => 'Fusão chifa e nikkei com pisco sours autorais em salão acolhedor.',
                'whatsapp' => '5561991001003',
                'benefit_title' => 'Entrada de Causa Limeña cortesia para o casal',
                'benefit_rules' => 'Apresentar voucher antes do primeiro pedido.',
            ],
            [
                'region' => 'Asa Norte',
                'name' => 'Nossa Cozinha Bistrô',
                'slug' => 'nossa-cozinha-bistro',
                'cuisine_type' => 'Bistrô Franco-Brasileiro',
                'price_tier' => 3,
                'ambience_tags' => ['intimista', 'calmo', 'luz-de-velas'],
                'dietary_support' => ['vegetariano', 'sem-frutos-do-mar'],
                'latitude' => -15.75890000,
                'longitude' => -47.88420000,
                'rating' => 4.8,
                'address' => 'CLN 402 Bloco C Loja 60, Asa Norte',
                'description' => 'Bistrô de poucos lugares com receitas afetivas e iluminação suave.',
                'whatsapp' => '5561991001004',
                'benefit_title' => 'Sobremesa autoral compartilhada cortesia',
                'benefit_rules' => 'Válido no jantar de quarta a sábado.',
            ],
            [
                'region' => 'Asa Norte',
                'name' => 'Same Same Izakaya',
                'slug' => 'same-same-izakaya',
                'cuisine_type' => 'Asiática Contemporânea',
                'price_tier' => 3,
                'ambience_tags' => ['meia-luz', 'balcao-intimo', 'coquetelaria-autoral'],
                'dietary_support' => ['sem-lactose', 'vegetariano'],
                'latitude' => -15.76420000,
                'longitude' => -47.88790000,
                'rating' => 4.7,
                'address' => 'CLN 206 Bloco B Loja 12, Asa Norte',
                'description' => 'Pratos quentes asiáticos, highballs japoneses e trilha sonora curada.',
                'whatsapp' => '5561991001005',
                'benefit_title' => '2 Highballs Japoneses de boas-vindas',
                'benefit_rules' => 'Aplicável para reservas a partir das 19h.',
            ],
            [
                'region' => 'Asa Norte',
                'name' => 'Casa Baco Norte',
                'slug' => 'casa-baco-norte',
                'cuisine_type' => 'Forneria & Cozinha Regional',
                'price_tier' => 3,
                'ambience_tags' => ['varanda', 'calmo', 'adega-autoral'],
                'dietary_support' => ['vegetariano', 'vegano'],
                'latitude' => -15.77110000,
                'longitude' => -47.89010000,
                'rating' => 4.8,
                'address' => 'CLN 104 Bloco A Loja 24, Asa Norte',
                'description' => 'Fermentação natural, vinhos brasileiros selecionados e clima descontraído.',
                'whatsapp' => '5561991001006',
                'benefit_title' => 'Focaccia artesanal da casa cortesia',
                'benefit_rules' => 'Válido para pedidos com vinho ou drink.',
            ],
            [
                'region' => 'Lago Sul',
                'name' => 'Taypá Sabores del Peru',
                'slug' => 'taypa-sabores-del-peru',
                'cuisine_type' => 'Peruana Alta Gastronomia',
                'price_tier' => 4,
                'ambience_tags' => ['meia-luz', 'celebração', 'romantico'],
                'dietary_support' => ['sem-gluten', 'sem-lactose'],
                'latitude' => -15.84580000,
                'longitude' => -47.88490000,
                'rating' => 4.9,
                'address' => 'QI 17 Comercial Bloco G Loja 208, Lago Sul',
                'description' => 'Referência em alta cozinha peruana com ceviches frescos e pisco bar.',
                'whatsapp' => '5561991001007',
                'benefit_title' => '2 Pisco Sours Clássicos de boas-vindas',
                'benefit_rules' => 'Válido mediante reserva prévia pelo Gustus.',
            ],
            [
                'region' => 'Lago Sul',
                'name' => 'Soho Pontão',
                'slug' => 'soho-pontao',
                'cuisine_type' => 'Japonesa Contemporânea',
                'price_tier' => 4,
                'ambience_tags' => ['vista-lago', 'por-do-sol', 'romantico'],
                'dietary_support' => ['sem-gluten', 'sem-lactose'],
                'latitude' => -15.82610000,
                'longitude' => -47.87120000,
                'rating' => 4.8,
                'address' => 'Pontão do Lago Sul SHIS QL 10, Lago Sul',
                'description' => 'Deck sobre o Lago Paranoá com combinados autorais e carta de sakes.',
                'whatsapp' => '5561991001008',
                'benefit_title' => 'Entrada de Carpaccio de Salmão Trufado cortesia',
                'benefit_rules' => 'Válido no pôr do sol e jantar de segunda a quinta.',
            ],
            [
                'region' => 'Lago Sul',
                'name' => 'Santé Lago',
                'slug' => 'sante-lago',
                'cuisine_type' => 'Mediterrânea',
                'price_tier' => 3,
                'ambience_tags' => ['vista-lago', 'varanda', 'celebração'],
                'dietary_support' => ['sem-gluten', 'vegetariano', 'sem-frutos-do-mar'],
                'latitude' => -15.83340000,
                'longitude' => -47.87680000,
                'rating' => 4.8,
                'address' => 'Orla JK Setor de Clubes Sul Trecho 2, Lago Sul',
                'description' => 'Gastronomia mediterrânea à beira do lago com trilha lounge suave.',
                'whatsapp' => '5561991001009',
                'benefit_title' => 'Rolha livre para 1 garrafa ou 2 Drinks da casa',
                'benefit_rules' => 'Válido de terça a quinta-feira.',
            ],
            [
                'region' => 'Lago Sul',
                'name' => 'Oliver Brasília',
                'slug' => 'oliver-brasilia',
                'cuisine_type' => 'Internacional & Ibérica',
                'price_tier' => 4,
                'ambience_tags' => ['jardim-secreto', 'adega-autoral', 'celebração'],
                'dietary_support' => ['sem-gluten', 'sem-frutos-do-mar'],
                'latitude' => -15.82900000,
                'longitude' => -47.87940000,
                'rating' => 4.8,
                'address' => 'Clube de Golfe de Brasília SCES Trecho 2, Lago Sul',
                'description' => 'Ambiente arborizado com paellas, carnes nobres e adega climatizada.',
                'whatsapp' => '5561991001010',
                'benefit_title' => '2 Taças de Sangria ou Vinho da Casa cortesia',
                'benefit_rules' => 'Cortesia válida para pedidos de jantar.',
            ],
            [
                'region' => 'Sudoeste',
                'name' => 'Bloco C Cozinha',
                'slug' => 'bloco-c-cozinha',
                'cuisine_type' => 'Contemporânea & Grelhados',
                'price_tier' => 3,
                'ambience_tags' => ['meia-luz', 'intimista', 'adega-autoral'],
                'dietary_support' => ['sem-gluten', 'sem-frutos-do-mar'],
                'latitude' => -15.79850000,
                'longitude' => -47.92410000,
                'rating' => 4.7,
                'address' => 'CLSW 301 Bloco C Loja 14, Sudoeste',
                'description' => 'Cortes especiais, massas artesanais e seleção enxuta de vinhos sul-americanos.',
                'whatsapp' => '5561991001011',
                'benefit_title' => 'Couvert completo cortesia para o casal',
                'benefit_rules' => 'Válido todas as noites mediante apresentação do QR Code.',
            ],
            [
                'region' => 'Sudoeste',
                'name' => 'Osteria Sudoeste',
                'slug' => 'osteria-sudoeste',
                'cuisine_type' => 'Italiana',
                'price_tier' => 3,
                'ambience_tags' => ['luz-de-velas', 'calmo', 'romantico'],
                'dietary_support' => ['vegetariano', 'sem-frutos-do-mar'],
                'latitude' => -15.80120000,
                'longitude' => -47.92650000,
                'rating' => 4.7,
                'address' => 'CLSW 103 Bloco B Loja 08, Sudoeste',
                'description' => 'Massas frescas feitas diariamente com serviço atencioso e reserva discreta.',
                'whatsapp' => '5561991001012',
                'benefit_title' => 'Tiramisù Clássico compartilhado cortesia',
                'benefit_rules' => 'Válido no pedido de dois pratos principais.',
            ],
            [
                'region' => 'Águas Claras',
                'name' => 'Vino & Brasa Bistrô',
                'slug' => 'vino-e-brasa-bistro',
                'cuisine_type' => 'Carnes & Vinhos',
                'price_tier' => 3,
                'ambience_tags' => ['meia-luz', 'adega-autoral', 'celebração'],
                'dietary_support' => ['sem-gluten', 'sem-lactose', 'sem-frutos-do-mar'],
                'latitude' => -15.83890000,
                'longitude' => -48.02140000,
                'rating' => 4.7,
                'address' => 'Rua das Pitangueiras Lote 04 Loja 02, Águas Claras',
                'description' => 'Parrilla refinada com carta focada em tintos de altitude e single malts.',
                'whatsapp' => '5561991001013',
                'benefit_title' => '2 Taças de Malbec Reserva de boas-vindas',
                'benefit_rules' => 'Válido de terça a sexta no jantar.',
            ],
            [
                'region' => 'Águas Claras',
                'name' => 'Lumina Cozinha Afetiva',
                'slug' => 'lumina-cozinha-afetiva',
                'cuisine_type' => 'Contemporânea',
                'price_tier' => 2,
                'ambience_tags' => ['calmo', 'jardim-secreto', 'intimista'],
                'dietary_support' => ['vegetariano', 'vegano', 'sem-gluten'],
                'latitude' => -15.83420000,
                'longitude' => -48.02680000,
                'rating' => 4.6,
                'address' => 'Av. Castanheiras Lote 920 Loja 05, Águas Claras',
                'description' => 'Ambiente sereno com opções vegetarianas criativas e mocktails botânicos.',
                'whatsapp' => '5561991001014',
                'benefit_title' => '2 Drinks Botânicos (com ou sem álcool) cortesia',
                'benefit_rules' => 'Válido mediante reserva antecipada.',
            ],
            [
                'region' => 'Lago Sul',
                'name' => 'Dom Francisco Orla',
                'slug' => 'dom-francisco-orla',
                'cuisine_type' => 'Portuguesa & Contemporânea',
                'price_tier' => 4,
                'ambience_tags' => ['vista-lago', 'adega-autoral', 'romantico'],
                'dietary_support' => ['sem-gluten', 'sem-lactose'],
                'latitude' => -15.82250000,
                'longitude' => -47.87490000,
                'rating' => 4.8,
                'address' => 'ASBAC Setor de Clubes Sul Trecho 2, Lago Sul',
                'description' => 'Clássico brasiliense com bacalhau de excelência e adega premiada.',
                'whatsapp' => '5561991001015',
                'benefit_title' => '2 Taças de Vinho do Porto para o brinde final',
                'benefit_rules' => 'Válido no jantar para casais com voucher ativo.',
            ],
            [
                'region' => 'Asa Sul',
                'name' => "O'Rilley Jazz & Whisky Pub",
                'slug' => 'orilley-jazz-whisky-pub',
                'cuisine_type' => 'Pub, Whisky Bar & Petiscos',
                'price_tier' => 3,
                'ambience_tags' => ['pub', 'whisky-bar', 'jazz', 'blues', 'musica-controlada', 'petiscos'],
                'dietary_support' => ['sem-gluten', 'vegetariano'],
                'latitude' => -15.81420000,
                'longitude' => -47.90180000,
                'rating' => 4.9,
                'address' => 'CLS 409 Bloco C Loja 34, Asa Sul',
                'description' => 'Pub de madeira e meia-luz com trilha de blues, jazz e folk em volume controlado, carta com mais de 40 whiskies (single malts, bourbons e blendeds), coquetelaria clássica e petiscos de bar.',
                'image_url' => '/images/places/casa-do-malte-brasilia.jpg',
                'whatsapp' => '5561991001016',
                'benefit_title' => 'Mix de Castanhas Defumadas & 1º Whisky Sour ou Dose com 50% OFF',
                'benefit_rules' => 'Válido no balcão ou salão mediante voucher ativo no aplicativo.',
            ],
            [
                'region' => 'Lago Sul',
                'name' => 'The Oak & Blues Speakeasy',
                'slug' => 'the-oak-blues-speakeasy',
                'cuisine_type' => 'Whisky Lounge, Speakeasy & Petiscos',
                'price_tier' => 4,
                'ambience_tags' => ['pub', 'whisky-bar', 'blues', 'jazz', 'meia-luz', 'musica-controlada', 'single-malt'],
                'dietary_support' => ['sem-gluten', 'sem-lactose'],
                'latitude' => -15.83890000,
                'longitude' => -47.88020000,
                'rating' => 4.9,
                'address' => 'QI 11 Bloco G Loja 18, Lago Sul',
                'description' => 'Lounge reservado com vinil de jazz e blues em acústica controlada, gelo cristalino esculpido para doses cowboy ou on the rocks, drinks clássicos de whisky e porções defumadas.',
                'image_url' => '/images/places/casa-do-malte-brasilia.jpg',
                'whatsapp' => '5561991001017',
                'benefit_title' => 'Porção de Croquetas de Costela Defumada de boas-vindas',
                'benefit_rules' => 'Cortesia mediante pedido de 1 drink ou dose de whisky da carta.',
            ],
            [
                'region' => 'Sudoeste',
                'name' => 'Old Barrel Country & Malt House',
                'slug' => 'old-barrel-country-malt',
                'cuisine_type' => 'Country Pub, Bourbon Bar & Gastropub',
                'price_tier' => 3,
                'ambience_tags' => ['pub', 'whisky-bar', 'country', 'blues', 'musica-controlada', 'petiscos'],
                'dietary_support' => ['sem-gluten', 'vegetariano'],
                'latitude' => -15.79980000,
                'longitude' => -47.92610000,
                'rating' => 4.8,
                'address' => 'CLSW 303 Bloco B Loja 12, Sudoeste',
                'description' => 'Pub de inspiração americana com música country e blues suave para conversar, foco em Tennessee whiskey, bourbons e scotches servidos puros ou com gelo e petiscos na brasa.',
                'image_url' => '/images/places/cave-planalto-selecoes.jpg',
                'whatsapp' => '5561991001018',
                'benefit_title' => 'Tábua Pocket de Queijos Curados & Amêndoas Defumadas',
                'benefit_rules' => 'Válido para experiências individuais ou em grupo com voucher ativo.',
            ],
        ];

        $defaultPinHash = Hash::make('4820');

        foreach ($restaurants as $item) {
            $region = $regions[$item['region']];

            $place = Place::updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'region_id' => $region->id,
                    'name' => $item['name'],
                    'place_type' => Place::TYPE_RESTAURANT,
                    'cuisine_type' => $item['cuisine_type'],
                    'price_tier' => $item['price_tier'],
                    'ambience_tags' => $item['ambience_tags'],
                    'dietary_support' => $item['dietary_support'],
                    'latitude' => $item['latitude'],
                    'longitude' => $item['longitude'],
                    'rating' => $item['rating'],
                    'is_partner' => true,
                    'address' => $item['address'],
                    'description' => $item['description'],
                    'image_url' => $item['image_url'] ?? null,
                ]
            );

            $partner = Partner::updateOrCreate(
                ['place_id' => $place->id],
                [
                    'pin_code_hash' => $defaultPinHash,
                    'contact_whatsapp' => $item['whatsapp'],
                    'active' => true,
                ]
            );

            Benefit::updateOrCreate(
                [
                    'partner_id' => $partner->id,
                    'title' => $item['benefit_title'],
                ],
                [
                    'rules_text' => $item['benefit_rules'],
                    'valid_days' => ['tue', 'wed', 'thu', 'fri', 'sat'],
                    'active' => true,
                ]
            );
        }
    }

    /**
     * Seed 3 partner beverage stores and cellars for express delivery in Modo Casa.
     *
     * @param  array<string, Region>  $regions
     */
    private function seedBeverageStores(array $regions): void
    {
        $stores = [
            [
                'region' => 'Asa Sul',
                'name' => 'Adega & Empório Cerrado',
                'slug' => 'adega-emporio-cerrado',
                'cuisine_type' => 'Adega de Vinhos & Espumantes',
                'price_tier' => 3,
                'ambience_tags' => ['entrega-expressa', 'curadoria-vinhos'],
                'latitude' => -15.80910000,
                'longitude' => -47.89640000,
                'rating' => 4.9,
                'address' => 'CLS 211 Bloco B Loja 16, Asa Sul',
                'description' => 'Adega climatizada especializada em vinhos de terroir e espumantes com entrega rápida no Plano Piloto.',
                'image_url' => '/images/places/adega-emporio-cerrado.jpg',
                'whatsapp' => '5561992002001',
            ],
            [
                'region' => 'Lago Sul',
                'name' => 'Casa do Malte Brasília',
                'slug' => 'casa-do-malte-brasilia',
                'cuisine_type' => 'Whiskies & Destilados Finos',
                'price_tier' => 4,
                'ambience_tags' => ['entrega-expressa', 'single-malt', 'destilados'],
                'latitude' => -15.84120000,
                'longitude' => -47.88190000,
                'rating' => 4.9,
                'address' => 'QI 11 Bloco O Loja 04, Lago Sul',
                'description' => 'Boutique dedicada a single malts escoceses, bourbons, gins artesanais e taças de cristal.',
                'image_url' => '/images/places/casa-do-malte-brasilia.jpg',
                'whatsapp' => '5561992002002',
            ],
            [
                'region' => 'Asa Norte',
                'name' => 'Cave Planalto Seleções',
                'slug' => 'cave-planalto-selecoes',
                'cuisine_type' => 'Adega, Mixologia & Sem Álcool',
                'price_tier' => 3,
                'ambience_tags' => ['entrega-expressa', 'coquetelaria', 'sem-alcool'],
                'latitude' => -15.76280000,
                'longitude' => -47.88570000,
                'rating' => 4.8,
                'address' => 'CLN 305 Bloco D Loja 22, Asa Norte',
                'description' => 'Curadoria de vinhos orgânicos, kits de coquetelaria autoral e elixires botânicos zero álcool.',
                'image_url' => '/images/places/cave-planalto-selecoes.jpg',
                'whatsapp' => '5561992002003',
            ],
        ];

        $defaultPinHash = Hash::make('7710');

        foreach ($stores as $item) {
            $region = $regions[$item['region']];

            $place = Place::updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'region_id' => $region->id,
                    'name' => $item['name'],
                    'place_type' => Place::TYPE_BEVERAGE_STORE,
                    'cuisine_type' => $item['cuisine_type'],
                    'price_tier' => $item['price_tier'],
                    'ambience_tags' => $item['ambience_tags'],
                    'dietary_support' => [],
                    'latitude' => $item['latitude'],
                    'longitude' => $item['longitude'],
                    'rating' => $item['rating'],
                    'is_partner' => true,
                    'address' => $item['address'],
                    'description' => $item['description'],
                    'image_url' => $item['image_url'] ?? null,
                ]
            );

            Partner::updateOrCreate(
                ['place_id' => $place->id],
                [
                    'pin_code_hash' => $defaultPinHash,
                    'contact_whatsapp' => $item['whatsapp'],
                    'active' => true,
                ]
            );
        }
    }
}

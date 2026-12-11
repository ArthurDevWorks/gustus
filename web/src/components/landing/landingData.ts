/**
 * Editorial content definitions for the Gustus public landing page,
 * grounded in Distrito Federal partner venues, curators, and beverage catalog.
 */

export interface LandingNavLink {
  href: string;
  label: string;
}

export interface EditorialHighlight {
  eyebrow: string;
  title: string;
  description: string;
  metric: string;
}

export interface JourneyStep {
  number: string;
  title: string;
  description: string;
  detail: string;
}

export interface BeverageSpotlight {
  slug: string;
  name: string;
  category: string;
  origin: string;
  servingTemp: string;
  tastingNote: string;
  imageSrc: string;
  imageAlt: string;
}

export interface PartnerHighlight {
  name: string;
  region: string;
  cuisine: string;
  ambience: string;
  courtesy: string;
  rating: string;
}

export interface SignedCollectionPreview {
  title: string;
  subtitle: string;
  curatorName: string;
  curatorHandle: string;
  curatorRole: string;
  courtesiesCount: string;
}

export interface TestimonialItem {
  quote: string;
  author: string;
  occasion: string;
  region: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const LANDING_NAV_LINKS: LandingNavLink[] = [
  { href: "#como-funciona", label: "Como funciona" },
  { href: "#modos", label: "Modos da noite" },
  { href: "#vouchers", label: "Cortesias & DF" },
  { href: "#bebidas", label: "Guia de Bebidas" },
];

export const HERO_METRICS = [
  { value: "15+", label: "Casas curadas no DF" },
  { value: "5 regiões", label: "De Asa Sul ao Lago Sul" },
  { value: "2 modos", label: "Sair ou criar em casa" },
] as const;

export const VALUE_PILLARS: EditorialHighlight[] = [
  {
    eyebrow: "Perfis de Acompanhantes",
    title: "Memória afetiva para cada encontro",
    description:
      "Salve uvas preferidas, destilados, clima ideal e restrições como sem glúten ou sem lactose — o curador lembra antes de sugerir.",
    metric: "100% personalizado",
  },
  {
    eyebrow: "Dossiê da Noite",
    title: "Fim da fadiga de decisão",
    description:
      "Em vez de dezenas de abas abertas, você recebe um roteiro completo e acionável com pratos, harmonização, música e reserva.",
    metric: "Pronto em segundos",
  },
  {
    eyebrow: "Hospitalidade Real",
    title: "Cortesias exclusivas no salão",
    description:
      "Resgate taças de espumante, entradas autorais e welcome drinks com QR Code de alto contraste que funciona mesmo sem sinal.",
    metric: "Validação offline",
  },
];

export const JOURNEY_STEPS: JourneyStep[] = [
  {
    number: "01",
    title: "Defina o clima e quem divide a mesa",
    description:
      "Escolha entre Sair de Casa, Fazer em Casa ou Ver Ambas as Opções, selecione o perfil do acompanhante e adicione nuances da ocasião.",
    detail: "Ex.: Clima calmo & descompressão • Sem Glúten • Pinot Noir",
  },
  {
    number: "02",
    title: "Receba o seu Dossiê da Noite",
    description:
      "Nossa curadoria cruza gastronomia, restrições, distância e perfil sensorial para montar o cardápio em 3 tempos ou o ranking #1, #2 e #3 no DF.",
    detail: "Com justificativa editorial, harmonização e ritual de serviço",
  },
  {
    number: "03",
    title: "Aja em um toque, sem atrito",
    description:
      "Exporte a lista de compras por gôndola no WhatsApp, abra a playlist no Spotify ou apresente seu Voucher com QR Code direto na mesa.",
    detail: "CPF solicitado apenas no primeiro resgate presencial de cortesia",
  },
];

export const BRASILIA_REGIONS = [
  "Asa Sul",
  "Asa Norte",
  "Lago Sul",
  "Sudoeste",
  "Águas Claras",
] as const;

export const PARTNER_HIGHLIGHTS: PartnerHighlight[] = [
  {
    name: "Villa Tevere",
    region: "Asa Sul",
    cuisine: "Italiana Contemporânea",
    ambience: "Jardim secreto & meia-luz",
    courtesy: "2 Taças de Espumante Brut de boas-vindas",
    rating: "4.9",
  },
  {
    name: "Authoral Cozinha",
    region: "Asa Sul",
    cuisine: "Contemporânea Brasileira",
    ambience: "Menu degustação intimista",
    courtesy: "Amuse-bouche do Chef + 1 Welcome Drink",
    rating: "4.9",
  },
  {
    name: "Nossa Cozinha Bistrô",
    region: "Asa Norte",
    cuisine: "Bistrô Franco-Brasileiro",
    ambience: "Poucos lugares à luz de velas",
    courtesy: "Sobremesa autoral compartilhada cortesia",
    rating: "4.8",
  },
];

export const BEVERAGE_SPOTLIGHTS: BeverageSpotlight[] = [
  {
    slug: "catena-zapata-malbec",
    name: "Catena Zapata Malbec",
    category: "Vinho Tinto",
    origin: "Mendoza, Argentina",
    servingTemp: "16°C a 18°C",
    tastingNote:
      "Frutas negras maduras, violeta e toque de cacau com taninos aveludados para carnes e risottos intensos.",
    imageSrc: "/images/beverages/catena-zapata-malbec.jpg",
    imageAlt:
      "Taça e garrafa de Catena Zapata Malbec servidos em mesa de madeira à luz de velas",
  },
  {
    slug: "cave-geisse-blanc-de-blancs",
    name: "Cave Geisse Blanc de Blancs",
    category: "Espumante Brut",
    origin: "Pinto Bandeira, Brasil",
    servingTemp: "6°C a 8°C",
    tastingNote:
      "Perlage finíssimo, maçã verde, brioche tostado e acidez vibrante para abrir celebrações a dois.",
    imageSrc: "/images/beverages/cave-geisse-blanc-de-blancs.jpg",
    imageAlt:
      "Taça de espumante Cave Geisse Blanc de Blancs com brilho dourado em ambiente intimista",
  },
  {
    slug: "boulevardier-envelhecido",
    name: "Boulevardier Envelhecido",
    category: "Coquetel Autoral",
    origin: "Coquetelaria Clássica",
    servingTemp: "Com gelo translúcido",
    tastingNote:
      "Equilíbrio envolvente entre bourbon amadeirado, vermute tinto aromático e amargor cítrico de laranja.",
    imageSrc: "/images/beverages/boulevardier-envelhecido.jpg",
    imageAlt:
      "Coquetel Boulevardier Envelhecido servido em copo baixo com casca de laranja",
  },
  {
    slug: "lagavulin-16-anos",
    name: "Lagavulin 16 Anos",
    category: "Single Malt Whisky",
    origin: "Islay, Escócia",
    servingTemp: "Puro ou 2 gotas de água",
    tastingNote:
      "Turfa marítima elegante, frutas secas e finalização longa para encerrar a noite sem pressa.",
    imageSrc: "/images/beverages/lagavulin-16-anos.jpg",
    imageAlt:
      "Copo de degustação com Single Malt Lagavulin 16 Anos em iluminação quente",
  },
];

export const SIGNED_COLLECTIONS: SignedCollectionPreview[] = [
  {
    title: "Os 5 Bistrôs mais Intimistas da Asa Sul",
    subtitle:
      "Meia-luz, serviço acolhedor e cartas de vinho pensadas para conversas sem pressa.",
    curatorName: "Clara Vasconcelos",
    curatorHandle: "@clara.sommelierdf",
    curatorRole: "Sommelier DF",
    courtesiesCount: "5 cortesias incluídas",
  },
  {
    title: "Guia de Drinks Autorais e Pôr do Sol no Lago",
    subtitle:
      "Roteiro curado para brindar à beira do Lago Paranoá com coquetelaria de assinatura.",
    curatorName: "Rafael Moura",
    curatorHandle: "@rafael.mixologiadf",
    curatorRole: "Mixologia & Alta Cozinha",
    courtesiesCount: "4 cortesias incluídas",
  },
  {
    title: "Degustação em Casa: Adegas & Single Malts do DF",
    subtitle:
      "As melhores adegas parceiras da capital com pedido expresso para sua noite autoral.",
    curatorName: "Clara Vasconcelos",
    curatorHandle: "@clara.sommelierdf",
    curatorRole: "Sommelier DF",
    courtesiesCount: "3 adegas parceiras",
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      "Em cinco minutos tínhamos o Villa Tevere reservado, o vinho sugerido e duas taças de espumante esperando na mesa. Pareceu planejado semanas antes.",
    author: "Lucas & Marina",
    occasion: "Aniversário de namoro",
    region: "Asa Sul, Brasília",
  },
  {
    quote:
      "O Modo Casa salvou nossa sexta-feira chuvosa: risotto 100% sem glúten, lista dividida por seção do mercado no WhatsApp e a playlist certa.",
    author: "Beatriz & Henrique",
    occasion: "Jantar intimista em casa",
    region: "Sudoeste, Brasília",
  },
  {
    quote:
      "A ficha de degustação do Guia de Bebidas mudou como escolhemos vinhos e whiskies. Tudo explicado com delicadeza, sem jargão intimidador.",
    author: "Camila & André",
    occasion: "Celebração especial",
    region: "Lago Sul, Brasília",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-modos",
    question: "Qual a diferença entre o Modo Sair, o Modo Casa e Ver Ambas?",
    answer:
      "No Modo Sair, o Gustus seleciona os melhores restaurantes parceiros no DF compatíveis com o clima e restrições do casal, sugere o que pedir e libera cortesias exclusivas. No Modo Casa, cria um menu autoral em 3 tempos com passo a passo, harmonização em adegas locais, playlist e checklist por gôndola. Em Ver Ambas, você compara os dois planos lado a lado antes de decidir.",
  },
  {
    id: "faq-cpf",
    question: "Preciso informar meu CPF para criar conta ou explorar o Gustus?",
    answer:
      "Não. Você explora o Hub do Curador, o Guia de Bebidas e cria sua conta apenas com nome, e-mail e senha. O CPF é solicitado exclusivamente no primeiro resgate presencial de um voucher de cortesia, armazenado de forma protegida para evitar emissões duplicadas nos restaurantes parceiros.",
  },
  {
    id: "faq-offline",
    question: "O voucher com QR Code funciona se o restaurante tiver sinal fraco?",
    answer:
      "Sim. Assim que você emite um voucher na sua carteira, o código alfanumérico e o QR Code de alto contraste ficam armazenados localmente no dispositivo para apresentação imediata ao garçom ou maître, mesmo offline.",
  },
  {
    id: "faq-regioes",
    question: "Onde o Gustus já está disponível?",
    answer:
      "Nosso lançamento oficial concentra curadoria presencial e adegas parceiras no Distrito Federal — cobrindo Asa Sul, Asa Norte, Lago Sul, Sudoeste e Águas Claras — com arquitetura pronta para expansão nacional. O Modo Casa e o Guia de Bebidas podem ser aproveitados de qualquer cidade.",
  },
];

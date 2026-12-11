# PRD — Gustus (Experiências & Curadoria Gastronômica)

* **Produto:** Gustus (Web App Responsivo + Aplicativo Mobile Nativo)
* **Posicionamento:** Concierge digital e plataforma de curadoria gastronômica e sensorial para ocasiões especiais.
* **Estratégia Geográfica:** Lançamento MVP no **Distrito Federal** (Asa Sul, Asa Norte, Lago Sul, Sudoeste, Águas Claras), com arquitetura desacoplada para expansão nacional.
* **Design System:** *Intimate Fine Dining Concierge*

---

## 1. Visão Geral e Proposta de Valor

O **Gustus** elimina a fadiga de decisão em momentos de celebração (aniversários de namoro/casamento, primeiros encontros, jantares intimistas, pedidos especiais). Em vez de atuar como um catálogo genérico de receitas ou restaurantes, a plataforma cruza o perfil sensorial, restrições alimentares e clima desejado para entregar um **Dossiê da Noite** completo e acionável, operando em dois modos:

1. **Modo Casa (Experiência Autoral):** Menu completo em 3 tempos gerado por IA, harmonização de bebidas com notas de prova e link de entrega rápida em adegas parceiras, trilha sonora curada (Spotify/Apple Music), dicas de iluminação/ambiente e lista de compras organizada por gôndola de supermercado.
2. **Modo Sair (Roteiro Curado):** Seleção inteligente de estabelecimentos compatíveis com o clima da ocasião, recomendação exata do que pedir no cardápio (entrada, principal e drink/vinho), cálculo de distância e **Vouchers/Cortesias Exclusivas** validáveis via QR Code no salão.

---

## 2. Personas e Perfis do Ecossistema

| Perfil | Objetivo Principal | Dor Resolvida |
| :--- | :--- | :--- |
| **Anfitrião / Usuário Final** | Planejar uma noite memorável sem errar nas restrições ou no clima. | Insegurança na escolha de pratos, vinhos ou restaurantes adequados à ocasião. |
| **Acompanhante (Perfil Vinculado)** | Ter suas preferências (uvas, restrições, ambiente) respeitadas. | Evita que o anfitrião precise perguntar ou lembrar de alergias a cada encontro. |
| **Estabelecimento Parceiro** | Atrair casais de alto ticket médio em dias estratégicos. | Dificuldade em preencher mesas com público qualificado sem desvalorizar a marca. |
| **Curador (Influenciador / Sommelier)** | Monetizar audiência local com roteiros e notas de degustação. | Falta de uma vitrine estruturada para transformar recomendações em receita recorrente. |

---

## 3. Escopo Funcional e Jornadas de Tela

### 3.1. Autenticação e Onboarding (`Tela: Login / Cadastro`)
* **Acesso Rápido:** Autenticação via **Google**, **Apple** ou **E-mail e Senha** (priorizando baixo atrito para tráfego vindo de redes sociais).
* **Segurança de Vouchers:** O **CPF** deve ser solicitado apenas no primeiro resgate de cortesia presencial (evitando emissão múltipla de cupons), não bloqueando a entrada no app.
* **Regra de Interface:** Ocultar a barra de navegação inferior (*Bottom Bar*) nas telas de autenticação.

### 3.2. Hub do Curador / Wizard de Experiência (`Tela: Início`)
* **Saudação Contextual:** Exibe localização atual, horário e chamada editorial (*"Boa noite, [Nome]"*).
* **Seletor de Formato da Noite (Segmented / Cards):**
  * *Sair de Casa* (roteiros, restaurantes e cortesias).
  * *Fazer em Casa* (menu em 3 tempos, adega e playlist).
  * *Ver Ambas as Opções* (comparativo lado a lado para decidir).
* **Perfis de Acompanhantes Salvos:** Cards selecionáveis com avatar, vínculo (ex: *Namorada*) e tags de preferência pré-salvas (ex: `Pinot Noir`, `Sem Glúten`, `Luz de Velas`), além da opção *"Novo Acompanhante"*.
* **Campo de Contexto Livre + Chips Rápidos:** Input textual opcional para nuances da noite + chips de atalho (`Clima calmo & descompressão`, `Celebração especial`, `Vista para o Lago`).

### 3.3. Dossiê da Noite — Modo Casa (`Tela: Experiência em Casa`)
* **Header Editorial:** Título da experiência (ex: *Noite Italiana Contemporânea*), tempo total de preparo, selo de restrição atendida (ex: `100% Sem Glúten`) e número de pessoas.
* **Cardápio em 3 Tempos:** Cards para **Entrada**, **Prato Principal** e **Sobremesa** com tempo de execução, resumo sensorial e modal/tela expansível com modo de preparo passo a passo.
* **Curadoria da Adega (Harmonização):** Rótulo recomendado (ex: *Garzón Reserva Tannat ou Pinot Noir Orgânico*), origem, safra, temperatura ideal de serviço, nota de prova explicando a harmonização com o prato e **CTA de Compra Expressa** integrado a adegas locais parceiras no DF.
* **Atmosfera & Trilha Sonora:** Player preview + botões profundos para abrir a playlist curada no **Spotify** ou **Apple Music**, acompanhado de dica prática de iluminação e mesa posta.
* **Lista de Compras Inteligente:** Checklist interativo agrupado por seção de supermercado (*Hortifrúti & Ervas*, *Mercearia Fina & Queijos*, *Laticínios & Despensa*) com quantidades exatas e botão de exportação formatada para **WhatsApp**.

### 3.4. Dossiê da Noite — Modo Sair (`Tela: Experiência Fora`)
* **Recomendação Principal (#1 Seleção Exclusiva):**
  * Foto de ambientação com vinheta superior, nota consolidada, distância/tempo de deslocamento e tags de clima (*Jardim Secreto & Meia-luz • Asa Sul*).
  * **Bloco "Por que ir aqui nesta ocasião":** Justificativa personalizada gerada pela curadoria/IA conectando o ambiente ao objetivo do casal.
  * **O que pedir (Menu Degustação Sugerido):** Entrada para compartilhar, pratos principais e drink/vinho de harmonização do próprio cardápio da casa.
  * **Card de Cortesia Exclusiva Gustus:** Destaque em vinho profundo (`#4A0E17`) detalhando o benefício (ex: *2 Taças de Espumante Brut de boas-vindas*), validade e botão para abrir o Voucher & QR Code.
  * **Ações Rápidas:** Botão de reserva (integração WhatsApp/GetIn/mesa) e rota direta no **Waze / Google Maps**.
* **Alternativas Curadas (#2 e #3):** Lista compacta com outras opções na mesma faixa de preço e clima para diversificar a escolha.

### 3.5. Carteira de Experiências, Vouchers & Coleções (`Tela: Vouchers / Carteira`)
* **Resumo de Fidelidade:** Contador de encontros realizados no mês e economia acumulada em cortesias.
* **Voucher Ativo (Pronto para Apresentar):** Card com recorte lateral estilo ingresso, código alfanumérico único (ex: `BSB-NOITE-9842`), **QR Code de alto contraste com funcionamento offline**, instruções ao garçom e atalhos de rota/telefone.
* **Vouchers Salvos:** Lista de benefícios resgatados com contador de expiração.
* **Coleções Assinadas por Curadores:** Carrossel/lista de roteiros criados por sommeliers e influenciadores locais (ex: *"Os 5 Bistrôs mais intimistas da Asa Sul"*, *"Guia de Drinks Autorais e Pôr do Sol no Pontão"*), mostrando quantas cortesias cada roteiro inclui.

### 3.6. Portal do Parceiro (Validação no Salão — Web Mobile)
* Interface web leve protegida por PIN do estabelecimento para o garçom/maître escanear o QR Code ou digitar o código de 8 dígitos do cliente, registrando a baixa instantânea da cortesia e alimentando o dashboard de ROI do restaurante.

---

## 4. Design System: *Intimate Fine Dining Concierge*

O desenvolvimento Front-end (Web e Mobile) deve seguir rigorosamente os tokens definidos abaixo para preservar a estética editorial e acolhedora.

### 4.1. Paleta de Cores (Tokens Semânticos)

| Token | Hex | Aplicação Principal |
| :--- | :--- | :--- |
| `canvas-cream` | `#FDFBF7` | Fundo principal da aplicação (substitui o branco clínico, remetendo a papel de menu). |
| `surface-card` | `#FFFFFF` | Superfície de cards, módulos de itinerário e inputs. |
| `surface-cream-hover` | `#F4EFE6` | Estado de hover e destaque suave de blocos internos. |
| `primary-container` | `#4A0E17` | **Deep Burgundy Wine** — Botões primários, banners hero, cards de cortesia e focos principais. |
| `primary` | `#2A0006` | Tom mais profundo de vinho para estados ativos/pressionados e contrastes altos. |
| `wine-soft-tint` | `#FAF0F1` | Fundo de chips selecionados e caixas de destaque editorial (*"Por que ir aqui"*). |
| `secondary-accent` | `#D97757` | **Soft Terracotta** — Botões secundários, ícones de apoio, bordas de seleção e indicadores de etapa. |
| `tertiary-accent` | `#E5A93C` | **Warm Golden Amber** — Selos de curadoria, estrelas de avaliação, destaques do sommelier. |
| `gold-light-tint` | `#FDF6EA` | Fundo de badges de localização/horário e alertas de expiração. |
| `on-surface` | `#1B1B21` / `#1E1E24` | Tipografia principal (carvão elegante, substituindo preto puro). |
| `on-surface-variant` | `#544343` | Textos secundários, descrições de pratos e legendas. |
| `border-delicate` | `#EDE4DA` | Bordas hairline de 1px em cards, inputs e divisores. |
| `error` | `#BA1A1A` | Alertas de validação e restrições críticas. |

### 4.2. Tipografia

* **Família Editorial (Títulos):** `Playfair Display` (Pesos `500` e `600`) — Usada em títulos de página, nomes de restaurantes e nomes de pratos principais.
  * `display-hero`: 48px (Desktop) / 34px (Mobile) — Line-height 56px / 42px | Letter-spacing `-0.02em` / `-0.01em`
  * `headline-lg`: 36px (Desktop) / 28px (Mobile) — Line-height 44px / 36px
  * `headline-md`: 26px — Line-height 34px
  * `headline-sm`: 20px — Line-height 28px
* **Família Funcional (Corpo & Controles):** `Plus Jakarta Sans` (Pesos `400` e `600`) — Usada em formulários, ingredientes, descrições, tags e botões.
  * `body-lg`: 18px / 28px (Weight 400)
  * `body-md`: 15px / 24px (Weight 400)
  * `body-sm`: 13px / 20px (Weight 400)
  * `label-lg`: 15px / 20px (Weight 600, Letter-spacing `0.01em`)
  * `label-md`: 13px / 18px (Weight 600, Letter-spacing `0.02em`)
  * `label-sm`: 11px / 16px (Weight 600, Uppercase, Letter-spacing `0.05em`)

### 4.3. Espaçamento, Grid, Formas e Elevação
* **Grid:** Sistema base de 8pt. Desktop limitado a `1200px` (12 colunas, margens de `3rem`, gutter `2rem`). Mobile em coluna única com margens laterais estritas de `20px` (`1.25rem`) e navegação inferior fixa (*Bottom Navigation Bar*) com 4 abas: **Curador**, **Modo Sair**, **Modo Casa** e **Vouchers**.
* **Curvatura (`border-radius`):** `0.25rem` (4px) para checkboxes; `0.5rem` (8px) para botões, inputs e cards padrão; `1rem` (16px) para banners hero e modais/bottom sheets; `9999px` (pill) para chips e badges.
* **Elevação & Sombras:**
  * *Level 0 (Flat Canvas):* Superfícies diretamente sobre `#FDFBF7` com bordas `#EDE4DA`.
  * *Level 1 (Cards):* `0px 4px 20px -2px rgba(30, 30, 36, 0.04), 0px 1px 3px rgba(30, 30, 36, 0.02)` + borda `1px solid #EDE4DA`.
  * *Level 2 (Drawers/Floating):* `0px 12px 32px -4px rgba(74, 14, 23, 0.08), 0px 4px 8px -2px rgba(30, 30, 36, 0.03)`.
  * *Level 3 (Modais QR Code):* `0px 24px 48px -12px rgba(30, 30, 36, 0.16)` com `backdrop-filter: blur(8px)`.

### 4.4. Especificação de Componentes Chave
* **Botão Primário:** Fundo sólido `#4A0E17`, texto `#FFFFFF`, altura `48px` no mobile, raio `0.5rem`. Estado ativo com `scale: 0.98` e fundo `#380A11`.
* **Botão Secundário:** Fundo transparente, borda `1.5px solid #D97757`, texto `#D97757`. Hover com wash `#FAF0F1`.
* **Chips & Filtros:** Formato pill (`padding: 0.75rem 1rem`). Inativo: `#FFFFFF` com borda `#EDE4DA`. Selecionado: `#FAF0F1` com borda e texto `#4A0E17` e ponto âmbar opcional.
* **Voucher & QR Overlay:** Card com recorte lateral tipo bilhete e linha tracejada perfurada separando o código alfanumérico da zona de leitura do QR Code.

---

## 5. Arquitetura Técnica e Estratégia Web + App

Para evitar duplicação de regras de negócio e garantir velocidade de lançamento:

```text
[ Web App (Next.js / Nuxt - SSR/SEO) ]     [ App Mobile (React Native / Flutter) ]
                 │                                            │
                 └─────────────────────┬──────────────────────┘
                                       ▼ (REST / JSON + Auth Token)
                     ┌───────────────────────────────────┐
                     │        API Core / Backend         │
                     │   (Laravel / Node.js + Sanctum)   │
                     └───────┬─────────┬─────────┬───────┘
                             │         │         │
                             ▼         ▼         ▼
                    ┌─────────────┐ ┌───────┐ ┌──────────────┐
                    │ PostgreSQL/ │ │ Redis │ │ LLM Engine   │
                    │ MySQL + Geo │ │ Cache │ │ (JSON Schema)│
                    └─────────────┘ └───────┘ └──────────────┘
```

* **Web App (Aquisição & SEO):** Renderização no servidor (SSR) para indexar páginas públicas de coleções (ex: `/colecoes/brasilia/bistros-romanticos-asa-sul`) e permitir abertura instantânea via links de influenciadores sem exigir download prévio.
* **App Mobile (Retenção & Offline):** Compartilha 100% da API. Adiciona armazenamento local (SQLite/AsyncStorage) para exibir QR Codes de vouchers sem internet dentro de restaurantes com sinal fraco, além de notificações push para datas comemorativas cadastradas no perfil do acompanhante.
* **Motor de Curadoria (IA + Regras Determinísticas):**
  * No **Modo Sair**, o sistema prioriza estabelecimentos parceiros cadastrados no banco que atendam às tags de clima e restrições, usando geolocalização espacial (`ST_Distance_Sphere`) e complementando com Google Places API se necessário.
  * No **Modo Casa**, o LLM recebe o payload estruturado (ocasião, restrições, nível culinário, bebida preferida) e retorna um JSON validado via schema rigoroso contendo receitas, harmonização e termos de busca para playlists:

```json
{
  "dossier_title": "Noite Italiana Contemporânea",
  "prep_time_minutes": 45,
  "dietary_badges": ["100% Sem Glúten"],
  "menu": {
    "starter": { "title": "Carpaccio de Beterraba Assada", "time": "12 min", "summary": "..." },
    "main_course": { "title": "Risotto de Cogumelos Frescos", "time": "25 min", "summary": "..." },
    "dessert": { "title": "Panna Cotta com Frutas Vermelhas", "time": "10 min", "summary": "..." }
  },
  "wine_pairing": {
    "label": "Garzón Reserva Tannat ou Pinot Noir Orgânico",
    "origin": "Uruguai / Mendoza",
    "vintage": "2021",
    "ideal_temp": "16°C",
    "tasting_note": "Taninos redondos e boa acidez para cortar a cremosidade do risotto."
  },
  "atmosphere": {
    "playlist_title": "Jantar à Luz de Velas Acústico",
    "spotify_query": "romantic acoustic jazz dinner",
    "lighting_tip": "Meia-luz aconchegante e 2 velas cilíndricas sem aroma no centro da mesa."
  },
  "shopping_list": [
    { "aisle": "Hortifrúti & Ervas Frescas", "items": [{ "name": "Beterrabas médias", "qty": "2 unidades" }] }
  ]
}
```

---

## 6. Modelagem de Dados (Core Entities)

```sql
-- 1. Módulo Geográfico (Desacoplado para Escala Nacional)
CREATE TABLE cities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL, -- 'Brasília'
    state_uf VARCHAR(2) NOT NULL, -- 'DF'
    is_active BOOLEAN DEFAULT TRUE,
    center_lat DECIMAL(10, 8),
    center_lng DECIMAL(11, 8)
);

CREATE TABLE regions (
    id SERIAL PRIMARY KEY,
    city_id INT REFERENCES cities(id),
    name VARCHAR(100) NOT NULL -- 'Asa Sul', 'Asa Norte', 'Lago Sul', 'Águas Claras'
);

-- 2. Estabelecimentos e Parceiros
CREATE TABLE places (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    region_id INT REFERENCES regions(id),
    google_place_id VARCHAR(255),
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(160) UNIQUE NOT NULL,
    cuisine_type VARCHAR(100),
    price_tier INT CHECK (price_tier BETWEEN 1 AND 4),
    ambience_tags JSONB, -- ["meia-luz", "jardim-secreto", "vista-lago"]
    dietary_support JSONB, -- ["sem-gluten", "vegetariano"]
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    rating DECIMAL(2, 1),
    is_partner BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE partners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    place_id UUID REFERENCES places(id) ON DELETE CASCADE,
    pin_code_hash VARCHAR(255) NOT NULL,
    contact_whatsapp VARCHAR(30),
    active BOOLEAN DEFAULT TRUE
);

-- 3. Usuários, Acompanhantes e Dossiês
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    email VARCHAR(180) UNIQUE NOT NULL,
    cpf_hash VARCHAR(255) UNIQUE, -- Solicitado apenas no 1º resgate presencial
    city_id INT REFERENCES cities(id),
    membership_tier VARCHAR(50) DEFAULT 'standard',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE companion_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(120) NOT NULL,
    relationship_label VARCHAR(60), -- 'Namorada', 'Esposa'
    birth_date DATE,
    anniversary_date DATE,
    dietary_restrictions JSONB,
    drink_preferences JSONB,
    ambience_preferences JSONB
);

CREATE TABLE dossiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    companion_id UUID REFERENCES companion_profiles(id) ON DELETE SET NULL,
    mode VARCHAR(20) NOT NULL, -- 'home', 'out', 'both'
    occasion_context TEXT,
    generated_payload JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Benefícios, Vouchers e Curadores
CREATE TABLE benefits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    partner_id UUID REFERENCES partners(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL, -- '2 Taças de Espumante Brut'
    rules_text TEXT,
    valid_days JSONB,
    active BOOLEAN DEFAULT TRUE
);

CREATE TABLE curators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    display_name VARCHAR(120) NOT NULL,
    bio TEXT,
    specialty VARCHAR(100), -- 'Sommelier DF', 'Mixologia'
    social_handle VARCHAR(80) UNIQUE,
    commission_rate DECIMAL(5, 2) DEFAULT 0.00
);

CREATE TABLE vouchers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    benefit_id UUID REFERENCES benefits(id),
    curator_id UUID REFERENCES curators(id) ON DELETE SET NULL,
    code VARCHAR(16) UNIQUE NOT NULL, -- 'BSB-NOITE-9842'
    qr_token VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(30) DEFAULT 'active', -- 'active', 'redeemed', 'expired'
    expires_at TIMESTAMP NOT NULL,
    redeemed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE collections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    curator_id UUID REFERENCES curators(id) ON DELETE CASCADE,
    city_id INT REFERENCES cities(id),
    title VARCHAR(160) NOT NULL,
    subtitle TEXT,
    cover_image_url TEXT,
    places_order JSONB NOT NULL
);
```

---

## 7. Roadmap de Execução (MVP DF → Escala)

1. **Fase 1 — Fundação & Web MVP (Semanas 1 a 4):**
   * Setup da API REST, banco geográfico e design system em tokens CSS/Tailwind.
   * Implementação do fluxo **Início → Dossiê (Modo Casa e Modo Sair) → Carteira de Vouchers**.
   * Cadastro manual dos primeiros **15 restaurantes parceiros no DF** (Asa Sul, Asa Norte e Lago Sul) e **3 adegas parceiras** para entrega de vinhos.
2. **Fase 2 — Tração com Curadores Locais (Semanas 5 a 6):**
   * Onboarding de 3 a 5 influenciadores/sommeliers de Brasília com páginas de **Coleções Assinadas** e links rastreáveis para atribuição de vouchers.
   * Lançamento do Portal Web PIN para validação rápida nos caixas/garçons.
3. **Fase 3 — Aplicativo Nativo & Retenção (Semanas 7 a 10):**
   * Empacotamento mobile (iOS/Android) com suporte offline aos QR Codes da Carteira e disparos automáticos de push antes de aniversários de namoro/casamento cadastrados nos perfis de acompanhantes.
4. **Fase 4 — Expansão Nacional:**
   * Replicação do modelo operacional (Curadores Locais + Parceiros com Cortesia) para Goiânia, Belo Horizonte e São Paulo apenas populando novas `cities` e `regions`.
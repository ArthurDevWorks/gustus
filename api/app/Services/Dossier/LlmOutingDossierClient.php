<?php

namespace App\Services\Dossier;

use App\Models\Beverage;
use App\Models\Place;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Http;
use Throwable;

/**
 * Calls the configured LLM provider to curate Modo Sair venues, editorial rationale,
 * and intent-aware recommendations (e.g., whisky drinks, cowboy/on-the-rocks pours,
 * bar snacks, or full dinner menus) strictly grounded in real DF partner venues.
 */
class LlmOutingDossierClient
{
    /**
     * Request an AI-curated Modo Sair selection and tailored ordering suggestions.
     *
     * @param  Collection<int, array<string, mixed>>  $scoredPool
     * @return array<string, mixed>|null
     */
    public function curate(
        Collection $scoredPool,
        CompanionContext $ctx,
        ?string $occasionContext,
        bool $requiresNonAlcoholic
    ): ?array {
        $apiKey = trim((string) config('services.llm.api_key', ''));
        $apiUrl = trim((string) config('services.llm.api_url', ''));

        if ($apiKey === '' || $apiUrl === '' || $scoredPool->isEmpty()) {
            return null;
        }

        $model = (string) config('services.llm.model', 'gemini-3.5-flash-lite');
        $timeoutSeconds = max(1, (int) config('services.llm.timeout_seconds', 25));

        $candidatesSummary = $scoredPool
            ->take(8)
            ->map(function (array $entry): array {
                /** @var Place $place */
                $place = $entry['place'];

                $offeredDrinks = [];
                $offeredOriginals = [];

                if ($place->relationLoaded('offeredBeverages')) {
                    foreach ($place->offeredBeverages as $beverage) {
                        if (! $beverage instanceof Beverage) {
                            continue;
                        }

                        if ($beverage->kind === Beverage::KIND_DRINK) {
                            $offeredDrinks[] = $beverage->name;
                        } else {
                            $offeredOriginals[] = $beverage->name;
                        }
                    }
                }

                return [
                    'slug' => $place->slug,
                    'name' => $place->name,
                    'region' => $place->region?->name ?? '',
                    'cuisine_type' => $place->cuisine_type,
                    'ambience_tags' => array_values($place->ambience_tags ?? []),
                    'dietary_support' => array_values($place->dietary_support ?? []),
                    'description' => $place->description,
                    'distance_km' => $entry['distance_km'],
                    'offered_drinks' => $offeredDrinks,
                    'offered_original_beverages' => $offeredOriginals,
                ];
            })
            ->values()
            ->all();

        $allowedSlugs = array_column($candidatesSummary, 'slug');

        $userPayload = [
            'experience_type' => $ctx->experienceType(),
            'party_size' => $ctx->partySize(),
            'companion_names' => $ctx->names(),
            'dietary_restrictions' => $ctx->dietaryRestrictions(),
            'food_preferences' => $ctx->foodPreferences(),
            'drink_preferences' => $ctx->drinkPreferences(),
            'ambience_preferences' => $ctx->ambiencePreferences(),
            'taste_notes' => $ctx->tasteNotes(),
            'requires_non_alcoholic' => $requiresNonAlcoholic,
            'occasion_context' => $occasionContext ?? 'Experiência gastronômica sob medida em Brasília',
            'eligible_partner_venues' => $candidatesSummary,
        ];

        $requestBody = [
            'model' => $model,
            'temperature' => 0.5,
            'response_format' => ['type' => 'json_object'],
            'messages' => [
                [
                    'role' => 'system',
                    'content' => $this->systemPrompt(),
                ],
                [
                    'role' => 'user',
                    'content' => 'Escolha o melhor estabelecimento #1 e até 2 alternativas reais de eligible_partner_venues e monte as sugestões exatamente conforme o desejo do usuário: '
                        .json_encode($userPayload, JSON_UNESCAPED_UNICODE),
                ],
            ],
        ];

        if (str_contains($apiUrl, 'generativelanguage.googleapis.com')) {
            $requestBody['reasoning_effort'] = 'low';
        }

        try {
            $response = Http::withToken($apiKey)
                ->acceptJson()
                ->timeout($timeoutSeconds)
                ->post($apiUrl, $requestBody);
        } catch (Throwable) {
            return null;
        }

        if (! $response->successful()) {
            return null;
        }

        $decoded = $this->extractJsonObject($response->json());

        if ($decoded === null) {
            return null;
        }

        return $this->validateAndNormalize($decoded, $allowedSlugs);
    }

    /**
     * System instructions enforcing intent-aware recommendations grounded in real partner venues.
     */
    private function systemPrompt(): string
    {
        return implode("\n", [
            'Você é o Concierge e Sommelier do Gustus em Brasília/DF.',
            'Responda EXCLUSIVAMENTE com um objeto JSON válido em pt-BR, sem markdown.',
            'REGRAS CRÍTICAS:',
            '1. Escolha primary_slug e até 2 alternative_slugs ESTRITAMENTE da lista eligible_partner_venues. Nunca invente slugs ou estabelecimentos.',
            '2. Preste atenção absoluta ao pedido em occasion_context! Se o usuário pediu pub, bar, jazz/blues/country ou beber um bom whisky/drinks e NÃO pediu jantar, NÃO sugira menu de jantar (Entrada/Prato Principal).',
            '3. Quando o pedido for focado em whisky, drinks ou pub/bar:',
            '   - section_subtitle deve ser algo como "Carta de Whisky, Drinks & Petiscos".',
            '   - suggested_menu.starter deve ter label "Drinks com Whisky" (ou "Drinks da Casa"), citando os drinks reais presentes em offered_drinks do local.',
            '   - suggested_menu.main_course deve ter label "Doses Cowboy & Com Gelo", citando os whiskies reais presentes em offered_original_beverages do local ideais para beber puros (cowboy) ou apenas com gelo cubo grande.',
            '   - suggested_menu.beverage deve ter label "Petiscos para Acompanhar", sugerindo porções/petiscos de pub/bar que harmonizem com whisky (respeitando dietary_restrictions).',
            '4. Quando o pedido for um jantar tradicional, use os labels "Entrada", "Prato Principal" e "Harmonização".',
            '5. Se requires_non_alcoholic for true, nunca recomende bebidas alcoólicas.',
            '6. Campos obrigatórios do JSON:',
            '   - primary_slug (string)',
            '   - alternative_slugs (string[], até 2 slugs distintos do primary_slug)',
            '   - occasion_headline (string curta e elegante)',
            '   - section_subtitle (string curta para o subtítulo da seção "O que pedir", ex: "Carta de Whisky & Petiscos" ou "Sugestão do Sommelier")',
            '   - primary_why_go_here (string explicando especificamente por que o local #1 atende ao clima, música e bebidas pedidas)',
            '   - alternative_reasons (objeto { [slug]: string } com justificativa personalizada para cada alternativa)',
            '   - suggested_menu: { starter: { label, title, note }, main_course: { label, title, note }, beverage: { label, title, note } }',
        ]);
    }

    /**
     * Extract a JSON object from an OpenAI-compatible chat completion response.
     *
     * @return array<string, mixed>|null
     */
    private function extractJsonObject(mixed $body): ?array
    {
        if (! is_array($body)) {
            return null;
        }

        $content = $body['choices'][0]['message']['content'] ?? null;

        if (! is_string($content) || trim($content) === '') {
            return null;
        }

        $cleaned = trim($content);

        if (str_starts_with($cleaned, '```')) {
            $cleaned = preg_replace('/^```(?:json)?\s*/i', '', $cleaned) ?? $cleaned;
            $cleaned = preg_replace('/\s*```$/', '', $cleaned) ?? $cleaned;
            $cleaned = trim($cleaned);
        }

        $decoded = json_decode($cleaned, true);

        return is_array($decoded) ? $decoded : null;
    }

    /**
     * Validate AI output against allowed candidate slugs and strict schema requirements.
     *
     * @param  array<string, mixed>  $decoded
     * @param  list<string>  $allowedSlugs
     * @return array<string, mixed>|null
     */
    private function validateAndNormalize(array $decoded, array $allowedSlugs): ?array
    {
        $primarySlug = $decoded['primary_slug'] ?? null;

        if (! is_string($primarySlug) || ! in_array($primarySlug, $allowedSlugs, true)) {
            return null;
        }

        $whyGoHere = trim((string) ($decoded['primary_why_go_here'] ?? ''));

        if ($whyGoHere === '') {
            return null;
        }

        $menu = $decoded['suggested_menu'] ?? null;

        if (! is_array($menu)) {
            return null;
        }

        $normalizedMenu = [];

        foreach (['starter' => 'Entrada', 'main_course' => 'Prato Principal', 'beverage' => 'Harmonização'] as $key => $defaultLabel) {
            $slot = $menu[$key] ?? null;

            if (! is_array($slot)) {
                return null;
            }

            $title = trim((string) ($slot['title'] ?? ''));
            $note = trim((string) ($slot['note'] ?? ''));
            $label = trim((string) ($slot['label'] ?? $defaultLabel));

            if ($title === '' || $note === '') {
                return null;
            }

            $normalizedMenu[$key] = [
                'label' => $label !== '' ? $label : $defaultLabel,
                'title' => $title,
                'note' => $note,
            ];
        }

        $rawAlternatives = is_array($decoded['alternative_slugs'] ?? null)
            ? $decoded['alternative_slugs']
            : [];

        $alternativeSlugs = [];

        foreach ($rawAlternatives as $slug) {
            if (
                is_string($slug)
                && $slug !== $primarySlug
                && in_array($slug, $allowedSlugs, true)
                && ! in_array($slug, $alternativeSlugs, true)
            ) {
                $alternativeSlugs[] = $slug;
            }

            if (count($alternativeSlugs) >= 2) {
                break;
            }
        }

        $rawAltReasons = is_array($decoded['alternative_reasons'] ?? null)
            ? $decoded['alternative_reasons']
            : [];

        $alternativeReasons = [];
        foreach ($rawAltReasons as $slug => $reason) {
            if (is_string($slug) && is_string($reason) && trim($reason) !== '') {
                $alternativeReasons[$slug] = trim($reason);
            }
        }

        $headline = trim((string) ($decoded['occasion_headline'] ?? ''));
        $sectionSubtitle = trim((string) ($decoded['section_subtitle'] ?? ''));

        return [
            'primary_slug' => $primarySlug,
            'alternative_slugs' => $alternativeSlugs,
            'occasion_headline' => $headline !== '' ? $headline : null,
            'section_subtitle' => $sectionSubtitle !== '' ? $sectionSubtitle : null,
            'primary_why_go_here' => $whyGoHere,
            'alternative_reasons' => $alternativeReasons,
            'suggested_menu' => $normalizedMenu,
        ];
    }
}

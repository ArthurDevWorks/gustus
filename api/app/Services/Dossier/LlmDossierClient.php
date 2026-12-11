<?php

namespace App\Services\Dossier;

use App\Models\Beverage;
use App\Models\CompanionProfile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Http;
use Throwable;

/**
 * Calls the configured external LLM endpoint with a defensive timeout to draft a Modo Casa dossier.
 */
class LlmDossierClient
{
    /**
     * Request a structured Modo Casa dossier JSON payload from the configured LLM provider.
     *
     * @param  CompanionProfile|Collection<int, CompanionProfile>|array<int, CompanionProfile>|null  $companions
     * @param  Collection<int, Beverage>  $catalogBeverages
     * @return array<string, mixed>|null
     */
    public function generate(
        CompanionProfile|Collection|array|null $companions,
        ?string $occasionContext,
        Collection $catalogBeverages
    ): ?array {
        $apiKey = trim((string) config('services.llm.api_key', ''));
        $apiUrl = trim((string) config('services.llm.api_url', ''));

        if ($apiKey === '' || $apiUrl === '') {
            return null;
        }

        $model = (string) config('services.llm.model', 'gpt-4o-mini');
        $timeoutSeconds = max(1, (int) config('services.llm.timeout_seconds', 15));
        $prompt = $this->buildUserPrompt($companions, $occasionContext, $catalogBeverages);

        $requestBody = [
            'model' => $model,
            'temperature' => 0.7,
            'response_format' => ['type' => 'json_object'],
            'messages' => [
                [
                    'role' => 'system',
                    'content' => $this->systemPrompt(),
                ],
                [
                    'role' => 'user',
                    'content' => $prompt,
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

        $decoded = $this->extractPayload($response->json());

        if ($decoded === null) {
            return null;
        }

        $decoded['generation_source'] = 'llm';

        return $decoded;
    }

    /**
     * Return the system prompt instructing the LLM on the strict JSON schema.
     */
    private function systemPrompt(): string
    {
        return implode("\n", [
            'Você é o Sommelier e Chef Concierge do Gustus (Brasília/DF).',
            'Responda exclusivamente com um objeto JSON válido em pt-BR sem markdown.',
            'Campos obrigatórios: dossier_title (string), prep_time_minutes (int), servings (int, igual a party_size),',
            'dietary_badges (string[]), menu ({starter, main_course, dessert} cada um com title, time, summary, steps[]),',
            'beverage_pairing (beverage_slug, label, category, origin, vintage_or_age, ideal_temp, glassware, sensory_profile {visual, aroma, palate, finish}, tasting_ritual, tasting_note, partner_store_name, purchase_url),',
            'atmosphere (playlist_title, spotify_query, apple_music_query, lighting_tip),',
            'shopping_list ([{aisle, items: [{name, qty}]}]), generation_source ("llm").',
        ]);
    }

    /**
     * Build the contextual user prompt including companion constraints and DF beverage catalog.
     *
     * @param  CompanionProfile|Collection<int, CompanionProfile>|array<int, CompanionProfile>|null  $companions
     * @param  Collection<int, Beverage>  $catalogBeverages
     */
    private function buildUserPrompt(
        CompanionProfile|Collection|array|null $companions,
        ?string $occasionContext,
        Collection $catalogBeverages
    ): string {
        $ctx = CompanionContext::from($companions);
        $restrictions = $ctx->dietaryRestrictions();
        $foodPrefs = $ctx->foodPreferences();
        $drinkPrefs = $ctx->drinkPreferences();
        $ambiencePrefs = $ctx->ambiencePreferences();
        $tasteNotes = $ctx->tasteNotes();

        $catalogSummary = $catalogBeverages->map(function (Beverage $beverage): array {
            return [
                'slug' => $beverage->slug,
                'name' => $beverage->name,
                'category' => $beverage->category,
                'origin' => $beverage->origin,
                'vintage_or_age' => $beverage->vintage_or_age,
                'ideal_temp' => $beverage->ideal_temp,
                'glassware' => $beverage->glassware,
                'sensory_profile' => $beverage->sensory_profile,
                'tasting_ritual' => $beverage->tasting_ritual,
                'partner_store_name' => $beverage->partnerPlace?->name ?? 'Adega Parceira DF',
                'purchase_url' => $beverage->purchase_url ?? '',
            ];
        })->values()->all();

        $defaultOccasion = match ($ctx->experienceType()) {
            'solo' => 'Experiência gastronômica individual em casa',
            'couple' => 'Experiência gastronômica a dois em casa',
            'group' => 'Experiência gastronômica em grupo em casa',
        };

        $contextData = [
            'experience_type' => $ctx->experienceType(),
            'party_size' => $ctx->partySize(),
            'companion_names' => $ctx->names(),
            'dietary_restrictions' => $restrictions,
            'food_preferences' => $foodPrefs,
            'drink_preferences' => $drinkPrefs,
            'ambience_preferences' => $ambiencePrefs,
            'taste_notes' => $tasteNotes !== '' ? $tasteNotes : null,
            'occasion_context' => $occasionContext ?? $defaultOccasion,
            'available_df_beverages' => $catalogSummary,
        ];

        return 'Gere o Dossiê Modo Casa escolhendo uma bebida real de available_df_beverages, personalizando o cardápio com base em food_preferences e taste_notes e respeitando rigorosamente todas as dietary_restrictions: '
            .json_encode($contextData, JSON_UNESCAPED_UNICODE);
    }

    /**
     * Extract a JSON object from either an OpenAI-style chat completion or direct JSON response.
     *
     * @return array<string, mixed>|null
     */
    private function extractPayload(mixed $body): ?array
    {
        if (! is_array($body)) {
            return null;
        }

        if (isset($body['dossier_title'])) {
            return $body;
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
}

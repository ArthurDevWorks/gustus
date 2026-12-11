<?php

namespace App\Services\Dossier;

use App\Models\Beverage;
use App\Models\CompanionProfile;
use Illuminate\Support\Collection;

/**
 * Orchestrates hybrid Modo Casa dossier generation (schema-validated LLM with deterministic local fallback).
 */
class HomeDossierService
{
    public function __construct(
        private readonly LlmDossierClient $llmClient,
        private readonly DeterministicHomeDossierGenerator $deterministicGenerator,
        private readonly HomeDossierPayloadValidator $validator
    ) {}

    /**
     * Generate a validated Modo Casa dossier payload using LLM when configured or deterministic fallback otherwise.
     *
     * @param  CompanionProfile|Collection<int, CompanionProfile>|array<int, CompanionProfile>|null  $companions
     * @return array<string, mixed>
     */
    public function generate(
        CompanionProfile|Collection|array|null $companions,
        ?string $occasionContext
    ): array {
        $catalogBeverages = Beverage::query()->with('partnerPlace')->get();
        $apiKey = trim((string) config('services.llm.api_key', ''));

        if ($apiKey !== '') {
            $llmPayload = $this->llmClient->generate($companions, $occasionContext, $catalogBeverages);

            if ($llmPayload !== null && $this->validator->validate($llmPayload)) {
                return $llmPayload;
            }
        }

        $fallbackPayload = $this->deterministicGenerator->generate(
            $companions,
            $occasionContext,
            $catalogBeverages
        );

        return $this->validator->assertValid($fallbackPayload);
    }
}

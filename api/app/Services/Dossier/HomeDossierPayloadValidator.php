<?php

namespace App\Services\Dossier;

use App\Http\Controllers\Api\V1\BeverageController;
use InvalidArgumentException;

/**
 * Validates Modo Casa dossier payloads against the strict JSON contract before persistence or rendering.
 */
class HomeDossierPayloadValidator
{
    private const GENERATION_SOURCES = ['llm', 'deterministic_fallback'];

    private const COURSE_KEYS = ['starter', 'main_course', 'dessert'];

    private const SENSORY_KEYS = ['visual', 'aroma', 'palate', 'finish'];

    /**
     * Determine whether the given payload satisfies the Modo Casa JSON Schema.
     *
     * @param  array<string, mixed>  $payload
     */
    public function validate(array $payload): bool
    {
        try {
            $this->assertValid($payload);

            return true;
        } catch (InvalidArgumentException) {
            return false;
        }
    }

    /**
     * Assert that the payload satisfies the Modo Casa JSON Schema, returning it when valid.
     *
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     *
     * @throws InvalidArgumentException
     */
    public function assertValid(array $payload): array
    {
        $this->assertNonEmptyString($payload, 'dossier_title');
        $this->assertPositiveInt($payload, 'prep_time_minutes');
        $this->assertPositiveInt($payload, 'servings');
        $this->assertStringList($payload, 'dietary_badges', allowEmpty: true);

        if (! isset($payload['menu']) || ! is_array($payload['menu'])) {
            throw new InvalidArgumentException('Field "menu" must be an object.');
        }

        foreach (self::COURSE_KEYS as $courseKey) {
            $this->assertCourse($payload['menu'], $courseKey);
        }

        $this->assertBeveragePairing($payload);
        $this->assertAtmosphere($payload);
        $this->assertShoppingList($payload);

        $source = $payload['generation_source'] ?? null;

        if (! is_string($source) || ! in_array($source, self::GENERATION_SOURCES, true)) {
            throw new InvalidArgumentException('Field "generation_source" must be llm or deterministic_fallback.');
        }

        return $payload;
    }

    /**
     * Validate a single menu course block.
     *
     * @param  array<string, mixed>  $menu
     */
    private function assertCourse(array $menu, string $courseKey): void
    {
        if (! isset($menu[$courseKey]) || ! is_array($menu[$courseKey])) {
            throw new InvalidArgumentException("Course \"{$courseKey}\" must be an object.");
        }

        $course = $menu[$courseKey];

        $this->assertNonEmptyString($course, 'title', "menu.{$courseKey}.title");
        $this->assertNonEmptyString($course, 'time', "menu.{$courseKey}.time");
        $this->assertNonEmptyString($course, 'summary', "menu.{$courseKey}.summary");
        $this->assertStringList($course, 'steps', allowEmpty: false, prefix: "menu.{$courseKey}.steps");
    }

    /**
     * Validate the beverage pairing and sensory profile contract.
     *
     * @param  array<string, mixed>  $payload
     */
    private function assertBeveragePairing(array $payload): void
    {
        if (! isset($payload['beverage_pairing']) || ! is_array($payload['beverage_pairing'])) {
            throw new InvalidArgumentException('Field "beverage_pairing" must be an object.');
        }

        $pairing = $payload['beverage_pairing'];

        $this->assertNonEmptyString($pairing, 'beverage_slug', 'beverage_pairing.beverage_slug');
        $this->assertNonEmptyString($pairing, 'label', 'beverage_pairing.label');

        $category = $pairing['category'] ?? null;

        if (! is_string($category) || ! in_array($category, BeverageController::VALID_CATEGORIES, true)) {
            throw new InvalidArgumentException('Field "beverage_pairing.category" is invalid.');
        }

        $this->assertStringKey($pairing, 'origin', 'beverage_pairing.origin');
        $this->assertStringKey($pairing, 'vintage_or_age', 'beverage_pairing.vintage_or_age');
        $this->assertStringKey($pairing, 'ideal_temp', 'beverage_pairing.ideal_temp');
        $this->assertNonEmptyString($pairing, 'glassware', 'beverage_pairing.glassware');
        $this->assertNonEmptyString($pairing, 'tasting_ritual', 'beverage_pairing.tasting_ritual');
        $this->assertNonEmptyString($pairing, 'tasting_note', 'beverage_pairing.tasting_note');
        $this->assertNonEmptyString($pairing, 'partner_store_name', 'beverage_pairing.partner_store_name');
        $this->assertStringKey($pairing, 'purchase_url', 'beverage_pairing.purchase_url');

        if (! isset($pairing['sensory_profile']) || ! is_array($pairing['sensory_profile'])) {
            throw new InvalidArgumentException('Field "beverage_pairing.sensory_profile" must be an object.');
        }

        foreach (self::SENSORY_KEYS as $sensoryKey) {
            $this->assertNonEmptyString(
                $pairing['sensory_profile'],
                $sensoryKey,
                "beverage_pairing.sensory_profile.{$sensoryKey}"
            );
        }
    }

    /**
     * Validate the atmosphere and soundtrack block.
     *
     * @param  array<string, mixed>  $payload
     */
    private function assertAtmosphere(array $payload): void
    {
        if (! isset($payload['atmosphere']) || ! is_array($payload['atmosphere'])) {
            throw new InvalidArgumentException('Field "atmosphere" must be an object.');
        }

        $atmosphere = $payload['atmosphere'];

        $this->assertNonEmptyString($atmosphere, 'playlist_title', 'atmosphere.playlist_title');
        $this->assertNonEmptyString($atmosphere, 'spotify_query', 'atmosphere.spotify_query');
        $this->assertNonEmptyString($atmosphere, 'apple_music_query', 'atmosphere.apple_music_query');
        $this->assertNonEmptyString($atmosphere, 'lighting_tip', 'atmosphere.lighting_tip');
    }

    /**
     * Validate the aisle-grouped shopping checklist.
     *
     * @param  array<string, mixed>  $payload
     */
    private function assertShoppingList(array $payload): void
    {
        if (! isset($payload['shopping_list']) || ! is_array($payload['shopping_list']) || $payload['shopping_list'] === []) {
            throw new InvalidArgumentException('Field "shopping_list" must be a non-empty array.');
        }

        foreach ($payload['shopping_list'] as $index => $aisleBlock) {
            if (! is_array($aisleBlock)) {
                throw new InvalidArgumentException("shopping_list[{$index}] must be an object.");
            }

            $this->assertNonEmptyString($aisleBlock, 'aisle', "shopping_list[{$index}].aisle");

            if (! isset($aisleBlock['items']) || ! is_array($aisleBlock['items']) || $aisleBlock['items'] === []) {
                throw new InvalidArgumentException("shopping_list[{$index}].items must be a non-empty array.");
            }

            foreach ($aisleBlock['items'] as $itemIndex => $item) {
                if (! is_array($item)) {
                    throw new InvalidArgumentException("shopping_list[{$index}].items[{$itemIndex}] must be an object.");
                }

                $this->assertNonEmptyString($item, 'name', "shopping_list[{$index}].items[{$itemIndex}].name");
                $this->assertNonEmptyString($item, 'qty', "shopping_list[{$index}].items[{$itemIndex}].qty");
            }
        }
    }

    /**
     * Assert that a key exists and contains a non-empty string.
     *
     * @param  array<string, mixed>  $container
     */
    private function assertNonEmptyString(array $container, string $key, ?string $label = null): void
    {
        $field = $label ?? $key;

        if (! isset($container[$key]) || ! is_string($container[$key]) || trim($container[$key]) === '') {
            throw new InvalidArgumentException("Field \"{$field}\" must be a non-empty string.");
        }
    }

    /**
     * Assert that a key exists and holds a string (empty allowed for optional display metadata).
     *
     * @param  array<string, mixed>  $container
     */
    private function assertStringKey(array $container, string $key, string $label): void
    {
        if (! array_key_exists($key, $container) || ! is_string($container[$key])) {
            throw new InvalidArgumentException("Field \"{$label}\" must be a string.");
        }
    }

    /**
     * Assert that a key exists and contains a positive integer.
     *
     * @param  array<string, mixed>  $container
     */
    private function assertPositiveInt(array $container, string $key): void
    {
        $value = $container[$key] ?? null;

        if (! is_int($value) || $value <= 0) {
            throw new InvalidArgumentException("Field \"{$key}\" must be a positive integer.");
        }
    }

    /**
     * Assert that a key exists and contains a list of non-empty strings.
     *
     * @param  array<string, mixed>  $container
     */
    private function assertStringList(array $container, string $key, bool $allowEmpty, ?string $prefix = null): void
    {
        $field = $prefix ?? $key;

        if (! isset($container[$key]) || ! is_array($container[$key])) {
            throw new InvalidArgumentException("Field \"{$field}\" must be an array.");
        }

        if (! $allowEmpty && $container[$key] === []) {
            throw new InvalidArgumentException("Field \"{$field}\" must not be empty.");
        }

        foreach ($container[$key] as $index => $value) {
            if (! is_string($value) || trim($value) === '') {
                throw new InvalidArgumentException("Field \"{$field}[{$index}]\" must be a non-empty string.");
            }
        }
    }
}

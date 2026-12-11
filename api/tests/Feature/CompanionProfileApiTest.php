<?php

namespace Tests\Feature;

use App\Models\CompanionProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CompanionProfileApiTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Ensure companion endpoints reject unauthenticated requests with 401.
     */
    public function test_companion_endpoints_require_authentication(): void
    {
        $this->getJson('/api/v1/companions')->assertStatus(401);
        $this->postJson('/api/v1/companions', ['name' => 'Mariana'])->assertStatus(401);
    }

    /**
     * Ensure an authenticated user can create, list, show, update, and delete their own companion profiles.
     */
    public function test_authenticated_user_can_perform_full_crud_on_own_companions(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();

        CompanionProfile::create([
            'user_id' => $otherUser->id,
            'name' => 'Outro Convidado',
            'dietary_restrictions' => ['vegano'],
            'drink_preferences' => ['Espumante Brut'],
            'ambience_preferences' => ['Jardim Secreto'],
        ]);

        Sanctum::actingAs($owner);

        $createResponse = $this->postJson('/api/v1/companions', [
            'name' => 'Mariana Dias',
            'relationship_label' => 'Namorada',
            'birth_date' => '1995-08-14',
            'anniversary_date' => '2022-06-12',
            'dietary_restrictions' => ['Sem Glúten'],
            'food_preferences' => ['Batata Frita', 'Frutos do Mar', 'Chocolate'],
            'drink_preferences' => ['Pinot Noir', 'Whisky Single Malt', 'Sem Álcool'],
            'ambience_preferences' => ['Luz de Velas', 'Jardim Secreto'],
            'taste_notes' => 'Ama batata frita crocante e sobremesas com chocolate.',
        ]);

        $createResponse
            ->assertStatus(201)
            ->assertJsonPath('data.name', 'Mariana Dias')
            ->assertJsonPath('data.relationship_label', 'Namorada')
            ->assertJsonPath('data.birth_date', '1995-08-14')
            ->assertJsonPath('data.anniversary_date', '2022-06-12')
            ->assertJsonPath('data.dietary_restrictions', ['Sem Glúten'])
            ->assertJsonPath('data.food_preferences', ['Batata Frita', 'Frutos do Mar', 'Chocolate'])
            ->assertJsonPath('data.drink_preferences', ['Pinot Noir', 'Whisky Single Malt', 'Sem Álcool'])
            ->assertJsonPath('data.ambience_preferences', ['Luz de Velas', 'Jardim Secreto'])
            ->assertJsonPath('data.taste_notes', 'Ama batata frita crocante e sobremesas com chocolate.');

        $companionId = $createResponse->json('data.id');

        $indexResponse = $this->getJson('/api/v1/companions');
        $indexResponse
            ->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $companionId);

        $showResponse = $this->getJson("/api/v1/companions/{$companionId}");
        $showResponse
            ->assertStatus(200)
            ->assertJsonPath('data.id', $companionId)
            ->assertJsonPath('data.name', 'Mariana Dias');

        $updateResponse = $this->putJson("/api/v1/companions/{$companionId}", [
            'name' => 'Mariana Fontes',
            'food_preferences' => ['Frutos do Mar', 'Chocolate'],
            'drink_preferences' => ['Espumante Brut', 'Drinks Autorais'],
            'taste_notes' => 'Prefere lugares acolhedores e sobremesa de chocolate.',
        ]);

        $updateResponse
            ->assertStatus(200)
            ->assertJsonPath('data.name', 'Mariana Fontes')
            ->assertJsonPath('data.food_preferences', ['Frutos do Mar', 'Chocolate'])
            ->assertJsonPath('data.drink_preferences', ['Espumante Brut', 'Drinks Autorais'])
            ->assertJsonPath('data.dietary_restrictions', ['Sem Glúten'])
            ->assertJsonPath('data.taste_notes', 'Prefere lugares acolhedores e sobremesa de chocolate.');

        $deleteResponse = $this->deleteJson("/api/v1/companions/{$companionId}");
        $deleteResponse->assertStatus(204);

        $this->assertDatabaseMissing('companion_profiles', ['id' => $companionId]);
    }

    /**
     * Ensure users cannot view, update, or delete companion profiles belonging to another user.
     */
    public function test_user_cannot_access_or_modify_another_users_companion_profile(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();

        $companion = CompanionProfile::create([
            'user_id' => $owner->id,
            'name' => 'Beatriz',
            'relationship_label' => 'Esposa',
        ]);

        Sanctum::actingAs($intruder);

        $this->getJson("/api/v1/companions/{$companion->id}")->assertStatus(403);
        $this->putJson("/api/v1/companions/{$companion->id}", ['name' => 'Alterado'])->assertStatus(403);
        $this->deleteJson("/api/v1/companions/{$companion->id}")->assertStatus(403);
    }

    /**
     * Ensure invalid companion payloads return 422 with field validation errors.
     */
    public function test_companion_validation_rejects_invalid_payloads(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/companions', [
            'name' => '',
            'birth_date' => 'data-invalida',
        ]);

        $response
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'birth_date']);
    }
}

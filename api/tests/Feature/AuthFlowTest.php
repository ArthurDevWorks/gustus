<?php

namespace Tests\Feature;

use App\Models\City;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthFlowTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Ensure registration succeeds without requiring CPF, assigns default active city, and returns a Bearer token.
     */
    public function test_user_can_register_without_cpf_and_receives_sanctum_token(): void
    {
        $city = City::create([
            'name' => 'Brasília',
            'state_uf' => 'DF',
            'is_active' => true,
        ]);

        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Lucas Andrade',
            'email' => 'lucas@gustus.com.br',
            'password' => 'segredo123',
            'password_confirmation' => 'segredo123',
        ]);

        $response
            ->assertStatus(201)
            ->assertJsonStructure([
                'user' => ['id', 'name', 'email', 'city_id', 'city', 'membership_tier', 'has_cpf'],
                'token',
                'token_type',
            ])
            ->assertJsonPath('user.name', 'Lucas Andrade')
            ->assertJsonPath('user.email', 'lucas@gustus.com.br')
            ->assertJsonPath('user.city_id', $city->id)
            ->assertJsonPath('user.city.name', 'Brasília')
            ->assertJsonPath('user.has_cpf', false)
            ->assertJsonPath('token_type', 'Bearer')
            ->assertJsonMissingPath('user.password')
            ->assertJsonMissingPath('user.cpf_hash');

        $this->assertDatabaseHas('users', [
            'email' => 'lucas@gustus.com.br',
            'cpf_hash' => null,
        ]);
    }

    /**
     * Ensure registration rejects duplicate email or mismatched password confirmation.
     */
    public function test_register_validates_duplicate_email_and_password_confirmation(): void
    {
        User::factory()->create([
            'email' => 'duplicado@gustus.com.br',
        ]);

        $duplicateResponse = $this->postJson('/api/v1/auth/register', [
            'name' => 'Outro Usuário',
            'email' => 'duplicado@gustus.com.br',
            'password' => 'segredo123',
            'password_confirmation' => 'segredo123',
        ]);

        $duplicateResponse
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email']);

        $mismatchResponse = $this->postJson('/api/v1/auth/register', [
            'name' => 'Nova Conta',
            'email' => 'nova@gustus.com.br',
            'password' => 'segredo123',
            'password_confirmation' => 'diferente',
        ]);

        $mismatchResponse
            ->assertStatus(422)
            ->assertJsonValidationErrors(['password']);
    }

    /**
     * Ensure login returns a valid Bearer token for correct credentials and 422 on invalid password.
     */
    public function test_login_issues_token_on_valid_credentials_and_rejects_invalid_password(): void
    {
        $user = User::factory()->create([
            'email' => 'mariana@gustus.com.br',
            'password' => 'minhasenha123',
        ]);

        $invalidResponse = $this->postJson('/api/v1/auth/login', [
            'email' => 'mariana@gustus.com.br',
            'password' => 'senhaerrada',
        ]);

        $invalidResponse
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email']);

        $validResponse = $this->postJson('/api/v1/auth/login', [
            'email' => 'mariana@gustus.com.br',
            'password' => 'minhasenha123',
        ]);

        $validResponse
            ->assertStatus(200)
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonPath('user.email', 'mariana@gustus.com.br')
            ->assertJsonPath('token_type', 'Bearer')
            ->assertJsonMissingPath('user.cpf_hash');
    }

    /**
     * Ensure /auth/me requires authentication and /auth/logout revokes the active token.
     */
    public function test_me_requires_auth_and_logout_invalidates_token(): void
    {
        $unauthenticated = $this->getJson('/api/v1/auth/me');
        $unauthenticated->assertStatus(401);

        $registerResponse = $this->postJson('/api/v1/auth/register', [
            'name' => 'Beatriz Fontes',
            'email' => 'beatriz@gustus.com.br',
            'password' => 'segredo123',
            'password_confirmation' => 'segredo123',
        ]);

        $token = $registerResponse->json('token');

        $meResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/auth/me');

        $meResponse
            ->assertStatus(200)
            ->assertJsonPath('user.email', 'beatriz@gustus.com.br')
            ->assertJsonPath('user.has_cpf', false);

        $logoutResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/v1/auth/logout');

        $logoutResponse->assertStatus(204);

        // Clear cached auth guard state within the same test process before re-checking the revoked token.
        $this->app['auth']->forgetGuards();

        $afterLogout = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/auth/me');

        $afterLogout->assertStatus(401);
    }

    /**
     * Ensure OAuth redirect and callback return structured 501 when unconfigured and 404 for unknown providers.
     */
    public function test_oauth_endpoints_return_structured_501_when_unconfigured_and_404_for_unknown_provider(): void
    {
        config([
            'services.google.client_id' => null,
            'services.apple.client_id' => null,
        ]);

        $googleRedirect = $this->getJson('/api/v1/auth/oauth/google/redirect');
        $googleRedirect
            ->assertStatus(501)
            ->assertJsonPath('code', 'oauth_not_configured')
            ->assertJsonPath('provider', 'google');

        $appleCallback = $this->postJson('/api/v1/auth/oauth/apple/callback', []);
        $appleCallback
            ->assertStatus(501)
            ->assertJsonPath('code', 'oauth_not_configured')
            ->assertJsonPath('provider', 'apple');

        $unknownRedirect = $this->getJson('/api/v1/auth/oauth/facebook/redirect');
        $unknownRedirect
            ->assertStatus(404)
            ->assertJsonPath('code', 'oauth_provider_not_found');
    }
}

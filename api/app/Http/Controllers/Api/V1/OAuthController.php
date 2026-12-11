<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Auth\OAuthCallbackRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

/**
 * Exposes prepared OAuth redirect and callback contracts for Google and Apple.
 */
class OAuthController extends Controller
{
    /**
     * Supported external OAuth providers.
     *
     * @var list<string>
     */
    private const SUPPORTED_PROVIDERS = ['google', 'apple'];

    /**
     * Return the provider authorization URL or a structured 501 when unconfigured.
     */
    public function redirect(string $provider): JsonResponse
    {
        $normalized = strtolower($provider);

        if (! $this->isSupportedProvider($normalized)) {
            return $this->unsupportedProviderResponse($normalized);
        }

        if (! $this->isProviderConfigured($normalized)) {
            return $this->notConfiguredResponse($normalized);
        }

        $authorizationUrl = $this->buildAuthorizationUrl($normalized);

        return response()->json([
            'provider' => $normalized,
            'authorization_url' => $authorizationUrl,
        ], 200);
    }

    /**
     * Process an OAuth callback payload or return a structured 501 when unconfigured.
     *
     * @throws ValidationException
     */
    public function callback(OAuthCallbackRequest $request, string $provider): JsonResponse
    {
        $normalized = strtolower($provider);

        if (! $this->isSupportedProvider($normalized)) {
            return $this->unsupportedProviderResponse($normalized);
        }

        if (! $this->isProviderConfigured($normalized)) {
            return $this->notConfiguredResponse($normalized);
        }

        $validated = $request->validated();

        if (empty($validated['code']) && empty($validated['id_token'])) {
            throw ValidationException::withMessages([
                'code' => ['Informe o código de autorização ou id_token do provedor.'],
            ]);
        }

        return $this->notConfiguredResponse($normalized);
    }

    /**
     * Check whether the requested OAuth provider is supported by Gustus.
     */
    private function isSupportedProvider(string $provider): bool
    {
        return in_array($provider, self::SUPPORTED_PROVIDERS, true);
    }

    /**
     * Check whether OAuth client credentials are configured for the provider.
     */
    private function isProviderConfigured(string $provider): bool
    {
        $clientId = config("services.{$provider}.client_id");

        return is_string($clientId) && trim($clientId) !== '';
    }

    /**
     * Build the provider authorization URL from configured credentials.
     */
    private function buildAuthorizationUrl(string $provider): string
    {
        $clientId = (string) config("services.{$provider}.client_id");
        $redirectUri = (string) config("services.{$provider}.redirect", '');

        if ($provider === 'apple') {
            $query = http_build_query([
                'client_id' => $clientId,
                'redirect_uri' => $redirectUri,
                'response_type' => 'code',
                'scope' => 'name email',
            ]);

            return "https://appleid.apple.com/auth/authorize?{$query}";
        }

        $query = http_build_query([
            'client_id' => $clientId,
            'redirect_uri' => $redirectUri,
            'response_type' => 'code',
            'scope' => 'openid email profile',
        ]);

        return "https://accounts.google.com/o/oauth2/v2/auth?{$query}";
    }

    /**
     * Build a 404 JSON response for unsupported OAuth providers.
     */
    private function unsupportedProviderResponse(string $provider): JsonResponse
    {
        return response()->json([
            'message' => 'Provedor OAuth não suportado.',
            'code' => 'oauth_provider_not_found',
            'provider' => $provider,
        ], 404);
    }

    /**
     * Build a structured 501 JSON response when OAuth credentials are not configured.
     */
    private function notConfiguredResponse(string $provider): JsonResponse
    {
        $label = ucfirst($provider);

        return response()->json([
            'message' => "Autenticação via {$label} ainda não está configurada neste ambiente. Utilize e-mail e senha.",
            'code' => 'oauth_not_configured',
            'provider' => $provider,
        ], 501);
    }
}

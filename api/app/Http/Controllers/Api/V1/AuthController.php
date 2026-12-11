<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Auth\LoginRequest;
use App\Http\Requests\Api\V1\Auth\RegisterRequest;
use App\Http\Resources\Api\V1\UserResource;
use App\Models\City;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

/**
 * Handles Sanctum token-based registration, login, session inspection, and logout.
 */
class AuthController extends Controller
{
    /**
     * Register a new host account without requiring CPF and issue a Sanctum Bearer token.
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $cityId = $validated['city_id'] ?? $this->resolveDefaultCityId();

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'city_id' => $cityId,
            'membership_tier' => 'standard',
        ]);

        $user->load('city');

        $token = $user->createToken('web-auth')->plainTextToken;
        $payload = [
            'user' => (new UserResource($user))->resolve(),
            'token' => $token,
            'token_type' => 'Bearer',
        ];

        return response()->json($payload, 201);
    }

    /**
     * Authenticate an existing host account via email and password.
     *
     * @throws ValidationException
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $user = User::query()
            ->where('email', $validated['email'])
            ->first();

        $hasValidCredentials = $user !== null
            && is_string($user->password)
            && Hash::check($validated['password'], $user->password);

        if (! $hasValidCredentials) {
            throw ValidationException::withMessages([
                'email' => ['As credenciais informadas são inválidas.'],
            ]);
        }

        $user->load('city');

        $token = $user->createToken('web-auth')->plainTextToken;
        $payload = [
            'user' => (new UserResource($user))->resolve(),
            'token' => $token,
            'token_type' => 'Bearer',
        ];

        return response()->json($payload, 200);
    }

    /**
     * Return the currently authenticated host user profile.
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user();
        $user->load('city');

        $payload = [
            'user' => (new UserResource($user))->resolve(),
        ];

        return response()->json($payload, 200);
    }

    /**
     * Revoke the current Sanctum personal access token.
     */
    public function logout(Request $request): Response
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->noContent();
    }

    /**
     * Resolve the first active city ID as default when registration omits city_id.
     */
    private function resolveDefaultCityId(): ?int
    {
        return City::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->value('id');
    }
}

<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Companion\StoreCompanionRequest;
use App\Http\Requests\Api\V1\Companion\UpdateCompanionRequest;
use App\Http\Resources\Api\V1\CompanionProfileResource;
use App\Models\CompanionProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

/**
 * Manages authenticated CRUD operations for companion sensory profiles.
 */
class CompanionController extends Controller
{
    /**
     * List all companion profiles owned by the authenticated user.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $companions = $request->user()
            ->companions()
            ->orderBy('created_at')
            ->get();

        return CompanionProfileResource::collection($companions);
    }

    /**
     * Store a new companion profile for the authenticated user.
     */
    public function store(StoreCompanionRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $attributes = [
            'name' => $validated['name'],
            'relationship_label' => $validated['relationship_label'] ?? null,
            'birth_date' => $validated['birth_date'] ?? null,
            'anniversary_date' => $validated['anniversary_date'] ?? null,
            'dietary_restrictions' => $validated['dietary_restrictions'] ?? [],
            'food_preferences' => $validated['food_preferences'] ?? [],
            'drink_preferences' => $validated['drink_preferences'] ?? [],
            'ambience_preferences' => $validated['ambience_preferences'] ?? [],
            'taste_notes' => $validated['taste_notes'] ?? null,
        ];

        $companion = $request->user()->companions()->create($attributes);

        return (new CompanionProfileResource($companion))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Display a specific companion profile owned by the authenticated user.
     */
    public function show(CompanionProfile $companion): CompanionProfileResource
    {
        Gate::authorize('view', $companion);

        return new CompanionProfileResource($companion);
    }

    /**
     * Update an existing companion profile owned by the authenticated user.
     */
    public function update(UpdateCompanionRequest $request, CompanionProfile $companion): CompanionProfileResource
    {
        Gate::authorize('update', $companion);

        $companion->update($request->validated());

        return new CompanionProfileResource($companion->fresh());
    }

    /**
     * Remove a companion profile owned by the authenticated user.
     */
    public function destroy(CompanionProfile $companion): Response
    {
        Gate::authorize('delete', $companion);

        $companion->delete();

        return response()->noContent();
    }
}

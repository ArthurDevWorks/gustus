<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Dossier\StoreDossierRequest;
use App\Http\Resources\Api\V1\DossierResource;
use App\Models\Dossier;
use App\Services\Dossier\HomeDossierService;
use App\Services\Dossier\OutingDossierService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;
use RuntimeException;

/**
 * Manages creation and retrieval of personalized dining dossiers across home, out, and both modes.
 */
class DossierController extends Controller
{
    public function __construct(
        private readonly HomeDossierService $homeDossierService,
        private readonly OutingDossierService $outingDossierService
    ) {}

    /**
     * List recent dossiers owned by the authenticated user.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $dossiers = $request->user()
            ->dossiers()
            ->with(['companion', 'companions'])
            ->latest()
            ->limit(20)
            ->get();

        return DossierResource::collection($dossiers);
    }

    /**
     * Generate and persist a new dining dossier (home, out, or both) for the authenticated user.
     */
    public function store(StoreDossierRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        $requestedIds = [];

        if (array_key_exists('companion_ids', $validated) && is_array($validated['companion_ids'])) {
            $requestedIds = array_values(array_unique(array_filter(
                $validated['companion_ids'],
                static fn (mixed $id): bool => is_string($id) && $id !== ''
            )));
        } elseif (! empty($validated['companion_id'])) {
            $requestedIds = [(string) $validated['companion_id']];
        }

        $companions = collect();

        if ($requestedIds !== []) {
            $byId = $user->companions()
                ->whereIn('id', $requestedIds)
                ->get()
                ->keyBy('id');

            $companions = collect($requestedIds)
                ->map(static fn (string $id) => $byId->get($id))
                ->filter()
                ->values();
        }

        $occasionContext = isset($validated['occasion_context'])
            ? trim((string) $validated['occasion_context'])
            : null;

        if ($occasionContext === '') {
            $occasionContext = null;
        }

        $regionId = isset($validated['region_id']) ? (int) $validated['region_id'] : null;
        $latitude = isset($validated['latitude']) ? (float) $validated['latitude'] : null;
        $longitude = isset($validated['longitude']) ? (float) $validated['longitude'] : null;
        $mode = (string) $validated['mode'];

        try {
            $payload = match ($mode) {
                'home' => $this->homeDossierService->generate($companions, $occasionContext),
                'out' => $this->outingDossierService->generate(
                    $companions,
                    $occasionContext,
                    $regionId,
                    $latitude,
                    $longitude,
                    $user
                ),
                'both' => [
                    'home' => $this->homeDossierService->generate($companions, $occasionContext),
                    'out' => $this->outingDossierService->generate(
                        $companions,
                        $occasionContext,
                        $regionId,
                        $latitude,
                        $longitude,
                        $user
                    ),
                ],
            };
        } catch (RuntimeException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
                'errors' => [
                    'mode' => [$exception->getMessage()],
                ],
            ], 422);
        }

        $dossier = $user->dossiers()->create([
            'companion_id' => $companions->count() === 1 ? $companions->first()->id : null,
            'mode' => $mode,
            'occasion_context' => $occasionContext,
            'generated_payload' => $payload,
        ]);

        if ($companions->isNotEmpty()) {
            $syncPayload = [];

            foreach ($companions->values() as $index => $companionProfile) {
                $syncPayload[$companionProfile->id] = ['position' => $index];
            }

            $dossier->companions()->sync($syncPayload);
        }

        $dossier->load(['companion', 'companions']);

        return (new DossierResource($dossier))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Display a specific dossier owned by the authenticated user.
     */
    public function show(Dossier $dossier): DossierResource
    {
        Gate::authorize('view', $dossier);

        $dossier->load(['companion', 'companions']);

        return new DossierResource($dossier);
    }
}

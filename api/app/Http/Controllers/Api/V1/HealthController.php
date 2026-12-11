<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class HealthController extends Controller
{
    /**
     * Return the API health status payload.
     */
    public function __invoke(): JsonResponse
    {
        $payload = [
            'status' => 'ok',
            'service' => 'gustus-api',
        ];

        return response()->json($payload, 200);
    }
}

<?php

namespace Tests\Feature;

use Tests\TestCase;

class HealthCheckTest extends TestCase
{
    /**
     * Ensure the v1 health endpoint returns the expected service status.
     */
    public function test_health_endpoint_returns_ok_status(): void
    {
        $response = $this->getJson('/api/v1/health');

        $response
            ->assertStatus(200)
            ->assertExactJson([
                'status' => 'ok',
                'service' => 'gustus-api',
            ]);
    }

    /**
     * Ensure CORS headers allow requests from the configured frontend origin.
     */
    public function test_health_endpoint_allows_configured_frontend_origin(): void
    {
        $frontendOrigin = (string) config('cors.allowed_origins.0', 'http://localhost:3000');

        $response = $this->getJson('/api/v1/health', [
            'Origin' => $frontendOrigin,
        ]);

        $response
            ->assertStatus(200)
            ->assertHeader('Access-Control-Allow-Origin', $frontendOrigin);
    }
}

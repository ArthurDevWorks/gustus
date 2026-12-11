<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\BeverageController;
use App\Http\Controllers\Api\V1\CollectionController;
use App\Http\Controllers\Api\V1\CompanionController;
use App\Http\Controllers\Api\V1\DossierController;
use App\Http\Controllers\Api\V1\HealthController;
use App\Http\Controllers\Api\V1\OAuthController;
use App\Http\Controllers\Api\V1\RegionController;
use App\Http\Controllers\Api\V1\VoucherController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::get('/health', HealthController::class);

    Route::get('/beverages', [BeverageController::class, 'index']);
    Route::get('/beverages/{slug}', [BeverageController::class, 'show']);
    Route::get('/regions', [RegionController::class, 'index']);
    Route::get('/collections', [CollectionController::class, 'index']);

    Route::prefix('auth')->group(function (): void {
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login']);
        Route::get('/oauth/{provider}/redirect', [OAuthController::class, 'redirect']);
        Route::post('/oauth/{provider}/callback', [OAuthController::class, 'callback']);

        Route::middleware('auth:sanctum')->group(function (): void {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);
        });
    });

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::apiResource('companions', CompanionController::class);

        Route::get('/dossiers', [DossierController::class, 'index']);
        Route::post('/dossiers', [DossierController::class, 'store']);
        Route::get('/dossiers/{dossier}', [DossierController::class, 'show']);

        Route::get('/vouchers', [VoucherController::class, 'index']);
        Route::post('/vouchers/redeem', [VoucherController::class, 'redeem']);
    });
});

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('places', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('region_id')->constrained('regions')->cascadeOnDelete();
            $table->string('google_place_id', 255)->nullable();
            $table->string('name', 150);
            $table->string('slug', 160)->unique();
            $table->string('place_type', 30)->default('restaurant')->index();
            $table->string('cuisine_type', 100)->nullable();
            $table->unsignedTinyInteger('price_tier')->nullable();
            $table->jsonb('ambience_tags')->nullable();
            $table->jsonb('dietary_support')->nullable();
            $table->decimal('latitude', 10, 8);
            $table->decimal('longitude', 11, 8);
            $table->decimal('rating', 2, 1)->nullable();
            $table->boolean('is_partner')->default(false);
            $table->string('address', 255)->nullable();
            $table->text('description')->nullable();
            $table->text('image_url')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('places');
    }
};

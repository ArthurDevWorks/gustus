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
        Schema::create('beverages', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name', 160);
            $table->string('slug', 180)->unique();
            $table->string('category', 40)->index();
            $table->string('style_or_grape', 120)->nullable();
            $table->string('origin', 120)->nullable();
            $table->string('vintage_or_age', 40)->nullable();
            $table->decimal('abv', 4, 1)->nullable();
            $table->string('ideal_temp', 40)->nullable();
            $table->string('glassware', 100)->nullable();
            $table->jsonb('sensory_profile');
            $table->text('tasting_ritual')->nullable();
            $table->jsonb('pairing_tags')->nullable();
            $table->foreignUuid('partner_place_id')->nullable()->constrained('places')->nullOnDelete();
            $table->text('purchase_url')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('beverages');
    }
};

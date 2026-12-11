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
        Schema::table('beverages', function (Blueprint $table) {
            $table->string('kind', 20)->default('original')->after('category')->index();
            $table->text('history')->nullable()->after('tasting_ritual');
            $table->jsonb('ingredients')->nullable()->after('history');
        });

        Schema::create('beverage_places', function (Blueprint $table) {
            $table->id();
            $table->foreignUuid('beverage_id')->constrained('beverages')->cascadeOnDelete();
            $table->foreignUuid('place_id')->constrained('places')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['beverage_id', 'place_id']);
        });

        Schema::create('beverage_base_recommendations', function (Blueprint $table) {
            $table->id();
            $table->foreignUuid('drink_id')->constrained('beverages')->cascadeOnDelete();
            $table->foreignUuid('base_beverage_id')->constrained('beverages')->cascadeOnDelete();
            $table->string('note', 255)->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();

            $table->unique(['drink_id', 'base_beverage_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('beverage_base_recommendations');
        Schema::dropIfExists('beverage_places');

        Schema::table('beverages', function (Blueprint $table) {
            $table->dropIndex(['kind']);
            $table->dropColumn(['kind', 'history', 'ingredients']);
        });
    }
};

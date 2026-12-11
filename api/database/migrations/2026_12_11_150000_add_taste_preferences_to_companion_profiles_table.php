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
        Schema::table('companion_profiles', function (Blueprint $table) {
            $table->jsonb('food_preferences')->nullable()->after('dietary_restrictions');
            $table->text('taste_notes')->nullable()->after('ambience_preferences');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('companion_profiles', function (Blueprint $table) {
            $table->dropColumn(['food_preferences', 'taste_notes']);
        });
    }
};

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
        Schema::create('companion_profile_dossier', function (Blueprint $table) {
            $table->foreignUuid('dossier_id')->constrained('dossiers')->cascadeOnDelete();
            $table->foreignUuid('companion_profile_id')->constrained('companion_profiles')->cascadeOnDelete();
            $table->unsignedInteger('position')->default(0);
            $table->primary(['dossier_id', 'companion_profile_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('companion_profile_dossier');
    }
};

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
        Schema::create('projets', function (Blueprint $table) {
            $table->id();
            $table->string('titre', 200);
            $table->string('slug', 200)->unique();
            $table->text('description');
            $table->string('image_principale')->nullable();
            $table->string('localisation')->nullable();
            $table->foreignId('type_travaux_id')->nullable()->constrained('type_travaux')->nullOnDelete();
            $table->date('date_realisation')->nullable();
            $table->boolean('publie')->default(false);
            $table->softDeletes();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('projets');
    }
};

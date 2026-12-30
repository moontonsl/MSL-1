<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mna_votes', function (Blueprint $table) {
            $table->id();
            $table->string('ml_id')->index();
            $table->string('server_id')->nullable();
            $table->string('ign')->nullable();
            $table->string('category'); // 'org' | 'student'
            $table->string('nominee_id');
            $table->string('nominee_name');
            $table->string('school')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();

            // Strictly 1 vote per MLBB account per category (locked after submit)
            $table->unique(['ml_id', 'category']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mna_votes');
    }
};

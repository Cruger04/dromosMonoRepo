<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Foto de perfil do usuário (como no DromosApp, que tinha uploads/fotos/perfil_N).
// Guarda só o caminho do arquivo dentro do disco "public" (ex.: fotos/abc123.jpg).
// O arquivo fica em storage/app/public; null = sem foto (o front mostra um avatar padrão).
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('usuarios', function (Blueprint $table) {
            $table->string('foto')->nullable()->after('papel');
        });
    }

    public function down(): void
    {
        Schema::table('usuarios', function (Blueprint $table) {
            $table->dropColumn('foto');
        });
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Atividade 5: papel do usuário para a autorização (usuario, gerente, admin).
// Todos os usuários existentes começam como "usuario" (o default).
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('usuarios', function (Blueprint $table) {
            $table->enum('papel', ['usuario', 'gerente', 'admin'])
                ->default('usuario')
                ->after('ativo');
        });
    }

    public function down(): void
    {
        Schema::table('usuarios', function (Blueprint $table) {
            $table->dropColumn('papel');
        });
    }
};

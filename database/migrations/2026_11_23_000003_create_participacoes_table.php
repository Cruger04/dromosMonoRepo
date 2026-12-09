<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Tabela que liga usuários e atividades (relação N:N)
        Schema::create('participacoes', function (Blueprint $table) {
            $table->id('participacao_id');
            $table->foreignId('atividade_id')->constrained('atividades', 'atividade_id')->cascadeOnDelete();
            $table->foreignId('usuario_id')->constrained('usuarios', 'usuario_id')->cascadeOnDelete();
            $table->enum('status', ['interessado', 'confirmado'])->default('interessado');
            $table->dateTime('criado_em')->default(DB::raw('CURRENT_TIMESTAMP'));

            // a mesma pessoa não pode participar duas vezes da mesma atividade
            $table->unique(['atividade_id', 'usuario_id'], 'uq_participacao');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('participacoes');
    }
};

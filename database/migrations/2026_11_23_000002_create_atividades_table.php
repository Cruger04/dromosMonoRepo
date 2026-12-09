<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('atividades', function (Blueprint $table) {
            $table->id('atividade_id');

            // chave estrangeira para o organizador; cascadeOnDelete = ON DELETE CASCADE
            // (apagou o usuário, apaga as atividades dele)
            $table->foreignId('usuario_id')
                ->constrained('usuarios', 'usuario_id')
                ->cascadeOnDelete();

            $table->string('titulo', 150);
            $table->text('descricao')->nullable();
            $table->decimal('distancia_km', 8, 3)->nullable();
            $table->unsignedInteger('duracao_seg')->nullable();
            $table->decimal('pace_medio', 5, 2)->nullable();
            $table->dateTime('data_atividade');
            $table->boolean('publica')->default(true);
            $table->dateTime('criado_em')->default(DB::raw('CURRENT_TIMESTAMP'));
            $table->dateTime('atualizado_em')->default(DB::raw('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'));

            // índices usados pelas consultas do feed (por usuário e por públicas, ordenadas por data)
            $table->index(['usuario_id', 'data_atividade'], 'idx_usuario_atividade');
            $table->index(['publica', 'data_atividade'], 'idx_publica_data');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('atividades');
    }
};

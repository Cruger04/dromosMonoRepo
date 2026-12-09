<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Migration: a "receita" da tabela em código PHP. Com ela, qualquer pessoa recria o banco
// rodando "sail artisan migrate", sem precisar do SQL original.
// As colunas seguem exatamente o banco já existente do Dromos.
return new class extends Migration
{
    // up(): o que fazer ao rodar a migration (criar a tabela)
    public function up(): void
    {
        Schema::create('usuarios', function (Blueprint $table) {
            $table->id('usuario_id'); // BIGINT UNSIGNED AUTO_INCREMENT + PRIMARY KEY
            $table->string('email', 255)->unique();
            $table->string('senha_hash', 255);
            $table->string('nome_usuario', 50)->unique();
            $table->boolean('ativo')->default(true);
            $table->dateTime('criado_em')->default(DB::raw('CURRENT_TIMESTAMP'));
            $table->dateTime('atualizado_em')->default(DB::raw('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'));
        });
    }

    // down(): desfaz o up() (usado no "migrate:rollback")
    public function down(): void
    {
        Schema::dropIfExists('usuarios');
    }
};

<?php

use App\Http\Controllers\Api\AtividadeController;
use App\Http\Controllers\Api\Auth\LoginController;
use App\Http\Controllers\Api\Auth\LoginTokensController;
use App\Http\Controllers\Api\ParticipacaoController;
use App\Http\Controllers\Api\UsuarioController;
use Illuminate\Support\Facades\Route;

// Tudo deste arquivo já recebe o prefixo /api automaticamente (bootstrap/app.php).
// Com o prefix('v1'), as URLs ficam /api/v1/atividades, /api/v1/usuarios...
// O "v1" é a versão da API: se um dia o formato mudar, cria-se uma v2 sem quebrar quem usa a v1.
Route::prefix('v1')->group(function () {

    // ---------- Rotas públicas (sem login) ----------
    // Leitura (index/show) é pública: quem visita o Dromos vê as atividades sem precisar entrar.

    // Filtro de atividades por parâmetros na query string:
    // GET /api/v1/atividades/filter?titulo=longão&min=5&max=15&de=2026-12-01&ate=2026-12-31&organizador=ana&publica=1
    // Fica ANTES do apiResource: senão o "filter" seria entendido como o {atividade} da rota show (e daria 404).
    Route::get('atividades/filter', [AtividadeController::class, 'filter']);

    Route::apiResource('usuarios', UsuarioController::class)->only(['index', 'show']);
    Route::apiResource('atividades', AtividadeController::class)->only(['index', 'show']);
    Route::apiResource('participacoes', ParticipacaoController::class)
        ->parameters(['participacoes' => 'participacao'])
        ->only(['index', 'show']);

    // Cadastro de usuário é público: é a "criação de conta".
    Route::post('usuarios', [UsuarioController::class, 'store'])->name('usuarios.store');

    // Login por cookie (front React) e por token (Postman / outros clientes)
    Route::post('login', [LoginController::class, 'login']);
    Route::post('tokens/login', [LoginTokensController::class, 'login']);

    // ---------- Rotas protegidas (auth:sanctum = precisa estar logado; senão 401) ----------
    // O auth:sanctum aceita os dois jeitos: cookie de sessão OU "Authorization: Bearer <token>".
    // Quem pode alterar CADA registro é decidido nas Policies (app/Policies); senão 403.
    Route::middleware('auth:sanctum')->group(function () {
        // apiResource cria as rotas REST de uma vez; aqui só as de escrita (store, update, destroy).
        Route::apiResource('usuarios', UsuarioController::class)->only(['update', 'destroy']);
        // upload da foto de perfil (multipart/form-data)
        Route::post('usuarios/{usuario}/foto', [UsuarioController::class, 'foto']);
        Route::apiResource('atividades', AtividadeController::class)->only(['store', 'update', 'destroy']);

        // parameters(): o Laravel tenta adivinhar o singular em inglês ("participacoes" não
        // vira "participacao"), então o nome do parâmetro da rota fica definido aqui.
        Route::apiResource('participacoes', ParticipacaoController::class)
            ->parameters(['participacoes' => 'participacao'])
            ->only(['store', 'update', 'destroy']);

        // Só admin: o middleware ability:admin exige que o token tenha a ability "admin"
        // (o login por token grava o papel do usuário como ability).
        Route::patch('usuarios/{usuario}/papel', [UsuarioController::class, 'alterarPapel'])
            ->middleware('ability:admin');

        Route::get('usuario-logado', [LoginController::class, 'usuario']);
        Route::post('logout', [LoginController::class, 'logout']);

        // Gerenciamento de tokens do próprio usuário
        Route::get('tokens', [LoginTokensController::class, 'index']);
        Route::post('tokens/logout', [LoginTokensController::class, 'logout']);
        Route::delete('tokens', [LoginTokensController::class, 'revogarTodos']);
        Route::delete('tokens/{id}', [LoginTokensController::class, 'revogar'])->whereNumber('id');
    });
});

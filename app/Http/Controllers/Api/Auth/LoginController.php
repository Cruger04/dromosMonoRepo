<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Api\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Resources\UsuarioResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

// Autenticação por COOKIE (sessão): usada pelo front React (SPA).
// Fluxo no front:
//   1. GET /sanctum/csrf-cookie  → o Laravel grava o cookie XSRF-TOKEN (proteção CSRF)
//   2. POST /api/v1/login         → cria a sessão; o navegador guarda o cookie de sessão (HttpOnly)
//   3. as próximas requisições levam o cookie sozinhas (axios com withCredentials: true)
// Só funciona para origens listadas em SANCTUM_STATEFUL_DOMAINS (.env).
class LoginController extends Controller
{
    // POST /api/v1/login
    public function login(LoginRequest $request)
    {
        // Sem sessão = a requisição não veio do front configurado (ex.: Postman sem cookies).
        if (!$request->hasSession()) {
            return response()->json([
                'error' => 'Login por cookie só funciona a partir do front. Use POST /api/v1/tokens/login.',
            ], 400);
        }

        $dados = $request->validated();

        // Auth::attempt confere e-mail e senha e, se der certo, guarda o usuário na sessão.
        if (!Auth::attempt([
            'email' => $dados['email'],
            'password' => $dados['senha'],
            'ativo' => true,
        ])) {
            return response()->json(['error' => 'E-mail ou senha inválidos.'], 401);
        }

        // Gera um novo id de sessão após o login (evita "session fixation").
        $request->session()->regenerate();

        return (new UsuarioResource(Auth::user()))
            ->additional(['message' => 'Login realizado!']);
    }

    // GET /api/v1/usuario-logado — quem está logado (cookie ou token).
    public function usuario(Request $request)
    {
        return new UsuarioResource($request->user());
    }

    // POST /api/v1/logout — encerra a sessão do cookie.
    public function logout(Request $request)
    {
        Auth::guard('web')->logout();

        // Invalida a sessão e gera um novo token CSRF: o cookie antigo deixa de valer.
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['message' => 'Sessão encerrada!']);
    }
}

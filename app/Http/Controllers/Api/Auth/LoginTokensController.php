<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Api\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Resources\UsuarioResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

// Autenticação por TOKEN (Bearer): usada pelo Postman e por clientes que não são o navegador.
// O cliente guarda o token e envia em toda requisição: "Authorization: Bearer <token>".
class LoginTokensController extends Controller
{
    // POST /api/v1/tokens/login
    public function login(LoginRequest $request)
    {
        $dados = $request->validated();

        // Auth::once confere e-mail e senha e autentica só nesta requisição (sem sessão).
        // "password" é a senha digitada; o Laravel compara com o hash de getAuthPassword().
        // "ativo" => true: usuário desativado não consegue entrar.
        if (!Auth::once([
            'email' => $dados['email'],
            'password' => $dados['senha'],
            'ativo' => true,
        ])) {
            // Mesma mensagem para e-mail inexistente e senha errada: não revela quem tem conta.
            return response()->json(['error' => 'E-mail ou senha inválidos.'], 401);
        }

        $usuario = Auth::user();

        // O segundo parâmetro são as abilities do token: o papel do usuário (usuario, gerente, admin).
        // plainTextToken só existe neste momento; no banco fica apenas o hash do token.
        $token = $usuario->createToken('login-api', [$usuario->papel])->plainTextToken;

        return (new UsuarioResource($usuario))->additional([
            'message' => 'Login realizado!',
            'token' => $token,
        ]);
    }

    // GET /api/v1/tokens — lista os tokens ativos do usuário logado (sem o valor do token).
    public function index(Request $request)
    {
        $tokens = $request->user()->tokens()
            ->get(['id', 'name', 'abilities', 'last_used_at', 'created_at']);

        return response()->json(['data' => $tokens]);
    }

    // POST /api/v1/tokens/logout — revoga só o token usado nesta requisição.
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logout realizado! Token revogado.']);
    }

    // DELETE /api/v1/tokens — revoga TODOS os tokens do usuário ("sair de todos os dispositivos").
    public function revogarTodos(Request $request)
    {
        $quantidade = $request->user()->tokens()->delete();

        return response()->json(['message' => "Todos os tokens foram revogados ($quantidade)."]);
    }

    // DELETE /api/v1/tokens/{id} — revoga um token específico.
    // A busca é feita dentro de tokens() do próprio usuário: ninguém revoga token de outra pessoa.
    public function revogar(Request $request, int $id)
    {
        $token = $request->user()->tokens()->find($id);

        if (!$token) {
            return response()->json(['error' => 'Token não encontrado.'], 404);
        }

        $token->delete();

        return response()->json(['message' => 'Token revogado!']);
    }
}

<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

// Força o cabeçalho "Accept: application/json" em toda requisição da API.
// Sem isso, quem esquecer o cabeçalho recebe redirecionamento/HTML em vez de JSON
// (ex.: o 401 do auth:sanctum tentaria redirecionar para uma página de login).
// Mesmo middleware do tópico 07 do professor.
class ForceJsonResponse
{
    public function handle(Request $request, Closure $next): Response
    {
        $request->headers->set('Accept', 'application/json');
        return $next($request);
    }
}

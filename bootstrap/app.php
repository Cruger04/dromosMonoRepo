<?php

use App\Http\Middleware\ForceJsonResponse;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Laravel\Sanctum\Http\Middleware\CheckForAnyAbility;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Toda requisição da API passa a responder em JSON.
        $middleware->api(prepend: [ForceJsonResponse::class]);

        // statefulApi(): liga a autenticação por cookie (sessão) para o front React.
        // Requisições vindas dos domínios em SANCTUM_STATEFUL_DOMAINS usam cookie;
        // as demais (Postman, apps) usam o token Bearer.
        $middleware->statefulApi();

        // Deploy: o Render (ou Heroku) fica na frente da aplicação (proxy). trustProxies faz o Laravel
        // confiar no cabeçalho X-Forwarded-Proto e saber que a requisição original veio em HTTPS
        // (necessário para o cookie de sessão "secure" e para as URLs saírem com https).
        $middleware->trustProxies(at: '*');

        // Middleware "ability": confere se o token tem uma habilidade (ex.: ability:admin).
        $middleware->alias([
            'ability' => CheckForAnyAbility::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();

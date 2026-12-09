<?php

namespace App\Exceptions;

use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

// Exceção própria da API: quando é lançada, o Laravel chama render() e devolve JSON
// em vez da página de erro HTML.
class ExceptionJsonResponse extends Exception
{
    public function render(Request $request): JsonResponse
    {
        // Usa o código da exceção como status HTTP se for um erro válido (4xx/5xx); senão, 500.
        $code = $this->getCode();
        $httpStatus = $code >= 400 && $code <= 599 ? $code : 500;

        $resposta = [error => $this->message];

        // Em desenvolvimento (APP_DEBUG=true) mostra o erro original para facilitar o diagnóstico.
        // Em produção o cliente vê só a mensagem amigável.
        $original = $this->getPrevious();
        if (config(app.debug) && $original) {
            $resposta[message] = $original->getMessage();
            $resposta[exception] = get_class($original);
        }

        return response()->json($resposta, $httpStatus);
    }
}

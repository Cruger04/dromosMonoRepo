<?php

namespace App\Http\Resources;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

// Herdando de AtividadeResource, mas com status 201 e mensagem de sucesso na criação.
class AtividadeStoredResource extends AtividadeResource
{
    public function withResponse(Request $request, JsonResponse $response): void
    {
        $response->setStatusCode(201, 'Atividade Criada!');
    }

    public function with(Request $request): array
    {
        return ['message' => 'Atividade criada com sucesso!'];
    }
}

<?php

namespace App\Http\Resources;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

// Herdando de ParticipacaoResource, mas com status 201 e mensagem de sucesso na criação.
class ParticipacaoStoredResource extends ParticipacaoResource
{
    public function withResponse(Request $request, JsonResponse $response): void
    {
        $response->setStatusCode(201, 'Participacao Criada!');
    }

    public function with(Request $request): array
    {
        return ['message' => 'Participação registrada com sucesso!'];
    }
}

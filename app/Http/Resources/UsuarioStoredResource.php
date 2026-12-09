<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

//Herdando de UsuarioResource, mas com status 201 e mensagem de sucesso na criação.
class UsuarioStoredResource extends UsuarioResource
{

    public function withResponse (Request $request, JsonResponse $response): void
    {
        $response->setStatusCode(201, 'Usuário Criado!');
    }

    public function with(Request $request): array
    {
        return ['message' => 'Usuário criado com sucesso!'];
    }

}

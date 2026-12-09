<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

// Herdando de ParticipacaoResource, com mensagem de sucesso na edição (status padrão 200).
class ParticipacaoUpdatedResource extends ParticipacaoResource
{
    public function with(Request $request): array
    {
        return ['message' => 'Participação atualizada com sucesso!'];
    }
}

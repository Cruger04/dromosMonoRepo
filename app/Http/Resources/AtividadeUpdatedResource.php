<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

// Herdando de AtividadeResource, com mensagem de sucesso na edição (status padrão 200).
class AtividadeUpdatedResource extends AtividadeResource
{
    public function with(Request $request): array
    {
        return ['message' => 'Atividade atualizada com sucesso!'];
    }
}

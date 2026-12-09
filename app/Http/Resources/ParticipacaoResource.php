<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ParticipacaoResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->participacao_id,
            'status' => $this->status,
            'criado_em' => $this->criado_em,
            // resources dentro de resources: a atividade e o participante saem
            // no mesmo formato padronizado das rotas deles
            'atividade' => new AtividadeResource($this->whenLoaded('atividade')),
            'participante' => new UsuarioResource($this->whenLoaded('usuario')),
        ];
    }
}

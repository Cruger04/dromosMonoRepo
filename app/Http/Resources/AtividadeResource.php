<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AtividadeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->atividade_id,
            'titulo' => $this->titulo,
            'descricao' => $this->descricao,
            'distancia_km' => $this->distancia_km !== null ? (float) $this->distancia_km : null,
            'data_atividade' => $this->data_atividade?->format('Y-m-d H:i'),
            'publica' => $this->publica,
            // whenLoaded: só inclui o organizador se o controller carregou a relação
            // (com with() ou load()). Evita consultas extras sem necessidade.
            'organizador' => new UsuarioResource($this->whenLoaded('usuario')),
        ];
    }
}

<?php

namespace App\Http\Resources;

use App\Services\FotoService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

// JsonResource: define o formato JSON de UM registro.
// Só o que está no array sai na resposta — por isso a senha (senha_hash) nunca aparece.
class UsuarioResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->usuario_id,
            'nome_usuario' => $this->nome_usuario,
            'email' => $this->email,
            'ativo' => (bool) $this->ativo,
            'papel' => $this->papel,
            // url completa (ex.: http://localhost/storage/fotos/abc.jpg, ou https://res.cloudinary.com/... no deploy)
            // ou null se não tiver foto. Quem monta é o FotoService, conforme o FOTOS_DISK.
            'foto_url' => app(FotoService::class)->url($this->foto),
            'criado_em' => $this->criado_em,
        ];
    }
}

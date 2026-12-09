<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

// Herdando de UsuarioResource, com mensagem de sucesso na edição.
// Sem withResponse(): a edição devolve o status padrão 200 (OK).
class UsuarioUpdatedResource extends UsuarioResource
{
    public function with(Request $request): array
    {
        return ['message' => 'Usuário atualizado com sucesso!'];
    }
}

<?php

namespace App\Policies;

use App\Models\Atividade;
use App\Models\Usuario;

// Quem pode criar, editar e remover atividades.
// Regra geral: o organizador mexe nas próprias; gerente e admin mexem em todas (moderação).
class AtividadePolicy
{
    // Criar: qualquer usuário logado, desde que o organizador seja ele mesmo.
    // Gerente/admin podem cadastrar em nome de outro organizador.
    public function create(Usuario $logado, ?int $organizadorId = null): bool
    {
        return $logado->isGerente() || $organizadorId === $logado->usuario_id;
    }

    // Editar: só o organizador ou gerente/admin.
    public function update(Usuario $logado, Atividade $atividade): bool
    {
        return $atividade->usuario_id === $logado->usuario_id || $logado->isGerente();
    }

    public function delete(Usuario $logado, Atividade $atividade): bool
    {
        return $atividade->usuario_id === $logado->usuario_id || $logado->isGerente();
    }
}

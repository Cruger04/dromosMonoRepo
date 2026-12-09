<?php

namespace App\Policies;

use App\Models\Participacao;
use App\Models\Usuario;

// Quem pode registrar, editar e remover participações.
// Regra geral: cada um cuida da própria participação; gerente e admin cuidam de todas.
class ParticipacaoPolicy
{
    // Registrar: o usuário só se inscreve a si mesmo (gerente/admin podem inscrever outra pessoa).
    public function create(Usuario $logado, ?int $participanteId = null): bool
    {
        return $logado->isGerente() || $participanteId === $logado->usuario_id;
    }

    public function update(Usuario $logado, Participacao $participacao): bool
    {
        return $participacao->usuario_id === $logado->usuario_id || $logado->isGerente();
    }

    public function delete(Usuario $logado, Participacao $participacao): bool
    {
        return $participacao->usuario_id === $logado->usuario_id || $logado->isGerente();
    }
}

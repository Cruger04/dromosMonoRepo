<?php

namespace App\Policies;

use App\Models\Usuario;


class UsuarioPolicy
{

    /**
     * Determine whether the user can update the model.
     */
    public function update(Usuario $logado, Usuario $usuario): bool
    {
        return $logado->usuario_id === $usuario->usuario_id || $logado->isAdmin();
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(Usuario $logado, Usuario $usuario): bool
    {

        return $logado->usuario_id === $usuario->usuario_id || $logado->isAdmin();
    }

    // Trocar o papel de alguém (usuario, gerente, admin): só admin, e nunca o próprio papel
    // (evita o admin se rebaixar sem querer e o sistema ficar sem administrador).
    public function alterarPapel(Usuario $logado, Usuario $usuario): bool
    {
        return $logado->isAdmin() && $logado->usuario_id !== $usuario->usuario_id;
    }
}

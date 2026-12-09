<?php

namespace Database\Seeders;

use App\Models\Atividade;
use App\Models\Usuario;
use Illuminate\Database\Seeder;

// Seeder: código que popula o banco. Roda com "sail artisan db:seed" (ou migrate:fresh --seed).
// Criado com: sail artisan make:seeder UsuarioSeeder
class UsuarioSeeder extends Seeder
{
    public function run(): void
    {
        // Os 3 usuários de teste (um por papel), com e-mail fixo para conseguir fazer login.
        // Cada um já organiza 2 corridas: has() usa o relacionamento atividades() do model
        // e preenche o usuario_id das corridas com o id do usuário criado.
        foreach (Usuario::PAPEIS as $papel) {
            Usuario::factory()
                ->has(Atividade::factory()->count(2))
                ->create([
                    'nome_usuario' => "teste_$papel",
                    'email' => "teste_$papel@dromos.test",
                    'papel' => $papel,
                ]);
        }

        // 10 corredores comuns, cada um organizando 3 corridas
        Usuario::factory(10)
            ->has(Atividade::factory()->count(3))
            ->create();

        // 2 usuários sem corrida nenhuma (só participam das dos outros)
        Usuario::factory(2)->create();
    }
}

<?php

namespace Database\Seeders;

use App\Models\Atividade;
use App\Models\Participacao;
use App\Models\Usuario;
use Illuminate\Database\Seeder;

// Liga usuários às corridas que JÁ existem (por isso roda depois do UsuarioSeeder).
// Criado com: sail artisan make:seeder ParticipacaoSeeder
class ParticipacaoSeeder extends Seeder
{
    public function run(): void
    {
        $usuarios = Usuario::all();

        foreach (Atividade::all() as $atividade) {
            // de 0 a 4 participantes por corrida, sem repetir e sem o próprio organizador
            // (a tabela tem UNIQUE em atividade_id + usuario_id, então não pode repetir)
            $participantes = $usuarios
                ->where('usuario_id', '!=', $atividade->usuario_id)
                ->random(rand(0, 4));

            foreach ($participantes as $usuario) {
                Participacao::factory()->create([
                    'atividade_id' => $atividade->atividade_id,
                    'usuario_id' => $usuario->usuario_id,
                ]);
            }
        }
    }
}

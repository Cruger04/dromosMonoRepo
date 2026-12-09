<?php

namespace Database\Factories;

use App\Models\Atividade;
use App\Models\Participacao;
use App\Models\Usuario;
use Illuminate\Database\Eloquent\Factories\Factory;

// Gera participações (usuário X vai na corrida Y).
// Criado com: sail artisan make:factory ParticipacaoFactory --model=Participacao
/**
 * @extends Factory<Participacao>
 */
class ParticipacaoFactory extends Factory
{
    public function definition(): array
    {
        return [
            'atividade_id' => Atividade::factory(),
            'usuario_id' => Usuario::factory(),
            'status' => fake()->randomElement(Participacao::STATUS),
        ];
    }
}

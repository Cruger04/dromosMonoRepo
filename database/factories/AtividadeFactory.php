<?php

namespace Database\Factories;

use App\Models\Atividade;
use App\Models\Usuario;
use Illuminate\Database\Eloquent\Factories\Factory;

// Gera corridas falsas. Criado com: sail artisan make:factory AtividadeFactory --model=Atividade
/**
 * @extends Factory<Atividade>
 */
class AtividadeFactory extends Factory
{
    public function definition(): array
    {
        $tipo = fake()->randomElement(['Rodagem leve', 'Treino de tiro', 'Longão', 'Regenerativo', 'Fartlek', 'Treino de subida']);
        $lugar = fake()->randomElement(['Laranjal', 'Parque Dom Antônio Zattera', 'Praça Coronel Pedro Osório', 'Av. Bento Gonçalves', 'Campus Capão do Leão', 'Barragem Santa Bárbara']);

        return [
            // Usuario::factory(): se o seeder não informar o organizador, cria um novo junto.
            // Quando a atividade é criada por ->has() ou ->for(), o Laravel preenche esse campo sozinho.
            'usuario_id' => Usuario::factory(),
            'titulo' => "$tipo - $lugar",
            // o lorem do Faker sai em latim mesmo com pt_BR, por isso a lista de frases
            'descricao' => fake()->randomElement([
                'Ritmo tranquilo, dá para conversar durante a corrida.',
                'Saída pontual. Levar água, não tem ponto de apoio no caminho.',
                'Treino puxado, bom para quem está se preparando para prova.',
                'Iniciantes são bem-vindos, ninguém fica para trás.',
                'Encontro 10 minutos antes para aquecer junto.',
                'Percurso plano, ótimo para treinar ritmo.',
            ]),
            'distancia_km' => fake()->randomFloat(1, 3, 21),
            // corridas de 2 meses atrás até 2 meses para frente
            // (horário entre 6h e 19h, em hora cheia ou meia hora)
            'data_atividade' => fake()->dateTimeBetween('-2 months', '+2 months')
                ->setTime(fake()->numberBetween(6, 19), fake()->randomElement([0, 30])),
            // maioria pública (80%)
            'publica' => fake()->boolean(80),
        ];
    }

    public function privada(): static
    {
        return $this->state(fn () => ['publica' => false]);
    }
}

<?php

namespace Database\Factories;

use App\Models\Usuario;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

// Factory: "molde" que gera usuários falsos para popular o banco (usada nos seeders).
// fake() é o Faker; com APP_FAKER_LOCALE=pt_BR no .env os nomes saem em português.
// Criado com: sail artisan make:factory UsuarioFactory --model=Usuario
/**
 * @extends Factory<Usuario>
 */
class UsuarioFactory extends Factory
{
    // static: o hash da senha é gerado uma vez só e reaproveitado (Hash::make é lento de propósito).
    protected static ?string $senha;

    public function definition(): array
    {
        return [
            // unique(): o Faker não repete o valor (as duas colunas são UNIQUE no banco)
            'nome_usuario' => fake()->unique()->userName(),
            'email' => fake()->unique()->safeEmail(),
            // senha de todos os usuários gerados: 12345678
            'senha_hash' => static::$senha ??= Hash::make('12345678'),
            'ativo' => true,
            'papel' => 'usuario',
        ];
    }

    // States: variações do molde. Usuario::factory()->admin()->create() já nasce admin.
    public function gerente(): static
    {
        return $this->state(fn () => ['papel' => 'gerente']);
    }

    public function admin(): static
    {
        return $this->state(fn () => ['papel' => 'admin']);
    }

    public function inativo(): static
    {
        return $this->state(fn () => ['ativo' => false]);
    }
}

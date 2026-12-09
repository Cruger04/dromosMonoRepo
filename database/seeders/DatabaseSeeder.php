<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

// Seeder principal: é o que roda no "sail artisan db:seed".
// Só chama os outros seeders, na ordem certa por causa das chaves estrangeiras:
// primeiro usuários (com as corridas deles), depois as participações.
class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $this->call([
            UsuarioSeeder::class,
            ParticipacaoSeeder::class,
        ]);
    }
}

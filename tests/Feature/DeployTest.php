<?php

use App\Models\Usuario;
use App\Services\FotoService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;

// Testes que o GitHub Actions roda antes de cada deploy (CI).
// Se algum falhar, o deploy não acontece.
// RefreshDatabase: recria as tabelas no banco de testes antes de cada teste.
uses(RefreshDatabase::class);

beforeEach(function () {
    // popula o banco de testes com os seeders (usuários de teste, corridas e participações)
    $this->seed();
});

test('o React é entregue em qualquer rota do front (monorepo)', function () {
    $this->get('/')->assertOk()->assertSee('id="root"', false);
    $this->get('/atividades/1')->assertOk()->assertSee('id="root"', false);
    $this->get('/painel/conta')->assertOk()->assertSee('id="root"', false);
});

test('a API continua respondendo JSON em /api/v1', function () {
    $this->getJson('/api/v1/atividades')
        ->assertOk()
        ->assertJsonStructure(['data' => [['id', 'titulo', 'data_atividade', 'organizador']]]);
});

test('o seeder cria os usuários de teste e as corridas com relacionamento', function () {
    $admin = Usuario::where('email', 'teste_admin@dromos.test')->first();

    expect($admin->papel)->toBe('admin');
    expect($admin->atividades)->toHaveCount(2);
});

test('o filtro de atividades respeita a distância mínima', function () {
    $resposta = $this->getJson('/api/v1/atividades/filter?min=10')->assertOk();

    foreach ($resposta->json('data') as $atividade) {
        expect($atividade['distancia_km'])->toBeGreaterThanOrEqual(10);
    }
    expect($resposta->json('total'))->toBe(count($resposta->json('data')));
});

test('o filtro recusa parâmetro inválido com 422', function () {
    $this->getJson('/api/v1/atividades/filter?min=abc')
        ->assertStatus(422)
        ->assertJsonValidationErrors('min');
});

test('o upload da foto vai para o disco local (storage public)', function () {
    // Storage::fake troca o disco por uma pasta temporária, que é apagada no fim do teste
    $disco = 'public';
    config(['filesystems.fotos' => $disco]);
    Storage::fake($disco);

    $usuario = Usuario::where('email', 'teste_usuario@dromos.test')->first();
    Sanctum::actingAs($usuario);

    $resposta = $this->postJson("/api/v1/usuarios/{$usuario->usuario_id}/foto", [
        'foto' => UploadedFile::fake()->image('perfil.jpg'),
    ])->assertOk();

    Storage::disk($disco)->assertExists($usuario->fresh()->foto);
    expect($resposta->json('data.foto_url'))->not->toBeNull();
});

test('com o Cloudinary, a foto_url aponta para res.cloudinary.com', function () {
    // CLOUDINARY_URL de mentira: montar a URL não acessa a internet
    config([
        'filesystems.fotos' => 'cloudinary',
        'services.cloudinary.url' => 'cloudinary://123:abc@dromos-teste',
    ]);

    $url = app(FotoService::class)->url('dromos/fotos/abc123');

    expect($url)->toStartWith('https://res.cloudinary.com/dromos-teste/image/upload/')
        ->toContain('dromos/fotos/abc123');
});

test('com o Cloudinary, o upload guarda o public_id na coluna foto', function () {
    config(['filesystems.fotos' => 'cloudinary']);

    // mock: troca o FotoService por um falso que não manda nada para a internet
    $this->mock(FotoService::class, function ($mock) {
        $mock->shouldReceive('apagar')->once();
        $mock->shouldReceive('salvar')->once()->andReturn('dromos/fotos/abc123');
        $mock->shouldReceive('url')->andReturn('https://res.cloudinary.com/x/image/upload/dromos/fotos/abc123');
    });

    $usuario = Usuario::where('email', 'teste_usuario@dromos.test')->first();
    Sanctum::actingAs($usuario);

    $this->postJson("/api/v1/usuarios/{$usuario->usuario_id}/foto", [
        'foto' => UploadedFile::fake()->image('perfil.jpg'),
    ])->assertOk()->assertJsonPath('data.foto_url', 'https://res.cloudinary.com/x/image/upload/dromos/fotos/abc123');

    expect($usuario->fresh()->foto)->toBe('dromos/fotos/abc123');
});

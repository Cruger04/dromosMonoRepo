<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

// Authenticatable (em vez de Model): permite que o Usuario faça login (Auth::attempt, sessão).
// HasApiTokens: dá ao Usuario os métodos do Sanctum para criar e revogar tokens
// ($usuario->createToken(), $usuario->tokens(), $usuario->currentAccessToken()).
class Usuario extends Authenticatable
{
    // HasFactory: libera o Usuario::factory() (database/factories/UsuarioFactory.php), usado nos seeders.
    use HasApiTokens, HasFactory;

    protected $table = 'usuarios';
    protected $primaryKey = 'usuario_id';

    const CREATED_AT = 'criado_em';
    const UPDATED_AT = 'atualizado_em';

    // Papéis (coluna "papel"): definem o que cada usuário pode fazer (ver app/Policies).
    public const PAPEIS = ['usuario', 'gerente', 'admin'];

    protected $fillable = [
        'nome_usuario',
        'email',
        'senha_hash',
        'ativo',
        'papel',
        'foto',
    ];

    protected $hidden = [
        'senha_hash',
    ];

    protected $casts = [
        'ativo' => 'boolean',
    ];

    // O Laravel procura a senha numa coluna "password". No Dromos ela se chama "senha_hash",
    // então este método informa onde está o hash para o Auth::attempt() comparar.
    public function getAuthPassword(): string
    {
        return $this->senha_hash;
    }

    // A tabela não tem a coluna remember_token ("lembrar de mim"); retornar null desativa o recurso.
    public function getRememberTokenName(): ?string
    {
        return null;
    }

    // Relacionamento 1:N — um usuário organiza várias atividades.
    // As chaves são passadas porque não seguem o padrão "id" do Laravel:
    // atividades.usuario_id aponta para usuarios.usuario_id.
    public function atividades(): HasMany
    {
        return $this->hasMany(Atividade::class, 'usuario_id', 'usuario_id');
    }

    // Relacionamento 1:N — um usuário tem várias participações (em corridas de outras pessoas).
    public function participacoes(): HasMany
    {
        return $this->hasMany(Participacao::class, 'usuario_id', 'usuario_id');
    }

    public function isAdmin(): bool
    {
        return $this->papel === 'admin';
    }

    // Gerente ou admin: quem pode moderar atividades e participações de outras pessoas.
    public function isGerente(): bool
    {
        return in_array($this->papel, ['gerente', 'admin']);
    }
}

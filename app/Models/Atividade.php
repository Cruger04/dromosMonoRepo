<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Atividade extends Model
{
    use HasFactory;

    // O banco do Dromos não segue o padrão do Laravel (tabela "atividades" com PK "id"
    // e colunas created_at/updated_at), então aqui ficam os nomes reais:
    protected $table = 'atividades';
    protected $primaryKey = 'atividade_id';

    const CREATED_AT = 'criado_em';
    const UPDATED_AT = 'atualizado_em';

    // $fillable: lista de colunas que podem ser preenchidas em massa (create/update com array).
    // Protege contra "mass assignment": campos fora da lista são ignorados.
    protected $fillable = [
        'usuario_id',
        'titulo',
        'descricao',
        'distancia_km',
        'data_atividade',
        'publica',
    ];

    // $casts: converte o tipo ao ler do banco (data vira objeto Carbon, 0/1 vira true/false)
    protected $casts = [
        'data_atividade' => 'datetime',
        'publica' => 'boolean',
    ];

    // Relacionamento N:1 — cada atividade pertence a um usuário (o organizador).
    // Permite usar $atividade->usuario->nome_usuario nas views.
    public function usuario(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'usuario_id', 'usuario_id');
    }

    // Relacionamento 1:N — uma atividade tem várias participações (quem vai correr junto).
    public function participacoes(): HasMany
    {
        return $this->hasMany(Participacao::class, 'atividade_id', 'atividade_id');
    }

    // Local scopes: pedaços de consulta com nome, usados no filtro (AtividadeController@filter).
    // Atividade::query()->distanciaEntre(5, 10) vira "where distancia_km between 5 and 10".
    public function scopeDistanciaEntre(Builder $query, $min, $max): Builder
    {
        return $query->whereBetween('distancia_km', [$min, $max]);
    }

    // Corridas entre duas datas (compara só o dia, sem a hora).
    public function scopeEntreDatas(Builder $query, $de, $ate): Builder
    {
        return $query->whereDate('data_atividade', '>=', $de)
            ->whereDate('data_atividade', '<=', $ate);
    }

    // Busca pelo nome do organizador: whereHas consulta dentro do relacionamento "usuario".
    public function scopeDoOrganizador(Builder $query, string $nome): Builder
    {
        return $query->whereHas('usuario', function (Builder $usuario) use ($nome) {
            $usuario->where('nome_usuario', 'like', "%$nome%");
        });
    }
}

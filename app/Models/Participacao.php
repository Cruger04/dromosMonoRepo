<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Participacao extends Model
{
    use HasFactory;

    protected $table = 'participacoes';
    protected $primaryKey = 'participacao_id';

    // A tabela só tem "criado_em" (não tem coluna de atualização),
    // por isso UPDATED_AT = null: o Laravel não tenta gravar essa coluna.
    const CREATED_AT = 'criado_em';
    const UPDATED_AT = null;

    // Valores permitidos pelo ENUM da coluna status no banco
    public const STATUS = ['interessado', 'confirmado'];

    protected $fillable = [
        'atividade_id',
        'usuario_id',
        'status',
    ];

    // Participação é a tabela "do meio" entre usuários e atividades (N:N):
    // cada linha liga UM usuário a UMA atividade.
    public function atividade(): BelongsTo
    {
        return $this->belongsTo(Atividade::class, 'atividade_id', 'atividade_id');
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'usuario_id', 'usuario_id');
    }
}

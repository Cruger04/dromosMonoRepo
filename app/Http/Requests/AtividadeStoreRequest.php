<?php

namespace App\Http\Requests;

use App\Models\Atividade;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class AtividadeStoreRequest extends FormRequest
{
    // AtividadePolicy::create — o organizador enviado precisa ser o próprio usuário (ou gerente/admin).
    public function authorize(): bool
    {
        return $this->user()->can('create', [Atividade::class, $this->integer('usuario_id', $this->user()->usuario_id)]);
    }

    /**
     * Mesmas regras do CRUD web (AtividadeController::regras()), mais o campo "publica".
     * Na API ele chega como true/false no JSON (no formulário web era um checkbox).
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'usuario_id' => 'required|integer|exists:usuarios,usuario_id', // o organizador precisa existir
            'titulo' => 'required|string|max:150',
            'descricao' => 'nullable|string',
            'distancia_km' => 'nullable|numeric|min:0|max:99999',
            'data_atividade' => 'required|date',
            'publica' => 'nullable|boolean',
        ];
    }
}

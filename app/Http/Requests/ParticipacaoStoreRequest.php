<?php

namespace App\Http\Requests;

use App\Models\Participacao;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ParticipacaoStoreRequest extends FormRequest
{
    // ParticipacaoPolicy::create — cada um inscreve só a si mesmo (gerente/admin inscrevem outros).
    public function authorize(): bool
    {
        return $this->user()->can('create', [Participacao::class, $this->integer('usuario_id', $this->user()->usuario_id)]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'atividade_id' => 'required|integer|exists:atividades,atividade_id',
            // O banco tem índice UNIQUE (atividade_id, usuario_id): a mesma pessoa não pode
            // participar duas vezes da mesma atividade. O where() limita o unique à atividade enviada.
            'usuario_id' => [
                'required', 'integer', 'exists:usuarios,usuario_id',
                Rule::unique('participacoes', 'usuario_id')
                    ->where('atividade_id', $this->input('atividade_id')),
            ],
            'status' => ['required', Rule::in(Participacao::STATUS)], // interessado ou confirmado
        ];
    }

    // messages(): troca a mensagem padrão de uma regra específica por uma mais clara.
    public function messages(): array
    {
        return [
            'usuario_id.unique' => 'Este usuário já participa desta atividade.',
        ];
    }
}

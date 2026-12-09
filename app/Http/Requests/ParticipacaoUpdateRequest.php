<?php

namespace App\Http\Requests;

use App\Models\Participacao;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ParticipacaoUpdateRequest extends FormRequest
{
    // Precisa poder editar ESTA participação e não pode passá-la para outra pessoa.
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('participacao'))
            && $this->user()->can('create', [Participacao::class, $this->integer('usuario_id', $this->user()->usuario_id)]);
    }

    /**
     * Igual ao cadastro, mas o unique ignora a própria participação
     * (mesma ideia do e-mail no UsuarioUpdateRequest).
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'atividade_id' => 'required|integer|exists:atividades,atividade_id',
            'usuario_id' => [
                'required', 'integer', 'exists:usuarios,usuario_id',
                Rule::unique('participacoes', 'usuario_id')
                    ->where('atividade_id', $this->input('atividade_id'))
                    ->ignore($this->route('participacao')->participacao_id, 'participacao_id'),
            ],
            'status' => ['required', Rule::in(Participacao::STATUS)],
        ];
    }

    public function messages(): array
    {
        return [
            'usuario_id.unique' => 'Este usuário já participa desta atividade.',
        ];
    }
}

<?php

namespace App\Http\Requests;

use App\Models\Atividade;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class AtividadeUpdateRequest extends FormRequest
{
    // Precisa poder editar ESTA atividade e, se trocar o organizador, poder usar o novo
    // (assim um usuário comum não "passa" a atividade para outra pessoa).
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('atividade'))
            && $this->user()->can('create', [Atividade::class, $this->integer('usuario_id', $this->user()->usuario_id)]);
    }

    /**
     * Na edição as regras são as mesmas do cadastro: atividade não tem campo único
     * (diferente do usuário, que precisa ignorar o próprio e-mail).
     * "publica" é opcional: se não vier, o valor atual é mantido.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'usuario_id' => 'required|integer|exists:usuarios,usuario_id',
            'titulo' => 'required|string|max:150',
            'descricao' => 'nullable|string',
            'distancia_km' => 'nullable|numeric|min:0|max:99999',
            'data_atividade' => 'required|date',
            'publica' => 'nullable|boolean',
        ];
    }
}

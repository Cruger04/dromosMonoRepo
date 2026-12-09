<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UsuarioUpdateRequest extends FormRequest
{
    // Atividade 5: pergunta à UsuarioPolicy se quem está logado pode editar o usuário da URL.
    // Se a resposta for false, o Laravel devolve 403 antes mesmo de validar os campos.
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('usuario'));
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'nome_usuario' => ['required', 'string', 'max:50',
                Rule::unique('usuarios', 'nome_usuario')->ignore($this->route('usuario')->usuario_id, 'usuario_id')],
            'email' => ['required', 'email', 'max:255',
                Rule::unique('usuarios', 'email')->ignore($this->route('usuario')->usuario_id, 'usuario_id')],
            'senha' => 'nullable|string|min:8|confirmed', // senha é opcional na edição
        ];
    }
}

<?php

namespace App\Http\Requests;

use App\Models\Usuario;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

// Troca de papel (usuario, gerente, admin): só o admin pode.
class UsuarioPapelRequest extends FormRequest
{
    // Segunda camada de proteção, além do middleware ability:admin da rota:
    // no login por cookie não existe token com abilities, então a regra também fica na Policy.
    public function authorize(): bool
    {
        return $this->user()->can('alterarPapel', $this->route('usuario'));
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'papel' => ['required', Rule::in(Usuario::PAPEIS)],
        ];
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\ParticipacaoStoreRequest;
use App\Http\Requests\ParticipacaoUpdateRequest;
use App\Http\Resources\ParticipacaoResource;
use App\Http\Resources\ParticipacaoResourceCollection;
use App\Http\Resources\ParticipacaoStoredResource;
use App\Http\Resources\ParticipacaoUpdatedResource;
use App\Models\Participacao;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class ParticipacaoController extends Controller
{
    // GET /api/v1/participacoes?perPage=5&page=1
    public function index(Request $request)
    {
        $perPage = $request->input('perPage', 5);

        $participacoes = Participacao::with(['atividade', 'usuario'])
            ->orderByDesc('criado_em')
            ->paginate($perPage)
            ->appends(['perPage' => $perPage]);

        return new ParticipacaoResourceCollection($participacoes);
    }

    // POST /api/v1/participacoes
    public function store(ParticipacaoStoreRequest $request)
    {
        try {
            $participacao = Participacao::create($request->validated());
            $participacao->load(['atividade', 'usuario']);

            return new ParticipacaoStoredResource($participacao);
        } catch (\Exception $error) {
            return $this->errorHandler('Não foi possível registrar a participação.', $error);
        }
    }

    // GET /api/v1/participacoes/4 (Route Model Binding)
    public function show(Participacao $participacao)
    {
        $participacao->load(['atividade', 'usuario']);
        return new ParticipacaoResource($participacao);
    }

    // PUT /api/v1/participacoes/4
    public function update(ParticipacaoUpdateRequest $request, Participacao $participacao)
    {
        try {
            $participacao->update($request->validated());
            $participacao->load(['atividade', 'usuario']);

            return new ParticipacaoUpdatedResource($participacao);
        } catch (\Exception $error) {
            return $this->errorHandler('Não foi possível atualizar a participação.', $error);
        }
    }

    // DELETE /api/v1/participacoes/4
    public function destroy(Participacao $participacao)
    {
        // Policy: sem permissão, Gate::authorize lança AuthorizationException e o Laravel responde 403.
        // Fica fora do try para o catch (\Exception) não transformar o 403 em 500.
        Gate::authorize('delete', $participacao);

        try {
            $participacao->delete();

            return (new ParticipacaoResource($participacao))
                ->additional(['message' => 'Participação removida!']);
        } catch (\Exception $error) {
            return $this->errorHandler('Não foi possível remover a participação.', $error);
        }
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\AtividadeStoreRequest;
use App\Http\Requests\AtividadeUpdateRequest;
use App\Http\Resources\AtividadeResource;
use App\Http\Resources\AtividadeResourceCollection;
use App\Http\Resources\AtividadeStoredResource;
use App\Http\Resources\AtividadeUpdatedResource;
use App\Models\Atividade;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class AtividadeController extends Controller
{
    // GET /api/v1/atividades?perPage=5&page=2
    public function index(Request $request)
    {
        // paginação: devolve de pouco em pouco em vez da tabela inteira.
        // perPage e page vêm da query string; se não vierem, 5 por página na página 1.
        $perPage = $request->input('perPage', 5);

        $atividades = Atividade::with('usuario')
            ->orderByDesc('data_atividade')
            ->paginate($perPage)
            ->appends(['perPage' => $perPage]); // mantém o perPage nos links de próxima página

        return new AtividadeResourceCollection($atividades);
    }

    // POST /api/v1/atividades
    public function store(AtividadeStoreRequest $request)
    {
        try {
            $dados = $request->validated();
            // Se "publica" não vier no JSON, a atividade nasce privada.
            $dados['publica'] = $dados['publica'] ?? false;

            // Aqui o create() recebe o array direto: os campos validados têm
            // exatamente os nomes das colunas (diferente do usuário, com senha/senha_hash).
            $atividade = Atividade::create($dados);
            $atividade->load('usuario'); // para o organizador aparecer na resposta

            return new AtividadeStoredResource($atividade);
        } catch (\Exception $error) {
            return $this->errorHandler('Não foi possível cadastrar a atividade.', $error);
        }
    }

    // GET /api/v1/atividades/3
    // Route Model Binding: o {atividade} da URL é trocado pelo model já carregado do banco
    // ANTES de chegar aqui (o Laravel faz o findOrFail sozinho; se não existir, responde 404).
    public function show(Atividade $atividade)
    {
        $atividade->load('usuario'); // carrega o organizador para o resource exibir
        return new AtividadeResource($atividade);
    }

    // PUT /api/v1/atividades/3
    public function update(AtividadeUpdateRequest $request, Atividade $atividade)
    {
        try {
            $atividade->update($request->validated());
            $atividade->load('usuario');

            return new AtividadeUpdatedResource($atividade);
        } catch (\Exception $error) {
            return $this->errorHandler('Não foi possível atualizar a atividade.', $error);
        }
    }

    // DELETE /api/v1/atividades/3
    // CASCADE no banco: remover a atividade remove as participações dela.
    public function destroy(Atividade $atividade)
    {
        // Policy: sem permissão, Gate::authorize lança AuthorizationException e o Laravel responde 403.
        // Fica fora do try para o catch (\Exception) não transformar o 403 em 500.
        Gate::authorize('delete', $atividade);

        try {
            $atividade->delete();

            return (new AtividadeResource($atividade))
                ->additional(['message' => 'Atividade removida!']);
        } catch (\Exception $error) {
            return $this->errorHandler('Não foi possível remover a atividade.', $error);
        }
    }

    // GET /api/v1/atividades/filter?titulo=longão&min=5&max=15&de=2026-12-01&ate=2026-12-31&organizador=ana&publica=1
    // Todos os parâmetros são opcionais e podem ser combinados: cada um que vier acrescenta um "where".
    public function filter(Request $request)
    {
        // Valida os parâmetros antes de montar a consulta (se vier "min=abc", responde 422).
        $request->validate([
            'titulo' => 'nullable|string|max:150',
            'min' => 'nullable|numeric|min:0',
            'max' => 'nullable|numeric|min:0',
            'de' => 'nullable|date',
            'ate' => 'nullable|date',
            'organizador' => 'nullable|string|max:50',
            'publica' => 'nullable|boolean',
        ]);

        // query(): começa uma consulta vazia (Query Builder) que vai sendo montada aos poucos.
        // Nada vai ao banco até o get() lá embaixo.
        $consulta = Atividade::query()->with('usuario');

        try {
            // filled(): o parâmetro veio E tem valor (?titulo= vazio é ignorado)
            if ($request->filled('titulo'))
                $consulta->where('titulo', 'like', "%$request->titulo%");

            // se vier só o mínimo ou só o máximo, o outro lado fica "aberto"
            if ($request->anyFilled(['min', 'max']))
                $consulta->distanciaEntre($request->input('min', 0), $request->input('max', 9999));

            if ($request->anyFilled(['de', 'ate']))
                $consulta->entreDatas($request->input('de', '1900-01-01'), $request->input('ate', '2999-12-31'));

            if ($request->filled('organizador'))
                $consulta->doOrganizador($request->organizador);

            if ($request->filled('publica'))
                $consulta->where('publica', $request->boolean('publica'));

            $atividades = $consulta->orderBy('data_atividade')->get();

            // additional(): acrescenta o total encontrado junto do "data" no JSON
            return (new AtividadeResourceCollection($atividades))
                ->additional(['total' => $atividades->count()]);
        } catch (\Exception $error) {
            return $this->errorHandler('Erro ao filtrar as atividades.', $error);
        }
    }
}

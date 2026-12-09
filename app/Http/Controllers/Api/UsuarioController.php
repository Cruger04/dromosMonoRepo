<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\UsuarioPapelRequest;
use App\Http\Requests\UsuarioStoreRequest;
use App\Http\Requests\UsuarioUpdateRequest;
use App\Http\Resources\UsuarioResource;
use App\Http\Resources\UsuarioResourceCollection;
use App\Http\Resources\UsuarioStoredResource;
use App\Http\Resources\UsuarioUpdatedResource;
use App\Models\Usuario;
use App\Services\FotoService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;

class UsuarioController extends Controller
{
    // GET /api/v1/usuarios?perPage=5&page=1
    public function index(Request $request)
    {
        $perPage = $request->input('perPage', 5);

        $usuarios = Usuario::orderBy('nome_usuario')
            ->paginate($perPage)
            ->appends(['perPage' => $perPage]);

        return new UsuarioResourceCollection($usuarios);
    }

    // POST /api/v1/usuarios
    // A validação acontece no UsuarioStoreRequest, antes de entrar no método.
    public function store(UsuarioStoreRequest $request)
    {
        try {
            $dados = $request->validated();

            // O array é montado à mão porque o campo enviado é "senha",
            // mas a coluna é "senha_hash" (a senha é gravada criptografada).
            $usuario = Usuario::create([
                'nome_usuario' => $dados['nome_usuario'],
                'email'        => $dados['email'],
                'senha_hash'   => Hash::make($dados['senha']),
                'ativo'        => true,
            ]);

            return new UsuarioStoredResource($usuario);
        } catch (\Exception $error) {
            return $this->errorHandler('Não foi possível cadastrar o usuário.', $error);
        }
    }

    // GET /api/v1/usuarios/12 (Route Model Binding)
    public function show(Usuario $usuario)
    {
        return new UsuarioResource($usuario);
    }

    // PUT /api/v1/usuarios/12
    // A senha é opcional: só é trocada se vier preenchida.
    public function update(UsuarioUpdateRequest $request, Usuario $usuario)
    {
        try {
            $dados = $request->validated();

            $usuario->nome_usuario = $dados['nome_usuario'];
            $usuario->email = $dados['email'];

            if (!empty($dados['senha'])) {
                $usuario->senha_hash = Hash::make($dados['senha']);
            }

            $usuario->save();

            return new UsuarioUpdatedResource($usuario);
        } catch (\Exception $error) {
            return $this->errorHandler('Não foi possível atualizar o usuário.', $error);
        }
    }

    // DELETE /api/v1/usuarios/12
    // as FKs estão com ON DELETE CASCADE, então as atividades
    // e participações do usuário também são apagadas.
    public function destroy(Usuario $usuario)
    {
        // Policy: sem permissão, Gate::authorize lança AuthorizationException e o Laravel responde 403.
        // Fica fora do try para o catch (\Exception) não transformar o 403 em 500.
        Gate::authorize('delete', $usuario);

        try {
            // o registro some do banco, então o arquivo da foto também
            app(FotoService::class)->apagar($usuario->foto);
            $usuario->delete();

            // Devolve o registro removido; additional() acrescenta a mensagem fora do "data".
            return (new UsuarioResource($usuario))
                ->additional(['message' => 'Usuário removido!']);
        } catch (\Exception $error) {
            return $this->errorHandler('Não foi possível remover o usuário.', $error);
        }
    }

    // POST /api/v1/usuarios/12/foto  (multipart/form-data, campo "foto")
    // Upload da foto de perfil. É POST e não PUT porque o PHP só lê arquivo enviado em POST.
    // FotoService chega pronto por injeção de dependência: o Laravel cria o objeto e passa aqui.
    public function foto(Request $request, Usuario $usuario, FotoService $fotos)
    {
        // mesma regra da edição: só o próprio usuário (ou admin) troca a foto
        Gate::authorize('update', $usuario);

        // image = só jpg, png, gif, webp...; max em KB (2 MB). Se falhar, 422 com a mensagem.
        $request->validate([
            'foto' => 'required|image|max:2048',
        ]);

        try {
            // apaga a foto antiga pra não acumular arquivo sem uso
            $fotos->apagar($usuario->foto);

            // salva no destino escolhido no .env (FOTOS_DISK): pasta local no computador, Cloudinary no deploy
            $usuario->foto = $fotos->salvar($request->file('foto'));
            $usuario->save();

            return (new UsuarioResource($usuario))
                ->additional(['message' => 'Foto atualizada!']);
        } catch (\Exception $error) {
            return $this->errorHandler('Não foi possível salvar a foto.', $error);
        }
    }

    // PATCH /api/v1/usuarios/12/papel — só admin (ability:admin na rota + UsuarioPolicy::alterarPapel).
    public function alterarPapel(UsuarioPapelRequest $request, Usuario $usuario)
    {
        try {
            $usuario->papel = $request->validated()['papel'];
            $usuario->save();

            return (new UsuarioResource($usuario))
                ->additional(['message' => "Papel alterado para {$usuario->papel}!"]);
        } catch (\Exception $error) {
            return $this->errorHandler('Não foi possível alterar o papel.', $error);
        }
    }
}

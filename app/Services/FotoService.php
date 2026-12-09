<?php

namespace App\Services;

use Cloudinary\Cloudinary;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

// Service: tira do controller a regra de ONDE a foto fica guardada.
// O controller só chama salvar(), apagar() e url(); quem decide o destino é o .env (FOTOS_DISK):
//   - "public": pasta storage/app/public do próprio servidor (usado no computador)
//   - "cloudinary": serviço de imagens na nuvem (usado no deploy, porque o disco do Heroku
//     é apagado a cada deploy/reinício e a foto sumiria)
//   - qualquer outro disco do config/filesystems.php (ex.: "s3")
// Na coluna usuarios.foto fica o caminho (disco) ou o public_id (Cloudinary), nunca a URL inteira.
class FotoService
{
    private string $destino;

    public function __construct()
    {
        $this->destino = config('filesystems.fotos');
    }

    // Salva o arquivo e devolve o que vai para a coluna "foto"
    public function salvar(UploadedFile $foto): string
    {
        if ($this->destino === 'cloudinary') {
            // upload() manda o arquivo para o Cloudinary; ele devolve, entre outros, o public_id
            // (identificador da imagem lá dentro, ex.: dromos/fotos/abc123)
            $resposta = $this->cloudinary()->uploadApi()->upload($foto->getRealPath(), [
                'folder' => config('services.cloudinary.pasta'),
                'resource_type' => 'image',
            ]);

            return $resposta['public_id'];
        }

        // store() salva com nome aleatório e devolve o caminho, ex.: fotos/Xk2p9....jpg
        return $foto->store('fotos', $this->destino);
    }

    // Apaga a foto antiga (troca de foto ou exclusão da conta)
    public function apagar(?string $foto): void
    {
        if (!$foto) {
            return;
        }

        if ($this->destino === 'cloudinary') {
            $this->cloudinary()->uploadApi()->destroy($foto);
            return;
        }

        Storage::disk($this->destino)->delete($foto);
    }

    // Endereço público da imagem, usado no <img src> do front (UsuarioResource)
    public function url(?string $foto): ?string
    {
        if (!$foto) {
            return null;
        }

        if ($this->destino === 'cloudinary') {
            // só monta o link (https://res.cloudinary.com/<cloud>/image/upload/<public_id>), sem ir à internet
            return (string) $this->cloudinary()->image($foto)->toUrl();
        }

        return Storage::disk($this->destino)->url($foto);
    }

    private function cloudinary(): Cloudinary
    {
        return new Cloudinary(config('services.cloudinary.url'));
    }
}

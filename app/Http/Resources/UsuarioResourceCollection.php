<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

// ResourceCollection: formato JSON de uma LISTA de registros.
// Cada item da lista passa pelo UsuarioResource (definido em $collects), e a
// resposta vem dentro de "data", junto com "links" e "meta" quando há paginação.
class UsuarioResourceCollection extends ResourceCollection
{
    public $collects = UsuarioResource::class;

    public function toArray(Request $request): array
    {
        return parent::toArray($request);
    }
}

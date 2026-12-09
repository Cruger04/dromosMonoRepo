<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class ParticipacaoResourceCollection extends ResourceCollection
{
    public $collects = ParticipacaoResource::class;

    public function toArray(Request $request): array
    {
        return parent::toArray($request);
    }
}

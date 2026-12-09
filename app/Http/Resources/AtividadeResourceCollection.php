<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class AtividadeResourceCollection extends ResourceCollection
{
    public $collects = AtividadeResource::class;

    public function toArray(Request $request): array
    {
        return parent::toArray($request);
    }
}

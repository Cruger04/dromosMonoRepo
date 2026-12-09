<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\ExceptionJsonResponse;
use App\Http\Controllers\Controller as BaseController;
use Exception;

// Controller base dos controllers da API.
// Centraliza o tratamento de erro: cada controller só chama $this->errorHandler(...) no catch.
class Controller extends BaseController
{
    protected function errorHandler(string $message, Exception $error)
    {
        throw new ExceptionJsonResponse($message, previous: $error);
    }
}

<?php

use Illuminate\Support\Facades\Route;

// Monorepo: o Laravel também entrega o front React.
// Qualquer URL que NÃO comece com api, sanctum, storage ou up devolve a mesma página (index.blade.php),
// que carrega o React. Quem decide qual tela mostrar é o React Router, no navegador.
// Por isso dá para dar F5 em /corridas/3 ou /painel sem cair num 404 do Laravel.
// As exceções continuam com o Laravel: a API (/api), o cookie CSRF (/sanctum/csrf-cookie),
// as fotos enviadas (/storage) e o teste de saúde (/up).
Route::get('/{any?}', function () {
    return view('index');
})->where('any', '^(?!api/|sanctum/|storage/|up$).*$');

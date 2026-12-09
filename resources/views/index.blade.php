<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Dromos — Corra junto</title>
    {{-- Em desenvolvimento liga o "hot reload" do React; em produção não faz nada --}}
    @viteReactRefresh
  </head>
  <body>
    <div id="root"></div>
    {{-- @vite: em desenvolvimento aponta para o servidor do Vite;
         em produção usa os arquivos gerados pelo "npm run build" (public/build) --}}
    @vite(['resources/js/main.jsx'])
  </body>
</html>

# Dromos — Deploy (monorepo)

Repositório **só para o deploy** do Dromos: o back-end (Laravel) e o front-end (React) no mesmo projeto.
O código de cada parte é desenvolvido nos repositórios próprios e copiado para cá:

| Parte     | Repositório de desenvolvimento            | Onde fica aqui     |
|-----------|-------------------------------------------|--------------------|
| Back-end  | `desenvolvimento_Back2_Laravel`           | raiz (Laravel)     |
| Front-end | `desenvolvimento_Front2_React` (`src/`)   | `resources/js/`    |

## Por que monorepo

Com front e API no **mesmo domínio**, o login por cookie do Sanctum funciona sem configurar CORS
nem cookie entre domínios (SameSite). O navegador manda o cookie de sessão sozinho, porque para ele
é tudo o mesmo site.

Como funciona:

1. `routes/web.php` tem uma rota "pega tudo": qualquer URL que não comece com `api/`, `sanctum/`,
   `storage/` ou `up` devolve `resources/views/index.blade.php`.
2. O `index.blade.php` carrega o React com `@vite(['resources/js/main.jsx'])`.
3. O React Router decide a tela no navegador. As chamadas do axios vão para `/api/v1/...` no mesmo endereço.

## Diferenças em relação aos repositórios de desenvolvimento

- `resources/js/` = o `src/` do front. `axios-client.js` e `AuthProvider.jsx` usam o endereço do próprio site
  quando não há `VITE_API_URL`/`VITE_API_HOST`.
- Sem as telas Blade do CRUD web (atividade 2): as URLs `/usuarios`, `/atividades`... agora são do React.
- Fotos de perfil: `app/Services/FotoService.php` decide onde salvar pelo `FOTOS_DISK` —
  `public` no computador, `cloudinary` no deploy (SDK `cloudinary/cloudinary_php`). Também aceita `s3`
  (`league/flysystem-aws-s3-v3`). O `UsuarioController` e o `UsuarioResource` só chamam o service.
- `bootstrap/app.php`: `trustProxies` (o Heroku/Azure fica na frente como proxy HTTPS).
- `AppServiceProvider`: força `https` em produção.
- `Procfile` e `.htaccess` (Heroku), `.github/workflows/ci-cd.yml` (CI/CD) e `tests/Feature/DeployTest.php`.
- `fakerphp/faker` está em `require` (não em `require-dev`) para os seeders rodarem também no servidor.

## Rodar no computador (Sail)

As portas são diferentes das do repositório do back, para os dois poderem rodar juntos.

```bash
cp .env.example .env
docker run --rm -u "$(id -u):$(id -g)" -v "$(pwd):/var/www/html" -w /var/www/html \
    laravelsail/php84-composer:latest composer install --ignore-platform-reqs
./vendor/bin/sail up -d
./vendor/bin/sail artisan key:generate
./vendor/bin/sail artisan migrate --seed
./vendor/bin/sail artisan storage:link
./vendor/bin/sail npm install
./vendor/bin/sail npm run build     # ou "sail npm run dev" para desenvolver com hot reload
```

Site em **http://localhost:8080** (front e API). Usuários de teste: `teste_usuario`, `teste_gerente`,
`teste_admin` `@dromos.test`, senha `12345678`.

Testes: `sail npm run lint`, `sail npm test` (Vitest) e `sail artisan test` (Pest).

## CI/CD (GitHub Actions)

Arquivo `.github/workflows/ci-cd.yml`:

- **CI** — a cada push/pull request: `composer install`, `npm ci`, ESLint, Vitest, `npm run build` e
  `php artisan test` com um MySQL de verdade (service do Actions).
- **CD** — se a CI passar e o push for na `main`: `git push` para o Heroku, que faz o build e publica.
  O `release` do `Procfile` roda `php artisan migrate --force` a cada versão nova.

Secrets necessários no GitHub (Settings → Secrets and variables → Actions):
`HEROKU_API_KEY` (Heroku → Account settings → API Key) e `HEROKU_APP_NAME`.

## Deploy no Heroku — passo a passo

```bash
heroku login
heroku create <nome-do-app>
heroku buildpacks:add heroku/nodejs     # 1º: roda o "npm run build" (React)
heroku buildpacks:add heroku/php        # 2º: composer install e servidor Apache (Procfile)

# banco MySQL (add-on). A URL de conexão vem em JAWSDB_URL
heroku addons:create jawsdb:kitefin
heroku config:set DB_CONNECTION=mysql DB_URL=$(heroku config:get JAWSDB_URL)

heroku config:set APP_NAME=Dromos APP_ENV=production APP_DEBUG=false \
  APP_KEY=$(./vendor/bin/sail artisan key:generate --show) \
  APP_URL=https://<nome-do-app>.herokuapp.com \
  APP_LOCALE=pt_BR APP_FAKER_LOCALE=pt_BR \
  SESSION_DRIVER=database SESSION_SECURE_COOKIE=true CACHE_STORE=database \
  LOG_CHANNEL=errorlog \
  FOTOS_DISK=cloudinary CLOUDINARY_URL="cloudinary://<api_key>:<api_secret>@<cloud_name>"

git push heroku main                    # primeiro deploy (depois o GitHub Actions faz sozinho)
heroku run php artisan db:seed --force  # dados de exemplo (uma vez)
```

`LOG_CHANNEL=errorlog` manda os erros para o `heroku logs --tail`.

### Storage (upload das fotos)

O disco do Heroku é **apagado a cada deploy/reinício**: um arquivo salvo em `storage/app/public` some.
Por isso, no deploy, as fotos vão para o **Cloudinary** (serviço de imagens na nuvem):

1. O front manda a foto (`FormData`, campo `foto`) para `POST /api/v1/usuarios/{id}/foto`.
2. O `FotoService::salvar()` envia o arquivo para o Cloudinary (`uploadApi()->upload`, pasta `dromos/fotos`)
   e guarda na coluna `usuarios.foto` o `public_id` devolvido.
3. O `UsuarioResource` monta a `foto_url` (`https://res.cloudinary.com/<cloud>/image/upload/<public_id>`),
   que o front usa no `<img src>`.
4. Ao trocar a foto ou excluir a conta, `FotoService::apagar()` remove a imagem antiga (`destroy`).

A variável `CLOUDINARY_URL` fica no painel do Cloudinary (Dashboard → API Keys → "API environment variable").
Para usar S3 em vez do Cloudinary: `FOTOS_DISK=s3` e as variáveis `AWS_*`.

## Azure (alternativa)

O mesmo código roda no Azure App Service (Linux, PHP 8.x) com Azure Database for MySQL.
O Deployment Center do App Service gera um workflow do GitHub Actions; os passos de teste deste
`ci-cd.yml` podem ser mantidos e o job `deploy` trocado pelo do Azure. As variáveis de ambiente
são as mesmas (em Configuração → Configurações do aplicativo). No App Service Linux o servidor é nginx:
a raiz do site precisa apontar para `public/`.

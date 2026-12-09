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
- `bootstrap/app.php`: `trustProxies` (o Render fica na frente como proxy HTTPS).
- `AppServiceProvider`: força `https` em produção.
- `Dockerfile` e `docker/iniciar.sh` (Render), `Procfile`/`.htaccess` (Heroku), `.github/workflows/ci-cd.yml` (CI/CD) e `tests/Feature/DeployTest.php`.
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

## Onde fica cada coisa no deploy

| Parte                 | Serviço        | Por quê                                                        |
|-----------------------|----------------|----------------------------------------------------------------|
| Aplicação (Laravel + React) | **Render** (Web Service com Docker, plano Free) | sobe o `Dockerfile` deste repositório |
| Banco MySQL           | **Aiven** (MySQL, plano Free) | as migrations usam recursos do MySQL         |
| Fotos de perfil       | **Cloudinary** (plano Free) | o disco do Render é apagado a cada deploy/reinício |
| CI/CD                 | **GitHub Actions** | testa e, se passar, manda o Render publicar               |

No plano Free o Render "dorme" depois de um tempo sem acesso; o primeiro acesso depois disso demora
cerca de 1 minuto para acordar. Antes de apresentar, abrir o site uma vez.

## CI/CD (GitHub Actions)

Arquivo `.github/workflows/ci-cd.yml`:

- **CI** — a cada push/pull request: `composer install`, `npm ci`, ESLint, Vitest, `npm run build` e
  `php artisan test` com um MySQL de verdade (service do Actions).
- **CD** — se a CI passar e o push for na `main`: chama o **Deploy Hook** do Render, que baixa o código,
  monta a imagem pelo `Dockerfile` e publica. Ao subir, o container roda `php artisan migrate --force`
  (`docker/iniciar.sh`).

Secret necessário no GitHub (Settings → Secrets and variables → Actions → New repository secret):
`RENDER_DEPLOY_HOOK_URL` = a URL do Deploy Hook do Render.

## Como o Dockerfile funciona

1. **Etapa `front`** (imagem do Node): `npm ci` e `npm run build` → gera `public/build` (React compilado).
2. **Etapa final** (imagem `php:8.5-apache`): instala as extensões do PHP (`pdo_mysql`...), aponta o Apache
   para `public/`, roda `composer install --no-dev` e copia o `public/build` da etapa 1.
3. **`docker/iniciar.sh`** (toda vez que o container sobe): ajusta a porta do Apache para `$PORT` (o Render
   define), grava o certificado SSL do Aiven, roda as migrations, faz cache de config/rotas/views e liga o Apache.

## Deploy — passo a passo

### 1. Banco no Aiven
1. Criar conta em aiven.io → **Create service** → **MySQL** → plano **Free**.
2. Na página do serviço (aba *Overview* → *Connection information*), anotar: **Host**, **Port**, **User**,
   **Password**, **Database name** (`defaultdb`) e baixar o **CA certificate** (`ca.pem`).

### 2. Cloudinary
1. Criar conta em cloudinary.com (plano Free).
2. Dashboard → **API Keys** → copiar a **API environment variable**
   (`cloudinary://<api_key>:<api_secret>@<cloud_name>`).

### 3. Aplicação no Render
1. Criar conta em render.com entrando com o GitHub.
2. **New** → **Web Service** → escolher o repositório `dromosMonoRepo` → Language **Docker** →
   Instance Type **Free**.
3. **Environment Variables** (o `APP_KEY` sai de `./vendor/bin/sail artisan key:generate --show`):

| Variável | Valor |
|----------|-------|
| `APP_NAME` | `Dromos` |
| `APP_ENV` | `production` |
| `APP_DEBUG` | `false` |
| `APP_KEY` | `base64:...` |
| `APP_URL` | `https://<nome>.onrender.com` |
| `APP_LOCALE` / `APP_FAKER_LOCALE` | `pt_BR` |
| `LOG_CHANNEL` | `stderr` (erros aparecem em *Logs* no Render) |
| `DB_CONNECTION` | `mysql` |
| `DB_HOST` / `DB_PORT` / `DB_DATABASE` / `DB_USERNAME` / `DB_PASSWORD` | os do Aiven |
| `MYSQL_SSL_CA_CERT` | o conteúdo inteiro do `ca.pem` do Aiven |
| `SESSION_DRIVER` | `database` |
| `SESSION_SECURE_COOKIE` | `true` |
| `CACHE_STORE` | `database` |
| `FOTOS_DISK` | `cloudinary` |
| `CLOUDINARY_URL` | `cloudinary://...` |

4. Criar o serviço. O primeiro deploy demora alguns minutos (build da imagem).
5. Dados de exemplo: automáticos. No primeiro deploy, com o banco vazio, o `docker/iniciar.sh` roda os seeders.
   (Se o Shell não estiver disponível no plano Free, rodar do computador apontando para o Aiven:
   `DB_HOST=... DB_PORT=... DB_DATABASE=defaultdb DB_USERNAME=... DB_PASSWORD=... MYSQL_ATTR_SSL_CA=ca.pem php artisan db:seed --force`.)

### 4. Ligar o CI/CD
1. No Render: **Settings** → **Build & Deploy** → *Auto-Deploy* = **No** (quem dispara é o GitHub Actions,
   só depois dos testes) → copiar o **Deploy Hook**.
2. No GitHub: criar o secret `RENDER_DEPLOY_HOOK_URL` com essa URL.
3. Qualquer push na `main` → Actions roda os testes → se passar, chama o hook → Render publica.

## Storage (upload das fotos)

O disco do servidor é **apagado a cada deploy/reinício**: um arquivo salvo em `storage/app/public` some.
Por isso, no deploy, as fotos vão para o **Cloudinary** (serviço de imagens na nuvem):

1. O front manda a foto (`FormData`, campo `foto`) para `POST /api/v1/usuarios/{id}/foto`.
2. O `FotoService::salvar()` envia o arquivo para o Cloudinary (`uploadApi()->upload`, pasta `dromos/fotos`)
   e guarda na coluna `usuarios.foto` o `public_id` devolvido.
3. O `UsuarioResource` monta a `foto_url` (`https://res.cloudinary.com/<cloud>/image/upload/<public_id>`),
   que o front usa no `<img src>`.
4. Ao trocar a foto ou excluir a conta, `FotoService::apagar()` remove a imagem antiga (`destroy`).

Para usar S3 em vez do Cloudinary: `FOTOS_DISK=s3` e as variáveis `AWS_*`.

## Heroku (alternativa)

O `Procfile` e o `.htaccess` deixam o projeto pronto também para o Heroku (buildpacks `heroku/nodejs` e
`heroku/php`, add-on JawsDB MySQL com `DB_URL`), como no exemplo do professor. As variáveis são as mesmas
da tabela acima. Nesse caso o job `deploy` do workflow volta a ser um `git push` para o Heroku.

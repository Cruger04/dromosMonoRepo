# Imagem do Dromos para o deploy no Render (Web Service com Docker).
# Duas etapas ("multi-stage"): a primeira só gera o build do React; a segunda é o servidor final,
# com PHP + Apache, que recebe os arquivos prontos da primeira.

# ---------- Etapa 1: build do front (React + Vite) ----------
FROM node:22-alpine AS front
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci
COPY vite.config.js ./
COPY resources ./resources
RUN npm run build

# ---------- Etapa 2: servidor PHP + Apache ----------
FROM php:8.5-apache

# extensões do PHP usadas pelo Laravel com MySQL
RUN apt-get update && apt-get install -y --no-install-recommends unzip libzip-dev \
    && docker-php-ext-install pdo_mysql zip bcmath \
    && a2enmod rewrite \
    && rm -rf /var/lib/apt/lists/*

# a raiz do site é a pasta public/ do Laravel (index.php)
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
    && sed -ri 's!AllowOverride None!AllowOverride All!g' /etc/apache2/apache2.conf

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
WORKDIR /var/www/html

# primeiro só o composer.json/lock: se eles não mudarem, o Docker reaproveita esta etapa (cache)
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --no-interaction --prefer-dist

COPY . .
COPY --from=front /app/public/build ./public/build
RUN composer dump-autoload --optimize --no-dev \
    && chown -R www-data:www-data storage bootstrap/cache

COPY docker/iniciar.sh /usr/local/bin/iniciar.sh
RUN chmod +x /usr/local/bin/iniciar.sh

CMD ["iniciar.sh"]

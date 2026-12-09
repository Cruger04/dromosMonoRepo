#!/bin/sh
# Roda toda vez que o container sobe no Render.
set -e

# O Render informa em $PORT a porta em que o site deve escutar (padrão 10000).
PORTA="${PORT:-80}"
sed -i "s/Listen 80/Listen ${PORTA}/" /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:80>/<VirtualHost *:${PORTA}>/" /etc/apache2/sites-available/000-default.conf

# Aiven exige conexão com SSL. O certificado (CA) fica na variável MYSQL_SSL_CA_CERT do Render;
# aqui ele vira um arquivo, e o config/database.php usa esse caminho (MYSQL_ATTR_SSL_CA).
if [ -n "$MYSQL_SSL_CA_CERT" ]; then
    printf '%s\n' "$MYSQL_SSL_CA_CERT" > /tmp/mysql-ca.pem
    export MYSQL_ATTR_SSL_CA=/tmp/mysql-ca.pem
fi

# cria/atualiza as tabelas a cada deploy (--force porque em produção o Laravel pede confirmação)
php artisan migrate --force

# cache das configurações e rotas: o Laravel responde mais rápido em produção
php artisan config:cache
php artisan route:cache
php artisan view:cache

exec apache2-foreground

# The Backend Basics lab app: PHP 8.4 with PDO for MySQL and Composer. The code is mounted from ./app.
FROM php:8.4-cli
RUN apt-get update && apt-get install -y --no-install-recommends unzip && rm -rf /var/lib/apt/lists/* \
 && docker-php-ext-install pdo_mysql
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
WORKDIR /app
# PHP's built-in web server; server.php plays the part .htaccess plays under Apache.
CMD ["php", "-S", "0.0.0.0:80", "server.php"]

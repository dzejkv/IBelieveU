#!/bin/bash
# The isolated lab for "Backend Basics": the Shelfie library API (PHP 8.4) and its MySQL 8.4, both in Docker.
# It never touches your own PHP, MySQL or the other course labs (own containers, own network, own ports).
#
#   ./backend-basics/lab/lab.sh start             build the app image, start both containers, load the baseline
#   ./backend-basics/lab/lab.sh reset             put the shelfie database back to the baseline
#   ./backend-basics/lab/lab.sh php FILE          run a PHP file from lab/app in the app container (e.g. week2/compare.php)
#   ./backend-basics/lab/lab.sh sql "SELECT ..."  run SQL in shelfie
#   ./backend-basics/lab/lab.sh logs              show the app's server log
#   ./backend-basics/lab/lab.sh stop              remove both containers and the network
#
# The API: http://127.0.0.1:8250   MySQL for DataGrip: 127.0.0.1:3322, user root, password lab-only-password.
set -euo pipefail
cd "$(dirname "$0")"

APP=backend-lab-app
DB=backend-lab-db
NET=backend-lab
DB_PASS=lab-only-password            # local lab only, never a real password
TODAY=2026-11-13                     # the lab's fixed "today", so due dates and late fees repeat exactly
# shortcut: LAB_IMAGE=<any local PHP 8.2+ image with pdo_mysql and composer> skips the build, for when Docker Hub
# downloads fail; drop the variable once `docker pull php:8.4-cli` works.
IMAGE="${LAB_IMAGE:-backend-lab-app}"

sql() { docker exec -i "$DB" mysql -uroot -p"$DB_PASS" --default-character-set=utf8mb4 "$@" 2>&1 | sed '/Using a password/d'; }

wait_for_db() {
  for _ in $(seq 1 90); do
    docker exec "$DB" mysql -h127.0.0.1 -uroot -p"$DB_PASS" -e "SELECT 1" >/dev/null 2>&1 && return 0
    sleep 1
  done
  echo "MySQL did not start in 90 seconds"; exit 1
}

reset() { sql < shelfie.sql; echo "Baseline loaded: shelfie (4 members, 6 books, 4 loans), today is $TODAY."; }

case "${1:-}" in
  start)
    docker rm -f "$APP" "$DB" >/dev/null 2>&1 || true
    docker network create "$NET" >/dev/null 2>&1 || true
    [ "$IMAGE" = backend-lab-app ] && docker build -q -t backend-lab-app . >/dev/null
    docker run -d --name "$DB" --network "$NET" -p 127.0.0.1:3322:3306 -e MYSQL_ROOT_PASSWORD="$DB_PASS" mysql:8.4 >/dev/null
    wait_for_db
    reset
    docker run -d --name "$APP" --network "$NET" -p 127.0.0.1:8250:80 -v "$PWD/app:/app" -w /app \
      -e DB_HOST="$DB" -e DB_NAME=shelfie -e DB_USER=shelfie_app -e DB_PASSWORD=lab-only-app -e SHELFIE_TODAY="$TODAY" \
      --entrypoint php "$IMAGE" -S 0.0.0.0:80 server.php >/dev/null
    docker exec -w /app/backend "$APP" composer install --no-interaction --quiet
    echo "Backend Basics lab running: API on http://127.0.0.1:8250, MySQL on 127.0.0.1:3322."
    ;;
  reset) reset ;;
  php)   docker exec "$APP" php "${2:?give a file, e.g. week2/compare.php}" ;;
  sql)   sql -t shelfie -e "${2:?give SQL}" ;;
  logs)  docker logs --tail 30 "$APP" ;;
  stop)  docker rm -f "$APP" "$DB" >/dev/null 2>&1 || true; docker network rm "$NET" >/dev/null 2>&1 || true; echo "Lab stopped." ;;
  *) sed -n 2,13p "$0"; exit 1 ;;
esac

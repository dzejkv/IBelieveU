#!/bin/bash
# The isolated lab for "Backend Basics": the Shelfie library API (PHP 8.4) and its MySQL 8.4, both in Docker.
# It never touches your own PHP, MySQL or the other course labs (own containers, own network, own ports).
#
#   ./backend-basics/lab/lab.sh start [WEEK]      build the app image, start both containers, load the baseline
#   ./backend-basics/lab/lab.sh week N            set the app to course week N (default 10): the locks of later weeks are off
#   ./backend-basics/lab/lab.sh reset             put the shelfie database back to the baseline
#   ./backend-basics/lab/lab.sh php FILE          run a PHP file from lab/app in the app container (e.g. week2/compare.php)
#   ./backend-basics/lab/lab.sh sql "SELECT ..."  run SQL in shelfie
#   ./backend-basics/lab/lab.sh logs              show the app's server log
#   ./backend-basics/lab/lab.sh catalogue up|down|slow|broken   point the app at a working, missing, slow or broken catalogue (Week 6)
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
JWT_SECRET=lab-only-jwt-secret-never-use-for-real-0001   # signs the lab's tokens (Week 7); local lab only

sql() { docker exec -i "$DB" mysql -uroot -p"$DB_PASS" --default-character-set=utf8mb4 "$@" 2>&1 | sed '/Using a password/d'; }

wait_for_db() {
  for _ in $(seq 1 90); do
    docker exec "$DB" mysql -h127.0.0.1 -uroot -p"$DB_PASS" -e "SELECT 1" >/dev/null 2>&1 && return 0
    sleep 1
  done
  echo "MySQL did not start in 90 seconds"; exit 1
}

env_of() { docker inspect -f '{{range .Config.Env}}{{println .}}{{end}}' "$APP" 2>/dev/null | sed -n "s/^$1=//p"; }

# (Re)creates only the app container; the database and its data stay as they are.
run_app() { # week catalogue-url
  docker rm -f "$APP" >/dev/null 2>&1 || true
  # PHP_CLI_SERVER_WORKERS: the built-in server answers one request at a time by default, and in the lab
  # the app calls the catalogue on the same server. shortcut: 4 workers, fine for one learner, not for real traffic.
  docker run -d --name "$APP" --network "$NET" -p 127.0.0.1:8250:80 -v "$PWD/app:/app" -w /app \
    -e DB_HOST="$DB" -e DB_NAME=shelfie -e DB_USER=shelfie_app -e DB_PASSWORD=lab-only-app -e SHELFIE_TODAY="$TODAY" \
    -e PHP_CLI_SERVER_WORKERS=4 -e SHELFIE_WEEK="$1" -e CATALOGUE_URL="$2" -e CATALOGUE_TIMEOUT=3 -e JWT_SECRET="$JWT_SECRET" \
    --entrypoint php backend-lab-app -d opcache.revalidate_freq=0 -S 0.0.0.0:80 server.php >/dev/null   # edits count at once
  for _ in $(seq 1 20); do curl -s -o /dev/null http://127.0.0.1:8250/ && return 0; sleep 0.3; done
}

CATALOGUE_UP=http://127.0.0.1/catalogue/search.php

reset() { sql < shelfie.sql; echo "Baseline loaded: shelfie (4 members, 6 books, 4 loans), today is $TODAY."; }

case "${1:-}" in
  start)
    docker rm -f "$APP" "$DB" >/dev/null 2>&1 || true
    docker network create "$NET" >/dev/null 2>&1 || true
    docker build -q -t backend-lab-app . >/dev/null
    docker run -d --name "$DB" --network "$NET" -p 127.0.0.1:3322:3306 -e MYSQL_ROOT_PASSWORD="$DB_PASS" mysql:8.4 >/dev/null
    wait_for_db
    reset
    run_app "${2:-10}" "$CATALOGUE_UP"
    docker exec -w /app/backend "$APP" composer install --no-interaction --quiet
    echo "Backend Basics lab running (week ${2:-10}): API on http://127.0.0.1:8250, MySQL on 127.0.0.1:3322."
    ;;
  reset) reset ;;
  php)   docker exec "$APP" php "${2:?give a file, e.g. week2/compare.php}" ;;
  sql)   sql -t shelfie -e "${2:?give SQL}" ;;
  logs)  docker logs --tail 30 "$APP" ;;
  catalogue)
    case "${2:-}" in
      up)     url=$CATALOGUE_UP ;;
      down)   url=http://catalogue.invalid/search.php ;;           # a host that cannot exist (RFC 2606)
      slow)   url=http://127.0.0.1/catalogue/slow.php ;;
      broken) url=http://127.0.0.1/catalogue/broken.php ;;
      *) echo "give up, down, slow or broken"; exit 1 ;;
    esac
    run_app "$(env_of SHELFIE_WEEK)" "$url"; echo "Catalogue: $2 ($url)." ;;
  week)
    [[ "${2:-}" =~ ^([1-9]|1[0-4])$ ]] || { echo "give a week from 1 to 14"; exit 1; }
    run_app "$2" "$(env_of CATALOGUE_URL)"; echo "The app now behaves as in week $2." ;;
  stop)  docker rm -f "$APP" "$DB" >/dev/null 2>&1 || true; docker network rm "$NET" >/dev/null 2>&1 || true; echo "Lab stopped." ;;
  *) sed -n 2,15p "$0"; exit 1 ;;
esac

#!/bin/bash
# The isolated lab for "How Normal Works": the app's own production Docker image plus a throwaway MySQL.
# It never touches your normal MySQL or any other Nummo setup (separate container names and ports).
#
#   ./normal/lab/lab.sh start  /path/to/nummo-webapp   build the app image, start both containers, load the seed data
#   ./normal/lab/lab.sh reset                          put the database back to the course baseline (seed data)
#   ./normal/lab/lab.sh sql "SELECT ..."               run one SQL query against the lab database
#   ./normal/lab/lab.sh logs                           show the app's info and error logs
#   ./normal/lab/lab.sh rates down|up                  simulate an exchange-rate outage (lesson 13), or end it
#   ./normal/lab/lab.sh db down|up                     stop or start the lab database (lesson 13)
#   ./normal/lab/lab.sh stop                           remove both containers (the image stays)
#
# App: http://localhost:8190   Swagger: http://localhost:8190/docs/   API: http://localhost:8190/api
set -euo pipefail

NET=normal-lab
DB=normal-lab-db
APP=normal-lab-app
IMAGE=normal-lab-app
DB_PASS=lab-only-password            # local lab only, never a real password
JWT_SECRET=lab-only-jwt-secret-change-nothing-here
STATE="$HOME/.normal-lab-path"       # remembers where the nummo-webapp checkout is

sql() { docker exec -i "$DB" mysql -uroot -p"$DB_PASS" "$@" 2>/dev/null; }

wait_for_db() {
  for _ in $(seq 1 60); do
    sql -e "SELECT 1" >/dev/null && return 0
    sleep 1
  done
  echo "MySQL did not start in 60 seconds"; exit 1
}

reset() {
  local dir; dir="$(cat "$STATE")"
  sql < "$dir/sql/nummo_db.sql"
  echo "Baseline loaded: Amina €250.00, Tarik €120.00, admin €0.00 (seed data from sql/nummo_db.sql)."
}

# Starts (or restarts) the app container. Extra "-e NAME=value" arguments are passed through.
run_app() {
  docker rm -f "$APP" >/dev/null 2>&1 || true
  docker run -d --name "$APP" --network "$NET" -p 127.0.0.1:8190:80 \
    -e DB_HOST="$DB" -e DB_PORT=3306 -e DB_USER=root -e DB_PASS="$DB_PASS" -e DB_NAME=nummo_db \
    -e JWT_SECRET="$JWT_SECRET" "$@" "$IMAGE" >/dev/null
}

case "${1:-}" in
  start)
    dir="$(cd "${2:?give the path to your nummo-webapp checkout}" && pwd)"
    [ -f "$dir/sql/nummo_db.sql" ] && [ -f "$dir/Dockerfile" ] || { echo "$dir is not a nummo-webapp checkout"; exit 1; }
    echo "$dir" > "$STATE"
    docker network inspect "$NET" >/dev/null 2>&1 || docker network create "$NET" >/dev/null
    docker build -q -t "$IMAGE" "$dir" >/dev/null
    docker rm -f "$DB" "$APP" >/dev/null 2>&1 || true
    docker run -d --name "$DB" --network "$NET" -p 127.0.0.1:3318:3306 \
      -e MYSQL_ROOT_PASSWORD="$DB_PASS" mysql:8.4 >/dev/null
    wait_for_db
    reset
    run_app
    echo "Normal lab running: app http://localhost:8190 · Swagger http://localhost:8190/docs/"
    ;;
  reset) reset ;;
  rates)
    # Port 9 on the container itself refuses connections at once, like a rate service that is down.
    # Restarting the app clears its logs, so look at them after this, not before.
    case "${2:-}" in
      down) run_app -e RATES_API_URL=http://127.0.0.1:9; echo "Exchange-rate API is now unreachable for the app." ;;
      up)   run_app; echo "Exchange-rate API is back (Frankfurter)." ;;
      *) echo "use: rates down|up"; exit 1 ;;
    esac
    ;;
  db)
    case "${2:-}" in
      down) docker stop "$DB" >/dev/null; echo "Lab database stopped." ;;
      up)   docker start "$DB" >/dev/null; wait_for_db; echo "Lab database running (data kept)." ;;
      *) echo "use: db down|up"; exit 1 ;;
    esac
    ;;
  sql)   sql -t nummo_db -e "${2:?give a query}" ;;
  logs)
    echo "== info.log (last 20) ==";  docker exec "$APP" tail -n 20 /var/www/backend/logs/info.log 2>/dev/null || echo "(empty)"
    echo "== error.log (last 20) =="; docker exec "$APP" tail -n 20 /var/www/backend/logs/error.log 2>/dev/null || echo "(empty)"
    ;;
  stop) docker rm -f "$DB" "$APP" >/dev/null 2>&1 || true; echo "Lab stopped." ;;
  *) sed -n 2,11p "$0"; exit 1 ;;
esac

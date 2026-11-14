#!/bin/bash
# The isolated lab for "Intro to dB": a throwaway MySQL 8.4 in Docker with the Harmony music school loaded.
# It never touches your own MySQL (separate container name and port).
#
#   ./intro-db/lab/lab.sh start                 start the container and load the baseline
#   ./intro-db/lab/lab.sh reset                 put harmony back to the baseline and empty sandbox
#   ./intro-db/lab/lab.sh sql "SELECT ..."      run SQL in harmony (several statements are fine)
#   ./intro-db/lab/lab.sh shell                 open an interactive mysql prompt
#   ./intro-db/lab/lab.sh reception "SELECT …"  run SQL as the limited account Week 6 creates
#   ./intro-db/lab/lab.sh stop                  remove the container
#
# DataGrip or any client: host 127.0.0.1, port 3320, user root, password lab-only-password.
set -euo pipefail
cd "$(dirname "$0")"

DB=introdb-lab
DB_PASS=lab-only-password            # local lab only, never a real password

sql() { docker exec -i "$DB" mysql -uroot -p"$DB_PASS" --default-character-set=utf8mb4 "$@" 2>&1 | sed '/Using a password/d'; }

wait_for_db() {
  for _ in $(seq 1 90); do
    docker exec "$DB" mysql -h127.0.0.1 -uroot -p"$DB_PASS" -e "SELECT 1" >/dev/null 2>&1 && return 0
    sleep 1
  done
  echo "MySQL did not start in 90 seconds"; exit 1
}

reset() { sql < harmony.sql; echo "Baseline loaded: harmony (3 teachers, 4 instruments, 6 students, 10 lessons), empty sandbox."; }

case "${1:-}" in
  start)
    docker rm -f "$DB" >/dev/null 2>&1 || true
    docker run -d --name "$DB" -p 127.0.0.1:3320:3306 -e MYSQL_ROOT_PASSWORD="$DB_PASS" mysql:8.4 >/dev/null
    wait_for_db
    reset
    echo "Intro to dB lab running on 127.0.0.1:3320."
    ;;
  reset) reset ;;
  sql)   sql -t harmony -e "${2:?give SQL}" ;;
  shell) docker exec -it "$DB" mysql -uroot -p"$DB_PASS" --default-character-set=utf8mb4 harmony ;;
  reception) docker exec -i "$DB" mysql -ureception -plab-only-reception --default-character-set=utf8mb4 -t harmony -e "${2:?give SQL}" 2>&1 | sed '/Using a password/d' ;;
  stop)  docker rm -f "$DB" >/dev/null 2>&1 || true; echo "Lab stopped." ;;
  *) sed -n 2,12p "$0"; exit 1 ;;
esac

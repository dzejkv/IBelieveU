#!/usr/bin/env bash
# The Web Basics lab: Apache (the "A" in XAMPP) serving the Crumb site on http://127.0.0.1:8260.
# The site is COPIED into the container, not mounted: macOS ignores upper/lower case in file names,
# a Linux web server doesn't, and the Week 1 lesson needs the real server's answer.
#   ./web-basics/lab/lab.sh start | reset | stop | logs | url
set -euo pipefail
cd "$(dirname "$0")"
NAME=webbasics-lab
PORT=8260
IMAGE=httpd:2.4-alpine

copy_site() {
  docker exec "$NAME" sh -c 'rm -rf /usr/local/apache2/htdocs/* && mkdir -p /usr/local/apache2/htdocs/_lab'
  docker cp site/. "$NAME":/usr/local/apache2/htdocs/
  docker cp probe.html "$NAME":/usr/local/apache2/htdocs/_lab/probe.html
}

case "${1:-}" in
  start)
    if ! docker ps --format '{{.Names}}' | grep -qx "$NAME"; then
      docker rm -f "$NAME" >/dev/null 2>&1 || true
      docker run -d --name "$NAME" -p 127.0.0.1:$PORT:80 "$IMAGE" >/dev/null
    fi
    copy_site
    echo "Crumb is at http://127.0.0.1:$PORT/  (after editing the site, run: $0 reset)"
    ;;
  reset) copy_site; echo "Copied the site again." ;;
  stop) docker rm -f "$NAME" >/dev/null && echo "Stopped." ;;
  logs) docker logs --tail 40 "$NAME" ;;
  url) echo "http://127.0.0.1:$PORT/" ;;
  *) echo "Usage: $0 start | reset | stop | logs | url"; exit 1 ;;
esac

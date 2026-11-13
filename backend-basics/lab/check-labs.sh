#!/bin/bash
# Replays every walkthrough and lab in "Backend Basics" against the running lab and checks each result the lessons show.
# Needs the lab running (./backend-basics/lab/lab.sh start). It resets before each week and once at the end.
#   ./backend-basics/lab/check-labs.sh
set -uo pipefail
cd "$(dirname "$0")"

B=http://127.0.0.1:8250
pass=0; fail=0
check() { # label actual expected
  if [ "$2" == "$3" ]; then pass=$((pass+1)); printf '  ok    %s\n' "$1"
  else fail=$((fail+1)); printf '  FAIL  %s:\n    got:      %s\n    expected: %s\n' "$1" "$2" "$3"; fi
}
reset() { ./lab.sh reset >/dev/null; }
run() { ./lab.sh php "$1" 2>&1; }
# call METHOD PATH [JSON] -> "status body"
call() {
  local body; body=$(mktemp)
  local code; code=$(curl -s -o "$body" -w '%{http_code}' -X "$1" "$B$2" ${3:+-H "Content-Type: application/json" --data "$3"})
  printf '%s %s' "$code" "$(cat "$body")"; rm -f "$body"
}

echo "01 How the web works"; reset
check "static page: 200" "$(curl -si $B/frontend/index.html | head -1 | tr -d '\r')" "HTTP/1.1 200 OK"
check "static page: text/html" "$(curl -si $B/frontend/index.html | grep -i '^content-type' | tr -d '\r')" "Content-Type: text/html; charset=UTF-8"
check "request line and Host" "$(curl -sv -o /dev/null $B/frontend/index.html 2>&1 | grep -E '^> (GET|Host)' | tr -d '\r' | tr '\n' '|')" "> GET /frontend/index.html HTTP/1.1|> Host: 127.0.0.1:8250|"
check "HEAD: status only" "$(curl -sI $B/frontend/index.html | head -1 | tr -d '\r')" "HTTP/1.1 200 OK"
check "HEAD: text/html, no body" "$(curl -sI $B/frontend/index.html | grep -ci '^content-type: text/html')|$(curl -s -I $B/frontend/index.html | grep -c '<h1>')" "1|0"
check "static page: Content-Length 241" "$(curl -si $B/frontend/index.html | grep -i '^content-length' | tr -d '\r')" "Content-Length: 241"
check "missing file -> API 404" "$(call GET /frontend/missing.html)" '404 {"error":"No route for GET \/frontend\/missing.html"}'
check "API root: JSON" "$(curl -si $B/ | grep -i '^content-type' | tr -d '\r')" "Content-Type: application/json"
check "API root body" "$(call GET /)" '200 {"app":"Shelfie API","today":"2026-11-13"}'
curl -s -o /dev/null http://127.0.0.1:8251/; check "nothing listens on 8251: curl exit 7" "$?" "7"

echo "02 PHP and the three-tier backend"; reset
check "== vs ===" "$(run week2/compare.php)" '"7" == 7       ==: true  ===: false
"7.0" == "7"   ==: true  ===: false
"abc" == 0     ==: false ===: false
null == 0      ==: true  ===: false
"" == null     ==: true  ===: false
"0" == false   ==: true  ===: false'
check "late fees" "$(run week2/late-fee.php)" '  0 days late: €0.00
  2 days late: €0.00
  3 days late: €0.25
 10 days late: €2.00
 40 days late: €5.00
 -1 days late: Days late cannot be negative
lateFee("10"): TypeError
{"member":"Sara Jukić","book":"Coraline","days_late":10,"fee":2,"returned":null}'
check "without strict_types in the caller: no TypeError" "$(docker exec backend-lab-app sh -c 'sed "/declare(strict_types=1);/d" week2/late-fee.php > /tmp/loose.php && sed -i "s|__DIR__ . \x27/../|\x27/app/|" /tmp/loose.php && php /tmp/loose.php' | grep -cE 'TypeError|"fee":2')" "1"   # 1 = the JSON line ran and no TypeError
jar=$(mktemp)
check "counter: plain variable 1, session counts" "$(for _ in 1 2 3; do curl -s -b "$jar" -c "$jar" $B/week2/counter.php; echo; done)" '{"plain_variable":1,"session":1}
{"plain_variable":1,"session":2}
{"plain_variable":1,"session":3}'
check "counter: a new client starts at 1" "$(curl -s $B/week2/counter.php)" '{"plain_variable":1,"session":1}'
rm -f "$jar"
check "the browser never gets PHP code" "$(curl -s $B/week2/counter.php | grep -c '<?php')" "0"

echo "03 The data access layer"; reset
check "injection demo" "$(run backend/scripts/injection-demo.php)" "Glued SQL:  SELECT name FROM members WHERE email = '' OR '1'='1'
Rows found: 4
Prepared:   NULL"
check "every DAO method" "$(run backend/scripts/try-dao.php)" 'Members: 4, books: 6
Book 2:  {"id":2,"title":"The Hobbit","author":"J. R. R. Tolkien","year":1937,"on_loan":0}
Book 99: NULL
On the shelf: Frankenstein, The Hobbit, The Little Prince
Inserted member id: 5 (integer)
Its columns: id, name, email, joined_on
update() changed: 1 row
Same update again: 0 rows
delete() removed: 1 row
markOnLoan(Dune, already out): 0 rows
markOnLoan(The Hobbit):        1 row
Loan for member 99: refused, SQLSTATE 23000
Frankenstein on_loan after rollback: 0'
check "the script left the baseline" "$(./lab.sh sql 'SELECT COUNT(*) AS n FROM members WHERE id > 4' | grep -E '^\| +[0-9]' | tr -d '| ')" "0"
check "the app account cannot drop tables" "$(docker exec -i backend-lab-db mysql -ushelfie_app -plab-only-app shelfie -e 'DROP TABLE loans' 2>&1 | grep -oE 'ERROR [0-9]+')" "ERROR 1142"

echo "04 Business logic and services"; reset
check "every rule" "$(run backend/scripts/try-services.php)" 'borrow with member_id "abc"............. BadInput 400: member_id must be a whole number of at least 1
borrow for member 99.................... NotFound 404: Member 99 not found
Omar borrows Dune (out)................. Conflict 409: Dune is already on loan
Lejla borrows a 3rd book................ Conflict 409: Lejla Hadžić already has 2 books; return one first
Omar borrows The Hobbit................. OK (id 5)
    due_on: 2026-11-27
return loan 3 (already back)............ Conflict 409: Loan 3 was already returned on 2026-10-20
Sara returns Coraline................... OK (id 4)
    days_late: 10, late_fee: 2
join with an empty name................. BadInput 400: name is required
join as Lejla@Shelfie.test.............. Conflict 409: lejla@shelfie.test is already a member
join as Ana............................. OK (id 5)
    email: ana@shelfie.test, joined_on: 2026-11-13
delete The Hobbit (on loan now)......... Conflict 409: The Hobbit is on loan
delete Matilda (on loan)................ Conflict 409: Matilda is on loan
delete Frankenstein (never lent)........ OK
get book 99............................. NotFound 404: Book 99 not found'
FAKE_OK='PASS: 2 active loans: refused (Test Reader already has 2 books; return one first)
PASS: 1 active loan: allowed, due 2026-11-27'
check "a rule tested with fake DAOs" "$(run backend/scripts/fake-dao-test.php)" "$FAKE_OK"
docker stop backend-lab-db >/dev/null
check "the fake test with MySQL stopped" "$(run backend/scripts/fake-dao-test.php)" "$FAKE_OK"
docker start backend-lab-db >/dev/null
for _ in $(seq 1 60); do docker exec backend-lab-db mysql -h127.0.0.1 -uroot -plab-only-password -e 'SELECT 1' >/dev/null 2>&1 && break; sleep 1; done
# The lab's two edits, made on copies so the real files stay as they are.
in_app() { docker exec backend-lab-app sh -c "cd /app/backend && $1"; }
reset
check "MAX_ACTIVE_LOANS = 3: Lejla's 3rd loan, then Omar's Hobbit" "$(in_app "sed 's/MAX_ACTIVE_LOANS = 2/MAX_ACTIVE_LOANS = 3/' rest/services/LoanService.php > rest/services/.LoanService3.php && sed -e 's|LoanService.php|.LoanService3.php|' scripts/try-services.php > scripts/.try3.php && php scripts/.try3.php | sed -n 4,5p; rm -f rest/services/.LoanService3.php scripts/.try3.php")" 'Lejla borrows a 3rd book................ OK (id 5)
Omar borrows The Hobbit................. Conflict 409: The Hobbit is already on loan'
check "a broken fake makes the test fail" "$(in_app "sed '0,/new FakeLoans(2)/s//new FakeLoans(1)/' scripts/fake-dao-test.php > scripts/.fake1.php && php scripts/.fake1.php | head -1; rm -f scripts/.fake1.php")" "FAIL: 2 active loans: refused"
reset

echo "05 Routes, JSON and status codes"; reset
check "composer.lock pins FlightPHP 3.19.5" "$(docker exec -w /app/backend backend-lab-app composer show flightphp/core 2>/dev/null | grep '^versions' | tr -d ' *')" "versions:v3.19.5"
check "GET /books: 6 books" "$(curl -s $B/books | php -r 'echo count(json_decode(stream_get_contents(STDIN)));')" "6"
check "GET /books?available=1" "$(curl -s "$B/books?available=1" | php -r 'echo implode(", ", array_column(json_decode(stream_get_contents(STDIN), true), "title"));')" "Frankenstein, The Hobbit, The Little Prince"
check "GET /books?q=the" "$(curl -s "$B/books?q=the" | php -r 'echo implode(", ", array_column(json_decode(stream_get_contents(STDIN), true), "title"));')" "The Hobbit, The Little Prince"
check "GET /books?q=a" "$(call GET '/books?q=a')" '400 {"error":"q must be 2 to 50 characters"}'
check "injection in ?q= finds nothing" "$(call GET '/books?q=%27%20OR%201%3D1%20--%20')" "200 []"
check "GET /books/2" "$(call GET /books/2)" '200 {"id":2,"title":"The Hobbit","author":"J. R. R. Tolkien","year":1937,"on_loan":0}'
check "GET /books/99" "$(call GET /books/99)" '404 {"error":"Book 99 not found"}'
check "GET /books/abc" "$(call GET /books/abc)" '404 {"error":"No route for GET \/books\/abc"}'
check "PATCH /books/2" "$(call PATCH /books/2)" '405 {"error":"PATCH is not allowed on \/books\/2"}'
check "DELETE /books/2 (history)" "$(call DELETE /books/2)" '409 {"error":"The Hobbit has loan history and cannot be deleted"}'
check "DELETE /books/3 (on loan)" "$(call DELETE /books/3)" '409 {"error":"Matilda is on loan"}'
check "DELETE /books/6" "$(call DELETE /books/6)" '200 {"message":"Book deleted"}'
check "POST /loans: Omar, The Hobbit" "$(call POST /loans '{"member_id":2,"book_id":2}')" '201 {"id":5,"member_id":2,"book_id":2,"borrowed_on":"2026-11-13","due_on":"2026-11-27","returned_on":null,"member":"Omar Kurtovi\u0107","book":"The Hobbit"}'
check "POST /loans again" "$(call POST /loans '{"member_id":2,"book_id":2}')" '409 {"error":"The Hobbit is already on loan"}'
check "POST /loans: Lejla's 3rd" "$(call POST /loans '{"member_id":1,"book_id":4}')" '409 {"error":"Lejla Had\u017ei\u0107 already has 2 books; return one first"}'
check "POST /loans: bad member_id" "$(call POST /loans '{"member_id":"x","book_id":4}')" '400 {"error":"member_id must be a whole number of at least 1"}'
check "POST /loans: due_on from the client is ignored" "$(call POST /loans '{"member_id":3,"book_id":4,"due_on":"2027-12-31"}' | grep -o '"due_on":"[^"]*"')" '"due_on":"2026-11-27"'
check "PUT /loans/4/return" "$(call PUT /loans/4/return)" '200 {"id":4,"member_id":3,"book_id":5,"borrowed_on":"2026-10-20","due_on":"2026-11-03","returned_on":"2026-11-13","member":"Sara Juki\u0107","book":"Coraline","days_late":10,"late_fee":2}'
check "PUT /loans/4/return again" "$(call PUT /loans/4/return)" '409 {"error":"Loan 4 was already returned on 2026-11-13"}'
check "GET /members/4/loans" "$(call GET /members/4/loans)" "200 []"
check "GET /members/9/loans" "$(call GET /members/9/loans)" '404 {"error":"Member 9 not found"}'
check "POST /members" "$(call POST /members '{"name":"Ana Perić","email":"ANA@shelfie.test"}')" '201 {"id":5,"name":"Ana Peri\u0107","email":"ana@shelfie.test","joined_on":"2026-11-13"}'
check "POST /members again" "$(call POST /members '{"name":"Ana Perić","email":"ana@shelfie.test"}')" '409 {"error":"ana@shelfie.test is already a member"}'
check "POST without the JSON header" "$(curl -s -w ' %{http_code}' -X POST $B/members --data '{"name":"Ana","email":"a@b.test"}')" '{"error":"name is required"} 400'
docker stop backend-lab-db >/dev/null
check "database down -> 500, no details" "$(call GET /books)" '500 {"error":"Something went wrong on the server"}'
check "the details are in the server log" "$(./lab.sh logs 2>&1 | grep -q 'PDOException' && echo yes)" "yes"
docker start backend-lab-db >/dev/null
for _ in $(seq 1 60); do docker exec backend-lab-db mysql -h127.0.0.1 -uroot -plab-only-password -e 'SELECT 1' >/dev/null 2>&1 && break; sleep 1; done

reset
echo; echo "$pass passed, $fail failed"
[ "$fail" -eq 0 ]

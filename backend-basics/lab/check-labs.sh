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
# call METHOD PATH [JSON] [TOKEN] -> "status body"
call() {
  local body; body=$(mktemp)
  local code; code=$(curl -s -o "$body" -w '%{http_code}' -X "$1" "$B$2" ${3:+-H "Content-Type: application/json" --data "$3"} ${4:+-H "Authorization: Bearer $4"})
  printf '%s %s' "$code" "$(cat "$body")"; rm -f "$body"
}
# token NAME -> a fresh token for a seeded test-only account
token() { curl -s -X POST "$B/auth/login" -H 'Content-Type: application/json' --data "{\"email\":\"$1@shelfie.test\",\"password\":\"shelfie-lab-pass\"}" | php -r 'echo json_decode(stream_get_contents(STDIN))->token ?? "";'; }
json() { php -r "\$d = json_decode(stream_get_contents(STDIN), true); $1"; }   # json 'echo count($d);' reads stdin
applog() { docker logs backend-lab-app 2>&1; }
in_app() { docker exec backend-lab-app sh -c "cd /app/backend && $1"; }
plain() { sed $'s/\x1b\\[[0-9;]*m//g'; }   # strip PHPUnit's colours

# Weeks 1-5 were written before the API had locks, so they run with the lab set to week 5.
./lab.sh week 5 >/dev/null; ./lab.sh catalogue up >/dev/null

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

echo "06 OpenAPI and external APIs"; ./lab.sh week 6 >/dev/null; reset
check "the document: OpenAPI 3.0.0, 11 paths" "$(curl -s $B/backend/docs/openapi.php | json 'echo $d["openapi"], " ", count($d["paths"]);')" "3.0.0 11"
check "the document: five tags" "$(curl -s $B/backend/docs/openapi.php | json '$t = []; foreach ($d["paths"] as $ops) foreach ($ops as $op) $t[] = $op["tags"][0]; echo implode(",", array_unique($t));')" "auth,api,books,loans,members"
check "GET /books/{id} documents 200 and 404" "$(curl -s $B/backend/docs/openapi.php | json 'echo implode(",", array_diff(array_keys($d["paths"]["/books/{id}"]["get"]["responses"]), [401]));')" "200,404"
check "Swagger UI page: 200" "$(curl -s -o /dev/null -w '%{http_code}' $B/backend/docs/index.html)" "200"
check "routes and docs agree" "$(run backend/scripts/check-docs.php)" "13 routes, 13 documented operations
Not documented: none
Documented, no route: none"
check "an undocumented route is reported (exit 1)" "$(in_app "printf '%s\n' '<?php' \"Flight::route('GET /members/@id:[0-9]+', fn(\\\$id) => 1);\" > rest/routes/ZzExtra.php; php scripts/check-docs.php; echo exit=\$?; rm -f rest/routes/ZzExtra.php")" "14 routes, 13 documented operations
Not documented: GET /members/{id}
Documented, no route: none
exit=1"
check "Try it out on GET /books/2 (no token in week 6)" "$(call GET /books/2 | cut -c1-32)" '200 {"id":2,"title":"The Hobbit"'
check "catalogue: Dune" "$(call GET /books/1/catalogue)" '200 {"book_id":1,"title":"Dune","found":true,"language":"English","subjects":["science fiction","ecology"]}'
check "catalogue: Coraline not in it" "$(call GET /books/5/catalogue)" '200 {"book_id":5,"title":"Coraline","found":false}'
check "catalogue: book 99" "$(call GET /books/99/catalogue)" '404 {"error":"Book 99 not found"}'
check "catalogue: The Little Prince" "$(call GET /books/4/catalogue)" '200 {"book_id":4,"title":"The Little Prince","found":true,"language":"French","subjects":["fable","friendship"]}'
./lab.sh catalogue down >/dev/null
check "catalogue down: 503" "$(call GET /books/1/catalogue)" '503 {"error":"The catalogue is not available right now. Try again later."}'
check "catalogue down: /books still 200 with 6" "$(curl -s -o /dev/null -w '%{http_code}' $B/books)|$(curl -s $B/books | json 'echo count($d);')" "200|6"
check "catalogue down: the log says why" "$(applog | grep -c 'CATALOGUE FAILED cURL: Could not resolve host: catalogue.invalid')" "1"
./lab.sh catalogue slow >/dev/null
t0=$(date +%s); out=$(call GET /books/1/catalogue); t=$(( $(date +%s) - t0 ))
check "catalogue slow: 503" "$out" '503 {"error":"The catalogue is not available right now. Try again later."}'
check "catalogue slow: gave up after about 3 s, not 6" "$([ "$t" -ge 2 ] && [ "$t" -le 4 ] && echo yes || echo "no ($t s)")" "yes"
check "catalogue slow: the log says timed out" "$(applog | grep -c 'CATALOGUE FAILED cURL: Operation timed out after 3')" "1"
./lab.sh catalogue broken >/dev/null
check "catalogue broken: 503" "$(call GET /books/1/catalogue | cut -c1-4)" "503 "
check "catalogue broken: the log says not JSON" "$(applog | grep -c 'CATALOGUE FAILED the answer is not JSON')" "1"
./lab.sh catalogue up >/dev/null
check "Try it out on DELETE is real: 5 books left" "$(call DELETE /books/6)|$(curl -s $B/books | json 'echo count($d);')" '200 {"message":"Book deleted"}|5'

echo "07 Middleware and authentication"; ./lab.sh week 7 >/dev/null; reset
check "four bcrypt hashes, cost 12, 60 characters" "$(./lab.sh sql "SELECT CONCAT(id, ' ', role, ' ', LEFT(password_hash, 7), ' ', LENGTH(password_hash)) AS r FROM members" | grep -oE '[0-9] (member|librarian) \$2y\$12\$ 60' | tr '\n' '|')" '1 member $2y$12$ 60|2 member $2y$12$ 60|3 member $2y$12$ 60|4 librarian $2y$12$ 60|'
check "same password, 4 different hashes" "$(./lab.sh sql 'SELECT COUNT(DISTINCT password_hash) AS different FROM members' | grep -oE '^\| +[0-9]+' | tr -d '| ')" "4"
login=$(call POST /auth/login '{"email":"Lejla@shelfie.test","password":"shelfie-lab-pass"}')
check "login: 200 and the member" "$(echo "$login" | cut -d' ' -f1)|$(echo "$login" | cut -d' ' -f2- | json 'echo json_encode($d["member"]);')" '200|{"id":1,"name":"Lejla Had\u017ei\u0107","email":"lejla@shelfie.test","role":"member"}'
L=$(echo "$login" | cut -d' ' -f2- | json 'echo $d["token"];')
check "the token has three parts and starts eyJ0eXAiOiJKV1Qi" "$(echo "$L" | awk -F. '{print NF}')|$(echo "$L" | cut -c1-16)" "3|eyJ0eXAiOiJKV1Qi"
check "wrong password" "$(call POST /auth/login '{"email":"lejla@shelfie.test","password":"x"}')" '401 {"error":"Invalid email or password"}'
check "unknown email: the same answer" "$(call POST /auth/login '{"email":"nobody@shelfie.test","password":"x"}')" '401 {"error":"Invalid email or password"}'
check "payload: member, exp - iat = 3600, nothing else" "$(echo "$L" | cut -d. -f2 | php -r '$d = json_decode(base64_decode(strtr(stream_get_contents(STDIN), "-_", "+/")), true); echo json_encode($d["member"]), " ", $d["exp"] - $d["iat"], " ", implode(",", array_keys($d));')" '{"id":1,"name":"Lejla Had\u017ei\u0107","role":"member"} 3600 member,iat,exp'
check "no token: 401" "$(call GET /books)" '401 {"error":"Missing authentication token"}'
check "with the token: 6 books" "$(curl -s -H "Authorization: Bearer $L" $B/books | json 'echo count($d);')" "6"
check "GET /auth/me" "$(call GET /auth/me '' "$L")" '200 {"id":1,"name":"Lejla Had\u017ei\u0107","role":"member"}'
T=$(php -r '[$h,$p,$s]=explode(".",$argv[1]); $d=json_decode(base64_decode(strtr($p,"-_","+/")),true); $d["member"]["role"]="librarian"; echo $h,".",rtrim(strtr(base64_encode(json_encode($d)),"+/","-_"),"="),".",$s;' "$L")
check "role changed in the payload: 401" "$(call GET /books '' "$T")" '401 {"error":"Invalid authentication token"}'
check "expired token: 401" "$(call GET /books '' "$(run backend/scripts/expired-token.php)")" '401 {"error":"Your session has expired. Please log in again"}'
check "register ignores role" "$(call POST /auth/register '{"name":"Ana Perić","email":"ana@shelfie.test","password":"ana-secret-1","role":"librarian"}')" '201 {"id":5,"name":"Ana Peri\u0107","email":"ana@shelfie.test","joined_on":"2026-11-13"}'
check "Ana logs in as a member" "$(call POST /auth/login '{"email":"ana@shelfie.test","password":"ana-secret-1"}' | cut -d' ' -f2- | json 'echo $d["member"]["role"];')" "member"
check "short password: 400" "$(call POST /auth/register '{"name":"Ana","email":"ana3@shelfie.test","password":"short"}')" '400 {"error":"password must be 8 to 72 characters"}'
check "log: LOGIN, LOGIN FAILED, 401 line" "$(applog | grep -c 'LOGIN member=1 role=member')$(applog | grep -c 'LOGIN FAILED email=nobody@shelfie.test')$(applog | grep -c 'ERROR GET /books 401 member=- role=- Missing authentication token')" "111"
check "log: never the password or the token" "$(applog | grep -c -e 'shelfie-lab-pass' -e 'ana-secret-1' -e "${L:0:40}")" "0"
check "lab: Lejla borrows in Omar's name (the gap)" "$(call POST /loans '{"member_id":2,"book_id":4}' "$L" | grep -oE '^201|"member_id":2|"member":"Omar Kurtovi\\u0107"' | tr '\n' ' ')" '201 "member_id":2 "member":"Omar Kurtovi\u0107" '
check "lab: Lejla deletes book 6 (the gap)" "$(call DELETE /books/6 '' "$L")" '200 {"message":"Book deleted"}'
check "lab: Lejla reads Sara's loans (the gap)" "$(call GET /members/3/loans '' "$L" | cut -c1-38)" '200 [{"id":4,"member_id":3,"book_id":5'
check "lab: token without Bearer" "$(curl -s -w ' %{http_code}' -H "Authorization: $L" $B/books)" '{"error":"Missing authentication token"} 401'

echo "08 Authorization and logging"; ./lab.sh week 8 >/dev/null; reset
L=$(token lejla); S=$(token sara); O=$(token omar); V=$(token vedran)
check "member deletes a book: 403" "$(call DELETE /books/6 '' "$L")" '403 {"error":"You do not have permission to do this"}'
check "no token: 401 before 403" "$(call DELETE /books/6)" '401 {"error":"Missing authentication token"}'
check "librarian deletes it" "$(call DELETE /books/6 '' "$V")" '200 {"message":"Book deleted"}'
check "Lejla returns Sara's loan: 403" "$(call PUT /loans/4/return '' "$L")" '403 {"error":"You can only return your own loans"}'
check "Sara returns it: fee 2" "$(call PUT /loans/4/return '' "$S" | grep -oE '^200|"days_late":10,"late_fee":2' | tr '\n' ' ')" '200 "days_late":10,"late_fee":2 '
check "Lejla reads member 3's loans: 403" "$(call GET /members/3/loans '' "$L")" '403 {"error":"You can only see your own loans"}'
check "Lejla reads member 9's loans: also 403" "$(call GET /members/9/loans '' "$L")" '403 {"error":"You can only see your own loans"}'
check "Lejla's own loans: Dune, Matilda" "$(curl -s -H "Authorization: Bearer $L" $B/members/1/loans | json 'echo implode(", ", array_column($d, "book"));')" "Dune, Matilda"
check "librarian, member 9: 404" "$(call GET /members/9/loans '' "$V")" '404 {"error":"Member 9 not found"}'
check "Omar asks for Sara's id: the loan is his" "$(call POST /loans '{"member_id":3,"book_id":4}' "$O" | grep -oE '^201|"member_id":2|"member":"Omar Kurtovi\\u0107"' | tr '\n' ' ')" '201 "member_id":2 "member":"Omar Kurtovi\u0107" '
check "GET /loans: Sara 1, Vedran 5" "$(curl -s -H "Authorization: Bearer $S" $B/loans | json 'echo count($d);') $(curl -s -H "Authorization: Bearer $V" $B/loans | json 'echo count($d);')" "1 5"
check "Sara's list is only hers (SQL filter)" "$(curl -s -H "Authorization: Bearer $S" $B/loans | json 'echo implode(",", array_unique(array_column($d, "member_id")));')" "3"
check "librarian registers a walk-in" "$(call POST /members '{"name":"Ana Perić","email":"ana@shelfie.test"}' "$V")" '201 {"id":5,"name":"Ana Peri\u0107","email":"ana@shelfie.test","joined_on":"2026-11-13"}'
check "a member cannot" "$(call POST /members '{"name":"Ana Perić","email":"ana2@shelfie.test"}' "$L")" '403 {"error":"You do not have permission to do this"}'
check "the walk-in has no password: 401" "$(call POST /auth/login '{"email":"ana@shelfie.test","password":"anything"}')" '401 {"error":"Invalid email or password"}'
check "log: one line per refusal" "$(applog | grep -c 'ERROR DELETE /books/6 403 member=1 role=member You do not have permission to do this')$(applog | grep -c 'ERROR PUT /loans/4/return 403 member=1 role=member You can only return your own loans')" "11"
reset; S=$(token sara); O=$(token omar); V=$(token vedran); L=$(token lejla)
check "lab: Sara reads Lejla's loans" "$(call GET /members/1/loans '' "$S")" '403 {"error":"You can only see your own loans"}'
check "lab: Sara returns Lejla's loan" "$(call PUT /loans/1/return '' "$S")" '403 {"error":"You can only return your own loans"}'
./lab.sh sql "UPDATE members SET role = 'librarian' WHERE id = 2" >/dev/null
check "lab: Omar promoted, old token" "$(call DELETE /books/6 '' "$O")" '403 {"error":"You do not have permission to do this"}'
check "lab: Omar promoted, new token" "$(call DELETE /books/6 '' "$(token omar)")" '200 {"message":"Book deleted"}'
check "lab: return without a token" "$(call PUT /loans/4/return)" '401 {"error":"Missing authentication token"}'
check "lab: Lejla returns loan 4" "$(call PUT /loans/4/return '' "$L")" '403 {"error":"You can only return your own loans"}'
check "lab: Vedran lends to Sara" "$(call POST /loans '{"member_id":3,"book_id":4}' "$V" | grep -oE '^201|"member_id":3|"member":"Sara Juki\\u0107"' | tr '\n' ' ')" '201 "member_id":3 "member":"Sara Juki\u0107" '

echo "09 API testing"; ./lab.sh week 9 >/dev/null; reset
check "composer test" "$(in_app 'composer test 2>&1' | plain | tail -1)" "OK (13 tests, 21 assertions)"
docker stop backend-lab-db >/dev/null
check "unit tests without MySQL" "$(in_app 'composer test 2>&1' | plain | tail -1)" "OK (13 tests, 21 assertions)"
docker start backend-lab-db >/dev/null
for _ in $(seq 1 60); do docker exec backend-lab-db mysql -h127.0.0.1 -uroot -plab-only-password -e 'SELECT 1' >/dev/null 2>&1 && break; sleep 1; done
reset
check "composer test:api" "$(in_app 'composer test:api 2>&1' | plain | tail -1)" "OK (7 tests, 15 assertions)"
check "one test with --filter" "$(in_app 'vendor/bin/phpunit --filter test_a_member_cannot_return_someone_elses_loan 2>&1' | plain | tail -1)" "OK (1 test, 2 assertions)"
# The planted bugs are made in the real files and undone right after; the next-but-one check proves they are gone.
in_app "sed -i 's/MAX_ACTIVE_LOANS = 2/MAX_ACTIVE_LOANS = 3/' rest/services/LoanService.php"; reset
check "bug: limit 3 -> unit red" "$(in_app 'composer test 2>&1' | plain | grep -E '^1\)|^Tests:' | tr '\n' '|')" "1) LoanServiceTest::test_a_member_with_two_active_loans_cannot_borrow_a_third|Tests: 13, Assertions: 19, Failures: 1.|"
check "bug: limit 3 -> API green" "$(in_app 'composer test:api 2>&1' | plain | tail -1)" "OK (7 tests, 15 assertions)"
in_app "sed -i 's/MAX_ACTIVE_LOANS = 3/MAX_ACTIVE_LOANS = 2/' rest/services/LoanService.php"
in_app "sed -i '/Book deleted/{n;s/})->addMiddleware(onlyFor(\[Roles::LIBRARIAN\]));/});/;}' rest/routes/routes.php"; reset
check "bug: no RoleMiddleware -> unit green" "$(in_app 'composer test 2>&1' | plain | tail -1)" "OK (13 tests, 21 assertions)"
check "bug: no RoleMiddleware -> API red" "$(in_app 'composer test:api 2>&1' | plain | grep -E '^1\)|^Failed asserting' | tr '\n' '|')" "1) AccessApiTest::test_a_member_cannot_delete_a_book|Failed asserting that 200 is identical to 403.|"
in_app "sed -i '/Book deleted/{n;s/^});$/})->addMiddleware(onlyFor([Roles::LIBRARIAN]));/;}' rest/routes/routes.php"
check "the planted bugs are undone" "$(git diff --stat -- app/backend/rest | tail -1)" ""
check "lab: one day late -> the test is wrong" "$(in_app "sed 's/\x27capped\x27 => \[40, 5.0\]\]/\x27capped\x27 => [40, 5.0], \x27one day late\x27 => [1, 0.25]]/' tests/unit/LateFeeTest.php > /tmp/LateFeeTest.php && vendor/bin/phpunit --bootstrap tests/bootstrap.php /tmp/LateFeeTest.php 2>&1" | plain | grep -E '^Failed asserting')" "Failed asserting that 0.0 is identical to 0.25."
check "lab: no server -> skipped, not failed" "$(docker exec -e API_URL=http://127.0.0.1:9 -w /app/backend backend-lab-app vendor/bin/phpunit --testsuite api --display-skipped 2>&1 | plain | grep -E 'not running|^Tests:' | sort -u | tr '\n' '|')" "Tests: 7, Assertions: 0, Skipped: 7.|The API is not running at http://127.0.0.1:9|"
reset

echo "10 Ajax: frontend meets backend"; ./lab.sh week 10 >/dev/null; reset
check "app.html and its scripts are served" "$(for f in app.html ajax-examples.html js/auth.js js/rest-client.js js/app.js; do curl -s -o /dev/null -w '%{http_code} ' $B/frontend/$f; done)" "200 200 200 200 200 "
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; [ -x "$CHROME" ] || CHROME=$(command -v google-chrome || command -v chromium || true)
profile=$(mktemp -d)
probe=$("$CHROME" --headless=new --disable-gpu --user-data-dir="$profile" --virtual-time-budget=15000 --dump-dom $B/frontend/probe.html 2>/dev/null | sed -n '/<pre id="out">/,/<\/pre>/p' | sed 's/<[^>]*>//g; s/&quot;/"/g')
rm -rf "$profile"
check "the RestClient probe in headless Chrome (needs internet for jQuery)" "$probe" 'order: A C B
no token: 401 Missing authentication token
wrong password: 401 Invalid email or password, token saved: false
member from token: Lejla Hadžić (member)
books: 6
member deletes: 403 You do not have permission to do this
third loan: 409 Lejla Hadžić already has 2 books; return one first
omar borrows: The Hobbit, due 2026-11-27
omar'"'"'s loans: The Hobbit, The Hobbit
changed token: notice "Invalid authentication token", token removed: true
header named Authentication: 401 Missing authentication token'
reset; S=$(token sara)
check "lab: Sara returns Coraline (the app's PUT)" "$(call PUT /loans/4/return '' "$S" | grep -oE '^200|"late_fee":2' | tr '\n' ' ')" '200 "late_fee":2 '

reset
./lab.sh week 10 >/dev/null; ./lab.sh catalogue up >/dev/null   # leave the finished app running
echo; echo "$pass passed, $fail failed"
[ "$fail" -eq 0 ]

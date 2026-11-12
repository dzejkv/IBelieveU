#!/bin/bash
# Runs every lab in "How Normal Works" against the lab API and checks the expected outcomes
# from the lesson answer keys. Needs the lab running (./normal/lab/lab.sh start ...) plus curl and jq.
# It resets the database before each lesson and once more at the end, so it leaves the baseline behind.
#   ./normal/lab/check-labs.sh
set -uo pipefail
cd "$(dirname "$0")"

API=http://localhost:8190/api
JSON='Content-Type: application/json'
pass=0; fail=0

check() { # label actual expected
  if [ "$2" == "$3" ]; then pass=$((pass+1)); printf '  ok    %s\n' "$1"
  else fail=$((fail+1)); printf '  FAIL  %s: got "%s", expected "%s"\n' "$1" "$2" "$3"; fi
}
reset() { ./lab.sh reset >/dev/null; }
token() { curl -s -X POST "$API/auth/login" -H "$JSON" -d "{\"email\":\"$1\",\"password\":\"$2\"}" | jq -r .token; }
# call METHOD PATH TOKEN [BODY] -> prints "STATUS BODY"
call() {
  local args=(-s -o /tmp/normal-lab-body -w '%{http_code}' -X "$1" "$API$2" -H "$JSON")
  [ -n "$3" ] && args+=(-H "Authorization: Bearer $3")
  [ -n "${4:-}" ] && args+=(-d "$4")
  local status; status=$(curl "${args[@]}")
  echo "$status $(cat /tmp/normal-lab-body)"
}
status() { echo "${1%% *}"; }
body()   { echo "${1#* }"; }
balance() { ./lab.sh sql "SELECT balance FROM users WHERE id=$1" | sed -n 4p | tr -d '| '; }
count()   { ./lab.sh sql "SELECT COUNT(*) FROM $1" | sed -n 4p | tr -d '| '; }
login_all() { AMINA=$(token amina@nummo.com 'User123!'); TARIK=$(token tarik@nummo.com 'User123!'); ADMIN=$(token admin@nummo.com 'Admin123!'); }

echo "Baseline"; reset; login_all
check "Amina starts with 250.00" "$(balance 2)" "250.00"
check "Tarik starts with 120.00" "$(balance 3)" "120.00"
check "5 seed transactions" "$(count transactions)" "5"

echo "01 Opening the app"
r=$(call GET /me "$AMINA"); check "GET /api/me balance field" "$(body "$r" | jq -r .balance)" "250.00"
r=$(call GET /me/spending "$AMINA"); check "spending rows" "$(body "$r" | jq -c '[.[].category]')" '["Shopping","Food"]'

echo "02 A new account"
r=$(call POST /auth/register "" '{"name":"Lejla Lab","email":"Lejla@Normal.test","password":"Lab123!","role":"admin","balance":1000}')
check "register -> 201" "$(status "$r")" "201"
check "role forced to user" "$(body "$r" | jq -r .user.role)" "user"
check "balance forced to 0.00" "$(body "$r" | jq -r .user.balance)" "0.00"
check "email lowercased" "$(body "$r" | jq -r .user.email)" "lejla@normal.test"
LEJLA=$(body "$r" | jq -r .token)
r=$(call POST /transactions "$LEJLA" '{"receiver_id":2,"amount":1}'); check "send €1 with €0 -> 400" "$r" '400 {"error":"Insufficient balance"}'
r=$(call POST /auth/register "" '{"name":"Amina Two","email":"amina@nummo.com","password":"Lab123!"}'); check "duplicate email -> 409" "$(status "$r")" "409"

echo "03 Who are you?"
r=$(call GET /transactions ""); check "no token -> 401" "$r" '401 {"error":"You need to log in first"}'
r=$(call GET /transactions "abc.def.ghi"); check "bad token -> 401" "$(status "$r")" "401"
r=$(call POST /auth/login "" '{"email":"amina@nummo.com","password":"wrong"}'); check "wrong password -> 401" "$r" '401 {"error":"Wrong email or password"}'
r=$(call GET /transactions/3 "$TARIK"); check "Tarik reads Amina's merchant payment -> 403" "$r" '403 {"error":"You do not have access to this transaction"}'
r=$(call GET /transactions/1 "$TARIK"); check "Tarik reads a payment he received -> 200" "$(status "$r")" "200"
r=$(call GET /transactions/999 "$TARIK"); check "missing id -> 404" "$(status "$r")" "404"

echo "04 Contacts"; reset; login_all
LEJLA=$(body "$(call POST /auth/register "" '{"name":"Lejla Lab","email":"lejla@normal.test","password":"Lab123!"}')" | jq -r .token)
r=$(call POST /contacts "$LEJLA" '{"email":"tarik@nummo.com"}'); check "Lejla adds Tarik -> 201 accepted" "$(status "$r") $(body "$r" | jq -r .status)" "201 accepted"
r=$(call GET /contacts "$TARIK"); check "Tarik still sees only Amina" "$(body "$r" | jq -c '[.[].friend_name]')" '["Amina Hodzic"]'
r=$(call POST /contacts "$LEJLA" '{"email":"tarik@nummo.com"}'); check "adding twice -> 409" "$(status "$r")" "409"
call PUT /contacts/1 "$AMINA" '{"status":"blocked"}' >/dev/null
r=$(call POST /transactions "$AMINA" '{"receiver_id":3,"amount":1}'); check "API still lets Amina pay a blocked contact" "$(status "$r")" "201"

echo "05 Amina sends Tarik €12.50"; reset; login_all
r=$(call POST /transactions "$AMINA" '{"receiver_id":3,"amount":12.50,"category_id":1,"note":"Lab lunch"}')
check "POST -> 201 completed" "$(status "$r") $(body "$r" | jq -r .status)" "201 completed"
check "new transaction id is 6" "$(body "$r" | jq -r .id)" "6"
check "Amina 237.50" "$(balance 2)" "237.50"
check "Tarik 132.50" "$(balance 3)" "132.50"
check "exactly one new row (6 total)" "$(count transactions)" "6"

echo "06 Failure and pending"; reset; login_all
r=$(call POST /transactions "$AMINA" '{"receiver_id":3,"amount":1000}'); check "€1000 -> 400" "$r" '400 {"error":"Insufficient balance"}'
check "no row stored (still 5)" "$(count transactions)" "5"
r=$(call POST /transactions "$AMINA" '{"receiver_id":3,"amount":1000,"status":"pending","note":"Too big"}'); check "€1000 as pending -> 201 pending" "$(status "$r") $(body "$r" | jq -r .status)" "201 pending"
check "pending moved no money" "$(balance 2)" "250.00"
r=$(call PUT /transactions/6 "$AMINA" '{"status":"completed"}'); check "completing it -> 400" "$(status "$r")" "400"
r=$(call GET /transactions/6 "$AMINA"); check "it stays pending" "$(body "$r" | jq -r .status)" "pending"
r=$(call PUT /transactions/5 "$AMINA" '{"status":"completed"}'); check "complete seed pending €40 -> 200" "$(status "$r")" "200"
check "Amina 210.00" "$(balance 2)" "210.00"
check "Tarik 160.00" "$(balance 3)" "160.00"
r=$(call DELETE /transactions/5 "$AMINA"); check "delete completed -> 409" "$(status "$r")" "409"

echo "07 Requests"; reset; login_all
r=$(call POST /payment-requests "$AMINA" '{"payer_id":3,"amount":8,"note":"Coffee"}'); check "request -> 201 pending, id 3" "$(status "$r") $(body "$r" | jq -r '.status,.id' | tr '\n' ' ')" "201 pending 3 "
check "request moved no money" "$(balance 2) $(balance 3)" "250.00 120.00"
r=$(call PUT /payment-requests/3 "$AMINA" '{"status":"paid"}'); check "Amina cannot pay her own request" "$(status "$r")" "403"
r=$(call PUT /payment-requests/3 "$TARIK" '{"amount":1}'); check "Tarik cannot edit the amount" "$(status "$r")" "403"
r=$(call PUT /payment-requests/3 "$TARIK" '{"status":"paid"}'); check "Tarik pays -> paid" "$(body "$r" | jq -r .status)" "paid"
check "Amina 258.00, Tarik 112.00" "$(balance 2) $(balance 3)" "258.00 112.00"
r=$(call GET /transactions/6 "$AMINA"); check "settlement sender 3 -> receiver 2" "$(body "$r" | jq -r '"\(.sender_id)->\(.receiver_id) \(.note)"')" "3->2 Payment request #3: Coffee"
call POST /payment-requests "$AMINA" '{"payer_id":3,"amount":5,"note":"Snacks"}' >/dev/null
r=$(call PUT /payment-requests/4 "$TARIK" '{"status":"declined"}'); check "second request declined" "$(body "$r" | jq -r .status)" "declined"
check "decline moved no money, no new row" "$(balance 2) $(balance 3) $(count transactions)" "258.00 112.00 6"

echo "08 Merchant"; reset; login_all
r=$(call POST /transactions "$AMINA" '{"merchant_id":1,"amount":20,"note":"Lab groceries"}')
check "category comes from Bingo Market" "$(body "$r" | jq -r '"\(.category_id) \(.category_name) \(.receiver_id)"')" "3 Shopping null"
check "Amina 230.00, Tarik untouched" "$(balance 2) $(balance 3)" "230.00 120.00"
r=$(call GET "/transactions?category_id=3" "$AMINA"); check "Shopping filter shows ids 6 and 3" "$(body "$r" | jq -c '[.[].id]')" "[6,3]"

echo "09 History"; reset; login_all
call POST /transactions "$AMINA" '{"receiver_id":3,"amount":12.50,"category_id":1,"note":"Lab lunch"}' >/dev/null
r=$(call GET /transactions "$AMINA"); check "Amina sees 6,5,3,2,1" "$(body "$r" | jq -c '[.[].id]')" "[6,5,3,2,1]"
r=$(call GET /transactions "$TARIK"); check "Tarik sees 6,5,4,2,1" "$(body "$r" | jq -c '[.[].id]')" "[6,5,4,2,1]"
r=$(call GET "/transactions?status=completed" "$AMINA"); check "completed filter drops pending 5" "$(body "$r" | jq -c '[.[].id]')" "[6,3,2,1]"
r=$(call GET "/transactions?user_id=1" "$AMINA"); check "user_id filter ignored for normal users" "$(body "$r" | jq -c '[.[].id]')" "[6,5,3,2,1]"

echo "10 Dashboard numbers (baseline)"; reset; login_all
r=$(call GET /transactions "$AMINA")
check "received this month 20.00 (in cents)" "$(body "$r" | jq '[.[]|select(.status=="completed" and .receiver_id==2)|.amount|tonumber]|add*100|round')" "2000"
check "spent this month 48.40 (in cents)" "$(body "$r" | jq '[.[]|select(.status=="completed" and .sender_id==2)|.amount|tonumber]|add*100|round')" "4840"
r=$(call GET /me/spending "$TARIK"); check "Tarik's chart" "$(body "$r" | jq -c .)" '[{"category":"Entertainment","total":"20.00"},{"category":"Transport","total":"1.80"}]'

echo "11 Currency"
r=$(call PUT /me "$TARIK" '{"currency":"gbp","balance":9999,"role":"admin"}'); check "display currency GBP, balance and role untouched" "$(body "$r" | jq -r '"\(.currency) \(.balance) \(.role)"')" "GBP 120.00 user"
r=$(call GET /transactions/1 "$TARIK"); check "stored payment still EUR 12.50" "$(body "$r" | jq -r '"\(.currency) \(.amount)"')" "EUR 12.50"
r=$(call GET "/rates/convert?amount=10&from=EUR&to=XYZ" ""); check "unknown currency -> 400" "$(status "$r")" "400"

echo "12 Admin"; reset; login_all
r=$(call GET /users "$TARIK"); check "Tarik lists users -> 403" "$r" '403 {"error":"You do not have permission to do this"}'
r=$(call GET /users "$ADMIN"); check "admin lists users -> 3" "$(body "$r" | jq length)" "3"
r=$(call POST /categories "$TARIK" '{"name":"Lab Disposable"}'); check "Tarik creates category -> 403" "$(status "$r")" "403"
r=$(call POST /categories "$ADMIN" '{"name":"Lab Disposable"}'); check "admin creates category -> 201" "$(status "$r")" "201"
r=$(call DELETE /categories/7 "$ADMIN"); check "admin deletes it -> 200" "$(status "$r")" "200"
r=$(call DELETE /users/1 "$ADMIN"); check "admin cannot delete self -> 409" "$(status "$r")" "409"

echo "13 Diagnosis (logs)"; reset; login_all
call POST /transactions "$TARIK" '{"receiver_id":2,"amount":500}' >/dev/null
call GET /transactions/3 "$TARIK" >/dev/null
LOGS=$(./lab.sh logs)
check "a 400 is in info.log" "$(grep -q 'INFO POST /api/transactions 400 user=3' <<<"$LOGS" && echo yes)" "yes"
check "a 403 is in error.log" "$(grep -q 'ERROR GET /api/transactions/3 403' <<<"$LOGS" && echo yes)" "yes"
check "the 400 is NOT in error.log" "$(grep -c 'ERROR POST /api/transactions 400' <<<"$LOGS")" "0"

echo "14 Capstone"; reset; login_all
call POST /transactions "$AMINA" '{"receiver_id":3,"amount":12.50,"category_id":1,"note":"Lab lunch"}' >/dev/null
call POST /payment-requests "$AMINA" '{"payer_id":3,"amount":8,"note":"Coffee"}' >/dev/null
call PUT /payment-requests/3 "$TARIK" '{"status":"paid"}' >/dev/null
call POST /transactions "$AMINA" '{"merchant_id":1,"amount":20,"note":"Lab groceries"}' >/dev/null
check "Amina 225.50" "$(balance 2)" "225.50"
check "Tarik 124.50" "$(balance 3)" "124.50"
check "3 new transactions (8 total)" "$(count transactions)" "8"
check "new rows 6,7,8" "$(./lab.sh sql "SELECT GROUP_CONCAT(CONCAT(id,':',sender_id,'>',IFNULL(receiver_id,CONCAT('m',merchant_id)),':',amount) ORDER BY id) FROM transactions WHERE id>5" | sed -n 4p | tr -d '| ')" "6:2>3:12.50,7:3>2:8.00,8:2>m1:20.00"
check "request 3 paid" "$(./lab.sh sql "SELECT status FROM payment_requests WHERE id=3" | sed -n 4p | tr -d '| ')" "paid"

reset
echo; echo "$pass passed, $fail failed"
[ "$fail" -eq 0 ]

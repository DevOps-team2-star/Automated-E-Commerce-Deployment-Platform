#!/usr/bin/env bash
# Part 9: one-command timed rehearsal of every automated demo step. Writes a log you can show as evidence.
#   ./scripts/rehearsal.sh [shop-url]          default http://localhost:8888
# Needs: the local cluster + Jenkins + AWS emulator running (see docs/DEMO.md, Local mode).
# Manual steps (Jenkins pipeline run, Grafana dashboards) are listed at the end: do them while recording.
set -uo pipefail
cd "$(dirname "$0")/.."
URL=${1:-http://localhost:8888}
LOG=rehearsal-$(date +%Y%m%d-%H%M).log
exec > >(tee "$LOG") 2>&1
declare -a NAMES RESULTS TIMES
START=$SECONDS
step() {  # step "name" command...
  local name=$1; shift
  echo; echo "################ $name ################"
  local t=$SECONDS
  if "$@"; then RESULTS+=("PASS"); else RESULTS+=("FAIL"); fi
  NAMES+=("$name"); TIMES+=("$((SECONDS - t))")
}

check_storefront() {
  curl -fsS -m 10 "$URL/" | grep -q 'Add to cart' || { echo "storefront is the OLD page (no 'Add to cart'): restart web or rerun ./scripts/local-k8s-up.sh"; return 1; }
  echo "storefront has the cart UI"
  out=$(curl -sS -m 15 -X POST -H 'Content-Type: application/json' -d '{"items":[{"id":1,"qty":1},{"id":3,"qty":2}],"method":"cod"}' "$URL/checkout")
  echo "$out"
  echo "$out" | jq -e '(.paid | length) > 0' >/dev/null || { echo "checkout did not pay"; return 1; }
  out=$(curl -sS -m 15 -X POST -H 'Content-Type: application/json' -d '{"items":[{"id":1,"qty":1}],"method":"card","declined_test":true}' "$URL/checkout")
  echo "$out"; echo "$out" | grep -q 'card declined'
}
alert_fired() {
  ./monitoring/alert-demo.sh "$URL" | tee /tmp/alert-demo.out
  grep -q 'firing' /tmp/alert-demo.out
}

step "1 preflight (must end READY)"        ./scripts/demo-preflight.sh "$URL"
step "2 storefront + cart + payment methods" check_storefront
step "3 HPA scales under load (120 s load + cool-down)" ./scripts/hpa-demo.sh "$URL" 120
step "4 bad release held back + rollback, zero downtime" bash -c "./scripts/rollback-demo.sh '$URL' | tee /tmp/rb.out; grep -q '\[200\]' /tmp/rb.out && ! grep -E '\[(4|5)[0-9][0-9]\]' /tmp/rb.out"
step "5 alert goes Pending -> Firing"         alert_fired
step "6 Terraform apply + destroy on the emulator" ./terraform/emulator.sh cycle

echo; echo "==================== SUMMARY ===================="
for i in "${!NAMES[@]}"; do printf '%-6s %4ss  %s\n' "${RESULTS[$i]}" "${TIMES[$i]}" "${NAMES[$i]}"; done
TOTAL=$((SECONDS - START)); printf 'Total automated time: %dm%02ds (log: %s)\n' $((TOTAL/60)) $((TOTAL%60)) "$LOG"
echo
echo "Manual steps to do on camera (not automated): GitHub PR list; Jenkins shop-pipeline run + stage view;"
echo "Grafana 'Golden Signals' and 'Scaling' dashboards; Prometheus Alerts page."
[[ " ${RESULTS[*]} " != *" FAIL "* ]] && echo "ALL AUTOMATED STEPS PASSED" || { echo "SOME STEPS FAILED"; exit 1; }

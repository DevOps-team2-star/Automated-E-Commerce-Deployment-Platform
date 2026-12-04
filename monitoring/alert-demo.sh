#!/usr/bin/env bash
# Part 4: makes payment return 5xx for 30% of requests, sends traffic, and shows ShopHighErrorRate
# going Pending -> Firing in Prometheus. Then restores payment.
#   ./monitoring/alert-demo.sh [shop-url]   default http://localhost:8888 (Prometheus via port-forward on 9090)
set -euo pipefail
URL=${1:-http://localhost:8888}
PROM=${PROM:-http://localhost:9090}
PF=""
cleanup() { kubectl -n shop set env deploy/payment ERROR_RATE=0 >/dev/null; echo "payment restored (ERROR_RATE=0)"; [ -n "$PF" ] && kill "$PF" 2>/dev/null || true; }
trap cleanup EXIT
if ! curl -fs -m 3 "$PROM/-/ready" >/dev/null 2>&1; then
  echo "==> Prometheus is not reachable on $PROM: starting a temporary port-forward"
  kubectl -n monitoring port-forward svc/monitoring-kube-prometheus-prometheus 9090:9090 >/dev/null 2>&1 &
  PF=$!
  sleep 5
fi
kubectl -n shop set env deploy/payment ERROR_RATE=0.3
kubectl -n shop rollout status deploy/payment --timeout=120s
echo "==> Sending payment traffic for 4 minutes and polling the alert state"
hey -z 240s -c 1 -q 2 -m POST -T application/json -d '{"product_id": 9, "quantity": 1}' "$URL/api/payment/pay" >/dev/null &
for _ in $(seq 1 24); do
  state=$(curl -s -m 5 "$PROM/api/v1/alerts" | jq -r '[.data.alerts[] | select(.labels.alertname=="ShopHighErrorRate") | .state] | unique | join(",")' 2>/dev/null || true)
  echo "$(date +%T)  ShopHighErrorRate: ${state:-inactive}"
  sleep 10
done
wait || true

#!/usr/bin/env bash
# Part 9: read-only check that everything the demo needs is up. Changes nothing.
#   ./scripts/demo-preflight.sh [shop-url]      default http://localhost:8888
# Ends with READY (exit 0) or lists what to fix (exit 1).
set -uo pipefail
URL=${1:-http://localhost:8888}
bad=0
ok()   { printf '  OK    %s\n' "$1"; }
fail() { printf '  FIX   %s\n        -> %s\n' "$1" "$2"; bad=$((bad+1)); }
warn() { printf '  note  %s\n' "$1"; }
have() { command -v "$1" >/dev/null 2>&1; }

echo "==> Tools"
for t in docker kubectl k3d helm terraform ansible hey; do
  have "$t" && ok "$t" || fail "$t missing" "./scripts/install-tools.sh"
done

echo "==> Local Kubernetes (k3d cluster 'shop')"
if k3d cluster list 2>/dev/null | grep -q '^shop'; then ok "k3d cluster shop exists"; else fail "k3d cluster shop not found" "./scripts/local-k8s-up.sh"; fi
if kubectl get ns shop >/dev/null 2>&1; then
  not_ready=$(kubectl -n shop get pods --no-headers 2>/dev/null | awk '$3!="Terminating"{split($2,a,"/"); if (a[1]!=a[2] || $3!="Running") n++} END{print n+0}')
  total=$(kubectl -n shop get pods --no-headers 2>/dev/null | grep -vc Terminating || true)
  [ "$total" -gt 0 ] && [ "$not_ready" -eq 0 ] && ok "shop pods: $total, all Running and Ready" || fail "shop pods not all Ready ($not_ready of $total)" "kubectl -n shop get pods ; kubectl -n shop describe pod <name>"
  kubectl -n shop get hpa >/dev/null 2>&1 && ok "HPA present: $(kubectl -n shop get hpa --no-headers | awk '{print $1}' | tr '\n' ' ')" || fail "no HPA in namespace shop" "kubectl apply -k k8s/overlays/local"
else
  fail "namespace shop missing" "./scripts/local-k8s-up.sh"
fi
if kubectl get ns monitoring >/dev/null 2>&1; then
  bad_m=$(kubectl -n monitoring get pods --no-headers 2>/dev/null | awk '{split($2,a,"/"); if (a[1]!=a[2] || ($3!="Running" && $3!="Completed")) n++} END{print n+0}')
  [ "$bad_m" -eq 0 ] && ok "monitoring pods Ready" || fail "$bad_m monitoring pods not Ready" "kubectl -n monitoring get pods"
else
  fail "namespace monitoring missing" "./monitoring/install.sh"
fi

echo "==> Storefront at $URL"
code=$(curl -s -o /dev/null -m 5 -w '%{http_code}' "$URL/" || true)
[ "$code" = "200" ] && ok "GET / -> 200" || fail "GET / -> ${code:-no answer}" "check the k3d port mapping 8888 -> :80 and the nginx Service"
for path in /api/search/search?q=a /healthz; do
  c=$(curl -s -o /dev/null -m 5 -w '%{http_code}' "$URL$path" || true)
  [ "$c" = "200" ] && ok "GET $path -> 200" || warn "GET $path -> ${c:-no answer} (adjust the path if your routes differ)"
done

echo "==> Jenkins"
jc=$(curl -s -o /dev/null -m 5 -w '%{http_code}' http://localhost:8090/login || true)
{ [ "$jc" = "200" ] || [ "$jc" = "403" ]; } && ok "Jenkins answers on :8090" || fail "Jenkins not reachable (${jc:-no answer})" "./jenkins/run-jenkins.sh"

echo "==> AWS side (optional)"
if curl -s -m 3 http://localhost:4566/_localstack/health >/dev/null 2>&1; then ok "AWS emulator answers on :4566"; else warn "AWS emulator is off (start it with ./scripts/emulator-up.sh if you will show Terraform live)"; fi

echo "==> Repo"
[ "$(git branch --show-current)" = "main" ] && ok "on main" || warn "not on main: $(git branch --show-current)"
[ -z "$(git status --porcelain)" ] && ok "working tree clean" || warn "uncommitted changes (the demo edits files: keep the tree clean before you start)"

echo
if [ "$bad" -eq 0 ]; then echo "READY"; else echo "NOT READY: $bad item(s) to fix"; exit 1; fi

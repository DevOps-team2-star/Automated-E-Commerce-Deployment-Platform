# 15 — Last-Minute Cheat Sheet (one page)

**Purpose:** a provided 4-part shop (web, search, payment, PostgreSQL) + a full DevOps platform: build → test → deploy → scale → observe → roll back, with AWS as code.

**Request path:** Browser → Nginx (rate limit on `/api/payment/`) → web (Flask) → search / payment → PostgreSQL.

**Stack:** Docker multi-stage · Compose · Nginx · k3d/k3s · Kustomize · HPA · kube-prometheus-stack · Jenkins (JCasC) · Terraform (S3 state + lockfile) · Ansible · MiniStack emulator.

## Numbers to remember
| | |
|---|---|
| Jenkins stages | 7: Checkout, Lint, Build, Test, Push, Deploy, Verify |
| Jenkins jobs | 5: shop-pipeline, shop-rollback, infra-apply, infra-emulator, infra-destroy (23:00 Cairo) |
| HPA | web + search, min 2, max 6 (4 locally), 60% CPU, scale-down window 120 s |
| Rate limit | 10 r/s, burst 20, then 429 |
| Alert | ShopHighErrorRate: 5xx > 5% over 5 m, for 2 m (4 alerts total) |
| Metric gate | 5xx ratio > 0.05 during 120 s → rollback |
| Evidence | HPA 2→4 · rollback 3802/3802 HTTP 200 · alert reached firing · Terraform 47 resources created + destroyed (emulator) · pipeline builds #1, #2 green |
| Ports | shop 8888 (local) · Jenkins 8090 · Grafana 3000 · Prometheus 9090 · NodePort 30080 · emulator 4566 |

## Decisions in one line each
- Nginx Deployment, not ingress-nginx → retired March 2026.
- Git SHA tags, never `latest` → traceable rollbacks.
- k3s on EC2, no EKS, no NAT → cost.
- 1 gunicorn worker → correct Prometheus counters; scale with pods.
- No `replicas:` in web/search → HPA owns it.
- Emulator before AWS → zero cost, zero risk; stated openly.

## Say honestly
Real AWS not applied (emulator only) · Ansible static checks only · no unit tests · no auth (provided app) · no alert receiver · logs stdout only · no TLS on ALB.

## Demo commands
```bash
./scripts/demo-preflight.sh                      # must end READY
# store: http://127.0.0.1:8888
./scripts/hpa-demo.sh http://localhost:8888 120  # 2 -> 4 pods
./scripts/rollback-demo.sh                       # only [200]
./monitoring/alert-demo.sh http://localhost:8888 # pending -> firing
./terraform/emulator.sh cycle                    # 47 created, 0 EC2 left
```
**Reset if anything was interrupted:**
```bash
kubectl -n shop set env deploy/payment ERROR_RATE=0
kubectl -n shop set env deploy/web FAIL_READY=false
```
**Never press Ctrl+Z** during a script.

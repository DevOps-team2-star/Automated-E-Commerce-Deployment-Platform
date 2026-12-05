# 03 — Architecture and Data Flows

Diagrams live in `11_VISUAL_DIAGRAMS/` as Mermaid source (`.mmd`), SVG and PNG. Every arrow below is taken from code; the file that implements it is named.

## 1. Four layers

```
SHIP     Git → Jenkins (7 stages) → image registry → kubectl apply -k
RUN      Browser → Nginx → web → search / payment → PostgreSQL     (namespace shop)
OBSERVE  /metrics → Prometheus → Grafana dashboards + alerts + pipeline metric gate
PROVISION Terraform (VPC, EC2, RDS, S3, ALB) → Ansible (k3s, monitoring, app config)
```

## 2. Context diagram — `architecture/01_context`

| Arrow | Meaning | Evidence |
|---|---|---|
| Developer → GitHub | Each part built on a branch, merged by PR | 35 PRs on GitHub |
| GitHub → Jenkins | Jenkins polls the repo every ~2 minutes | `jenkins/Jenkinsfile:11` `pollSCM('H/2 * * * *')` |
| Jenkins → registry | Push `ecom-<svc>:<8-char SHA>` | `Jenkinsfile:31,83` |
| Jenkins → cluster | `kustomize edit set image` then `kubectl apply -k` | `Jenkinsfile:92,100` |
| Cluster → Prometheus | ServiceMonitors scrape `/metrics` every 15 s | `monitoring/servicemonitor-shop.yaml`, `values.yaml` |
| Jenkins → AWS | `infra-apply`: Terraform → Ansible → deploy | `jenkins/Jenkinsfile.infra` (**not run against real AWS**) |

Beginner reading: developers change code, Jenkins turns it into a running and checked shop, and monitoring watches it.

## 3. Runtime components — `architecture/02_runtime_components`

| Arrow | Protocol / data | Evidence |
|---|---|---|
| Browser → nginx | HTTP; locally host 8888 → k3d LB :80 → nginx :8080 | `scripts/local-k8s-up.sh:9,18`, `k8s/base/nginx.yaml` |
| nginx → web | `location /` → `upstream web_up` (web:8080) | `nginx/default.conf:15,45` |
| nginx → search | `/api/search/` prefix stripped → search:8081 | `default.conf:48` |
| nginx → payment | `/api/payment/` with `limit_req` 10 r/s burst 20 → 429 | `default.conf:12-13,49-52` |
| web → search | `GET {SEARCH_URL}/products` or `/search?q=`, timeout 5 s | `app/web/app.py:288-295` |
| web → payment | `POST {PAYMENT_URL}/pay` once per cart line, timeout 5 s | `app/web/app.py:353-358` |
| search → db | `SELECT ... FROM products` (new connection per query) | `app/search/app.py:27-38` |
| payment → db | Transaction: `SELECT ... FOR UPDATE`, `UPDATE stock`, `INSERT orders` | `app/payment/app.py:82-100` |

**Important nuance (trap):** web calls payment **directly** inside the cluster (`PAYMENT_URL=http://payment:8082`, `k8s/base/configmap.yaml`). The Nginx rate limit therefore protects only external calls to `/api/payment/`, not checkouts made through the storefront. (Confirmed from config.)

### Component questions

| Component | What / why | If it fails | Alternatives |
|---|---|---|---|
| **nginx** (2 replicas) | Single entry point: routing, rate limit, retries (`proxy_next_upstream`), security headers, error page | Shop unreachable → 2 replicas + PDB `minAvailable: 1` reduce risk; `/healthz` probes restart it | Traefik, HAProxy, Gateway API controller, cloud LB only |
| **web** (HPA 2–6) | Renders storefront, validates cart, orchestrates payment calls | `/ready` fails → removed from Service; liveness `/health` restarts it | Separate SPA + API gateway |
| **search** (HPA 2–6) | Product list and ILIKE search; `burn_cpu()` adds CPU for the HPA demo | web `/ready` checks search `/health`, so web also becomes not-ready (`app.py:276`) | Elasticsearch/OpenSearch for real full-text search |
| **payment** (2 fixed) | Records orders, stock decrement with row lock | Checkout returns failed lines; 502 if all fail with 5xx (`app.py:367-368`) | Stripe/PayPal integration (not in scope) |
| **PostgreSQL** | Single source of truth: `products`, `orders` | Readiness of search/payment fails (they run `SELECT 1` / connect) → pods stop receiving traffic | RDS (used on AWS), managed HA, read replicas |

## 4. Checkout sequence — `data_flows/08_checkout_sequence`

1. The cart lives in the browser (`localStorage` key `shop_cart_v1`); nothing is stored server-side until checkout.
2. `POST /checkout {method, items, declined_test}` → web validates: method in `PAYMENT_METHODS` (4 values), 1–20 lines, quantity clamped 1–20 (`app.py:335-352`).
3. For each line web calls payment `/pay`. Card `4000…0000` when "simulate declined" is ticked with method card, otherwise `4242…4242`.
4. payment: `ERROR_RATE` check → validate numbers → card ends `0000` → 402 → else lock the product row, check stock (409 if not enough), compute amount, update stock, insert order, return `order_id` (`payment/app.py:63-108`).
5. web returns `paid[]`, `failed[]`, `total`, `method_label`. The payment method is **not stored** in the database (no column in `orders`).

Beginner reading: the browser keeps the basket; when you press "Place order", the storefront asks the payment service to charge each item, and the payment service writes an order row for each one.

## 5. Database — `data_flows/09_erd`

| Table | Columns | Notes |
|---|---|---|
| `products` | id SERIAL PK, name, description, price NUMERIC(10,2), image, stock INT default 100 | 12 seed rows, inserted only if table empty |
| `orders` | id SERIAL PK, product_id FK → products.id, quantity, amount NUMERIC(10,2), created_at TIMESTAMPTZ default now() | One row per paid cart line |

Lifecycle: created by `init.sql` (local: Postgres entrypoint on first start of an empty volume; AWS: `db-init` Job). Read by search, written by payment. Persistence: local PVC 1 Gi (`overlays/local/postgres.yaml`) / compose volume `pgdata`; AWS RDS with 1-day automated backup. No migrations tool (schema is one idempotent SQL file).

## 6. Monitoring data flow — `data_flows/10_metrics_flow`

- Each Python service exposes `http_requests_total{service,endpoint,status}` and `http_request_duration_seconds`; payment adds `shop_orders_total` and `shop_payment_failures_total{reason}`.
- Gunicorn runs **1 worker × 8 threads** so per-process counters stay correct (`app/web/Dockerfile:22-24`).
- Prometheus scrapes every 15 s, keeps 2 days; Grafana shows two dashboards; rules evaluate 4 alerts; the pipeline metric gate queries the same counters through the Kubernetes API proxy (`jenkins/scripts/metric-gate.sh:13-18`).
- Alertmanager runs but has **no receiver** configured (no email/Slack). Alerts are seen in the UI.

## 7. CI/CD — `workflows/04_cicd_pipeline`

See `05_DEVOPS_DEEP_DIVE.md` §CI/CD. Key decision points: failure **before** Deploy leaves the cluster untouched; failure **after** Deploy (`DEPLOYED=true`) triggers `rollback.sh` (`Jenkinsfile:135-143`).

## 8. Rollback layers — `workflows/05_rollback_layers`

| Layer | Mechanism | Evidence |
|---|---|---|
| 1 | Rolling update `maxUnavailable: 0` + readiness: a pod that never gets Ready never receives traffic and old pods are not removed | `k8s/base/web.yaml:11,32-36` |
| 2 | Jenkins `post { failure }` → `rollback.sh` → `kubectl rollout undo` per service | `Jenkinsfile:133-145`, `jenkins/scripts/rollback.sh` |
| 3 | Metric gate: 5xx ratio > 0.05 during 120 s → stage fails → layer 2 | `Jenkinsfile:119-127`, `metric-gate.sh` |
| 4 | Manual `shop-rollback` job, any service, optional revision | `jenkins/Jenkinsfile.rollback` |
| 5 | Infra/data: S3 state bucket versioning; RDS 1-day backup | `terraform/bootstrap/main.tf:51`, `modules/database/main.tf` |

## 9. AWS target — `architecture/03_aws_target` (designed, emulator-verified only)

Internet → ALB :80 (health check `/healthz`) → target group on NodePort 30080 of every node → nginx → app pods. Nodes in public subnets (no NAT, to save cost); RDS in private subnets, port 5432 open only from the node security group; Service `db` of type ExternalName points the unchanged app at RDS (Ansible `app_config`). S3 holds product images (`IMAGE_BASE_URL`) and, in a separate bucket, Terraform state.

## 10. Infra flow — `workflows/06_infra_flow`

`infra-apply`: Prepare → Bootstrap state bucket → Init → Plan → Apply → Ansible → trigger `shop-pipeline TARGET_ENV=aws`. `infra-destroy` runs nightly at 23:00 Cairo and checks nothing is left (`jenkins/casc/jobs.yaml:54`, `Jenkinsfile.infra:160`).

## 11. HPA loop — `workflows/07_hpa_loop`

metrics-server (bundled in k3s) reports pod CPU; HPA computes average usage ÷ request (100m) and scales toward 60%. Scale-down waits a 120 s stabilization window (`hpa.yaml:15`), plus metric lag, so pods stay up a few minutes after load ends.

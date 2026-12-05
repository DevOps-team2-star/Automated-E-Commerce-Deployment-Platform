# 07 — Complete Project Technical Handbook

The team's main technical reference. Sections A–L as requested. Folder-level detail is in `02_COMPLETE_REPOSITORY_MAP.md`; diagrams and request flows in `03_ARCHITECTURE_AND_DATA_FLOWS.md`; tool choices in `04`.

## A. Project overview
Problem, users and scope: see `01_EXECUTIVE_PROJECT_OVERVIEW.md`. In one line: a provided four-part shop, wrapped in a complete DevOps platform that builds, tests, deploys, scales, observes and rolls back the shop, with infrastructure as code for AWS.

## B. Repository map
See `02`. Top-level areas: `app/` (provided code), `docker/`, `nginx/`, `k8s/`, `monitoring/`, `jenkins/`, `terraform/`, `ansible/`, `scripts/`, `docs/`.

## C. Technology stack
| Layer | Technology |
|---|---|
| App | Python 3.12, Flask 3.0.3, gunicorn 23.0.0, requests 2.32.3, psycopg2-binary 2.9.10, prometheus-client 0.21.1 |
| Data | PostgreSQL 16 (alpine image locally, RDS on AWS) |
| Containers | Docker, multi-stage builds, Docker Compose |
| Edge | nginx-unprivileged (stable-alpine) + nginx-prometheus-exporter 1.4.2 |
| Orchestration | k3s via k3d (local), k3s on EC2 (AWS), Kustomize, HPA autoscaling/v2 |
| Monitoring | kube-prometheus-stack (Prometheus, Alertmanager, Grafana, kube-state-metrics, node-exporter) |
| CI/CD | Jenkins LTS in Docker, JCasC, Job DSL, Jenkinsfiles |
| IaC | Terraform ≥ 1.10, AWS provider ≥ 5.70 < 6.0, S3 backend with lockfile, MiniStack emulator |
| Config mgmt | Ansible (roles, Vault-ready), kubernetes.core / helm modules |
| Load tools | hey |

## D. Application architecture
Browser → nginx → web → (search | payment) → PostgreSQL. Details and failure behaviour per component in `03` §3.

## E. Features traced through the code

| Feature | Path through the code | Status |
|---|---|---|
| Browse products | nginx `/` → `web.index()` (`app/web/app.py:282`) → `GET search/products` (`search/app.py:75`) → SQL | Implemented and verified (smoke tests, rehearsal) |
| Search | `?q=` → `web.index()` → `search.search()` ILIKE on name/description (`search/app.py:93-105`) | Implemented and verified |
| Cart (count, total) | Client-side JS in the `PAGE` template, `localStorage` | Implemented and verified by the user in the browser (4 Dec) |
| Checkout with payment-method choice | `web.checkout()` (`app.py:335-379`) → `payment.pay()` per line | Implemented and verified (rehearsal step 2) |
| Declined card | card ending `0000` → 402 (`payment/app.py:78-80`) | Implemented and verified |
| Stock control | `SELECT ... FOR UPDATE`, 409 when stock < quantity (`payment/app.py:86-93`) | Implemented in code; overselling under concurrency **not load-tested** |
| Order history API | `GET /orders` last 20 (`payment/app.py:111-129`) | Implemented; not shown in the UI |
| Payment method persisted | — | **Not implemented** (no column) |
| User accounts / login | — | **Not found** |
| Real payment provider | — | **Not found** (mock) |
| Product images from S3 | `IMAGE_BASE_URL` (`web/app.py:23`), S3 module uploads images | Present; real S3 not verified |

## F. APIs and integrations

| Service | Method + path | Request | Responses |
|---|---|---|---|
| web | `GET /` | `?q=`, `?msg=`, `?ok=1` | 200 HTML, 503 HTML if search fails |
| web | `POST /checkout` | `{method: card\|cod\|bank\|wallet, items:[{id,qty}], declined_test}` | 200 `{paid, failed, total, method, method_label}`; 400 bad input; 502 if every line failed with ≥ 500 |
| web | `POST /buy` | form `product_id` | 302 redirect with message (older one-click buy) |
| web | `GET /health`, `/ready`, `/metrics` | — | `/ready` 503 if `FAIL_READY` or search unhealthy |
| search | `GET /products`, `/products/<id>`, `/search?q=` | — | JSON; 404 unknown id; 503 DB error |
| payment | `POST /pay` | `{product_id, quantity, card}` | 200 paid; 400 bad numbers; 402 declined; 404 unknown product; 409 out of stock; 500 injected (`ERROR_RATE`); 503 DB error |
| payment | `GET /orders` | — | last 20 orders |
| nginx | `/healthz`, `/api/search/*`, `/api/payment/*`, `/nginx_status` | — | 429 when payment rate limit exceeded |

Authentication: **none** on any endpoint. Error handling: every DB call is wrapped in `try/except` and returns JSON with 503; web turns network errors into user messages; no retries inside the apps (Nginx retries upstream errors).

## G. Database
Schema, lifecycle and persistence: `03` §5. Queries are parameterised (`%s` placeholders), so they are safe from SQL injection. Each request opens and closes its own connection (`connect_timeout=3`); there is no connection pool.

## H. Important source files (file-by-file)

### `app/web/app.py`
- **Purpose / why:** the storefront the shopper sees; orchestrates search and payment.
- **Responsibilities:** render page (`render_template_string(PAGE, …)`, autoescaped), validate checkout, call payment per line, expose probes and metrics.
- **Key items:** `PAGE` template (HTML/CSS/JS cart), `index()`, `checkout()`, `PAYMENT_METHODS`, `ready()` (checks `FAIL_READY` then search `/health`), `_record()` metrics hook.
- **Inputs/outputs:** browser HTTP → HTML/JSON; outbound HTTP to search and payment.
- **Dependencies:** env `SEARCH_URL`, `PAYMENT_URL`, `APP_VERSION`, `IMAGE_BASE_URL`, `FAIL_READY`.
- **If removed/changed:** no UI; changing the `version …` text breaks the smoke test's version line (informational only).
- **Likely question:** "Why does web become not-ready when search is down?" — its readiness depends on search, so traffic is not sent to a web pod that cannot show products.

### `app/search/app.py`
- Product catalogue and search; `burn_cpu()` runs `CPU_WORK` (2000) SHA-256 rounds per list/search request so CPU-based autoscaling is visible.
- Question: "Isn't burning CPU cheating?" — It simulates real work for the demo; in production you would scale on request rate or latency.

### `app/payment/app.py`
- Order recording in one transaction with a row lock; demo failure injection via `ERROR_RATE`.
- Question: "How do you prevent two buyers taking the last item?" — `SELECT ... FOR UPDATE` locks the product row until commit.

### `app/db/init.sql`
- Idempotent schema and seed. Question: "What if it runs twice?" — `IF NOT EXISTS` and `WHERE NOT EXISTS` make the second run a no-op.

### `nginx/default.conf`
- Routing, rate limit, retries, health, exporter endpoint, headers. Question: "What does the trailing slash in `proxy_pass http://search_up/;` do?" — it strips the `/api/search` prefix.

### `k8s/base/web.yaml` (pattern for search/payment)
- Rolling update, probes, resources, security context. Question: "Why no `replicas`?" — the HPA owns it; `apply` would otherwise reset it.

### `k8s/base/hpa.yaml`
- min 2, max 6, 60% CPU, scale-down window 120 s. Question: "Why does scale-down take time?" — the stabilization window avoids flapping.

### `jenkins/Jenkinsfile`
- 7 stages, auto-rollback in `post { failure }` only if `DEPLOYED == 'true'`. Question: "Why the DEPLOYED flag?" — so a lint failure never rolls back a healthy cluster.

### `jenkins/scripts/metric-gate.sh`
- PromQL 5xx ratio over 1 m, checked every 15 s for 120 s through the API-server proxy; skips if Prometheus is absent. Question: "Why send declined-card traffic during the gate?" — 402 is not a 5xx, so it exercises payment without creating orders and only real server errors move the ratio.

### `jenkins/scripts/rollback.sh`
- `rollout undo` per service with ≥ 2 revisions, waits for status, exit 1 if any fails.

### `terraform/envs/demo/main.tf` + modules
- Wires network → compute → database/storage/loadbalancer; generates Ansible inputs. Question: "How does Ansible know the IPs?" — Terraform writes the inventory file from real outputs (`local_file`).

### `ansible/site.yml` + roles
- Turns Ubuntu VMs into a k3s cluster and configures the app for RDS. Question: "How is it idempotent?" — k3s install has `creates:`-style guards; modules change only when needed.

### `scripts/local-k8s-up.sh`, `rollback-demo.sh`, `hpa-demo.sh`, `rehearsal.sh`
- Reproducible local environment and demos; see `10_LIVE_DEMO_RUNBOOK.md`.

## I. DevOps implementation
See `05_DEVOPS_DEEP_DIVE.md` for the lifecycle table and per-topic detail.

## J. Security
| Area | Implemented | Gap / risk |
|---|---|---|
| Containers | non-root UID 10001, `runAsNonRoot`, drop ALL, no privilege escalation | base images not digest-pinned, no image scanning |
| Network | only nginx exposed; `/nginx_status` private ranges; RDS private, SG from nodes only; admin CIDR validated | ALB HTTP only (no TLS) |
| Input | checkout validation, parameterised SQL, Jinja autoescape | no auth, no CSRF protection on JSON endpoints |
| Abuse | rate limit on `/api/payment/` | internal web → payment calls bypass the limit |
| Secrets | `.env`, K8s Secrets, Jenkins credentials, Vault example, `.gitignore` | K8s Secrets not encrypted at rest; DB password in TF state (encrypted bucket) |
| Hosts | SSH keys only, unattended upgrades | k3s single server |
| CI | JCasC, credentials store | Docker socket = host root for Jenkins |

## K. Testing and debugging
- **Static:** hadolint, `kustomize build` both overlays, `py_compile`, `terraform fmt -check`, `check-sync.sh`, `ansible-playbook --syntax-check`, `terraform validate` (emulator job).
- **Integration:** `compose-smoke-test.sh` (pipeline), `smoke-test.sh` (post-deploy), `rehearsal.sh` (end to end).
- **Unit tests:** none.
- **Debugging commands:** `kubectl -n shop get pods`, `describe pod`, `logs deploy/web`, `rollout history deploy/web`, `get hpa -w`, `get events --sort-by=.lastTimestamp`; Prometheus `/targets` and `/alerts`; `docker compose logs`.

## L. Limitations and improvements
See `13_RISKS_LIMITATIONS_AND_IMPROVEMENTS.md`.

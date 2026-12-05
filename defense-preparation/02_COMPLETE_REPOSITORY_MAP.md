# 02 — Complete Repository Map

All first-party files, grouped by folder. "Runs when" says what executes the file. There is no generated or vendor code in the repo. There is **no GitHub Actions workflow** (`.github/` does not exist): CI/CD is Jenkins.

## Top level

| Path | What it is | Why it exists |
|---|---|---|
| `README.md` | Project identity (DEPI, team, KPIs, deliverables map) | Entry point for reviewers |
| `CLAUDE.md` | Fixed decisions and safety rules for the build | Keeps the design consistent (k3d `shop`, Nginx not ingress-nginx, never `latest`, no secrets in Git) |
| `.gitignore` | Ignores `.env`, `*.tfstate`, kubeconfigs, keys, rehearsal logs | Prevents secret leaks |
| `docs/` | PLAN, PROGRESS (build log + evidence), HANDS-ON-GUIDE, DEMO, DEFENSE-GUIDE, `explain/part-0..9.md` | Documentation and evidence trail |
| `assets/` | Images used in docs/slides | — |

## `app/` — provided application (not rewritten by the team)

| File | Responsibility | Inputs → outputs | Depends on / used by |
|---|---|---|---|
| `app/web/app.py` (387 lines) | Flask storefront: renders the HTML page (single Jinja template `PAGE`), cart UI (JS + localStorage), `/checkout`, `/buy`, `/health`, `/ready`, `/metrics` | Browser requests → HTML/JSON; calls search over HTTP (`SEARCH_URL`) and payment (`PAYMENT_URL`) | `requests`, `prometheus_client`; used by Nginx `location /` |
| `app/search/app.py` (114) | Product catalogue: `/products`, `/products/<id>`, `/search?q=`, probes, metrics. `burn_cpu()` hashes `CPU_WORK` times per request so the HPA demo has real CPU load | HTTP → JSON rows from PostgreSQL | `psycopg2`; used by web and by Nginx `/api/search/` |
| `app/payment/app.py` (138) | Mock payment: `/pay` (locks product row, checks stock, inserts order), `/orders`, probes, metrics. `ERROR_RATE` injects 500s; card ending `0000` → 402 | JSON `{product_id, quantity, card}` → order JSON | `psycopg2`; used by web and Nginx `/api/payment/` |
| `app/db/init.sql` | Schema (`products`, `orders`) + 12 seed products; idempotent (`IF NOT EXISTS`, `WHERE NOT EXISTS`) | — → tables | Baked into the db image; run by Postgres entrypoint locally, by `db-init` Job on AWS |
| `app/*/Dockerfile` | Two-stage builds: `python:3.12-slim` builder installs deps to `/install`, runtime copies only deps + `app.py`, runs as UID 10001, HEALTHCHECK, gunicorn 1 worker × 8 threads | source → image | Built by compose / Jenkins Build stage |
| `app/db/Dockerfile` | `postgres:16-alpine` + `init.sql` in `/docker-entrypoint-initdb.d/` | — | compose `db`, k8s local StatefulSet, AWS db-init Job |
| `app/*/requirements.txt` | Pinned deps: flask 3.0.3, gunicorn 23.0.0, psycopg2-binary 2.9.10 (search, payment), requests 2.32.3 (web), prometheus-client 0.21.1 | — | Dockerfiles |

## `docker/`

| File | Responsibility |
|---|---|
| `docker-compose.yml` | Whole shop on one machine: db (volume `pgdata`, `pg_isready` healthcheck), search, payment, web, nginx. Only nginx publishes a port (`${NGINX_PORT:-80}:8080`). `depends_on: condition: service_healthy` orders startup. `DB_PASSWORD` is required (`:?` fails if missing). Runs in: manual local use, Jenkins Build + Test stages |
| `.env.example` | Template for `docker/.env` (git-ignored): `DB_PASSWORD`, `REGISTRY`, `TAG`, `NGINX_PORT` |

## `nginx/`

| File | Responsibility |
|---|---|
| `default.conf` | Edge proxy: upstreams with keepalive, `/` → web, `/api/search/` → search, `/api/payment/` → payment with `limit_req` 10 r/s burst 20 → 429, `/healthz`, `/nginx_status` (private IPs only) for the exporter, security headers, custom `50x.html`, `proxy_next_upstream` retries on 502/503 |
| `Dockerfile` | `nginxinc/nginx-unprivileged:stable-alpine` + config, listens on 8080 as non-root |
| `50x.html` | Friendly error page |

## `k8s/` — Kubernetes (Kustomize)

| File | Responsibility |
|---|---|
| `base/namespace.yaml` | Namespace `shop` |
| `base/configmap.yaml` | `app-config`: `SEARCH_URL`, `PAYMENT_URL` |
| `base/web.yaml`, `search.yaml` | Deployment (no `replicas:` so the HPA owns it), RollingUpdate `maxSurge 1 / maxUnavailable 0`, `revisionHistoryLimit 5`, readiness `/ready`, liveness `/health`, requests 100m/128Mi limits 500m/256Mi, non-root, drop ALL capabilities; ClusterIP Service |
| `base/payment.yaml` | Same pattern, fixed `replicas: 2` (not autoscaled) |
| `base/nginx.yaml` | Nginx Deployment (2 replicas) + `nginx-prometheus-exporter:1.4.2` sidecar; Service `LoadBalancer` port 80 with `nodePort: 30080` and metrics port 9113 |
| `base/hpa.yaml` | HPA v2 for search and web: min 2, max 6, 60% CPU, scale-down stabilization 120 s |
| `base/pdb.yaml` | PodDisruptionBudgets `minAvailable: 1` |
| `base/kustomization.yaml` | Lists resources; generates `nginx-config` ConfigMap from copies of the Nginx files |
| `base/nginx-default.conf`, `nginx-50x.html` | Copies of `nginx/` files; `scripts/check-sync.sh` fails Lint if they drift |
| `overlays/local/` | Adds Postgres StatefulSet (1 Gi PVC), HPA patch `maxReplicas: 4`, local image names `local/ecom-*:dev` |
| `overlays/aws/` | Adds `db-init` Job (seeds RDS); image placeholders `docker.io/DOCKERHUB_USER/...:CHANGE_ME` replaced by Jenkins |

## `monitoring/`

| File | Responsibility |
|---|---|
| `install.sh` | Helm installs `kube-prometheus-stack` (release `monitoring`) with a random Grafana password Secret, then `kubectl apply -k .` |
| `values.yaml` | Chart values: disables k3s-incompatible scrape jobs, picks up all ServiceMonitors/rules, scrape 15 s, retention 2 d, Grafana sidecar loads dashboards labelled `grafana_dashboard=1` |
| `servicemonitor-shop.yaml` | Tells Prometheus to scrape `/metrics` of web/search/payment and the Nginx exporter |
| `alerts-shop.yaml` | PrometheusRule: ShopHighErrorRate, ShopPodCrashLooping, ShopTargetDown, ShopHPAMaxedOut |
| `dashboards/generate.py` + 2 JSON | Dashboards as code: "Shop - Golden Signals", "Shop - Scaling" |
| `alert-demo.sh` | Sets `ERROR_RATE=0.3`, sends traffic, polls the alert state, restores `ERROR_RATE=0` on exit |
| `port-forward.sh` | Opens Grafana :3000 and Prometheus :9090 |

## `jenkins/`

| File | Responsibility |
|---|---|
| `Dockerfile`, `plugins.txt`, `run-jenkins.sh` | Jenkins LTS image with tools (docker CLI, kubectl, kustomize, terraform, ansible…), started with the host Docker socket on :8090 |
| `casc/jenkins.yaml`, `casc/jobs.yaml` | Configuration as Code: credentials wiring and **5 jobs**: `shop-pipeline`, `shop-rollback`, `infra-apply`, `infra-emulator`, `infra-destroy` (cron `0 23 * * *` Africa/Cairo) |
| `Jenkinsfile` | shop-pipeline: Checkout, Lint, Build, Test, Push, Deploy, Verify; `post { failure }` rollback |
| `Jenkinsfile.rollback` | Manual rollback: History, Roll back (optional revision), Result |
| `Jenkinsfile.infra` | Prepare, Bootstrap state bucket, Init, Plan, Approve destroy, Apply plan, Ansible, Deploy app to AWS, Verify nothing is left |
| `Jenkinsfile.emulator` | Terraform fmt/validate + cycle against the emulator |
| `scripts/smoke-test.sh` | Checks health, storefront, product list, search, payment ready, one purchase |
| `scripts/metric-gate.sh` | Queries Prometheus through the API-server proxy every 15 s; fails if 5xx ratio > threshold |
| `scripts/rollback.sh` | `kubectl rollout undo` for each service that has a previous revision |

## `terraform/`

| File | Responsibility |
|---|---|
| `bootstrap/main.tf`, `bootstrap.sh` | Creates the state bucket (versioning, encryption, public access block, lifecycle); never destroyed |
| `envs/demo/versions.tf` | Terraform ≥ 1.10, AWS provider ≥ 5.70 < 6.0; S3 backend with `use_lockfile = true`; optional emulator endpoint |
| `envs/demo/main.tf` | Wires the 5 modules; `count` switches RDS/ALB; writes Ansible inventory and vars with `local_file` |
| `envs/demo/variables.tf` | Validations: project name regex, `admin_cidr` not `0.0.0.0/0`, `agent_count` 0–3, DB password rules |
| `modules/network` | VPC, IGW, 2 public + 2 private subnets, public route table (no NAT) |
| `modules/compute` | Key pair, node security group, 1 server (t3.medium) + N agents (t3.small), Ubuntu 24.04 |
| `modules/database` | RDS PostgreSQL (db.t4g.micro), private, encrypted, 1-day backup, `skip_final_snapshot` |
| `modules/storage` | S3 images bucket with public-read policy, `force_destroy` |
| `modules/loadbalancer` | ALB, target group on node port 30080, health check `/healthz`, listener :80 |
| `emulator.sh` | Runs init/apply/destroy/cycle against MiniStack on :4566 |

## `ansible/`

| File | Responsibility |
|---|---|
| `site.yml` | 4 plays: common (all nodes), k3s_server, k3s_agent, platform + app_config (localhost via K8s API) |
| `roles/common` | Packages, timezone, kernel networking settings, `br_netfilter`, disables SSH passwords, unattended upgrades |
| `roles/k3s_server` | Installs k3s (skipped if installed), reads join token, writes kubeconfig |
| `roles/k3s_agent` | Joins agents with the token |
| `roles/platform` | Installs kube-prometheus-stack via Helm, applies `monitoring/` |
| `roles/app_config` | Service `db` (ExternalName → RDS), Secret `db-credentials` (`sslmode=require`), ConfigMap `shop-env` |
| `group_vars/all/main.yml`, `vault.yml.example` | Shared variables; password from `-e` or Ansible Vault |

## `scripts/`

| Script | Purpose |
|---|---|
| `install-tools.sh`, `check-tools.sh` | Install / verify the toolchain in WSL |
| `local-k8s-up.sh` | Creates registry + k3d cluster `shop` (1 server, 2 agents, Traefik off, host 8888 → LB :80), builds images, imports them, creates the DB secret, applies the local overlay, restarts deployments |
| `compose-smoke-test.sh` | Pipeline Test stage: checks via a curl container inside the compose network, purchase, declined card 402 |
| `nginx-demo.sh` | Shows routing and 429 rate limiting |
| `hpa-demo.sh` | `hey` load + watches HPA replicas |
| `rollback-demo.sh` | Bad release (`FAIL_READY=true`) under traffic + `rollout undo`; prints status codes |
| `demo-preflight.sh` | Read-only readiness check, ends READY / NOT READY |
| `rehearsal.sh` | Runs all automated demo steps with timings and PASS/FAIL table |
| `emulator-up.sh` | Starts the AWS emulator container |
| `check-sync.sh` | Fails if the k8s copies of Nginx files differ from `nginx/` |

# 05 — DevOps Deep Dive

## 1. Lifecycle map (what is real, what is manual)

| Stage | What the project actually does | Files | Automated? | What could fail | Improvement |
|---|---|---|---|---|---|
| Planning | 10 parts with dates, acceptance checks | `docs/PLAN.md`, `HANDS-ON-GUIDE.md` | Manual | — | Issue tracker / board |
| Source control | One branch per part, PR, squash merge, tag `v1.0.0` | GitHub | Manual PRs | Direct pushes to main (no branch protection seen) | Branch protection + required checks |
| Development | WSL2 + Docker Desktop, scripted toolchain | `scripts/install-tools.sh` | Scripted | Tool version drift | Pin tool versions |
| Build | `docker compose build`, tag = short SHA | `Jenkinsfile:62-70` | Yes | Base image pull failure | Image cache, SBOM |
| Test | Lint (hadolint, kustomize build, py_compile, terraform fmt, config sync), compose smoke test incl. purchase + 402 | `Jenkinsfile:50-77`, `scripts/compose-smoke-test.sh` | Yes | No unit tests | Unit tests, image scanning (Trivy) |
| Integration | Pipeline on every change (pollSCM 2 min) | `Jenkinsfile:11` | Yes | Polling delay | Webhooks |
| Delivery/Deploy | Push → `kustomize edit set image` → `kubectl apply -k` | `Jenkinsfile:79-104` | Yes (local); AWS needs Docker Hub creds | Wrong kubeconfig, registry unreachable | GitOps (Argo CD) |
| Release verify | rollout status 150 s, smoke test, metric gate 120 s | `Jenkinsfile:106-130` | Yes | Prometheus missing → gate skips (`metric-gate.sh:10-12`) | Canary analysis |
| Rollback | Auto on failure after deploy; manual job | `rollback.sh`, `Jenkinsfile.rollback` | Yes / on demand | No previous revision on first deploy (skipped) | Progressive delivery |
| Monitoring | Prometheus, Grafana, 4 alerts | `monitoring/` | Yes | No alert receiver | Alertmanager → email/Slack |
| Infrastructure | Terraform modules, Ansible roles, Jenkins infra jobs | `terraform/`, `ansible/`, `Jenkinsfile.infra` | Yes, **emulator only** | Real AWS differences | Run once on AWS |
| Feedback | Dashboards, rehearsal logs, PROGRESS log | `docs/PROGRESS.md`, `scripts/rehearsal.sh` | Partly | — | Post-incident notes |

## 2. Topics

Each topic: **A** beginner, **B** in this project, **C** advanced, **D** examiner questions.

### Git and branching
A. Git records every change; a branch is a parallel line of work merged back after review.
B. `feat/part-N-<name>` branches, 35 PRs, squash merges, release tag `v1.0.0`. Commit history shows two authors (repo account and Kareem).
C. Squash merges give a clean history per feature; tags pin a known-good state. No branch protection or required status checks were configured (Unknown: not visible in repo).
D. How did you review changes? What does a squash merge lose? How would you link a commit to a running pod? (Answer: SHA tag.)

### CI/CD
A. CI builds and tests every change automatically; CD delivers it to an environment automatically.
B. Jenkins `shop-pipeline`, 7 stages; builds #1 and #2 green (PROGRESS 26 Nov).
C. Fail-fast ordering (lint before build), `disableConcurrentBuilds`, 40-min timeout, build-once-deploy-the-same-image. Deploy step mutates `kustomization.yaml` in the workspace (not committed back).
D. What happens if Lint fails? If Verify fails? Why build once? Why not deploy on every push to main without tests?

### Automated builds and Docker
A. A container image packages the app with its runtime so it runs the same everywhere.
B. Two-stage Dockerfiles, slim base, UID 10001, HEALTHCHECK, pinned Python deps; `.dockerignore` per service.
C. Layer caching (requirements copied before code), smaller attack surface, non-root + `allowPrivilegeEscalation: false` + drop ALL in k8s. Base images use floating tags (`python:3.12-slim`, `postgres:16-alpine`) — not digest-pinned.
D. Difference image vs container? Why multi-stage? Why non-root? How to shrink further?

### Docker Compose
A. One file describing several containers and how they connect.
B. 5 services, `depends_on: service_healthy`, only nginx publishes a port, `DB_PASSWORD` mandatory, volume `pgdata`.
C. Health-gated startup avoids race conditions; compose is used by the pipeline's Test stage as an isolated integration environment.
D. Why does only nginx expose a port? What does `:?` do in `${DB_PASSWORD:?...}`?

### Linux environment
A. DevOps tools are built for Linux; on Windows we use WSL2.
B. Ubuntu in WSL2; scripts use `set -euo pipefail`; Ansible configures Ubuntu 24.04 nodes (kernel params, `br_netfilter`).
C. A WSL IPv6 routing issue made `terraform init` hang during rehearsal; fixed by disabling IPv6 in WSL (PROGRESS 4 Dec).
D. What does `set -euo pipefail` do? Why `br_netfilter` for Kubernetes?

### Configuration and environment variables
A. Settings passed to a program from outside, so the same image works in many places.
B. `SEARCH_URL`, `PAYMENT_URL` (ConfigMap `app-config`), `DATABASE_URL` (Secret), `APP_VERSION`, `IMAGE_BASE_URL` (ConfigMap `shop-env` on AWS), demo switches `ERROR_RATE`, `FAIL_READY`, `CPU_WORK`.
C. 12-factor config; the same image for local and AWS; Service name `db` kept identical via ExternalName so no app change is needed.
D. Where is `DATABASE_URL` defined in each environment?

### Secrets management
A. Passwords must never be in Git.
B. `docker/.env` (git-ignored), Secret `db-credentials` created by `local-k8s-up.sh` (local) or Ansible (AWS), Jenkins credentials (`dockerhub`, DB password), Ansible Vault example, random Grafana password Secret. `.gitignore` covers `.env`, tfstate, kubeconfigs, keys.
C. Kubernetes Secrets are base64, not encrypted at rest by default on k3s. The DB password reaches Terraform state (RDS password) — state is encrypted in S3. Jenkins sees secrets via `credentials()`.
D. Is a Kubernetes Secret encrypted? Where is the RDS password stored? What would you use in production? (External Secrets / AWS Secrets Manager / SOPS.)

### Cloud hosting and IaC
A. Infrastructure as Code describes servers and networks in files so they can be created and destroyed reliably.
B. 5 Terraform modules; S3 remote state with native lockfile; validations; `local_file` generates Ansible inventory; **applied only on the MiniStack emulator** (47 resources).
C. `count` toggles for RDS/ALB enable cheap tests; `default_tags` tag everything; bootstrap separated so destroy never deletes state.
D. What is the state file? What happens if two people apply? How would you import an existing resource? What does the emulator not prove?

### Deployment automation
A. Scripts or tools that put a new version live without manual steps.
B. Jenkins Deploy stage; locally also `scripts/local-k8s-up.sh` (imports images, applies overlay, **restarts deployments because the local tag `:dev` never changes**).
C. Mutable tags break declarative deploys (apply shows "unchanged"); the pipeline avoids this with SHA tags.
D. Why did the local script need `rollout restart`?

### Reverse proxy, networking, ports
A. A reverse proxy is a front door that forwards requests to the right internal service.
B. Ports: nginx 8080 (Service 80, NodePort 30080, exporter 9113), web 8080, search 8081, payment 8082, db 5432; host 8888 locally; Jenkins 8090; Grafana 3000 and Prometheus 9090 via port-forward; emulator 4566.
C. Kubernetes DNS + ClusterIP Services do load balancing across pods; Nginx keepalive upstreams; `proxy_next_upstream` retries; `/nginx_status` restricted to private ranges.
D. Trace a request from browser to database. Why NodePort 30080 on AWS?

### Database persistence and backups
A. Data must survive container restarts.
B. Local: StatefulSet + 1 Gi PVC; compose volume; AWS: RDS, 1-day automated backups, encrypted storage, `skip_final_snapshot = true` (demo).
C. No local backup job; RDS single-AZ; deleting the PVC loses local data.
D. What happens to orders if the db pod restarts? If you `terraform destroy`?

### Logging
A. Logs are text records of what happened.
B. gunicorn and Nginx write access logs to stdout (custom Nginx format with upstream times); read with `kubectl logs`.
C. No central logging (Loki/ELK not present); logs are lost when pods are deleted.
D. How would you find why a checkout failed yesterday? (Honest: only metrics survive; add Loki.)

### Monitoring and alerts
A. Monitoring measures health over time; alerts call attention when a rule is broken.
B. 4 alerts, 2 dashboards, metric gate. Alert test: inactive → pending → firing (rehearsal 4 Dec).
C. `for:` avoids flapping; rate windows (5m vs 1m in the gate); per-process counters; no receivers configured.
D. Why is the alert "pending" first? What are the golden signals?

### Recovery and rollback
A. Rollback returns to the previous working version.
B. Five layers (see `03` §8); demo with `FAIL_READY=true` showed only HTTP 200 (3802 requests).
C. `revisionHistoryLimit: 5`; rollback is per Deployment; DB schema changes would not be rolled back (no migrations).
D. What if the bad release passes readiness? What if a migration broke the DB?

### Application security
A. Reduce what an attacker can do.
B. Non-root containers, dropped capabilities, security headers, payment rate limit, RDS private + SG-restricted, SSH password login disabled, admin CIDR validated, no secrets in Git.
C. No authentication, no TLS on the ALB listener (HTTP :80 only), S3 images bucket public-read by design, Jenkins with Docker socket.
D. How would you add HTTPS? Who can reach Jenkins?

### Dependency management
B. Python packages pinned exactly; Terraform providers constrained; Helm chart version **not pinned** by default (`monitoring/install.sh:8`, optional `CHART_VERSION`); exporter pinned 1.4.2.
C. No lock files for transitive deps; no vulnerability scanning.

### Scalability, availability, reliability
B. HPA for web/search; 2 replicas minimum everywhere; PDBs; probes; retries in Nginx.
C. Bottlenecks: single PostgreSQL, a new DB connection per request (no pool), single k3s server, payment fixed at 2.
D. What breaks first at 10× users? (DB connections.)

### Release management
B. SHA-tagged images, `v1.0.0` Git tag, `APP_VERSION` shown in the footer ("version …") and checked by smoke test.
C. No changelog automation; releases are created by hand.

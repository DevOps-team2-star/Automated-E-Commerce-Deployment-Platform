# 16 — Project Evidence Index

"Where exactly is this implemented?" Search this file for a keyword. Line numbers are for `main` at commit `cff9ebf` (5 Dec 2026).

| Claim | Evidence | Label |
|---|---|---|
| Zero downtime during updates | `k8s/base/web.yaml:11` `maxUnavailable: 0`; readiness `:32-36`; rehearsal 3802/3802 HTTP 200 | Confirmed |
| HPA 60% CPU, 2–6 pods | `k8s/base/hpa.yaml:8-12,22-27` | Confirmed |
| Local cap 4 pods | `k8s/overlays/local/hpa-patch.yaml` | Confirmed |
| Scale-down waits 120 s | `k8s/base/hpa.yaml:15,30` | Confirmed |
| HPA scaled 2 → 4 | rehearsal logs 4 Dec (`scripts/hpa-demo.sh`) | Confirmed (run) |
| HPA needs requests | `web.yaml:43` requests cpu 100m | Confirmed |
| HPA owns replicas | `web.yaml:7` comment, no `replicas:` | Confirmed |
| Rollback targets kept | `web.yaml:8` `revisionHistoryLimit: 5` | Confirmed |
| PDB | `k8s/base/pdb.yaml` `minAvailable: 1` | Confirmed |
| Non-root containers | `app/web/Dockerfile:14,18`; `web.yaml:18-20,45-47` | Confirmed |
| Multi-stage builds | `app/web/Dockerfile:3,9,16` | Confirmed |
| 1 worker × 8 threads, why | `app/web/Dockerfile:22-24` | Confirmed |
| Only nginx publishes a port | `docker/docker-compose.yml:56-60` | Confirmed |
| Rate limit 10 r/s burst 20 → 429 | `nginx/default.conf:12-13,49-52` | Confirmed |
| Same Nginx config in K8s | `k8s/base/kustomization.yaml:17-21`; `scripts/check-sync.sh` in Lint | Confirmed |
| Nginx retries upstream errors | `nginx/default.conf:36` | Confirmed |
| Not ingress-nginx, reason | `CLAUDE.md` fixed decisions | Confirmed (documented) |
| NodePort 30080 for ALB | `k8s/base/nginx.yaml:70`; `terraform/modules/loadbalancer` | Confirmed |
| 7 pipeline stages | `jenkins/Jenkinsfile:27,50,62,72,79,88,106` | Confirmed |
| Pipeline green | `docs/PROGRESS.md:277-279` builds #1 and #2 | Confirmed (26 Nov) |
| SHA tag | `Jenkinsfile:31-32` | Confirmed |
| Registry fallback to local | `Jenkinsfile:34-43` | Confirmed |
| Auto-rollback only after deploy | `Jenkinsfile:102,135-143` | Confirmed |
| Metric gate 0.05 / 120 s | `Jenkinsfile:126`; `jenkins/scripts/metric-gate.sh:13-23` | Confirmed |
| Manual rollback job | `jenkins/Jenkinsfile.rollback`; `casc/jobs.yaml:19` | Confirmed |
| Nightly destroy 23:00 Cairo | `jenkins/casc/jobs.yaml:54` | Confirmed (config) |
| 4 alerts | `monitoring/alerts-shop.yaml:10,19,25,31` | Confirmed |
| Alert reached firing | rehearsal 4 Dec and 16:17 run | Confirmed (run) |
| 2 dashboards as code | `monitoring/dashboards/generate.py` + 2 JSON | Confirmed |
| Scrape 15 s, retention 2 d | `monitoring/values.yaml:17-19` | Confirmed |
| No alert receiver | `monitoring/values.yaml` alertmanager section has none | Confirmed (absence) |
| Checkout validation | `app/web/app.py:335-352` | Confirmed |
| 4 payment methods | `app/web/app.py:327-332` | Confirmed |
| Declined card 402 | `app/payment/app.py:78-80` | Confirmed |
| Stock row lock | `app/payment/app.py:86` `FOR UPDATE` | Confirmed |
| Error injection | `app/payment/app.py:20,65-67`; `app/web/app.py:24,273-274` | Confirmed |
| CPU load for demo | `app/search/app.py:19,41-44` | Confirmed |
| Schema + seed idempotent | `app/db/init.sql:4,13,36` | Confirmed |
| S3 state + lockfile | `terraform/envs/demo/versions.tf:11-15` | Confirmed |
| Emulator switch | `versions.tf:22-38`, variable `aws_endpoint` | Confirmed |
| agent_count 0–3 validation | `terraform/envs/demo/variables.tf:45-53` | Confirmed (tested 3 Dec) |
| admin_cidr not 0.0.0.0/0 | `variables.tf:25-32` | Confirmed |
| RDS private, encrypted, backups | `terraform/modules/database/main.tf` (`publicly_accessible = false`, `storage_encrypted`, `backup_retention_period = 1`) | Confirmed |
| No NAT | `terraform/modules/network/main.tf` (IGW + public route only) | Confirmed |
| Terraform → Ansible hand-off | `terraform/envs/demo/main.tf:61-80` `local_file` | Confirmed |
| Terraform 47 resources on emulator | rehearsal 4 Dec | Confirmed (emulator only) |
| Ansible 4 plays, 5 roles | `ansible/site.yml` | Confirmed (static) |
| RDS via ExternalName | `ansible/roles/app_config/tasks/main.yml:15-25` | Confirmed (code, not run) |
| SSH passwords disabled | `ansible/roles/common/tasks/main.yml:48` | Confirmed (code, not run) |
| Secrets not in Git | `.gitignore`, `docker/.env.example`, `vault.yml.example` | Confirmed |

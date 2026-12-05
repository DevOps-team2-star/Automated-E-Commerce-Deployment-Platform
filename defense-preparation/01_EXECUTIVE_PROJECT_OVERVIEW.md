# 01 — Executive Project Overview

Repository: `DevOps-team2-star/Automated-E-Commerce-Deployment-Platform`, branch `main`, release `v1.0.0`.
Evidence labels used everywhere in this package: **Confirmed** (seen in the repo or in a recorded run), **Inferred** (reasonable reading, not written down), **Unknown**, **Recommendation**.

## 1. One paragraph

The project takes a small, provided multi-service online shop (storefront, search API, payment API, PostgreSQL) and builds everything around it that a real team needs to ship it safely: container images, an Nginx edge proxy, Kubernetes manifests with health probes and auto-scaling, Prometheus/Grafana monitoring with alerts, a Jenkins CI/CD pipeline that tests, deploys, verifies and **rolls back automatically**, and Terraform + Ansible code that builds the same platform on AWS. The application code was given; **the team's work is the DevOps platform** (Confirmed: `app/*/app.py` headers say "Provided code", `CLAUDE.md`).

## 2. The problem

Online shops lose money when the site is down, and the riskiest moment is a release. Manual deployments are slow, inconsistent between machines, and hard to undo. Traffic spikes (sales, campaigns) need more capacity than normal days. Nobody notices a broken payment service until customers complain.

| Business need | What the project provides | Evidence |
|---|---|---|
| No downtime during updates | Rolling updates with `maxUnavailable: 0` + readiness probes | `k8s/base/web.yaml:11,32-36` |
| Undo a bad release fast | Pipeline auto-rollback + manual rollback job | `jenkins/Jenkinsfile:133-145`, `jenkins/Jenkinsfile.rollback` |
| Handle traffic spikes | HPA on web and search, 60% CPU, 2–6 pods (4 locally) | `k8s/base/hpa.yaml`, `k8s/overlays/local/hpa-patch.yaml` |
| Know when something breaks | 4 Prometheus alerts, 2 Grafana dashboards | `monitoring/alerts-shop.yaml`, `monitoring/dashboards/` |
| Same result every time | Images tagged by Git SHA, infra as code | `jenkins/Jenkinsfile:31-32`, `terraform/` |
| Protect the payment API | Nginx rate limit 10 r/s, burst 20, then 429 | `nginx/default.conf:12-13,49-52` |
| Keep cloud cost low | No NAT/EKS, small instances, nightly destroy | `terraform/envs/demo/variables.tf`, `jenkins/casc/jobs.yaml:54` |

## 3. Users

- **Shoppers** (application users): browse, search, add to cart, check out. No accounts or login exist (Confirmed: no auth code in `app/`).
- **The DevOps / engineering team** (platform users): push code, run Jenkins jobs, watch dashboards, roll back. This is the real audience of the project.

## 4. What the application does (from the code)

- Product list and search (`app/search/app.py:75-105`), served through the storefront (`app/web/app.py:282-312`).
- Cart in the browser (localStorage), count and total, 4 payment-method choices (card, cash on delivery, bank transfer, wallet) — the method is a **demo label only**, no real payment provider (`app/web/app.py:327-379`).
- Payment service records orders, decrements stock with a row lock (`SELECT ... FOR UPDATE`), declines cards ending in `0000` with HTTP 402 (`app/payment/app.py:63-108`).
- Failure injection for demos: `ERROR_RATE` (payment returns 500) and `FAIL_READY` (web fails readiness).

## 5. Scope of the DevOps work (9 deliverables)

| # | Deliverable | Status | Main evidence |
|---|---|---|---|
| 1 | Dockerized microservices | Confirmed, verified locally | `app/*/Dockerfile`, `docker/docker-compose.yml` |
| 2 | CI/CD pipeline (Jenkins) | Confirmed; builds #1 and #2 all 7 stages green (26 Nov) | `jenkins/Jenkinsfile`, `docs/PROGRESS.md:277-279` |
| 3 | Kubernetes + auto-scaling | Confirmed; 2→4 pods in rehearsal (4 Dec) | `k8s/`, `scripts/hpa-demo.sh` |
| 4 | Ansible configuration | **Code present, static checks only** (not run on real hosts) | `ansible/` |
| 5 | Prometheus/Grafana | Confirmed; alert reached `firing` (4 Dec) | `monitoring/` |
| 6 | Nginx reverse proxy | Confirmed | `nginx/default.conf` |
| 7 | Terraform for AWS (EC2, RDS, S3, ALB) | **Verified only on a local AWS emulator** (47 resources created/destroyed) | `terraform/`, `terraform/emulator.sh` |
| 8 | Automated rollback | Confirmed; zero failed requests in 3 runs (6571, 7226, 3802 requests) | `scripts/rollback-demo.sh`, `docs/PROGRESS.md:291` |
| 9 | Git repository | Confirmed; 35 pull requests, one branch per part | GitHub PR list |

## 6. Honest limits (say these before the committee finds them)

1. Real AWS was **never applied**; Terraform ran against the MiniStack emulator; Ansible was only syntax/list checked.
2. Images go to a local k3d registry (`localhost:5050`), not Docker Hub, until credentials are added.
3. No unit tests; testing is smoke/integration tests through Nginx.
4. No authentication; payment is a mock.
5. Alerts are visible in Prometheus/Alertmanager UI but **no notification receiver** (email/Slack) is configured.
6. Logs go to stdout only; no central log system.

## 7. Key numbers (all measured, none estimated)

| Number | Meaning | Source |
|---|---|---|
| 7 | Jenkins pipeline stages | `jenkins/Jenkinsfile:27-106` |
| 2 → 4 | search pods under load (local cap 4) | rehearsal 4 Dec |
| 3802 / 3802 | HTTP 200 during bad release + rollback | rehearsal 4 Dec |
| 120 s | HPA scale-down stabilization window | `k8s/base/hpa.yaml:15` |
| 5% for 2 min | `ShopHighErrorRate` condition | `monitoring/alerts-shop.yaml:12-14` |
| 0.05 over 120 s | pipeline metric gate threshold | `jenkins/Jenkinsfile:126` |
| 47 | Terraform resources in the emulator cycle | rehearsal 4 Dec |

# 14 — Team Ownership Matrix

**Confirmed presentation responsibilities (stated by Kareem, 5 Dec):** Kareem = **Ansible + CI/CD**; one member = **Docker**; one member = **Kubernetes**; other members = remaining topics. These are presentation responsibilities, not proof of who wrote which code. Names other than Kareem's are not in the repository: fill the `[member]` cells. Arabic guides per assignment: `AR_02` (Ansible + CI/CD), `AR_03` (Docker), `AR_04` (Kubernetes), `AR_05` (others).

| Part | Member | Main responsibilities | Relevant files | Must know | Related components | Questions to prepare (see `09_QUESTION_BANK`) |
|---|---|---|---|---|---|---|
| P1 Application + Docker + Compose | [Docker member] (confirmed topic) | Explain the 4 services, request flow, Dockerfiles, compose | `app/`, `docker/` | Image vs container, multi-stage, non-root, healthchecks, DB schema, checkout flow | Nginx, K8s probes | Q-APP, Q-DOCK |
| P2 Nginx | [member] | Routing, rate limit, retries, same config in compose/K8s | `nginx/`, `k8s/base/nginx.yaml` | reverse proxy, upstream, `limit_req`, 429, NodePort 30080 | K8s Services, ALB | Q-NET |
| P3 Kubernetes + HPA | [Kubernetes member] (confirmed topic) | Deployments, probes, rolling update, HPA, PDB, Kustomize | `k8s/`, `scripts/local-k8s-up.sh`, `hpa-demo.sh` | readiness vs liveness, requests, HPA math, stabilization 120 s | Rollback, monitoring | Q-K8S |
| P4 Monitoring | [member] | Prometheus, ServiceMonitors, 4 alerts, dashboards, metric gate query | `monitoring/`, `jenkins/scripts/metric-gate.sh` | PromQL `rate`, `for:`, golden signals | CI/CD Verify | Q-MON |
| P5 Jenkins CI/CD | **Kareem** (confirmed) | 7 stages, JCasC, 5 jobs, credentials, registry fallback | `jenkins/` | CI vs CD, build once, SHA tags, DooD | Docker, K8s, Terraform jobs | Q-CICD |
| P6 Rollback | **Kareem** (part of CI/CD; Kubernetes member explains layer 1) | 5 layers, demo with `FAIL_READY`, manual job | `jenkins/scripts/rollback.sh`, `Jenkinsfile.rollback`, `scripts/rollback-demo.sh` | ReplicaSet history, `rollout undo`, zero-downtime evidence | K8s, monitoring | Q-RB |
| P7 Terraform | [member] | Modules, state, locking, validations, emulator | `terraform/` | state, plan/apply, count/for_each, cost controls | Ansible, Jenkins infra | Q-TF |
| P8 Ansible | **Kareem** (confirmed) | Roles, idempotency, k3s install, RDS wiring | `ansible/` | agentless, inventory from Terraform, Vault, ExternalName | Terraform, K8s | Q-ANS |
| Demo operator | [member] | Runs `10_LIVE_DEMO_RUNBOOK.md` on the demo machine | `scripts/` | every demo command and its reset | all | Q-DEMO |

Remaining to assign: P2 Nginx, P4 Monitoring, P7 Terraform — **team to decide**. Everyone must still be able to explain the architecture slide and the request flow.

## Each member also needs
- **How your part affects others:** e.g. readiness probes (P3) are what make rollback (P6) zero-downtime; the metric gate (P5) depends on Prometheus (P4).
- **Questions outside your part:** every member should answer Q-GEN (general) and the "trace a request" question.
- **When you don't know:** "That part is owned by [name]; what I can say is … " or "We did not test that; here is how we would." Never invent a number or a feature.

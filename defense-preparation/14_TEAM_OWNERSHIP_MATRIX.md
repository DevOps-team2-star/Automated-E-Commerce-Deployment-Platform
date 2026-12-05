# 14 — Team Ownership Matrix

The repository lists the five team members (README) but **no confirmed assignments**. The parts below are component-based so they can be assigned; replace each `[member]` with a name agreed by the team. Do not present an assignment that did not happen.

| Part | Member | Main responsibilities | Relevant files | Must know | Related components | Questions to prepare (see `09_QUESTION_BANK`) |
|---|---|---|---|---|---|---|
| P1 Application + Docker + Compose | [member] | Explain the 4 services, request flow, Dockerfiles, compose | `app/`, `docker/` | Image vs container, multi-stage, non-root, healthchecks, DB schema, checkout flow | Nginx, K8s probes | Q-APP, Q-DOCK |
| P2 Nginx | [member] | Routing, rate limit, retries, same config in compose/K8s | `nginx/`, `k8s/base/nginx.yaml` | reverse proxy, upstream, `limit_req`, 429, NodePort 30080 | K8s Services, ALB | Q-NET |
| P3 Kubernetes + HPA | [member] | Deployments, probes, rolling update, HPA, PDB, Kustomize | `k8s/`, `scripts/local-k8s-up.sh`, `hpa-demo.sh` | readiness vs liveness, requests, HPA math, stabilization 120 s | Rollback, monitoring | Q-K8S |
| P4 Monitoring | [member] | Prometheus, ServiceMonitors, 4 alerts, dashboards, metric gate query | `monitoring/`, `jenkins/scripts/metric-gate.sh` | PromQL `rate`, `for:`, golden signals | CI/CD Verify | Q-MON |
| P5 Jenkins CI/CD | [member] | 7 stages, JCasC, 5 jobs, credentials, registry fallback | `jenkins/` | CI vs CD, build once, SHA tags, DooD | Docker, K8s, Terraform jobs | Q-CICD |
| P6 Rollback | [member] | 5 layers, demo with `FAIL_READY`, manual job | `jenkins/scripts/rollback.sh`, `Jenkinsfile.rollback`, `scripts/rollback-demo.sh` | ReplicaSet history, `rollout undo`, zero-downtime evidence | K8s, monitoring | Q-RB |
| P7 Terraform | [member] | Modules, state, locking, validations, emulator | `terraform/` | state, plan/apply, count/for_each, cost controls | Ansible, Jenkins infra | Q-TF |
| P8 Ansible | [member] | Roles, idempotency, k3s install, RDS wiring | `ansible/` | agentless, inventory from Terraform, Vault, ExternalName | Terraform, K8s | Q-ANS |
| Demo operator | [member] | Runs `10_LIVE_DEMO_RUNBOOK.md` on the demo machine | `scripts/` | every demo command and its reset | all | Q-DEMO |

With five people and eight parts, a natural split is: P1+P2, P3+P6, P4, P5, P7+P8 — **team to decide**. Everyone must still be able to explain the architecture slide and the request flow.

## Each member also needs
- **How your part affects others:** e.g. readiness probes (P3) are what make rollback (P6) zero-downtime; the metric gate (P5) depends on Prometheus (P4).
- **Questions outside your part:** every member should answer Q-GEN (general) and the "trace a request" question.
- **When you don't know:** "That part is owned by [name]; what I can say is … " or "We did not test that; here is how we would." Never invent a number or a feature.

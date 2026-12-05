# 04 — Technical Stack and Decisions

"Documented reason" means the team wrote it down (in `CLAUDE.md`, code comments, `docs/`). Where nothing was written, the row says **Confirmed implementation reason: not documented** and gives a technically reasonable justification instead.

## 1. Decision matrix

| Technology (version) | Actual role | Reason for selection | Alternative | Trade-off | Evidence |
|---|---|---|---|---|---|
| Python 3.12 / Flask 3.0.3 / gunicorn 23.0.0 | The provided app | Provided, not chosen by the team | Node.js, Go | — | `app/*/requirements.txt` |
| gunicorn 1 worker × 8 threads | App server | Documented: prometheus_client counts per process; scale with pods, not workers | multiprocess mode of prometheus_client | Less per-pod throughput; simpler correct metrics | `app/web/Dockerfile:22-24` |
| Docker multi-stage, `python:3.12-slim`, UID 10001 | Packaging | Documented: small runtime image, non-root | Distroless, Alpine | slim is bigger than distroless but has a shell for debugging | `app/*/Dockerfile` |
| Docker Compose | Local stack + pipeline Test stage | Documented: whole shop on one machine; same images as k8s | Run tests directly in k8s | Fast, isolated test before touching the cluster | `docker/docker-compose.yml` |
| PostgreSQL 16 | Data store | Provided schema; RDS supports it | MySQL | — | `app/db/Dockerfile`, `variables.tf` |
| Nginx (unprivileged) as a Deployment | Edge proxy everywhere | Documented: community ingress-nginx retired March 2026 (no security fixes); same config in compose and k8s | Traefik (k3s default, disabled), HAProxy, Gateway API | Must route manually (no Ingress objects) | `CLAUDE.md`, `nginx/default.conf` header |
| k3d (local) / k3s on EC2 (AWS) | Kubernetes | Documented: light, same distribution locally and on AWS; no EKS for cost | minikube, kind, EKS | k3s single server = control-plane single point of failure | `CLAUDE.md`, `docs/explain/part-3.md` |
| Kustomize base + overlays | Per-environment config | Documented: one base, small patches (local: Postgres, HPA max 4; aws: db-init Job, Docker Hub images) | Helm chart for the app | No templating language; patches are explicit | `k8s/` |
| HPA autoscaling/v2, 60% CPU | Scaling | 60% target documented in README KPIs; reason for the value not documented | KEDA (request-rate scaling), VPA | CPU is a proxy for load; the app is CPU-light so `burn_cpu` exists for the demo | `k8s/base/hpa.yaml` |
| kube-prometheus-stack (Helm) | Monitoring | Fixed decision; bundles Prometheus, Alertmanager, Grafana, operators | Datadog, CloudWatch, VictoriaMetrics | Heavy on a laptop; free and standard | `monitoring/install.sh`, `values.yaml` |
| Jenkins LTS in Docker + JCasC | CI/CD | Fixed decision (course stack); configuration as code | GitHub Actions, GitLab CI | Self-hosted server to maintain; full control and runs locally | `jenkins/` |
| Docker socket mount (DooD) | Jenkins builds images | Documented: simpler than Docker-in-Docker | DinD, Kaniko, BuildKit | Jenkins container effectively has root on the host Docker | `docs/explain/part-5.md` |
| Git SHA image tags | Traceability, rollback target | Documented: never `latest` | SemVer tags | Not human-friendly, but unique and immutable | `CLAUDE.md`, `Jenkinsfile:31` |
| Terraform ≥ 1.10, AWS provider 5.x, S3 backend `use_lockfile` | IaC | Documented: native S3 locking, no DynamoDB | CloudFormation, Pulumi, CDK | Needs a bootstrap bucket outside the main stack | `terraform/envs/demo/versions.tf` |
| MiniStack emulator | Testing Terraform without AWS | Documented: real AWS postponed by the team | LocalStack, real sandbox account | Proves plan/apply logic, not real networking or IAM | `CLAUDE.md`, `terraform/emulator.sh` |
| EC2 + k3s instead of EKS; no NAT | AWS compute | Documented: cost | EKS, ECS Fargate | Nodes need public IPs; more self-management | `CLAUDE.md`, `modules/network` |
| RDS PostgreSQL db.t4g.micro | AWS database | Managed backups and patching; cheapest class | Postgres on EC2 / StatefulSet | Single AZ (`multi_az = false`) | `modules/database/main.tf` |
| ALB | AWS entry point | "ELB" deliverable; health checks to NodePort 30080 | NLB | L7 features, slightly more cost | `modules/loadbalancer` |
| Ansible (agentless, roles) | Configure EC2 into k3s cluster | Documented: Terraform creates, Ansible configures | cloud-init user data, Terraform provisioners | Extra tool; idempotent and readable | `ansible/`, `docs/explain/part-8.md` |
| hey | Load generation for HPA/rollback demos | Not documented | k6, JMeter | Simple single binary | `scripts/hpa-demo.sh` |

## 2. Oral answers for the most likely "why" questions

**Why Kubernetes for a small shop? Isn't it too much?**
"For four services on one laptop it is more than strictly needed. We used it because the requirements were zero-downtime updates, auto-scaling and self-healing, which Kubernetes gives through rolling updates, the HPA and probes. We kept it light with k3s instead of a full distribution or EKS."

**Why Jenkins and not GitHub Actions?**
"Jenkins was the course CI tool and it runs on our own machine, so it can reach the local k3d cluster directly. We configured it fully as code with JCasC and Jenkinsfiles, so it can be recreated. GitHub Actions would need a self-hosted runner to reach our local cluster." (Confirmed implementation reason: course stack per `CLAUDE.md`; the runner point is our technical justification.)

**Why Nginx and not an Ingress controller?**
"The community ingress-nginx project was retired in March 2026 and no longer gets security fixes. We run plain Nginx with the same config file in compose and Kubernetes, behind a LoadBalancer Service locally and the ALB on AWS."

**Why tag with the Git SHA?**
"So every running pod maps to exactly one commit. `latest` changes meaning over time, which makes rollbacks and audits unreliable."

**Why k3s on EC2 instead of EKS?**
"Cost and simplicity for a demo: EKS charges for the control plane and needs more setup. The trade-off is that we manage the control plane ourselves and the single server is a single point of failure."

**Why test against an emulator instead of AWS?**
"To validate the Terraform logic with zero cost and no risk of leaving billed resources. The same code targets AWS when the endpoint variable is empty. We say clearly that the emulator does not prove real networking or IAM."

**Why Kustomize and not Helm for the app?**
"Our manifests are plain YAML with small differences per environment, so overlays were enough and easier to read. We do use Helm for the third-party monitoring stack."

**Why one gunicorn worker?**
"The Prometheus client keeps counters per process; with several workers each scrape would hit one random process and the numbers would be wrong. We scale horizontally with more pods instead."

## 3. Is each piece necessary at this scale?

| Piece | Necessary for the requirement? | Honest view |
|---|---|---|
| Kubernetes + HPA | Yes for "auto-scaling, zero downtime" | Overkill for real traffic of this size, chosen to meet the learning goals |
| Separate search/payment services | Provided by the app | A monolith would be simpler to run |
| Prometheus stack | Yes for alerting and the metric gate | Resource-heavy on a laptop (~1 GiB) |
| Terraform + Ansible | Yes for the AWS deliverable | Not exercised on real AWS yet |

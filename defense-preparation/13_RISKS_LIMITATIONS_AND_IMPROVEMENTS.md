# 13 — Risks, Limitations and Improvements Register

Severity is for a production version of this system. "Response" is what to say in the defense.

| # | Issue | Type | Severity | Evidence | Response in the defense | Improvement |
|---|---|---|---|---|---|---|
| 1 | Terraform never applied to real AWS | Unverified | High (for the AWS deliverable) | Only `terraform/emulator.sh` runs recorded (47 resources) | "We validated the full apply/destroy on an AWS emulator to avoid cost and risk; real AWS needs credentials and one run." | One supervised `infra-apply` + `infra-destroy` |
| 2 | Ansible never run on real hosts | Unverified | High | Only `--syntax-check`, inventory graph, `--list-tasks` | "Statically validated; it runs after Terraform creates real servers." | Run with the AWS step; test with Molecule/Vagrant |
| 3 | Images in local registry, not Docker Hub | Deployment | Medium | `Jenkinsfile:34-43` fallback to `localhost:5050` | "The pipeline switches to Docker Hub automatically when the credential exists." | Add `dockerhub` credential |
| 4 | Jenkins pipeline last proven green on 26 Nov, before the storefront change | Verification gap | Medium | `docs/PROGRESS.md:277-279` | Run `shop-pipeline` once before the demo | Re-run and capture Stage View |
| 5 | No unit tests | Testing | Medium | no test files | "Our tests are integration tests through the real entry point: smoke tests in compose and after deploy." | pytest for checkout validation and pay logic |
| 6 | No authentication | Security / missing | Medium (provided app) | no auth code | "Out of scope: the app was provided; the project is the platform." | OAuth/OIDC, sessions |
| 7 | Rate limit bypassed by internal web → payment calls | Security | Medium | `configmap.yaml` `PAYMENT_URL=http://payment:8082` | Say it if asked: limit protects the public API path | Rate-limit `/checkout` too, or route internal calls via policy |
| 8 | ALB HTTP only, no TLS | Security | High in prod | `loadbalancer/main.tf:73-76` | "Demo uses HTTP; production adds an ACM certificate and HTTPS listener." | ACM + 443 listener + redirect |
| 9 | Alerts have no notification receiver | Operations | Medium | `monitoring/values.yaml` (no receivers) | "Alerts fire and are visible; routing to email/Slack is the next step." | Alertmanager receiver |
| 10 | No central logging | Operations | Medium | stdout only | "Metrics are kept 2 days; logs are per-pod." | Loki + Promtail |
| 11 | Single PostgreSQL, new connection per request, no pool | Scalability | Medium | `search/app.py:28`, `payment/app.py:30-31` | "The DB is the first bottleneck at higher load." | PgBouncer, read replicas, RDS Multi-AZ |
| 12 | k3s single server node | Availability | Medium | `modules/compute` 1 server | "Control plane is a single point of failure; acceptable for a demo." | 3 servers with embedded etcd, or EKS |
| 13 | RDS single-AZ, `skip_final_snapshot`, 1-day backup | Data | Medium | `modules/database/main.tf` | "Chosen so destroy never blocks; production changes these." | Multi-AZ, final snapshot, longer retention |
| 14 | K8s Secrets not encrypted at rest | Security | Low–Med | k3s default | | Secrets encryption, External Secrets |
| 15 | Jenkins mounts the Docker socket | Security | Medium | `jenkins/run-jenkins.sh` | "Trade-off for simplicity on a laptop." | Kaniko/BuildKit rootless agents |
| 16 | Helm chart and base images not pinned | Reproducibility | Low | `monitoring/install.sh:8`, Dockerfiles | | Pin versions/digests |
| 17 | Payment method not stored | Functionality | Low | `orders` table | "It is a demo label; the mock payment does not distinguish methods." | Add column + migration |
| 18 | No DB migrations tool | Maintainability | Low | single `init.sql` | | Alembic/Flyway |
| 19 | Mutable local `:dev` tag | Deployment | Low (local only) | `overlays/local/kustomization.yaml:16-19` | Fixed with `rollout restart` in `local-k8s-up.sh` | Use SHA tags locally too |
| 20 | Demo machine: WSL IPv6 issue, port 8080 taken | Demo risk | Medium | PROGRESS 4 Dec | Use `127.0.0.1:8888`; disable IPv6 only if `terraform init` hangs | Preflight checks |
| 21 | `Ctrl+Z` during a demo script leaves `ERROR_RATE=0.3` / `FAIL_READY=true` | Demo risk | Medium | rehearsal 4 Dec | Never suspend scripts; reset commands in runbook | — |
| 22 | S3 images bucket public-read | Security (by design) | Low | `modules/storage/main.tf:36` | "Product images are public content." | CloudFront + OAC |

## Things the team must personally confirm before the defense
1. Who owns which part (fills `14_TEAM_OWNERSHIP_MATRIX.md`).
2. That `shop-pipeline` runs green on the current `main`.
3. Whether you will show real AWS (needs account + approval) or the emulator (current plan).
4. Which machine runs the demo, and that `demo-preflight.sh` ends READY on it.

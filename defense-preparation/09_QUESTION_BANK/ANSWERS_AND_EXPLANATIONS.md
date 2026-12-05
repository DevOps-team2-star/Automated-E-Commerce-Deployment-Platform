# Question Bank — Answers and Explanations

Numbers match `QUESTIONS_ONLY.md`. Part A: full answer cards for the ★ questions. Part B: short answers for the rest.

---

## Part A — Answer cards

### Q1 ★ What does your project do and what part is your work?
- **Arabic meaning:** عايزين يعرفوا إنك فاهم المشروع كله وفاصل بين اللي جالكم جاهز واللي عملتوه.
- **Difficulty:** Beginner
- **Evaluates:** clarity, honesty about scope.
- **Short answer:** "We built a DevOps platform around a provided online shop with four services. The platform builds the services into containers, runs them on Kubernetes with health checks and autoscaling, deploys every change through a seven-stage Jenkins pipeline that verifies the release and rolls back automatically, monitors everything with Prometheus and Grafana, and describes the AWS environment in Terraform and Ansible. The shop code was given; all the DevOps parts are ours."
- **Detail:** app headers say "Provided code"; deliverables 1–9 in README.
- **Evidence:** `app/*/app.py:1-3`, `README.md` Project Files table.
- **Follow-ups:** "Which part is yours?" "Show me the pipeline."
- **Trap:** claiming the app was written by the team.
- **Honest limit:** AWS was validated on an emulator.
- **Study:** `01_EXECUTIVE_PROJECT_OVERVIEW.md`.

### Q3 ★ Trace one request from the browser to the database
- **Arabic:** امشي بطلب واحد خطوة بخطوة.
- **Difficulty:** Intermediate
- **Evaluates:** end-to-end understanding of networking and services.
- **Short answer:** "Locally the browser hits port 8888, which k3d maps to the LoadBalancer Service on port 80, which sends it to an Nginx pod on 8080. Nginx matches `/` and proxies to the web Service on 8080. Web calls search through its Service name on 8081, search runs a SELECT on PostgreSQL on 5432 and returns JSON, and web renders the HTML. For checkout, web calls payment on 8082 once per cart line and payment writes the order in a transaction."
- **Detail:** Kubernetes DNS resolves `search` to a ClusterIP; kube-proxy forwards to a ready pod; only ready pods are endpoints.
- **Evidence:** `scripts/local-k8s-up.sh:9,18`, `nginx/default.conf:15-17,45-52`, `app/web/app.py:288-295,353-358`, `k8s/base/configmap.yaml`.
- **Follow-ups:** "On AWS?" → ALB :80 → NodePort 30080 → Nginx. "What if search is down?" → web readiness fails.
- **Trap:** saying the browser talks to search directly.
- **Study:** `03` §3, diagram `architecture/02_runtime_components`.

### Q6 ★ Biggest limitation today
- **Arabic:** إيه أضعف حاجة عندكم؟ (بيختبر الصراحة)
- **Difficulty:** Examiner Challenge
- **Short answer:** "The AWS part has not run on a real account. Terraform was applied and destroyed on a local AWS emulator and Ansible only passed static checks, so real networking, IAM and server boot are unproven. Technically, the next bottleneck is the single PostgreSQL database with a new connection per request."
- **Evidence:** `13_RISKS…` rows 1, 2, 11.
- **Follow-up:** "Why didn't you?" → cost and risk; real AWS postponed by the team; requires approval and credentials.
- **Trap:** saying "nothing".

### Q10 ★ Two customers buy the last item at the same time
- **Arabic:** إزاي بتمنعوا البيع الزيادة؟
- **Difficulty:** Advanced
- **Short answer:** "Payment reads the product row with SELECT … FOR UPDATE inside a transaction. The second request waits for the lock, then sees the updated stock and gets 409 out of stock."
- **Evidence:** `app/payment/app.py:85-99`.
- **Follow-up:** "Did you test it under concurrency?" → No, it is implemented in the provided code but not load-tested by us.
- **Trap:** claiming it was tested.

### Q19 ★ Why multi-stage Dockerfiles?
- **Arabic:** ليه مرحلتين في الـ Dockerfile؟
- **Difficulty:** Intermediate
- **Short answer:** "Stage one installs the Python packages into a folder; stage two starts from a clean slim image and copies only those packages and app.py. The final image has no build cache, is smaller, runs as user 10001 and has a health check."
- **Evidence:** `app/web/Dockerfile:3-24`.
- **Follow-up:** "Why slim, not distroless?" → slim keeps a shell for debugging; distroless is smaller and an improvement.
- **Study:** layer caching (requirements copied before code).

### Q21 ★ Why one gunicorn worker with 8 threads?
- **Arabic:** ليه worker واحد بس؟
- **Difficulty:** Advanced
- **Short answer:** "The Prometheus client keeps counters in process memory. With several workers, each scrape would read one random worker and the numbers would jump. One process with threads keeps metrics correct, and we scale by adding pods."
- **Evidence:** comment `app/web/Dockerfile:22-23`.
- **Follow-up:** "Alternative?" → prometheus_client multiprocess mode with a shared directory.

### Q27 ★ Explain `limit_req zone=payment_limit burst=20 nodelay`
- **Arabic:** اشرح سطر الـ rate limit.
- **Difficulty:** Intermediate
- **Short answer:** "The zone allows 10 requests per second per client IP. Burst 20 lets up to 20 extra requests through at once for short spikes, and nodelay serves them immediately instead of spacing them out. Beyond that Nginx returns 429."
- **Evidence:** `nginx/default.conf:12-13,50`; demo `scripts/nginx-demo.sh`.
- **Follow-up:** Q28, Q32.

### Q28 ★ Does the rate limit protect storefront checkouts?
- **Arabic:** الـ limit بيحمي الشراء من الواجهة؟ (سؤال فخ)
- **Difficulty:** Examiner Challenge
- **Short answer:** "No. The limit is on the public `/api/payment/` path. The storefront calls payment directly inside the cluster through `PAYMENT_URL`, which bypasses Nginx. To protect checkout we would also limit `/checkout` in Nginx."
- **Evidence:** `k8s/base/configmap.yaml` `PAYMENT_URL: http://payment:8082`; `nginx/default.conf:45,49-52`.
- **Trap:** answering "yes".

### Q33 ★ Readiness vs liveness
- **Arabic:** الفرق بين الفحصين.
- **Difficulty:** Beginner
- **Short answer:** "Readiness asks: may this pod receive traffic now? If it fails, the pod is removed from the Service but not restarted. Liveness asks: is it stuck? If it fails, Kubernetes restarts the container. Our web readiness also checks that search is healthy and fails on purpose when FAIL_READY is true."
- **Evidence:** `k8s/base/web.yaml:32-41`, `app/web/app.py:271-279`.

### Q34 ★ How does the HPA decide? Do the maths
- **Arabic:** احسب عدد الـ pods.
- **Difficulty:** Intermediate
- **Short answer:** "Utilization is CPU used divided by the request, 100 millicores. Desired replicas = ceil(current × utilization ÷ target). With 2 pods at about 250% and a 60% target: ceil(2 × 250 / 60) = 9, capped by maxReplicas, which is 4 locally, so it went to 4."
- **Evidence:** `k8s/base/hpa.yaml`, `overlays/local/hpa-patch.yaml`, rehearsal 14:41:59 replicas 4.
- **Follow-up:** "Why 4 locally?" → laptop CPU.

### Q36 ★ Why does scale-down take a couple of minutes?
- **Arabic:** ليه التقليل بياخد وقت؟
- **Difficulty:** Advanced
- **Short answer:** "We set a 120-second scale-down stabilization window: the HPA uses the highest recommendation of the last two minutes, so a short dip does not remove pods that will be needed again. Add metrics-server's collection delay and it takes a little over two minutes."
- **Evidence:** `k8s/base/hpa.yaml:13-15` (default would be 300 s).
- **Trap:** saying "5 minutes" (that is the Kubernetes default, not our setting).

### Q46 ★ Inactive → pending → firing
- **Arabic:** إزاي الـ alert بيتحول لحالة firing؟
- **Difficulty:** Intermediate
- **Short answer:** "Prometheus evaluates the rule every 15 seconds. When the 5xx ratio over 5 minutes passes 5%, the alert is pending. If it stays true for the `for: 2m` period, it fires. In our test with 30% injected errors it went pending at 14:49:07 and firing at 14:51:07, exactly two minutes later."
- **Evidence:** `monitoring/alerts-shop.yaml:10-18`, rehearsal log.

### Q48 ★ Who is notified?
- **Arabic:** مين بيوصله التنبيه؟
- **Difficulty:** Examiner Challenge
- **Short answer:** "Nobody automatically yet. Alertmanager is installed but no receiver is configured, so alerts are visible in Prometheus and Alertmanager. Adding an email or Slack receiver is a small values change and our next step."
- **Evidence:** `monitoring/values.yaml` (no receivers).
- **Trap:** claiming email/Slack.

### Q52 ★ Walk through the 7 stages
- **Short answer:** "Checkout tags the build with the commit hash. Lint catches bad Dockerfiles, broken overlays, Python syntax errors, unformatted Terraform and drift between the Nginx config copies. Build makes all images once. Test runs the whole shop in compose and does a real purchase and a declined card. Push uploads the images. Deploy sets the new image tag in the overlay and applies it. Verify waits for rollouts, smoke-tests through Nginx and watches the 5xx ratio for two minutes. Any failure after Deploy triggers rollback."
- **Evidence:** `jenkins/Jenkinsfile:27-145`.
- **Arabic / difficulty:** اشرح المراحل / Intermediate.
- **Trap:** claiming unit tests.

### Q55 ★ Why Jenkins and not GitHub Actions?
- **Short answer:** "Jenkins was the course's CI tool and runs on the same machine as our local cluster, so it can deploy to it directly. We kept it reproducible with Configuration as Code and Jenkinsfiles in Git. GitHub Actions would need a self-hosted runner to reach a local cluster; for a cloud-only setup it would be a good alternative."
- **Note:** the course-stack reason is documented (`CLAUDE.md`); the runner argument is our technical justification.

### Q61 ★ Five rollback layers
- **Short answer:** "One: rolling updates with maxUnavailable 0 and readiness, so a broken pod never gets traffic. Two: Jenkins post-failure runs rollout undo if we had deployed. Three: the metric gate fails Verify if 5xx is above 5% for two minutes, which triggers layer two. Four: a manual rollback job for any service and revision. Five: versioned Terraform state and RDS daily backups for infrastructure and data."
- **Evidence:** `03` §8 table.

### Q62 ★ How did you prove zero downtime?
- **Short answer:** "We sent continuous traffic with hey for 150 seconds, shipped a release whose pods never become ready, then rolled back. hey reports every status code: three runs gave 6571, 7226 and 3802 responses, all 200."
- **Evidence:** `scripts/rollback-demo.sh`, `docs/PROGRESS.md:291`, rehearsal 4 Dec.
- **Follow-up:** "Is that real downtime proof?" → it proves no failed requests at that load on one laptop; not a production SLA.

### Q64 ★ Ready but wrong prices
- **Short answer:** "Readiness and the metric gate would not catch it, because nothing returns 5xx. That is why layer four exists: someone runs shop-rollback and picks the previous revision. Canary releases with business metrics would be the improvement."

### Q68 ★ What is state and where is yours?
- **Short answer:** "Terraform's record of what it created, used to compute the next plan. Ours is in an S3 bucket created by a separate bootstrap stack that is never destroyed; it is encrypted, versioned and locked with Terraform's native S3 lock file."
- **Evidence:** `terraform/envs/demo/versions.tf:11-15`, `terraform/bootstrap/main.tf:46-71`.

### Q70 ★ Did you deploy to AWS?
- **Arabic:** نزلتوا على AWS بجد؟ (قول الحقيقة)
- **Short answer:** "Not to a real account. We ran the full apply and destroy against MiniStack, a local AWS emulator: 47 resources created and destroyed, zero cost. That proves the modules, variables, validations, state backend and outputs. It does not prove real networking, IAM permissions or that the servers boot, so Ansible was only checked statically. A real run needs credentials and one supervised job."
- **Evidence:** `terraform/emulator.sh`, `versions.tf:22-38`.
- **Trap:** implying it ran on AWS.

### Q80 ★ Idempotency
- **Short answer:** "Running the playbook twice gives the same result; the second run should report changed=0. The k3s install is skipped when k3s is already there, and modules like apt and copy only change what differs. We have not run it on real hosts yet, so we have not shown that second run."
- **Evidence:** `ansible/roles/k3s_server/tasks/main.yml:2`.

### Q86 ★ Are Kubernetes Secrets encrypted?
- **Short answer:** "They are base64-encoded, not encrypted, unless encryption at rest is enabled, which we did not configure on k3s. We keep them out of Git and create them from `.env`, Jenkins or Ansible. For production we would use encryption at rest or an external secrets manager."

### Q89 ★ 10× users
- **Short answer:** "The HPA would add web and search pods up to six each, but the database would break first: one PostgreSQL instance and a new connection per request. Fixes: connection pooling with PgBouncer, RDS Multi-AZ and read replicas, more agents (agent_count up to 3 today), and scaling payment too."

---

## Part B — Short answers

| # | Answer |
|---|---|
| 2 | Releases cause outages; we make them safe, scalable, observable and reproducible. |
| 4 | Shoppers use the shop; the team uses the platform (Jenkins, dashboards, rollback). |
| 5 | Personal; the rollback drill (zero failed requests) is a strong choice. |
| 7 | One supervised real-AWS run, then alert receivers and HTTPS. |
| 8 | web storefront, search catalogue, payment mock, PostgreSQL. |
| 9 | See Q3/slide 7: validate, one `/pay` per line, row lock, order insert. |
| 11 | 402 Payment Required for cards ending 0000 (business decline, not a server error). |
| 12 | No; it is returned in the response only. |
| 13 | Browser localStorage (`shop_cart_v1`). |
| 14 | Yes at scale (connection cost, DB connection limit); fix with pooling. |
| 15 | No. |
| 16 | Lines fail with 503 reasons; response 502 if all lines failed with 5xx. |
| 17 | Nothing new: `IF NOT EXISTS` and `WHERE NOT EXISTS`. |
| 18 | Image = read-only template; container = running instance of it. |
| 20 | Non-root reduces damage if the app is compromised; K8s also sets `runAsNonRoot`. |
| 22 | Internal services do not need to be reachable from outside. |
| 23 | Start a service only after its dependency's health check passes. |
| 24 | `latest` moves; SHA identifies exactly one build and makes rollback deterministic. |
| 25 | Distroless or digest-pinned bases, Trivy scanning, SBOM, read-only root FS. |
| 26 | A server in front of others that forwards requests to them. |
| 29 | ingress-nginx retired March 2026; same Nginx config everywhere. |
| 30 | Service names via cluster DNS (`search:8081`). |
| 31 | nginx 8080 (Svc 80, NodePort 30080, metrics 9113), web 8080, search 8081, payment 8082, db 5432, host 8888, Jenkins 8090, Grafana 3000, Prometheus 9090, emulator 4566. |
| 32 | All clients share one IP → limit hits everyone; configure `real_ip` from `X-Forwarded-For`. |
| 35 | HPA owns replicas; apply would reset them. |
| 37 | Utilization is a percentage of the request. |
| 38 | Add at most one extra pod during rollout; never drop below desired. |
| 39 | Keeps ≥ 1 pod during voluntary disruptions like node drain. |
| 40 | Light, same distro locally and on EC2; EKS costs more. |
| 41 | One base + small per-environment patches, no copy-paste. |
| 42 | Only web and search have HPAs; payment is fixed at 2. search also burns CPU by design. |
| 43 | For real traffic yes; chosen to meet zero-downtime/autoscaling goals; k3s keeps it light. |
| 44 | StatefulSet pod is rescheduled; data survives on the PVC if the volume is reachable from the new node (k3d local-path ties it to a node — risk). |
| 45 | Latency, traffic, errors, saturation. |
| 47 | ServiceMonitor selects Services by label and scrapes `/metrics`. |
| 49 | Gate: 1 m rate across all shop requests, every 15 s for 120 s; alert: 5 m per service, for 2 m. |
| 50 | Honestly: metrics only (2 days); logs are per pod; add Loki. |
| 51 | CI = build + test each change; CD = automatically deliver/deploy it. |
| 53 | pollSCM every ~2 min (or manual Build). |
| 54 | Cheap and fast checks first (fail fast). |
| 56 | Local k3d registry `localhost:5050`; Docker Hub when the credential exists (required for AWS). |
| 57 | Simpler and faster; risk: Jenkins controls host Docker (root-equivalent). |
| 58 | Git does not record which tag is live; GitOps would commit it. |
| 59 | JCasC YAML + Job DSL in `jenkins/casc/`. |
| 60 | Builds #1 and #2 on 26 Nov, before the storefront change — re-run before the defense and quote the new run. |
| 63 | The previous ReplicaSet's pod template (image, env). |
| 65 | No; there is no migration tool; restore from RDS backup / design backward-compatible migrations. |
| 66 | A failure before Deploy never touched the cluster. |
| 67 | Describing infrastructure in versioned files and applying them with a tool. |
| 69 | `use_lockfile = true` (S3-native lock). |
| 71 | Saves cost; nodes need public IPs in public subnets. |
| 72 | Cost and simplicity; we manage the control plane. |
| 73 | ALB :80 → target group NodePort 30080 → Nginx → Services. |
| 74 | Ansible creates Service `db` (ExternalName → RDS endpoint). |
| 75 | count = N copies by index; for_each = keyed by name, stable when items change. |
| 76 | Plan shows drift and proposes reverting it to the code. |
| 77 | ACM certificate, HTTPS listener 443, redirect 80 → 443. |
| 78 | No NAT/EKS, small instances, tags, toggles for RDS/ALB, nightly destroy, emulator testing. |
| 79 | Nothing installed on targets; uses SSH. |
| 81 | Terraform = what exists; Ansible = what runs inside; re-runnable config. |
| 82 | Terraform writes the inventory with `local_file`. |
| 83 | `-e db_password` from a Jenkins credential or Ansible Vault; `no_log`. |
| 84 | No; static checks only. |
| 85 | Local: `docker/.env` → Secret `db-credentials`; AWS: Jenkins credential → Terraform var + Ansible Secret. |
| 87 | Done: non-root, private RDS, SSH keys only. Gaps: no TLS, no auth, Secrets not encrypted at rest. |
| 88 | Localhost only (port 8090); with the socket it can run any container on the host. |
| 90 | PostgreSQL, k3s server node, single Jenkins. |
| 91 | Gate prints SKIP when the Prometheus Service is missing; if the Service exists but queries fail, the script exits non-zero and the stage fails (Inferred from `set -euo pipefail`). |
| 92 | See runbook; proof = READY, order JSON, 2→4, only [200], firing. |
| 93 | `kubectl -n shop delete pod <web pod>` → ReplicaSet recreates it; or rollback demo. |
| 94 | Reset switches, show rehearsal log/recording, continue. |
| 95 | Use `14_TEAM_OWNERSHIP_MATRIX.md` once filled; never improvise. |
| 96 | Personal; e.g. GitOps (Argo CD) instead of kubectl from Jenkins. |
| 97 | Be honest. The Git history shows commits made with an AI assistant ("via Claude"). Say what you used it for and how you verified: every part was run and tested on the laptop, with results logged in `docs/PROGRESS.md`. |

## الـ 14 نقطة لكل دور (ملخص قبل الأدلة التفصيلية)

| النقطة | Kareem: CI/CD + Ansible | Docker | Kubernetes | A: التطبيق و Nginx | B: المراقبة و Terraform |
|---|---|---|---|---|---|
| 1. بتغطي إيه | Jenkins (7 مراحل، 5 jobs، JCasC)، والـ rollback الأوتوماتيك واليدوي، و Ansible (4 plays) | الـ Dockerfiles، والـ images، والـ compose | الـ Deployments، والـ probes، والـ rollout، والـ HPA، والـ PDB، والـ Kustomize | التطبيق، ورحلة الطلب، و Nginx، والافتتاح والختام | Prometheus/Grafana/alerts، و Terraform، ومكونات AWS |
| 2. تفهم الأول | CI مقابل CD، والـ stage، والـ exit code | image مقابل container | desired state، والـ pod، والـ Service | HTTP، والـ reverse proxy | الـ metric، والـ scrape، والـ state |
| 3. أساسيات | build once، والـ tag = SHA، والـ inventory، والـ idempotent | الـ layers والـ cache، والـ multi-stage، والـ non-root | readiness و liveness، والـ requests | الـ upstream، والـ location، والـ status codes | rate()، و `for:`، والـ module، والـ provider |
| 4. متقدم | `DEPLOYED`، والـ metric gate عن طريق API proxy، و `creates:`، و `delegate_to` | HEALTHCHECK مقابل الـ probes، وفخ الـ volume | معادلة الـ HPA، و 120s، وفخ الـ tag `:dev` | `burst nodelay`، والـ retries، وفخ الـ limit الداخلي | `use_lockfile`، والـ drift، والـ count/for_each |
| 5. علاقته بالمشروع | بيجمع كل القطع | أساس كل حاجة بتشتغل | بيشغّل كل حاجة | الباب | العين والسحابة |
| 6. ملفات لازم تعرفها | `jenkins/Jenkinsfile`، و `scripts/*.sh`، و `casc/jobs.yaml`، و `ansible/site.yml`، و `roles/*` | `app/*/Dockerfile`، و `docker/docker-compose.yml`، و `.env.example` | `k8s/base/*.yaml`، و `overlays/local/*`، و `scripts/local-k8s-up.sh` | `app/web/app.py`، و `app/payment/app.py`، و `nginx/default.conf` | `monitoring/*`، و `terraform/envs/demo/*`، و `modules/*` |
| 7. أوامر | Build Now، و `rollback-demo.sh`، و `ansible-playbook --syntax-check` | `docker compose up/ps/logs`، و `compose-smoke-test.sh` | `kubectl get/describe/logs/rollout`، و `hpa-demo.sh` | `curl`، و `nginx-demo.sh` | `alert-demo.sh`، و `emulator.sh cycle` |
| 8. اللي بيحصل جواه | pipeline ← post، و SSH ← modules | layers ← namespaces/cgroups | reconciliation loop | location ← upstream ← pod | scrape ← rules، و plan ← apply ← state |
| 9. ليه | تكرار، وأمان، وتتبع | قابلية النقل | zero downtime و scaling | باب واحد وحماية | أرقام وبيئة قابلة تتعاد |
| 10. بدائل | GitHub Actions، و Argo CD، و cloud-init | Podman، و distroless | Swarm، و ECS، و EKS | Traefik، و HAProxy | Datadog، و CloudFormation، و Pulumi |
| 11. لو فشل | Lint يوقف والـ cluster سليم، و Verify يعمل rollback | compose يرفض، والـ container unhealthy | 0/1، و CrashLoop، و Pending | 502، و 429، و 503 | targets DOWN، و lock، و init معلّق |
| 12. Troubleshooting | Console، و `kubectl get pods` | `docker compose logs` | `describe`، و `events` | access log، و `upstream=` | `/targets`، و `/alerts`، و `TF_LOG` |
| 13. اللجنة هتضغط على | الـ pipeline من بعد المتجر، و Git مايعرفش اللي منشور، و Ansible ما اتشغلش | scanning، وليه slim | الـ SPOF، والـ Secrets، والـ node لو وقعت | فخ الـ limit، والـ auth، وطريقة الدفع | AWS الحقيقي، و HTTPS، والـ receiver |
| 14. لازم تعرف كمان | الـ readiness، و Prometheus | الـ pipeline (Build/Test/Push) | الـ pipeline (Deploy/Verify) | كل الطبقات | الـ metric gate، و Ansible |


---
[⬅ الأدلة](README.md) · [index.html#p09](../index.html#p09)

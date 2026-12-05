# 04 · كل تقنية بالتفصيل

> كل أداة بنفس القالب: المصطلح ← يعني إيه ← بيعمل إيه ← محتاجينه ليه ← جواه إيه ← علاقته ← موجود فين ← مثال ← لو اللجنة سألت.

## Linux + WSL2  ·  _Environment_  ·  ✅ مؤكَّد

**المصطلح (Definition):** WSL2 (Windows Subsystem for Linux 2) runs a real Linux kernel in a lightweight VM inside Windows, so Linux-native DevOps tools run unchanged.

- **يعني إيه:** لينكس حقيقي جوه ويندوز.
- **بيعمل إيه:** بيشغّل الأدوات اللي معمولة للينكس (kubectl، و k3d، و terraform، و ansible) على لابتوب ويندوز.
- **محتاجينه ليه:** أدوات الـ DevOps كلها معمولة للينكس أصلًا. و Docker Desktop بيتكامل مع WSL.
- **جواه إيه:** VM خفيفة فيها Ubuntu، و Docker Desktop بيشارك الـ engine معاها.
- **علاقته بالباقي:** كل الأوامر في الريبو بتتنفذ منه.
- **موجود فين:** `scripts/install-tools.sh`، و `check-tools.sh`. كل حاجة في `~/automated-e-commerce-deployment-platform`.
- **مثال:** `./scripts/check-tools.sh` بيطلع OK لكل أداة.
- **اتنفّذ إزاي عندنا:** set -euo pipefail في كل سكربت: يقف عند أي خطأ، ويعتبر المتغير الفاضي خطأ، والـ pipe يفشل لو أي جزء فيه فشل.
- **البدائل:** VM كاملة (VirtualBox)، أو جهاز لينكس.
- **المميزات:** نفس البيئة اللي على السيرفر.
- **العيوب / الحدود:** مشاكل شبكة أحيانًا (مشكلة IPv6 مع terraform init حصلت فعلًا).
- **لو اللجنة سألت:** «ليه مش ويندوز على طول؟» ← الأدوات وسكربتات bash معمولة للينكس، والسيرفرات على AWS كمان Ubuntu.

## Git + GitHub  ·  _Source control_  ·  ✅ مؤكَّد

**المصطلح (Definition):** Git is a distributed version control system; a branch isolates work, a pull request proposes merging it, a tag marks a release.

- **يعني إيه:** تاريخ كامل لكل تعديل، مع إمكانية الرجوع.
- **بيعمل إيه:** بيحفظ كل نسخة، وبيخلي كذا حد يشتغل في نفس الوقت.
- **محتاجينه ليه:** نعرف مين غيّر إيه، ونرجع لأي نسخة، والـ commit هو اللي Jenkins بيبني منه.
- **جواه إيه:** كل commit له hash (SHA) فريد. الـ branch مؤشر على commit، والـ merge بيدمج.
- **علاقته بالباقي:** Jenkins بيسأل GitHub، والـ image tag = SHA.
- **موجود فين:** 38 PR، و branch لكل جزء، و release `v1.0.0`.
- **مثال:** `git rev-parse --short=8 HEAD` بيدّيك `3bb725e1`، وده بيبقى الـ tag.
- **اتنفّذ إزاي عندنا:** `feat/part-N-<name>` ← PR ← squash merge.
- **البدائل:** GitLab، و Bitbucket.
- **المميزات:** كل حاجة متتبعة.
- **العيوب / الحدود:** مفيش branch protection متظبطة (حد معروف).
- **لو اللجنة سألت:** «إزاي تعرف الـ pod ده من أنهي كود؟» ← الـ image tag هو الـ SHA.

## Python + Flask + gunicorn  ·  _Application (provided)_  ·  ✅ مؤكَّد

**المصطلح (Definition):** Flask is a minimal Python web framework; gunicorn is a production WSGI HTTP server that runs the Flask app with workers and threads.

- **يعني إيه:** اللغة والـ framework بتوع التطبيق الجاهز.
- **بيعمل إيه:** Flask بيعرّف الـ routes، و gunicorn بيستقبل الطلبات.
- **محتاجينه ليه:** جه جاهز مع المشروع.
- **جواه إيه:** كل خدمة بتطلّع `/health` و `/ready` و `/metrics`، و hooks بتعد الطلبات.
- **علاقته بالباقي:** الـ probes والمراقبة معتمدين على الـ endpoints دي.
- **موجود فين:** `app/*/app.py`، والـ CMD في الـ Dockerfile.
- **مثال:** `gunicorn --workers 1 --threads 8`.
- **البدائل:** Node.js، و Go.
- **المميزات:** بسيط.
- **العيوب / الحدود:** مفيش connection pool لقاعدة البيانات.
- **لو اللجنة سألت:** «ليه worker واحد؟» ← عدادات Prometheus جوه كل process، فبنكبّر بالـ pods.

## PostgreSQL  ·  _Database_  ·  ✅ مؤكَّد

**المصطلح (Definition):** PostgreSQL is a relational (SQL) database with ACID transactions and row-level locking.

- **يعني إيه:** قاعدة بيانات بجداول وعلاقات.
- **بيعمل إيه:** بتخزن المنتجات والطلبات.
- **محتاجينه ليه:** transactions وأقفال، فمانبيعش أكتر من المخزون.
- **جواه إيه:** `BEGIN` ← `SELECT … FOR UPDATE` ← `UPDATE` ← `INSERT` ← `COMMIT`.
- **علاقته بالباقي:** search بيقرا منها و payment بيكتب فيها. محليًا StatefulSet، وعلى AWS هتبقى RDS.
- **موجود فين:** `app/db/init.sql`، و `k8s/overlays/local/postgres.yaml`، و `terraform/modules/database`.
- **مثال:** 12 منتج، و orders.
- **البدائل:** MySQL.
- **المميزات:** موثوقة.
- **العيوب / الحدود:** single instance.
- **لو اللجنة سألت:** «إيه اللي هيقع الأول مع 10x users؟» ← هي: نسخة واحدة، واتصال جديد مع كل طلب.

## Docker  ·  _Containerization_  ·  ✅ مؤكَّد

**المصطلح (Definition):** Docker packages an application and its dependencies into an image; a container is an isolated running instance of that image.

- **يعني إيه:** علبة فيها البرنامج وكل اللي محتاجه.
- **بيعمل إيه:** بيخلي التطبيق يشتغل نفس الشكل في أي مكان.
- **محتاجينه ليه:** نفس الـ image من اللابتوب لـ Jenkins لـ Kubernetes. ومفيش «عندي شغال».
- **جواه إيه:** الـ image عبارة عن layers. الـ container بيستخدم namespaces و cgroups من الـ kernel للعزل وتحديد الموارد.
- **علاقته بالباقي:** Jenkins بيبني ويرفع، و Kubernetes بيشغّل.
- **موجود فين:** `app/*/Dockerfile`.
- **مثال:** multi-stage، و USER 10001، و HEALTHCHECK.
- **البدائل:** Podman، و Buildpacks.
- **المميزات:** قابلية النقل.
- **العيوب / الحدود:** مفيش image scanning عندنا.
- **لو اللجنة سألت:** «image و container؟» ← قالب، ونسخة شغالة منه.

## Docker Compose  ·  _Local orchestration_  ·  ✅ مؤكَّد

**المصطلح (Definition):** Docker Compose defines and runs multi-container applications on a single host from one YAML file.

- **يعني إيه:** تشغيل كذا container مع بعض بملف واحد.
- **بيعمل إيه:** بيشغّل الخدمات الخمسة بالترتيب.
- **محتاجينه ليه:** اختبار سريع ومعزول قبل الـ cluster (مرحلة Test).
- **جواه إيه:** شبكة واحدة، والخدمات بتكلم بعض بالاسم، و `depends_on: service_healthy`.
- **علاقته بالباقي:** Jenkins Build/Test.
- **موجود فين:** `docker/docker-compose.yml`.
- **مثال:** nginx بس اللي فاتح port.
- **البدائل:** Kubernetes مباشرة.
- **المميزات:** سريع.
- **العيوب / الحدود:** جهاز واحد، ومفيش self-healing.
- **لو اللجنة سألت:** «ليه compose لو فيه Kubernetes؟» ← اختبار سريع في الـ pipeline.

## Nginx (reverse proxy)  ·  _Edge / networking_  ·  ✅ مؤكَّد

**المصطلح (Definition):** A reverse proxy receives client requests and forwards them to backend services, adding routing, load balancing, rate limiting and TLS termination.

- **يعني إيه:** البوّاب.
- **بيعمل إيه:** بيوجّه ويوزّع ويحدّ الطلبات.
- **محتاجينه ليه:** باب واحد، والخدمات مخفية، والدفع محمي.
- **جواه إيه:** `location` بيطابق المسار، و `upstream` بيختار الخدمة، و `limit_req` عبارة عن leaky bucket لكل IP.
- **علاقته بالباقي:** الـ ALB على AWS بيكلمه على NodePort 30080.
- **موجود فين:** `nginx/default.conf`، و `k8s/base/nginx.yaml`.
- **مثال:** 10r/s، و burst 20، وبعدها 429.
- **البدائل:** Traefik، و HAProxy، و Envoy/Gateway API.
- **المميزات:** بسيط ومعروف.
- **العيوب / الحدود:** مفيش TLS، والـ limit ماينطبقش على الـ checkout الداخلي.
- **لو اللجنة سألت:** «ليه مش ingress controller؟» ← ingress-nginx اتقفل مارس 2026.

## Kubernetes (k3s / k3d)  ·  _Container orchestration_  ·  ✅ مؤكَّد

**المصطلح (Definition):** Kubernetes is a container orchestrator that continuously reconciles the actual state of the cluster with the desired state declared in YAML. k3s is a lightweight certified distribution; k3d runs k3s inside Docker.

- **يعني إيه:** مدير الوردية.
- **بيعمل إيه:** بيشغّل الـ containers، ويعيد تشغيل اللي يقع، ويكبّر، ويحدّث من غير ما يقع.
- **محتاجينه ليه:** zero downtime، و autoscaling، و self-healing.
- **جواه إيه:** API server ← scheduler يختار node ← kubelet يشغّل الـ pod. والـ controllers (Deployment، و ReplicaSet، و HPA) بيصلّحوا الفرق على طول (reconciliation loop).
- **علاقته بالباقي:** بيشغّل images الـ Docker، و Jenkins بيعمل apply، و Ansible بيسطّبه على AWS.
- **موجود فين:** `k8s/`.
- **مثال:** cluster اسمه `shop`: server واحد و 2 agents.
- **البدائل:** Docker Swarm، و Nomad، و ECS.
- **المميزات:** قوي وstandard.
- **العيوب / الحدود:** معقد. والـ k3s server الواحد single point of failure.
- **لو اللجنة سألت:** «readiness و liveness؟»، و«ليه مفيش replicas؟»

## Kustomize  ·  _Config management (K8s)_  ·  ✅ مؤكَّد

**المصطلح (Definition):** Kustomize customizes Kubernetes YAML without templates: a base plus overlays that patch it per environment.

- **يعني إيه:** ملفات واحدة لبيئات مختلفة.
- **بيعمل إيه:** بيدمج الـ base مع تعديلات الـ overlay.
- **محتاجينه ليه:** local و aws بفروق صغيرة.
- **جواه إيه:** `resources`، و `patches`، و `images`، و `configMapGenerator`.
- **علاقته بالباقي:** Jenkins بيعمل `kustomize edit set image`.
- **موجود فين:** `k8s/base/kustomization.yaml`، و `overlays/*`.
- **مثال:** local: Postgres و HPA ماكس 4.
- **البدائل:** Helm.
- **المميزات:** من غير templating.
- **العيوب / الحدود:** مفيش logic.
- **لو اللجنة سألت:** «ليه مش Helm؟» ← الفروق بسيطة، و Kustomize مدمج في kubectl.

## HPA + metrics-server  ·  _Autoscaling_  ·  ✅ مؤكَّد

**المصطلح (Definition):** The Horizontal Pod Autoscaler adjusts a workload's replica count from observed metrics; metrics-server supplies CPU and memory usage.

- **يعني إيه:** يزوّد أو يقلّل الـ pods.
- **بيعمل إيه:** `desired = ceil(current × usage ÷ target)`.
- **محتاجينه ليه:** الزحمة.
- **جواه إيه:** كل حوالي 15 ثانية يقرا الـ CPU كنسبة من الـ request. التقليل بعد 120 ثانية استقرار.
- **علاقته بالباقي:** محتاج `resources.requests`، والتنبيه `ShopHPAMaxedOut`.
- **موجود فين:** `k8s/base/hpa.yaml`.
- **مثال:** 2 ← 4 الساعة 14:41:59.
- **البدائل:** KEDA، و VPA.
- **المميزات:** أوتوماتيك.
- **العيوب / الحدود:** الـ CPU مؤشر غير مباشر للحمل.
- **لو اللجنة سألت:** «احسب» ← ceil(2×249/60)=9، والسقف 4.

## Helm  ·  _Package manager (K8s)_  ·  ✅ مؤكَّد

**المصطلح (Definition):** Helm installs and upgrades packaged Kubernetes applications (charts) with configurable values.

- **يعني إيه:** apt بتاع Kubernetes.
- **بيعمل إيه:** بيسطّب kube-prometheus-stack.
- **محتاجينه ليه:** المراقبة فيها مئات الـ YAML.
- **جواه إيه:** chart + values.yaml، ويتحولوا لـ manifests.
- **علاقته بالباقي:** المراقبة، و Ansible platform role.
- **موجود فين:** `monitoring/install.sh`، و `values.yaml`.
- **مثال:** `helm upgrade --install monitoring …`.
- **البدائل:** Operators مباشرة.
- **المميزات:** سهل.
- **العيوب / الحدود:** الـ chart version مش متثبت.
- **لو اللجنة سألت:** «ليه Helm للمراقبة و Kustomize للتطبيق؟» ← طرف تالت معقد، مقابل YAML بتاعنا بسيط.

## Prometheus + Alertmanager  ·  _Monitoring_  ·  ✅ مؤكَّد

**المصطلح (Definition):** Prometheus scrapes metrics over HTTP into a time-series database and evaluates alert rules written in PromQL; Alertmanager routes fired alerts.

- **يعني إيه:** اللي بيقيس ويفتكر وينبّه.
- **بيعمل إيه:** بيقرا `/metrics` كل 15 ثانية، وبيقيّم القواعد.
- **محتاجينه ليه:** نعرف بالعطل، و rollback مبني على أرقام.
- **جواه إيه:** scrape ← TSDB ← rules ← pending ← firing ← Alertmanager.
- **علاقته بالباقي:** Grafana، و Jenkins metric gate.
- **موجود فين:** `monitoring/values.yaml`، و `servicemonitor-shop.yaml`، و `alerts-shop.yaml`.
- **مثال:** ShopHighErrorRate: pending ثم firing بعد دقيقتين.
- **البدائل:** Datadog، و CloudWatch.
- **المميزات:** standard ومجاني.
- **العيوب / الحدود:** retention يومين بس.
- **لو اللجنة سألت:** «مين بيوصله التنبيه؟» ← محدش لسه، مفيش receiver.

## Grafana  ·  _Visualization_  ·  ✅ مؤكَّد

**المصطلح (Definition):** Grafana queries data sources such as Prometheus and renders dashboards.

- **يعني إيه:** شاشات الرسومات.
- **بيعمل إيه:** بتعرض Golden Signals و Scaling.
- **محتاجينه ليه:** نشوف بعنينا.
- **جواه إيه:** sidecar بيحمّل ConfigMaps عليها label `grafana_dashboard=1`.
- **علاقته بالباقي:** بيقرا من Prometheus.
- **موجود فين:** `monitoring/dashboards/generate.py`.
- **مثال:** اللوحات ككود.
- **البدائل:** Kibana.
- **المميزات:** مرنة.
- **العيوب / الحدود:** —
- **لو اللجنة سألت:** «إيه الـ golden signals؟» ← latency، و traffic، و errors، و saturation.

## Jenkins + JCasC  ·  _CI/CD_  ·  ✅ مؤكَّد

**المصطلح (Definition):** Jenkins is an automation server that runs pipelines defined as code (Jenkinsfile); Configuration as Code (JCasC) defines Jenkins itself in YAML.

- **يعني إيه:** خط الإنتاج الأوتوماتيك.
- **بيعمل إيه:** 7 مراحل، و rollback لو فشل بعد النشر.
- **محتاجينه ليه:** نفس الخطوات كل مرة.
- **جواه إيه:** pollSCM ← stages بالترتيب ← `post { failure }`.
- **علاقته بالباقي:** بيبني images الـ Docker، وينشر على Kubernetes، ويقرا Prometheus، ويشغّل Terraform/Ansible.
- **موجود فين:** `jenkins/`.
- **مثال:** builds #1 و #2 خضرا.
- **البدائل:** GitHub Actions، و GitLab CI، و Argo CD.
- **المميزات:** مرن، ومحلي.
- **العيوب / الحدود:** سيرفر محتاج صيانة، و Docker socket.
- **لو اللجنة سألت:** «ليه مش GitHub Actions؟»

## Terraform  ·  _Infrastructure as Code_  ·  🟠 محاكي / فحص ثابت

**المصطلح (Definition):** Terraform declares infrastructure in HCL, plans the diff against a recorded state, and applies it through providers such as AWS.

- **يعني إيه:** مخطط المهندس للسحابة.
- **بيعمل إيه:** plan ← apply ← destroy.
- **محتاجينه ليه:** بيئة نقدر نعيدها ونمسحها.
- **جواه إيه:** providers ← resources ← dependency graph ← state file (في S3 مع lock).
- **علاقته بالباقي:** بيكتب inventory لـ Ansible.
- **موجود فين:** `terraform/`.
- **مثال:** 47 مورد على المحاكي.
- **البدائل:** CloudFormation، و Pulumi، و OpenTofu.
- **المميزات:** declarative، وفيه plan قبل التنفيذ.
- **العيوب / الحدود:** الـ state حساس، و AWS الحقيقي ما اتجربش.
- **لو اللجنة سألت:** «إيه الـ state؟ وإيه اللي المحاكي ما بيثبتهوش؟»

## AWS (VPC, EC2, RDS, S3, ALB)  ·  _Cloud_  ·  🟠 محاكي / فحص ثابت

**المصطلح (Definition):** VPC = private network; EC2 = virtual servers; RDS = managed relational database; S3 = object storage; ALB = Layer-7 load balancer.

- **يعني إيه:** مكونات السحابة اللي Terraform بيعملها.
- **بيعمل إيه:** شبكة، وسيرفرات k3s، وقاعدة بيانات، وتخزين، و load balancer.
- **محتاجينه ليه:** مخرج 7 (EC2، و RDS، و S3، و ELB).
- **جواه إيه:** ALB:80 ← NodePort 30080 ← nginx. و RDS في private subnets.
- **علاقته بالباقي:** Ansible بيجهّز الـ EC2.
- **موجود فين:** `terraform/modules/*`.
- **مثال:** t3.medium و t3.small، و db.t4g.micro.
- **البدائل:** EKS، و ECS.
- **المميزات:** مُدار.
- **العيوب / الحدود:** ما اتشغلش على حساب حقيقي، ومفيش HTTPS.
- **لو اللجنة سألت:** «ليه مفيش NAT؟» ← توفير.

## MiniStack (AWS emulator)  ·  _Testing_  ·  ✅ مؤكَّد

**المصطلح (Definition):** A local emulator that implements AWS APIs on one port (4566), so Terraform can run without a real account.

- **يعني إيه:** AWS مزيف على اللابتوب.
- **بيعمل إيه:** بيرد على Terraform كأنه AWS.
- **محتاجينه ليه:** تكلفة صفر، ومفيش مخاطرة.
- **جواه إيه:** endpoints في الـ provider بتشاور على `localhost:4566`.
- **علاقته بالباقي:** `terraform/emulator.sh`، و job `infra-emulator`.
- **موجود فين:** `scripts/emulator-up.sh`.
- **مثال:** cycle: 47 مورد اتعملوا واتمسحوا.
- **البدائل:** LocalStack، أو حساب sandbox.
- **المميزات:** ببلاش.
- **العيوب / الحدود:** مش AWS حقيقي.
- **لو اللجنة سألت:** «بيثبت إيه؟» ← الكود، والمتغيرات، والـ state، والـ outputs. مش الشبكة الحقيقية ولا IAM.

## Ansible  ·  _Configuration management_  ·  🟠 محاكي / فحص ثابت

**المصطلح (Definition):** Ansible is an agentless automation tool that connects over SSH and applies idempotent tasks, grouped in roles and playbooks, to hosts listed in an inventory.

- **يعني إيه:** اللي بيجهّز السيرفرات.
- **بيعمل إيه:** بيسطّب k3s والمراقبة ويربط RDS.
- **محتاجينه ليه:** Terraform بيسلّم سيرفرات فاضية.
- **جواه إيه:** inventory ← plays ← roles ← tasks ← modules. والتشغيلة التانية المفروض `changed=0`.
- **علاقته بالباقي:** بعد Terraform، وقبل `shop-pipeline TARGET_ENV=aws`.
- **موجود فين:** `ansible/`.
- **مثال:** `creates: /usr/local/bin/k3s`.
- **البدائل:** cloud-init، و Chef، و Puppet، و k3sup.
- **المميزات:** بسيط، ومفيش agent.
- **العيوب / الحدود:** ما اتشغلش على سيرفرات حقيقية.
- **لو اللجنة سألت:** «idempotent؟ agentless؟ ليه مش Terraform؟»

## القاموس (Glossary)
| Term | Definition | بالمصري |
|---|---|---|
| CI (Continuous Integration) | Automatically building and testing every change as soon as it is pushed. | كل تعديل يتبني ويتختبر لوحده. عندنا: Lint و Build و Test. |
| CD (Continuous Delivery / Deployment) | Automatically releasing every change that passes CI to an environment. | النسخة الناجحة تتنشر لوحدها. عندنا: Push و Deploy و Verify. |
| Pipeline / Stage | An ordered set of automated stages; each must pass before the next runs. | خط فيه 7 محطات. |
| Container | An isolated process running from an image with its own filesystem and network. | البرنامج شغال في علبته. |
| Image / Layer | A read-only template made of cached layers, one per Dockerfile instruction. | القالب. كل سطر في الـ Dockerfile بيعمل طبقة. |
| Multi-stage build | A Dockerfile with several FROM stages; only the last stage ships. | نبني في مرحلة ونشحن التانية بس. |
| Registry | A server that stores and distributes images. | مخزن الـ images (`localhost:5050` أو Docker Hub). |
| Reverse proxy | A server in front of backends that forwards client requests to them. | Nginx: البوّاب. |
| Rate limiting | Restricting how many requests a client may send per time unit. | 10 طلبات في الثانية، وبعدها 429. |
| Orchestration | Automated scheduling, healing, scaling and updating of containers across machines. | شغل Kubernetes. |
| Desired state / Reconciliation | You declare the target state; controllers keep changing reality until it matches. | إنت بتقول عايز إيه، وهو بيصلّح الفرق. |
| Pod | The smallest deployable unit in Kubernetes: one or more containers sharing network and storage. | nginx فيه containerين: nginx و exporter. |
| Deployment / ReplicaSet | A Deployment manages ReplicaSets, one per version, for rolling updates and rollbacks. | النسخ القديمة بتفضل محفوظة (5). |
| Service (ClusterIP / NodePort / LoadBalancer) | A stable name and IP in front of a set of pods; NodePort opens a port on every node. | `search:8081`، و NodePort 30080. |
| ExternalName Service | A Service that is a DNS alias (CNAME) to an external hostname. | `db` بيشاور على RDS. |
| ConfigMap / Secret | Objects that inject configuration and sensitive values into pods. | `app-config`، و `db-credentials`. |
| Readiness probe | A check deciding whether a pod may receive traffic. | «جاهز؟». لو لأ: مفيش طلبات بتوصله. |
| Liveness probe | A check deciding whether a container must be restarted. | «عايش؟». لو لأ: restart. |
| Rolling update (maxSurge / maxUnavailable) | Replacing pods gradually; maxSurge = extra pods allowed, maxUnavailable = pods allowed missing. | 1 و 0 عندنا: zero downtime. |
| Rollback (rollout undo) | Returning a Deployment to a previous ReplicaSet's pod template. | `kubectl rollout undo`. |
| HPA | Horizontal Pod Autoscaler: changes the replica count from metrics. | من 2 لـ 6 عند 60% CPU. |
| Resource requests / limits | The CPU and memory reserved for a container and its hard cap. | 100m request، وده المقام اللي الـ HPA بيقسم عليه. |
| PodDisruptionBudget | Limits voluntary disruptions so a minimum number of pods stays up. | `minAvailable: 1`. |
| StatefulSet / PVC | For stateful apps: stable identity and persistent volumes. | Postgres المحلي، و 1Gi. |
| Namespace | A logical partition of a cluster. | `shop` و `monitoring`. |
| Kustomize overlay | Environment-specific patches applied on top of a base. | local و aws. |
| Scrape / Target | Prometheus pulling metrics from an HTTP endpoint. | كل 15 ثانية. |
| PromQL rate() | Per-second average increase of a counter over a time window. | `rate(http_requests_total[5m])`. |
| Alert: pending / firing | Pending = condition true but `for` not elapsed; firing = held long enough. | `for: 2m`. |
| Golden signals | Latency, traffic, errors, saturation. | لوحة Golden Signals. |
| Metric gate | A deployment check that fails the release when a metric crosses a threshold. | 5xx > 5% لمدة 120 ثانية ← rollback. |
| Smoke test | A fast check that the critical paths work. | `smoke-test.sh`. |
| Zero downtime | Users see no failed requests during a release. | 3802 من 3802 طلب رجعوا 200. |
| Immutable tag (git SHA) | An image tag that never changes meaning and maps to one commit. | مفيش latest. |
| JCasC | Jenkins Configuration as Code. | `jenkins/casc/`. |
| pollSCM / Webhook | Jenkins checking Git periodically vs Git notifying Jenkins. | إحنا polling كل دقيقتين تقريبًا. |
| IaC (Infrastructure as Code) | Defining infrastructure in versioned files applied by a tool. | Terraform. |
| Terraform state / lock | The record of managed resources; a lock prevents concurrent changes. | S3 + `use_lockfile`. |
| Module (Terraform) | A reusable group of resources. | 5 modules. |
| Drift | Real infrastructure differing from the code or state. | حد غيّر من الـ console. |
| Agentless | Managing hosts without installing software on them (Ansible uses SSH). | Ansible. |
| Idempotent | Running an operation again produces no further change. | `changed=0` في التشغيلة التانية. |
| Inventory / Playbook / Role | Hosts list / ordered plays / a reusable bundle of tasks. | `aws.ini`، و `site.yml`، و 5 roles. |
| Single point of failure | A component whose failure stops the whole system. | قاعدة البيانات، و k3s server. |
| Availability / Scalability | Fraction of time the service works / ability to handle more load. | replicas + PDB / HPA. |

---
[⬅ الفهرس](README.md) · الصفحة التفاعلية: [index.html#p04](index.html#p04)

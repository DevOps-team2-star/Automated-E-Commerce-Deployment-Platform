# 12 — قاموس المصطلحات (Project Glossary)

شرح بالعامية المصرية مع الاسم الإنجليزي، ومثال من مشروعنا.

| المصطلح | يعني إيه | مثال من المشروع |
|---|---|---|
| **Container** | علبة فيها البرنامج وكل اللي محتاجه عشان يشتغل نفس الشكل على أي جهاز | كل خدمة (web, search, payment) شغالة في container |
| **Image** | "القالب" اللي بنعمل منه الـ container، زي الـ ISO للـ VM | `local/ecom-web:dev` أو `ecom-web:<sha>` |
| **Dockerfile** | وصفة بناء الـ image | `app/web/Dockerfile` |
| **Multi-stage build** | نبني في مرحلة ونطلع الناتج بس في image تانية صغيرة | مرحلة `builder` بتنزّل المكتبات، والنهائية فيها الكود بس |
| **Docker Compose** | ملف واحد يشغّل كذا container مع بعض | `docker/docker-compose.yml` |
| **Microservices** | التطبيق مقسوم خدمات صغيرة كل واحدة ليها شغلة | web / search / payment |
| **Reverse proxy** | البوّاب اللي بيستقبل كل الطلبات ويوديها للخدمة الصح | Nginx |
| **Rate limiting** | تحديد عدد الطلبات المسموح بيها في الثانية | 10 طلبات/ث على `/api/payment/` وبعدها 429 |
| **Kubernetes (K8s)** | نظام بيشغّل الـ containers ويراقبها ويعيد تشغيلها ويكبّرها | k3d محليًا، k3s على AWS |
| **Orchestration** | إدارة تشغيل containers كتير مع بعض أوتوماتيك | دور Kubernetes |
| **Pod** | أصغر وحدة في Kubernetes، فيها container أو أكتر | `web-5d9b857764-g9kgr` |
| **Deployment** | بيقول لـ K8s "عايز النسخة دي شغالة بالشكل ده" ويتابع التحديث | `k8s/base/web.yaml` |
| **ReplicaSet** | المسؤول عن عدد النسخ؛ كل نسخة قديمة بتفضل محفوظة للـ rollback | `revisionHistoryLimit: 5` |
| **Service** | اسم ثابت وعنوان ثابت للوصول لمجموعة pods | `search:8081` |
| **StatefulSet** | زي Deployment بس للحاجات اللي ليها بيانات ثابتة | Postgres المحلي |
| **PVC (PersistentVolumeClaim)** | طلب مساحة تخزين تفضل موجودة لو الـ pod مات | 1Gi لقاعدة البيانات |
| **ConfigMap / Secret** | إعدادات عادية / إعدادات سرية بتتحقن في الـ pod | `app-config` / `db-credentials` |
| **Probe (readiness / liveness)** | فحص دوري: readiness = "جاهز تستقبل طلبات؟"، liveness = "لسه عايش ولا أعيد تشغيلك؟" | `/ready` و `/health` |
| **Rolling update** | تحديث تدريجي: نسخة جديدة تيجي قبل ما القديمة تمشي | `maxUnavailable: 0` |
| **HPA** | بيزوّد أو يقلّل عدد الـ pods حسب الحِمل | من 2 لـ 4 عند 60% CPU |
| **Stabilization window** | فترة انتظار قبل التقليل عشان ما يتذبذبش | 120 ثانية |
| **PDB** | يضمن إن فيه نسخة واحدة على الأقل شغالة أثناء الصيانة | `minAvailable: 1` |
| **Kustomize / overlay** | ملفات أساسية + تعديلات صغيرة لكل بيئة | `overlays/local` و `overlays/aws` |
| **Namespace** | تقسيمة جوه الـ cluster | `shop` و `monitoring` |
| **CI** | كل تعديل يتبني ويتختبر أوتوماتيك | مراحل Lint/Build/Test |
| **CD** | النسخة اللي نجحت تتنشر أوتوماتيك | مراحل Push/Deploy/Verify |
| **Pipeline / Stage** | سلسلة خطوات / خطوة فيها | 7 مراحل في `Jenkinsfile` |
| **Smoke test** | اختبار سريع إن الحاجات الأساسية شغالة | `smoke-test.sh` |
| **Metric gate** | بوابة: لو الأخطاء عدّت حد معيّن ارفض النسخة | 5xx > 5% لمدة 120 ث |
| **Rollback** | الرجوع للنسخة اللي قبلها | `kubectl rollout undo` |
| **Zero downtime** | الموقع ما يقعش ولا ثانية أثناء التحديث | 3802 طلب كلهم 200 |
| **Git SHA tag** | بصمة الـ commit، بنسمي بيها الـ image | `ecom-web:3bb725e1` |
| **Registry** | مخزن الـ images | `localhost:5050` / Docker Hub |
| **Monitoring / metrics** | أرقام بنقيس بيها الصحة | `http_requests_total` |
| **Prometheus** | بيجمع الأرقام ويحفظها ويقيّم قواعد التنبيه | كل 15 ثانية |
| **Grafana** | شاشات رسومات للأرقام | Golden Signals, Scaling |
| **Golden signals** | Latency, Traffic, Errors, Saturation | لوحة Golden Signals |
| **Alert (pending / firing)** | الشرط اتحقق / فضل متحقق المدة المطلوبة | `for: 2m` |
| **Logging** | سجلات نصية للأحداث | stdout و `kubectl logs` |
| **IaC (Infrastructure as Code)** | البنية التحتية مكتوبة كود | Terraform |
| **Terraform state** | دفتر Terraform اللي فيه إيه اللي اتعمل | في S3 مع `use_lockfile` |
| **Module** | جزء Terraform قابل لإعادة الاستخدام | network, compute, database, storage, loadbalancer |
| **Emulator** | محاكي لـ AWS على الجهاز | MiniStack على 4566 |
| **Ansible / playbook / role** | أداة تظبط السيرفرات / ملف الخطوات / مجموعة مهام | `site.yml`، الأدوار الخمسة |
| **Idempotent** | تشغّله مرة أو عشرة، النتيجة واحدة | `install-tools.sh`، Ansible |
| **Agentless** | مش محتاج تتسطّب حاجة على السيرفر | Ansible بيستخدم SSH |
| **VPC / Subnet / Security group** | شبكتك الخاصة في AWS / تقسيمة منها / فايروول | `modules/network` |
| **EC2 / RDS / S3 / ALB** | سيرفر / قاعدة بيانات مُدارة / تخزين ملفات / موزع حِمل | الخدمات الأربع في Terraform |
| **NodePort** | منفذ ثابت مفتوح على كل node | 30080 للـ ALB |
| **ExternalName Service** | Service اسمه `db` بيشاور على عنوان خارجي | يوجه التطبيق لـ RDS من غير تغيير كود |
| **Scalability / Availability** | قدرة النظام يكبر / نسبة الوقت اللي هو شغال فيه | HPA / replicas + PDB |
| **API / Endpoint** | واجهة برمجية / عنوان واحد فيها | `POST /pay` |
| **Frontend / Backend** | اللي المستخدم شايفه / اللي بيشتغل ورا | الصفحة في web / search و payment |

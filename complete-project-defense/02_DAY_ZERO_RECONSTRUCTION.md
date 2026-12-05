# 02 · المشروع من أول يوم

> قبل ما نشرح الفولدرات، لازم نرجع لأول يوم: كانت إيه الفكرة، وإيه المطلوب، وإزاي المطلوب ده هو اللي فرض شكل المعمارية. كل خطوة هنا عليها علامة: مؤكَّدة من الريبو، ولا استنتاج.

## 1. البداية: إيه اللي كان موجود؟
- **الريبو اتعمل** (✅ مؤكَّد): يوم **31 أكتوبر 2026**، أول commit هو `README.md` بس، وفيه اسم المشروع والفكرة وأسماء الفريق والمدرّب. _الدليل: commit `1475373`_
- **الفكرة المكتوبة** (✅ مؤكَّد): منصة نشر سحابية «enterprise-grade» هدفها **إن الموقع مايقعش** و**تسهيل تحديث الـ microservices**، وبتدير الـ DevOps lifecycle كله لمتجر متعدد الطبقات (storefront، و database، و payment gateway، و search) باستخدام containerization و IaC و continuous automation و auto-scaling. _الدليل: README.md (31 Oct)_
- **الخطة** (✅ مؤكَّد): يوم **24 نوفمبر** اتكتبت خطة كاملة (`docs/PLAN.md`): 9 مخرجات في 13 يوم شغل، وكل حاجة تشتغل محليًا الأول (Windows + WSL2)، وبعدين تتنشر على AWS للتجربة والعرض بس، وتتمسح بـ Jenkins job. _الدليل: docs/PLAN.md_
- **التطبيق** (✅ مؤكَّد): كود المتجر جه **جاهز** (`app/`): web و search و payment بـ Python/Flask + PostgreSQL. مكتوب في الخطة: «You only do DevOps work». _الدليل: docs/PLAN.md · `app/*/app.py` header_
- **المخرجات التسعة** (✅ مؤكَّد): 1 Docker، و2 CI/CD، و3 Kubernetes + auto-scaling، و4 Ansible، و5 Prometheus dashboards، و6 Nginx، و7 Terraform لـ EC2/RDS/S3/ELB، و8 rollback أوتوماتيك، و9 Git repository. _الدليل: README.md (Deliverables table)_

## 2. من المطلوب للتنفيذ: سلسلة القرار
| البيزنس عايز | يعني تقنيًا | القرار | اتنفّذ فين | الحالة |
|---|---|---|---|---|
| الموقع مايقعش وقت التحديث | نسخة جديدة تشتغل جنب القديمة، والقديمة ماتتشالش غير لما الجديدة تبقى جاهزة | Kubernetes Deployment بـ RollingUpdate و `maxUnavailable: 0` + readiness probe | `k8s/base/web.yaml` | ✅ مؤكَّد |
| لو التحديث باظ نرجع بسرعة | نحتفظ بالنسخ القديمة، ونقيس الأخطاء بعد كل نشر | `revisionHistoryLimit: 5` + Jenkins `post { failure }` ← `rollout undo` + metric gate على Prometheus | `jenkins/Jenkinsfile`، `jenkins/scripts/rollback.sh`، `metric-gate.sh` | ✅ مؤكَّد |
| الزحمة المفاجئة (عروض/مواسم) | عدد النسخ يزيد وينقص لوحده حسب الحمل | HPA على web و search: 60% CPU، من 2 لـ 6 | `k8s/base/hpa.yaml` | ✅ مؤكَّد |
| تحديث خدمة من غير ما نلمس الباقي | كل خدمة ليها image لوحدها وتتنشر لوحدها | Docker image لكل خدمة، وتتسمى بالـ git SHA | `app/*/Dockerfile`، `Jenkinsfile:31` | ✅ مؤكَّد |
| نعرف بالعطل قبل الزباين | أرقام مستمرة عن الطلبات والأخطاء، وتنبيه لو عدّت حد | kube-prometheus-stack + ServiceMonitors + 4 alerts + Grafana | `monitoring/` | ✅ مؤكَّد |
| نقطة دخول واحدة وحماية الدفع | reverse proxy يوزّع ويحدّ الطلبات | Nginx (compose و Kubernetes) + `limit_req` على `/api/payment/` | `nginx/default.conf` | ✅ مؤكَّد |
| كل تعديل يتنشر بنفس الطريقة كل مرة | خط أوتوماتيك: build، و test، و deploy، و verify | Jenkins pipeline من 7 مراحل، والإعدادات ككود (JCasC) | `jenkins/` | ✅ مؤكَّد |
| بيئة سحابية نقدر نعيدها ونمسحها | البنية التحتية مكتوبة كود ومعاها state | Terraform modules + S3 backend مع `use_lockfile` | `terraform/` | 🟠 محاكي / فحص ثابت |
| السيرفرات تتجهز بنفس الشكل | configuration management من غير ما نسطّب agent | Ansible roles: common و k3s_server و k3s_agent و platform و app_config | `ansible/` | 🟠 محاكي / فحص ثابت |
| تكلفة قليلة | مفيش موارد غالية، ومسح أوتوماتيك | k3s على EC2 بدل EKS، ومفيش NAT، و `infra-destroy` كل ليلة 23:00 | `terraform/envs/demo`، `jenkins/casc/jobs.yaml` | ✅ مؤكَّد |

## 3. المكونات
| المكوّن | ليه موجود | البديل | لو ماكانش موجود |
|---|---|---|---|
| web | الواجهة اللي الزبون بيشوفها، ومنسّقة الـ checkout. منفصلة عشان تتكبّر وتتحدّث لوحدها. | monolith واحد فيه كل حاجة | أي تعديل في البحث يعيد نشر الدفع كمان، ومانقدرش نكبّر جزء لوحده. |
| search | قراية بس من الكتالوج، وهي أكتر حاجة بتاخد طلبات، فهي اللي محتاجة HPA. | جزء من web | مش هنقدر نكبّر البحث بس، ولا نوري الـ autoscaling بوضوح. |
| payment | كتابة وفلوس: محتاجة عزل وحماية (rate limit) وأرقام فشل لوحدها. | جزء من web | خطأ في الدفع ممكن يوقّع الواجهة كلها. |
| db (PostgreSQL) | مصدر الحقيقة الوحيد. محليًا container، وعلى AWS هتبقى RDS. | قاعدة لكل خدمة | أعقد بكتير لمشروع بالحجم ده. |
| nginx | باب واحد. الخدمات مش مكشوفة، ونفس الإعداد في كل البيئات. | ingress-nginx (ده كان في الخطة الأصلية) | اتقفل في مارس 2026، فمفيش تحديثات أمنية. |
| Jenkins | الأتمتة: نفس الخطوات كل مرة، ورجوع أوتوماتيك. | GitHub Actions | محتاج self-hosted runner عشان يوصل للـ cluster اللي على اللابتوب. |
| Prometheus/Grafana | نشوف ونتنبّه، وقرار الـ rollback يعتمد على أرقام. | CloudWatch / Datadog | AWS بس، أو بفلوس. |
| Terraform + Ansible | Terraform يعمل اللي «موجود»، و Ansible يجهّز اللي «شغال جواه». | إعداد يدوي من الـ console | مابيتعادش، ومش بيتراجع، وبتنسى موارد بتتحاسب. |

## 4. ليه المعمارية بالشكل ده؟
- **ليه local-first؟** كل حاجة اتبنت وتتجرّب على اللابتوب (k3d) قبل أي سحابة: ببلاش، وسريع، والـ manifests نفسها هتشتغل على k3s في AWS. (مؤكَّد: PLAN «Everything runs locally first»)
- **ليه k3d محليًا و k3s على EC2؟** نفس الـ distribution في المكانين، فالسلوك واحد. وأرخص من EKS. (مؤكَّد: جدول القرارات في PLAN)
- **ليه Kustomize overlays؟** بيئتين (local و aws)، والفرق صغير: قاعدة البيانات والـ images. (مؤكَّد)
- **ليه Jenkins على اللابتوب؟** يقدر يوصل للـ cluster المحلي، وبيعمل build مرة وينشر في المكانين. (مؤكَّد: PLAN)
- **ليه الخدمات منفصلة؟** التطبيق جه كده جاهز. وإحنا استغلينا الفصل ده: HPA للبحث بس، و rate limit للدفع بس، وأرقام لكل خدمة لوحدها. (التطبيق مؤكَّد، والاستغلال ده مؤكَّد في الإعدادات)

## 5. الفولدرات وأساميها
| الفولدر | ليه اتقسم كده | ليه الاسم ده |
|---|---|---|
| `app/` | الكود الجاهز (provided). كل خدمة في فولدر لوحدها جواه `app.py` و `Dockerfile` و `requirements.txt`، عشان كل خدمة تتبني وتتنشر لوحدها. | اسم عام ومعروف لكود التطبيق، ومفصول عن كل شغل الـ DevOps. |
| `docker/` | تشغيل الكل مع بعض على جهاز واحد (compose) + نموذج ملف الأسرار. | اسم الأداة نفسها. الـ Dockerfiles نفسها جنب كودها في `app/`. |
| `nginx/` | إعداد البوّاب، والـ image بتاعته. | اسم المكوّن. |
| `k8s/` | كل ملفات Kubernetes: `base/` المشترك، و `overlays/local` و `overlays/aws` الفروق. | `k8s` اختصار شائع لـ Kubernetes. وتقسيمة base/overlays هي اللي Kustomize بيستخدمها. |
| `monitoring/` | تسطيب المراقبة، وقواعد التنبيه، واللوحات ككود. | اسم المسؤولية، مش اسم الأداة، لأنه فيه أكتر من أداة (Prometheus و Grafana و Alertmanager). |
| `jenkins/` | الـ image بتاعة Jenkins، وإعداداته ككود (`casc/`)، والـ Jenkinsfiles، وسكربتات الـ pipeline (`scripts/`). | اسم الأداة. و `casc` = Configuration as Code. |
| `terraform/` | `bootstrap/` (مخزن الـ state)، و `modules/` (5 قطع)، و `envs/demo/` (البيئة اللي بتركّب القطع)، و `emulator.sh`. | التقسيمة دي (modules/envs) هي الشكل المعتاد في مشاريع Terraform، عشان نفس القطع تتعاد في بيئات تانية. |
| `ansible/` | `site.yml` و `roles/` و `group_vars/` و `inventory/` (اللي Terraform بيولّده). | نفس الشكل اللي Ansible متوقعه (roles_path = roles). |
| `scripts/` | سكربتات بيستخدمها الإنسان: تسطيب الأدوات، و cluster محلي، والديمو، والبروفة، والفحص. | مفصولة عن `jenkins/scripts/`، اللي بيستخدمها الـ pipeline. |
| `docs/` | الخطة، وسجل التقدم والأدلة (PROGRESS)، والدليل العملي، و `explain/part-N.md`. | اسم معتاد للتوثيق. |

### قواعد التسمية
- **الـ branches:** `feat/part-N-<name>` لكل جزء، و `fix/...` للتصليح، و `docs/...` للتوثيق. ده مكتوب في `CLAUDE.md`.
- **الـ images:** `ecom-<service>:<git-sha>`، يعني `ecom-web:3bb725e1`. والقاعدة: **عمرها ما تبقى latest**.
- **الـ namespaces:** `shop` للتطبيق و `monitoring` للمراقبة، فمن الاسم تعرف المسؤولية.
- **الـ cluster المحلي:** اسمه `shop`، والـ registry `k3d-registry.localhost:5050`.
- **الـ Jenkins jobs:** `shop-*` للتطبيق و `infra-*` للبنية، فمن أول كلمة تعرف بيلمس إيه.
- **أسماء الـ alerts:** `Shop<Problem>`، يعني `ShopHighErrorRate`.
- **ملفات Jenkins:** `Jenkinsfile` (الأساسي)، و `.rollback` و `.infra` و `.emulator`، يعني اسم الملف بيقول وظيفته.
- **الـ tags في AWS:** كل مورد عليه `Project=ecommerce-devops`، عشان نتابع التكلفة ونمسح بالـ tag.

## 6. الـ Timeline الحقيقي من Git
![timeline](12_visual_library/project/14_project_timeline.png)

| التاريخ | المرحلة | إيه اللي حصل | التفاصيل | الدليل | الحالة |
|---|---|---|---|---|---|
| 2026-10-31 | البداية | الريبو اتعمل | README فيه الفكرة والفريق والمدرّب. مفيش كود. | commit 1475373 | ✅ مؤكَّد |
| 2026-11-24 | التخطيط | الخطة والقرارات | `docs/PLAN.md`: 9 مخرجات، والقرارات (k3d، k3s على EC2، RDS، Kustomize، Jenkins على اللابتوب، Docker Hub، ingress-nginx). | docs/PLAN.md | ✅ مؤكَّد |
| 2026-11-24 | البناء | Part 0: الهيكل | الفولدرات، والتطبيق الجاهز، وسكربتات تسطيب الأدوات، والخطة. | 75c99d5 · PR #1 | ✅ مؤكَّد |
| 2026-11-24 | البناء | Part 1–2: Docker و Nginx | Dockerfiles بمرحلتين، و compose، و Nginx (routing، و rate limit، و health). الـ seed والإعداد اتحطوا جوه الـ images. | 78ff651، 2316dfa، 3810832 · PR #2–3 | ✅ مؤكَّد |
| 2026-11-24 | البناء | Part 3: Kubernetes | base + overlays، و Nginx كـ Deployment (**مش** ingress-nginx)، و HPA، و PDB، وسكربتات الـ cluster المحلي. | c62d5d8 · PR #4 | ✅ مؤكَّد |
| 2026-11-24 | البناء | Part 4–6: المراقبة و CI/CD والـ rollback | kube-prometheus-stack، و Jenkins بـ JCasC، و pipeline من 7 مراحل، و rollback أوتوماتيك + يدوي. | 72f6764، 5bc6152، d5dcd88 · PR #5–7 | ✅ مؤكَّد |
| 2026-11-24 | البناء | Part 7–9: Terraform و Ansible والتوثيق | 5 modules + infra jobs، و Ansible roles، و runbook. | 17d50da، 6a308f6، 404d129 · PR #8–10 | ✅ مؤكَّد |
| 2026-11-24 | تعديل الخطة | محاكي AWS و registry محلي | AWS الحقيقي و Docker Hub اتأجلوا، فاتضاف MiniStack للـ Terraform و registry محلي للـ CI. | 2093afa · PR #11 | ✅ مؤكَّد |
| 2026-11-24 | البناء | ملاحظة صريحة | الأجزاء 0–9 اتعملها commit كلها خلال حوالي 20 دقيقة في جلسة واحدة **بمساعدة AI** (الـ commits عليها «via Claude»). الشغل الحقيقي بعدها كان التشغيل والتحقق والتصليح جزء جزء. | git log · أوقات الـ commits | ✅ مؤكَّد |
| 2026-11-24 | التحقق | أول تشغيل حقيقي: الأدوات | `install-tools.sh` وقف عند `hey` (مشكلة TLS)، فاتصلح: `hey` بقى من apt، والأدوات الاختيارية تحذّر بس. | b819e04 · PR #12 | ✅ مؤكَّد |
| 2026-11-26 | التحقق | Parts 0–2 اتأكدوا على جهاز Kareem | الأدوات كلها OK. compose شغال (Order 7 اتدفع، $79.90). nginx-demo: الـ 429 رفض 38 من 60 طلب. | PROGRESS · PR #17–19 | ✅ مؤكَّد |
| 2026-11-26 | التحقق | مشكلة الـ port 8080 | Jenkins تاني على الجهاز كان ماسك 8080، فالـ curl كان بيضرب فيه. القرار: نقلنا الـ cluster لـ **8888** (`LB_PORT`). | e7c5b6f · PR #20 | ✅ مؤكَّد |
| 2026-11-26 | التحقق | Parts 3–5 اتأكدوا | المتجر من k3d على 8888، والـ dashboards ظاهرة والـ targets كلها UP، و Jenkins builds #1 و #2 السبع مراحل خضرا. | PROGRESS · PR #21–23 | ✅ مؤكَّد |
| 2026-12-03 | التحقق | Part 6: الـ rollback | نسخة بايظة (FAIL_READY) + `rollout undo`، و6571 من 6571 طلب رجعوا 200. والمناقشة اتقدّمت يوم (الأحد 6 ديسمبر). | PROGRESS · PR #24 | ✅ مؤكَّد |
| 2026-12-03 | التحقق | Parts 7–8 على المحاكي | `emulator.sh` اتصلح (provider cache ظاهر، و `TF_EXTRA_ARGS`)، و cycle كامل اشتغل، و validation الـ agents اتجرّب، و Ansible فحص ثابت. | PR #25–28 | ✅ مؤكَّد |
| 2026-12-03 | التحقق | تصليحات الديمو | سكربتات الديمو كانت لسه على 8080 فاتصلحت لـ 8888، والوثائق اتظبطت إن الـ HPA المحلي ماكس 4. | PR #29–30 | ✅ مؤكَّد |
| 2026-12-04 | التحسين | المتجر الجديد + سكربت البروفة | واجهة متجر بسلة وعدد وإجمالي وطرق دفع، و `rehearsal.sh`، والتنبيه بيفتح port-forward لوحده، و `rollout restart` بسبب tag `:dev`. | PR #31–32 | ✅ مؤكَّد |
| 2026-12-04 | التحقق | البروفة الكاملة نجحت | preflight READY، و HPA من 2 لـ 4، و 3802 من 3802 طلب رجعوا 200، والتنبيه وصل firing، و 47 مورد على المحاكي. ومشكلة IPv6 في WSL اتحلّت. | PROGRESS · PR #33–34 · release v1.0.0 | ✅ مؤكَّد |
| 2026-12-05 | التحضير | مواد المناقشة | مواد المذاكرة. الفريق مسح `defense-preparation/`، وبعدها اتبنت الحزمة دي. | PR #35–38 · 2c0ff3d | ✅ مؤكَّد |

## 7. المشروع اتطوّر إزاي عن الخطة
| الخطة الأصلية | اللي اتنفّذ | ليه | الدليل |
|---|---|---|---|
| ingress-nginx للـ Kubernetes | Nginx عادي كـ Deployment + Service، وبنفس ملف compose | ingress-nginx اتقفل في مارس 2026 (مفيش تحديثات أمنية) | PROGRESS «Deviations»، CLAUDE.md |
| Docker Hub | registry محلي `localhost:5050`، و Docker Hub لما يبقى فيه credential (وإجباري لـ AWS) | Docker Hub اتأجل | PR #11، `Jenkinsfile:34-43` |
| Terraform على AWS | Terraform على محاكي MiniStack، والكود نفسه جاهز لـ AWS | AWS اتأجل لحد ما الفريق يقرر (تكلفة/مخاطرة) | PR #11، CLAUDE.md |
| المتجر على `localhost:8080` | `localhost:8888` (`LB_PORT`) | Jenkins تاني على الجهاز ماسك 8080 | PR #20 |
| HPA من 2 لـ 6 في كل مكان | 6 في الـ base و AWS، و 4 محليًا (overlay patch) | موارد اللابتوب | PR #30 |
| المناقشة الاتنين 7 ديسمبر | الأحد 6 ديسمبر الساعة 7 مساءً | تأكيد من الفريق | PR #24 |
| المتجر البسيط | واجهة بسلة وطرق دفع (من غير أي تغيير في الـ backend) | العرض | PR #31 |

## 8. القرارات الأساسية
1. Local-first: كل حاجة على اللابتوب الأول، والسحابة للعرض بس.
2. نفس الـ Kubernetes distribution (k3s) محليًا وعلى AWS.
3. Nginx Deployment بدل ingress-nginx.
4. الـ image tag = git SHA، ومفيش latest أبدًا.
5. الـ HPA هو المالك الوحيد لعدد الـ replicas (مفيش `replicas:` في الـ YAML).
6. `maxUnavailable: 0` + readiness = zero downtime.
7. rollback أوتوماتيك بس بعد الـ Deploy (`DEPLOYED`).
8. metric gate على Prometheus في مرحلة Verify.
9. Terraform state في S3 مع native lockfile، و bootstrap منفصل مابيتمسحش.
10. k3s على EC2 بدل EKS، ومن غير NAT، وكل حاجة tagged، و destroy كل ليلة.
11. Ansible بعد Terraform، والـ inventory بيتولّد أوتوماتيك.
12. محاكي قبل AWS الحقيقي.
13. worker واحد لـ gunicorn عشان أرقام Prometheus تبقى صح.

---
[⬅ الفهرس](README.md) · الصفحة التفاعلية: [index.html#p02](index.html#p02)

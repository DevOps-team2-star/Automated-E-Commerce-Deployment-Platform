# 06 — شرح البريزنتيشن للفريق (Team Presentation Guide)

ده مش البريزنتيشن نفسه؛ ده رفيق تذاكر بيه وانت فاتح الشرايح (`presentation/Ecommerce_Automation_Defense.pptx`). مكتوب بالعامية عشان أي حد في التيم يفهمه حتى لو خبرته في DevOps قليلة. المصطلحات الإنجليزي فضلت زي ما هي لأن اللجنة هتسأل بيها. الـ speaker notes في الملف نفسه فيها السكريبت بالإنجليزي.

---

### Slide 1 — Title
1. **عن إيه؟** تعريف بالمشروع والفريق.
2. **ليه مهمة؟** أول انطباع؛ لازم نقول من الأول إن التطبيق جالنا جاهز وشغلنا هو المنصة.
3. **تقنيًا:** الشريط اللي تحت (commit → build → test → deploy → verify → observe) هو دورة DevOps كلها في سطر.
4. **قبلها:** مفيش.
5. **بعدها:** هنشرح ليه الموضوع ده مشكلة أصلًا.
6. **تقولها إزاي:** "إحنا Team 2، عملنا منصة بتنشر متجر إلكتروني بأمان. كود المتجر جاهز، وكل اللي حواليه شغلنا."
7. **لازم تفهم:** الفرق بين التطبيق (app) والمنصة (platform).
8. **مصطلحات:** *Deployment* = نزول نسخة جديدة للتشغيل. *Platform* = الأدوات اللي بتشغّل التطبيق وتراقبه.
9. **أسئلة متوقعة:** "مين كتب التطبيق؟" → جه جاهز مع المشروع (مكتوب في أول كل ملف `app.py`).
10. **نصايح:** ما تقولش إننا كتبنا المتجر. خليك قصير.

### Slide 2 — Releases are when shops go down
1. **عن إيه؟** المشكلة: المواقع بتقع غالبًا وقت التحديث.
2. **ليه مهمة؟** كل جزء في المشروع بيحل واحدة من الأربع مشاكل دي.
3. **تقنيًا:** أربع مخاطر: release بايظ، زحمة مفاجئة، فشل الدفع من غير ما حد يحس، وسيرفرات متظبطة باليد (environment drift).
4. **قبلها:** العنوان.
5. **بعدها:** كل خطر هيتحول لرقم نقيسه.
6. **تقولها إزاي:** "المواقع مش بتقع لوحدها، بتقع لما حد يغيّر حاجة. هدفنا إن النشر يبقى حاجة مملة ومفيهاش مفاجآت."
7. **لازم تفهم:** يعني إيه release، ويعني إيه rollback.
8. **مصطلحات:** *Environment drift* = جهازين المفروض زي بعض بس كل واحد اتظبط بإيده فبقوا مختلفين.
9. **أسئلة:** "عندكم إحصائيات؟" → لا، دي مشكلة عامة، ما عملناش دراسة سوق. ما تخترعش أرقام.
10. **نصايح:** اربط كل رقم من الأربعة بشريحة جاية ("هنشوف ده في الـ rollback").

### Slide 3 — Each risk became a measurable target
1. **عن إيه؟** جدول: الخطر ← الهدف الرقمي ← الأداة ← الملف.
2. **ليه مهمة؟** اللجنة بتحب الأرقام اللي تتقاس، وعمود "Where" بيوريهم إننا نعرف الكود.
3. **تقنيًا:** صفر توقف (rolling update + readiness)، rollback لو الـ 5xx عدّت 5%، HPA من 2 لـ 6 pods عند 60% CPU (4 على اللابتوب)، 4 alerts ولوحتين، rate limit 10/ث، والـ AWS كله كود.
4. **قبلها:** المخاطر الأربعة.
5. **بعدها:** نشوف التطبيق اللي هننشره.
6. **تقولها إزاي:** "كل خطر بقى رقم، وكل رقم وراه أداة، وكل أداة ليها ملف تقدروا تفتحوه."
7. **لازم تفهم:** 5xx يعني خطأ من السيرفر؛ 429 يعني "كتير عليّا، استنى".
8. **مصطلحات:** *KPI* = مؤشر أداء. *Metric gate* = بوابة بتوقف النسخة لو الأخطاء زادت.
9. **أسئلة:** "ليه 60%؟" → يسيب مساحة للزحمة لحد ما الـ pods الجديدة تقوم؛ القيمة اختيار تصميم مش قياس.
10. **نصايح:** ما تقولش إن صف AWS اتطبق على AWS حقيقي.

### Slide 4 — A small shop made of four services
1. **عن إيه؟** التطبيق: web, search, payment, db.
2. **ليه مهمة؟** لازم اللجنة تفهم إحنا بننشر إيه قبل ما نشرح إزاي.
3. **تقنيًا:** web = واجهة Flask فيها السلة والدفع. search = كتالوج المنتجات والبحث. payment = دفع وهمي بيسجل الطلبات وينقص المخزون؛ أي كارت آخره 0000 بيترفض (402). db = PostgreSQL فيها جدولين. وفيه مفاتيح للعرض: `ERROR_RATE` بيخلي payment يرجع 500، `FAIL_READY` بيخلي web مش جاهز، `CPU_WORK` بيخلي search يحرق CPU.
4. **قبلها:** الأهداف.
5. **بعدها:** الصناديق الأربعة دي هتطير جوه المعمارية (Morph).
6. **تقولها إزاي:** "أربع خدمات صغيرة، كل واحدة بتطلع health و metrics، وعندها مفاتيح نكسرها بيها عمدًا وقت العرض."
7. **لازم تفهم:** يعني إيه microservice، ويعني إيه endpoint.
8. **مصطلحات:** *Health endpoint* (`/health`) = "أنا عايش". *Readiness* (`/ready`) = "أنا جاهز أستقبل طلبات".
9. **أسئلة:** "فيه login؟" → لا. "طريقة الدفع بتتحفظ؟" → لا، دي label للعرض بس.
10. **نصايح:** وضّح إن الدفع وهمي من غير ما تعتذر.

### Slide 5 — Four layers: ship, run, observe, provision (Morph)
1. **عن إيه؟** الصورة الكبيرة للمنصة.
2. **ليه مهمة؟** أهم شريحة؛ كل حد في التيم لازم يشرحها من غير ورق.
3. **تقنيًا:** SHIP: Git → Jenkins (7 مراحل) → registry بـ tag = git SHA → `kubectl apply -k`. RUN: Users → nginx → web → search/payment → db جوه namespace اسمه `shop`. OBSERVE: Prometheus + Grafana. PROVISION: Terraform يبني AWS، وAnsible يحوّل السيرفرات لـ cluster.
4. **قبلها:** الخدمات الأربع طارت لطبقة RUN.
5. **بعدها:** هنعمل zoom على طبقة RUN.
6. **تقولها إزاي:** امشي من فوق لتحت: "الكود بيتشحن، بيشتغل، بيتراقب، والبنية التحتية نفسها كود."
7. **لازم تفهم:** يعني إيه Kubernetes namespace، registry، image tag.
8. **مصطلحات:** *Kustomize overlay* = نفس الملفات + تعديلات صغيرة لكل بيئة. *Scrape* = Prometheus بيروح يسحب الأرقام.
9. **أسئلة:** "Kubernetes لأربع خدمات مش كتير؟" → المتطلبات كانت zero downtime وautoscaling وself-healing، واستخدمنا k3s الخفيف. "ليه Nginx مش Ingress controller؟" → ingress-nginx اتقفل في مارس 2026.
10. **نصايح:** ما تقولش إن طبقة AWS شغالة دلوقتي.

### Slide 6 — Every request enters through Nginx (Morph zoom)
1. **عن إيه؟** رحلة طلب واحد.
2. **ليه مهمة؟** سؤال "trace a request" من أشهر أسئلة اللجان.
3. **تقنيًا:** nginx (2 نسخ) بيوزع: `/` → web، `/api/search/` → search، `/api/payment/` → payment مع rate limit 10/ث burst 20 وبعدها 429. web بيكلم search عشان المنتجات، وpayment مرة لكل سطر في السلة. الخدمات بتلاقي بعض بأسماء الـ Service (`search:8081`).
4. **قبلها:** المعمارية العامة.
5. **بعدها:** إيه اللي بيحصل لما تضغط Place order.
6. **تقولها إزاي:** "Nginx هو الباب الوحيد. جوه، الخدمات بتكلم بعض بالاسم."
7. **لازم تفهم:** reverse proxy، DNS جوه Kubernetes، ports.
8. **مصطلحات:** *Upstream* = الخدمة اللي ورا Nginx. *ClusterIP Service* = عنوان داخلي ثابت.
9. **أسئلة:** "الـ rate limit بيحمي الـ checkout؟" → **لا**، web بيكلم payment مباشرة جوه الـ cluster، فالـ limit بيحمي المسار العام بس. (دي نقطة ذكية لو قلتها قبل ما يسألوا.)
10. **نصايح:** الأسهم المتقطعة = مسارات API العامة؛ المتصلة = مسار الواجهة.

### Slide 7 — Checkout: from cart to an order row
1. **عن إيه؟** خطوات الشراء وقاعدة البيانات.
2. **ليه مهمة؟** بتوريهم إننا فاهمين الكود مش بس الأدوات.
3. **تقنيًا:** السلة في المتصفح (localStorage). `POST /checkout` بيتأكد من طريقة الدفع (card/cod/bank/wallet) وإن السلة من 1 لـ 20 سطر. لكل سطر web بينادي `/pay`. payment بيعمل `SELECT … FOR UPDATE` (قفل على صف المنتج)، يشيك المخزون (409 لو مش كفاية)، الكارت 0000 → 402، وبعدين ينقص المخزون ويكتب order في نفس الـ transaction.
4. **قبلها:** رحلة الطلب.
5. **بعدها:** نبدأ في المنصة: التغليف بـ Docker.
6. **تقولها إزاي:** "القفل على الصف بيمنع اتنين يشتروا آخر قطعة في نفس اللحظة."
7. **لازم تفهم:** transaction، foreign key، HTTP status codes.
8. **مصطلحات:** *Idempotent* = لو `init.sql` اتشغل مرتين ما يحصلش حاجة زيادة.
9. **أسئلة:** "لو سطر فشل؟" → الباقي بينجح والرد فيه paid و failed؛ 502 بس لو كله فشل بـ 5xx.
10. **نصايح:** ما تقولش إن منع البيع الزيادة اتختبر تحت ضغط؛ موجود في الكود بس.

### Slide 8 — Small, non-root images, one compose file
1. **عن إيه؟** Docker و Compose.
2. **ليه مهمة؟** Deliverable رقم 1.
3. **تقنيًا:** Dockerfile بمرحلتين: builder ينزّل المكتبات، runtime فيه المكتبات والكود بس، بيشتغل بـ user 10001، وفيه HEALTHCHECK. الـ tag = git SHA. gunicorn بـ worker واحد و8 threads عشان عدادات Prometheus تبقى صح. Compose: nginx بس اللي فاتح port، والتشغيل بيستنى الـ healthchecks، والباسورد لازم من `.env`.
4. **قبلها:** التطبيق.
5. **بعدها:** Kubernetes بيشغّل الـ images دي.
6. **تقولها إزاي:** "image صغيرة، مش root، ونعرف هي من أنهي commit."
7. **لازم تفهم:** image مقابل container، layers.
8. **مصطلحات:** *Multi-stage build*، *non-root*، *depends_on: service_healthy*.
9. **أسئلة:** "ليه مش latest؟" → latest بيتغير معناه، فالـ rollback والمراجعة يبقوا مستحيلين.
10. **نصايح:** ما تقولش إن فيه vulnerability scanning؛ مفيش.

### Slide 9 — Self-healing and autoscaling
1. **عن إيه؟** Kubernetes: probes، rolling update، HPA، PDB، والرسم البياني من البروفة.
2. **ليه مهمة؟** Deliverable 3 وفيها دليل حقيقي.
3. **تقنيًا:** readiness بيحدد مين ياخد traffic، liveness بيعيد تشغيل العالق. Rolling update: `maxSurge 1, maxUnavailable 0`. HPA على web و search: الهدف 60% من الـ request (100m CPU)، من 2 لـ 6 (4 محليًا). التقليل بيستنى نافذة 120 ثانية. PDB: نسخة واحدة على الأقل دايمًا.
4. **قبلها:** الـ images.
5. **بعدها:** إزاي النسخ الجديدة بتوصل للـ cluster (CI/CD).
6. **تقولها إزاي:** "لما الحمل زاد، الـ CPU عدّى 240% من الـ request والـ HPA ضاعف الـ pods من 2 لـ 4."
7. **لازم تفهم:** يعني إيه resource request، وإزاي الـ HPA بيحسب النسبة.
8. **مصطلحات:** *Stabilization window* = فترة انتظار قبل التقليل عشان ما يتذبذبش.
9. **أسئلة:** "ليه شلتوا replicas من الـ YAML؟" → الـ HPA هو اللي بيحددها؛ `apply` كان هيرجعها. "ليه search بيحرق CPU؟" → `CPU_WORK` في التطبيق عشان الـ autoscaling يبان.
10. **نصايح:** النافذة **120 ثانية** (مش 5 دقايق)، وبعدها تأخير بسيط من metrics-server.

### Slide 10 — Seven stages from commit to verified deploy
1. **عن إيه؟** Jenkins pipeline.
2. **ليه مهمة؟** Deliverable 2، ودايمًا عليه أسئلة كتير.
3. **تقنيًا:** Jenkins بيشيك Git كل دقيقتين. Checkout (tag = SHA)، Lint (hadolint، kustomize build، py_compile، terraform fmt، check-sync)، Build (compose build)، Test (smoke test فيه شراء حقيقي وكارت مرفوض)، Push، Deploy (`kustomize edit set image` + `kubectl apply -k`)، Verify. 5 jobs متعرفين ككود.
4. **قبلها:** Kubernetes.
5. **بعدها:** هنفتح مرحلة Verify.
6. **تقولها إزاي:** "الحاجات الرخيصة الأول؛ نبني مرة واحدة وننشر نفس الـ image."
7. **لازم تفهم:** CI مقابل CD، fail fast.
8. **مصطلحات:** *JCasC* = إعدادات Jenkins نفسها ككود. *pollSCM* = Jenkins بيسأل Git.
9. **أسئلة:** "ليه مش GitHub Actions؟" → Jenkins أداة الكورس وبيشتغل جنب الـ cluster المحلي. "الـ images بتروح Docker Hub؟" → لما يبقى فيه credential؛ دلوقتي الـ registry المحلي `localhost:5050`.
10. **نصايح:** ما تقولش إن فيه unit tests.

### Slide 11 — Five layers stop a bad release (Morph)
1. **عن إيه؟** الـ rollback الآلي بطبقاته.
2. **ليه مهمة؟** أقوى نقطة في المشروع.
3. **تقنيًا:** (1) readiness + `maxUnavailable 0`: النسخة اللي مش جاهزة ما تاخدش traffic. (2) Jenkins `post { failure }` بيعمل `rollout undo` بس لو كنا نشرنا فعلًا. (3) metric gate: لو الـ 5xx > 5% خلال 120 ثانية → Verify يفشل → طبقة 2. (4) job يدوي `shop-rollback`. (5) state متنسخ في S3 + backup لـ RDS.
4. **قبلها:** المراحل السبع.
5. **بعدها:** الـ metric gate محتاج monitoring.
6. **تقولها إزاي:** "شحنّا نسخة بايظة وسط traffic مستمر، و3802 طلب كلهم رجعوا 200."
7. **لازم تفهم:** ReplicaSet، revision history.
8. **مصطلحات:** *rollout undo*، *metric gate*، *PromQL*.
9. **أسئلة:** "لو النسخة البايظة عدّت الـ readiness؟" → الـ metric gate أو الـ job اليدوي. "تغييرات قاعدة البيانات؟" → مش بترجع؛ مفيش migrations tool (حد معروف).
10. **نصايح:** طبقة 5 = نسخ احتياطية، مش استرجاع أوتوماتيك.

### Slide 12 — One set of metrics, three consumers
1. **عن إيه؟** المراقبة.
2. **ليه مهمة؟** Deliverable 5.
3. **تقنيًا:** كل خدمة بتطلع `/metrics`، وnginx عنده exporter. Prometheus بيسحب كل 15 ثانية ويحتفظ يومين. تلاتة بيقروا: Grafana (لوحتين)، 4 قواعد تنبيه، والـ metric gate في Jenkins. اختبار التنبيه: inactive → pending → firing بعد دقيقتين بالظبط (`for: 2m`).
4. **قبلها:** الـ rollback اللي بيعتمد عليها.
5. **بعدها:** نفس المنصة على AWS.
6. **تقولها إزاي:** "نفس الأرقام بتغذي الشاشات والتنبيهات وقرار الـ rollback."
7. **لازم تفهم:** rate()، golden signals.
8. **مصطلحات:** *ServiceMonitor*، *pending vs firing*، *Alertmanager*.
9. **أسئلة:** "التنبيه بيوصل إيميل؟" → لا، مفيش receiver متظبط؛ بيبان في الواجهة بس.
10. **نصايح:** ما تقولش إن فيه central logging.

### Slide 13 — The AWS environment, written in Terraform
1. **عن إيه؟** تصميم AWS بالكود.
2. **ليه مهمة؟** Deliverable 7.
3. **تقنيًا:** ALB على 80 → NodePort 30080 على كل node → nginx. k3s server (t3.medium) + agents (t3.small، من 0 لـ 3). RDS في private subnets ومفتوح بس لـ security group بتاع الـ nodes. Service `db` من نوع ExternalName بيشاور على RDS. الـ state في S3 مع `use_lockfile`. حماية: SSH مش مفتوح للعالم، agents ماكس 3، كله tagged.
4. **قبلها:** المراقبة محليًا.
5. **بعدها:** Ansible.
6. **تقولها إزاي:** "ده التصميم المستهدف؛ جربنا apply و destroy كاملين على محاكي AWS: 47 مورد، صفر تكلفة."
7. **لازم تفهم:** VPC، subnet، security group، state file.
8. **مصطلحات:** *Remote state*، *state locking*، *emulator*.
9. **أسئلة:** "المحاكي بيثبت إيه وما بيثبتش إيه؟" → بيثبت الكود والمتغيرات والـ state والـ outputs؛ ما بيثبتش الشبكة الحقيقية ولا IAM ولا إن السيرفرات بتقوم.
10. **نصايح:** المربع البرتقالي تحت لازم يتقال بصوتك.

### Slide 14 — Terraform creates, Ansible configures (Morph)
1. **عن إيه؟** التسليم من Terraform لـ Ansible.
2. **ليه مهمة؟** Deliverable 4.
3. **تقنيًا:** Terraform بيكتب inventory وملف متغيرات من الـ outputs الحقيقية (`local_file`). Ansible agentless عبر SSH. 4 plays: common، k3s_server، k3s_agent، platform + app_config. بعدها Jenkins يشغّل الـ pipeline على AWS.
4. **قبلها:** تصميم AWS.
5. **بعدها:** الأدلة.
6. **تقولها إزاي:** "Terraform يعمل اللي موجود، Ansible يظبط اللي شغال جواه."
7. **لازم تفهم:** idempotency، inventory.
8. **مصطلحات:** *Role*، *playbook*، *Vault*.
9. **أسئلة:** "الأسرار؟" → `-e` من Jenkins credential أو Ansible Vault، و`no_log`.
10. **نصايح:** Ansible اتشيك static بس.

### Slide 15 — What we measured, not estimated
1. **عن إيه؟** الأدلة.
2. **ليه مهمة؟** بتحول الكلام لإثبات.
3. **تقنيًا:** صفر طلبات فاشلة في 3 تجارب rollback (6571، 7226، 3802). HPA 2→4. التنبيه دقيقتين. Terraform 47 على المحاكي. Pipeline 7/7 أخضر (builds #1 و #2 يوم 26 نوفمبر).
4. **قبلها:** المنصة كلها.
5. **بعدها:** نوريهم لايف.
6. **تقولها إزاي:** "دي نتايج تشغيلنا، ونقدر نعيدها دلوقتي بسكربت واحد."
7. **لازم تفهم:** كل رقم جه منين (`16_PROJECT_EVIDENCE_INDEX.md`).
8. **مصطلحات:** *Reproducible*.
9. **أسئلة:** "الـ pipeline اتشغل بعد تعديل المتجر؟" → قول الحقيقة حسب آخر تشغيل عملتوه.
10. **نصايح:** شغّلوا `shop-pipeline` مرة قبل المناقشة عشان الرقم ده يبقى حديث.

### Slide 16 — Live demo
1. **عن إيه؟** خطة العرض الحي (5 دقايق).
2. **ليه مهمة؟** اللجنة بتصدق اللي بتشوفه.
3. **تقنيًا:** preflight → المتجر والسلة → autoscaling → bad release → alert → Jenkins و Grafana. التفاصيل في `10_LIVE_DEMO_RUNBOOK.md`.
4. **قبلها:** الأدلة.
5. **بعدها:** الحدود والـ trade-offs.
6. **تقولها إزاي:** واحد يشغّل وواحد يشرح.
7. **لازم تفهم:** كل أمر بيعمل إيه، وأمر الـ reset.
8. **مصطلحات:** *Preflight*.
9. **أسئلة:** "اكسرها قدامنا" → `kubectl -n shop delete pod <web pod>` وشوفه بيرجع.
10. **نصايح:** ممنوع Ctrl+Z. المتجر على `127.0.0.1:8888`.

### Slide 17 — Trade-offs we chose and gaps we know
1. **عن إيه؟** الصراحة.
2. **ليه مهمة؟** اللجنة بتحترم اللي عارف حدود شغله.
3. **تقنيًا:** k3s بدل EKS (نديره بنفسنا)، محاكي بدل AWS، Nginx بإيدنا، worker واحد، Docker socket في Jenkins. ناقص: AWS حقيقي، unit tests، HTTPS، تنبيهات بالإيميل، central logging، connection pooling.
4. **قبلها:** الديمو.
5. **بعدها:** الخلاصة.
6. **تقولها إزاي:** كل اختيار وتمنه، من غير اعتذار.
7. **لازم تفهم:** single point of failure، connection pool.
8. **مصطلحات:** *Trade-off*.
9. **أسئلة:** "إيه أول حاجة هتقع لو المستخدمين ×10؟" → قاعدة البيانات.
10. **نصايح:** ما تختمش عليها؛ دي قبل الأخيرة.

### Slide 18 — Conclusion
1. **عن إيه؟** 3 رسايل + الخطوة الجاية + أسئلة.
2. **ليه مهمة؟** آخر حاجة تفضل في دماغ اللجنة.
3. **تقنيًا:** نشر آمن، سعة مرنة، كله كود.
4. **قبلها:** الحدود.
5. **بعدها:** الأسئلة.
6. **تقولها إزاي:** "النشر بقى ممل، ودي كانت الفكرة. شكرًا، نستقبل أسئلتكم."
7. **لازم تفهم:** الأرقام الأساسية في `15_LAST_MINUTE_CHEAT_SHEET.md`.
8. **مصطلحات:** —
9. **أسئلة:** أي حاجة؛ وزّعوها على صاحب الجزء.
10. **نصايح:** لو مش عارف: "ما جربناش ده، وده اللي كنا هنعمله" أحسن من التخمين.

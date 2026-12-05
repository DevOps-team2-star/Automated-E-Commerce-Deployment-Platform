# المشروع كله في ملف واحد (شرح بالعامية)

الملف ده لكل الفريق. اقراه بالترتيب. كل جزء بيبني على اللي قبله. الرسومات في `11_VISUAL_DIAGRAMS/`، والنسخة التفاعلية في `VISUAL_GUIDE.html`.

**علامات الحالة اللي هتلاقيها في كل حتة:**
- ✔ **اتجرّب**: اتنفّذ واتشغّل واتسجّل.
- ◐ **محاكي / فحص**: الكود موجود، بس اتجرّب على محاكي أو بفحص ثابت بس.
- ✘ **مش موجود**: مش متعمول.

---

## 1. القصة في 4 جمل

1. جالنا **متجر إلكتروني جاهز** متقسم 4 خدمات: واجهة، بحث، دفع، وقاعدة بيانات. الكود ده ماكتبناهوش (مكتوب في أول كل `app.py`: "Provided code").
2. **شغلنا إحنا** هو كل اللي حوالين المتجر: نغلّفه (Docker)، نشغّله ونكبّره لوحده (Kubernetes)، نشوف صحته (Prometheus و Grafana)، ننشر أي تعديل بأمان ونرجع لو باظ (Jenkins و rollback)، ونوصف السيرفرات ككود (Terraform و Ansible).
3. الهدف: **تحديث من غير ما الموقع يقع، وزحمة من غير ما يقع، وعطل نعرفه قبل الزباين.**
4. كل ده اتجرّب على لابتوب الفريق، إلا جزء AWS: ده اتجرّب على **محاكي** بس.

## 2. المتجر نفسه بيعمل إيه؟ (لازم تفهمه قبل الأدوات)

**من ناحية الزبون:** يفتح المتجر، يشوف 12 منتج، يدوّر، يضيف للسلة (العدد والإجمالي بيظهروا)، يختار طريقة دفع من أربعة، ويضغط Place order.

**الخدمات الأربعة:**

| الخدمة | بتعمل إيه | الـ port | أهم ملف |
|---|---|---|---|
| **web** | الصفحة والسلة والـ checkout. بتكلم search و payment | 8080 | `app/web/app.py` |
| **search** | المنتجات والبحث (`SELECT … ILIKE`) | 8081 | `app/search/app.py` |
| **payment** | دفع وهمي: بيقفل صف المنتج، يشيك المخزون، ويكتب order | 8082 | `app/payment/app.py` |
| **db** | PostgreSQL 16: جدولين `products` و `orders` | 5432 | `app/db/init.sql` |

**قاعدة البيانات (رسمة `data_flows/09_erd`):**
```
products (id, name, description, price, image, stock)
   1 ──────< many
orders   (id, product_id → products.id, quantity, amount, created_at)
```

**حاجات مهمة عن التطبيق (اللجنة ممكن تسأل):**
- مفيش login ولا حسابات. ✘
- الدفع وهمي. أي كارت آخره `0000` بيرجع **402**. ✔
- طريقة الدفع اللي الزبون اختارها **مش بتتحفظ** في قاعدة البيانات. ✘
- السلة متخزنة في المتصفح (localStorage)، والسيرفر مايعرفش عنها حاجة لحد الـ checkout.
- كل خدمة فيها 3 endpoints للتشغيل: `/health` (عايش؟)، و `/ready` (جاهز؟)، و `/metrics` (أرقام لـ Prometheus).
- فيه 3 «مفاتيح» نكسر بيها التطبيق عمدًا في العرض:
  - `ERROR_RATE`: payment يرجّع 500 لنسبة من الطلبات.
  - `FAIL_READY`: web مابيبقاش جاهز أبدًا.
  - `CPU_WORK`: search يحرق CPU.

## 3. رحلة طلب واحد (رسمة `architecture/02_runtime_components`)

**تصفّح:**
```
المتصفح :8888 → k3d load balancer :80 → Service nginx → pod nginx :8080
  → location /  → Service web :8080 → pod web
     → GET http://search:8081/products → pod search → SELECT → PostgreSQL
  ← HTML
```

**شراء (رسمة `data_flows/08_checkout_sequence`):**
```
POST /checkout {method, items}
  web: يتأكد من طريقة الدفع (4 بس)، السلة من 1 لـ 20 سطر، والكمية بين 1 و 20
  لكل سطر → POST http://payment:8082/pay   (مباشرة، مش عن طريق nginx)
     payment: BEGIN → SELECT price, stock … FOR UPDATE → (stock < qty ? 409)
              → UPDATE stock → INSERT order → COMMIT → {order_id, amount}
  ← {paid[], failed[], total, method_label}
```
**ليه `FOR UPDATE`؟** بيقفل صف المنتج لحد آخر الـ transaction. لو زبونين بيشتروا آخر قطعة في نفس اللحظة، التاني يستنى، وبعدين يلاقي المخزون خلص فياخد 409.

## 4. الطبقات الأربعة (رسمة `architecture/01_context`)

```
SHIP       Git → Jenkins (7 مراحل) → Registry → kubectl apply -k        [Kareem: CI/CD]
RUN        Users → Nginx → web → search / payment → PostgreSQL           [Docker + Kubernetes]
OBSERVE    /metrics → Prometheus → Grafana + 4 alerts + metric gate
PROVISION  Terraform (VPC, EC2, RDS, S3, ALB) → Ansible (k3s, config)     [Kareem: Ansible]
```

### 4.1 Docker ✔ (التفاصيل في `AR_03_GUIDE_DOCKER.md`)
كل خدمة ليها Dockerfile بمرحلتين، وبتشتغل كـ user مش root، والـ image بتتسمى بالـ git SHA. Compose بيشغّل الخمسة مع بعض، و nginx بس اللي فاتح port.

### 4.2 Nginx ✔
البوّاب الوحيد. بيوجّه `/` و `/api/search/` و `/api/payment/`، ويحدّ الدفع العام بـ 10 طلبات في الثانية (burst 20) وبعدها 429، ويعيد المحاولة لو خدمة رجعت 502/503، ويحط security headers. نفس الملف شغال في compose وفي Kubernetes. **ليه مش Ingress controller؟** ingress-nginx اتقفل في مارس 2026، فمفيش تحديثات أمنية.
**الفخ:** الـ checkout من الواجهة مابيعدّيش على الـ limit، لأن web بيكلم payment جوه الـ cluster مباشرة.

### 4.3 Kubernetes ✔ (التفاصيل في `AR_04_GUIDE_KUBERNETES.md`)
- probes: readiness بتقرر مين ياخد طلبات، و liveness بتعيد تشغيل العالق.
- rolling update بـ `maxUnavailable: 0`.
- HPA لـ web و search: من 2 لـ 6 pods (4 محليًا) عند 60% CPU، والتقليل بعد 120 ثانية.
- PDB.
- Kustomize: base واحد + local + aws.

### 4.4 المراقبة ✔
Prometheus بيقرا `/metrics` كل 15 ثانية ويحتفظ يومين. Grafana فيها لوحتين: Golden Signals و Scaling. فيه 4 تنبيهات، وأهمها `ShopHighErrorRate`: لو أكتر من 5% من الطلبات رجعت 5xx لمدة دقيقتين. **مفيش receiver**، يعني التنبيه مابيوصلش إيميل ولا Slack. ✘

### 4.5 CI/CD ✔ (التفاصيل في `AR_02_GUIDE_ANSIBLE_CICD.md`)
7 مراحل. لو الفشل حصل بعد الـ Deploy، بيحصل rollback أوتوماتيك. فيه 5 jobs. builds #1 و #2 كانوا خضرا.

### 4.6 الـ Rollback ✔ (رسمة `workflows/05_rollback_layers`)
| الطبقة | بتمسك إيه |
|---|---|
| 1. readiness + `maxUnavailable: 0` | نسخة مش بتبقى Ready: الزباين مابيشوفوهاش خالص |
| 2. Jenkins `post { failure }` ← `rollout undo` | أي فشل بعد الـ Deploy |
| 3. metric gate (5xx > 5% لمدة 120 ثانية) | نسخة Ready بس بترجّع أخطاء |
| 4. `shop-rollback` يدوي | حاجة غلط من غير أخطاء (سعر غلط مثلًا) |
| 5. state متنسخ في S3 + backup لـ RDS | البنية والبيانات |

**الدليل:** شحنّا نسخة بايظة وسط traffic مستمر، 3 مرات: 6571 و 7226 و 3802 طلب، **كلهم 200**.

### 4.7 Terraform ◐ و Ansible ◐ (رسمتين: `architecture/03_aws_target` و `workflows/12_ansible_plays`)
- Terraform فيه 5 modules: network بدون NAT، و compute (k3s server + agents)، و database (RDS)، و storage (S3)، و loadbalancer (ALB ← NodePort 30080). الـ state في S3 مع `use_lockfile`. **اتجرّب على محاكي MiniStack: 47 مورد اتعملوا واتمسحوا.**
- Ansible فيه 4 plays: يجهّز السيرفرات، ويسطّب k3s، ويدخّل الـ agents، وبعدين monitoring وربط RDS. **اتعمله فحص ثابت بس.**

## 5. خريطة العلاقات بين أجزاء الفريق (رسمة `team/11_team_handoffs`)

| من ← لمين | اللي بيتسلّم |
|---|---|
| Docker ← CI/CD | الـ Dockerfiles. مرحلة Build بتبنيها، ومرحلة Push بترفعها |
| CI/CD ← Kubernetes | `kubectl apply -k` بالـ tag الجديد |
| Kubernetes ← CI/CD | `rollout status` و `rollout undo`: هما اللي بيخلّوا الـ rollback يشتغل |
| Monitoring ← CI/CD | الـ metric gate بيقرا نسبة الـ 5xx |
| Terraform ← Ansible | الـ inventory بيتكتب أوتوماتيك |
| Ansible ← Kubernetes | Ansible بيسطّب الـ cluster على AWS |

**بيكمّلوا بعض ولا بدايل؟**
- Docker و Kubernetes بيكمّلوا بعض.
- Compose و Kubernetes متداخلين: Compose للاختبار، و Kubernetes للتشغيل.
- Terraform و Ansible متداخلين جزئيًا وأدوارهم مختلفة.
- Jenkins و GitHub Actions بدايل.
- Nginx و Ingress controller بدايل.

## 6. اللي متنفّذ فعلًا (جدول الحقيقة)

| ✔ اتجرّب | ◐ محاكي / فحص | ✘ مش موجود |
|---|---|---|
| المتجر والسلة والدفع | Terraform (MiniStack) | AWS حقيقي |
| Docker و Compose | Ansible (syntax-check) | Docker Hub (مفيش credential) |
| Nginx والـ rate limit | الـ metric gate (بيشتغل في كل Verify، بس عمره ما رفض نسخة) | Unit tests |
| Kubernetes والـ HPA (2 ← 4) | | HTTPS |
| Prometheus و Grafana والتنبيه (firing) | | إرسال التنبيهات |
| Jenkins (7 مراحل) | | Central logging |
| الـ rollback (صفر أخطاء) | | Login |

## 7. أرقام تحفظها (كلها حقيقية)

| | |
|---|---|
| 7 مراحل، 5 jobs | `jenkins/Jenkinsfile`، `casc/jobs.yaml` |
| 2 ← 4 pods | البروفة 14:41:59 |
| 120 ثانية قبل التقليل | `hpa.yaml` |
| 10 طلبات/ث، burst 20 | `nginx/default.conf` |
| 5% لمدة دقيقتين | التنبيه |
| 0.05 لمدة 120 ثانية | الـ metric gate |
| 3802 / 3802 طلب 200 | البروفة |
| 47 مورد | المحاكي |

## 8. إزاي تذاكر الملف ده

اقفل الملف وارسم الطبقات الأربعة على ورقة من دماغك، وعلى كل سهم اكتب «بيتسلّم إيه». لو عرفت ترسمها وتمشي بطلب واحد من المتصفح لقاعدة البيانات، يبقى فاهم المشروع.

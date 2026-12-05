# دليل عضو A: التطبيق و Nginx والافتتاح ([اكتب الاسم])

**دورك في العرض:** بتفتح (الشرائح 1–7)، وبتقدّم الأدلة (15)، وبتتكلم وقت الديمو (16)، وبتختم (18). إنت الوحيد اللي بيشرح «الصورة الكاملة»، فلازم تعرف الطبقات الأربعة ورحلة الطلب وأنت مغمّض.

## 1. التطبيق (✔ provided)

**The application** = 4 services. الكود جه جاهز، وده مكتوب في أول كل `app.py`.

| الخدمة | المسؤولية | الـ endpoints |
|---|---|---|
| web :8080 | الصفحة، والسلة (localStorage)، والـ checkout | `/`، و `POST /checkout`، و `POST /buy`، و `/health`، و `/ready`، و `/metrics` |
| search :8081 | الكتالوج | `/products`، و `/products/<id>`، و `/search?q=` |
| payment :8082 | الدفع الوهمي | `POST /pay`، و `/orders` |
| db :5432 | PostgreSQL | `products`، و `orders` |

**المصطلح:** Health vs Readiness endpoint
**يعني إيه؟** `/health` بيقول «الـ process عايش». `/ready` بيقول «أنا وكل اللي أنا محتاجه جاهزين».
**موجود فين؟** `app/web/app.py`: الـ `ready()` بيرجّع 503 لو `FAIL_READY=true` أو لو search مش بيرد.
**لو اللجنة سألت:** «ليه web يبقى not ready لو search واقع؟» ← عشان مايستقبلش زباين وهو مش قادر يعرض منتجات.

### الـ checkout خطوة بخطوة
1. السلة في المتصفح، والسيرفر مايعرفش عنها حاجة.
2. `POST /checkout {method, items, declined_test}`.
3. web يتأكد: طريقة الدفع من الأربعة، والسلة من 1 لـ 20 سطر، والكمية من 1 لـ 20.
4. لكل سطر `POST {PAYMENT_URL}/pay`، مباشرة جوه الـ cluster.
5. payment: `SELECT … FOR UPDATE` ← لو المخزون مش كفاية 409 ← لو الكارت آخره 0000 يرجّع 402 ← `UPDATE stock` ← `INSERT order`.
6. الرد `{paid, failed, total, method_label}`. و 502 بس لو كل السطور فشلت بـ 5xx.

**حدود لازم تقولها:** مفيش login، والدفع وهمي، وطريقة الدفع مش بتتحفظ.

## 2. Nginx (✔)

**المصطلح:** Reverse proxy
**Definition:** A server in front of backends that forwards client requests to them, adding routing, load balancing and rate limiting.
**يعني إيه؟** بوّاب واقف قدام المبنى.
**إحنا محتاجينه ليه؟** باب واحد، والخدمات مخفية، والدفع محمي.
**إيه اللي بيحصل جواه؟** `location` بيطابق المسار ← `upstream` بيختار الخدمة ← `proxy_pass`. ولو الخدمة رجّعت 502 أو 503 يجرّب pod تاني (`proxy_next_upstream`).
**موجود فين؟** `nginx/default.conf`، ونسخة منه في `k8s/base/nginx-default.conf`، والـ Lint بيتأكد إنهم متطابقين.

```nginx
limit_req_zone $binary_remote_addr zone=payment_limit:10m rate=10r/s;
location /api/payment/ { limit_req zone=payment_limit burst=20 nodelay; proxy_pass http://payment_up/; }
```
- `$binary_remote_addr`: الحد محسوب لكل IP.
- `rate=10r/s`: 10 في الثانية.
- `burst=20 nodelay`: 20 زيادة فورًا، وبعدها 429.

**الدليل:** `nginx-demo.sh` رفض 38 من 60 طلب بـ 429 (26 نوفمبر).

**الفخ (قوله إنت قبل ما يتسأل):** الـ checkout من الواجهة مابيعديش على الـ limit، لأن web بيكلم payment مباشرة جوه الـ cluster.

**ليه مش Ingress controller؟** الخطة الأصلية كانت ingress-nginx، بس اتقفل في مارس 2026 فمفيش تحديثات أمنية. فشغّلنا نفس Nginx بتاع compose كـ Deployment + Service. محليًا نوعها LoadBalancer على 80، وعلى AWS الـ ALB بيكلمها على NodePort 30080.

## 3. الطبقات الأربعة (لازم تشرحها من غير ورق)
```
SHIP       Git → Jenkins (7) → Registry → kubectl apply -k
RUN        Users → Nginx → web → search/payment → PostgreSQL
OBSERVE    /metrics → Prometheus → Grafana + alerts + metric gate
PROVISION  Terraform → Ansible
```

## 4. أسئلة متوقعة

| السؤال | ابنيها من |
|---|---|
| امشي بطلب واحد | §1 + §2 |
| ليه microservices؟ | التطبيق جه كده. واستغلينا الفصل: HPA للبحث، و limit للدفع، وأرقام لكل خدمة |
| ورا الـ ALB كل الزباين هيبانوا IP واحد؟ | أيوه، والـ limit هيبقى على الكل مع بعض. الحل `real_ip` (اقتراح، مش متعمول) |
| مين عمل إيه؟ | من جدول التقسيمة بس |
| استخدمتوا AI؟ | بصراحة: الـ commits عليها «via Claude»، وكل جزء اتشغّل واتجرّب واتسجّل في PROGRESS |


---
[⬅ الأدلة](README.md) · [index.html#p09](../index.html#p09)

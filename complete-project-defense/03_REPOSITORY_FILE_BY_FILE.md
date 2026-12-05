# 03 · الريبو ملف بملف

> كل فولدر وملف مهم، وجنب الملفات المهمة الكود الحقيقي من الريبو، والسطور المتعلّمة بـ ◀ عليها شرح.

## `app/` (فولدر)
- **بيعمل إيه:** الكود الجاهز للمتجر: 4 خدمات، كل واحدة في فولدر.
- **ليه موجود:** مفصول عن شغل الـ DevOps عشان يبان إن التطبيق provided، وكل خدمة تتبني لوحدها.
- **مين بيستخدمه:** docker compose، و Jenkins (Build)، و k3d image import.
- **بيشتغل إمتى:** وقت البناء (docker build).
- **لو اتشال:** مفيش تطبيق ننشره.

## `app/web/app.py` 
- **بيعمل إيه:** الواجهة (Flask): الصفحة (Jinja template اسمه `PAGE`)، والسلة (JS + localStorage)، و `/checkout`، و `/buy`، و `/health`، و `/ready`، و `/metrics`.
- **ليه موجود:** ده اللي الزبون بيشوفه، وهو اللي بينادي search و payment.
- **بيدخله إيه:** طلبات HTTP من nginx، والـ env vars: `SEARCH_URL`، و `PAYMENT_URL`، و `APP_VERSION`، و `FAIL_READY`، و `IMAGE_BASE_URL`.
- **بيطلع منه إيه:** HTML و JSON، و metrics.
- **مين بيستخدمه:** nginx (`location /`).
- **بيعتمد على:** search و payment عن طريق HTTP.
- **بيشتغل إمتى:** جوه container بـ gunicorn، طول ما الـ pod شغال.
- **لو اتشال:** مفيش واجهة.

**الكود** (`app/web/app.py`، السطور 335–368):

```python
@app.post("/checkout")
def checkout():
    """Cart checkout: one payment-service call per cart line (no real payment; the method is a demo choice)."""
    body = request.get_json(silent=True) or {}
    method = str(body.get("method", "card"))
    raw_items = body.get("items")
    if method not in PAYMENT_METHODS:   ◀ 7
        return jsonify(error="unknown payment method"), 400
    if not isinstance(raw_items, list) or not 1 <= len(raw_items) <= 20:   ◀ 9
        return jsonify(error="cart must contain 1 to 20 lines"), 400
    items = []
    try:
        for it in raw_items:
            items.append((int(it["id"]), max(1, min(20, int(it["qty"])))))   ◀ 14
    except (KeyError, TypeError, ValueError):
        return jsonify(error="invalid cart line"), 400
    card = "4000000000000000" if method == "card" and body.get("declined_test") else "4242424242424242"   ◀ 17
    paid, failed = [], []
    for product_id, qty in items:
        try:
            r = requests.post(   ◀ 21
                f"{PAYMENT_URL}/pay", json={"product_id": product_id, "quantity": qty, "card": card}, timeout=5   ◀ 22
            )
            data = r.json()
            if r.ok:
                paid.append({"product_id": product_id, "order_id": data["order_id"], "amount": data["amount"]})
            else:
                failed.append({"product_id": product_id, "reason": data.get("error") or data.get("reason") or "failed",
                               "status": r.status_code})
        except (requests.RequestException, ValueError, KeyError) as exc:
            failed.append({"product_id": product_id, "reason": f"payment service unavailable: {exc}", "status": 503})
    status = 200
    if not paid and failed and all(f["status"] >= 500 for f in failed):
        status = 502   ◀ 34
```

**الشرح:**
- ◀ 7 (السطر 341): طريقة الدفع لازم تبقى من الأربعة (card، و cod، و bank، و wallet). غير كده 400.
- ◀ 9 (السطر 343): السلة من 1 لـ 20 سطر.
- ◀ 14 (السطر 348): الكمية بتتحصر بين 1 و 20.
- ◀ 17 (السطر 351): لو card و «simulate declined» متعلّمة، الكارت يبقى منتهي بـ 0000، فـ payment يرجّع 402.
- ◀ 21 (السطر 355): مرة لكل سطر في السلة. **مباشرة** على `PAYMENT_URL` جوه الـ cluster، يعني مش عن طريق nginx.
- ◀ 22 (السطر 356): لو payment ماردش في 5 ثواني، السطر يتحسب failed.
- ◀ 34 (السطر 368): لو كل السطور فشلت بـ 5xx، الرد كله يبقى 502.

## `app/search/app.py` 
- **بيعمل إيه:** كتالوج المنتجات: `/products`، و `/products/<id>`، و `/search?q=`.
- **ليه موجود:** أكتر خدمة بتاخد قراية، فهي اللي محتاجة HPA.
- **بيدخله إيه:** `DATABASE_URL`، و `CPU_WORK`.
- **بيطلع منه إيه:** JSON.
- **مين بيستخدمه:** web، و nginx (`/api/search/`)، و hpa-demo.
- **بيعتمد على:** PostgreSQL.
- **بيشتغل إمتى:** طول ما الـ pod شغال.
- **لو اتشال:** مفيش منتجات، و web يبقى not ready.

**الكود** (`app/search/app.py`، السطور 41–46):

```python
def burn_cpu():   ◀ 1
    h = b"shop"
    for _ in range(CPU_WORK):   ◀ 3
        h = hashlib.sha256(h).digest()


```

**الشرح:**
- ◀ 1 (السطر 41): شغل CPU مقصود لكل طلب، عشان الـ HPA يبان في العرض.
- ◀ 3 (السطر 43): عدد الدورات (الافتراضي 2000) جاي من env.

## `app/payment/app.py` 
- **بيعمل إيه:** دفع وهمي: `/pay` و `/orders`.
- **ليه موجود:** عملية حساسة (فلوس + كتابة)، فلازم تبقى معزولة ومحمية.
- **بيدخله إيه:** `{product_id, quantity, card}`، و `ERROR_RATE`.
- **بيطلع منه إيه:** order JSON، و 402/404/409/500/503.
- **مين بيستخدمه:** web، و nginx (`/api/payment/`)، و الـ metric gate (traffic).
- **بيعتمد على:** PostgreSQL.
- **بيشتغل إمتى:** طول ما الـ pod شغال.
- **لو اتشال:** مفيش شراء.

**الكود** (`app/payment/app.py`، السطور 63–100):

```python
@app.post("/pay")
def pay():
    if ERROR_RATE and random.random() < ERROR_RATE:   ◀ 3
        FAILURES.labels("injected_error").inc()
        return jsonify(error="injected failure (ERROR_RATE)"), 500

    body = request.get_json(silent=True) or {}
    try:
        product_id = int(body.get("product_id", 0))
        quantity = max(1, int(body.get("quantity", 1)))
    except (TypeError, ValueError):
        FAILURES.labels("bad_request").inc()
        return jsonify(error="product_id and quantity must be numbers"), 400
    card = str(body.get("card", "4242424242424242"))

    if card.endswith("0000"):   ◀ 16
        FAILURES.labels("card_declined").inc()
        return jsonify(status="declined", reason="card declined"), 402

    try:
        conn = connect()
        try:
            with conn, conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:   ◀ 23
                cur.execute("SELECT price, stock FROM products WHERE id = %s FOR UPDATE", (product_id,))   ◀ 24
                row = cur.fetchone()
                if not row:
                    FAILURES.labels("unknown_product").inc()
                    return jsonify(error="unknown product"), 404
                if row["stock"] < quantity:   ◀ 29
                    FAILURES.labels("out_of_stock").inc()
                    return jsonify(error="out of stock"), 409
                amount = float(row["price"]) * quantity
                cur.execute("UPDATE products SET stock = stock - %s WHERE id = %s", (quantity, product_id))   ◀ 33
                cur.execute(
                    "INSERT INTO orders (product_id, quantity, amount) VALUES (%s, %s, %s) RETURNING id",   ◀ 35
                    (product_id, quantity, amount),
                )
                order_id = cur.fetchone()["id"]
```

**الشرح:**
- ◀ 3 (السطر 65): مفتاح العرض: نسبة من الطلبات ترجع 500 قصد (تجربة التنبيه).
- ◀ 16 (السطر 78): كارت الاختبار المرفوض: 402 Payment Required. ده مش 5xx.
- ◀ 23 (السطر 85): `with conn` = transaction: يا كله يتنفذ يا ولا حاجة.
- ◀ 24 (السطر 86): قفل على صف المنتج لحد آخر الـ transaction، عشان اتنين مايشتروش آخر قطعة في نفس اللحظة.
- ◀ 29 (السطر 91): المخزون مش كفاية: 409.
- ◀ 33 (السطر 95): ننقص المخزون.
- ◀ 35 (السطر 97): نكتب الطلب، و `RETURNING id` بيرجّع رقمه.

## `app/db/init.sql` 
- **بيعمل إيه:** الجداول (`products` و `orders`) و 12 منتج.
- **ليه موجود:** قاعدة البيانات تتعمل لوحدها أول مرة.
- **بيدخله إيه:** —
- **بيطلع منه إيه:** جداول وبيانات.
- **مين بيستخدمه:** Postgres entrypoint محليًا، و `db-init` Job على AWS.
- **بيشتغل إمتى:** أول مرة الـ volume يبقى فاضي.
- **لو اتشال:** قاعدة فاضية والخدمات تفشل.

**الكود** (`app/db/init.sql`، السطور 4–21):

```sql
CREATE TABLE IF NOT EXISTS products (   ◀ 1
    id          SERIAL PRIMARY KEY,
    name        TEXT          NOT NULL,
    description TEXT          NOT NULL,
    price       NUMERIC(10,2) NOT NULL,
    image       TEXT          NOT NULL,
    stock       INTEGER       NOT NULL DEFAULT 100
);

CREATE TABLE IF NOT EXISTS orders (
    id         SERIAL PRIMARY KEY,
    product_id INTEGER       NOT NULL REFERENCES products(id),   ◀ 12
    quantity   INTEGER       NOT NULL,
    amount     NUMERIC(10,2) NOT NULL,
    created_at TIMESTAMPTZ   NOT NULL DEFAULT now()
);

INSERT INTO products (name, description, price, image, stock)
```

**الشرح:**
- ◀ 1 (السطر 4): لو اتشغّل مرتين مايعملش مشكلة (idempotent).
- ◀ 12 (السطر 15): foreign key: كل order لازم يبقى لمنتج موجود.

## `app/web/Dockerfile` 
- **بيعمل إيه:** بناء image الواجهة على مرحلتين (search و payment نفس الشكل).
- **ليه موجود:** image صغيرة، و non-root، وفيها health check.
- **بيدخله إيه:** `requirements.txt`، و `app.py`، و `APP_VERSION`.
- **بيطلع منه إيه:** image.
- **مين بيستخدمه:** compose، و Jenkins Build.
- **بيشتغل إمتى:** `docker build`.
- **لو اتشال:** مفيش image.

**الكود** (`app/web/Dockerfile`، السطور 3–24):

```dockerfile
FROM python:3.12-slim AS builder   ◀ 1
WORKDIR /build
COPY requirements.txt .   ◀ 3
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt   ◀ 4

# ---- runtime stage: only the app + installed packages, non-root ----
FROM python:3.12-slim
ARG APP_VERSION=dev
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    APP_VERSION=${APP_VERSION}
RUN useradd --create-home --uid 10001 appuser
WORKDIR /app
COPY --from=builder /install /usr/local   ◀ 14
COPY app.py .
USER 10001   ◀ 16
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=3 \   ◀ 18
  CMD ["python", "-c", "import urllib.request; urllib.request.urlopen('http://localhost:8080/health', timeout=2)"]
# One worker + threads: prometheus_client keeps metrics per process, so one process keeps counters correct.
# Scale with more pods (HPA), not more workers.
CMD ["gunicorn", "--bind", "0.0.0.0:8080", "--workers", "1", "--threads", "8", "--access-logfile", "-", "app:app"]   ◀ 22
```

**الشرح:**
- ◀ 1 (السطر 3): المرحلة الأولى بتترمي بعد البناء.
- ◀ 3 (السطر 5): المكتبات قبل الكود: لو الكود بس اللي اتغيّر، طبقة الـ pip مش هتتعاد (cache).
- ◀ 4 (السطر 6): المكتبات بتتسطب في فولدر لوحده عشان ننقلها.
- ◀ 14 (السطر 16): ناخد المكتبات الجاهزة بس للمرحلة التانية.
- ◀ 16 (السطر 18): non-root.
- ◀ 18 (السطر 20): Docker و compose بيعرفوا منه إن الـ container healthy.
- ◀ 22 (السطر 24): worker واحد، عشان عدادات Prometheus جوه الـ process تبقى صح.

## `docker/docker-compose.yml` 
- **بيعمل إيه:** المتجر كله على جهاز واحد: db، و search، و payment، و web، و nginx.
- **ليه موجود:** تطوير سريع، ومرحلة Test في Jenkins.
- **بيدخله إيه:** `docker/.env` (`DB_PASSWORD`، و `TAG`، و `NGINX_PORT`).
- **بيطلع منه إيه:** 5 containers.
- **مين بيستخدمه:** Kareem/الفريق، و Jenkins Build/Test.
- **بيشتغل إمتى:** `docker compose up`.
- **لو اتشال:** مفيش اختبار سريع قبل Kubernetes.

**الكود** (`docker/docker-compose.yml`، السطور 7–66):

```yaml
x-db-url: &db-url "postgresql://postgres:${DB_PASSWORD:?set DB_PASSWORD in docker/.env}@db:5432/shop"   ◀ 1

services:
  db:
    build: { context: ../app/db }          # postgres:16-alpine + init.sql baked in
    image: ${REGISTRY:-local}/ecom-db:${TAG:-dev}
    environment:
      POSTGRES_DB: shop
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql/data   ◀ 11
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d shop"]   ◀ 13
      interval: 5s
      timeout: 3s
      retries: 20
    restart: unless-stopped

  search:
    build: { context: ../app/search }
    image: ${REGISTRY:-local}/ecom-search:${TAG:-dev}
    environment:
      DATABASE_URL: *db-url
    depends_on:
      db: { condition: service_healthy }   ◀ 25
    restart: unless-stopped

  payment:
    build: { context: ../app/payment }
    image: ${REGISTRY:-local}/ecom-payment:${TAG:-dev}
    environment:
      DATABASE_URL: *db-url
    depends_on:
      db: { condition: service_healthy }
    restart: unless-stopped

  web:
    build:
      context: ../app/web
      args: { APP_VERSION: "${TAG:-dev}" }
    image: ${REGISTRY:-local}/ecom-web:${TAG:-dev}
    environment:
      SEARCH_URL: http://search:8081
      PAYMENT_URL: http://payment:8082
    depends_on:
      search: { condition: service_healthy }
      payment: { condition: service_healthy }
    restart: unless-stopped

  # Part 2: the only service that publishes a port
  nginx:
    build: { context: ../nginx }           # nginx-unprivileged + default.conf baked in
    image: ${REGISTRY:-local}/ecom-nginx:${TAG:-dev}
    ports: ["${NGINX_PORT:-80}:8080"]   ◀ 54
    depends_on:
      web: { condition: service_healthy }
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:8080/healthz"]
      interval: 10s
      timeout: 3s
```

**الشرح:**
- ◀ 1 (السطر 7): لو الباسورد مش موجود، compose يرفض يشتغل.
- ◀ 11 (السطر 17): volume: البيانات بتفضل لو الـ container اتمسح.
- ◀ 13 (السطر 19): healthcheck قاعدة البيانات.
- ◀ 25 (السطر 31): الخدمة ماتبدأش غير لما اللي قبلها يبقى healthy.
- ◀ 54 (السطر 60): nginx بس اللي فاتح port للجهاز.

## `nginx/default.conf` 
- **بيعمل إيه:** إعداد البوّاب.
- **ليه موجود:** باب واحد، وتوزيع، وحماية الدفع.
- **بيدخله إيه:** طلبات HTTP.
- **بيطلع منه إيه:** توجيه، و 429، و logs.
- **مين بيستخدمه:** compose، و ConfigMap في Kubernetes (نسخة متطابقة).
- **بيشتغل إمتى:** طول ما nginx شغال.
- **لو اتشال:** الخدمات مش هتتوصل من بره.

**الكود** (`nginx/default.conf`، السطور 12–56):

```nginx
limit_req_zone $binary_remote_addr zone=payment_limit:10m rate=10r/s;   ◀ 1
limit_req_status 429;   ◀ 2

upstream web_up     { server web:8080;     keepalive 16; }   ◀ 4
upstream search_up  { server search:8081;  keepalive 16; }
upstream payment_up { server payment:8082; keepalive 16; }

server {
    listen 8080;
    server_name _;
    access_log /dev/stdout shop;

    gzip on;
    gzip_types text/plain text/css application/json application/javascript;

    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_set_header Host              $host;
    proxy_set_header X-Real-IP         $remote_addr;
    proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_connect_timeout 3s;
    proxy_send_timeout    15s;
    proxy_read_timeout    15s;
    proxy_next_upstream   error timeout http_502 http_503;   ◀ 25

    add_header X-Content-Type-Options nosniff always;
    add_header X-Frame-Options DENY always;

    # Liveness/health for Docker, Kubernetes probes and the AWS ALB target group
    location = /healthz { access_log off; default_type text/plain; return 200 "ok\n"; }   ◀ 31

    # Storefront
    location / { proxy_pass http://web_up; }

    # APIs: the trailing slash in proxy_pass strips the /api/<svc> prefix
    location /api/search/  { proxy_pass http://search_up/; }   ◀ 37
    location /api/payment/ {
        limit_req zone=payment_limit burst=20 nodelay;   ◀ 39
        proxy_pass http://payment_up/;
    }

    # Nginx connection metrics (scraped by nginx-prometheus-exporter); private networks only
    location = /nginx_status {
        stub_status;
```

**الشرح:**
- ◀ 1 (السطر 12): منطقة اسمها payment_limit: 10 طلبات في الثانية لكل IP.
- ◀ 2 (السطر 13): اللي يعدّي الحد ياخد 429.
- ◀ 4 (السطر 15): يعيد استخدام الاتصالات للخدمات بدل ما يفتح جديد كل مرة.
- ◀ 25 (السطر 36): لو pod رجّع 502/503 أو مارجّعش، يجرّب واحد تاني.
- ◀ 31 (السطر 42): للـ probes وللـ ALB health check.
- ◀ 37 (السطر 48): الـ `/` في آخر proxy_pass بتشيل `/api/search` قبل ما تبعت.
- ◀ 39 (السطر 50): يسمح بـ 20 طلب زيادة فورًا لو فيه قفزة قصيرة.

## `k8s/base/web.yaml` 
- **بيعمل إيه:** Deployment و Service الواجهة.
- **ليه موجود:** probes، و rolling update، و resources، و security.
- **بيدخله إيه:** image، و ConfigMaps، و Secret.
- **بيطلع منه إيه:** pods و Service.
- **مين بيستخدمه:** kustomize، و Jenkins Deploy.
- **بيشتغل إمتى:** `kubectl apply -k`.
- **لو اتشال:** مفيش واجهة في الـ cluster.

**الكود** (`k8s/base/web.yaml`، السطور 6–55):

```yaml
spec:
  # no `replicas:` - the HPA owns the replica count (an apply would otherwise reset it)   ◀ 2
  revisionHistoryLimit: 5            # old ReplicaSets kept = rollback targets (Part 6)   ◀ 3
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }   # never go below desired capacity   ◀ 6
  selector:
    matchLabels: { app: web }
  template:
    metadata:
      labels: { app: web }
    spec:
      securityContext:
        runAsNonRoot: true   ◀ 14
        runAsUser: 10001
      containers:
        - name: web
          image: ecom-web                 # real name/tag set by the overlay or by Jenkins
          ports:
            - { name: http, containerPort: 8080 }
          envFrom:
            - configMapRef: { name: app-config }
            - configMapRef: { name: shop-env, optional: true }
          env:
            - name: FAIL_READY
              value: "false"
          readinessProbe:   ◀ 27
            httpGet: { path: /ready, port: http }
            periodSeconds: 5
            timeoutSeconds: 3
            failureThreshold: 3
          livenessProbe:   ◀ 32
            httpGet: { path: /health, port: http }
            initialDelaySeconds: 10
            periodSeconds: 10
            timeoutSeconds: 3
          resources:
            requests: { cpu: 100m, memory: 128Mi }   # HPA % is measured against the request   ◀ 38
            limits:   { cpu: 500m, memory: 256Mi }
          securityContext:
            allowPrivilegeEscalation: false
            capabilities: { drop: [ALL] }   ◀ 42
---
apiVersion: v1
kind: Service
metadata:
  name: web
  labels: { app: web }
spec:
  selector: { app: web }
```

**الشرح:**
- ◀ 2 (السطر 7): الـ HPA هو اللي بيحدد العدد. لو كتبناه هنا، أي apply هيرجّعه.
- ◀ 3 (السطر 8): بنحتفظ بـ 5 نسخ قديمة للـ rollback.
- ◀ 6 (السطر 11): ممنوع ننزل تحت العدد المطلوب وقت التحديث، وده سر الـ zero downtime.
- ◀ 14 (السطر 19): Kubernetes يرفض يشغّله لو هو root.
- ◀ 27 (السطر 32): «جاهز تستقبل؟». لو فشلت، الـ pod يتشال من الـ Service.
- ◀ 32 (السطر 37): «عايش؟». لو فشلت، الـ container يتعاد تشغيله.
- ◀ 38 (السطر 43): الـ HPA بيحسب النسبة على الـ request ده (100m).
- ◀ 42 (السطر 47): شيل كل الـ Linux capabilities.

## `k8s/base/hpa.yaml` 
- **بيعمل إيه:** التوسع التلقائي لـ search و web.
- **ليه موجود:** الزحمة.
- **بيدخله إيه:** أرقام CPU من metrics-server.
- **بيطلع منه إيه:** عدد replicas.
- **مين بيستخدمه:** Kubernetes controller.
- **بيشتغل إمتى:** على طول (كل حوالي 15 ثانية).
- **لو اتشال:** عدد ثابت.

**الكود** (`k8s/base/hpa.yaml`، السطور 2–30):

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: search
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: search }
  minReplicas: 2   ◀ 7
  maxReplicas: 6   ◀ 8
  metrics:
    - type: Resource
      resource: { name: cpu, target: { type: Utilization, averageUtilization: 60 } }   ◀ 11
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 120   # default 300; shorter so the demo shows scale-in   ◀ 14
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: web
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: web }
  minReplicas: 2
  maxReplicas: 6
  metrics:
    - type: Resource
      resource: { name: cpu, target: { type: Utilization, averageUtilization: 60 } }
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 120
```

**الشرح:**
- ◀ 7 (السطر 8): مانقلّش عن 2، عشان الـ availability.
- ◀ 8 (السطر 9): 6 هنا. محليًا patch بيخليها 4.
- ◀ 11 (السطر 12): الهدف 60% من الـ request.
- ◀ 14 (السطر 15): استنى 120 ثانية هدوء قبل التقليل.

## `k8s/overlays/local/kustomization.yaml` 
- **بيعمل إيه:** فروق البيئة المحلية.
- **ليه موجود:** Postgres جوه الـ cluster، و HPA ماكس 4، و images محلية.
- **مين بيستخدمه:** `local-k8s-up.sh`، و Jenkins.
- **بيشتغل إمتى:** `kubectl apply -k k8s/overlays/local`.
- **لو اتشال:** مانقدرش نشغّل محليًا.

**الكود** (`k8s/overlays/local/kustomization.yaml`، السطور 1–19):

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: shop
resources:
  - ../../base   ◀ 5
  - postgres.yaml   ◀ 6
# Secret `db-credentials` is created by scripts/local-k8s-up.sh (from docker/.env), not here, so that   ◀ 7
# Jenkins re-deploys never change the password Postgres was initialised with. Same pattern as AWS,
# where Ansible creates it.
patches:
  - path: hpa-patch.yaml   ◀ 11
    target: { kind: HorizontalPodAutoscaler }
# Images built by docker compose and imported into k3d (scripts/local-k8s-up.sh).
# Jenkins overrides these with `kustomize edit set image` to the Docker Hub image of the commit.
images:
  - { name: ecom-web,     newName: local/ecom-web,     newTag: dev }   ◀ 16
  - { name: ecom-search,  newName: local/ecom-search,  newTag: dev }
  - { name: ecom-payment, newName: local/ecom-payment, newTag: dev }
  - { name: ecom-db,      newName: local/ecom-db,      newTag: dev }
```

**الشرح:**
- ◀ 5 (السطر 5): خد كل المشترك.
- ◀ 6 (السطر 6): زوّد Postgres StatefulSet.
- ◀ 7 (السطر 7): الـ Secret مش هنا: السكربت بيعمله من `.env`، عشان الـ redeploy مايغيّرش الباسورد.
- ◀ 11 (السطر 11): patch: الماكس 4.
- ◀ 16 (السطر 16): الـ tag المحلي ثابت (`dev`)، وده سبب الحاجة لـ `rollout restart`.

## `monitoring/alerts-shop.yaml` 
- **بيعمل إيه:** 4 قواعد تنبيه.
- **ليه موجود:** نعرف بالعطل.
- **مين بيستخدمه:** Prometheus Operator.
- **بيشتغل إمتى:** Prometheus بيقيّمها كل 15 ثانية.
- **لو اتشال:** مفيش تنبيهات.

**الكود** (`monitoring/alerts-shop.yaml`، السطور 10–18):

```yaml
        - alert: ShopHighErrorRate
          expr: |
            sum by (service) (rate(http_requests_total{status=~"5.."}[5m]))   ◀ 3
              / sum by (service) (rate(http_requests_total[5m])) > 0.05   ◀ 4
          for: 2m   ◀ 5
          labels: { severity: critical }
          annotations:
            summary: "{{ $labels.service }}: more than 5% of requests fail with 5xx"
            description: "5xx ratio is {{ $value | humanizePercentage }} over the last 5 minutes."
```

**الشرح:**
- ◀ 3 (السطر 12): بنحسب لكل خدمة لوحدها. أي status بيبدأ بـ 5.
- ◀ 4 (السطر 13): أكتر من 5%.
- ◀ 5 (السطر 14): لازم يفضل صح دقيقتين: الأول pending، وبعدين firing.

## `jenkins/Jenkinsfile` 
- **بيعمل إيه:** الـ pipeline السبع مراحل + الـ rollback.
- **ليه موجود:** أتمتة النشر.
- **بيدخله إيه:** commit، و credentials، و kubeconfig.
- **بيطلع منه إيه:** images، ونسخة منشورة، أو rollback.
- **مين بيستخدمه:** job `shop-pipeline`.
- **بيشتغل إمتى:** كل commit (pollSCM) أو Build Now.
- **لو اتشال:** النشر يبقى يدوي.

**الكود** (`jenkins/Jenkinsfile`، السطور 88–148):

```groovy
    stage('Deploy') {
      steps {
        dir("k8s/overlays/${env.TARGET}") {
          sh '''
            for s in $SERVICES; do kustomize edit set image "ecom-$s=$PULL_REGISTRY/ecom-$s:$TAG"; done   ◀ 5
            if [ "$TARGET" = "aws" ]; then kustomize edit set image "ecom-db=$PULL_REGISTRY/ecom-db:$TAG"; fi
            git --no-pager diff --stat . || true
          '''
        }
        sh '''
          kubectl version --request-timeout=10s >/dev/null
          if [ "$TARGET" = "aws" ]; then kubectl -n shop delete job db-init --ignore-not-found; fi
          kubectl apply -k "k8s/overlays/$TARGET"   ◀ 13
        '''
        script { env.DEPLOYED = 'true' }   ◀ 15
      }
    }

    stage('Verify') {
      steps {
        script {
          env.SHOP_URL = env.TARGET == 'aws' ? readFile("${env.JENKINS_HOME}/aws/shop_url").trim() : 'http://k3d-shop-serverlb'
        }
        sh '''
          # Rollback layer 1+2: a release whose pods never get Ready fails here (old pods keep serving)
          for d in $SERVICES nginx; do kubectl -n shop rollout status "deploy/$d" --timeout=150s; done   ◀ 26
          ./jenkins/scripts/smoke-test.sh "$SHOP_URL"   ◀ 27
        '''
        // Rollback layer 3: watch the 5xx ratio for 2 minutes while sending light payment traffic.
        // The declined test card (ends in 0000) creates no orders and returns 402, which is not a 5xx;
        // only real server errors move the ratio.
        sh '''
          ( end=$((SECONDS + 130)); while [ $SECONDS -lt $end ]; do
              curl -s -o /dev/null -m 5 -X POST -H 'Content-Type: application/json' \
                -d '{"product_id": 1, "card": "4000000000000000"}' "$SHOP_URL/api/payment/pay"   ◀ 35
              curl -s -o /dev/null -m 5 "$SHOP_URL/api/search/search?q=a"
              sleep 0.3
            done ) &
          ./jenkins/scripts/metric-gate.sh 120 0.05   ◀ 39
          wait
        '''
      }
    }
  }

  post {
    success { echo "Deployed ${env.GIT_SHA} to ${env.TARGET}: ${env.SHOP_URL}" }
    failure {
      script {
        if (env.DEPLOYED == 'true') {   ◀ 50
          echo 'Deploy or verification failed: rolling back to the previous revision (rollback layer 2/3)'
          sh './jenkins/scripts/rollback.sh'   ◀ 52
          sh './jenkins/scripts/smoke-test.sh "$SHOP_URL" || true'
        } else {
          echo 'Failed before deploying: nothing to roll back, the cluster was not touched'   ◀ 55
        }
      }
    }
    always  { sh 'docker logout >/dev/null 2>&1 || true' }
  }
}
```

**الشرح:**
- ◀ 5 (السطر 92): نحط الـ tag الجديد (SHA) في الـ overlay.
- ◀ 13 (السطر 100): التطبيق الفعلي على الـ cluster.
- ◀ 15 (السطر 102): من هنا بس الـ rollback يبقى له معنى.
- ◀ 26 (السطر 113): نستنى لحد 150 ثانية. لو الـ pods مابقتش Ready، المرحلة تفشل.
- ◀ 27 (السطر 114): فحص سريع عن طريق nginx.
- ◀ 35 (السطر 122): طلبات بكارت مرفوض (402، مش 5xx) عشان نشغّل payment من غير ما نعمل طلبات.
- ◀ 39 (السطر 126): 120 ثانية، والحد 5%.
- ◀ 50 (السطر 137): rollback بس لو كنا نشرنا فعلًا.
- ◀ 52 (السطر 139): `rollout undo` لكل خدمة.
- ◀ 55 (السطر 142): الفشل قبل الـ Deploy: الـ cluster ماتلمسش.

## `jenkins/scripts/metric-gate.sh` 
- **بيعمل إيه:** طبقة 3: يراقب نسبة الـ 5xx بعد النشر.
- **ليه موجود:** نسخة Ready بس بترجّع أخطاء.
- **مين بيستخدمه:** Verify.
- **بيشتغل إمتى:** 120 ثانية بعد كل نشر.
- **لو اتشال:** الـ rollback مش هيمسك الأخطاء دي.

**الكود** (`jenkins/scripts/metric-gate.sh`، السطور 6–26):

```bash
set -euo pipefail   ◀ 1
WAIT=${1:-120}
MAX=${2:-0.05}
SVC=monitoring-kube-prometheus-prometheus
if ! kubectl -n monitoring get svc "$SVC" >/dev/null 2>&1; then
  echo "SKIP metric gate: Prometheus not installed in this cluster"; exit 0   ◀ 6
fi
query='sum(rate(http_requests_total{namespace="shop",status=~"5.."}[1m])) / sum(rate(http_requests_total{namespace="shop"}[1m]))'   ◀ 8
enc=$(jq -rn --arg q "$query" '$q|@uri')
end=$((SECONDS + WAIT))
while [ $SECONDS -lt $end ]; do
  ratio=$(kubectl get --raw "/api/v1/namespaces/monitoring/services/${SVC}:9090/proxy/api/v1/query?query=${enc}" \   ◀ 12
          | jq -r '.data.result[0].value[1] // "0"')
  [ "$ratio" = "NaN" ] && ratio=0
  printf '%s  5xx ratio = %s (max %s)\n' "$(date +%T)" "$ratio" "$MAX"
  if awk -v r="$ratio" -v m="$MAX" 'BEGIN { exit !(r > m) }'; then
    echo "FAIL metric gate: 5xx ratio $ratio is above $MAX"; exit 1   ◀ 17
  fi
  sleep 15   ◀ 19
done
echo "PASS metric gate"
```

**الشرح:**
- ◀ 1 (السطر 6): أي أمر يفشل، السكربت يقف.
- ◀ 6 (السطر 11): لو Prometheus مش متسطب، يعدّي.
- ◀ 8 (السطر 13): نسبة الـ 5xx آخر دقيقة.
- ◀ 12 (السطر 17): يكلم Prometheus عن طريق Kubernetes API proxy، من غير port-forward.
- ◀ 17 (السطر 22): exit 1، فـ Verify يفشل، فيحصل rollback.
- ◀ 19 (السطر 24): كل 15 ثانية.

## `jenkins/scripts/rollback.sh` 
- **بيعمل إيه:** طبقة 2: `rollout undo` لكل خدمة.
- **ليه موجود:** رجوع أوتوماتيك.
- **مين بيستخدمه:** `post { failure }`.
- **بيشتغل إمتى:** لما الـ pipeline يفشل بعد الـ Deploy.
- **لو اتشال:** مفيش رجوع أوتوماتيك.

**الكود** (`jenkins/scripts/rollback.sh`، السطور 6–23):

```bash
SERVICES=${SERVICES:-web search payment}
rc=0
for s in $SERVICES; do
  revs=$(kubectl -n shop rollout history "deploy/$s" 2>/dev/null | awk 'NR>2 && $1 ~ /^[0-9]+$/ {print $1}' | wc -l)
  if [ "$revs" -lt 2 ]; then   ◀ 5
    echo "SKIP $s: no previous revision to return to"
    continue
  fi
  echo "ROLLBACK $s"
  kubectl -n shop rollout undo "deploy/$s"   ◀ 10
  if kubectl -n shop rollout status "deploy/$s" --timeout=150s; then   ◀ 11
    echo "OK $s is back on its previous revision"
  else
    echo "ERROR $s did not become ready after rollback"; rc=1
  fi
done
kubectl -n shop get deploy -o wide
exit $rc
```

**الشرح:**
- ◀ 5 (السطر 10): لو مفيش نسخة قبل كده (أول نشر)، يتخطى.
- ◀ 10 (السطر 15): يرجع لـ ReplicaSet اللي قبله.
- ◀ 11 (السطر 16): يستنى إنها تبقى Ready.

## `jenkins/casc/jobs.yaml` 
- **بيعمل إيه:** الـ 5 jobs ككود.
- **ليه موجود:** Jenkins يتعاد زي ما هو.
- **مين بيستخدمه:** JCasC وقت ما Jenkins يقوم.
- **بيشتغل إمتى:** مع تشغيل Jenkins.
- **لو اتشال:** لازم تعمل الـ jobs بإيدك.

## `terraform/envs/demo/versions.tf` 
- **بيعمل إيه:** إصدار Terraform والـ provider والـ backend.
- **ليه موجود:** الـ state في S3 مع القفل.
- **مين بيستخدمه:** terraform init.
- **بيشتغل إمتى:** init.
- **لو اتشال:** الـ state يبقى local وماينفعش يتشارك.

**الكود** (`terraform/envs/demo/versions.tf`، السطور 1–16):

```hcl
terraform {
  required_version = ">= 1.10"   ◀ 2
  required_providers {
    aws    = { source = "hashicorp/aws", version = ">= 5.70, < 6.0" }
    random = { source = "hashicorp/random", version = "~> 3.6" }
    local  = { source = "hashicorp/local", version = "~> 2.5" }
  }

  # Partial backend config: bucket/region come from `terraform init -backend-config=...`
  # (bucket = ecommerce-devops-tfstate-<account id>, created by terraform/bootstrap.sh).
  backend "s3" {   ◀ 11
    key          = "demo/terraform.tfstate"
    encrypt      = true
    use_lockfile = true # S3-native state locking, no DynamoDB table needed   ◀ 14
  }
}
```

**الشرح:**
- ◀ 2 (السطر 2): Terraform 1.10 أو أحدث (عشان use_lockfile).
- ◀ 11 (السطر 11): الـ state في S3.
- ◀ 14 (السطر 14): قفل جوه S3، فمش محتاجين DynamoDB.

## `terraform/envs/demo/main.tf` 
- **بيعمل إيه:** بيركّب الـ 5 modules ويكتب ملفات Ansible.
- **ليه موجود:** بيئة واحدة من قطع قابلة لإعادة الاستخدام.
- **مين بيستخدمه:** terraform plan/apply.
- **بيشتغل إمتى:** apply.
- **لو اتشال:** مفيش بنية.

**الكود** (`terraform/envs/demo/main.tf`، السطور 62–77):

```hcl
resource "local_file" "ansible_inventory" {   ◀ 1
  filename        = "${local.repo_root}/ansible/inventory/aws.ini"   ◀ 2
  file_permission = "0644"
  content = templatefile("${path.module}/templates/inventory.tftpl", {   ◀ 4
    server          = module.compute.server_public_ip
    agents          = module.compute.agent_public_ips
    ssh_user        = "ubuntu"
    ssh_private_key = var.private_key_path
  })
}

resource "local_file" "ansible_vars" {
  filename        = "${local.repo_root}/ansible/group_vars/all/tf.yml"
  file_permission = "0644"
  content = templatefile("${path.module}/templates/tf_vars.tftpl", {
    region          = var.region
```

**الشرح:**
- ◀ 1 (السطر 62): Terraform بيكتب ملف على الجهاز.
- ◀ 2 (السطر 63): الـ inventory اللي Ansible هيقراه.
- ◀ 4 (السطر 65): من القالب `inventory.tftpl`.

## `ansible/site.yml` 
- **بيعمل إيه:** الـ playbook: 4 plays.
- **ليه موجود:** يحوّل السيرفرات لـ cluster.
- **مين بيستخدمه:** infra-apply (مرحلة Ansible).
- **بيشتغل إمتى:** بعد terraform apply.
- **لو اتشال:** سيرفرات فاضية.

**الكود** (`ansible/site.yml`، السطور 3–24):

```yaml
- name: Base configuration of every node
  hosts: k3s   ◀ 2
  become: true   ◀ 3
  roles: [common]

- name: k3s server
  hosts: server   ◀ 7
  become: true
  roles: [k3s_server]

- name: k3s agents
  hosts: agents   ◀ 12
  become: true
  roles: [k3s_agent]

- name: Cluster platform (monitoring) and app configuration, via the Kubernetes API
  hosts: localhost
  connection: local   ◀ 18
  gather_facts: false
  environment:
    K8S_AUTH_KUBECONFIG: "{{ kubeconfig_out }}"   ◀ 21
  roles: [platform, app_config]
```

**الشرح:**
- ◀ 2 (السطر 4): كل السيرفرات.
- ◀ 3 (السطر 5): sudo.
- ◀ 7 (السطر 9): الـ control plane بس.
- ◀ 12 (السطر 14): الـ workers.
- ◀ 18 (السطر 20): الـ play الأخير بيشتغل من جهازك عن طريق Kubernetes API.
- ◀ 21 (السطر 23): الـ kubeconfig اللي k3s_server كتبه.

## `ansible/roles/k3s_server/tasks/main.yml` 
- **بيعمل إيه:** يسطّب k3s server ويطلّع الـ token والـ kubeconfig.
- **ليه موجود:** الـ control plane.
- **مين بيستخدمه:** play 2.
- **بيشتغل إمتى:** مرة لكل server.
- **لو اتشال:** مفيش cluster.

**الكود** (`ansible/roles/k3s_server/tasks/main.yml`، السطور 2–15):

```yaml
- name: Install k3s server (skipped when already installed = idempotent)
  ansible.builtin.shell: |
    set -o pipefail
    curl -sfL https://get.k3s.io | sh -s - server \
      --disable traefik \   ◀ 5
      --tls-san {{ ansible_host }} \   ◀ 6
      --write-kubeconfig-mode 644
  args:
    creates: /usr/local/bin/k3s   ◀ 9
    executable: /bin/bash
  environment:
    INSTALL_K3S_CHANNEL: "{{ k3s_channel }}"
    INSTALL_K3S_VERSION: "{{ k3s_version }}"

```

**الشرح:**
- ◀ 5 (السطر 6): عندنا Nginx بتاعنا.
- ◀ 6 (السطر 7): شهادة الـ API تقبل الـ IP العام (عشان Jenkins).
- ◀ 9 (السطر 10): لو الملف موجود، اتخطى. ده اللي بيخليها idempotent.

## `ansible/roles/app_config/tasks/main.yml` 
- **بيعمل إيه:** Service `db` ← RDS، و Secret، و ConfigMap.
- **ليه موجود:** التطبيق مايتغيرش على AWS.
- **مين بيستخدمه:** play 4.
- **بيشتغل إمتى:** بعد الـ cluster.
- **لو اتشال:** التطبيق مش هيلاقي قاعدة البيانات.

**الكود** (`ansible/roles/app_config/tasks/main.yml`، السطور 15–26):

```yaml
- name: Service `db` -> RDS endpoint (DNS CNAME), so the apps use the same host name as locally
  kubernetes.core.k8s:
    state: present
    definition:
      apiVersion: v1
      kind: Service
      metadata: { name: db, namespace: shop, labels: { app: db } }
      spec:
        type: ExternalName   ◀ 9
        externalName: "{{ rds_host }}"   ◀ 10
  when: rds_enabled | bool

```

**الشرح:**
- ◀ 9 (السطر 23): Service عبارة عن اسم (CNAME) بيشاور على عنوان خارجي.
- ◀ 10 (السطر 24): جاي من مخرجات Terraform.

## `scripts/local-k8s-up.sh` 
- **بيعمل إيه:** يعمل الـ cluster المحلي وينشر المتجر.
- **ليه موجود:** بيئة محلية بأمر واحد.
- **مين بيستخدمه:** الفريق قبل أي ديمو.
- **بيشتغل إمتى:** يدوي.
- **لو اتشال:** إعداد يدوي طويل.

## `scripts/rehearsal.sh` 
- **بيعمل إيه:** البروفة كاملة بجدول PASS/FAIL و log.
- **ليه موجود:** دليل قابل يتعاد.
- **مين بيستخدمه:** الفريق.
- **بيشتغل إمتى:** يدوي (حوالي 20–25 دقيقة).
- **لو اتشال:** تجربة يدوية مشتتة.

## `docs/PROGRESS.md` 
- **بيعمل إيه:** سجل كل جزء: اتعمل إيه، واتجرّب إزاي، والأدلة، والتعديلات عن الخطة.
- **ليه موجود:** مصدر الأدلة للمناقشة.
- **مين بيستخدمه:** الفريق واللجنة.
- **بيشتغل إمتى:** —
- **لو اتشال:** مفيش دليل على اللي اتجرّب.

---
[⬅ الفهرس](README.md) · الصفحة التفاعلية: [index.html#p03](index.html#p03)

# 11 · التشغيل والديمو

> إزاي تشغّل المشروع على جهاز العرض. كل أمر هنا من الريبو. والـ output المكتوب هو اللي ظهر فعلًا على لابتوب الفريق، والتاريخ مكتوب جنبه. ولو مكتوب «توضيحي» يبقى الشكل بيختلف من جهاز للتاني.

## المتطلبات
|  |  |
|---|---|
| نظام التشغيل | Windows 11 + WSL2 Ubuntu (اتجرّب على Ubuntu 26.04 «resolute») |
| Docker | Docker Desktop مع تفعيل WSL integration (docker 29.7.2، و compose 5.5.0) |
| الأدوات | kubectl 1.36.1، و k3d 5.9.0، و helm 3.22.1، و kustomize 5.8.3، و terraform 1.17.2، و ansible core 2.22.0، و aws-cli 2.42.2، و jq 1.8.1، و hey، و hadolint 2.15.1 (من `check-tools.sh` يوم 26 نوفمبر) |
| الذاكرة | حوالي 8GB فاضية لـ k3d (3 nodes) + المراقبة + Jenkins |
| الملفات السرية | `docker/.env` (`DB_PASSWORD`)، و `jenkins/.env` (credentials). الاتنين مش في Git |
| الـ ports | 8888 للمتجر، و 8090 لـ Jenkins، و 3000 لـ Grafana، و 9090 لـ Prometheus، و 5050 للـ registry، و 4566 للمحاكي. الـ 8080 مشغول ببرنامج تاني على اللابتوب |
| الإنترنت | محتاجه لأول سحب للـ images وللـ Terraform providers بس |

## التجهيز
1. مرة واحدة: `./scripts/install-tools.sh` (تسطيب idempotent) وبعده `./scripts/check-tools.sh`.
2. `cp docker/.env.example docker/.env` وغيّر `DB_PASSWORD`.
3. المراقبة مرة واحدة: `./monitoring/install.sh` (بيسطّب kube-prometheus-stack ويطبع باسورد Grafana).
4. قبل العرض: افتح المتجر على `127.0.0.1` مش `localhost` (حصلت مشكلة IPv6 مع المتصفح بعد ما قفلنا IPv6 في WSL).

## الأوامر خطوة بخطوة
### 1. تحديث الكود
```bash
cd ~/automated-e-commerce-deployment-platform
git checkout main && git pull
```
- **من فين:** جذر الريبو
- **كل جزء معناه:** `checkout main`: الـ branch الأساسي. `pull`: آخر نسخة من GitHub.
- **ليه:** تعرض النسخة المدموجة.
- **بيشغّل إيه:** —
- **النجاح شكله:** Already on 'main' أو Fast-forward.

**الـ output (اتجرّب · 4 ديسمبر):**
```text
Already on 'main'
Your branch is up to date with 'origin/main'.
```
- **لو حصلت مشكلة:** `Could not resolve hostname github.com`: مشكلة DNS في WSL. الحل `wsl --shutdown` وتفتح تاني. الكود الموجود يشتغل عادي من غير pull.

### 2. الـ cluster المحلي + نشر المتجر
```bash
./scripts/local-k8s-up.sh
```
- **من فين:** جذر الريبو
- **كل جزء معناه:** بيعمل registry، و cluster `shop` (server واحد و 2 agents، و Traefik مقفول، و 8888←80)، و compose build، و `k3d image import`، و Secret من `.env`، و `kubectl apply -k k8s/overlays/local`، و `rollout restart`.
- **ليه:** بيئة كاملة بأمر واحد، والـ restart موجود عشان الـ tag `:dev` ثابت.
- **بيشغّل إيه:** pods لـ web و search و payment و nginx و db.
- **النجاح شكله:** كل الـ rollouts نجحت، وفي الآخر `Shop: http://localhost:8888`.

**الـ output (اتجرّب · 4 ديسمبر (مختصر)):**
```text
==> Building images with docker compose (local/ecom-*:dev)
 ✔ Image local/ecom-web:dev     Built
==> Importing images into the cluster (no registry needed locally)
INFO[0086] Successfully imported 4 image(s) into 1 cluster(s)
==> Deploying
deployment.apps/web configured
horizontalpodautoscaler.autoscaling/web unchanged
deployment.apps/web restarted
deployment "search" successfully rolled out
deployment "payment" successfully rolled out
deployment "web" successfully rolled out
horizontalpodautoscaler.autoscaling/search   Deployment/search   cpu: 6%/60%   2   4   2
Shop:  http://localhost:8888
```
- **لو حصلت مشكلة:** `ImagePullBackOff`: الـ import فشل، شغّل السكربت تاني. وفيه pods `Terminating` لثواني، وده طبيعي.

### 3. Jenkins
```bash
./jenkins/run-jenkins.sh
```
- **من فين:** جذر الريبو
- **كل جزء معناه:** بيبني image بتاع Jenkins ويشغّله على 8090 مع Docker socket و JCasC.
- **ليه:** الـ pipeline.
- **بيشغّل إيه:** container اسمه jenkins.
- **النجاح شكله:** http://127.0.0.1:8090 بيفتح، وفيه 5 jobs.

**الـ output (توضيحي):**
```text
(الشكل بيختلف من جهاز للتاني)
```
- **لو حصلت مشكلة:** port مشغول، أو `.env` ناقص.

### 4. Preflight
```bash
./scripts/demo-preflight.sh
```
- **من فين:** جذر الريبو
- **كل جزء معناه:** فحص للقراية بس: الأدوات، والـ cluster، والـ pods، والـ HPA، والمراقبة، والمتجر، و Jenkins، والمحاكي، و git.
- **ليه:** تتأكد قبل العرض.
- **بيشغّل إيه:** —
- **النجاح شكله:** آخر سطر `READY`.

**الـ output (اتجرّب · 4 ديسمبر):**
```text
==> Tools
  OK    docker
  OK    kubectl
  OK    k3d
  OK    helm
  OK    terraform
  OK    ansible
  OK    hey
==> Local Kubernetes (k3d cluster 'shop')
  OK    k3d cluster shop exists
  OK    shop pods: 9, all Running and Ready
  OK    HPA present: search web
  OK    monitoring pods Ready
==> Storefront at http://localhost:8888
  OK    GET / -> 200
  OK    GET /api/search/search?q=a -> 200
  OK    GET /healthz -> 200
==> Jenkins
  OK    Jenkins answers on :8090
==> AWS side (optional)
  OK    AWS emulator answers on :4566
==> Repo
  OK    on main

READY
```
- **لو حصلت مشكلة:** NOT READY بعد النشر على طول: pods لسه بتقفل، استنى 30 ثانية وشغّله تاني. FIX GET / -> 403: الـ port غلط (8080 بدل 8888).

### 5. المتجر والـ checkout
```bash
# من المتصفح: http://127.0.0.1:8888
# أو اختبار API:
curl -s -X POST http://localhost:8888/checkout -H 'Content-Type: application/json' -d '{"method":"cod","items":[{"id":1,"qty":1},{"id":3,"qty":2}]}'
```
- **من فين:** أي مكان
- **كل جزء معناه:** `method`: طريقة الدفع. `items`: سطور السلة.
- **ليه:** تثبت إن السلة والدفع شغالين.
- **بيشغّل إيه:** orders في قاعدة البيانات.
- **النجاح شكله:** `paid` فيها سطرين، و `total`.

**الـ output (اتجرّب · 4 ديسمبر (البروفة)):**
```text
{"failed":[],"method":"cod","method_label":"cash on delivery","paid":[{"amount":79.9,"order_id":533,"product_id":1},{"amount":39.98,"order_id":534,"product_id":3}],"total":119.88}
{"failed":[{"product_id":1,"reason":"card declined","status":402}],"method":"card",...,"paid":[],"total":0}
```
- **لو حصلت مشكلة:** payment failures: `ERROR_RATE` لسه مفتوح. الحل `kubectl -n shop set env deploy/payment ERROR_RATE=0`.

### 6. الـ HPA
```bash
./scripts/hpa-demo.sh http://localhost:8888 120
```
- **من فين:** جذر الريبو
- **كل جزء معناه:** `hey -z 120s -c 60` على البحث، وبيراقب الـ replicas.
- **ليه:** يثبت الـ autoscaling.
- **بيشغّل إيه:** pods زيادة لـ search.
- **النجاح شكله:** replicas من 2 لـ 4.

**الـ output (اتجرّب · 4 ديسمبر):**
```text
14:41:37  search cpu=244% (target 60%) replicas=2
14:41:59  search cpu=247% (target 60%) replicas=4
14:43:54  search cpu=4% (target 60%) replicas=4
  Requests/sec: 28.7425
```
- **لو حصلت مشكلة:** cpu `<unknown>` في الأول: طبيعي لحد 30 ثانية. وفضل 4 بعد الحمل: دي نافذة الـ 120 ثانية.

### 7. النسخة البايظة والـ rollback
```bash
./scripts/rollback-demo.sh
```
- **من فين:** جذر الريبو
- **كل جزء معناه:** traffic لمدة 150 ثانية ← `FAIL_READY=true` ← الـ rollout يقف ← `rollout undo`.
- **ليه:** يثبت zero downtime.
- **بيشغّل إيه:** revision جديدة وبعدين undo.
- **النجاح شكله:** `[200]` بس.

**الـ output (اتجرّب · 4 ديسمبر):**
```text
==> Bad release: FAIL_READY=true (new pods never become Ready)
error: timed out waiting for the condition
==> Rollout stuck as expected; old pods still serve traffic:
web-5df857cd78-k4nc7   1/1     Running
web-68cfffd6d7-8gtjx   0/1     Running
==> Automatic-style rollback: kubectl rollout undo
deployment "web" successfully rolled out
Status code distribution:
  [200] 3802 responses
(only [200] responses = zero downtime)
```
- **لو حصلت مشكلة:** لو السكربت اتقطع: `kubectl -n shop set env deploy/web FAIL_READY=false`.

### 8. التنبيه
```bash
./monitoring/alert-demo.sh http://localhost:8888
```
- **من فين:** جذر الريبو
- **كل جزء معناه:** `ERROR_RATE=0.3` ← traffic ← يسأل عن حالة الـ alert ← في الآخر يرجّع `ERROR_RATE=0`.
- **ليه:** يثبت المراقبة.
- **بيشغّل إيه:** port-forward مؤقت لـ 9090 لو مش موجود.
- **النجاح شكله:** inactive ثم pending ثم firing.

**الـ output (اتجرّب · 4 ديسمبر):**
```text
==> Prometheus is not reachable on http://localhost:9090: starting a temporary port-forward
14:48:26  ShopHighErrorRate: inactive
14:49:07  ShopHighErrorRate: pending
14:51:07  ShopHighErrorRate: firing
```
- **لو حصلت مشكلة:** port 9090 مشغول: استخدم الموجود. وممنوع Ctrl+Z.

### 9. Terraform على المحاكي
```bash
./scripts/emulator-up.sh
./terraform/emulator.sh cycle
```
- **من فين:** جذر الريبو
- **كل جزء معناه:** المحاكي على 4566، و `cycle` = apply ← verify ← destroy.
- **ليه:** يثبت كود Terraform من غير AWS.
- **بيشغّل إيه:** موارد مؤقتة جوه المحاكي.
- **النجاح شكله:** آخره `Done (cycle)`.

**الـ output (اتجرّب · 4 ديسمبر):**
```text
Destroy complete! Resources: 47 destroyed.
  EC2 instances left: 0
==> Done (cycle)
```
- **لو حصلت مشكلة:** `terraform init` معلّق: مشكلة IPv6، والحل `sudo sysctl -w net.ipv6.conf.all.disable_ipv6=1`.

### 10. Grafana
```bash
./monitoring/port-forward.sh
kubectl -n monitoring get secret grafana-admin -o jsonpath='{.data.admin-password}' | base64 -d; echo
```
- **من فين:** جذر الريبو
- **كل جزء معناه:** port-forward لـ 3000 و 9090، والباسورد من الـ Secret.
- **ليه:** عرض اللوحات.
- **بيشغّل إيه:** port-forwards.
- **النجاح شكله:** http://127.0.0.1:3000، واليوزر admin.

**الـ output (توضيحي):**
```text
(الباسورد عشوائي، وماتعرضوش على الشاشة)
```
- **لو حصلت مشكلة:** —

## ترتيب الديمو
| الوقت | اعمل | هتشوف | قول |
|---|---|---|---|
| 0:00 | `demo-preflight.sh` | سطور OK وفي الآخر READY | «كل حاجة شغالة» |
| 0:30 | المتصفح: منتجين ← cash ← card + declined | العدد والإجمالي، ورقم الطلب، والرفض | «web بينادي payment لكل سطر، والصف بيتقفل، والكارت 0000 بيرجّع 402» |
| 1:30 | `hpa-demo.sh` | 2 ← 4 | «60% من 100m، والتقليل بعد 120 ثانية» |
| 2:30 | `rollback-demo.sh` | واقف ← undo ← [200] بس | «النسخة البايظة ماوصلتش لحد» |
| 3:30 | `alert-demo.sh` (ابدأه بدري في terminal تانية) + `/alerts` | pending ← firing | «بيستنى دقيقتين عشان مايعملش إنذار كاذب» |
| 4:30 | Jenkins Stage View + Grafana | 7 أخضر، والرسومات بتتحرك | «كل commit بيعدّي من هنا» |

## لو حاجة باظت
| العَرَض | السبب | تتأكد إزاي | الحل |
|---|---|---|---|
| المتصفح مش فاتح | localhost بيروح لـ IPv6 `::1` | `curl` من WSL بيرجّع 200 | استخدم `127.0.0.1:8888` |
| طلبات الدفع بتفشل | `ERROR_RATE` مفتوح | `kubectl -n shop get deploy payment -o jsonpath='{..env}'` | `kubectl -n shop set env deploy/payment ERROR_RATE=0` |
| web بحالة 0/1 | `FAIL_READY=true` | نفس الأمر على web | `kubectl -n shop set env deploy/web FAIL_READY=false` |
| المتجر بيعرض نسخة قديمة | الـ tag `:dev` ماتغيرش | عمر الـ pods | `kubectl -n shop rollout restart deploy/web deploy/search deploy/payment` |
| port 9090 مشغول | port-forward قديم | `ss -ltnp \| grep 9090` | استخدمه، أو `pkill -f "port-forward svc/monitoring-kube-prometheus-prometheus"` |
| `terraform init` معلّق | IPv6 في WSL | `curl -6 -sI -m 10 https://registry.terraform.io` | `sudo sysctl -w net.ipv6.conf.all.disable_ipv6=1` |
| `git pull` فشل | DNS في WSL | `getent hosts github.com` | `wsl --shutdown` |
| سكربت وقف بـ Ctrl+Z | — | `jobs` | `kill -9 %1` + أوامر الـ reset |
| الـ HPA فضل 4 | نافذة 120 ثانية | `kubectl -n shop get hpa -w` | طبيعي، اشرحه |
| pods بحالة Pending | الذاكرة مش كفاية | `kubectl describe pod` | اقفل برامج، أو restart لـ Docker Desktop |

## الخطة البديلة
- **مفيش إنترنت:** كل حاجة محلية شغالة لو الـ images موجودة. اتخطى `git pull` و Terraform.
- **خدمة مش بتقوم:** اعرض من تسجيل البروفة، واشرح بالشرائح 9 و 12.
- **قاعدة البيانات:** `kubectl -n shop describe pod db-0`، وماتمسحش الـ PVC لايف.
- **التطبيق وقع:** ده نفسه ديمو self-healing: `get pods -w`.
- **جهاز مختلف:** `install-tools.sh` ← `.env` ← `local-k8s-up.sh` ← `monitoring/install.sh` (حوالي 20–30 دقيقة). **ما اتجرّبش على جهاز تاني.**
- **كل حاجة فشلت:** شغّل تسجيل البروفة، واشرح على `rehearsal-*.log` (جدول PASS/FAIL).

---
[⬅ الفهرس](README.md) · الصفحة التفاعلية: [index.html#p11](index.html#p11)

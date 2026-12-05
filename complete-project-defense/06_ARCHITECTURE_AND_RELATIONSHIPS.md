# 06 · المعمارية والعلاقات

> النسخة التفاعلية (خريطة المترو، ورحلة الطلب، والمحاكيات) في index.html#p06. هنا نفس المحتوى مكتوب، ومعاه الرسومات.

## الصورة الكاملة
![context](12_visual_library/architecture/01_context.png)

![runtime](12_visual_library/architecture/02_runtime_components.png)

## كل محطة على الخريطة
### SHIP · الشحن
#### Git + PR  ·  اتجرّب
- **ده إيه:** المكان اللي فيه كل كود المشروع وتاريخه. كل جزء اتعمل في branch لوحده واتدمج بـ Pull Request.
- **بيحل أنهي مشكلة:** من غيره مانعرفش مين غيّر إيه، ومانقدرش نرجع لنسخة قديمة.
- **بيشتغل إزاي:** branch لكل جزء، PR، دمج squash. Jenkins بيبص على الريبو كل دقيقتين.
- **فين:** `README.md`، `docs/PROGRESS.md`
- **نعرف منين إنه شغال:** أكتر من 35 PR متدمجين على GitHub، و release v1.0.0.
- **لو اللجنة سألت:** «إزاي بتربطوا pod شغال بالكود؟» → الـ image tag هو الـ git SHA، فبنعرف الـ commit بالظبط.

#### Jenkins  ·  اتجرّب
- **ده إيه:** سيرفر أتمتة بيشغّل الـ pipeline: 7 مراحل من الـ commit لحد نسخة متحقق منها.
- **بيحل أنهي مشكلة:** النشر باليد بطيء وكل مرة بيتعمل بشكل مختلف.
- **بيشتغل إزاي:** Checkout → Lint → Build → Test → Push → Deploy → Verify. لو فشل بعد الـ Deploy بيعمل rollback.
- **فين:** `jenkins/Jenkinsfile`، `jenkins/casc/jobs.yaml`
- **نعرف منين إنه شغال:** builds #1 و #2 كل المراحل خضرا يوم 26 نوفمبر. (شغّلوه تاني النهارده.)
- **لو اللجنة سألت:** «إيه اللي بيحصل لو Lint فشل؟» → الـ pipeline يقف والـ cluster ماتلمسش، لأن DEPLOYED لسه false.

#### Registry  ·  اتجرّب
- **ده إيه:** مخزن الـ images. حاليًا registry محلي على اللابتوب (localhost:5050)، و Docker Hub لما نحط الـ credential.
- **بيحل أنهي مشكلة:** الـ cluster محتاج يجيب الـ image من مكان.
- **بيشتغل إزاي:** مرحلة Push بترفع ecom-*:<sha>، والـ cluster بيسحبها.
- **فين:** `jenkins/Jenkinsfile`
- **نعرف منين إنه شغال:** اتجرّب محليًا. Docker Hub لسه ما اتحطش له credential.
- **لو اللجنة سألت:** «ليه AWS محتاج Docker Hub؟» → سيرفرات AWS ماتقدرش توصل للـ registry اللي على اللابتوب.

#### kubectl apply -k  ·  اتجرّب
- **ده إيه:** الخطوة اللي بتطبّق ملفات Kubernetes (عن طريق Kustomize overlay) على الـ cluster.
- **بيحل أنهي مشكلة:** محتاجين نفس الملفات تشتغل محليًا وعلى AWS بفروق صغيرة.
- **بيشتغل إزاي:** kustomize edit set image بيحط الـ tag الجديد، وبعدين apply على overlays/local أو overlays/aws.
- **فين:** `k8s/overlays/local`، `k8s/overlays/aws`
- **نعرف منين إنه شغال:** كل نشر محلي.
- **لو اللجنة سألت:** «إيه الفرق بين الـ overlays؟» → local فيه Postgres و HPA ماكس 4؛ aws فيه db-init Job و images من Docker Hub.

### RUN · التشغيل
#### Users  ·  اتجرّب
- **ده إيه:** المتصفح. محليًا بيفتح http://127.0.0.1:8888.
- **بيشتغل إزاي:** port 8888 على الجهاز ← k3d LoadBalancer port 80 ← nginx.
- **فين:** `scripts/local-k8s-up.sh`
- **نعرف منين إنه شغال:** المتجر اشتغل وأكدتوه يوم 4 ديسمبر.
- **لو اللجنة سألت:** «ليه 8888 مش 8080؟» → 8080 كان مستخدم من برنامج تاني على اللابتوب.

#### Nginx  ·  اتجرّب
- **ده إيه:** البوّاب الوحيد (reverse proxy). نسختين.
- **بيحل أنهي مشكلة:** مش عايزين كل خدمة مكشوفة للعالم، ومحتاجين حماية للدفع.
- **بيشتغل إزاي:** / ← web، /api/search/ ← search، /api/payment/ ← payment مع limit 10/ث و burst 20 وبعدها 429. بيعيد المحاولة لو الخدمة رجعت 502/503.
- **فين:** `nginx/default.conf`، `k8s/base/nginx.yaml`
- **نعرف منين إنه شغال:** nginx-demo.sh بيوري الـ 429.
- **لو اللجنة سألت:** «ليه مش Ingress controller؟» → ingress-nginx اتقفل مارس 2026، ونفس الـ config شغال في compose و Kubernetes.

#### web  ·  اتجرّب
- **ده إيه:** الواجهة (Flask): الصفحة، السلة، والـ checkout.
- **بيشتغل إزاي:** بيجيب المنتجات من search، وفي الـ checkout بينادي payment مرة لكل سطر. السلة في المتصفح (localStorage).
- **فين:** `app/web/app.py`
- **نعرف منين إنه شغال:** smoke test + البروفة: طلب COD اتدفع بـ 119.88.
- **لو اللجنة سألت:** «ليه web يبقى not ready لو search واقع؟» → الـ readiness بتاعه بيسأل search، فمش هيستقبل زباين وهو مش قادر يعرض منتجات.

#### search  ·  اتجرّب
- **ده إيه:** كتالوج المنتجات والبحث.
- **بيشتغل إزاي:** SELECT من جدول products. بيحرق CPU قصد (CPU_WORK) عشان الـ HPA يبان في العرض.
- **فين:** `app/search/app.py`
- **نعرف منين إنه شغال:** اتكبّر من 2 لـ 4 pods في البروفة.
- **لو اللجنة سألت:** «مش ده غش؟» → محاكاة لشغل حقيقي في الديمو؛ في الحقيقة نكبّر على عدد الطلبات أو الـ latency.

#### payment  ·  اتجرّب
- **ده إيه:** دفع وهمي بيسجّل الطلبات.
- **بيحل أنهي مشكلة:** محتاجين ما نبيعش أكتر من المخزون.
- **بيشتغل إزاي:** SELECT … FOR UPDATE (قفل على الصف)، لو المخزون مش كفاية 409، الكارت اللي آخره 0000 ← 402، وبعدين UPDATE + INSERT في نفس الـ transaction.
- **فين:** `app/payment/app.py`
- **نعرف منين إنه شغال:** الكارت المرفوض رجع 402 في البروفة.
- **لو اللجنة سألت:** «طريقة الدفع بتتحفظ؟» → لأ، مفيش عمود ليها. دي label للعرض.

#### PostgreSQL  ·  اتجرّب
- **ده إيه:** قاعدة البيانات: جدولين products و orders.
- **بيشتغل إزاي:** محليًا StatefulSet بمساحة 1Gi؛ على AWS هتبقى RDS. init.sql بيعمل الجداول و12 منتج ولو اتشغّل مرتين مابيكررش.
- **فين:** `app/db/init.sql`، `k8s/overlays/local/postgres.yaml`
- **نعرف منين إنه شغال:** محليًا شغالة.
- **لو اللجنة سألت:** «إيه أول حاجة هتقع لو المستخدمين زادوا 10 أضعاف؟» → قاعدة البيانات: نسخة واحدة واتصال جديد مع كل طلب.

#### HPA  ·  اتجرّب
- **ده إيه:** بيزوّد ويقلّل عدد pods لـ web و search حسب الـ CPU.
- **بيحل أنهي مشكلة:** الزحمة بتيجي فجأة، والسيرفرات الثابتة يا إما كتير ع الفاضي يا إما قليلة.
- **بيشتغل إزاي:** الهدف 60% من الـ request (100m). من 2 لـ 6 (4 محليًا). التقليل بعد 120 ثانية استقرار.
- **فين:** `k8s/base/hpa.yaml`
- **نعرف منين إنه شغال:** 2 ← 4 الساعة 14:41:59 في البروفة.
- **لو اللجنة سألت:** «احسبها» → ceil(2 × 249 ÷ 60) = 9، والسقف 4، يبقى 4.

### OBSERVE · المراقبة
#### /metrics  ·  اتجرّب
- **ده إيه:** كل خدمة بتطلّع أرقامها: عدد الطلبات بكل status و الـ latency.
- **بيحل أنهي مشكلة:** من غير أرقام مانعرفش فيه مشكلة غير لما الزباين يشتكوا.
- **بيشتغل إزاي:** prometheus_client في كل app.py، و nginx عنده exporter جنبه.
- **فين:** `monitoring/servicemonitor-shop.yaml`
- **نعرف منين إنه شغال:** كل الـ targets UP في Prometheus.
- **لو اللجنة سألت:** «إزاي Prometheus عرف يقرأ مين؟» → ServiceMonitor بيختار الـ Services بالـ label.

#### Prometheus  ·  اتجرّب
- **ده إيه:** بيجمع الأرقام كل 15 ثانية ويحفظها يومين ويقيّم قواعد التنبيه.
- **بيشتغل إزاي:** بيتسطب بـ Helm (kube-prometheus-stack).
- **فين:** `monitoring/values.yaml`، `monitoring/install.sh`
- **نعرف منين إنه شغال:** شغال محليًا.
- **لو اللجنة سألت:** «الـ metric gate بيكلم Prometheus إزاي؟» → عن طريق Kubernetes API proxy، من غير port-forward.

#### 4 Alerts  ·  اتجرّب
- **ده إيه:** قواعد تنبيه: نسبة 5xx، pod بيعيد تشغيل نفسه، target واقع، HPA في الماكس.
- **بيشتغل إزاي:** الشرط لازم يفضل صح مدة معينة (for: 2m) قبل ما يبقى firing.
- **فين:** `monitoring/alerts-shop.yaml`
- **نعرف منين إنه شغال:** inactive ← pending 14:49:07 ← firing 14:51:07.
- **لو اللجنة سألت:** «مين بيوصله التنبيه؟» → محدش أوتوماتيك لسه؛ مفيش receiver متظبط. بيبان في الواجهة بس.

#### Grafana  ·  اتجرّب
- **ده إيه:** شاشات الرسومات: Golden Signals و Scaling.
- **بيشتغل إزاي:** اللوحات مولّدة بكود Python ومتحمّلة أوتوماتيك.
- **فين:** `monitoring/dashboards/generate.py`
- **نعرف منين إنه شغال:** اللوحتين ظاهرين.
- **لو اللجنة سألت:** «إيه الـ golden signals؟» → latency، traffic، errors، saturation.

### PROVISION · البنية
#### Terraform  ·  على المحاكي
- **ده إيه:** بيوصف بنية AWS ككود: شبكة، سيرفرات، قاعدة بيانات، تخزين، load balancer.
- **بيحل أنهي مشكلة:** السيرفرات المتظبطة باليد مختلفة عن بعض وماتتعادش.
- **بيشتغل إزاي:** 5 modules، الـ state في S3 مع use_lockfile، ومحاكي محلي MiniStack للتجربة.
- **فين:** `terraform/envs/demo/main.tf`، `terraform/modules/`
- **نعرف منين إنه شغال:** على المحاكي: 47 مورد اتعملوا واتمسحوا. AWS الحقيقي لسه.
- **لو اللجنة سألت:** «المحاكي بيثبت إيه؟» → الكود والمتغيرات والـ state والـ outputs؛ مش بيثبت الشبكة الحقيقية ولا الصلاحيات.

#### Ansible  ·  فحص ثابت بس
- **ده إيه:** بيدخل السيرفرات بـ SSH ويجهّزها: k3s والمراقبة وربط التطبيق بـ RDS.
- **بيحل أنهي مشكلة:** Terraform بيعمل سيرفرات فاضية.
- **بيشتغل إزاي:** 4 plays و 5 roles. agentless ومكتوب بحيث يبقى idempotent.
- **فين:** `ansible/site.yml`، `ansible/roles/`
- **نعرف منين إنه شغال:** فحص ثابت بس (syntax-check، list-tasks).
- **لو اللجنة سألت:** «ليه مش Terraform يعمل كله؟» → فصل مسؤوليات: Terraform للموجود، Ansible للي شغال جواه، ويتعاد تشغيله بأمان.

#### k3s on EC2 + RDS  ·  على المحاكي
- **ده إيه:** الشكل المستهدف على AWS: ALB ← NodePort 30080 ← nginx، و RDS في subnets خاصة.
- **بيشتغل إزاي:** Service اسمها db من نوع ExternalName بتشاور على RDS، فالتطبيق مايتغيرش.
- **فين:** `terraform/modules/loadbalancer`، `ansible/roles/app_config`
- **نعرف منين إنه شغال:** متصمم ومتجرّب على المحاكي بس.
- **لو اللجنة سألت:** «ليه مفيش NAT؟» → توفير. الـ nodes في public subnets.

## رحلة طلب واحد
1. المتصفح ← `127.0.0.1:8888` ← k3d LoadBalancer (80) ← Service `nginx` ← pod nginx (8080).
2. `location /` ← `web:8080`. و `/api/search/` ← `search:8081`. و `/api/payment/` ← `payment:8082` مع `limit_req` (10r/s، و burst 20، وبعدها 429).
3. web بيطلب `GET http://search:8081/products`، و search بيعمل `SELECT` من PostgreSQL.
4. في الـ checkout، web بينادي `POST http://payment:8082/pay` مرة لكل سطر، **مباشرة**، يعني مش عن طريق nginx. وده معناه إن الـ rate limit مابيحميش الـ checkout الداخلي.
5. payment: `SELECT … FOR UPDATE` ← يشيك المخزون ← `UPDATE` ← `INSERT` في نفس الـ transaction.

![checkout](12_visual_library/data_flows/08_checkout_sequence.png)

## الـ pipeline والـ rollback
![pipeline](12_visual_library/workflows/04_cicd_pipeline.png)

![rollback](12_visual_library/workflows/05_rollback_layers.png)

## البنية (AWS، متصممة ومتجرّبة على المحاكي بس)
![aws](12_visual_library/architecture/03_aws_target.png)

![infra](12_visual_library/workflows/06_infra_flow.png)

## مين بيسلّم لمين
![team](12_visual_library/team/11_team_handoffs.png)


الهدف إن محدش يتوه لما الكلام ينتقل من جزء لجزء. اقرا الصف بتاعك والصفين اللي جنبك.

| من | بيسلّم إيه | لمين | لو اتسألت عنه وهو مش جزءك، قول |
|---|---|---|---|
| Docker | Dockerfiles ← images | CI/CD (Build و Push) | «مرحلة Build بتشغّل `docker compose build`، والـ tag هو git SHA» |
| CI/CD | `kubectl apply -k` بالـ tag الجديد | Kubernetes | «Deploy بيغيّر الـ image في الـ overlay ويعمل apply، و Verify بيستنى الـ rollout» |
| Kubernetes | readiness + `rollout undo` | CI/CD (الـ rollback) | «الـ readiness هي اللي بتمنع النسخة البايظة توصل للمستخدم» |
| المراقبة | نسبة الـ 5xx | CI/CD (الـ metric gate) | «Verify بيسأل Prometheus لمدة دقيقتين، ولو الأخطاء أكتر من 5% بيرجّع» |
| Nginx | الباب و `/healthz` | Kubernetes Service، والـ ALB | «الـ ALB بيكلم nginx على NodePort 30080» |
| Terraform | inventory + tf vars | Ansible | «Terraform بيكتب عناوين السيرفرات في ملف inventory» |
| Ansible | k3s cluster + kubeconfig + Service `db` | Kubernetes و CI/CD | «Ansible بيسطّب k3s ويعمل Service `db` بتشاور على RDS» |

## بيكمّلوا بعض ولا بدايل؟
| الاتنين | العلاقة | جملة واحدة |
|---|---|---|
| Docker + Kubernetes | بيكمّلوا بعض | Docker بيعمل العلبة، و Kubernetes بيشغّل علب كتير |
| Compose ↔ Kubernetes | متداخلين | الاتنين بيشغّلوا containers. Compose للاختبار، و Kubernetes للتشغيل |
| Terraform ↔ Ansible | متداخلين، وأدوارهم مختلفة | Terraform للموجود، و Ansible للي شغال جواه |
| Jenkins ↔ GitHub Actions | بدايل | Jenkins اختيار الكورس، وشغال جنب الـ cluster |
| Jenkins + Prometheus | بيتكاملوا | الـ metric gate |
| Nginx ↔ Ingress controller | بدايل | ingress-nginx اتقفل |
| Helm ↔ Kustomize | متداخلين | Helm للمراقبة، و Kustomize لملفاتنا |

## «فين بالظبط؟» (لأي حد في الفريق)
| الحاجة | الملف |
|---|---|
| zero downtime | `k8s/base/web.yaml`: `maxUnavailable: 0` + readinessProbe |
| الـ HPA | `k8s/base/hpa.yaml` + `k8s/overlays/local/hpa-patch.yaml` |
| الـ rate limit | `nginx/default.conf` |
| المراحل السبعة | `jenkins/Jenkinsfile` |
| الـ rollback الأوتوماتيك | `jenkins/Jenkinsfile` (post) + `jenkins/scripts/rollback.sh` |
| الـ metric gate | `jenkins/scripts/metric-gate.sh` |
| التنبيهات | `monitoring/alerts-shop.yaml` |
| الـ state والقفل | `terraform/envs/demo/versions.tf` |
| الـ inventory | `terraform/envs/demo/main.tf` (`local_file`) + `templates/inventory.tftpl` |
| ربط RDS | `ansible/roles/app_config/tasks/main.yml` |
| منع البيع الزيادة | `app/payment/app.py` (`FOR UPDATE`) |


---
[⬅ الفهرس](README.md) · الصفحة التفاعلية: [index.html#p06](index.html#p06)

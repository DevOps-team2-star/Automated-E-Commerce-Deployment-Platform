# دليل عضو B: المراقبة و Terraform/AWS ([اكتب الاسم])

**دورك في العرض:** المراقبة (شريحة 10)، و Terraform (13)، والحدود (17). موضوعاتك هي «العين» و«السحابة».

## الجزء 1: المراقبة (✔)

**المصطلح:** Metric / Scrape
**Definition:** A metric is a numeric time series; Prometheus scrapes (pulls) metrics from HTTP `/metrics` endpoints at an interval.
**يعني إيه؟** كل خدمة بتعلّق «عداد» على `/metrics`، و Prometheus بيعدّي يقراه كل 15 ثانية.
**موجود فين؟** في كل `app.py`: `http_requests_total{service,endpoint,status}` و `http_request_duration_seconds`. و payment كمان فيها `shop_orders_total` و `shop_payment_failures_total{reason}`.

**التسطيب:** `monitoring/install.sh` بيسطّب `kube-prometheus-stack` بـ Helm (فيه Prometheus، و Alertmanager، و Grafana، و kube-state-metrics، و node-exporter)، وبيعمل باسورد عشوائي لـ Grafana في Secret اسمه `grafana-admin`.
**مين يتقري؟** `servicemonitor-shop.yaml`: ServiceMonitor بيختار الـ Services بالـ label.
**الاحتفاظ:** يومين، والـ scrape كل 15 ثانية (`values.yaml`).

**المصطلح:** Alert rule (pending / firing)
```yaml
- alert: ShopHighErrorRate
  expr: sum by (service) (rate(http_requests_total{status=~"5.."}[5m]))
          / sum by (service) (rate(http_requests_total[5m])) > 0.05
  for: 2m
```
- `rate(x[5m])`: متوسط الزيادة في الثانية آخر 5 دقايق.
- القسمة: نسبة الأخطاء.
- `for: 2m`: الشرط لازم يفضل صح دقيقتين. الأول الحالة بتبقى **pending**، وبعدين **firing**.
- **الدليل:** pending الساعة 14:49:07، و firing الساعة 14:51:07 (البروفة يوم 4 ديسمبر).
- التنبيهات التانية: `ShopPodCrashLooping` (أكتر من 2 restart في 10 دقايق)، و `ShopTargetDown` (`up == 0` لمدة دقيقتين)، و `ShopHPAMaxedOut` (الـ HPA على الماكس لمدة 5 دقايق).

**العلاقة بـ CI/CD:** الـ metric gate في Jenkins بيستخدم نفس العداد، بس نافذته دقيقة واحدة، وبيقيس كل الخدمات مع بعض، وكل 15 ثانية لمدة 120 ثانية.

**الحدود:** مفيش receiver (التنبيه بيبان في الواجهة بس)، ومفيش central logging (stdout بس)، والاحتفاظ يومين.

## الجزء 2: Terraform و AWS (◐ على المحاكي)

### الشرح قدام اللجنة (حوالي 1:45)
1. **المشكلة:** «السيرفرات اللي بتتعمل بالإيد مختلفة، ومابتتعادش، وبتتنسي وبتتحاسب. عشان كده Terraform: plan، وبعدين apply، وبعدين destroy.»
2. **الرسمة من الشمال لليمين:** «ALB :80 ← NodePort 30080 ← Nginx. السيرفرات: k3s server من نوع t3.medium، و agents من صفر لتلاتة من نوع t3.small. و RDS في private subnets ومتشفّرة، ومابتقبلش اتصال غير من السيرفرات. وفيه S3 للصور.»
3. **الحماية:** «الـ state في S3 متشفّر ومتنسخ وعليه `use_lockfile`، وفي bootstrap منفصل مابيتمسحش. SSH ماينفعش يتفتح للعالم، والـ agents ماكس 3، وكل حاجة tagged، والـ destroy مابيقفش.»
4. **الصراحة:** «47 مورد اتعملوا واتمسحوا على MiniStack. ده بيثبت الكود والـ state والـ outputs. مابيثبتش الشبكة الحقيقية ولا IAM ولا إن السيرفرات بتقوم.»
5. **التسليم:** «Terraform بيسلّم سيرفرات فاضية، وبيكتب ملف فيه عناوينها. Ansible بيكمّل، و Kareem هيشرحه.»

### الملفات
| الملف | فيه إيه |
|---|---|
| `terraform/envs/demo/versions.tf` | Terraform ≥ 1.10، و AWS provider من 5.70 لحد أقل من 6، و backend S3 بـ `use_lockfile = true` و `encrypt = true`، و endpoints للمحاكي |
| `terraform/envs/demo/variables.tf` | validations: `admin_cidr` ≠ `0.0.0.0/0`، و `agent_count` من 0 لـ 3، والـ project name، والباسورد |
| `terraform/envs/demo/main.tf` | بيركّب الـ 5 modules، و `count` لـ RDS والـ ALB، و `local_file` للـ inventory |
| `terraform/modules/network` | VPC، و IGW، و 2 public + 2 private subnets، ومن غير NAT |
| `terraform/modules/compute` | key pair، و security group، و server + agents، و Ubuntu 24.04 |
| `terraform/modules/database` | RDS PostgreSQL من نوع db.t4g.micro، و gp3 20GB، ومتشفّرة، وخاصة، و backup يوم، و `skip_final_snapshot` |
| `terraform/modules/storage` | S3 للصور (public-read)، و `force_destroy` |
| `terraform/modules/loadbalancer` | ALB، و target group على 30080، و health check `/healthz`، و listener على 80 |
| `terraform/bootstrap/` | الـ state bucket: versioning، و encryption، و public access block |
| `terraform/emulator.sh` | init/apply/destroy/cycle على المحاكي (`:4566`) |

### المصطلحات
- **State:** The record of resources Terraform manages. بيقارن بيه الكود بالواقع عشان يعرف الـ plan.
- **Lock:** Prevents two concurrent applies. `use_lockfile`: ملف قفل جوه S3 نفسه، من Terraform 1.10.
- **Drift:** حد غيّر حاجة من الـ console، والـ plan الجاي هيبيّنها ويقترح يرجّعها.
- **count مقابل for_each:** `count` نسخ بالرقم (الـ agents، وتشغيل/إيقاف RDS)، و `for_each` بالاسم.

### أسئلة
| السؤال | الرد |
|---|---|
| ليه مفيش NAT؟ | توفير، لأنه بيتحاسب بالساعة. السيرفرات في public subnets، و SSH من IP واحد |
| ليه مش EKS؟ | EKS بيتحاسب على الـ control plane وأعقد. العيب إننا بنشغّل الـ control plane بنفسنا |
| HTTPS؟ | **مش متعمول.** الحل ACM و listener على 443 |
| التكلفة؟ | أجهزة صغيرة، ومفيش NAT/EKS، و tags، و `infra-destroy` كل ليلة 23:00 |
| ليه ماجربتوش على AWS حقيقي؟ | التكلفة والمخاطرة. اختبرنا المنطق ببلاش الأول |

## الجزء 3: الحدود (شريحة 17)
اتكلم كأنك مهندس: «كل اختيار وليه تمن». الستة اللي ناقصين: AWS حقيقي، و unit tests، و HTTPS، وإرسال التنبيهات، و central logging، و connection pooling. **ماتعتذرش.**


---
[⬅ الأدلة](README.md) · [index.html#p09](../index.html#p09)

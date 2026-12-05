# دليل باقي المواضيع: Nginx والمراقبة و Terraform/AWS

المواضيع دي لسه ماتوزّعتش على حد. اللي هياخد موضوع منهم يكتب اسمه هنا وفي `14_TEAM_OWNERSHIP_MATRIX.md`. التفاصيل الأعمق بالإنجليزي في `08_INDIVIDUAL_DEEP_DIVE_PACKS/COMPONENT_02`، و `04`، و `07`.

## Nginx (العضو: [اكتب الاسم]) ✔

**الفكرة:** reverse proxy يعني بوّاب واقف قدام المبنى. كل زائر بيدخل عنده، وهو اللي يودّيه للمكتب الصح. وبكده الخدمات الداخلية مش مكشوفة للعالم.

**في مشروعنا (`nginx/default.conf`):**
```nginx
limit_req_zone $binary_remote_addr zone=payment_limit:10m rate=10r/s;   # 10 طلبات/ث لكل IP
limit_req_status 429;
upstream web_up { server web:8080; keepalive 16; }                       # يعيد استخدام الاتصالات
proxy_next_upstream error timeout http_502 http_503;                     # يجرّب pod تاني
location /              { proxy_pass http://web_up; }
location /api/search/   { proxy_pass http://search_up/; }                 # الـ / في الآخر بتشيل /api/search
location /api/payment/  { limit_req zone=payment_limit burst=20 nodelay; proxy_pass http://payment_up/; }
location = /healthz     { return 200 "ok\n"; }                            # للـ probes وللـ ALB
```
- **burst=20 nodelay**: يسمح بـ 20 طلب زيادة مرة واحدة لو فيه قفزة قصيرة، وبيخدمهم فورًا. بعد كده 429.
- نسختين من nginx، وجنب كل واحدة sidecar اسمه exporter بيطلّع أرقام nginx لـ Prometheus.
- محليًا الـ Service نوعها LoadBalancer على 80. وعلى AWS الـ ALB بيكلم NodePort 30080.

**نعرف منين؟** `./scripts/nginx-demo.sh` بيوري الـ 429.

**أسئلة:**
- ليه مش Ingress controller؟ ingress-nginx اتقفل في مارس 2026.
- الـ rate limit بيحمي الـ checkout؟ لأ (شوف الفخ في `AR_01`).
- إزاي بيوزّع الحمل؟ اسم الـ Service بيوصل لكل الـ pods الجاهزة.
- ورا الـ ALB كل الزباين هيبانوا بنفس الـ IP؟ أيوه، والـ limit هيبقى على الكل مع بعض. الحل `real_ip` من `X-Forwarded-For`. **(اقتراح، مش متعمول)**

## المراقبة: Prometheus و Grafana (العضو: [اكتب الاسم]) ✔

**الفكرة:** Prometheus زي ممرضة بتقيس نبض كل مريض كل 15 ثانية وبتكتبه. Grafana بترسم الأرقام. والتنبيه هو إن الممرضة تنادي الدكتور لو القراءة فضلت وحشة مدة معيّنة.

**في مشروعنا:**
- `monitoring/install.sh`: بيسطّب `kube-prometheus-stack` بـ Helm، وبيعمل باسورد عشوائي لـ Grafana في Secret اسمه `grafana-admin`.
- `servicemonitor-shop.yaml`: بيقول لـ Prometheus يقرا مين.
- `alerts-shop.yaml`: فيه 4 تنبيهات. أهمهم:
```yaml
expr: sum by (service) (rate(http_requests_total{status=~"5.."}[5m]))
        / sum by (service) (rate(http_requests_total[5m])) > 0.05
for: 2m
```
  - `rate(...[5m])` = متوسط عدد الطلبات في الثانية آخر 5 دقايق.
  - القسمة = نسبة الأخطاء.
  - `for: 2m` = الشرط لازم يفضل صح دقيقتين. الأول الحالة بتبقى **pending**، وبعدين **firing**.
- في البروفة: pending الساعة 14:49:07، و firing الساعة 14:51:07.
- **Golden signals**: latency، و traffic، و errors، و saturation.

**الحدود:** مفيش receiver للتنبيهات، والـ logs على stdout بس (مفيش Loki).

**أسئلة:**
- مين بيوصله التنبيه؟ محدش لسه.
- إزاي Prometheus عرف يقرا مين؟ ServiceMonitor بالـ labels.
- الـ metric gate بيختلف عن التنبيه في إيه؟ الـ gate نافذته دقيقة واحدة وعلى كل الخدمات مع بعض. التنبيه 5 دقايق ولكل خدمة لوحدها.

## Terraform و AWS (العضو: [اكتب الاسم]) ◐

**الفكرة:** Terraform هو «مخطط المهندس» للسحابة. بتكتب عايز إيه، و `plan` بيوريك هيعمل إيه، و `apply` بينفّذ، و `destroy` بيمسح كل اللي عمله. والـ **state** هو الدفتر اللي فيه «أنا عملت إيه».

**في مشروعنا:**
- الـ 5 modules:
  - `network`: VPC و subnets من غير NAT.
  - `compute`: k3s server من نوع t3.medium، و agents من نوع t3.small (من 0 لـ 3).
  - `database`: RDS PostgreSQL، في subnets خاصة ومتشفّر.
  - `storage`: S3.
  - `loadbalancer`: ALB على 80 ← NodePort 30080.
- الـ state في S3 مع `use_lockfile = true`. ده قفل جوه S3 نفسه، فمش محتاجين DynamoDB.
- `bootstrap/` بيعمل الـ bucket مرة واحدة ومابيتمسحش أبدًا.
- حماية:
  - `admin_cidr` ماينفعش يبقى `0.0.0.0/0`.
  - الـ agents من 0 لـ 3 بس.
  - كله متعلّم `Project=ecommerce-devops`.
  - `force_destroy` و `skip_final_snapshot` عشان الـ destroy مايقفش.
- **المحاكي:** `terraform/emulator.sh cycle` بيعمل apply و destroy على MiniStack (port 4566). طلع 47 مورد، و 0 EC2 فاضلين.

**قولها بصراحة:** المحاكي بيثبت الكود والمتغيرات والـ state والـ outputs، **مش** بيثبت الشبكة الحقيقية ولا الصلاحيات ولا إن السيرفرات بتقوم.

**أسئلة:**
- إيه الـ state؟
- لو اتنين عملوا apply مع بعض؟ الـ lockfile بيمنع ده.
- لو حد غيّر حاجة من الـ console؟ `plan` هيبيّن الفرق (drift) وهيقترح يرجّعها.
- ليه مفيش NAT؟ توفير.
- ليه مش EKS؟ أغلى وأعقد.
- إزاي نضيف HTTPS؟ شهادة من ACM و listener على 443. **(مش متعمول)**

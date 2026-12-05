window.D = window.D || {};
/* out = output observed on the team laptop (copied from the runs pasted on 3–4 Dec 2026). outL tells if verified or illustrative. */
D.runbook = {
  intro: "إزاي تشغّل المشروع على جهاز العرض. كل أمر هنا من الريبو. والـ output المكتوب هو اللي ظهر فعلًا على لابتوب الفريق، والتاريخ مكتوب جنبه. ولو مكتوب «توضيحي» يبقى الشكل بيختلف من جهاز للتاني.",
  req: [
    ["نظام التشغيل", "Windows 11 + WSL2 Ubuntu (اتجرّب على Ubuntu 26.04 «resolute»)"],
    ["Docker", "Docker Desktop مع تفعيل WSL integration (docker 29.7.2، و compose 5.5.0)"],
    ["الأدوات", "kubectl 1.36.1، و k3d 5.9.0، و helm 3.22.1، و kustomize 5.8.3، و terraform 1.17.2، و ansible core 2.22.0، و aws-cli 2.42.2، و jq 1.8.1، و hey، و hadolint 2.15.1 (من `check-tools.sh` يوم 26 نوفمبر)"],
    ["الذاكرة", "حوالي 8GB فاضية لـ k3d (3 nodes) + المراقبة + Jenkins"],
    ["الملفات السرية", "`docker/.env` (`DB_PASSWORD`)، و `jenkins/.env` (credentials). الاتنين مش في Git"],
    ["الـ ports", "8888 للمتجر، و 8090 لـ Jenkins، و 3000 لـ Grafana، و 9090 لـ Prometheus، و 5050 للـ registry، و 4566 للمحاكي. الـ 8080 مشغول ببرنامج تاني على اللابتوب"],
    ["الإنترنت", "محتاجه لأول سحب للـ images وللـ Terraform providers بس"]
  ],
  prep: [
    "مرة واحدة: `./scripts/install-tools.sh` (تسطيب idempotent) وبعده `./scripts/check-tools.sh`.",
    "`cp docker/.env.example docker/.env` وغيّر `DB_PASSWORD`.",
    "المراقبة مرة واحدة: `./monitoring/install.sh` (بيسطّب kube-prometheus-stack ويطبع باسورد Grafana).",
    "قبل العرض: افتح المتجر على `127.0.0.1` مش `localhost` (حصلت مشكلة IPv6 مع المتصفح بعد ما قفلنا IPv6 في WSL)."
  ],
  steps: [
    { n: "تحديث الكود", cmd: "cd ~/automated-e-commerce-deployment-platform\ngit checkout main && git pull", dir: "جذر الريبو", parts: "`checkout main`: الـ branch الأساسي. `pull`: آخر نسخة من GitHub.", why: "تعرض النسخة المدموجة.", starts: "—", ok: "Already on 'main' أو Fast-forward.", out: "Already on 'main'\nYour branch is up to date with 'origin/main'.", outL: "اتجرّب · 4 ديسمبر", err: "`Could not resolve hostname github.com`: مشكلة DNS في WSL. الحل `wsl --shutdown` وتفتح تاني. الكود الموجود يشتغل عادي من غير pull." },
    { n: "الـ cluster المحلي + نشر المتجر", cmd: "./scripts/local-k8s-up.sh", dir: "جذر الريبو", parts: "بيعمل registry، و cluster `shop` (server واحد و 2 agents، و Traefik مقفول، و 8888←80)، و compose build، و `k3d image import`، و Secret من `.env`، و `kubectl apply -k k8s/overlays/local`، و `rollout restart`.", why: "بيئة كاملة بأمر واحد، والـ restart موجود عشان الـ tag `:dev` ثابت.", starts: "pods لـ web و search و payment و nginx و db.", ok: "كل الـ rollouts نجحت، وفي الآخر `Shop: http://localhost:8888`.", out: "==> Building images with docker compose (local/ecom-*:dev)\n ✔ Image local/ecom-web:dev     Built\n==> Importing images into the cluster (no registry needed locally)\nINFO[0086] Successfully imported 4 image(s) into 1 cluster(s)\n==> Deploying\ndeployment.apps/web configured\nhorizontalpodautoscaler.autoscaling/web unchanged\ndeployment.apps/web restarted\ndeployment \"search\" successfully rolled out\ndeployment \"payment\" successfully rolled out\ndeployment \"web\" successfully rolled out\nhorizontalpodautoscaler.autoscaling/search   Deployment/search   cpu: 6%/60%   2   4   2\nShop:  http://localhost:8888", outL: "اتجرّب · 4 ديسمبر (مختصر)", err: "`ImagePullBackOff`: الـ import فشل، شغّل السكربت تاني. وفيه pods `Terminating` لثواني، وده طبيعي." },
    { n: "Jenkins", cmd: "./jenkins/run-jenkins.sh", dir: "جذر الريبو", parts: "بيبني image بتاع Jenkins ويشغّله على 8090 مع Docker socket و JCasC.", why: "الـ pipeline.", starts: "container اسمه jenkins.", ok: "http://127.0.0.1:8090 بيفتح، وفيه 5 jobs.", out: "(الشكل بيختلف من جهاز للتاني)", outL: "توضيحي", err: "port مشغول، أو `.env` ناقص." },
    { n: "Preflight", cmd: "./scripts/demo-preflight.sh", dir: "جذر الريبو", parts: "فحص للقراية بس: الأدوات، والـ cluster، والـ pods، والـ HPA، والمراقبة، والمتجر، و Jenkins، والمحاكي، و git.", why: "تتأكد قبل العرض.", starts: "—", ok: "آخر سطر `READY`.", out: "==> Tools\n  OK    docker\n  OK    kubectl\n  OK    k3d\n  OK    helm\n  OK    terraform\n  OK    ansible\n  OK    hey\n==> Local Kubernetes (k3d cluster 'shop')\n  OK    k3d cluster shop exists\n  OK    shop pods: 9, all Running and Ready\n  OK    HPA present: search web\n  OK    monitoring pods Ready\n==> Storefront at http://localhost:8888\n  OK    GET / -> 200\n  OK    GET /api/search/search?q=a -> 200\n  OK    GET /healthz -> 200\n==> Jenkins\n  OK    Jenkins answers on :8090\n==> AWS side (optional)\n  OK    AWS emulator answers on :4566\n==> Repo\n  OK    on main\n\nREADY", outL: "اتجرّب · 4 ديسمبر", err: "NOT READY بعد النشر على طول: pods لسه بتقفل، استنى 30 ثانية وشغّله تاني. FIX GET / -> 403: الـ port غلط (8080 بدل 8888)." },
    { n: "المتجر والـ checkout", cmd: "# من المتصفح: http://127.0.0.1:8888\n# أو اختبار API:\ncurl -s -X POST http://localhost:8888/checkout -H 'Content-Type: application/json' -d '{\"method\":\"cod\",\"items\":[{\"id\":1,\"qty\":1},{\"id\":3,\"qty\":2}]}'", dir: "أي مكان", parts: "`method`: طريقة الدفع. `items`: سطور السلة.", why: "تثبت إن السلة والدفع شغالين.", starts: "orders في قاعدة البيانات.", ok: "`paid` فيها سطرين، و `total`.", out: "{\"failed\":[],\"method\":\"cod\",\"method_label\":\"cash on delivery\",\"paid\":[{\"amount\":79.9,\"order_id\":533,\"product_id\":1},{\"amount\":39.98,\"order_id\":534,\"product_id\":3}],\"total\":119.88}\n{\"failed\":[{\"product_id\":1,\"reason\":\"card declined\",\"status\":402}],\"method\":\"card\",...,\"paid\":[],\"total\":0}", outL: "اتجرّب · 4 ديسمبر (البروفة)", err: "payment failures: `ERROR_RATE` لسه مفتوح. الحل `kubectl -n shop set env deploy/payment ERROR_RATE=0`." },
    { n: "الـ HPA", cmd: "./scripts/hpa-demo.sh http://localhost:8888 120", dir: "جذر الريبو", parts: "`hey -z 120s -c 60` على البحث، وبيراقب الـ replicas.", why: "يثبت الـ autoscaling.", starts: "pods زيادة لـ search.", ok: "replicas من 2 لـ 4.", out: "14:41:37  search cpu=244% (target 60%) replicas=2\n14:41:59  search cpu=247% (target 60%) replicas=4\n14:43:54  search cpu=4% (target 60%) replicas=4\n  Requests/sec: 28.7425", outL: "اتجرّب · 4 ديسمبر", err: "cpu `<unknown>` في الأول: طبيعي لحد 30 ثانية. وفضل 4 بعد الحمل: دي نافذة الـ 120 ثانية." },
    { n: "النسخة البايظة والـ rollback", cmd: "./scripts/rollback-demo.sh", dir: "جذر الريبو", parts: "traffic لمدة 150 ثانية ← `FAIL_READY=true` ← الـ rollout يقف ← `rollout undo`.", why: "يثبت zero downtime.", starts: "revision جديدة وبعدين undo.", ok: "`[200]` بس.", out: "==> Bad release: FAIL_READY=true (new pods never become Ready)\nerror: timed out waiting for the condition\n==> Rollout stuck as expected; old pods still serve traffic:\nweb-5df857cd78-k4nc7   1/1     Running\nweb-68cfffd6d7-8gtjx   0/1     Running\n==> Automatic-style rollback: kubectl rollout undo\ndeployment \"web\" successfully rolled out\nStatus code distribution:\n  [200] 3802 responses\n(only [200] responses = zero downtime)", outL: "اتجرّب · 4 ديسمبر", err: "لو السكربت اتقطع: `kubectl -n shop set env deploy/web FAIL_READY=false`." },
    { n: "التنبيه", cmd: "./monitoring/alert-demo.sh http://localhost:8888", dir: "جذر الريبو", parts: "`ERROR_RATE=0.3` ← traffic ← يسأل عن حالة الـ alert ← في الآخر يرجّع `ERROR_RATE=0`.", why: "يثبت المراقبة.", starts: "port-forward مؤقت لـ 9090 لو مش موجود.", ok: "inactive ثم pending ثم firing.", out: "==> Prometheus is not reachable on http://localhost:9090: starting a temporary port-forward\n14:48:26  ShopHighErrorRate: inactive\n14:49:07  ShopHighErrorRate: pending\n14:51:07  ShopHighErrorRate: firing", outL: "اتجرّب · 4 ديسمبر", err: "port 9090 مشغول: استخدم الموجود. وممنوع Ctrl+Z." },
    { n: "Terraform على المحاكي", cmd: "./scripts/emulator-up.sh\n./terraform/emulator.sh cycle", dir: "جذر الريبو", parts: "المحاكي على 4566، و `cycle` = apply ← verify ← destroy.", why: "يثبت كود Terraform من غير AWS.", starts: "موارد مؤقتة جوه المحاكي.", ok: "آخره `Done (cycle)`.", out: "Destroy complete! Resources: 47 destroyed.\n  EC2 instances left: 0\n==> Done (cycle)", outL: "اتجرّب · 4 ديسمبر", err: "`terraform init` معلّق: مشكلة IPv6، والحل `sudo sysctl -w net.ipv6.conf.all.disable_ipv6=1`." },
    { n: "Grafana", cmd: "./monitoring/port-forward.sh\nkubectl -n monitoring get secret grafana-admin -o jsonpath='{.data.admin-password}' | base64 -d; echo", dir: "جذر الريبو", parts: "port-forward لـ 3000 و 9090، والباسورد من الـ Secret.", why: "عرض اللوحات.", starts: "port-forwards.", ok: "http://127.0.0.1:3000، واليوزر admin.", out: "(الباسورد عشوائي، وماتعرضوش على الشاشة)", outL: "توضيحي", err: "—" }
  ],
  demo: [
    ["0:00", "`demo-preflight.sh`", "سطور OK وفي الآخر READY", "«كل حاجة شغالة»"],
    ["0:30", "المتصفح: منتجين ← cash ← card + declined", "العدد والإجمالي، ورقم الطلب، والرفض", "«web بينادي payment لكل سطر، والصف بيتقفل، والكارت 0000 بيرجّع 402»"],
    ["1:30", "`hpa-demo.sh`", "2 ← 4", "«60% من 100m، والتقليل بعد 120 ثانية»"],
    ["2:30", "`rollback-demo.sh`", "واقف ← undo ← [200] بس", "«النسخة البايظة ماوصلتش لحد»"],
    ["3:30", "`alert-demo.sh` (ابدأه بدري في terminal تانية) + `/alerts`", "pending ← firing", "«بيستنى دقيقتين عشان مايعملش إنذار كاذب»"],
    ["4:30", "Jenkins Stage View + Grafana", "7 أخضر، والرسومات بتتحرك", "«كل commit بيعدّي من هنا»"]
  ],
  trouble: [
    ["المتصفح مش فاتح", "localhost بيروح لـ IPv6 `::1`", "`curl` من WSL بيرجّع 200", "استخدم `127.0.0.1:8888`"],
    ["طلبات الدفع بتفشل", "`ERROR_RATE` مفتوح", "`kubectl -n shop get deploy payment -o jsonpath='{..env}'`", "`kubectl -n shop set env deploy/payment ERROR_RATE=0`"],
    ["web بحالة 0/1", "`FAIL_READY=true`", "نفس الأمر على web", "`kubectl -n shop set env deploy/web FAIL_READY=false`"],
    ["المتجر بيعرض نسخة قديمة", "الـ tag `:dev` ماتغيرش", "عمر الـ pods", "`kubectl -n shop rollout restart deploy/web deploy/search deploy/payment`"],
    ["port 9090 مشغول", "port-forward قديم", "`ss -ltnp | grep 9090`", "استخدمه، أو `pkill -f \"port-forward svc/monitoring-kube-prometheus-prometheus\"`"],
    ["`terraform init` معلّق", "IPv6 في WSL", "`curl -6 -sI -m 10 https://registry.terraform.io`", "`sudo sysctl -w net.ipv6.conf.all.disable_ipv6=1`"],
    ["`git pull` فشل", "DNS في WSL", "`getent hosts github.com`", "`wsl --shutdown`"],
    ["سكربت وقف بـ Ctrl+Z", "—", "`jobs`", "`kill -9 %1` + أوامر الـ reset"],
    ["الـ HPA فضل 4", "نافذة 120 ثانية", "`kubectl -n shop get hpa -w`", "طبيعي، اشرحه"],
    ["pods بحالة Pending", "الذاكرة مش كفاية", "`kubectl describe pod`", "اقفل برامج، أو restart لـ Docker Desktop"]
  ],
  backup: [
    ["مفيش إنترنت", "كل حاجة محلية شغالة لو الـ images موجودة. اتخطى `git pull` و Terraform."],
    ["خدمة مش بتقوم", "اعرض من تسجيل البروفة، واشرح بالشرائح 9 و 12."],
    ["قاعدة البيانات", "`kubectl -n shop describe pod db-0`، وماتمسحش الـ PVC لايف."],
    ["التطبيق وقع", "ده نفسه ديمو self-healing: `get pods -w`."],
    ["جهاز مختلف", "`install-tools.sh` ← `.env` ← `local-k8s-up.sh` ← `monitoring/install.sh` (حوالي 20–30 دقيقة). **ما اتجرّبش على جهاز تاني.**"],
    ["كل حاجة فشلت", "شغّل تسجيل البروفة، واشرح على `rehearsal-*.log` (جدول PASS/FAIL)."]
  ]
};

D.revision = {
  cards: [
    ["المشروع في جملة", "متجر جاهز بـ 4 خدمات، وإحنا عملنا حواليه منصة DevOps كاملة: build، و test، و deploy، و scale، و observe، و rollback، و IaC."],
    ["الطبقات", "SHIP (Jenkins) · RUN (Kubernetes) · OBSERVE (Prometheus) · PROVISION (Terraform + Ansible)."],
    ["أرقام", "7 مراحل · 5 jobs · HPA من 2 لـ 6 (4 محليًا) عند 60%، والتقليل بعد 120 ثانية · 10r/s burst 20 · 5% لمدة دقيقتين · الـ gate 0.05 لمدة 120 ثانية · 3802/3802 · 47 مورد · 8888."],
    ["قرارات", "Nginx بدل ingress-nginx · tag = SHA · مفيش replicas · maxUnavailable 0 · DEPLOYED · state في S3 + lockfile · k3s على EC2 · محاكي قبل AWS · worker واحد."],
    ["التاريخ", "31 أكتوبر الريبو · 24 نوفمبر الخطة + الكود (جلسة واحدة بمساعدة AI) · 26 نوفمبر الأجزاء 0–5 اتأكدت · 3 ديسمبر الأجزاء 6–8 · 4 ديسمبر البروفة + v1.0.0."],
    ["قول بصراحة", "AWS على المحاكي بس · Ansible فحص ثابت بس · مفيش unit tests · مفيش auth · مفيش receiver · logs على stdout بس · مفيش HTTPS · الـ limit مابيحميش الـ checkout الداخلي."],
    ["الترتيب", "A (1–7) ← Docker (8) ← K8s (9) ← B مراقبة (10) ← Kareem (11–12) ← B Terraform (13) ← Kareem Ansible (14) ← A أدلة (15) ← K8s ديمو (16) ← B حدود (17) ← A خلاصة (18)."],
    ["Reset", "`kubectl -n shop set env deploy/payment ERROR_RATE=0` · `kubectl -n shop set env deploy/web FAIL_READY=false` · ممنوع Ctrl+Z."]
  ],
  checklist: ["اكتبوا الأسماء مكان الـ placeholders", "شغّلوا `shop-pipeline` مرة النهارده", "جرّبوا Morph في PowerPoint", "preflight بيطلع READY على جهاز العرض", "المناقشة التجريبية مرة", "تسجيل البروفة جاهز كخطة بديلة", "الشاحن والإشعارات مقفولة"]
};

D.arch = {
  intro: "الرسومات دي متقسمة من العام للتفصيل: نظرة عامة الأول، وبعدين كل جزء لوحده. جنب كل رسمة: الغرض، وتقراها إزاي، وإيه الملفات اللي بتمثلها.",
  diagrams: [
    { f: "architecture/01_context", t: "المشروع كله (context)", why: "أول رسمة تشوفها.", read: "المطوّر ← GitHub ← Jenkins ← registry ← المتجر ← Prometheus. و Jenkins ← AWS (متصمم).", ev: "`jenkins/Jenkinsfile`، و `k8s/`، و `monitoring/`" },
    { f: "architecture/02_runtime_components", t: "الخدمات والـ ports", why: "مين بيكلم مين.", read: "Browser ← nginx ← web ← search/payment ← PostgreSQL، والـ exporter جنب nginx.", ev: "`nginx/default.conf`، و `configmap.yaml`" },
    { f: "data_flows/08_checkout_sequence", t: "الشراء خطوة بخطوة", why: "ترتيب الأحداث.", read: "من فوق لتحت: السلة ← checkout ← لكل سطر /pay ← lock ← order.", ev: "`app/web/app.py`، و `app/payment/app.py`" },
    { f: "data_flows/09_erd", t: "قاعدة البيانات", why: "الجداول والعلاقة.", read: "products 1 ← many orders.", ev: "`app/db/init.sql`" },
    { f: "workflows/04_cicd_pipeline", t: "الـ pipeline وفروع الفشل", why: "قرارات Jenkins.", read: "فشل قبل الـ Deploy = وقف. فشل بعده = rollback.", ev: "`jenkins/Jenkinsfile`" },
    { f: "workflows/05_rollback_layers", t: "طبقات الـ rollback", why: "كل طبقة بتمسك إيه.", read: "readiness ← post failure ← metric gate ← يدوي ← backups.", ev: "`web.yaml`، و `jenkins/scripts/`" },
    { f: "workflows/07_hpa_loop", t: "حلقة الـ HPA", why: "التوسع.", read: "load ← CPU ← metrics-server ← HPA ← replicas.", ev: "`hpa.yaml`" },
    { f: "data_flows/10_metrics_flow", t: "المراقبة", why: "مين بيقرا الأرقام.", read: "/metrics ← Prometheus ← Grafana / rules / gate.", ev: "`monitoring/`" },
    { f: "architecture/03_aws_target", t: "AWS المستهدف", why: "شكل السحابة (متصمم، ومتجرّب على المحاكي).", read: "Internet ← ALB ← NodePort ← nodes، و RDS خاص، و S3.", ev: "`terraform/modules/*`" },
    { f: "workflows/06_infra_flow", t: "مسار البنية", why: "infra-apply/destroy.", read: "bootstrap ← init ← plan ← apply ← ansible ← pipeline، و destroy بالليل.", ev: "`Jenkinsfile.infra`" },
    { f: "workflows/12_ansible_plays", t: "Ansible", why: "ترتيب الـ plays.", read: "common ← server ← agents ← platform/app_config.", ev: "`ansible/site.yml`" },
    { f: "team/11_team_handoffs", t: "تسليم الشغل بين الفريق", why: "إزاي التخصصات بتتربط.", read: "A ← Docker ← CI/CD ← Kubernetes، و B (Terraform) ← Ansible ← Kubernetes، و B (المراقبة) ← metric gate.", ev: "تقسيمة الفريق + Jenkinsfile" },
    { f: "presentation/13_speaking_order", t: "ترتيب الكلام في الـ 30 دقيقة", why: "مين بيتكلم إمتى وقد إيه.", read: "3 صفوف: المتجر وتشغيله، وبعدين الشحن والبنية، وبعدين الإثبات والختام. اللون = المتكلم.", ev: "قسم 07 (الخطة A)" },
    { f: "project/14_project_timeline", t: "Timeline المشروع", why: "إمتى حصل إيه فعلًا.", read: "من 31 أكتوبر لـ 6 ديسمبر. كل عمود يوم، وتحته اللي حصل.", ev: "git log، و docs/PROGRESS.md" }
  ]
};

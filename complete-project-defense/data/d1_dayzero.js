window.D = window.D || {};

D.meta = {
  title: "مشروعنا من أول يوم لحد المناقشة",
  project: "Automated E-Commerce Deployment Platform",
  team: "DEPI · DevOps Track · Team 2",
  members: ["Kareem Salah", "Hesham Mohamed", "Ahmed Refat", "Ahmed Mohamed Awaad", "Ahmed Osama"],
  instructor: "Ahmed Gamil",
  defense: "الأحد 6 ديسمبر 2026 · 7:00 مساءً",
  repo: "github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform",
  labels: {
    confirmed: "مؤكَّد من الريبو أو من تشغيل حقيقي",
    reconstructed: "استنتاج هندسي معقول (مش مكتوب في الريبو)",
    emulator: "اتجرّب على محاكي / فحص ثابت بس",
    missing: "مش متنفّذ"
  }
};

D.start = {
  intro: "الحزمة دي بتاخدكم من أول فكرة المشروع لحد المناقشة. الشرح بالعامية، وكل تعريف تقني ومصطلح DevOps بالإنجليزي زي ما هو، عشان ده اللي هتسمعوه من اللجنة. كل جملة مهمة جنبها مصدرها: ملف في الريبو، أو تشغيل حقيقي اتسجّل في `docs/PROGRESS.md`.",
  rules: [
    "**مؤكَّد** يعني موجود في الكود أو اتشغّل واتسجّل. **استنتاج** يعني تفسير هندسي معقول بس مش مكتوب. ماتقولش استنتاج على إنه حقيقة.",
    "الـ AWS الحقيقي **ما اتعملش**. Terraform اتجرّب على محاكي (MiniStack) و Ansible فحص ثابت بس. قولها بثقة.",
    "تقسيمة العرض: Kareem = Ansible + CI/CD، وعضو لـ Docker، وعضو لـ Kubernetes، والباقي مواضيع تانية. دي تقسيمة **عرض** مش دليل مين كتب أنهي كود.",
    "ممنوع تخترع رقم. كل الأرقام هنا متقاسة."
  ],
  paths: [
    { who: "كل الفريق (اليوم ده)", steps: ["02 المشروع من أول يوم", "06 المعمارية والعلاقات (الخريطة التفاعلية)", "05 القصة الكاملة", "07 خطة الـ 30 دقيقة: اعرف دورك وجملة التسليم بتاعتك"] },
    { who: "Kareem (Ansible + CI/CD)", steps: ["09 دليل Ansible + CI/CD", "04 التقنيات: Jenkins و JCasC و Ansible و Terraform", "10 الأسئلة: فلتر Kareem + الأسئلة المتقاطعة", "11 الـ Runbook: Jenkins و Ansible"] },
    { who: "عضو Docker", steps: ["09 دليل Docker", "03 الريبو: app/ و docker/", "10 الأسئلة: فلتر Docker"] },
    { who: "عضو Kubernetes", steps: ["09 دليل Kubernetes", "03 الريبو: k8s/", "11 الـ Runbook: HPA و rollback (هو اللي بيشغّل الديمو)"] },
    { who: "عضو الافتتاح والـ Nginx", steps: ["07 خطة العرض: الافتتاح والختام", "09 دليل Nginx والتطبيق", "02 المشروع من أول يوم"] },
    { who: "عضو المراقبة و Terraform/AWS", steps: ["09 دليل المراقبة", "09 دليل Terraform/AWS", "04 التقنيات: Prometheus و Terraform و AWS"] }
  ],
  howto: [
    "افتح `complete-project-defense/index.html` في المتصفح، أو افتح الرابط المنشور. كل قسم ليه رابط في الشريط اللي فوق.",
    "كل قسم موجود كمان كملف Markdown بنفس الرقم، لو حبيت تطبعه أو تقراه على GitHub.",
    "في قسم 07 فيه **وضع البروفة**: تايمر لكل جزء وسكريبت كل متكلم.",
    "في قسم 10 فيه **المناقشة التجريبية**: سؤال عشوائي لعضو عشوائي، تايمر 45 ثانية، وبعدين سؤال متابعة."
  ]
};

D.dayzero = {
  intro: "قبل ما نشرح الفولدرات، لازم نرجع لأول يوم: كانت إيه الفكرة، وإيه المطلوب، وإزاي المطلوب ده هو اللي فرض شكل المعمارية. كل خطوة هنا عليها علامة: مؤكَّدة من الريبو، ولا استنتاج.",
  origin: [
    { k: "الريبو اتعمل", v: "يوم **31 أكتوبر 2026**، أول commit هو `README.md` بس، وفيه اسم المشروع والفكرة وأسماء الفريق والمدرّب.", ev: "commit `1475373`", l: "confirmed" },
    { k: "الفكرة المكتوبة", v: "منصة نشر سحابية «enterprise-grade» هدفها **إن الموقع مايقعش** و**تسهيل تحديث الـ microservices**، وبتدير الـ DevOps lifecycle كله لمتجر متعدد الطبقات (storefront، و database، و payment gateway، و search) باستخدام containerization و IaC و continuous automation و auto-scaling.", ev: "README.md (31 Oct)", l: "confirmed" },
    { k: "الخطة", v: "يوم **24 نوفمبر** اتكتبت خطة كاملة (`docs/PLAN.md`): 9 مخرجات في 13 يوم شغل، وكل حاجة تشتغل محليًا الأول (Windows + WSL2)، وبعدين تتنشر على AWS للتجربة والعرض بس، وتتمسح بـ Jenkins job.", ev: "docs/PLAN.md", l: "confirmed" },
    { k: "التطبيق", v: "كود المتجر جه **جاهز** (`app/`): web و search و payment بـ Python/Flask + PostgreSQL. مكتوب في الخطة: «You only do DevOps work».", ev: "docs/PLAN.md · `app/*/app.py` header", l: "confirmed" },
    { k: "المخرجات التسعة", v: "1 Docker، و2 CI/CD، و3 Kubernetes + auto-scaling، و4 Ansible، و5 Prometheus dashboards، و6 Nginx، و7 Terraform لـ EC2/RDS/S3/ELB، و8 rollback أوتوماتيك، و9 Git repository.", ev: "README.md (Deliverables table)", l: "confirmed" }
  ],
  chain: [
    { biz: "الموقع مايقعش وقت التحديث", tech: "نسخة جديدة تشتغل جنب القديمة، والقديمة ماتتشالش غير لما الجديدة تبقى جاهزة", dec: "Kubernetes Deployment بـ RollingUpdate و `maxUnavailable: 0` + readiness probe", impl: "`k8s/base/web.yaml`", l: "confirmed" },
    { biz: "لو التحديث باظ نرجع بسرعة", tech: "نحتفظ بالنسخ القديمة، ونقيس الأخطاء بعد كل نشر", dec: "`revisionHistoryLimit: 5` + Jenkins `post { failure }` ← `rollout undo` + metric gate على Prometheus", impl: "`jenkins/Jenkinsfile`، `jenkins/scripts/rollback.sh`، `metric-gate.sh`", l: "confirmed" },
    { biz: "الزحمة المفاجئة (عروض/مواسم)", tech: "عدد النسخ يزيد وينقص لوحده حسب الحمل", dec: "HPA على web و search: 60% CPU، من 2 لـ 6", impl: "`k8s/base/hpa.yaml`", l: "confirmed" },
    { biz: "تحديث خدمة من غير ما نلمس الباقي", tech: "كل خدمة ليها image لوحدها وتتنشر لوحدها", dec: "Docker image لكل خدمة، وتتسمى بالـ git SHA", impl: "`app/*/Dockerfile`، `Jenkinsfile:31`", l: "confirmed" },
    { biz: "نعرف بالعطل قبل الزباين", tech: "أرقام مستمرة عن الطلبات والأخطاء، وتنبيه لو عدّت حد", dec: "kube-prometheus-stack + ServiceMonitors + 4 alerts + Grafana", impl: "`monitoring/`", l: "confirmed" },
    { biz: "نقطة دخول واحدة وحماية الدفع", tech: "reverse proxy يوزّع ويحدّ الطلبات", dec: "Nginx (compose و Kubernetes) + `limit_req` على `/api/payment/`", impl: "`nginx/default.conf`", l: "confirmed" },
    { biz: "كل تعديل يتنشر بنفس الطريقة كل مرة", tech: "خط أوتوماتيك: build، و test، و deploy، و verify", dec: "Jenkins pipeline من 7 مراحل، والإعدادات ككود (JCasC)", impl: "`jenkins/`", l: "confirmed" },
    { biz: "بيئة سحابية نقدر نعيدها ونمسحها", tech: "البنية التحتية مكتوبة كود ومعاها state", dec: "Terraform modules + S3 backend مع `use_lockfile`", impl: "`terraform/`", l: "emulator" },
    { biz: "السيرفرات تتجهز بنفس الشكل", tech: "configuration management من غير ما نسطّب agent", dec: "Ansible roles: common و k3s_server و k3s_agent و platform و app_config", impl: "`ansible/`", l: "emulator" },
    { biz: "تكلفة قليلة", tech: "مفيش موارد غالية، ومسح أوتوماتيك", dec: "k3s على EC2 بدل EKS، ومفيش NAT، و `infra-destroy` كل ليلة 23:00", impl: "`terraform/envs/demo`، `jenkins/casc/jobs.yaml`", l: "confirmed" }
  ],
  components: [
    { n: "web", why: "الواجهة اللي الزبون بيشوفها، ومنسّقة الـ checkout. منفصلة عشان تتكبّر وتتحدّث لوحدها.", alt: "monolith واحد فيه كل حاجة", cons: "أي تعديل في البحث يعيد نشر الدفع كمان، ومانقدرش نكبّر جزء لوحده." },
    { n: "search", why: "قراية بس من الكتالوج، وهي أكتر حاجة بتاخد طلبات، فهي اللي محتاجة HPA.", alt: "جزء من web", cons: "مش هنقدر نكبّر البحث بس، ولا نوري الـ autoscaling بوضوح." },
    { n: "payment", why: "كتابة وفلوس: محتاجة عزل وحماية (rate limit) وأرقام فشل لوحدها.", alt: "جزء من web", cons: "خطأ في الدفع ممكن يوقّع الواجهة كلها." },
    { n: "db (PostgreSQL)", why: "مصدر الحقيقة الوحيد. محليًا container، وعلى AWS هتبقى RDS.", alt: "قاعدة لكل خدمة", cons: "أعقد بكتير لمشروع بالحجم ده." },
    { n: "nginx", why: "باب واحد. الخدمات مش مكشوفة، ونفس الإعداد في كل البيئات.", alt: "ingress-nginx (ده كان في الخطة الأصلية)", cons: "اتقفل في مارس 2026، فمفيش تحديثات أمنية." },
    { n: "Jenkins", why: "الأتمتة: نفس الخطوات كل مرة، ورجوع أوتوماتيك.", alt: "GitHub Actions", cons: "محتاج self-hosted runner عشان يوصل للـ cluster اللي على اللابتوب." },
    { n: "Prometheus/Grafana", why: "نشوف ونتنبّه، وقرار الـ rollback يعتمد على أرقام.", alt: "CloudWatch / Datadog", cons: "AWS بس، أو بفلوس." },
    { n: "Terraform + Ansible", why: "Terraform يعمل اللي «موجود»، و Ansible يجهّز اللي «شغال جواه».", alt: "إعداد يدوي من الـ console", cons: "مابيتعادش، ومش بيتراجع، وبتنسى موارد بتتحاسب." }
  ],
  archWhy: [
    "**ليه local-first؟** كل حاجة اتبنت وتتجرّب على اللابتوب (k3d) قبل أي سحابة: ببلاش، وسريع، والـ manifests نفسها هتشتغل على k3s في AWS. (مؤكَّد: PLAN «Everything runs locally first»)",
    "**ليه k3d محليًا و k3s على EC2؟** نفس الـ distribution في المكانين، فالسلوك واحد. وأرخص من EKS. (مؤكَّد: جدول القرارات في PLAN)",
    "**ليه Kustomize overlays؟** بيئتين (local و aws)، والفرق صغير: قاعدة البيانات والـ images. (مؤكَّد)",
    "**ليه Jenkins على اللابتوب؟** يقدر يوصل للـ cluster المحلي، وبيعمل build مرة وينشر في المكانين. (مؤكَّد: PLAN)",
    "**ليه الخدمات منفصلة؟** التطبيق جه كده جاهز. وإحنا استغلينا الفصل ده: HPA للبحث بس، و rate limit للدفع بس، وأرقام لكل خدمة لوحدها. (التطبيق مؤكَّد، والاستغلال ده مؤكَّد في الإعدادات)"
  ],
  folders: [
    { f: "app/", why: "الكود الجاهز (provided). كل خدمة في فولدر لوحدها جواه `app.py` و `Dockerfile` و `requirements.txt`، عشان كل خدمة تتبني وتتنشر لوحدها.", name: "اسم عام ومعروف لكود التطبيق، ومفصول عن كل شغل الـ DevOps." },
    { f: "docker/", why: "تشغيل الكل مع بعض على جهاز واحد (compose) + نموذج ملف الأسرار.", name: "اسم الأداة نفسها. الـ Dockerfiles نفسها جنب كودها في `app/`." },
    { f: "nginx/", why: "إعداد البوّاب، والـ image بتاعته.", name: "اسم المكوّن." },
    { f: "k8s/", why: "كل ملفات Kubernetes: `base/` المشترك، و `overlays/local` و `overlays/aws` الفروق.", name: "`k8s` اختصار شائع لـ Kubernetes. وتقسيمة base/overlays هي اللي Kustomize بيستخدمها." },
    { f: "monitoring/", why: "تسطيب المراقبة، وقواعد التنبيه، واللوحات ككود.", name: "اسم المسؤولية، مش اسم الأداة، لأنه فيه أكتر من أداة (Prometheus و Grafana و Alertmanager)." },
    { f: "jenkins/", why: "الـ image بتاعة Jenkins، وإعداداته ككود (`casc/`)، والـ Jenkinsfiles، وسكربتات الـ pipeline (`scripts/`).", name: "اسم الأداة. و `casc` = Configuration as Code." },
    { f: "terraform/", why: "`bootstrap/` (مخزن الـ state)، و `modules/` (5 قطع)، و `envs/demo/` (البيئة اللي بتركّب القطع)، و `emulator.sh`.", name: "التقسيمة دي (modules/envs) هي الشكل المعتاد في مشاريع Terraform، عشان نفس القطع تتعاد في بيئات تانية." },
    { f: "ansible/", why: "`site.yml` و `roles/` و `group_vars/` و `inventory/` (اللي Terraform بيولّده).", name: "نفس الشكل اللي Ansible متوقعه (roles_path = roles)." },
    { f: "scripts/", why: "سكربتات بيستخدمها الإنسان: تسطيب الأدوات، و cluster محلي، والديمو، والبروفة، والفحص.", name: "مفصولة عن `jenkins/scripts/`، اللي بيستخدمها الـ pipeline." },
    { f: "docs/", why: "الخطة، وسجل التقدم والأدلة (PROGRESS)، والدليل العملي، و `explain/part-N.md`.", name: "اسم معتاد للتوثيق." }
  ],
  naming: [
    "**الـ branches:** `feat/part-N-<name>` لكل جزء، و `fix/...` للتصليح، و `docs/...` للتوثيق. ده مكتوب في `CLAUDE.md`.",
    "**الـ images:** `ecom-<service>:<git-sha>`، يعني `ecom-web:3bb725e1`. والقاعدة: **عمرها ما تبقى latest**.",
    "**الـ namespaces:** `shop` للتطبيق و `monitoring` للمراقبة، فمن الاسم تعرف المسؤولية.",
    "**الـ cluster المحلي:** اسمه `shop`، والـ registry `k3d-registry.localhost:5050`.",
    "**الـ Jenkins jobs:** `shop-*` للتطبيق و `infra-*` للبنية، فمن أول كلمة تعرف بيلمس إيه.",
    "**أسماء الـ alerts:** `Shop<Problem>`، يعني `ShopHighErrorRate`.",
    "**ملفات Jenkins:** `Jenkinsfile` (الأساسي)، و `.rollback` و `.infra` و `.emulator`، يعني اسم الملف بيقول وظيفته.",
    "**الـ tags في AWS:** كل مورد عليه `Project=ecommerce-devops`، عشان نتابع التكلفة ونمسح بالـ tag."
  ],
  timeline: [
    { d: "2026-10-31", t: "الريبو اتعمل", x: "README فيه الفكرة والفريق والمدرّب. مفيش كود.", ev: "commit 1475373", k: "confirmed", ph: "البداية" },
    { d: "2026-11-24", t: "الخطة والقرارات", x: "`docs/PLAN.md`: 9 مخرجات، والقرارات (k3d، k3s على EC2، RDS، Kustomize، Jenkins على اللابتوب، Docker Hub، ingress-nginx).", ev: "docs/PLAN.md", k: "confirmed", ph: "التخطيط" },
    { d: "2026-11-24", t: "Part 0: الهيكل", x: "الفولدرات، والتطبيق الجاهز، وسكربتات تسطيب الأدوات، والخطة.", ev: "75c99d5 · PR #1", k: "confirmed", ph: "البناء" },
    { d: "2026-11-24", t: "Part 1–2: Docker و Nginx", x: "Dockerfiles بمرحلتين، و compose، و Nginx (routing، و rate limit، و health). الـ seed والإعداد اتحطوا جوه الـ images.", ev: "78ff651، 2316dfa، 3810832 · PR #2–3", k: "confirmed", ph: "البناء" },
    { d: "2026-11-24", t: "Part 3: Kubernetes", x: "base + overlays، و Nginx كـ Deployment (**مش** ingress-nginx)، و HPA، و PDB، وسكربتات الـ cluster المحلي.", ev: "c62d5d8 · PR #4", k: "confirmed", ph: "البناء" },
    { d: "2026-11-24", t: "Part 4–6: المراقبة و CI/CD والـ rollback", x: "kube-prometheus-stack، و Jenkins بـ JCasC، و pipeline من 7 مراحل، و rollback أوتوماتيك + يدوي.", ev: "72f6764، 5bc6152، d5dcd88 · PR #5–7", k: "confirmed", ph: "البناء" },
    { d: "2026-11-24", t: "Part 7–9: Terraform و Ansible والتوثيق", x: "5 modules + infra jobs، و Ansible roles، و runbook.", ev: "17d50da، 6a308f6، 404d129 · PR #8–10", k: "confirmed", ph: "البناء" },
    { d: "2026-11-24", t: "محاكي AWS و registry محلي", x: "AWS الحقيقي و Docker Hub اتأجلوا، فاتضاف MiniStack للـ Terraform و registry محلي للـ CI.", ev: "2093afa · PR #11", k: "confirmed", ph: "تعديل الخطة" },
    { d: "2026-11-24", t: "ملاحظة صريحة", x: "الأجزاء 0–9 اتعملها commit كلها خلال حوالي 20 دقيقة في جلسة واحدة **بمساعدة AI** (الـ commits عليها «via Claude»). الشغل الحقيقي بعدها كان التشغيل والتحقق والتصليح جزء جزء.", ev: "git log · أوقات الـ commits", k: "confirmed", ph: "البناء" },
    { d: "2026-11-24", t: "أول تشغيل حقيقي: الأدوات", x: "`install-tools.sh` وقف عند `hey` (مشكلة TLS)، فاتصلح: `hey` بقى من apt، والأدوات الاختيارية تحذّر بس.", ev: "b819e04 · PR #12", k: "confirmed", ph: "التحقق" },
    { d: "2026-11-26", t: "Parts 0–2 اتأكدوا على جهاز Kareem", x: "الأدوات كلها OK. compose شغال (Order 7 اتدفع، $79.90). nginx-demo: الـ 429 رفض 38 من 60 طلب.", ev: "PROGRESS · PR #17–19", k: "confirmed", ph: "التحقق" },
    { d: "2026-11-26", t: "مشكلة الـ port 8080", x: "Jenkins تاني على الجهاز كان ماسك 8080، فالـ curl كان بيضرب فيه. القرار: نقلنا الـ cluster لـ **8888** (`LB_PORT`).", ev: "e7c5b6f · PR #20", k: "confirmed", ph: "التحقق" },
    { d: "2026-11-26", t: "Parts 3–5 اتأكدوا", x: "المتجر من k3d على 8888، والـ dashboards ظاهرة والـ targets كلها UP، و Jenkins builds #1 و #2 السبع مراحل خضرا.", ev: "PROGRESS · PR #21–23", k: "confirmed", ph: "التحقق" },
    { d: "2026-12-03", t: "Part 6: الـ rollback", x: "نسخة بايظة (FAIL_READY) + `rollout undo`، و6571 من 6571 طلب رجعوا 200. والمناقشة اتقدّمت يوم (الأحد 6 ديسمبر).", ev: "PROGRESS · PR #24", k: "confirmed", ph: "التحقق" },
    { d: "2026-12-03", t: "Parts 7–8 على المحاكي", x: "`emulator.sh` اتصلح (provider cache ظاهر، و `TF_EXTRA_ARGS`)، و cycle كامل اشتغل، و validation الـ agents اتجرّب، و Ansible فحص ثابت.", ev: "PR #25–28", k: "confirmed", ph: "التحقق" },
    { d: "2026-12-03", t: "تصليحات الديمو", x: "سكربتات الديمو كانت لسه على 8080 فاتصلحت لـ 8888، والوثائق اتظبطت إن الـ HPA المحلي ماكس 4.", ev: "PR #29–30", k: "confirmed", ph: "التحقق" },
    { d: "2026-12-04", t: "المتجر الجديد + سكربت البروفة", x: "واجهة متجر بسلة وعدد وإجمالي وطرق دفع، و `rehearsal.sh`، والتنبيه بيفتح port-forward لوحده، و `rollout restart` بسبب tag `:dev`.", ev: "PR #31–32", k: "confirmed", ph: "التحسين" },
    { d: "2026-12-04", t: "البروفة الكاملة نجحت", x: "preflight READY، و HPA من 2 لـ 4، و 3802 من 3802 طلب رجعوا 200، والتنبيه وصل firing، و 47 مورد على المحاكي. ومشكلة IPv6 في WSL اتحلّت.", ev: "PROGRESS · PR #33–34 · release v1.0.0", k: "confirmed", ph: "التحقق" },
    { d: "2026-12-05", t: "مواد المناقشة", x: "مواد المذاكرة. الفريق مسح `defense-preparation/`، وبعدها اتبنت الحزمة دي.", ev: "PR #35–38 · 2c0ff3d", k: "confirmed", ph: "التحضير" }
  ],
  evolution: [
    { plan: "ingress-nginx للـ Kubernetes", fin: "Nginx عادي كـ Deployment + Service، وبنفس ملف compose", why: "ingress-nginx اتقفل في مارس 2026 (مفيش تحديثات أمنية)", ev: "PROGRESS «Deviations»، CLAUDE.md" },
    { plan: "Docker Hub", fin: "registry محلي `localhost:5050`، و Docker Hub لما يبقى فيه credential (وإجباري لـ AWS)", why: "Docker Hub اتأجل", ev: "PR #11، `Jenkinsfile:34-43`" },
    { plan: "Terraform على AWS", fin: "Terraform على محاكي MiniStack، والكود نفسه جاهز لـ AWS", why: "AWS اتأجل لحد ما الفريق يقرر (تكلفة/مخاطرة)", ev: "PR #11، CLAUDE.md" },
    { plan: "المتجر على `localhost:8080`", fin: "`localhost:8888` (`LB_PORT`)", why: "Jenkins تاني على الجهاز ماسك 8080", ev: "PR #20" },
    { plan: "HPA من 2 لـ 6 في كل مكان", fin: "6 في الـ base و AWS، و 4 محليًا (overlay patch)", why: "موارد اللابتوب", ev: "PR #30" },
    { plan: "المناقشة الاتنين 7 ديسمبر", fin: "الأحد 6 ديسمبر الساعة 7 مساءً", why: "تأكيد من الفريق", ev: "PR #24" },
    { plan: "المتجر البسيط", fin: "واجهة بسلة وطرق دفع (من غير أي تغيير في الـ backend)", why: "العرض", ev: "PR #31" }
  ],
  decisions: [
    "Local-first: كل حاجة على اللابتوب الأول، والسحابة للعرض بس.",
    "نفس الـ Kubernetes distribution (k3s) محليًا وعلى AWS.",
    "Nginx Deployment بدل ingress-nginx.",
    "الـ image tag = git SHA، ومفيش latest أبدًا.",
    "الـ HPA هو المالك الوحيد لعدد الـ replicas (مفيش `replicas:` في الـ YAML).",
    "`maxUnavailable: 0` + readiness = zero downtime.",
    "rollback أوتوماتيك بس بعد الـ Deploy (`DEPLOYED`).",
    "metric gate على Prometheus في مرحلة Verify.",
    "Terraform state في S3 مع native lockfile، و bootstrap منفصل مابيتمسحش.",
    "k3s على EC2 بدل EKS، ومن غير NAT، وكل حاجة tagged، و destroy كل ليلة.",
    "Ansible بعد Terraform، والـ inventory بيتولّد أوتوماتيك.",
    "محاكي قبل AWS الحقيقي.",
    "worker واحد لـ gunicorn عشان أرقام Prometheus تبقى صح."
  ]
};

D.story = {
  intro: "دي القصة كلها مترتبة. كل مرحلة بتجاوب على نفس الـ 10 أسئلة، عشان تفهم إزاي كل قرار جاب اللي بعده. وخد بالك: الترتيب ده **منطقي ومطابق لترتيب الـ PRs**، بس الكود نفسه اتولّد في جلسة واحدة يوم 24 نوفمبر، والتحقق الحقيقي حصل بعدها جزء جزء.",
  stages: [
    { t: "1. الفكرة والخطة", before: "ريبو فيه README بس.", need: "نحوّل «موقع مايقعش» لمتطلبات تقنية وخطة.", dec: "9 مخرجات، و local-first، وقرارات الأدوات مكتوبة في جدول.", why: "نقلل المخاطرة والتكلفة، ونقدر نجرّب كل يوم على اللابتوب.", made: "`docs/PLAN.md`، و `CLAUDE.md`.", files: "docs/", conn: "دي نقطة البداية.", res: "خريطة شغل من 10 أجزاء.", ver: "مراجعة الخطة.", ch: "الجدول الزمني ضيق ومفيهوش وقت احتياطي." },
    { t: "2. الأدوات والهيكل (Part 0)", before: "مفيش بيئة شغل.", need: "كل الأدوات على WSL، وهيكل فولدرات واضح.", dec: "سكربت تسطيب idempotent، وفولدر لكل مسؤولية.", why: "أي حد في الفريق يقدر يجهّز جهازه بأمر واحد.", made: "`scripts/install-tools.sh`، و `check-tools.sh`، والفولدرات.", files: "scripts/، app/", conn: "كل اللي جاي محتاج الأدوات دي.", res: "`check-tools.sh` كله OK.", ver: "26 نوفمبر على جهاز Kareem.", ch: "`hey` فشل بسبب TLS، فبقى من apt." },
    { t: "3. نغلّف التطبيق (Part 1 · Docker)", before: "كود Python محتاج يشتغل نفس الشكل في كل مكان.", need: "image لكل خدمة، صغيرة وآمنة.", dec: "multi-stage، و non-root، و HEALTHCHECK، و compose بـ healthchecks.", why: "نفس الـ image من اللابتوب لـ Jenkins لـ Kubernetes.", made: "4 Dockerfiles، و `docker-compose.yml`.", files: "app/*/Dockerfile، docker/", conn: "Kubernetes و Jenkins هيستخدموا الـ images دي.", res: "المتجر كله شغال على جهاز واحد.", ver: "Order 7 اتدفع بـ $79.90.", ch: "port 80 مشغول، فاستخدمنا `NGINX_PORT=8081`." },
    { t: "4. باب واحد (Part 2 · Nginx)", before: "كل خدمة ليها port.", need: "نقطة دخول واحدة، وتوزيع، وحماية للدفع.", dec: "Nginx: routing، و `limit_req`، و `/healthz`، و retries.", why: "الخدمات تبقى مخفية، ونفس الإعداد في كل البيئات.", made: "`nginx/default.conf`.", files: "nginx/", conn: "الـ ALB على AWS بعدين هيكلم nginx ده نفسه.", res: "routing شغال، و 429 للزيادة.", ver: "الـ 429 رفض 38 من 60 طلب.", ch: "التوزيع كان مش متساوي أول ما nginx قام." },
    { t: "5. نشغّل ونكبّر (Part 3 · Kubernetes)", before: "compose على جهاز واحد: مفيش self-healing ولا autoscaling.", need: "zero downtime و autoscaling.", dec: "k3d، و Deployments بـ probes، و `maxUnavailable: 0`، و HPA، و PDB، و Kustomize.", why: "نفس k3s اللي على AWS.", made: "`k8s/`، و `scripts/local-k8s-up.sh`.", files: "k8s/", conn: "المراقبة و Jenkins هيشتغلوا على الـ cluster ده.", res: "المتجر من الـ cluster على 8888.", ver: "26 نوفمبر.", ch: "**port 8080 كان مشغول**، فنقلنا لـ 8888." },
    { t: "6. نشوف (Part 4 · Monitoring)", before: "مش عارفين صحة الخدمات.", need: "أرقام وتنبيهات.", dec: "kube-prometheus-stack، و ServiceMonitors، و 4 alerts، ولوحات ككود.", why: "قرار الـ rollback لازم يبقى مبني على أرقام.", made: "`monitoring/`.", files: "monitoring/", conn: "الـ metric gate في Jenkins هيقرا من هنا.", res: "لوحتين، والـ targets كلها UP.", ver: "26 نوفمبر.", ch: "شوية scrape jobs مش مناسبة لـ k3s اتقفلت." },
    { t: "7. نأتمت (Part 5 · CI/CD)", before: "النشر بالإيد.", need: "كل commit يتبني ويتختبر ويتنشر بنفس الطريقة.", dec: "Jenkins في Docker، و JCasC، و 7 مراحل، و tag = SHA.", why: "مفيش خطوات بتتنسي، ونقدر نتتبّع أي نسخة.", made: "`jenkins/`.", files: "jenkins/", conn: "بيبني images الـ Part 3 وينشرها على cluster الـ Part 3.", res: "pipeline أخضر.", ver: "builds #1 و #2، السبع مراحل.", ch: "مفيش Docker Hub، فاستخدمنا الـ registry المحلي." },
    { t: "8. نرجع لو باظ (Part 6 · Rollback)", before: "نسخة بايظة ممكن توصل للزباين.", need: "رجوع أوتوماتيك ومن غير ما الموقع يقع.", dec: "5 طبقات: readiness، و `rollout undo` بعد الـ Deploy، و metric gate، و job يدوي، و backups.", why: "كل طبقة بتمسك نوع عطل مختلف.", made: "`rollback.sh`، و `metric-gate.sh`، و `Jenkinsfile.rollback`، و `rollback-demo.sh`.", files: "jenkins/scripts/، scripts/", conn: "معتمد على الـ probes (Part 3) والمراقبة (Part 4).", res: "صفر طلبات فاشلة.", ver: "6571 من 6571 طلب رجعوا 200 (3 ديسمبر).", ch: "عشان تثبت zero downtime لازم traffic يفضل شغال طول التجربة." },
    { t: "9. السحابة ككود (Part 7 · Terraform)", before: "مفيش بيئة سحابية.", need: "AWS نقدر نعيده ونمسحه.", dec: "5 modules، و S3 state مع lockfile، و bootstrap، و validations، ومحاكي.", why: "تكلفة صفر، ومفيش مخاطرة، والكود جاهز لـ AWS.", made: "`terraform/`.", files: "terraform/", conn: "بيكتب الـ inventory لـ Ansible.", res: "47 مورد اتعملوا واتمسحوا.", ver: "على المحاكي (3 و 4 ديسمبر).", ch: "provider download كان بيعلّق (IPv6)، والـ TF_VAR كان بيتغلب عليه من tfvars." },
    { t: "10. نجهّز السيرفرات (Part 8 · Ansible)", before: "Terraform بيسلّم سيرفرات فاضية.", need: "k3s + monitoring + ربط RDS، بنفس الشكل.", dec: "4 plays، و 5 roles، و agentless، و idempotent.", why: "فصل المسؤوليات، والتشغيل المتكرر آمن.", made: "`ansible/`.", files: "ansible/", conn: "بعدها `shop-pipeline TARGET_ENV=aws`.", res: "playbook سليم.", ver: "فحص ثابت بس (syntax-check، و list-tasks).", ch: "مفيش سيرفرات حقيقية نجرّب عليها." },
    { t: "11. البروفة والعرض (Part 9)", before: "كل جزء اتجرّب لوحده.", need: "نجرّب كله مع بعض في وقت محدد.", dec: "`demo-preflight.sh` و `rehearsal.sh` (PASS/FAIL + log).", why: "دليل واحد قابل يتعاد.", made: "السكربتين، والمتجر الجديد.", files: "scripts/", conn: "بيجمع كل الأجزاء.", res: "كل الخطوات نجحت.", ver: "4 ديسمبر: READY، و 2←4، و 3802 من 3802 طلب 200، و firing، و 47 مورد.", ch: "Ctrl+Z ساب `ERROR_RATE` مفتوح، والـ IPv6 في WSL، والـ tag `:dev` محتاج restart." }
  ]
};

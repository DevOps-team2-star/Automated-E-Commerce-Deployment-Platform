# 10 · بنك الأسئلة

> كل سؤال متقسم كده: السؤال بالإنجليزي زي ما اللجنة هتقوله، وبعدين معناه بالمصري، وإيه اللي بيختبره، وإجابة شفهية، والشرح التقني، والدليل في الريبو، وسؤال المتابعة، والفخ، والحد اللي لازم تعترف بيه. ابني إجابتك بالـ 6 خطوات: افهم السؤال ← حدد المفهوم ← اشرحه ببساطة ← اربطه بمشروعنا ← اذكر الدليل ← قول الحد.

## مستويات الصعوبة
- **1:** Beginner
- **2:** Intermediate
- **3:** Advanced
- **4:** Examiner Challenge

## الجزء 1: الأسئلة بس (جاوب بصوت عالي الأول)
### أسئلة عامة لكل الفريق
1. Explain your project in two minutes. What part is your work?  _(عايزين يعرفوا إنكم فاهمين المشروع كله، وفاصلين بين اللي جالكم جاهز واللي عملتوه.)_
2. Trace one request from the browser to the database and back.  _(امشي بطلب واحد خطوة بخطوة.)_ · متقاطع
3. What is the single biggest limitation of your project?  _(إيه أضعف حاجة عندكم؟)_
4. If users grow ten times, what breaks first and how do you fix it?  _(لو الزباين زادوا 10 أضعاف؟)_
5. Did you use AI tools? How did you verify the result?  _(استخدمتوا AI؟ وإزاي اتأكدتوا؟)_
6. How did you organise the work in Git?  _(الشغل في Git كان إزاي؟)_

### عضو A: الافتتاح والتطبيق و Nginx
1. How do you prevent two customers buying the last item at the same time?  _(إزاي بتمنعوا البيع الزيادة؟)_
2. Does your rate limit protect checkouts made from the storefront?  _(الـ limit بيحمي الـ checkout؟ (سؤال فخ))_
3. Why plain Nginx and not an Ingress controller?  _(ليه مش Ingress؟)_
4. (to opening member) Which file decides that a broken release never gets traffic?  _(سؤال «فين» لعضو A.)_ · متقاطع
5. Show us the rate limit working. What status code do you get and why?  _(وريني الـ limit شغال.)_
6. Why four services and not one application?  _(ليه 4 خدمات؟)_

### عضو Docker
1. What is the difference between an image and a container?  _(image و container؟)_
2. Why multi-stage Dockerfiles? What is in the final image?  _(ليه مرحلتين؟)_
3. Why does gunicorn run with one worker and eight threads?  _(ليه worker واحد؟)_
4. Why does only Nginx publish a port in compose?  _(ليه nginx بس؟)_
5. (to Docker member) What does Kubernetes add on top of Docker?  _(سؤال Kubernetes لعضو Docker.)_ · متقاطع
6. (to Docker member) Where is the Terraform state stored?  _(سؤال Terraform لعضو Docker.)_ · متقاطع
7. Why is the image tag the git SHA and never latest?  _(ليه مش latest؟)_
8. What does depends_on with service_healthy guarantee, and what not?  _(depends_on بيضمن إيه؟)_

### عضو Kubernetes (وهو مشغّل الديمو)
1. What is the difference between a readiness and a liveness probe?  _(الفرق بين الفحصين.)_
2. How did the HPA decide the replica count in your rehearsal? Do the math.  _(احسب.)_
3. Why does scale-down take a couple of minutes?  _(ليه التقليل متأخر؟)_
4. Why is there no replicas field in web.yaml?  _(ليه مفيش replicas؟)_
5. Are Kubernetes Secrets encrypted? Where is the DB password?  _(الأسرار متشفرة؟)_
6. (to Kubernetes member) What happens in the pipeline after kubectl apply?  _(سؤال CI/CD لعضو Kubernetes.)_ · متقاطع
7. Delete a web pod now and show recovery.  _(امسح pod قدامنا.)_
8. Show me which commit is running.  _(وريني الـ commit.)_
9. What is Kustomize and what differs between your local and aws overlays?  _(الفرق بين الـ overlays.)_
10. What does the PodDisruptionBudget protect against? Not against what?  _(الـ PDB بيحمي من إيه؟)_
11. Why is the local database a StatefulSet and not a Deployment?  _(ليه StatefulSet؟)_

### عضو B: المراقبة و Terraform/AWS
1. And on AWS, how does traffic reach the pods?  _(نفس الرحلة بس على AWS.)_
2. How does an alert move from inactive to pending to firing?  _(إزاي التنبيه بيضرب؟)_
3. Who gets notified when an alert fires?  _(مين بيوصله التنبيه؟)_
4. What is Terraform state and where is yours?  _(إيه الـ state؟)_
5. Someone changed a security group in the console. What happens?  _(لو حد غيّر من الـ console؟)_
6. Did you deploy to AWS? What did the emulator prove and not prove?  _(نزلتوا على AWS بجد؟)_
7. Why no NAT gateway, and why EC2 + k3s instead of EKS?  _(ليه مفيش NAT ولا EKS؟)_
8. (to monitoring/Terraform member) Where is the rate limit configured?  _(سؤال «فين» لعضو B.)_ · متقاطع
9. How does Prometheus know which pods to scrape?  _(Prometheus عرف منين؟)_
10. What are the golden signals and where are they in your dashboards?  _(إيه الـ golden signals؟)_
11. Why is the state bucket created by a separate bootstrap?  _(ليه bootstrap لوحده؟)_
12. What validations did you add to the variables, and why?  _(الـ validations.)_

### Kareem: CI/CD + Ansible
1. Walk through your seven pipeline stages and what each one catches.  _(اشرح المراحل.)_
2. If Lint fails, does Jenkins roll back?  _(Lint فشل، فيه rollback؟)_
3. What exactly does the metric gate do?  _(الـ metric gate بيعمل إيه؟)_
4. A release passes readiness but shows wrong prices. What happens?  _(نسخة Ready بس غلط.)_
5. What does Git say is deployed right now?  _(Git عارف إيه اللي منشور؟)_
6. Why Jenkins and not GitHub Actions?  _(ليه Jenkins؟)_
7. What is idempotency and how is it ensured in your playbook?  _(يعني إيه idempotent؟)_
8. Why Ansible after Terraform instead of doing everything in Terraform?  _(ليه مش Terraform كله؟)_
9. How does the app reach RDS without code changes?  _(التطبيق بيوصل لـ RDS إزاي؟)_
10. (to Kareem) What is in the final Docker image and why is it non-root?  _(سؤال Docker لـ Kareem.)_ · متقاطع
11. How are Jenkins jobs and credentials created? Are secrets in Git?  _(الـ jobs والأسرار.)_
12. What does infra-destroy do every night, and why?  _(الـ destroy بالليل.)_
13. Why is Ansible called agentless, and how does it reach the servers?  _(يعني إيه agentless؟)_

## الجزء 2: الأسئلة بالإجابات
## أسئلة عامة لكل الفريق

### Explain your project in two minutes. What part is your work?
_عايزين يعرفوا إنكم فاهمين المشروع كله، وفاصلين بين اللي جالكم جاهز واللي عملتوه._  ·  **كل الفريق**  ·  1 Beginner  ·  عام

- **بيختبر إيه:** الوضوح والأمانة.
- **الإجابة الشفهية:** المتجر جالنا جاهز بـ 4 خدمات. إحنا عملنا المنصة: نغلّفه بـ Docker، ونشغّله ونكبّره بـ Kubernetes، ونراقبه بـ Prometheus، وننشر أي تعديل بـ Jenkins مع rollback أوتوماتيك، ونوصف AWS بـ Terraform و Ansible. وجربناها: صفر أخطاء وقت نسخة بايظة، والـ pods من 2 لـ 4.
- **التفصيل التقني:** الطبقات الأربعة: SHIP، و RUN، و OBSERVE، و PROVISION.
- **الدليل:** `app/*/app.py` (Provided code)، و README Deliverables.
- **سؤال المتابعة:** Trace one request from the browser to the database and back.
- **الفخ:** إنك تقول إننا كتبنا التطبيق.
- **الحد اللي تعترف بيه:** AWS على المحاكي بس.

### Trace one request from the browser to the database and back.
_امشي بطلب واحد خطوة بخطوة._  ·  **كل الفريق**  ·  2 Intermediate  ·  عام  ·  متقاطع

- **بيختبر إيه:** فهم الشبكة والخدمات.
- **الإجابة الشفهية:** المتصفح على 8888 ← k3d LB على 80 ← Service nginx ← pod nginx على 8080 ← `location /` ← Service web ← web بينادي `search:8081/products` ← search بيعمل SELECT من PostgreSQL ← JSON ← web يرسم HTML.
- **التفصيل التقني:** Kubernetes DNS بيحوّل `search` لـ ClusterIP، و kube-proxy بيوصّله لـ pod جاهز.
- **الدليل:** `nginx/default.conf`، و `k8s/base/configmap.yaml`، و `app/web/app.py`.
- **سؤال المتابعة:** And on AWS, how does traffic reach the pods?
- **الفخ:** إنك تقول إن المتصفح بيكلم search مباشرة.
- **الحد اللي تعترف بيه:** —

### What is the single biggest limitation of your project?
_إيه أضعف حاجة عندكم؟_  ·  **كل الفريق**  ·  4 Examiner Challenge  ·  عام

- **بيختبر إيه:** الصراحة والوعي الهندسي.
- **الإجابة الشفهية:** AWS ما اتشغلش على حساب حقيقي: Terraform على المحاكي، و Ansible فحص ثابت بس. وتقنيًا قاعدة البيانات نسخة واحدة، وكل طلب بيفتح اتصال جديد.
- **التفصيل التقني:** الـ SPOF: الـ DB، والـ k3s server.
- **الدليل:** PROGRESS، و `app/*/app.py` (connect per request).
- **سؤال المتابعة:** If users grow ten times, what breaks first and how do you fix it?
- **الفخ:** إنك تقول «مفيش».
- **الحد اللي تعترف بيه:** اذكرها بثقة.

### If users grow ten times, what breaks first and how do you fix it?
_لو الزباين زادوا 10 أضعاف؟_  ·  **كل الفريق**  ·  4 Examiner Challenge  ·  عام

- **بيختبر إيه:** التفكير في الـ scalability.
- **الإجابة الشفهية:** الـ HPA هيكبّر web و search لحد 6، بس قاعدة البيانات هتقع الأول. الحل: PgBouncer، و RDS Multi-AZ، و read replicas، وزيادة الـ agents، والـ HPA لـ payment كمان.
- **التفصيل التقني:** connection-per-request و single instance.
- **الدليل:** `hpa.yaml`، و `app/search/app.py:27`.
- **الفخ:** إنك تقول إن الـ HPA هيحل كل حاجة.
- **الحد اللي تعترف بيه:** ماعملناش load test على الحجم ده.

### Did you use AI tools? How did you verify the result?
_استخدمتوا AI؟ وإزاي اتأكدتوا؟_  ·  **كل الفريق**  ·  3 Advanced  ·  عام

- **بيختبر إيه:** النزاهة.
- **الإجابة الشفهية:** أيوه، وده باين في الـ Git (commits عليها «via Claude»). كل جزء اتشغّل على اللابتوب واتجرّب بأمر محدد، والنتيجة اتسجلت في `docs/PROGRESS.md`، ولقينا مشاكل حقيقية وصلّحناها: port 8080، والـ HPA cap، والـ IPv6، والـ tag `:dev`.
- **التفصيل التقني:** Timeline 26 نوفمبر – 4 ديسمبر.
- **الدليل:** git log، و PROGRESS.
- **الفخ:** إنك تنكر.
- **الحد اللي تعترف بيه:** —

### How did you organise the work in Git?
_الشغل في Git كان إزاي؟_  ·  **كل الفريق**  ·  2 Intermediate  ·  عام

- **بيختبر إيه:** طريقة الشغل.
- **الإجابة الشفهية:** branch لكل جزء (`feat/part-N-<name>`)، و PR، ودمج squash على main، و release v1.0.0. والتحقق من كل جزء متسجّل في `docs/PROGRESS.md`.
- **التفصيل التقني:** أكتر من 35 PR متدمجين.
- **الدليل:** GitHub PRs، و CLAUDE.md.
- **سؤال المتابعة:** Did you use AI tools? How did you verify the result?
- **الفخ:** إنك تقول إن كل واحد عمل commits كتير لو مش صح.
- **الحد اللي تعترف بيه:** أغلب الـ commits من حساب واحد.

## عضو A: الافتتاح والتطبيق و Nginx

### How do you prevent two customers buying the last item at the same time?
_إزاي بتمنعوا البيع الزيادة؟_  ·  **عضو A: الافتتاح والتطبيق و Nginx**  ·  2 Intermediate  ·  التطبيق

- **بيختبر إيه:** فهم الـ transactions.
- **الإجابة الشفهية:** payment بيعمل `SELECT … FOR UPDATE` جوه transaction، فالصف بيتقفل. التاني بيستنى، وبعدين يلاقي المخزون خلص فياخد 409.
- **التفصيل التقني:** row-level lock لحد الـ COMMIT.
- **الدليل:** `app/payment/app.py` (`FOR UPDATE`).
- **الفخ:** إنك تقول إنه اتجرّب تحت ضغط.
- **الحد اللي تعترف بيه:** موجود في الكود الجاهز، وما اتعملوش load test.

### Does your rate limit protect checkouts made from the storefront?
_الـ limit بيحمي الـ checkout؟ (سؤال فخ)_  ·  **عضو A: الافتتاح والتطبيق و Nginx**  ·  4 Examiner Challenge  ·  Nginx

- **بيختبر إيه:** فهم الشبكة الداخلية.
- **الإجابة الشفهية:** لأ. الـ limit على المسار العام `/api/payment/`. الواجهة بتكلم payment جوه الـ cluster مباشرة عن طريق `PAYMENT_URL`، فمابتعديش على Nginx. الحل نحط limit على `/checkout`.
- **التفصيل التقني:** `PAYMENT_URL=http://payment:8082`.
- **الدليل:** `k8s/base/configmap.yaml`، و `nginx/default.conf`.
- **سؤال المتابعة:** Why plain Nginx and not an Ingress controller?
- **الفخ:** إنك تقول أيوه.
- **الحد اللي تعترف بيه:** حد معروف.

### Why plain Nginx and not an Ingress controller?
_ليه مش Ingress؟_  ·  **عضو A: الافتتاح والتطبيق و Nginx**  ·  3 Advanced  ·  Nginx

- **بيختبر إيه:** القرار والبدائل.
- **الإجابة الشفهية:** الخطة الأصلية كانت ingress-nginx، بس اتقفل في مارس 2026 ومفيش تحديثات أمنية. فشغّلنا نفس Nginx بتاع compose كـ Deployment، ونفس الملف في المكانين.
- **التفصيل التقني:** Traefik مقفول في k3s (`--disable traefik`).
- **الدليل:** PROGRESS «Deviations»، و CLAUDE.md.
- **الفخ:** —
- **الحد اللي تعترف بيه:** الـ routing بنكتبه بإيدنا.

### (to opening member) Which file decides that a broken release never gets traffic?
_سؤال «فين» لعضو A._  ·  **عضو A: الافتتاح والتطبيق و Nginx**  ·  3 Advanced  ·  متقاطع  ·  متقاطع

- **بيختبر إيه:** معرفة مكان الحاجات.
- **الإجابة الشفهية:** `k8s/base/web.yaml`: الـ readinessProbe و `maxUnavailable: 0`.
- **التفصيل التقني:** —
- **الدليل:** `k8s/base/web.yaml`.
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### Show us the rate limit working. What status code do you get and why?
_وريني الـ limit شغال._  ·  **عضو A: الافتتاح والتطبيق و Nginx**  ·  2 Intermediate  ·  Nginx

- **بيختبر إيه:** الفهم العملي.
- **الإجابة الشفهية:** `./scripts/nginx-demo.sh` بيضرب `/api/payment/` بسرعة: أول طلبات بتعدّي (10 في الثانية + burst 20)، وبعدها Nginx بيرد 429 Too Many Requests من غير ما يوصّل لـ payment أصلًا.
- **التفصيل التقني:** `limit_req_status 429`، و `nodelay` يعني الـ burst بيعدّي فورًا من غير تأخير.
- **الدليل:** `nginx/default.conf`، و `scripts/nginx-demo.sh`.
- **سؤال المتابعة:** Does your rate limit protect checkouts made from the storefront?
- **الفخ:** إنك تقول 503.
- **الحد اللي تعترف بيه:** الحد لكل IP، ولو ورا NAT كله هيبان IP واحد.

### Why four services and not one application?
_ليه 4 خدمات؟_  ·  **عضو A: الافتتاح والتطبيق و Nginx**  ·  1 Beginner  ·  التطبيق

- **بيختبر إيه:** فهم الـ microservices.
- **الإجابة الشفهية:** التطبيق جالنا كده. والميزة لينا: نكبّر search لوحده (هو اللي بيحرق CPU)، وننشر web من غير ما نلمس payment، والـ readiness لكل واحد لوحده.
- **التفصيل التقني:** كل خدمة ليها Dockerfile و Deployment و Service.
- **الدليل:** `app/`، و `k8s/base/`.
- **سؤال المتابعة:** Trace one request from the browser to the database and back.
- **الفخ:** إنك تقول إننا اللي قسمناه.
- **الحد اللي تعترف بيه:** تعقيد أكتر: شبكة، و 4 images، و 4 deployments.

## عضو Docker

### What is the difference between an image and a container?
_image و container؟_  ·  **عضو Docker**  ·  1 Beginner  ·  Docker

- **بيختبر إيه:** الأساسيات.
- **الإجابة الشفهية:** الـ image قالب للقراية بس، متكوّن من layers. والـ container نسخة شغالة منه، ليها process و network.
- **التفصيل التقني:** namespaces و cgroups.
- **الدليل:** `app/*/Dockerfile`.
- **سؤال المتابعة:** Why multi-stage Dockerfiles? What is in the final image?
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### Why multi-stage Dockerfiles? What is in the final image?
_ليه مرحلتين؟_  ·  **عضو Docker**  ·  2 Intermediate  ·  Docker

- **بيختبر إيه:** التحسين والأمان.
- **الإجابة الشفهية:** المرحلة الأولى بتسطّب المكتبات، والتانية نضيفة وفيها المكتبات و app.py بس، و USER 10001، و HEALTHCHECK. كده أصغر ومافيهاش أدوات بناء.
- **التفصيل التقني:** `COPY --from=builder /install /usr/local`.
- **الدليل:** `app/web/Dockerfile`.
- **سؤال المتابعة:** Why does gunicorn run with one worker and eight threads?
- **الفخ:** —
- **الحد اللي تعترف بيه:** مفيش scanning، وماستخدمناش distroless.

### Why does gunicorn run with one worker and eight threads?
_ليه worker واحد؟_  ·  **عضو Docker**  ·  3 Advanced  ·  Docker

- **بيختبر إيه:** فهم التكامل مع المراقبة.
- **الإجابة الشفهية:** عدادات Prometheus جوه ذاكرة كل process. لو فيه أكتر من worker، كل scrape بيقرا worker مختلف والأرقام تتلخبط. فبنكبّر بالـ pods.
- **التفصيل التقني:** البديل: prometheus_client multiprocess mode.
- **الدليل:** تعليق في `app/web/Dockerfile`.
- **الفخ:** —
- **الحد اللي تعترف بيه:** throughput أقل لكل pod.

### Why does only Nginx publish a port in compose?
_ليه nginx بس؟_  ·  **عضو Docker**  ·  2 Intermediate  ·  Docker

- **بيختبر إيه:** الأمان.
- **الإجابة الشفهية:** الخدمات الداخلية مش محتاجة تبان من بره. كلهم بيتكلموا جوه شبكة compose بالأسماء.
- **التفصيل التقني:** `ports:` على nginx بس.
- **الدليل:** `docker/docker-compose.yml`.
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### (to Docker member) What does Kubernetes add on top of Docker?
_سؤال Kubernetes لعضو Docker._  ·  **عضو Docker**  ·  2 Intermediate  ·  متقاطع  ·  متقاطع

- **بيختبر إيه:** العلاقة.
- **الإجابة الشفهية:** Docker بيشغّل container. Kubernetes بيشغّل كتير على كذا سيرفر، ويعيد تشغيل اللي يقع، ويكبّر بالـ HPA، ويحدّث من غير ما يقع.
- **التفصيل التقني:** desired state.
- **الدليل:** `k8s/`.
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### (to Docker member) Where is the Terraform state stored?
_سؤال Terraform لعضو Docker._  ·  **عضو Docker**  ·  3 Advanced  ·  متقاطع  ·  متقاطع

- **بيختبر إيه:** الفهم العام.
- **الإجابة الشفهية:** في S3 bucket عليه lock (`use_lockfile`). الملف `terraform/envs/demo/versions.tf`.
- **التفصيل التقني:** —
- **الدليل:** —
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### Why is the image tag the git SHA and never latest?
_ليه مش latest؟_  ·  **عضو Docker**  ·  2 Intermediate  ·  Docker

- **بيختبر إيه:** الـ traceability.
- **الإجابة الشفهية:** `latest` بيتغير، فماتعرفش إيه اللي شغال، والـ rollback مالوش هدف. الـ SHA (8 حروف) بيربط كل pod بـ commit بالظبط. وده مكتوب كقاعدة في CLAUDE.md.
- **التفصيل التقني:** `git rev-parse --short=8 HEAD` في مرحلة Checkout.
- **الدليل:** `jenkins/Jenkinsfile`، و `CLAUDE.md`.
- **سؤال المتابعة:** Show me which commit is running.
- **الفخ:** —
- **الحد اللي تعترف بيه:** محليًا الـ tag `dev` (من `local-k8s-up.sh`)، وده سبب الـ rollout restart.

### What does depends_on with service_healthy guarantee, and what not?
_depends_on بيضمن إيه؟_  ·  **عضو Docker**  ·  3 Advanced  ·  Docker

- **بيختبر إيه:** فهم الـ healthchecks.
- **الإجابة الشفهية:** بيضمن إن compose مايبدأش web غير لما search و payment يبقوا healthy، وهما مايبدأوش غير لما الـ DB تعدّي `pg_isready`. مابيضمنش إنها تفضل شغالة بعد كده: ده دور `restart: unless-stopped`، وفي Kubernetes دور الـ probes.
- **التفصيل التقني:** HEALTHCHECK في الـ Dockerfile + healthcheck في compose.
- **الدليل:** `docker/docker-compose.yml`.
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

## عضو Kubernetes (وهو مشغّل الديمو)

### What is the difference between a readiness and a liveness probe?
_الفرق بين الفحصين._  ·  **عضو Kubernetes (وهو مشغّل الديمو)**  ·  1 Beginner  ·  Kubernetes

- **بيختبر إيه:** الأساسيات.
- **الإجابة الشفهية:** readiness: الـ pod ياخد طلبات؟ لو لأ، يتشال من الـ Service من غير ما يتقتل. liveness: عايش؟ لو لأ، restart. في web الـ readiness بتفشل لو search واقع أو `FAIL_READY=true`.
- **التفصيل التقني:** periodSeconds 5 و failureThreshold 3، والتانية initialDelay 10.
- **الدليل:** `k8s/base/web.yaml`.
- **سؤال المتابعة:** How did the HPA decide the replica count in your rehearsal? Do the math.
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### How did the HPA decide the replica count in your rehearsal? Do the math.
_احسب._  ·  **عضو Kubernetes (وهو مشغّل الديمو)**  ·  2 Intermediate  ·  Kubernetes

- **بيختبر إيه:** فهم الآلية.
- **الإجابة الشفهية:** النسبة = الـ CPU ÷ الـ request (100m). والمطلوب = ceil(2 × 249 ÷ 60) = 9، والسقف المحلي 4، فبقوا 4. حصل الساعة 14:41:59.
- **التفصيل التقني:** autoscaling/v2، و metrics-server.
- **الدليل:** `k8s/base/hpa.yaml`، و `hpa-patch.yaml`.
- **سؤال المتابعة:** Why does scale-down take a couple of minutes?
- **الفخ:** إنك تقول 6 محليًا.
- **الحد اللي تعترف بيه:** —

### Why does scale-down take a couple of minutes?
_ليه التقليل متأخر؟_  ·  **عضو Kubernetes (وهو مشغّل الديمو)**  ·  3 Advanced  ·  Kubernetes

- **بيختبر إيه:** الـ stabilization.
- **الإجابة الشفهية:** حطينا نافذة استقرار 120 ثانية: الـ HPA بياخد أعلى توصية في آخر دقيقتين، عشان مايتذبذبش. وفوقها تأخير قراية الأرقام.
- **التفصيل التقني:** الافتراضي 300 ثانية.
- **الدليل:** `hpa.yaml`: `stabilizationWindowSeconds: 120`.
- **سؤال المتابعة:** Why is there no replicas field in web.yaml?
- **الفخ:** إنك تقول 5 دقايق.
- **الحد اللي تعترف بيه:** —

### Why is there no replicas field in web.yaml?
_ليه مفيش replicas؟_  ·  **عضو Kubernetes (وهو مشغّل الديمو)**  ·  3 Advanced  ·  Kubernetes

- **بيختبر إيه:** فهم الـ ownership.
- **الإجابة الشفهية:** الـ HPA هو المالك. لو كتبنا 2، أي `kubectl apply` كان هيرجّع العدد لـ 2 حتى لو الـ HPA كان مكبّره.
- **التفصيل التقني:** declarative apply.
- **الدليل:** تعليق في `web.yaml`.
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### Are Kubernetes Secrets encrypted? Where is the DB password?
_الأسرار متشفرة؟_  ·  **عضو Kubernetes (وهو مشغّل الديمو)**  ·  4 Examiner Challenge  ·  Kubernetes

- **بيختبر إيه:** الأمان.
- **الإجابة الشفهية:** base64 بس، ومش متشفرة at rest في k3s الافتراضي. محليًا الـ Secret بيتعمل من `docker/.env` بسكربت. وعلى AWS من Jenkins credential عن طريق Ansible.
- **التفصيل التقني:** Recommendation: encryption at rest، أو External Secrets.
- **الدليل:** `scripts/local-k8s-up.sh`، و `ansible/roles/app_config`.
- **الفخ:** إنك تقول إنها متشفرة.
- **الحد اللي تعترف بيه:** —

### (to Kubernetes member) What happens in the pipeline after kubectl apply?
_سؤال CI/CD لعضو Kubernetes._  ·  **عضو Kubernetes (وهو مشغّل الديمو)**  ·  2 Intermediate  ·  متقاطع  ·  متقاطع

- **بيختبر إيه:** العلاقة.
- **الإجابة الشفهية:** Verify بيعمل `rollout status` لكل خدمة لحد 150 ثانية، وبعدين smoke test، وبعدين metric gate. ولو فشل، `rollout undo`. وده معتمد على الـ readiness اللي أنا شرحتها.
- **التفصيل التقني:** —
- **الدليل:** `Jenkinsfile`.
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### Delete a web pod now and show recovery.
_امسح pod قدامنا._  ·  **عضو Kubernetes (وهو مشغّل الديمو)**  ·  4 Examiner Challenge  ·  الديمو

- **بيختبر إيه:** الثقة العملية.
- **الإجابة الشفهية:** `kubectl -n shop delete pod <web-pod>` ثم `kubectl -n shop get pods -w`: الـ ReplicaSet بيعمل pod جديد، والمتجر شغال طول الوقت لأن فيه pod تاني Ready.
- **التفصيل التقني:** self-healing.
- **الدليل:** —
- **سؤال المتابعة:** Show me which commit is running.
- **الفخ:** إنك تمسح الـ db pod.
- **الحد اللي تعترف بيه:** —

### Show me which commit is running.
_وريني الـ commit._  ·  **عضو Kubernetes (وهو مشغّل الديمو)**  ·  3 Advanced  ·  الديمو

- **بيختبر إيه:** التتبع.
- **الإجابة الشفهية:** `kubectl -n shop get deploy web -o wide`. لو اتنشر بالـ pipeline هتلاقي الـ tag هو الـ SHA. ولو بـ `local-k8s-up.sh` هيبقى `dev`. لازم تعرف إنت في أنهي حالة.
- **التفصيل التقني:** —
- **الدليل:** —
- **الفخ:** إنك تقول SHA وهو dev.
- **الحد اللي تعترف بيه:** —

### What is Kustomize and what differs between your local and aws overlays?
_الفرق بين الـ overlays._  ·  **عضو Kubernetes (وهو مشغّل الديمو)**  ·  2 Intermediate  ·  Kubernetes

- **بيختبر إيه:** إدارة البيئات.
- **الإجابة الشفهية:** base فيه كل المشترك. local بيزوّد Postgres StatefulSet، و patch للـ HPA (ماكس 4)، و images محلية. aws بيستخدم RDS (عن طريق ExternalName من Ansible)، و db-init Job، و images من Docker Hub، و NodePort 30080.
- **التفصيل التقني:** `kustomize build k8s/overlays/{local,aws}` بيتعمل في Lint.
- **الدليل:** `k8s/overlays/`.
- **سؤال المتابعة:** Why is there no replicas field in web.yaml?
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### What does the PodDisruptionBudget protect against? Not against what?
_الـ PDB بيحمي من إيه؟_  ·  **عضو Kubernetes (وهو مشغّل الديمو)**  ·  3 Advanced  ·  Kubernetes

- **بيختبر إيه:** الـ availability.
- **الإجابة الشفهية:** `minAvailable: 1`: لو حد عمل drain لـ node (صيانة)، Kubernetes مش هيشيل آخر pod جاهز. مابيحميش من crash أو node بتقع فجأة: ده دور الـ replicas والـ ReplicaSet.
- **التفصيل التقني:** voluntary vs involuntary disruptions.
- **الدليل:** `k8s/base/pdb.yaml`.
- **الفخ:** إنك تقول إنه بيمنع أي توقف.
- **الحد اللي تعترف بيه:** —

### Why is the local database a StatefulSet and not a Deployment?
_ليه StatefulSet؟_  ·  **عضو Kubernetes (وهو مشغّل الديمو)**  ·  2 Intermediate  ·  Kubernetes

- **بيختبر إيه:** الـ stateful workloads.
- **الإجابة الشفهية:** قاعدة البيانات محتاجة اسم ثابت (`db-0`) ومساحة تخزين تفضل لو الـ pod اتعاد (PVC بـ 1Gi). الـ Deployment بيعامل الـ pods كأنها نسخ شبه بعض.
- **التفصيل التقني:** volumeClaimTemplates.
- **الدليل:** `k8s/overlays/local/postgres.yaml`.
- **الفخ:** إنك تقول إنها HA.
- **الحد اللي تعترف بيه:** نسخة واحدة، ومفيش backup محلي.

## عضو B: المراقبة و Terraform/AWS

### And on AWS, how does traffic reach the pods?
_نفس الرحلة بس على AWS._  ·  **عضو B: المراقبة و Terraform/AWS**  ·  2 Intermediate  ·  AWS

- **بيختبر إيه:** فهم الـ ALB والـ NodePort.
- **الإجابة الشفهية:** الـ ALB على port 80، وبيبعت لـ target group على NodePort 30080 على كل سيرفر، وده Nginx، والباقي زي المحلي.
- **التفصيل التقني:** Service nginx فيها `nodePort: 30080`، و health check على `/healthz`.
- **الدليل:** `k8s/base/nginx.yaml`، و `terraform/modules/loadbalancer`.
- **سؤال المتابعة:** Did you deploy to AWS? What did the emulator prove and not prove?
- **الفخ:** إنك تقول إنه شغال دلوقتي على AWS.
- **الحد اللي تعترف بيه:** متصمم ومتجرّب على المحاكي بس.

### How does an alert move from inactive to pending to firing?
_إزاي التنبيه بيضرب؟_  ·  **عضو B: المراقبة و Terraform/AWS**  ·  2 Intermediate  ·  المراقبة

- **بيختبر إيه:** فهم الـ rules.
- **الإجابة الشفهية:** Prometheus بيقيّم القاعدة كل 15 ثانية. لو نسبة الـ 5xx عدّت 5%، الحالة بتبقى pending. ولو فضلت كده دقيقتين (`for: 2m`)، بتبقى firing. في البروفة: الساعة 14:49:07 ثم 14:51:07.
- **التفصيل التقني:** rate() على 5 دقايق، لكل خدمة.
- **الدليل:** `monitoring/alerts-shop.yaml`.
- **سؤال المتابعة:** Who gets notified when an alert fires?
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### Who gets notified when an alert fires?
_مين بيوصله التنبيه؟_  ·  **عضو B: المراقبة و Terraform/AWS**  ·  4 Examiner Challenge  ·  المراقبة

- **بيختبر إيه:** الصراحة.
- **الإجابة الشفهية:** محدش أوتوماتيك لسه. Alertmanager موجود بس مفيش receiver. التنبيه بيبان في Prometheus و Alertmanager. وإضافة email أو Slack تعديل صغير.
- **التفصيل التقني:** receivers في values.
- **الدليل:** `monitoring/values.yaml`.
- **الفخ:** إنك تقول إيميل.
- **الحد اللي تعترف بيه:** حد معروف.

### What is Terraform state and where is yours?
_إيه الـ state؟_  ·  **عضو B: المراقبة و Terraform/AWS**  ·  2 Intermediate  ·  Terraform

- **بيختبر إيه:** الأساسيات.
- **الإجابة الشفهية:** دفتر Terraform اللي فيه هو عمل إيه. بيستخدمه عشان يحسب الـ plan. بتاعنا في S3 bucket متشفّر ومتنسخ، وعليه `use_lockfile`، والـ bucket ده بيتعمل في bootstrap منفصل مابيتمسحش.
- **التفصيل التقني:** Terraform ≥ 1.10.
- **الدليل:** `terraform/envs/demo/versions.tf`.
- **سؤال المتابعة:** Someone changed a security group in the console. What happens?
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### Someone changed a security group in the console. What happens?
_لو حد غيّر من الـ console؟_  ·  **عضو B: المراقبة و Terraform/AWS**  ·  3 Advanced  ·  Terraform

- **بيختبر إيه:** فهم الـ drift.
- **الإجابة الشفهية:** ده اسمه drift. الـ `terraform plan` الجاي هيبيّن الفرق ويقترح يرجّعه زي الكود.
- **التفصيل التقني:** refresh يقارن الـ state بالواقع.
- **الدليل:** —
- **سؤال المتابعة:** Did you deploy to AWS? What did the emulator prove and not prove?
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### Did you deploy to AWS? What did the emulator prove and not prove?
_نزلتوا على AWS بجد؟_  ·  **عضو B: المراقبة و Terraform/AWS**  ·  4 Examiner Challenge  ·  Terraform

- **بيختبر إيه:** الصراحة والدقة.
- **الإجابة الشفهية:** لأ، مش على حساب حقيقي. عملنا apply و destroy كاملين على MiniStack: 47 مورد. ده بيثبت الـ modules، والمتغيرات، والـ validations، والـ state، والـ outputs. مابيثبتش الشبكة الحقيقية ولا IAM ولا إن السيرفرات بتقوم.
- **التفصيل التقني:** endpoint `localhost:4566`.
- **الدليل:** `terraform/emulator.sh`.
- **سؤال المتابعة:** Why no NAT gateway, and why EC2 + k3s instead of EKS?
- **الفخ:** إنك تقول «نازلين على AWS».
- **الحد اللي تعترف بيه:** صريح.

### Why no NAT gateway, and why EC2 + k3s instead of EKS?
_ليه مفيش NAT ولا EKS؟_  ·  **عضو B: المراقبة و Terraform/AWS**  ·  3 Advanced  ·  Terraform

- **بيختبر إيه:** التكلفة والـ trade-offs.
- **الإجابة الشفهية:** الاتنين بيتحاسبوا بالساعة. فالسيرفرات في public subnets، و SSH من IP واحد بس. العيب إننا بنشغّل الـ control plane بنفسنا، و server واحد.
- **التفصيل التقني:** admin_cidr validation.
- **الدليل:** `modules/network`، و `variables.tf`.
- **الفخ:** —
- **الحد اللي تعترف بيه:** SPOF.

### (to monitoring/Terraform member) Where is the rate limit configured?
_سؤال «فين» لعضو B._  ·  **عضو B: المراقبة و Terraform/AWS**  ·  2 Intermediate  ·  متقاطع  ·  متقاطع

- **بيختبر إيه:** معرفة مكان الحاجات.
- **الإجابة الشفهية:** `nginx/default.conf`: `limit_req_zone` بـ 10r/s، و `burst=20 nodelay` على `/api/payment/`.
- **التفصيل التقني:** —
- **الدليل:** `nginx/default.conf`.
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### How does Prometheus know which pods to scrape?
_Prometheus عرف منين؟_  ·  **عضو B: المراقبة و Terraform/AWS**  ·  2 Intermediate  ·  المراقبة

- **بيختبر إيه:** الـ service discovery.
- **الإجابة الشفهية:** بـ ServiceMonitor: object بيختار الـ Services بالـ label، وبيقول scrape على port اسمه http، والـ path `/metrics` كل 15 ثانية. فأي pod جديد عمله الـ HPA بيتقرا لوحده.
- **التفصيل التقني:** Prometheus Operator من kube-prometheus-stack.
- **الدليل:** `monitoring/servicemonitor-shop.yaml`.
- **سؤال المتابعة:** How does an alert move from inactive to pending to firing?
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### What are the golden signals and where are they in your dashboards?
_إيه الـ golden signals؟_  ·  **عضو B: المراقبة و Terraform/AWS**  ·  1 Beginner  ·  المراقبة

- **بيختبر إيه:** مفاهيم المراقبة.
- **الإجابة الشفهية:** Latency، و Traffic، و Errors، و Saturation. عندنا لوحة Golden Signals فيها الـ 4، ولوحة Scaling فيها الـ replicas والـ CPU. واللوحات مولّدة بكود Python.
- **التفصيل التقني:** histogram للـ latency، و rate() للـ traffic.
- **الدليل:** `monitoring/dashboards/generate.py`.
- **سؤال المتابعة:** Who gets notified when an alert fires?
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### Why is the state bucket created by a separate bootstrap?
_ليه bootstrap لوحده؟_  ·  **عضو B: المراقبة و Terraform/AWS**  ·  2 Intermediate  ·  Terraform

- **بيختبر إيه:** مشكلة البيضة والفرخة.
- **الإجابة الشفهية:** الـ state لازم يتحفظ في bucket، والـ bucket نفسه لازم يتعمل قبل `terraform init`. فـ bootstrap بيعمله مرة واحدة، و `infra-destroy` عمره ما بيمسحه، عشان الـ state مايضيعش.
- **التفصيل التقني:** versioning + encryption + `use_lockfile`.
- **الدليل:** `terraform/bootstrap`.
- **سؤال المتابعة:** What is Terraform state and where is yours?
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### What validations did you add to the variables, and why?
_الـ validations._  ·  **عضو B: المراقبة و Terraform/AWS**  ·  3 Advanced  ·  Terraform

- **بيختبر إيه:** الـ guardrails.
- **الإجابة الشفهية:** `admin_cidr` مايقبلش `0.0.0.0/0` (SSH مايبقاش مفتوح للعالم)، و `agent_count` من 0 لـ 3 (التكلفة). واتجرّبت على المحاكي: القيمة الغلط بترفض قبل أي مورد.
- **التفصيل التقني:** validation blocks.
- **الدليل:** `terraform/envs/demo/variables.tf`.
- **سؤال المتابعة:** Why no NAT gateway, and why EC2 + k3s instead of EKS?
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

## Kareem: CI/CD + Ansible

### Walk through your seven pipeline stages and what each one catches.
_اشرح المراحل._  ·  **Kareem: CI/CD + Ansible**  ·  2 Intermediate  ·  CI/CD

- **بيختبر إيه:** فهم الـ pipeline.
- **الإجابة الشفهية:** Checkout: الـ tag هو الـ SHA. Lint: Dockerfiles، و overlays، و Python، و Terraform fmt. Build: الـ images مرة واحدة. Test: compose وشراء حقيقي و 402. Push: رفع الـ images. Deploy: set image و apply. Verify: rollout، و smoke، و metric gate.
- **التفصيل التقني:** fail fast، و build once.
- **الدليل:** `jenkins/Jenkinsfile`.
- **سؤال المتابعة:** If Lint fails, does Jenkins roll back?
- **الفخ:** إنك تقول إن فيه unit tests.
- **الحد اللي تعترف بيه:** مفيش unit tests.

### If Lint fails, does Jenkins roll back?
_Lint فشل، فيه rollback؟_  ·  **Kareem: CI/CD + Ansible**  ·  2 Intermediate  ·  CI/CD

- **بيختبر إيه:** فهم الـ DEPLOYED.
- **الإجابة الشفهية:** لأ. `DEPLOYED` لسه false، والـ cluster ماتلمسش، فمفيش حاجة نرجّعها. الـ rollback بيحصل بس لو الفشل حصل بعد الـ Deploy.
- **التفصيل التقني:** `post { failure }`.
- **الدليل:** `jenkins/Jenkinsfile`.
- **سؤال المتابعة:** What exactly does the metric gate do?
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### What exactly does the metric gate do?
_الـ metric gate بيعمل إيه؟_  ·  **Kareem: CI/CD + Ansible**  ·  3 Advanced  ·  CI/CD

- **بيختبر إيه:** التكامل مع المراقبة.
- **الإجابة الشفهية:** بيحسب بـ PromQL نسبة الـ 5xx آخر دقيقة، كل 15 ثانية لمدة 120 ثانية، عن طريق Kubernetes API proxy. لو عدّت 0.05 يطلع exit 1، فـ Verify يفشل، ويحصل rollback. ولو Prometheus مش متسطب أصلًا: SKIP.
- **التفصيل التقني:** traffic بكارت مرفوض (402) عشان نشغّل payment من غير ما نعمل طلبات.
- **الدليل:** `jenkins/scripts/metric-gate.sh`.
- **سؤال المتابعة:** A release passes readiness but shows wrong prices. What happens?
- **الفخ:** إنك تقول إنه مسك عطل حقيقي.
- **الحد اللي تعترف بيه:** عمره ما رفض نسخة حقيقية.

### A release passes readiness but shows wrong prices. What happens?
_نسخة Ready بس غلط._  ·  **Kareem: CI/CD + Ansible**  ·  4 Examiner Challenge  ·  CI/CD

- **بيختبر إيه:** حدود الأتمتة.
- **الإجابة الشفهية:** مفيش 5xx، فالـ gate مش هيمسكها. ده دور job `shop-rollback` اليدوي: تختار الخدمة والـ revision. والتحسين: canary.
- **التفصيل التقني:** Argo Rollouts، و Flagger.
- **الدليل:** `jenkins/Jenkinsfile.rollback`.
- **سؤال المتابعة:** What does Git say is deployed right now?
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### What does Git say is deployed right now?
_Git عارف إيه اللي منشور؟_  ·  **Kareem: CI/CD + Ansible**  ·  4 Examiner Challenge  ·  CI/CD

- **بيختبر إيه:** فهم GitOps.
- **الإجابة الشفهية:** حد معروف: مرحلة Deploy بتعدّل `kustomization.yaml` في الـ workspace ومش بتعمل له commit، فـ Git مايعرفش. نعرف من `kubectl get deploy -o wide`. والحل GitOps (Argo CD).
- **التفصيل التقني:** —
- **الدليل:** `Jenkinsfile` (Deploy).
- **الفخ:** —
- **الحد اللي تعترف بيه:** صريح.

### Why Jenkins and not GitHub Actions?
_ليه Jenkins؟_  ·  **Kareem: CI/CD + Ansible**  ·  3 Advanced  ·  CI/CD

- **بيختبر إيه:** البدائل.
- **الإجابة الشفهية:** Jenkins أداة الكورس، وشغال على نفس الجهاز اللي عليه الـ cluster، فيقدر ينشر عليه مباشرة. وكله ككود (JCasC + Jenkinsfiles). GitHub Actions محتاج self-hosted runner عشان يوصل للابتوب.
- **التفصيل التقني:** pollSCM لأن اللابتوب مش متاح من الإنترنت.
- **الدليل:** `jenkins/casc/`.
- **الفخ:** —
- **الحد اللي تعترف بيه:** Docker socket = صلاحيات كبيرة.

### What is idempotency and how is it ensured in your playbook?
_يعني إيه idempotent؟_  ·  **Kareem: CI/CD + Ansible**  ·  2 Intermediate  ·  Ansible

- **بيختبر إيه:** الأساسيات.
- **الإجابة الشفهية:** نفس النتيجة مهما شغّلته. عندنا: `creates: /usr/local/bin/k3s`، و `changed_when: false`، والـ modules. والدليل إن التشغيلة التانية تقول `changed=0`، وده لسه ما اتعملش لأن مفيش سيرفرات حقيقية.
- **التفصيل التقني:** shell مش idempotent من غير guards.
- **الدليل:** `ansible/roles/k3s_server/tasks/main.yml`.
- **سؤال المتابعة:** Why Ansible after Terraform instead of doing everything in Terraform?
- **الفخ:** إنك تقول إنه اتجرّب.
- **الحد اللي تعترف بيه:** فحص ثابت بس.

### Why Ansible after Terraform instead of doing everything in Terraform?
_ليه مش Terraform كله؟_  ·  **Kareem: CI/CD + Ansible**  ·  3 Advanced  ·  Ansible

- **بيختبر إيه:** فصل المسؤوليات.
- **الإجابة الشفهية:** Terraform للحاجة الموجودة وعنده state. Ansible للي شغال جوه، وسهل تعيد تشغيله، وفيه ترتيب بين السيرفرات (الـ token من الـ server للـ agents).
- **التفصيل التقني:** provisioners مش مفضّلة.
- **الدليل:** `ansible/site.yml`.
- **سؤال المتابعة:** How does the app reach RDS without code changes?
- **الفخ:** —
- **الحد اللي تعترف بيه:** —

### How does the app reach RDS without code changes?
_التطبيق بيوصل لـ RDS إزاي؟_  ·  **Kareem: CI/CD + Ansible**  ·  3 Advanced  ·  Ansible

- **بيختبر إيه:** الربط.
- **الإجابة الشفهية:** role `app_config` بيعمل Service اسمها `db` من نوع ExternalName بتشاور على عنوان RDS، فالتطبيق لسه بيكلم `db` زي المحلي. والـ Secret فيه `sslmode=require`.
- **التفصيل التقني:** DNS CNAME.
- **الدليل:** `ansible/roles/app_config/tasks/main.yml`.
- **الفخ:** —
- **الحد اللي تعترف بيه:** ما اتشغلش.

### (to Kareem) What is in the final Docker image and why is it non-root?
_سؤال Docker لـ Kareem._  ·  **Kareem: CI/CD + Ansible**  ·  2 Intermediate  ·  متقاطع  ·  متقاطع

- **بيختبر إيه:** الفهم العام.
- **الإجابة الشفهية:** المكتبات و app.py بس، من المرحلة التانية، و USER 10001 عشان لو حد اخترق التطبيق مايبقاش root. ومرحلة Build عندي بتشغّل الـ Dockerfile ده.
- **التفصيل التقني:** —
- **الدليل:** `app/web/Dockerfile`.
- **الفخ:** إنك تقول «مش جزئي».
- **الحد اللي تعترف بيه:** —

### How are Jenkins jobs and credentials created? Are secrets in Git?
_الـ jobs والأسرار._  ·  **Kareem: CI/CD + Ansible**  ·  2 Intermediate  ·  CI/CD

- **بيختبر إيه:** Configuration as Code والأمان.
- **الإجابة الشفهية:** الـ 5 jobs معمولين بـ JCasC + Job DSL، فـ Jenkins بيقوم جاهز. الـ credentials بتتقرا من `jenkins/.env`، وده مش في Git، ومفيش باسورد في أي ملف متسجّل.
- **التفصيل التقني:** `.gitignore` فيه `.env` و `*.tfstate`.
- **الدليل:** `jenkins/casc/`، و `.gitignore`.
- **سؤال المتابعة:** Why Jenkins and not GitHub Actions?
- **الفخ:** —
- **الحد اللي تعترف بيه:** Docker socket = Jenkins يقدر يعمل أي حاجة على الجهاز.

### What does infra-destroy do every night, and why?
_الـ destroy بالليل._  ·  **Kareem: CI/CD + Ansible**  ·  3 Advanced  ·  CI/CD

- **بيختبر إيه:** التحكم في التكلفة.
- **الإجابة الشفهية:** الساعة 23:00 بتوقيت القاهرة بيعمل `terraform destroy` للبيئة، عشان AWS مايحاسبش على سيرفرات منسية. الـ bootstrap bucket مابيتمسحش. و `force_destroy` و `skip_final_snapshot` عشان الـ destroy مايقفش.
- **التفصيل التقني:** cron `TZ=Africa/Cairo` + `0 23 * * *`.
- **الدليل:** `jenkins/casc/jobs.yaml`.
- **الفخ:** إنك تقول إنه اشتغل على AWS حقيقي.
- **الحد اللي تعترف بيه:** اتجرّب على المحاكي بس.

### Why is Ansible called agentless, and how does it reach the servers?
_يعني إيه agentless؟_  ·  **Kareem: CI/CD + Ansible**  ·  2 Intermediate  ·  Ansible

- **بيختبر إيه:** الأساسيات.
- **الإجابة الشفهية:** مفيش برنامج متسطب على السيرفرات. Ansible بيدخل بـ SSH بالـ key، ويشغّل Python هناك، ويمشي. والـ inventory (العناوين) Terraform هو اللي بيكتبه.
- **التفصيل التقني:** `ansible/inventory/aws.ini` من `inventory.tftpl`.
- **الدليل:** `terraform/envs/demo/main.tf` (`local_file`).
- **سؤال المتابعة:** Why Ansible after Terraform instead of doing everything in Terraform?
- **الفخ:** —
- **الحد اللي تعترف بيه:** —


## الجزء 3: مناقشة تجريبية بأسئلة متابعة
كل سلسلة بتبدأ بسؤال، ولو جاوبت كويس اللجنة بتكمّل بالسؤال اللي بعده. جاوب كل سؤال في أقل من دقيقة. (في الصفحة التفاعلية فيه تايمر وتقييم.)

### سلسلة 1: كل الفريق
1. Explain your project in two minutes. What part is your work?
2. ↳ Trace one request from the browser to the database and back.
3. ↳ And on AWS, how does traffic reach the pods?
4. ↳ Did you deploy to AWS? What did the emulator prove and not prove?
5. ↳ Why no NAT gateway, and why EC2 + k3s instead of EKS?

### سلسلة 2: كل الفريق
1. What is the single biggest limitation of your project?
2. ↳ If users grow ten times, what breaks first and how do you fix it?

### سلسلة 3: عضو Docker
1. What is the difference between an image and a container?
2. ↳ Why multi-stage Dockerfiles? What is in the final image?
3. ↳ Why does gunicorn run with one worker and eight threads?

### سلسلة 4: عضو Kubernetes (وهو مشغّل الديمو)
1. What is the difference between a readiness and a liveness probe?
2. ↳ How did the HPA decide the replica count in your rehearsal? Do the math.
3. ↳ Why does scale-down take a couple of minutes?
4. ↳ Why is there no replicas field in web.yaml?

### سلسلة 5: Kareem: CI/CD + Ansible
1. Walk through your seven pipeline stages and what each one catches.
2. ↳ If Lint fails, does Jenkins roll back?
3. ↳ What exactly does the metric gate do?
4. ↳ A release passes readiness but shows wrong prices. What happens?
5. ↳ What does Git say is deployed right now?

### سلسلة 6: Kareem: CI/CD + Ansible
1. What is idempotency and how is it ensured in your playbook?
2. ↳ Why Ansible after Terraform instead of doing everything in Terraform?
3. ↳ How does the app reach RDS without code changes?

### سلسلة 7: عضو Kubernetes (وهو مشغّل الديمو)
1. Delete a web pod now and show recovery.
2. ↳ Show me which commit is running.

### سلسلة 8: عضو A: الافتتاح والتطبيق و Nginx
1. Show us the rate limit working. What status code do you get and why?
2. ↳ Does your rate limit protect checkouts made from the storefront?
3. ↳ Why plain Nginx and not an Ingress controller?

### سلسلة 9: عضو A: الافتتاح والتطبيق و Nginx
1. Why four services and not one application?
2. ↳ Trace one request from the browser to the database and back.
3. ↳ And on AWS, how does traffic reach the pods?
4. ↳ Did you deploy to AWS? What did the emulator prove and not prove?
5. ↳ Why no NAT gateway, and why EC2 + k3s instead of EKS?

### سلسلة 10: عضو Docker
1. Why is the image tag the git SHA and never latest?
2. ↳ Show me which commit is running.

### سلسلة 11: عضو Kubernetes (وهو مشغّل الديمو)
1. What is Kustomize and what differs between your local and aws overlays?
2. ↳ Why is there no replicas field in web.yaml?

### سلسلة 12: عضو B: المراقبة و Terraform/AWS
1. How does Prometheus know which pods to scrape?
2. ↳ How does an alert move from inactive to pending to firing?
3. ↳ Who gets notified when an alert fires?

### سلسلة 13: عضو B: المراقبة و Terraform/AWS
1. What are the golden signals and where are they in your dashboards?
2. ↳ Who gets notified when an alert fires?

### سلسلة 14: عضو B: المراقبة و Terraform/AWS
1. Why is the state bucket created by a separate bootstrap?
2. ↳ What is Terraform state and where is yours?
3. ↳ Someone changed a security group in the console. What happens?
4. ↳ Did you deploy to AWS? What did the emulator prove and not prove?
5. ↳ Why no NAT gateway, and why EC2 + k3s instead of EKS?

### سلسلة 15: عضو B: المراقبة و Terraform/AWS
1. What validations did you add to the variables, and why?
2. ↳ Why no NAT gateway, and why EC2 + k3s instead of EKS?

### سلسلة 16: Kareem: CI/CD + Ansible
1. How are Jenkins jobs and credentials created? Are secrets in Git?
2. ↳ Why Jenkins and not GitHub Actions?

### سلسلة 17: Kareem: CI/CD + Ansible
1. Why is Ansible called agentless, and how does it reach the servers?
2. ↳ Why Ansible after Terraform instead of doing everything in Terraform?
3. ↳ How does the app reach RDS without code changes?

### سلسلة 18: كل الفريق
1. How did you organise the work in Git?
2. ↳ Did you use AI tools? How did you verify the result?

---
[⬅ الفهرس](README.md) · الصفحة التفاعلية: [index.html#p10](index.html#p10)

# دليل التخصص: CI/CD و Ansible (Kareem)

**دورك في العرض:** الشرائح 11–12 (CI/CD والـ rollback)، وده بعد ما عضو المراقبة يشرح Prometheus، وشريحة 14 (Ansible) بعد Terraform. السكريبت كامل في قسم 07.

ده أعمق دليل في الحزمة لأنه جزءك أنت. هنمشي بالترتيب ده: الفكرة البسيطة، وبعدين إزاي متعملة في مشروعنا سطر بسطر، وبعدين إزاي نتأكد إنها شغالة، وفي الآخر إزاي ترد على أسئلة عمرك ما شفتها.

**قبل ما تبدأ:** افتح الدليل التفاعلي (قسم 12 «المكتبة البصرية» في التطبيق)، وجرّب «محاكي الـ Pipeline» و«Terraform و Ansible». هتفهم الكلام اللي تحت أسرع لو شفت الحركة الأول.

**الحالة الحقيقية (احفظها كويس):**

| الحاجة | الحالة |
|---|---|
| `shop-pipeline` (7 مراحل) | **اتنفّذ واتجرّب**: builds #1 و#2 خضرا يوم 26 نوفمبر. لازم تشغّله تاني النهارده، لأنه ما اتشغلش من بعد تعديل المتجر |
| الـ rollback الأوتوماتيك وقت الفشل | **اتنفّذ واتجرّب** بالسكربت `rollback-demo.sh` (3 تجارب، صفر أخطاء) |
| الـ metric gate | **في الكود وبيشتغل في كل Verify**، بس عمره ما رفض نسخة حقيقية |
| `shop-rollback` (يدوي) | **في الكود**. جرّبه مرة قبل المناقشة لو فاضي |
| `infra-apply` / `infra-destroy` على AWS | **في الكود، لكن ما اتشغلش**: محتاج مفاتيح AWS |
| `infra-emulator` | **اتجرّب** عن طريق `terraform/emulator.sh` (47 مورد) |
| Ansible | **متكتب، وعدّى فحص ثابت بس** (`--syntax-check`, `--list-tasks`, inventory graph). ما اتشغلش على سيرفرات حقيقية |

---

## الجزء الأول: CI/CD

### 1. الموضوع ده إيه أصلًا؟

افترض إن كل مرة حد في الفريق يعدّل كود، لازم حد يعمل الآتي باليد: يبني الـ images، يجرّبها، يرفعها، ينزّلها على الـ cluster، ويتأكد إن مفيش حاجة باظت. ده بياخد وقت، وكل مرة بيتعمل بشكل مختلف شوية، وأي خطوة ممكن تتنسي.

**CI (Continuous Integration):** كل تعديل يتبني ويتختبر أوتوماتيك، عشان الغلط يبان بدري.
**CD (Continuous Delivery/Deployment):** النسخة اللي نجحت تتنشر أوتوماتيك وبنفس الطريقة كل مرة.

**Jenkins** هو السيرفر اللي بيعمل الكلام ده. وبنوصف الشغل في ملف اسمه **Jenkinsfile**. والـ **pipeline** هي سلسلة **stages**، كل stage لازم تنجح عشان اللي بعدها تبدأ.

### 2. شكل الـ pipeline بتاعتنا (`jenkins/Jenkinsfile`)

```
Checkout → Lint → Build → Test → Push → Deploy → Verify
   │         │       │       │      │       │        │
 tag=SHA   فحوص    compose  smoke  registry apply   rollout + smoke + metric gate
           سريعة   build    test           -k
```

الرسمة الكاملة بالفروع في `12_visual_library/workflows/04_cicd_pipeline.svg`.

**المرحلة دي بتعمل إيه، وبتمسك أنهي نوع غلط:**

| المرحلة | بتعمل إيه بالظبط | لو فشلت، يبقى الغلط في إيه |
|---|---|---|
| Checkout | تجيب الكود، والـ tag يبقى أول 8 حروف من الـ commit: `git rev-parse --short=8 HEAD` | — |
| Lint | `hadolint` على الـ Dockerfiles، و`check-sync.sh` (نسخ nginx متطابقة)، و`kustomize build` للـ overlays الاتنين، و`py_compile`، و`terraform fmt -check` | Dockerfile غلط، YAML بايظ، Python فيه syntax error، Terraform مش متنسّق |
| Build | `docker compose build` لكل الـ images مرة واحدة | مكتبة مش موجودة، Dockerfile مابيتبنيش |
| Test | `compose-smoke-test.sh`: يشغّل المتجر كله ويعمل شراء حقيقي وكارت مرفوض (402) | الخدمات مش بتكلم بعض |
| Push | يرفع `ecom-<svc>:<sha>` على Docker Hub لو فيه credential، وإلا على الـ registry المحلي `localhost:5050` | مشكلة في الـ registry |
| Deploy | `kustomize edit set image` وبعدين `kubectl apply -k k8s/overlays/<env>`، وبعدها `DEPLOYED=true` | مفيش وصول للـ cluster |
| Verify | `rollout status` (150 ثانية لكل خدمة)، و`smoke-test.sh` عن طريق nginx، و`metric-gate.sh 120 0.05` | النسخة الجديدة مش جاهزة أو بترجّع أخطاء |

### 3. أهم سطور الكود (اتعلّمها بالمعنى، مش حفظ)

```groovy
triggers { pollSCM('H/2 * * * *') }
```
Jenkins بيسأل GitHub كل دقيقتين تقريبًا: «فيه commit جديد؟». الـ `H` بتوزّع الوقت عشان كل الـ jobs ماتسألش في نفس الثانية. البديل الأفضل هو webhook: GitHub نفسه يبلّغ Jenkins، بس ده محتاج Jenkins يبقى متاح من الإنترنت، واللابتوب مش كده.

```groovy
options { disableConcurrentBuilds(); timeout(time: 40, unit: 'MINUTES') }
```
build واحد بس في نفس الوقت، عشان نشرتين ما يدخلوش في بعض على نفس الـ cluster. والـ timeout بيمنع build يفضل معلّق للأبد.

```groovy
env.TAG = env.GIT_SHA            // never latest
env.USE_DOCKERHUB = (env.DOCKERHUB_USR && env.DOCKERHUB_USR != 'not-set') ? 'true' : 'false'
if (env.TARGET == 'aws' && env.USE_DOCKERHUB != 'true') { error('Deploying to AWS needs Docker Hub credentials') }
```
لو مفيش Docker Hub بيستخدم الـ registry المحلي. ولو رايح AWS من غير Docker Hub **بيقف قصد**، لأن سيرفرات AWS ماتقدرش توصل للـ registry اللي على اللابتوب.

```groovy
script { env.DEPLOYED = 'true' }   // آخر سطر في Deploy
...
post { failure { script {
  if (env.DEPLOYED == 'true') { sh './jenkins/scripts/rollback.sh' }
  else { echo 'Failed before deploying: nothing to roll back' } } } }
```
**ده أهم سطر في جزءك.** لو الفشل حصل قبل الـ Deploy، الـ cluster ماتلمسش خالص، فلو عملنا rollback هنرجّع نسخة سليمة لنسخة أقدم من غير سبب. لو حصل بعد الـ Deploy، بنرجّع.

```bash
# jenkins/scripts/metric-gate.sh
query='sum(rate(http_requests_total{namespace="shop",status=~"5.."}[1m])) / sum(rate(http_requests_total{namespace="shop"}[1m]))'
ratio=$(kubectl get --raw "/api/v1/namespaces/monitoring/services/${SVC}:9090/proxy/api/v1/query?query=${enc}" | jq -r '.data.result[0].value[1] // "0"')
```
بيحسب «نسبة الطلبات اللي رجعت 5xx» آخر دقيقة، كل 15 ثانية لمدة 120 ثانية. بيكلم Prometheus من خلال **Kubernetes API proxy**، فمش محتاج port-forward. لو النسبة عدّت 0.05 يطلع `exit 1`، فـ Verify يفشل، فيتعمل rollback. ولو Prometheus مش متسطب أصلًا، بيكتب `SKIP` ويعدّي.

**سؤال ذكي ممكن ييجي:** «ليه بتبعتوا طلبات بكارت مرفوض وقت الـ gate؟» الكارت `4000…0000` بيرجّع 402، و402 مش 5xx. فإحنا بنشغّل payment من غير ما نعمل طلبات حقيقية، وأي 5xx يظهر يبقى خطأ سيرفر بجد.

### 4. الـ jobs الخمسة (`jenkins/casc/jobs.yaml`)

| Job | الملف | بتعمل إيه |
|---|---|---|
| `shop-pipeline` | `Jenkinsfile` | الـ 7 مراحل |
| `shop-rollback` | `Jenkinsfile.rollback` | History، وبعدين Roll back (لو كتبت رقم revision بيرجع له، ولو سبته فاضي بيرجع للي قبله)، وبعدين Result (يطبع الـ image الشغالة) |
| `infra-apply` | `Jenkinsfile.infra` | Prepare، Bootstrap state bucket، Init، Plan، Apply، Ansible، Deploy app to AWS |
| `infra-emulator` | `Jenkinsfile.emulator` | Terraform على المحاكي |
| `infra-destroy` | `Jenkinsfile.infra` | Plan destroy، موافقة يدوية، destroy. وبيشتغل كمان **كل يوم الساعة 23:00 بتوقيت القاهرة** |

**JCasC (Jenkins Configuration as Code):** إعدادات Jenkins نفسها (الـ jobs والـ credentials) مكتوبة YAML في الريبو. لو الـ container اتمسح، `run-jenkins.sh` بيرجّعه زي ما كان بالظبط من غير ما حد يدوس على حاجة.

**Docker socket:** Jenkins شغال جوه container، وبيبني images عن طريق Docker بتاع الجهاز نفسه (`/var/run/docker.sock`). ده أبسط وأسرع من Docker-in-Docker، بس **العيب** إن Jenkins كده يقدر يتحكم في Docker بتاع الجهاز كله. قول العيب ده بنفسك قبل ما يتسأل.

### 5. علاقة CI/CD بباقي أجزاء الفريق

```mermaid
flowchart LR
  D[Docker member<br/>Dockerfiles] -->|Build stage uses them| J[CI/CD<br/>Kareem]
  J -->|Push image:SHA| R[(Registry)]
  J -->|Deploy: kubectl apply -k| K[Kubernetes member<br/>Deployments, probes, HPA]
  K -->|readiness + rollout undo| J
  M[Monitoring<br/>Prometheus] -->|metric gate reads 5xx| J
  T[Terraform] -->|inventory| A[Ansible<br/>Kareem]
  A -->|installs k3s + kubeconfig| K
  A -->|kubeconfig for TARGET_ENV=aws| J
```
(الرسمة دي متصيّرة كمان في `12_visual_library/team/11_team_handoffs.svg`.)

اتعلّم الجمل دي بالمعنى، لأنها الجسر بينك وبين زمايلك:
- «الـ Dockerfile بتاع زميلي هو اللي مرحلة Build بتشغّله.»
- «أنا مابعملش rollback بإيدي. الـ Kubernetes هو اللي عنده النسخ القديمة (`revisionHistoryLimit: 5`)، وأنا بقوله `rollout undo`.»
- «الـ readiness probe اللي زميلي ظبطها هي اللي مخلية المستخدم مايشوفش النسخة البايظة خالص.»

### 6. إزاي نعرف إنه شغال؟

1. افتح `http://127.0.0.1:8090`، ثم `shop-pipeline`، ثم **Build Now**. الـ Stage View لازم تبقى 7 مربعات خضرا.
2. في الـ Console دوّر على `PASS purchase` و`PASS metric gate` و`Deployed <sha> to local`.
3. تأكد إن النسخة اتنشرت: `kubectl -n shop get deploy web -o wide`. عمود الـ IMAGES فيه `k3d-registry.localhost:5050/ecom-web:<sha>`.
4. الـ rollback: `./scripts/rollback-demo.sh` لازم يطلع `[200]` بس.

### 7. لو حصلت مشكلة

| اللي شايفه | السبب المحتمل | تعمل إيه |
|---|---|---|
| Lint أحمر | ملف nginx في `k8s/base` اختلف عن `nginx/`، أو Terraform مش متنسّق | اقرأ السطر الأحمر في الـ Console. ممكن تشغّل `./scripts/check-sync.sh` أو `terraform fmt -recursive terraform` |
| Deploy: `kubectl version` فشل | مفيش kubeconfig في `$JENKINS_HOME/kube/local.yaml`، أو الـ cluster واقف | `docker ps \| grep k3d`، وبعدين `./scripts/local-k8s-up.sh` |
| Verify: timed out | الـ pods مش بتبقى Ready | `kubectl -n shop get pods`، وبعدين `describe pod` واقرأ الـ Events. الـ pipeline هيعمل rollback لوحده |
| metric gate: FAIL | `ERROR_RATE` لسه 0.3 من تجربة الـ alert | `kubectl -n shop set env deploy/payment ERROR_RATE=0` |

---

## الجزء التاني: Ansible

### 1. الموضوع ده إيه أصلًا؟

Terraform بيسلّمك سيرفرات Ubuntu **فاضية**. لازم حد يدخل كل سيرفر ويسطّب ويظبط، وبنفس الطريقة بالظبط في كل سيرفر. لو عملت كده بإيدك بـ SSH، هتنسى خطوة في سيرفر من التلاتة.

**Ansible** بيعمل الكلام ده من جهازك:
- **agentless**: مش محتاج يتسطّب حاجة على السيرفر. بيدخل بـ SSH وينفّذ.
- **inventory**: لستة السيرفرات ومجموعاتها.
- **playbook**: ملف فيه **plays**. كل play بتقول «على المجموعة دي، طبّق الـ roles دي».
- **role**: مجموعة tasks ليها هدف واحد (زي «سطّب k3s server»).
- **module**: الأداة اللي الـ task بتستخدمها (`apt`، `copy`، `kubernetes.core.k8s`...).
- **idempotent**: تشغّله مرة أو عشرة، النتيجة واحدة. التشغيلة التانية المفروض تطلع `changed=0`.

### 2. التسليم من Terraform (ده اللي بيبهر اللجنة)

مفيش حد بينسخ IP بإيده. Terraform بيكتب ملف الـ inventory من القالب `terraform/envs/demo/templates/inventory.tftpl`:

```ini
[server]
k3s-server ansible_host=${server}
[agents]
%{ for i, ip in agents ~}
k3s-agent-${i + 1} ansible_host=${ip}
%{ endfor ~}
[k3s:children]
server
agents
```
وبيكتب كمان `group_vars/all/tf.yml` فيه عنوان RDS واسم الـ bucket. الملفين دول git-ignored، لأنهم بيتولّدوا مع كل apply.

### 3. الـ playbook بتاعتنا (`ansible/site.yml`)

```
Play 1  hosts: k3s (كل السيرفرات)   role: common
Play 2  hosts: server               role: k3s_server
Play 3  hosts: agents               role: k3s_agent
Play 4  hosts: localhost            roles: platform, app_config   (عن طريق Kubernetes API، مش SSH)
```
الرسمة في `12_visual_library/workflows/12_ansible_plays.svg`.

| Role | بيعمل إيه | ليه |
|---|---|---|
| common | باكدجات، المنطقة الزمنية، إعدادات kernel للشبكة، `br_netfilter`، **قفل الدخول بالباسورد**، تحديثات أمنية أوتوماتيك | Kubernetes محتاج إعدادات الشبكة دي، والأمان |
| k3s_server | يسطّب k3s، ويستنى الـ token، ويستنى الـ node تبقى Ready، ويكتب الـ kubeconfig لـ Jenkins | الـ control plane |
| k3s_agent | يدخّل باقي السيرفرات الـ cluster بالـ token | الـ workers |
| platform | Prometheus و Grafana بـ Helm، وملفات `monitoring/` | نفس المراقبة اللي على اللابتوب |
| app_config | Service اسمها `db` نوعها ExternalName بتشاور على RDS، و Secret فيه الـ URL مع `sslmode=require`، و ConfigMap فيه `shop-env` | التطبيق يفضل يكلم host اسمه `db` من غير ما نغيّر سطر في الكود |

### 4. سطور لازم تفهمها

```yaml
- name: Install k3s server (skipped when already installed = idempotent)
  ansible.builtin.shell: |
    curl -sfL https://get.k3s.io | sh -s - server --disable traefik --tls-san {{ ansible_host }} ...
  args:
    creates: /usr/local/bin/k3s
```
`shell` لوحده مش idempotent، لأنه هينفّذ الأمر كل مرة. السطر `creates:` معناه: «لو الملف ده موجود، اتخطى الـ task». ده اللي بيخلّي التشغيلة التانية متعملش حاجة.
`--disable traefik` موجود لأننا بنستخدم Nginx بتاعنا. و`--tls-san` بيخلّي شهادة الـ API تقبل الـ IP العام، عشان Jenkins يكلم الـ cluster من بره.

```yaml
- name: Share the token with the agents (host fact)
  ansible.builtin.set_fact:
    k3s_join_token: "{{ k3s_token_file.content | b64decode | trim }}"
  no_log: true
```
الـ token سري، و`no_log: true` بيمنع ظهوره في الـ output بتاع Jenkins.

```yaml
- name: Wait until the server node is Ready
  ansible.builtin.command: k3s kubectl get node ... -o jsonpath='{...Ready...}'
  until: node_ready.stdout == "True"
  retries: 30
  delay: 10
  changed_when: false
```
`changed_when: false` معناها إن الأمر ده بيقرا بس ومابيغيّرش حاجة، فمايتحسبش changed. ودي من أدوات الـ idempotency.

```yaml
- name: Write kubeconfig for Jenkins/kubectl, pointing at the public IP
  ansible.builtin.copy:
    content: "{{ ... | replace('https://127.0.0.1:6443', 'https://' + ansible_host + ':6443') }}"
  delegate_to: localhost
```
الـ kubeconfig اللي k3s بيعمله بيشاور على `127.0.0.1`. إحنا بنبدّله بالـ IP العام ونكتبه **على جهاز Jenkins** (`delegate_to: localhost`). كده `shop-pipeline` بـ `TARGET_ENV=aws` يقدر يعمل deploy.

```yaml
- name: Require the database password
  ansible.builtin.assert:
    that: db_password | length >= 8
```
الباسورد مش في الريبو. بيتبعت بـ `-e db_password=...` من Jenkins credential، أو من Ansible Vault (`vault.yml.example`).

### 5. نعرف منين إنه شغال؟ (الصراحة هنا مهمة)

اللي **اتعمل فعلًا**:
```bash
cd ansible
ansible-galaxy collection install -r requirements.yml
ansible-inventory --graph          # بيطبع المجموعات server / agents / k3s
ansible-playbook site.yml --syntax-check
ansible-playbook site.yml --list-tasks   # 4 plays
```
اللي **ما اتعملش**: تشغيل حقيقي على سيرفرات. لو اتعمل، الدليل هيبقى:
- `PLAY RECAP` بـ `failed=0`.
- تشغيلة تانية فيها `changed=0`.
- `kubectl --kubeconfig ~/kube/aws.yaml get nodes` يطلّع كل الـ nodes بحالة Ready.

### 6. لو حصلت مشكلة (وقت التشغيل الحقيقي)

| اللي شايفه | السبب | تعمل إيه |
|---|---|---|
| `UNREACHABLE` | الـ security group مش فاتح SSH للـ IP بتاعك (`admin_cidr`)، أو السيرفر لسه بيقوم | `wait-for-hosts.yml` بيستنى، وبعدين `ansible all -m ping` |
| الـ agent مش بيدخل | الـ token أو port 6443 بين الـ nodes | قاعدة الـ security group اسمها `self` |
| `assert` فشل | مفيش `db_password` | ابعته بـ `-e` |
| Jenkins مش قادر يكلم الـ cluster | الـ kubeconfig فيه 127.0.0.1 | اتأكد إن task الـ replace اشتغلت |

---

## الجزء التالت: إزاي تبني إجابة لسؤال عمرك ما شفته

**الطريقة (6 خطوات):** افهم السؤال، وبعدين حدّد المفهوم، واشرحه ببساطة، واربطه بمشروعنا، واذكر دليل (ملف أو رقم)، وقول الحد أو الـ trade-off.

**مثال: «لو Prometheus واقع وقت الـ deploy، النسخة هتنزل؟»**
1. المفهوم: الـ metric gate.
2. ببساطة: الـ gate بيسأل Prometheus عن نسبة الأخطاء.
3. في مشروعنا: لو الـ Service بتاعة Prometheus مش موجودة أصلًا، السكربت بيكتب `SKIP` ويعدّي (`metric-gate.sh` سطر 10–12).
4. لو موجودة والسؤال نفسه فشل: السكربت عامل `set -euo pipefail`، فالأرجح إنه يفشل، وده هيعمل rollback. **(ده استنتاج من الكود، ما جربناهوش.)**
5. الحد: الـ gate بيحمي من الأخطاء اللي ليها 5xx بس.

**مثال: «إزاي هتنشر على بيئة تالتة، staging مثلًا؟»**
overlay جديد `k8s/overlays/staging`، وkubeconfig جديد في `$JENKINS_HOME/kube/staging.yaml`، وتضيف `staging` لـ `choice(name: 'TARGET_ENV')`. نفس الـ pipeline ونفس الـ image بالظبط (build once, deploy many).

### أسئلة متوقعة على جزئك، مع طريقة التفكير

| السؤال | ابني الإجابة من |
|---|---|
| CI و CD إيه الفرق؟ | CI = نبني ونختبر كل تعديل. CD = ننشر النسخة الناجحة أوتوماتيك. عندنا: Lint/Build/Test = CI، و Push/Deploy/Verify = CD |
| ليه Jenkins مش GitHub Actions؟ | أداة الكورس، وشغال جنب الـ cluster المحلي، وكله كود (JCasC). GitHub Actions محتاج self-hosted runner عشان يوصل للابتوب |
| ليه build مرة واحدة؟ | نفس الـ image اللي اتختبرت هي اللي تتنشر. لو بنينا تاني ممكن تطلع مختلفة |
| إيه اللي بيحصل لو commitين جم ورا بعض؟ | `disableConcurrentBuilds`: التاني يستنى |
| فين الـ credentials؟ | Jenkins credentials store (`dockerhub`, `aws-creds`, `db-password`)، بيتحطوا عن طريق `jenkins/.env` اللي مش في Git |
| Git بيقول إيه النسخة الشغالة دلوقتي؟ | **حد معروف:** مرحلة Deploy بتعدّل `kustomization.yaml` في الـ workspace ومش بتعمل له commit، فـ Git مايعرفش. الحل GitOps (Argo CD) |
| ليه Ansible بعد Terraform؟ | Terraform للحاجة اللي «موجودة»، Ansible للي «شغال جواها». و Ansible سهل تعيد تشغيله |
| إيه الفرق بين Ansible و Terraform لو الاتنين ممكن يعملوا سيرفرات؟ | متداخلين. Terraform عنده state وبيعرف يمسح اللي عمله. Ansible مالوش state، وأقوى في إعداد البرامج |
| ليه مش cloud-init؟ | كان ممكن يسطّب k3s، بس Ansible بيدّينا retries وترتيب بين السيرفرات (الـ token من الـ server للـ agents) وتشغيل متكرر |
| أثبت الـ idempotency | `creates:` و`changed_when: false` والـ modules. **الدليل الحقيقي (`changed=0`) لسه ما اتعملش** لأن ما اتشغلش على سيرفرات |

### لو مش عارف
«الجزء ده ما جربناهوش على AWS حقيقي. اللي اتعمل هو [كذا]، واللي كنا هنعمله عشان نتأكد هو [كذا].» الجملة دي أحسن مليون مرة من التخمين.


---
[⬅ الأدلة](README.md) · [index.html#p09](../index.html#p09)

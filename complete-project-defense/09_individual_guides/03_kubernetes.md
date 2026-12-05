# دليل التخصص: Kubernetes (العضو: [اكتب الاسم])

**دورك في العرض:** شريحة 9، وبتشغّل الديمو (16) وعضو A بيتكلم. وفي شريحة 12 Kareem هيقول إن الطبقة 1 بتاعة الـ rollback هي الـ readiness اللي إنت شرحتها.

**الحالة:** **متنفّذ واتجرّب** محليًا على k3d، بالـ probes والـ rolling update والـ HPA (2 ← 4 في البروفة) والـ PDB. على AWS مكتوب overlay، بس ما اتشغلش.
**افتح الأول:** قسم 12 «المكتبة البصرية» ← Kubernetes، والـ HPA، والـ Rollback.

## 1. الموضوع ده إيه أصلًا؟

Docker بيشغّل container. طب مين يشغّل 10 containers على 3 سيرفرات، ويعيد تشغيل اللي يقع، ويزوّد العدد وقت الزحمة، ويحدّث النسخة من غير ما الموقع يقع؟ ده **Kubernetes**.

الفكرة الأساسية اسمها **desired state**: إنت بتكتب «عايز نسختين من web جاهزين»، و Kubernetes كل شوية يقارن اللي موجود فعلًا بالمطلوب ويصلّح الفرق. ده اسمه **reconciliation loop**.

**عندنا:** **k3s**، نسخة Kubernetes خفيفة. محليًا بتشتغل جوه Docker عن طريق **k3d**: cluster اسمه `shop`، فيه server واحد و2 agents، والـ Traefik مقفول، والـ port 8888 على الجهاز بيروح للـ load balancer على 80. وعلى AWS: k3s على EC2.

## 2. الخريطة: مين بيكلم مين

```
Users ─► Service nginx (LoadBalancer :80 / NodePort 30080)
           └─► Deployment nginx (2 pods)
                 └─► Service web :8080 ─► Deployment web (HPA 2–6)
                                            ├─► Service search :8081 ─► Deployment search (HPA 2–6)
                                            └─► Service payment :8082 ─► Deployment payment (2 pods)
                                                         └──► Service db :5432 ─► StatefulSet db (محليًا) / ExternalName → RDS (AWS)
```

| Object | مسؤوليته | فين |
|---|---|---|
| **Namespace** `shop` | تقسيمة جوه الـ cluster: التطبيق في `shop` والمراقبة في `monitoring` | `k8s/base/namespace.yaml` |
| **Deployment** | «عايز النسخة دي بالعدد ده»، وبيدير التحديث | `web.yaml`، `search.yaml`، `payment.yaml`، `nginx.yaml` |
| **ReplicaSet** | بيعمله الـ Deployment لكل نسخة. القديم بيفضل محفوظ عشان الـ rollback | `revisionHistoryLimit: 5` |
| **Pod** | أصغر وحدة. nginx فيه containerين: nginx و exporter | — |
| **Service** | اسم وIP ثابتين قدام مجموعة pods، بيختارهم بالـ label (`app: web`) | آخر كل ملف |
| **ConfigMap / Secret** | إعدادات عادية (`SEARCH_URL`) / سرية (`DATABASE_URL`) | `configmap.yaml`، و Secret `db-credentials` بيتعمل بالسكربت |
| **HPA** | يغيّر عدد الـ pods حسب الـ CPU | `hpa.yaml` |
| **PDB** | pod واحد على الأقل يفضل شغال وقت الصيانة | `pdb.yaml` |
| **StatefulSet + PVC** | لقاعدة البيانات المحلية: اسم ثابت `db-0` ومساحة 1Gi تفضل | `overlays/local/postgres.yaml` |

## 3. الـ Deployment سطر بسطر (`k8s/base/web.yaml`)

```yaml
spec:
  # no `replicas:` - the HPA owns the replica count
  revisionHistoryLimit: 5
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  template:
    spec:
      securityContext: { runAsNonRoot: true, runAsUser: 10001 }
      containers:
        - name: web
          image: ecom-web                        # الاسم الحقيقي بيحطه الـ overlay أو Jenkins
          envFrom: [ configMapRef: app-config, configMapRef: shop-env (optional) ]
          readinessProbe: { httpGet: { path: /ready }, periodSeconds: 5, failureThreshold: 3 }
          livenessProbe:  { httpGet: { path: /health }, initialDelaySeconds: 10, periodSeconds: 10 }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits:   { cpu: 500m, memory: 256Mi }
          securityContext: { allowPrivilegeEscalation: false, capabilities: { drop: [ALL] } }
```

- **مفيش `replicas:`** وده مقصود. `kubectl apply` بيرجّع كل حاجة لِلّي مكتوب في الملف. لو كتبنا 2 والـ HPA كان مكبّر لـ 5، أول apply كان هيرجّعها 2. فسبنا الـ HPA هو المالك الوحيد للرقم ده.
- **`maxSurge: 1, maxUnavailable: 0`**: وقت التحديث مسموح pod زيادة واحد، وممنوع ننزل تحت العدد المطلوب. يعني القديم مابيتشالش غير لما الجديد يبقى Ready. **ده سر صفر الأخطاء.**
- **readiness و liveness**:
  - readiness = «جاهز تستقبل زباين؟». لو فشلت 3 مرات ورا بعض (كل 5 ثواني)، الـ pod يتشال من الـ Service **من غير ما يتقتل**. في web بتفشل لو `FAIL_READY=true` أو لو search واقع.
  - liveness = «إنت عايش؟». لو فشلت، Kubernetes يعيد تشغيل الـ container.
- **requests و limits**: الـ request هو اللي الـ scheduler بيحجزه، وهو **المقام** اللي الـ HPA بيقسم عليه. الـ limit هو السقف.

## 4. الـ HPA بالأرقام (`k8s/base/hpa.yaml`)

```yaml
minReplicas: 2
maxReplicas: 6                 # محليًا patch بيخليها 4
metrics: cpu averageUtilization: 60
behavior: scaleDown: stabilizationWindowSeconds: 120
```
**المعادلة:** `desired = ceil(current × utilization ÷ target)`، وبعدين تتحصر بين min و max.
**من البروفة:** 2 pods والـ CPU حوالي 249% من الـ request، يبقى `ceil(2 × 249 ÷ 60) = 9`، والسقف المحلي 4، فبقوا **4**. حصل الساعة 14:41:59.
**ليه search بيحرق CPU؟** التطبيق فيه `CPU_WORK` (2000 دورة SHA-256 لكل طلب) عشان التوسع يبان في العرض.
**ليه التقليل بياخد وقت؟** نافذة استقرار 120 ثانية: الـ HPA بياخد أعلى توصية في آخر دقيقتين، فهبوط لحظي في الحمل مايشيلش pods هنحتاجها تاني. فوقها شوية تأخير لحد ما metrics-server يقرا الأرقام الجديدة. (الافتراضي في Kubernetes 300 ثانية، إحنا قصّرناه.)
**مين بيقيس الـ CPU؟** metrics-server، وبييجي جاهز مع k3s.

## 5. Kustomize: ملفات واحدة لبيئتين

```
k8s/base/            ← المشترك
k8s/overlays/local/  ← + Postgres StatefulSet، HPA ماكس 4، images local/ecom-*:dev
k8s/overlays/aws/    ← + db-init Job (يملا RDS)، images docker.io/<user>/ecom-*:<sha>
```
وكمان `configMapGenerator` بيعمل ConfigMap للـ nginx من نسخة من `nginx/default.conf`، والـ Lint بيتأكد إن النسختين متطابقين. **البديل:** Helm (قوالب). إحنا استخدمنا Helm للمراقبة بس.

## 6. فخ الـ tag المحلي (حصل معانا فعلًا)

محليًا الـ images اسمها `local/ecom-web:dev`، والاسم ده **مابيتغيّرش أبدًا**. لما بنبني نسخة جديدة ونعمل `kubectl apply`، Kubernetes بيقول `unchanged` لأن الـ YAML زي ما هو، فالـ pods القديمة بتفضل شغالة. الحل كان `kubectl rollout restart` في `scripts/local-k8s-up.sh`. وده بالظبط السبب إن الـ pipeline بيستخدم الـ git SHA: كل نسخة اسمها مختلف، فالـ apply بيعمل rollout حقيقي.

## 7. علاقة Kubernetes بباقي الفريق

| مع مين | العلاقة |
|---|---|
| Docker | بيشغّل نفس الـ images. الـ probes بتستخدم `/health` و `/ready` اللي في التطبيق |
| CI/CD | Jenkins بيعمل `apply -k` ويستنى `rollout status`، ولو فشل بيقول لـ Kubernetes `rollout undo` |
| Ansible | على AWS، Ansible هو اللي بيسطّب k3s نفسه وبيعمل Service `db` (ExternalName) |
| Monitoring | Prometheus بيقرا الـ pods عن طريق ServiceMonitor، و kube-state-metrics بيقرا حالة الـ HPA |
| Nginx | nginx نفسه Deployment و Service، وبيوصل للخدمات بأسماء الـ Services |

## 8. إزاي نعرف إنه شغال، وأوامر الـ debugging

```bash
kubectl -n shop get pods,svc,hpa                    # الصورة كاملة
kubectl -n shop describe pod <name>                 # الـ Events: ليه مش Ready؟
kubectl -n shop logs deploy/web                     # الـ logs
kubectl -n shop get events --sort-by=.lastTimestamp
kubectl -n shop rollout history deploy/web          # النسخ المحفوظة
kubectl -n shop get hpa -w                          # التوسع وهو بيحصل
kubectl -n shop delete pod <web-pod>                # self-healing: الـ ReplicaSet يعمل واحد جديد
```

| اللي شايفه | السبب | الحل |
|---|---|---|
| `ImagePullBackOff` | الـ image مش متنقلة للـ cluster | `./scripts/local-k8s-up.sh` |
| `0/1 Running` | readiness فاشلة | `describe pod`، وشوف `FAIL_READY` أو search |
| HPA `<unknown>` | الأرقام لسه ماتجمعتش | استنى 30–60 ثانية |
| `Pending` | مفيش موارد كفاية | اقفل برامج، أو ابص على `describe` |
| `CrashLoopBackOff` | التطبيق بيقع كل ما يقوم | `logs --previous` |

## 9. أسئلة متوقعة، وتبني الإجابة منين

| السؤال | ابنيها من |
|---|---|
| readiness و liveness؟ | §3 |
| ليه مفيش replicas؟ | §3 |
| احسب الـ HPA | §4، والحاسبة في قسم 12 |
| ليه search بيتكبّر و payment لأ؟ | الـ HPA معمول لـ web و search بس، و payment ثابت على 2 |
| يعني إيه maxSurge و maxUnavailable؟ | §3 |
| الـ PDB بيحمي من إيه؟ | من الاضطرابات المقصودة (drain للـ node)، مش من الـ crash |
| ليه k3s مش EKS أو minikube؟ | خفيف، ونفس النوع محليًا وعلى AWS. EKS أغلى |
| Kubernetes لأربع خدمات مش كتير؟ | لو بنتكلم عن الحمل الحقيقي آه. بس المطلوب كان zero downtime و autoscaling و self-healing، و k3s خفيف |
| لو الـ node اللي عليها Postgres وقعت؟ | الـ StatefulSet هيحاول يقوّم `db-0` تاني. بس التخزين المحلي في k3d (local-path) مربوط بـ node، فيه خطر. **(استنتاج، ماجربناهوش)** |
| إيه الـ single point of failure؟ | الـ k3s server الواحد، وقاعدة البيانات الواحدة |
| الـ Secrets متشفرة؟ | base64 بس، ومش متشفرة at rest في k3s الافتراضي |
| إزاي الـ pods بتلاقي بعض؟ | DNS جوه الـ cluster: اسم الـ Service ← ClusterIP ← pod جاهز |

**لو مش عارف:** «NetworkPolicies مش موجودة عندنا. لو هنضيفها، نخلي payment مايستقبلش غير من web و nginx.»


---
[⬅ الأدلة](README.md) · [index.html#p09](../index.html#p09)

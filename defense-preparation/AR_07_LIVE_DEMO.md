# دليل العرض الحي (بالعامية)

للعضو اللي هيشغّل الديمو. النسخة الإنجليزية الكاملة (فيها جدول المشاكل والحلول كامل) في `10_LIVE_DEMO_RUNBOOK.md`.

**الحالة:** كل الأوامر هنا **اتجرّبت على لابتوب الفريق يوم 4 ديسمبر**، إلا اللي مكتوب جنبه غير كده.

## قبل المناقشة بنص ساعة

```bash
cd ~/automated-e-commerce-deployment-platform
git checkout main && git pull
./scripts/demo-preflight.sh          # لازم يخلص بـ READY
```
لو طلع NOT READY بعد `local-k8s-up.sh` مباشرة، استنى 30 ثانية وشغّله تاني. غالبًا فيه pods قديمة لسه Terminating.

**اتأكد إن المفاتيح متقفلة:**
```bash
kubectl -n shop get deploy payment -o jsonpath='{.spec.template.spec.containers[0].env}'; echo   # ERROR_RATE "0"
kubectl -n shop get deploy web -o jsonpath='{.spec.template.spec.containers[0].env}'; echo       # FAIL_READY "false"
```

- افتح المتجر على **`http://127.0.0.1:8888`**، مش localhost.
- Jenkins على `http://127.0.0.1:8090`، وشغّل `shop-pipeline` مرة النهارده.
- Grafana: `./monitoring/port-forward.sh` وبعدين `http://127.0.0.1:3000`. اليوزر `admin`، والباسورد:
```bash
kubectl -n monitoring get secret grafana-admin -o jsonpath='{.data.admin-password}' | base64 -d; echo
```
- حضّر تسجيل البروفة والـ log في تاب جاهزة، كخطة بديلة.

## التسلسل (حوالي 5 دقايق)

| الوقت | المشغّل يعمل | الجمهور يشوف | المتكلم يقول | ورا الكواليس |
|---|---|---|---|---|
| 0:00 | `./scripts/demo-preflight.sh` | سطور OK وفي الآخر READY | «كل حاجة شغالة: الأدوات، والـ cluster، والـ pods، والمراقبة، و Jenkins» | فحص للقراية بس |
| 0:30 | من المتصفح: أضف منتجين، افتح السلة، اختار Cash on delivery، واطلب. وبعدين card + «Simulate a declined card» | العدد والإجمالي، رقم الطلب، ورسالة الرفض | «web اتأكد من السلة ونادى payment لكل سطر. payment قفل الصف وكتب الطلب. الكارت 0000 بيرجع 402» | `/checkout` ← `/pay` ← transaction |
| 1:30 | `./scripts/hpa-demo.sh http://localhost:8888 120` | الـ pods من 2 لـ 4 | «الـ HPA بيقيس الـ CPU كنسبة من الـ 100m، والتقليل بعد 120 ثانية» | hey بيعمل حمل، metrics-server، HPA |
| 2:30 | `./scripts/rollback-demo.sh` | الـ rollout واقف، والقديم Ready، وبعدين undo، وفي الآخر `[200]` بس | «شحنّا نسخة عمرها ما بتبقى جاهزة، والزباين ماشافوش ولا خطأ» | `FAIL_READY=true`، `maxUnavailable 0` |
| 3:30 | `./monitoring/alert-demo.sh http://localhost:8888`، وافتح `http://127.0.0.1:9090/alerts` | inactive ثم pending ثم firing (حوالي 3 دقايق) | «payment بيفشل 30%. التنبيه بيستنى دقيقتين قبل ما يضرب، عشان مايعملش إنذار كاذب» | `ERROR_RATE=0.3`، والسكربت بيرجّعها 0 في الآخر |
| 4:30 | Jenkins Stage View، و Grafana ← Shop - Golden Signals | 7 مربعات خضرا، والرسومات بتتحرك | «كل commit بيعدّي على المراحل دي» | — |

**نصيحة:** التنبيه أبطأ خطوة. شغّله في terminal تانية بعد خطوة الـ HPA على طول، واعرض الـ rollback وهو بيسخن.

**اختياري:** `./terraform/emulator.sh cycle`، وآخره «47 destroyed, EC2 instances left: 0». بياخد كام دقيقة.
**ممنوع:** أي حاجة على AWS حقيقي.

## لو حاجة باظت

| المشكلة | الحل |
|---|---|
| المتصفح مش فاتح | استخدم `127.0.0.1:8888` مش localhost |
| الطلبات بتفشل | `kubectl -n shop set env deploy/payment ERROR_RATE=0` |
| web pods بحالة `0/1` | `kubectl -n shop set env deploy/web FAIL_READY=false` |
| port 9090 مستخدم | استخدم الموجود، أو `pkill -f "port-forward svc/monitoring-kube-prometheus-prometheus"` |
| المتجر بيعرض نسخة قديمة | `kubectl -n shop rollout restart deploy/web deploy/search deploy/payment` |
| سكربت وقف بـ Ctrl+Z | `kill -9 %1`، وبعدين أمرين الـ reset اللي فوق |
| `terraform init` معلّق | `sudo sysctl -w net.ipv6.conf.all.disable_ipv6=1` |
| كل حاجة وقعت | شغّل تسجيل البروفة واشرح على الـ log (جدول PASS/FAIL) |

**أهم قاعدة: ممنوع Ctrl+Z.** بيوقف السكربت ومابيقفلهوش، والمفاتيح بتفضل مفتوحة.

## لو الـ PR #37 اتدمج (اختياري)

بيضيف لوجو، وعلامة «Demo store · sample data»، وفي الفوتر بيكتب «served by pod web-xxxx». ده بيوري توزيع الحمل بشكل حلو: اعمل refresh كذا مرة واسم الـ pod هيتغيّر. لو دمجتوه، لازم تشغّلوا `./scripts/local-k8s-up.sh` وبعده الـ preflight قبل العرض. **ما اتجرّبش على اللابتوب.**

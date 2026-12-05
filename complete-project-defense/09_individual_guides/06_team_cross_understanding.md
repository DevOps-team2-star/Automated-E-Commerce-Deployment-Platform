# خريطة الفريق: إزاي شغل كل واحد بيتسلّم للتاني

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
[⬅ الأدلة](README.md) · [index.html#p09](../index.html#p09)

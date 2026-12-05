# 12 · مكتبة الرسومات

> الرسومات دي متقسمة من العام للتفصيل: نظرة عامة الأول، وبعدين كل جزء لوحده. جنب كل رسمة: الغرض، وتقراها إزاي، وإيه الملفات اللي بتمثلها.

كل رسمة موجودة Mermaid (`.mmd`، تتعدّل) و SVG و PNG. تتعاد بـ `mmdc -i file.mmd -o file.svg -b white`.

## المشروع كله (context)
![المشروع كله (context)](architecture/01_context.png)

- **الغرض:** أول رسمة تشوفها.
- **تقراها إزاي:** المطوّر ← GitHub ← Jenkins ← registry ← المتجر ← Prometheus. و Jenkins ← AWS (متصمم).
- **الملفات:** `jenkins/Jenkinsfile`، و `k8s/`، و `monitoring/`
- **المصدر:** [`architecture/01_context.mmd`](architecture/01_context.mmd) · [SVG](architecture/01_context.svg)

## الخدمات والـ ports
![الخدمات والـ ports](architecture/02_runtime_components.png)

- **الغرض:** مين بيكلم مين.
- **تقراها إزاي:** Browser ← nginx ← web ← search/payment ← PostgreSQL، والـ exporter جنب nginx.
- **الملفات:** `nginx/default.conf`، و `configmap.yaml`
- **المصدر:** [`architecture/02_runtime_components.mmd`](architecture/02_runtime_components.mmd) · [SVG](architecture/02_runtime_components.svg)

## الشراء خطوة بخطوة
![الشراء خطوة بخطوة](data_flows/08_checkout_sequence.png)

- **الغرض:** ترتيب الأحداث.
- **تقراها إزاي:** من فوق لتحت: السلة ← checkout ← لكل سطر /pay ← lock ← order.
- **الملفات:** `app/web/app.py`، و `app/payment/app.py`
- **المصدر:** [`data_flows/08_checkout_sequence.mmd`](data_flows/08_checkout_sequence.mmd) · [SVG](data_flows/08_checkout_sequence.svg)

## قاعدة البيانات
![قاعدة البيانات](data_flows/09_erd.png)

- **الغرض:** الجداول والعلاقة.
- **تقراها إزاي:** products 1 ← many orders.
- **الملفات:** `app/db/init.sql`
- **المصدر:** [`data_flows/09_erd.mmd`](data_flows/09_erd.mmd) · [SVG](data_flows/09_erd.svg)

## الـ pipeline وفروع الفشل
![الـ pipeline وفروع الفشل](workflows/04_cicd_pipeline.png)

- **الغرض:** قرارات Jenkins.
- **تقراها إزاي:** فشل قبل الـ Deploy = وقف. فشل بعده = rollback.
- **الملفات:** `jenkins/Jenkinsfile`
- **المصدر:** [`workflows/04_cicd_pipeline.mmd`](workflows/04_cicd_pipeline.mmd) · [SVG](workflows/04_cicd_pipeline.svg)

## طبقات الـ rollback
![طبقات الـ rollback](workflows/05_rollback_layers.png)

- **الغرض:** كل طبقة بتمسك إيه.
- **تقراها إزاي:** readiness ← post failure ← metric gate ← يدوي ← backups.
- **الملفات:** `web.yaml`، و `jenkins/scripts/`
- **المصدر:** [`workflows/05_rollback_layers.mmd`](workflows/05_rollback_layers.mmd) · [SVG](workflows/05_rollback_layers.svg)

## حلقة الـ HPA
![حلقة الـ HPA](workflows/07_hpa_loop.png)

- **الغرض:** التوسع.
- **تقراها إزاي:** load ← CPU ← metrics-server ← HPA ← replicas.
- **الملفات:** `hpa.yaml`
- **المصدر:** [`workflows/07_hpa_loop.mmd`](workflows/07_hpa_loop.mmd) · [SVG](workflows/07_hpa_loop.svg)

## المراقبة
![المراقبة](data_flows/10_metrics_flow.png)

- **الغرض:** مين بيقرا الأرقام.
- **تقراها إزاي:** /metrics ← Prometheus ← Grafana / rules / gate.
- **الملفات:** `monitoring/`
- **المصدر:** [`data_flows/10_metrics_flow.mmd`](data_flows/10_metrics_flow.mmd) · [SVG](data_flows/10_metrics_flow.svg)

## AWS المستهدف
![AWS المستهدف](architecture/03_aws_target.png)

- **الغرض:** شكل السحابة (متصمم، ومتجرّب على المحاكي).
- **تقراها إزاي:** Internet ← ALB ← NodePort ← nodes، و RDS خاص، و S3.
- **الملفات:** `terraform/modules/*`
- **المصدر:** [`architecture/03_aws_target.mmd`](architecture/03_aws_target.mmd) · [SVG](architecture/03_aws_target.svg)

## مسار البنية
![مسار البنية](workflows/06_infra_flow.png)

- **الغرض:** infra-apply/destroy.
- **تقراها إزاي:** bootstrap ← init ← plan ← apply ← ansible ← pipeline، و destroy بالليل.
- **الملفات:** `Jenkinsfile.infra`
- **المصدر:** [`workflows/06_infra_flow.mmd`](workflows/06_infra_flow.mmd) · [SVG](workflows/06_infra_flow.svg)

## Ansible
![Ansible](workflows/12_ansible_plays.png)

- **الغرض:** ترتيب الـ plays.
- **تقراها إزاي:** common ← server ← agents ← platform/app_config.
- **الملفات:** `ansible/site.yml`
- **المصدر:** [`workflows/12_ansible_plays.mmd`](workflows/12_ansible_plays.mmd) · [SVG](workflows/12_ansible_plays.svg)

## تسليم الشغل بين الفريق
![تسليم الشغل بين الفريق](team/11_team_handoffs.png)

- **الغرض:** إزاي التخصصات بتتربط.
- **تقراها إزاي:** A ← Docker ← CI/CD ← Kubernetes، و B (Terraform) ← Ansible ← Kubernetes، و B (المراقبة) ← metric gate.
- **الملفات:** تقسيمة الفريق + Jenkinsfile
- **المصدر:** [`team/11_team_handoffs.mmd`](team/11_team_handoffs.mmd) · [SVG](team/11_team_handoffs.svg)

## ترتيب الكلام في الـ 30 دقيقة
![ترتيب الكلام في الـ 30 دقيقة](presentation/13_speaking_order.png)

- **الغرض:** مين بيتكلم إمتى وقد إيه.
- **تقراها إزاي:** 3 صفوف: المتجر وتشغيله، وبعدين الشحن والبنية، وبعدين الإثبات والختام. اللون = المتكلم.
- **الملفات:** قسم 07 (الخطة A)
- **المصدر:** [`presentation/13_speaking_order.mmd`](presentation/13_speaking_order.mmd) · [SVG](presentation/13_speaking_order.svg)

## Timeline المشروع
![Timeline المشروع](project/14_project_timeline.png)

- **الغرض:** إمتى حصل إيه فعلًا.
- **تقراها إزاي:** من 31 أكتوبر لـ 6 ديسمبر. كل عمود يوم، وتحته اللي حصل.
- **الملفات:** git log، و docs/PROGRESS.md
- **المصدر:** [`project/14_project_timeline.mmd`](project/14_project_timeline.mmd) · [SVG](project/14_project_timeline.svg)

---
[⬅ الفهرس](../README.md) · [index.html#p12](../index.html#p12)

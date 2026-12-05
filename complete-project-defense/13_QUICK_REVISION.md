# 13 · مراجعة سريعة

> آخر 15 دقيقة قبل المناقشة.

## المشروع في جملة
متجر جاهز بـ 4 خدمات، وإحنا عملنا حواليه منصة DevOps كاملة: build، و test، و deploy، و scale، و observe، و rollback، و IaC.

## الطبقات
SHIP (Jenkins) · RUN (Kubernetes) · OBSERVE (Prometheus) · PROVISION (Terraform + Ansible).

## أرقام
7 مراحل · 5 jobs · HPA من 2 لـ 6 (4 محليًا) عند 60%، والتقليل بعد 120 ثانية · 10r/s burst 20 · 5% لمدة دقيقتين · الـ gate 0.05 لمدة 120 ثانية · 3802/3802 · 47 مورد · 8888.

## قرارات
Nginx بدل ingress-nginx · tag = SHA · مفيش replicas · maxUnavailable 0 · DEPLOYED · state في S3 + lockfile · k3s على EC2 · محاكي قبل AWS · worker واحد.

## التاريخ
31 أكتوبر الريبو · 24 نوفمبر الخطة + الكود (جلسة واحدة بمساعدة AI) · 26 نوفمبر الأجزاء 0–5 اتأكدت · 3 ديسمبر الأجزاء 6–8 · 4 ديسمبر البروفة + v1.0.0.

## قول بصراحة
AWS على المحاكي بس · Ansible فحص ثابت بس · مفيش unit tests · مفيش auth · مفيش receiver · logs على stdout بس · مفيش HTTPS · الـ limit مابيحميش الـ checkout الداخلي.

## الترتيب
A (1–7) ← Docker (8) ← K8s (9) ← B مراقبة (10) ← Kareem (11–12) ← B Terraform (13) ← Kareem Ansible (14) ← A أدلة (15) ← K8s ديمو (16) ← B حدود (17) ← A خلاصة (18).

## Reset
`kubectl -n shop set env deploy/payment ERROR_RATE=0` · `kubectl -n shop set env deploy/web FAIL_READY=false` · ممنوع Ctrl+Z.

## Checklist
- [ ] اكتبوا الأسماء مكان الـ placeholders
- [ ] شغّلوا `shop-pipeline` مرة النهارده
- [ ] جرّبوا Morph في PowerPoint
- [ ] preflight بيطلع READY على جهاز العرض
- [ ] المناقشة التجريبية مرة
- [ ] تسجيل البروفة جاهز كخطة بديلة
- [ ] الشاحن والإشعارات مقفولة

---
[⬅ الفهرس](README.md) · الصفحة التفاعلية: [index.html#p13](index.html#p13)

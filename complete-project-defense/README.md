# complete-project-defense · مشروعنا من أول يوم لحد المناقشة

**Automated E-Commerce Deployment Platform** · DEPI · DevOps Track · Team 2 · المناقشة: الأحد 6 ديسمبر 2026 · 7:00 مساءً

افتح **[index.html](index.html)** في المتصفح: دي النسخة التفاعلية (خريطة، ومحاكيات، وتايمر بروفة، و flashcards، ومناقشة تجريبية). وكل قسم موجود كمان كملف Markdown بنفس الرقم:

1. [ابدأ هنا](01_START_HERE.md)
2. [المشروع من أول يوم](02_DAY_ZERO_RECONSTRUCTION.md)
3. [الريبو ملف بملف](03_REPOSITORY_FILE_BY_FILE.md)
4. [كل تقنية بالتفصيل + القاموس](04_TECHNOLOGIES.md)
5. [القصة الكاملة](05_COMPLETE_STORY.md)
6. [المعمارية والعلاقات](06_ARCHITECTURE_AND_RELATIONSHIPS.md)
7. [خطة الـ 30 دقيقة](07_DEFENSE_PLAYBOOK_30_MIN.md)
8. [العرض (Presentation)](08_presentation/README.md)
9. [دليل كل عضو](09_individual_guides/README.md)
10. [بنك الأسئلة](10_QUESTION_BANK.md)
11. [التشغيل والديمو](11_RUNBOOK.md)
12. [مكتبة الرسومات](12_visual_library/README.md)
13. [مراجعة سريعة](13_QUICK_REVISION.md)

## العلامات المستخدمة
- ✅ مؤكَّد: مؤكَّد من الريبو أو من تشغيل حقيقي
- 🟡 استنتاج: استنتاج هندسي معقول (مش مكتوب في الريبو)
- 🟠 محاكي / فحص ثابت: اتجرّب على محاكي / فحص ثابت بس
- ⚪ مش متنفّذ: مش متنفّذ

## إزاي الحزمة دي اتبنت
- الكود اللي في قسم 03 بيتقرا من الريبو نفسه بـ `tools/build.py`، ولو أي سطر اتغيّر والـ anchor مالقاهوش، البناء بيفشل.
- الـ Markdown ده بيتولّد من نفس البيانات (`data/*.js`) بـ `tools/gen_md.js`، فالنسختين متطابقين.
- مفيش أي باسورد أو token في الحزمة. باسورد Grafana بيتقرا من الـ Secret وقت التشغيل بس.
- الحزمة دي **مابتغيّرش** كود التطبيق ولا الإعدادات ولا تاريخ Git.

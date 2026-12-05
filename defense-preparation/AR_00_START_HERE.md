# ابدأ هنا: خريطة المذاكرة

المناقشة **الأحد 6 ديسمبر الساعة 7 مساءً**. كل الملفات دي مبنية من الكود الحقيقي في الريبو، ومش من منهج الدبلومة. علامات الحالة واحدة في كل الملفات: ✔ اتجرّب، ◐ محاكي / فحص بس، ✘ مش موجود.

## الترتيب (لكل الفريق)

| # | افتح | ليه | الوقت |
|---|---|---|---|
| 1 | **الدليل التفاعلي** `VISUAL_GUIDE.html` (أو الرابط المنشور) | تشوف المشروع كخريطة مترو وتجرّب الحاجات بإيدك: رحلة طلب، و pipeline بتختار فيه العطل، و rollback، وحاسبة HPA | 30 د |
| 2 | `AR_01_PROJECT_EXPLAINED.md` | المشروع كله بالعامية، والعلاقات بين الأجزاء | 45 د |
| 3 | العرض `presentation/Ecommerce_Automation_Defense.pptx` + `06_PRESENTATION_EXPLANATION_FOR_TEAM.md` | كل شريحة: معناها، ومين يقدّمها، ويقول إيه | 60 د |
| 4 | **دليل تخصصك** (الجدول اللي تحت) | العمق في جزءك | 60–90 د |
| 5 | `AR_06_QUESTIONS_AND_MOCK.md` | طريقة بناء الإجابة، والأسئلة، والمناقشة التجريبية | 60 د |
| 6 | `12_PROJECT_GLOSSARY.md` | أي مصطلح مش فاهمه | وقت ما تحتاج |
| 7 | `13_RISKS_LIMITATIONS_AND_IMPROVEMENTS.md` | العيوب، عشان تقولها قبل ما تتسأل | 15 د |
| 8 | `15_LAST_MINUTE_CHEAT_SHEET.md` | صفحة واحدة قبل الدخول | 5 د |

## مين يقرا إيه

| العضو | التخصص (تقسيمة العرض) | دليله | يقرا كمان |
|---|---|---|---|
| Kareem | **Ansible + CI/CD** | `AR_02_GUIDE_ANSIBLE_CICD.md` | قسم الـ readiness في `AR_04` (عشان الـ rollback)، وقسم التنبيهات في `AR_05` (عشان الـ metric gate) |
| [اكتب الاسم] | **Docker** | `AR_03_GUIDE_DOCKER.md` | مراحل Build و Test و Push في `AR_02` |
| [اكتب الاسم] | **Kubernetes** | `AR_04_GUIDE_KUBERNETES.md` | الـ Deploy و Verify و الـ rollback في `AR_02` |
| [اكتب الاسم] | Nginx / المراقبة / Terraform | `AR_05_GUIDE_OTHER_TOPICS.md` | `AR_01` §5 |
| العضو اللي هيشغّل الديمو | — | `AR_07_LIVE_DEMO.md` | `10_LIVE_DEMO_RUNBOOK.md` |

**ملحوظة مهمة:** دي تقسيمة **العرض** اللي إنتوا قلتوها. الريبو مافيهوش مين كتب أنهي كود، فماتقولش «أنا اللي كتبت كذا» إلا لو ده حصل فعلًا.

## الرسومات فين

| عايز تفهم | الرسمة |
|---|---|
| المشروع كله | `11_VISUAL_DIAGRAMS/architecture/01_context`، أو خريطة المترو في الدليل التفاعلي |
| مين بيكلم مين وعلى أنهي port | `architecture/02_runtime_components` |
| الشراء خطوة بخطوة | `data_flows/08_checkout_sequence` + «رحلة الطلب» في الدليل التفاعلي |
| قاعدة البيانات | `data_flows/09_erd` |
| الـ pipeline وفروع الفشل | `workflows/04_cicd_pipeline` + المحاكي |
| طبقات الـ rollback | `workflows/05_rollback_layers` + قسم Rolling update |
| Ansible | `workflows/12_ansible_plays` |
| تسليم الشغل بين أعضاء الفريق | `team/11_team_handoffs` + قسم «الفريق» |
| AWS المستهدف | `architecture/03_aws_target` |

## الملفات الإنجليزي (مرجع)

`01`–`05`، و `07`، و `08_INDIVIDUAL_DEEP_DIVE_PACKS/`، و `09_QUESTION_BANK/`، و `16_PROJECT_EVIDENCE_INDEX.md`. فيهم نفس المعلومات بتفصيل أكتر وبأرقام السطور في الكود. ارجعلهم لما تحب تتأكد «ده مكتوب فين بالظبط».

## قبل الأحد لازم

1. اكتبوا الأسماء في `14_TEAM_OWNERSHIP_MATRIX.md` وفي الجدول اللي فوق.
2. شغّلوا `shop-pipeline` مرة على `main` النهارده.
3. افتحوا العرض في PowerPoint، وجرّبوا انتقالات Morph في الشرائح 5 و 6 و 11 و 14.
4. اعملوا المناقشة التجريبية مرة على الأقل.
5. قرروا: هتدمجوا PR #37 (اللوجو و«served by pod») ولا لأ. لو هتدمجوه، أعيدوا التشغيل والـ preflight.

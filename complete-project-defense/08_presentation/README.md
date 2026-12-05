# 08 · العرض (Presentation)

> الـ deck نفسه بالإنجليزي (ده اللي على الشاشة قدام اللجنة)، و 18 شريحة، بنفس ترتيب الكلام في قسم 07: المراقبة قبل الـ CI/CD عن قصد، و Terraform قبل Ansible. Morph بيشتغل بين 4←5، و 5←6، و 11←12، و 13←14 على PowerPoint 2019 أو Microsoft 365. على البرامج القديمة أو LibreOffice هتشوف Fade بداله. وفي notes كل شريحة: PRESENTER، و TIME، و SCRIPT، و DO NOT CLAIM، و TRANSITION.

## الملفات
- [`Defense_Presentation.pptx`](Defense_Presentation.pptx): الملف اللي هتعرضوا منه (PowerPoint، فيه Morph و speaker notes). موجود في الريبو وفي الـ zip، والصفحة المنشورة على claude.ai مابتعرضش ملفات pptx، فنزّله من GitHub.
- [`Defense_Presentation.pdf`](Defense_Presentation.pdf): نسخة احتياطي من غير Morph
- [`source/build.js`](source/build.js): الكود اللي بيبني الـ deck (pptxgenjs)
- [`source/add_morph.py`](source/add_morph.py): بيضيف Morph للشرائح 5 و 6 و 12 و 14

## الشرائح
| # | العنوان | مين | Morph | الرسالة |
|---|---|---|---|---|
| 1 | Automated E-Commerce Deployment Platform | عضو A: الافتتاح والتطبيق و Nginx |  | التطبيق جالنا جاهز، وإحنا عملنا المنصة. الشريط: commit ← build ← test ← deploy ← verify ← observe. |
| 2 | When do online shops go down? | عضو A: الافتتاح والتطبيق و Nginx |  | مش لوحدها: لما حد يغيّر حاجة. 4 مخاطر. |
| 3 | Requirements → measurable goals | عضو A: الافتتاح والتطبيق و Nginx |  | كل خطر اتحوّل لرقم بنقيسه. |
| 4 | What we had to ship | عضو A: الافتتاح والتطبيق و Nginx |  | 4 خدمات: web، و search، و payment، و PostgreSQL. |
| 5 | Architecture: four layers | عضو A: الافتتاح والتطبيق و Nginx | Morph | الصناديق بتطير لطبقة RUN، وحواليها SHIP و OBSERVE و PROVISION. |
| 6 | Zoom: one request | عضو A: الافتتاح والتطبيق و Nginx | Morph | Browser ← k3d LB ← nginx ← web ← search/payment ← DB. |
| 7 | Checkout + data | عضو A: الافتتاح والتطبيق و Nginx |  | مرة لكل سطر، و `FOR UPDATE`، و 402 للكارت المرفوض. ← تسليم لعضو Docker |
| 8 | Packaging: Docker + Compose | عضو Docker |  | multi-stage، و non-root، و worker واحد، و tag = SHA. ← تسليم لعضو Kubernetes |
| 9 | Self-healing and autoscaling | عضو Kubernetes (وهو مشغّل الديمو) |  | probes، و rolling update، و HPA من 2 لـ 4 (الرسم من البروفة). ← تسليم لعضو B |
| 10 | One set of metrics, three consumers | عضو B: المراقبة و Terraform/AWS |  | Grafana، و 4 alerts، و Jenkins metric gate. ← تسليم لـ Kareem |
| 11 | Seven stages from commit to verified deploy | Kareem: CI/CD + Ansible |  | 7 مراحل و 5 jobs ككود. |
| 12 | Five layers stop a bad release | Kareem: CI/CD + Ansible | Morph | Verify بيتفتح: 3802/3802. ← تسليم لعضو B |
| 13 | The AWS environment, written in Terraform | عضو B: المراقبة و Terraform/AWS |  | 5 modules، و state في S3، و 47 مورد على المحاكي. ← تسليم لـ Kareem |
| 14 | Terraform builds, Ansible configures | Kareem: CI/CD + Ansible | Morph | 4 plays، و idempotent، وفحص ثابت بس. ← تسليم لعضو A |
| 15 | Evidence | عضو A: الافتتاح والتطبيق و Nginx |  | أرقام اتقاست فعلًا. |
| 16 | Live demo | عضو Kubernetes (وهو مشغّل الديمو) |  | K8s بيشغّل و A بيتكلم: preflight ← شراء ← HPA ← rollback ← alert. |
| 17 | Honest limits | عضو B: المراقبة و Terraform/AWS |  | AWS على المحاكي، ومفيش unit tests، ومفيش receiver… ← تسليم لعضو A |
| 18 | Conclusion | عضو A: الافتتاح والتطبيق و Nginx |  | الخلاصة + مين بيجاوب على أنهي سؤال. |

## البناء من جديد
```bash
cd 08_presentation/source
PPTX_SKILL=<pptx skill dir> node build.js stage.pptx
python3 add_morph.py stage.pptx ../Defense_Presentation.pptx 5 6 12 14
```
الأسماء في speaker notes: غيّر `const A = "[Member A] ..."` وباقي المتغيرات في أول `build.js`.

---
[⬅ الفهرس](../README.md) · [index.html#p08](../index.html#p08)

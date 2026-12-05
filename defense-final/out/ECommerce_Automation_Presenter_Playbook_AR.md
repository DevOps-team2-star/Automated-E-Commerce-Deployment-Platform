# ECommerce Automation — Presenter Playbook (AR)

**المشروع:** Automated E-Commerce Deployment Platform · DEPI · DevOps Specialization · Team 2  
**الـ defense:** الأحد 6 ديسمبر 2026، الساعة 7:00 مساءً بتوقيت القاهرة · **مدة الجلسة:** 30 دقيقة كاملة، بالـ demo والأسئلة  
**الفريق:** Kareem Salah، Hesham Mohamed، Ahmed Refat، Ahmed Mohamed Awaad، Ahmed Osama · **الـ instructor:** Ahmed Gamil

> الملف ده للفريق بس. الـ PowerPoint هو اللي اللجنة بتشوفه، وده اللي بنذاكر منه. كل رقم هنا جاي من الـ repo أو من الـ rehearsals المتسجلة في docs/PROGRESS.md. ولو حاجة مش متأكد منها، قول "ماجربناش ده" ومتخمنش.

## 0. قبل ما تبدأ: الأدوار

| الكود | الدور | بيغطي | الحالة |
|---|---|---|---|
| A | العضو A — التطبيق و Nginx | التطبيق الـ provided، ورحلة الـ request، و Nginx، والافتتاح والختام وإدارة الأسئلة | **مقترح، لازم الفريق يأكده** |
| D | عضو Docker | الـ Dockerfiles، والـ images، و docker compose | متأكد منه |
| N | عضو Kubernetes | الـ Deployments، والـ probes، والـ rolling update، والـ HPA، و Kustomize؛ وهو اللي على الكيبورد في الـ demo | متأكد منه |
| B | العضو B — المراقبة و Terraform | Prometheus و Grafana والـ alerts، و Terraform ومكونات AWS | **مقترح، لازم الفريق يأكده** |
| K | Kareem — CI/CD و Ansible | Jenkins والـ pipeline، والـ rollback، و Ansible | متأكد منه |

ربط الأسماء بالأدوار: Kareem Salah هو K. وباقي الأسماء (Hesham Mohamed، Ahmed Refat، Ahmed Mohamed Awaad، Ahmed Osama) **مش معروف مين فيهم D أو N أو A أو B**. اكتبوها هنا قبل البروفة، واستبدلوا كل [الاسم] في السكريبتات:

| الكود | الاسم |
|---|---|
| K | Kareem Salah |
| D | ____________ |
| N | ____________ |
| A | ____________ |
| B | ____________ |

## 1. الاستراتيجية: القصة اللي بنحكيها

**القصة في سطر:** المتاجر بتقع وقت التغيير، فعملنا منصة بتخلي التغيير آمن: بتبني، وتختبر، وتنشر، وتتأكد، وترجع لوحدها لو حاجة باظت، وكل ده code.

| السؤال | الإجابة اللي بنينا عليها الترتيب |
|---|---|
| أهم قصة في المشروع؟ | الـ release الآمنة: rolling update، ثم metric gate، ثم rollback أوتوماتيك، والدليل 0 requests فشلت من 3802. ده اللي بيفرّقنا. |
| اللجنة لازم تفهم إيه الأول؟ | إن التطبيق كان provided، وإن شغلنا هو المنصة. وبعدها المشكلة: الخطر بييجي وقت التغيير. |
| محتاجين context إيه قبل كل جزء؟ | الأربع services (سلايد 3)، والخريطة (سلايد 4)، ثم Docker، ثم Kubernetes، ثم المراقبة، ثم الـ pipeline. المراقبة لازم تيجي قبل الـ pipeline لأن الـ metric gate بيقرا منها. |
| اللجنة تشوف إيه في كل مرحلة؟ | screenshot حقيقي، و diagrams بتكبر بالـ Morph (الخريطة ثم RUN، والـ stages ثم Verify، و AWS ثم Ansible)، وكود حقيقي، و chart من rehearsal، وأرقام متسجلة. |
| مين أنسب واحد لكل موضوع؟ | صاحب الجزء. واللي على الكيبورد في الـ demo هو عضو Kubernetes لأن كل الأوامر kubectl. |
| إيه المواضيع اللي معتمدة على بعض؟ | Docker يجي قبل Kubernetes. والمراقبة قبل الـ pipeline. والـ pipeline قبل الـ rollback. و Terraform قبل Ansible. |
| إيه اللي بيتقال بدري وبيرجع بعدين؟ | الـ failure switches (سلايد 3) بترجع في الـ demo. والـ readiness (سلايد 7) بترجع كـ layer 1 في الـ rollback. والـ metrics (سلايد 8) بترجع في الـ metric gate. والخريطة (سلايد 4) بترجع في الـ zoom. |
| إيه اللي بيتعرض live؟ | المتجر، والنسخة البايظة اللي بترجع والـ requests كلها 200، والـ stage view، والـ alert. أما الـ HPA و Terraform فبياخدوا دقايق، فبنعرض نتايجهم من الـ rehearsal، ولو الوقت سمح بنشغّلهم في الأسئلة. |
| إيه اللي يتأجل للأسئلة أو الـ appendix؟ | الكود الكامل، والـ HPA formula، والـ checkout SQL، والـ Nginx config، والـ trade-offs، وخريطة الـ repo (A1 لـ A11). |

## 2. ترتيب المتحدثين (Speaker sequence matrix)

| # | المتحدث | السلايدز | الموضوع | البداية | المدة | ليه في المكان ده؟ | التسليم |
|---|---|---|---|---|---|---|---|
| 1 | العضو A — التطبيق و Nginx | 1، 2، 3، 4، 5 | منصة نشر أوتوماتيك لمتجر إلكتروني · المتجر بيقع وقت التغيير، فحولنا كل خطر لرقم نقيسه · المتجر اللي كان مطلوب ننشره: أربع services · أربع طبقات: نشحن، نشغّل، نراقب، نجهّز البنية · كل request بيدخل من Nginx | 00:00 | 5:05 | صاحب التطبيق و Nginx بيفتح، لأن القصة بتبدأ من المتجر اللي كان مطلوب ننشره، وبعدين الخريطة. الخمس سلايدز دول وحدة واحدة متصلة (ليه، وإيه، وإزاي متنظم)، فتقطيعها هيكسر الفهم. | شفنا إزاي الأربع services بيكلموا بعض. عشان يشتغلوا بنفس الشكل على اللابتوب وفي الـ pipeline وعلى الـ cluster، لازم كل واحدة تبقى image. [عضو Docker] هيشرح ده. |
| 2 | عضو Docker | 6 | image صغيرة، non-root، ومتعلّم عليها بالـ commit | 05:15 | 1:20 | الـ image هي أول حجر في المنصة، وكل الطبقات اللي بعدها معتمدة عليه. | عندنا دلوقتي image لكل service. بس الـ container لو وقع مش هيقوم لوحده، ولو الـ traffic زاد مش هيتضاعف. هنا بييجي Kubernetes، و[عضو Kubernetes] هيكمّل. |
| 3 | عضو Kubernetes | 7 | Kubernetes بيصلّح نفسه وبيكبر تحت الضغط، وقسناه | 06:45 | 1:25 | بعد ما بقى عندنا images، السؤال الطبيعي: مين بيشغّلها ويصلّحها ويكبّرها؟ | Kubernetes بيقرر بناءً على الـ CPU. بس احنا كمان محتاجين نعرف الـ errors والـ latency، ونعرف إمتى نصحّي حد. [العضو B] هيشرح طبقة المراقبة. |
| 4 | العضو B — المراقبة و Terraform | 8 | مصدر أرقام واحد، وتلات حاجات بتقراه | 08:20 | 1:15 | المراقبة لازم تتشرح قبل الـ pipeline، لأن الـ metric gate في Verify بيقرا من Prometheus. | دلوقتي عندنا images، و cluster بيصلّح نفسه، وأرقام بتقولنا هو سليم ولا لأ. فاضل الحاجة اللي بتربط ده كله ببعض: إزاي أي commit يوصل للـ cluster من غير ما حد يلمسه. Kareem. |
| 5 | Kareem — CI/CD و Ansible | 9، 10 | سبع stages من الـ commit لحد deploy اتأكدنا منه · خمس طبقات بتوقف أي release بايظة | 09:45 | 2:45 | الـ pipeline بيجمع كل اللي فات، والـ rollback هو أقوى نقطة في المشروع، فبيتقالوا ورا بعض من غير ما حد يقطع. | كل اللي شفناه شغال على اللابتوب، والخطوة الجاية إن نفس المنصة تبقى على السحابة، والسحابة دي متكتبة code. [العضو B] راجع لنا بـ Terraform. |
| 6 | العضو B — المراقبة و Terraform | 11 | بيئة AWS كلها مكتوبة Terraform، واتجربت على emulator | 12:40 | 1:20 | B راجع: من اللابتوب للسحابة. Terraform شغله، ورجوعه هنا طبيعي لأن الـ AWS جزء منفصل عن المراقبة. | Terraform بيعمل الـ machines ويكتب عناوينها في ملف. بس الـ machine الفاضية مش cluster. Kareem هيكمّل بـ Ansible اللي بيقرا الملف ده. |
| 7 | Kareem — CI/CD و Ansible | 12 | Terraform بيعمل السيرفرات، و Ansible بيظبطها | 14:10 | 1:05 | Kareem راجع: Ansible بيقرا الـ outputs بتاعة Terraform. ده الـ hand-off اللي فيه، وهو تاني مسؤولية ليه. | كده شرحنا كل طبقة. دلوقتي هنوريكم الأهم live: المتجر، و release بايظة بترجع من غير ما حد يشوف error، والـ alert. [عضو Kubernetes] على الكيبورد. |
| 8 | عضو Kubernetes | 13 | Demo: الـ cluster سليم: kubectl get pods,hpa | 15:45 | 0:30 | عضو Kubernetes على الكيبورد لأن الـ demo كله kubectl. كل جزء بيحكيه صاحبه، فكل claim بيتثبت بصوت اللي عمله. | — |
| 9 | العضو A — التطبيق و Nginx | 13 | Demo: المتجر: بحث، و cart، و order، وكارت مرفوض | 16:15 | 1:00 | جزء من الـ demo بيحكيه صاحبه. | — |
| 10 | Kareem — CI/CD و Ansible | 13 | Demo: نسخة بايظة كلها 200، و stage view، و rollout undo | 17:15 | 2:20 | جزء من الـ demo بيحكيه صاحبه. | — |
| 11 | العضو B — المراقبة و Terraform | 13 | Demo: الـ alert في Prometheus: pending ثم firing | 19:35 | 0:50 | جزء من الـ demo بيحكيه صاحبه. | — |
| 12 | عضو Kubernetes | 13 | Demo: كل الـ pods Running، والرجوع للسلايدز | 20:25 | 0:20 | جزء من الـ demo بيحكيه صاحبه. | — |
| 13 | عضو Docker | 14 | اللي قسناه، واللي لسه ناقص | 21:00 | 1:05 | بعد الـ demo مباشرة الأرقام بتبقى مصدّقة. وعضو Docker بياخد فرصة تانية للكلام عن الأدلة والحدود. | دي الأرقام ودي الحدود. [العضو A] هيقفل. |
| 14 | العضو A — التطبيق و Nginx | 15 | النشر بقى حاجة عادية، وده كان الهدف | 22:15 | 0:45 | نفس اللي فتح بيقفل وبيوجّه الأسئلة، فالدايرة بتتقفل. | — |
| 15 | العضو A — التطبيق و Nginx بيوجّه، وكل واحد بيجاوب في جزءه | Q&A + appendix | الأسئلة | 23:00 | 6:00 | الأسئلة بتروح لصاحب الجزء (شوف قسم 7) | — |

**عدد مرات الكلام والوقت لكل عضو** (من غير الأسئلة):

| العضو | عدد الـ blocks | إجمالي وقت الكلام |
|---|---|---|
| العضو A — التطبيق و Nginx | 3 | 6:50 |
| عضو Docker | 2 | 2:25 |
| عضو Kubernetes | 3 | 2:15 |
| العضو B — المراقبة و Terraform | 3 | 3:25 |
| Kareem — CI/CD و Ansible | 3 | 6:10 |

العضو A بياخد أطول block في الأول (من سلايد 1 لـ 5)، لأن دي وحدة واحدة: المشكلة ثم المتجر ثم الخريطة. بعد كده بيرجع كـ narrator في الـ demo وفي الختام. و Kareem و B كل واحد بيرجع مرتين، والرجوع ده مقصود (Terraform بعد المراقبة، و Ansible بعد Terraform)، ومحدش فيهم بيعيد مقدمته.

## 3. الـ Run-of-show المختصر

الجلسة كلها 30:00: كلام 16:05، و demo 5:00، وتسليمات وتجهيز شاشة 1:55، وأسئلة 6:00، و buffer 1:00. الجدول الكامل بالأهداف موجود في ECommerce_Automation_Run_of_Show_AR.pdf.

| من | لحد | إيه | مين | سلايد |
|---|---|---|---|---|
| 00:00 | 00:45 | منصة نشر أوتوماتيك لمتجر إلكتروني | العضو A — التطبيق و Nginx | 1 |
| 00:45 | 01:45 | المتجر بيقع وقت التغيير، فحولنا كل خطر لرقم نقيسه | العضو A — التطبيق و Nginx | 2 |
| 01:45 | 02:45 | المتجر اللي كان مطلوب ننشره: أربع services | العضو A — التطبيق و Nginx | 3 |
| 02:45 | 04:00 | أربع طبقات: نشحن، نشغّل، نراقب، نجهّز البنية | العضو A — التطبيق و Nginx | 4 |
| 04:00 | 05:05 | كل request بيدخل من Nginx | العضو A — التطبيق و Nginx | 5 |
| 05:05 | 05:15 | _تسليم_ | — | — |
| 05:15 | 06:35 | image صغيرة، non-root، ومتعلّم عليها بالـ commit | عضو Docker | 6 |
| 06:35 | 06:45 | _تسليم_ | — | — |
| 06:45 | 08:10 | Kubernetes بيصلّح نفسه وبيكبر تحت الضغط، وقسناه | عضو Kubernetes | 7 |
| 08:10 | 08:20 | _تسليم_ | — | — |
| 08:20 | 09:35 | مصدر أرقام واحد، وتلات حاجات بتقراه | العضو B — المراقبة و Terraform | 8 |
| 09:35 | 09:45 | _تسليم_ | — | — |
| 09:45 | 11:10 | سبع stages من الـ commit لحد deploy اتأكدنا منه | Kareem — CI/CD و Ansible | 9 |
| 11:10 | 12:30 | خمس طبقات بتوقف أي release بايظة | Kareem — CI/CD و Ansible | 10 |
| 12:30 | 12:40 | _تسليم_ | — | — |
| 12:40 | 14:00 | بيئة AWS كلها مكتوبة Terraform، واتجربت على emulator | العضو B — المراقبة و Terraform | 11 |
| 14:00 | 14:10 | _تسليم_ | — | — |
| 14:10 | 15:15 | Terraform بيعمل السيرفرات، و Ansible بيظبطها | Kareem — CI/CD و Ansible | 12 |
| 15:15 | 15:45 | _تجهيز الشاشة للـ demo (الـ terminal والـ browser)_ | — | — |
| 15:45 | 20:45 | Live demo — اللي هتشوفوه | عضو Kubernetes | 13 |
| 20:45 | 21:00 | _الرجوع للسلايدز_ | — | — |
| 21:00 | 22:05 | اللي قسناه، واللي لسه ناقص | عضو Docker | 14 |
| 22:05 | 22:15 | _تسليم_ | — | — |
| 22:15 | 23:00 | النشر بقى حاجة عادية، وده كان الهدف | العضو A — التطبيق و Nginx | 15 |
| 23:00 | 29:00 | الأسئلة | A بيوجّه | 15 + appendix |
| 29:00 | 30:00 | buffer | — | — |

## 4. شرح كل سلايد

## Slide 1 — منصة نشر أوتوماتيك لمتجر إلكتروني

### 1. الهدف من السلايد
اللجنة تعرف مين احنا، والمشروع بيعمل إيه في جملة واحدة، وإن الـ application نفسه كان provided وشغلنا هو كل اللي حواليه.

### 2. ليه حطينا السلايد دي هنا؟
أول 45 ثانية بتحدد اللجنة هتسمعنا إزاي. بنحدد الـ scope من الأول عشان محدش يسأل بعدين "انتوا اللي كتبتوا الـ Flask app؟".

### 3. مين اللي هيشرح؟
العضو A — التطبيق و Nginx

### 4. الوقت
0:45 دقيقة

### 5. شرح السلايد بالتفصيل
السلايد عليها اسم المشروع، وسطر واحد بيلخصه: من Git commit لمتجر شغال ومتراقب وبيعمل scale لوحده، ومعاه طريق رجوع أوتوماتيك. تحت فيه شريط من ست خطوات (commit ← build ← test ← deploy ← verify ← observe)، و verify متلوّنة amber لأنها أقوى جزء عندنا. وتحت خالص أسماء الفريق والـ instructor.

### 6. السكريبت المقترح للكلام
> مساء الخير. احنا Team 2 من DEPI، الـ DevOps track. مشروعنا اسمه Automated E-Commerce Deployment Platform. الـ application نفسه، يعني المتجر بالـ Flask، كان provided لينا. شغلنا هو كل اللي حواليه: إزاي المتجر ده يتعمله build ويتعمله test ويتنشر ويتراقب، ويرجع لوحده لو حصلت مشكلة. الشريط اللي تحت ده هو القصة كلها. أنا [الاسم] وهفتح معاكم، ومعايا [الأسماء]، وكل واحد هيشرح الجزء اللي مسؤول عنه.

### 7. شرح كل مصطلح مهم
- **Deployment platform**: مجموعة الأدوات والـ automation اللي بتاخد الكود وتشغّله في بيئة حقيقية بأمان.
- **Provided application**: كود اتسلم لينا جاهز. احنا مش بنقيّمه، احنا بنشغّله.
- **DevOps lifecycle**: الدورة كلها: build ثم test ثم release ثم deploy ثم monitor، وبعدين نرجع للكود تاني.

### 8. هنشاور على إيه؟
الشريط اللي تحت، وخصوصًا مربع verify الـ amber.

### 9. أهم معلومة لازم اللجنة تفتكرها
**احنا عملنا المنصة اللي بتنشر المتجر بأمان، والمتجر نفسه كان جاهز.**

### 10. الأسئلة المتوقعة
- **س: مين اللي كتب الـ application؟**
  - **إجابة مختصرة:** كان provided من الكورس، وشغلنا هو الـ platform.
  - **بالتفصيل:** عدّلنا في الكود حاجات بسيطة لما كانت بتمنع مهمة DevOps، وده متوثق في docs/PROGRESS.md. الـ endpoints بتاعة health و metrics والـ failure switches كانت موجودة في الكود الـ provided.
- **س: مين عمل إيه في الفريق؟**
  - **إجابة مختصرة:** كل واحد هيقدّم الجزء اللي مسؤول عنه، وهتشوفوا ده في ترتيب الكلام.
  - **بالتفصيل:** Kareem مسؤول عن الـ CI/CD و Ansible، وفي عضو مسؤول عن Docker، وعضو عن Kubernetes. باقي التوزيع حسب الـ ownership matrix اللي الفريق متفق عليها.

### 11. الأخطاء اللي لازم نتجنبها
متقولش إننا كتبنا المتجر. ومتقولش إنه شغال على AWS دلوقتي.

### 12. الانتقال للسلايد اللي بعدها
نبدأ بالسؤال الأهم: المتاجر الأونلاين بتقع إمتى؟

### 13. الانتقال للمتحدث التالي
مفيش تسليم هنا: نفس المتحدث بيكمّل.

### 14. نسخة مختصرة
احنا Team 2. المتجر كان جاهز، وشغلنا إننا نخلي نشره أوتوماتيك وآمن ومتراقب، ولو حاجة باظت يرجع لوحده.

---

## Slide 2 — المتجر بيقع وقت التغيير، فحولنا كل خطر لرقم نقيسه

### 1. الهدف من السلايد
اللجنة تفهم المشكلة اللي بنحلها (أربع مخاطر) وإن كل خطر بقى له target رقمي، وآلية، وملف بينفّذه.

### 2. ليه حطينا السلايد دي هنا؟
من غير مشكلة واضحة كل الأدوات هتبان استعراض. السلايد دي بتربط كل جزء جاي بسبب.

### 3. مين اللي هيشرح؟
العضو A — التطبيق و Nginx

### 4. الوقت
1:00 دقيقة

### 5. شرح السلايد بالتفصيل
جدول من 4 صفوف. كل صف فيه: الخطر، وإيه اللي بيحصل، والـ target بتاعنا، والآلية، والملف. (1) release بايظة توصل للزباين: zero downtime، ورجوع لو الـ 5xx عدّت 5%. (2) traffic عالي فجأة: HPA من 2 لـ 6 pods عند 60% CPU، و 4 على اللابتوب. (3) payment يفشل في صمت: 4 alerts و dashboards. (4) سيرفرات متظبطة باليد: البيئة كلها code بـ Terraform و Ansible.

### 6. السكريبت المقترح للكلام
> المتاجر نادرًا ما بتقع لوحدها. غالبًا بتقع لما حد يغيّر حاجة. فاحنا اشتغلنا على أربع مواقف: release بايظة توصل للزباين ومحدش يعرف يرجعها بسرعة، أو traffic بيزيد فجأة وعدد السيرفرات ثابت، أو الـ payment يبدأ يفشل ومحدش ياخد باله، أو سيرفرات متظبطة باليد فمفيش بيئتين زي بعض. كل واحدة من دول حولناها لرقم نقدر نقيسه. مثلًا zero downtime، ولو الـ errors عدّت 5% بعد الـ deploy النسخة بترجع لوحدها. والعمود الأخير بيقولك تفتح أنهي ملف لو عايز تتأكد.

### 7. شرح كل مصطلح مهم
- **Zero downtime**: الزباين مايشوفوش أي error أثناء نشر نسخة جديدة.
- **5xx**: أخطاء من ناحية السيرفر (500، 502، 503). دي اللي بنقيس بيها إن النسخة بايظة.
- **HPA**: Horizontal Pod Autoscaler: بيزوّد أو يقلل عدد الـ pods حسب الـ CPU.
- **Infrastructure as Code**: البيئة متوصّفة في ملفات تتعمل لها version وتتعاد بنفس الشكل.

### 8. هنشاور على إيه؟
الأربع صفوف بالترتيب، وبعدين عمود "الملف" على اليمين.

### 9. أهم معلومة لازم اللجنة تفتكرها
**كل خطر عندنا له رقم، وآلية، وملف.**

### 10. الأسئلة المتوقعة
- **س: دي مشكلة حقيقية في شركة؟**
  - **إجابة مختصرة:** دي مشكلة الـ release safety العامة. احنا ماعملناش دراسة على شركة معينة.
  - **بالتفصيل:** مانقولش إحصائيات outages من النت لأننا ماقسناهاش. احنا بنقول إن أكتر لحظة فيها خطر هي التغيير، وعشان كده المنصة بتركز على release آمنة ومتأكَّد منها وتقدر ترجع.
- **س: ليه 5% بالذات؟ وليه 60%؟**
  - **إجابة مختصرة:** قيم تصميم معقولة للـ demo، مش أرقام اتقاست.
  - **بالتفصيل:** الـ 60% بتسيب مساحة للـ spikes لحد ما الـ pods الجديدة تقوم. والـ 5% error budget شائع للـ demo. في production المفروض تتظبط من الـ SLO بتاع البيزنس.
  - **لو السؤال لحد تاني:** حوّله لـ N للـ 60%، و K للـ 5%

### 11. الأخطاء اللي لازم نتجنبها
متستخدمش إحصائيات outages عامة. ومتقولش إن الأرقام دي اتقاست من سوق حقيقي.

### 12. الانتقال للسلايد اللي بعدها
قبل ما ندخل في المنصة، نبص بسرعة على المتجر اللي كان مطلوب نشغّله.

### 13. الانتقال للمتحدث التالي
مفيش تسليم هنا: نفس المتحدث بيكمّل.

### 14. نسخة مختصرة
المتاجر بتقع وقت التغيير. عندنا أربع مخاطر، وكل واحد بقى target له رقم وآلية وملف.

---

## Slide 3 — المتجر اللي كان مطلوب ننشره: أربع services

### 1. الهدف من السلايد
اللجنة تشوف الواجهة الحقيقية وتعرف الأربع services والـ ports وإيه اللي جوه كل واحد.

### 2. ليه حطينا السلايد دي هنا؟
كل جزء جاي (containers، pods، metrics، pipeline) بيشتغل على الأربع مربعات دول. لازم يتعرفوا الأول.

### 3. مين اللي هيشرح؟
العضو A — التطبيق و Nginx

### 4. الوقت
1:00 دقيقة

### 5. شرح السلايد بالتفصيل
على الشمال screenshot حقيقي للـ storefront (web service) بالـ 12 منتج اللي في app/db/init.sql. على اليمين الأربع services: web على 8080 (الصفحة والـ cart والـ checkout)، و search على 8081 (الكتالوج والبحث)، و payment على 8082 (mock: بيكتب الـ order ويقلل الـ stock، وأي كارت آخره 0000 بيترفض بـ 402)، و PostgreSQL 16 (جدولين products و orders). وتحت سطر amber فيه الـ switches اللي بنكسر بيها الـ services عمدًا في الـ demo: ERROR_RATE و FAIL_READY و CPU_WORK.

### 6. السكريبت المقترح للكلام
> ده المتجر اللي اتسلم لينا. أربع حاجات: web وده الـ storefront، فيه الصفحة والـ cart والـ checkout. و search بيرجّع المنتجات. و payment وده mock، يعني مفيش فلوس حقيقية: بيكتب الـ order ويقلل الـ stock، وأي كارت آخره أربع أصفار بيترفض. و PostgreSQL فيها جدولين بس، products و orders. كل service فيها health و ready و metrics، وفيها switches بنستخدمها عشان نكسرها عمدًا: ERROR_RATE بيخلي payment يرجّع errors، و FAIL_READY بيخلي web مايبقاش ready أبدًا، و CPU_WORK بيخلي search يستهلك CPU. هتشوفوا التلاتة دول تاني في الـ demo.

### 7. شرح كل مصطلح مهم
- **Microservice**: service صغيرة بتعمل حاجة واحدة وبتكلم الباقيين عن طريق HTTP.
- **/health و /ready**: الأول بيقول إن الـ process عايشة، والتاني بيقول إنها جاهزة تستقبل traffic.
- **/metrics**: endpoint بيطلع أرقام زي عدد الـ requests والـ latency بصيغة Prometheus.
- **Failure injection**: إننا نكسر الـ service عمدًا عشان نثبت إن المنصة بتتعامل مع العطل.

### 8. هنشاور على إيه؟
الـ screenshot (وفي الـ header مكتوب version، وده بيبقى الـ Git SHA على الـ cluster)، وبعدين الأربع مربعات، وبعدين سطر الـ switches.

### 9. أهم معلومة لازم اللجنة تفتكرها
**أربع services، وكل واحدة فيها health و metrics و switch تكسرها.**

### 10. الأسئلة المتوقعة
- **س: فيه authentication؟ والدفع حقيقي؟**
  - **إجابة مختصرة:** لا. الـ app الـ provided مفيهوش users، والـ payment mock.
  - **بالتفصيل:** طريقة الدفع (card أو cod أو bank أو wallet) مجرد label للـ demo ومش بتتخزن. ده خارج الـ scope بتاعنا كـ DevOps.
- **س: إزاي بتمنعوا إن نفس المنتج يتباع أكتر من الـ stock؟**
  - **إجابة مختصرة:** payment بيعمل SELECT ... FOR UPDATE على صف المنتج قبل ما ينقص الـ stock.
  - **بالتفصيل:** ده row lock جوه transaction واحدة: يشيك على الـ stock (409 لو مش كفاية)، يقلله، ويعمل INSERT للـ order. ماعملناش load test مخصوص للـ overselling.
  - **لو السؤال لحد تاني:** حوّله لـ A

### 11. الأخطاء اللي لازم نتجنبها
متقولش إن في دفع حقيقي أو users. ومتقولش إن الصور بتيجي من S3 محليًا: محليًا بيظهر أول حرف بس.

### 12. الانتقال للسلايد اللي بعدها
دي الأربع مربعات. تعالوا نشوف هيعيشوا فين جوه المنصة.

### 13. الانتقال للمتحدث التالي
مفيش تسليم هنا: نفس المتحدث بيكمّل.

### 14. نسخة مختصرة
أربع services: web و search و payment (mock) و PostgreSQL. كل واحدة فيها health و metrics و switch للعطل.

---

## Slide 4 — أربع طبقات: نشحن، نشغّل، نراقب، نجهّز البنية

### 1. الهدف من السلايد
اللجنة تشوف الصورة الكاملة مرة واحدة: SHIP و RUN و OBSERVE و PROVISION، ومين مسؤول عن كل طبقة.

### 2. ليه حطينا السلايد دي هنا؟
دي الخريطة اللي هنرجعلها. أي جزء بعد كده هيبقى zoom جوه مربع منها، فاللجنة مش هتحتاج تركّب الصورة في دماغها.

### 3. مين اللي هيشرح؟
العضو A — التطبيق و Nginx

### 4. الوقت
1:15 دقيقة

### 5. شرح السلايد بالتفصيل
أربع شرايط من فوق لتحت. SHIP: الـ Git ثم Jenkins (7 stages) ثم registry (image tag = SHA) ثم Kustomize. RUN: namespace اسمه shop فيه Nginx كباب وحيد، وبعده web و search و payment و PostgreSQL. OBSERVE: Prometheus بيعمل scrape لكل service، و Grafana بيعرض. PROVISION: Terraform بيعمل الـ VPC و EC2 و RDS و S3 و ALB، و Ansible بيحوّل السيرفرات لـ cluster. وعلى يمين كل شريط اسم المسؤول. والطبقة الرابعة متعلّم عليها (emulator).

### 6. السكريبت المقترح للكلام
> دي المنصة كلها في صورة واحدة. الأربع services دخلوا طبقة RUN، وهي namespace في Kubernetes اسمها shop، وقدامهم Nginx هو الباب الوحيد. فوقهم SHIP: الكود بيدخل Git، و Jenkins بيعدّيه على 7 stages، ويعمل push لـ image متعلّم عليها بالـ commit hash، ويطبّق الـ manifests بـ Kustomize. تحت OBSERVE: Prometheus بيقرا الأرقام من كل service، و Grafana بيعرضها. وآخر طبقة PROVISION: Terraform بيوصف بيئة AWS، و Ansible بيحوّل السيرفرات لـ cluster. أول تلات طبقات شغالين على اللابتوب بتاعنا. والطبقة الأخيرة اتجربت على AWS emulator، مش AWS حقيقي، وزميلي هيوضح ده. وكل طبقة صاحبها هيشرحها.

### 7. شرح كل مصطلح مهم
- **Namespace**: مساحة منفصلة جوه Kubernetes. كل حاجة بتاعة المتجر في namespace اسمها shop.
- **Edge proxy**: أول حاجة بيقابلها أي request من برا. عندنا ده Nginx.
- **Image tag = SHA**: كل image بيتكتب عليها رقم الـ commit، فنعرف بالظبط إيه الكود اللي شغال.
- **Kustomize overlay**: نفس الـ manifests الأساسية مع تعديلات لكل بيئة (local و aws).

### 8. هنشاور على إيه؟
امشي من فوق لتحت. شاور على Nginx كباب وحيد، وعلى الشارة اللي جنب PROVISION.

### 9. أهم معلومة لازم اللجنة تفتكرها
**أربع طبقات، والأربعة code في repo واحد.**

### 10. الأسئلة المتوقعة
- **س: ليه Kubernetes لأربع services بس؟**
  - **إجابة مختصرة:** المتطلبات كانت zero downtime و autoscaling و self-healing، و k3s خفيف.
  - **بالتفصيل:** Docker compose لوحده مابيعملش rolling update ولا HPA ولا بيرجّع container وقع على node تانية. k3s بيدينا Kubernetes كامل بحجم صغير على اللابتوب وعلى EC2.
  - **لو السؤال لحد تاني:** حوّله لـ N
- **س: ليه Nginx ومش Ingress controller؟**
  - **إجابة مختصرة:** الـ community ingress-nginx اتعمله retire في مارس 2026 ومابقاش بياخد security fixes.
  - **بالتفصيل:** فشغلنا Nginx عادي كـ Deployment و Service بنفس الـ config اللي في compose. محليًا LoadBalancer على 8888، وعلى AWS NodePort 30080 ورا الـ ALB. التمن إن الـ routing بإيدينا في الـ config.
  - **لو السؤال لحد تاني:** حوّله لـ A

### 11. الأخطاء اللي لازم نتجنبها
متقولش إن الطبقة الرابعة شغالة على AWS. اتعمل لها apply على emulator بس.

### 12. الانتقال للسلايد اللي بعدها
ندخل جوه طبقة RUN ونمشي ورا request واحد.

### 13. الانتقال للمتحدث التالي
مفيش تسليم هنا: نفس المتحدث بيكمّل.

### 14. نسخة مختصرة
أربع طبقات: SHIP بـ Jenkins، و RUN بـ Kubernetes و Nginx، و OBSERVE بـ Prometheus و Grafana، و PROVISION بـ Terraform و Ansible.

---

## Slide 5 — كل request بيدخل من Nginx

### 1. الهدف من السلايد
اللجنة تفهم الـ routing، والـ rate limit، وإن الـ services بتلاقي بعض بأسماء DNS جوه الـ cluster.

### 2. ليه حطينا السلايد دي هنا؟
Morph من السلايد اللي فاتت: طبقة RUN بتكبر. ده آخر سلايد للتطبيق قبل ما نروح لإزاي اتبنى واتشغّل.

### 3. مين اللي هيشرح؟
العضو A — التطبيق و Nginx

### 4. الوقت
1:05 دقيقة

### 5. شرح السلايد بالتفصيل
Browser ثم Nginx (2 replicas) وبعده 3 مسارات: / بيروح لـ web على 8080، و /api/search/ لـ search على 8081، و /api/payment/ لـ payment على 8082 بـ limit_req 10 r/s و burst 20، وبعدها 429. web نفسه بيكلّم search عشان المنتجات، وبيكلّم payment مرة لكل سطر في الـ cart. search و payment بيكلموا PostgreSQL. وتحت ملاحظة amber: الـ rate limit بيحمي الـ public path بس، لأن web بيكلّم payment من جوه.

### 6. السكريبت المقترح للكلام
> خلينا ندخل جوه طبقة RUN. أي request من الـ browser بيوصل الأول لـ Nginx، وشغال منه نسختين. لو المسار / بيروح للـ storefront، ولو /api/search بيروح لـ search، ولو /api/payment بيروح لـ payment، وعليه rate limit عشرة requests في الثانية مع burst عشرين، وبعد كده Nginx بيرد 429. وكمان Nginx بيعمل retry لو الـ pod رد 502 أو 503. جوه الـ cluster الـ services بتلاقي بعض بالاسم، زي search:8081، من غير IPs. وملاحظة صريحة: الـ checkout من الـ storefront مش بيعدّي على الـ rate limit، لأن web بيكلّم payment من جوه الـ cluster.

### 7. شرح كل مصطلح مهم
- **Reverse proxy**: سيرفر بيستقبل الـ request ويوديها للـ service المناسبة ويرجّع الرد.
- **limit_req**: إعداد في Nginx بيحدد عدد الـ requests لكل IP. لو زادت بيرد 429 Too Many Requests.
- **Service DNS**: Kubernetes بيدي كل Service اسم، والاسم ده بيوصل لأي pod سليم وراه.
- **proxy_next_upstream**: Nginx بيجرب تاني لو الـ upstream رد error أو timeout أو 502 أو 503.

### 8. هنشاور على إيه؟
المسار من الشمال لليمين، وبعدين الملاحظة الـ amber تحت.

### 9. أهم معلومة لازم اللجنة تفتكرها
**باب واحد من برا، وجوه الـ cluster كله بالأسماء.**

### 10. الأسئلة المتوقعة
- **س: Nginx بيعمل load balancing إزاي؟**
  - **إجابة مختصرة:** اسم الـ Service بيوصل لكل الـ pods السليمة، و Kubernetes بيوزّع الـ connections.
  - **بالتفصيل:** upstream web_up بيشاور على web:8080، وده ClusterIP قدامه كل الـ pods اللي ready. ومعاه keepalive 16 عشان يعيد استخدام الـ TCP connections.
- **س: يعني الـ rate limit مابيحميش الـ checkout؟**
  - **إجابة مختصرة:** صح. بيحمي /api/payment/ العام بس. ودي حدود معروفة.
  - **بالتفصيل:** web بيكلّم http://payment:8082 مباشرة جوه الـ cluster. لو عايزين نحمي الـ checkout نحط الـ limit على /checkout في Nginx، أو نحط limiter جوه web.

### 11. الأخطاء اللي لازم نتجنبها
متقولش إن الـ rate limit بيحمي الـ checkout. ومتقولش إن فيه HTTPS.

### 12. الانتقال للسلايد اللي بعدها
ده شكل التطبيق. نبدأ المنصة من أول حجر: إزاي كل service بتتغلّف.

### 13. الانتقال للمتحدث التالي
شفنا إزاي الأربع services بيكلموا بعض. عشان يشتغلوا بنفس الشكل على اللابتوب وفي الـ pipeline وعلى الـ cluster، لازم كل واحدة تبقى image. [عضو Docker] هيشرح ده.

### 14. نسخة مختصرة
Nginx هو الباب: / لـ web، و /api/search لـ search، و /api/payment لـ payment بـ rate limit 10 r/s. وجوه الـ cluster الـ services بتلاقي بعض بالأسماء.

---

## Slide 6 — image صغيرة، non-root، ومتعلّم عليها بالـ commit

### 1. الهدف من السلايد
اللجنة تقتنع إن الـ images مبنية صح: multi-stage و non-root و HEALTHCHECK و tag = SHA، وإن compose بيشغّل المتجر كله.

### 2. ليه حطينا السلايد دي هنا؟
الـ image هي الوحدة اللي بتتنقل بين كل الطبقات. لازم تتشرح قبل Kubernetes والـ pipeline.

### 3. مين اللي هيشرح؟
عضو Docker

### 4. الوقت
1:20 دقيقة

### 5. شرح السلايد بالتفصيل
على الشمال الـ Dockerfile الحقيقي بتاع web في مرحلتين. builder: python:3.12-slim و pip install --prefix=/install. runtime: COPY --from=builder، و USER 10001، و HEALTHCHECK، و gunicorn بـ worker واحد و 8 threads. في النص: image tag = الـ Git SHA ومش latest أبدًا. على اليمين 4 حقائق عن compose: depends_on بـ service_healthy، و pg_isready للـ DB، و Nginx بس اللي بيفتح port، و DB_PASSWORD من .env مش موجود في Git.

### 6. السكريبت المقترح للكلام
> كل service عندها Dockerfile بمرحلتين: الأولى بتسطّب الـ packages، والتانية بتاخد الـ packages والـ app.py بس، فالـ image أصغر ومفيهاش أدوات build. الـ container بيشتغل بـ user رقم 10001 مش root، وفيه HEALTHCHECK. وكل image بيتكتب عليها الـ Git commit hash، وعمرنا ما استخدمنا latest، فنعرف بالظبط إيه الكود اللي شغال. و gunicorn شغال بـ worker واحد وتمانية threads، لأن الـ Prometheus client بيعد لكل process، فبنعمل scale بالـ pods مش بالـ workers. و docker compose بيشغّل المتجر كله على جهاز واحد: Nginx بس اللي ليه port، والباسورد من ملف .env مش في Git. والـ pipeline بيستخدم نفس الملف ده في الـ Build والـ Test.

### 7. شرح كل مصطلح مهم
- **Multi-stage build**: Dockerfile فيه أكتر من FROM. بنبني في مرحلة وننقل الناتج بس للمرحلة الأخيرة.
- **Non-root**: الـ process مش بتشتغل admin جوه الـ container، فلو اتخترقت ضررها أقل.
- **HEALTHCHECK**: أمر Docker بيشيك على الـ container بنفسه. في Kubernetes الـ probes هي اللي بتعمل الشغل ده.
- **Immutable tag**: الـ tag مابيتغيرش بعد ما اتعمل، فنفس الـ SHA = نفس الـ image دايمًا.

### 8. هنشاور على إيه؟
مرحلتين الـ Dockerfile، وبعدين مربع الـ tag، وبعدين حقائق compose الأربعة.

### 9. أهم معلومة لازم اللجنة تفتكرها
**build مرة واحدة، والـ tag هو الـ commit، والمستخدم مش root.**

### 10. الأسئلة المتوقعة
- **س: إيه الفرق بين image و container؟**
  - **إجابة مختصرة:** الـ image قالب ثابت، والـ container نسخة شغالة منه.
  - **بالتفصيل:** الـ image layers للقراية بس. لما بنشغّلها Docker بيحط فوقها layer للكتابة، ويعزلها بـ namespaces، ويحددلها موارد بـ cgroups.
- **س: ليه slim ومش alpine؟**
  - **إجابة مختصرة:** alpine بيستخدم musl، وده ساعات بيكسر Python wheels وبيصعّب الـ debugging. slim حجمه معقول ومستقر.
  - **بالتفصيل:** التمن إن الحجم أكبر شوية. لو احتجنا أصغر نجرب distroless، بس ساعتها مش هيبقى فيه shell للـ debugging.
- **س: بتعملوا scan للـ images؟**
  - **إجابة مختصرة:** لا، مش عندنا. ودي ضمن الحاجات اللي هنعملها بعد كده.
  - **بالتفصيل:** الخطوة الطبيعية إننا نضيف Trivy كـ stage بعد Build، ونعمل pin للـ base image بالـ digest.
  - **لو السؤال لحد تاني:** حوّله لـ K لو السؤال عن مكانه في الـ pipeline

### 11. الأخطاء اللي لازم نتجنبها
متقولش إن الـ images بتتعمل لها scan أو pin بالـ digest. ومتقولش إنها رايحة Docker Hub دلوقتي: من غير credentials بتروح الـ local registry localhost:5050.

### 12. الانتقال للسلايد اللي بعدها
الـ containers لوحدها مش بتصلّح نفسها ولا بتعمل scale. ده شغل Kubernetes.

### 13. الانتقال للمتحدث التالي
عندنا دلوقتي image لكل service. بس الـ container لو وقع مش هيقوم لوحده، ولو الـ traffic زاد مش هيتضاعف. هنا بييجي Kubernetes، و[عضو Kubernetes] هيكمّل.

### 14. نسخة مختصرة
Dockerfile بمرحلتين، و non-root، و HEALTHCHECK. الـ tag هو الـ Git SHA ومش latest. compose بيشغّل المتجر كله، وهو نفسه اللي الـ pipeline بيستخدمه.

---

## Slide 7 — Kubernetes بيصلّح نفسه وبيكبر تحت الضغط، وقسناه

### 1. الهدف من السلايد
اللجنة تفهم الـ probes والـ rolling update والـ HPA، وتشوف رقم حقيقي من الـ rehearsal.

### 2. ليه حطينا السلايد دي هنا؟
دي الطبقة اللي بتنفّذ أول target (zero downtime) وتاني target (scaling). والـ rollback layer 1 مبني عليها.

### 3. مين اللي هيشرح؟
عضو Kubernetes

### 4. الوقت
1:25 دقيقة

### 5. شرح السلايد بالتفصيل
على الشمال 4 آليات. Probes: الـ readiness على /ready بتقرر الـ traffic، والـ liveness على /health بتعمل restart. Rolling update: maxSurge 1 و maxUnavailable 0، وبيحتفظ بـ 5 revisions. HPA: web و search من 2 لـ 6 pods عند 60% من request الـ CPU (100m)، و 4 على اللابتوب. PDB و Kustomize: minAvailable 1، و base مع overlays لـ local و aws. على اليمين chart حقيقي من rehearsal يوم 4 ديسمبر: search CPU عدّى 240% الساعة 14:41:59، فالـ HPA زوّد الـ pods من 2 لـ 4. وبعد ما الـ load وقف استنى 120 ثانية قبل ما يقلل.

### 6. السكريبت المقترح للكلام
> Kubernetes بيدينا أربع حاجات. الـ probes: الـ readiness بتقول الـ pod ياخد traffic ولا لأ، والـ liveness بتعمل restart لو علّق. الـ rolling update: pod جديد واحد في المرة، ومابنشيلش القديم غير لما الجديد يبقى ready. الـ HPA: بيقارن الـ CPU بالـ request، 100 millicore، والـ target 60%، من 2 لـ 6 pods، و 4 على اللابتوب. والـ chart ده من الـ rehearsal: الـ CPU بتاع search عدّى 240%، فالـ HPA ضاعف الـ pods من 2 لـ 4. ولما الـ load وقف استنى 120 ثانية قبل ما يشيل pods، عشان مايفضلش يزوّد ويقلل. وأخيرًا PDB بيضمن pod واحد على الأقل شغال وقت الصيانة.

### 7. شرح كل مصطلح مهم
- **Readiness probe**: لو فشلت الـ pod بيخرج من الـ Service فمابيستقبلش traffic، بس مابيتعملوش restart.
- **Liveness probe**: لو فشلت Kubernetes بيعمل restart للـ container.
- **maxUnavailable: 0**: مفيش pod قديم بيتشال قبل ما الجديد يبقى ready.
- **Stabilization window**: مدة الـ HPA بيستناها قبل ما يقلل الـ pods، عشان مايعملش flapping.
- **PodDisruptionBudget**: أقل عدد pods لازم يفضل شغال وقت الـ drain أو الصيانة.

### 8. هنشاور على إيه؟
الـ spike في الـ chart، وبعدين رقم 2 → 4 pods، وبعدين 120 s.

### 9. أهم معلومة لازم اللجنة تفتكرها
**2 → 4 pods لوحدها، ورقم من run حقيقي.**

### 10. الأسئلة المتوقعة
- **س: معادلة الـ HPA إيه؟**
  - **إجابة مختصرة:** desired = ceil(current × currentCPU / target).
  - **بالتفصيل:** مثال: 2 pods، والـ CPU 240%، والـ target 60%، يبقى 2 × 240 / 60 = 8، بس الـ cap المحلي 4 فوقف عند 4. الـ CPU بيتحسب كنسبة من الـ request (100m)، وعشان كده الـ requests لازم تبقى متحددة.
- **س: ليه شلتوا replicas من الـ YAML؟**
  - **إجابة مختصرة:** عشان الـ HPA هو اللي بيتحكم فيها. لو موجودة، أي apply هيرجّعها للرقم الثابت.
  - **بالتفصيل:** ده فخ معروف: kubectl apply بقيمة replicas ثابتة بيكسر اللي الـ HPA عمله. فالـ HPA بيبقى هو المصدر الوحيد للعدد.
- **س: لو الـ node وقعت؟**
  - **إجابة مختصرة:** محليًا الـ k3d cluster على جهاز واحد، فده single point of failure.
  - **بالتفصيل:** على AWS التصميم فيه agents من 0 لـ 3 و PDB، بس الـ control plane بتاع k3s server واحد. ده trade-off عشان التكلفة، واتذكر في الـ limitations.

### 11. الأخطاء اللي لازم نتجنبها
متقولش إنه عمل scale لـ 6 محليًا (الـ cap 4). ومتقولش إن الـ scale-down فوري.

### 12. الانتقال للسلايد اللي بعدها
عشان نعرف إن كل ده سليم محتاجين أرقام. ودي طبقة المراقبة.

### 13. الانتقال للمتحدث التالي
Kubernetes بيقرر بناءً على الـ CPU. بس احنا كمان محتاجين نعرف الـ errors والـ latency، ونعرف إمتى نصحّي حد. [العضو B] هيشرح طبقة المراقبة.

### 14. نسخة مختصرة
Probes و rolling update بـ maxUnavailable 0 و HPA من 2 لـ 6 (4 محليًا) عند 60%. في الـ rehearsal الـ pods بقت 4 لما الـ CPU عدّى 240%.

---

## Slide 8 — مصدر أرقام واحد، وتلات حاجات بتقراه

### 1. الهدف من السلايد
اللجنة تفهم إن الـ metrics مصدر واحد، وبيستخدمه Grafana والـ alerts و Jenkins metric gate، وتشوف تجربة alert حقيقية.

### 2. ليه حطينا السلايد دي هنا؟
الـ metric gate في الـ rollback (السلايد 10) معتمد على الطبقة دي، فلازم تتشرح قبلها.

### 3. مين اللي هيشرح؟
العضو B — المراقبة و Terraform

### 4. الوقت
1:15 دقيقة

### 5. شرح السلايد بالتفصيل
على الشمال: /metrics من web و search و payment، و nginx-exporter، وبعدين Prometheus (scrape كل 15s، وبيحتفظ بالبيانات يومين). وبعدها 3 مستهلكين: Grafana (2 dashboards: Golden Signals و Scaling)، و 4 alert rules، و Jenkins metric gate عن طريق Kubernetes API proxy. تحت جدول الـ 4 alerts. وعلى اليمين timeline حقيقي من 4 ديسمبر بـ ERROR_RATE=0.3: inactive الساعة 14:48:26، و pending الساعة 14:49:07، و firing الساعة 14:51:07. يعني بالظبط الـ for: 2m.

### 6. السكريبت المقترح للكلام
> كل service بتطلع على /metrics عدد الـ requests حسب الـ status والـ latency، و Nginx عنده exporter. ركّبنا kube-prometheus-stack بالـ Helm في namespace اسمها monitoring، و Prometheus بيعمل scrape كل 15 ثانية. الأرقام دي بيقراها تلات حاجات: Grafana فيه 2 dashboards عاملينهم code، وفيه 4 alert rules، وفيه الـ metric gate في Jenkins، وده هيشرحه Kareem. جربنا الـ alert الأساسي: خلينا payment يفشل في 30% من الـ requests. الـ alert بقى pending بعد حوالي 40 ثانية، وبقى firing بعدها بدقيقتين بالظبط، لأن الـ rule فيها for: 2m عشان ماتصحّيش حد على spike لحظي. وبصراحة: Alertmanager مفيهوش receiver، يعني الـ alert بيظهر في Prometheus بس، ومابيبعتش email ولا Slack.

### 7. شرح كل مصطلح مهم
- **Scrape**: Prometheus بيروح يسحب الأرقام من /metrics كل فترة (pull model).
- **Golden signals**: Latency و Traffic و Errors و Saturation.
- **rate()**: دالة PromQL بتحسب المعدل في الثانية لـ counter على فترة.
- **for: 2m**: الشرط لازم يفضل صح دقيقتين قبل ما الـ alert يبقى firing. قبل كده بيبقى pending.
- **ServiceMonitor**: resource بيقول لـ Prometheus يعمل scrape لأنهي services.

### 8. هنشاور على إيه؟
السهم من Prometheus للـ metric gate، وبعدين الـ timeline: inactive ثم pending ثم firing.

### 9. أهم معلومة لازم اللجنة تفتكرها
**pending لـ firing في دقيقتين بالظبط، زي ما الـ rule بتقول.**

### 10. الأسئلة المتوقعة
- **س: الـ alert بيوصل لمين؟**
  - **إجابة مختصرة:** لحد دلوقتي لـ Prometheus/Alertmanager بس. مفيش receiver.
  - **بالتفصيل:** الإضافة الجاية إننا نعمل receiver لـ Slack أو email في values.yaml بتاع الـ chart. احنا مابنقولش إن فيه notification.
- **س: ليه gunicorn بـ worker واحد؟ علاقته بالـ metrics إيه؟**
  - **إجابة مختصرة:** الـ Prometheus client بيعد لكل process، فـ worker واحد بيخلي الـ counters صح.
  - **بالتفصيل:** لو في أكتر من worker كل واحد هيبقى عنده counter لوحده، والـ scrape هيجيب واحد بس كل مرة. multiprocess mode حل تاني بس أعقد.
  - **لو السؤال لحد تاني:** حوّله لـ D
- **س: فين الـ logs؟**
  - **إجابة مختصرة:** مفيش central logging. بنستخدم kubectl logs و access log بتاع Nginx.
  - **بالتفصيل:** الخطوة الجاية Loki أو EFK. ودي في قايمة الحاجات الناقصة.

### 11. الأخطاء اللي لازم نتجنبها
متقولش إن الـ alerts بتبعت email أو Slack. ومتقولش إن عندنا central logging.

### 12. الانتقال للسلايد اللي بعدها
الأرقام دي بالظبط هي اللي Jenkins بيسأل عليها قبل ما يقبل الـ release.

### 13. الانتقال للمتحدث التالي
دلوقتي عندنا images، و cluster بيصلّح نفسه، وأرقام بتقولنا هو سليم ولا لأ. فاضل الحاجة اللي بتربط ده كله ببعض: إزاي أي commit يوصل للـ cluster من غير ما حد يلمسه. Kareem.

### 14. نسخة مختصرة
/metrics من كل service، و Prometheus كل 15s، وتلات مستهلكين: Grafana و 4 alerts والـ metric gate. الـ alert اتجرب: pending لـ firing في دقيقتين.

---

## Slide 9 — سبع stages من الـ commit لحد deploy اتأكدنا منه

### 1. الهدف من السلايد
اللجنة تفهم الـ pipeline stage بـ stage، وإن الـ checks الرخيصة الأول، وإن Jenkins نفسه configuration as code.

### 2. ليه حطينا السلايد دي هنا؟
دي الحاجة اللي بتجمع الطبقات اللي فاتت: بتستخدم الـ images بتاعة D، وتنشر على cluster بتاع N، وتسأل أرقام B.

### 3. مين اللي هيشرح؟
Kareem — CI/CD و Ansible

### 4. الوقت
1:25 دقيقة

### 5. شرح السلايد بالتفصيل
سبع مربعات: (1) Checkout: الـ tag هو الـ short SHA (8 حروف). (2) Lint: hadolint و check-sync و kustomize build للـ overlay المحلي والـ aws و py_compile و terraform fmt. (3) Build: docker compose build. (4) Test: compose smoke test فيه شراء حقيقي وكارت مرفوض 402. (5) Push: الـ registry بنفس الـ SHA. (6) Deploy: kustomize edit set image ثم kubectl apply -k. (7) Verify: rollout status ثم smoke test عن طريق Nginx ثم metric gate. فوق: Jenkins بيعمل poll لـ Git كل دقيقتين، و build واحد في المرة، و timeout 40 دقيقة. تحت: الـ 5 jobs معمولين code (JCasC + Job DSL).

### 6. السكريبت المقترح للكلام
> Jenkins شغال في Docker على اللابتوب، وبيبص على Git كل دقيقتين لأن اللابتوب مابيستقبلش webhooks. Checkout بتاخد الـ commit hash وتخليه tag لكل حاجة. Lint فيها checks سريعة: hadolint، و Kustomize build للـ overlays، و compile للـ Python، و terraform fmt، وحطيناها الأول عشان الغلطة البسيطة تقف في ثواني. Build بتبني الـ images مرة واحدة. Test بتشغّل المتجر في compose وتعمل شراء حقيقي وكارت مرفوض. Push بتبعت للـ registry. Deploy بتغيّر الـ tag في الـ overlay وتعمل apply. وآخر حاجة Verify، ودي هشرحها حالًا. وكمان Jenkins نفسه code: الـ credentials والـ 5 jobs متعرّفين في JCasC و Job DSL، فلو مسحناه وشغلناه تاني بيرجع زي ما كان.

### 7. شرح كل مصطلح مهم
- **CI و CD**: CI: كل تغيير بيتعمله build و test أوتوماتيك. CD: الناتج بيتنشر أوتوماتيك.
- **Fail fast**: الـ checks الرخيصة الأول، عشان الغلطة تقف بدري.
- **Build once**: الـ image بتتبني مرة واحدة، ونفس الـ image هي اللي بتتعمل لها test وتتنشر.
- **pollSCM**: Jenkins بيسأل Git كل فترة بدل ما يستنى webhook.
- **JCasC**: Jenkins Configuration as Code: إعدادات Jenkins في YAML بدل ما تتعمل بالضغط على الأزرار.

### 8. هنشاور على إيه؟
امشي على الـ stages من الشمال لليمين، ووقف عند Verify الـ amber.

### 9. أهم معلومة لازم اللجنة تفتكرها
**build مرة واحدة، والـ checks الرخيصة الأول، و Verify هي الحارس.**

### 10. الأسئلة المتوقعة
- **س: ليه Jenkins ومش GitHub Actions؟**
  - **إجابة مختصرة:** Jenkins أداة الكورس، وشغال جنب الـ cluster المحلي، ومتعرّف كله code.
  - **بالتفصيل:** GitHub Actions محتاج runner يوصل لـ k3d على اللابتوب، يعني self-hosted runner. Jenkins في Docker عنده الـ kubeconfig والـ Docker socket مباشرة. التمن إن الـ Docker socket بيدي Jenkins صلاحيات كبيرة على الـ host.
- **س: الـ pipeline اتشغل كام مرة؟ وفين الدليل؟**
  - **إجابة مختصرة:** build #1 و #2 عدّوا الـ 7 stages كلهم green يوم 26 نوفمبر.
  - **بالتفصيل:** ده كان قبل الـ redesign بتاع الـ storefront، ولو اتسألنا بنقول كده. والـ stage view موجود في Jenkins، وهنوريه في الـ demo.
- **س: عندكم unit tests؟**
  - **إجابة مختصرة:** لا. عندنا smoke tests: compose smoke test في Test، و smoke test عن طريق Nginx في Verify.
  - **بالتفصيل:** الـ app كان provided ومفيهوش tests. إضافة pytest كـ stage قبل Build ضمن الحاجات الناقصة.

### 11. الأخطاء اللي لازم نتجنبها
متقولش إن الـ images رايحة Docker Hub دلوقتي. ومتقولش إن عندنا unit tests. ومتقولش إن الـ green runs كانت بعد الـ redesign.

### 12. الانتقال للسلايد اللي بعدها
Verify هي المكان اللي release بايظة بتقف فيه. تعالوا نفتحها.

### 13. الانتقال للمتحدث التالي
مفيش تسليم هنا: نفس المتحدث بيكمّل.

### 14. نسخة مختصرة
سبع stages: Checkout و Lint و Build و Test و Push و Deploy و Verify. الـ tag هو الـ SHA، والـ checks الرخيصة الأول، و Jenkins نفسه code بـ 5 jobs.

---

## Slide 10 — خمس طبقات بتوقف أي release بايظة

### 1. الهدف من السلايد
اللجنة تفهم إزاي الـ rollback متقسّم طبقات، وتشوف أقوى رقم عندنا: 3802 من 3802 requests رجعت 200.

### 2. ليه حطينا السلايد دي هنا؟
دي أقوى نقطة في المشروع والإجابة المباشرة على الخطر الأول. وهتتشاف live في الـ demo.

### 3. مين اللي هيشرح؟
Kareem — CI/CD و Ansible

### 4. الوقت
1:20 دقيقة

### 5. شرح السلايد بالتفصيل
Morph: الـ stages بتطلع لفوق ونفتح Verify. خمس طبقات: (1) Rolling update مع readiness: الـ pod اللي عمره ما بقى ready مابياخدش traffic. (2) Jenkins post { failure }: بيشغّل rollback.sh، يعني kubectl rollout undo لكل service، بس لو كنا عملنا deploy فعلًا (DEPLOYED=true). (3) Metric gate: لو الـ 5xx ratio عدّى 5% خلال 120 ثانية، Verify بتفشل وبيشتغل الـ rollback. (4) shop-rollback job: إنسان بيختار service و revision. (5) Infrastructure و data: Terraform state في S3 بـ versions، و RDS backups. على اليمين: 3802 / 3802 requests رجعت HTTP 200 وإحنا بننشر release بايظة ونرجّعها (rehearsal 4 ديسمبر، وقبلها 6571/6571 و 7226/7226).

### 6. السكريبت المقترح للكلام
> الـ rollback عندنا طبقات، مش زرار واحد. الأولى Kubernetes نفسه: maxUnavailable صفر، فالـ pod الجديد لو مابقاش ready مابياخدش traffic، والقديم بيفضل يخدم. التانية Jenkins: لو حاجة فشلت بعد الـ deploy، الـ post failure بيشغّل rollback.sh اللي بيعمل rollout undo لكل service. ولو الفشل قبل الـ deploy، الـ cluster ماتلمسش. التالتة الـ metric gate: دقيقتين بعد الـ deploy بنسأل Prometheus، ولو أكتر من 5% من الـ requests رجعت 5xx، Verify بتفشل والطبقة التانية بترجّع. الرابعة job يدوي اسمه shop-rollback، والخامسة الـ state والـ backups. والرقم ده من الـ rehearsal: نشرنا release الـ pods بتاعتها عمرها ما بتبقى ready، والـ traffic شغال، والـ 3802 request كلهم رجعوا 200. وهتشوفوه live كمان شوية.

### 7. شرح كل مصطلح مهم
- **rollout undo**: أمر بيرجّع الـ Deployment للـ revision اللي قبلها (بنحتفظ بـ 5).
- **post { failure }**: جزء في الـ Jenkinsfile بيشتغل بس لو الـ build فشل.
- **DEPLOYED flag**: متغير بنحطه بعد الـ apply، عشان مانعملش rollback لـ cluster ماتغيّرش.
- **Metric gate**: سكريبت بيسأل Prometheus عن نسبة الـ 5xx عن طريق الـ Kubernetes API proxy، فمش محتاج port-forward.

### 8. هنشاور على إيه؟
مربع Verify الـ amber، وبعدين الطبقات 1 و 2 و 3، وبعدين الرقم الكبير.

### 9. أهم معلومة لازم اللجنة تفتكرها
**صفر requests فشلت من 3802 أثناء release بايظة.**

### 10. الأسئلة المتوقعة
- **س: لو الـ release البايظة عدّت الـ readiness؟**
  - **إجابة مختصرة:** ساعتها الـ metric gate بيمسكها لو رفعت الـ 5xx فوق 5%، ولو لأ فيه الطبقة الرابعة اليدوية.
  - **بالتفصيل:** مثال: نسخة ready بس payment بيرجّع 500. الـ rollout هينجح، بس خلال الـ 120 ثانية الـ ratio هيعدّي 5%، فـ metric-gate.sh يطلع بـ exit 1، و post failure يشغّل rollback.sh.
- **س: والـ database changes؟ بترجع؟**
  - **إجابة مختصرة:** لا. مفيش migrations tool، ودي حدود معروفة.
  - **بالتفصيل:** الـ schema في init.sql idempotent. لو فيه migrations حقيقية لازم تكون backward compatible (expand ثم contract) عشان الـ rollback يبقى آمن.
- **س: الـ metric gate مسك incident حقيقي؟**
  - **إجابة مختصرة:** لا. اتجرب بـ failure injection مقصود بس.
  - **بالتفصيل:** مانقولش إنه أنقذ production. اللي اتثبت هو الآلية، بالـ rollback drills والـ alert test.

### 11. الأخطاء اللي لازم نتجنبها
متقولش إن الطبقة الخامسة بترجّع الـ data أوتوماتيك. ومتقولش إن الـ metric gate مسك incident حقيقي. وفرّق بين rollback-demo.sh (بيعمل undo بالسكريبت) و rollback.sh اللي Jenkins بيشغّله.

### 12. الانتقال للسلايد اللي بعدها
كل ده شغال على اللابتوب. السؤال الجاي: نفس المنصة على AWS.

### 13. الانتقال للمتحدث التالي
كل اللي شفناه شغال على اللابتوب، والخطوة الجاية إن نفس المنصة تبقى على السحابة، والسحابة دي متكتبة code. [العضو B] راجع لنا بـ Terraform.

### 14. نسخة مختصرة
خمس طبقات: readiness، و rollback.sh في post failure، و metric gate 5%، و job يدوي، و state و backups. والنتيجة: 3802/3802 رجعوا 200 أثناء release بايظة.

---

## Slide 11 — بيئة AWS كلها مكتوبة Terraform، واتجربت على emulator

### 1. الهدف من السلايد
اللجنة تفهم تصميم AWS والـ 5 modules والـ remote state، وتسمع بوضوح إنه اتجرب على emulator مش AWS حقيقي.

### 2. ليه حطينا السلايد دي هنا؟
بيكمّل الصورة: نفس المنصة على السحابة. والصراحة هنا بتحمي مصداقية الفريق كله.

### 3. مين اللي هيشرح؟
العضو B — المراقبة و Terraform

### 4. الوقت
1:20 دقيقة

### 5. شرح السلايد بالتفصيل
Diagram: Internet ثم ALB على 80 (/healthz) ثم NodePort 30080 على k3s server (t3.medium) و k3s agents (t3.small، من 0 لـ 3) في VPC بـ 2 AZ ومن غير NAT. RDS PostgreSQL 16 في private subnets و encrypted، وبيستقبل من الـ node security group بس. وفيه S3 للصور و S3 للـ state (versioned، و use_lockfile). جوه Kubernetes: Service اسمها db من نوع ExternalName بتشاور على RDS. وعلى اليمين: 5 modules، و remote state، و guardrails، و hand-off لـ Ansible. وتحت شريط amber: apply عمل 47 resource على MiniStack، و destroy مسحهم، و 0 EC2 فاضلين. ومااتعملش apply على حساب AWS حقيقي.

### 6. السكريبت المقترح للكلام
> ده التصميم على AWS. الـ ALB بيستقبل على port 80 ويبعت على NodePort 30080، وهناك Nginx. الـ nodes عبارة عن k3s server ولحد تلات agents، ومن غير NAT gateway عشان التكلفة. RDS في private subnets وبيقبل من الـ nodes بس، وجوه Kubernetes فيه Service اسمها db بتشاور عليه، فالـ app مابيتغيرش بين اللابتوب و AWS. الكود 5 modules، والـ state في S3 فيه versions و lock file، فاتنين مايعملوش apply في نفس الوقت. وفيه guardrails: الـ SSH مايتفتحش للنت كله، والـ agents أقصاها تلاتة، والـ destroy مابيقفش. وأهم حاجة: جربنا apply و destroy على AWS emulator محلي اسمه MiniStack، 47 resource اتعملوا واتمسحوا من غير تكلفة. لكن لسه ماعملناش apply على حساب AWS حقيقي.

### 7. شرح كل مصطلح مهم
- **Module**: جزء Terraform بيتعاد استخدامه وله inputs و outputs.
- **Remote state**: الـ state file، وده ريكورد Terraform للي اتعمل، محفوظ في S3 بدل اللابتوب.
- **use_lockfile**: locking أصلي في S3 backend من غير DynamoDB، بيمنع اتنين apply في نفس الوقت.
- **ExternalName Service**: Service في Kubernetes اسمها بيتحوّل لـ DNS name برا، هنا الـ RDS endpoint.
- **Emulator**: برنامج محلي بيقلّد AWS APIs. بيثبت إن الكود مترابط صح، بس مش بيثبت الـ networking والـ IAM الحقيقيين.

### 8. هنشاور على إيه؟
مسار الـ traffic من Internet لـ ALB لـ NodePort، وبعدين RDS في الـ private subnets، وبعدين الشريط الـ amber.

### 9. أهم معلومة لازم اللجنة تفتكرها
**47 resource اتعملوا واتمسحوا، على emulator مش AWS حقيقي.**

### 10. الأسئلة المتوقعة
- **س: ليه k3s على EC2 ومش EKS؟**
  - **إجابة مختصرة:** التكلفة. EKS بيتحاسب على الـ control plane بالساعة، وده مشروع تعليمي.
  - **بالتفصيل:** التمن إننا بندير الـ control plane بنفسنا، وهو server واحد. في production كبير EKS أو control plane بـ HA.
- **س: الـ emulator مابيثبتش إيه؟**
  - **إجابة مختصرة:** الـ networking الحقيقي، والـ IAM، وإن السيرفرات بتبوت وبيتسطّب عليها k3s.
  - **بالتفصيل:** بيثبت إن الـ resources والـ dependencies والـ outputs مترابطة، وإن الـ apply والـ destroy نضاف. الخطوة الجاية apply واحد على AWS حقيقي تحت إشراف، وبعده destroy.
- **س: إيه الـ state file؟ ولو ضاع؟**
  - **إجابة مختصرة:** ريكورد Terraform للي اتعمل. محفوظ في S3 بـ versioning، فنقدر نرجع لنسخة قديمة.
  - **بالتفصيل:** الـ bucket نفسه بيتعمل من terraform/bootstrap ومابيتمسحش أبدًا. ولو حد غيّر حاجة باليد في الـ console، الـ plan هيبيّن الـ drift.

### 11. الأخطاء اللي لازم نتجنبها
متقولش إنه شغال على AWS. ومتقولش إن فيه HTTPS، لأن الـ listener بتاع الـ ALB HTTP بس. ومتقدّمش الـ 47 resource على إنهم AWS حقيقي.

### 12. الانتقال للسلايد اللي بعدها
Terraform بيسلّم سيرفرات فاضية. لازم حاجة تحوّلها لـ cluster.

### 13. الانتقال للمتحدث التالي
Terraform بيعمل الـ machines ويكتب عناوينها في ملف. بس الـ machine الفاضية مش cluster. Kareem هيكمّل بـ Ansible اللي بيقرا الملف ده.

### 14. نسخة مختصرة
VPC و EC2 بـ k3s و RDS و S3 و ALB في 5 modules، والـ state في S3 بـ lock. اتجرب apply و destroy على MiniStack (47 resource)، ومش على AWS حقيقي.

---

## Slide 12 — Terraform بيعمل السيرفرات، و Ansible بيظبطها

### 1. الهدف من السلايد
اللجنة تفهم الـ hand-off من Terraform لـ Ansible، والـ 4 plays، والـ idempotency، والحالة الحقيقية (static checks بس).

### 2. ليه حطينا السلايد دي هنا؟
بيقفل حلقة الـ provisioning وبيوصّل لـ pipeline تاني بـ TARGET_ENV=aws. وده الجزء التاني من مسؤولية Kareem.

### 3. مين اللي هيشرح؟
Kareem — CI/CD و Ansible

### 4. الوقت
1:05 دقيقة

### 5. شرح السلايد بالتفصيل
Morph: صورة AWS بتصغر على الشمال. السهم: Terraform outputs ثم inventory + tf vars (بيتولّدوا أوتوماتيك). ansible-playbook site.yml فيه 4 plays: (1) common على كل الـ nodes: packages و kernel settings و SSH keys بس و auto security updates. (2) k3s_server. (3) k3s_agent بيعمل join بالـ token، وبيعدّي لو k3s متسطّب. (4) platform + app_config على localhost عن طريق Kubernetes API: kube-prometheus-stack، و Service db من نوع ExternalName بتشاور على RDS، و Secret بـ sslmode=require. وبعدين Jenkins بيشغّل shop-pipeline بـ TARGET_ENV=aws. والـ status متكتب صريح: --syntax-check و inventory graph و --list-tasks، ومااتشغلش على سيرفرات حقيقية.

### 6. السكريبت المقترح للكلام
> Terraform بيعمل الـ machines، و Ansible بيحوّلها لـ cluster. Terraform نفسه بيكتب الـ inventory وملف variables من الـ outputs، فمحدش بينسخ IP بإيده. Ansible agentless، بيدخل بـ SSH. فيه 4 plays: common بيجهّز كل node ويقفل الـ password login، و k3s server، و k3s agents اللي بيعملوا join، والاتنين بيعدّوا لو k3s متسطّب، وده معنى idempotent. وآخر play بيسطّب الـ monitoring ويعمل الـ db Service والـ Secret. وبعده Jenkins بيشغّل نفس الـ pipeline على الـ AWS cluster. وبصراحة: Ansible اتعمل له syntax check و list-tasks بس، ومااتشغلش على سيرفرات حقيقية.

### 7. شرح كل مصطلح مهم
- **Agentless**: مفيش برنامج متسطّب على السيرفر. Ansible بيكلمه بـ SSH.
- **Inventory**: لستة السيرفرات ومجموعاتها (server و agents).
- **Idempotent**: تشغّله مرة أو عشرة، النتيجة واحدة، والمرة التانية changed=0.
- **Role**: مجموعة tasks و templates متنظمة لغرض واحد.
- **creates:**: شرط في الـ task: لو الملف موجود الـ task بتعدّي. وده اللي بيمنع إعادة تسطيب k3s.

### 8. هنشاور على إيه؟
سهم الـ hand-off، وبعدين الأربع plays، وبعدين سطر الـ status.

### 9. أهم معلومة لازم اللجنة تفتكرها
**Terraform للي موجود، و Ansible للي شغال جواه، ومحدش بيكتب IP بإيده.**

### 10. الأسئلة المتوقعة
- **س: ليه ماسطّبتوش k3s بـ user data في Terraform؟**
  - **إجابة مختصرة:** فصل مسؤوليات، وقابلية إعادة التشغيل.
  - **بالتفصيل:** الـ user data بتشتغل مرة واحدة وقت البوت، وصعب نعيدها أو نعرف حصل فيها إيه. Ansible نقدر نعيده ونشوف الـ changed، وفيه inventory groups. والـ secrets بتتبعت بـ -e من Jenkins credential أو Ansible Vault، ومعاها no_log.
- **س: Ansible اتشغل فعلًا؟**
  - **إجابة مختصرة:** لا، على سيرفرات حقيقية لأ. syntax check و inventory graph و list-tasks بس.
  - **بالتفصيل:** لأن الـ EC2 على الـ emulator مش machines حقيقية تقبل SSH. أول apply على AWS حقيقي هيشغّله، وتاني run المفروض يطلع changed=0.
- **س: إزاي بتتعاملوا مع الـ secrets؟**
  - **إجابة مختصرة:** Jenkins credentials، و Kubernetes Secrets، و Ansible Vault، ومفيش secret في Git.
  - **بالتفصيل:** .env و kubeconfigs و *.tfstate في .gitignore، والـ DB password بيتبعت للـ playbook كـ extra var ومعاه no_log: true.

### 11. الأخطاء اللي لازم نتجنبها
متقولش إن Ansible ظبط سيرفرات حقيقية. ومتقولش إن infra-apply اتشغل end-to-end على AWS.

### 12. الانتقال للسلايد اللي بعدها
خلاص الصورة كاملة. وقت إننا نوريه live.

### 13. الانتقال للمتحدث التالي
كده شرحنا كل طبقة. دلوقتي هنوريكم الأهم live: المتجر، و release بايظة بترجع من غير ما حد يشوف error، والـ alert. [عضو Kubernetes] على الكيبورد.

### 14. نسخة مختصرة
Terraform بيكتب الـ inventory من الـ outputs، و Ansible بـ 4 plays بيعمل الـ k3s cluster ويوصّله بـ RDS، و idempotent. اتعمل له static checks بس.

---

## Slide 13 — Live demo — اللي هتشوفوه

### 1. الهدف من السلايد
اللجنة تشوف بعينها: المتجر شغال، و release بايظة مابتأثرش على الزباين وبترجع، والـ alert بيتحرك pending لـ firing.

### 2. ليه حطينا السلايد دي هنا؟
كل اللي اتقال قبل كده claims، والـ demo هو الإثبات. وجاي بعد الشرح عشان اللجنة تعرف هي بتبص على إيه.

### 3. مين اللي هيشرح؟
على الكيبورد: عضو Kubernetes. الحكي: العضو A — التطبيق و Nginx (المتجر)، و Kareem — CI/CD و Ansible (النسخة البايظة والـ pipeline)، و العضو B — المراقبة و Terraform (الـ alert). التفاصيل في قسم 5.

### 4. الوقت
5:00 دقيقة

### 5. شرح السلايد بالتفصيل
السلايد بتفضل معروضة بين الخطوات. فيها 4 خطوات مترقمة: (1) المتجر: بحث، و Add to cart، و Place order (رقم الـ order والـ stock بيقل واحد)، وبعدين Simulate a declined card فيترفض. (2) Bad release: rollback-demo.sh، الـ pods الجديدة 0/1، و 200 بس، و undo. (3) الـ pipeline: stage view في Jenkins لآخر run green، و Verify والـ gate. (4) Alert: ShopHighErrorRate بيتحرك pending لـ firing. وتحت سطر الـ URLs: shop على 8888، و Jenkins على 8090، و Grafana على 3000، و Prometheus على 9090. وسطر الـ backup: تسجيل الـ rehearsal واللوج.

### 6. السكريبت المقترح للكلام
> (قبلها: preflight لازم يقول READY.) [عضو Kubernetes] هنا: الـ pods كلها Running، وكل deployment عليه اتنين، والـ HPA شغال. [العضو A] بيحكي و[عضو Kubernetes] بيضغط: نبحث عن shoe، ونضيف للـ cart، و Place order، فيطلع رقم الـ order والصفحة تعمل refresh والـ stock يقل واحد. وبعدين نعلّم Simulate a declined card ونطلب تاني، فيترفض لأن الـ payment بيرفض الكارت التجريبي اللي آخره 0000. [عضو Kubernetes] يشغّل rollback-demo.sh و alert-demo.sh في الـ terminals. Kareem: دلوقتي بننشر نسخة الـ pods بتاعتها عمرها ما هتبقى ready. بصوا، الجديدة 0/1 والقديمة لسه بتخدم. وأثناء ما ده شغال، ده الـ stage view في Jenkins، ودي Verify اللي بتعمل نفس الشغل ده أوتوماتيك. وآدي النتيجة: كل الـ responses 200، وبعدين undo. [العضو B]: ده Prometheus، والـ alert pending، وبعد الدقيقتين هيبقى firing.

### 7. شرح كل مصطلح مهم
- **Preflight**: scripts/demo-preflight.sh، بيشيك على كل حاجة قبل العرض ولازم يطلع READY.
- **hey**: أداة load testing بتبعت requests وتطلع توزيع الـ status codes.
- **Stage view**: شاشة Jenkins اللي فيها الـ stages وكل واحدة green أو red.

### 8. هنشاور على إيه؟
ارجع للسلايد دي بين كل خطوة، وشاور على رقم الخطوة.

### 9. أهم معلومة لازم اللجنة تفتكرها
**شفتوها بعينكم: صفر errors أثناء release بايظة.**

### 10. الأسئلة المتوقعة
- **س: تقدروا تكسروه دلوقتي؟**
  - **إجابة مختصرة:** أيوه: kubectl delete pod لأي pod web، وهيقوم تاني.
  - **بالتفصيل:** أو FAIL_READY تاني. الأوامر في 11_RUNBOOK. ماتعملش أوامر جديدة مش متجرّبة.
  - **لو السؤال لحد تاني:** حوّله لـ N
- **س: إزاي نتأكد إن الأرقام دي حقيقية؟**
  - **إجابة مختصرة:** اللوجات في docs/PROGRESS.md، و scripts/rehearsal.sh بيعيدهم ويطلع PASS/FAIL.
  - **بالتفصيل:** ونقدر نشغّل أي script قدامكم.
- **س: ورّونا الـ autoscaling live.**
  - **إجابة مختصرة:** hpa-demo.sh بياخد حوالي 3 دقايق، نشغّله في الأسئلة لو الوقت سمح.
  - **بالتفصيل:** مارضيناش نشغّله مع rollback-demo في نفس الوقت، عشان الـ load بتاعه مايأثرش على عدّ الـ 200.
  - **لو السؤال لحد تاني:** حوّله لـ N

### 11. الأخطاء اللي لازم نتجنبها
متضغطش Ctrl+C أو Ctrl+Z وسكريبت شغال. متكتبش أوامر جديدة مش متجرّبة. ومتشغّلش alert-demo قبل الشراء، لأنه بيخلي payment يفشل 30%.

### 12. الانتقال للسلايد اللي بعدها
بعد الـ demo نلخص اللي قسناه، واللي لسه ناقص.

### 13. الانتقال للمتحدث التالي
شفتوا الـ claims بعينكم. [عضو Docker] هيلم الأرقام اللي قسناها، ويقول بصراحة اللي لسه ناقص.

### 14. نسخة مختصرة
المتجر وشراء و 402، وبعدين bad release كلها 200 وبعدها undo، وبعدين الـ alert في Prometheus. لو حاجة وقعت: التسجيل واللوج.

---

## Slide 14 — اللي قسناه، واللي لسه ناقص

### 1. الهدف من السلايد
اللجنة تشوف الأدلة مجمّعة، والحدود المعروفة بصراحة، في سلايد واحدة.

### 2. ليه حطينا السلايد دي هنا؟
بعد الـ demo مباشرة الأرقام بتبقى مصدّقة. والصراحة في الـ gaps بتسبق أسئلة اللجنة وبتحمينا.

### 3. مين اللي هيشرح؟
عضو Docker

### 4. الوقت
1:05 دقيقة

### 5. شرح السلايد بالتفصيل
عمودين. "قسناه": 0 failed requests في 3 rollback drills (6571 و 7226 و 3802)، و search من 2 لـ 4 pods، و alert من pending لـ firing في دقيقتين، و 47 AWS resource اتعملوا واتمسحوا على الـ emulator، و 7 stages green (build #1 و #2)، وكلها بتتعاد بـ scripts/rehearsal.sh. "لسه ناقص": apply على AWS حقيقي و Ansible على سيرفرات حقيقية، و unit tests، و HTTPS، و alert receivers، و central logging، و DB connection pooling، و image scanning.

### 6. السكريبت المقترح للكلام
> الأرقام دي من runs احنا عملناها، مش تقديرات. تلات مرات نشرنا release بايظة والـ traffic شغال، وصفر requests فشلت: 6571 ثم 7226 ثم 3802. و search عمل scale من 2 لـ 4. والـ alert بقى firing في دقيقتين بالظبط. و Terraform عمل 47 resource على الـ emulator ومسحهم. والـ pipeline عدّى الـ 7 stages green. وفي script واحد بيعيد كل ده ويطلع جدول pass و fail. وعلى اليمين اللي لسه مش عاملينه: لسه ماعملناش apply على AWS حقيقي، ومفيش unit tests ولا HTTPS، والـ alerts مابتبعتش notifications، ومفيش central logging ولا connection pooling للـ database، ومابنعملش scan للـ images.

### 7. شرح كل مصطلح مهم
- **Rehearsal script**: scripts/rehearsal.sh بيشغّل كل الـ demos بوقت ويطلع PASS/FAIL.
- **Connection pooling**: إعادة استخدام connections الـ DB بدل connection جديدة لكل request.

### 8. هنشاور على إيه؟
الرقم الكبير 0، وبعدين كل صف ومصدره، وبعدين العمود اليمين بسرعة.

### 9. أهم معلومة لازم اللجنة تفتكرها
**كل رقم هنا من run حقيقي وبيتعاد بـ script.**

### 10. الأسئلة المتوقعة
- **س: إيه أول حاجة هتقع لو الـ users بقوا 10 أضعاف؟**
  - **إجابة مختصرة:** الـ database: instance واحدة، و connection جديدة لكل request.
  - **بالتفصيل:** الحل pooling (زي PgBouncer)، و read replicas، و RDS instance أكبر. والـ HPA ممكن يزوّد الـ pods، فالـ DB connections هتزيد أكتر.
  - **لو السؤال لحد تاني:** حوّله لـ B
- **س: أكبر limitation؟**
  - **إجابة مختصرة:** إن AWS مااتطبقش على حساب حقيقي.
  - **بالتفصيل:** اختيار واعي عشان التكلفة والمخاطرة قبل الـ defense. الكود جاهز، و plan بيشتغل، والخطوة الجاية apply واحد تحت إشراف وبعده destroy.

### 11. الأخطاء اللي لازم نتجنبها
ماتعتذرش وماتقللش من الشغل. قول الـ gap والحل. ومتخلصش الكلام على الـ limitations، لأن A هيقفل على الأدلة.

### 12. الانتقال للسلايد اللي بعدها
نقفل بالتلات حاجات اللي عايزينكم تفتكروها.

### 13. الانتقال للمتحدث التالي
دي الأرقام ودي الحدود. [العضو A] هيقفل.

### 14. نسخة مختصرة
صفر failed في 3 drills، و 2 لـ 4 pods، و alert في دقيقتين، و 47 resource على الـ emulator، و 7 stages green. والناقص: AWS حقيقي، و tests، و HTTPS، و notifications، و logging.

---

## Slide 15 — النشر بقى حاجة عادية، وده كان الهدف

### 1. الهدف من السلايد
اللجنة تطلع بتلات takeaways وتفتح الأسئلة.

### 2. ليه حطينا السلايد دي هنا؟
الخاتمة بترجع لنفس الشريط اللي في الغلاف، فالقصة بتقفل الدايرة.

### 3. مين اللي هيشرح؟
العضو A — التطبيق و Nginx

### 4. الوقت
0:45 دقيقة

### 5. شرح السلايد بالتفصيل
تلات أعمدة: Safe releases (rolling update، و metric gate، و rollback أوتوماتيك، و 0 failed requests)، و Elastic capacity (HPA من 2 لـ 6)، و Everything as code (containers و Kubernetes و Jenkins و monitoring و Terraform و Ansible في repo واحد، و release v1.0.0). وتحت: الخطوة الجاية، و Questions?، ولينك الـ repo.

### 6. السكريبت المقترح للكلام
> نلخص في تلات حاجات. الأولى: خلينا الـ release آمنة: rolling update، و metric gate، و rollback أوتوماتيك، وأثبتنا صفر requests فشلت وإحنا بننشر releases بايظة. التانية: الـ capacity بتكبر لوحدها مع الـ autoscaler. التالتة: كل حاجة code في repo واحد، من الـ container لحد بيئة السحابة، ومعاها release متعلّم عليها. والخطوة الجاية apply واحد على AWS حقيقي تحت إشراف. شكرًا، واتفضلوا بالأسئلة.

### 7. شرح كل مصطلح مهم
- **Release v1.0.0**: tag في GitHub على نسخة main اللي بنعرضها.

### 8. هنشاور على إيه؟
التلات أعمدة، وبعدين Questions?.

### 9. أهم معلومة لازم اللجنة تفتكرها
**Release آمنة، و capacity بتكبر لوحدها، وكل حاجة code.**

### 10. الأسئلة المتوقعة
- **س: لو هتبدأوا من الأول، هتغيّروا إيه؟**
  - **إجابة مختصرة:** نحط unit tests و image scanning في الـ pipeline من أول يوم، ونعمل run على AWS حقيقي بدري.
  - **بالتفصيل:** وكمان alert receiver من البداية، عشان المراقبة تبقى بتصحّي حد فعلًا.

### 11. الأخطاء اللي لازم نتجنبها
متضيفش claims جديدة في الخاتمة. ومتخلصش على اعتذار.

### 12. الانتقال للسلايد اللي بعدها
الأسئلة: A بيوجّه كل سؤال لصاحب الجزء.

### 13. الانتقال للمتحدث التالي
مفيش تسليم هنا: نفس المتحدث بيكمّل.

### 14. نسخة مختصرة
Release آمنة، و capacity بتكبر لوحدها، وكل حاجة code. الخطوة الجاية AWS حقيقي. شكرًا، الأسئلة.

---

## 5. خطة الـ demo (5 دقايق)

**قبلها بـ 45 دقيقة (T-45):**

```bash
cd ~/automated-e-commerce-deployment-platform && git pull
./scripts/local-k8s-up.sh            # k3d cluster shop + monitoring (لو مش شغال)
./jenkins/run-jenkins.sh             # Jenkins على :8090 (لو الـ container مش موجود)
./monitoring/port-forward.sh &       # Grafana :3000 و Prometheus :9090 و Alertmanager :9093
./scripts/demo-preflight.sh          # لازم يطلع READY
```

**التابات المفتوحة:** المتجر http://localhost:8888، و Jenkins http://localhost:8090 (shop-pipeline، آخر build green)، و Prometheus http://localhost:9090/alerts، و Grafana http://localhost:3000. وتلات terminals: T1 فاضي، و T2 للـ rollback، و T3 للـ alert. الخط كبير (Ctrl و +).

> مهم: الـ Grafana service اسمها monitoring-grafana (اسم الـ Helm release هو monitoring). الأسهل تستخدم ./monitoring/port-forward.sh ومتكتبش الاسم بإيدك.

| الوقت | مين بيتكلم | الأكشن (عضو Kubernetes بيضغط) | اللجنة تشوف إيه | بيحصل إيه جوه | لو ماظهرش |
|---|---|---|---|---|---|
| 00:00–00:30 | N | T1: kubectl -n shop get pods,hpa | كل الـ pods Running، وكل deployment عليه 2، والـ HPA targets | الـ Deployments والـ HPA ماسكين الـ desired state | لو فيه pod مش Running: ماتصلحوش قدام اللجنة. قول إن الـ preflight كان READY، وكمّل على المتجر. |
| 00:30–01:30 | A | المتجر :8888: نبحث عن shoe، و Add to cart على Running Shoe، و Place order. وبعدين نعلّم Simulate a declined card ونطلب تاني | Order placed #N، والصفحة تعمل refresh والـ stock يقل واحد. وبعدين رسالة الرفض | Nginx ثم web ثم search. وبعدين web ثم payment، و SELECT ... FOR UPDATE، و UPDATE stock، و INSERT order. والكارت التجريبي 4000…0000 بيرجع 402 | لو المتجر مافتحش: curl -s localhost:8888/healthz. ولو فشل، روح على التسجيل وقول إنها مشكلة port-forward على اللابتوب. |
| 01:30–01:45 | N | T2: ./scripts/rollback-demo.sh  ·  T3: ./monitoring/alert-demo.sh | الـ terminals بتبدأ تطبع | الأول بيبعت traffic بـ hey لمدة 150s، ويعمل FAIL_READY=true على web. والتاني بيخلي payment يفشل في 30% | لو alert-demo قال Prometheus not reachable: هو بيعمل port-forward لوحده، استنى 5 ثواني. |
| 01:45–03:50 | K | T2: نتابع الطباعة. وفي النص نفتح Jenkins، shop-pipeline، stage view. ونرجع لـ T2 | Rollout stuck as expected، وفيه pod جديد 0/1 والقديم Running، وبعدين rollout undo، وفي الآخر Status code distribution: [200] بس | maxUnavailable: 0 والـ readiness بيمنعوا الـ traffic عن الـ pod البايظ (layer 1). والـ undo بيرجّع الـ revision (نفس اللي rollback.sh بيعمله في Jenkins) | لو ظهر أي status غير 200: قول اللي ظهر بصراحة، واعرض سلايد 10 (3802/3802 من الـ rehearsal). ماتضغطش Ctrl+C. |
| 03:50–04:40 | B | Prometheus /alerts (refresh)، وممكن T3 | ShopHighErrorRate بيبقى pending، ولو عدّت دقيقتين بيبقى firing | rate() على الـ 5xx فوق 5% لمدة 5 دقايق، ومعاها for: 2m | لو لسه inactive أو pending: اشرح الـ for: 2m، واعرض الـ timeline في سلايد 8 (تجربة 4 ديسمبر). |
| 04:40–05:00 | N | T1: kubectl -n shop get pods، والرجوع لسلايد 13 | كله Running | web رجع للـ revision السليم | — |

**ملاحظات تشغيل:**
- متشغّلش alert-demo.sh قبل الشراء: بيخلي payment يفشل في 30% من الـ requests لمدة 4 دقايق تقريبًا، ولما يخلص بيرجّع ERROR_RATE=0 لوحده. يعني لو حد طلب شراء في أول دقيقة من الأسئلة، ممكن يفشل.
- متشغّلش hpa-demo.sh مع rollback-demo.sh في نفس الوقت: الـ load بتاعه (hey -c 60) ممكن يعمل timeouts ويبوّظ عدّ الـ 200. لو اللجنة طلبت الـ autoscaling، شغّله في الأسئلة: ./scripts/hpa-demo.sh http://localhost:8888 120 (حوالي 4 دقايق، والـ pods بتزيد في أول دقيقة).
- مفيش build جديد في Jenkins live: الـ pipeline بياخد حوالي 3 دقايق ومعاه Verify دقيقتين. بنعرض stage view لآخر run green، ولو اتسألنا عن إمتى نقول بصراحة (build #1 و #2 يوم 26 نوفمبر).
- الـ backup: تسجيل البروفة الكاملة (اعملوه الليلة بـ ./scripts/rehearsal.sh مع تسجيل الشاشة)، ولوج الـ rehearsal في docs/PROGRESS.md.

**لو الـ demo كله فشل:** A يقول "هنعرض التسجيل بتاع البروفة، ونقدر نعيد أي script في الأسئلة"، ويشغّل الفيديو دقيقتين (الجزء بتاع النسخة البايظة)، وبعدين سلايد 14. والوقت اللي اتوفر بيروح للأسئلة.

## 6. التسليمات بين المتحدثين

| من | لـ | التسليم الكامل | نسخة مختصرة (لو اتقاطعنا أو الوقت ضيق) |
|---|---|---|---|
| العضو A — التطبيق و Nginx (سلايد 5) | عضو Docker (سلايد 6) | شفنا إزاي الأربع services بيكلموا بعض. عشان يشتغلوا بنفس الشكل على اللابتوب وفي الـ pipeline وعلى الـ cluster، لازم كل واحدة تبقى image. [عضو Docker] هيشرح ده. | وعشان الأربعة دول يشتغلوا في أي مكان، لازم يبقوا images. [عضو Docker]. |
| عضو Docker (سلايد 6) | عضو Kubernetes (سلايد 7) | عندنا دلوقتي image لكل service. بس الـ container لو وقع مش هيقوم لوحده، ولو الـ traffic زاد مش هيتضاعف. هنا بييجي Kubernetes، و[عضو Kubernetes] هيكمّل. | الـ image مابتقومش لوحدها لو وقعت. هنا Kubernetes. [عضو Kubernetes]. |
| عضو Kubernetes (سلايد 7) | العضو B — المراقبة و Terraform (سلايد 8) | Kubernetes بيقرر بناءً على الـ CPU. بس احنا كمان محتاجين نعرف الـ errors والـ latency، ونعرف إمتى نصحّي حد. [العضو B] هيشرح طبقة المراقبة. | طب نعرف منين إن كل ده سليم؟ [العضو B]. |
| العضو B — المراقبة و Terraform (سلايد 8) | Kareem — CI/CD و Ansible (سلايد 9) | دلوقتي عندنا images، و cluster بيصلّح نفسه، وأرقام بتقولنا هو سليم ولا لأ. فاضل الحاجة اللي بتربط ده كله ببعض: إزاي أي commit يوصل للـ cluster من غير ما حد يلمسه. Kareem. | والأرقام دي هي اللي Jenkins بيسأل عليها. Kareem. |
| Kareem — CI/CD و Ansible (سلايد 10) | العضو B — المراقبة و Terraform (سلايد 11) | كل اللي شفناه شغال على اللابتوب، والخطوة الجاية إن نفس المنصة تبقى على السحابة، والسحابة دي متكتبة code. [العضو B] راجع لنا بـ Terraform. | ده كله على اللابتوب. السحابة مع [العضو B]. |
| العضو B — المراقبة و Terraform (سلايد 11) | Kareem — CI/CD و Ansible (سلايد 12) | Terraform بيعمل الـ machines ويكتب عناوينها في ملف. بس الـ machine الفاضية مش cluster. Kareem هيكمّل بـ Ansible اللي بيقرا الملف ده. | Terraform بيسلّم سيرفرات فاضية، و Ansible بيكمّل. Kareem. |
| Kareem — CI/CD و Ansible (سلايد 12) | عضو Kubernetes (سلايد 13) | كده شرحنا كل طبقة. دلوقتي هنوريكم الأهم live: المتجر، و release بايظة بترجع من غير ما حد يشوف error، والـ alert. [عضو Kubernetes] على الكيبورد. | نوريكم ده live. [عضو Kubernetes] على الكيبورد. |
| عضو Kubernetes (سلايد 13) | عضو Docker (سلايد 14) | شفتوا الـ claims بعينكم. [عضو Docker] هيلم الأرقام اللي قسناها، ويقول بصراحة اللي لسه ناقص. | دي الأرقام كلها. [عضو Docker]. |
| عضو Docker (سلايد 14) | العضو A — التطبيق و Nginx (سلايد 15) | دي الأرقام ودي الحدود. [العضو A] هيقفل. | [العضو A] هيقفل. |

**قاعدة للي راجع يتكلم تاني:** ماتقدمش نفسك تاني، وماتعيدش اللي قلته. ابدأ من آخر جملة قالها اللي قبلك. مثال: B لما يرجع في سلايد 11 يقول "على AWS بقى..." على طول.

**لو اللجنة قاطعت بسؤال:** جاوب في جملة أو اتنين. ولو السؤال لجزء جاي قول "هنوصله في سلايد كذا". ولو لحد تاني، A يحوّله. وبعد كده ارجع للسكريبت من الـ anchor بتاع السلايد.

## 7. توجيه الأسئلة، وأصعب الأسئلة لكل عضو

A بيستلم السؤال ويحوّله لصاحبه في جملة: "السؤال ده عن الـ pipeline، Kareem يجاوب". ومحدش يجاوب في جزء حد تاني، إلا لو صاحبه طلب.

### العضو A — التطبيق و Nginx
- **مين اللي كتب الـ application؟** كان provided من الكورس، وشغلنا هو الـ platform.
- **مين عمل إيه في الفريق؟** كل واحد هيقدّم الجزء اللي مسؤول عنه، وهتشوفوا ده في ترتيب الكلام.
- **دي مشكلة حقيقية في شركة؟** دي مشكلة الـ release safety العامة. احنا ماعملناش دراسة على شركة معينة.
- **ليه 5% بالذات؟ وليه 60%؟** قيم تصميم معقولة للـ demo، مش أرقام اتقاست.
- **فيه authentication؟ والدفع حقيقي؟** لا. الـ app الـ provided مفيهوش users، والـ payment mock.
- **إزاي بتمنعوا إن نفس المنتج يتباع أكتر من الـ stock؟** payment بيعمل SELECT ... FOR UPDATE على صف المنتج قبل ما ينقص الـ stock.
- **ليه Kubernetes لأربع services بس؟** المتطلبات كانت zero downtime و autoscaling و self-healing، و k3s خفيف.
- **ليه Nginx ومش Ingress controller؟** الـ community ingress-nginx اتعمله retire في مارس 2026 ومابقاش بياخد security fixes.
- **Nginx بيعمل load balancing إزاي؟** اسم الـ Service بيوصل لكل الـ pods السليمة، و Kubernetes بيوزّع الـ connections.
- **يعني الـ rate limit مابيحميش الـ checkout؟** صح. بيحمي /api/payment/ العام بس. ودي حدود معروفة.
- **لو هتبدأوا من الأول، هتغيّروا إيه؟** نحط unit tests و image scanning في الـ pipeline من أول يوم، ونعمل run على AWS حقيقي بدري.
- **(ضغط) فين الـ security؟** non-root containers، و secrets برا Git، و DB في private subnet، و SSH بالمفاتيح بس، و rate limit. والناقص: HTTPS، و scanning، و auth (لأن الـ app provided).

### عضو Docker
- **إيه الفرق بين image و container؟** الـ image قالب ثابت، والـ container نسخة شغالة منه.
- **ليه slim ومش alpine؟** alpine بيستخدم musl، وده ساعات بيكسر Python wheels وبيصعّب الـ debugging. slim حجمه معقول ومستقر.
- **بتعملوا scan للـ images؟** لا، مش عندنا. ودي ضمن الحاجات اللي هنعملها بعد كده.
- **إيه أول حاجة هتقع لو الـ users بقوا 10 أضعاف؟** الـ database: instance واحدة، و connection جديدة لكل request.
- **أكبر limitation؟** إن AWS مااتطبقش على حساب حقيقي.
- **(فهم) ليه مش latest؟** latest بيتغير، فمش هتعرف إيه اللي شغال، والـ rollback هيبقى مستحيل. الـ SHA ثابت ومربوط بـ commit.

### عضو Kubernetes
- **معادلة الـ HPA إيه؟** desired = ceil(current × currentCPU / target).
- **ليه شلتوا replicas من الـ YAML؟** عشان الـ HPA هو اللي بيتحكم فيها. لو موجودة، أي apply هيرجّعها للرقم الثابت.
- **لو الـ node وقعت؟** محليًا الـ k3d cluster على جهاز واحد، فده single point of failure.
- **(فهم) إيه الفرق بين Deployment و StatefulSet؟** الـ StatefulSet بيدي كل pod اسم ثابت و volume خاص بيه (Postgres محليًا). والـ Deployment للـ stateless (web و search و payment).

### العضو B — المراقبة و Terraform
- **الـ alert بيوصل لمين؟** لحد دلوقتي لـ Prometheus/Alertmanager بس. مفيش receiver.
- **ليه gunicorn بـ worker واحد؟ علاقته بالـ metrics إيه؟** الـ Prometheus client بيعد لكل process، فـ worker واحد بيخلي الـ counters صح.
- **فين الـ logs؟** مفيش central logging. بنستخدم kubectl logs و access log بتاع Nginx.
- **ليه k3s على EC2 ومش EKS؟** التكلفة. EKS بيتحاسب على الـ control plane بالساعة، وده مشروع تعليمي.
- **الـ emulator مابيثبتش إيه؟** الـ networking الحقيقي، والـ IAM، وإن السيرفرات بتبوت وبيتسطّب عليها k3s.
- **إيه الـ state file؟ ولو ضاع؟** ريكورد Terraform للي اتعمل. محفوظ في S3 بـ versioning، فنقدر نرجع لنسخة قديمة.
- **(فهم) إيه الفرق بين terraform plan و apply؟** plan بيقارن الـ code بالـ state وبالحقيقي، ويطلع الفرق من غير ما يغيّر حاجة. apply بينفّذ الفرق ده ويحدّث الـ state.

### Kareem — CI/CD و Ansible
- **ليه Jenkins ومش GitHub Actions؟** Jenkins أداة الكورس، وشغال جنب الـ cluster المحلي، ومتعرّف كله code.
- **الـ pipeline اتشغل كام مرة؟ وفين الدليل؟** build #1 و #2 عدّوا الـ 7 stages كلهم green يوم 26 نوفمبر.
- **عندكم unit tests؟** لا. عندنا smoke tests: compose smoke test في Test، و smoke test عن طريق Nginx في Verify.
- **لو الـ release البايظة عدّت الـ readiness؟** ساعتها الـ metric gate بيمسكها لو رفعت الـ 5xx فوق 5%، ولو لأ فيه الطبقة الرابعة اليدوية.
- **والـ database changes؟ بترجع؟** لا. مفيش migrations tool، ودي حدود معروفة.
- **الـ metric gate مسك incident حقيقي؟** لا. اتجرب بـ failure injection مقصود بس.
- **ليه ماسطّبتوش k3s بـ user data في Terraform؟** فصل مسؤوليات، وقابلية إعادة التشغيل.
- **Ansible اتشغل فعلًا؟** لا، على سيرفرات حقيقية لأ. syntax check و inventory graph و list-tasks بس.
- **إزاي بتتعاملوا مع الـ secrets؟** Jenkins credentials، و Kubernetes Secrets، و Ansible Vault، ومفيش secret في Git.
- **(ضغط) يعني الـ pipeline اتشغل قبل الـ redesign؟ يبقى مش متأكدين إنه شغال دلوقتي؟** الـ run الأخضر كان يوم 26 نوفمبر. لو عملنا run على main قبل الـ defense، نقول التاريخ الجديد. ولو ماعملناش، نقول كده بصراحة ونعرض اللوج.
- **(فهم) إيه الفرق بين Continuous Delivery و Continuous Deployment؟** Delivery يعني جاهز يتنشر بضغطة. Deployment يعني بيتنشر لوحده. احنا Deployment على local، لأن أي push على main بيتنشر بعد الـ checks.
- **(فهم) ليه مش بنعمل build تاني في كل بيئة؟** build once: نفس الـ image بالـ SHA اللي اتعمل له test هو اللي بيتنشر، فمفيش فرق بين اللي اتختبر واللي شغال.

## 8. الـ appendix (للأسئلة بس)

السلايدز دي بعد سلايد 15، ومش محسوبة في الوقت. افتحها بس لو السؤال طلبها: في وضع العرض اكتب رقم السلايد واضغط Enter (16 هو A1، و 26 هو A11).

| رقم | السلايد | السؤال اللي بيجاوب عليه | مين يستخدمها | الدليل | الشرح المختصر |
|---|---|---|---|---|---|
| A1 (سلايد 16) | الـ pipeline بالتفصيل: كل stage بتعمل إيه وبتفشل إمتى | إيه اللي بيحصل بالظبط في كل stage؟ وإيه اللي يوقف الـ build؟ | Kareem — CI/CD و Ansible | جدول من jenkins/Jenkinsfile: الأمر الفعلي لكل stage وشرط الفشل. | Lint بيوقف قبل أي build. والـ Deploy بس هو اللي بيحط DEPLOYED=true، فالـ rollback بيحصل لو الفشل جه بعده. |
| A2 (سلايد 17) | rollback.sh و metric-gate.sh: الكود الحقيقي | وريني الـ rollback الأوتوماتيك في الكود. | Kareem — CI/CD و Ansible | مقتطفات من jenkins/scripts/rollback.sh و metric-gate.sh (الـ PromQL والـ threshold). | rollback.sh بيعدّي على أي service ملهاش revision قبلها. والـ gate بيسأل Prometheus عن طريق الـ API proxy كل 15 ثانية لمدة 120 ثانية. |
| A3 (سلايد 18) | الـ HPA: الـ manifest والمعادلة | الـ HPA بيحسب العدد إزاي؟ وفين متعرّف؟ | عضو Kubernetes | مقتطف من k8s/base/hpa.yaml، والمعادلة بأرقام الـ rehearsal. | 2 × 240 / 60 = 8، والـ cap المحلي 4. والـ stabilization window 120s بدل الـ default 300. |
| A4 (سلايد 19) | الـ Dockerfile الكامل بتاع web | وريني الـ Dockerfile. ليه بالشكل ده؟ | عضو Docker | app/web/Dockerfile كامل. | مرحلتين، و USER 10001، و HEALTHCHECK، و gunicorn بـ worker واحد عشان الـ metrics. |
| A5 (سلايد 20) | الـ checkout خطوة بخطوة، والـ database | إيه اللي بيحصل لما الزبون يضغط Place order؟ وإزاي بتمنعوا الـ overselling؟ | العضو A — التطبيق و Nginx | sequence من app/web/app.py و app/payment/app.py، وجداول app/db/init.sql. | الـ cart في الـ browser. web بيكلّم payment مرة لكل سطر. payment بيعمل SELECT ... FOR UPDATE ثم UPDATE stock ثم INSERT order في transaction واحدة. |
| A6 (سلايد 21) | nginx/default.conf: الـ routing والـ rate limit | وريني الـ Nginx config. | العضو A — التطبيق و Nginx | مقتطف من nginx/default.conf: upstreams و limit_req و proxy_next_upstream. | 3 upstreams بـ keepalive، و rate limit على /api/payment/ بس، و retry على 502 و 503. |
| A7 (سلايد 22) | الـ alert rules الأربعة | الـ alerts متعرّفة إزاي؟ | العضو B — المراقبة و Terraform | monitoring/alerts-shop.yaml: الاسم والشرط والـ for لكل rule. | ShopHighErrorRate هو اللي اتجرب. والـ for بيمنع الـ false alarms. |
| A8 (سلايد 23) | Terraform: الـ modules والـ backend والـ guardrails | الـ Terraform متقسم إزاي؟ والـ state فين؟ | العضو B — المراقبة و Terraform | terraform/envs/demo/main.tf (الـ 5 modules)، والـ backend بـ use_lockfile، والـ validations. | network و compute و database و storage و loadbalancer. bootstrap بيعمل الـ state bucket ومابيتمسحش. |
| A9 (سلايد 24) | ansible/site.yml: الأربع plays | وريني الـ playbook. | Kareem — CI/CD و Ansible | ansible/site.yml والـ roles الخمسة. | common ثم k3s_server ثم k3s_agent ثم platform + app_config على localhost. |
| A10 (سلايد 25) | اختيارات وبدائلها: ليه ده ومش ده | ليه ماستخدمتوش EKS أو GitHub Actions أو Ingress أو Helm للـ app؟ | العضو A — التطبيق و Nginx | جدول: الاختيار، والبديل، والسبب، والتمن. | كل اختيار له سبب وله تمن. الصراحة في التمن أهم من الدفاع عن الاختيار. |
| A11 (سلايد 26) | خريطة الـ repo: كل حاجة فين | فين الكود بتاع X؟ | Kareem — CI/CD و Ansible | شجرة الـ repo الحقيقية بالفولدرات الأساسية. | app provided، والباقي كله شغلنا: docker و nginx و k8s و monitoring و jenkins و terraform و ansible و scripts. |

## 9. خطة الوقت البديلة

| الموقف | نعمل إيه | الوقت بعد التعديل |
|---|---|---|
| اللجنة قالت "عندكم 20 دقيقة بس" | نشيل سلايد 3 (المتجر هيظهر في الـ demo)، ونقول سلايد 5 في 30 ثانية، و B يقول سلايد 11 في 45 ثانية، و Kareem يقول سلايد 12 في 30 ثانية، والـ demo 3 دقايق (المتجر والنسخة البايظة بس)، وسلايد 14 يندمج في الختام | كلام ~12:00، و demo 3:00، وتسليمات 1:30، وأسئلة 3:30 |
| اللجنة قالت "اعرضوا في 10 دقايق، والباقي أسئلة" | سلايدز 1 و 4 و 9 و 10 و 13 و 15 بس، وكل واحد بالنسخة المختصرة. والـ demo يبقى النسخة البايظة بس | كلام ~6:00، و demo 2:30 |
| الـ demo طوّل (مثلًا الـ rollout بطيء) | نشيل خطوة الـ stage view (Kareem يقولها بالكلام)، والـ alert نعرضه pending ونشرح الـ for: 2m. وسلايد 14 بالنسخة المختصرة | بيوفر حوالي 1:30 |
| الـ demo فشل خالص | التسجيل لمدة دقيقتين، وبعدين سلايد 14 | بيوفر حوالي 2:00 للأسئلة |
| أسئلة كتير في النص | الأسئلة اللي في النص بتاكل من الـ buffer ومن وقت الأسئلة اللي في الآخر. ولو عدّينا 3 دقايق زيادة، كل متحدث يقول النسخة المختصرة لحد ما نرجع على الجدول | — |

**علامات الوقت** (A أو أي حد قاعد بيبص في الساعة): سلايد 6 لازم يبدأ قبل 05:40. وسلايد 9 قبل 10:15. والـ demo قبل 16:20. والأسئلة قبل 23:30.

## 10. مراجعة الجودة: نتيجة البروفة الورقية

قسنا كل سكريبت بسرعة كلام هادية (حوالي 96 كلمة في الدقيقة، يعني 1.6 كلمة في الثانية) وزودنا 8 ثواني للإشارة على السلايد:

| سلايد | المتحدث | عدد الكلمات | الوقت المتوقع | الوقت المتاح |
|---|---|---|---|---|
| 1 | A | 65 | 0:49 | 0:45 |
| 2 | A | 78 | 0:57 | 1:00 |
| 3 | A | 88 | 1:03 | 1:00 |
| 4 | A | 94 | 1:07 | 1:15 |
| 5 | A | 93 | 1:06 | 1:05 |
| 6 | D | 105 | 1:14 | 1:20 |
| 7 | N | 103 | 1:12 | 1:25 |
| 8 | B | 108 | 1:16 | 1:15 |
| 9 | K | 107 | 1:15 | 1:25 |
| 10 | K | 111 | 1:17 | 1:20 |
| 11 | B | 114 | 1:19 | 1:20 |
| 12 | K | 90 | 1:04 | 1:05 |
| 13 | N | 126 | 1:27 | 5:00 |
| 14 | D | 99 | 1:10 | 1:05 |
| 15 | A | 62 | 0:47 | 0:45 |

- إجمالي الكلام: 16:05، والـ demo 5:00، والتسليمات وتجهيز الشاشة 1:55، والأسئلة 6:00، والـ buffer 1:00. الإجمالي 30:00.
- سلايد 1 و 14 و 15 السكريبت فيهم بيعدّي الوقت بثواني قليلة، وده بيتغطى من الـ buffer. لو اتأخرتوا استخدموا النسخة المختصرة.
- **Morph:** اتكتب native Morph transition في الـ XML على سلايدز 5 و 10 و 12 (الخريطة لـ RUN، والـ stages لـ Verify، و AWS لـ Ansible)، والـ objects اللي بتعمل morph ليها نفس الأسماء. اتأكدنا من وجوده في الملف، لكن **ماتفرجناش عليه في PowerPoint**. افتحوا الملف في PowerPoint 2019 أو Microsoft 365 واتفرجوا على الانتقالات دي مرة. والنسخ القديمة بتعرض Fade بداله.
- **الخط:** العناوين العربي بـ Arial (موجود على Windows ومعاه حروف عربي). الـ PDF اتعمل على LibreOffice بخط بديل، فالمسافات ممكن تختلف شوية عن PowerPoint. افتحوا الـ pptx وبصوا على كل سلايد مرة.

## 11. حاجات لازم الفريق يأكدها قبل الـ defense

- [ ] مين فيكم D و N و A و B (الأسماء في قسم 0). توزيع A و B مقترح على حسب الـ ownership matrix في الحزمة، ومش متأكد منه.
- [ ] الـ pipeline: لو عملتوا run لـ shop-pipeline على main النهارده، قولوا التاريخ الجديد بدل 26 نوفمبر.
- [ ] الـ demo: اعملوا بروفة كاملة بالخطوات اللي في قسم 5 وسجّلوها. ده الـ backup.
- [ ] Jenkins على اللابتوب: لو run-jenkins.sh لسه بيفشل بـ error getting credentials، اعملوا الحل بتاع credsStore الأول (الـ jobs والتاريخ محفوظين في الـ volume).
- [ ] سلايد 6 فيه SHA بتاع main (ba375589) كمثال. لو حابين، حطوا الـ SHA اللي شغال على الـ cluster وقت العرض (هتلاقوه في header المتجر جنب version).
- [ ] Morph في PowerPoint (سلايدز 5 و 10 و 12).


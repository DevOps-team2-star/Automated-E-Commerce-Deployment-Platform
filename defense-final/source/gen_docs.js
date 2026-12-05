// Generates the presenter playbook and the run-of-show (Markdown + PDF) from content.js.
//   NODE_PATH=$(npm root -g) node gen_docs.js
const fs = require("fs");
const path = require("path");
const { marked } = require("marked");
const { SPEAKERS, TEAM, SLIDES, APPENDIX } = require("./content");

const OUT = path.join(__dirname, "..", "out");
fs.mkdirSync(OUT, { recursive: true });
const mm = (t) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
const dur = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
const sp = (k) => SPEAKERS[k].ar;

// ------------------------------------------------------------ timeline
const HANDOVER = 10, DEMO_IN = 30, DEMO_OUT = 15, QA = 360, TOTAL = 1800;
const timeline = [];
let t = 0;
SLIDES.forEach((s, i) => {
  const prev = SLIDES[i - 1];
  if (s.key === "demo") { timeline.push({ kind: "gap", start: t, len: DEMO_IN, label: "تجهيز الشاشة للـ demo (الـ terminal والـ browser)" }); t += DEMO_IN; }
  else if (prev && prev.key === "demo") { timeline.push({ kind: "gap", start: t, len: DEMO_OUT, label: "الرجوع للسلايدز" }); t += DEMO_OUT; }
  else if (prev && prev.speaker !== s.speaker) { timeline.push({ kind: "gap", start: t, len: HANDOVER, label: "تسليم" }); t += HANDOVER; }
  timeline.push({ kind: "slide", start: t, len: s.time, s }); t += s.time;
});
const qaStart = t;
const buffer = TOTAL - qaStart - QA;
const talk = SLIDES.filter((s) => s.key !== "demo").reduce((a, s) => a + s.time, 0);
const gaps = timeline.filter((x) => x.kind === "gap").reduce((a, x) => a + x.len, 0);

// speaker blocks (consecutive slides by the same speaker); the demo has narrators as separate blocks
const DEMO_SEG = [
  { at: 0, len: 30, who: "N", what: "الـ cluster سليم: kubectl get pods,hpa" },
  { at: 30, len: 60, who: "A", what: "المتجر: بحث، و cart، و order، وكارت مرفوض" },
  { at: 90, len: 140, who: "K", what: "نسخة بايظة كلها 200، و stage view، و rollout undo" },
  { at: 230, len: 50, who: "B", what: "الـ alert في Prometheus: pending ثم firing" },
  { at: 280, len: 20, who: "N", what: "كل الـ pods Running، والرجوع للسلايدز" },
];
const blocks = [];
timeline.filter((x) => x.kind === "slide").forEach((x) => {
  if (x.s.key === "demo") {
    DEMO_SEG.forEach((d) => blocks.push({ who: d.who, slides: [13], start: x.start + d.at, len: d.len, demo: true, subject: "Demo: " + d.what }));
    return;
  }
  const last = blocks[blocks.length - 1];
  if (last && !last.demo && last.who === x.s.speaker) { last.slides.push(x.s.n); last.len += x.len; last.subject += " · " + x.s.title; }
  else blocks.push({ who: x.s.speaker, slides: [x.s.n], start: x.start, len: x.len, subject: x.s.title });
});
const WHY = {
  1: "صاحب التطبيق و Nginx بيفتح، لأن القصة بتبدأ من المتجر اللي كان مطلوب ننشره، وبعدين الخريطة. الخمس سلايدز دول وحدة واحدة متصلة (ليه، وإيه، وإزاي متنظم)، فتقطيعها هيكسر الفهم.",
  2: "الـ image هي أول حجر في المنصة، وكل الطبقات اللي بعدها معتمدة عليه.",
  3: "بعد ما بقى عندنا images، السؤال الطبيعي: مين بيشغّلها ويصلّحها ويكبّرها؟",
  4: "المراقبة لازم تتشرح قبل الـ pipeline، لأن الـ metric gate في Verify بيقرا من Prometheus.",
  5: "الـ pipeline بيجمع كل اللي فات، والـ rollback هو أقوى نقطة في المشروع، فبيتقالوا ورا بعض من غير ما حد يقطع.",
  6: "B راجع: من اللابتوب للسحابة. Terraform شغله، ورجوعه هنا طبيعي لأن الـ AWS جزء منفصل عن المراقبة.",
  7: "Kareem راجع: Ansible بيقرا الـ outputs بتاعة Terraform. ده الـ hand-off اللي فيه، وهو تاني مسؤولية ليه.",
  8: "عضو Kubernetes على الكيبورد لأن الـ demo كله kubectl. كل جزء بيحكيه صاحبه، فكل claim بيتثبت بصوت اللي عمله.",
  9: "بعد الـ demo مباشرة الأرقام بتبقى مصدّقة. وعضو Docker بياخد فرصة تانية للكلام عن الأدلة والحدود.",
  10: "نفس اللي فتح بيقفل وبيوجّه الأسئلة، فالدايرة بتتقفل.",
};

// ------------------------------------------------------------ playbook markdown
let md = "";
const P = (x = "") => { md += x + "\n"; };
P("# ECommerce Automation — Presenter Playbook (AR)");
P();
P("**المشروع:** Automated E-Commerce Deployment Platform · DEPI · DevOps Specialization · Team 2  ");
P("**الـ defense:** الأحد 6 ديسمبر 2026، الساعة 7:00 مساءً بتوقيت القاهرة · **مدة الجلسة:** 30 دقيقة كاملة، بالـ demo والأسئلة  ");
P(`**الفريق:** ${TEAM.join("، ")} · **الـ instructor:** Ahmed Gamil`);
P();
P("> الملف ده للفريق بس. الـ PowerPoint هو اللي اللجنة بتشوفه، وده اللي بنذاكر منه. كل رقم هنا جاي من الـ repo أو من الـ rehearsals المتسجلة في docs/PROGRESS.md. ولو حاجة مش متأكد منها، قول \"ماجربناش ده\" ومتخمنش.");
P();
P("## 0. قبل ما تبدأ: الأدوار");
P();
P("| الكود | الدور | بيغطي | الحالة |");
P("|---|---|---|---|");
Object.entries(SPEAKERS).forEach(([k, v]) => P(`| ${k} | ${v.ar} | ${v.owns} | ${v.confirmed ? "متأكد منه" : "**مقترح، لازم الفريق يأكده**"} |`));
P();
P("ربط الأسماء بالأدوار: Kareem Salah هو K. وباقي الأسماء (Hesham Mohamed، Ahmed Refat، Ahmed Mohamed Awaad، Ahmed Osama) **مش معروف مين فيهم D أو N أو A أو B**. اكتبوها هنا قبل البروفة، واستبدلوا كل [الاسم] في السكريبتات:");
P();
P("| الكود | الاسم |"); P("|---|---|"); P("| K | Kareem Salah |"); ["D", "N", "A", "B"].forEach((k) => P(`| ${k} | ____________ |`));
P();
P("## 1. الاستراتيجية: القصة اللي بنحكيها");
P();
P("**القصة في سطر:** المتاجر بتقع وقت التغيير، فعملنا منصة بتخلي التغيير آمن: بتبني، وتختبر، وتنشر، وتتأكد، وترجع لوحدها لو حاجة باظت، وكل ده code.");
P();
P("| السؤال | الإجابة اللي بنينا عليها الترتيب |");
P("|---|---|");
[
  ["أهم قصة في المشروع؟", "الـ release الآمنة: rolling update، ثم metric gate، ثم rollback أوتوماتيك، والدليل 0 requests فشلت من 3802. ده اللي بيفرّقنا."],
  ["اللجنة لازم تفهم إيه الأول؟", "إن التطبيق كان provided، وإن شغلنا هو المنصة. وبعدها المشكلة: الخطر بييجي وقت التغيير."],
  ["محتاجين context إيه قبل كل جزء؟", "الأربع services (سلايد 3)، والخريطة (سلايد 4)، ثم Docker، ثم Kubernetes، ثم المراقبة، ثم الـ pipeline. المراقبة لازم تيجي قبل الـ pipeline لأن الـ metric gate بيقرا منها."],
  ["اللجنة تشوف إيه في كل مرحلة؟", "screenshot حقيقي، و diagrams بتكبر بالـ Morph (الخريطة ثم RUN، والـ stages ثم Verify، و AWS ثم Ansible)، وكود حقيقي، و chart من rehearsal، وأرقام متسجلة."],
  ["مين أنسب واحد لكل موضوع؟", "صاحب الجزء. واللي على الكيبورد في الـ demo هو عضو Kubernetes لأن كل الأوامر kubectl."],
  ["إيه المواضيع اللي معتمدة على بعض؟", "Docker يجي قبل Kubernetes. والمراقبة قبل الـ pipeline. والـ pipeline قبل الـ rollback. و Terraform قبل Ansible."],
  ["إيه اللي بيتقال بدري وبيرجع بعدين؟", "الـ failure switches (سلايد 3) بترجع في الـ demo. والـ readiness (سلايد 7) بترجع كـ layer 1 في الـ rollback. والـ metrics (سلايد 8) بترجع في الـ metric gate. والخريطة (سلايد 4) بترجع في الـ zoom."],
  ["إيه اللي بيتعرض live؟", "المتجر، والنسخة البايظة اللي بترجع والـ requests كلها 200، والـ stage view، والـ alert. أما الـ HPA و Terraform فبياخدوا دقايق، فبنعرض نتايجهم من الـ rehearsal، ولو الوقت سمح بنشغّلهم في الأسئلة."],
  ["إيه اللي يتأجل للأسئلة أو الـ appendix؟", "الكود الكامل، والـ HPA formula، والـ checkout SQL، والـ Nginx config، والـ trade-offs، وخريطة الـ repo (A1 لـ A11)."],
].forEach((r) => P(`| ${r[0]} | ${r[1]} |`));
P();
P("## 2. ترتيب المتحدثين (Speaker sequence matrix)");
P();
P("| # | المتحدث | السلايدز | الموضوع | البداية | المدة | ليه في المكان ده؟ | التسليم |");
P("|---|---|---|---|---|---|---|---|");
let wi = 0;
blocks.forEach((b, i) => {
  const isFirstDemo = b.demo && !(blocks[i - 1] && blocks[i - 1].demo);
  const why = b.demo ? (isFirstDemo ? WHY[8] : "جزء من الـ demo بيحكيه صاحبه.") : WHY[++wi + (wi >= 8 ? 1 : 0)] || "";
  const last = SLIDES.find((s) => s.n === b.slides[b.slides.length - 1]);
  const ho = b.demo ? "—" : last.handover ? last.handover.replace(/\|/g, "/") : "—";
  P(`| ${i + 1} | ${sp(b.who)} | ${b.slides.join("، ")} | ${b.subject.replace(/\|/g, "/")} | ${mm(b.start)} | ${dur(b.len)} | ${why} | ${ho} |`);
});
P(`| ${blocks.length + 1} | ${sp("A")} بيوجّه، وكل واحد بيجاوب في جزءه | Q&A + appendix | الأسئلة | ${mm(qaStart)} | ${dur(QA)} | الأسئلة بتروح لصاحب الجزء (شوف قسم 7) | — |`);
P();
const counts = {};
blocks.forEach((b) => { counts[b.who] = (counts[b.who] || 0) + 1; });
const speakTime = {};
blocks.forEach((b) => { speakTime[b.who] = (speakTime[b.who] || 0) + b.len; });
P("**عدد مرات الكلام والوقت لكل عضو** (من غير الأسئلة):");
P();
P("| العضو | عدد الـ blocks | إجمالي وقت الكلام |"); P("|---|---|---|");
Object.keys(SPEAKERS).forEach((k) => P(`| ${sp(k)} | ${counts[k] || 0} | ${dur(speakTime[k] || 0)} |`));
P();
P("العضو A بياخد أطول block في الأول (من سلايد 1 لـ 5)، لأن دي وحدة واحدة: المشكلة ثم المتجر ثم الخريطة. بعد كده بيرجع كـ narrator في الـ demo وفي الختام. و Kareem و B كل واحد بيرجع مرتين، والرجوع ده مقصود (Terraform بعد المراقبة، و Ansible بعد Terraform)، ومحدش فيهم بيعيد مقدمته.");
P();
P("## 3. الـ Run-of-show المختصر");
P();
P(`الجلسة كلها 30:00: كلام ${dur(talk)}، و demo 5:00، وتسليمات وتجهيز شاشة ${dur(gaps)}، وأسئلة ${dur(QA)}، و buffer ${dur(buffer)}. الجدول الكامل بالأهداف موجود في ECommerce_Automation_Run_of_Show_AR.pdf.`);
P();
P("| من | لحد | إيه | مين | سلايد |"); P("|---|---|---|---|---|");
timeline.forEach((x) => {
  if (x.kind === "gap") P(`| ${mm(x.start)} | ${mm(x.start + x.len)} | _${x.label}_ | — | — |`);
  else P(`| ${mm(x.start)} | ${mm(x.start + x.len)} | ${x.s.title} | ${sp(x.s.speaker)} | ${x.s.n} |`);
});
P(`| ${mm(qaStart)} | ${mm(qaStart + QA)} | الأسئلة | A بيوجّه | 15 + appendix |`);
P(`| ${mm(qaStart + QA)} | 30:00 | buffer | — | — |`);
P();
P("## 4. شرح كل سلايد");
P();
SLIDES.forEach((s) => {
  P(`## Slide ${s.n} — ${s.title}`);
  P();
  P("### 1. الهدف من السلايد"); P(s.goal); P();
  P("### 2. ليه حطينا السلايد دي هنا؟"); P(s.why); P();
  P("### 3. مين اللي هيشرح؟"); P(s.key === "demo" ? `على الكيبورد: ${sp("N")}. الحكي: ${sp("A")} (المتجر)، و ${sp("K")} (النسخة البايظة والـ pipeline)، و ${sp("B")} (الـ alert). التفاصيل في قسم 5.` : sp(s.speaker)); P();
  P("### 4. الوقت"); P(`${dur(s.time)} دقيقة`); P();
  P("### 5. شرح السلايد بالتفصيل"); P(s.explain); P();
  P("### 6. السكريبت المقترح للكلام"); P("> " + s.script); P();
  P("### 7. شرح كل مصطلح مهم"); s.terms.forEach((x) => P(`- **${x[0]}**: ${x[1]}`)); P();
  P("### 8. هنشاور على إيه؟"); P(s.point); P();
  P("### 9. أهم معلومة لازم اللجنة تفتكرها"); P(`**${s.anchor}**`); P();
  P("### 10. الأسئلة المتوقعة");
  s.qs.forEach((q) => { P(`- **س: ${q.q}**`); P(`  - **إجابة مختصرة:** ${q.short}`); P(`  - **بالتفصيل:** ${q.deep}`); if (q.redirect) P(`  - **لو السؤال لحد تاني:** حوّله لـ ${q.redirect}`); });
  P();
  P("### 11. الأخطاء اللي لازم نتجنبها"); P(s.avoid); P();
  P("### 12. الانتقال للسلايد اللي بعدها"); P(s.next); P();
  P("### 13. الانتقال للمتحدث التالي"); P(s.handover || "مفيش تسليم هنا: نفس المتحدث بيكمّل."); P();
  P("### 14. نسخة مختصرة"); P(s.short); P();
  P("---"); P();
});

// ------------------------------------------------------------ demo plan
P("## 5. خطة الـ demo (5 دقايق)");
P();
P("**قبلها بـ 45 دقيقة (T-45):**");
P();
P("```bash");
P("cd ~/automated-e-commerce-deployment-platform && git pull");
P("./scripts/local-k8s-up.sh            # k3d cluster shop + monitoring (لو مش شغال)");
P("./jenkins/run-jenkins.sh             # Jenkins على :8090 (لو الـ container مش موجود)");
P("./monitoring/port-forward.sh &       # Grafana :3000 و Prometheus :9090 و Alertmanager :9093");
P("./scripts/demo-preflight.sh          # لازم يطلع READY");
P("```");
P();
P("**التابات المفتوحة:** المتجر http://localhost:8888، و Jenkins http://localhost:8090 (shop-pipeline، آخر build green)، و Prometheus http://localhost:9090/alerts، و Grafana http://localhost:3000. وتلات terminals: T1 فاضي، و T2 للـ rollback، و T3 للـ alert. الخط كبير (Ctrl و +).");
P();
P("> مهم: الـ Grafana service اسمها monitoring-grafana (اسم الـ Helm release هو monitoring). الأسهل تستخدم ./monitoring/port-forward.sh ومتكتبش الاسم بإيدك.");
P();
P("| الوقت | مين بيتكلم | الأكشن (عضو Kubernetes بيضغط) | اللجنة تشوف إيه | بيحصل إيه جوه | لو ماظهرش |");
P("|---|---|---|---|---|---|");
[
  ["00:00–00:30", "N", "T1: kubectl -n shop get pods,hpa", "كل الـ pods Running، وكل deployment عليه 2، والـ HPA targets", "الـ Deployments والـ HPA ماسكين الـ desired state", "لو فيه pod مش Running: ماتصلحوش قدام اللجنة. قول إن الـ preflight كان READY، وكمّل على المتجر."],
  ["00:30–01:30", "A", "المتجر :8888: نبحث عن shoe، و Add to cart على Running Shoe، و Place order. وبعدين نعلّم Simulate a declined card ونطلب تاني", "Order placed #N، والصفحة تعمل refresh والـ stock يقل واحد. وبعدين رسالة الرفض", "Nginx ثم web ثم search. وبعدين web ثم payment، و SELECT ... FOR UPDATE، و UPDATE stock، و INSERT order. والكارت التجريبي 4000…0000 بيرجع 402", "لو المتجر مافتحش: curl -s localhost:8888/healthz. ولو فشل، روح على التسجيل وقول إنها مشكلة port-forward على اللابتوب."],
  ["01:30–01:45", "N", "T2: ./scripts/rollback-demo.sh  ·  T3: ./monitoring/alert-demo.sh", "الـ terminals بتبدأ تطبع", "الأول بيبعت traffic بـ hey لمدة 150s، ويعمل FAIL_READY=true على web. والتاني بيخلي payment يفشل في 30%", "لو alert-demo قال Prometheus not reachable: هو بيعمل port-forward لوحده، استنى 5 ثواني."],
  ["01:45–03:50", "K", "T2: نتابع الطباعة. وفي النص نفتح Jenkins، shop-pipeline، stage view. ونرجع لـ T2", "Rollout stuck as expected، وفيه pod جديد 0/1 والقديم Running، وبعدين rollout undo، وفي الآخر Status code distribution: [200] بس", "maxUnavailable: 0 والـ readiness بيمنعوا الـ traffic عن الـ pod البايظ (layer 1). والـ undo بيرجّع الـ revision (نفس اللي rollback.sh بيعمله في Jenkins)", "لو ظهر أي status غير 200: قول اللي ظهر بصراحة، واعرض سلايد 10 (3802/3802 من الـ rehearsal). ماتضغطش Ctrl+C."],
  ["03:50–04:40", "B", "Prometheus /alerts (refresh)، وممكن T3", "ShopHighErrorRate بيبقى pending، ولو عدّت دقيقتين بيبقى firing", "rate() على الـ 5xx فوق 5% لمدة 5 دقايق، ومعاها for: 2m", "لو لسه inactive أو pending: اشرح الـ for: 2m، واعرض الـ timeline في سلايد 8 (تجربة 4 ديسمبر)."],
  ["04:40–05:00", "N", "T1: kubectl -n shop get pods، والرجوع لسلايد 13", "كله Running", "web رجع للـ revision السليم", "—"],
].forEach((r) => P(`| ${r.join(" | ")} |`));
P();
P("**ملاحظات تشغيل:**");
P("- متشغّلش alert-demo.sh قبل الشراء: بيخلي payment يفشل في 30% من الـ requests لمدة 4 دقايق تقريبًا، ولما يخلص بيرجّع ERROR_RATE=0 لوحده. يعني لو حد طلب شراء في أول دقيقة من الأسئلة، ممكن يفشل.");
P("- متشغّلش hpa-demo.sh مع rollback-demo.sh في نفس الوقت: الـ load بتاعه (hey -c 60) ممكن يعمل timeouts ويبوّظ عدّ الـ 200. لو اللجنة طلبت الـ autoscaling، شغّله في الأسئلة: ./scripts/hpa-demo.sh http://localhost:8888 120 (حوالي 4 دقايق، والـ pods بتزيد في أول دقيقة).");
P("- مفيش build جديد في Jenkins live: الـ pipeline بياخد حوالي 3 دقايق ومعاه Verify دقيقتين. بنعرض stage view لآخر run green، ولو اتسألنا عن إمتى نقول بصراحة (build #1 و #2 يوم 26 نوفمبر).");
P("- الـ backup: تسجيل البروفة الكاملة (اعملوه الليلة بـ ./scripts/rehearsal.sh مع تسجيل الشاشة)، ولوج الـ rehearsal في docs/PROGRESS.md.");
P();
P("**لو الـ demo كله فشل:** A يقول \"هنعرض التسجيل بتاع البروفة، ونقدر نعيد أي script في الأسئلة\"، ويشغّل الفيديو دقيقتين (الجزء بتاع النسخة البايظة)، وبعدين سلايد 14. والوقت اللي اتوفر بيروح للأسئلة.");
P();

// ------------------------------------------------------------ handovers
P("## 6. التسليمات بين المتحدثين");
P();
const COMPACT = {
  request: "وعشان الأربعة دول يشتغلوا في أي مكان، لازم يبقوا images. [عضو Docker].",
  docker: "الـ image مابتقومش لوحدها لو وقعت. هنا Kubernetes. [عضو Kubernetes].",
  k8s: "طب نعرف منين إن كل ده سليم؟ [العضو B].",
  obs: "والأرقام دي هي اللي Jenkins بيسأل عليها. Kareem.",
  rollback: "ده كله على اللابتوب. السحابة مع [العضو B].",
  terraform: "Terraform بيسلّم سيرفرات فاضية، و Ansible بيكمّل. Kareem.",
  ansible: "نوريكم ده live. [عضو Kubernetes] على الكيبورد.",
  demo: "دي الأرقام كلها. [عضو Docker].",
  evidence: "[العضو A] هيقفل.",
};
P("| من | لـ | التسليم الكامل | نسخة مختصرة (لو اتقاطعنا أو الوقت ضيق) |");
P("|---|---|---|---|");
SLIDES.forEach((s, i) => {
  if (!s.handover) return;
  const nx = SLIDES[i + 1];
  P(`| ${sp(s.speaker)} (سلايد ${s.n}) | ${sp(nx.speaker)} (سلايد ${nx.n}) | ${s.handover} | ${COMPACT[s.key] || ""} |`);
});
P();
P("**قاعدة للي راجع يتكلم تاني:** ماتقدمش نفسك تاني، وماتعيدش اللي قلته. ابدأ من آخر جملة قالها اللي قبلك. مثال: B لما يرجع في سلايد 11 يقول \"على AWS بقى...\" على طول.");
P();
P("**لو اللجنة قاطعت بسؤال:** جاوب في جملة أو اتنين. ولو السؤال لجزء جاي قول \"هنوصله في سلايد كذا\". ولو لحد تاني، A يحوّله. وبعد كده ارجع للسكريبت من الـ anchor بتاع السلايد.");
P();

// ------------------------------------------------------------ question routing
P("## 7. توجيه الأسئلة، وأصعب الأسئلة لكل عضو");
P();
P("A بيستلم السؤال ويحوّله لصاحبه في جملة: \"السؤال ده عن الـ pipeline، Kareem يجاوب\". ومحدش يجاوب في جزء حد تاني، إلا لو صاحبه طلب.");
P();
Object.keys(SPEAKERS).forEach((k) => {
  P(`### ${sp(k)}`);
  const own = SLIDES.filter((s) => s.speaker === k && s.key !== "demo");
  own.forEach((s) => s.qs.forEach((q) => P(`- **${q.q}** ${q.short}`)));
  if (k === "K") {
    P("- **(ضغط) يعني الـ pipeline اتشغل قبل الـ redesign؟ يبقى مش متأكدين إنه شغال دلوقتي؟** الـ run الأخضر كان يوم 26 نوفمبر. لو عملنا run على main قبل الـ defense، نقول التاريخ الجديد. ولو ماعملناش، نقول كده بصراحة ونعرض اللوج.");
    P("- **(فهم) إيه الفرق بين Continuous Delivery و Continuous Deployment؟** Delivery يعني جاهز يتنشر بضغطة. Deployment يعني بيتنشر لوحده. احنا Deployment على local، لأن أي push على main بيتنشر بعد الـ checks.");
    P("- **(فهم) ليه مش بنعمل build تاني في كل بيئة؟** build once: نفس الـ image بالـ SHA اللي اتعمل له test هو اللي بيتنشر، فمفيش فرق بين اللي اتختبر واللي شغال.");
  }
  if (k === "N") P("- **(فهم) إيه الفرق بين Deployment و StatefulSet؟** الـ StatefulSet بيدي كل pod اسم ثابت و volume خاص بيه (Postgres محليًا). والـ Deployment للـ stateless (web و search و payment).");
  if (k === "B") P("- **(فهم) إيه الفرق بين terraform plan و apply؟** plan بيقارن الـ code بالـ state وبالحقيقي، ويطلع الفرق من غير ما يغيّر حاجة. apply بينفّذ الفرق ده ويحدّث الـ state.");
  if (k === "D") P("- **(فهم) ليه مش latest؟** latest بيتغير، فمش هتعرف إيه اللي شغال، والـ rollback هيبقى مستحيل. الـ SHA ثابت ومربوط بـ commit.");
  if (k === "A") P("- **(ضغط) فين الـ security؟** non-root containers، و secrets برا Git، و DB في private subnet، و SSH بالمفاتيح بس، و rate limit. والناقص: HTTPS، و scanning، و auth (لأن الـ app provided).");
  P();
});

// ------------------------------------------------------------ appendix guide
P("## 8. الـ appendix (للأسئلة بس)");
P();
P("السلايدز دي بعد سلايد 15، ومش محسوبة في الوقت. افتحها بس لو السؤال طلبها: في وضع العرض اكتب رقم السلايد واضغط Enter (16 هو A1، و 26 هو A11).");
P();
P("| رقم | السلايد | السؤال اللي بيجاوب عليه | مين يستخدمها | الدليل | الشرح المختصر |");
P("|---|---|---|---|---|---|");
APPENDIX.forEach((a, i) => P(`| ${a.n} (سلايد ${16 + i}) | ${a.title} | ${a.question} | ${sp(a.speaker)} | ${a.evidence} | ${a.brief} |`));
P();

// ------------------------------------------------------------ fallback timing
P("## 9. خطة الوقت البديلة");
P();
P("| الموقف | نعمل إيه | الوقت بعد التعديل |");
P("|---|---|---|");
P("| اللجنة قالت \"عندكم 20 دقيقة بس\" | نشيل سلايد 3 (المتجر هيظهر في الـ demo)، ونقول سلايد 5 في 30 ثانية، و B يقول سلايد 11 في 45 ثانية، و Kareem يقول سلايد 12 في 30 ثانية، والـ demo 3 دقايق (المتجر والنسخة البايظة بس)، وسلايد 14 يندمج في الختام | كلام ~12:00، و demo 3:00، وتسليمات 1:30، وأسئلة 3:30 |");
P("| اللجنة قالت \"اعرضوا في 10 دقايق، والباقي أسئلة\" | سلايدز 1 و 4 و 9 و 10 و 13 و 15 بس، وكل واحد بالنسخة المختصرة. والـ demo يبقى النسخة البايظة بس | كلام ~6:00، و demo 2:30 |");
P("| الـ demo طوّل (مثلًا الـ rollout بطيء) | نشيل خطوة الـ stage view (Kareem يقولها بالكلام)، والـ alert نعرضه pending ونشرح الـ for: 2m. وسلايد 14 بالنسخة المختصرة | بيوفر حوالي 1:30 |");
P("| الـ demo فشل خالص | التسجيل لمدة دقيقتين، وبعدين سلايد 14 | بيوفر حوالي 2:00 للأسئلة |");
P("| أسئلة كتير في النص | الأسئلة اللي في النص بتاكل من الـ buffer ومن وقت الأسئلة اللي في الآخر. ولو عدّينا 3 دقايق زيادة، كل متحدث يقول النسخة المختصرة لحد ما نرجع على الجدول | — |");
P();
P("**علامات الوقت** (A أو أي حد قاعد بيبص في الساعة): سلايد 6 لازم يبدأ قبل 05:40. وسلايد 9 قبل 10:15. والـ demo قبل 16:20. والأسئلة قبل 23:30.");
P();

// ------------------------------------------------------------ QA report
P("## 10. مراجعة الجودة: نتيجة البروفة الورقية");
P();
P("قسنا كل سكريبت بسرعة كلام هادية (حوالي 96 كلمة في الدقيقة، يعني 1.6 كلمة في الثانية) وزودنا 8 ثواني للإشارة على السلايد:");
P();
P("| سلايد | المتحدث | عدد الكلمات | الوقت المتوقع | الوقت المتاح |"); P("|---|---|---|---|---|");
SLIDES.forEach((s) => { const w = s.script.split(/\s+/).length; P(`| ${s.n} | ${SPEAKERS[s.speaker].short} | ${w} | ${dur(Math.round(w / 1.6 + 8))} | ${dur(s.time)} |`); });
P();
P(`- إجمالي الكلام: ${dur(talk)}، والـ demo 5:00، والتسليمات وتجهيز الشاشة ${dur(gaps)}، والأسئلة ${dur(QA)}، والـ buffer ${dur(buffer)}. الإجمالي 30:00.`);
P("- سلايد 1 و 14 و 15 السكريبت فيهم بيعدّي الوقت بثواني قليلة، وده بيتغطى من الـ buffer. لو اتأخرتوا استخدموا النسخة المختصرة.");
P("- **Morph:** اتكتب native Morph transition في الـ XML على سلايدز 5 و 10 و 12 (الخريطة لـ RUN، والـ stages لـ Verify، و AWS لـ Ansible)، والـ objects اللي بتعمل morph ليها نفس الأسماء. اتأكدنا من وجوده في الملف، لكن **ماتفرجناش عليه في PowerPoint**. افتحوا الملف في PowerPoint 2019 أو Microsoft 365 واتفرجوا على الانتقالات دي مرة. والنسخ القديمة بتعرض Fade بداله.");
P("- **الخط:** العناوين العربي بـ Arial (موجود على Windows ومعاه حروف عربي). الـ PDF اتعمل على LibreOffice بخط بديل، فالمسافات ممكن تختلف شوية عن PowerPoint. افتحوا الـ pptx وبصوا على كل سلايد مرة.");
P();
P("## 11. حاجات لازم الفريق يأكدها قبل الـ defense");
P();
[
  "مين فيكم D و N و A و B (الأسماء في قسم 0). توزيع A و B مقترح على حسب الـ ownership matrix في الحزمة، ومش متأكد منه.",
  "الـ pipeline: لو عملتوا run لـ shop-pipeline على main النهارده، قولوا التاريخ الجديد بدل 26 نوفمبر.",
  "الـ demo: اعملوا بروفة كاملة بالخطوات اللي في قسم 5 وسجّلوها. ده الـ backup.",
  "Jenkins على اللابتوب: لو run-jenkins.sh لسه بيفشل بـ error getting credentials، اعملوا الحل بتاع credsStore الأول (الـ jobs والتاريخ محفوظين في الـ volume).",
  "سلايد 6 فيه SHA بتاع main (ba375589) كمثال. لو حابين، حطوا الـ SHA اللي شغال على الـ cluster وقت العرض (هتلاقوه في header المتجر جنب version).",
  "Morph في PowerPoint (سلايدز 5 و 10 و 12).",
].forEach((x) => P("- [ ] " + x));
P();
fs.writeFileSync(path.join(OUT, "ECommerce_Automation_Presenter_Playbook_AR.md"), md);

// ------------------------------------------------------------ run of show markdown
let r = "";
const R = (x = "") => { r += x + "\n"; };
R("# ECommerce Automation — Run of Show (AR)");
R();
R("**الأحد 6 ديسمبر 2026، 7:00 مساءً** · الجلسة 30:00 بالظبط · عضو Kubernetes على الكيبورد طول الـ demo");
R();
R(`| كلام | demo | تسليمات وشاشة | أسئلة | buffer |`);
R("|---|---|---|---|---|");
R(`| ${dur(talk)} | 5:00 | ${dur(gaps)} | ${dur(QA)} | ${dur(buffer)} |`);
R();
R("## الجدول الكامل");
R();
R("| الوقت | النشاط | المتحدث | السلايدز | المدة | الهدف | اللجنة تفهم إيه | قبل اللي بعده |");
R("|---|---|---|---|---|---|---|---|");
timeline.forEach((x) => {
  if (x.kind === "gap") { R(`| ${mm(x.start)} | _${x.label}_ | — | — | ${dur(x.len)} | — | — | — |`); return; }
  const s = x.s;
  R(`| ${mm(x.start)}–${mm(x.start + x.len)} | ${s.title} | ${s.key === "demo" ? "N على الكيبورد، و A ثم K ثم B بيحكوا" : SPEAKERS[s.speaker].short} | ${s.n} | ${dur(s.len || s.time)} | ${s.goal} | ${s.anchor} | ${s.handover ? "تسليم: " + COMPACT[s.key] : s.next} |`);
});
R(`| ${mm(qaStart)}–${mm(qaStart + QA)} | الأسئلة | A بيوجّه | 15 + A1–A11 | ${dur(QA)} | نجاوب من شغلنا بس | — | — |`);
R(`| ${mm(qaStart + QA)}–30:00 | Buffer | — | — | ${dur(buffer)} | للتأخير | — | — |`);
R();
R("## ترتيب المتحدثين");
R();
R("| # | المتحدث | السلايدز | البداية | المدة |"); R("|---|---|---|---|---|");
blocks.forEach((b, i) => R(`| ${i + 1} | ${sp(b.who)}${b.demo ? " (demo)" : ""} | ${b.slides.join("، ")} | ${mm(b.start)} | ${dur(b.len)} |`));
R();
R("| العضو | blocks | وقت الكلام |"); R("|---|---|---|");
Object.keys(SPEAKERS).forEach((k) => R(`| ${sp(k)} | ${counts[k] || 0} | ${dur(speakTime[k] || 0)} |`));
R();
R("## الـ demo (5:00)");
R();
R("| الوقت | مين بيحكي | الأكشن | لو ماظهرش |"); R("|---|---|---|---|");
[
  ["00:00", "N", "kubectl -n shop get pods,hpa", "كمّل، الـ preflight كان READY"],
  ["00:30", "A", "المتجر: shoe، و cart، و Place order، وبعدين declined card", "curl /healthz، ولو فشل التسجيل"],
  ["01:30", "N", "T2 rollback-demo.sh · T3 alert-demo.sh", "استنى الـ port-forward"],
  ["01:45", "K", "pods 0/1، و stage view، و undo، و [200] بس", "سلايد 10 (3802/3802)، ومن غير Ctrl+C"],
  ["03:50", "B", "Prometheus /alerts: pending ثم firing", "سلايد 8 (الـ timeline)"],
  ["04:40", "N", "get pods، والرجوع للسلايدز", "—"],
].forEach((x) => R(`| ${x.join(" | ")} |`));
R();
R("## التسليمات المختصرة");
R();
SLIDES.forEach((s, i) => { if (s.handover) R(`- **${SPEAKERS[s.speaker].short} ← ${SPEAKERS[SLIDES[i + 1].speaker].short} (بعد سلايد ${s.n}):** ${COMPACT[s.key]}`); });
R();
R("## خطة بديلة");
R();
R("- **20 دقيقة بس:** نشيل سلايد 3، ونختصر 5 و 11 و 12، والـ demo 3:00، وسلايد 14 يدخل في الختام.");
R("- **10 دقايق عرض:** سلايدز 1 و 4 و 9 و 10 و 13 و 15 بالنسخ المختصرة، والـ demo النسخة البايظة بس.");
R("- **الـ demo طوّل:** نشيل الـ stage view، والـ alert pending بس.");
R("- **الـ demo فشل:** دقيقتين من التسجيل، وبعدين سلايد 14.");
R("- **علامات الوقت:** سلايد 6 قبل 05:40، وسلايد 9 قبل 10:15، والـ demo قبل 16:20، والأسئلة قبل 23:30.");
R();
R("## قبل العرض (T-45)");
R();
R("1. `git pull` ثم `./scripts/local-k8s-up.sh` ثم `./jenkins/run-jenkins.sh` (لو محتاج) ثم `./monitoring/port-forward.sh &`");
R("2. `./scripts/demo-preflight.sh` لازم يطلع **READY**");
R("3. التابات: المتجر :8888، و Jenkins :8090 (stage view)، و Prometheus :9090/alerts، و Grafana :3000. وتلات terminals بخط كبير");
R("4. الفيديو بتاع البروفة مفتوح ومتوقف على بداية جزء النسخة البايظة");
fs.writeFileSync(path.join(OUT, "ECommerce_Automation_Run_of_Show_AR.md"), r);

// ------------------------------------------------------------ PDFs
const CSS = `
@page { size: A4; margin: 16mm 14mm; }
body { font-family: "Noto Naskh Arabic","Noto Sans Arabic","DejaVu Sans",Arial,sans-serif; direction: rtl; color:#0E1726; font-size: 10.5pt; line-height: 1.65; }
h1 { font-size: 20pt; color:#0E1726; border-bottom: 4px solid #F5A623; padding-bottom: 6px; }
h2 { font-size: 15pt; color:#0F9D8A; margin-top: 22px; break-after: avoid; }
h3 { font-size: 11.5pt; color:#16243A; margin: 12px 0 4px; break-after: avoid; }
table { border-collapse: collapse; width: 100%; margin: 8px 0; font-size: 9pt; break-inside: auto; }
th { background:#0E1726; color:#F7F8FA; padding: 5px 6px; text-align: right; }
td { border: 1px solid #C9D2DE; padding: 4px 6px; vertical-align: top; }
tr:nth-child(even) td { background:#F2F4F8; }
code, pre { font-family: "DejaVu Sans Mono", Consolas, monospace; direction: ltr; unicode-bidi: embed; font-size: 9pt; }
pre { background:#0E1726; color:#E6EAF0; padding: 10px; border-radius: 6px; text-align: left; }
blockquote { margin: 6px 0; padding: 8px 12px; background:#FDF3E1; border-right: 4px solid #F5A623; }
hr { border: 0; border-top: 1px solid #C9D2DE; margin: 18px 0; break-after: page; }
`;
(async () => {
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  for (const [mdFile, pdfFile, landscape] of [
    ["ECommerce_Automation_Presenter_Playbook_AR.md", "ECommerce_Automation_Presenter_Playbook_AR.pdf", false],
    ["ECommerce_Automation_Run_of_Show_AR.md", "ECommerce_Automation_Run_of_Show_AR.pdf", true],
  ]) {
    const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${CSS}${landscape ? "@page{size:A4 landscape;margin:12mm}" : ""}</style></head><body>${marked.parse(fs.readFileSync(path.join(OUT, mdFile), "utf8"))}</body></html>`;
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    await page.pdf({ path: path.join(OUT, pdfFile), format: "A4", landscape, printBackground: true,
      displayHeaderFooter: true, headerTemplate: "<span></span>",
      footerTemplate: `<div style="font-size:8px;width:100%;text-align:center;color:#4A5568">DEPI · DevOps Team 2 · <span class="pageNumber"></span>/<span class="totalPages"></span></div>` });
    await page.close();
    console.log("wrote", pdfFile);
  }
  await browser.close();
  console.log(`talk ${dur(talk)} gaps ${dur(gaps)} qaStart ${mm(qaStart)} buffer ${dur(buffer)}`);
})();

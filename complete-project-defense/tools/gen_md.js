// Generates the Markdown version of every section from the same data the interactive page uses.
// Usage: node tools/gen_md.js <package_dir>
const fs = require("fs"), path = require("path"), vm = require("vm");
const OUT = path.resolve(process.argv[2] || "out");
const D = require("./load.js")(path.join(OUT, "data"));
const W = (f, s) => { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), s.trim() + "\n"); console.log("wrote", f, s.length); };
const LBL = { confirmed: "✅ مؤكَّد", reconstructed: "🟡 استنتاج", emulator: "🟠 محاكي / فحص ثابت", missing: "⚪ مش متنفّذ" };
const cell = s => String(s == null ? "" : s).replace(/\|/g, "\\|").replace(/\n/g, " ");
const tbl = (head, rows) => "| " + head.join(" | ") + " |\n|" + head.map(() => "---").join("|") + "|\n" + rows.map(r => "| " + r.map(cell).join(" | ") + " |").join("\n") + "\n";
const SPK = Object.fromEntries(D.playbook.speakers.map(s => [s.id, s]));
const spk = id => id === "ALL" ? "كل الفريق" : id === "—" ? "—" : (SPK[id] || {}).n || id;
const nav = n => `\n---\n[⬅ الفهرس](README.md) · الصفحة التفاعلية: [index.html#p${n}](index.html#p${n})\n`;
const top = (n, t, lead) => `# ${n} · ${t}\n\n> ${lead.replace(/\n/g, " ")}\n\n`;

/* README of the package */
const CH = [["01_START_HERE.md", "ابدأ هنا"], ["02_DAY_ZERO_RECONSTRUCTION.md", "المشروع من أول يوم"], ["03_REPOSITORY_FILE_BY_FILE.md", "الريبو ملف بملف"], ["04_TECHNOLOGIES.md", "كل تقنية بالتفصيل + القاموس"], ["05_COMPLETE_STORY.md", "القصة الكاملة"], ["06_ARCHITECTURE_AND_RELATIONSHIPS.md", "المعمارية والعلاقات"], ["07_DEFENSE_PLAYBOOK_30_MIN.md", "خطة الـ 30 دقيقة"], ["08_presentation/README.md", "العرض (Presentation)"], ["09_individual_guides/README.md", "دليل كل عضو"], ["10_QUESTION_BANK.md", "بنك الأسئلة"], ["11_RUNBOOK.md", "التشغيل والديمو"], ["12_visual_library/README.md", "مكتبة الرسومات"], ["13_QUICK_REVISION.md", "مراجعة سريعة"]];
W("README.md", `# complete-project-defense · ${D.meta.title}

**${D.meta.project}** · ${D.meta.team} · المناقشة: ${D.meta.defense}

افتح **[index.html](index.html)** في المتصفح: دي النسخة التفاعلية (خريطة، ومحاكيات، وتايمر بروفة، و flashcards، ومناقشة تجريبية). وكل قسم موجود كمان كملف Markdown بنفس الرقم:

${CH.map((c, i) => `${i + 1}. [${c[1]}](${c[0]})`).join("\n")}

## العلامات المستخدمة
${Object.keys(LBL).map(k => `- ${LBL[k]}: ${D.meta.labels[k]}`).join("\n")}

## إزاي الحزمة دي اتبنت
- الكود اللي في قسم 03 بيتقرا من الريبو نفسه بـ \`tools/build.py\`، ولو أي سطر اتغيّر والـ anchor مالقاهوش، البناء بيفشل.
- الـ Markdown ده بيتولّد من نفس البيانات (\`data/*.js\`) بـ \`tools/gen_md.js\`، فالنسختين متطابقين.
- مفيش أي باسورد أو token في الحزمة. باسورد Grafana بيتقرا من الـ Secret وقت التشغيل بس.
- الحزمة دي **مابتغيّرش** كود التطبيق ولا الإعدادات ولا تاريخ Git.
`);

/* 01 */
const s = D.start;
W("01_START_HERE.md", top("01", "ابدأ هنا", s.intro) + `## المشروع
- **الاسم:** ${D.meta.project}
- **الفريق:** ${D.meta.team}: ${D.meta.members.join("، ")}
- **المدرّب:** ${D.meta.instructor}
- **المناقشة:** ${D.meta.defense}
- **الريبو:** \`${D.meta.repo}\`

## قواعد القراية
${s.rules.map(r => "- " + r).join("\n")}

${Object.keys(LBL).map(k => `- ${LBL[k]}: ${D.meta.labels[k]}`).join("\n")}

## ابدأ منين؟
${s.paths.map(p => `### ${p.who}\n${p.steps.map((x, i) => `${i + 1}. ${x}`).join("\n")}`).join("\n\n")}

## إزاي تستخدم الحزمة
${s.howto.map(r => "- " + r).join("\n")}
` + nav("01"));

/* 02 */
const z = D.dayzero;
W("02_DAY_ZERO_RECONSTRUCTION.md", top("02", "المشروع من أول يوم", z.intro) + `## 1. البداية: إيه اللي كان موجود؟
${z.origin.map(o => `- **${o.k}** (${LBL[o.l]}): ${o.v} _الدليل: ${o.ev}_`).join("\n")}

## 2. من المطلوب للتنفيذ: سلسلة القرار
${tbl(["البيزنس عايز", "يعني تقنيًا", "القرار", "اتنفّذ فين", "الحالة"], z.chain.map(c => [c.biz, c.tech, c.dec, c.impl, LBL[c.l]]))}
## 3. المكونات
${tbl(["المكوّن", "ليه موجود", "البديل", "لو ماكانش موجود"], z.components.map(c => [c.n, c.why, c.alt, c.cons]))}
## 4. ليه المعمارية بالشكل ده؟
${z.archWhy.map(a => "- " + a).join("\n")}

## 5. الفولدرات وأساميها
${tbl(["الفولدر", "ليه اتقسم كده", "ليه الاسم ده"], z.folders.map(f => ["`" + f.f + "`", f.why, f.name]))}
### قواعد التسمية
${z.naming.map(a => "- " + a).join("\n")}

## 6. الـ Timeline الحقيقي من Git
![timeline](12_visual_library/project/14_project_timeline.png)

${tbl(["التاريخ", "المرحلة", "إيه اللي حصل", "التفاصيل", "الدليل", "الحالة"], z.timeline.map(t => [t.d, t.ph, t.t, t.x, t.ev, LBL[t.k]]))}
## 7. المشروع اتطوّر إزاي عن الخطة
${tbl(["الخطة الأصلية", "اللي اتنفّذ", "ليه", "الدليل"], z.evolution.map(e => [e.plan, e.fin, e.why, e.ev]))}
## 8. القرارات الأساسية
${z.decisions.map((a, i) => `${i + 1}. ${a}`).join("\n")}
` + nav("02"));

/* 03 */
const F3 = [["what", "بيعمل إيه"], ["why", "ليه موجود"], ["inp", "بيدخله إيه"], ["out", "بيطلع منه إيه"], ["uses", "مين بيستخدمه"], ["dep", "بيعتمد على"], ["runs", "بيشتغل إمتى"], ["gone", "لو اتشال"]];
W("03_REPOSITORY_FILE_BY_FILE.md", top("03", "الريبو ملف بملف", "كل فولدر وملف مهم، وجنب الملفات المهمة الكود الحقيقي من الريبو، والسطور المتعلّمة بـ ◀ عليها شرح.") +
  D.repo.items.map(it => {
    let h = `## \`${it.p}\` ${it.t === "dir" ? "(فولدر)" : ""}\n${F3.filter(f => it[f[0]]).map(f => `- **${f[1]}:** ${it[f[0]]}`).join("\n")}\n`;
    const c = it.snip && D.code[it.snip.file];
    if (c) {
      const lang = { py: "python", sql: "sql", yml: "yaml", yaml: "yaml", tf: "hcl", sh: "bash", conf: "nginx" }[it.snip.file.split(".").pop()] || "";
      h += `\n**الكود** (\`${it.snip.file}\`، السطور ${c.first}–${c.first + c.lines.length - 1}):\n\n\`\`\`${it.snip.file.endsWith("Dockerfile") ? "dockerfile" : it.snip.file.endsWith("Jenkinsfile") ? "groovy" : lang}\n${c.lines.map((l, j) => l + (c.notes[j] ? "   ◀ " + (j + 1) : "")).join("\n")}\n\`\`\`\n\n**الشرح:**\n${Object.keys(c.notes).sort((a, b) => a - b).map(j => `- ◀ ${+j + 1} (السطر ${c.first + +j}): ${c.notes[j]}`).join("\n")}\n`;
    }
    return h;
  }).join("\n") + nav("03"));

/* 04 */
const T4 = [["yaani", "يعني إيه"], ["does", "بيعمل إيه"], ["why", "محتاجينه ليه"], ["inside", "جواه إيه"], ["rel", "علاقته بالباقي"], ["where", "موجود فين"], ["ex", "مثال"], ["impl", "اتنفّذ إزاي عندنا"], ["alts", "البدائل"], ["pros", "المميزات"], ["cons", "العيوب / الحدود"], ["ask", "لو اللجنة سألت"]];
W("04_TECHNOLOGIES.md", top("04", "كل تقنية بالتفصيل", "كل أداة بنفس القالب: المصطلح ← يعني إيه ← بيعمل إيه ← محتاجينه ليه ← جواه إيه ← علاقته ← موجود فين ← مثال ← لو اللجنة سألت.") +
  D.tech.items.map(t => `## ${t.n}  ·  _${t.cat}_  ·  ${LBL[t.st] || t.st}\n\n**المصطلح (Definition):** ${t.def}\n\n${T4.filter(f => t[f[0]]).map(f => `- **${f[1]}:** ${t[f[0]]}`).join("\n")}\n`).join("\n") +
  `\n## القاموس (Glossary)\n${tbl(["Term", "Definition", "بالمصري"], D.glossary)}` + nav("04"));

/* 05 */
const F5 = [["before", "كان فيه إيه قبلها"], ["need", "إيه اللي كان ناقص"], ["dec", "القرار"], ["why", "ليه"], ["made", "اتعمل إيه"], ["files", "الملفات"], ["conn", "بيتربط بإيه"], ["res", "النتيجة"], ["ver", "اتأكدنا إزاي"], ["ch", "التحدي / الحد"]];
W("05_COMPLETE_STORY.md", top("05", "القصة الكاملة", D.story.intro) + D.story.stages.map(st => `## ${st.t}\n${F5.filter(f => st[f[0]]).map(f => `- **${f[1]}:** ${st[f[0]]}`).join("\n")}\n`).join("\n") + nav("05"));

/* 06: stations of the metro map come from the lab model itself */
const labSrc = fs.readFileSync(path.join(OUT, "assets/lab.js"), "utf8");
const ctx = {}; vm.createContext(ctx);
vm.runInContext(labSrc.match(/const ST=\{[\s\S]*?\};/)[0].replace("const ST", "ST") + labSrc.match(/const S=\[[\s\S]*?\n\];/)[0].replace("const S", "S") + ";" + labSrc.match(/const LN=\{[\s\S]*?\};/)[0].replace("const LN", "LN"), ctx);
const stations = ctx.S, LN = ctx.LN, STS = ctx.ST;
W("06_ARCHITECTURE_AND_RELATIONSHIPS.md", top("06", "المعمارية والعلاقات", "النسخة التفاعلية (خريطة المترو، ورحلة الطلب، والمحاكيات) في index.html#p06. هنا نفس المحتوى مكتوب، ومعاه الرسومات.") + `## الصورة الكاملة
![context](12_visual_library/architecture/01_context.png)

![runtime](12_visual_library/architecture/02_runtime_components.png)

## كل محطة على الخريطة
${Object.keys(LN).map(l => `### ${LN[l]}\n${stations.filter(x => x.l === l).map(x => `#### ${x.n}  ·  ${STS[x.st][1]}\n- **ده إيه:** ${x.what}\n${x.prob ? `- **بيحل أنهي مشكلة:** ${x.prob}\n` : ""}- **بيشتغل إزاي:** ${x.how}\n- **فين:** ${x.files.map(f => "`" + f + "`").join("، ")}\n- **نعرف منين إنه شغال:** ${x.ver}\n- **لو اللجنة سألت:** ${x.ask}`).join("\n\n")}`).join("\n\n")}

## رحلة طلب واحد
1. المتصفح ← \`127.0.0.1:8888\` ← k3d LoadBalancer (80) ← Service \`nginx\` ← pod nginx (8080).
2. \`location /\` ← \`web:8080\`. و \`/api/search/\` ← \`search:8081\`. و \`/api/payment/\` ← \`payment:8082\` مع \`limit_req\` (10r/s، و burst 20، وبعدها 429).
3. web بيطلب \`GET http://search:8081/products\`، و search بيعمل \`SELECT\` من PostgreSQL.
4. في الـ checkout، web بينادي \`POST http://payment:8082/pay\` مرة لكل سطر، **مباشرة**، يعني مش عن طريق nginx. وده معناه إن الـ rate limit مابيحميش الـ checkout الداخلي.
5. payment: \`SELECT … FOR UPDATE\` ← يشيك المخزون ← \`UPDATE\` ← \`INSERT\` في نفس الـ transaction.

![checkout](12_visual_library/data_flows/08_checkout_sequence.png)

## الـ pipeline والـ rollback
![pipeline](12_visual_library/workflows/04_cicd_pipeline.png)

![rollback](12_visual_library/workflows/05_rollback_layers.png)

## البنية (AWS، متصممة ومتجرّبة على المحاكي بس)
![aws](12_visual_library/architecture/03_aws_target.png)

![infra](12_visual_library/workflows/06_infra_flow.png)

## مين بيسلّم لمين
![team](12_visual_library/team/11_team_handoffs.png)

${D.guides.find(g => g.id === "cross").md.replace(/^# .*\n/, "")}
` + nav("06"));

/* 07 */
const p = D.playbook;
const sched = sc => { let t = 0; const f = m => Math.floor(m) + ":" + String(Math.round((m % 1) * 60)).padStart(2, "0"); return `### ${sc.name}\n${tbl(["مين", "الشرائح", "بيعمل إيه", "المدة", "بيبدأ عند"], sc.rows.map(r => { const st = t; t += r[3]; return [spk(r[0]), r[1], r[2], f(r[3]), f(st)]; }))}`; };
const F7 = [["show", "اعرض إيه"], ["explain", "اشرح إيه"], ["dont", "ماتقولش"], ["qs", "أسئلة متوقعة"], ["trans", "جملة التسليم"], ["points", "النقاط اللازم تتقال"], ["mem", "طريقة تفتكر بيها"]];
W("07_DEFENSE_PLAYBOOK_30_MIN.md", top("07", "خطة الـ 30 دقيقة", p.intro) + `## المتكلمين
${p.speakers.map(x => `- **${x.n}**: ${x.who}`).join("\n")}

![speaking order](12_visual_library/presentation/13_speaking_order.png)

## الجدول
${sched(p.scheduleA)}
${sched(p.scheduleB)}
## ليه الترتيب ده؟
${p.orderWhy.map((x, i) => `${i + 1}. ${x}`).join("\n")}

## السكريبت جزء جزء
${p.sections.map(x => `### ${x.slide}  ·  ${spk(x.sp)}  ·  ${x.dur}
**الهدف:** ${x.purpose}

**النسخة الكاملة:**
> ${x.say}

**النسخة المختصرة:**
> ${x.short}

${F7.filter(f => x[f[0]] && x[f[0]] !== "—").map(f => `- **${f[1]}:** ${Array.isArray(x[f[0]]) ? x[f[0]].join("، ") : x[f[0]]}`).join("\n")}
`).join("\n")}` + nav("07"));

/* 08 */
W("08_presentation/README.md", `# 08 · العرض (Presentation)\n\n> ${D.deck.intro}\n\n## الملفات\n${D.deck.files.map(f => `- [\`${f[0].replace("08_presentation/", "")}\`](${f[0].replace("08_presentation/", "")}): ${f[1]}`).join("\n")}\n\n## الشرائح\n${tbl(["#", "العنوان", "مين", "Morph", "الرسالة"], D.deck.slides.map(x => [x[0], x[1], spk(x[2]), x[3] || "", x[4]]))}
## البناء من جديد
\`\`\`bash
cd 08_presentation/source
PPTX_SKILL=<pptx skill dir> node build.js stage.pptx
python3 add_morph.py stage.pptx ../Defense_Presentation.pptx 5 6 12 14
\`\`\`
الأسماء في speaker notes: غيّر \`const A = "[Member A] ..."\` وباقي المتغيرات في أول \`build.js\`.
\n---\n[⬅ الفهرس](../README.md) · [index.html#p08](../index.html#p08)\n`);

/* 09 */
const gfile = { head: "00_role_matrix.md", kareem: "01_kareem_cicd_ansible.md", docker: "02_docker.md", k8s: "03_kubernetes.md", a: "04_member_a_app_nginx.md", b: "05_member_b_monitoring_terraform.md", cross: "06_team_cross_understanding.md" };
D.guides.forEach(g => W("09_individual_guides/" + gfile[g.id], g.md + `\n\n---\n[⬅ الأدلة](README.md) · [index.html#p09](../index.html#p09)\n`));
W("09_individual_guides/README.md", `# 09 · دليل كل عضو\n\nكل عضو ليه دليل كامل لدوره، وفي الآخر خريطة الفريق.\n\n${D.guides.map(g => `- [${g.t}](${gfile[g.id]})`).join("\n")}\n\n---\n[⬅ الفهرس](../README.md)\n`);

/* 10 */
const Q = D.questions, byId = Object.fromEntries(Q.items.map(q => [q.id, q]));
const qblock = q => `### ${q.q}\n_${q.m}_  ·  **${spk(q.who)}**  ·  ${q.lvl} ${Q.levels[q.lvl]}  ·  ${q.sec}${q.cross ? "  ·  متقاطع" : ""}\n\n- **بيختبر إيه:** ${q.t}\n- **الإجابة الشفهية:** ${q.a}\n- **التفصيل التقني:** ${q.x}\n- **الدليل:** ${q.ev}\n${q.f && byId[q.f] ? `- **سؤال المتابعة:** ${byId[q.f].q}\n` : ""}- **الفخ:** ${q.trap}\n- **الحد اللي تعترف بيه:** ${q.lim}\n`;
const groups = [["ALL", "أسئلة عامة لكل الفريق"], ...p.speakers.map(x => [x.id, x.n])];
const chains = Q.items.filter(q => q.f && !Q.items.some(o => o.f === q.id)).map(q => { const c = [q]; let n = q; while (n.f && byId[n.f] && !c.includes(byId[n.f])) { n = byId[n.f]; c.push(n); } return c; }).filter(c => c.length > 1);
W("10_QUESTION_BANK.md", top("10", "بنك الأسئلة", Q.intro) + `## مستويات الصعوبة\n${Object.entries(Q.levels).map(([k, v]) => `- **${k}:** ${v}`).join("\n")}\n\n## الجزء 1: الأسئلة بس (جاوب بصوت عالي الأول)\n${groups.map(g => { const L = Q.items.filter(q => q.who === g[0]); return L.length ? `### ${g[1]}\n${L.map((q, i) => `${i + 1}. ${q.q}  _(${q.m})_${q.cross ? " · متقاطع" : ""}`).join("\n")}` : ""; }).join("\n\n")}

## الجزء 2: الأسئلة بالإجابات
${groups.map(g => { const L = Q.items.filter(q => q.who === g[0]); return L.length ? `## ${g[1]}\n\n${L.map(qblock).join("\n")}` : ""; }).join("\n")}

## الجزء 3: مناقشة تجريبية بأسئلة متابعة
كل سلسلة بتبدأ بسؤال، ولو جاوبت كويس اللجنة بتكمّل بالسؤال اللي بعده. جاوب كل سؤال في أقل من دقيقة. (في الصفحة التفاعلية فيه تايمر وتقييم.)

${chains.map((c, i) => `### سلسلة ${i + 1}: ${spk(c[0].who)}\n${c.map((q, j) => `${j + 1}. ${j ? "↳ " : ""}${q.q}`).join("\n")}`).join("\n\n")}
` + nav("10"));

/* 11 */
const r = D.runbook;
W("11_RUNBOOK.md", top("11", "التشغيل والديمو", r.intro) + `## المتطلبات\n${tbl(["", ""], r.req)}\n## التجهيز\n${r.prep.map((x, i) => `${i + 1}. ${x}`).join("\n")}\n\n## الأوامر خطوة بخطوة\n${r.steps.map((x, i) => `### ${i + 1}. ${x.n}\n\`\`\`bash\n${x.cmd}\n\`\`\`\n- **من فين:** ${x.dir}\n- **كل جزء معناه:** ${x.parts}\n- **ليه:** ${x.why}\n- **بيشغّل إيه:** ${x.starts}\n- **النجاح شكله:** ${x.ok}\n\n**الـ output (${x.outL}):**\n\`\`\`text\n${x.out}\n\`\`\`\n- **لو حصلت مشكلة:** ${x.err}\n`).join("\n")}
## ترتيب الديمو\n${tbl(["الوقت", "اعمل", "هتشوف", "قول"], r.demo)}\n## لو حاجة باظت\n${tbl(["العَرَض", "السبب", "تتأكد إزاي", "الحل"], r.trouble)}\n## الخطة البديلة\n${r.backup.map(b => `- **${b[0]}:** ${b[1]}`).join("\n")}\n` + nav("11"));

/* 12 */
W("12_visual_library/README.md", `# 12 · مكتبة الرسومات\n\n> ${D.arch.intro}\n\nكل رسمة موجودة Mermaid (\`.mmd\`، تتعدّل) و SVG و PNG. تتعاد بـ \`mmdc -i file.mmd -o file.svg -b white\`.\n\n${D.arch.diagrams.map(d => `## ${d.t}\n![${d.t}](${d.f}.png)\n\n- **الغرض:** ${d.why}\n- **تقراها إزاي:** ${d.read}\n- **الملفات:** ${d.ev}\n- **المصدر:** [\`${d.f}.mmd\`](${d.f}.mmd) · [SVG](${d.f}.svg)\n`).join("\n")}\n---\n[⬅ الفهرس](../README.md) · [index.html#p12](../index.html#p12)\n`);

/* 13 */
const v = D.revision;
W("13_QUICK_REVISION.md", top("13", "مراجعة سريعة", "آخر 15 دقيقة قبل المناقشة.") + v.cards.map(c => `## ${c[0]}\n${c[1]}\n`).join("\n") + `\n## Checklist\n${v.checklist.map(c => `- [ ] ${c}`).join("\n")}\n` + nav("13"));

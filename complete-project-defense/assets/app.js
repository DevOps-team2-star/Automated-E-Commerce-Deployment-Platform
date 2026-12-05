(function () {
"use strict";
const D = window.D;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* inline markdown: `code`, **bold**, [text](url) */
function md(t) {
  if (t == null) return "";
  const parts = String(t).split("`");
  return parts.map((p, i) => {
    if (i % 2) return "<code>" + esc(p) + "</code>";
    return esc(p).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }).join("");
}
/* block markdown for the guides */
function mdBlock(src) {
  const L = src.replace(/\r/g, "").split("\n"); let h = "", i = 0;
  const isTable = l => /^\s*\|.*\|\s*$/.test(l);
  while (i < L.length) {
    const l = L[i];
    if (/^```/.test(l)) { let b = []; i++; while (i < L.length && !/^```/.test(L[i])) b.push(L[i++]); i++; h += "<pre><code>" + esc(b.join("\n")) + "</code></pre>"; continue; }
    const hm = l.match(/^(#{1,4})\s+(.*)$/);
    if (hm) { const n = Math.min(hm[1].length + 1, 4); h += `<h${n}>${md(hm[2])}</h${n}>`; i++; continue; }
    if (isTable(l)) {
      const rows = []; while (i < L.length && isTable(L[i])) rows.push(L[i++]);
      const cells = r => r.trim().replace(/^\||\|$/g, "").split("|").map(c => c.trim());
      const body = rows.filter(r => !/^\s*\|[\s:|-]+\|\s*$/.test(r));
      h += '<div class="tbl"><table><thead><tr>' + cells(body[0]).map(c => `<th>${md(c)}</th>`).join("") + "</tr></thead><tbody>" +
        body.slice(1).map(r => "<tr>" + cells(r).map(c => `<td>${md(c)}</td>`).join("") + "</tr>").join("") + "</tbody></table></div>";
      continue;
    }
    if (/^\s*[-*]\s+/.test(l)) { let b = []; while (i < L.length && /^\s*[-*]\s+/.test(L[i])) b.push(L[i++].replace(/^\s*[-*]\s+/, "")); h += "<ul>" + b.map(x => `<li>${md(x)}</li>`).join("") + "</ul>"; continue; }
    if (/^\s*\d+[.)]\s+/.test(l)) { let b = []; while (i < L.length && /^\s*\d+[.)]\s+/.test(L[i])) b.push(L[i++].replace(/^\s*\d+[.)]\s+/, "")); h += "<ol>" + b.map(x => `<li>${md(x)}</li>`).join("") + "</ol>"; continue; }
    if (/^>\s?/.test(l)) { let b = []; while (i < L.length && /^>\s?/.test(L[i])) b.push(L[i++].replace(/^>\s?/, "")); h += "<blockquote>" + md(b.join(" ")) + "</blockquote>"; continue; }
    if (/^\s*(---|\*\*\*)\s*$/.test(l)) { h += "<hr>"; i++; continue; }
    if (!l.trim()) { i++; continue; }
    let b = []; while (i < L.length && L[i].trim() && !/^(#{1,4}\s|```|>|\s*[-*]\s|\s*\d+[.)]\s)/.test(L[i]) && !isTable(L[i])) b.push(L[i++]);
    h += "<p>" + md(b.join(" ")) + "</p>";
  }
  return h;
}
const LBL = D.meta.labels;
const chip = k => k ? `<span class="chip st-${k}">${esc(LBL[k] ? shortLbl(k) : k)}</span>` : "";
function shortLbl(k) { return { confirmed: "مؤكَّد", reconstructed: "استنتاج", emulator: "محاكي / فحص ثابت", missing: "مش متنفّذ" }[k] || k; }
const SPK = Object.fromEntries(D.playbook.speakers.map(s => [s.id, s]));
const spkColor = id => (SPK[id] || {}).color || "#8b95a3";
const store = {
  get(k, d) { try { const v = localStorage.getItem("cpd." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("cpd." + k, JSON.stringify(v)); } catch (e) { /* storage blocked: keep in memory only */ } }
};

/* ---------- chapters ---------- */
const CH = [
  ["01", "ابدأ هنا", start],
  ["02", "المشروع من أول يوم", dayzero],
  ["03", "الريبو ملف بملف", repo],
  ["04", "كل تقنية بالتفصيل", tech],
  ["05", "القصة الكاملة", story],
  ["06", "المعمارية والعلاقات (تفاعلي)", lab],
  ["07", "خطة الـ 30 دقيقة", playbook],
  ["08", "العرض (Presentation)", deck],
  ["09", "دليل كل عضو", guides],
  ["10", "بنك الأسئلة والمناقشة التجريبية", questions],
  ["11", "التشغيل والديمو", runbook],
  ["12", "مكتبة الرسومات", library],
  ["13", "مراجعة سريعة", revision]
];

function page(n, title, lead, body) {
  return `<div class="pghead"><div class="num">القسم ${n} من 13</div><h1>${esc(title)}</h1>${lead ? `<p class="lead">${md(lead)}</p>` : ""}</div>${body}`;
}

/* 01 ---------------------------------------------------------------- */
function start() {
  const m = D.meta, s = D.start;
  const layers = [["SHIP", "Git ← Jenkins ← Registry", "#e6261f"], ["RUN", "Nginx ← web/search/payment ← DB", "#0a5cff"], ["OBSERVE", "Prometheus ← Grafana / Alerts", "#c88a00"], ["PROVISION", "Terraform ← Ansible ← AWS", "#00a05a"]];
  return page("01", m.title, s.intro, `
  <div class="hero"><div>
    <h2 class="lat" style="direction:ltr;text-align:right">${esc(m.project)}</h2>
    <div class="layers">${layers.map(l => `<div class="layer" style="background:${l[2]}">${l[0]}<small>${esc(l[1])}</small></div>`).join("")}</div>
  </div><div class="card fill meta">
    <div><b>الفريق:</b> ${esc(m.team)}</div><div class="lat" style="direction:ltr;text-align:right">${m.members.map(esc).join(" · ")}</div>
    <div><b>المدرّب:</b> ${esc(m.instructor)}</div><div><b>المناقشة:</b> ${esc(m.defense)}</div>
    <div class="small"><code>${esc(m.repo)}</code></div>
  </div></div>
  <h2>قواعد القراية</h2><ul>${s.rules.map(r => `<li>${md(r)}</li>`).join("")}</ul>
  <div class="legend4">${Object.keys(LBL).map(k => `<span>${chip(k)} ${esc(LBL[k])}</span>`).join("")}</div>
  <h2 style="margin-top:22px">ابدأ منين؟ مسار لكل واحد</h2>
  <div class="grid">${s.paths.map(p => `<div class="card path"><h3>${md(p.who)}</h3><ol>${p.steps.map(x => `<li>${md(x)}</li>`).join("")}</ol></div>`).join("")}</div>
  <h2 style="margin-top:22px">إزاي تستخدم الحزمة</h2><ul>${s.howto.map(r => `<li>${md(r)}</li>`).join("")}</ul>
  <h2 style="margin-top:22px">الأقسام</h2>
  <div class="grid">${CH.map(c => `<a class="card" style="text-decoration:none;color:inherit" href="#p${c[0]}"><span class="num mute">${c[0]}</span><h3 style="margin:2px 0 0">${esc(c[1])}</h3></a>`).join("")}</div>`);
}

/* 02 ---------------------------------------------------------------- */
function dayzero() {
  const z = D.dayzero;
  const phases = [...new Set(z.timeline.map(t => t.ph))];
  return page("02", "المشروع من أول يوم", z.intro, `
  <h2>1. البداية: إيه اللي كان موجود؟</h2>
  <div class="grid">${z.origin.map(o => `<div class="card"><div class="row" style="margin:0 0 4px">${chip(o.l)}</div><h3>${md(o.k)}</h3><p>${md(o.v)}</p><p class="small mute">الدليل: ${md(o.ev)}</p></div>`).join("")}</div>

  <h2 style="margin-top:26px">2. من المطلوب للتنفيذ: سلسلة القرار</h2>
  <p>كل صف بيقرا من اليمين للشمال: احتياج البيزنس ← المطلوب تقنيًا ← القرار ← فين اتنفّذ. ده بيجاوب على «ليه عملتوا كده؟».</p>
  <div class="chainhead"><span>البيزنس عايز</span><span>يعني تقنيًا</span><span>القرار</span><span>اتنفّذ فين</span></div>
  <div class="chain">${z.chain.map(c => `<div class="chainrow"><div data-h="البيزنس عايز">${md(c.biz)}</div><div data-h="يعني تقنيًا">${md(c.tech)}</div><div data-h="القرار">${md(c.dec)}</div><div data-h="اتنفّذ فين">${md(c.impl)} ${chip(c.l)}</div></div>`).join("")}</div>

  <h2 style="margin-top:26px">3. المكونات: ليه كل واحد موجود، والبديل كان إيه</h2>
  <div class="tbl"><table><thead><tr><th>المكوّن</th><th>ليه موجود</th><th>البديل</th><th>لو ماكانش موجود</th></tr></thead><tbody>
  ${z.components.map(c => `<tr><td class="lat"><b>${esc(c.n)}</b></td><td>${md(c.why)}</td><td>${md(c.alt)}</td><td>${md(c.cons)}</td></tr>`).join("")}</tbody></table></div>

  <h2 style="margin-top:26px">4. ليه المعمارية بالشكل ده؟</h2>
  <ul>${z.archWhy.map(a => `<li>${md(a)}</li>`).join("")}</ul>

  <h2 style="margin-top:26px">5. الفولدرات: ليه اتقسمت كده، وليه بالأسامي دي</h2>
  ${z.folders.map(f => `<div class="fold"><code>${esc(f.f)}</code><div>${md(f.why)}<div class="small mute">الاسم: ${md(f.name)}</div></div></div>`).join("")}
  <h3 style="margin-top:18px">قواعد التسمية</h3><ul>${z.naming.map(a => `<li>${md(a)}</li>`).join("")}</ul>

  <h2 style="margin-top:26px">6. الـ Timeline الحقيقي من Git</h2>
  <p>اضغط على أي نقطة تفتح تفاصيلها. اللون الأزرق مؤكَّد من Git أو PROGRESS، والأصفر استنتاج.</p>
  <div class="phbar">${phases.map(p => `<span>${esc(p)}</span>`).join("")}</div>
  <div class="tl" id="tl">${z.timeline.map((t, i) => `<div class="tli k-${t.k}" data-i="${i}" tabindex="0" role="button" aria-expanded="false"><div><span class="d">${esc(t.d)}</span> · <span class="ph">${esc(t.ph)}</span> ${chip(t.k)}<div><b>${md(t.t)}</b></div><div class="x">${md(t.x)}<div class="small mute">الدليل: ${md(t.ev)}</div></div></div></div>`).join("")}</div>
  <div class="row"><button class="btn" id="tlall">افتح الكل</button></div>

  <h2 style="margin-top:26px">7. إزاي المشروع اتطوّر عن الخطة</h2>
  ${z.evolution.map(e => `<div class="evo"><div class="from">${md(e.plan)}</div><div class="arr">←</div><div><b>${md(e.fin)}</b></div><div class="why">ليه: ${md(e.why)} · الدليل: ${md(e.ev)}</div></div>`).join("")}

  <h2 style="margin-top:26px">8. القرارات الأساسية في سطر</h2>
  <ol>${z.decisions.map(a => `<li>${md(a)}</li>`).join("")}</ol>`);
}
function dayzeroInit() {
  $$("#tl .tli").forEach(el => {
    const t = () => { el.classList.toggle("open"); el.setAttribute("aria-expanded", el.classList.contains("open")); };
    el.onclick = t; el.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); t(); } };
  });
  $("#tlall").onclick = () => { const all = $$("#tl .tli"); const open = all.some(x => !x.classList.contains("open")); all.forEach(x => x.classList.toggle("open", open)); $("#tlall").textContent = open ? "اقفل الكل" : "افتح الكل"; };
}

/* 03 ---------------------------------------------------------------- */
let repoSel = 0;
function repo() {
  return page("03", "الريبو ملف بملف", D.repo.intro || "كل فولدر وملف مهم: بيعمل إيه، وليه موجود، وبيدخله إيه وبيطلع منه إيه، ومين بيستخدمه، وبيشتغل إمتى، ولو اتشال يحصل إيه. الملفات اللي جنبها **{ }** فيها كود حقيقي من الريبو مع شرح سطر بسطر. اضغط على أي سطر متعلّم.", `
  <input class="search" id="rq" type="search" placeholder="دوّر على ملف أو فولدر…" aria-label="بحث في الملفات">
  <div class="repo" style="margin-top:12px"><nav class="rlist" id="rlist" aria-label="الملفات"></nav><div class="rdet" id="rdet" aria-live="polite"></div></div>`);
}
function repoInit() {
  const items = D.repo.items;
  const draw = () => {
    const q = ($("#rq").value || "").toLowerCase();
    $("#rlist").innerHTML = items.map((it, i) => (!q || (it.p + it.what).toLowerCase().includes(q)) ?
      `<button class="${it.t === "dir" ? "dir" : "f"} ${i === repoSel ? "on" : ""}" data-i="${i}">${esc(it.p)} ${it.snip ? '<span class="has">{ }</span>' : ""}</button>` : "").join("");
    $$("#rlist button").forEach(b => b.onclick = () => { repoSel = +b.dataset.i; draw(); detail(); if (innerWidth < 900) $("#rdet").scrollIntoView({ behavior: "smooth" }); });
  };
  const F = [["what", "بيعمل إيه"], ["why", "ليه موجود"], ["inp", "بيدخله إيه"], ["out", "بيطلع منه إيه"], ["uses", "مين بيستخدمه"], ["dep", "بيعتمد على"], ["runs", "بيشتغل إمتى"], ["gone", "لو اتشال"]];
  const detail = () => {
    const it = items[repoSel];
    let h = `<h2>${esc(it.p)}</h2><span class="chip s">${it.t === "dir" ? "فولدر" : "ملف"}</span><dl class="kv" style="margin-top:12px">${F.filter(f => it[f[0]]).map(f => `<dt>${f[1]}</dt><dd>${md(it[f[0]])}</dd>`).join("")}</dl>`;
    const c = it.snip && D.code[it.snip.file];
    if (c) {
      h += `<div class="codev"><div class="hd"><span>${esc(it.snip.file)}</span><span>lines ${c.first}–${c.first + c.lines.length - 1} · real code</span></div>` +
        c.lines.map((l, j) => { const n = c.notes[j]; return `<div class="ln ${n ? "note" : ""}" data-j="${j}"><span>${c.first + j}</span><span>${esc(l) || " "}</span></div>${n ? `<div class="nt" id="nt${j}">${md(n)}</div>` : ""}`; }).join("") + "</div>" +
        `<p class="small mute" style="margin-top:6px">السطور المتعلّمة بالأصفر عليها شرح تحتها. الكود ده بيتقرا من الريبو نفسه وقت بناء الحزمة (<code>tools/build.py</code>).</p>`;
    }
    $("#rdet").innerHTML = h;
    $$("#rdet .ln.note").forEach(r => r.onclick = () => { $$("#rdet .ln.hot").forEach(x => x.classList.remove("hot")); r.classList.add("hot"); });
  };
  $("#rq").oninput = draw; draw(); detail();
}

/* 04 ---------------------------------------------------------------- */
let techSel = null, techCat = "الكل";
function tech() {
  return page("04", "كل تقنية بالتفصيل", D.tech.intro || "كل أداة بنفس القالب: المصطلح ← يعني إيه ← بيعمل إيه ← محتاجينه ليه ← جواه إيه ← علاقته بالباقي ← موجود فين ← مثال ← لو اللجنة سألت. التعريف الرسمي بالإنجليزي زي ما هتسمعه.", `
  <div class="tabs" id="tcats"></div><div class="grid" id="tgrid"></div><div id="tdet"></div>
  <h2 style="margin-top:30px">القاموس (Glossary)</h2>
  <input class="search" id="gq" type="search" placeholder="دوّر على مصطلح…" aria-label="بحث في القاموس">
  <div class="tbl gl"><table><thead><tr><th>Term</th><th>Definition</th><th>بالمصري</th></tr></thead><tbody id="glbody"></tbody></table></div>`);
}
function techInit() {
  const items = D.tech.items, cats = ["الكل", ...new Set(items.map(t => t.cat))];
  const T = [["yaani", "يعني إيه؟"], ["does", "بيعمل إيه؟"], ["why", "محتاجينه ليه؟"], ["inside", "جواه إيه؟"], ["rel", "علاقته بالباقي"], ["where", "موجود فين في مشروعنا؟"], ["ex", "مثال من مشروعنا"], ["impl", "اتنفّذ إزاي عندنا"], ["alts", "البدائل"], ["pros", "المميزات"], ["cons", "العيوب / الحدود"]];
  const drawCats = () => { $("#tcats").innerHTML = cats.map(c => `<button class="${c === techCat ? "on" : ""}" data-c="${esc(c)}">${esc(c)}</button>`).join(""); $$("#tcats button").forEach(b => b.onclick = () => { techCat = b.dataset.c; drawCats(); grid(); }); };
  const grid = () => {
    $("#tgrid").innerHTML = items.filter(t => techCat === "الكل" || t.cat === techCat).map(t => `<button class="card tcard" data-id="${t.id}" style="${t.id === techSel ? "border-color:var(--ink)" : ""}"><div class="cat lat">${esc(t.cat)}</div><div class="nm">${esc(t.n)}</div><div class="small">${md(t.yaani)}</div><div style="margin-top:6px">${chip(t.st)}</div></button>`).join("");
    $$("#tgrid .tcard").forEach(b => b.onclick = () => { techSel = b.dataset.id; grid(); det(); $("#tdet").scrollIntoView({ behavior: "smooth", block: "start" }); });
  };
  const det = () => {
    const t = items.find(x => x.id === techSel); if (!t) { $("#tdet").innerHTML = ""; return; }
    $("#tdet").innerHTML = `<div class="tdet"><div class="row" style="margin:0"><h2 class="lat" style="margin:0">${esc(t.n)}</h2><span class="chip s lat">${esc(t.cat)}</span>${chip(t.st)}</div>
      <h4 style="margin-top:12px;color:var(--mute)">المصطلح · Definition</h4><div class="def">${md(t.def)}</div>
      <div class="tmpl">${T.filter(f => t[f[0]]).map(f => `<div class="${["inside", "rel", "impl"].includes(f[0]) ? "wide" : ""}"><h4>${f[1]}</h4>${md(t[f[0]])}</div>`).join("")}</div>
      <div class="callout warn"><b>لو اللجنة سألت:</b> ${md(t.ask)}</div></div>`;
  };
  const gl = () => { const q = ($("#gq").value || "").toLowerCase(); $("#glbody").innerHTML = D.glossary.filter(g => !q || g.join(" ").toLowerCase().includes(q)).map(g => `<tr><td>${esc(g[0])}</td><td>${md(g[1])}</td><td>${md(g[2])}</td></tr>`).join(""); };
  $("#gq").oninput = gl; drawCats(); grid(); det(); gl();
}

/* 05 ---------------------------------------------------------------- */
let stI = 0;
function story() {
  return page("05", "القصة الكاملة", D.story.intro, `<div class="stepper" id="stp"></div><div id="stbody" aria-live="polite"></div>
  <div class="row"><button class="btn" id="stprev">المرحلة اللي فاتت</button><button class="btn on" id="stnext">المرحلة الجاية</button></div>`);
}
function storyInit() {
  const S = D.story.stages;
  const F = [["before", "كان فيه إيه قبلها؟"], ["need", "إيه اللي كان ناقص؟"], ["dec", "القرار"], ["why", "ليه القرار ده؟"], ["made", "اتعمل إيه؟"], ["files", "الملفات"], ["conn", "بيتربط بإيه؟"], ["res", "النتيجة"], ["ver", "اتأكدنا إزاي؟"], ["ch", "التحدي / الحد"]];
  const draw = () => {
    $("#stp").innerHTML = S.map((s, i) => `<button class="${i === stI ? "on" : i < stI ? "done" : ""}" data-i="${i}" title="${esc(s.t)}" aria-label="${esc(s.t)}">${i + 1}</button>`).join("");
    $$("#stp button").forEach(b => b.onclick = () => { stI = +b.dataset.i; draw(); });
    const s = S[stI];
    $("#stbody").innerHTML = `<h2>${md(s.t)}</h2><div class="story">${F.filter(f => s[f[0]]).map(f => `<div class="card ${["made", "conn"].includes(f[0]) ? "wide" : ""} ${f[0] === "dec" ? "fill" : ""}"><div class="qq">${f[1]}</div>${md(s[f[0]])}</div>`).join("")}</div>`;
    $("#stprev").disabled = stI === 0; $("#stnext").disabled = stI === S.length - 1;
  };
  $("#stprev").onclick = () => { stI = Math.max(0, stI - 1); draw(); };
  $("#stnext").onclick = () => { stI = Math.min(S.length - 1, stI + 1); draw(); };
  draw();
}

/* 06 ---------------------------------------------------------------- */
function lab() {
  return page("06", "المعمارية والعلاقات", "خريطة مترو للمشروع (كل خط طبقة، وكل محطة حاجة موجودة في الكود)، وبعدها نماذج شغالة تقدر تلعب فيها: رحلة الطلب، و Docker، و Kubernetes، وحاسبة الـ HPA، ومحاكي الـ Pipeline، والـ rolling update، و Terraform و Ansible، وجدول «إيه المتنفّذ فعلًا». كل نموذج تحته المصدر في الريبو.", D.labHtml);
}

/* 07 ---------------------------------------------------------------- */
let pbPlan = "A", pbView = "say";
function playbook() {
  const p = D.playbook;
  return page("07", "خطة الـ 30 دقيقة", p.intro, `
  <div class="spk">${p.speakers.map(s => `<span><i style="background:${s.color}"></i>${md(s.n)} <span class="mute small">${esc(s.who)}</span></span>`).join("")}</div>
  <div class="tabs" id="pbplan"><button data-k="A" class="on">${esc(p.scheduleA.name)}</button><button data-k="B">${esc(p.scheduleB.name)}</button></div>
  <div id="obar"></div>
  <h2 style="margin-top:22px">ليه الترتيب ده؟</h2><ol>${p.orderWhy.map(x => `<li>${md(x)}</li>`).join("")}</ol>
  <div class="row" style="margin-top:22px"><h2 style="margin:0">السكريبت جزء جزء</h2>
    <div class="tabs" id="pbview" style="margin:0"><button data-k="say" class="on">النسخة الكاملة</button><button data-k="short">النسخة المختصرة</button></div>
    <button class="btn on" id="pmode">▶ وضع البروفة (تايمر + سكريبت كبير)</button></div>
  <div id="pbsec"></div>
  <div class="prompter" id="prompter" role="dialog" aria-label="وضع البروفة">
    <div class="top"><div><div class="pwho" id="pwho"></div><div id="ptitle" style="font-size:20px;font-weight:700"></div></div><div class="clock" id="pclock">0:00</div></div>
    <div class="bar"><i id="pbarf"></i></div>
    <div class="txt" id="ptxt"></div>
    <div class="row"><button class="btn" id="pprev">الجزء اللي فات</button><button class="btn" id="pplay">⏸ وقف</button><button class="btn" id="pnext">الجزء الجاي</button><button class="btn" id="pshort">مختصر / كامل</button><button class="btn" id="pclose">اقفل (Esc)</button></div>
  </div>`);
}
const toSec = d => { const m = String(d).match(/(\d+):(\d+)/); return m ? +m[1] * 60 + +m[2] : 0; };
const fmt = s => (s < 0 ? "-" : "") + Math.floor(Math.abs(s) / 60) + ":" + String(Math.abs(s) % 60).padStart(2, "0");
function playbookInit() {
  const p = D.playbook;
  const bar = () => {
    const sch = pbPlan === "A" ? p.scheduleA : p.scheduleB, total = 30;
    let acc = 0;
    $("#obar").innerHTML = `<div class="obar">${sch.rows.map(r => { const w = r[3] / total * 100; acc += r[3]; return `<div class="${r[0] === "—" ? "buf" : ""}" style="flex:0 0 ${w}%;${r[0] !== "—" ? "background:" + spkColor(r[0]) : ""}" title="${esc(r[2])}">${esc(r[0] === "KS" ? "Kareem" : r[0])}<small>${esc(r[1])}</small></div>`; }).join("")}</div>
      <div class="oscale"><span>0:00</span><span>7:30</span><span>15:00</span><span>22:30</span><span>30:00</span></div>
      <div class="tbl"><table><thead><tr><th>مين</th><th>الشرائح</th><th>بيعمل إيه</th><th>المدة</th><th>بيبدأ عند</th></tr></thead><tbody>${(() => { let t = 0; return sch.rows.map(r => { const st = t; t += r[3]; return `<tr><td><span class="chip" style="color:${spkColor(r[0])}">${esc(r[0] === "—" ? "—" : (SPK[r[0]] || {}).n || r[0])}</span></td><td class="lat">${esc(r[1])}</td><td>${md(r[2])}</td><td class="num">${fmt(Math.round(r[3] * 60))}</td><td class="num">${fmt(Math.round(st * 60))}</td></tr>`; }).join(""); })()}</tbody></table></div>
      ${pbPlan === "B" ? '<p class="small mute">في الخطة B مفيش احتياطي جوه الـ 30 دقيقة: كل جزء بياخد وقت أطول وبيعرض حاجة لايف، والأسئلة بعدها.</p>' : ""}`;
  };
  const F = [["show", "اعرض إيه"], ["explain", "اشرح إيه"], ["dont", "ماتقولش"], ["qs", "أسئلة متوقعة"], ["trans", "جملة التسليم"], ["points", "النقاط اللازم تتقال"], ["mem", "طريقة تفتكر بيها"]];
  const secs = () => {
    $("#pbsec").innerHTML = p.sections.map((s, i) => `<details class="acc" ${i === 0 ? "open" : ""}><summary><span class="chip" style="color:${spkColor(s.sp)}">${esc((SPK[s.sp] || {}).n || s.sp)}</span> ${md(s.slide)} <span class="num mute">${esc(s.dur)}</span></summary><div class="body">
      <p><b>الهدف:</b> ${md(s.purpose)}</p><div class="say">${md(pbView === "say" ? s.say : s.short)}</div>
      <div class="ptabs">${F.filter(f => s[f[0]] && s[f[0]] !== "—").map(f => `<div><h4>${f[1]}</h4>${Array.isArray(s[f[0]]) ? "<ul>" + s[f[0]].map(x => `<li>${md(x)}</li>`).join("") + "</ul>" : md(s[f[0]])}</div>`).join("")}</div>
      <div class="row"><button class="btn" data-pi="${i}">▶ بروفة الجزء ده</button></div></div></details>`).join("");
    $$("#pbsec [data-pi]").forEach(b => b.onclick = () => openP(+b.dataset.pi));
  };
  $$("#pbplan button").forEach(b => b.onclick = () => { pbPlan = b.dataset.k; $$("#pbplan button").forEach(x => x.classList.toggle("on", x === b)); bar(); });
  $$("#pbview button").forEach(b => b.onclick = () => { pbView = b.dataset.k; $$("#pbview button").forEach(x => x.classList.toggle("on", x === b)); secs(); });
  /* rehearsal mode */
  let pi = 0, left = 0, full = 0, run = true, tick = null, shortV = false;
  const show = () => {
    const s = p.sections[pi]; full = toSec(s.dur); left = full;
    $("#pwho").textContent = (SPK[s.sp] || {}).n + " · " + (SPK[s.sp] || {}).who;
    $("#pwho").style.color = spkColor(s.sp);
    $("#ptitle").innerHTML = md(s.slide) + ` <span class="pwho">(${pi + 1}/${p.sections.length})</span>`;
    $("#ptxt").innerHTML = md(shortV ? s.short : s.say) + (s.trans && s.trans !== "—" ? `<p style="margin-top:18px;color:#ffb400">↪ ${md(s.trans)}</p>` : "");
    $("#ptxt").scrollTop = 0; paint();
  };
  const paint = () => { $("#pclock").textContent = fmt(left); $("#pclock").classList.toggle("over", left < 0); $("#pbarf").style.width = Math.min(100, (full - left) / full * 100) + "%"; };
  const openP = i => { pi = i; run = true; $("#pplay").textContent = "⏸ وقف"; $("#prompter").classList.add("on"); show(); clearInterval(tick); tick = setInterval(() => { if (run) { left--; paint(); } }, 1000); $("#pclose").focus(); };
  const closeP = () => { $("#prompter").classList.remove("on"); clearInterval(tick); };
  $("#pmode").onclick = () => openP(0);
  $("#pclose").onclick = closeP;
  $("#pnext").onclick = () => { if (pi < p.sections.length - 1) { pi++; show(); } };
  $("#pprev").onclick = () => { if (pi > 0) { pi--; show(); } };
  $("#pplay").onclick = () => { run = !run; $("#pplay").textContent = run ? "⏸ وقف" : "▶ كمّل"; };
  $("#pshort").onclick = () => { shortV = !shortV; const keep = left; show(); left = keep; paint(); };
  document.addEventListener("keydown", e => { if (!$("#prompter").classList.contains("on")) return; if (e.key === "Escape") closeP(); if (e.key === "ArrowLeft") $("#pnext").click(); if (e.key === "ArrowRight") $("#pprev").click(); if (e.key === " " && e.target === document.body) { e.preventDefault(); $("#pplay").click(); } });
  bar(); secs();
}

/* 08 ---------------------------------------------------------------- */
function deck() {
  const d = D.deck;
  return page("08", "العرض (Presentation)", d.intro, `
  <div class="grid">${d.files.map(f => `<div class="card"><a href="${esc(f[0])}" download><code>${esc(f[0].split("/").pop())}</code></a><p class="small" style="margin:6px 0 0">${md(f[1])}</p></div>`).join("")}</div>
  <h2 style="margin-top:24px">الشرائح بالترتيب ومين بيقولها</h2>
  <div class="slides">${d.slides.map(s => `<div class="sl" style="border-top-color:${spkColor(s[2])}"><div class="n">${s[0]} · ${esc((SPK[s[2]] || {}).n || s[2])} ${s[3] ? `<span class="m">· ${esc(s[3])}</span>` : ""}</div><b class="lat" style="display:block;direction:ltr;text-align:right">${esc(s[1])}</b><div class="small">${md(s[4])}</div></div>`).join("")}</div>
  <div class="callout warn" style="margin-top:18px"><b>قبل المناقشة:</b> افتحوا الـ pptx على جهاز العرض واتأكدوا إن Morph شغال (4←5، و 5←6، و 11←12، و 13←14). وغيّروا <code>[Member A]</code> و <code>[Docker member]</code> وباقي الأسماء في notes لو حابين، من <code>source/build.js</code> (السطر اللي فيه <code>const A =</code>) وبعدين ابنوه تاني.</div>`);
}

/* 09 ---------------------------------------------------------------- */
let gSel = "kareem";
function guides() {
  return page("09", "دليل كل عضو", "كل عضو ليه دليل كامل لدوره، فيه: يعني إيه الموضوع، وفين في الريبو، وبيشتغل إزاي، والكود المهم، وإزاي تعرضه، والأسئلة والفخاخ، والحد اللي لازم تعترف بيه. وفي الآخر خريطة الفريق: كل واحد لازم يفهم شغل التاني بالقدر اللي يخليه يجاوب لو اتسأل.", `
  <div class="tabs" id="gtabs">${D.guides.map(g => `<button data-id="${g.id}" class="${g.id === gSel ? "on" : ""}">${esc(g.t)}</button>`).join("")}</div>
  <article class="md" id="gbody"></article>`);
}
function guidesInit() {
  const draw = () => { $("#gbody").innerHTML = mdBlock(D.guides.find(g => g.id === gSel).md); $$("#gtabs button").forEach(b => b.classList.toggle("on", b.dataset.id === gSel)); };
  $$("#gtabs button").forEach(b => b.onclick = () => { gSel = b.dataset.id; draw(); });
  draw();
}

/* 10 ---------------------------------------------------------------- */
let qWho = "all", qLvl = "all", qCross = false, qMode = "list";
function questions() {
  const Q = D.questions;
  return page("10", "بنك الأسئلة والمناقشة التجريبية", Q.intro, `
  <div class="tabs" id="qmode"><button data-k="list" class="on">كل الأسئلة</button><button data-k="flash">Flashcards</button><button data-k="mock">مناقشة تجريبية (Mock)</button><button data-k="print">الأسئلة بس (للطباعة)</button></div>
  <div class="row" id="qfilt">
    <select class="sel" id="qwho" aria-label="العضو"><option value="all">كل الأعضاء</option>${D.playbook.speakers.map(s => `<option value="${s.id}">${esc(s.n)}</option>`).join("")}<option value="ALL">أسئلة عامة لكل الفريق</option></select>
    <select class="sel" id="qlvl" aria-label="المستوى"><option value="all">كل المستويات</option>${Object.entries(Q.levels).map(([k, v]) => `<option value="${k}">${k} · ${esc(v)}</option>`).join("")}</select>
    <label class="row" style="margin:0"><input type="checkbox" id="qcross"> الأسئلة المتقاطعة بس</label>
    <input class="search" id="qq" type="search" placeholder="دوّر…" aria-label="بحث في الأسئلة" style="max-width:260px">
    <span class="mute small" id="qcount"></span>
  </div>
  <div id="qbody"></div>`);
}
function questionsInit() {
  const Q = D.questions.items, LV = D.questions.levels;
  const byId = Object.fromEntries(Q.map(q => [q.id, q]));
  const filt = () => { const s = ($("#qq").value || "").toLowerCase(); return Q.filter(q => (qWho === "all" || q.who === qWho) && (qLvl === "all" || String(q.lvl) === qLvl) && (!qCross || q.cross) && (!s || JSON.stringify(q).toLowerCase().includes(s))); };
  const whoName = id => id === "ALL" ? "كل الفريق" : (SPK[id] || {}).n || id;
  const ansHtml = q => `<div class="ans"><div class="oral"><b>الإجابة الشفهية:</b> ${md(q.a)}</div>
     <dl class="kv" style="margin-top:10px"><dt>بيختبر إيه</dt><dd>${md(q.t)}</dd><dt>التفصيل التقني</dt><dd>${md(q.x)}</dd><dt>الدليل في الريبو</dt><dd>${md(q.ev)}</dd>
     ${q.f && byId[q.f] ? `<dt>سؤال المتابعة</dt><dd class="lat" style="direction:ltr;text-align:right">${esc(byId[q.f].q)}</dd>` : ""}<dt>الفخ</dt><dd>${md(q.trap)}</dd><dt>الحد اللي تعترف بيه</dt><dd>${md(q.lim)}</dd></dl></div>`;
  const card = q => `<div class="qcard" data-id="${q.id}"><div class="tags"><span class="chip" style="color:${spkColor(q.who)}">${esc(whoName(q.who))}</span><span class="chip lv${q.lvl}">${q.lvl} · ${esc(LV[q.lvl])}</span><span class="chip s">${esc(q.sec)}</span>${q.cross ? '<span class="chip e">متقاطع</span>' : ""}</div>
     <div class="en">${esc(q.q)}</div><div class="ar">${md(q.m)}</div><div class="row" style="margin:8px 0 0"><button class="btn tog">اعرض الإجابة</button></div>${ansHtml(q)}</div>`;
  let fi = 0, fside = 0;
  /* mock defense */
  let mk = null;
  const draw = () => {
    const L = filt(); $("#qcount").textContent = L.length + " سؤال";
    $("#qfilt").style.display = qMode === "mock" ? "none" : "flex";
    if (qMode === "list") {
      $("#qbody").innerHTML = L.map(card).join("") || "<p>مفيش أسئلة بالفلتر ده.</p>";
      $$("#qbody .tog").forEach(b => b.onclick = () => { const c = b.closest(".qcard"); c.classList.toggle("open"); b.textContent = c.classList.contains("open") ? "اخفي الإجابة" : "اعرض الإجابة"; });
    } else if (qMode === "print") {
      $("#qbody").innerHTML = `<p class="mute">جاوب بصوت عالي من غير ما تبص على الإجابات، وبعدين ارجع لـ «كل الأسئلة».</p><ol>${L.map(q => `<li style="margin:8px 0"><span class="lat" style="direction:ltr;unicode-bidi:isolate">${esc(q.q)}</span> <span class="chip s">${esc(whoName(q.who))}</span><div class="small mute">${md(q.m)}</div></li>`).join("")}</ol>`;
    } else if (qMode === "flash") {
      if (!L.length) { $("#qbody").innerHTML = "<p>مفيش أسئلة.</p>"; return; }
      fi = Math.min(fi, L.length - 1); const q = L[fi];
      $("#qbody").innerHTML = `<div class="flash" id="fcard" tabindex="0" role="button" aria-label="اقلب الكارت">${fside ? `<div style="text-align:start">${md(q.a)}<p class="small mute" style="margin-top:8px">الدليل: ${md(q.ev)} · الحد: ${md(q.lim)}</p></div>` : `<div class="en">${esc(q.q)}</div><div class="mute">${md(q.m)}</div><div class="small mute">اضغط عشان تقلب</div>`}</div>
        <div class="row" style="justify-content:center"><button class="btn" id="fp">اللي فات</button><span class="num">${fi + 1} / ${L.length}</span><button class="btn" id="fs">لخبط الترتيب</button><button class="btn on" id="fn">الجاي</button></div>`;
      const flip = () => { fside = 1 - fside; draw(); };
      $("#fcard").onclick = flip; $("#fcard").onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } };
      $("#fn").onclick = () => { fi = (fi + 1) % L.length; fside = 0; draw(); };
      $("#fp").onclick = () => { fi = (fi - 1 + L.length) % L.length; fside = 0; draw(); };
      $("#fs").onclick = () => { fi = Math.floor(Math.random() * L.length); fside = 0; draw(); };
    } else mock();
  };
  const mock = () => {
    if (!mk) {
      $("#qbody").innerHTML = `<div class="mock"><p>المناقشة التجريبية: اختار العضو، والبرنامج هيسألك سؤال ويدّيك <b>60 ثانية</b> تجاوب بصوت عالي، وبعدين يوريك الإجابة النموذجية وتقيّم نفسك، وبعدها يسألك <b>سؤال المتابعة</b> زي ما اللجنة بتعمل بالظبط.</p>
        <div class="row"><select class="sel" id="mwho">${D.playbook.speakers.map(s => `<option value="${s.id}">${esc(s.n)}</option>`).join("")}<option value="any">أي حد (عشوائي)</option></select>
        <select class="sel" id="mlen"><option value="5">5 أسئلة</option><option value="8">8 أسئلة</option><option value="12">12 سؤال</option></select><button class="btn on" id="mgo">ابدأ</button></div></div>`;
      $("#mgo").onclick = () => {
        const w = $("#mwho").value, n = +$("#mlen").value;
        const pool = Q.filter(q => w === "any" || q.who === w || q.who === "ALL" || (q.cross && q.who !== w && Math.random() < .35));
        const roots = pool.filter(q => !Q.some(o => o.f === q.id)).sort(() => Math.random() - .5);
        mk = { w, n, list: [], i: 0, show: false, left: 60, score: [], t: null, roots, pool };
        mk.list.push(roots[0] || pool[0]); mockStep();
      };
      return;
    }
    mockStep();
  };
  const nextQ = () => {
    const cur = mk.list[mk.i];
    if (cur.f && byId[cur.f] && !mk.list.includes(byId[cur.f])) return byId[cur.f];
    const r = mk.roots.find(q => !mk.list.includes(q)) || mk.pool.find(q => !mk.list.includes(q));
    return r;
  };
  const mockStep = () => {
    clearInterval(mk.t);
    if (mk.i >= mk.n || !mk.list[mk.i]) {
      const ok = mk.score.filter(x => x === 2).length, mid = mk.score.filter(x => x === 1).length;
      $("#qbody").innerHTML = `<div class="mock"><h2>النتيجة</h2><p class="num" style="font-size:28px;font-weight:800">${ok} كويس · ${mid} نص نص · ${mk.score.length - ok - mid} محتاج مراجعة</p>
        <ol>${mk.list.slice(0, mk.score.length).map((q, i) => `<li><span class="lat" style="direction:ltr;unicode-bidi:isolate">${esc(q.q)}</span> ${["<span class='chip' style='color:var(--red)'>راجع</span>", "<span class='chip e'>نص نص</span>", "<span class='chip v'>كويس</span>"][mk.score[i]]}</li>`).join("")}</ol>
        <div class="row"><button class="btn on" id="magain">جولة جديدة</button></div></div>`;
      $("#magain").onclick = () => { mk = null; mock(); };
      return;
    }
    const q = mk.list[mk.i], follow = mk.i > 0 && mk.list[mk.i - 1].f === q.id;
    $("#qbody").innerHTML = `<div class="mock"><div class="row" style="justify-content:space-between"><span class="mute">سؤال ${mk.i + 1} من ${mk.n} ${follow ? '<span class="chip e">سؤال متابعة</span>' : ""}</span><div class="clock" id="mclock">1:00</div></div>
      <div class="qcard ${mk.show ? "open" : ""}"><div class="tags"><span class="chip" style="color:${spkColor(q.who)}">${esc(whoName(q.who))}</span><span class="chip lv${q.lvl}">${esc(LV[q.lvl])}</span></div>
      <div class="en">${esc(q.q)}</div><div class="ar">${md(q.m)}</div>${ansHtml(q)}</div>
      <div class="row">${mk.show ? `<span>قيّم إجابتك:</span><div class="rate"><button class="btn" data-r="2">كويس</button><button class="btn" data-r="1">نص نص</button><button class="btn" data-r="0">محتاج مراجعة</button></div>` : '<button class="btn on" id="mshow">خلصت، وريني الإجابة</button>'}<button class="btn" id="mstop">إنهاء</button></div></div>`;
    $("#mstop").onclick = () => { mk.n = mk.score.length; mk.i = mk.n; mockStep(); };
    if (!mk.show) {
      mk.left = 60; const c = $("#mclock");
      mk.t = setInterval(() => { mk.left--; if (!c.isConnected) { clearInterval(mk.t); return; } c.textContent = fmt(mk.left); c.classList.toggle("over", mk.left < 0); }, 1000);
      $("#mshow").onclick = () => { mk.show = true; mockStep(); };
    } else {
      $("#mclock").textContent = "—";
      $$("[data-r]").forEach(b => b.onclick = () => { mk.score.push(+b.dataset.r); const n = nextQ(); mk.show = false; mk.i++; if (n && mk.i < mk.n) mk.list.push(n); mockStep(); });
    }
  };
  $$("#qmode button").forEach(b => b.onclick = () => { qMode = b.dataset.k; $$("#qmode button").forEach(x => x.classList.toggle("on", x === b)); if (qMode !== "mock" && mk) { clearInterval(mk.t); } draw(); });
  $("#qwho").onchange = e => { qWho = e.target.value; fi = 0; draw(); };
  $("#qlvl").onchange = e => { qLvl = e.target.value; fi = 0; draw(); };
  $("#qcross").onchange = e => { qCross = e.target.checked; fi = 0; draw(); };
  $("#qq").oninput = () => { fi = 0; draw(); };
  draw();
}

/* 11 ---------------------------------------------------------------- */
function runbook() {
  const r = D.runbook;
  return page("11", "التشغيل والديمو", r.intro, `
  <h2>المتطلبات</h2><div class="tbl"><table><tbody>${r.req.map(x => `<tr><th style="width:9em">${esc(x[0])}</th><td>${md(x[1])}</td></tr>`).join("")}</tbody></table></div>
  <h2>التجهيز</h2><ol>${r.prep.map(x => `<li>${md(x)}</li>`).join("")}</ol>
  <h2 style="margin-top:22px">الأوامر خطوة بخطوة</h2>
  ${r.steps.map((s, i) => `<details class="acc" ${i === 0 ? "open" : ""}><summary><span class="num mute">${i + 1}</span> ${esc(s.n)}</summary><div class="body">
    <div class="cmd"><pre class="code"><code>${esc(s.cmd)}</code></pre><button class="copy" data-c="${i}">Copy</button></div>
    <dl class="kv"><dt>من فين</dt><dd>${md(s.dir)}</dd><dt>كل جزء معناه</dt><dd>${md(s.parts)}</dd><dt>ليه</dt><dd>${md(s.why)}</dd><dt>بيشغّل إيه</dt><dd>${md(s.starts)}</dd><dt>النجاح شكله</dt><dd>${md(s.ok)}</dd></dl>
    <div class="olab ${/توضيحي/.test(s.outL) ? "e" : "v"}" style="margin-top:10px">الـ output · ${esc(s.outL)}</div><pre class="code outp"><code>${esc(s.out)}</code></pre>
    <div class="callout red"><b>لو حصلت مشكلة:</b> ${md(s.err)}</div></div></details>`).join("")}
  <h2 style="margin-top:22px">ترتيب الديمو (5 دقايق)</h2>
  <div class="demo">${r.demo.map(d => `<div><span class="t">${esc(d[0])}</span><span>${md(d[1])}</span><span class="mute">${md(d[2])}</span><span>${md(d[3])}</span></div>`).join("")}</div>
  <h2 style="margin-top:22px">لو حاجة باظت</h2>
  <div class="tbl"><table><thead><tr><th>العَرَض</th><th>السبب</th><th>تتأكد إزاي</th><th>الحل</th></tr></thead><tbody>${r.trouble.map(t => `<tr>${t.map(c => `<td>${md(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
  <h2 style="margin-top:22px">الخطة البديلة</h2>
  <div class="grid">${r.backup.map(b => `<div class="card"><h3>${esc(b[0])}</h3><p style="margin:0">${md(b[1])}</p></div>`).join("")}</div>`);
}
function runbookInit() {
  $$("#p11 .copy").forEach(b => b.onclick = () => {
    const t = D.runbook.steps[+b.dataset.c].cmd;
    const done = () => { b.textContent = "Copied"; setTimeout(() => b.textContent = "Copy", 1400); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, () => { b.textContent = "Select + Ctrl+C"; });
    else b.textContent = "Select + Ctrl+C";
  });
}

/* 12 ---------------------------------------------------------------- */
function library() {
  const a = D.arch;
  return page("12", "مكتبة الرسومات", a.intro, `
  <div class="grid">${a.diagrams.map((d, i) => `<div class="card"><button class="dg" data-i="${i}" style="border:0;background:none;padding:0;width:100%" aria-label="كبّر: ${esc(d.t)}"><img src="12_visual_library/${esc(d.f)}.svg" alt="${esc(d.t)}" loading="lazy"></button>
    <h3 style="margin-top:8px">${esc(d.t)}</h3><p class="small" style="margin:0 0 4px"><b>الغرض:</b> ${md(d.why)}</p><p class="small" style="margin:0 0 4px"><b>تقراها إزاي:</b> ${md(d.read)}</p><p class="small mute" style="margin:0">الملفات: ${md(d.ev)}</p>
    <p class="small" style="margin:6px 0 0"><a href="12_visual_library/${esc(d.f)}.png" download>PNG</a> · <a href="12_visual_library/${esc(d.f)}.svg" download>SVG</a> · <a href="12_visual_library/${esc(d.f)}.mmd" download>Mermaid</a></p></div>`).join("")}</div>
  <p class="small mute" style="margin-top:14px">الرسومات التفاعلية (خريطة المترو، ورحلة الطلب، والمحاكيات) في قسم 06. والـ timeline في قسم 02، وشريط ترتيب الكلام في قسم 07.</p>
  <div class="lightbox" id="lbox" role="dialog" aria-label="الرسمة مكبّرة"><img id="limg" alt=""></div>`);
}
function libraryInit() {
  $$("#p12 .dg").forEach(b => b.onclick = () => { const d = D.arch.diagrams[+b.dataset.i]; $("#limg").src = "12_visual_library/" + d.f + ".svg"; $("#limg").alt = d.t; $("#lbox").classList.add("on"); });
  $("#lbox").onclick = () => $("#lbox").classList.remove("on");
  document.addEventListener("keydown", e => { if (e.key === "Escape") $("#lbox").classList.remove("on"); });
}

/* 13 ---------------------------------------------------------------- */
function revision() {
  const r = D.revision;
  return page("13", "مراجعة سريعة", "آخر 15 دقيقة قبل المناقشة. اضغط على أي كارت عشان تقلبه. والـ checklist بيتحفظ على الجهاز ده.", `
  <div class="grid">${r.cards.map((c, i) => `<div class="flip" data-i="${i}" tabindex="0" role="button" aria-label="${esc(c[0])}"><div class="in"><div class="f">${esc(c[0])}</div><div class="b"><div>${md(c[1])}</div></div></div></div>`).join("")}</div>
  <h2 style="margin-top:26px">Checklist قبل المناقشة</h2><div class="prog"><i id="cprog"></i></div>
  <div class="check" id="clist">${r.checklist.map((c, i) => `<label><input type="checkbox" data-i="${i}"> ${md(c)}</label>`).join("")}</div>
  <div class="row"><button class="btn" id="creset">امسح العلامات</button></div>`);
}
function revisionInit() {
  $$("#p13 .flip").forEach(f => { const t = () => f.classList.toggle("on"); f.onclick = t; f.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); t(); } }; });
  let st = store.get("check", {});
  const paint = () => { const all = $$("#clist input"); all.forEach(x => x.checked = !!st[x.dataset.i]); $("#cprog").style.width = (all.filter(x => x.checked).length / all.length * 100) + "%"; };
  $$("#clist input").forEach(x => x.onchange = () => { st[x.dataset.i] = x.checked; store.set("check", st); paint(); });
  $("#creset").onclick = () => { st = {}; store.set("check", st); paint(); };
  paint();
}

/* ---------- shell ---------- */
const INIT = { "02": dayzeroInit, "03": repoInit, "04": techInit, "05": storyInit, "06": () => window.initLab && window.initLab(), "07": playbookInit, "09": guidesInit, "10": questionsInit, "11": runbookInit, "12": libraryInit, "13": revisionInit };
function build() {
  $("#toc").innerHTML = CH.map(c => `<li><a href="#p${c[0]}" data-n="${c[0]}"><span class="n">${c[0]}</span><span>${esc(c[1])}</span></a></li>`).join("");
  $("#msel").innerHTML = CH.map(c => `<option value="${c[0]}">${c[0]} · ${esc(c[1])}</option>`).join("");
  $("#pages").innerHTML = CH.map((c, i) => `<section class="page" id="p${c[0]}" aria-labelledby="h${c[0]}">${c[2]()}
    <nav class="pager">${i > 0 ? `<a class="btn" href="#p${CH[i - 1][0]}">→ ${esc(CH[i - 1][1])}</a>` : "<span></span>"}${i < CH.length - 1 ? `<a class="btn on" href="#p${CH[i + 1][0]}">${esc(CH[i + 1][1])} ←</a>` : "<span></span>"}</nav></section>`).join("");
  $$(".pager a").forEach(a => a.style.textDecoration = "none");
  for (const k in INIT) { try { INIT[k](); } catch (e) { console.error("init " + k, e); } }
}
function route() {
  const m = location.hash.match(/^#p(\d\d)/); const n = m && CH.some(c => c[0] === m[1]) ? m[1] : "01";
  $$(".page").forEach(p => p.classList.toggle("on", p.id === "p" + n));
  $$("#toc a").forEach(a => a.classList.toggle("on", a.dataset.n === n));
  $("#msel").value = n;
  document.title = CH.find(c => c[0] === n)[1] + " · " + D.meta.title;
  window.scrollTo(0, 0);
  store.set("last", n);
}
function theme() {
  const t = store.get("theme", "");
  if (t) document.documentElement.dataset.theme = t;
  const tg = () => { const cur = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); const nx = cur === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = nx; store.set("theme", nx); };
  $$(".thm").forEach(b => b.onclick = tg);
}
build(); theme();
$("#msel").onchange = e => { location.hash = "#p" + e.target.value; };
addEventListener("hashchange", route);
if (!location.hash) { const last = store.get("last", "01"); history.replaceState(null, "", "#p" + last); }
route();
})();

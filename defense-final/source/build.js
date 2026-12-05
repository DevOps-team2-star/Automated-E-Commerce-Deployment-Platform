// Builds ECommerce_Automation_Defense_Final_AR.pptx (16:9, editable, speaker notes in Arabic).
//   PPTX_SKILL=<pptx skill dir> node build.js out.pptx
// Morph transitions are added afterwards by add_morph.py: objects named "!!x" on consecutive slides morph.
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(path.join(process.env.PPTX_SKILL, "scripts/apply_theme.js"));
const { SPEAKERS, TEAM, SLIDES, APPENDIX } = require("./content");

const THEME = {
  name: "Team 2 Shop",
  headFontFace: "Arial",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "0E1726", lt1: "F7F8FA", dk2: "4A5568", lt2: "E8ECF2",
    accent1: "0F9D8A", accent2: "F5A623", accent3: "C2410C", accent4: "16243A",
    accent5: "C9D2DE", accent6: "AEBBD0", hlink: "0F9D8A", folHlink: "4A5568",
  },
};
const HEX = THEME.colors;
const OUT = process.argv[2] || "deck.pptx";
const ASSETS = path.join(__dirname, "..", "assets");
const img = (f) => "image/png;base64," + fs.readFileSync(path.join(ASSETS, f)).toString("base64");

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.title = "Automated E-Commerce Deployment Platform: Defense (AR)";
pres.author = "DEPI DevOps Team 2";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const AR = "Arial";
const MONO = "Consolas";

// ------------------------------------------------------------------ layouts
function layout(name, dark, tag) {
  const objects = [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.55, w: 12.13, h: 0.8, fontSize: 28, bold: true,
      color: dark ? C.background1 : C.text1, valign: "middle", align: "right", margin: 0, rtlMode: true }, text: "" } },
    { text: { text: "DEPI · DevOps Track · Team 2", options: { x: 0.6, y: 7.02, w: 5, h: 0.28, fontSize: 10,
      color: dark ? C.accent6 : C.text2, margin: 0 } } },
  ];
  if (tag) objects.push({ text: { text: tag, options: { x: 5.2, y: 7.02, w: 3, h: 0.28, fontSize: 10, bold: true,
    color: C.accent2, align: "center", margin: 0 } } });
  pres.defineSlideMaster({ title: name, background: { color: dark ? HEX.dk1 : HEX.lt1 }, objects,
    slideNumber: { x: 12.23, y: 7.02, w: 0.5, h: 0.28, fontSize: 10, color: dark ? "AEBBD0" : "4A5568", align: "right" } });
}
layout("DARK", true);
layout("LIGHT", false);
layout("APPX", false, "APPENDIX · Q&A");
pres.defineSlideMaster({ title: "COVER", background: { color: HEX.dk1 }, objects: [] });

// ------------------------------------------------------------------ helpers
const content = Object.fromEntries([...SLIDES, ...APPENDIX].map((x) => [x.key, x]));
let section = "";
function slide(master, sec) {
  if (sec !== section) { pres.addSection({ title: sec }); section = sec; }
  return pres.addSlide({ masterName: master, sectionTitle: sec });
}
function eyebrow(s, text) {
  s.addText(text.toUpperCase(), { x: 6.73, y: 0.22, w: 6, h: 0.3, fontSize: 12, bold: true, charSpacing: 3,
    color: C.accent1, align: "right", margin: 0, isTextBox: true, objectName: "eyebrow" });
}
function title(s, key) { s.addText(content[key].title, { placeholder: "title", rtlMode: true, lang: "ar-EG", fontFace: AR }); }
// Arabic paragraph (right aligned, RTL)
function ar(s, text, x, y, w, h, o = {}) {
  s.addText(text, { x, y, w, h, fontFace: AR, fontSize: o.fs || 14, color: o.color || C.text1, bold: !!o.bold,
    align: o.align || "right", valign: o.valign || "top", rtlMode: true, lang: "ar-EG", margin: 0, isTextBox: true,
    paraSpaceAfter: o.psa || 0, objectName: o.name });
}
function label(s, text, x, y, w, h, o = {}) {
  s.addText(text, { x, y, w, h, fontSize: o.fs || 12, color: o.color || C.text2, align: o.align || "center",
    valign: o.valign || "middle", margin: 0, isTextBox: true, italic: !!o.italic, bold: !!o.bold,
    fontFace: o.mono ? MONO : undefined, objectName: o.name });
}
function box(s, name, x, y, w, h, head, sub, o = {}) {
  const dark = !!o.dark;
  const runs = [{ text: head, options: { bold: true, fontSize: o.hs || 15, color: o.headColor || (dark ? C.background1 : C.text1),
    breakLine: !!sub, fontFace: o.headMono ? MONO : undefined } }];
  if (sub) runs.push({ text: sub, options: { fontSize: o.ss || 11, color: o.subColor || (dark ? C.accent6 : C.text2) } });
  s.addText(runs, { shape: pres.shapes.ROUNDED_RECTANGLE, x, y, w, h, rectRadius: 0.07,
    fill: { color: o.fill || (dark ? C.accent4 : C.background1) }, line: { color: o.line || (dark ? C.accent1 : C.text1), width: o.lw || 1.25 },
    align: "center", valign: "middle", margin: 3, objectName: name ? "!!" + name : undefined });
}
function arrow(s, x1, y1, x2, y2, o = {}) {
  s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001, h: Math.abs(y2 - y1) || 0.001,
    flipH: x2 < x1, flipV: y2 < y1,
    line: { color: o.color || C.accent1, width: o.w || 1.5, endArrowType: o.noHead ? undefined : "triangle", dashType: o.dash ? "dash" : "solid" },
    objectName: o.name ? "!!" + o.name : undefined });
}
function rect(s, x, y, w, h, fill, o = {}) {
  s.addShape(o.round ? pres.shapes.ROUNDED_RECTANGLE : pres.shapes.RECTANGLE, { x, y, w, h, rectRadius: o.round ? 0.08 : undefined,
    fill: { color: fill, transparency: o.tr || 0 }, line: o.line ? { color: o.line, width: o.lw || 1, dashType: o.dash ? "dash" : "solid" } : { type: "none" },
    objectName: o.name ? "!!" + o.name : undefined });
}
function code(s, lines, x, y, w, h, o = {}) {
  rect(s, x, y, w, h, HEX.dk1, { round: true, line: "2A3B57" });
  if (o.caption) label(s, o.caption, x + 0.2, y + 0.1, w - 0.4, 0.28, { fs: 10, color: "AEBBD0", align: "left", mono: true });
  const runs = lines.map((l, i) => {
    const hl = Array.isArray(l);
    const t = hl ? l[0] : l;
    const isComment = /^\s*#/.test(t) || /^\s*\/\//.test(t);
    return { text: t || " ", options: { fontFace: MONO, fontSize: o.fs || 11, color: hl ? HEX.accent2 : isComment ? "7C8BA3" : "E6EAF0",
      bold: hl, breakLine: i < lines.length - 1 } };
  });
  s.addText(runs, { x: x + 0.2, y: y + (o.caption ? 0.42 : 0.15), w: w - 0.4, h: h - (o.caption ? 0.55 : 0.3), valign: "top",
    margin: 0, isTextBox: true, paraSpaceAfter: 2 });
}

function notes(s, key) {
  const c = content[key];
  const sp = SPEAKERS[c.speaker];
  const mm = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  const parts = c.question
    ? [`APPENDIX ${c.n} · ${sp.ar}`, `السؤال اللي بتجاوب عليه: ${c.question}`, `الدليل: ${c.evidence}`, `الشرح المختصر: ${c.brief}`]
    : [
      `سلايد ${c.n} · المتحدث: ${sp.ar} · الوقت: ${mm(c.time)}`,
      `الرسالة: ${c.anchor}`,
      `السكريبت: ${c.script}`,
      `هنشاور على: ${c.point}`,
      `ماتقولش: ${c.avoid}`,
      c.handover ? `التسليم: ${c.handover}` : `الانتقال: ${c.next}`,
      `لو الوقت ضيق: ${c.short}`,
    ];
  s.addNotes(parts.join("\n\n"));
}

// ================================================================== 1 COVER
let s = slide("COVER", "Opening");
s.addImage({ data: img("logo.png"), x: 12.0, y: 0.75, w: 0.6, h: 0.6, altText: "Project logo (parcel mark)" });
s.addText("DEPI · DevOps Specialization · Team 2", { x: 4.6, y: 0.85, w: 7.2, h: 0.4, fontSize: 14, bold: true, charSpacing: 3,
  color: C.accent1, align: "right", margin: 0, isTextBox: true });
ar(s, content.cover.title, 0.8, 1.65, 11.8, 1.0, { fs: 46, bold: true, color: C.background1, valign: "middle" });
s.addText("Automated E-Commerce Deployment Platform", { x: 0.8, y: 2.7, w: 11.8, h: 0.6, fontSize: 26, color: C.accent1,
  align: "right", margin: 0, isTextBox: true });
ar(s, "من Git commit لمتجر شغال ومتراقب وبيكبر لوحده، ومعاه طريق رجوع أوتوماتيك لو الـ release باظت.",
  0.8, 3.55, 11.8, 0.6, { fs: 19, color: C.accent6 });
["commit", "build", "test", "deploy", "verify", "observe"].forEach((p, i) => {
  box(s, "cov" + i, 0.8 + i * 2.02, 4.85, 1.62, 0.56, p, null, { dark: true, hs: 15, line: i === 4 ? C.accent2 : C.accent1,
    headColor: i === 4 ? C.accent2 : C.background1 });
  if (i < 5) arrow(s, 2.44 + i * 2.02, 5.13, 2.8 + i * 2.02, 5.13);
});
s.addShape(pres.shapes.LINE, { x: 0.8, y: 6.15, w: 11.8, h: 0, line: { color: "2A3B57", width: 1 } });
s.addText(TEAM.join("  ·  "), { x: 0.8, y: 6.3, w: 11.8, h: 0.35, fontSize: 14, color: C.background1, align: "right", margin: 0, isTextBox: true });
s.addText("Instructor: Ahmed Gamil", { x: 0.8, y: 6.7, w: 11.8, h: 0.3, fontSize: 12, color: C.accent6, align: "right", margin: 0, isTextBox: true });
notes(s, "cover");

// ================================================================== 2 PROBLEM -> TARGETS
s = slide("LIGHT", "Why");
eyebrow(s, "01 · The problem");
title(s, "problem");
ar(s, "المتاجر نادرًا ما بتقع لوحدها. بتقع لما حد يغيّر حاجة. فحوّلنا كل موقف خطر لـ target بنقيسه.", 0.6, 1.5, 12.13, 0.45, { fs: 17, color: C.text2 });
{
  const hdr = (t, al) => ({ text: t, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk1 }, fontSize: 12, align: al || "left" } });
  const rows = [
    ["k8s/base/web.yaml · Jenkinsfile", "Rolling update + readiness · metric gate", "Zero downtime; roll back if 5xx > 5%", "release بايظة توصل للزباين ومحدش يعرف يرجّعها بسرعة"],
    ["k8s/base/hpa.yaml", "Horizontal Pod Autoscaler", "2–6 pods at 60% CPU (4 on the laptop)", "traffic بيزيد فجأة وعدد السيرفرات ثابت"],
    ["monitoring/alerts-shop.yaml", "Prometheus + Grafana", "4 alert rules · 2 dashboards", "الـ payment يفشل في صمت والزباين يعرفوا قبل الفريق"],
    ["terraform/ · ansible/", "Terraform + Ansible", "Whole AWS environment from code", "سيرفرات متظبطة باليد، فمفيش بيئتين زي بعض"],
  ];
  const body = rows.map((r, i) => r.map((c, j) => ({ text: c, options: {
    fontSize: j === 3 ? 14 : 12, fontFace: j === 0 ? MONO : j === 3 ? AR : undefined, bold: j === 2, color: j === 2 ? HEX.accent1 : HEX.dk1,
    align: j === 3 ? "right" : "left", rtlMode: j === 3, fill: { color: i % 2 ? HEX.lt2 : "FFFFFF" }, valign: "middle" } })));
  s.addTable([[hdr("File"), hdr("Mechanism"), hdr("Target we measure"), hdr("الخطر", "right")], ...body], {
    x: 0.6, y: 2.25, w: 12.13, colW: [2.9, 2.9, 2.83, 3.5], rowH: [0.42, 0.85, 0.85, 0.85, 0.85],
    border: { type: "solid", pt: 0.5, color: "C9D2DE" }, margin: [4, 8, 4, 8] });
}
ar(s, "الهدف: إن النشر يبقى حاجة عادية ومملة.", 0.6, 6.4, 12.13, 0.4, { fs: 16, bold: true, color: C.accent1 });
notes(s, "problem");

// ================================================================== 3 THE APP
s = slide("LIGHT", "Why");
eyebrow(s, "02 · What we had to ship");
title(s, "app");
s.addImage({ data: img("storefront.png"), x: 0.6, y: 1.6, w: 6.9, h: 4.31, altText: "Storefront rendered by app/web with the 12 seed products" });
rect(s, 0.6, 1.6, 6.9, 4.31, "FFFFFF", { line: "C9D2DE", tr: 100 });
label(s, "web service UI · 12 seed products from app/db/init.sql · on the cluster the header shows the Git SHA instead of \"dev\"",
  0.6, 5.98, 6.9, 0.3, { fs: 10, align: "left", italic: true });
const svc = [
  ["web", ":8080", "الـ storefront: الصفحة والـ cart والـ checkout"],
  ["search", ":8081", "الكتالوج والبحث (CPU_WORK بيرفع الـ CPU)"],
  ["payment", ":8082", "mock: بيكتب الـ order ويقلل الـ stock، والكارت اللي آخره 0000 بيترفض"],
  ["PostgreSQL 16", ":5432", "جدولين: products و orders"],
];
svc.forEach((r, i) => {
  const y = 1.6 + i * 1.02;
  s.addShape(pres.shapes.LINE, { x: 7.9, y: y + 0.95, w: 4.83, h: 0, line: { color: "C9D2DE", width: 0.75 } });
  label(s, r[0], 10.0, y + 0.02, 2.73, 0.4, { fs: 17, bold: true, color: C.text1, align: "right" });
  label(s, r[1], 7.9, y + 0.05, 1.2, 0.34, { fs: 12, color: C.accent1, align: "left", mono: true, bold: true });
  ar(s, r[2], 7.9, y + 0.45, 4.83, 0.45, { fs: 13, color: C.text2 });
});
rect(s, 7.9, 5.75, 4.83, 0.75, "FDF3E1", { round: true });
s.addText([{ text: "Failure switches  ", options: { bold: true, color: HEX.accent3 } },
  { text: "ERROR_RATE · FAIL_READY · CPU_WORK", options: { fontFace: MONO, color: HEX.dk1 } }],
  { x: 8.05, y: 5.8, w: 4.55, h: 0.32, fontSize: 12, margin: 0, isTextBox: true, align: "right" });
ar(s, "بنكسر بيهم الـ services عمدًا في الـ demo", 8.05, 6.12, 4.55, 0.3, { fs: 11, color: C.text2 });
notes(s, "app");

// ================================================================== 4 ARCHITECTURE (morph source)
const BANDS = [
  ["SHIP", "نشحن", "Kareem"], ["RUN", "نشغّل", "D · N · A"], ["OBSERVE", "نراقب", "B"], ["PROVISION", "نجهّز البنية", "B · Kareem"],
];
s = slide("DARK", "How it is organized");
eyebrow(s, "03 · Architecture");
title(s, "arch");
BANDS.forEach((b, i) => {
  const y = 1.6 + i * 1.3;
  rect(s, 0.6, y, 12.13, 1.12, HEX.accent4, { round: true, line: i === 1 ? HEX.accent1 : "2A3B57", name: "band" + i });
  s.addText([{ text: b[0], options: { bold: true, fontSize: 15, color: HEX.accent1, breakLine: true } },
    { text: b[1], options: { fontSize: 13, color: HEX.lt1, fontFace: AR, rtlMode: true } }],
    { x: 10.75, y: y + 0.12, w: 1.8, h: 0.62, align: "right", margin: 0, isTextBox: true, objectName: "!!bandl" + i });
  label(s, b[2], 10.75, y + 0.76, 1.8, 0.26, { fs: 10, color: "AEBBD0", align: "right", name: "!!bando" + i });
});
// SHIP
[["Git", "PR → main"], ["Jenkins", "7 stages"], ["Registry", "image : SHA"], ["Kustomize", "apply -k"]].forEach((b, i) => {
  box(s, "ship" + i, 0.85 + i * 2.45, 1.78, 2.0, 0.76, b[0], b[1], { dark: true });
  if (i < 3) arrow(s, 2.85 + i * 2.45, 2.16, 3.3 + i * 2.45, 2.16);
});
// RUN (these morph into slide 5)
label(s, "namespace: shop", 0.85, 2.92, 2.0, 0.24, { fs: 10, color: "AEBBD0", align: "left", name: "!!nsl" });
box(s, "nginx", 0.85, 3.17, 1.7, 0.66, "Nginx", "only door in", { dark: true, line: HEX.accent2 });
[["web", ":8080"], ["search", ":8081"], ["payment", ":8082"]].forEach((b, i) => {
  box(s, b[0], 3.05 + i * 1.95, 3.17, 1.6, 0.66, b[0], b[1], { dark: true });
});
box(s, "db", 8.95, 3.17, 1.6, 0.66, "PostgreSQL", "StatefulSet", { dark: true });
arrow(s, 2.55, 3.5, 3.05, 3.5, { name: "a_ng" });
// OBSERVE
[["/metrics", "every service"], ["Prometheus", "scrape 15 s"], ["Grafana", "2 dashboards"], ["4 alerts", "for: 2m"]].forEach((b, i) => {
  box(s, "obs" + i, 0.85 + i * 2.45, 4.38, 2.0, 0.76, b[0], b[1], { dark: true });
  if (i === 0 || i === 1) arrow(s, 2.85 + i * 2.45, 4.76, 3.3 + i * 2.45, 4.76);
});
// PROVISION
[["Terraform", "VPC · EC2 · RDS · S3 · ALB"], ["Ansible", "k3s cluster + RDS wiring"]].forEach((b, i) => {
  box(s, "prov" + i, 0.85 + i * 3.3, 5.68, 2.85, 0.76, b[0], b[1], { dark: true });
});
arrow(s, 3.7, 6.06, 4.15, 6.06);
rect(s, 7.6, 5.82, 2.95, 0.48, "3A2A10", { round: true, line: HEX.accent2 });
label(s, "verified on an AWS emulator", 7.6, 5.82, 2.95, 0.48, { fs: 11, color: C.accent2, bold: true });
notes(s, "arch");

// ================================================================== 5 REQUEST PATH (morph target)
s = slide("DARK", "How it is organized");
eyebrow(s, "03 · Architecture · zoom on RUN");
title(s, "request");
rect(s, 0.6, 1.6, 12.13, 4.35, HEX.accent4, { round: true, line: HEX.accent1, name: "band1" });
label(s, "namespace: shop", 2.6, 1.7, 3, 0.28, { fs: 11, color: "AEBBD0", align: "left", name: "!!nsl" });
box(s, null, 0.85, 3.25, 1.4, 0.9, "Browser", "shopper", { dark: true, fill: HEX.dk1, line: "5B6F8F" });
box(s, "nginx", 2.6, 2.95, 2.1, 1.5, "Nginx × 2", "LB :8888 locally\nNodePort 30080 on AWS", { dark: true, line: HEX.accent2, hs: 17 });
arrow(s, 2.25, 3.7, 2.6, 3.7, { name: "a_ng" });
const routes = [["web", "/", ":8080 · HPA 2–6", 2.0], ["search", "/api/search/", ":8081 · HPA 2–6", 3.3], ["payment", "/api/payment/", ":8082 · 2 pods", 4.6]];
routes.forEach((r) => {
  box(s, r[0], 6.7, r[3] - 0.15, 2.2, 0.85, r[0], r[2], { dark: true, hs: 16 });
  arrow(s, 4.7, 3.7, 6.7, r[3] + 0.27);
  label(s, r[1], 5.0, r[3] + (r[0] === "web" ? 0.35 : r[0] === "search" ? -0.12 : -0.42), 1.55, 0.26,
    { fs: 11, color: HEX.accent2, mono: true, bold: true, align: "left" });
});
box(s, "db", 10.15, 3.95, 2.3, 0.85, "PostgreSQL", "products · orders", { dark: true, hs: 16 });
arrow(s, 8.9, 3.42, 10.15, 4.2); arrow(s, 8.9, 4.72, 10.15, 4.5);
arrow(s, 7.8, 2.7, 7.8, 3.15, { dash: true, color: "AEBBD0" });
label(s, "web → search (products)\nweb → payment (one call per cart line)", 9.1, 1.85, 3.4, 0.6, { fs: 10, color: "AEBBD0", align: "left" });
s.addText([{ text: "limit_req 10 r/s · burst 20 → 429", options: { color: HEX.accent2, bold: true, breakLine: true } },
  { text: "retry on error · timeout · 502 · 503", options: { color: HEX.accent6 } }],
  { x: 2.6, y: 4.6, w: 3.6, h: 0.6, fontSize: 11, fontFace: MONO, margin: 0, isTextBox: true });
rect(s, 0.6, 6.15, 12.13, 0.62, "3A2A10", { round: true, line: HEX.accent2 });
ar(s, "ملاحظة صريحة: الحد ده بيحمي المسار العام /api/payment/ بس، لأن web بيكلّم payment من جوه الـ cluster وقت الـ checkout.",
  0.8, 6.2, 11.73, 0.52, { fs: 13, color: C.accent2, valign: "middle" });
notes(s, "request");

// ================================================================== 6 DOCKER
s = slide("LIGHT", "Platform");
eyebrow(s, "04 · Packaging · Docker");
title(s, "docker");
code(s, [
  "# ---- build stage ----",
  "FROM python:3.12-slim AS builder",
  "RUN pip install --no-cache-dir --prefix=/install -r requirements.txt",
  "",
  "# ---- runtime stage: app + packages only ----",
  "FROM python:3.12-slim",
  ["COPY --from=builder /install /usr/local"],
  "COPY app.py .",
  ["USER 10001"],
  ["HEALTHCHECK ... urlopen('http://localhost:8080/health')"],
  ["CMD gunicorn --workers 1 --threads 8 app:app"],
], 0.6, 1.6, 6.6, 4.1, { caption: "app/web/Dockerfile (excerpt)", fs: 12 });
ar(s, "worker واحد عشان الـ Prometheus client بيعد لكل process. بنعمل scale بالـ pods.", 0.6, 5.85, 6.6, 0.6, { fs: 13, color: C.text2 });
// tag callout
label(s, "image tag (example: current main)", 7.6, 1.6, 5.13, 0.3, { fs: 12, color: C.text2, align: "right" });
s.addText([{ text: "ecom-web:", options: { color: HEX.dk1 } }, { text: "ba375589", options: { color: HEX.accent1, bold: true } }],
  { x: 7.6, y: 1.9, w: 5.13, h: 0.7, fontFace: MONO, fontSize: 30, align: "right", margin: 0, isTextBox: true });
ar(s, "الـ tag هو الـ Git commit، وعمره ما بيبقى latest.", 7.6, 2.62, 5.13, 0.5, { fs: 12, color: C.text2 });
s.addShape(pres.shapes.LINE, { x: 7.6, y: 3.3, w: 5.13, h: 0, line: { color: "C9D2DE", width: 0.75 } });
label(s, "docker/docker-compose.yml", 7.6, 3.42, 5.13, 0.3, { fs: 12, color: C.accent1, align: "right", mono: true, bold: true });
[
  ["depends_on: service_healthy", "الـ service مابتبدأش غير لما اللي قبلها يبقى healthy"],
  ["pg_isready", "الـ database بتتشيك قبل web و search و payment"],
  ["only nginx publishes a port", "باقي الـ services جوه network الـ compose بس"],
  ["DB_PASSWORD from docker/.env", "الملف ده مش في Git (.gitignore)"],
].forEach((r, i) => {
  const y = 3.82 + i * 0.68;
  label(s, r[0], 7.6, y, 5.13, 0.28, { fs: 12, color: C.text1, align: "right", mono: true, bold: true });
  ar(s, r[1], 7.6, y + 0.29, 5.13, 0.3, { fs: 12, color: C.text2 });
});
notes(s, "docker");

// ================================================================== 7 KUBERNETES
s = slide("DARK", "Platform");
eyebrow(s, "05 · Running · Kubernetes");
title(s, "k8s");
const times = ["14:41:06","14:41:16","14:41:27","14:41:37","14:41:48","14:41:59","14:42:09","14:42:19","14:42:30","14:42:41","14:42:51","14:43:02","14:43:12","14:43:23","14:43:33","14:43:43","14:43:54","14:44:04","14:44:15","14:44:25","14:44:35","14:44:46","14:44:56","14:45:07","14:45:17","14:45:27"];
const cpu = [4,4,29,244,244,247,251,251,144,141,127,127,134,127,127,57,4,4,3,4,3,3,3,5,5,4];
s.addChart(pres.charts.LINE, [{ name: "search CPU % of request", labels: times.map((t, i) => (i % 5 === 0 ? t.slice(0, 5) : "")), values: cpu }], {
  x: 0.5, y: 1.55, w: 6.9, h: 4.25, showTitle: true, title: "Rehearsal 4 Dec · search CPU (% of 100m request) under hey load", titleColor: "F7F8FA",
  titleFontSize: 12, titleFontFace: "+mn-lt", chartColors: ["F5A623"], lineSize: 2.5, lineDataSymbol: "none",
  catAxisLabelColor: "AEBBD0", valAxisLabelColor: "AEBBD0", catAxisLabelFontSize: 10, valAxisLabelFontSize: 10,
  catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", valGridLine: { color: "2A3B57", size: 0.5 },
  catGridLine: { style: "none" }, showLegend: false, catAxisLabelRotate: 0, valAxisMaxVal: 300 });
s.addText([{ text: "2 → 4 pods", options: { bold: true, fontSize: 30, color: HEX.accent2, breakLine: true } },
  { text: "at 14:41:59, CPU above 240%", options: { fontSize: 12, color: HEX.accent6 } }],
  { x: 0.7, y: 5.9, w: 3.4, h: 0.95, margin: 0, isTextBox: true });
s.addText([{ text: "120 s", options: { bold: true, fontSize: 30, color: HEX.lt1, breakLine: true } },
  { text: "scale-down stabilization window", options: { fontSize: 12, color: HEX.accent6 } }],
  { x: 4.1, y: 5.9, w: 3.3, h: 0.95, margin: 0, isTextBox: true });
[
  ["Probes", "readiness /ready gates traffic · liveness /health restarts"],
  ["Rolling update", "maxSurge 1 · maxUnavailable 0 · 5 revisions kept"],
  ["HPA", "web + search · 60% of 100m CPU · 2–6 pods (4 on the laptop)"],
  ["PDB + Kustomize", "minAvailable 1 · base + local / aws overlays"],
].forEach((r, i) => {
  const y = 1.65 + i * 1.22;
  label(s, r[0], 7.9, y, 4.83, 0.38, { fs: 18, bold: true, color: C.background1, align: "right" });
  label(s, r[1], 7.9, y + 0.42, 4.83, 0.6, { fs: 13, color: C.accent6, align: "right", valign: "top" });
});
notes(s, "k8s");

// ================================================================== 8 OBSERVABILITY
s = slide("DARK", "Platform");
eyebrow(s, "06 · Observing · Prometheus + Grafana");
title(s, "obs");
box(s, null, 0.6, 2.15, 2.3, 1.05, "/metrics", "web · search · payment\nnginx-exporter", { dark: true });
box(s, null, 3.4, 2.15, 2.3, 1.05, "Prometheus", "scrape 15 s · keep 2 days", { dark: true, line: HEX.accent2 });
arrow(s, 2.9, 2.68, 3.4, 2.68);
[["Grafana", "Golden Signals · Scaling"], ["4 alert rules", "Alertmanager (no receiver yet)"], ["Jenkins metric gate", "via Kubernetes API proxy"]].forEach((b, i) => {
  box(s, null, 6.3, 1.55 + i * 0.78, 2.6, 0.64, b[0], b[1], { dark: true, hs: 13, ss: 10, line: i === 2 ? HEX.accent2 : HEX.accent1 });
  arrow(s, 5.7, 2.68, 6.3, 1.87 + i * 0.78);
});
{
  const al = [["ShopHighErrorRate", "5xx > 5% over 5 min", "for 2m"], ["ShopPodCrashLooping", "> 2 restarts in 10 min", "for 1m"],
    ["ShopTargetDown", "target cannot be scraped", "for 2m"], ["ShopHPAMaxedOut", "HPA at max replicas", "for 5m"]];
  const hd = ["Alert", "Fires when", "Wait"].map((t) => ({ text: t, options: { bold: true, color: HEX.dk1, fill: { color: HEX.accent5 } } }));
  s.addTable([hd, ...al.map((r, i) => r.map((c, j) => ({ text: c, options: { color: j === 0 && i === 0 ? HEX.accent2 : HEX.lt1,
    bold: j === 0, fontFace: j === 0 ? MONO : undefined, fill: { color: i % 2 ? "1B2A42" : HEX.accent4 } } })))], {
    x: 0.6, y: 4.0, w: 8.3, colW: [3.0, 3.9, 1.4], rowH: 0.42, fontSize: 12, border: { type: "solid", pt: 0.5, color: "2A3B57" }, margin: [3, 8, 3, 8] });
}
// timeline
label(s, "Real test · 4 Dec · ERROR_RATE=0.3", 9.3, 1.55, 3.43, 0.35, { fs: 12, color: C.accent6, align: "left" });
[["inactive", "14:48:26", "5B6F8F"], ["pending", "14:49:07", HEX.accent2], ["firing", "14:51:07", HEX.accent3]].forEach((t, i) => {
  const y = 2.1 + i * 1.25;
  s.addText(t[0], { shape: pres.shapes.ROUNDED_RECTANGLE, x: 9.3, y, w: 1.9, h: 0.62, rectRadius: 0.07, fill: { color: t[2] },
    line: { type: "none" }, fontSize: 15, bold: true, color: i === 1 ? HEX.dk1 : HEX.lt1, align: "center", valign: "middle", margin: 0 });
  label(s, t[1], 11.3, y, 1.43, 0.62, { fs: 15, color: C.background1, mono: true, align: "right" });
  if (i < 2) arrow(s, 10.25, y + 0.62, 10.25, y + 1.25, { color: "5B6F8F" });
});
label(s, "pending → firing in exactly 2 min:\nthe rule's for: 2m", 9.3, 5.95, 3.43, 0.7, { fs: 13, color: C.accent2, bold: true, align: "left", valign: "top" });
notes(s, "obs");

// ================================================================== 9 CI/CD (morph source)
const STAGES = [["Checkout", "tag = short SHA"], ["Lint", "hadolint · kustomize\npy_compile · tf fmt"], ["Build", "docker compose\nbuild (once)"],
  ["Test", "compose smoke test\npurchase + 402"], ["Push", "registry : SHA"], ["Deploy", "set image\nkubectl apply -k"], ["Verify", "rollout · smoke\nmetric gate"]];
s = slide("LIGHT", "Delivery");
eyebrow(s, "07 · CI/CD · Jenkins");
title(s, "cicd");
label(s, "Trigger: Jenkins polls Git every 2 min (main) · one build at a time · 40 min timeout", 0.6, 1.55, 12.13, 0.32, { fs: 13, color: C.text2, align: "left" });
STAGES.forEach((st, i) => {
  const x = 0.6 + i * 1.75;
  box(s, "st" + i, x, 2.2, 1.45, 0.95, `${i + 1}  ${st[0]}`, null, { hs: 15, line: i === 6 ? HEX.accent2 : HEX.dk1, lw: i === 6 ? 2.5 : 1.25,
    fill: i === 6 ? "FDF3E1" : "FFFFFF" });
  if (i < 6) arrow(s, x + 1.45, 2.675, x + 1.75, 2.675, { color: C.text1, name: "sa" + i });
  label(s, st[1], x - 0.05, 3.3, 1.55, 0.75, { fs: 11, color: C.text2, valign: "top", name: "sd" + i });
});
rect(s, 0.6, 4.4, 12.13, 0.04, HEX.lt2);
label(s, "Jenkins itself is code: JCasC (admin, credentials) + Job DSL (5 jobs). Recreate the container and the same Jenkins comes back.", 0.6, 4.62, 12.13, 0.4, { fs: 14, color: C.text1, align: "left" });
["shop-pipeline", "shop-rollback", "infra-apply", "infra-emulator", "infra-destroy · 23:00 nightly"].forEach((j, i) => {
  s.addText(j, { shape: pres.shapes.ROUNDED_RECTANGLE, x: 0.6 + i * 2.45, y: 5.25, w: 2.25, h: 0.5, rectRadius: 0.25,
    fill: { color: i === 0 ? HEX.dk1 : HEX.lt2 }, line: { type: "none" }, fontSize: 12, fontFace: MONO, bold: i === 0,
    color: i === 0 ? HEX.lt1 : HEX.dk1, align: "center", valign: "middle", margin: 0 });
});
label(s, "Builds #1 and #2 of shop-pipeline: all 7 stages green on 26 Nov · images go to the local k3d registry localhost:5050 until Docker Hub credentials exist",
  0.6, 6.05, 12.13, 0.5, { fs: 11, color: C.text2, align: "left", italic: true });
notes(s, "cicd");

// ================================================================== 10 ROLLBACK (morph target)
s = slide("LIGHT", "Delivery");
eyebrow(s, "08 · Automated rollback");
title(s, "rollback");
STAGES.forEach((st, i) => {
  const x = 0.6 + i * 1.05;
  box(s, "st" + i, x, 1.6, 0.9, 0.42, st[0], null, { hs: 10, line: i === 6 ? HEX.accent2 : "AEBBD0", lw: i === 6 ? 2.5 : 1,
    fill: i === 6 ? HEX.accent2 : "FFFFFF", headColor: i === 6 ? HEX.dk1 : HEX.dk2 });
  if (i < 6) arrow(s, x + 0.9, 1.81, x + 1.05, 1.81, { color: "AEBBD0", name: "sa" + i, w: 1 });
  label(s, "", x, 2.05, 0.9, 0.05, { name: "sd" + i });
});
const LAYERS = [
  ["Rolling update + readiness", "a pod that never gets Ready never gets traffic; old pods keep serving"],
  ["Jenkins post { failure } → rollback.sh", "rollout undo per service, only if we deployed (DEPLOYED=true)"],
  ["Metric gate", "5xx ratio > 5% during 120 s fails Verify → layer 2"],
  ["shop-rollback job", "a human picks any service and revision"],
  ["Infrastructure + data", "versioned Terraform state in S3 · RDS daily backup"],
];
LAYERS.forEach((l, i) => {
  const y = 2.45 + i * 0.86;
  s.addText(String(i + 1), { shape: pres.shapes.OVAL, x: 7.25, y: y + 0.08, w: 0.5, h: 0.5, fill: { color: i < 3 ? HEX.accent1 : HEX.accent5 },
    line: { type: "none" }, fontSize: 15, bold: true, color: i < 3 ? HEX.lt1 : HEX.dk1, align: "center", valign: "middle", margin: 0 });
  label(s, l[0], 7.95, y, 4.78, 0.32, { fs: 14, bold: true, color: C.text1, align: "left" });
  label(s, l[1], 7.95, y + 0.33, 4.78, 0.45, { fs: 12, color: C.text2, align: "left", valign: "top" });
});
s.addText([{ text: "3802", options: { color: HEX.accent1 } }, { text: " / 3802", options: { color: HEX.dk1 } }],
  { x: 0.6, y: 2.6, w: 6.2, h: 1.3, fontSize: 72, bold: true, margin: 0, isTextBox: true, fontFace: "Calibri" });
ar(s, "كل الطلبات رجعت HTTP 200 أثناء نشر نسخة بايظة ورجوعها، والـ traffic شغال طول الوقت.", 0.6, 3.95, 6.2, 0.8, { fs: 16, color: C.text1 });
label(s, "Rehearsal 4 Dec · earlier drills: 6571 / 6571 and 7226 / 7226", 0.6, 4.85, 6.2, 0.3, { fs: 12, color: C.text2, align: "left" });
rect(s, 0.6, 5.5, 6.2, 0.95, HEX.lt2, { round: true });
label(s, "Live demo: FAIL_READY=true → new pods 0/1 → only HTTP 200 → rollout undo", 0.8, 5.55, 5.8, 0.85,
  { fs: 13, color: C.accent1, bold: true, align: "left" });
notes(s, "rollback");

// ================================================================== 11 TERRAFORM (morph source)
function aws(s, ox, oy, k, full) {
  const X = (v) => ox + v * k, Y = (v) => oy + v * k, S = (v) => v * k;
  const fs = (v) => Math.max(8, Math.round(v * k));
  box(s, "aw_net", X(0), Y(0.55), S(1.3), S(0.75), "Internet", null, { hs: fs(13), fill: "FFFFFF", line: "AEBBD0" });
  box(s, "aw_alb", X(1.75), Y(0.5), S(1.55), S(0.85), "ALB :80", full ? "/healthz" : null, { hs: fs(14), ss: fs(10), line: HEX.accent2, lw: 2 });
  arrow(s, X(1.3), Y(0.92), X(1.75), Y(0.92), { name: "aw_a1" });
  rect(s, X(3.7), Y(0), S(4.6), S(4.3), "EEF1F6", { round: true, line: "AEBBD0", dash: true, name: "aw_vpc" });
  label(s, "VPC · 2 AZ · no NAT", X(3.85), Y(0.07), S(3), S(0.3), { fs: fs(11), color: C.text2, align: "left", bold: true, name: "!!aw_vpcl" });
  box(s, "aw_srv", X(3.95), Y(0.5), S(1.9), S(0.95), "k3s server", "t3.medium", { hs: fs(13), ss: fs(10) });
  box(s, "aw_agt", X(6.15), Y(0.5), S(1.9), S(0.95), "k3s agents", "t3.small × 0–3", { hs: fs(13), ss: fs(10) });
  arrow(s, X(3.3), Y(0.92), X(3.95), Y(0.92), { name: "aw_a2" });
  if (full) label(s, "NodePort 30080 → Nginx", X(1.6), Y(1.45), S(2.1), S(0.3), { fs: 10, color: C.text2, align: "left" });
  box(s, "aw_rds", X(4.4), Y(2.95), S(3.4), S(0.95), "RDS PostgreSQL 16", "private subnets · encrypted", { hs: fs(13), ss: fs(10), line: HEX.accent1, lw: 2 });
  arrow(s, X(6.1), Y(1.45), X(6.1), Y(2.95), { name: "aw_a3", dash: true });
  if (full) label(s, "Service db = ExternalName", X(6.2), Y(2.0), S(2.1), S(0.3), { fs: 10, color: C.text2, align: "left", italic: true });
  box(s, "aw_s3i", X(0), Y(2.2), S(3.3), S(0.75), "S3 images bucket", full ? "IMAGE_BASE_URL" : null, { hs: fs(13), ss: fs(10), fill: "FFFFFF" });
  box(s, "aw_s3s", X(0), Y(3.2), S(3.3), S(0.75), "S3 state bucket", full ? "versioned · use_lockfile" : null, { hs: fs(13), ss: fs(10), fill: "FFFFFF" });
}
s = slide("LIGHT", "Infrastructure");
eyebrow(s, "09 · Infrastructure as code · Terraform");
title(s, "terraform");
aws(s, 0.6, 1.6, 1, true);
[
  ["5 modules", "network · compute · database · storage · loadbalancer"],
  ["Remote state", "S3 backend · use_lockfile (no DynamoDB) · bootstrap never destroyed"],
  ["Guardrails", "admin CIDR ≠ 0.0.0.0/0 · agents 0–3 · Project=ecommerce-devops · force_destroy"],
  ["Hand-off", "writes the Ansible inventory from real outputs"],
].forEach((r, i) => {
  const y = 1.6 + i * 0.98;
  label(s, r[0], 9.25, y, 3.48, 0.32, { fs: 15, bold: true, color: C.text1, align: "left" });
  label(s, r[1], 9.25, y + 0.33, 3.48, 0.58, { fs: 11, color: C.text2, align: "left", valign: "top" });
});
rect(s, 0.6, 6.15, 12.13, 0.65, "FDF3E1", { round: true, line: HEX.accent2 });
label(s, "MiniStack emulator: apply → 47 resources · destroy → 0 EC2 left", 0.8, 6.2, 5.9, 0.55, { fs: 14, color: C.text1, bold: true, align: "left", mono: false });
ar(s, "ماحصلش apply على حساب AWS حقيقي لحد دلوقتي.", 6.6, 6.2, 5.93, 0.55, { fs: 15, color: C.accent3, bold: true, valign: "middle" });
notes(s, "terraform");

// ================================================================== 12 ANSIBLE (morph target)
s = slide("LIGHT", "Infrastructure");
eyebrow(s, "10 · Configuration · Ansible");
title(s, "ansible");
aws(s, 0.6, 1.75, 0.42, false);
label(s, "Terraform", 0.6, 3.75, 3.5, 0.3, { fs: 13, bold: true, color: C.text1, align: "left" });
arrow(s, 4.25, 2.65, 4.95, 2.65, { color: C.text1 });
box(s, null, 4.95, 2.15, 2.0, 1.0, "inventory.ini\n+ tf vars", "generated from outputs", { hs: 13, ss: 10, fill: "FFFFFF", headMono: true });
arrow(s, 6.95, 2.65, 7.55, 2.65, { color: C.text1 });
label(s, "ansible-playbook site.yml", 7.55, 1.6, 5.18, 0.34, { fs: 14, bold: true, color: C.accent1, align: "left", mono: true });
[
  ["1  common", "every node", "packages · kernel settings · SSH keys only · auto security updates"],
  ["2  k3s_server", "server", "install k3s; skipped if already installed (creates:)"],
  ["3  k3s_agent", "agents", "join with the server token; idempotent"],
  ["4  platform + app_config", "localhost → API", "monitoring stack · Service db → RDS · Secret sslmode=require"],
].forEach((p, i) => {
  const y = 2.05 + i * 0.86;
  rect(s, 7.55, y, 5.18, 0.76, i % 2 ? HEX.lt2 : "FFFFFF", { round: true, line: "C9D2DE" });
  label(s, p[0], 7.7, y + 0.05, 3.0, 0.3, { fs: 13, bold: true, color: C.text1, align: "left", mono: true });
  label(s, p[1], 10.7, y + 0.05, 1.9, 0.3, { fs: 10, color: C.accent1, align: "right" });
  label(s, p[2], 7.7, y + 0.37, 4.9, 0.33, { fs: 11, color: C.text2, align: "left" });
});
arrow(s, 10.14, 5.5, 10.14, 5.8, { color: C.text1 });
box(s, null, 7.55, 5.8, 5.18, 0.55, "Jenkins: shop-pipeline TARGET_ENV=aws", null, { hs: 12, fill: HEX.dk1, headColor: HEX.lt1, line: HEX.dk1, headMono: true });
rect(s, 0.6, 4.55, 6.35, 1.8, "FDF3E1", { round: true, line: HEX.accent2 });
ar(s, "الحالة بصراحة", 0.8, 4.65, 5.95, 0.35, { fs: 14, bold: true, color: C.accent3 });
s.addText("ansible-playbook --syntax-check\nansible-inventory --graph\nansible-playbook --list-tasks", { x: 0.8, y: 5.02, w: 3.2, h: 0.9,
  fontFace: MONO, fontSize: 11, color: HEX.dk1, margin: 0, isTextBox: true, valign: "top" });
ar(s, "مااتشغلش على سيرفرات حقيقية، لأن السيرفرات على الـ emulator مش أجهزة بجد.", 3.95, 5.02, 2.85, 1.2, { fs: 13, color: C.text1 });
notes(s, "ansible");

// ================================================================== 13 DEMO
s = slide("DARK", "Live demo");
eyebrow(s, "11 · Live demo · about 5 minutes");
title(s, "demo");
[
  ["1", "المتجر", "search \"shoe\" · Add to cart · Place order → order # and stock −1 · \"Simulate a declined card\" → declined", "A"],
  ["2", "نسخة بايظة", "rollback-demo.sh: new pods 0/1 · only HTTP 200 · rollout undo", "Kareem"],
  ["3", "الـ pipeline", "Jenkins stage view of the last green run · Verify + metric gate", "Kareem"],
  ["4", "الـ alert", "Prometheus: ShopHighErrorRate pending → firing", "B"],
].forEach((d, i) => {
  const y = 1.65 + i * 1.08;
  s.addText(d[0], { shape: pres.shapes.OVAL, x: 12.05, y: y + 0.12, w: 0.68, h: 0.68, fill: { color: i === 1 ? HEX.accent2 : HEX.accent1 },
    line: { type: "none" }, fontSize: 22, bold: true, color: HEX.dk1, align: "center", valign: "middle", margin: 0 });
  ar(s, d[1], 7.5, y + 0.05, 4.35, 0.42, { fs: 19, bold: true, color: C.background1 });
  label(s, d[2], 3.4, y + 0.5, 8.45, 0.42, { fs: 14, color: C.accent6, align: "right" });
  label(s, "narrates: " + d[3], 0.6, y + 0.1, 2.6, 0.32, { fs: 11, color: C.accent2, align: "left" });
});
label(s, "at the keyboard: Kubernetes member", 0.6, 6.0, 4, 0.3, { fs: 12, color: C.background1, bold: true, align: "left" });
label(s, "shop :8888 · Jenkins :8090 · Grafana :3000 · Prometheus :9090", 0.6, 6.32, 7, 0.3, { fs: 12, color: C.accent6, align: "left", mono: true });
ar(s, "لو حاجة وقعت قدام اللجنة: تسجيل البروفة واللوج بتاعها جاهزين.", 6.0, 6.15, 6.73, 0.4, { fs: 13, color: C.accent2 });
notes(s, "demo");

// ================================================================== 14 EVIDENCE + GAPS
s = slide("LIGHT", "Results");
eyebrow(s, "12 · Evidence and limits");
title(s, "evidence");
s.addText("0", { x: 0.6, y: 1.5, w: 1.8, h: 1.6, fontSize: 110, bold: true, color: C.accent1, margin: 0, isTextBox: true, valign: "middle" });
label(s, "failed requests across three bad-release drills\n6571 · 7226 · 3802 requests, all HTTP 200", 2.45, 1.75, 4.3, 1.1, { fs: 13, color: C.text1, align: "left" });
[
  ["2 → 4", "search pods under load (HPA)", "scripts/hpa-demo.sh"],
  ["2 min", "alert pending → firing", "monitoring/alert-demo.sh"],
  ["47", "AWS resources created + destroyed on the emulator", "terraform/emulator.sh"],
  ["7 / 7", "pipeline stages green, builds #1 and #2", "jenkins/Jenkinsfile"],
].forEach((r, i) => {
  const y = 3.35 + i * 0.72;
  s.addShape(pres.shapes.LINE, { x: 0.6, y: y - 0.06, w: 6.2, h: 0, line: { color: "C9D2DE", width: 0.75 } });
  label(s, r[0], 0.6, y, 1.3, 0.55, { fs: 22, bold: true, color: C.text1, align: "left" });
  label(s, r[1], 1.95, y, 2.95, 0.55, { fs: 12, color: C.text1, align: "left" });
  label(s, r[2], 4.9, y, 1.9, 0.55, { fs: 9, color: C.text2, align: "right", mono: true });
});
label(s, "scripts/rehearsal.sh reruns all of it and prints PASS / FAIL", 0.6, 6.3, 6.2, 0.35, { fs: 12, color: C.accent1, bold: true, align: "left" });
rect(s, 7.3, 1.55, 5.43, 5.15, HEX.lt2, { round: true });
ar(s, "لسه ناقص", 7.5, 1.72, 5.03, 0.45, { fs: 20, bold: true, color: C.accent3 });
[
  "Real AWS apply + Ansible on real hosts",
  "Unit tests (we have smoke tests)",
  "HTTPS on the ALB",
  "Alert receivers (email / Slack)",
  "Central logging",
  "Database connection pooling",
  "Image scanning, pinning by digest",
].forEach((t, i) => {
  label(s, t, 7.5, 2.35 + i * 0.6, 4.75, 0.5, { fs: 15, color: C.text1, align: "right" });
  s.addShape(pres.shapes.OVAL, { x: 12.38, y: 2.53 + i * 0.6, w: 0.14, h: 0.14, fill: { color: HEX.accent3 }, line: { type: "none" } });
});
notes(s, "evidence");

// ================================================================== 15 CLOSE
s = slide("DARK", "Close");
eyebrow(s, "Conclusion");
title(s, "close");
[
  ["Safe releases", "rolling update · metric gate · automatic rollback", "0 failed requests"],
  ["Elastic capacity", "the HPA adds and removes pods on its own", "2 → 6 pods"],
  ["Everything as code", "containers, Kubernetes, Jenkins, monitoring, Terraform, Ansible", "one repo · v1.0.0"],
].forEach((c, i) => {
  const x = 8.8 - i * 4.1;
  s.addShape(pres.shapes.LINE, { x, y: 1.75, w: 3.9, h: 0, line: { color: i === 0 ? HEX.accent2 : HEX.accent1, width: 3 } });
  label(s, c[0], x, 1.95, 3.9, 0.5, { fs: 22, bold: true, color: C.background1, align: "right" });
  label(s, c[1], x, 2.55, 3.9, 0.9, { fs: 14, color: C.accent6, align: "right", valign: "top" });
  label(s, c[2], x, 3.5, 3.9, 0.45, { fs: 16, bold: true, color: i === 0 ? C.accent2 : C.accent1, align: "right" });
});
label(s, "Next: one supervised run on real AWS · Docker Hub images · HTTPS · alert receivers", 0.6, 4.55, 12.13, 0.45, { fs: 15, color: C.background1, align: "right" });
ar(s, "شكرًا · أسئلتكم؟", 0.6, 5.2, 12.13, 0.9, { fs: 40, bold: true, color: C.accent2, valign: "middle" });
s.addText("github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform", { x: 0.6, y: 6.3, w: 12.13, h: 0.35, fontSize: 12,
  fontFace: MONO, color: HEX.accent6, align: "right", margin: 0, isTextBox: true });
notes(s, "close");

// ================================================================== APPENDIX
function appx(key, eb) {
  const sl = slide("APPX", "Appendix (Q&A only)");
  eyebrow(sl, eb);
  title(sl, key);
  const c = content[key];
  ar(sl, "السؤال: " + c.question, 0.6, 1.45, 12.13, 0.4, { fs: 13, color: C.text2 });
  return sl;
}
// A1 stages table
s = appx("a_stages", "A1 · Pipeline detail");
{
  const rows = [
    ["Checkout", "checkout scm · git rev-parse --short=8 HEAD", "no Docker Hub credentials and TARGET_ENV=aws"],
    ["Lint", "hadolint ×5 · check-sync.sh · kustomize build local/aws · py_compile · terraform fmt -check", "any check exits non-zero"],
    ["Build", "docker compose build db web search payment nginx", "a build fails or the SHA-tagged image is missing"],
    ["Test", "scripts/compose-smoke-test.sh (skip with SKIP_TESTS)", "page, search, purchase or the 402 decline fails"],
    ["Push", "docker push $REGISTRY/ecom-<svc>:$TAG", "registry unreachable"],
    ["Deploy", "kustomize edit set image · kubectl apply -k · DEPLOYED=true", "cluster unreachable or apply rejected"],
    ["Verify", "rollout status 150 s · smoke-test.sh · metric-gate.sh 120 0.05", "pods not Ready, smoke fails, or 5xx ratio > 5%"],
    ["post", "failure + DEPLOYED → rollback.sh · always → docker logout", "—"],
  ];
  const hd = ["Stage", "What runs (jenkins/Jenkinsfile)", "Fails when"].map((t) => ({ text: t, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk1 } } }));
  s.addTable([hd, ...rows.map((r, i) => r.map((c, j) => ({ text: c, options: { fontFace: j === 1 ? MONO : undefined, bold: j === 0,
    fontSize: j === 1 ? 10 : 11, fill: { color: i % 2 ? HEX.lt2 : "FFFFFF" }, color: HEX.dk1 } })))],
    { x: 0.6, y: 2.0, w: 12.13, colW: [1.4, 6.6, 4.13], rowH: 0.5, fontSize: 11, border: { type: "solid", pt: 0.5, color: "C9D2DE" }, margin: [3, 6, 3, 6] });
}
notes(s, "a_stages");
// A2 code
s = appx("a_rollback", "A2 · Rollback code");
code(s, [
  "SERVICES=${SERVICES:-web search payment}",
  "for s in $SERVICES; do",
  "  revs=$(kubectl -n shop rollout history \"deploy/$s\" | ... | wc -l)",
  "  if [ \"$revs\" -lt 2 ]; then echo \"SKIP $s\"; continue; fi",
  ["  kubectl -n shop rollout undo \"deploy/$s\""],
  "  kubectl -n shop rollout status \"deploy/$s\" --timeout=150s",
  "done",
], 0.6, 2.0, 6.0, 3.9, { caption: "jenkins/scripts/rollback.sh", fs: 11 });
code(s, [
  "WAIT=${1:-120}  MAX=${2:-0.05}",
  "query='sum(rate(http_requests_total{namespace=\"shop\",",
  "        status=~\"5..\"}[1m]))",
  "     / sum(rate(http_requests_total{namespace=\"shop\"}[1m]))'",
  "while [ $SECONDS -lt $end ]; do",
  "  ratio=$(kubectl get --raw \".../services/${SVC}:9090/proxy/...\")",
  ["  if ratio > MAX: echo FAIL; exit 1"],
  "  sleep 15",
  "done; echo PASS",
], 6.75, 2.0, 5.98, 3.9, { caption: "jenkins/scripts/metric-gate.sh (condensed)", fs: 11 });
ar(s, "الـ gate بيوصل لـ Prometheus عن طريق الـ Kubernetes API proxy، فمش محتاج port-forward من جوه Jenkins.", 0.6, 6.1, 12.13, 0.4, { fs: 13, color: C.text1 });
notes(s, "a_rollback");
// A3 HPA
s = appx("a_hpa", "A3 · HPA");
code(s, [
  "apiVersion: autoscaling/v2",
  "kind: HorizontalPodAutoscaler",
  "metadata: { name: search }",
  "spec:",
  "  minReplicas: 2",
  ["  maxReplicas: 6          # local overlay: 4"],
  "  metrics:",
  ["    - resource: { name: cpu, target: { averageUtilization: 60 } }"],
  "  behavior:",
  ["    scaleDown: { stabilizationWindowSeconds: 120 }"],
], 0.6, 2.0, 6.6, 4.2, { caption: "k8s/base/hpa.yaml (search; web is the same)", fs: 11 });
label(s, "desired = ceil(current × cpu / target)", 7.6, 2.2, 5.13, 0.45, { fs: 15, bold: true, color: C.text1, mono: true, align: "left" });
label(s, "= ceil(2 × 240 / 60) = 8 → cap 4 locally", 7.6, 2.8, 5.13, 0.45, { fs: 14, color: C.accent1, mono: true, align: "left" });
ar(s, "الـ CPU بيتحسب كنسبة من الـ request (100m)، فلو الـ requests مش متحددة الـ HPA مايقدرش يحسب. والـ replicas متشالة من الـ Deployment عشان apply مايرجّعهاش.", 7.6, 3.5, 5.13, 1.6, { fs: 14, color: C.text1 });
notes(s, "a_hpa");
// A4 Dockerfile full
s = appx("a_docker", "A4 · Dockerfile");
code(s, [
  "FROM python:3.12-slim AS builder",
  "WORKDIR /build",
  "COPY requirements.txt .",
  "RUN pip install --no-cache-dir --prefix=/install -r requirements.txt",
  "FROM python:3.12-slim",
  "ARG APP_VERSION=dev",
  "ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 APP_VERSION=${APP_VERSION}",
  "RUN useradd --create-home --uid 10001 appuser",
  "WORKDIR /app",
  "COPY --from=builder /install /usr/local",
  "COPY app.py .",
  ["USER 10001"],
  "EXPOSE 8080",
  ["HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=3 CMD [python -c urlopen(.../health)]"],
  ["CMD [\"gunicorn\", \"--bind\", \"0.0.0.0:8080\", \"--workers\", \"1\", \"--threads\", \"8\", ... \"app:app\"]"],
], 0.6, 2.0, 12.13, 4.6, { caption: "app/web/Dockerfile", fs: 12 });
notes(s, "a_docker");
// A5 checkout
s = appx("a_checkout", "A5 · Checkout + database");
[["Browser", "cart in localStorage"], ["web", "POST /checkout\nmethod + 1–20 lines"], ["payment", "POST /pay per line"], ["PostgreSQL", "one transaction"]].forEach((b, i) => {
  box(s, null, 0.6 + i * 3.1, 2.05, 2.6, 0.95, b[0], b[1], { hs: 15, ss: 11, fill: "FFFFFF" });
  if (i < 3) arrow(s, 3.2 + i * 3.1, 2.52, 3.7 + i * 3.1, 2.52, { color: C.text1 });
});
code(s, [
  ["SELECT price, stock FROM products WHERE id = %s FOR UPDATE"],
  "-- stock too low  -> 409 out of stock",
  "-- card ends 0000 -> 402 declined (no order)",
  "UPDATE products SET stock = stock - qty ...",
  "INSERT INTO orders (product_id, quantity, ...) RETURNING id",
], 0.6, 3.35, 7.4, 2.4, { caption: "app/payment/app.py (inside one transaction)", fs: 12 });
label(s, "products  1 ──< N  orders", 8.4, 3.55, 4.33, 0.5, { fs: 18, bold: true, color: C.text1, mono: true, align: "left" });
ar(s, "12 منتج seed في init.sql (idempotent). طريقة الدفع label للـ demo ومابتتخزنش. لو سطر فشل الباقي بينجح، والرد بيوضح اللي اتدفع واللي فشل.", 8.4, 4.15, 4.33, 1.7, { fs: 13, color: C.text1 });
notes(s, "a_checkout");
// A6 nginx
s = appx("a_nginx", "A6 · Nginx");
code(s, [
  ["limit_req_zone $binary_remote_addr zone=payment_limit:10m rate=10r/s;"],
  "limit_req_status 429;",
  "upstream web_up     { server web:8080;     keepalive 16; }",
  "upstream search_up  { server search:8081;  keepalive 16; }",
  "upstream payment_up { server payment:8082; keepalive 16; }",
  "server {",
  ["  proxy_next_upstream error timeout http_502 http_503;"],
  "  location = /healthz { return 200 \"ok\"; }",
  "  location /               { proxy_pass http://web_up; }",
  "  location /api/search/    { proxy_pass http://search_up/; }",
  ["  location /api/payment/  { limit_req zone=payment_limit burst=20 nodelay; ... }"],
  "}",
], 0.6, 2.0, 12.13, 4.4, { caption: "nginx/default.conf (excerpt) · same file in compose and Kubernetes, check-sync.sh keeps copies equal", fs: 12 });
notes(s, "a_nginx");
// A7 alerts
s = appx("a_alerts", "A7 · Alert rules");
code(s, [
  ["- alert: ShopHighErrorRate        # 5xx / all requests > 5% over 5m"],
  "  for: 2m",
  "- alert: ShopPodCrashLooping",
  "  expr: increase(...restarts_total{namespace=\"shop\"}[10m]) > 2",
  "  for: 1m",
  "- alert: ShopTargetDown",
  "  expr: up{namespace=\"shop\"} == 0",
  "  for: 2m",
  "- alert: ShopHPAMaxedOut         # current replicas == max replicas",
  "  for: 5m",
], 0.6, 2.0, 8.0, 4.4, { caption: "monitoring/alerts-shop.yaml (condensed)", fs: 12 });
ar(s, "الـ for بيمنع إن spike لحظي يبقى alert. والـ dashboards (Golden Signals و Scaling) في monitoring/dashboards كـ code. Alertmanager مفيهوش receiver.", 8.9, 2.1, 3.83, 3.5, { fs: 14, color: C.text1 });
notes(s, "a_alerts");
// A8 terraform
s = appx("a_tf", "A8 · Terraform layout");
code(s, [
  "terraform/",
  "  bootstrap/          # state bucket, never destroyed",
  "  modules/",
  "    network/          # VPC, 2 AZ, public + private subnets, SGs",
  "    compute/          # k3s server t3.medium + agent_count t3.small",
  "    database/         # RDS PostgreSQL 16, backup_retention_period = 1",
  "    storage/          # S3 images bucket, force_destroy",
  "    loadbalancer/     # ALB :80 -> NodePort 30080",
  "  envs/demo/          # main.tf wires the 5 modules",
  ["  backend \"s3\" { ... use_lockfile = true }"],
  "  emulator.sh         # same code against MiniStack",
], 0.6, 2.0, 7.4, 4.5, { caption: "repository layout", fs: 12 });
[["validation", "agent_count 0–3 · admin CIDR not 0.0.0.0/0"], ["tags", "Project=ecommerce-devops on everything"], ["cheap", "no NAT · no EKS · small instances"],
  ["destroy never blocks", "force_destroy · skip_final_snapshot"]].forEach((r, i) => {
  label(s, r[0], 8.4, 2.1 + i * 1.0, 4.33, 0.35, { fs: 15, bold: true, color: C.text1, align: "left" });
  label(s, r[1], 8.4, 2.47 + i * 1.0, 4.33, 0.4, { fs: 12, color: C.text2, align: "left" });
});
notes(s, "a_tf");
// A9 ansible
s = appx("a_ansible", "A9 · Ansible playbook");
code(s, [
  "- name: Base configuration of every node",
  "  hosts: k3s",
  "  roles: [common]",
  "- name: k3s server",
  "  hosts: server",
  "  roles: [k3s_server]       # creates: /usr/local/bin/k3s",
  "- name: k3s agents",
  "  hosts: agents",
  "  roles: [k3s_agent]",
  "- name: Cluster platform (monitoring) and app configuration, via the Kubernetes API",
  "  hosts: localhost",
  ["  roles: [platform, app_config]   # secrets with no_log: true"],
], 0.6, 2.0, 8.0, 4.5, { caption: "ansible/site.yml (condensed)", fs: 12 });
ar(s, "التشغيل التاني المفروض يطلع changed=0. لحد دلوقتي اتعمل syntax check و inventory graph و list-tasks بس.", 8.9, 2.1, 3.83, 3.0, { fs: 14, color: C.text1 });
notes(s, "a_ansible");
// A10 trade-offs
s = appx("a_tradeoffs", "A10 · Trade-offs");
{
  const rows = [
    ["k3s on EC2", "EKS", "no hourly control-plane fee", "we run a single-server control plane"],
    ["Jenkins in Docker", "GitHub Actions", "course tool, next to the local cluster, all as code", "Docker socket gives Jenkins host power"],
    ["Plain Nginx Deployment", "ingress-nginx", "community controller retired March 2026", "routing written by hand"],
    ["Kustomize", "Helm for the app", "plain YAML + small per-env patches", "no templating or packaging"],
    ["AWS emulator first", "real AWS now", "zero cost and zero risk before the defense", "networking and IAM not proven"],
    ["1 gunicorn worker", "many workers", "Prometheus counters stay correct", "more pods for the same load"],
  ];
  const hd = ["Choice", "Alternative", "Why", "What it costs us"].map((t) => ({ text: t, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk1 } } }));
  s.addTable([hd, ...rows.map((r, i) => r.map((c, j) => ({ text: c, options: { bold: j === 0, color: j === 3 ? HEX.accent3 : HEX.dk1,
    fill: { color: i % 2 ? HEX.lt2 : "FFFFFF" } } })))],
    { x: 0.6, y: 2.0, w: 12.13, colW: [2.6, 2.2, 4.0, 3.33], rowH: 0.62, fontSize: 12, border: { type: "solid", pt: 0.5, color: "C9D2DE" }, margin: [3, 8, 3, 8] });
}
notes(s, "a_tradeoffs");
// A11 repo map
s = appx("a_repo", "A11 · Repository map");
code(s, [
  "app/            # provided: web, search, payment, db (Python 3.12, Flask, gunicorn)",
  "docker/         # docker-compose.yml, .env.example",
  "nginx/          # Dockerfile, nginx.conf, default.conf",
  "k8s/base/       # Deployments, Services, HPA, PDB, StatefulSet",
  "k8s/overlays/   # local (k3d) and aws (RDS ExternalName, S3 URL)",
  "monitoring/     # values.yaml, alerts-shop.yaml, dashboards/, alert-demo.sh",
  "jenkins/        # Jenkinsfile (+ .rollback, .infra, .emulator), casc/, scripts/",
  "terraform/      # bootstrap/, modules/ (5), envs/demo/, emulator.sh",
  "ansible/        # site.yml, roles/ (common, k3s_server, k3s_agent, platform, app_config)",
  "scripts/        # local-k8s-up, demo-preflight, hpa-demo, rollback-demo, rehearsal",
  "docs/           # PLAN.md, PROGRESS.md, DEMO.md, explain/",
], 0.6, 2.0, 12.13, 4.5, { caption: "github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform", fs: 12 });
notes(s, "a_repo");

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();

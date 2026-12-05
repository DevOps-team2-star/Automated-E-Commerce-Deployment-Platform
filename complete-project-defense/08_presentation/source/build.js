// Builds the defense deck (complete-project-defense/08_presentation). Order: observability before CI/CD.
// Originally: Ecommerce_Automation_Defense.pptx (16:9, editable shapes, speaker notes).
// Morph transitions are added afterwards by add_morph.py (pptxgenjs cannot write them).
// Objects that must morph share a name starting with "!!" on consecutive slides.
const pptxgen = require("pptxgenjs");
const path = require("path");
const SKILL = process.env.PPTX_SKILL;
const { applyTheme } = require(path.join(SKILL, "scripts/apply_theme.js"));

const THEME = {
  name: "Shop Platform",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "0E1726", lt1: "F7F8FA", dk2: "4A5568", lt2: "E6EAF0",
    accent1: "0F9D8A", accent2: "F5A623", accent3: "C2410C", accent4: "16243A",
    accent5: "C9D2DE", accent6: "B8C4D6", hlink: "0F9D8A", folHlink: "4A5568",
  },
};
const HEX = THEME.colors;
const OUT = process.argv[2] || "Ecommerce_Automation_Defense.pptx";
const LOGO = "image/png;base64," + require("fs").readFileSync(path.join(__dirname, "logo.png")).toString("base64");

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.title = "Automated E-Commerce Deployment Platform: Defense";
pres.author = "DEPI DevOps Team 2";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const W = 13.333;

function layout(name, dark) {
  pres.defineSlideMaster({
    title: name,
    background: { color: dark ? HEX.dk1 : HEX.lt1 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.55, w: 12.1, h: 0.75,
        fontSize: 34, bold: true, color: dark ? C.background1 : C.text1, valign: "middle", align: "left", margin: 0 },
        text: "" } },
      { text: { text: "DEPI · DevOps Track · Team 2", options: { x: 0.6, y: 7.0, w: 6, h: 0.3, fontSize: 10,
        color: dark ? C.accent6 : C.text2, margin: 0 } } },
    ],
    slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: dark ? "B8C4D6" : "4A5568", align: "right" },
  });
}
layout("DARK", true);
layout("LIGHT", false);
pres.defineSlideMaster({ title: "COVER", background: { color: HEX.dk1 }, objects: [] });

// ---------- helpers ----------
function eyebrow(s, text, dark) {
  s.addText(text.toUpperCase(), { x: 0.6, y: 0.22, w: 10, h: 0.32, fontSize: 12, bold: true, charSpacing: 3,
    color: C.accent1, margin: 0, isTextBox: true, objectName: "eyebrow" });
}
function title(s, text) { s.addText(text, { placeholder: "title" }); }
function box(s, name, x, y, w, h, head, sub, o = {}) {
  const dark = o.dark;
  const fill = o.fill || (dark ? C.accent4 : C.background1);
  const line = o.line || (dark ? C.accent1 : C.text1);
  const headColor = o.headColor || (dark ? C.background1 : C.text1);
  const subColor = o.subColor || (dark ? C.accent6 : C.text2);
  const runs = [{ text: head, options: { bold: true, fontSize: o.hs || 16, color: headColor, breakLine: !!sub } }];
  if (sub) runs.push({ text: sub, options: { fontSize: o.ss || 12, color: subColor } });
  s.addText(runs, { shape: pres.shapes.ROUNDED_RECTANGLE, x, y, w, h, rectRadius: 0.08,
    fill: { color: fill }, line: { color: line, width: o.lw || 1.5 }, align: o.align || "center",
    valign: "middle", margin: 4, objectName: "!!" + name });
}
function arrow(s, name, x1, y1, x2, y2, o = {}) {
  s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
    flipH: x2 < x1, flipV: y2 < y1,
    line: { color: o.color || C.accent1, width: o.w || 1.75, endArrowType: o.noHead ? undefined : "triangle",
      dashType: o.dash ? "dash" : "solid" }, objectName: name ? "!!" + name : undefined });
}
function label(s, text, x, y, w, h, o = {}) {
  s.addText(text, { x, y, w, h, fontSize: o.fs || 12, color: o.color || C.text2, align: o.align || "center",
    valign: "middle", margin: 0, isTextBox: true, italic: !!o.italic, bold: !!o.bold, objectName: o.name });
}
function panel(s, name, x, y, w, h, text, dark) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12,
    fill: { color: dark ? C.text1 : C.background2 }, line: { color: dark ? "5B6F8F" : "C9D2DE", width: 1, dashType: "dash" },
    objectName: "!!" + name });
  label(s, text, x + 0.15, y + 0.06, w - 0.3, 0.3, { fs: 11, bold: true, color: C.accent1, align: "left", name: "!!" + name + "_l" });
}
// Speaking order (section 07 of complete-project-defense): A opens, Docker, Kubernetes, B monitoring, Kareem CI/CD,
// B Terraform, Kareem Ansible, A evidence, Kubernetes runs the demo, B limits, A closes. Replace [..] with names.
const A = "[Member A] (opening, app, Nginx)", DK = "[Docker member]", K8 = "[Kubernetes member]",
  B = "[Member B] (monitoring, Terraform/AWS)", KS = "Kareem (CI/CD + Ansible)";
const OVR = [
  { who: A, time: "1:00" }, { who: A, time: "1:00" }, { who: A, time: "0:45" }, { who: A, time: "0:45" },
  { who: A, time: "1:00" },
  { who: A, time: "1:00" },
  { who: A, time: "0:45", next: "Hand over to the Docker member: to run this shop anywhere, every service is packaged as an image." },
  { who: DK, time: "1:30", next: "Hand over to the Kubernetes member: images alone do not restart, scale or update themselves." },
  { who: K8, time: "2:00", next: "Hand over to Member B: how do we know all of this is healthy? Monitoring." },
  { who: B, time: "1:30", next: "Hand over to Kareem: these exact numbers are what Jenkins asks before it accepts a release." },
  { who: KS, time: "1:45" },
  { who: KS + "; the Kubernetes member's readiness probe is rollback layer 1", time: "1:45",
    next: "Hand over to Member B: all of this runs on the laptop; the next step is the same platform on AWS, described as code." },
  { who: B, time: "1:45", next: "Hand over to Kareem: Terraform delivers empty servers and writes their addresses into a file that Ansible reads." },
  { who: KS, time: "1:15", next: "Hand over to Member A: this is what we built; here is what we measured." },
  { who: A, time: "0:45", next: "Now we show it live (Kubernetes member at the keyboard, Member A narrating)." },
  { who: K8 + " runs the demo; " + A + " narrates", time: "5:00", next: "Hand over to Member B: what is still missing, said plainly." },
  { who: B, time: "1:00", next: "Hand over to Member A for the conclusion." },
  { who: A, time: "0:45", next: "Open questions; route each question to the member who owns the topic." },
];
const WHO = OVR.map(o => o.who);
let noteN = 0;
function notes(s, n) {
  const who = WHO[noteN++] || "Team";
  s.addNotes([
    `PRESENTER: ${who}`,
    `TIME: ${(OVR[noteN - 1] || {}).time || n.time}`,
    `MESSAGE: ${n.msg}`,
    `SCRIPT: ${n.script}`,
    `EMPHASIZE: ${n.terms}`,
    `POINT TO: ${n.point}`,
    `DO NOT CLAIM: ${n.dont}`,
    `TRANSITION: ${(OVR[noteN - 1] || {}).next || n.next}`,
    `LIKELY QUESTIONS: ${n.q}`,
  ].join("\n\n"));
}
let section = "";
function slide(master, sec) {
  if (sec !== section) { pres.addSection({ title: sec }); section = sec; }
  return pres.addSlide({ masterName: master, sectionTitle: sec });
}

// ================= 1 COVER =================
let s = slide("COVER", "Opening");
s.addImage({ data: LOGO, x: 0.8, y: 0.82, w: 0.55, h: 0.55, altText: "Project logo: a parcel mark" });
s.addText("DEPI · DevOps Specialization · Team 2", { x: 1.55, y: 0.9, w: 11, h: 0.4, fontSize: 14, bold: true,
  charSpacing: 3, color: C.accent1, margin: 0, isTextBox: true });
s.addText("Automated E-Commerce\nDeployment Platform", { x: 0.8, y: 1.6, w: 11.5, h: 2.2, fontFace: "Cambria",
  fontSize: 54, bold: true, color: C.background1, margin: 0, isTextBox: true, valign: "top" });
s.addText("From a Git commit to a running, monitored, auto-scaling shop, with an automatic way back when a release goes wrong.",
  { x: 0.8, y: 3.95, w: 10.5, h: 0.9, fontSize: 20, color: C.accent6, margin: 0, isTextBox: true });
const pipe = ["commit", "build", "test", "deploy", "verify", "observe"];
pipe.forEach((p, i) => {
  box(s, "cov_" + i, 0.8 + i * 1.95, 5.25, 1.6, 0.55, p, null, { dark: true, hs: 14, line: i === 4 ? C.accent2 : C.accent1 });
  if (i < pipe.length - 1) arrow(s, null, 2.4 + i * 1.95, 5.525, 2.75 + i * 1.95, 5.525);
});
s.addText("Kareem Salah · Hesham Mohamed · Ahmed Refat · Ahmed Mohamed Awaad · Ahmed Osama    |    Instructor: Ahmed Gamil",
  { x: 0.8, y: 6.55, w: 11.8, h: 0.4, fontSize: 13, color: C.accent6, margin: 0, isTextBox: true });
notes(s, { time: "0:45",
  msg: "We built the platform that ships an online shop safely; the shop itself was provided.",
  script: "Good evening. We are Team 2 from the DEPI DevOps track. Our project is an automated deployment platform for an e-commerce system. The shop code was given to us; everything you will see around it, from containers to Kubernetes, CI/CD, monitoring, rollback and infrastructure as code, is our work. The strip at the bottom is the whole story in six words.",
  terms: "deployment platform, provided application, DevOps lifecycle",
  point: "The six-step strip; 'verify' is highlighted because automatic verification and rollback is our strongest part.",
  dont: "Do not say we wrote the shop application.",
  next: "Let us start with why this matters: when do online shops actually go down?",
  q: "'Who wrote the app?' Provided by the course; our scope is the platform. 'Who did what?' Use the team ownership matrix the team agreed." });

// ================= 2 PROBLEM =================
s = slide("LIGHT", "Problem");
eyebrow(s, "The problem");
title(s, "Releases are when shops go down");
s.addText("Most outages are self-inflicted: a change is shipped, something breaks, and it takes people too long to notice and undo it.",
  { x: 0.6, y: 1.65, w: 4.6, h: 2.2, fontFace: "Cambria", fontSize: 22, color: C.text1, margin: 0, isTextBox: true, valign: "top" });
s.addText("Our goal: make shipping boring.", { x: 0.6, y: 4.2, w: 4.6, h: 0.5, fontSize: 18, bold: true, color: C.accent1, margin: 0, isTextBox: true });
const probs = [
  ["A broken release reaches customers", "and nobody can undo it quickly"],
  ["A sale or campaign spikes traffic", "but the number of servers is fixed"],
  ["Payment starts failing silently", "customers notice before the team does"],
  ["Every machine is set up by hand", "so environments drift and cannot be rebuilt"],
];
probs.forEach((p, i) => {
  const y = 1.65 + i * 1.2;
  s.addShape(pres.shapes.OVAL, { x: 5.9, y: y + 0.12, w: 0.6, h: 0.6, fill: { color: C.accent3 }, line: { color: C.accent3 } });
  label(s, String(i + 1), 5.9, y + 0.12, 0.6, 0.6, { fs: 18, bold: true, color: C.background1 });
  s.addText([{ text: p[0], options: { bold: true, fontSize: 18, color: C.text1, breakLine: true } },
    { text: p[1], options: { fontSize: 15, color: C.text2 } }],
    { x: 6.75, y, w: 5.95, h: 0.85, margin: 0, isTextBox: true, valign: "middle" });
});
notes(s, { time: "1:15",
  msg: "The risky moment is the release, so the platform focuses on safe, verified, reversible releases.",
  script: "Online shops rarely go down on their own. They go down when someone changes something. Four situations drive our design: a broken release that cannot be undone quickly, a traffic spike on a fixed number of servers, a payment service failing without anyone noticing, and servers set up by hand so no two environments are the same. Each of these maps to one part of our platform.",
  terms: "release risk, environment drift, observability",
  point: "Walk the four numbered rows; each will come back later.",
  dont: "Do not quote industry outage statistics; we did not research or measure them.",
  next: "So what exactly did we commit to deliver? Here are the targets.",
  q: "'Is this a real company problem?' It is the general release-safety problem; we did not run a business study." });

// ================= 3 REQUIREMENTS =================
s = slide("LIGHT", "Problem");
eyebrow(s, "Requirements");
title(s, "Each risk became a measurable target");
const rows = [
  ["Risk", "Target", "Mechanism", "Where"],
  ["Broken release", "Zero downtime; roll back if 5xx > 5%", "Rolling update + readiness; metric gate", "k8s/base/web.yaml · Jenkinsfile"],
  ["Traffic spike", "2–6 pods at 60% CPU (4 locally)", "Horizontal Pod Autoscaler", "k8s/base/hpa.yaml"],
  ["Silent failures", "4 alerts, 2 dashboards", "Prometheus + Grafana", "monitoring/"],
  ["Abuse of payment", "10 req/s, burst 20, then 429", "Nginx limit_req", "nginx/default.conf"],
  ["Hand-built servers", "Whole AWS stack from code", "Terraform + Ansible", "terraform/ · ansible/"],
];
s.addTable(rows.map((r, i) => r.map((c, j) => ({ text: c, options: {
  bold: i === 0 || j === 0, color: i === 0 ? HEX.lt1 : (j === 3 ? HEX.dk2 : HEX.dk1),
  fill: { color: i === 0 ? HEX.dk1 : (i % 2 ? "FFFFFF" : HEX.lt2) }, fontSize: j === 3 ? 13 : 15,
  fontFace: j === 3 ? "Courier New" : undefined } }))),
  { x: 0.6, y: 1.7, w: 12.1, colW: [2.3, 3.4, 3.3, 3.1], rowH: 0.62, border: { type: "solid", color: "C9D2DE", pt: 0.75 }, valign: "middle", margin: 0.08 });
label(s, "Every target is checked by a script or a pipeline stage, not by eye.", 0.6, 5.75, 12.1, 0.4, { fs: 15, italic: true, align: "left" });
notes(s, { time: "1:15",
  msg: "Each business risk has a number, a mechanism and a file that implements it.",
  script: "We turned each risk into something we can measure. Zero downtime and automatic rollback when more than five percent of requests fail. Autoscaling from two to six pods at sixty percent CPU, capped at four on our laptop. Four alerts and two dashboards. A rate limit on the payment API. And the whole AWS environment described as code. The right column tells you which file to open if you want to check.",
  terms: "KPI, readiness probe, metric gate, HPA, rate limiting, infrastructure as code",
  point: "The 'Where' column; offer to open any file.",
  dont: "Do not claim the AWS row was applied to real AWS. It was verified on an emulator.",
  next: "Before the platform, a quick look at the shop we had to ship.",
  q: "'Why 60%?' It leaves headroom for spikes while pods start; the exact value was a design choice, not measured. 'Why 5%?' Same: a common error budget threshold for a demo." });

// ================= 4 THE SHOP =================
s = slide("DARK", "Solution");
eyebrow(s, "What we had to ship");
title(s, "A small shop made of four services");
const svc = [
  ["web", "Flask storefront", "page, cart, checkout"],
  ["search", "Product catalogue", "list + search"],
  ["payment", "Mock payments", "orders, stock, 402 decline"],
  ["db", "PostgreSQL 16", "products · orders"],
];
svc.forEach((v, i) => box(s, "svc_" + v[0], 0.9 + i * 3.05, 2.4, 2.6, 1.7, v[0], v[1] + "\n" + v[2], { dark: true, hs: 22, ss: 14 }));
label(s, "Provided application code (Python 3.12, Flask, gunicorn). Our work is everything around it.", 0.6, 4.65, 12.1, 0.5,
  { fs: 18, color: C.accent6, align: "left" });
label(s, "Built-in switches for demos: ERROR_RATE (payment returns 500)  ·  FAIL_READY (web never becomes ready)  ·  CPU_WORK (search burns CPU)",
  0.6, 5.35, 12.1, 0.5, { fs: 14, color: C.accent2, align: "left" });
notes(s, { time: "1:00",
  msg: "Four provided services; we treat them as a black box with health endpoints, metrics and failure switches.",
  script: "The shop has four parts. Web is the storefront with the page, the cart and checkout. Search serves the product catalogue. Payment is a mock payment service that writes orders and reduces stock; any card ending in four zeros is declined. And PostgreSQL stores products and orders. Every service exposes health, readiness and Prometheus metrics, and has switches we use to break it on purpose during demos.",
  terms: "microservices, health endpoint, readiness, metrics endpoint, failure injection",
  point: "The four boxes; then the orange line of demo switches.",
  dont: "Do not describe real payment processing: payment is a mock. No user accounts exist.",
  next: "Now watch where these four boxes live in the platform.",
  q: "'Is there authentication?' No, the provided app has none. 'Is the payment method stored?' No, it is a demo label only." });

// ================= 5 ARCHITECTURE (morph from 4) =================
s = slide("DARK", "Architecture");
eyebrow(s, "Architecture");
title(s, "Four layers: ship, run, observe, provision");
panel(s, "band_ship", 0.6, 1.45, 12.13, 1.2, "SHIP · Jenkins CI/CD", true);
const ship = [["Git + PR", "branch per part"], ["Jenkins", "7 stages"], ["Registry", "tag = git SHA"], ["kubectl apply -k", "Kustomize overlay"]];
ship.forEach((v, i) => { box(s, "ship_" + i, 1.0 + i * 3.0, 1.8, 2.4, 0.7, v[0], v[1], { dark: true, hs: 14, ss: 11 });
  if (i < 3) arrow(s, null, 3.4 + i * 3.0, 2.15, 4.0 + i * 3.0, 2.15); });
panel(s, "band_run", 0.6, 2.85, 12.13, 2.0, "RUN · Kubernetes namespace shop (k3d locally, k3s on EC2)", true);
box(s, "users", 0.9, 3.45, 1.2, 0.8, "Users", null, { dark: true, hs: 14, line: C.accent6 });
box(s, "nginx", 2.6, 3.3, 1.9, 1.1, "nginx", "edge proxy", { dark: true, hs: 15, ss: 11, line: C.accent2 });
box(s, "svc_web", 5.0, 3.3, 1.9, 1.1, "web", "HPA 2–6", { dark: true, hs: 15, ss: 11 });
box(s, "svc_search", 7.4, 3.0, 1.9, 0.75, "search", "HPA 2–6", { dark: true, hs: 14, ss: 11 });
box(s, "svc_payment", 7.4, 3.95, 1.9, 0.75, "payment", "2 replicas", { dark: true, hs: 14, ss: 11 });
box(s, "svc_db", 9.9, 3.3, 2.5, 1.1, "db", "PostgreSQL / RDS", { dark: true, hs: 15, ss: 11 });
arrow(s, "a_un", 2.1, 3.85, 2.6, 3.85); arrow(s, "a_nw", 4.5, 3.85, 5.0, 3.85);
arrow(s, "a_ws", 6.9, 3.6, 7.4, 3.375); arrow(s, "a_wp", 6.9, 4.1, 7.4, 4.325);
arrow(s, "a_sd", 9.3, 3.375, 9.9, 3.6); arrow(s, "a_pd", 9.3, 4.325, 9.9, 4.1);
panel(s, "band_obs", 0.6, 5.05, 5.95, 1.6, "OBSERVE", true);
box(s, "prom", 1.0, 5.55, 2.3, 0.8, "Prometheus", "4 alerts", { dark: true, hs: 14, ss: 11 });
box(s, "graf", 3.9, 5.55, 2.3, 0.8, "Grafana", "2 dashboards", { dark: true, hs: 14, ss: 11 });
arrow(s, null, 3.3, 5.95, 3.9, 5.95);
panel(s, "band_prov", 6.78, 5.05, 5.95, 1.6, "PROVISION · AWS eu-central-1", true);
box(s, "tf", 7.2, 5.55, 2.3, 0.8, "Terraform", "VPC EC2 RDS S3 ALB", { dark: true, hs: 14, ss: 11 });
box(s, "ans", 10.1, 5.55, 2.3, 0.8, "Ansible", "k3s + config", { dark: true, hs: 14, ss: 11 });
arrow(s, null, 9.5, 5.95, 10.1, 5.95);
notes(s, { time: "1:45",
  msg: "The platform has four layers, all stored as code in one repository.",
  script: "Here is the whole platform. The four services moved into the RUN layer, which is a Kubernetes namespace called shop. In front of them we added Nginx as the single entry point. Above it, the SHIP layer: a pull request lands in Git, Jenkins runs seven stages, pushes an image tagged with the commit hash, and applies the manifests with Kustomize. Below, OBSERVE: Prometheus scrapes every service and Grafana shows dashboards. And PROVISION: Terraform builds the AWS network, servers, database, storage and load balancer, then Ansible turns those servers into a Kubernetes cluster.",
  terms: "namespace, edge proxy, image tag, Kustomize overlay, scrape",
  point: "Follow the four bands top to bottom; point at Nginx as the only door in.",
  dont: "Do not say the AWS layer is running. Terraform was applied on a local AWS emulator only; Ansible was checked statically.",
  next: "Let us zoom into the RUN layer and follow one request.",
  q: "'Why Kubernetes for four services?' The requirements were zero downtime, autoscaling and self-healing; k3s keeps it light. 'Why Nginx and not an Ingress controller?' Community ingress-nginx was retired in March 2026." });

// ================= 6 REQUEST PATH (morph zoom) =================
s = slide("DARK", "Architecture");
eyebrow(s, "Zoom: one request");
title(s, "Every request enters through Nginx");
box(s, "users", 0.6, 3.35, 1.1, 0.9, "Users", null, { dark: true, hs: 15, line: C.accent6 });
box(s, "nginx", 2.3, 3.1, 2.4, 1.4, "nginx ×2", ":8080 · retries · headers", { dark: true, hs: 18, ss: 12, line: C.accent2 });
box(s, "svc_web", 5.5, 3.1, 2.3, 1.4, "web", ":8080 · HPA 2–6", { dark: true, hs: 18, ss: 12 });
box(s, "svc_search", 8.6, 1.75, 2.1, 1.2, "search", ":8081 · HPA 2–6", { dark: true, hs: 17, ss: 12 });
box(s, "svc_payment", 8.6, 4.65, 2.1, 1.2, "payment", ":8082 · 2 pods", { dark: true, hs: 17, ss: 12 });
box(s, "svc_db", 11.2, 3.1, 1.55, 1.4, "db", ":5432", { dark: true, hs: 18, ss: 12 });
arrow(s, "a_un", 1.7, 3.8, 2.3, 3.8); arrow(s, "a_nw", 4.7, 3.8, 5.5, 3.8);
arrow(s, "a_ws", 7.8, 3.45, 8.6, 2.35); arrow(s, "a_wp", 7.8, 4.15, 8.6, 5.25);
arrow(s, "a_sd", 10.7, 2.35, 11.2, 3.45); arrow(s, "a_pd", 10.7, 5.25, 11.2, 4.15);
arrow(s, "a_ns", 4.2, 3.1, 8.6, 2.05, { dash: true, color: C.accent6 });
arrow(s, "a_np", 4.2, 4.5, 8.6, 5.55, { dash: true, color: C.accent6 });
label(s, "/  → web", 4.75, 3.85, 0.75, 0.35, { fs: 11, color: C.accent6 });
label(s, "/api/search/", 5.6, 2.15, 1.6, 0.3, { fs: 11, color: C.accent6 });
label(s, "/api/payment/  10 r/s, burst 20 → 429", 4.4, 5.6, 3.6, 0.3, { fs: 11, color: C.accent2 });
label(s, "GET /products, /search", 8.6, 3.0, 2.3, 0.3, { fs: 11, color: C.accent6, align: "left" });
label(s, "POST /pay per cart line", 8.6, 4.3, 2.3, 0.3, { fs: 11, color: C.accent6, align: "left" });
label(s, "Note: web calls payment directly inside the cluster, so the rate limit protects the public /api/payment/ path, not storefront checkouts.",
  0.6, 6.25, 12.1, 0.5, { fs: 13, color: C.accent6, align: "left", italic: true });
notes(s, { time: "1:30",
  msg: "Nginx is the only public entry point; services talk to each other by Kubernetes DNS names.",
  script: "Zooming into the RUN layer. A browser request reaches Nginx, which runs two replicas. Slash goes to the storefront, slash api slash search to the search service, and slash api slash payment to payment with a rate limit of ten requests per second and a burst of twenty; above that Nginx answers 429. The storefront itself calls search for products and calls payment once per cart line at checkout. Search and payment talk to PostgreSQL. Inside the cluster they find each other through Service names like search colon 8081.",
  terms: "reverse proxy, upstream, Service DNS, ClusterIP, rate limit, 429",
  point: "Solid arrows are the storefront path; dashed arrows are the public API paths through Nginx.",
  dont: "Do not claim the rate limit protects checkout from the storefront; it does not (internal call).",
  next: "What happens when a shopper presses Place order?",
  q: "'How does Nginx load balance?' The Service name resolves to the pods and Kubernetes spreads connections; Nginx also retries on 502/503. 'Why keepalive upstreams?' Reuse TCP connections." });

// ================= 7 CHECKOUT + DATA =================
s = slide("LIGHT", "Architecture");
eyebrow(s, "Application workflow");
title(s, "Checkout: from cart to an order row");
const steps = [
  ["Cart in the browser", "localStorage, count and total; nothing on the server yet"],
  ["POST /checkout to web", "method must be card, cod, bank or wallet; 1–20 lines"],
  ["web → payment /pay", "one call per cart line"],
  ["payment locks the product row", "SELECT … FOR UPDATE, check stock (409), card 0000 → 402"],
  ["Order written", "UPDATE stock, INSERT INTO orders, return order_id"],
];
steps.forEach((v, i) => {
  const y = 1.6 + i * 0.95;
  s.addShape(pres.shapes.OVAL, { x: 0.6, y: y + 0.1, w: 0.55, h: 0.55, fill: { color: C.accent1 }, line: { color: C.accent1 } });
  label(s, String(i + 1), 0.6, y + 0.1, 0.55, 0.55, { fs: 16, bold: true, color: C.background1 });
  s.addText([{ text: v[0], options: { bold: true, fontSize: 16, color: C.text1, breakLine: true } },
    { text: v[1], options: { fontSize: 13, color: C.text2 } }], { x: 1.35, y, w: 5.6, h: 0.78, margin: 0, isTextBox: true, valign: "middle" });
  if (i < 4) s.addShape(pres.shapes.LINE, { x: 0.875, y: y + 0.65, w: 0, h: 0.4, line: { color: C.accent5, width: 1.5 } });
});
function table(x, y, name, cols) {
  s.addText([{ text: name, options: { bold: true, fontSize: 15, color: HEX.lt1 } }], { shape: pres.shapes.RECTANGLE, x, y, w: 2.5, h: 0.45,
    fill: { color: C.text1 }, line: { color: C.text1 }, align: "center", valign: "middle", margin: 0 });
  s.addText(cols.map((c, i) => ({ text: c, options: { fontSize: 12, color: C.text1, fontFace: "Courier New", breakLine: i < cols.length - 1 } })),
    { shape: pres.shapes.RECTANGLE, x, y: y + 0.45, w: 2.5, h: 0.32 * cols.length + 0.2, fill: { color: C.background1 },
      line: { color: C.text1, width: 1 }, valign: "top", margin: 6 });
}
table(7.5, 1.9, "products", ["id PK", "name", "description", "price", "image", "stock"]);
table(10.2, 1.9, "orders", ["id PK", "product_id FK", "quantity", "amount", "created_at"]);
arrow(s, null, 10.2, 3.15, 10.0, 3.15, { color: C.text1 });
label(s, "1 product → many orders", 7.5, 4.65, 5.2, 0.35, { fs: 13, align: "left" });
label(s, "Schema + 12 seed products in one idempotent init.sql. The payment method is not stored: it is a demo label.",
  7.5, 5.15, 5.2, 0.9, { fs: 13, align: "left", italic: true });
notes(s, { time: "1:15",
  msg: "Checkout is a chain of HTTP calls ending in one database transaction per line, with a row lock to stop overselling.",
  script: "The cart lives in the browser, so nothing is stored until checkout. When the shopper places the order, the storefront validates the payment method and the cart, then calls the payment service once for each line. Payment locks the product row with SELECT FOR UPDATE, checks stock, declines test cards ending in zeros with HTTP 402, then reduces stock and writes an order row in the same transaction. The database has just two tables, products and orders, created by one idempotent SQL file.",
  terms: "transaction, row lock, foreign key, idempotent, HTTP status codes 402/409",
  point: "Step 4 and the FK arrow between the two tables.",
  dont: "Do not say the payment method is saved or that real payments happen. Do not claim overselling was load-tested.",
  next: "That is the application. Now the platform, starting with how each service is packaged.",
  q: "'Why one call per line?' Payment API takes one product per request (provided). 'What if one line fails?' Others still succeed; response lists paid and failed lines; 502 only if all fail with 5xx." });

// ================= 8 DOCKER =================
s = slide("LIGHT", "Platform");
eyebrow(s, "Part 1 · Packaging");
title(s, "Small, non-root images, one compose file");
box(s, "dk_build", 0.6, 1.8, 3.0, 1.5, "Stage 1 · builder", "python:3.12-slim\npip install → /install", { hs: 16, ss: 13 });
box(s, "dk_run", 4.4, 1.8, 3.0, 1.5, "Stage 2 · runtime", "deps + app.py only\nUSER 10001 · HEALTHCHECK", { hs: 16, ss: 13, line: C.accent1 });
arrow(s, null, 3.6, 2.55, 4.4, 2.55, { color: C.text1 });
label(s, "COPY --from=builder", 3.0, 1.35, 2.0, 0.35, { fs: 11 });
box(s, "dk_img", 2.5, 3.85, 3.0, 0.9, "ecom-web:<git sha>", "never latest", { hs: 15, ss: 12, fill: C.background2 });
arrow(s, null, 5.9, 3.3, 5.0, 3.85, { color: C.text1 });
label(s, "gunicorn: 1 worker × 8 threads, so Prometheus counters stay correct; we scale with pods.", 0.6, 5.1, 6.8, 0.8, { fs: 14, align: "left" });
const comp = [
  ["Only nginx publishes a port", "web, search, payment and db are internal"],
  ["Health-gated startup", "depends_on: service_healthy, pg_isready"],
  ["Password required", "DB_PASSWORD from git-ignored docker/.env"],
  ["Same images in the pipeline", "Build + Test stages use this file"],
];
comp.forEach((c, i) => s.addText([{ text: c[0], options: { bold: true, fontSize: 16, color: C.text1, breakLine: true } },
  { text: c[1], options: { fontSize: 13, color: C.text2 } }], { x: 8.0, y: 1.75 + i * 1.05, w: 4.7, h: 0.85, margin: 0, isTextBox: true, valign: "middle" }));
label(s, "docker/docker-compose.yml", 8.0, 6.05, 4.7, 0.35, { fs: 12, align: "left", color: C.accent1 });
notes(s, { time: "1:00",
  msg: "Images are small, non-root and traceable to a commit; compose runs the whole shop on one machine.",
  script: "Each service uses a two-stage Dockerfile. The first stage installs Python packages; the second copies only those packages and the app, runs as an unprivileged user and has a health check. Images are tagged with the Git commit hash, never latest, so we always know what is running. We run gunicorn with one worker and eight threads because the Prometheus client counts per process. Compose starts the whole shop locally; only Nginx is exposed, and the database password must come from a git-ignored file.",
  terms: "multi-stage build, non-root, HEALTHCHECK, image tag, docker compose, depends_on",
  point: "The two stages and the image tag box; then the four compose facts.",
  dont: "Do not say images are scanned for vulnerabilities or pinned by digest; they are not.",
  next: "Containers alone do not heal or scale. That is Kubernetes' job.",
  q: "'Image vs container?' Template vs running instance. 'Why slim and not alpine?' Python wheels and debugging; trade-off is size." });

// ================= 9 KUBERNETES =================
s = slide("DARK", "Platform");
eyebrow(s, "Part 3 · Kubernetes");
title(s, "Self-healing and autoscaling");
const k8 = [
  ["Probes", "readiness /ready gates traffic · liveness /health restarts"],
  ["Rolling update", "maxSurge 1 · maxUnavailable 0 · 5 revisions kept"],
  ["HPA", "web + search · 60% of 100m CPU request · 2–6 pods"],
  ["PDB + Kustomize", "minAvailable 1 · base + local / aws overlays"],
];
k8.forEach((c, i) => s.addText([{ text: c[0], options: { bold: true, fontSize: 17, color: C.background1, breakLine: true } },
  { text: c[1], options: { fontSize: 13, color: C.accent6 } }], { x: 0.6, y: 1.7 + i * 1.1, w: 4.9, h: 0.9, margin: 0, isTextBox: true, valign: "middle" }));
const times = ["14:41:06","14:41:16","14:41:27","14:41:37","14:41:48","14:41:59","14:42:09","14:42:19","14:42:30","14:42:41","14:42:51","14:43:02","14:43:12","14:43:23","14:43:33","14:43:43","14:43:54","14:44:04","14:44:15","14:44:25","14:44:35","14:44:46","14:44:56","14:45:07","14:45:17","14:45:27"];
const cpu = [4,4,29,244,244,247,251,251,144,141,127,127,134,127,127,57,4,4,3,4,3,3,3,5,5,4];
s.addChart(pres.charts.LINE, [{ name: "search CPU % of request", labels: times.map((t, i) => (i % 5 === 0 ? t.slice(0, 5) : "")), values: cpu }], {
  x: 5.9, y: 1.55, w: 6.8, h: 4.2, showTitle: true, title: "Rehearsal 4 Dec: search CPU under hey load", titleColor: "F7F8FA",
  titleFontSize: 13, titleFontFace: "+mn-lt", chartColors: ["F5A623"], lineSize: 2.5, lineDataSymbol: "none",
  catAxisLabelColor: "B8C4D6", valAxisLabelColor: "B8C4D6", catAxisLabelFontSize: 10, valAxisLabelFontSize: 10,
  catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", valGridLine: { color: "2A3B57", size: 0.5 },
  catGridLine: { style: "none" }, showLegend: false, catAxisLabelRotate: 0, valAxisMaxVal: 300, valAxisTitle: "% of CPU request", showValAxisTitle: true, valAxisTitleColor: "B8C4D6", valAxisTitleFontSize: 10 });
s.addText([{ text: "2 → 4 pods", options: { bold: true, fontSize: 26, color: C.accent2, breakLine: true } },
  { text: "at 14:41:59, when CPU passed 240%", options: { fontSize: 13, color: C.accent6 } }],
  { x: 5.9, y: 5.85, w: 3.6, h: 0.9, margin: 0, isTextBox: true });
s.addText([{ text: "120 s", options: { bold: true, fontSize: 26, color: C.background1, breakLine: true } },
  { text: "scale-down stabilization window", options: { fontSize: 13, color: C.accent6 } }],
  { x: 9.6, y: 5.85, w: 3.1, h: 0.9, margin: 0, isTextBox: true });
notes(s, { time: "1:45",
  msg: "Kubernetes keeps capacity up during changes and adds pods under load; we measured it.",
  script: "Four mechanisms. Readiness probes decide when a pod receives traffic; liveness probes restart a stuck one. Rolling updates add one new pod at a time and never remove an old one before the new one is ready. The Horizontal Pod Autoscaler watches CPU against the 100 millicore request and targets sixty percent, between two and six pods, four on our laptop. The chart is real data from our rehearsal: when load started, search CPU jumped past two hundred forty percent and the HPA doubled the pods from two to four. When load stopped, it waits a 120-second stabilization window before removing pods, so it does not flap.",
  terms: "readiness vs liveness, maxUnavailable, resource requests, HPA, stabilization window, PodDisruptionBudget",
  point: "The CPU spike in the chart and the '2 → 4 pods' callout.",
  dont: "Do not claim scale to 6 locally (cap is 4). Do not say scale-down is instant.",
  next: "Now the pipeline that puts new versions into this cluster.",
  q: "'Why did you remove replicas from the YAML?' The HPA owns it; apply would reset it. 'Why does search burn CPU?' The provided app adds CPU_WORK so CPU autoscaling is visible." });

// ================= 10 OBSERVABILITY (moved before CI/CD: the metric gate in slide 12 reads these metrics) =================
s = slide("DARK", "Platform");
eyebrow(s, "Part 4 · Observability");
title(s, "One set of metrics, three consumers");
box(s, "ob_src", 0.6, 1.9, 2.6, 1.2, "/metrics", "web · search · payment\nnginx exporter", { dark: true, hs: 17, ss: 12 });
box(s, "ob_prom", 4.0, 1.9, 2.6, 1.2, "Prometheus", "scrape 15 s · keep 2 days", { dark: true, hs: 17, ss: 12, line: C.accent2 });
arrow(s, null, 3.2, 2.5, 4.0, 2.5);
const cons = [["Grafana", "Golden Signals · Scaling"], ["4 alert rules", "Alertmanager (no receiver yet)"], ["Jenkins metric gate", "via Kubernetes API proxy"]];
cons.forEach((c, i) => { box(s, "ob_c" + i, 7.5, 1.55 + i * 0.75, 2.9, 0.62, c[0], c[1], { dark: true, hs: 13, ss: 10 });
  arrow(s, null, 6.6, 2.5, 7.5, 1.86 + i * 0.75); });
const alerts = [["Alert", "Fires when"], ["ShopHighErrorRate", "5xx > 5% over 5 min, for 2 min"], ["ShopPodCrashLooping", "> 2 restarts in 10 min"],
  ["ShopTargetDown", "a target cannot be scraped, 2 min"], ["ShopHPAMaxedOut", "HPA at max replicas for 5 min"]];
s.addTable(alerts.map((r, i) => r.map(c => ({ text: c, options: { fontSize: 13, bold: i === 0, color: i === 0 ? HEX.dk1 : HEX.lt1,
  fill: { color: i === 0 ? HEX.accent6 : HEX.accent4 } } }))), { x: 0.6, y: 4.0, w: 6.4, colW: [2.6, 3.8], rowH: 0.42,
  border: { type: "solid", color: "2A3B57", pt: 0.75 }, valign: "middle", margin: 0.07 });
label(s, "Alert test, rehearsal 4 Dec (ERROR_RATE=0.3)", 7.5, 4.0, 5.2, 0.4, { fs: 13, color: C.accent6, align: "left" });
const tl = [["inactive", "14:48:26", "5B6F8F"], ["pending", "14:49:07", "F5A623"], ["firing", "14:51:07", "C2410C"]];
tl.forEach((t, i) => { s.addText(t[0], { shape: pres.shapes.ROUNDED_RECTANGLE, x: 7.5 + i * 1.75, y: 4.6, w: 1.6, h: 0.6, rectRadius: 0.08,
  fill: { color: t[2] }, line: { color: t[2] }, fontSize: 15, bold: true, color: i === 1 ? HEX.dk1 : HEX.lt1, align: "center", valign: "middle" });
  label(s, t[1], 7.5 + i * 1.75, 5.25, 1.6, 0.35, { fs: 12, color: C.accent6 }); });
label(s, "pending → firing took 2 minutes: exactly the rule's for: 2m", 7.5, 5.75, 5.2, 0.5, { fs: 13, color: C.background1, align: "left" });
notes(s, { time: "1:15",
  msg: "Every service reports the same request metrics; dashboards, alerts and the pipeline all read them.",
  script: "Each service exposes request counts and latency on slash metrics, and Nginx has an exporter sidecar. Prometheus, installed with the kube-prometheus-stack chart, scrapes every fifteen seconds and keeps two days. Three things read those metrics: two Grafana dashboards built as code, four alert rules, and the Jenkins metric gate. We tested the main alert by making payment fail thirty percent of requests: it went pending after about forty seconds and firing exactly two minutes later, because the rule waits two minutes to avoid false alarms.",
  terms: "scrape, ServiceMonitor, PromQL rate, golden signals, pending vs firing",
  point: "The arrow from Prometheus to the metric gate, then the three-step timeline.",
  dont: "Do not say alerts send emails or Slack messages; no receiver is configured. Do not claim central logging.",
  next: "Everything so far runs on our laptop. Here is how the same platform is described for AWS.",
  q: "'What are the golden signals?' Latency, traffic, errors, saturation. 'Why pending first?' The for: 2m duration." });

// ================= 11 CI/CD =================
s = slide("LIGHT", "Platform");
eyebrow(s, "Part 5 · CI/CD");
title(s, "Seven stages from commit to verified deploy");
const st = [["Checkout", "tag = short SHA"], ["Lint", "hadolint · kustomize · py_compile · terraform fmt"], ["Build", "docker compose build"],
  ["Test", "compose smoke test, purchase + 402"], ["Push", "registry : SHA"], ["Deploy", "set image · kubectl apply -k"], ["Verify", "rollout · smoke · metric gate"]];
st.forEach((v, i) => { box(s, "st_" + i, 0.6 + i * 1.75, 2.6, 1.5, 0.9, (i + 1) + " " + v[0], null, { hs: 15, line: i === 6 ? C.accent2 : C.text1 });
  if (i < 6) arrow(s, null, 2.1 + i * 1.75, 3.05, 2.35 + i * 1.75, 3.05, { color: C.text1 });
  label(s, v[1], 0.6 + i * 1.75, 3.6, 1.5, 0.9, { fs: 11 }); });
label(s, "Trigger: Jenkins polls Git every 2 minutes · one build at a time · 40 min timeout", 0.6, 1.75, 12.1, 0.45, { fs: 15, align: "left" });
const jobs = ["shop-pipeline", "shop-rollback", "infra-apply", "infra-emulator", "infra-destroy · 23:00 nightly"];
jobs.forEach((j, i) => box(s, "job_" + i, 0.6 + i * 2.45, 5.2, 2.25, 0.6, j, null, { hs: 12, fill: C.background2, line: C.accent5, lw: 1 }));
label(s, "5 jobs defined as code (JCasC + Job DSL). Builds #1 and #2 ran all 7 stages green on 26 Nov.", 0.6, 6.0, 12.1, 0.4, { fs: 13, align: "left", italic: true });
notes(s, { time: "1:45",
  msg: "Every change goes through the same seven automated stages; cheap checks come first.",
  script: "Jenkins checks Git every two minutes. Checkout tags the build with the short commit hash. Lint runs fast static checks: Dockerfile linting, building both Kustomize overlays, compiling the Python, Terraform formatting, and checking that the Nginx config copies match. Build creates all images once. Test starts the whole shop in compose and runs a smoke test including a real purchase and a declined card. Push sends the images to the registry. Deploy points the overlay at the new tag and applies it. Verify waits for the rollout, runs a smoke test through Nginx and watches the error rate. Jenkins itself is configured as code with five jobs.",
  terms: "CI, CD, fail fast, build once, immutable tag, configuration as code",
  point: "Left to right across the stages; Verify is highlighted for the next slide.",
  dont: "Do not say images go to Docker Hub today: without credentials the pipeline uses the local k3d registry. Do not claim unit tests.",
  next: "Verify is where a bad release gets stopped. Let us open it.",
  q: "'Why Jenkins, not GitHub Actions?' Course tool, runs next to our local cluster, fully as code. 'Why Lint before Build?' Seconds instead of minutes." });

// ================= 12 VERIFY + ROLLBACK (morph from 11) =================
s = slide("LIGHT", "Platform");
eyebrow(s, "Part 6 · Automated rollback");
title(s, "Five layers stop a bad release");
st.forEach((v, i) => box(s, "st_" + i, 0.6 + i * 1.2, 1.55, 1.05, 0.5, v[0], null,
  { hs: 11, line: i === 6 ? C.accent2 : C.accent5, fill: i === 6 ? C.accent2 : C.background1, lw: 1 }));
const layers = [
  ["1", "Rolling update + readiness", "a pod that never gets Ready never gets traffic; old pods stay"],
  ["2", "Jenkins post { failure }", "rollback.sh → kubectl rollout undo, only if we already deployed"],
  ["3", "Metric gate", "5xx ratio > 5% during 120 s fails Verify → layer 2"],
  ["4", "shop-rollback job", "a human picks any service and revision"],
  ["5", "Infrastructure and data", "versioned Terraform state in S3 · RDS daily backup"],
];
layers.forEach((l, i) => {
  const y = 2.35 + i * 0.85;
  box(s, "ly_" + i, 0.6, y, 0.6, 0.65, l[0], null, { hs: 16, fill: C.accent1, line: C.accent1, headColor: C.background1 });
  s.addText([{ text: l[1] + "  ", options: { bold: true, fontSize: 15, color: C.text1 } }, { text: l[2], options: { fontSize: 13, color: C.text2 } }],
    { x: 1.4, y, w: 6.6, h: 0.65, margin: 0, isTextBox: true, valign: "middle" });
});
s.addText([{ text: "3802 / 3802", options: { bold: true, fontSize: 40, color: C.accent1, fontFace: "Cambria", breakLine: true } },
  { text: "requests answered HTTP 200 while a broken release was shipped and rolled back", options: { fontSize: 15, color: C.text1, breakLine: true } },
  { text: "Rehearsal 4 Dec · earlier runs 6571/6571 and 7226/7226", options: { fontSize: 12, color: C.text2 } }],
  { x: 8.5, y: 2.5, w: 4.2, h: 2.6, margin: 0, isTextBox: true, valign: "top" });
label(s, "Demo: FAIL_READY=true → rollout stalls → rollout undo", 8.5, 5.4, 4.2, 0.6, { fs: 13, align: "left", color: C.accent1 });
notes(s, { time: "1:45",
  msg: "Rollback is layered; the demo proves zero failed requests during a bad release.",
  script: "The seven stages move to the top; we open Verify. Layer one is Kubernetes itself: with maxUnavailable zero, a new pod that never becomes ready never receives traffic and the old pods keep serving. Layer two: if anything fails after we deployed, Jenkins runs rollout undo for each service. If it failed before deploying, the cluster is not touched. Layer three is the metric gate: for two minutes after a deploy we query Prometheus, and if more than five percent of requests return 5xx, Verify fails and layer two rolls back. Layer four is a manual job for problems only a human notices. Layer five covers infrastructure and data. On the right, our measured result: we shipped a release whose pods never become ready, under constant traffic, and all 3802 requests got HTTP 200.",
  terms: "rollout undo, ReplicaSet, revision history, metric gate, PromQL ratio",
  point: "The highlighted Verify box, then layers 1–3, then the big number.",
  dont: "Do not say layer 5 restores data automatically; it is backups and state versions. Do not claim the metric gate caught a real incident.",
  next: "The metric gate depends on monitoring, so let us look at that layer.",
  q: "'What if the bad release passes readiness?' The metric gate or layer 4. 'What about database changes?' Not rolled back; no migrations tool, an honest limit." });

// ================= 13 TERRAFORM =================
s = slide("LIGHT", "Infrastructure");
eyebrow(s, "Part 7 · Infrastructure as code");
title(s, "The AWS environment, written in Terraform");
box(s, "aws_net", 0.6, 1.9, 1.3, 0.8, "Internet", null, { hs: 14, line: C.accent5 });
box(s, "aws_alb", 2.3, 1.9, 1.6, 0.8, "ALB :80", "/healthz", { hs: 14, ss: 11, line: C.accent2 });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 4.3, y: 1.55, w: 4.0, h: 4.1, rectRadius: 0.1, fill: { color: C.background2 },
  line: { color: C.text2, width: 1, dashType: "dash" }, objectName: "!!aws_vpc" });
label(s, "VPC · 2 AZ · no NAT", 4.45, 1.6, 3.7, 0.35, { fs: 12, bold: true, align: "left", name: "!!aws_vpc_l" });
box(s, "aws_srv", 4.6, 2.05, 1.6, 1.0, "k3s server", "t3.medium", { hs: 13, ss: 11 });
box(s, "aws_ag", 6.4, 2.05, 1.6, 1.0, "k3s agents", "t3.small × 0–3", { hs: 13, ss: 11 });
box(s, "aws_rds", 4.6, 4.1, 3.4, 1.0, "RDS PostgreSQL 16", "private subnets · encrypted", { hs: 13, ss: 11, line: C.accent1 });
arrow(s, "aws_a1", 1.9, 2.3, 2.3, 2.3, { color: C.text1 });
arrow(s, "aws_a2", 3.9, 2.3, 4.6, 2.3, { color: C.text1 });
arrow(s, "aws_a3", 6.3, 3.05, 6.3, 4.1, { color: C.text1 });
label(s, "NodePort 30080", 2.3, 2.8, 2.0, 0.3, { fs: 11, name: "!!aws_np" });
label(s, "Service db = ExternalName", 6.35, 3.4, 1.9, 0.5, { fs: 11, name: "!!aws_en" });
box(s, "aws_s3", 0.6, 3.6, 3.3, 0.75, "S3 images bucket", "IMAGE_BASE_URL", { hs: 13, ss: 11 });
box(s, "aws_st", 0.6, 4.6, 3.3, 0.75, "S3 state bucket", "versioned · use_lockfile", { hs: 13, ss: 11 });
const tf = [["5 modules", "network · compute · database · storage · loadbalancer"], ["Remote state", "S3 backend, native lock file, no DynamoDB"],
  ["Guardrails", "admin CIDR ≠ 0.0.0.0/0 · agents 0–3 · all tagged · force_destroy"], ["Hand-off", "writes the Ansible inventory from real outputs"]];
tf.forEach((c, i) => s.addText([{ text: c[0], options: { bold: true, fontSize: 15, color: C.text1, breakLine: true } },
  { text: c[1], options: { fontSize: 12, color: C.text2 } }], { x: 8.75, y: 1.55 + i * 0.95, w: 3.95, h: 0.85, margin: 0, isTextBox: true, valign: "middle" }));
s.addText("Verified on a local AWS emulator (MiniStack): apply created 47 resources, destroy removed them, 0 EC2 left. Not yet applied to a real AWS account.",
  { shape: pres.shapes.ROUNDED_RECTANGLE, x: 0.6, y: 5.95, w: 12.1, h: 0.7, rectRadius: 0.08, fill: { color: "FDF1DC" },
    line: { color: C.accent2, width: 1 }, fontSize: 14, color: C.text1, margin: 8, valign: "middle", objectName: "!!aws_note" });
notes(s, { time: "1:45",
  msg: "The AWS environment is fully described in Terraform modules with safe defaults, and was validated end-to-end on an emulator.",
  script: "This is the target design on AWS. The ALB receives traffic on port 80 and forwards to NodePort 30080 on every node, where Nginx listens. The nodes are a k3s server and up to three agents in public subnets; we skipped the NAT gateway to save money. RDS PostgreSQL sits in private subnets and only accepts connections from the node security group. Inside Kubernetes a Service called db points to RDS, so the application does not change. Terraform state is in a versioned S3 bucket with native locking. And we added guardrails: SSH cannot be open to the whole internet, agents are capped at three, and destroy never blocks. Important: we validated apply and destroy on a local AWS emulator, 47 resources, with no cost; we have not applied it to a real account yet.",
  terms: "module, remote state, state locking, security group, NodePort, ExternalName, emulator",
  point: "The traffic path left to right, then the amber note at the bottom.",
  dont: "Do not say it runs on AWS today. Do not claim HTTPS (listener is HTTP only).",
  next: "Terraform creates machines. Something must turn them into a cluster.",
  q: "'What is the state file?' Terraform's record of what exists. 'Two applies at once?' use_lockfile. 'What does the emulator not prove?' Real networking, IAM, boot of the servers." });

// ================= 14 ANSIBLE (morph) =================
s = slide("LIGHT", "Infrastructure");
eyebrow(s, "Part 8 · Configuration");
title(s, "Terraform creates, Ansible configures");
box(s, "aws_net", 0.6, 1.75, 0.9, 0.5, "Internet", null, { hs: 10, line: C.accent5 });
box(s, "aws_alb", 1.7, 1.75, 1.0, 0.5, "ALB", null, { hs: 10, line: C.accent2 });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 2.45, w: 2.9, h: 2.4, rectRadius: 0.1, fill: { color: C.background2 },
  line: { color: C.text2, width: 1, dashType: "dash" }, objectName: "!!aws_vpc" });
label(s, "VPC", 0.7, 2.5, 2.6, 0.3, { fs: 10, bold: true, align: "left", name: "!!aws_vpc_l" });
box(s, "aws_srv", 0.8, 2.85, 1.2, 0.7, "server", null, { hs: 11 });
box(s, "aws_ag", 2.15, 2.85, 1.2, 0.7, "agents", null, { hs: 11 });
box(s, "aws_rds", 0.8, 3.85, 2.55, 0.7, "RDS", null, { hs: 11, line: C.accent1 });
arrow(s, "aws_a1", 1.5, 2.0, 1.7, 2.0, { color: C.text1 });
arrow(s, "aws_a2", 2.2, 2.25, 2.2, 2.85, { color: C.text1 });
arrow(s, "aws_a3", 2.75, 3.55, 2.75, 3.85, { color: C.text1 });
box(s, "aws_s3", 0.6, 5.05, 1.4, 0.55, "S3 images", null, { hs: 10 });
box(s, "aws_st", 2.1, 5.05, 1.4, 0.55, "S3 state", null, { hs: 10 });
const flow = [["terraform output", "IPs, RDS host, bucket"], ["local_file", "inventory + tf vars"], ["ansible-playbook site.yml", "4 plays · 5 roles"], ["shop-pipeline", "TARGET_ENV=aws"]];
flow.forEach((f, i) => { box(s, "fl_" + i, 4.2 + i * 2.2, 1.75, 1.95, 1.0, f[0], f[1], { hs: 13, ss: 11, line: i === 2 ? C.accent1 : C.text1 });
  if (i < 3) arrow(s, null, 6.15 + i * 2.2, 2.25, 6.4 + i * 2.2, 2.25, { color: C.text1 }); });
const roles = [["common", "packages, kernel settings, SSH keys only, auto security updates"], ["k3s_server / k3s_agent", "install k3s, join with token; skipped if already installed"],
  ["platform", "kube-prometheus-stack + our alerts and dashboards"], ["app_config", "Service db → RDS, Secret with sslmode=require, S3 image URL"]];
roles.forEach((r, i) => s.addText([{ text: r[0] + "  ", options: { bold: true, fontSize: 15, color: C.text1, fontFace: "Courier New" } },
  { text: r[1], options: { fontSize: 14, color: C.text2 } }], { x: 4.2, y: 3.15 + i * 0.62, w: 8.5, h: 0.55, margin: 0, isTextBox: true, valign: "middle" }));
s.addText("Status: checked with --syntax-check, inventory graph and --list-tasks. Not yet run against real servers.",
  { shape: pres.shapes.ROUNDED_RECTANGLE, x: 0.6, y: 5.95, w: 12.1, h: 0.7, rectRadius: 0.08, fill: { color: "FDF1DC" },
    line: { color: C.accent2, width: 1 }, fontSize: 14, color: C.text1, margin: 8, valign: "middle", objectName: "!!aws_note" });
notes(s, { time: "1:00",
  msg: "Terraform outputs feed Ansible directly; Ansible makes the servers a cluster and wires the app to RDS.",
  script: "The AWS picture shrinks to the left. Terraform writes an Ansible inventory and a variables file from its real outputs, so nobody copies IP addresses by hand. Ansible is agentless: it connects over SSH. The playbook has four plays. Common prepares every node and disables password logins. The k3s roles install the server and join the agents, and skip if already installed, which is what idempotent means. Platform installs the same monitoring stack as on our laptop. App config creates the db Service pointing at RDS and the database Secret. Then Jenkins runs the normal pipeline against the AWS cluster.",
  terms: "agentless, inventory, idempotency, role, ExternalName",
  point: "The four-box hand-off, then the roles list.",
  dont: "Do not say Ansible has configured real servers; only static checks were run.",
  next: "Let us collect what we actually measured.",
  q: "'Why not install k3s with Terraform user data?' Separation: Terraform for what exists, Ansible for what runs, and re-runnable. 'How are secrets passed?' -e from a Jenkins credential or Ansible Vault; no_log." });

// ================= 15 EVIDENCE =================
s = slide("DARK", "Evidence");
eyebrow(s, "Evidence");
title(s, "What we measured, not estimated");
s.addText([{ text: "0", options: { bold: true, fontSize: 110, color: C.accent2, fontFace: "Cambria", breakLine: true } },
  { text: "failed requests across three bad-release drills", options: { fontSize: 18, color: C.background1, breakLine: true } },
  { text: "6571 · 7226 · 3802 requests, all HTTP 200", options: { fontSize: 14, color: C.accent6 } }],
  { x: 0.6, y: 1.55, w: 5.4, h: 4.3, margin: 0, isTextBox: true, valign: "middle" });
const ev = [["2 → 4", "search pods under load", "scripts/hpa-demo.sh"], ["2 min", "pending → firing, ShopHighErrorRate", "monitoring/alert-demo.sh"],
  ["47", "AWS resources created and destroyed on the emulator", "terraform/emulator.sh cycle"], ["7 / 7", "pipeline stages green, builds #1 and #2", "Jenkins shop-pipeline"]];
ev.forEach((e, i) => {
  const y = 1.6 + i * 1.12;
  s.addText(e[0], { x: 6.6, y, w: 1.9, h: 0.95, fontSize: 32, bold: true, color: C.background1, fontFace: "Cambria", margin: 0, isTextBox: true, valign: "middle" });
  s.addText([{ text: e[1], options: { fontSize: 15, color: C.background1, breakLine: true } }, { text: e[2], options: { fontSize: 11, color: C.accent1, fontFace: "Courier New" } }],
    { x: 8.6, y, w: 4.1, h: 0.95, margin: 0, isTextBox: true, valign: "middle" });
});
label(s, "All runs on the team laptop: Windows 11 + WSL2, Docker Desktop, k3d. One script (scripts/rehearsal.sh) reruns them and prints PASS/FAIL.",
  0.6, 6.2, 12.1, 0.5, { fs: 13, color: C.accent6, align: "left" });
notes(s, { time: "1:00",
  msg: "Our claims are backed by recorded runs and a script anyone can rerun.",
  script: "These numbers come from our own runs, not from estimates. Three times we shipped a broken release under constant traffic and rolled it back: zero failed requests out of 6571, 7226 and 3802. Search scaled from two to four pods. The error-rate alert went from pending to firing in exactly two minutes. Terraform created and destroyed 47 resources on the AWS emulator. And the pipeline ran all seven stages green. One rehearsal script reruns everything and prints a pass or fail table.",
  terms: "evidence, reproducibility, rehearsal",
  point: "The big zero, then each row's source script.",
  dont: "Do not present the 47 resources as real AWS. The pipeline green runs were on 26 Nov, before the storefront redesign: say so if asked.",
  next: "Now we will show it live.",
  q: "'How do we know these are real?' Logs in docs/PROGRESS.md and the rehearsal script; we can run it now." });

// ================= 16 DEMO =================
s = slide("LIGHT", "Demo");
eyebrow(s, "Live demo · about 5 minutes");
title(s, "What you will see");
const demo = [["0:00", "Preflight", "script ends READY"], ["0:30", "Shop + cart", "add items, pay, declined card 402"], ["1:30", "Autoscaling", "search 2 → 4 pods"],
  ["2:30", "Bad release", "only HTTP 200, then undo"], ["3:30", "Alert", "pending → firing in Prometheus"], ["4:30", "Jenkins + Grafana", "stage view, dashboards"]];
s.addShape(pres.shapes.LINE, { x: 0.9, y: 2.6, w: 11.5, h: 0, line: { color: C.accent5, width: 2 } });
demo.forEach((d, i) => {
  const x = 0.6 + i * 2.05;
  s.addShape(pres.shapes.OVAL, { x: x + 0.15, y: 2.35, w: 0.5, h: 0.5, fill: { color: C.accent1 }, line: { color: C.accent1 } });
  label(s, d[0], x, 1.85, 1.9, 0.35, { fs: 12, align: "left", color: C.accent1, bold: true });
  s.addText([{ text: d[1], options: { bold: true, fontSize: 17, color: C.text1, breakLine: true } }, { text: d[2], options: { fontSize: 13, color: C.text2 } }],
    { x, y: 3.05, w: 1.9, h: 1.2, margin: 0, isTextBox: true, valign: "top" });
});
label(s, "Store at http://127.0.0.1:8888 · Jenkins :8090 · Grafana :3000 · Prometheus :9090", 0.6, 4.6, 12.1, 0.4, { fs: 14, align: "left" });
label(s, "Backup if anything fails live: recorded rehearsal run and its log.", 0.6, 5.15, 12.1, 0.4, { fs: 14, align: "left", italic: true });
notes(s, { time: "5:00 (demo)",
  msg: "The demo proves the four core claims: the app works, it scales, bad releases do not hurt users, and we see failures.",
  script: "Operator follows 10_LIVE_DEMO_RUNBOOK.md. Presenter narrates: first the preflight check, then the shop and a checkout with a declined card, then autoscaling, then the bad release with only 200 responses, then the alert in Prometheus, and finally the Jenkins stage view and Grafana. Terraform cycle takes several minutes, so show it only if time allows or from the rehearsal log.",
  terms: "preflight, smoke test, zero downtime",
  point: "Switch to the terminal and browser; come back to this slide between steps.",
  dont: "Do not press Ctrl+Z or Ctrl+C during a script. Do not improvise new commands.",
  next: "After the demo: what we would do differently and what is still missing.",
  q: "'Can you break it now?' Yes: rollback demo or kubectl delete pod web-... and watch it come back." });

// ================= 17 LIMITATIONS =================
s = slide("LIGHT", "Trade-offs");
eyebrow(s, "Honest limits");
title(s, "Trade-offs we chose and gaps we know");
const tr = [["Choice", "What it costs us"], ["k3s on EC2, no EKS, no NAT", "we run the control plane; nodes need public IPs"], ["Emulator before real AWS", "real networking and IAM not yet proven"],
  ["Nginx Deployment, not Ingress", "routing is configured by hand"], ["1 gunicorn worker per pod", "more pods for the same load"], ["Docker socket in Jenkins", "Jenkins can control the host Docker"]];
s.addTable(tr.map((r, i) => r.map((c, j) => ({ text: c, options: { fontSize: 14, bold: i === 0 || j === 0, color: i === 0 ? HEX.lt1 : HEX.dk1,
  fill: { color: i === 0 ? HEX.dk1 : (i % 2 ? "FFFFFF" : HEX.lt2) } } }))), { x: 0.6, y: 1.65, w: 7.0, colW: [3.1, 3.9], rowH: 0.6,
  border: { type: "solid", color: "C9D2DE", pt: 0.75 }, valign: "middle", margin: 0.08 });
label(s, "Not done yet", 8.1, 1.65, 4.6, 0.45, { fs: 18, bold: true, align: "left", color: C.accent3 });
s.addText(["Real AWS apply + Ansible on real hosts", "Unit tests (we have smoke tests)", "HTTPS on the ALB", "Alert notifications (email / Slack)", "Central logging",
  "Database connection pooling"].map((t, i, a) => ({ text: t, options: { bullet: true, breakLine: i < a.length - 1, fontSize: 15, color: C.text1 } })),
  { x: 8.1, y: 2.2, w: 4.6, h: 3.4, margin: 0, isTextBox: true, valign: "top", paraSpaceAfter: 6 });
notes(s, { time: "1:15",
  msg: "We know the costs of our choices and the gaps, and we can say what we would do next.",
  script: "Every choice had a price. Running k3s on EC2 instead of EKS saves money but we manage the control plane. Testing on an emulator kept cost and risk at zero but does not prove real networking or permissions. Plain Nginx means we route by hand. One worker per pod means we need more pods. Mounting the Docker socket into Jenkins is simple but gives Jenkins a lot of power. And these are the gaps we know about: real AWS, unit tests, HTTPS, alert notifications, central logs and connection pooling.",
  terms: "trade-off, single point of failure, connection pooling",
  point: "Read the left column briefly; spend time on 'Not done yet'.",
  dont: "Do not apologize or minimize; state each gap and the fix.",
  next: "To close, the three things we want you to remember.",
  q: "'What breaks first at 10x users?' The database: one instance, a new connection per request. 'Biggest limitation?' AWS not applied for real." });

// ================= 18 CONCLUSION =================
s = slide("DARK", "Conclusion");
eyebrow(s, "Conclusion");
title(s, "Shipping became boring, and that was the goal");
const take = [["Safe releases", "rolling updates, metric gate and automatic rollback: zero failed requests in drills"],
  ["Elastic capacity", "the HPA adds pods under load and removes them after a 120 s window"], ["Everything as code", "Docker, Kubernetes, Jenkins, monitoring, Terraform and Ansible in one repository"]];
take.forEach((t, i) => { const x = 0.6 + i * 4.1;
  s.addText([{ text: t[0], options: { bold: true, fontSize: 22, color: C.accent2, breakLine: true } }, { text: t[1], options: { fontSize: 15, color: C.accent6 } }],
    { x, y: 1.8, w: 3.8, h: 1.9, margin: 0, isTextBox: true, valign: "top" }); });
label(s, "Next: one supervised run on real AWS · Docker Hub images · HTTPS · alert receivers", 0.6, 3.9, 12.1, 0.45, { fs: 16, color: C.background1, align: "left" });
s.addText("Questions?", { x: 0.6, y: 4.75, w: 6, h: 1.0, fontFace: "Cambria", fontSize: 44, bold: true, color: C.background1, margin: 0, isTextBox: true });
label(s, "github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform · release v1.0.0", 0.6, 6.3, 12.1, 0.4, { fs: 13, color: C.accent1, align: "left" });
notes(s, { time: "1:00",
  msg: "Three takeaways: safe releases, elastic capacity, everything as code.",
  script: "To close: we made releases safe, with rolling updates, a metric gate and automatic rollback, and we proved zero failed requests during bad releases. We made capacity elastic with the autoscaler. And everything, from containers to cloud infrastructure, is code in one repository with a tagged release. Our next step is one supervised run on real AWS. Thank you; we are happy to take your questions.",
  terms: "zero downtime, autoscaling, infrastructure as code",
  point: "The three columns, then 'Questions?'.",
  dont: "Do not end on the limitations; end on the evidence.",
  next: "Q&A. Use 09_QUESTION_BANK answers; say 'we did not test that' rather than guess.",
  q: "Anything; route to the owner of each part per the ownership matrix." });

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();

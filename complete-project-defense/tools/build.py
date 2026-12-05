#!/usr/bin/env python3
"""Build data that comes from the repository itself.
1. Code snippets for the repository explorer: read the real files, find the start anchor, take n lines,
   attach notes to the first line containing each substring. Missing anchors are reported (build fails).
2. Embed the Markdown guides (09) into data/d5_guides.js.
Usage: python3 tools/build.py <repo_root> <out_dir>
"""
import json, re, sys, pathlib

repo = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2]); src = pathlib.Path(__file__).resolve().parent.parent

# --- read snippet specs from d2_repo.js (the JS object literal is not JSON, so pull the snip fields with a regex)
js = (src / "data/d2_repo.js").read_text(encoding="utf-8")
specs = []
for m in re.finditer(r'snip:\s*\{\s*file:\s*"([^"]+)",\s*start:\s*"((?:[^"\\]|\\.)*)",\s*n:\s*(\d+),\s*notes:\s*(\[.*?\]\])\s*\}', js, re.S):
    f, start, n, notes = m.group(1), json.loads('"' + m.group(2) + '"'), int(m.group(3)), json.loads(m.group(4))
    specs.append((f, start, n, notes))

code, problems = {}, []
for f, start, n, notes in specs:
    lines = (repo / f).read_text(encoding="utf-8").splitlines()
    idx = next((i for i, l in enumerate(lines) if start in l), None)
    if idx is None:
        problems.append(f"{f}: start anchor not found: {start!r}"); continue
    chunk = lines[idx: idx + n]
    att = {}
    for sub, note in notes:
        j = next((k for k, l in enumerate(chunk) if sub in l), None)
        if j is None:
            problems.append(f"{f}: note anchor not found in range: {sub!r}"); continue
        att[j] = (att.get(j, "") + (" " if j in att else "") + note)
    code[f] = {"first": idx + 1, "lines": chunk, "notes": att}

# --- guides
md = (src / "md") if (src / "md").exists() else pathlib.Path(__file__).resolve().parent / "src/md"
kareem = md.joinpath("g_kareem.md").read_text(encoding="utf-8")
kareem = kareem.replace("# دليل التخصص: CI/CD و Ansible (Kareem)\n",
  "# دليل التخصص: CI/CD و Ansible (Kareem)\n\n**دورك في العرض:** الشرائح 11–12 (CI/CD والـ rollback)، وده بعد ما عضو المراقبة يشرح Prometheus، وشريحة 14 (Ansible) بعد Terraform. السكريبت كامل في قسم 07.\n", 1)
docker = md.joinpath("g_docker.md").read_text(encoding="utf-8").replace("\n", "\n\n**دورك في العرض:** شريحة 8، بعد ما عضو A يشرح رحلة الطلب، وقبل عضو Kubernetes.\n", 1)
k8s = md.joinpath("g_k8s.md").read_text(encoding="utf-8").replace("\n", "\n\n**دورك في العرض:** شريحة 9، وبتشغّل الديمو (16) وعضو A بيتكلم. وفي شريحة 12 Kareem هيقول إن الطبقة 1 بتاعة الـ rollback هي الـ readiness اللي إنت شرحتها.\n", 1)
guides = [
  {"id": "head", "t": "الـ 14 نقطة لكل دور", "md": md.joinpath("g_head.md").read_text(encoding="utf-8")},
  {"id": "kareem", "t": "Kareem: CI/CD + Ansible", "md": kareem},
  {"id": "docker", "t": "Docker", "md": docker},
  {"id": "k8s", "t": "Kubernetes", "md": k8s},
  {"id": "a", "t": "عضو A: التطبيق و Nginx", "md": md.joinpath("g_memberA.md").read_text(encoding="utf-8")},
  {"id": "b", "t": "عضو B: المراقبة و Terraform", "md": md.joinpath("g_memberB.md").read_text(encoding="utf-8")},
  {"id": "cross", "t": "خريطة الفريق", "md": md.joinpath("g_cross.md").read_text(encoding="utf-8")},
]

(out / "data").mkdir(parents=True, exist_ok=True)
(out / "data/d0_code.js").write_text("(window.D=window.D||{}).code=" + json.dumps(code, ensure_ascii=False) + ";\n", encoding="utf-8")
(out / "data/d5_guides.js").write_text("(window.D=window.D||{}).guides=" + json.dumps(guides, ensure_ascii=False) + ";\n", encoding="utf-8")
print(f"snippets: {len(code)}/{len(specs)}  guides: {len(guides)}")
if problems:
    print("PROBLEMS:\n  " + "\n  ".join(problems)); sys.exit(1)

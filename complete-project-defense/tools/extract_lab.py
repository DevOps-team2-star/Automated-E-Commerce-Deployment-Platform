#!/usr/bin/env python3
"""Reuse the interactive models of the earlier visual guide (metro map, request journey, Docker, Kubernetes,
HPA calculator, pipeline simulator, rolling update, Terraform/Ansible idempotency, reality table) as section 06.
Usage: python3 tools/extract_lab.py <VISUAL_GUIDE.html> <out_dir>"""
import json, re, sys, pathlib
src = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"); out = pathlib.Path(sys.argv[2])
body = src.split("<body>", 1)[1]
script = body.split("<script>", 1)[1].split("</script>", 1)[0]
markup = body.split("<script>", 1)[0]
# CSS: every <style> block except the base (head) and the sticky nav of the old page
css = "\n".join(re.findall(r"<style>(.*?)</style>", markup, re.S))
css = re.sub(r"\.top\{.*?\n|\.nav\{.*?\n|\.nav a\{.*?\n|\.nav a:hover\{.*?\n|\.hero\{.*?\n", "", css)
html = re.sub(r"<style>.*?</style>", "", markup, flags=re.S)
html = re.sub(r'<div class="top">.*?</nav></div>', "", html, flags=re.S)
# drop the old team and quiz sections (sections 09 and 10 replace them)
html = re.sub(r'<section class="band" id="team">.*?</section>', "", html, flags=re.S)
html = re.sub(r'<section class="band" id="quiz">.*?</section>', "", html, flags=re.S)
html = html.replace("<h1>", "<h2>").replace("</h1>", "</h2>").replace(' hero"', '"')
# section ids get a prefix so they cannot clash with the app's own ids
for sid in ["map", "request", "docker", "k8s", "hpa", "pipeline", "rollout", "ansible", "reality"]:
    html = html.replace(f'id="{sid}"', f'id="lab-{sid}"')
js = script.split("const Q=[", 1)[0] + "}\n"           # keep everything before the old quiz
js = js.replace("35 PR على GitHub", "أكتر من 35 PR متدمجين على GitHub")
js = js.replace("(#rollout · web.yaml)", "")
for k, v in {"html": html, "css": css}.items():
    assert v.strip(), k
(out / "assets").mkdir(parents=True, exist_ok=True)
(out / "assets/lab.css").write_text(css, encoding="utf-8")
(out / "assets/lab.js").write_text("window.initLab=function(){\n" + js + "\n};\n", encoding="utf-8")
(out / "data/d9_lab.js").write_text("(window.D=window.D||{}).labHtml=" + json.dumps(html, ensure_ascii=False) + ";\n", encoding="utf-8")
print("lab: html", len(html), "css", len(css), "js", len(js))

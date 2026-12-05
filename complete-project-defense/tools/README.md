# tools: how this package is built

| File | What it does |
|---|---|
| `src/data/*.js` | Hand-written content (Egyptian Arabic, DevOps terms in English). Edit these. |
| `src/md/*.md` | Sources of the individual guides (section 09). |
| `build.py` | Reads the real repository files and extracts the annotated code of section 03 (`data/d0_code.js`); embeds the guides (`data/d5_guides.js`). Fails if a code anchor is no longer found. |
| `extract_lab.py` | Reuses the interactive models (metro map, simulators) as section 06 (`assets/lab.*`, `data/d9_lab.js`). |
| `gen_md.js` | Writes the Markdown version of every section from the same data. |
| `check.js` | Playwright check: 13 sections at 3 widths, no console errors, no horizontal overflow, interactions work. |

Rebuild after editing (from `complete-project-defense/`):

```bash
cp tools/src/data/*.js data/
python3 tools/build.py .. .          # code snippets from the repo + guides
node tools/gen_md.js .
node tools/check.js index.html /tmp/shots
```

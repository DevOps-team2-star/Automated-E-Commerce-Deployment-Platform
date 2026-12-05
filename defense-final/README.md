# defense-final

Final 30-minute defense package (Sun 6 Dec 2026, 7:00 PM Cairo).

| File (out/) | What it is |
|---|---|
| `ECommerce_Automation_Defense_Final_AR.pptx` | The deck: 15 main slides + 11 appendix slides, 16:9, editable, Arabic speaker notes, Morph on slides 5, 10, 12 |
| `ECommerce_Automation_Defense_Final_AR.pdf` | PDF export of the deck (rendered with LibreOffice, so fonts differ slightly from PowerPoint) |
| `ECommerce_Automation_Presenter_Playbook_AR.md` / `.pdf` | Team guide: strategy, speaker matrix, 14 sections per slide, demo plan, handovers, question routing, fallback timing |
| `ECommerce_Automation_Run_of_Show_AR.md` / `.pdf` | Compact 00:00–30:00 schedule |

## Rebuild

All text lives in `source/content.js` (one source for notes, playbook and run-of-show).

```bash
cd defense-final/source
export PPTX_SKILL=<pptx skill dir> NODE_PATH=$(npm root -g)
./make_deck.sh        # deck + morph + validate + PDF
node gen_docs.js      # playbook + run-of-show (md + pdf)
```

`assets/storefront.png` is the real `app/web` page, rendered by `source/shot.js` with the 12 seed rows from
`app/db/init.sql` served by `source/stub_search.py` (same JSON as the search service) and a no-op
`prometheus_client` shim (no network for pip in the build sandbox).

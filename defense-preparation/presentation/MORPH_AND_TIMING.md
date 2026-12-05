# Presentation: Morph transitions and run-of-show

File: `Ecommerce_Automation_Defense.pptx` (16:9, 18 slides, every shape editable, speaker notes on every slide). `Ecommerce_Automation_Defense.pdf` is the static export.

## Morph: what is in the file
Native Morph transitions **are written into the file** on slides 5, 6, 11 and 14 (`<p159:morph option="byObject"/>`, with a Fade fallback for older viewers). Objects that should move carry the same name prefixed with `!!` on both slides, which tells PowerPoint to pair them.

**What was verified here:** the XML is present and the deck passes OOXML validation. **What could not be verified here:** the animation itself, because the sandbox renders with LibreOffice, which plays the Fade fallback. Open the file in PowerPoint (Microsoft 365 / 2019+) and play slides 4→5, 5→6, 10→11, 13→14 once before the defense.

| Into slide | What morphs | Why it helps |
|---|---|---|
| 5 | The four service boxes of slide 4 fly into the RUN band of the architecture | Shows the provided app becoming one layer of our platform |
| 6 | The RUN band zooms: boxes grow, ports and routes appear | Zoom from overview to one request |
| 11 | The 7 pipeline stages shrink to a top strip, Verify turns amber, rollback layers appear | "Open" the Verify stage |
| 14 | The AWS diagram shrinks to the left, the Terraform → Ansible hand-off appears | Same infrastructure, next tool |

**If Morph does not play** (old PowerPoint, Google Slides, Keynote): select the slide → Transitions → Morph → Effect Options → Objects. Repeat for slides 5, 6, 11, 14.

**To rebuild the deck:** `PPTX_SKILL=<pptx skill dir> node presentation_source_files/build.js stage.pptx && python3 presentation_source_files/add_morph.py stage.pptx Ecommerce_Automation_Defense.pptx 5 6 11 14`.

## Run-of-show (30 minutes)

| # | Slide | Time | Cumulative |
|---|---|---|---|
| 1 | Title | 0:45 | 0:45 |
| 2 | Releases are when shops go down | 1:15 | 2:00 |
| 3 | Each risk became a measurable target | 1:15 | 3:15 |
| 4 | A small shop made of four services | 1:00 | 4:15 |
| 5 | Four layers (morph) | 1:45 | 6:00 |
| 6 | Every request enters through Nginx (morph) | 1:30 | 7:30 |
| 7 | Checkout: from cart to an order row | 1:15 | 8:45 |
| 8 | Small, non-root images, one compose file | 1:00 | 9:45 |
| 9 | Self-healing and autoscaling | 1:45 | 11:30 |
| 10 | Seven stages from commit to verified deploy | 1:45 | 13:15 |
| 11 | Five layers stop a bad release (morph) | 1:45 | 15:00 |
| 12 | One set of metrics, three consumers | 1:15 | 16:15 |
| 13 | The AWS environment, written in Terraform | 1:45 | 18:00 |
| 14 | Terraform creates, Ansible configures (morph) | 1:00 | 19:00 |
| 15 | What we measured, not estimated | 1:00 | 20:00 |
| 16 | Live demo | 5:00 | 25:00 |
| 17 | Trade-offs and gaps | 1:15 | 26:15 |
| 18 | Conclusion + Questions | 1:00 | 27:15 |

That is about 22 minutes of talk and 5 of demo, ending at 27:15, which leaves about 2–3 minutes of buffer. If the committee wants more questions inside the 30 minutes, cut slide 8 to 0:45, slide 14 to 0:30 and show Jenkins from the stage view only.

**Expanded version (presentation-only 30 minutes):** move the demo to the end and add the Terraform emulator cycle (~4 minutes) during Q&A preparation, or walk through `11_VISUAL_DIAGRAMS/workflows/04_cicd_pipeline` and the Jenkins console.

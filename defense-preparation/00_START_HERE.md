# 00 — Start Here: Defense Preparation Package

> **Arabic learning path first:** open `AR_00_START_HERE.md` (Egyptian Arabic roadmap) and the interactive `VISUAL_GUIDE.html`. The English files below are the evidence-level reference.

Project: **Automated E-Commerce Deployment Platform** · DEPI DevOps · Team 2 · defense **Sun 6 Dec 2026, 7:00 PM**.
Built from the repository at commit `cff9ebf` (release `v1.0.0` + docs). Nothing in `app/`, configs or Git history was changed to make this package.

## Study order (about 6–8 hours for the whole team)

| Step | Who | Read | Time |
|---|---|---|---|
| 1 | Everyone | `15_LAST_MINUTE_CHEAT_SHEET.md` | 10 min |
| 2 | Everyone | `01_EXECUTIVE_PROJECT_OVERVIEW.md` | 20 min |
| 3 | Everyone | `03_ARCHITECTURE_AND_DATA_FLOWS.md` + `11_VISUAL_DIAGRAMS/` | 45 min |
| 4 | Everyone | Presentation + `06_PRESENTATION_EXPLANATION_FOR_TEAM.md` (Egyptian Arabic, slide by slide) | 60 min |
| 5 | Everyone | `12_PROJECT_GLOSSARY.md` for any word you don't know | as needed |
| 6 | Each member | Your pack in `08_INDIVIDUAL_DEEP_DIVE_PACKS/` (assign in `14_TEAM_OWNERSHIP_MATRIX.md` first) | 60 min |
| 7 | Everyone | `04_TECHNICAL_STACK_AND_DECISIONS.md` (the "why" answers) | 30 min |
| 8 | Everyone | `09_QUESTION_BANK/QUESTIONS_ONLY.md`, then check `ANSWERS_AND_EXPLANATIONS.md` | 60 min |
| 9 | Demo operator | `10_LIVE_DEMO_RUNBOOK.md`, then rehearse it twice | 60 min |
| 10 | Everyone | `13_RISKS_LIMITATIONS_AND_IMPROVEMENTS.md` (say the limits before they are found) | 20 min |
| 11 | Team | `09_QUESTION_BANK/MOCK_DEFENSE.md` (full simulation) | 40 min |
| Ref | — | `02` repo map, `05` DevOps deep dive, `07` handbook, `16` evidence index | lookup |

## Files

| File | What it is |
|---|---|
| `01_EXECUTIVE_PROJECT_OVERVIEW.md` | Problem, users, scope, deliverable status, honest limits, key numbers |
| `02_COMPLETE_REPOSITORY_MAP.md` | Every first-party file and what it does |
| `03_ARCHITECTURE_AND_DATA_FLOWS.md` | Layers, arrows with evidence, checkout flow, database, monitoring, rollback, AWS |
| `04_TECHNICAL_STACK_AND_DECISIONS.md` | Decision matrix, alternatives, oral answers |
| `05_DEVOPS_DEEP_DIVE.md` | Lifecycle map + 18 topics (beginner / project / advanced / questions) |
| `06_PRESENTATION_EXPLANATION_FOR_TEAM.md` | Slide-by-slide guide in Egyptian Arabic |
| `07_COMPLETE_PROJECT_TECHNICAL_HANDBOOK.md` | Sections A–L, APIs, file-by-file, security, testing |
| `08_INDIVIDUAL_DEEP_DIVE_PACKS/` | 8 component packs (20 points each) |
| `09_QUESTION_BANK/` | 97 questions, answer cards, mock defense |
| `10_LIVE_DEMO_RUNBOOK.md` | Prerequisites, commands, checklist, 5-min sequence, troubleshooting, backup |
| `11_VISUAL_DIAGRAMS/` | 10 Mermaid diagrams (source, SVG, PNG) |
| `12_PROJECT_GLOSSARY.md` | Terms in Arabic with project examples |
| `13_RISKS_LIMITATIONS_AND_IMPROVEMENTS.md` | 22 risks with severity, evidence, what to say |
| `14_TEAM_OWNERSHIP_MATRIX.md` | Component split with `[member]` placeholders |
| `15_LAST_MINUTE_CHEAT_SHEET.md` | One page |
| `16_PROJECT_EVIDENCE_INDEX.md` | Claim → file and line |
| `presentation/` | `Ecommerce_Automation_Defense.pptx` (18 slides, notes, native Morph on 4 slides), `.pdf`, `MORPH_AND_TIMING.md`, source scripts |

## What the team must do before the defense
1. **Assign the parts** in `14_TEAM_OWNERSHIP_MATRIX.md` (the repo has no confirmed assignments).
2. **Run `shop-pipeline` once on today's `main`** and note the build number (last green runs were #1 and #2 on 26 Nov, before the storefront change).
3. **Open the .pptx in PowerPoint** and play slides 4→5, 5→6, 10→11, 13→14 to see the Morph transitions.
4. **Rehearse the runbook** on the demo machine; preflight must end READY.
5. **Decide** emulator-only (current plan) vs a real AWS run (needs account, credentials and approval).

## Evidence labels
**Confirmed** = in the repo or in a recorded run · **Inferred** = reasonable reading · **Unknown** · **Recommendation** = improvement, not implemented.

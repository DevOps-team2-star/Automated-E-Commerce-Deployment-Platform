# Mock Defense Simulation

Run this as a team at least once before Sunday. One person is the **examiner** (reads the questions, does not show answers), one is the **timekeeper**, everyone else defends. Total ~40 minutes.

## Rules
- Answers ≤ 45 seconds. The timekeeper cuts at 60.
- The examiner picks the person, **not** the volunteer. At least three questions go to someone outside their part.
- Every weak answer gets a follow-up. Score each answer: 2 = correct + evidence, 1 = correct but vague, 0 = wrong or invented.
- An honest "we did not test that; here is how we would" scores 2. An invented number scores 0.

## Round 1 — Opening (5 min, random members)
1. Q1 Explain the project in two minutes. → follow-up: "Which part is yours?"
2. Q3 Trace a request. → follow-up: "And on AWS?"
3. Q6 Biggest limitation. → follow-up: "So is deliverable 7 done?"

## Round 2 — Component rotation (15 min; each member gets one question from **another** member's part)
| Ask | Then follow up with |
|---|---|
| Q34 HPA maths | "Why only 4 pods? What would 6 need?" |
| Q27 + Q28 rate limit | "So how would you protect checkout?" |
| Q46 alert states | Q48 "Who gets notified?" |
| Q52 pipeline stages | Q58 "What does Git say is deployed right now?" |
| Q61 rollback layers | Q64 "Wrong prices but no errors?" then Q65 "And a schema change?" |
| Q68 Terraform state | Q76 "Someone edits a security group in the console?" |
| Q80 idempotency | Q84 "Has it run on real servers?" |
| Q21 one worker | "What would you change to use several workers?" |

## Round 3 — What-if challenges (8 min)
- "Search pods are all crashing right now. Walk me through your first three commands." (expect: `get pods`, `describe pod`, `logs`; check readiness → web also not ready)
- "Prometheus is down during a deploy. Does the release go out?" (Q91)
- "Users grow ten times overnight." (Q89)
- "Your Docker Hub credential leaked." (rotate token in Docker Hub, update Jenkins credential, check pushes; never in Git)
- "The demo laptop dies. What now?" (Q94: second machine with `local-k8s-up.sh`, or recording + logs)

## Round 4 — Live demo questions (7 min, demo operator + one other member)
- "Delete a web pod now." → `kubectl -n shop delete pod <name>`; watch it return.
- "Show me the commit that is running." → image tag in `kubectl -n shop get deploy web -o wide` vs `git log --oneline`. (Locally after `local-k8s-up.sh` the tag is `dev`; after a pipeline run it is the SHA — know which one you have.)
- "Show the alert rule in Prometheus." → `/rules`.
- "Which file defines the HPA?" → `k8s/base/hpa.yaml` + local patch.

## Round 5 — Team and integrity (3 min)
- Q95 Who did what? (only the agreed matrix)
- Q97 AI assistance and verification.
- "Which decision would you change?"

## Debrief (5 min)
List every 0 or 1 score, the member, and the file to study (`16_PROJECT_EVIDENCE_INDEX.md` has the paths). Re-ask those questions at the start of the next session.

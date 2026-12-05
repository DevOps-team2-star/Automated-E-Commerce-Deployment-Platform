# Pack 06 — Automated rollback

Owner: [member]

1. **Overview:** five layers that keep a bad release from hurting users and undo it.
2. **Role:** release safety, the project's headline result.
3. **Why:** releases are the riskiest moment.
4. **Location:** `k8s/base/web.yaml` (strategy, probes, history), `jenkins/Jenkinsfile:106-145`, `jenkins/scripts/rollback.sh`, `metric-gate.sh`, `Jenkinsfile.rollback`, `scripts/rollback-demo.sh`, `terraform/bootstrap/main.tf` (state versioning), `modules/database` (backups).
5. **Code:** `rollback-demo.sh`: background `hey` traffic 150 s → `kubectl set env deploy/web FAIL_READY=true` → rollout stalls (new pods 0/1 Ready) → `kubectl rollout undo` → prints status-code distribution. `rollback.sh`: for each service with ≥ 2 revisions, `rollout undo` + `rollout status --timeout=150s`; exit 1 if any fails. `Jenkinsfile.rollback`: History → Roll back (optional `--to-revision`) → Result.
6. **Flow:** see `11_VISUAL_DIAGRAMS/workflows/05_rollback_layers`.
7. **Inputs/outputs:** a failing rollout or metric → previous ReplicaSet restored.
8. **Dependencies:** readiness probes, `revisionHistoryLimit: 5`, Prometheus (layer 3).
9. **Technologies:** Kubernetes Deployments/ReplicaSets, Jenkins post conditions, PromQL.
10. **Why appropriate:** native Kubernetes rollback is instant (no rebuild); layers catch different failure types.
11. **Alternatives:** blue/green, canary with Argo Rollouts/Flagger (automatic analysis), feature flags.
12. **Config:** `maxSurge 1`, `maxUnavailable 0`, gate threshold 0.05 / 120 s.
13. **Run/test:** `./scripts/rollback-demo.sh` (expects only `[200]`).
14. **What can fail:** first deploy has no previous revision (skipped); interrupted demo leaves `FAIL_READY=true` → reset `kubectl -n shop set env deploy/web FAIL_READY=false`; DB schema changes are not undone.
15. **Debug:** `kubectl -n shop rollout history deploy/web`, `get rs`, `describe deploy web`.
16. **Security:** manual rollback restricted to Jenkins users.
17. **Implemented vs missing:** canary/blue-green, automatic DB rollback, migration tooling.
18. **Beginner:** the new cook must pass a taste test before serving; until then the old cook keeps serving, and if the new one fails, he is sent home.
19. **Advanced:** the "undo" is a new revision that reuses the previous pod template. The warning about `last-applied-configuration` appears because `apply` and `undo` disagree on history; the next pipeline apply re-asserts Git state. A release that is Ready but logically wrong is only caught by layer 3 (if it causes 5xx) or layer 4.
20. **Questions:** How does Kubernetes know not to send traffic to the broken pods? What does `rollout undo` restore? What if the bad release passes readiness? What about the database? How did you prove zero downtime? (6571, 7226, 3802 requests all 200.) Why both automatic and manual?

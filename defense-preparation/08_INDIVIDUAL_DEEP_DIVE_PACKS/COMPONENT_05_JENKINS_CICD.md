# Pack 05 — Jenkins CI/CD

Owner: [member]

1. **Overview:** Jenkins LTS in Docker, configured as code, with the 7-stage `shop-pipeline` and four other jobs.
2. **Role:** turns a commit into a tested, tagged, deployed and verified release; rolls back on failure.
3. **Why:** repeatable releases without manual steps.
4. **Location:** `jenkins/Dockerfile`, `plugins.txt`, `run-jenkins.sh`, `casc/jenkins.yaml`, `casc/jobs.yaml`, `Jenkinsfile`, `Jenkinsfile.rollback`, `Jenkinsfile.infra`, `Jenkinsfile.emulator`, `scripts/*.sh`.
5. **Code (`Jenkinsfile`):** params `TARGET_ENV` (local|aws), `SKIP_TESTS`; `pollSCM('H/2 * * * *')`; options timestamps, `disableConcurrentBuilds`, 40 min timeout, keep 20 builds. Checkout sets `TAG` = 8-char SHA and chooses Docker Hub or `localhost:5050` (error if AWS without Docker Hub). Lint: hadolint, check-sync, kustomize build both overlays, py_compile, terraform fmt. Build: compose build. Test: compose smoke test. Push: login if Docker Hub, push db + services. Deploy: `kustomize edit set image`, delete `db-init` Job on AWS, `kubectl apply -k`, set `DEPLOYED=true`. Verify: rollout status 150 s each, smoke test, background traffic + `metric-gate.sh 120 0.05`. `post failure`: `rollback.sh` only if `DEPLOYED`; `always`: docker logout.
6. **Flow:** see `11_VISUAL_DIAGRAMS/workflows/04_cicd_pipeline`.
7. **Inputs/outputs:** Git commit + credentials (`dockerhub`, kubeconfigs in `$JENKINS_HOME/kube/`) → images, a deployed revision, logs, pass/fail.
8. **Dependencies:** host Docker socket, kubectl access to k3d (`http://k3d-shop-serverlb`), Prometheus for the gate.
9. **Technologies:** Jenkins LTS, JCasC, Job DSL, Pipeline, Docker CLI, kustomize, kubectl, terraform, ansible.
10. **Why appropriate:** course tool; runs next to the local cluster; everything versioned.
11. **Alternatives:** GitHub Actions (needs a self-hosted runner to reach a local cluster), GitLab CI, Argo CD for the CD half (GitOps).
12. **Config:** `jenkins/.env` (git-ignored) supplies credentials; port 8090.
13. **Run/test:** `./jenkins/run-jenkins.sh`, open `http://127.0.0.1:8090`, run `shop-pipeline` → Stage View.
14. **What can fail:** no Docker Hub credential with `TARGET_ENV=aws` (fails on purpose), kubeconfig missing, Docker socket permission, Lint failure (good: cluster untouched), metric gate failure → rollback.
15. **Debug:** Console Output, `docker logs jenkins`, rerun with `SKIP_TESTS` only to isolate.
16. **Security:** credentials via `credentials()` (masked); Docker socket mount gives Jenkins host-level Docker power; Jenkins not exposed beyond localhost.
17. **Implemented vs missing:** webhooks (uses polling), unit tests, image scanning, SBOM, signed images, GitOps.
18. **Beginner:** Jenkins is an assembly line: each station checks or builds something, and if any station fails, the product never reaches the shop; if it fails after delivery, Jenkins takes it back.
19. **Advanced:** build once, promote the same artifact; the `DEPLOYED` flag prevents rolling back a cluster that was never changed; Deploy edits `kustomization.yaml` in the workspace only (not committed back to Git), so Git does not record what is deployed (GitOps would fix this).
20. **Questions:** CI vs CD? Why Lint first? Why SHA tags? What triggers a build? What if two commits arrive at once? What happens if Verify fails? Why Docker socket and not DinD? Where are credentials stored? How do you deploy to AWS with the same pipeline?

**Five jobs:** shop-pipeline, shop-rollback, infra-apply, infra-emulator, infra-destroy (cron `0 23 * * *` Africa/Cairo).
**Evidence:** builds #1 and #2 all stages green on 26 Nov (`docs/PROGRESS.md:277-279`). Re-run before the defense.

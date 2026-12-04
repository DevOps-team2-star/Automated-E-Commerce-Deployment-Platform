# Part 9 explained — the demo (preflight + runbook)

## Why this part exists
Parts 0–8 are built and confirmed. Part 9 does not add features: it makes the demo **repeatable and safe**.
Two things can ruin a live demo: something not running that you forgot, and not knowing the order. The
preflight script solves the first, the runbook solves the second.

## Files

| File | What it is |
|---|---|
| [`scripts/demo-preflight.sh`](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/scripts/demo-preflight.sh) | Read-only checklist as code. Checks tools, the k3d cluster, that every shop pod is `Running` and Ready, the HPA, monitoring pods, the storefront (HTTP 200), Jenkins on :8090, the AWS emulator, and the git state. Prints `OK` / `FIX` (with the exact command to fix it) and ends with `READY` or `NOT READY`. It changes nothing, so it is safe to run any time. |
| [`docs/DEMO.md`](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/docs/DEMO.md) | The runbook. **Local mode** (no AWS: local k3d + AWS emulator) is the default; **AWS mode** is kept for when real AWS is approved. Each row = minutes, what to show, what to say. |

| [`scripts/rehearsal.sh`](https://github.com/DevOps-team2-star/Automated-E-Commerce-Deployment-Platform/blob/main/scripts/rehearsal.sh) | One command that runs every automated demo step in order (preflight, storefront + cart + payment methods, HPA under load, bad release + rollback, alert Pending -> Firing, Terraform apply/destroy on the emulator), times each, prints a PASS/FAIL table and saves `rehearsal-<date>.log` as evidence (the log is git-ignored). |

## How it works (the script)
- `have()` / `ok()` / `fail()` / `warn()` are tiny helpers; `fail` counts problems and the exit code is non-zero when any exist.
- Pod readiness is read with `kubectl get pods` and `awk`: the READY column `1/1` must have equal halves and STATUS must be `Running`.
- HTTP checks use `curl -w '%{http_code}'` with a 5 s timeout so a dead service cannot hang the script.
- Optional things (emulator, clean git tree) only `warn`: they do not block `READY`.

## Demo commands
```bash
./scripts/demo-preflight.sh                 # 10 seconds, expect READY
./scripts/rehearsal.sh                      # ~20 minutes, all automated steps + a PASS/FAIL table
# then do the manual steps from docs/DEMO.md on camera (Jenkins pipeline run, Grafana)
```

## What is honest to say in the demo
- Terraform ran against a **local AWS emulator**, not real AWS (unless that changes before Sunday).
- Ansible is shown as code, inventory graph and task list; it was not run against real servers.
- Everything else (Docker, Nginx, Kubernetes + HPA, Prometheus/Grafana, Jenkins, rollback) ran for real on the local cluster, with 6571/6571 requests answered `200` during the rollback test.

## 5 questions an instructor is likely to ask
**1. Why not run it on real AWS?**
Cost and risk: a destroy that fails leaves resources billing. The same Terraform code runs against an emulator and against AWS (only the endpoint variable differs), so the logic is proven; real AWS adds only credentials and time.

**2. How do you know the emulator is faithful?**
It is not real AWS and I say so. It proves modules, variables, validation, state backend, outputs and generated files. It cannot prove real networking, IAM limits, or that the servers boot, which is why Ansible is not run there.

**3. What would change to deploy on real AWS?**
Real credentials (Jenkins credential, never in Git), `aws_endpoint` left empty, the Ubuntu AMI lookup instead of the emulator AMI, bootstrap the state bucket in the real account, then the same `infra-apply` job.

**4. What happens if something fails during the demo?**
The recorded rehearsal is the backup, and the whole flow also works on the local cluster. The preflight script exists so that failures are found an hour before, not live.

**5. How is zero downtime guaranteed?**
Rolling updates with `maxUnavailable: 0`, readiness probes, at least 2 replicas, an HPA, and automatic rollback; measured during the rollback test: 6571 requests, all `200`.

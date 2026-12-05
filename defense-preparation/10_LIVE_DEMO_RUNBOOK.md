# 10 — Live Demo Runbook

For the team member who runs the demo. Labels: **Verified** = run successfully on the team laptop (date given); **Not executed** = never run; **Requires team confirmation** = depends on the demo machine.

## 1. Prerequisites
| Item | Requirement |
|---|---|
| OS | Windows 11 + WSL2 Ubuntu; work inside the WSL path `~/automated-e-commerce-deployment-platform` |
| Docker | Docker Desktop with WSL integration on, running |
| Tools | docker, kubectl, k3d, helm, terraform, ansible, hey, jq (`./scripts/check-tools.sh`; install with `./scripts/install-tools.sh`) |
| Resources | ~8 GB RAM free for k3d (3 nodes) + monitoring + Jenkins |
| Config | `docker/.env` with `DB_PASSWORD` (git-ignored); `jenkins/.env` for Jenkins credentials |
| Ports | 8888 shop · 8090 Jenkins · 3000 Grafana · 9090 Prometheus · 5050 registry · 4566 emulator (8080 is used by another program on the team laptop) |
| Network | Internet only for first image pulls and Terraform provider download; the demo itself works offline once images are cached (Inferred) |
| Data | 12 seed products created automatically by `init.sql` |
| Auth | None in the app; Grafana user `admin`, password command below |

Grafana password: `kubectl -n monitoring get secret grafana-admin -o jsonpath='{.data.admin-password}' | base64 -d; echo`

## 2. Startup (Verified 4 Dec 2026 unless noted)
```bash
cd ~/automated-e-commerce-deployment-platform
git checkout main && git pull            # get the tagged code (v1.0.0 or later)
./scripts/local-k8s-up.sh                # builds images, imports to k3d, applies overlay, restarts deployments
```
Success: ends with pods `Running 1/1`, HPA rows, and `Shop: http://localhost:8888`. Failure: an `ImagePullBackOff`, a rollout timeout, or `cluster not found`.

```bash
./jenkins/run-jenkins.sh                 # Jenkins on :8090 (Verified 26 Nov; Requires team confirmation that it is running)
./scripts/emulator-up.sh                 # AWS emulator on :4566 (only for the Terraform step)
./scripts/demo-preflight.sh              # read-only check; must end READY (Verified 4 Dec)
```
Preflight note: right after `local-k8s-up.sh` it can show NOT READY while old pods are `Terminating`; wait 30 s and rerun (fixed in PR #33, but timing still matters).

Open the shop at **http://127.0.0.1:8888** (use 127.0.0.1, not localhost: on the team laptop `localhost` failed in the browser after IPv6 was disabled in WSL).

## 3. Pre-demo checklist (30 min before)
- [ ] `git status` clean, on `main`, `git log -1` matches the release you will mention
- [ ] `demo-preflight.sh` → READY
- [ ] Store loads, products visible, add to cart works
- [ ] `kubectl -n shop get deploy payment -o jsonpath='{.spec.template.spec.containers[0].env}'` shows `ERROR_RATE` `"0"`
- [ ] `kubectl -n shop get deploy web -o jsonpath='{.spec.template.spec.containers[0].env}'` shows `FAIL_READY` `"false"`
- [ ] Jenkins reachable; last `shop-pipeline` run green (**run it once today**)
- [ ] Grafana reachable (`./monitoring/port-forward.sh` or `kubectl -n monitoring port-forward svc/monitoring-grafana 3000:80`)
- [ ] No old port-forward holding 9090 (`ss -ltnp | grep 9090`; `pkill -f "port-forward svc/monitoring-kube-prometheus-prometheus"` if needed)
- [ ] Screen recording of the last rehearsal + `rehearsal-*.log` open in a tab (backup)
- [ ] Laptop on power, notifications off, terminal font large

## 4. Demonstration sequence (~5 min)
| t | Operator does | Audience sees | Presenter says | Behind the scenes | If different |
|---|---|---|---|---|---|
| 0:00 | `./scripts/demo-preflight.sh` | list of OK lines, READY | "Everything is up: tools, cluster, pods, HPA, monitoring, store, Jenkins." | read-only kubectl/curl checks | NOT READY: read the FIX line; usually wait and rerun |
| 0:30 | Browser: add 2 products, open cart, choose Cash on delivery, Place order; then card + "Simulate a declined card" | badge count + total; order confirmation; decline message | "Web validated the cart and called payment once per line; payment locked the row and wrote the orders. 0000 cards return 402." | `/checkout` → `/pay` → transaction | Error page: `kubectl -n shop get pods`; check search/payment ready |
| 1:30 | `./scripts/hpa-demo.sh http://localhost:8888 120` | replicas 2 → 4 while CPU > 60% | "HPA computes CPU over the 100m request and adds pods; scale-down waits 120 s." | hey load on `/api/search/search`, metrics-server, HPA | CPU `<unknown>` at first is normal for ~30 s |
| 2:30 | `./scripts/rollback-demo.sh` | rollout stuck, old pods 1/1 still serving, `rollout undo`, `[200]` only | "We shipped a release that never gets ready. Users never saw an error." | `FAIL_READY=true`, `maxUnavailable 0`, ReplicaSet undo | Any 5xx: say so honestly; check that two web pods were Ready before starting |
| 3:30 | `./monitoring/alert-demo.sh http://localhost:8888` (+ open `http://127.0.0.1:9090/alerts`) | inactive → pending → firing (~3 min) | "Payment now fails 30%. The rule waits 2 minutes before firing to avoid false alarms." | `ERROR_RATE=0.3`, PromQL ratio, `for: 2m` | Run it in the background earlier so it fires on time; it restores `ERROR_RATE=0` at the end |
| 4:30 | Jenkins → `shop-pipeline` → Stage View; Grafana → Shop - Golden Signals | 7 green stages; request/error graphs moving | "Every commit goes through these seven stages; the last one runs the metric gate." | — | Show a screenshot if Jenkins is slow |

Optional (only if time or asked): `./terraform/emulator.sh cycle` → ends `Destroy complete! Resources: 47 destroyed. EC2 instances left: 0` (Verified 4 Dec; takes several minutes). Real AWS: **Not executed** — never run without explicit approval.

The alert step is the slowest (≈ 3 minutes to firing). Practical tip: start `alert-demo.sh` in a second terminal right after the HPA step, then show the rollback while it ramps up.

## 5. Troubleshooting
| Problem | Possible cause | Diagnostic | Safe solution |
|---|---|---|---|
| Browser cannot open the shop | `localhost` resolves to IPv6 `::1` | `curl -s -o /dev/null -w "%{http_code}" http://localhost:8888/` in WSL | Use `http://127.0.0.1:8888`, or `sudo sysctl -w net.ipv6.conf.all.disable_ipv6=0` |
| Store shows old version | `:dev` tag unchanged | `kubectl -n shop get pods` ages | `kubectl -n shop rollout restart deploy/web deploy/search deploy/payment` |
| Checkout errors / payments fail | `ERROR_RATE` left at 0.3 | env command in checklist | `kubectl -n shop set env deploy/payment ERROR_RATE=0` |
| Web pods 0/1 Ready | `FAIL_READY=true` left from rollback demo | env command in checklist | `kubectl -n shop set env deploy/web FAIL_READY=false` |
| `port 9090 already in use` | old port-forward | `ss -ltnp \| grep 9090` | use the existing one, or `pkill -f "port-forward svc/monitoring-kube-prometheus-prometheus"` |
| Alert stays inactive | not enough traffic, or Prometheus not reachable | Prometheus `/targets` | rerun `alert-demo.sh`; it starts its own port-forward |
| `terraform init` hangs | broken IPv6 route in WSL | `curl -6 -sI -m 10 https://registry.terraform.io` | `sudo sysctl -w net.ipv6.conf.all.disable_ipv6=1` (then use 127.0.0.1 in the browser) |
| `git pull` fails: cannot resolve github.com | WSL DNS/network | `getent hosts github.com` | `wsl --shutdown` from PowerShell, reopen WSL |
| A script was suspended with Ctrl+Z | — | `jobs` | `kill -9 %1`, then the two reset commands above |
| HPA stays at 4 after load | 120 s window + metrics lag | `kubectl -n shop get hpa -w` | Expected; explain it |
| Pods Pending | laptop out of memory | `kubectl describe pod` | close apps; restart Docker Desktop |

## 6. Backup plan
| Situation | Plan |
|---|---|
| No internet | Everything local still runs if images are already built and cached; skip `git pull`; skip Terraform (needs providers, unless cached in `~/.terraform.d/plugin-cache`) |
| A service will not start | Show the rollback/HPA parts from the recording; explain using slides 9 and 11 |
| Database will not start | `kubectl -n shop describe pod db-0`; if the PVC is broken, do not delete it live — switch to recording |
| Application crashes | That is a demo of self-healing: show the pod restarting (`get pods -w`) |
| External API down | The app has no external APIs; product images may load from the internet — layout still works |
| Different machine | Run `./scripts/install-tools.sh`, create `docker/.env`, `./scripts/local-k8s-up.sh`, `./monitoring/install.sh` (~20–30 min). **Requires team confirmation** that this was rehearsed on the second machine |
| Everything fails | Play the screen recording of the 4 Dec rehearsal and walk through `rehearsal-*.log` (PASS/FAIL table) |

# Pack 04 — Prometheus, Grafana and alerts

Owner: [member]

1. **Overview:** kube-prometheus-stack in namespace `monitoring` with our ServiceMonitors, 4 alert rules and 2 dashboards as code.
2. **Role:** shows health, fires alerts, and feeds the pipeline's metric gate.
3. **Why:** "know when something breaks" requirement and release safety.
4. **Location:** `monitoring/install.sh`, `values.yaml`, `servicemonitor-shop.yaml`, `alerts-shop.yaml`, `dashboards/generate.py` + JSON, `alert-demo.sh`, `port-forward.sh`; Ansible role `platform` installs the same on AWS.
5. **Code:** `install.sh` creates a random Grafana admin Secret and `helm upgrade --install monitoring prometheus-community/kube-prometheus-stack` (chart version optional via `CHART_VERSION`). `values.yaml`: disable k3s-incompatible scrape jobs; select all ServiceMonitors/rules; scrape/eval 15 s; retention 2 d; Grafana sidecar loads ConfigMaps labelled `grafana_dashboard=1`. Alerts: ShopHighErrorRate `sum by(service)(rate(5xx[5m]))/sum by(service)(rate(all[5m])) > 0.05 for 2m`; ShopPodCrashLooping restarts > 2 in 10 m; ShopTargetDown `up == 0` 2 m; ShopHPAMaxedOut current ≥ max for 5 m.
6. **Flow:** app counters → `/metrics` → ServiceMonitor → Prometheus scrape → rules → Alertmanager; Grafana queries Prometheus; Jenkins queries via API-server proxy.
7. **Inputs/outputs:** metrics `http_requests_total`, `http_request_duration_seconds`, `shop_orders_total`, `shop_payment_failures_total`, nginx exporter, kube-state-metrics → dashboards, alert states.
8. **Dependencies:** Prometheus Operator CRDs; the app's single-process metrics.
9. **Technologies:** Prometheus, Alertmanager, Grafana, kube-state-metrics, node-exporter, Helm.
10. **Why appropriate:** de-facto Kubernetes standard; free; operators make rules and monitors declarative.
11. **Alternatives:** Datadog/New Relic (SaaS cost), CloudWatch (AWS only), VictoriaMetrics, Loki for logs (not used).
12. **Config:** Grafana :3000 and Prometheus :9090 reached by port-forward.
13. **Run/test:** `./monitoring/install.sh`; `./monitoring/port-forward.sh`; `./monitoring/alert-demo.sh http://localhost:8888` (sets `ERROR_RATE=0.3`, restores 0 on exit).
14. **What can fail:** port 9090 already used (an old port-forward); dashboards missing (label); alert never fires if traffic is too low; Ctrl+Z leaves `ERROR_RATE=0.3`.
15. **Debug:** Prometheus `/targets` (all UP?), `/alerts`, `/rules`; `kubectl -n monitoring get pods`; run the alert expression in the Prometheus graph tab.
16. **Security:** random admin password in a Secret; UIs not exposed publicly (port-forward only).
17. **Implemented vs missing:** no Alertmanager receiver (email/Slack), no central logs, no tracing, 2-day retention.
18. **Beginner:** Prometheus is a nurse that checks every patient's pulse every 15 seconds and writes it down; Grafana draws the charts; an alert is the nurse calling the doctor when a reading stays bad for two minutes.
19. **Advanced:** `rate()` over 5 m smooths noise; `for: 2m` creates the pending state; the gate uses a 1 m window to react faster; per-process counters are why gunicorn runs one worker; ratio is NaN with no traffic, handled as 0 in the gate.
20. **Questions:** What are the golden signals? Pending vs firing? Why 15 s scrape? Where does the 5xx data come from? What happens with no traffic? How is the gate's query different from the alert's? Who gets notified? (Nobody yet.)

**Affects:** CI/CD Verify stage (Pack 05), HPA demo dashboard (Pack 03).

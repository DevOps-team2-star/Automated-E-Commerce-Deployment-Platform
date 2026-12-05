# Pack 02 — Nginx reverse proxy

Owner: [member]

1. **Overview:** the single public entry point of the shop, identical in compose and Kubernetes.
2. **Role:** routes to web/search/payment, rate-limits payment, retries failed upstreams, adds security headers, serves `/healthz` for probes and the ALB.
3. **Why:** one audited door; hides internal services; protects the most sensitive API.
4. **Location:** `nginx/default.conf`, `nginx/Dockerfile`, `nginx/50x.html`; K8s copies `k8s/base/nginx-default.conf`, `nginx-50x.html`; Deployment/Service `k8s/base/nginx.yaml`; drift check `scripts/check-sync.sh`.
5. **Code:** `limit_req_zone $binary_remote_addr zone=payment_limit:10m rate=10r/s` + `limit_req … burst=20 nodelay` + `limit_req_status 429` (`:12-13,50`); upstreams with `keepalive 16` (`:15-17`); `proxy_next_upstream error timeout http_502 http_503` (`:36`); trailing slash in `proxy_pass http://search_up/;` strips `/api/search` (`:48`); `/nginx_status` only from private ranges (`:55-63`); custom log format with upstream timing (`:8-9`).
6. **Flow:** client → nginx :8080 → upstream by location → response; on 502/503 try next upstream; on persistent errors serve `50x.html`.
7. **Inputs/outputs:** HTTP requests → proxied responses, 429 when over limit, access logs to stdout, `stub_status` to the exporter sidecar.
8. **Dependencies:** Service DNS names `web`, `search`, `payment`; exporter `nginx/nginx-prometheus-exporter:1.4.2`.
9. **Technologies:** `nginxinc/nginx-unprivileged:stable-alpine` (non-root, port 8080).
10. **Why appropriate:** mature, fast, one config file reused everywhere; the community ingress-nginx controller was retired in March 2026 (documented in `CLAUDE.md`).
11. **Alternatives:** Traefik (bundled with k3s, disabled here), HAProxy, Envoy/Gateway API, letting the ALB route by path.
12. **Config:** K8s Service type LoadBalancer port 80, `nodePort: 30080` (ALB target), metrics port 9113; 2 replicas; PDB `minAvailable: 1`; probes on `/healthz`.
13. **Run/test:** `./scripts/nginx-demo.sh` (routing and 429); `curl -s localhost:8888/healthz`.
14. **What can fail:** upstream DNS not resolvable at start (service missing), config drift between copies (Lint fails), rate limit too strict for tests.
15. **Debug:** `kubectl -n shop logs deploy/nginx -c nginx`, look at `upstream=` and `urt=` fields; `nginx -t` inside the container.
16. **Security:** non-root, `X-Content-Type-Options`, `X-Frame-Options DENY`; no TLS (HTTP only); **internal web → payment calls bypass the rate limit** because web uses `PAYMENT_URL=http://payment:8082` directly.
17. **Implemented vs missing:** implemented as above; missing TLS, rate limit on `/checkout`, WAF.
18. **Beginner:** Nginx is the receptionist: every visitor comes to it and it sends them to the right office, and it stops anyone knocking more than 10 times a second at the cashier.
19. **Advanced:** `$binary_remote_addr` keys the limit per client IP; behind the ALB all clients would appear as the ALB IP unless `real_ip` is configured (Recommendation: `set_real_ip_from` + `X-Forwarded-For`). Kubernetes Service DNS returns a ClusterIP that kube-proxy load-balances across pods.
20. **Questions:** What does `burst=20 nodelay` mean? Why 429? Why not an Ingress controller? How does Nginx load balance? What happens behind an ALB to per-IP rate limiting? Why keepalive? Why is the config copied into `k8s/base`?

**Affects:** ALB health check (`/healthz`), monitoring (exporter), smoke tests (all go through Nginx).
**Must also understand:** Services/NodePort (Pack 03), ALB (Pack 07).

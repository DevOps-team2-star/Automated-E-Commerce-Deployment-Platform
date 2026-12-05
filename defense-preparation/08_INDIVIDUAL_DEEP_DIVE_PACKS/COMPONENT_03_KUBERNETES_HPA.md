# Pack 03 — Kubernetes, HPA and Kustomize

Owner: [member]

1. **Overview:** the shop runs in namespace `shop` on k3s (k3d locally, EC2 on AWS), with probes, rolling updates, autoscaling and disruption budgets.
2. **Role:** keeps the right number of healthy pods running and replaces versions without downtime.
3. **Why:** zero-downtime and autoscaling requirements.
4. **Location:** `k8s/base/*`, `k8s/overlays/local/*`, `k8s/overlays/aws/*`, `scripts/local-k8s-up.sh`, `scripts/hpa-demo.sh`.
5. **Code:** `web.yaml`/`search.yaml`: no `replicas` (HPA owns it), `revisionHistoryLimit: 5`, `RollingUpdate maxSurge 1 maxUnavailable 0`, readiness `/ready` every 5 s (3 failures), liveness `/health` every 10 s after 10 s, requests 100m/128Mi, limits 500m/256Mi, `runAsNonRoot`, drop ALL. `payment.yaml`: `replicas: 2`. `hpa.yaml`: autoscaling/v2, min 2 max 6, 60% CPU, scale-down stabilization 120 s. `pdb.yaml`: `minAvailable: 1`. `kustomization.yaml`: namespace, labels, `configMapGenerator` for Nginx. Local overlay: Postgres StatefulSet (1 Gi PVC), HPA max 4, images `local/ecom-*:dev`. AWS overlay: `db-init` Job, Docker Hub images set by Jenkins.
6. **Flow (local):** `local-k8s-up.sh` → registry `k3d-registry.localhost:5050` → cluster `shop` (1 server, 2 agents, Traefik off, host 8888 → LB :80) → compose build → `k3d image import` → Secret `db-credentials` from `docker/.env` → `kubectl apply -k k8s/overlays/local` → `rollout restart` (because the `:dev` tag never changes) → wait for rollouts.
7. **Inputs/outputs:** manifests + images → running pods, Services, HPA decisions.
8. **Dependencies:** metrics-server (bundled with k3s) for HPA; Secret `db-credentials`; ConfigMaps `app-config`, optional `shop-env`.
9. **Technologies:** k3s, k3d, Kustomize, autoscaling/v2 HPA, policy/v1 PDB.
10. **Why appropriate:** k3s is light and identical locally and on EC2; Kustomize keeps one base.
11. **Alternatives:** minikube/kind, EKS; Helm for the app; KEDA for request-based scaling; VPA.
12. **Config:** see 5. Ports: web 8080, search 8081, payment 8082, nginx 80/30080/9113.
13. **Run/test:** `./scripts/local-k8s-up.sh`; `./scripts/hpa-demo.sh http://localhost:8888 120`; `kubectl -n shop get hpa -w`.
14. **What can fail:** HPA `<unknown>` CPU right after start (metrics not yet collected); image not imported (ImagePullBackOff); `apply` "unchanged" with mutable tags; port 8080 taken on the host (hence 8888).
15. **Debug:** `kubectl -n shop get pods`, `describe pod`, `get events --sort-by=.lastTimestamp`, `top pods`, `rollout history deploy/web`.
16. **Security:** non-root, no privilege escalation, capabilities dropped; Secrets are base64 (not encrypted at rest by default); no NetworkPolicies (Recommendation).
17. **Implemented vs missing:** implemented as above; missing NetworkPolicies, resource quotas, HA control plane.
18. **Beginner:** Kubernetes is a manager that always keeps the right number of workers on shift, sends home the ones who stop responding, and calls in extra workers when it gets busy.
19. **Advanced:** HPA desired = ceil(current × currentUtil / target). With 2 pods at ~250% of request: ceil(2 × 250/60) = 9 → capped at 4 locally. Readiness gating + `maxUnavailable: 0` makes a broken rollout stall instead of failing users. PDB protects only voluntary disruptions (drain), not crashes.
20. **Questions:** readiness vs liveness? Why requests for HPA? Why no replicas? Why 120 s window? What does `maxSurge 1` do? What does a PDB protect against? Why did search scale but payment not? What does Kustomize do that plain YAML doesn't?

**Affects:** rollback (Pack 06) relies on readiness + revision history; monitoring scrapes these pods.

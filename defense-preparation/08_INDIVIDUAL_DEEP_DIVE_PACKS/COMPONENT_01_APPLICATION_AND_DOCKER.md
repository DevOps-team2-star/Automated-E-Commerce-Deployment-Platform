# Pack 01 — Application, Docker and Compose

Owner: [member] (assign in `14_TEAM_OWNERSHIP_MATRIX.md`)

1. **Overview:** four provided Flask/PostgreSQL services, packaged by the team into images and a compose stack.
2. **Role in the whole:** everything else deploys, scales, observes or rolls back these images.
3. **Why it exists:** a container makes the runtime identical on a laptop, in Jenkins and in Kubernetes.
4. **Location:** `app/web|search|payment/{app.py,Dockerfile,requirements.txt,.dockerignore}`, `app/db/{Dockerfile,init.sql}`, `docker/docker-compose.yml`, `docker/.env.example`, `scripts/compose-smoke-test.sh`.
5. **Code explanation:**
   - web `index()` (`app/web/app.py:282`) calls search; `checkout()` (`:335`) validates and calls payment per line; `ready()` (`:271`) returns 503 if `FAIL_READY` or search is down.
   - search `db_query()` opens a connection per query (`search/app.py:27`); `burn_cpu()` (`:41`) hashes `CPU_WORK` times.
   - payment `pay()` (`payment/app.py:63`): `ERROR_RATE` → 500; numbers → 400; card `…0000` → 402; `FOR UPDATE` lock, stock check 409, update + insert in one transaction.
   - Every service: `before_request`/`after_request` hooks count requests and latency into Prometheus metrics.
   - Dockerfile: builder stage `pip install --prefix=/install`; runtime copies `/install` and `app.py`, `USER 10001`, `HEALTHCHECK`, gunicorn `--workers 1 --threads 8`.
6. **Execution flow:** `docker compose up` → db starts and becomes healthy (`pg_isready`) → search + payment start → web waits for both healthy → nginx waits for web.
7. **Inputs/outputs:** env vars (`DATABASE_URL`, `SEARCH_URL`, `PAYMENT_URL`, `APP_VERSION`, `ERROR_RATE`, `FAIL_READY`, `CPU_WORK`, `IMAGE_BASE_URL`) → HTTP JSON/HTML + `/metrics`.
8. **Dependencies:** PostgreSQL; web depends on search and payment; nginx depends on web.
9. **Technologies:** Python 3.12-slim, Flask 3.0.3, gunicorn 23.0.0, psycopg2-binary 2.9.10, requests 2.32.3, prometheus-client 0.21.1, postgres:16-alpine, Docker Compose.
10. **Why appropriate:** slim base keeps images small yet debuggable; multi-stage drops build tools; compose is the simplest multi-container runner.
11. **Alternatives:** distroless images (smaller, no shell), Alpine Python (musl issues with wheels), Buildpacks; Kubernetes-only testing instead of compose (slower feedback).
12. **Config:** `docker/.env` (git-ignored): `DB_PASSWORD` (mandatory, `${DB_PASSWORD:?…}`), `REGISTRY`, `TAG`, `NGINX_PORT`.
13. **Run/test:** `cp docker/.env.example docker/.env` (change password) → `docker compose -f docker/docker-compose.yml up -d --build` → `./scripts/compose-smoke-test.sh`.
14. **What can fail:** missing `.env` (compose refuses), port 80 busy (`NGINX_PORT`), stale volume with an old password (Postgres keeps the first password), DB not ready.
15. **Debug:** `docker compose ps`, `docker compose logs web`, `docker inspect --format '{{.State.Health.Status}}' shop-web-1`.
16. **Security:** non-root UID 10001; only nginx exposed; parameterised SQL; no auth; base images not digest-pinned; no image scanning.
17. **Implemented vs missing:** implemented as above. Missing: unit tests, payment method persistence, connection pooling, auth.
18. **Beginner explanation:** a container is a lunch box with the app and everything it needs; compose is the tray that carries all five boxes together and starts them in the right order.
19. **Advanced:** one worker per container keeps per-process Prometheus counters correct; scale-out happens through pods. Health-gated startup prevents a race where web starts before search. `init.sql` is idempotent so re-running is safe; but changing the password after the volume exists does nothing.
20. **Examiner questions:** image vs container? Why multi-stage? Why non-root? Why does only nginx publish a port? What is `HEALTHCHECK` used for? Why 1 worker? What happens if `DB_PASSWORD` is missing? How is overselling prevented? What happens if payment is down during checkout?

**Affects:** K8s probes use `/health` and `/ready`; monitoring uses `/metrics`; rollback demo uses `FAIL_READY`; alert demo uses `ERROR_RATE`.
**Must also understand:** Nginx routes (Pack 02), probes (Pack 03).
**If you don't know:** "The application code was provided; here is what I verified in it…"

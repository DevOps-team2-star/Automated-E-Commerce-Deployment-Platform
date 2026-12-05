# دليل التخصص: Docker (العضو: [اكتب الاسم])

**دورك في العرض:** شريحة 8، بعد ما عضو A يشرح رحلة الطلب، وقبل عضو Kubernetes.

**الحالة:** الـ Dockerfiles والـ compose **متنفّذين واتجرّبوا**. الـ pipeline بيستخدمهم في مرحلتي Build و Test، والبروفة اشتغلت عليهم.
**افتح الأول:** قسم 12 «المكتبة البصرية» ← Docker (رسمة المرحلتين).

## 1. الموضوع ده إيه أصلًا؟

مشكلة «عندي شغال وعندك لأ»: البرنامج محتاج نسخة Python معيّنة ومكتبات بنسخ معيّنة. **Docker** بيحط البرنامج وكل اللي محتاجه في **image**، فيشتغل نفس الشكل على اللابتوب وجوه Jenkins وجوه Kubernetes.

| المصطلح | معناه الحقيقي | عندنا |
|---|---|---|
| Image | قالب للقراءة بس، متكوّن من طبقات (layers) | `local/ecom-web:dev` أو `ecom-web:<sha>` |
| Container | image شغالة، وليها process و network خاصين بيها | الـ pod جواه container |
| Dockerfile | الوصفة اللي بتبني الـ image | `app/web/Dockerfile` |
| Layer | كل سطر في الـ Dockerfile بيعمل طبقة. Docker بيحفظها (cache) ومايعيدش غير اللي اتغيّر | لو `requirements.txt` ماتغيّرش، خطوة `pip install` ماتتعادش |
| Registry | مخزن الـ images | `localhost:5050` محليًا، و Docker Hub لـ AWS |
| Compose | ملف واحد بيشغّل كذا container مع بعض | `docker/docker-compose.yml` |

## 2. الـ Dockerfile بتاعنا سطر بسطر (`app/web/Dockerfile`)

```dockerfile
FROM python:3.12-slim AS builder          # (1) مرحلة بناء مؤقتة
WORKDIR /build
COPY requirements.txt .                     # (2) المكتبات قبل الكود عشان الـ cache
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

FROM python:3.12-slim                       # (3) مرحلة تشغيل نضيفة
ARG APP_VERSION=dev
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 APP_VERSION=${APP_VERSION}
RUN useradd --create-home --uid 10001 appuser
WORKDIR /app
COPY --from=builder /install /usr/local     # (4) ناخد المكتبات الجاهزة بس
COPY app.py .
USER 10001                                  # (5) مش root
EXPOSE 8080
HEALTHCHECK ... urlopen('http://localhost:8080/health')   # (6)
CMD ["gunicorn", "--bind", "0.0.0.0:8080", "--workers", "1", "--threads", "8", ...]   # (7)
```

1. **multi-stage**: المرحلة الأولى بتترمي بعد البناء، ومعاها الـ pip cache وأي حاجة اتسطّبت عشان البناء بس.
2. **ترتيب الـ cache**: لو غيّرت `app.py` بس، Docker بيعيد آخر طبقتين بس، والبناء يطلع في ثواني.
3. **slim**: أصغر من الـ image الكاملة، ولسه فيها shell للـ debugging. **البديل:** distroless، أصغر وأأمن بس مافيهاش shell.
4. ده اللي بيخلّي الـ image النهائية نضيفة.
5. **non-root**: لو حد اخترق التطبيق، مش هيبقى root جوه الـ container. وفي Kubernetes كمان فيه `runAsNonRoot` و`capabilities: drop: [ALL]`.
6. **HEALTHCHECK**: Docker و compose بيعرفوا منه إن الـ container «healthy». Kubernetes مابيستخدموش، عنده الـ probes بتاعته.
7. **worker واحد و 8 threads**: مكتبة Prometheus بتعد الطلبات في ذاكرة الـ process. لو فيه أكتر من worker، كل scrape بيقرا worker مختلف والأرقام تتلخبط، فبنكبّر بالـ pods. (السبب مكتوب كتعليق في الملف نفسه.)

`APP_VERSION` بيتحط وقت البناء (`args: APP_VERSION: ${TAG}`)، وبيظهر في الفوتر «version …»، والـ smoke test بيقراه.

## 3. الـ Compose (`docker/docker-compose.yml`)

```yaml
x-db-url: &db-url "postgresql://postgres:${DB_PASSWORD:?set DB_PASSWORD in docker/.env}@db:5432/shop"
services:
  db:      healthcheck: pg_isready ; volumes: pgdata
  search:  depends_on: db: { condition: service_healthy }
  payment: depends_on: db: { condition: service_healthy }
  web:     depends_on: search+payment healthy
  nginx:   ports: ["${NGINX_PORT:-80}:8080"]   # الوحيد اللي فاتح port
```

- `${DB_PASSWORD:?…}`: لو الباسورد مش موجود في `docker/.env`، compose **يرفض يشتغل** بدل ما يشتغل بباسورد فاضي.
- `condition: service_healthy`: كل خدمة بتستنى اللي قبلها يبقى healthy، مش بس «اشتغل». ده بيمنع إن web يقوم قبل search.
- nginx بس اللي ليه `ports`. الباقي بيتكلموا جوه شبكة compose بالأسماء (`search:8081`).
- `pgdata` volume: البيانات بتفضل لو الـ container اتمسح. **فخ:** لو غيّرت `DB_PASSWORD` بعد أول تشغيل، Postgres هيفضل بالباسورد القديم، لأن `init.sql` والباسورد بيتطبقوا أول مرة بس على volume فاضي.

## 4. إزاي Docker بيتربط بباقي الفريق

| مع مين | العلاقة |
|---|---|
| CI/CD (Kareem) | مرحلة Build = `docker compose build`. مرحلة Test = compose + smoke test. مرحلة Push = `docker push` بالـ tag = git SHA |
| Kubernetes | نفس الـ images بتتشغل في الـ pods. محليًا بتتنقل للـ cluster بـ `k3d image import`. الـ Kubernetes مابيستخدمش compose |
| Nginx | الـ image بتاعة nginx هي `nginx-unprivileged`، يعني non-root وبتسمع على 8080 |
| Monitoring | قرار الـ worker الواحد معمول عشان المراقبة |

**Compose ولا Kubernetes؟** الاتنين بيشغّلوا كذا container، يعني بينهم تداخل. Compose لجهاز واحد وللاختبار السريع. Kubernetes بيضيف التوسع والـ self-healing والـ rolling update. عندنا الاتنين: compose للتطوير ولمرحلة Test، و Kubernetes للتشغيل.

## 5. إزاي نعرف إنه شغال؟

```bash
cp docker/.env.example docker/.env      # وغيّر الباسورد
docker compose -f docker/docker-compose.yml up -d --build
docker compose -f docker/docker-compose.yml ps     # كله healthy
./scripts/compose-smoke-test.sh                   # PASS purchase, PASS declined card -> 402
docker images | grep ecom                          # الأحجام والـ tags
```

## 6. لو حصلت مشكلة

| اللي شايفه | السبب | الحل |
|---|---|---|
| `set DB_PASSWORD in docker/.env` | الملف مش موجود | `cp docker/.env.example docker/.env` |
| port 80 مستخدم | برنامج تاني ماسكه | `NGINX_PORT=8081` في `.env` |
| web فضل `starting` | search أو payment مش healthy | `docker compose logs search` |
| Postgres بيرفض الباسورد | volume قديم بباسورد قديم | ارجع للباسورد القديم. ولو هتمسح الـ volume، اسأل الفريق الأول، لأن الطلبات المحلية هتضيع |

## 7. أسئلة متوقعة، وتبني الإجابة منين

| السؤال | من فين |
|---|---|
| image و container؟ | قالب مقابل نسخة شغالة منه |
| ليه multi-stage؟ | نرمي أدوات البناء والـ cache، فالـ image تبقى أصغر وفيها حاجات أقل ممكن تتهاجم |
| ليه non-root؟ | يقلل الضرر لو حد اخترق التطبيق |
| ليه nginx بس اللي ليه port؟ | الخدمات الداخلية مش محتاجة تتشاف من بره |
| ليه مش latest؟ | latest بيتغيّر معناه. الـ SHA بيربط الـ image بـ commit، والـ rollback يبقى ليه هدف |
| إزاي تصغّر الـ images أكتر؟ | distroless، تثبيت الـ base بالـ digest، فحص Trivy. **(مش متعمولين عندنا، اقتراحات)** |
| HEALTHCHECK بيستخدمه مين؟ | Docker و compose. Kubernetes بيستخدم الـ probes |
| ليه compose لو عندنا Kubernetes؟ | اختبار سريع ومعزول في الـ pipeline قبل ما نلمس الـ cluster |
| حصل إيه لو الـ db container اتمسح؟ | البيانات في `pgdata` volume وبتفضل |

**لو مش عارف:** «الفحص الأمني للـ images (scanning) مش موجود عندنا، ولو هنضيفه هيبقى Trivy في مرحلة Lint أو Build.»


---
[⬅ الأدلة](README.md) · [index.html#p09](../index.html#p09)

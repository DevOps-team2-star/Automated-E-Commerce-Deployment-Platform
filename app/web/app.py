"""web service: storefront that calls search and payment.

Provided code. For the CI/CD demo, change STORE_TITLE below, commit and push.
Env vars:
  SEARCH_URL      http://search:8081
  PAYMENT_URL     http://payment:8082
  IMAGE_BASE_URL  e.g. https://<bucket>.s3.eu-central-1.amazonaws.com/images  (optional)
  FAIL_READY      "true" makes /ready return 503 (simulates a bad release for rollback demos)
"""
import os
import time

import requests
from flask import Flask, g, jsonify, redirect, render_template_string, request, url_for
from prometheus_client import CONTENT_TYPE_LATEST, Counter, Histogram, generate_latest

STORE_TITLE = "DevOps Team 2 Shop"  # change me to demo a deployment
VERSION = os.environ.get("APP_VERSION", "dev")

SERVICE = "web"
SEARCH_URL = os.environ.get("SEARCH_URL", "http://localhost:8081")
PAYMENT_URL = os.environ.get("PAYMENT_URL", "http://localhost:8082")
IMAGE_BASE_URL = os.environ.get("IMAGE_BASE_URL", "").rstrip("/")
FAIL_READY = os.environ.get("FAIL_READY", "false").lower() == "true"

app = Flask(__name__)

REQUESTS = Counter("http_requests_total", "HTTP requests", ["service", "endpoint", "status"])
LATENCY = Histogram("http_request_duration_seconds", "Request latency", ["service", "endpoint"])

PAGE = """<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{{ title }}</title>
<style>
 :root{--nav:#0f1b2d;--nav2:#1b2b44;--accent:#f5a623;--accent-d:#d98a0b;--buy:#ffcf4d;--link:#0a6ebd;--price:#b12704;--bg:#eaeded;--line:#d5d9d9}
 *{box-sizing:border-box}
 body{font-family:Arial,Helvetica,sans-serif;margin:0;background:var(--bg);color:#0f1111;font-size:14px}
 a{color:var(--link);text-decoration:none}
 .top{background:var(--nav);color:#fff;display:flex;align-items:center;gap:16px;padding:10px 18px}
 .logo{font-size:22px;font-weight:700;letter-spacing:.3px;color:#fff;white-space:nowrap}
 .logo b{color:var(--accent)}
 .search{flex:1;display:flex;min-width:160px}
 .search input{flex:1;border:0;padding:11px 14px;font-size:15px;border-radius:6px 0 0 6px;outline:none}
 .search input:focus{box-shadow:0 0 0 3px var(--accent)}
 .search button{border:0;background:var(--accent);padding:0 20px;font-size:16px;cursor:pointer;border-radius:0 6px 6px 0}
 .search button:hover{background:var(--accent-d)}
 .ver{font-size:12px;color:#aab7c8;white-space:nowrap}
 .sub{background:var(--nav2);color:#fff;padding:8px 18px;display:flex;gap:18px;font-size:13px;flex-wrap:wrap}
 .sub span,.sub a{color:#fff;opacity:.9}
 .hero{background:linear-gradient(120deg,#16314f,#2a5d8f 55%,#f5a623);color:#fff;padding:30px 24px 78px;margin-bottom:-52px}
 .hero h1{margin:0 0 6px;font-size:28px}
 .hero p{margin:0;opacity:.92}
 .wrap{max-width:1280px;margin:0 auto;padding:0 16px 40px;position:relative}
 .msg{padding:12px 16px;border-radius:8px;margin:16px 0;border:1px solid}
 .ok{background:#e7f6e7;border-color:#7fc47f;color:#0b5d0b}
 .err{background:#fdeaea;border-color:#e08b8b;color:#8a1111}
 .bar{background:#fff;border:1px solid var(--line);border-radius:8px;padding:10px 14px;margin:16px 0;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
 .bar select,.bar label{font-size:13px}
 .bar select{padding:6px;border-radius:6px;border:1px solid var(--line)}
 .count{margin-left:auto;color:#565959}
 .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}
 .card{background:#fff;border:1px solid var(--line);border-radius:8px;padding:14px;display:flex;flex-direction:column;transition:box-shadow .15s,transform .15s}
 .card:hover{box-shadow:0 6px 18px rgba(15,27,45,.18);transform:translateY(-2px)}
 .pic{height:170px;border-radius:6px;background:#f3f5f7;display:flex;align-items:center;justify-content:center;overflow:hidden;margin-bottom:10px}
 .pic img{width:100%;height:100%;object-fit:cover}
 .pic .ph{font-size:46px;font-weight:700;color:#9aa7b5}
 .card h3{font-size:15px;line-height:1.3;margin:0 0 4px;font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:39px}
 .desc{color:#565959;font-size:12.5px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:35px}
 .price{margin:10px 0 2px;color:var(--price);font-size:12px}
 .price .n{font-size:26px;font-weight:600;color:#0f1111}
 .price sup{font-size:13px;color:#0f1111;font-weight:600;position:relative;top:-8px}
 .stock{font-size:12.5px;margin-bottom:10px}
 .in{color:#007600}.low{color:#b12704;font-weight:600}.out{color:#8a1111;font-weight:600}
 .buy{margin-top:auto}
 .buy button{width:100%;padding:10px;border:1px solid #c89411;background:var(--buy);border-radius:20px;font-size:14px;cursor:pointer}
 .buy button:hover{background:#f7c52e}
 .buy button:disabled{background:#e3e6e6;border-color:#c7c9c9;cursor:not-allowed;color:#6b6e6e}
 .empty{background:#fff;border:1px solid var(--line);border-radius:8px;padding:40px;text-align:center;color:#565959}
 footer{background:var(--nav);color:#aab7c8;text-align:center;padding:22px 12px;font-size:12.5px;margin-top:30px}
 footer a{color:#fff}
 footer .t{display:block;background:var(--nav2);color:#fff;padding:12px;margin:-22px -12px 18px}
 @media(max-width:640px){.top{flex-wrap:wrap}.ver{display:none}.hero h1{font-size:22px}}
</style></head>
<body>
<div class="top">
 <a class="logo" href="/">{{ title }}<b>.</b></a>
 <form class="search" method="get" action="/" role="search">
  <input name="q" value="{{ q }}" placeholder="Search products" aria-label="Search products">
  <button aria-label="Search">&#128269;</button>
 </form>
 <span class="ver">version {{ version }}</span>
</div>
<div class="sub"><a href="/">All products</a><span>Secure checkout</span><span>Live inventory</span><span>Zero-downtime releases</span></div>
<div class="hero"><div class="wrap" style="padding-bottom:0"><h1>{{ 'Results for "' ~ q ~ '"' if q else 'Everything you need, delivered continuously' }}</h1><p>{{ 'Browse the matching products below.' if q else 'Browse the catalogue, buy in one click.' }}</p></div></div>
<div class="wrap">
 {% if message %}<div class="msg {{ 'ok' if ok else 'err' }}">{{ message }}</div>{% endif %}
 {% if error %}<div class="msg err">Catalogue unavailable: {{ error }}</div>{% endif %}
 <div class="bar">
  <strong>{{ 'Results' if q else 'All products' }}</strong>
  <label>Sort by <select id="sort"><option value="">Featured</option><option value="asc">Price: low to high</option><option value="desc">Price: high to low</option><option value="name">Name</option></select></label>
  <label><input type="checkbox" id="instock"> In stock only</label>
  <span class="count" id="count">{{ products|length }} item{{ '' if products|length == 1 else 's' }}</span>
 </div>
 {% if not products and not error %}<div class="empty">No products found{{ ' for "' ~ q ~ '"' if q }}. <a href="/">Show all products</a></div>{% endif %}
 <div class="grid" id="grid">
 {% for p in products %}
  <div class="card" data-price="{{ p.price }}" data-name="{{ p.name|lower }}" data-stock="{{ p.stock }}" data-i="{{ loop.index0 }}">
   <div class="pic">{% if image_base %}<img src="{{ image_base }}/{{ p.image }}" alt="{{ p.name }}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'ph',textContent:this.alt.charAt(0)}))">{% else %}<span class="ph">{{ p.name[:1] }}</span>{% endif %}</div>
   <h3>{{ p.name }}</h3>
   <div class="desc">{{ p.description }}</div>
   <div class="price">$<span class="n">{{ ('%.2f' % p.price).split('.')[0] }}</span><sup>{{ ('%.2f' % p.price).split('.')[1] }}</sup></div>
   {% if p.stock <= 0 %}<div class="stock out">Out of stock</div>
   {% elif p.stock <= 5 %}<div class="stock low">Only {{ p.stock }} left in stock</div>
   {% else %}<div class="stock in">In stock ({{ p.stock }} available)</div>{% endif %}
   <form class="buy" method="post" action="/buy">
    <input type="hidden" name="product_id" value="{{ p.id }}">
    <button {{ 'disabled' if p.stock <= 0 }}>Buy now</button>
   </form>
  </div>
 {% endfor %}
 </div>
</div>
<footer><a class="t" href="#" onclick="window.scrollTo({top:0,behavior:'smooth'});return false">Back to top</a>{{ title }} &middot; version {{ version }}</footer>
<script>
(function(){
 var grid=document.getElementById('grid');if(!grid)return;
 var cards=[].slice.call(grid.children),sort=document.getElementById('sort'),stock=document.getElementById('instock'),count=document.getElementById('count');
 function apply(){
  var list=cards.slice();
  if(sort.value==='asc')list.sort(function(a,b){return a.dataset.price-b.dataset.price});
  else if(sort.value==='desc')list.sort(function(a,b){return b.dataset.price-a.dataset.price});
  else if(sort.value==='name')list.sort(function(a,b){return a.dataset.name.localeCompare(b.dataset.name)});
  else list.sort(function(a,b){return a.dataset.i-b.dataset.i});
  var shown=0;list.forEach(function(c){var hide=stock.checked&&Number(c.dataset.stock)<=0;c.style.display=hide?'none':'';if(!hide)shown++;grid.appendChild(c)});
  count.textContent=shown+' item'+(shown===1?'':'s');
 }
 sort.addEventListener('change',apply);stock.addEventListener('change',apply);
})();
</script>
</body></html>"""


@app.before_request
def _start_timer():
    g.start = time.time()


@app.after_request
def _record(resp):
    if request.path != "/metrics":
        endpoint = request.url_rule.rule if request.url_rule else "unknown"
        REQUESTS.labels(SERVICE, endpoint, str(resp.status_code)).inc()
        LATENCY.labels(SERVICE, endpoint).observe(time.time() - g.start)
    return resp


@app.get("/health")
def health():
    return jsonify(status="ok", service=SERVICE, version=VERSION)


@app.get("/ready")
def ready():
    if FAIL_READY:
        return jsonify(status="not ready", reason="FAIL_READY=true"), 503
    try:
        requests.get(f"{SEARCH_URL}/health", timeout=2).raise_for_status()
        return jsonify(status="ready")
    except requests.RequestException as exc:
        return jsonify(status="not ready", error=str(exc)), 503


@app.get("/")
def index():
    q = request.args.get("q", "").strip()
    products, error = [], None
    try:
        if q:
            r = requests.get(f"{SEARCH_URL}/search", params={"q": q}, timeout=5)
            r.raise_for_status()
            products = r.json()["results"]
        else:
            r = requests.get(f"{SEARCH_URL}/products", timeout=5)
            r.raise_for_status()
            products = r.json()
    except (requests.RequestException, KeyError, ValueError) as exc:
        error = str(exc)
    status = 200 if error is None else 503
    return (
        render_template_string(
            PAGE,
            title=STORE_TITLE,
            version=VERSION,
            products=products,
            q=q,
            error=error,
            message=request.args.get("msg"),
            ok=request.args.get("ok") == "1",
            image_base=IMAGE_BASE_URL,
        ),
        status,
    )


@app.post("/buy")
def buy():
    product_id = request.form.get("product_id", "0")
    try:
        r = requests.post(f"{PAYMENT_URL}/pay", json={"product_id": product_id, "quantity": 1}, timeout=5)
        data = r.json()
        if r.ok:
            return redirect(url_for("index", msg=f"Order {data['order_id']} paid: ${data['amount']}", ok=1))
        return redirect(url_for("index", msg=f"Payment failed: {data.get('error') or data.get('reason')}"))
    except (requests.RequestException, ValueError) as exc:
        return redirect(url_for("index", msg=f"Payment service unavailable: {exc}"))


@app.get("/metrics")
def metrics():
    return generate_latest(), 200, {"Content-Type": CONTENT_TYPE_LATEST}


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8080)

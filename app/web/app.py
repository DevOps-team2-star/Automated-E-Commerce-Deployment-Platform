"""web service: storefront that calls search and payment.

Provided code. For the CI/CD demo, change STORE_TITLE below, commit and push.
Env vars:
  SEARCH_URL      http://search:8081
  PAYMENT_URL     http://payment:8082
  IMAGE_BASE_URL  e.g. https://<bucket>.s3.eu-central-1.amazonaws.com/images  (optional)
  FAIL_READY      "true" makes /ready return 503 (simulates a bad release for rollback demos)
"""
import os
import socket
import time

import requests
from flask import Flask, g, jsonify, redirect, render_template_string, request, url_for
from prometheus_client import CONTENT_TYPE_LATEST, Counter, Histogram, generate_latest

STORE_TITLE = "DevOps Team 2 Shop"  # change me to demo a deployment
VERSION = os.environ.get("APP_VERSION", "dev")

SERVICE = "web"
POD = socket.gethostname()  # shown in the footer: which pod served this page (Kubernetes sets it to the pod name)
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
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23f5a623'/%3E%3Cpath d='M16 7l8 4.5v9L16 25l-8-4.5v-9z' fill='none' stroke='%230f1b2d' stroke-width='2.2'/%3E%3C/svg%3E">
<style>
 :root{--nav:#0f1b2d;--nav2:#1b2b44;--accent:#f5a623;--accent-d:#d98a0b;--buy:#ffcf4d;--link:#0a6ebd;--price:#b12704;--bg:#eaeded;--line:#d5d9d9}
 *{box-sizing:border-box}
 body{font-family:Arial,Helvetica,sans-serif;margin:0;background:var(--bg);color:#0f1111;font-size:14px}
 a{color:var(--link);text-decoration:none}
 .top{background:var(--nav);color:#fff;display:flex;align-items:center;gap:16px;padding:10px 18px}
 .logo{display:flex;align-items:center;gap:9px;font-size:22px;font-weight:700;letter-spacing:.3px;color:#fff;white-space:nowrap}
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
 .buy{margin:0}
 .buy button{width:100%;padding:10px;border:1px solid #c89411;background:var(--buy);border-radius:20px;font-size:14px;cursor:pointer}
 .buy button:hover{background:#f7c52e}
 .buy button:disabled{background:#e3e6e6;border-color:#c7c9c9;cursor:not-allowed;color:#6b6e6e}
 .empty{background:#fff;border:1px solid var(--line);border-radius:8px;padding:40px;text-align:center;color:#565959}
 footer{background:var(--nav);color:#aab7c8;text-align:center;padding:22px 12px;font-size:12.5px;margin-top:30px}
 footer a{color:#fff}
 footer .t{display:block;background:var(--nav2);color:#fff;padding:12px;margin:-22px -12px 18px}
 .cartbtn{background:none;border:1px solid transparent;color:#fff;cursor:pointer;font-size:14px;display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:6px;white-space:nowrap}
 .cartbtn:hover{border-color:#fff}
 .cartbtn .bdg{background:var(--accent);color:#0f1111;font-weight:700;border-radius:12px;min-width:24px;padding:2px 7px;text-align:center}
 .cartbtn .tot{font-size:12px;color:#aab7c8}
 .actions{margin-top:auto;display:flex;flex-direction:column;gap:8px}
 .actions form{margin:0}
 .add{width:100%;padding:10px;border:1px solid #d5a229;background:#fff3cd;border-radius:20px;font-size:14px;cursor:pointer}
 .add:hover{background:#ffe9a8}.add:disabled{background:#e3e6e6;border-color:#c7c9c9;cursor:not-allowed;color:#6b6e6e}
 .ov{position:fixed;inset:0;background:rgba(15,27,45,.55);z-index:40}
 .drawer{position:fixed;top:0;right:0;height:100%;width:400px;max-width:100%;background:#fff;z-index:50;display:flex;flex-direction:column;transform:translateX(100%);transition:transform .22s;box-shadow:-6px 0 24px rgba(0,0,0,.25)}
 .drawer.open{transform:none}
 .dh{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-bottom:1px solid var(--line);font-size:17px}
 .dh button{border:0;background:none;font-size:26px;cursor:pointer;line-height:1}
 #items{flex:1;overflow:auto;padding:8px 16px}
 .it{display:flex;gap:10px;padding:12px 0;border-bottom:1px solid #eee;align-items:flex-start}
 .it .nm{flex:1;font-weight:600;font-size:14px}.it .pr{color:var(--price);font-weight:600}
 .q{display:flex;align-items:center;gap:6px;margin-top:6px}
 .q button{width:26px;height:26px;border:1px solid var(--line);background:#f7f8f8;border-radius:50%;cursor:pointer}
 .q .rm{width:auto;height:auto;border:0;border-radius:0;background:none;color:var(--link);cursor:pointer;font-size:12px;margin-left:8px}
 .sum{padding:12px 16px;border-top:1px solid var(--line);font-size:16px}
 .pay{margin:0 16px;border:1px solid var(--line);border-radius:8px;padding:8px 12px}
 .pay legend{font-size:13px;font-weight:600;padding:0 6px}
 .pay label{display:block;padding:5px 0;cursor:pointer}
 .note{font-size:11.5px;color:#565959;padding:8px 16px}
 .place{margin:4px 16px 14px;padding:12px;border:1px solid #c89411;background:var(--buy);border-radius:22px;font-size:15px;cursor:pointer}
 .place:hover{background:#f7c52e}.place:disabled{background:#e3e6e6;border-color:#c7c9c9;cursor:not-allowed;color:#6b6e6e}
 #result{margin:0 16px 12px;display:none}
 .emptycart{color:#565959;text-align:center;padding:40px 0}
 @media(max-width:640px){.top{flex-wrap:wrap}.ver{display:none}.hero h1{font-size:22px}}
 .sub .demo{margin-left:auto;background:#2a3b57;color:#ffd58a;border:1px solid #f5a623;border-radius:12px;padding:2px 10px;font-size:12px}
 footer code{background:rgba(255,255,255,.08);padding:1px 6px;border-radius:4px}
</style></head>
<body>
<div class="top">
 <a class="logo" href="/"><svg class="mark" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#f5a623"/><path d="M16 7l8 4.5v9L16 25l-8-4.5v-9z" fill="none" stroke="#0f1b2d" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 11.5l8 4.5 8-4.5M16 16v9" fill="none" stroke="#0f1b2d" stroke-width="2.2" stroke-linejoin="round"/></svg><span>{{ title }}<b>.</b></span></a>
 <form class="search" method="get" action="/" role="search">
  <input name="q" value="{{ q }}" placeholder="Search products" aria-label="Search products">
  <button aria-label="Search">&#128269;</button>
 </form>
 <button class="cartbtn" id="cartbtn" type="button" aria-label="Open cart">&#128722; <span class="bdg" id="cbadge">0</span> <span class="tot" id="ctotal">$0.00</span></button>
 <span class="ver">version {{ version }}</span>
</div>
<div class="sub"><a href="/">All products</a><span>Secure checkout</span><span>Live inventory</span><span>Zero-downtime releases</span><span class="demo" title="Products, prices and orders are sample data. No real payment is taken.">Demo store &middot; sample data</span></div>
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
  <div class="card" data-price="{{ p.price }}" data-name="{{ p.name|lower }}" data-stock="{{ p.stock }}" data-i="{{ loop.index0 }}" data-id="{{ p.id }}" data-title="{{ p.name }}">
   <div class="pic">{% if image_base %}<img src="{{ image_base }}/{{ p.image }}" alt="{{ p.name }}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'ph',textContent:this.alt.charAt(0)}))">{% else %}<span class="ph">{{ p.name[:1] }}</span>{% endif %}</div>
   <h3>{{ p.name }}</h3>
   <div class="desc">{{ p.description }}</div>
   <div class="price">$<span class="n">{{ ('%.2f' % p.price).split('.')[0] }}</span><sup>{{ ('%.2f' % p.price).split('.')[1] }}</sup></div>
   {% if p.stock <= 0 %}<div class="stock out">Out of stock</div>
   {% elif p.stock <= 5 %}<div class="stock low">Only {{ p.stock }} left in stock</div>
   {% else %}<div class="stock in">In stock ({{ p.stock }} available)</div>{% endif %}
   <div class="actions">
    <button type="button" class="add" {{ 'disabled' if p.stock <= 0 }}>Add to cart</button>
    <form class="buy" method="post" action="/buy">
     <input type="hidden" name="product_id" value="{{ p.id }}">
     <button {{ 'disabled' if p.stock <= 0 }}>Buy now</button>
    </form>
   </div>
  </div>
 {% endfor %}
 </div>
</div>
<footer><a class="t" href="#" onclick="window.scrollTo({top:0,behavior:'smooth'});return false">Back to top</a>{{ title }} &middot; version {{ version }} &middot; served by pod <code>{{ pod }}</code></footer>
<div id="ov" class="ov" hidden></div>
<aside id="drawer" class="drawer" aria-hidden="true" aria-label="Shopping cart">
 <div class="dh"><strong>Shopping cart</strong><button id="dclose" type="button" aria-label="Close cart">&times;</button></div>
 <div id="items"></div>
 <div class="sum">Subtotal (<span id="dcount">0</span> items): <b id="dtotal">$0.00</b></div>
 <fieldset class="pay"><legend>Payment method</legend>
  <label><input type="radio" name="pm" value="card" checked> Credit / debit card <small>(test)</small></label>
  <label id="declwrap" style="padding-left:22px;font-size:12.5px;color:#565959"><input type="checkbox" id="decl"> Simulate a declined card</label>
  <label><input type="radio" name="pm" value="cod"> Cash on delivery</label>
  <label><input type="radio" name="pm" value="bank"> Bank transfer</label>
  <label><input type="radio" name="pm" value="wallet"> Digital wallet</label>
 </fieldset>
 <div class="note">Demo store: no real payment is taken. Never type real card details here.</div>
 <div id="result" class="msg" role="status"></div>
 <button id="place" class="place" type="button">Place order</button>
</aside>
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
<script>
{% raw %}
(function(){
 var KEY='shop_cart_v1',mem={};
 function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return mem}}
 function save(c){mem=c;try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}}
 var cart=load();
 var $=function(id){return document.getElementById(id)};
 function money(n){return '$'+n.toFixed(2)}
 function totals(){var n=0,t=0;Object.keys(cart).forEach(function(k){n+=cart[k].qty;t+=cart[k].qty*cart[k].price});return {n:n,t:t}}
 function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
 function render(){
  var tt=totals();$('cbadge').textContent=tt.n;$('ctotal').textContent=money(tt.t);$('dcount').textContent=tt.n;$('dtotal').textContent=money(tt.t);
  var box=$('items');box.textContent='';
  var ids=Object.keys(cart);
  if(!ids.length){box.appendChild(el('div','emptycart','Your cart is empty.'))}
  ids.forEach(function(k){
   var it=cart[k],row=el('div','it'),info=el('div','nm',it.name),pr=el('div','pr',money(it.price*it.qty)),q=el('div','q');
   var minus=el('button',null,'\u2212'),plus=el('button',null,'+'),rm=el('button','rm','Remove');
   minus.type=plus.type=rm.type='button';
   minus.onclick=function(){change(k,-1)};plus.onclick=function(){change(k,1)};rm.onclick=function(){delete cart[k];save(cart);render()};
   q.appendChild(minus);q.appendChild(el('span',null,String(it.qty)));q.appendChild(plus);q.appendChild(rm);
   info.appendChild(q);row.appendChild(info);row.appendChild(pr);box.appendChild(row);
  });
  $('place').disabled=!ids.length;
 }
 function change(k,d){var it=cart[k];if(!it)return;it.qty=Math.max(1,Math.min(it.stock,20,it.qty+d));save(cart);render()}
 function add(card){
  var id=card.dataset.id,stock=Number(card.dataset.stock);if(stock<=0)return;
  var it=cart[id]||{id:id,name:card.dataset.title,price:Number(card.dataset.price),stock:stock,qty:0};
  it.stock=stock;it.qty=Math.min(stock,20,it.qty+1);cart[id]=it;save(cart);render();openDrawer();
 }
 function openDrawer(){$('drawer').classList.add('open');$('drawer').setAttribute('aria-hidden','false');$('ov').hidden=false}
 function closeDrawer(){$('drawer').classList.remove('open');$('drawer').setAttribute('aria-hidden','true');$('ov').hidden=true}
 [].forEach.call(document.querySelectorAll('.card .add'),function(b){b.addEventListener('click',function(){add(b.closest('.card'))})});
 $('cartbtn').onclick=openDrawer;$('dclose').onclick=closeDrawer;$('ov').onclick=closeDrawer;
 document.addEventListener('keydown',function(e){if(e.key==='Escape')closeDrawer()});
 function method(){return document.querySelector('input[name=pm]:checked').value}
 function syncDecl(){$('declwrap').style.display=method()==='card'?'block':'none'}
 [].forEach.call(document.querySelectorAll('input[name=pm]'),function(r){r.addEventListener('change',syncDecl)});syncDecl();
 function show(text,ok){var r=$('result');r.className='msg '+(ok?'ok':'err');r.textContent=text;r.style.display='block'}
 $('place').onclick=function(){
  var items=Object.keys(cart).map(function(k){return {id:Number(k),qty:cart[k].qty}});if(!items.length)return;
  var btn=$('place');btn.disabled=true;btn.textContent='Placing order...';
  fetch('/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:items,method:method(),declined_test:$('decl').checked})})
  .then(function(r){return r.json().then(function(j){return {status:r.status,body:j}})})
  .then(function(x){
   var b=x.body,paid=b.paid||[],failed=b.failed||[];
   paid.forEach(function(o){delete cart[String(o.product_id)]});save(cart);render();
   if(paid.length&&!failed.length){show('Order placed: '+paid.map(function(o){return '#'+o.order_id}).join(', ')+' - total '+money(b.total)+' via '+b.method_label+'. The page will refresh.',true);setTimeout(function(){location.reload()},2500)}
   else if(paid.length){show('Partly placed: '+paid.length+' paid, '+failed.length+' failed ('+failed.map(function(f){return f.reason}).join('; ')+'). Failed items stay in your cart.',false)}
   else{show('Order failed: '+(b.error||failed.map(function(f){return f.reason}).join('; ')||'unknown error'),false)}
  })
  .catch(function(e){show('Could not reach the shop: '+e,false)})
  .then(function(){btn.textContent='Place order';btn.disabled=!Object.keys(cart).length});
 };
 render();
})();
{% endraw %}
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
            pod=POD,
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


PAYMENT_METHODS = {
    "card": "credit / debit card (test)",
    "cod": "cash on delivery",
    "bank": "bank transfer",
    "wallet": "digital wallet",
}


@app.post("/checkout")
def checkout():
    """Cart checkout: one payment-service call per cart line (no real payment; the method is a demo choice)."""
    body = request.get_json(silent=True) or {}
    method = str(body.get("method", "card"))
    raw_items = body.get("items")
    if method not in PAYMENT_METHODS:
        return jsonify(error="unknown payment method"), 400
    if not isinstance(raw_items, list) or not 1 <= len(raw_items) <= 20:
        return jsonify(error="cart must contain 1 to 20 lines"), 400
    items = []
    try:
        for it in raw_items:
            items.append((int(it["id"]), max(1, min(20, int(it["qty"])))))
    except (KeyError, TypeError, ValueError):
        return jsonify(error="invalid cart line"), 400
    card = "4000000000000000" if method == "card" and body.get("declined_test") else "4242424242424242"
    paid, failed = [], []
    for product_id, qty in items:
        try:
            r = requests.post(
                f"{PAYMENT_URL}/pay", json={"product_id": product_id, "quantity": qty, "card": card}, timeout=5
            )
            data = r.json()
            if r.ok:
                paid.append({"product_id": product_id, "order_id": data["order_id"], "amount": data["amount"]})
            else:
                failed.append({"product_id": product_id, "reason": data.get("error") or data.get("reason") or "failed",
                               "status": r.status_code})
        except (requests.RequestException, ValueError, KeyError) as exc:
            failed.append({"product_id": product_id, "reason": f"payment service unavailable: {exc}", "status": 503})
    status = 200
    if not paid and failed and all(f["status"] >= 500 for f in failed):
        status = 502
    return (
        jsonify(
            paid=paid,
            failed=failed,
            total=round(sum(p["amount"] for p in paid), 2),
            method=method,
            method_label=PAYMENT_METHODS[method],
        ),
        status,
    )


@app.get("/metrics")
def metrics():
    return generate_latest(), 200, {"Content-Type": CONTENT_TYPE_LATEST}


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8080)

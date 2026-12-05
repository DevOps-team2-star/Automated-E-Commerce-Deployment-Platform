# Returns the same JSON shape as app/search for the 12 seed rows in app/db/init.sql
import re, json, sys
from flask import Flask, jsonify, request
sql=open(sys.argv[1]).read()
rows=re.findall(r"\('([^']+)',\s*'([^']+)',\s*([\d.]+),\s*'([^']+)',\s*(\d+)\)", sql)
P=[dict(id=i+1,name=n,description=d,price=float(p),image=im,stock=int(s)) for i,(n,d,p,im,s) in enumerate(rows)]
app=Flask("search")
@app.get("/health")
def h(): return jsonify(status="ok")
@app.get("/products")
def pr(): return jsonify(P)
@app.get("/search")
def se():
    q=request.args.get("q","").lower(); return jsonify(results=[p for p in P if q in p["name"].lower() or q in p["description"].lower()])
app.run(port=8081)

# Minimal stand-in so the real web app can render here (no network to pip install).
CONTENT_TYPE_LATEST = "text/plain"
class _M:
    def __init__(self,*a,**k): pass
    def labels(self,*a,**k): return self
    def inc(self,*a,**k): pass
    def observe(self,*a,**k): pass
Counter = Histogram = _M
def generate_latest(*a,**k): return b""

const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await p.goto('http://127.0.0.1:8000/'); await p.screenshot({ path: 'store.png' });
  await p.goto('http://127.0.0.1:8000/?q=shoe'); await p.screenshot({ path: 'search.png' });
  await b.close();
})();

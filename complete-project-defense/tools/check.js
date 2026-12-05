// Browser check: every chapter renders, no console errors, no horizontal overflow; key interactions work.
const { chromium } = require(require('path').join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright'));
const URL = 'file://' + require('path').resolve(process.argv[2] || 'out/index.html');
const SH = process.argv[3] || 'shots';
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const [w, h, dark] of [[1366, 860, false], [390, 800, true], [820, 900, false]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, colorScheme: dark ? 'dark' : 'light' });
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_|net::/.test(m.text())) errs.push(m.text()); });
    await p.goto(URL + '#p01'); await p.waitForTimeout(300);
    const over = [];
    for (let i = 1; i <= 13; i++) {
      const n = String(i).padStart(2, '0'); await p.evaluate(n => location.hash = '#p' + n, n); await p.waitForTimeout(120);
      const sw = await p.evaluate(() => document.documentElement.scrollWidth); if (sw > w + 1) over.push(n + ':' + sw);
      const vis = await p.evaluate(n => document.getElementById('p' + n).offsetHeight, n); if (vis < 200) over.push(n + ':empty');
      if (w !== 820) await p.screenshot({ path: `${SH}/p${n}_${w}.png`, fullPage: false });
    }
    // interactions
    await p.evaluate(() => location.hash = '#p03'); await p.waitForTimeout(100);
    await p.locator('#rlist button', { hasText: 'jenkins/Jenkinsfile' }).first().click();
    await p.locator('#rdet .ln.note').first().click();
    if (w !== 820) await p.locator('#rdet').screenshot({ path: `${SH}/repo_code_${w}.png` });
    await p.evaluate(() => location.hash = '#p04'); await p.locator('#tgrid .tcard[data-id="jenkins"]').click(); await p.waitForTimeout(400);
    if (w !== 820) await p.locator('#tdet').screenshot({ path: `${SH}/tech_${w}.png` });
    await p.evaluate(() => location.hash = '#p07'); await p.click('#pmode'); await p.waitForTimeout(1200);
    if (w !== 820) await p.screenshot({ path: `${SH}/prompter_${w}.png` });
    await p.keyboard.press('Escape');
    await p.evaluate(() => location.hash = '#p10'); await p.click('#qmode button[data-k="mock"]'); await p.click('#mgo'); await p.click('#mshow'); await p.click('[data-r="2"]'); await p.waitForTimeout(200);
    if (w !== 820) await p.screenshot({ path: `${SH}/mock_${w}.png` });
    await p.evaluate(() => location.hash = '#p06'); await p.waitForTimeout(100);
    await p.selectOption('#fail', 'g'); await p.click('#prun'); await p.waitForTimeout(4200);
    if (w !== 820) await p.locator('#lab-pipeline').screenshot({ path: `${SH}/lab_pipe_${w}.png` });
    await p.evaluate(() => location.hash = '#p12'); await p.waitForTimeout(800);
    const broken = await p.evaluate(() => [...document.querySelectorAll('#p12 img')].filter(i => i.src && !i.src.endsWith('/') && i.complete && i.naturalWidth === 0 && i.id !== 'limg').map(i => i.src));
    console.log(w, 'errors', JSON.stringify(errs), 'overflow', JSON.stringify(over), 'broken', JSON.stringify(broken));
    if (errs.length || over.length || broken.length) bad++;
    await p.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();

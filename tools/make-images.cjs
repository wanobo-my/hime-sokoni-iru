// Regenerates img/ (icons and the link-preview picture) from the game itself.
// node tools/make-images.cjs   — needs Playwright with Chromium.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const root = path.join(__dirname, '..'), out = path.join(root, 'img');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto('file://' + path.join(root, 'index.html') + '#fine'); await p.waitForFunction(() => Stuff.on, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  const icon = (n, pad) => p.evaluate(([n, pad]) => {
    const c = mk(32, 32), g = c.getContext('2d'), z = mk(n, n), q = z.getContext('2d'), R = (a, x, y, w, h) => { g.fillStyle = a; g.fillRect(x, y, w, h); };
    R('#ffd60a', 0, 0, 32, 32); R('#17130f', 4, 2, 24, 28); R('#54505c', 5, 3, 22, 26); R('#17130f', 6, 4, 20, 24); R('#8c98a8', 7, 5, 18, 22); R('#a8b4c4', 7, 5, 18, 9);
    g.drawImage(sheet.hero, 1, 0, 14, 16, 7, 9, 18, 18.6 | 0); for (let i = 0; i < 6; i++) { R('#17130f', 2 + i, 9 - i, 2, 3); R('#17130f', 28 - i, 9 - i, 2, 3); }
    q.imageSmoothingEnabled = n < 64; q.fillStyle = '#ffd60a'; q.fillRect(0, 0, n, n); q.drawImage(c, n * pad, n * pad, n * (1 - 2 * pad), n * (1 - 2 * pad)); return z.toDataURL('image/png').split(',')[1];
  }, [n, pad]);
  for (const [f, n, pad] of [['icon-32', 32, 0], ['icon-180', 180, .03], ['icon-192', 192, 0], ['icon-512', 512, 0], ['icon-mask', 512, .12]]) fs.writeFileSync(path.join(out, f + '.png'), Buffer.from(await icon(n, pad), 'base64'));
  await p.addStyleTag({ content: `.memo,.card,.record,footer,.keys{display:none!important}
    .shop{grid-template:"pop kiosk" 372px "price kiosk" auto / 428px minmax(0,1fr)!important;padding:34px 30px 0 34px!important;gap:14px 26px!important;max-width:none;height:630px;overflow:hidden}
    .pop{height:372px!important}.burst,.burst-box{width:452px!important;height:316px!important;left:-14px!important;top:-12px!important}.ten{width:424px!important;top:58px!important;left:0!important;font-size:66px!important}.ten b{font-size:104px!important}
    h1{font-size:46px!important;padding:12px 20px 16px!important;right:0!important}h1 br{display:none!important}h1::before{width:86px!important;height:30px!important;top:-17px!important}
    .price{height:172px!important;width:406px}.was b{font-size:58px!important}.stk{height:112px!important;min-width:190px!important;font-size:46px!important;left:66%!important}.stk small{font-size:19px!important}
    .kiosk{width:auto!important}.shelf{grid-template-columns:150px minmax(0,1fr)!important}` });
  await p.evaluate(() => { localStorage.clear(); Game.press('E'); Game.release('E'); Game.press('E'); Game.release('E'); });
  await p.waitForFunction(() => Game.state === 'play'); await p.evaluate(() => Game.press('R')); await p.waitForFunction(() => Game.state === 'dying'); await p.waitForTimeout(720);
  await p.screenshot({ path: path.join(out, 'ogp.jpg'), type: 'jpeg', quality: 88 });
  await b.close();
})();

// The shop around the television: controller, price stickers, stamp card, and the manager's notes.
{
  const $ = id => document.getElementById(id);
  const rnd = (a, b) => a + Math.random() * (b - a);

  // jagged sale burst and a barcode
  const spikes = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * 6.2832, k = i % 2 ? .8 : 1 - (i % 3) * .04; return [140 + Math.cos(a) * 136 * k, 105 + Math.sin(a) * 101 * k]; });
  $('burst-shape').setAttribute('points', spikes.map(p => p.join()).join(' '));
  $('burst-shade').setAttribute('points', spikes.map(([x, y]) => [x + 5, y + 7].join()).join(' '));
  let bx = 0, bars = ''; for (const c of '49125831980100312213121321123122131211') { bars += bx % 2 < 1 || c > 2 ? `<rect x="${bx}" width="${c > 2 ? 2 : 1.4}" height="22"/>` : ''; bx += +c > 4 ? 3.4 : +c + 1.2; }
  document.querySelector('.bar').innerHTML = bars;

  // the price only goes one way
  const PRICES = ['3,980円', '1,980円', '980円', '498円', '298円', '98円', '50円', '10円', '1円', '0円'];
  const LATER = [['ご自由に', 'どうぞ'], ['引取料', '100円進呈'], ['引取料', '500円進呈'], ['引取料', '1,000円進呈'], ['引取料', '3,000円進呈'], ['引取料', '6,800円進呈']];
  const HEAD = ['新品', 'お買得', '値下げ', 'さらに', '赤札', '処分', '最終', '最終の最終', '社員も驚く', 'ついに'];
  const label = n => n < 1 ? null : n <= 10 ? [HEAD[n - 1], PRICES[n - 1]] : LATER[Math.min(LATER.length - 1, n - 11 < 3 ? n - 11 : 3 + ((n - 14) / 6 | 0))];
  let lastLabel = '';
  function stick(n, special) {
    const p = special || label(n); if (!p || p.join() === lastLabel) return; lastLabel = p.join();
    const e = document.createElement('div'), h = document.createElement('small');
    e.className = 'stk ' + 'abcd'[special ? 1 : n % 4]; h.textContent = p[0]; e.append(h, p[1]);
    e.classList.toggle('long', p[1].length > 6);
    e.style.setProperty('--x', rnd(-9, 16) + 'px'); e.style.setProperty('--y', rnd(-6, 9) + 'px'); e.style.setProperty('--r', rnd(-13, 13) + 'deg');
    $('stickers').append(e); while ($('stickers').children.length > 5) $('stickers').firstChild.remove();
  }

  // stamp card
  let picked = null;
  $('grid').innerHTML = DEATHS.map((d, i) => `<button class="st${d.e ? ' end' : ''}${d.k === '真' ? ' true' : ''}" data-i="${i}" style="--r:${(i * 37 % 34) - 17}deg">${i + 1}</button>`).join('');
  const cells = [...$('grid').children];
  function paint(slam) {
    cells.forEach((c, i) => { const d = DEATHS[i], got = Game.save.got[d.k]; c.setAttribute('aria-pressed', picked === i); c.setAttribute('aria-label', got ? `${i + 1} ${d.c}` : `${i + 1} まだ`); if (got && !c.querySelector('b')) { const b = document.createElement('b'); b.textContent = d.k; if (slam === d.k) b.className = 'slam'; c.append(b); } else if (!got) c.querySelector('b')?.remove(); });
    $('tally').textContent = Game.count() + ' / ' + DEATHS.length;
    $('sub').textContent = Game.save.all ? '42種類、満了です。何もあげませんが、0秒で終わるモードが遊べます。' : '全42種（しに）。全部集めても、何もあげません。';
  }
  function tell(i) {
    const d = DEATHS[i], n = Game.save.got[d.k];
    $('detail').textContent = n ? `${i + 1}番「${d.c}」${n}回。${d.t.map(Game.local).join('').replace(/ /g, '')}` : `${i + 1}番の助言。${d.h}`;
  }
  $('grid').addEventListener('click', e => { const c = e.target.closest('.st'); if (!c) return; picked = +c.dataset.i; paint(); tell(picked); });

  // who is winning
  function score() {
    const L = Game.save.lose, rows = [['石', '小石'], ['蝶', '蝶'], ['段', '段差']].map(([k, n]) => [k === '石' && Game.save.lv.石 > 6 ? '岩（元小石）' : n, Game.save.lv[k], L[k] || 0]).sort((a, b) => b[2] - a[2]);
    $('league').innerHTML = rows.map(r => `<li><b>${r[0]}</b><span>Lv.${r[1]}</span><em>${r[2]}勝</em></li>`).join('') + `<li class="you"><b>あなた</b><span>Lv.1</span><em>0勝</em></li>`;
  }

  let sure = 0;
  $('wipe').addEventListener('click', () => {
    if (!sure) { $('wipe').textContent = '本当に捨てる'; sure = setTimeout(() => { sure = 0; $('wipe').textContent = 'カードを捨てる'; }, 3000); return; }
    clearTimeout(sure); sure = 0; $('wipe').textContent = 'カードを捨てる'; Game.wipe(); picked = null; $('stickers').textContent = ''; lastLabel = ''; paint(); score(); $('spell').hidden = true; say('新しいカードです。前のことは忘れましょう。'); $('detail').textContent = 'マスを押すと、店長の助言が読めます。';
  });

  function say(s) { const m = $('memo'); m.textContent = s; m.classList.remove('new'); void m.offsetWidth; m.classList.add('new'); }
  const AGAIN = [(c, n) => `また${c}ですか。${n}回目です。`, (c, n) => `${c}、${n}回目です。お好きなんですね。`, (c, n) => `${c}は${n}回目です。画面の右のほうに、別の死に方もあります。`, (c, n) => `${n}回目の${c}です。ポイントはつきません。`];
  const RAISED = (c, lv) => [`${c}はレベル${lv}になりました。あなたが育てました。`, `${c}がレベル${lv}に。負けるほど強くなるので、勝つしかありません。`, `レベル${lv}の${c}です。おめでとうございます、${c}さん。`];
  let news = '';
  const hooks = {
    play: n => { stick(n); base = scrollY; wide = innerWidth; wheel = 0; },
    update: v => { news = v.memo; say(`Ver${v.no}になりました。${v.memo}`); },
    restored: () => { paint(); score(); say('おかえりなさい。42文字、よく入れましたね。'); },
    shake: () => { const p = $('pad'); p.classList.remove('pain'); void p.offsetWidth; p.classList.add('pain'); navigator.vibrate?.([60, 40, 60]); },
    end(d, r) {
      if (r.first) { snd.play('stamp'); picked = DEATHS.indexOf(d); }
      paint(r.first ? d.k : null); if (r.first) tell(picked); score(); $('spell').hidden = true;
      if (d.k === '真') stick(0, ['買取価格', '5円']);
      const line = r.full ? '本当に全部やったんですか。何もないと書いたのに。タイトル画面で、0秒モードをどうぞ。'
        : d.k === '真' && r.first ? d.m + 'タイトル画面で、11秒モードが選べます。'
        : r.first || d.k === '真' ? d.m
        : news ? news
        : r.lv > 1 && r.n % 2 === 0 ? RAISED(({ 石: '小石', 岩: '岩', 蝶: '蝶' })[d.k] || '段差', r.lv)[r.n / 2 % 3 | 0]
        : r.n > 1 ? AGAIN[(r.n + d.k.charCodeAt(0)) % AGAIN.length](d.c, r.n) : d.m;
      if (line === news) news = '';
      say(line); $('report').hidden = !Game.last || d.k === '零';
      $('report').textContent = d.e ? '結末届を出す' : '死亡届を出す';
      $('crt').setAttribute('aria-label', `ゲーム画面。${d.e ? '結末' : '死因'}は${d.c || 'おわり'}。${d.t.map(Game.local).join('')}`);
      navigator.vibrate?.(d.e ? 30 : [30, 50, 120]);
    }
  };

  // controller
  const dp = $('dpad'), fingers = new Map();
  const arrows = () => { const v = [...fingers.values()]; for (const [k, n] of [['L', 'left'], ['R', 'right']]) { const on = v.includes(k); dp.classList.toggle(n, on); on ? Game.press(k) : Game.release(k); } };
  const side = e => { const r = dp.getBoundingClientRect(); return e.clientX < r.left + r.width / 2 ? 'L' : 'R'; };
  dp.addEventListener('pointerdown', e => { e.preventDefault(); try { dp.setPointerCapture(e.pointerId); } catch (x) {} fingers.set(e.pointerId, side(e)); arrows(); });
  dp.addEventListener('pointermove', e => { if (fingers.has(e.pointerId)) { fingers.set(e.pointerId, side(e)); arrows(); } });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) dp.addEventListener(t, e => { if (fingers.delete(e.pointerId)) arrows(); });
  document.querySelectorAll('.pad [data-b]').forEach(b => {
    const k = b.dataset.b, up = () => { b.classList.remove('on'); Game.release(k); };
    b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add('on'); Game.press(k); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, up);
    b.addEventListener('click', e => { if (e.detail === 0) { Game.press(k); setTimeout(up, 90); } });
  });
  $('pad').addEventListener('contextmenu', e => e.preventDefault());

  const KEYS = { ArrowLeft: 'L', ArrowRight: 'R', KeyA: 'L', KeyD: 'R', KeyZ: 'A', Space: 'A', ArrowUp: 'A', KeyK: 'A', KeyX: 'B', KeyJ: 'B', ArrowDown: 'B', Enter: 'E', ShiftLeft: 'S', ShiftRight: 'S' };
  const light = (k, on) => { if (k === 'L') dp.classList.toggle('left', on); else if (k === 'R') dp.classList.toggle('right', on); else document.querySelector(`.pad [data-b=${k}]`).classList.toggle('on', on); };
  addEventListener('keydown', e => { if ($('desk').open) return; const k = KEYS[e.code]; if (!k || e.ctrlKey || e.metaKey || e.altKey) return; if (/^(Enter|Space)$/.test(e.code) && e.target.closest?.('button')) return; e.preventDefault(); if (e.repeat) return; light(k, true); Game.press(k); });
  addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) { light(k, false); Game.release(k); } });
  addEventListener('blur', () => { fingers.clear(); 'LRABSE'.split('').forEach(k => light(k, false)); Game.letGo(); });

  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!going && Game.hurt('浮')) left = performance.now(); Game.letGo(); snd.stopBgm(); snd.rise(false); } });

  // the television itself
  let ch = 0;
  let press = 0, long = false;
  const spot = e => { const r = $('crt').getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  $('crt').addEventListener('pointerdown', e => { long = false; clearTimeout(press); if (e.pointerType !== 'mouse') press = setTimeout(() => { long = Game.hurt('右'); }, 480); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) $('crt').addEventListener(t, () => clearTimeout(press));
  $('crt').addEventListener('click', e => { e.stopPropagation(); if (long) { long = false; return; } Game.finger(...spot(e)); });
  $('tv').addEventListener('contextmenu', e => { if (Game.state === 'play' || e.target === $('crt')) e.preventDefault(); if (e.target === $('crt')) Game.hurt('右'); });
  $('dial').addEventListener('click', e => { e.stopPropagation(); ch += 45; $('dial').firstElementChild.style.setProperty('--a', ch + 'deg'); Game.channel(); if (e.detail) $('dial').blur(); });
  $('power').addEventListener('click', e => { e.stopPropagation(); Game.power(); if (e.detail) $('power').blur(); });
  $('vol').addEventListener('click', e => { e.stopPropagation(); snd.unlock(); Game.hurt('音'); snd.muted = !snd.muted; $('vol').setAttribute('aria-pressed', !snd.muted); if (e.detail) $('vol').blur(); });
  $('coin').addEventListener('click', e => {
    e.stopPropagation(); snd.unlock(); $('coin').classList.remove('in'); void $('coin').offsetWidth; $('coin').classList.add('in'); if (e.detail) $('coin').blur();
    if (Game.hurt('銭')) return; snd.play('coin'); yen += 100; say(yen < 500 ? `${yen}円いただきました。とくに何も起きません。` : `合計${yen.toLocaleString()}円です。ゲーム本体より高くなりました。`);
  });
  let yen = 0;
  $('tv').addEventListener('click', () => { const t = $('tv'); t.classList.remove('hit'); void t.offsetWidth; t.classList.add('hit'); Game.slap(); });

  // a reload hides the page too; browsers disagree on which event comes first, so check both ways
  let left = -1e9, going = false;
  addEventListener('pagehide', () => { going = true; if (performance.now() - left < 700) Game.abandon(); });
  addEventListener('pageshow', e => { going = false; if (e.persisted) Game.hurt('浮'); });
  document.addEventListener('click', e => { if (e.detail) e.target.closest('button')?.blur(); });

  // the page can kill him too
  let base = 0, wide = innerWidth, wheel = 0;
  addEventListener('scroll', () => { if (Math.abs(scrollY - base) > 24) Game.hurt('滑'); }, { passive: true });
  addEventListener('wheel', e => { if (Game.state === 'play' && (wheel += Math.abs(e.deltaY)) > 60) Game.hurt('滑'); }, { passive: true });
  addEventListener('resize', () => { if (Math.abs(innerWidth - wide) > 20) Game.hurt('圧'); wide = innerWidth; });
  addEventListener('paste', e => { if (Game.type(e.clipboardData.getData('text'))) e.preventDefault(); });

  // the tab wears mourning
  const icons = {}, link = document.querySelector('link[rel=icon]');
  for (const [k, f] of [['live', ''], ['dead', 'grayscale(1) brightness(.75)']]) { const c = mk(32, 32), q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.fillStyle = k === 'live' ? '#ffd60a' : '#17130f'; q.fillRect(0, 0, 32, 32); q.filter = f || 'none'; q.drawImage(sheet.hero, 0, 0, 16, 16, 0, 2, 32, 32); icons[k] = c.toDataURL(); }
  let tab = '';
  setInterval(() => {
    const st = Game.state, r = Game.last, t = document.hidden ? (st === 'dying' ? 'さびしい' : '姫は、そこにいます。') : st === 'play' ? 'あと' + Math.max(0, Game.mode - Game.world.t).toFixed(1) + '秒' : st === 'update' ? 'アップデート中' : (st === 'result' || st === 'ad') && r ? (r.d.e ? '【結末】' : '【訃報】') + (r.d.c || 'おわり') : 'ひめ、そこにいる。';
    if (t === tab) return; tab = t; document.title = t; const h = icons[t[1] === '訃' ? 'dead' : 'live']; if (link.href !== h) link.href = h;
  }, 100);

  // the death certificate: a picture to send to friends and family
  const HOME_URL = document.querySelector('meta[property="og:url"]').content, here = () => /^https?:/.test(location.protocol) ? location.origin + location.pathname : HOME_URL;
  const words = r => r.d.e ? `【結末届】勇者は${r.at.toFixed(1)}秒で「${r.d.c}」を迎えました。` : `【死亡届】勇者（41）、${r.d.c}により死亡。享年${r.d.k === '老' ? '不明' : r.at.toFixed(1) + '秒'}。姫まであと${r.far.toFixed(1)}メートルでした。`;
  let shot = null, writing = Promise.resolve();
  async function certificate(r) {
    await Promise.all(['60px "Dela Gothic One"', '40px "Yusei Magic"', '800 30px "M PLUS 1p"'].map(f => document.fonts.load(f, '死亡届結末' + r.d.c + r.d.m + '勇者享年場所姫店長秒証明書メートル').catch(() => {})));
    const c = $('paper'), q = c.getContext('2d'), P = (f, col = '#17130f') => { q.font = f; q.fillStyle = col; }, pop = '"Dela Gothic One", sans-serif', hand = '"Yusei Magic", cursive', go = '"M PLUS 1p", sans-serif';
    c.width = 1200; c.height = 630; q.fillStyle = '#ffd60a'; q.fillRect(0, 0, 1200, 630); for (let y = 14; y < 630; y += 34) for (let x = 14; x < 1200; x += 34) { q.fillStyle = '#b98d00'; q.beginPath(); q.arc(x, y, 4, 0, 7); q.fill(); }
    q.fillStyle = 'rgba(90,62,0,.4)'; q.fillRect(44, 42, 1124, 560); q.fillStyle = '#fffdf5'; q.fillRect(34, 30, 1124, 560); q.strokeStyle = '#17130f'; q.lineWidth = 3; q.strokeRect(52, 48, 1088, 524);
    P('58px ' + pop); q.fillText(r.d.e ? '結末届' : '死亡届', 78, 122); P('500 22px ' + go); q.fillText('なげやりソフト　おもちゃ売場　御中', 312, 118);
    // the scene, and the portrait
    q.imageSmoothingEnabled = false; q.fillStyle = '#17130f'; q.fillRect(76, 148, 420, 318); if (r.shot) q.drawImage(r.shot, 82, 154, 408, 306); P('500 20px ' + go); q.fillText('現場写真', 78, 496);
    const rows = [['氏名', '勇者（41）'], [r.d.e ? '結末' : '死因', r.d.c], [r.d.e ? '記録' : '享年', r.d.k === '老' ? '不明' : r.at.toFixed(1) + '秒'], ['場所', `姫まであと${r.far.toFixed(1)}メートル`]];
    rows.forEach(([a, b], i) => { const y = 148 + i * 80; q.lineWidth = 2; q.strokeRect(524, y, 590, 80); q.fillStyle = '#ffe98a'; q.fillRect(525, y + 1, 118, 78); P('800 26px ' + go); q.fillText(a, 556, y + 50); let z = 44; do P(z-- + 'px ' + (i === 1 ? pop : hand), i === 1 ? '#e3001b' : '#17130f'); while (q.measureText(b).width > 440); q.fillText(b, 664, y + 55); });
    P('26px ' + hand); let ln = '', y = 510; for (const ch of '店長「' + r.d.m + '」') { if (q.measureText(ln + ch).width > 462) { q.fillText(ln, 524, y); ln = ''; y += 36; } ln += ch; } q.fillText(ln, 524, y);
    q.save(); q.translate(1066, 498); q.rotate(-.2); q.strokeStyle = q.fillStyle = 'rgba(213,18,42,.88)'; q.lineWidth = 7; q.beginPath(); r.d.e ? q.rect(-50, -50, 100, 100) : q.arc(0, 0, 53, 0, 7); q.stroke(); q.font = '60px ' + pop; q.textAlign = 'center'; q.fillText(r.d.k, 0, 22); q.restore();
    P('800 20px ' + go); q.fillText(here().replace(/^https?:\/\//, '').replace(/\/(index\.html)?$/, ''), 78, 546);
    c.setAttribute('aria-label', words(r)); shot = await new Promise(f => c.toBlob(b => f(b && new File([b], 'shibou-todoke.png', { type: 'image/png' })), 'image/png'));
    $('x').href = 'https://x.com/intent/post?text=' + encodeURIComponent(words(r) + '\n#ひめそこにいる\n') + '&url=' + encodeURIComponent(here()); $('share').hidden = !navigator.share;
  }
  $('report').addEventListener('click', () => { const r = Game.last; if (!r) return; snd.play('stamp'); shot = null; writing = certificate(r); $('desk').showModal(); });
  $('save').addEventListener('click', async () => { await writing; if (!shot) return; const a = document.createElement('a'); a.href = URL.createObjectURL(shot); a.download = shot.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
  $('share').addEventListener('click', async () => { const d = { text: words(Game.last) + '\n#ひめそこにいる\n' + here() }; try { await navigator.share(shot && navigator.canShare?.({ files: [shot] }) ? { ...d, files: [shot] } : d); } catch (e) {} });
  $('shut').addEventListener('click', () => $('desk').close());
  $('desk').addEventListener('click', e => { if (e.target === $('desk')) $('desk').close(); });

  // 42 letters
  $('ask').addEventListener('click', () => { const t = Game.spellOut(); $('spell').hidden = !$('spell').hidden; $('letters').textContent = t.match(/.{7}/g).join(' '); $('copy').textContent = '書き写す'; });
  $('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(Game.spellOut()); $('copy').textContent = '写しました'; } catch (e) { $('copy').textContent = '手で写してください'; } });

  Game.run($('crt'), hooks); paint(); score();
  for (let i = Math.max(1, Math.min(16, Game.save.plays) - 3); i <= Math.min(16, Game.save.plays); i++) stick(i);
  if (Game.save.plays && !Game.last) say(`おかえりなさい。これまでに${Game.save.plays}回遊んで、${Game.count()}種類の結末です。`);
}

// ひめ、そこにいる。 — the whole game. It lasts ten seconds at most.
const Game = (() => {
  const lo = mk(W, H), g = lo.getContext('2d', { alpha: false }); g.imageSmoothingEnabled = false;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const held = { L: 0, R: 0, A: 0, B: 0, S: 0, E: 0 };
  const save = { got: {}, plays: 0, all: 0, lv: { 石: 1, 蝶: 1, 段: 1 }, v: 0, live: 0, lose: {} };
  try { const s = JSON.parse(localStorage.getItem('hime-sokoni-iru')); if (s && s.got) { Object.assign(save, s); save.lv = { 石: 1, 蝶: 1, 段: 1, ...s.lv }; } } catch (e) {}
  const keep = () => { try { localStorage.setItem('hime-sokoni-iru', JSON.stringify(save)); } catch (e) {} };
  const count = () => DEATHS.filter(d => save.got[d.k]).length + (save.got.木 ? 1 : 0), ending = k => k === '木' ? WOOD : DEATHS.find(d => d.k === k);

  let crt, on = {}, st = 'title', T = 0, w, D = null, res = null, mode = 10, idle = 0, dark = 0, menu = 0, weak = 0, ver = patchOf(0), upd = null, spell = null, ad = null;
  const items = () => [10, ...(save.got['真'] ? [11] : []), ...(save.all ? [0] : []), 'じゅもん'];
  const BGS = { sunset: SUNSET, crayon: CRAYON };
  // the tree: 0 still planned, 1 finished, 2 already gone. Each round of updates gets one.
  const round = () => 1 + Math.floor(ver.id / PATCHES.length), wood = () => !ver.tree ? 0 : save.fell === round() ? 2 : 1;
  const install = v => { ver = v; garble.on = !!v.moji; };
  const HUDINK = () => ver.bg === 'crayon' ? [PAL.K, '#fcfcfc'] : ['#fcfcfc', PAL.K];
  const theme = () => ver.hum ? snd.hum() : snd.bgm();

  // --- the world ---------------------------------------------------------
  // Everything that kills you gains experience for it.
  const ROCK = [[8, 5], [10, 7], [12, 8], [14, 10], [17, 12], [20, 14], [30, 26], [33, 28], [36, 30]];
  const HOME = 204, STEP = [104, 146], rise = () => 1 + save.lv.段, floor = x => x >= STEP[0] && x <= STEP[1] ? GY - rise() : GY, cm = () => save.lv.段 + 1, wing = () => 1 + (save.lv.蝶 - 1) * .25;
  const local = s => s.replace('2センチ', cm() + 'センチ').replace('2cm', cm() + 'cm');
  const fresh = () => ({
    t: 0, x: 14, y: GY, vy: 0, air: false, hold: 0, face: 1, walk: 0, dog: 0, dogs: 0, dogHit: false, presses: 0, touched: false, top: GY,
    stone: { x: save.lv.石 > 6 ? 122 : 56, w: ROCK[save.lv.石 - 1][0], h: ROCK[save.lv.石 - 1][1], big: save.lv.石 > 6, turn: 0, gone: false }, coin: { x: 162, gone: false }, block: { gone: false, bump: 0 },
    sign: { a: 0, s: 0, t: 0, x: 184, y: GY, gone: false }, fly: { x: 84, y: 100 }, hime: { x: HOME, y: GY, h: 0, rot: 0, f: 0, say: '', on: false, back: false, lift: 0 },
    tree: { a: 0, front: false }, bits: [], score: 0, noScore: false, rest: 0, slaps: 0
  });
  const bit = (x, y, vx, vy, draw, life = 2, gv = 260) => w.bits.push({ x, y, vx, vy, draw, life, gv, t: 0 });

  const signPic = (() => { const c = mk(20, 30), q = c.getContext('2d'); q.fillStyle = PAL.K; q.fillRect(8, 19, 5, 11); q.fillStyle = PAL.S; q.fillRect(9, 20, 3, 10); box(q, 0, 0, 20, 20, '#fcfcfc', PAL.K); txt(q, 'あん', 2, 2, '#107838'); txt(q, 'ぜん', 2, 10, '#107838'); return c; })();
  const logo = [big('ひめ、', y => y < 9 ? '#fcf070' : y < 17 ? '#fc9830' : '#e83020'), big('そこにいる。', y => y < 9 ? '#fcf070' : y < 17 ? '#fc9830' : '#e83020')];
  const boulder = (x, y, o) => { const q = w.stone; if (save.lv.石 === 1 && !o?.crown) return spr(g, o && o.face ? 'stoneF' : 'stone', x - 4, y - 5); rock(g, x, y, q.w, q.h, { face: save.lv.石 > 1, mean: save.lv.石 > 3, ...o }); };
  const disc = (x, y, r, col) => { g.fillStyle = col; for (let d = -r; d <= r; d++) { const h = Math.sqrt(r * r - d * d) | 0; g.fillRect(Math.round(x) - h, Math.round(y) + d, h * 2 + 1, 1); } };
  const R = (col, x, y, a, b) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); };
  const zig = (x, y, col = PAL.Y) => { g.fillStyle = col; [[4, 0], [3, 1], [2, 2], [1, 3], [2, 3], [3, 3], [4, 3], [3, 4], [2, 5], [1, 6], [0, 7]].forEach(([a, b]) => g.fillRect(x + a * 2, y + b * 2, 3, 2)); };

  function bubble(s, x, y, tail) {
    const lines = s.split('\n'), bw = Math.max(...lines.map(l => [...l].length)) * 8 + 9, bh = lines.length * 10 + 7;
    x = Math.max(2, Math.min(W - bw - 2, Math.round(x - bw / 2))); y = Math.round(y - bh);
    box(g, x, y, bw, bh, '#fcfcfc', PAL.K);
    if (tail !== undefined) { R(PAL.K, tail - 3, y + bh - 1, 7, 2); R('#fcfcfc', tail - 2, y + bh - 2, 5, 3); R(PAL.K, tail - 2, y + bh + 1, 5, 1); R('#fcfcfc', tail - 1, y + bh + 1, 3, 1); R(PAL.K, tail - 1, y + bh + 2, 3, 1); }
    lines.forEach((l, i) => txt(g, l, x + 5, y + 4 + i * 10, PAL.K));
  }
  const shout = (s, x, y, col = PAL.R) => { const n = [...s].length * 16; x = Math.max(3, Math.min(W - n - 3, x - n / 2)); for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2]]) txt(g, s, x + a, y + b, PAL.K, 2); txt(g, s, x, y, col, 2); };

  function tree() {
    const a = w.tree.a, k = Math.sin(Math.max(0, a)); g.save(); if (a > .3) { g.beginPath(); g.rect(-20, -40, W + 40, GY + 43); g.clip(); }
    g.translate(39 + k * 5, GY + 1 - k ** 5 * 17); g.rotate(a); g.scale(1 - k * .2, 1); g.drawImage(TREE, -32, -80); g.restore();
  }
  function scenery(cloud = true) {
    g.drawImage(BGS[ver.bg], 0, 0);
    if (cloud) todoBox(g, 74, 26, 42, 22, '雲'); const k = wood(); if (k !== 1) todoBox(g, 23, 98, 32, 38, '木', k ? '跡地' : '予定地');
    drawGround(g); if (k === 1 && !w.tree.front) tree();
    const h = rise(); R('#7c3410', STEP[0], GY - h, STEP[1] - STEP[0] + 1, h + 2); R('#fcfcfc', STEP[0], GY - h, STEP[1] - STEP[0] + 1, 1);
    for (let y = GY - h + 1; y < GY + 1; y += 3) for (let x = STEP[0] + (y & 1) * 3; x < STEP[1]; x += 6) R('#e08850', x, y, Math.min(5, STEP[1] - x), 2);
  }
  function props() {
    const t = w.t;
    if (!w.block.gone) spr(g, 'block', 126, 92 - (w.block.bump > 0 ? Math.sin(w.block.bump * 20) * 4 : 0));
    if (!w.coin.gone) { const p = Math.abs(Math.sin(t * 4)); g.drawImage(sheet.coin, Math.round(w.coin.x + 3.5 - 3.5 * Math.max(.2, p)), GY - 8, Math.max(2, Math.round(7 * p)), 8); }
    if (!w.stone.gone) { const q = w.stone; boulder(q.x, q.big ? Math.max(floor(q.x), GY - 9) : GY, { turn: q.turn, ...(D && D.k === '和' ? { face: 1, mean: 0 } : {}) }); if (st === 'play' && t < 1.6 && save.lv.石 > 1) txt(g, 'Lv' + save.lv.石, q.x - 12, GY - q.h - 12, ...[HUDINK()[0], 1, HUDINK()[1]]); }
    if (!w.sign.gone) { const a = Math.abs(w.sign.a); if (a > 1.5) { R(PAL.K, 154, GY - 4, 30, 5); R('#fcfcfc', 155, GY - 3, 18, 2); R('#107838', 158, GY - 3, 12, 1); R(PAL.S, 175, GY - 3, 8, 2); } else { g.save(); g.translate(Math.round(w.sign.x), w.sign.y); g.rotate(w.sign.a); g.scale(a > .1 ? 1 - a * .5 : 1, 1); g.drawImage(signPic, -10, -30); g.restore(); } }
  }
  const flyer = () => { const k = wing(), c = sheet[(w.t * 9 | 0) & 1 ? 'fly1' : 'fly2']; g.drawImage(c, Math.round(w.fly.x - 4.5 * k), Math.round(w.fly.y - 3.5 * k), Math.round(9 * k), Math.round(7 * k)); };
  function princess() {
    const h = w.hime, moving = h.f > 0;
    if (ver.sub) rock(g, h.x, h.y - h.h, 18, 13, { face: 1, crown: 1, turn: h.rot || (moving ? h.f * -5 : 0) }); else spr(g, moving ? ((h.f * 9 | 0) & 1 ? 'himeW1' : 'himeW2') : 'hime', h.x - 8, h.y - 24 - h.h, { rot: h.rot, flip: h.back });
    if (h.say) bubble(h.say, h.x, h.y - (ver.sub ? 22 : 28) - h.h, Math.round(h.x));
  }
  function hero(o = {}) {
    if (w.dog > 0 && !o.name) return spr(g, 'bow', w.x - 8, w.y - 8, { flip: w.face < 0 });
    const n = o.name || (w.air ? 'heroJ' : w.walk > 0 ? ['heroW1', 'hero', 'heroW2', 'hero'][(w.walk * 12 | 0) & 3] : 'hero');
    spr(g, n, (o.x ?? w.x) - 8, (o.y ?? w.y) - 16, { flip: (o.face ?? w.face) < 0, vflip: o.vflip, rot: o.rot });
  }
  function hud() {
    const [i, b] = HUDINK();
    if (!w.noScore) txt(g, 'SCORE', 8, 6, i, 1, b);
    txt(g, String(w.score).padStart(4, '0'), 16, 16, i, 1, b);
    const left = Math.max(0, mode - w.t), s = left.toFixed(1).padStart(4, ' ');
    txt(g, 'TIME', 184, 6, i, 1, b);
    txt(g, s, 184, 16, left < 3 && (w.t * 6 | 0) & 1 ? '#fc6050' : i, 1, b);
  }
  const drawBits = () => w.bits.forEach(b => b.draw(b));
  function world(o = {}) { scenery(); props(); if (o.hime !== false) princess(); if (o.hero !== false) hero(o.pose); flyer(); drawBits(); if (o.hud !== false) hud(); }

  // --- ten seconds of play -------------------------------------------------
  function begin() {
    snd.stopBgm(); idle = 0; D = null; res = null; ad = null;
    if (mode === 0) { save.plays++; keep(); on.play && on.play(save.plays); return finish(ZERO, 0); }
    save.plays++; const v = patchOf(save.plays);
    if (v.id !== save.v) { save.v = v.id; keep(); upd = { v, from: ver, late: 0, seen: 0 }; st = 'update'; T = 0; return; }
    go();
  }
  function go() {
    w = fresh(); w.touched = !!(held.L || held.R); st = 'play'; save.live = 1; keep(); on.play && on.play(save.plays); theme();
  }
  function die(k) {
    if (st !== 'play') return;
    snd.stopBgm(); snd.rise(false); save.live = 0; keep();
    D = { k, t: 0, x: w.x, y: w.y, face: w.face, at: w.t, fired: {}, i: ending(k) };
    st = 'dying'; w.dog = k === '腰' || k === '赦' || k === '和' ? 9 : 0;
    const s = SCENE[k]; if (s.start) s.start();
  }
  const once = (at, f) => { if (D.t >= at && !D.fired[at]) { D.fired[at] = 1; f(); } };

  function play(dt) {
    w.t += dt;
    if (w.t >= mode) return die(w.touched ? '閉' : '真');
    if (held.L && held.R) return die('裂');
    if (save.plays % 13 === 0 && w.touched && w.t > 2.2) return die('星');
    if (w.fly.lead) { w.fly.x += (w.hime.x + 2 - w.fly.x) * dt * 6; w.fly.y += (w.hime.y - 32 - w.hime.h + Math.sin(w.t * 6) * 3 - w.fly.y) * dt * 6; }
    else { w.fly.x = 84 + Math.sin(w.t * 2.3) * 5; w.fly.y = 106 + Math.sin(w.t * 3.7 + 1) * 16; }
    const pet = w.stone;
    if (pet.big && w.touched && w.t > .3 && !pet.gone) { if (!pet.on) { pet.on = 1; snd.play('roll'); } pet.x -= 72 * dt; pet.turn -= 72 * dt / 14; if (pet.x < -24) pet.gone = true; }
    w.rest = w.touched && !w.air && w.dog <= 0 && !held.L && !held.R && !held.A && !held.B ? w.rest + dt : 0;
    if (w.rest > 5) return die('眠');

    const dir = (held.R - held.L) * (ver.swap ? -1 : 1);
    if (w.dog > 0) {
      w.dog -= dt; w.walk = 0; if (held.B && w.dog < .1) w.dog = .1;
      if (!w.dogHit && w.dog < .28) {
        w.dogHit = true;
        if (w.dogs >= 5) return die('腰');
        if (!pet.gone && Math.abs(w.x - pet.x) < (pet.big ? 66 : 16 + pet.w / 2)) return die('和');
        if (Math.abs(w.x - w.hime.x) < 34) return die(ver.sub ? '和' : '赦');
      }
    } else if (dir) { w.x += dir * 42 * dt; w.face = dir; w.walk += dt; if (!w.air && (w.walk * 6 | 0) !== ((w.walk - dt) * 6 | 0)) snd.play('step'); }
    else w.walk = 0;

    if (w.air) {
      if (w.up && (held.A || w.hold < .12)) { w.hold += dt; w.vy = -95; } else { if (w.up) { w.up = false; snd.rise(false); } w.vy += 420 * dt; }
      w.y += w.vy * dt; w.top = Math.min(w.top, w.y);
      const f = floor(w.x), head = w.y - 15;
      if (w.vy < 0 && !w.block.gone && head < 104 && head > 92 && w.x > 122 && w.x < 142) { w.y = 119; w.block.bump = .15; return die('請'); }
      if (w.vy < 0 && head < 48 && head > 27 && w.x > 70 && w.x < 120) return die('雲');
      if (w.vy < 0 && head < 15 && head > 4 && (w.x < 54 || w.x > 180)) return die('頭');
      if (w.y < -6) return die('宙');
      const h = w.hime;
      if (w.vy > 0 && Math.abs(w.x - h.x) < 11 && w.y > h.y - (ver.sub ? 14 : 25) && w.y < h.y - (ver.sub ? 2 : 8)) return die(ver.sub ? '代' : '踏');
      if (w.vy > 0 && w.y >= f) { w.y = f; w.air = false; snd.play('land'); if (GY - w.top > 46) return die('膝'); }
    } else if (!w.hime.lift) {
      const f = floor(w.x);
      if (f < w.y) return die('段');
      if (f > w.y) return die('落');
    }
    const hit = (x, y, a, b) => Math.abs(w.x - x) < 4 + a && w.y > y - b && w.y - (w.dog > 0 ? 7 : 14) < y + b;
    if (!pet.gone && (pet.big ? hit(pet.x, GY - 12, 9, 10) : hit(pet.x, GY - pet.h / 2, pet.w / 2 - 1, pet.h / 2 - .5))) return die(pet.big ? '岩' : '石');
    if (!w.fly.lead && hit(w.fly.x, w.fly.y, 3 * wing(), 3 * wing())) return die('蝶');
    const s = w.sign;
    if (!s.gone) {
      if (s.s === 0 && !w.air && w.x > 145) { s.s = 1; s.t = 0; snd.play('crack'); }
      if (s.s === 1) { s.t += dt; s.a = Math.sin(s.t * 34) * .06; if (s.t > .5) { s.s = 2; s.v = .6; } }
      if (s.s === 2) { s.v += 16 * dt; s.a -= s.v * dt; if (s.a < -.8 && w.x > 153 && w.x < 186 && w.y > GY - 16) { s.a = -1.571; return die('板'); } if (s.a <= -1.571) { s.a = -1.571; s.s = 3; w.coin.gone = true; snd.play('thud'); } }
    }
    if (!w.coin.gone && hit(w.coin.x + 3, GY - 4, 2, 4)) { w.coin.gone = true; return die('盗'); }
    if (w.touched && !w.air && Math.abs(w.x - w.hime.x) < 11 && w.hime.h < 4) return die(ver.sub ? '代' : '違');
    if (wood() === 1 && w.touched && w.x > 30 && w.x < 90) return die('木');
    if (w.x < 2) return die('帰');
    if (w.x > W - 2) return die('過');
    himeMoves(dt);
  }

  // Leave the controls alone and she simply handles it.
  const PATH = [[0, .7, 204, 204], [.7, .95, 204, 193], [1.05, 1.5, 193, 170], [1.55, 1.9, 170, 150], [1.9, 2.25, 150, 134, 16], [2.35, 2.7, 134, 110], [2.7, 3.35, 110, 70, 34, 1], [3.35, 3.5, 70, 65], [3.65, 4.5, 65, 31]];
  function himeMoves(dt) {
    const h = w.hime;
    if (w.touched) {
      if (h.lift) { h.lift = 0; w.x = 14; w.y = GY; w.air = false; }
      if (h.x < HOME - 1 && (h.on || h.back)) { h.on = false; h.back = true; h.say = '！'; h.h = 0; h.rot = 0; h.f += dt * 2; h.x = Math.min(HOME, h.x + 260 * dt); h.y = floor(h.x); }
      else if (h.back) { h.back = false; h.f = 0; h.say = ''; h.x = HOME; h.y = GY; } else if (h.on) { h.on = false; h.say = ''; h.f = 0; }
      return;
    }
    const u = w.t - 3.6; if (u < 0) return;
    h.on = true; h.say = u < .65 ? '……' : u > 4.7 && u < 5.4 ? 'もう いい' : '';
    let p = PATH[0]; for (const q of PATH) if (u >= q[0]) p = q;
    const k = Math.min(1, (u - p[0]) / (p[1] - p[0]));
    h.x = p[2] + (p[3] - p[2]) * k; h.h = p[4] ? Math.sin(k * Math.PI) * p[4] : 0; h.rot = p[5] ? -k * Math.PI * 2 : 0;
    h.f = k < 1 && p[2] !== p[3] ? h.f + dt : 0; h.y = floor(h.x);
    const at = (v, f) => { if (u >= v && u - dt < v) f(); };
    at(.98, () => { const s = w.sign; s.gone = true; snd.play('kick'); bit(184, 120, -90, -210, b => { g.save(); g.translate(b.x | 0, b.y | 0); g.rotate(-b.t * 14); g.drawImage(signPic, -10, -15); g.restore(); }, 3, 120); });
    at(1.5, () => { w.coin.gone = true; snd.play('coin'); bit(165, 130, -40, -230, b => spr(g, 'coin', b.x, b.y), 3, 90); });
    at(2.05, () => { w.block.gone = true; snd.play('clang'); for (let i = 0; i < 9; i++) bit(132, 98, Math.cos(i * 2.4) * 60, -120 - i * 9, b => { const f = Math.abs(Math.sin(b.t * 9 + i)); R('#fcfcfc', b.x - 4 * f, b.y, 8 * f + 1, 9); R(PAL.R, b.x - 2 * f, b.y + 2, 5 * f, 1); }, 2.5, 200); });
    at(2.7, () => snd.play('spin')); at(2.95, () => { w.fly.lead = true; });
    if (w.stone.big) at(2.2, () => { w.stone.gone = true; snd.play('boom'); bit(w.stone.x, 130, -60, -320, b => boulder(b.x, b.y, { turn: b.t * 9 }), 3, 60); }); else at(3.5, () => { w.stone.gone = true; snd.play('kick'); bit(54, 131, -26, -330, b => b.y < 28 ? (R('#fcfcfc', b.sx ??= b.x, 14, 1, 9), R('#fcfcfc', b.sx - 4, 18, 9, 1)) : boulder(b.x, b.y + 4, { turn: b.t * 9 }), 1.1, 60); });
    at(5.4, () => snd.play('kick'));
    if (u > 5.4) h.lift = Math.min(1, (u - 5.4) * 4);
    if (h.lift) { w.x = 14 + (h.x - 14) * h.lift; w.y = GY - (ver.sub ? 14 : 21) * h.lift; }
  }

  // --- the 28 scenes -------------------------------------------------------
  const drop = (d = .25, v = -120) => { const u = Math.max(0, D.t - d); hero({ name: 'heroD', y: D.y + v * u + 300 * u * u, vflip: u > 0 }); };
  const soul = (x, y, d = .5) => { if (D.t > d) { const u = D.t - d; spr(g, 'soul', x - 4 + Math.sin(u * 7) * 3, y - 12 - u * 34); } };
  const fallen = () => { const k = Math.min(1, D.t / .16); hero({ name: 'heroD', rot: k * 1.571 * D.face, x: D.x + D.face * 6 * k, y: D.y + 3 * k }); soul(D.x + D.face * 6, D.y); };
  const flat = (x, y) => g.drawImage(sheet.heroD, Math.round(x - 13), y - 4, 26, 4);
  const bang = (x, y, t) => { const r = rng(7); for (let i = 0; i < 16; i++) { const a = r() * 6.3, q = r() * 30 * Math.min(1, t * 3), k = t * 2.2 - r() * .5; if (k < 0 || k > 1) continue; disc(x + Math.cos(a) * q, y + Math.sin(a) * q * .8, (4 + r() * 12) * Math.sin(k * 3.14) | 0, ['#fcfcfc', '#fcf070', '#fc9838', '#e03018'][Math.min(3, k * 4 | 0)]); } };
  const aah = () => snd.play('aah');

  const SCENE = {
    石: { d: 1.5, start: () => { snd.play('trip'); }, draw() { world({ hero: false }); fallen(); if (D.t > .5) boulder(w.stone.x, GY, { face: 1 }); } },
    段: { d: 1.5, start: () => { snd.play('trip'); }, draw() { world({ hero: false }); fallen(); size(D.face > 0 ? 88 : 152); } },
    落: { d: 1.8, start: () => { aah(); once2(.75, 'thud'); }, draw() { world({ hero: false }); drop(.2, -40); size(D.face > 0 ? 152 : 88); } },
    蝶: { d: 1.5, start: () => { snd.play('boom'); }, draw() { shaky(.7, 3, () => world({ hero: false })); bang(D.x, D.y - 9, D.t); flyer(); soul(D.x, D.y, .7); } },
    膝: { d: 1.6, start: () => { snd.play('crack'); once2(.35, 'aah'); }, draw() { world({ hero: false }); const q = D.t < .3 ? 0 : 1; if (q) { g.drawImage(sheet.heroD, Math.round(D.x - 10), D.y - 9, 20, 9); } else hero({ name: 'heroD' }); if ((D.t * 14 | 0) & 1 || D.t > .8) { zig(D.x - 20, D.y - 16); zig(D.x + 10, D.y - 16); } shout('グキッ', D.x, D.y - 44, PAL.Y); } },
    宙: { d: 2.4, start: () => { snd.play('spin'); once2(.6, 'chime'); }, draw() {
      R('#08040f', 0, 0, W, H); const s = rng(5); for (let i = 0; i < 90; i++) R(i % 6 ? '#8080a0' : '#fcfcfc', s() * W, s() * H, 1, 1);
      disc(112, 268, 130, '#2048b0'); disc(112, 270, 126, '#3080e0'); [[70, 158, 14], [92, 152, 9], [140, 156, 16], [158, 164, 12]].forEach(([x, y, r]) => disc(x, y, r, '#48b048'));
      hero({ name: 'heroJ', x: 60 + D.t * 34, y: 84 - D.t * 9, rot: D.t * 2.6 }); if (D.t > .7) bubble('ひめ……？', 118 + D.t * 16, 48 - D.t * 6); } },
    頭: { d: 1.8, start: () => { w.noScore = D.x < 100; snd.play('clang'); once2(.35, 'aah'); if (D.x < 100) [...'SCORE'].forEach((c, i) => bit(8 + i * 8, 6, (i - 2) * 14, -30 - i * 8, b => txt(g, c, b.x, b.y, '#fcfcfc', 1, PAL.K), 3, 300)); }, draw() { shaky(.3, 2, () => world({ hero: false })); drop(.3, 0); if (D.t < .3) zig(D.x - 4, D.y - 26); } },
    請: { d: 1.8, start: () => { snd.play('coin'); once2(.3, 'paper'); once2(.75, 'thud'); }, draw() {
      const k = Math.min(1, Math.max(0, D.t - .15) / .6), y = 90 - Math.sin(Math.min(1, k * 1.3) * 3.14) * 30 + (k > .77 ? (k - .77) / .23 * 1 : 0) * 0, py = k < 1 ? y - 40 + k * 40 : GY - 46;
      world({ hero: D.t < .75, pose: { name: 'heroD', y: Math.min(D.y + D.t * 70, floor(D.x)) } }); w.block.bump = Math.max(0, .15 - D.t);
      if (D.t > .75) spr(g, 'heroD', 142, GY - 13, { rot: 1.571 }); if (D.t > .15) { box(g, 98, py, 64, 46, '#fcfcf0', PAL.K); txt(g, 'せいきゅうしょ', 102, py + 5, PAL.K); R(PAL.K, 104, py + 16, 52, 1); txt(g, '￥48000', 102, py + 21, PAL.R); txt(g, 'きげん', 104, py + 33, '#707080'); txt(g, 'きょう', 132, py + 33, PAL.R); } } },
    盗: { d: 1.9, start: () => { snd.play('coin'); once2(.25, 'siren'); }, draw() {
      world({ hero: false }); hero({ name: D.t < .3 ? 'heroJ' : 'heroD' }); const c = !calm && (D.t * 7 | 0) & 1; if (D.t > .25) { g.globalAlpha = .35; R(c ? '#e02020' : '#2040f0', 0, 0, W / 2, H); R(c ? '#2040f0' : '#e02020', W / 2, 0, W / 2, H); g.globalAlpha = 1; spr(g, 'cop', Math.min(D.x - 24, -20 + (D.t - .25) * 280) - 0, GY - 16); shout('たいほ！', 112, 44, '#fcfcfc'); } } },
    板: { d: 1.5, start: () => { snd.play('thud'); }, draw() { shaky(.25, 2, () => world({ hero: false })); R(PAL.B, 149, GY - 4, 6, 4); R(PAL.K, 146, GY - 5, 3, 5); R(PAL.F, 184, GY - 4, 5, 4); soul(168, GY - 6); if (D.t < .5) zig(150, GY - 30); } },
    違: { d: 2.5, start: () => { w.hime.say = 'どちらさま\nですか？'; once2(1.2, 'dirge'); }, draw() { const sink = Math.max(0, D.t - 1.2) * 22; world({ hero: false }); g.save(); g.beginPath(); g.rect(0, 0, W, D.y); g.clip(); hero({ name: 'hero', y: D.y + sink }); if (D.t > .5) { g.globalAlpha = .55; R(PAL.R, D.x - 4, D.y - 11 + sink, 9, 5); g.globalAlpha = 1; } g.restore(); if (D.t > .5) { R(PAL.C, D.x - 9, D.y - 16 + sink + (D.t * 12 % 4), 2, 3); } } },
    踏: { d: 2.1, start: () => { w.score = 1000; snd.play('coin'); w.hime.say = '！'; once2(.6, 'stamp'); once2(.9, 'aah'); }, draw() { world({ hero: false }); if (D.t < .8) hero({ name: 'heroJ', y: D.y - Math.sin(Math.min(1, D.t / .6) * 3.14) * 16 }); else { const u = D.t - .8; hero({ name: 'heroD', y: D.y - 90 * u + 300 * u * u, x: D.x - u * 40, vflip: true }); } txt(g, '1000', D.x - 40, D.y - 16 - D.t * 12, PAL.Y, 1, PAL.K); if (D.t > .6) { box(g, 66, 54, 92, 34, PAL.R, '#fcfcfc'); txt(g, 'しけい', 88, 63, '#fcfcfc', 2); } } },
    赦: { d: 2.6, start: () => { once2(.5, 'fanfare'); }, draw() { scenery(); if (D.t > .5) { g.globalAlpha = .3; for (let i = 0; i < 7; i++) { g.fillStyle = i & 1 ? '#fcfcfc' : '#fcf070'; const a = D.x - 90 + i * 30 + Math.sin(D.t + i) * 8; g.beginPath(); g.moveTo(D.x - 3, -30); g.lineTo(a, GY); g.lineTo(a + 14, GY); g.fill(); } g.globalAlpha = 1; } props(); w.hime.say = D.t > .4 ? 'ゆるす' : '……'; princess(); hero(D.t > 1.3 ? { name: 'heroJ', y: D.y - Math.abs(Math.sin(D.t * 8)) * 8 } : { name: undefined }); hud(); if (D.t > .5) { const r = rng(3); for (let i = 0; i < 40; i++) R(['#fc80b8', '#fcf070', '#70e0f8', '#58c838'][i & 3], r() * W, (r() * 200 + D.t * 60) % 150 - 10, 2, 3); } } },
    過: { d: 2.6, start: () => { once2(.3, 'chime'); }, draw() {
      R('#a8e0f8', 0, 0, W, H); R('#e8d8b0', 0, 40, W, 96); R('#b89868', 0, 120, W, 48); R('#7c3410', 30, 30, 164, 14); txt(g, 'やおや', 88, 29, '#fcfcfc', 2, PAL.K);
      for (let i = 0; i < 10; i++) R(i & 1 ? '#fcfcfc' : '#28a048', 28 + i * 17, 48, 17, 14); for (let i = 0; i < 10; i++) disc(36 + i * 17, 61, 7, i & 1 ? '#fcfcfc' : '#28a048');
      R('#603010', 26, 108, 76, 26); R('#603010', 140, 108, 58, 26); for (let i = 0; i < 6; i++) disc(34 + i * 12, 106, 5, '#e03018'); for (let i = 0; i < 4; i++) { R('#fcfcfc', 146 + i * 13, 96, 6, 16); R('#58c838', 145 + i * 13, 89, 8, 8); }
      txt(g, 'だいこん 98', 142, 118, '#fcf070'); txt(g, 'トマト 50', 34, 118, '#fcf070'); hero({ name: 'hero', x: 120, y: 134 + Math.round(Math.sin(D.t * 9)) , face: -1 }); if (D.t > .5) bubble('へい らっしゃい', 112, 108, 120); } },
    帰: { d: 2.6, start: () => { once2(.5, 'click'); once2(1, 'chime'); }, draw() {
      R('#0c1038', 0, 0, W, H); const s = rng(9); for (let i = 0; i < 40; i++) R('#c0c8f0', s() * W, s() * 90, 1, 1); disc(182, 30, 13, '#fcf0b0'); disc(188, 26, 12, '#0c1038'); R('#183818', 0, 132, W, 36);
      for (let i = 0; i < 26; i++) R('#a03828', 112 - 14 - i * 1.7, 50 + i, 28 + i * 3.4, 1); R('#d8b888', 62, 76, 100, 56); R('#603010', 128, 98, 20, 34); const lit = D.t < 1.6; R(PAL.K, 74, 88, 36, 26); R(lit ? '#fcd860' : '#202850', 76, 90, 32, 22);
      if (lit && D.t > .5) { g.save(); g.beginPath(); g.rect(76, 90, 32, 22); g.clip(); hero({ name: 'hero', x: 92, y: 114, face: 1 }); g.restore(); } R(PAL.K, 91, 88, 2, 26); if (lit) bubble('ただいま', 92, 46, 92); else 'zZZ'.split('').forEach((c, i) => txt(g, c, 104 + i * 11, 78 - i * 11 - Math.sin(D.t * 4 + i) * 2, '#fcfcfc', 1 + (i > 1 ? 1 : 0))); } },
    腰: { d: 1.8, start: () => { snd.play('crack'); once2(.4, 'aah'); }, draw() { shaky(.2, 2, () => world()); if ((D.t * 14 | 0) & 1 || D.t > .9) zig(D.x - 9, D.y - 24); shout('グキッ', D.x, D.y - 48, PAL.Y); } },
    和: { d: 3, start: () => { once2(.7, 'fanfare'); D.p = !w.stone.gone && Math.abs(w.stone.x - D.x) < 70 ? w.stone.x : w.hime.x; D.face = D.p > D.x ? 1 : -1; w.face = D.face; }, draw() { w.dog = D.t < 1.2 ? 9 : 0; w.walk = 0; w.air = false; world(); if (D.t > .5) bubble(D.t < 1.4 ? 'いいよ' : 'ともだち', D.p + 4, GY - 8 - (D.p === w.hime.x ? 14 : w.stone.h), D.p); if (D.t > .7) for (let i = 0; i < 6; i++) { const u = (D.t * .7 + i / 6) % 1; spr(g, 'heart', D.p - 30 + i * 9 + Math.sin(u * 9 + i) * 4, 96 - u * 70); } } },
    腱: { d: 1.8, start: () => { snd.play('crack'); on.shake && on.shake(); once2(.4, 'aah'); }, draw() { shaky(.4, 3, () => world({ hero: false })); drop(.6, -80); shout('ピキッ', 112, 50, PAL.Y); if (D.t > .4) { box(g, 38, 76, 148, 18, '#fcfcfc', PAL.K); txt(g, 'おとなの てくびを だいじに', 46, 81 - 0, PAL.K, 1); } } },
    裂: { d: 1.9, start: () => { snd.play('crack'); once2(.25, 'aah'); }, draw() { world({ hero: false }); const u = Math.max(0, D.t - .3) * 30, f = (D.t * 10 | 0) & 1 && D.t > .3 ? 'heroW1' : 'hero', c = sheet[f], y = Math.round(D.y - 16); [[0, -u], [8, u]].forEach(([sx, o], i) => { const x = Math.round(D.x - 8 + sx + o + (i ? 1 : -1)); g.drawImage(c, sx, 0, 8, 16, x, y, 8, 16); R('#fcfcfc', x + (i ? -1 : 8), y + 2, 1, 13); }); } },
    停: { d: 1.7, start: () => { once2(.38, 'thud'); }, draw() { const k = Math.min(1, D.t / .38), y = -30 + k * k * (D.y - 24 + 30), x = Math.max(4, Math.min(W - 124, D.x - 60)); shaky(D.t > .38 && D.t < .6 ? 9 : 0, 3, () => world({ hero: false })); if (k < 1) hero({ name: D.t > .15 ? 'heroJ' : 'hero' }); else flat(D.x, D.y); const s = (c, a, b) => txt(g, 'PAUSE', x + a, y + b - (k < 1 ? 0 : 2), c, 3); for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2], [3, 3]]) s(PAL.K, a, b); s('#fcfcfc', 0, 0); soul(D.x, D.y - 26, .7); } },
    選: { d: 2.6, start: () => { snd.play('move'); [.35, .6, .85, 1.05].forEach(t => once2(t, 'move')); once2(1.4, 'coin'); once2(1.75, 'aah'); }, draw() { world({ hero: false }); if (D.t < 1.7) hero({ name: 'hero' }); else { const u = D.t - 1.7; hero({ name: 'heroD', y: D.y - 120 * u + 300 * u * u, vflip: true }); } box(g, 54, 44, 116, 54); txt(g, 'どうする？', 66, 53); const c = [.35, .6, .85, 1.05].filter(t => D.t > t).length & 1; if (D.t < 1.4 || (D.t * 12 | 0) & 1) txt(g, '▶', 70, 68 + c * 13, PAL.Y); txt(g, 'しぬ', 84, 68); txt(g, 'しぬ', 84, 81); } },
    指: { d: 1.8, start: () => { once2(.16, 'thud'); }, draw() { const k = D.t < .16 ? D.t / .16 : D.t < .95 ? 1 : Math.max(0, 1 - (D.t - .95) * 3), y = -20 + k * (D.y + 17); shaky(D.t > .16 && D.t < .35 ? 9 : 0, 3, () => world({ hero: false })); if (D.t < .16) hero({ name: 'heroJ' }); else flat(D.x, D.y); const x = Math.round(D.x);
      R(PAL.K, x - 16, -40, 33, y + 28); disc(x, y - 13, 16, PAL.K); R('#fcc49c', x - 14, -40, 29, y + 27); disc(x, y - 13, 14, '#fcc49c'); R('#d8845c', x + 9, -40, 5, y + 25); R('#fce4d0', x - 11, -40, 3, y + 20); disc(x - 1, y - 11, 9, '#e8a080'); disc(x - 1, y - 10, 8, '#fce0dc'); R('#fcfcfc', x - 7, y - 4, 13, 2); R('#d8845c', x - 8, y - 38, 16, 1); R('#d8845c', x - 9, y - 41, 18, 1); soul(D.x, D.y, 1); } },
    電: { d: 1.7, start: () => { snd.play('off'); }, step() { crt.power = Math.max(0, 1 - D.t / .42); }, draw() { world(); } },
    替: { d: 3, start: () => { snd.play('click'); snd.play('snow'); once2(.7, 'chime'); once2(2.55, 'snow'); }, step() { crt.snow = D.t < .5 ? 1 : D.t < .7 ? (.7 - D.t) * 5 : D.t > 2.7 ? .9 : 0; }, draw() {
      if (D.t < .5) return world(); R('#1840a8', 0, 0, W, H); R('#f8f8f8', 0, 12, W, 24); txt(g, 'あしたの てんき', mid('あしたの てんき') , 20, '#1840a8');
      [['しろ', 'はれ', '#fc9838'], ['やま', 'くもり', '#b8c0d0'], ['せかい', 'おわり', '#e03018']].forEach(([a, b, c], i) => { const y = 46 + i * 36, sh = D.t > .7 + i * .35; if (!sh) return; box(g, 20, y, 184, 30, i === 2 ? '#401020' : '#2860d0', '#a0c0f8'); txt(g, a, 32, y + 8, '#fcfcfc', 2); if (i === 0) disc(108, y + 15, 9, c); if (i === 1) { disc(103, y + 17, 6, c); disc(112, y + 14, 8, c); R(c, 100, y + 17, 20, 7); } if (i === 2) { disc(108, y + 13, 8, '#fcfcfc'); R('#fcfcfc', 104, y + 19, 9, 5); R('#401020', 104, y + 12, 3, 4); R('#401020', 110, y + 12, 3, 4); } txt(g, b, 134, y + 8, '#fcfcfc', 2); }); } },
    閉: { d: 2.5, start: () => { once2(.05, 'paper'); once2(.7, 'clang'); once2(1.05, 'chime'); }, draw() { world(); const k = Math.min(1, D.t / .7), y = Math.round(k * k * H - (D.t > .7 && D.t < .85 ? Math.sin((D.t - .7) * 21) * 6 : 0)); for (let i = y - 8; i > -8; i -= 8) { R('#9aa2b0', 0, i, W, 8); R('#c8d0dc', 0, i, W, 2); R('#5c6474', 0, i + 7, W, 1); } R('#404858', 0, y - 3, W, 5); if (y > 60) { g.save(); g.beginPath(); g.rect(0, 0, W, y); g.clip(); const q = y - H; txt(g, 'へいてん', mid('へいてん', 3), 52 + q, '#c82020', 3); txt(g, 'ほんじつの えいぎょうは', mid('ほんじつの えいぎょうは'), 92 + q, '#202838'); txt(g, 'しゅうりょう しました', mid('しゅうりょう しました'), 106 + q, '#202838'); g.restore(); } } },
    星: { d: 2, start: () => { snd.play('zip'); once2(.5, 'boom'); }, draw() { if (D.t < .5) { world({ pose: { name: 'heroJ' } }); const k = D.t / .5, x = W + 30 + (D.x - W - 30) * k, y = -50 + (D.y + 40) * k; for (let i = 7; i > 0; i--) disc(x + i * 9, y - i * 9, 16 - i * 2, ['#fcf070', '#fc9838', '#e03018'][i % 3]); disc(x, y, 17, '#401818'); disc(x - 2, y - 2, 14, '#904030'); disc(x - 6, y - 5, 4, '#401818'); disc(x + 5, y + 3, 3, '#401818'); } else { shaky(.95, 4, () => world({ hero: false })); disc(D.x, GY + 6, 22, PAL.K); R(PAL.K, D.x - 22, GY - 1, 45, 6); bang(D.x, D.y - 6, D.t - .5); disc(D.x, GY - 2, 13, '#904030'); disc(D.x - 4, GY - 6, 3, '#401818'); soul(D.x + 18, GY - 8, 1); if (D.t < .62 && !calm) { g.globalAlpha = .7; R('#fcfcfc', 0, 0, W, H); g.globalAlpha = 1; } } } },
    岩: { d: 2, start: () => { snd.play('thud'); once2(.1, 'aah'); }, draw() { w.stone.x -= 1.1; w.stone.turn -= .08; shaky(1, 3, () => world({ hero: false })); flat(D.x, D.y); soul(D.x, D.y, .8); } },
    代: { d: 1.7, start: () => { snd.play('trip'); w.hime.say = '……'; }, draw() { world({ hero: false }); D.y = GY; fallen(); } },
    雲: { d: 1.8, start: () => { snd.play('clang'); once2(.35, 'aah'); }, draw() { shaky(.3, 3, () => world({ hero: false })); drop(.3, 0); if (D.t < .35) { zig(D.x - 14, 44); zig(D.x + 8, 44); shout('ゴンッ', D.x + 4, 62, PAL.Y); } } },
    // He runs, for once. It makes no difference.
    木: { d: 2.9, snap: 1.9, start: () => { w.tree.front = true; [0, .16, .3].forEach(t => once2(t, 'crack')); once2(.45, 'aah'); once2(1.32, 'boom'); once2(1.34, 'thud'); }, step() {
      const u = Math.max(0, D.t - .5); w.tree.a = D.t < .5 ? Math.sin(D.t * 46) * .025 : Math.min(1.5, .1 * u + 2.06 * u * u); D.from ??= D.x; if (D.t > .42 && D.t < 1.32) D.x = Math.min(92, D.from + (D.t - .42) * 72);
      D.y = D.t < .42 ? Math.min(GY, D.y + 3) : GY - (D.x > 44 && D.x < 72 ? Math.sin((D.x - 44) / 28 * 3.14) * 19 : 0);
      if (D.t > 1.32 && !D.leaves) { D.leaves = 1; const r = rng(8); for (let i = 0; i < 30; i++) { const c = ['#349434', '#78c040', '#d0e868', '#18682c'][i & 3], q = r() * 6; bit(62 + r() * 56, GY - 8 - r() * 20, (r() - .5) * 90, -50 - r() * 90, b => R(c, b.x + Math.sin(b.t * 6 + q) * 4, Math.min(GY - 1, b.y), 2, 2), 2.4, 110); } }
    }, draw() {
      const hit = D.t > 1.32, run = D.t > .42; shaky(hit && D.t < 1.7 ? 9 : 0, 4, () => { world({ hero: false, hud: false }); if (hit || w.tree.a < .3) tree(); if (hit) flat(D.x, GY); else hero({ name: !run ? 'heroJ' : (D.t * 14 | 0) & 1 ? 'heroW1' : 'heroW2', x: D.x, y: D.y, face: 1 }); if (!hit && w.tree.a >= .3) tree(); drawBits(); hud(); });
      if (!run) shout('メキッ', 74, 74, PAL.Y); else if (!hit) bubble('！', D.x + 6, D.y - 20, D.x); soul(D.x, GY - 24, 1.75); if (D.t > 1.9) { box(g, 52, 52, 120, 18, '#fcfcfc', PAL.K); txt(g, 'また らいねん つくります', 60 + 4, 57, PAL.K); }
    } },
    眠: { d: 2.4, start: () => { once2(1.3, 'chime'); }, draw() { world({ hero: false }); g.globalAlpha = Math.min(.72, D.t * .5); R('#080420', 0, 0, W, H); g.globalAlpha = 1; hero({ name: 'hero', rot: Math.min(1, D.t * 3) * -1.571, x: D.x + 4, y: D.y + 3 }); 'zZZ'.split('').forEach((c, i) => txt(g, c, D.x + 8 + i * 10, D.y - 26 - i * 11 - Math.sin(D.t * 4 + i) * 2, '#fcfcfc', i > 1 ? 2 : 1)); if (D.t > 1.4) soul(D.x + 4, D.y, 1.4); } },
    銭: { d: 1.7, start: () => { snd.play('coin'); once2(.45, 'clang'); }, draw() { const k = Math.min(1, D.t / .45), r = 17, y = -20 + k * k * (D.y - r + 21), x = Math.max(r + 2, D.x); shaky(D.t > .45 && D.t < .65 ? 9 : 0, 3, () => world({ hero: false })); if (k < 1) hero({ name: 'heroJ' }); else flat(D.x, D.y); disc(x, y, r, PAL.K); disc(x, y, r - 1, '#c4c8d4'); disc(x, y, r - 4, '#a0a4b4'); disc(x - 1, y - 1, r - 5, '#c4c8d4'); txt(g, '100', x - 12, y - 4, PAL.K); R('#fcfcfc', x - 11, y - 10, 5, 2); soul(D.x, D.y - 34, .8); } },
    叩: { d: 1.9, start: () => { snd.play('thud'); once2(.3, 'spin'); once2(.9, 'aah'); }, draw() { const k = Math.min(1, D.t * 2.2) * .22, s = Math.max(0, D.t - .35); R('#000', 0, 0, W, H); g.save(); g.translate(W / 2, H / 2); g.rotate(k); g.scale(1.12, 1.12); g.translate(-W / 2, -H / 2); w.stone.x += s * 2.4; w.coin.x += s * 2; w.stone.turn += s * .2; world({ hero: false, hime: false }); const x = D.x + s * s * 150; hero({ name: 'heroD', x, rot: s * 6 }); if (ver.sub) rock(g, 204 + s * s * 50, GY, 18, 13, { face: 1, crown: 1, turn: s * 5 }); else spr(g, 'hime', 196 + s * s * 50, GY - 24, { rot: s * 2 }); g.restore(); } },
    音: { d: 2.3, start: () => {}, draw() { world({ hero: false }); g.globalAlpha = Math.min(.6, D.t * .5); R('#101018', 0, 0, W, H); g.globalAlpha = 1; if (D.t < .9) hero({ name: 'heroD' }); else spr(g, 'bow', D.x - 8, D.y - 8); bubble(D.t < 1.1 ? 'おとが……' : '……', D.x + 20, D.y - 22, D.x); soul(D.x, D.y, 1.3); } },
    告: { d: 2.3, start: () => { w = w || fresh(); snd.play('levelup'); once2(1.05, 'clang'); }, draw() { const k = Math.max(0, Math.min(1, (D.t - .75) / .3)), y = -30 + k * k * (D.y - 1), x = Math.max(22, Math.min(W - 22, D.x)); shaky(D.t > 1.05 && D.t < 1.25 ? 9 : 0, 3, () => world({ hero: false })); if (k < 1) { hero({ name: 'heroJ', y: D.y - Math.abs(Math.sin(D.t * 9)) * 8 }); if (D.t < .8) shout('ふっかつ！', 112, 50, PAL.Y); } else flat(D.x, D.y); box(g, x - 16, y - 2, 33, 31, '#58585f', '#fcfcfc'); txt(g, '×', x - 11, y + 2, '#fcfcfc', 3); soul(D.x, D.y - 30, 1.4); } },
    呪: { d: 2.3, start: () => { snd.play('curse'); }, draw() { R('#180428', 0, 0, W, H); const r = rng(42); for (let i = 0; i < 46; i++) { const v = 20 + r() * 60, x = r() * W, y = (r() * H + D.t * v) % (H + 10) - 10; txt(g, KANA[(r() * 64 + D.t * 6) % 64 | 0], x, y, i % 3 ? '#50207c' : '#8c38c8'); } spr(g, 'heroD', 96, 58 + Math.sin(D.t * 20) * 2, { k: 2 }); if (D.t > .5) shout('のろい', 112, 112, '#c060fc'); if (D.t > 1.2) shout('のろい', 60, 26, '#e03018'); if (D.t > 1.5) shout('のろい', 170, 136, '#e03018'); } },
    浮: { d: 2.6, start: () => { once2(.4, 'dirge'); }, draw() { world({ hero: false }); g.globalAlpha = .45; R('#102048', 0, 0, W, H); g.globalAlpha = 1; spr(g, D.t < 1.4 ? 'hero' : 'bow', D.x - 8, D.y - (D.t < 1.4 ? 16 : 8)); const x = D.x + 1; disc(x - 7, D.y - 33, 5, '#c4c8d4'); disc(x, D.y - 36, 7, '#c4c8d4'); disc(x + 8, D.y - 33, 5, '#c4c8d4'); R('#c4c8d4', x - 9, D.y - 33, 20, 5); for (let i = 0; i < 7; i++) R(PAL.C, x - 9 + i * 3, D.y - 27 + (D.t * 40 + i * 7) % 16, 1, 3); if (D.t > .3) bubble(D.t < 1.4 ? 'ねえ' : '……', D.x + 34, D.y - 12); soul(D.x, D.y - 6, 1.6); } },
    滑: { d: 1.8, start: () => { snd.play('zip'); once2(.4, 'aah'); }, draw() { const o = Math.round(Math.sin(Math.min(1, D.t * 1.6) * 3.14) * -70); R(PAL.K, 0, 0, W, H); g.save(); g.translate(0, o); world({ hero: false }); R('#4c1810', 0, H, W, 80); hero({ name: 'heroD', x: D.x + D.t * 60, y: D.y - Math.max(0, D.t - .25) * 60 + Math.max(0, D.t - .25) ** 2 * 300, rot: D.t * 12 }); g.restore(); } },
    圧: { d: 1.8, start: () => { snd.play('roll'); once2(.55, 'clang'); once2(.6, 'aah'); }, draw() { world({ hero: D.t < .5 }); const k = Math.min(1, D.t / .55), a = Math.max(0, D.x - 3) * k, b = (W - D.x - 3) * k; for (const [x, n] of [[0, a], [W - b, b]]) { R('#3c4454', x, 0, n, H); for (let y = 0; y < H; y += 14) { R('#5c6880', x, y, n, 1); R('#28303c', x, y + 7, n, 1); } R('#a0acc4', x ? x : n - 2, 0, 2, H); } if (k >= 1) { g.drawImage(sheet.heroD, Math.round(D.x - 3), D.y - 44, 6, 44); if (D.t > .8) shout('せまい', D.x < 50 ? 60 : D.x, 40, '#fcfcfc'); } } },
    右: { d: 2.1, start: () => { snd.play('move'); [.35, .6, .85, 1.05].forEach(t => once2(t, 'move')); once2(1.35, 'crack'); }, draw() { const gone = D.t > 1.35; world({ hero: false }); if (!gone) hero({ name: 'hero' }); else { const r = rng(12); for (let i = 0; i < 40; i++) { const u = D.t - 1.35; if (r() > u * 1.6) R([PAL.S, PAL.B, PAL.F, PAL.R][i & 3], D.x - 8 + r() * 16, D.y - r() * 16 - u * 20, 2, 2); } } const x = Math.min(W - 126, D.x + 8), y = 44, L = ['なまえを つけて しぬ', 'いんさつ して しぬ', 'しにかたを コピー', 'けんしょう', 'けす'], c = Math.min(4, [.35, .6, .85, 1.05].filter(t => D.t > t).length); if (D.t < 1.5) { R('#808080', x + 2, y + 2, 122, 68); R('#f0f0f0', x, y, 122, 68); R('#909090', x, y, 122, 1); R('#909090', x, y, 1, 68); R('#2860d0', x + 2, y + 4 + c * 12, 118, 12); L.forEach((l, i) => txt(g, l, x + 8, y + 6 + i * 12, i === c ? '#fcfcfc' : PAL.K)); } } },
    再: { d: .1, draw() { world(); } },
    老: { d: 2, start: () => { snd.play('dirge'); }, draw() { title(true); soul(14, GY, .3); } },
    真: { d: 5, start: () => { snd.play('fanfare'); once2(2.35, 'zip'); w.hime.say = ''; }, draw() {
      if (D.t < 2.35) { const h = w.hime; h.x = 31 + D.t * 22; h.f += .016; h.back = true; h.rot = 0; h.h = 0; h.y = floor(h.x); w.x = h.x; w.y = h.y - 21; w.face = 1; w.air = false; w.touched = true; scenery(); princess(); spr(g, 'hero', h.x - 8, h.y - (ver.sub ? 30 : 37) - ((h.f * 9 | 0) & 1), {}); flyer(); if (D.t > .3) for (let i = 0; i < 5; i++) { const u = (D.t * .8 + i / 5) % 1; spr(g, 'heart', h.x - 20 + i * 9, h.y - 40 - u * 50); } w.fly.x = h.x + 16; w.fly.y = h.y - 34 + Math.sin(D.t * 8) * 4; if (D.t > .5) shout('おしまい', 112, 30, '#fcf070'); }
      else { R('#000', 0, 0, W, H); const y = H - (D.t - 2.35) / 2.4 * (STAFF.length * 13 + H); STAFF.forEach((s, i) => txt(g, s, mid(s), y + i * 13, i % 3 ? '#fcfcfc' : '#fcb060')); } } }
  };
  function once2(t, name) { (D.cues ||= []).push([t, name]); }
  function shaky(dur, amp, f) { if (D.t < dur && !calm) { g.save(); g.translate((D.t * 60 | 0) % 2 ? amp : -amp, (D.t * 40 | 0) % 2 ? amp / 2 : -amp / 2); f(); g.restore(); } else f(); }
  function size(x) { const y = GY; R('#fcfcfc', x - 9, y - rise(), 18, 1); R('#fcfcfc', x - 9, y, 18, 1); R('#fcfcfc', x, y - rise() - 8, 1, 8); R('#fcfcfc', x - 1, y - rise() - 2, 3, 1); R('#fcfcfc', x, y + 1, 1, 7); R('#fcfcfc', x - 1, y + 2, 3, 1); txt(g, cm() + 'cm', x - 12, y - rise() - 18, '#fcfcfc', 1, PAL.K); }

  // --- title, story, results ----------------------------------------------
  function title(aged) {
    if (!w) w = fresh();
    scenery(false); spr(g, idle > 16 || aged ? 'old' : 'hero', 6, GY - 16); if (ver.sub) rock(g, HOME, GY, 18, 13, { face: 1, crown: 1 }); else spr(g, 'hime', HOME - 8, GY - 24);
    const [i, b] = HUDINK(); g.drawImage(logo[0], 12, 24); g.drawImage(logo[1], 58, 52 + Math.round(Math.sin(T * 1.6)));
    const c = 'しいん ' + count() + '/' + DEATHS.length; txt(g, c, W - 8 - [...c].length * 8, 7, i, 1, b);
    const ms = items(); if (menu >= ms.length) menu = 0;
    const s = ms.map((m, i) => (i === menu ? '▶' : ' ') + (typeof m === 'number' ? m + 'びょう' : m)).join(''); box(g, mid(s) - 5, 87, [...s].length * 8 + 12, 16); txt(g, s, mid(s), 91);
    const call = weak && T - weak < 2.2 ? 'もっと つよく おして ください' : 'スタートを おしてね'; if (((T * 1.7 | 0) % 2 === 0 || call[0] === 'も') && !aged) txt(g, call, mid(call), 110, call[0] === 'も' ? '#fcd840' : i, 1, b);
    txt(g, '(C)1988 なげやりソフト', 8, 148, '#fcfcfc', 1, PAL.K); txt(g, 'Ver' + ver.no, W - 64, 148, '#fcfcfc', 1, PAL.K);
  }
  function story() { g.drawImage(BGS[ver.bg], 0, 0); g.globalAlpha = .55; R('#08040f', 0, 0, W, H); g.globalAlpha = 1; const y = H - T / 1.15 * (STORY.length * 14 + H); STORY.forEach((s, i) => txt(g, s, mid(s), y + i * 14, '#fcf0a0', 1, PAL.K)); }

  function update() {
    const { v, late } = upd, end = 2.7 + late; R('#101828', 0, 0, W, H); for (let y = 0; y < H; y += 8) R('#141e34', 0, y, W, 1);
    const garbled = v.moji && T > 1.2; if (garbled) garble.on = true; else garble.on = false;
    txt(g, 'アップデート しています', mid('アップデート しています'), 18, '#fcd840'); txt(g, 'Ver' + v.no, mid('Ver' + v.no, 2), 36, '#fcfcfc', 2);
    v.notes.forEach((l, i) => txt(g, l, 12, 66 + i * 14, '#fcfcfc'));
    const p = T < .7 ? T / .7 * .99 : T < 1.5 ? .99 : T < end - .25 ? .12 + (T - 1.5) * .02 : 1; box(g, 20, 104, 184, 14); R('#58c838', 23, 107, 178 * p, 8); txt(g, Math.floor(p * 100) + '%', mid('99%'), 122, '#fcfcfc');
    const m = late ? 'ボタンを おすと おそくなります' : 'ボタンを おさずに おまちください'; txt(g, m, mid(m), 146, late ? '#fc6050' : '#8890a8');
  }

  const COLS = 11, CELL = [[...KANA], ['けす', 'おわる']].flat();
  function spells() {
    R('#101030', 0, 0, W, H); txt(g, 'ふっかつの じゅもん', mid('ふっかつの じゅもん'), 6, '#fcd840');
    for (let i = 0; i < 42; i++) { const x = 18 + (i % 14) * 13 + (i % 14 > 6 ? 6 : 0), y = 20 + (i / 14 | 0) * 13; R('#4850a0', x, y + 9, 9, 1); if (spell.s[i]) txt(g, spell.s[i], x, y, '#fcfcfc'); else if (i === spell.s.length && (T * 3 | 0) & 1) R('#fcd840', x, y + 1, 7, 7); }
    CELL.forEach((c, i) => { const x = 9 + (i % COLS) * 19, y = 66 + (i / COLS | 0) * 13; if (i === spell.c) R('#e03018', x - 3, y - 2, i === 65 ? 22 : 15, 12); txt(g, c.length > 1 ? (i === 64 ? '←' : 'OK') : c, x, y, i === spell.c ? '#fcfcfc' : '#a8b0e0'); });
    txt(g, 'のこり ' + (42 - spell.s.length) + 'もじ', 12, 148, '#a8b0e0'); txt(g, 'B もどる', 152, 148, '#a8b0e0');
  }
  function put(c) { if (spell.s.length < 42) { spell.s.push(c); snd.play('move'); } else snd.play('deny'); if (spell.s.length === 42) spell.c = 65; }
  function chant() {
    const r = Spell.read(spell.s.join(''));
    if (!r) { w = fresh(); D = { k: '呪', t: 0, x: 14, y: GY, face: 1, at: 0, fired: {}, i: DEATHS.find(d => d.k === '呪') }; st = 'dying'; SCENE.呪.start(); return; }
    r.got.forEach(k => { save.got[k] = save.got[k] || 1; }); save.plays = Math.max(save.plays, r.plays); save.all = save.all || r.all; for (const k in r.lv) save.lv[k] = Math.max(1, Math.min(9, r.lv[k]));
    const v = patchOf(save.plays); save.v = v.id; install(v); keep(); toTitle(); snd.play('fanfare'); on.restored && on.restored();
  }
  function select(i) { if (i === 64) { spell.s.pop(); snd.play('move'); } else if (i === 65) chant(); else put(KANA[i]); }

  const ADS = [
    () => { g.drawImage(SUNSET, 0, 0); drawGround(g); spr(g, 'hero', 40, GY - 16); txt(g, 'だい2だん', mid('だい2だん'), 34, '#fcfcfc', 1, PAL.K); shout('ひめ、', 60, 52, '#fcd840'); shout('そこに いない。', 112, 74, '#fcd840'); txt(g, '2091ねん はつばい よてい', mid('2091ねん はつばい よてい'), 150, '#fcfcfc', 1, PAL.K); },
    () => { R('#fce8a0', 0, 0, W, H); rock(g, 112, 104 + Math.sin(T * 6) * 3, 60, 42, { face: 1, turn: Math.sin(T * 3) * .3 }); shout('いま、こいしが あつい', 112, 30, PAL.R); txt(g, '1こ 300えん', mid('1こ 300えん', 2), 116, PAL.K, 2); txt(g, 'ひろえば ただ', mid('ひろえば ただ'), 142, PAL.K); },
    () => { R('#f8f8f0', 0, 0, W, H); R('#28a048', 0, 24, W, 26); txt(g, 'アルバイト ぼしゅう', mid('アルバイト ぼしゅう', 1), 33, '#fcfcfc'); ['はいけいを かける ひと', 'じきゅう こいし 2こ', 'まかない なし', '6さいから かんげい'].forEach((l, i) => { R('#28a048', 22, 65 + i * 18, 5, 5); txt(g, l, 34, 63 + i * 18, PAL.K); }); txt(g, 'なげやりソフト', 104, 144, '#28a048'); },
    () => { SCENE.過.draw(); R('#fcfcfc', 0, 140, W, 28); txt(g, 'もとゆうしゃが うっています', mid('もとゆうしゃが うっています'), 150, PAL.R); }
  ];
  function advert() {
    if (ad.n === 3) { D = { k: '過', t: Math.min(.4, T), x: 0, y: 0, face: 1 }; ADS[3](); D = null; } else ADS[ad.n]();
    const c = T < 1 ? 5 : T < 2 ? 4 : T < 3 ? 3 : T < 4 ? 4 : T < 5 ? 5 : 0, s = c ? 'スキップまで ' + c : ad.no ? 'まだ みて ください' : 'スキップ ×';
    R(PAL.K, W - [...s].length * 8 - 14, 4, [...s].length * 8 + 10, 14); txt(g, s, W - [...s].length * 8 - 9, 7, c ? '#c4c8d4' : '#fcfcfc'); R(PAL.K, 4, 4, 40, 14); txt(g, 'こうこく', 8, 7, '#fcd840'); R('#fcd840', 0, H - 2, W * Math.min(1, T / 6.6), 2);
  }
  function revive() { D = { k: '告', t: 0, x: w ? Math.max(12, Math.min(W - 12, w.x)) : 14, y: GY, face: 1, at: res0, fired: {}, i: DEATHS.find(d => d.k === '告') }; if (!w) w = fresh(); w.bits = []; w.hime.say = ''; w.noScore = false; D.y = floor(D.x); if (w.hime.x < HOME - 1) w.hime = fresh().hime; st = 'dying'; SCENE.告.start(); ad = null; }
  let res0 = 0;

  const PET = { 石: '石', 岩: '石', 蝶: '蝶', 段: '段', 落: '段' }, PETNAME = { 石: 'こいし', 蝶: 'ちょうちょ', 段: 'だんさ' };
  function grow(d) {
    if (d.k === '和') { const was = save.lv.石; save.lv.石 = 1; return was > 1 ? { a: 'こいしは もとの おおきさに もどった。' } : null; }
    if (d.k === '赦') { const any = Object.values(save.lv).some(v => v > 1); save.lv = { 石: 1, 蝶: 1, 段: 1 }; return any ? { a: 'てきも みんな ゆるされて Lv1。' } : null; }
    if (d.k === '木') { save.fell = round(); return { a: 'よていちは あとちに なった。' }; }
    const p = PET[d.k]; if (!p) return null;
    save.lose[p] = (save.lose[p] || 0) + 1; const nm = p === '石' && save.lv.石 > 6 ? 'いわ' : PETNAME[p], xp = 48 * save.lv[p];
    if (save.lv[p] >= 9) return { a: nm + 'は もう じゅうぶん つよい。' };
    save.lv[p]++; return { a: nm + 'は けいけんち ' + xp + 'を えた！', b: nm + 'は レベル' + save.lv[p] + 'に なった！' };
  }
  function finish(d, at) {
    const first = d !== ZERO && !save.got[d.k];
    if (d !== ZERO) save.got[d.k] = (save.got[d.k] || 0) + 1;
    const full = !save.all && DEATHS.every(q => save.got[q.k]); if (full) save.all = 1;
    const text = d.t.map(local), name = local(d.n), far = w ? Math.max(0, (HOME - (D ? D.x : 14)) * 8 / 190) : 8, up = grow(d); save.live = 0; res0 = at;
    keep();
    st = 'result'; T = 0; res = { d, at, first, full, text, name, far, up, shot: D && D.shot, rung: false, score: w ? w.score : 0 };
    crt.power = 1; crt.snow = 0; snd.stopBgm();
    on.end && on.end(d, { first, full, n: save.got[d.k] || 0, at, total: count(), lv: save.lv[PET[d.k]], ver });
  }
  function result() {
    const { d, at, first } = res; R('#0a0810', 0, 0, W, H);
    // the funeral portrait
    const x = 14, y = 12; R(d.e ? '#c08410' : '#28242e', x, y, 54, 62); R(d.e ? '#fcd840' : '#54505c', x + 1, y + 1, 52, 1); R(d.e ? '#fcd840' : '#54505c', x + 1, y + 1, 1, 60); R(d.e ? '#603010' : '#08060a', x + 4, y + 4, 46, 54);
    g.save(); g.beginPath(); g.rect(x + 5, y + 5, 44, 52); g.clip();
    if (d.e) g.drawImage(SUNSET, 96, 66, 44, 52, x + 5, y + 5, 44, 52); else { R('#8c98a8', x + 5, y + 5, 44, 52); R('#a8b4c4', x + 5, y + 5, 44, 22); }
    if (d.k === '真') g.drawImage(sheet.hime, 0, 0, 16, 18, x + 3, y + 7, 48, 54); else if (d.k === '和') { g.drawImage(sheet.stoneF, x + 7, y + 24, 40, 25); } else g.drawImage(sheet.hero, 0, 0, 16, 16, x + 1, y + 13, 48, 48);
    g.restore();
    if (!d.e) { g.fillStyle = '#08060a'; for (let i = 0; i < 9; i++) { g.fillRect(x - 3 + i, y + 16 - i, 3, 5); g.fillRect(x + 54 - i, y + 16 - i, 3, 5); } g.fillStyle = '#3c3844'; for (let i = 0; i < 9; i++) { g.fillRect(x - 3 + i, y + 16 - i, 3, 1); g.fillRect(x + 54 - i, y + 16 - i, 3, 1); }
      for (const q of [x - 2, x + 47]) { disc(q + 4, y + 60, 4, '#fcfcfc'); disc(q + 4, y + 60, 1, '#fcd840'); R('#18783c', q + 3, y + 65, 2, 6); R('#fcfcfc', q + 2, y + 71, 5, 3); }
      R('#fc5030', x + 27, y + 64, 1, 1); R('#806040', x + 27, y + 65, 1, 6); R('#706060', x + 23, y + 71, 9, 3); for (let i = 0; i < 7; i++) R('#8c8894', x + 27 + Math.sin(T * 2 + i * .9) * i * .5, y + 62 - i * 2 - (T * 8 % 2), 1, 1); }
    const lx = 80; txt(g, d.e ? 'けつまつ' : 'しいん', lx, 14, '#a8a4b8'); if (first && (T * 5 | 0) & 1) txt(g, 'NEW!', 184, 14, '#fcd840');
    if (T > .12) txt(g, res.name, lx, 27, d.e ? '#fcd840' : '#fcfcfc', 2, d.e ? '#8c1810' : '#8c1810');
    if (T > .3) { const v = d.k === '老' ? 'きょうねん ふめい' : (d.e ? 'きろく ' : 'きょうねん ') + at.toFixed(1) + 'びょう'; txt(g, v, lx, 50, '#fcfcfc'); txt(g, 'スコア ' + res.score + 'てん', lx, 62, '#fcfcfc'); txt(g, 'しゅうしゅう ' + count() + '/' + DEATHS.length, lx, 74, '#a8a4b8'); }
    let lines = res.text; if (d.k === '閉' && mode === 11) lines = ['1びょう よけいに いきたが', 'とくに なにも なかった。', 'へいてん しました。'];
    let n = Math.max(0, (T - .35) * 70) | 0; lines.forEach((l, i) => { txt(g, [...l].slice(0, n).join(''), 14, 92 + i * 12, '#fcfcfc'); n = Math.max(0, n - [...l].length); });
    R('#3c3844', 14, 140, W - 28, 1);
    const news = d.k === '真' && first ? '11びょうモードが ふえた。' : res.full ? '0びょうモードが ふえた。' : res.up ? (res.up.b && T > 1.7 ? res.up.b : res.up.a) : '';
    if (T > .95 && news) txt(g, news, 14, 128, '#78e058');
    if (T > .6) { txt(g, 'A もういちど', 14, 144, (T * 2.4 | 0) % 2 ? '#fcd840' : '#fcfcfc'); txt(g, 'B タイトル', 130, 144, '#a8a4b8'); txt(g, 'SELECT こうこくを みて ふっかつ', 14, 154, '#8c88a0'); }
  }

  // --- input ---------------------------------------------------------------
  function press(b) {
    snd.unlock(); if (held[b]) return; held[b] = 1; idle = 0;
    if (dark) return;
    if (st === 'title') {
      const n = items().length;
      if (b === 'S' || b === 'R') { menu = (menu + 1) % n; snd.play('move'); }
      if (b === 'L') { menu = (menu + n - 1) % n; snd.play('move'); }
      if (b === 'E' || b === 'A') start();
    } else if (st === 'spell') {
      if (b === 'R') spell.c = (spell.c + 1) % 66; if (b === 'L') spell.c = (spell.c + 65) % 66; spell.rep = -.35;
      if (b === 'A') select(spell.c); if (b === 'B') { if (spell.s.length) select(64); else toTitle(); } if (b === 'E') chant(); if (b === 'S') toTitle();
    } else if (st === 'update') {
      if (T > .3 && upd.late < 2) { upd.late += .25; T = Math.min(T, 1.6); snd.play('deny'); }
    } else if (st === 'ad') {
      if (T > 5) { ad.no = 1; snd.play('deny'); }
    } else if (st === 'result') {
      if (T < .45) return; if (b === 'A' || b === 'E') { snd.play('move'); begin(); } else if (b === 'B') toTitle();
      else if (b === 'S') { st = 'ad'; T = 0; ad = { n: save.plays % ADS.length, no: 0 }; snd.stopBgm(); snd.play('jingle'); }
    } else if (st === 'play') {
      w.touched = true; if (++w.presses >= 24) return die('腱');
      if (b === 'E') return die('停'); if (b === 'S') return die('選');
      if (held.L && held.R) return die('裂');
      if (b === 'A' && !w.air && w.dog <= 0) { w.air = true; w.up = true; w.vy = -95; w.hold = 0; w.top = w.y; snd.rise(true); }
      if (b === 'B' && !w.air && w.dog <= .12) { w.dog = .5; w.dogHit = false; w.dogs++; snd.play('land'); }
    }
  }
  const release = b => { held[b] = 0; };
  function start() {
    const m = items()[menu]; if (m === 'じゅもん') { st = 'spell'; T = 0; spell = { s: [], c: 0, rep: 0 }; snd.play('start'); return; }
    if (!save.plays && !weak) { weak = Math.max(T, .01); snd.play('deny'); return; }
    mode = m; snd.play('start'); st = 'story'; T = 0; snd.play('zip');
  }
  function toTitle() { snd.stopBgm(); snd.rise(false); garble.on = !!ver.moji; st = 'title'; T = 0; weak = 0; idle = 0; w = fresh(); snd.play('move'); }

  function finger(x, y) {
    snd.unlock(); if (dark) return;
    if (st === 'title') { const n = items().length; if (y > 84 && y < 106 && n > 1) { const s = items().map(m => 1 + String(m).length + (typeof m === 'number' ? 3 : 0)); let o = (W - s.reduce((a, b) => a + b) * 8) / 2; s.forEach((c, i) => { if (x >= o && x < o + c * 8) menu = i; o += c * 8; }); snd.play('move'); } else start(); }
    else if (st === 'spell') { const c = Math.floor((x - 5) / 19), r = Math.floor((y - 63) / 13), i = r * COLS + c; if (r >= 0 && r < 6 && c >= 0 && c < COLS) { spell.c = i; select(i); } else if (y > 142 && x > 140) toTitle(); }
    else if (st === 'result') { if (T > .45) { if (y > 152) press('S'), release('S'); else { snd.play('move'); begin(); } } }
    else if (st === 'ad' || st === 'update') { press('A'); release('A'); }
    else hurt('指');
  }
  // anything the page itself can do to the hero while the clock is running
  function hurt(k) { if (st !== 'play') return false; w.touched = true; die(k); return true; }
  function power() { snd.unlock(); if (st === 'play') { w.touched = true; return die('電'); } if (st === 'dying' || st === 'story') return; dark = dark ? 0 : 1; if (dark) snd.play('off'); else { snd.play('click'); toTitle(); } }
  function channel() { snd.unlock(); if (dark) return; if (st === 'play') { w.touched = true; return die('替'); } if (st === 'dying') return; snd.play('click'); snd.play('snow'); crt.snow = 1; }
  function slap() { snd.unlock(); snd.play('thud'); crt.jolt = 1; if (st === 'play') { w.touched = true; if (++w.slaps >= 3) die('叩'); } }
  function type(str) { if (st !== 'spell') return false; const s = [...str].filter(c => KANA.includes(c)).slice(0, 42); if (!s.length) return false; spell.s = s; spell.c = 65; snd.play('levelup'); return true; }

  // --- loop ----------------------------------------------------------------
  function step(dt) {
    T += dt; crt.jolt = Math.max(0, crt.jolt - dt * 3);
    if (st !== 'dying') { crt.snow = Math.max(0, crt.snow - dt * 2.2); crt.power += ((dark ? 0 : 1) - crt.power) * Math.min(1, dt * 9); if (!dark && crt.power > .99) crt.power = 1; if (dark && crt.power < .02) crt.power = 0; }
    if (w) { w.bits.forEach(b => { b.t += dt; b.vy += b.gv * dt; b.x += b.vx * dt; b.y += b.vy * dt; }); w.bits = w.bits.filter(b => b.t < b.life); }
    if (st === 'title' && !dark) { idle += dt; if (idle > 30) { w = fresh(); D = { k: '老', t: 0, x: 14, y: GY, face: 1, at: 0, fired: {}, i: DEATHS.find(d => d.k === '老') }; st = 'dying'; SCENE['老'].start(); } }
    else if (st === 'story' && T > 1.15) begin();
    else if (st === 'update') { if (!upd.seen) { upd.seen = 1; snd.play('snow'); on.update && on.update(upd.v); } if (T > 2.7 + upd.late) { install(upd.v); snd.play('levelup'); go(); } }
    else if (st === 'ad') { if (T > 6.6) revive(); }
    else if (st === 'spell') { const d = held.R - held.L; if (d && (spell.rep += dt) > .07) { spell.rep = 0; spell.c = (spell.c + d + 66) % 66; } }
    else if (st === 'play') play(dt);
    else if (st === 'dying') {
      D.t += dt; (D.cues || []).forEach(c => { if (!c[2] && D.t >= c[0]) { c[2] = 1; snd.play(c[1]); } });
      const s = SCENE[D.k]; if (s.step) s.step(); if (!D.shot && D.t > (s.snap || Math.min(s.d * .62, 1.25))) { draw(); D.shot = mk(W, H); D.shot.getContext('2d').drawImage(lo, 0, 0); } if (D.t > s.d) finish(D.i, D.at);
    } else if (st === 'result' && !res.rung && T > .1) { res.rung = true; snd.play(res.d.e ? 'chime' : 'bell'); }
    else if (st === 'result' && res.up && res.up.b && !res.up.rang && T > 1.7) { res.up.rang = 1; snd.play('levelup'); }
  }
  function draw() { ({ title: () => title(), story, play: () => { world(); if (w.t < 2 && !w.hime.on) { const y = 92 + Math.sin(w.t * 9) * 2; txt(g, 'ひめ', 196, y, HUDINK()[0], 1, HUDINK()[1]); R(PAL.K, 199, y + 10, 11, 6); R(PAL.R, 200, y + 10, 9, 2); R(PAL.R, 202, y + 12, 5, 2); R(PAL.R, 204, y + 14, 1, 1); } }, dying: () => SCENE[D.k].draw(), result, update, spell: spells, ad: advert })[st](); }
  function run(view, hooks) {
    crt = makeCRT(view, lo); on = hooks || {}; { const v = patchOf(save.plays); save.v = v.id; install(v); } w = fresh(); if (save.live) finish(DEATHS.find(d => d.k === '再'), 0); let last = performance.now(), acc = 0;
    const loop = now => { acc += Math.min(.1, (now - last) / 1000); last = now; while (acc >= 1 / 60) { step(1 / 60); acc -= 1 / 60; } draw(); crt.draw(now / 1000); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  function wipe() { snd.stopBgm();  Object.assign(save, { got: {}, plays: 0, all: 0, lv: { 石: 1, 蝶: 1, 段: 1 }, v: 0, live: 0, lose: {}, fell: 0 }); mode = 10; menu = 0; install(patchOf(0)); keep(); toTitle(); }
  const letGo = () => { for (const k in held) held[k] = 0; };
  return { get glow() { return crt ? crt.power * (1 - crt.snow * .3) : 0; }, hurt, type, abandon: () => { save.live = 1; keep(); }, local, run, press, release, letGo, finger, power, channel, slap, wipe, save, count, get state() { return st; }, get world() { return w; }, get dark() { return dark; }, get last() { return res; }, get ver() { return ver; }, get mode() { return mode; }, spellOut: () => Spell.write(save), step, die, lo, draw };
})();

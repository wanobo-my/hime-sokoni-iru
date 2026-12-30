// Everything drawn on the 224x168 screen: text, sprites, and the sunset that ate the budget.
const W = 224, H = 168, GY = 136;

const PAL = {
  K: '#14101c', W: '#fcfcfc', F: '#fcc49c', f: '#d8845c', R: '#e03018', r: '#8c1810',
  B: '#3860f0', b: '#1c2c98', Y: '#fcd840', y: '#c08410', S: '#c4c8d4', s: '#7c8094',
  P: '#fc80b8', p: '#c83c80', H: '#2c1c38', G: '#58c838', g: '#18783c', O: '#fc9038',
  C: '#70e0f8', c: '#2090c0', N: '#a05828', n: '#603010', M: '#b070f0'
};

const SPR = {
  hero: [
    '......KKKKK.....',
    '....KKSSSSSKK...',
    '...KSWSSSSSSSK..',
    '...KSWSSSSSSSK..',
    '..KKKKKKKKKKKKK.',
    '...KFFFWWKFWWKK.',
    '...KFFFWWKFWWKK.',
    '...KFFFFFFFFFK..',
    '...KFFFFFKKFFK..',
    '....KFFFFFFFK...',
    '..KRRKKKKKKKK...',
    '.KRRRKBBBBBBKFK.',
    '.KRRKFBBYYBBKK..',
    '.KRRKKBBBBBBK...',
    '..KKKBBKKKBBK...',
    '....KKKK.KKKK...'],
  heroW1: [
    '......KKKKK.....',
    '....KKSSSSSKK...',
    '...KSWSSSSSSSK..',
    '...KSWSSSSSSSK..',
    '..KKKKKKKKKKKKK.',
    '...KFFFWWKFWWKK.',
    '...KFFFWWKFWWKK.',
    '...KFFFFFFFFFK..',
    '...KFFFFFKKFFK..',
    '....KFFFFFFFK...',
    '.KRRRKKKKKKKK...',
    'KRRRKBBBBBBKKFK.',
    'KRRKFFBBYYBKKK..',
    '.KK.KBBBBBBBBK..',
    '...KBBKKKKBBBK..',
    '...KKK....KKK...'],
  heroW2: [
    '................',
    '......KKKKK.....',
    '....KKSSSSSKK...',
    '...KSWSSSSSSSK..',
    '...KSWSSSSSSSK..',
    '..KKKKKKKKKKKKK.',
    '...KFFFWWKFWWKK.',
    '...KFFFWWKFWWKK.',
    '...KFFFFFFFFFK..',
    '...KFFFFFKKFFK..',
    '...KKFFFFFFFK...',
    '..KRRKKKKKKKK...',
    '.KRRKBBBBBBKFK..',
    '.KRRKBBYYBBKKK..',
    '..KK.KBBBBBK....',
    '......KKKKK.....'],
  heroJ: [
    '......KKKKK.....',
    '....KKSSSSSKK...',
    '...KSWSSSSSSSK..',
    '...KSWSSSSSSSK..',
    '..KKKKKKKKKKKKK.',
    '...KFFWWWKWWWKK.',
    '...KFFWWWKWWWKK.',
    '...KFFFFFFFFFK..',
    '.KRKFFFFKKKFFKFK',
    'KRRRKFFFKKKFKKFK',
    'KRRKKKKKKKKKBBK.',
    '.KRKFBBBBBBBBK..',
    '..KKFKBBYYBBK...',
    '....KBBBBBBBK...',
    '...KBBBKKBBK....',
    '...KKKK.KKK.....'],
  heroD: [
    '................',
    '......KKKKK.....',
    '....KKSSSSSKK...',
    '...KSWSSSSSSSK..',
    '...KSWSSSSSSSK..',
    '..KKKKKKKKKKKKK.',
    '...KFFKFKFKFKK..',
    '...KFFFKFFFKFK..',
    '...KFFKFKFKFKK..',
    '...KFFFFFFFFFK..',
    '...KKFFFKKFFK...',
    '..KRRKKKKKKKK...',
    '.KRRRKBBBBBBKFK.',
    '.KRRKFBBYYBBKK..',
    '..KKKBBKKKBBK...',
    '....KKKK.KKKK...'],
  bow: [
    '...KKKKKK.......',
    '..KRRRRRRKK.....',
    '.KRRRRRRRRRKKK..',
    '.KRRBBBBBRKSSSK.',
    'KBBBBBBBBKSWSSSK',
    'KBBKBBBBKKKKKKKK',
    'KBBKKBBKFFFFFFK.',
    'KKKKKKKKKKKKKKFK'],
  old: [
    '................',
    '......KKKKK.....',
    '....KKSSSSSKK...',
    '...KSWSSSSSSSK..',
    '...KSWSSSSSSSK..',
    '..KKKKKKKKKKKKK.',
    '...KFFWWWFWWWK..',
    '...KFFKKKFKKKK..',
    '...KFFFFFFFFFK..',
    '...KWFWWWWWWFK..',
    '..KKWWWWWWWWWK..',
    '.KRRKWWWWWWWKK.K',
    '.KRRRKWWWWWKFKNK',
    '.KRRKFBWWWBKKNK.',
    '..KKKBBKKBBKKN..',
    '....KKKK.KKK.N..'],
  hime: [
    '.....Y..Y..Y....',
    '.....YY.Y.YY....',
    '.....YYYRYYY....',
    '...KKKKKKKKKKK..',
    '..KHHHHHHHHHHHK.',
    '..KHHHHHHHHHHHK.',
    '..KHHHHHHHHHHHK.',
    '..KHFFFFFFFFHHK.',
    '..KFWKFFWKFFHHK.',
    '..KFWKFFWKFFHHK.',
    '..KFFFFFFFFFHHK.',
    '..KFFFKKFFFFHHK.',
    '..KHKFFFFFFKHHK.',
    '..KHHKKKKKKHHHK.',
    '..KHKPPWWPPKHHK.',
    '..KKFPPPPPPFKHK.',
    '...KFKPPPPKFKK..',
    '....KKPPPPKK....',
    '....KPPPPPPK....',
    '...KPPPPPPPPK...',
    '...KPPWPPWPPK...',
    '..KPPPPPPPPPPK..',
    '..KPWPPWPPWPPK..',
    '..KKKKKKKKKKKK..'],
  himeW1: [
    '................',
    '.....Y..Y..Y....',
    '.....YY.Y.YY....',
    '.....YYYRYYY....',
    '...KKKKKKKKKKK..',
    '..KHHHHHHHHHHHKK',
    '..KHHHHHHHHHHHHK',
    '..KHHHHHHHHHHHHK',
    '..KFFFFFFFFFHHHK',
    '..KFWKFFWKFFHHHK',
    '..KFWKFFWKFFHHHK',
    '..KFFFFFFFFFHHHK',
    '..KFFFFFFFFFHHHK',
    '..KHKFFFFFFKHHK.',
    '..KKKKKKKKKKHK..',
    '.KFFKPPWWPPKK...',
    '..KKPPPPPPPPFK..',
    '....KPPPPPPKFK..',
    '...KPPPPPPPPK...',
    '..KPPWPPWPPPPK..',
    '..KPPPPPPPPPPPK.',
    '.KPWPPKKKPPWPPK.',
    '.KKKKFK..KKFFKK.',
    '..KRRK.....KRRK.'],
  himeW2: [
    '.....Y..Y..Y....',
    '.....YY.Y.YY....',
    '.....YYYRYYY....',
    '...KKKKKKKKKKK..',
    '..KHHHHHHHHHHHK.',
    '..KHHHHHHHHHHHKK',
    '..KHHHHHHHHHHHHK',
    '..KFFFFFFFFFHHHK',
    '..KFWKFFWKFFHHHK',
    '..KFWKFFWKFFHHHK',
    '..KFFFFFFFFFHHHK',
    '..KFFFFFFFFFHHHK',
    '..KHKFFFFFFKHHK.',
    '..KKKKKKKKKKHK..',
    '....KPPWWPPKK...',
    '...KFPPPPPPFK...',
    '...KFKPPPPKFK...',
    '....KPPPPPPK....',
    '...KPPPPPPPPK...',
    '..KPPWPPWPPPPK..',
    '..KPPPPPPPPPPK..',
    '..KKKKKKKKKKKK..',
    '......KFFK......',
    '.....KRRRK......'],
  stone: ['..KKKK..', '.KSWSsK.', 'KSWSSssK', 'KSSSsssK', '.KKKKKK.'],
  stoneF: ['..KKKK..', '.KSWSsK.', 'KSKSKssK', 'KSSSsssK', '.KKKKKK.'],
  fly1: ['CC.....CC', 'CWC.K.CWC', 'CCCCKCCCC', '.CcCKCcC.', '..CCKCC..', '.CcCKCcC.', '..C.K.C..'],
  fly2: ['...C.C...', '..CWKWC..', '..CCKCC..', '..CcKcC..', '...CKC...', '...cKc...', '....K....'],
  coin: ['..KKK..', '.KYYYK.', 'KYWYYyK', 'KYWKYyK', 'KYWKYyK', 'KYYYYyK', '.KyyyK.', '..KKK..'],
  block: [
    'KKKKKKKKKKKK',
    'KYYYYYYYYYyK',
    'KYyYYYYYYyyK',
    'KYYYRRRRYYyK',
    'KYYRRYYRRYyK',
    'KYYYYYYRRYyK',
    'KYYYYRRRYYyK',
    'KYYYYRRYYYyK',
    'KYYYYYYYYYyK',
    'KYyYYRRYYyyK',
    'KyyyyRRyyyyK',
    'KKKKKKKKKKKK'],
  cop: [
    '.....KKKKKK.....',
    '...KKBBBBBBKK...',
    '..KBBBBYYBBBBK..',
    '..KKKKKKKKKKKKK.',
    '...KFFFFFFFFFK..',
    '...KFFKKFFKKFK..',
    '...KFFFKFFFKFK..',
    '...KFFFFFFFFFK..',
    '...KFKKKKKKKFK..',
    '....KFFFFFFFK...',
    '...KBBBBBBBBK...',
    '..KBBYBBBBBBBKK.',
    '..KBKBBBBBBKBFK.',
    '..KFKBBBBBBKKK..',
    '...KKbbKKbbK....',
    '....KKK..KKK....'],
  soul: [
    '..YYYY..',
    '.Y....Y.',
    '..YYYY..',
    '...WW...',
    '..WWWW..',
    '.WWKWKW.',
    '.WWWWWW.',
    '.WWKKWW.',
    'WWWWWWW.',
    'W.WWWW..',
    '...WW...',
    '....W...'],
  heart: ['.RR.RR.', 'RPRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...']
};

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const sheet = {};
for (const k in SPR) {
  const s = SPR[k], c = mk(s[0].length, s.length), g = c.getContext('2d');
  s.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') { g.fillStyle = PAL[ch] || '#f0f'; g.fillRect(x, y, 1, 1); } }));
  sheet[k] = c;
}

// --- text -------------------------------------------------------------
const GLYPH = new Map([...FONT_CHARS].map((c, i) => [c, FONT_BITS.substr(i * 16, 16).match(/../g).map(h => parseInt(h, 16))]));
GLYPH.set('▶', [0x40, 0x60, 0x70, 0x78, 0x70, 0x60, 0x40, 0]);
GLYPH.set('、', [0, 0, 0, 0, 0, 0x80, 0x40, 0x20]);
const inkCache = new Map();
function ink(ch, col) {
  const key = ch + col;
  let c = inkCache.get(key);
  if (!c) {
    c = mk(8, 8); const g = c.getContext('2d'), b = GLYPH.get(ch);
    g.fillStyle = col;
    if (b) b.forEach((v, y) => { for (let x = 0; x < 8; x++) if (v >> (7 - x) & 1) g.fillRect(x, y, 1, 1); });
    inkCache.set(key, c);
  }
  return c;
}
// Ver 1.06 "fixed" the garbled text.
const garble = { on: false };
const JUNK = '薙励峨蜷譛譁蟄怜喧縲';
const mojibake = s => [...s].map((c, i) => /[ぁ-んァ-ヶ]/.test(c) ? (i % 2 ? JUNK[c.charCodeAt(0) % JUNK.length] : c < 'も' ? '縺' : c < 'ァ' ? '繧' : '繝') : c).join('');
function txt(g, s, x, y, col = '#fcfcfc', k = 1, shade) {
  if (garble.on) s = mojibake(s);
  x = Math.round(x); y = Math.round(y);
  if (shade) txt(g, s, x + k, y + k, shade, k);
  for (const ch of s) { if (ch !== ' ') g.drawImage(ink(ch, col), x, y, 8 * k, 8 * k); x += 8 * k; }
}
const mid = (s, k = 1) => Math.round((W - [...s].length * 8 * k) / 2);

// Scale3x: rounds the chunky 8x8 kana into a proper cartridge-label logo.
function big(str, paint) {
  const n = [...str].length, w = n * 24, on = (gl, x, y) => x >= 0 && y >= 0 && x < 8 && y < 8 && gl[y] >> (7 - x) & 1;
  const m = Array.from({ length: 28 }, () => new Uint8Array(w + 4));
  [...str].forEach((ch, i) => {
    const gl = GLYPH.get(ch); if (!gl) return;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const A = on(gl, x - 1, y - 1), B = on(gl, x, y - 1), C = on(gl, x + 1, y - 1), D = on(gl, x - 1, y), E = on(gl, x, y),
        F = on(gl, x + 1, y), G = on(gl, x - 1, y + 1), Hh = on(gl, x, y + 1), I = on(gl, x + 1, y + 1);
      let o = [E, E, E, E, E, E, E, E, E];
      if (B !== Hh && D !== F) o = [D === B ? D : E, (D === B && E !== C) || (B === F && E !== A) ? B : E, B === F ? F : E,
        (D === B && E !== G) || (D === Hh && E !== A) ? D : E, E, (B === F && E !== I) || (Hh === F && E !== C) ? F : E,
        D === Hh ? D : E, (D === Hh && E !== I) || (Hh === F && E !== G) ? Hh : E, Hh === F ? F : E];
      o.forEach((v, q) => { if (v) m[y * 3 + (q / 3 | 0) + 2][i * 24 + x * 3 + q % 3 + 2] = 1; });
    }
  });
  const c = mk(w + 8, 34), g = c.getContext('2d');
  const each = f => m.forEach((r, y) => r.forEach((v, x) => v && f(x, y)));
  g.fillStyle = '#14101c'; each((x, y) => g.fillRect(x - 1, y - 1, 6, 6));
  g.fillStyle = '#fcfcfc'; each((x, y) => g.fillRect(x, y, 3, 3));
  g.fillStyle = '#7c1030'; each((x, y) => g.fillRect(x + 2, y + 2, 1, 1));
  each((x, y) => { g.fillStyle = paint(y); g.fillRect(x + 1, y + 1, 1, 1); });
  return c;
}

// --- the background: 90% of the development budget ----------------------
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
function rng(seed) { return () => (seed = seed * 16807 % 2147483647) / 2147483647; }
function noise(seed) {
  const r = rng(seed), t = Array.from({ length: 4096 }, r), s = v => v * v * (3 - 2 * v);
  const at = (x, y) => t[((x & 63) + (y & 63) * 64)];
  return (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = s(x - X), v = s(y - Y); return (at(X, Y) * (1 - u) + at(X + 1, Y) * u) * (1 - v) + (at(X, Y + 1) * (1 - u) + at(X + 1, Y + 1) * u) * v; };
}
const SUNSET = (() => {
  const c = mk(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), HZ = 113, SX = 128, SY = 100, SR = 27;
  const sky = ['#170c38', '#2a1258', '#4a1a74', '#7a2484', '#b03480', '#e0506c', '#f87c58', '#fcac54', '#fcd878'].map(hex);
  const sea = ['#fcd070', '#f89058', '#d85070', '#8c2c80', '#481c68'].map(hex);
  const pick = (ramp, v, x, y) => { v = Math.max(0, Math.min(ramp.length - 1.001, v * (ramp.length - 1))); const i = Math.floor(v); return ramp[i + (v - i > BAYER[(x & 3) + (y & 3) * 4] ? 1 : 0)]; };
  const n1 = noise(77), n2 = noise(4111), ridge = noise(909), star = rng(31337);
  const far = x => 97 - ridge(x / 26, 3) * 20 - ridge(x / 9, 8) * 5, near = x => 111 - ridge(x / 38 + 9, 1) * 22 - ridge(x / 7, 5) * 3 + 11 * Math.exp(-(((x - 126) / 42) ** 4));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let p; const dx = x - SX, dy = y - SY, d = Math.hypot(dx, dy);
    if (y < HZ) {
      const v = Math.pow(y / HZ, 1.15) + Math.max(0, .34 - d / 190);
      p = pick(sky, v, x, y);
      const cl = n1(x / 30 + 4, y / 5.2) * .62 + n2(x / 11, y / 2.6) * .38, band = Math.sin((y - 16) / 80 * Math.PI);
      const den = cl - .56 + band * .07;
      if (y > 18 && y < 92 && den > 0) {
        const lit = n1(x / 30 + 4, (y + 2.4) / 5.2) * .62 + n2(x / 11, (y + 2.4) / 2.6) * .38 - .56 + band * .07;
        p = pick(sky, lit < .0 ? Math.min(1, v + .4) : den > .09 ? Math.max(0, v - .2) : v + .1, x, y);
      }
      if (d < SR && !(y > 101 && (y & 3) === 0) && !(y > 92 && y < 101 && y % 6 === 0)) p = hex(d > SR - 1.5 ? '#fce890' : dy < -8 + BAYER[(x & 3) + (y & 3) * 4] * 8 ? '#fcfcdc' : '#fce890');
      if (y > far(x)) p = pick(['#8c2c80', '#c04878', '#f07c60'].map(hex), (y - far(x)) / 22, x, y);
      if (y > near(x)) p = pick(['#381458', '#5c2070', '#8c2c80'].map(hex), (y - near(x)) / 26, x, y);
    } else {
      const v = (y - HZ) / (GY - HZ), glit = Math.abs(dx) < 10 + (y - HZ) * 1.3 && n2(x / 7, y * 1.7) > .42;
      p = glit ? hex(n2(x / 5, y) > .5 ? '#fcf0a0' : '#fcc060') : pick(sea, v * .8 + n2(x / 14, y * 1.3) * .35 - .05, x, y);
    }
    im.data.set([...p, 255], (y * W + x) * 4);
  }
  g.putImageData(im, 0, 0);
  for (let i = 0; i < 46; i++) { const y = star() * star() * 60 | 0; g.fillStyle = i % 5 ? '#b890d8' : '#fcfcfc'; g.fillRect(star() * W | 0, y, 1, 1); }
  // castle on its rock, right of the sun
  const dark = '#240c40', wall = '#48185c', rim = '#f08060', win = '#fce070';
  const R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  for (let i = 0; i < 26; i++) R(i < 3 ? '#5c2070' : '#381458', 176 - i * .5 | 0, 88 + i, 40 + i * 1.1 | 0, 1);
  const tower = (x, y, w, h, roof) => {
    R(wall, x, y, w, h); R(dark, x + (w * .55 | 0), y, w - (w * .55 | 0), h); R(rim, x, y, 1, h);
    for (let i = 0; i < w; i += 3) R(i ? wall : rim, x + i, y - 2, 2, 2);
    if (roof) for (let i = 0; i < roof; i++) { const hw = Math.ceil((roof - i) / roof * (w / 2 + 1)); R('#a03070', x + w / 2 - hw | 0, y - 2 - i, hw * 2, 1); R('#5c1850', x + w / 2 | 0, y - 2 - i, hw, 1); R(rim, x + w / 2 - hw | 0, y - 2 - i, 1, 1); }
  };
  tower(181, 72, 32, 18); tower(178, 60, 8, 30, 11); tower(208, 62, 8, 28, 11); tower(192, 48, 11, 42, 17);
  R('#fc5040', 198, 24, 7, 4); R(rim, 197, 24, 1, 8);
  [[181, 66], [211, 68], [195, 56], [199, 56], [197, 66], [188, 78], [205, 78]].forEach(([x, y]) => R(win, x, y, 2, 3));
  R(dark, 194, 81, 7, 9); R(win, 196, 84, 3, 6);
  // gulls
  g.fillStyle = '#381458';
  [[92, 60], [104, 66], [86, 70], [160, 52]].forEach(([x, y]) => { g.fillRect(x, y, 2, 1); g.fillRect(x + 2, y + 1, 1, 1); g.fillRect(x + 3, y, 2, 1); });
  return c;
})();

function drawGround(g) {
  for (let y = GY; y < H; y += 8) for (let x = 0; x <= W; x += 16) {
    const o = (y - GY) / 8 & 1 ? 8 : 0;
    g.fillStyle = '#a04818'; g.fillRect(x - o, y, 16, 8);
    g.fillStyle = '#e08850'; g.fillRect(x - o, y, 15, 1); g.fillRect(x - o, y, 1, 7);
    g.fillStyle = '#4c1810'; g.fillRect(x - o + 15, y, 1, 8); g.fillRect(x - o, y + 7, 16, 1);
  }
  g.fillStyle = '#58c838'; g.fillRect(0, GY, W, 2); g.fillStyle = '#18783c'; for (let x = 0; x < W; x += 4) g.fillRect(x, GY + 2, 2, 1);
}

function box(g, x, y, w, h, fill = '#14101c', line = '#fcfcfc') {
  g.fillStyle = line; g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2);
  g.fillStyle = fill; g.fillRect(x + 2, y + 2, w - 4, h - 4);
}

function spr(g, name, x, y, o = {}) {
  const c = sheet[name]; x = Math.round(x); y = Math.round(y);
  if (!o.flip && !o.vflip && !o.rot && !o.k) return g.drawImage(c, x, y);
  const k = o.k || 1;
  g.save(); g.translate(x + c.width * k / 2, y + c.height * k / 2);
  if (o.rot) g.rotate(o.rot);
  g.scale((o.flip ? -1 : 1) * k, (o.vflip ? -1 : 1) * k);
  g.drawImage(c, -c.width / 2, -c.height / 2); g.restore();
}

// A pebble with ambitions. cx: centre, by: the ground under it, turn: how far it has rolled.
function rock(g, cx, by, w, h, o = {}) {
  const rx = w / 2, ry = h / 2, cy = by - ry, dot = (c, x, y) => { g.fillStyle = PAL[c]; g.fillRect(x, y, 1, 1); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x + .5 - rx) / rx, v = (y + .5 - ry) / ry, d = u * u + v * v; if (d > 1.02) continue;
    const e = 2.2 / Math.min(rx, ry), lit = u * .55 + v * .85;
    dot(d > 1 - e * .8 ? 'K' : lit < -.62 ? 'W' : lit > .38 - (x + y & 1) * .16 ? 's' : 'S', Math.round(cx - rx) + x, Math.round(by - h) + y);
  }
  const t = o.turn || 0, q = Math.max(1, Math.round(w / 12)), put = (ax, ay, a, b, c) => { const X = ax * Math.cos(t) - ay * Math.sin(t), Y = ax * Math.sin(t) + ay * Math.cos(t); g.fillStyle = PAL[c]; g.fillRect(Math.round(cx + X * rx - a / 2), Math.round(cy + Y * ry - b / 2), a, b); };
  if (o.face) {
    put(-.4, -.05, q, q + 1, 'K'); put(.2, -.05, q, q + 1, 'K'); put(-.1, .42, q * 2, q, 'K');
    if (o.mean) { put(-.42, -.36, q * 2 + 1, q, 'R'); put(.22, -.36, q * 2 + 1, q, 'R'); }
  }
  if (o.crown) { const X = Math.round(cx) - 5, Y = Math.round(by - h) - 4; ['Y..Y..Y..Y', 'YY.YY.YY.Y', 'YYYYRYYYYY', 'yyyyyyyyyy'].forEach((r, j) => [...r].forEach((c, i) => c !== '.' && dot(c, X + i, Y + j))); }
}

// scenery nobody has drawn yet: a grey box with a white site notice, like a vacant lot
function todoBox(g, x, y, a, b, name, note = '予定地') {
  g.fillStyle = '#d8d8d8'; g.fillRect(x, y, a, b); g.fillStyle = '#8c8c94'; g.fillRect(x + 1, y + 1, a - 2, b - 2);
  g.fillStyle = '#a8a8b0'; const n = Math.max(a, b); for (let i = 0; i < n; i++) { const X = x + 1 + i / n * (a - 2) | 0, Y = y + 1 + i / n * (b - 2) | 0; g.fillRect(X, Y, 1, 1); g.fillRect(x + a - 2 - (X - x - 1), Y, 1, 1); }
  const k = b > 30 ? 2 : 1, n1 = [...name].length * 8 * k, pw = Math.max(n1, 24) + 3, ph = 8 * k + 11, X = Math.round(x + (a - pw) / 2), Y = Math.round(y + (b - ph) / 2);
  g.fillStyle = '#26262e'; g.fillRect(X - 1, Y, pw + 2, ph + 1); g.fillStyle = '#fcfcfc'; g.fillRect(X, Y, pw, ph);
  txt(g, name, X + (pw - n1) / 2 + .5 | 0, Y + 1, '#26262e', k); txt(g, note, X + (pw - note.length * 8) / 2 + .5 | 0, Y + 8 * k + 2, '#d02020');
}

// Ver 1.03: the tree is finished. The whole budget went into it.
const TREE = (() => {
  const c = mk(64, 80), g = c.getContext('2d'), r = rng(31), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  const bark = ['#2c140c', '#4c2414', '#74401c', '#a06430', '#d09850'];
  for (let y = 40; y < 80; y++) { const f = Math.max(0, y - 70), a = 4.2 + f * f * .075 + Math.max(0, 48 - y) * .16, mid = 32 + Math.sin(y * .13) * 1.4; for (let x = Math.ceil(mid - a); x <= mid + a; x++) { const u = (x - mid) / a, v = 1.9 + u * 1.5 + Math.sin(x * 2.1 + Math.sin(y * .32) * 1.7) * .85 - (y < 54 ? (54 - y) * .11 : 0); px(x, y, Math.abs(u) > .86 ? bark[0] : bark[Math.max(0, Math.min(4, v + (B[(y & 3) * 4 + (x & 3)] - 7.5) / 16 | 0))]); } }
  const leaf = ['#06281c', '#0c4424', '#18682c', '#349434', '#78c040', '#d0e868'], blobs = [[32, 25, 21], [15, 29, 13], [49, 28, 13], [23, 14, 13], [41, 13, 12], [10, 38, 9], [54, 38, 9], [25, 38, 12], [40, 39, 12], [32, 9, 9]];
  const top = new Array(64 * 50).fill(-1);
  for (const [bx, by, br] of blobs) for (let y = 0; y < 50; y++) for (let x = 0; x < 64; x++) { const dx = (x - bx) / br, dy = (y - by) / (br * .86), d = Math.hypot(dx, dy) + (r() - .5) * .1; if (d > 1) continue; const z = Math.sqrt(1 - Math.min(1, d * d)), v = 1.1 + (dx * .5 - dy * .75 + z * .5) * 2.6 - y * .012 + (r() - .5) * 1.1; top[y * 64 + x] = d > .9 && dy > 0 ? Math.min(v, .6) : v; }
  top.forEach((v, i) => { if (v < 0 && v !== -1) v = 0; if (v === -1) return; const x = i % 64, y = i / 64 | 0, edge = [i - 1, i + 1, i - 64, i + 64].some(k => top[k] === undefined || top[k] === -1); px(x, y, leaf[edge ? (x > 34 && y < 30 ? 4 : 0) : Math.max(0, Math.min(5, v + (B[(y & 3) * 4 + (x & 3)] - 7.5) / 14 | 0))]); });
  return c;
})();

// Ver 1.02: the new artist is six and works in crayon.
const CRAYON = (() => {
  const c = mk(W, H), g = c.getContext('2d'), r = rng(606);
  g.fillStyle = '#fcf8e8'; g.fillRect(0, 0, W, H);
  const line = (pts, col, w = 2, dens = .72) => {
    g.fillStyle = col;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(2, Math.hypot(bx - ax, by - ay) * 1.4 | 0), wob = r() * 2 - 1;
      for (let s = 0; s <= n; s++) { const t = s / n, x = ax + (bx - ax) * t + Math.sin(t * 3.1) * wob, y = ay + (by - ay) * t + Math.sin(t * 3.1) * wob; for (let q = 0; q < w * w; q++) if (r() < dens) g.fillRect(x + r() * w | 0, y + r() * w | 0, 1, 1); }
    }
  };
  const scrib = (x0, y0, x1, y1, gap, col, dens, inside) => { let p = [], f = 0; for (let y = y0; y < y1; y += gap) { let a = x0 + r() * 4, b = x1 - r() * 4; if (inside) { const q = inside(y); if (!q) continue; [a, b] = q; } p.push(f ? [b, y] : [a, y], f ? [a, y + gap * .4] : [b, y + gap * .4]); f ^= 1; } line(p, col, 2, dens); };
  const ring = (x, y, R, col, w) => line(Array.from({ length: 19 }, (_, i) => [x + Math.cos(i / 17.4 * 6.28) * R * (1 + .06 * Math.sin(i * 2)), y + Math.sin(i / 17.4 * 6.28) * R]), col, w);
  scrib(4, 2, 220, 56, 8, '#8cc8f8', .4);
  // hills
  line([[2, 112], [30, 84], [52, 100], [74, 78], [104, 112]], '#48a840', 3); scrib(0, 90, 0, 112, 5, '#78d060', .5, y => [Math.max(6, 30 - (y - 84)), Math.min(98, 74 + (y - 78))]);
  // the sun has a face and is very happy
  scrib(0, 70, 0, 102, 4, '#fcb040', .6, y => { const q = 17 * 17 - (y - 86) ** 2; return q > 9 ? [134 - Math.sqrt(q), 134 + Math.sqrt(q)] : null; });
  ring(134, 86, 18, '#f07010', 3); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28; line([[134 + Math.cos(a) * 22, 86 + Math.sin(a) * 22], [134 + Math.cos(a) * 30, 86 + Math.sin(a) * 28]], '#f07010', 2); }
  line([[128, 80], [128, 84]], '#301820', 2, .95); line([[139, 80], [139, 84]], '#301820', 2, .95); line([[126, 90], [130, 95], [137, 95], [142, 89]], '#e02020', 2, .9);
  // castle, or possibly a house
  line([[180, 111], [181, 66], [212, 69], [213, 112]], '#8038b0', 3); scrib(0, 72, 0, 110, 6, '#d0a0e8', .45, () => [184, 210]);
  line([[176, 67], [196, 40], [217, 70], [177, 67]], '#d82838', 3); line([[196, 40], [197, 26]], '#503020', 2); line([[198, 26], [210, 30], [198, 34]], '#2070e0', 2);
  line([[190, 78], [198, 78], [198, 86], [190, 86], [190, 78]], '#f0b000', 2); line([[193, 111], [193, 96], [203, 96], [204, 111]], '#604020', 2);
  // the sea
  for (let j = 0; j < 4; j++) line(Array.from({ length: 24 }, (_, i) => [i * 10 - 2, 117 + j * 5 + (i % 2 ? 3 : 0)]), j % 2 ? '#3090e8' : '#1860c8', 2, .7);
  // the manager, flying
  ring(26, 58, 6, '#301820', 2); line([[26, 65], [27, 80]], '#301820', 2); line([[16, 66], [26, 70], [38, 64]], '#301820', 2); line([[20, 90], [27, 80], [34, 90]], '#301820', 2); line([[23, 57], [24, 58]], '#301820', 2); line([[29, 57], [30, 58]], '#301820', 2);
  const kid = (s, x, y, col, flip) => [...s].forEach((ch, i) => { g.save(); g.translate(x + i * 10 + 4, y + Math.sin(i * 2) * 2 + 4); g.rotate((r() - .5) * .4); if (flip === i) g.scale(-1, 1); g.drawImage(ink(ch, col), -5, -5, 10, 10); g.restore(); });
  kid('おじさん', 40, 52, '#301820', 2); kid('おしろ', 184, 14, '#8038b0', 1); kid('たいよう', 114, 50, '#e05010');
  return c;
})();

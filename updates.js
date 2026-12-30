// Every four plays the studio ships an update. Each one stays in until everything is rolled back.
const PATCHES = [
  { bg: 'sunset', notes: ['すべて もとに もどしました。', 'バックアップが 1つ ありました。'], memo: '元に戻りました。ただし、また始まります。' },
  { bg: 'crayon', notes: ['はいけいの たんとうが やめたので', '6さいの めいが かきました。'], memo: '背景は、うちの姪が描きました。私も出ています。' },
  { bg: 'crayon', hum: 1, notes: ['おんがくの けんりが きれました。', 'てんちょうが うたいます。'], memo: '歌っているのは私です。録音は1回だけでした。' },
  { bg: 'crayon', hum: 1, tree: 1, notes: ['おまたせ しました。', 'ついに 木が かんせいしました。'], memo: '木が完成しました。予算はこれで全部です。' },
  { bg: 'crayon', hum: 1, tree: 1, sub: 1, notes: ['ひめが たぼうの ため', 'こいしが だいやくを します。'], memo: '姫は、向かいの店のゲームに出ています。' },
  { bg: 'crayon', hum: 1, tree: 1, sub: 1, swap: 1, notes: ['ごようぼうに おこたえして', 'ひだりと みぎを いれかえました。'], memo: '苦情が多いので左右を直したら、苦情が増えました。' },
  { bg: 'crayon', hum: 1, tree: 1, sub: 1, swap: 1, moji: 1, notes: ['もじばけを なおしました。', ''], memo: '直す前は読めていました。' }
];
const patchOf = plays => { const n = Math.max(0, Math.floor((plays - 1) / 4)); return { id: n, no: (1 + Math.floor(n / PATCHES.length)) + '.0' + n % PATCHES.length, ...PATCHES[n % PATCHES.length] }; };

// ふっかつの じゅもん: 42 characters to save a ten-second game. The same 14 are written out three times, and all three must match.
const KANA = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだでどばびぶべぼ';
const Spell = (() => {
  const mix = (a, seed) => { let s = seed * 2654435761 % 2147483647 || 1; return a.map(v => { s = s * 16807 % 2147483647; return v ^ s % 64; }); };
  const sum = a => a.reduce((h, v, i) => (h * 31 + v * (i + 7) + 11) % 4096, 1988);
  const veil = (v, c, i) => (v + c * 17 + i * 5) % 64, lift = (v, c, i) => ((v - c * 17 - i * 5) % 64 + 128) % 64;
  return {
    write(save) {
      const bits = [...DEATHS.map(d => save.got[d.k] ? 1 : 0)], put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push(v >> i & 1); };
      put(Math.min(1023, save.plays), 10); put(save.lv.石, 4); put(save.lv.蝶, 4); put(save.lv.段, 4); put(save.all ? 1 : 0, 1); put(save.got.木 ? 1 : 0, 1); while (bits.length < 72) bits.push(0);
      const a = Array.from({ length: 12 }, (_, i) => parseInt(bits.slice(i * 6, i * 6 + 6).join(''), 2)), k = sum(a), full = [...mix(a, k + 1), k >> 6, k & 63];
      return [0, 1, 2].map(c => full.map((v, i) => KANA[veil(v, c, i)]).join('')).join('');
    },
    read(str) {
      const v = [...str].map(c => KANA.indexOf(c)); if (v.length !== 42 || v.includes(-1)) return null;
      const [p, q, r] = [0, 1, 2].map(c => v.slice(c * 14, c * 14 + 14).map((x, i) => lift(x, c, i))); if (p.join() !== q.join() || q.join() !== r.join()) return null;
      const k = p[12] * 64 + p[13], a = mix(p.slice(0, 12), k + 1); if (sum(a) !== k) return null;
      const bits = a.flatMap(x => [5, 4, 3, 2, 1, 0].map(i => x >> i & 1)), num = (o, n) => bits.slice(o, o + n).reduce((h, b) => h * 2 + b, 0);
      return { got: [...DEATHS.filter((d, i) => bits[i]).map(d => d.k), ...(bits[65] ? ['木'] : [])], plays: num(42, 10), lv: { 石: num(52, 4), 蝶: num(56, 4), 段: num(60, 4) }, all: num(64, 1) };
    }
  };
})();

// A tiny four-channel sound chip: two pulses, a triangle and noise, plus one funeral bell.
const snd = (() => {
  let ac, out, hiss, muted = false, song = [], rise = null;
  const waves = {};
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = n => 440 * 2 ** ((SEMI[n[0]] + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0) + (+n.slice(-1) + 1) * 12 - 69) / 12);

  function unlock() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { ac = new AC(); } catch (e) { return; }
      out = ac.createGain(); out.gain.value = muted ? 0 : .32;
      const lim = ac.createDynamicsCompressor(); out.connect(lim); lim.connect(ac.destination);
      hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = hiss.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { if (i % 4 === 0) v = Math.random() * 2 - 1; d[i] = v; }
      for (const [k, duty] of [['p50', .5], ['p25', .25], ['p12', .125]]) {
        const re = new Float32Array(40), im = new Float32Array(40);
        for (let n = 1; n < 40; n++) { re[n] = Math.sin(2 * Math.PI * n * duty) / (n * Math.PI); im[n] = (1 - Math.cos(2 * Math.PI * n * duty)) / (n * Math.PI); }
        waves[k] = ac.createPeriodicWave(re, im);
      }
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  }
  function tone(type, f, d, o = {}) {
    if (!ac) return;
    const t = ac.currentTime + (o.t || 0), os = ac.createOscillator(), g = ac.createGain(), v = o.v || .2;
    if (waves[type]) os.setPeriodicWave(waves[type]); else os.type = type;
    os.frequency.setValueAtTime(f, t);
    if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + d);
    g.gain.setValueAtTime(v, t);
    if (o.flat) { g.gain.setValueAtTime(v, t + d * .8); g.gain.linearRampToValueAtTime(0, t + d); } else g.gain.exponentialRampToValueAtTime(.001, t + d);
    os.connect(g); g.connect(o.into || out); os.start(t); os.stop(t + d + .02);
    if (o.song) song.push(os);
    return os;
  }
  function noise(d, o = {}) {
    if (!ac) return;
    const t = ac.currentTime + (o.t || 0), s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    s.buffer = hiss; s.loop = true; f.type = o.hp ? 'highpass' : 'lowpass'; f.frequency.value = o.hp || o.lp || 4000;
    g.gain.setValueAtTime(o.v || .3, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + d);
    if (o.song) song.push(s);
  }
  const seq = (type, s, beat, o = {}) => { let t = o.t || 0; s.trim().split(/\s+/).forEach(n => { const [p, l = 1] = n.split(':'); if (p !== '-') tone(type, hz(p), +l * beat * .95, { ...o, t }); t += l * beat; }); return t; };

  // The stage theme is exactly ten seconds long. The last three are the closing-time tune.
  function bgm() {
    stopBgm(); if (!ac) return;
    const e = .2, o = { song: 1, flat: 1 };
    let t = seq('p25', 'G4:2 C5:2 C5 D5 Eb5:2 D5 C5 G5:3 F5 Eb5:2 D5:2 F5:2 F5 G5 Ab5:2 G5 F5 Eb5 D5 C5 B4 C5:1 C#5:2', e, { ...o, v: .15 });
    seq('p12', 'Eb4:2 Eb4:2 G4:2 G4:2 Ab4:2 B4:3 Ab4:1 G4:2 G4:2 Ab4:2 Ab4:2 C5:2 Ab4:2 G4:2 F4:2 E4:3', e, { ...o, v: .07 });
    seq('triangle', 'C3 G3 C3 G3 C3 G3 C3 G3 Eb3 Bb3 Eb3 Bb3 G2 D3 G2 D3 F3 C4 F3 C4 F3 C4 G2 D3 G2 D3 G2 D3 G2 D3 G2 D3 C3 G2 C3', e, { ...o, v: .32 });
    for (let i = 0; i < 35; i++) noise(i % 4 === 2 ? .1 : .04, { t: i * e, v: i % 4 === 2 ? .16 : .06, hp: 5000, song: 1 });
    seq('p50', 'G4 C5:1.5 C5:.5 C5 E5 D5:1.5 C5:.5 D5 E5 C5:1.5 C5:.5 E5 G5 A5:2', e, { ...o, t, v: .13 });
    seq('triangle', '- C3:2 E3:2 G3:2 G2:2 C3:2 E3:2 F3:2', e, { ...o, t, v: .3 });
  }
  // Ver 1.03: the licence for the theme expired, so the manager sings it. One glottis, three formants, no lessons.
  function hum() {
    stopBgm(); if (!ac) return;
    const tune = 'G4:2 C5:2 C5 D5 Eb5:2 D5 C5 G5:3 F5 Eb5:2 D5:2 F5:2 F5 G5 Ab5:2 G5 F5 Eb5 D5 C5 B4 C5:1 C#5:2 G4 C5:1.5 C5:.5 C5 E5 D5:1.5 C5:.5 D5 E5 C5:1.5 C5:.5 E5 G5 A5:2'.split(' ');
    const o = ac.createOscillator(), g = ac.createGain(), vib = ac.createOscillator(), va = ac.createGain(); let t = ac.currentTime + .03;
    o.type = 'sawtooth'; vib.frequency.value = 5.6; va.gain.value = 5; vib.connect(va); va.connect(o.frequency); g.gain.setValueAtTime(0, t);
    tune.forEach((n, i) => {
      const [p, l = 1] = n.split(':'), d = l * .2, f = hz(p) / 2 * (1 + Math.sin(i * 7.3) * .022);
      o.frequency.setTargetAtTime(f, t, .035); g.gain.setTargetAtTime(.75, t, .02); g.gain.setTargetAtTime(.12, t + d * .78, .02);
      if (i % 2 === 0) noise(.05, { t: t - ac.currentTime, v: .22, lp: 900, song: 1 }); else noise(.04, { t: t - ac.currentTime, v: .1, hp: 4500, song: 1 });
      t += d;
    });
    [[720, 8, 1], [1150, 9, .6], [2600, 11, .22]].forEach(([f, q, v]) => { const b = ac.createBiquadFilter(), k = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; k.gain.value = v * 1.9; o.connect(b); b.connect(k); k.connect(g); });
    g.connect(out); o.start(); vib.start(); o.stop(t); vib.stop(t); song.push(o, vib);
  }
  function stopBgm() { song.forEach(s => { try { s.stop(); } catch (e) {} }); song = []; }

  const fx = {
    step: () => noise(.03, { v: .08, hp: 3000 }),
    start: () => { tone('p50', 988, .08, { v: .16, flat: 1 }); tone('p50', 1319, .3, { t: .08, v: .16 }); },
    move: () => tone('p50', 660, .05, { v: .12, flat: 1 }),
    zip: () => { tone('p12', 200, 1.1, { to: 2600, v: .1, flat: 1 }); noise(1.1, { v: .08, hp: 2000 }); },
    land: () => noise(.06, { v: .16, lp: 500 }),
    thud: () => { noise(.25, { v: .7, lp: 420 }); tone('triangle', 130, .25, { to: 40, v: .7 }); },
    clang: () => { noise(.35, { v: .5, hp: 1500 }); [213, 341, 507].forEach(f => tone('p12', f, .4, { v: .1 })); },
    boom: () => { noise(1.1, { v: .9, lp: 900 }); tone('triangle', 90, .9, { to: 25, v: .8 }); },
    trip: () => { tone('p25', 700, .16, { to: 180, v: .2 }); noise(.2, { t: .14, v: .5, lp: 500 }); },
    crack: () => { noise(.07, { v: .7, hp: 2500 }); tone('p12', 1800, .1, { to: 300, v: .25 }); },
    coin: () => { tone('p50', 1175, .07, { v: .16, flat: 1 }); tone('p50', 1568, .35, { t: .07, v: .16 }); },
    siren: () => { for (let i = 0; i < 4; i++) { tone('p50', 960, .18, { t: i * .36, v: .13, flat: 1 }); tone('p50', 770, .18, { t: i * .36 + .18, v: .13, flat: 1 }); } },
    paper: () => { for (let i = 0; i < 4; i++) noise(.05, { t: i * .07, v: .2, hp: 2600 }); },
    snow: () => noise(.7, { v: .3, hp: 900 }),
    click: () => { noise(.03, { v: .6, hp: 1200 }); tone('triangle', 140, .05, { v: .5 }); },
    off: () => { fx.click(); tone('sine', 9000, .5, { to: 200, v: .04 }); },
    stamp: () => { noise(.12, { v: .8, lp: 700 }); tone('triangle', 170, .12, { to: 60, v: .7 }); },
    flutter: () => { for (let i = 0; i < 5; i++) tone('p12', 1500 + i * 130, .03, { t: i * .04, v: .08 }); },
    kick: () => { noise(.1, { v: .5, lp: 1500 }); tone('p25', 300, .3, { to: 1900, v: .13 }); },
    spin: () => tone('p25', 420, .6, { to: 1500, v: .1 }),
    // vowel "aah" through three formant filters, the most expensive voice actor we could afford
    aah: () => {
      if (!ac) return;
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(95, t + .85);
      g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.55, t + .04); g.gain.linearRampToValueAtTime(0, t + .85);
      [[780, 9, 1], [1180, 10, .7], [2700, 12, .35]].forEach(([f, q, v]) => { const b = ac.createBiquadFilter(), k = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; k.gain.value = v * 2.2; o.connect(b); b.connect(k); k.connect(g); });
      g.connect(out); o.start(t); o.stop(t + .9);
    },
    // chiiin
    bell: () => [[1046, 3.2, .3], [2790, 1.7, .11], [5230, .7, .05], [1052, 3, .14]].forEach(([f, d, v]) => tone('sine', f, d, { v })),
    dirge: () => { seq('p25', 'C5 B4 Bb4 A4:2', .1, { v: .16, flat: 1 }); seq('triangle', 'C3 B2 Bb2 A2:2', .1, { v: .3 }); },
    fanfare: () => { seq('p25', 'G4 G4 G4 C5:3 E5 G5:5', .13, { v: .17, flat: 1 }); seq('p12', 'E4 E4 E4 G4:3 C5 E5:5', .13, { v: .1, flat: 1 }); seq('triangle', 'C3:3 E3:3 G3 C3:5', .13, { v: .34 }); },
    levelup: () => { seq('p25', 'C5 E5 G5 C5 E5 G5 C6:4', .07, { v: .15, flat: 1 }); seq('triangle', 'C3:3 G3:3 C4:4', .07, { v: .3 }); },
    deny: () => { tone('p50', 160, .12, { v: .2, flat: 1 }); tone('p50', 120, .22, { t: .13, v: .2, flat: 1 }); },
    curse: () => { seq('p12', 'C4 C#4 C4 C#4 C4 F#3:4', .11, { v: .2, flat: 1 }); tone('sawtooth', 70, 1.2, { to: 38, v: .25 }); },
    jingle: () => { seq('p50', 'G5 E5 G5 E5 C6:2 A5 G5 -:2 G5 E5 G5 E5 D5:2 E5 C5:3', .15, { v: .1, flat: 1, song: 1 }); seq('triangle', 'C3:2 G3:2 C3:2 G3:2 - G2:2 D3:2 G2:2 C3:3', .15, { v: .25, song: 1 }); },
    roll: () => noise(1.6, { v: .4, lp: 260 }),
    chime: () => seq('p50', 'E5 G5 E5 C5:3', .17, { v: .13, flat: 1 })
  };
  const play = k => { if (ac && fx[k]) fx[k](); };
  return {
    unlock, bgm, hum, stopBgm, play,
    rise(on) {
      if (rise) { try { rise.stop(); } catch (e) {} rise = null; }
      if (on && ac) rise = tone('p50', 260, 2.6, { to: 5200, v: .12, flat: 1 });
    },
    get muted() { return muted; },
    set muted(m) { muted = m; if (out) out.gain.value = m ? 0 : .32; }
  };
})();

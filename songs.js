// おとばこ ホームページの見本曲。
// おとばこplus の「サンプル」と同じ8曲を、録音ではなく、その場で音を計算して作る(ほかの曲は使っていない)。
// ページからは別スレッド(Worker)として動かすので、作っているあいだも画面は止まらない。
'use strict';
((root) => {
  const SR = 22050,
    MAJ = [0, 2, 4, 5, 7, 9, 11],
    MIN = [0, 2, 3, 5, 7, 8, 10],
    hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  /* 楽器。倍音ごとに「だんだん小さくなる波」を1回の足し算と2回の掛け算で作る(軽い) */
  const INST = {
    pf: {p: [1, 0.52, 0.3, 0.17, 0.1, 0.06, 0.03], d: 1.7},
    box: {p: [1, 0.05, 0.34, 0.02, 0.14, 0.01, 0.06], d: 2.3},
    bs: {p: [1, 0.62, 0.3, 0.14, 0.06], d: 2.6},
    pz: {p: [1, 0.5, 0.3, 0.12], d: 7},
  };
  const SUS = {
    st: {p: [1, 0.55, 0.36, 0.26, 0.17, 0.12, 0.08, 0.05], a: 0.14, r: 0.28, v: 0.005},
    ac: {p: [1, 0.85, 0.7, 0.4, 0.42, 0.2, 0.16, 0.1], a: 0.03, r: 0.07, v: 0.0025},
    br: {p: [1, 0.9, 0.75, 0.55, 0.36, 0.22, 0.13, 0.07], a: 0.04, r: 0.09, v: 0.001},
  };
  function tone(B, t, f, dur, amp, inst) {
    const i0 = Math.round(t * SR);
    if (i0 < 0) return;
    if (INST[inst]) {
      const {p, d} = INST[inst],
        nd = Math.round(dur * SR),
        N = Math.min(B.length - i0, nd + Math.round(0.35 * SR));
      p.forEach((a, k) => {
        const w = (2 * Math.PI * f * (k + 1) * (1 + 0.00035 * k * k)) / SR;
        if (w > 2.6 || !a) return;
        const dc = d * (1 + 0.45 * k) * Math.pow(f / 330, 0.55);
        let r = Math.exp(-dc / SR),
          y2 = 0,
          y1 = a * amp * Math.sin(w) * r,
          c1 = 2 * r * Math.cos(w),
          c2 = -r * r;
        for (let n = 1; n < N; n++) {
          if (n === nd) {
            r = Math.exp(-(dc + 14) / SR);
            c1 = 2 * r * Math.cos(w);
            c2 = -r * r;
          }
          B[i0 + n] += y1;
          const y = c1 * y1 + c2 * y2;
          y2 = y1;
          y1 = y;
        }
      });
      return;
    }
    const {p, a: A, r: R, v} = SUS[inst],
      N = Math.min(B.length - i0, Math.round((dur + R) * SR)),
      nd = dur * SR,
      T = new Float32Array(N);
    for (const det of [0.9975, 1.0028])
      p.forEach((a, k) => {
        const w = (2 * Math.PI * f * det * (k + 1)) / SR;
        if (w > 2.4) return;
        const c = 2 * Math.cos(w);
        let y2 = 0,
          y1 = a * amp * 0.5 * Math.sin(w);
        for (let n = 1; n < N; n++) {
          T[n] += y1;
          const y = c * y1 - y2;
          y2 = y1;
          y1 = y;
        }
      });
    for (let n = 0; n < N; n++) {
      const s = n / SR,
        e = Math.min(1, s / A) * (n > nd ? Math.max(0, 1 - (n - nd) / (R * SR)) : 1);
      B[i0 + n] += T[n] * e * e * (3 - 2 * e) * (1 + v * 40 * Math.sin(2 * Math.PI * 5.2 * s) * Math.min(1, s * 2));
    }
  }
  function room(B, wet) {
    // 小さなホールの響き
    const c = [0.0353, 0.0371, 0.0411, 0.0437].map((s) => ({b: new Float32Array(Math.round(s * SR)), i: 0, l: 0})),
      ap = [0.0051, 0.0126].map((s) => ({b: new Float32Array(Math.round(s * SR)), i: 0}));
    for (let n = 0; n < B.length; n++) {
      const x = B[n];
      let s = 0;
      for (const k of c) {
        const y = k.b[k.i];
        k.l += (y - k.l) * 0.55;
        k.b[k.i] = x + k.l * 0.8;
        if (++k.i === k.b.length) k.i = 0;
        s += y;
      }
      s *= 0.25;
      for (const k of ap) {
        const y = k.b[k.i],
          v = s + y * 0.5;
        k.b[k.i] = v;
        if (++k.i === k.b.length) k.i = 0;
        s = y - v * 0.5;
      }
      B[n] = x + s * wet;
    }
  }
  /* 作曲。短い形(モチーフ)を、和音の進行に合わせて動かしていく。モチーフ = [小節, 拍, 長さ, 和音の根音からの音の段] */
  const SONGS = [
    {
      t: '氷のワルツ',
      key: 62,
      sc: MAJ,
      bpm: 162,
      m: 3,
      lead: 'pf',
      A: [0, 5, 1, 4, 2, 5, 3, 4],
      B: [3, 4, 2, 5, 1, 4, 0, 0],
      form: 'ABABCA',
      a: [
        [0, 0, 2, 4],
        [0, 2, 1, 2],
        [1, 0, 1, 2],
        [1, 1, 1, 4],
        [1, 2, 1, 7],
      ],
      b: [
        [0, 0, 1, 2],
        [0, 1, 1, 4],
        [0, 2, 1, 5],
        [1, 0, 3, 4],
      ],
      bk: 'waltz',
    },
    {
      t: '赤いタンゴ',
      key: 57,
      sc: MIN,
      bpm: 118,
      m: 4,
      lead: 'ac',
      A: [0, 0, 3, 3, 4, 4, 0, 0],
      B: [5, 5, 3, 3, 4, 4, 0, 4],
      form: 'ABAA',
      a: [
        [0, 0, 0.5, 4],
        [0, 0.5, 0.5, 5],
        [0, 1, 1, 4],
        [0, 2, 0.5, 2],
        [0, 2.5, 0.5, 3],
        [0, 3, 1, 4],
        [1, 0, 1.5, 2],
        [1, 1.5, 0.5, 1],
        [1, 2, 1.5, 0],
      ],
      b: [
        [0, 0, 1.5, 7],
        [0, 1.5, 0.5, 6],
        [0, 2, 1, 5],
        [0, 3, 1, 4],
        [1, 0, 2, 2],
        [1, 2, 1, 3],
        [1, 3, 1, 4],
      ],
      bk: 'tango',
    },
    {
      t: '月明かりのノクターン',
      key: 61,
      sc: MAJ,
      bpm: 63,
      m: 4,
      lead: 'pf',
      A: [0, 5, 3, 4],
      B: [2, 5, 1, 4],
      form: 'ABCA',
      a: [
        [0, 0, 2, 4],
        [0, 2, 1, 7],
        [0, 3, 1, 5],
        [1, 0, 2.5, 4],
        [1, 2.5, 0.5, 3],
        [1, 3, 1, 2],
      ],
      b: [
        [0, 0, 1.5, 7],
        [0, 1.5, 0.5, 6],
        [0, 2, 2, 4],
        [1, 0, 1, 5],
        [1, 1, 1, 4],
        [1, 2, 2, 2],
      ],
      bk: 'noct',
    },
    {
      t: '風のマーチ',
      key: 65,
      sc: MAJ,
      bpm: 128,
      m: 4,
      lead: 'br',
      A: [0, 0, 3, 4, 0, 5, 1, 4],
      B: [3, 3, 0, 0, 1, 1, 4, 4],
      form: 'ABCA',
      a: [
        [0, 0, 0.75, 0],
        [0, 0.75, 0.25, 0],
        [0, 1, 1, 2],
        [0, 2, 1, 4],
        [0, 3, 1, 2],
        [1, 0, 1.5, 4],
        [1, 1.5, 0.5, 5],
        [1, 2, 1.5, 4],
      ],
      b: [
        [0, 0, 1, 4],
        [0, 1, 0.5, 5],
        [0, 1.5, 0.5, 4],
        [0, 2, 1, 2],
        [0, 3, 1, 4],
        [1, 0, 2, 7],
        [1, 2, 1.5, 4],
      ],
      bk: 'march',
    },
    {
      t: '雪のこもりうた',
      key: 67,
      sc: MAJ,
      bpm: 100,
      m: 3,
      lead: 'box',
      A: [0, 3, 0, 4, 0, 3, 4, 0],
      B: [5, 2, 3, 0, 1, 4, 0, 0],
      form: 'ABCA',
      a: [
        [0, 0, 1.5, 4],
        [0, 1.5, 0.5, 3],
        [0, 2, 1, 2],
        [1, 0, 2, 4],
        [1, 2, 1, 2],
      ],
      b: [
        [0, 0, 1, 7],
        [0, 1, 1, 5],
        [0, 2, 1, 4],
        [1, 0, 3, 2],
      ],
      bk: 'lull',
    },
    {
      t: '星空のボレロ',
      key: 60,
      sc: MIN,
      bpm: 80,
      m: 3,
      lead: 'st',
      A: [0, 0, 5, 5, 3, 3, 4, 4],
      B: [0, 6, 5, 4, 3, 5, 4, 0],
      form: 'ABB',
      a: [
        [0, 0, 1.5, 4],
        [0, 1.5, 0.5, 5],
        [0, 2, 1, 4],
        [1, 0, 1, 2],
        [1, 1, 0.5, 3],
        [1, 1.5, 0.5, 2],
        [1, 2, 1, 1],
      ],
      b: [
        [0, 0, 2, 7],
        [0, 2, 1, 5],
        [1, 0, 1.5, 4],
        [1, 1.5, 0.5, 5],
        [1, 2, 1, 4],
      ],
      bk: 'bolero',
    },
    {
      t: '春のスケルツォ',
      key: 67,
      sc: MAJ,
      bpm: 204,
      m: 3,
      lead: 'pz',
      A: [0, 0, 1, 1, 4, 4, 0, 4],
      B: [3, 3, 0, 0, 1, 1, 4, 4],
      form: 'ABACBDAA',
      a: [
        [0, 0, 0.5, 0],
        [0, 0.5, 0.5, 2],
        [0, 1, 0.5, 4],
        [0, 1.5, 0.5, 7],
        [0, 2, 1, 4],
        [1, 0, 1, 5],
        [1, 1, 1, 4],
        [1, 2, 1, 2],
      ],
      b: [
        [0, 0, 1, 7],
        [0, 1, 0.5, 6],
        [0, 1.5, 0.5, 5],
        [0, 2, 1, 4],
        [1, 0, 2, 2],
        [1, 2, 1, 4],
      ],
      bk: 'scher',
    },
    {
      t: 'さざ波',
      key: 64,
      sc: MIN,
      bpm: 84,
      m: 4,
      lead: 'st',
      A: [0, 5, 2, 6],
      B: [3, 0, 5, 4],
      form: 'ABABC',
      a: [
        [0, 0, 3, 4],
        [0, 3, 1, 2],
        [1, 0, 2, 4],
        [1, 2, 2, 3],
      ],
      b: [
        [0, 0, 2, 7],
        [0, 2, 2, 5],
        [1, 0, 4, 4],
      ],
      bk: 'wave',
    },
  ];
  const GAIN = {A: 0.56, B: 0.8, C: 1.08, D: 0.9};
  function compose(d) {
    const beat = 60 / d.bpm,
      bar = beat * d.m,
      secs = [...d.form],
      total = secs.reduce((n, s) => n + (s === 'A' ? d.A : d.B).length, 0),
      B = new Float32Array(Math.round((total * bar + bar + 2.6) * SR));
    const note = (deg, oct, ch) => {
      const i = ((deg % 7) + 7) % 7;
      let m = d.key + d.sc[i] + 12 * (Math.floor(deg / 7) + oct);
      if (d.sc === MIN && i === 6 && (ch === 4 || ch === 6)) m++;
      return hz(m);
    }; // 短調のVは、導音を半音上げる
    let b0 = 0;
    secs.forEach((s, si) => {
      const P = s === 'A' ? d.A : d.B,
        M = s === 'A' ? d.a : d.b,
        hi = s === 'C' ? 1 : 0,
        last = si === secs.length - 1,
        rise = d.bk === 'bolero' ? 0.36 + (0.8 * si) / (secs.length - 1) : GAIN[s] * (si === 0 ? 0.85 : 1) * (last ? 1.12 : 1);
      P.forEach((ch, k) => {
        const t0 = (b0 + k) * bar,
          g = rise * (0.76 + 0.34 * Math.sin((Math.PI * (k + 0.4)) / P.length)),
          root = ch > 4 ? ch - 7 : ch,
          T = (bt, deg, oct, len, a, i) => tone(B, t0 + bt * beat, note(root + deg, oct, ch), len * beat, a * g, i);
        for (const [mb, bt, ln, dg] of M)
          if (mb === k % 2 && !(last && k === P.length - 1 && bt > 0)) {
            T(bt, dg, hi, ln * 0.98, d.lead === 'st' ? 0.2 : d.lead === 'ac' || d.lead === 'br' ? 0.17 : 0.34, d.lead);
            if (hi && d.lead !== 'st') T(bt, dg, 0, ln * 0.95, 0.13, d.lead);
            if (last && d.lead === 'pf') T(bt, dg, 1, ln * 0.9, 0.12, 'pf');
          }
        if (d.bk === 'waltz' || d.bk === 'scher') {
          T(0, 0, -2, 1.6, 0.36, 'bs');
          for (const x of [1, 2]) for (const y of [2, 4, 7]) T(x, y, -1, 0.7, 0.1, d.bk === 'waltz' ? 'pf' : 'pz');
          if (s !== 'A') for (const y of [2, 4]) T(0, y, -1, d.m, 0.05, 'st');
        }
        if (d.bk === 'tango') {
          for (const [x, y] of [
            [0, 0],
            [1.5, 0],
            [2, 4],
            [3, 0],
          ])
            T(x, y, -2, 0.8, 0.36, 'bs');
          for (const x of [0, 1, 2, 3]) for (const y of [2, 4, 7]) T(x, y, -1, 0.28, 0.075, 'pz');
          if (s === 'B') for (const y of [0, 2]) T(0, y, 0, 3.6, 0.05, 'st');
        }
        if (d.bk === 'noct') {
          for (let x = 0; x < 12; x++) T(x / 3, [0, 4, 7, 9, 7, 4][x % 6], -2, 1.3, x % 6 ? 0.13 : 0.24, 'pf');
          if (hi || last) for (const y of [0, 2, 4]) T(0, y, -1, 3.8, 0.045, 'st');
        }
        if (d.bk === 'march') {
          for (const [x, y] of [
            [0, 0],
            [2, 4],
          ])
            T(x, y, -2, 0.9, 0.38, 'bs');
          for (const x of [1, 3, 3.5]) for (const y of [2, 4, 7]) T(x, y, -1, 0.3, 0.1, 'pz');
          if (s !== 'A') for (const y of [0, 2, 4]) T(0, y, -1, 3.7, 0.05, 'st');
        }
        if (d.bk === 'lull') {
          for (let x = 0; x < 6; x++) T(x / 2, [0, 4, 7, 9, 7, 4][x], -1, 1.4, 0.13, 'box');
          for (const y of [0, 4]) T(0, y, -2, 2.9, 0.05, 'st');
        }
        if (d.bk === 'bolero') {
          for (const x of [0, 0.5, 0.667, 0.833, 1, 1.5, 1.667, 1.833, 2, 2.5]) T(x, 0, -1, 0.2, 0.12, 'pz');
          T(0, 0, -2, 1, 0.4, 'bs');
          T(2, 4, -2, 0.8, 0.26, 'bs');
          for (const y of [2, 4]) T(0, y, -1, 2.9, 0.05 + 0.03 * si, 'st');
          if (si) for (const [mb, bt, ln, dg] of M) if (mb === k % 2) T(bt, dg, -1, ln, 0.09 * si, 'br');
        }
        if (d.bk === 'wave') {
          for (let x = 0; x < 16; x++) T(x / 4, [0, 4, 7, 9, 11, 9, 7, 4][x % 8], -1, 1.1, 0.12 + (x % 8 ? 0 : 0.06), 'pf');
          T(0, 0, -2, 3.8, 0.3, 'bs');
        }
      });
      b0 += P.length;
    });
    const te = b0 * bar;
    for (const [y, o, i, a] of [
      [0, -2, 'bs', 0.4],
      [0, -1, 'pf', 0.3],
      [2, 0, 'pf', 0.26],
      [4, 0, 'pf', 0.24],
      [7, 0, 'pf', 0.26],
      [0, -1, 'st', 0.06],
      [4, 0, 'st', 0.05],
    ])
      tone(B, te, note(y, o, 0), bar * 0.9 + 0.8, a * 0.46, i);
    room(B, 0.34);
    let pk = 0;
    for (let i = 0; i < B.length; i++) {
      B[i] = Math.tanh(B[i] * 0.62);
      const v = Math.abs(B[i]);
      if (v > pk) pk = v;
    }
    const k = 0.88 / (pk || 1),
      n = B.length,
      f = Math.round(1.4 * SR);
    for (let i = 0; i < n; i++) B[i] *= k * (i > n - f ? (n - i) / f : 1);
    return B;
  }
  // 16bit・モノラルの WAV にする
  function wav(B) {
    const n = B.length,
      b = new ArrayBuffer(44 + n * 2),
      v = new DataView(b),
      w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF');
    v.setUint32(4, 36 + n * 2, true);
    w(8, 'WAVEfmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, SR, true);
    v.setUint32(28, SR * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    w(36, 'data');
    v.setUint32(40, n * 2, true);
    const o = new Int16Array(b, 44);
    for (let i = 0; i < n; i++) o[i] = Math.max(-1, Math.min(1, B[i])) * 32767;
    return b;
  }
  root.makeSong = (i) => wav(compose(SONGS[i]));
  if (typeof WorkerGlobalScope !== 'undefined' && root instanceof WorkerGlobalScope)
    root.onmessage = (e) => {
      const buf = root.makeSong(e.data);
      root.postMessage({i: e.data, buf}, [buf]);
    };
})(self);

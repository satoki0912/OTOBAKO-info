// おとばこ ホームページの動き。
// 曲かけ・順番・部分練習・音質は、アプリと同じ決まりで動く見本。どこか1つが動かなくても、ほかは止まらないように分けてある
'use strict';
const $ = (id) => document.getElementById(id),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
const ic = (n, c = '') => `<svg class="i ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`,
  pg = (p) => `<span class="pg ${p}">${p}</span>`;
const cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
  pad2 = (n) => String(n).padStart(2, '0');
const fmt = (s) => {
    s = Math.max(0, Math.floor(s + 0.05));
    return Math.floor(s / 60) + ':' + pad2(s % 60);
  },
  fmtR = (s) => fmt(Math.round(s)),
  clock = (ms) => {
    const d = new Date(ms);
    return d.getHours() + ':' + pad2(d.getMinutes());
  };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
  part = (name, f) => {
    try {
      f();
    } catch (e) {
      console.error('おとばこ:' + name, e);
    }
  };
const fillR = (r) => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min)) * 100 + '%');
const on1 = (box, f) =>
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && box.contains(b)) f(b, e);
  });
const pick1 = (box, b, attr = 'aria-pressed') =>
  $$('button', box).forEach((x) => {
    const y = x === b;
    x.classList.toggle('on', y);
    x.setAttribute(attr, y);
  });
// 見えているあいだだけ f を毎コマ呼ぶ
function whileSeen(el, f) {
  let id = 0,
    seen = false;
  const go = (t) => {
      id = 0;
      if (!seen || document.hidden) return;
      f(t);
      id = requestAnimationFrame(go);
    },
    wake = () => {
      if (seen && !id && !document.hidden) id = requestAnimationFrame(go);
    };
  new IntersectionObserver(
    (e) => {
      seen = e.at(-1).isIntersecting;
      wake();
    },
    {rootMargin: '60px'},
  ).observe(el);
  document.addEventListener('visibilitychange', wake);
}
// 見えているかを覚えておき、また見えたときに1回だけ描き直す
const eye = (el, f) => {
  const o = {on: true};
  new IntersectionObserver(
    (e) => {
      o.on = e.at(-1).isIntersecting;
      if (o.on) f();
    },
    {rootMargin: '80px'},
  ).observe(el);
  return o;
};
const once = (el, f, th = 0.35) => {
  const o = new IntersectionObserver(
    (e) => {
      if (e.some((x) => x.isIntersecting)) {
        o.disconnect();
        f();
      }
    },
    {threshold: th},
  );
  o.observe(el);
};
let tsT = 0;
function toast(msg, act) {
  // 画面の下に出る、ひとことのお知らせ
  let t = $('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.setAttribute('role', 'status');
    document.body.append(t);
  }
  t.innerHTML = `<span>${esc(msg)}</span>${act ? `<button>${esc(act.label)}</button>` : ''}`;
  if (act)
    t.querySelector('button').onclick = () => {
      t.classList.remove('on');
      act.run();
    };
  requestAnimationFrame(() => t.classList.add('on'));
  clearTimeout(tsT);
  tsT = setTimeout(() => t.classList.remove('on'), act ? 5200 : 3200);
}

/* ========== 見本 ========== */
const SONG = [
  [
    '氷のワルツ',
    57.044,
    'C=C=LKJFNEAHOPKHBQGHHSONIFF@H@FCA=Y][T[RFAihn_VeYTEiig[a^JDN]dZUYNG?IC@HMRQKFUEMLVQNMXRINKZUOIKH?NKIHETY]TH[KDAina_eWYF[ii[VaSID]d_ZYTKB<jtdgn]QH~qly~m]O~yoq{fWLqpxn]nXPCPHCOYVYRW_IVS][RWbWLVac^WQTLUVQK<9YQ?84/..*((((((',
  ],
  [
    '赤いタンゴ',
    69.719,
    'C?COG@LDJTKJFF@I[MBTFPZHPIJ?[_OGNCKZPPHHFVMLDH;GOFEVOYnXVZYMmgXVeY_vaZnaZsllZeZfb`h[^{p]caZdt]]]RTnWSQHAOULDQDP[OMLLNcXSR[IUbWVOKLgZUUQGWbVKMMM]KRMI:VMKGKFKZPGVMS`UTPPGRiWJ`P[gR]STFimZPZKUgV[QQObXVMQADTGD]SG>70//.+(((((',
  ],
  [
    '月明かりのノクターン',
    67.362,
    'A=8846E?8F:8JD<;;9<=JNI=ELD<543K?:GA7DA<844:8GHA8XOFA@TJRGDB><_LF`TEc[HKGDhdSKDZ]WNLGCB[NHVCC_JBC<<p[LEFhq^QOOGiwYRy]MweW]QPr_STuznURLLrjZbfOEqVRODAZJB>7:ROCUJ?XWICA<=AYU]JB]OA=;;XHAVNDQMF>9:?>>A@87bH>90/////-,-0,((((((',
  ],
  [
    '風のマーチ',
    64.475,
    ';B6C?<C@9CB@A?>FGC?IJ=JHDACKLEFGDE8HF;>ACFA?AB>CB>=NPEVRLWZQTTMNXXJ`XP[`T]ZXW`Y^dSO]]O]TOS]SaUL^[MBTSMml_mkalxripk_tufysoz~puytj~~itkz|qksqg{kxyhnug]gqnABJKFDKKG?KJGIFCOPHRSMTRLLIVAVOLPKNRJOCGK@NIAHJ@@;9]TF:1//./-)(((((',
  ],
  [
    '雪のこもりうた',
    62,
    'A63BB<G<75F@HH9IIIBQ>59L?KE8KKHGK>87I:H;4IM?CC54@@=OESDTG]Z==@=YUA]JaH^QA@AGe__Zg^EcC>DA?]SZN_X[[E::<@gQiMiQvkGCIGksNwUyUz`KIJQ~kzzWW}SGMIGy`vbvtjuSCBBHPB7JJGPJ=9OL=RB;SSJ]R:>VMUV?<VVLVD=<TGQN9SXN>L<888;z^R?65530-((((((',
  ],
  [
    '星空のボレロ',
    58.85,
    '87331756<:954277?>:;16<88?;:84<;4?:;935>:4A;865<:6=9:63386::8512723KKDFCFJLYTRQINSGLUVPIL^WM[V`YKJQP_YSTMJORT[SWISVVKYRRNIJLKORPKNFNMMci]]Z`ef`valhpp`dqnqehm~ltvtggnjnyuspkjmkvwsqwnukgpooicienlijcnS]VWVF?81.-...-*((((((',
  ],
  [
    '春のスケルツォ',
    59.953,
    'AJAKNDGPGQNLIENIPMJEOFGFDYSOTYB]ekea[[h^``fL^a^^TDVGOK@QTIMWLWTRNUMQVTPJVKMKHpbcriJmqygspw~lWoyompMeYPTXYB]ek[aX[h^`fZ^Ra_^TCV]UY_Zblhrag^`ncfl]dgaedYG[HOFQTJLSWLWTRNTMVTPIVRKMKHITIUYMP]PN]YWRYS[XTMZVOQ>:_NC7111)(((((',
  ],
  [
    'さざ波',
    62.6,
    '?@><=:<9:8MHAF=@D<>;QGGF=CCA<>OK@==>?<>8ZUNKEHNKII^XTPQMJPNQb_TRJR]VSOb^MMDGKMALKFA@@=<?=:QSLKEBIFA>WLLKABHE?@UPGAABCBC?V[SKEEOEKI^XTQQLMPNQb_TTMR]^SOb^LMHEKMHLdoe_Y]`]XVwsnej]`]cd|yabbqpga{rdaZYXc^Zc`I?5000..-,.-((((((',
  ],
].map(([t, d, w]) => ({t, d, w: [...w].map((c) => (c.charCodeAt(0) - 40) / 99)}));
const COLS = ['#0d8f9c', '#dd4f95', '#2c9a57', '#8b55cf', '#e07a1f', '#5a6e86', '#94663b', '#7c9400'];
// n=名前 cb=クラブ fp・sp=曲 f・s=30日で滑った回数
const SK = [
  {n: 'さくら', cb: 'あおばSC', fp: 0, sp: 2, f: 7, s: 5, note: '入りはゆっくり。右肩を下げない'},
  {n: 'ゆい', cb: 'みなとSC', fp: 1, sp: 5, f: 10, s: 5},
  {n: 'はると', cb: 'みなとSC', fp: 2, sp: 0, f: 6, s: 7},
  {n: 'りこ', cb: 'あおばSC', fp: 3, sp: null, f: 11, s: 0},
  {n: 'そうた', cb: 'みなとSC', fp: 4, sp: 6, f: 8, s: 6},
  {n: 'ひまり', cb: 'みなとSC', fp: 5, sp: 1, f: 5, s: 5},
  {n: 'あおい', cb: 'あおばSC', fp: 6, sp: 4, f: 8, s: 7},
  {n: 'めい', cb: 'みなとSC', fp: 7, sp: null, f: 13, s: 0},
].map((s, i) => ({...s, i, c: COLS[i]}));
const av = (s, t) => `<i class="av" style="--c:${s.c}" aria-hidden="true">${t ?? s.n[0]}</i>`,
  songOf = (s, p) => (p === 'SP' && s.sp != null ? s.sp : s.fp),
  pgOf = (s, p) => (p === 'SP' && s.sp != null ? 'SP' : 'FP'),
  JA = new Intl.Collator('ja');
const CUE = [
  {t: 17.8, n: 'ステップ'},
  {t: 32.6, n: '後半'},
]; // さくらの「氷のワルツ」のしるし

/* ========== 曲を流すところ ==========
   曲は songs.js が別スレッドで作る。鳴らすのは <audio> 1つで、そのあとに OTOBAKO sound の処理をつなぐ(アプリと同じつなぎ方) */
const P = (() => {
  const au = new Audio();
  au.preload = 'auto';
  au.setAttribute('playsinline', '');
  const S = {
    order: SK.map((s) => s.i),
    pg: 'FP',
    round: 1,
    i: -1,
    st: 'idle',
    one: null,
    at: 0,
    tempo: 1,
    loop: null,
    vol: 0.8,
    md: 'pure',
    lv: 'mid',
    hold: false,
  };
  let ac = null,
    gF = null,
    gV = null,
    an = null,
    dry = null,
    wet = null,
    os = null,
    seq = 0,
    gapT = 0,
    armed = false,
    wk = null;
  const subs = [],
    ticks = [],
    got = new Map(),
    wait = new Map(),
    flip = (p) => (p === 'FP' ? 'SP' : 'FP');
  const emit = () => subs.forEach((f) => part('表示', () => f(S)));
  /* 曲づくり */
  const done = (i, buf) => {
    const u = URL.createObjectURL(new Blob([buf], {type: 'audio/wav'}));
    got.set(i, u);
    for (const [k, v] of got) {
      if (got.size <= 4) break;
      if (k !== i && v !== au.src) {
        got.delete(k);
        URL.revokeObjectURL(v);
      }
    }
    wait.get(i)?.r(u);
    wait.delete(i);
  };
  const local = (i) => {
    const f = () => setTimeout(() => done(i, self.makeSong(i)), 30);
    if (self.makeSong) return f();
    const s = document.createElement('script');
    s.src = 'songs.js';
    s.onload = f;
    document.head.append(s);
  }; // 別スレッドが使えないとき
  function song(i) {
    if (got.has(i)) return Promise.resolve(got.get(i));
    if (wait.has(i)) return wait.get(i).p;
    const o = {};
    o.p = new Promise((r) => {
      o.r = r;
    });
    wait.set(i, o);
    if (wk === null)
      try {
        wk = new Worker('songs.js');
        wk.onmessage = (e) => done(e.data.i, e.data.buf);
        wk.onerror = (e) => {
          e.preventDefault?.();
          wk = false;
          for (const k of wait.keys()) local(k);
        };
      } catch {
        wk = false;
      }
    wk ? wk.postMessage(i) : local(i);
    return o.p;
  }
  /* 音の道。押された瞬間に用意する(スマホは、押さないと音を出せない)。曲ができていればその曲を、まだなら短い無音を、押された中で流し始めておく */
  function arm(url) {
    if (!ac)
      try {
        try {
          if (navigator.audioSession) navigator.audioSession.type = 'playback';
        } catch {}
        ac = new (self.AudioContext || self.webkitAudioContext)();
        const src = ac.createMediaElementSource(au);
        gF = ac.createGain();
        gV = ac.createGain();
        dry = ac.createGain();
        wet = ac.createGain();
        an = ac.createAnalyser();
        an.fftSize = 8192;
        an.smoothingTimeConstant = 0;
        gV.gain.value = S.vol;
        wet.gain.value = 0;
        src.connect(gF);
        gF.connect(dry);
        dry.connect(an);
        wet.connect(an);
        an.connect(gV);
        gV.connect(ac.destination);
        buildOS(ac, S.md, S.lv)
          .then((o) => {
            os = o;
            gF.connect(o.inp);
            o.out.connect(wet);
            sound();
          })
          .catch(() => {});
      } catch {
        ac = null;
      }
    ac?.resume?.().catch(() => {});
    if (!armed) {
      armed = true;
      if (!url) {
        const b = new ArrayBuffer(44 + 800),
          v = new DataView(b);
        [
          [0, 'RIFF'],
          [8, 'WAVEfmt '],
          [36, 'data'],
        ].forEach(([o, s]) => [...s].forEach((c, k) => v.setUint8(o + k, c.charCodeAt(0))));
        v.setUint32(4, 836, true);
        v.setUint32(16, 16, true);
        v.setUint16(20, 1, true);
        v.setUint16(22, 1, true);
        v.setUint32(24, 8000, true);
        v.setUint32(28, 16000, true);
        v.setUint16(32, 2, true);
        v.setUint16(34, 16, true);
        v.setUint32(40, 800, true);
        url = URL.createObjectURL(new Blob([b], {type: 'audio/wav'}));
      }
      if (gF) gF.gain.value = 0;
      au.src = url;
      au.play().catch(() => {});
    }
  }
  function sound() {
    if (!os) return;
    const t = ac.currentTime;
    os.set(S.hold ? 'flat' : S.md, S.hold ? 'mid' : S.lv);
    dry.gain.setTargetAtTime(0, t, 0.015);
    wet.gain.setTargetAtTime(1, t, 0.015);
  }
  const fade = (v, s) => {
    if (!gF) return Promise.resolve();
    const t = ac.currentTime;
    gF.gain.cancelScheduledValues(t);
    gF.gain.setValueAtTime(gF.gain.value, t);
    gF.gain.linearRampToValueAtTime(v, t + s);
    return new Promise((r) => setTimeout(r, s * 1000));
  };
  const rate = () => {
    au.preservesPitch = au.webkitPreservesPitch = true;
    au.playbackRate = S.tempo;
  };
  /* いまの人と、つぎの人 */
  const who = (k, p) => {
    const s = SK[S.order[k]];
    if (!s) return null;
    return {k, s, pg: pgOf(s, p), song: songOf(s, p)};
  };
  const cur = () => (S.i < 0 ? null : who(S.i, S.one || S.pg)),
    after = (n = 1) => {
      let k = S.i + n,
        p = S.pg;
      while (k >= S.order.length) {
        k -= S.order.length;
        p = flip(p);
      }
      return who(k, p);
    };
  const t = () => (S.st === 'load' || S.st === 'gap' ? S.at : au.currentTime || 0),
    dur = () => SONG[cur()?.song ?? 0].d;
  const meta = () =>
      au.readyState
        ? Promise.resolve()
        : new Promise((r) => {
            for (const n of ['loadedmetadata', 'error']) au.addEventListener(n, r, {once: true});
            setTimeout(r, 1500);
          }),
    jump = (x) => {
      if (Math.abs(au.currentTime - x) > 0.05) au.currentTime = x;
    }; // 読み込みの途中で、いらない移動をしない
  async function start(again) {
    const my = seq;
    rate();
    fade(0, 0.001);
    try {
      await au.play();
      if (my !== seq) return;
      fade(1, 0.05);
      S.st = 'play';
    } catch (e) {
      if (my !== seq) return;
      if (!again && e.name !== 'NotAllowedError') {
        au.load();
        await meta();
        if (my !== seq) return;
        jump(S.at);
        return start(true);
      }
      S.st = 'pause';
    } // 読み込みに失敗したときは、1回だけ読み直す
    emit();
    loopTick();
  }
  async function go(k, {one = null, at = 0, on = true, loop = null} = {}) {
    const my = ++seq;
    clearTimeout(gapT);
    if (on) arm(got.get(who(k, one || S.pg)?.song));
    const was = !au.paused && S.st === 'play';
    if (S.i !== k) S.tempo = 1;
    S.i = k;
    S.one = one;
    S.loop = loop;
    S.at = at;
    S.st = on ? 'load' : 'pause';
    emit();
    const c = cur();
    if (was) await fade(0, 0.14);
    if (my !== seq) return;
    const u = await song(c.song);
    if (my !== seq) return;
    if (au.src !== u) au.src = u;
    await meta();
    if (my !== seq) return;
    jump(at);
    if (on) await start();
    else {
      au.pause();
      emit();
    }
    if (my === seq) song(after().song);
  }
  let rafOn = false;
  function loopTick() {
    if (rafOn) return;
    rafOn = true;
    const f = () => {
      if (S.st !== 'play') {
        rafOn = false;
        return;
      }
      if (S.loop && au.currentTime >= S.loop.b) au.currentTime = S.loop.a;
      ticks.forEach((g) => g());
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }
  au.addEventListener('timeupdate', () => {
    if (S.st === 'play' && S.loop && au.currentTime >= S.loop.b) au.currentTime = S.loop.a;
  });
  au.addEventListener('ended', () => {
    if (S.st !== 'play') return;
    if (S.loop) {
      au.currentTime = S.loop.a;
      au.play().catch(() => {});
      return;
    }
    S.st = 'gap';
    S.at = dur();
    emit();
    gapT = setTimeout(next, 1000);
  });
  au.addEventListener('pause', () => {
    if (S.st === 'play' && !au.ended) {
      S.st = 'pause';
      emit();
    }
  });
  function next() {
    if (S.i < 0) return go(0);
    let k = S.i + 1;
    if (k >= S.order.length) {
      k = 0;
      S.pg = flip(S.pg);
      S.round++;
    }
    go(k);
  }
  const pause = () => {
      fade(0, 0.08);
      const my = seq;
      S.st = 'pause';
      emit();
      setTimeout(() => {
        if (my === seq && S.st === 'pause') au.pause();
      }, 90);
    },
    resume = () => {
      arm();
      if (S.i < 0) return go(0);
      S.st = 'load';
      S.at = au.currentTime;
      start();
    };
  const api = {
    S,
    SONG,
    song,
    cur,
    after,
    t,
    dur,
    go,
    next,
    pause,
    resume,
    get an() {
      return an;
    },
    get ac() {
      return ac;
    },
    get live() {
      return !!ac && S.st === 'play';
    },
    on(f) {
      subs.push(f);
      f(S);
    },
    tick(f) {
      ticks.push(f);
    },
    toggle() {
      S.st === 'play' || S.st === 'load' ? pause() : S.st === 'gap' ? next() : resume();
    },
    prev() {
      go(Math.max(0, S.i - 1));
    },
    again() {
      S.loop = null;
      seek(0);
      if (S.st !== 'play') resume();
    },
    stop() {
      ++seq;
      clearTimeout(gapT);
      fade(0, 0.15);
      setTimeout(() => {
        if (S.i < 0) au.pause();
      }, 170);
      S.i = -1;
      S.st = 'idle';
      S.loop = null;
      S.tempo = 1;
      S.one = null;
      emit();
    },
    seek,
    swap(p) {
      go(S.i, {one: p, on: S.st === 'play' || S.st === 'load'});
    },
    vol(v) {
      S.vol = v;
      if (gV) gV.gain.setTargetAtTime(v, ac.currentTime, 0.02);
      else au.volume = v;
    },
    tempo(v) {
      S.tempo = v;
      rate();
      emit();
    },
    loop(l) {
      S.loop = l;
      emit();
    },
    mode(m, l) {
      S.md = m;
      S.lv = l;
      sound();
      emit();
    },
    hold(v) {
      S.hold = v;
      sound();
    },
    order(a, p) {
      S.order = a.slice();
      S.pg = p || 'FP';
      S.round = 1;
    },
    // その人の曲を、その場所から。順番にいなければ先頭に入れる
    who(s, p, at = 0, loop = null) {
      let k = S.order.indexOf(s);
      if (k < 0) {
        S.order.unshift(s);
        k = 0;
      }
      const c = cur();
      if (c && c.k === k && c.pg === p && au.src === got.get(c.song)) {
        S.loop = loop;
        seek(at);
        if (S.st !== 'play') resume();
        else emit();
        return;
      }
      go(k, {one: p, at, loop});
    },
  };
  function seek(x) {
    const v = cl(x, 0, dur() - 0.15);
    S.at = v;
    if (S.st !== 'load') au.currentTime = v;
    ticks.forEach((g) => g());
  }
  if ('mediaSession' in navigator)
    part('メディア', () => {
      subs.push(() => {
        const c = cur();
        if (c && self.MediaMetadata)
          navigator.mediaSession.metadata = new MediaMetadata({title: SONG[c.song].t, artist: c.s.n + ' ' + c.pg, album: 'おとばこ'});
      });
      for (const [a, f] of [
        ['play', () => api.toggle()],
        ['pause', () => pause()],
        ['nexttrack', () => next()],
        ['previoustrack', () => api.prev()],
      ])
        navigator.mediaSession.setActionHandler(a, f);
    });
  return api;
})();

// 残り時間。はじめは曲の長さと同じ数字から始まり、速さを変えているときは、その速さでの残り
const restOf = () => Math.max(0, Math.ceil(((1 - (P.cur() ? cl(P.t() / P.dur()) : 0)) * Math.round(P.dur())) / P.S.tempo - 0.05));

/* ========== リンクと軌跡 ========== */
// 曲の大きさの移り変わりから作る、氷の上の1本の線。大きい音のところほど、輪が外へふくらむ
const FIG = [
  [1, 2, 0.55, 0.2],
  [3, 2, 0.7, 0.45],
  [2, 3, 0.5, 0.9],
  [1, 3, 0.6, 0.5],
  [3, 4, 0.4, 0.7],
  [2, 1, 1, 0.35],
  [4, 3, 0.5, 0.5],
  [2, 3, 1.1, 0.2],
];
function traceOf(song, W, H, n, pad) {
  const [a, b, p1, p2] = FIG[song],
    raw = SONG[song].w,
    m = raw.length,
    r = Math.max(2, Math.round(m / 20)),
    env = raw.map((_, i) => {
      let s = 0,
        c = 0;
      for (let j = -r; j <= r; j++) {
        const g = Math.exp(-(j * j) / (r * r * 0.5));
        s += raw[cl(i + j, 0, m - 1)] * g;
        c += g;
      }
      return s / c;
    });
  const lo = Math.min(...env),
    hi = Math.max(...env),
    e = (u) => {
      const x = u * (m - 1),
        i = Math.min(m - 2, x | 0),
        f = x - i;
      return (env[i] * (1 - f) + env[i + 1] * f - lo) / (hi - lo);
    },
    X = new Float32Array(n + 1),
    Y = new Float32Array(n + 1),
    L = new Float32Array(n + 1),
    rx = W / 2 - pad,
    ry = H / 2 - pad;
  let d = '';
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      k = e(u),
      q = Math.PI * 2 * u;
    X[i] = W / 2 + rx * (0.62 + 0.38 * k) * Math.sin(a * q + p1);
    Y[i] = H / 2 + ry * (0.38 + 0.62 * k) * Math.sin(b * q + p2);
    L[i] = i ? L[i - 1] + Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]) : 0;
    d += (i ? 'L' : 'M') + X[i].toFixed(1) + ' ' + Y[i].toFixed(1);
  }
  return {
    L,
    d,
    n,
    at(u) {
      const x = cl(u) * n,
        i = Math.min(n - 1, x | 0),
        f = x - i;
      return [X[i] + (X[i + 1] - X[i]) * f, Y[i] + (Y[i + 1] - Y[i]) * f, L[i] + (L[i + 1] - L[i]) * f];
    },
  };
}
const rinkPath = (w, h, p, R) => {
  const r = w - p,
    b = h - p;
  return `M${w / 2} ${p}H${r - R}a${R} ${R} 0 0 1 ${R} ${R}V${b - R}a${R} ${R} 0 0 1 ${-R} ${R}H${p + R}a${R} ${R} 0 0 1 ${-R} ${-R}V${p + R}a${R} ${R} 0 0 1 ${R} ${-R}Z`;
};
// 枠はフェンス。曲が進むと線がのびて、1周すると終わる。氷の上には、その曲の軌跡が描かれる
function Rink(box, max = 150, idle) {
  const sv = box.querySelector('.boards'),
    et = sv.querySelector('.etch'),
    bT = sv.querySelector('.bdT'),
    bP = sv.querySelector('.bdP');
  let W = 0,
    H = 0,
    T = null,
    key = '',
    want = null,
    u0 = 0;
  const size = () => {
    W = box.clientWidth;
    H = box.clientHeight;
    if (!W) return;
    const R = Math.min(H * 0.32, W * 0.3, max),
      d = rinkPath(W, H, 5, R);
    sv.setAttribute('viewBox', `0 0 ${W} ${H}`);
    for (const p of [bT, bP]) {
      p.setAttribute('d', d);
      p.setAttribute('pathLength', 1000);
    }
    box.style.setProperty('--rr', R + 5 + 'px');
    key = '';
    draw();
  };
  const draw = () => {
    if (!W || !et) return;
    const k = want ? want.song + want.c : 'idle';
    if (k !== key) {
      key = k;
      const t = traceOf(want ? want.song : (idle ?? 0), W, H, want ? 1000 : 500, Math.max(26, Math.min(W, H) * 0.1));
      if (want) {
        et.innerHTML = `<path class="ta" d="${t.d}"/><path class="tb" d="${t.d}"/><g class="th"><circle r="9"/><circle r="4"/></g>`;
        et.style.setProperty('--c', want.c);
        T = {t, a: et.children[0], b: et.children[1], h: et.children[2]};
      } else {
        et.innerHTML = idle == null ? '' : `<path class="t0" pathLength="1" d="${t.d}"/>`;
        T = null;
      }
    }
    prog(u0);
  };
  const prog = (u) => {
    u0 = u;
    bP.style.strokeDasharray = `${u * 1000} 1000`;
    bP.style.opacity = u > 0.001 ? 1 : 0;
    if (!T) return;
    const [x, y, l] = T.t.at(u),
      z = Math.min(l, Math.max(90, T.t.L[T.t.n] * 0.035));
    T.a.style.strokeDasharray = `${l.toFixed(1)} 1e6`;
    T.b.style.strokeDasharray = `0 ${(l - z).toFixed(1)} ${z.toFixed(1)} 1e6`;
    T.h.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  };
  new ResizeObserver(size).observe(box);
  size();
  return {
    show(song, c, p) {
      want = song == null ? null : {song, c};
      box.dataset.pg = p || '';
      draw();
    },
    prog,
  };
}
// 曲の波形
function paintWave(cv, v, {style = 'bar', at = 0, ink, k = 1, step = 4} = {}) {
  const W = cv.clientWidth,
    H = cv.clientHeight,
    dpr = Math.min(2, devicePixelRatio || 1);
  if (!W) return;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
  }
  const g = cv.getContext('2d'),
    c = (ink || getComputedStyle(cv).color)
      .match(/[\d.]+/g)
      .slice(0, 3)
      .join(),
    m = H / 2,
    L = v.length,
    X = at * W,
    col = [`rgba(${c},1)`, `rgba(${c},.34)`];
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, H);
  const lv = (i, n) => {
    const p = Math.floor((i / n) * L),
      q = Math.max(p + 1, Math.floor(((i + 1) / n) * L));
    let x = 0;
    for (let j = p; j < q && j < L; j++) x = Math.max(x, v[j]);
    return x * k;
  };
  if (style === 'line') {
    for (const [a, b, q] of [
      [0, W, 1],
      [0, X, 0],
    ]) {
      g.strokeStyle = col[q];
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(a + 3, m);
      g.lineTo(Math.max(a + 3, b - 3), m);
      g.stroke();
    }
    g.fillStyle = col[0];
    g.beginPath();
    g.arc(X, m, 9, 0, 7);
    g.fill();
    return;
  }
  if (style === 'soft') {
    const n = Math.max(8, Math.floor(W / 7)),
      h = Array.from({length: n + 1}, (_, i) => lv(Math.min(i, n - 1), n)),
      s = h.map((x, i) => (h[Math.max(0, i - 1)] + 2 * x + h[Math.min(n, i + 1)]) / 4),
      y = (i) => Math.max(0.8, s[i] * (m - 1)),
      Q = new Path2D();
    Q.moveTo(0, m - y(0));
    for (let i = 0; i < n; i++) Q.quadraticCurveTo((i / n) * W, m - y(i), ((i + 0.5) / n) * W, m - (y(i) + y(i + 1)) / 2);
    Q.lineTo(W, m - y(n));
    Q.lineTo(W, m + y(n));
    for (let i = n; i > 0; i--) Q.quadraticCurveTo((i / n) * W, m + y(i), ((i - 0.5) / n) * W, m + (y(i) + y(i - 1)) / 2);
    Q.closePath();
    for (const [a, b, q] of [
      [0, X, 0],
      [X, W, 1],
    ]) {
      g.save();
      g.beginPath();
      g.rect(a, 0, b - a, H);
      g.clip();
      g.fillStyle = col[q];
      g.fill(Q);
      g.restore();
    }
  } else {
    const n = Math.floor(W / step),
      A = [new Path2D(), new Path2D()];
    g.lineWidth = step / 2;
    g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const x = i * step + step / 2,
        h = Math.max(0.6, lv(i, n) * (m - 1.5)),
        l = A[x <= X ? 0 : 1];
      l.moveTo(x, m - h);
      l.lineTo(x, m + h);
    }
    for (const q of [1, 0]) {
      g.strokeStyle = col[q];
      g.stroke(A[q]);
    }
  }
  if (at > 0) {
    g.fillStyle = col[0];
    g.beginPath();
    g.roundRect?.(X - 1.7, 0, 3.4, H, 1.7);
    g.fill();
  }
}

/* ========== 設定(config.js)を、ページに入れる ========== */
part('設定', () => {
  const C = window.SITE || {},
    ok = (u) => /^https?:\/\//.test(u || ''),
    out = ic('out');
  for (const a of $$('[data-link]')) {
    const u = C[a.dataset.link];
    if (ok(u)) {
      a.href = u;
      a.hidden = false;
    }
  }
  for (const e of $$('[data-ver]')) if (C[e.dataset.ver]) e.textContent = C[e.dataset.ver];
  if (ok(C.applyPlus)) for (const e of $$('[data-plan]')) e.remove(); // 申し込みを始めたら、「予定」を消す
  if (C.trialDays) for (const e of $$('[data-days]')) e.textContent = C.trialDays;
  if (C.pricePlus) {
    for (const e of $$('[data-price-num=plus]')) e.textContent = C.pricePlus;
    for (const e of $$('[data-price=plus]')) e.textContent = `月額${C.pricePlus}円`;
  }
  if (C.priceAlpha) {
    $$('[data-price=alpha]').forEach((e) => {
      e.textContent = `月額${C.priceAlpha}円`;
    });
    $$('[data-price-note=alpha]').forEach((e) => {
      e.textContent = '';
    });
    $$('[data-price-line=alpha]').forEach((e) => {
      e.textContent = `月額${C.priceAlpha}円`;
    });
    $$('[data-price-big=alpha]').forEach((e) => {
      e.innerHTML = `<b>${esc(C.priceAlpha)}<i>円</i></b><small>月額</small>`;
    });
  }
  for (const e of $$('[data-cta]')) {
    const k = e.dataset.cta,
      nm = k === 'plus' ? 'おとばこplus' : 'おとばこα',
      app = C[k],
      buy = C[k === 'plus' ? 'applyPlus' : 'applyAlpha'],
      b = [];
    if (ok(app))
      b.push(`<a class="go big" href="${esc(app)}" target="_blank" rel="noopener">${k === 'plus' ? 'おとばこplusを試す' : nm + 'を開く'}${out}</a>`);
    if (ok(buy)) b.push(`<a class="q big" href="${esc(buy)}" target="_blank" rel="noopener">申し込む${out}</a>`);
    if (b.length) e.innerHTML = b.join(' ');
  }
  $('legal').innerHTML =
    [
      ['law', '特定商取引法に基づく表記'],
      ['terms', '利用規約'],
      ['privacy', 'プライバシーポリシー'],
    ]
      .filter(([k]) => ok(C[k]))
      .map(([k, n]) => `<li><a href="${esc(C[k])}" target="_blank" rel="noopener">${n}</a></li>`)
      .join('') +
    (C.contact
      ? `<li>お問い合わせ:<a href="${esc(ok(C.contact) ? C.contact : 'mailto:' + C.contact)}"${ok(C.contact) ? ' target="_blank" rel="noopener"' : ''}>${ok(C.contact) ? 'フォーム' : esc(C.contact)}</a></li>`
      : '');
});

/* ========== 上の帯と、章の枠 ========== */
part('帯', () => {
  const as = $$('#nav a'),
    mk = $('navM'),
    secs = as.map((a) => document.querySelector(a.hash));
  let now = null;
  const set = (a) => {
    if (a === now) return;
    now = a;
    as.forEach((x) => {
      x.classList.toggle('on', x === a);
      x === a ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current');
    });
    if (a) {
      mk.style.width = a.offsetWidth + 'px';
      mk.style.transform = `translateX(${a.offsetLeft}px)`;
    }
    mk.style.opacity = a ? 1 : 0;
  };
  // 章の枠:読み進めると、青と赤の2本の線がフェンスに沿って下りていき、いちばん下で出会う
  const F = $$('.rk').map((el) => {
    const f = document.createElement('div');
    f.className = 'fence';
    f.setAttribute('aria-hidden', 'true');
    f.innerHTML = ['r', 'l']
      .map(
        (c) =>
          `<div class="fh ${c}"><i class="a"></i><svg class="c1"><path/></svg><i class="s"></i><svg class="c2"><path/></svg><i class="z"></i><u></u></div>`,
      )
      .join('');
    el.prepend(f);
    return {
      el,
      h: [...f.children].map((x) => ({
        a: x.children[0],
        c1: x.children[1].firstChild,
        s: x.children[2],
        c2: x.children[3].firstChild,
        z: x.children[4],
        u: x.children[5],
      })),
    };
  });
  const size = () => {
    for (const o of F) {
      const st = getComputedStyle(o.el),
        R = (o.R = parseFloat(st.borderTopLeftRadius)),
        b = parseFloat(getComputedStyle(o.el.firstChild).borderTopWidth),
        r = R - b / 2;
      o.b = b;
      o.H = o.el.offsetHeight;
      o.W = o.el.offsetWidth / 2;
      o.L = [o.W - R, (Math.PI / 2) * r, o.H - 2 * R];
      for (const h of o.h) {
        h.c1.setAttribute('d', `M0 ${b / 2}A${r} ${r} 0 0 1 ${r} ${R}`);
        h.c2.setAttribute('d', `M${r} 0A${r} ${r} 0 0 1 0 ${r}`);
        for (const p of [h.c1, h.c2]) p.setAttribute('pathLength', 1);
      }
    }
    now = null;
    scroll();
  };
  const paint = (o, q) => {
    // q=線の長さ(px)
    const [A, C, V] = o.L,
      R = o.R,
      p = [q / A, (q - A) / C, (q - A - C) / V, (q - A - C - V) / C, (q - A - 2 * C - V) / A].map((x) => cl(x)),
      r = R - o.b / 2;
    if (o.q === q) return;
    o.q = q;
    let x, y;
    if (q <= A) {
      x = q;
      y = o.b / 2;
    } else if (q <= A + C) {
      const w = (p[1] * Math.PI) / 2;
      x = o.W - R + r * Math.sin(w);
      y = R - r * Math.cos(w);
    } else if (q <= A + C + V) {
      x = o.W - o.b / 2;
      y = R + p[2] * V;
    } else if (q <= A + 2 * C + V) {
      const w = (p[3] * Math.PI) / 2;
      x = o.W - R + r * Math.cos(w);
      y = o.H - R + r * Math.sin(w);
    } else {
      x = (1 - p[4]) * A;
      y = o.H - o.b / 2;
    }
    for (const h of o.h) {
      h.a.style.transform = `scaleX(${p[0]})`;
      h.c1.style.strokeDasharray = `${p[1]} 2`;
      h.s.style.transform = `scaleY(${p[2]})`;
      h.c2.style.strokeDasharray = `${p[3]} 2`;
      h.z.style.transform = `scaleX(${p[4]})`;
      h.u.style.transform = `translate(${x}px,${y}px)`;
      h.u.style.opacity = q <= 0 || q >= 2 * A + 2 * C + V ? 0 : 1;
    }
  };
  let tick = 0;
  const scroll = () => {
    tick = 0;
    const V = innerHeight;
    for (const o of F) {
      const t = o.el.getBoundingClientRect().top;
      if (t > V * 1.4 || t + o.H < -V * 0.4) continue;
      const [A, C, S] = o.L,
        all = 2 * A + 2 * C + S;
      if (calm) {
        paint(o, all);
        continue;
      }
      const y = V * 0.6 - t;
      /* 目の高さに合わせて進む */ let q;
      if (y < o.R) q = cl((y + V * 0.22) / (o.R + V * 0.22)) * (A + C);
      else if (y < o.H - o.R) q = A + C + y - o.R;
      else q = A + C + S + cl((y - o.H + o.R) / (o.R + V * 0.16)) * (A + C);
      paint(o, q);
    }
    let hit = null;
    secs.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      if (r.top < V * 0.42 && r.bottom > V * 0.3) hit = as[i];
    });
    set(hit);
  };
  const req = () => {
    if (!tick) tick = requestAnimationFrame(scroll);
  };
  addEventListener('scroll', req, {passive: true});
  new ResizeObserver(size).observe($('main'));
  addEventListener('resize', size);
  document.fonts?.ready.then(size);
  size();
  // もくじ
  const m = $('menu'),
    b = $('menuB'),
    open = (v) => {
      m.hidden = !v;
      b.setAttribute('aria-expanded', v);
    };
  b.onclick = () => open(m.hidden);
  m.addEventListener('click', (e) => {
    if (e.target.closest('a')) open(false);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !m.hidden) {
      open(false);
      b.focus();
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (!m.hidden && !e.target.closest('#menu,#menuB')) open(false);
  });
});

/* ========== はじめの画面 = 曲かけの画面 ========== */
const nowHtml = (c, o = {}) => {
  // いまの人の表示。リンクボードでも使う
  const S = P.S,
    s = c.s,
    st = {play: '再生中', pause: '一時停止中', load: '準備しています', gap: 'まもなく'}[S.st] || '準備できました',
    two = s.sp != null;
  return (
    `<div class="ns"><b class="${S.st === 'play' ? 'live' : ''}">${st}</b>${o.big ? '' : `<span>第${S.round}巡</span><span>${c.k + 1}番目 / 全${S.order.length}</span>`}<span>${s.cb}</span>${S.tempo !== 1 ? `<span class="tp">${Math.round(S.tempo * 100)}%</span>` : ''}${S.loop ? '<span class="tp">くり返し中</span>' : ''}</div><div class="nn">${s.n}</div>` +
    (o.big || !two
      ? `<div class="nm">${pg(c.pg)}<em>${SONG[c.song].t}</em></div>`
      : `<div class="duo" role="group" aria-label="${s.n}の曲を、この1回だけ切り替える">${['FP', 'SP'].map((p) => `<button class="${p}${c.pg === p ? ' on' : ''}" data-p="${p}" aria-pressed="${c.pg === p}">${pg(p)}<em>${SONG[songOf(s, p)].t}</em></button>`).join('')}</div>`) +
    `<div class="nr"><b class="n rest"></b><span>${o.idle ? '曲の長さ' : '残り'}</span></div>${s.note && !o.big ? `<p class="nt">${s.note}</p>` : ''}`
  );
};
const nextHtml = () =>
  [1, 2]
    .map((n) => {
      const c = P.after(n);
      return `<div class="af"><span>${n > 1 ? 'そのつぎ' : 'つぎ'}</span><b>${c.s.n}</b><small>${pg(c.pg)}<em>${SONG[c.song].t}</em></small></div>`;
    })
    .join('');
part('曲かけ', () => {
  const rk = $('hRink'),
    R = Rink(rk, 150, 0),
    nw = $('hNow'),
    dk = $('hDock'),
    cv = $('hWv').querySelector('canvas'),
    sk = $('hSeek'),
    pp = $('hPP'),
    mini = $('mini'),
    say = document.createElement('p');
  say.className = 'vh';
  say.setAttribute('aria-live', 'polite');
  document.body.append(say);
  nw.removeAttribute('aria-live');
  $('hNames').innerHTML = SK.map((s) => `<button class="nmb" data-s="${s.i}" style="--c:${s.c}">${av(s)}${s.n}</button>`).join('');
  on1($('hNames'), (b) => {
    const s = +b.dataset.s;
    P.S.pg = 'FP';
    P.S.round = 1;
    P.go(P.S.order.indexOf(s) < 0 ? (P.S.order.unshift(s), 0) : P.S.order.indexOf(s));
  });
  let key = '',
    wk = '',
    seeing = true,
    said = '';
  const tick = () => {
      const c = P.cur(),
        t = c ? P.t() : 0,
        d = P.dur(),
        u = cl(t / d);
      $('mnT').textContent = fmt(restOf());
      $('mnB').style.transform = `scaleX(${u})`;
      if (!see.on) return;
      R.prog(u);
      const r = nw.querySelector('.rest');
      if (r) r.textContent = fmt(restOf());
      $('hCur').textContent = fmt(t);
      $('hDur').textContent = fmtR(d);
      if (document.activeElement !== sk || P.S.st === 'play') sk.value = u * 1000;
      const w = Math.round(u * cv.clientWidth) + '|' + (c?.song ?? 0) + '|' + cv.clientWidth + document.documentElement.dataset.tint;
      if (w !== wk) {
        wk = w;
        paintWave(cv, SONG[c?.song ?? 0].w, {at: u});
      }
    },
    see = eye($('top'), tick);
  const draw = (S) => {
    const c = P.cur(),
      on = !!c,
      pl = S.st === 'play' || S.st === 'load',
      k = JSON.stringify([S.i, S.st, S.one, S.pg, S.round, S.tempo, !!S.loop, S.order]);
    if (k === key) return tick();
    key = k;
    rk.classList.toggle('on', on);
    $('hAfter').classList.toggle('on', on);
    dk.classList.toggle('on', on);
    const ld = rk.querySelector('.lead');
    if (on && ld.contains(document.activeElement)) pp.focus({preventScroll: true});
    ld.inert = on;
    nw.inert = !on;
    if (on) {
      nw.innerHTML = nowHtml(c);
      $('hNext').innerHTML = nextHtml();
      $('hNxN').textContent = P.after().s.n;
      R.show(c.song, c.s.c, c.pg);
      if (pl) {
        const m = `${c.s.n}、${SONG[c.song].t}`;
        if (m !== said) say.textContent = said = m;
      }
    } else {
      R.show(null);
      said = '';
    }
    pp.className = 'pp ' + (pl ? 'pl' : 'go');
    pp.innerHTML = ic(pl ? 'pause' : 'play') + `<span>${pl ? '一時停止' : on ? 'つづきから' : '流してみる'}</span>`;
    cues();
    showMini();
    $('mnA').innerHTML = c ? `${av(c.s)}${c.s.n}${pg(c.pg)}<em>${SONG[c.song].t}</em>` : '';
    mini.dataset.pg = c?.pg || '';
    $('mnP').innerHTML = ic(pl ? 'pause' : 'play');
    $('mnP').setAttribute('aria-label', pl ? '一時停止' : 'つづきから');
    wk = '';
    tick();
  };
  const cues = () => {
    const c = P.cur();
    $('hCues').innerHTML =
      !c || (c.song === 0 && c.s.i === 0) ? CUE.map((q) => `<i style="left:${(q.t / SONG[0].d) * 100}%">${ic('flag')}${q.n}</i>`).join('') : '';
  };
  self.drawCues = cues;
  const own = new Set(),
    showMini = () => {
      mini.hidden = !P.cur() || seeing || own.size > 0;
    };
  for (const id of ['deck', 'board'])
    new IntersectionObserver(
      (e) => {
        e.at(-1).isIntersecting ? own.add(id) : own.delete(id);
        showMini();
      },
      {threshold: 0.55},
    ).observe($(id));
  /* 止めるボタンを持っている見本が見えているあいだは、重ねて出さない */ new IntersectionObserver(
    (e) => {
      seeing = e.at(-1).isIntersecting;
      showMini();
    },
    {threshold: 0.2},
  ).observe(dk);
  P.on(draw);
  P.tick(tick);
  new ResizeObserver(() => {
    wk = '';
    tick();
  }).observe(cv);
  document.fonts?.ready.then(() => {
    wk = '';
    tick();
  });
  nw.addEventListener('click', (e) => {
    const b = e.target.closest('[data-p]');
    if (b && !b.classList.contains('on')) P.swap(b.dataset.p);
  });
  pp.onclick = () => P.toggle();
  $('hPrev').onclick = () => P.prev();
  $('hNextB').onclick = () => P.next();
  $('hAgain').onclick = () => P.again();
  $('hBack').onclick = () => P.seek(P.t() - 10);
  $('hClose').onclick = () => {
    P.stop();
    pp.focus({preventScroll: true});
  };
  $('mnP').onclick = () => P.toggle();
  $('mnN').onclick = () => P.next();
  sk.oninput = () => {
    const v = sk.value / 1000;
    P.cur() ? P.seek(v * P.dur()) : P.go(0, {at: v * SONG[0].d});
  };
  const v = $('hVol');
  fillR(v);
  v.oninput = () => {
    fillR(v);
    P.vol(v.value / 100);
  };
  setTimeout(() => P.song(0), 1800); // 最初の1曲だけ、先に作っておく
});

/* ========== 3つのパネルと、選び方 ========== */
part('選ぶ', () => {
  if (!calm) once($('cards'), () => $('cards').classList.add('draw'), 0.15);
  // l:0=おとばこから 1=αから 2=plusだけ
  const W = [
      ['フリーとショートを、自動で入れ替えたい', 0],
      ['スマホの曲を取り込みたい', 0],
      ['まちがい操作を防ぎたい', 0],
      ['響くリンクで、聞き取りやすくしたい', 1],
      ['休みの人を、今日だけ飛ばしたい', 1],
      ['決めた時刻に、自動で始めたい', 1],
      ['クラブの名前とロゴを出したい', 1],
      ['順番を公平に決めたい', 2],
      ['だれが何回滑ったか残したい', 2],
      ['何時までに何人滑れるか知りたい', 2],
      ['ステップだけ、くり返したい', 2],
      ['曲を切って、つなぎたい', 2],
      ['テレビに、つぎの人を出したい', 2],
      ['記録会や発表会で使いたい', 2],
    ],
    NM = ['おとばこ', 'おとばこα', 'おとばこplus'];
  $('pkC').innerHTML = W.map(([t], i) => `<button data-i="${i}" aria-pressed="false">${t}</button>`).join('');
  const sel = new Set(),
    cs = $$('#cards .card');
  on1($('pkC'), (b) => {
    const i = +b.dataset.i;
    sel.has(i) ? sel.delete(i) : sel.add(i);
    b.classList.toggle('on', sel.has(i));
    b.setAttribute('aria-pressed', sel.has(i));
    const a = [...sel],
      L = Math.max(-1, ...a.map((k) => W[k][1])),
      r = $('pkR');
    $('cards').classList.toggle('has', L >= 0);
    cs.forEach((c, k) => c.classList.toggle('hit', k === L));
    if (L < 0) {
      r.textContent = '押すと、ここに合うアプリが出ます。';
      return;
    }
    const w = a.filter((k) => W[k][1] === L).map((k) => W[k][0].replace(/たい$/, 'たい'));
    r.innerHTML = `<b>${NM[L]}が合います</b>${L ? `「${w[0]}」${w.length > 1 ? `など、選んだうちの${w.length}つ` : ''}は、${L === 2 ? 'おとばこplusだけの機能です。' : 'おとばこにはなく、αから入っている機能です。'}` : 'ぜんぶ、無料のおとばこでできます。'} <a href="#${['otobako', 'alpha', 'plus'][L]}">くわしく見る</a>`;
  });
});

/* ========== 1巡の図 ========== */
part('巡', () => {
  const box = document.querySelector('.l8r'),
    sv = box.querySelector('svg'),
    bT = sv.querySelector('.bdT'),
    bP = sv.querySelector('.bdP'),
    A = $('l8A');
  A.innerHTML = SK.map((s) => `<i style="--c:${s.c}">${s.n[0]}</i>`).join('');
  let W = 0,
    H = 0,
    p = 'FP',
    u = 0.06,
    last = 0,
    hold = 0,
    was = -1;
  const size = () => {
    W = box.clientWidth;
    H = box.clientHeight;
    const d = rinkPath(W, H, 0, H * 0.38);
    sv.setAttribute('viewBox', `0 0 ${W} ${H}`);
    for (const q of [bT, bP]) {
      q.setAttribute('d', d);
      q.setAttribute('pathLength', 1000);
    }
    const L = bT.getTotalLength();
    [...A.children].forEach((e, i) => {
      const z = bT.getPointAtLength((L * (i + 0.5)) / 8);
      e.style.translate = `${z.x}px ${z.y}px`;
    });
    was = -1;
    draw();
  };
  const draw = () => {
    bP.style.strokeDasharray = `${u * 1000} 1000`;
    const i = Math.min(7, Math.floor(u * 8));
    if (i === was) return;
    was = i;
    const s = SK[i],
      q = pgOf(s, p);
    [...A.children].forEach((e, k) => e.classList.toggle('on', k === i));
    box.dataset.pg = p;
    $('l8R').textContent = p === 'FP' ? '第1巡' : '第2巡';
    $('l8P').textContent = p === 'FP' ? 'フリー' : 'ショート';
    $('l8N').innerHTML = `${s.n}<small>${SONG[songOf(s, p)].t}${p === 'SP' && q === 'FP' ? '(フリーのまま)' : ''}</small>`;
  };
  const set = (q) => {
    p = q;
    u = 0;
    was = -1;
    pick1(
      $('l8S'),
      $$('button', $('l8S')).find((b) => b.dataset.p === q),
    );
    draw();
  };
  on1($('l8S'), (b) => {
    hold = 0;
    set(b.dataset.p);
    if (calm) {
      u = 1;
      draw();
    }
  });
  new ResizeObserver(size).observe(box);
  size();
  if (calm) {
    u = 1;
    draw();
  } else
    whileSeen(box, (t) => {
      const dt = Math.min(60, t - last);
      last = t;
      if (hold > 0) {
        hold -= dt;
        if (hold <= 0) set(p === 'FP' ? 'SP' : 'FP');
        return;
      }
      u += dt / 11000;
      if (u >= 1) {
        u = 1;
        hold = 900;
      }
      draw();
    });
});

/* ========== 起動の演出 ========== */
part('演出', () => {
  const o = {A: ['opA', 'alpha'], S: ['opS', 'sound'], P: ['opP', 'plus']},
    m = {};
  for (const [k, [id, f]] of Object.entries(o)) {
    m[k] = Opening[f]($(id));
    if (calm) m[k].still();
    else once($(id), () => m[k].play(), 0.45);
  }
  for (const b of $$('.again')) b.onclick = () => m[b.dataset.again].play();
  self.replayAlpha = () => m.A.still();
});

/* ========== おとばこα ========== */
part('画面の説明', () => {
  // x,y=番号の場所 b=囲む場所[左,上,幅,高さ](画面に対する%)
  const M = [
      {x: 16.2, y: 33.3, b: [18, 24.5, 32, 18], r: '26px', t: 'いまの人', d: '名前を、画面でいちばん大きく出します。'},
      {x: 65.9, y: 36, b: [1.4, 8, 65.5, 63.6], r: '18%/24%', t: 'フェンスの線', d: '残りの長さが、見るだけで分かります。'},
      {x: 57.4, y: 47.9, b: [13.6, 43.8, 41, 8.4], r: '18px', t: 'フリーとショート', d: '押すと、この人のこの1回だけ切り替わります。'},
      {x: 3.4, y: 78, b: [3, 73.4, 62.5, 14], r: '18px', t: 'つぎの人と、そのつぎ', d: '早めに声をかけて、準備してもらえます。'},
      {x: 86, y: 11.8, b: [68.2, 8, 31.4, 80], r: '18px', t: '順番と、終わる時刻', d: 'だれが何時何分に始まるかまで並びます。'},
    ],
    m = $('anM'),
    l = $('anL');
  m.innerHTML = M.map(
    (o, i) =>
      `<span style="left:${o.b[0]}%;top:${o.b[1]}%;width:${o.b[2]}%;height:${o.b[3]}%;--br:${o.r}"></span><i style="left:${o.x}%;top:${o.y}%">${i + 1}</i>`,
  ).join('');
  l.innerHTML = M.map((o, i) => `<li><button aria-pressed="false"><i>${i + 1}</i><span><b>${o.t}</b><small>${o.d}</small></span></button></li>`).join(
    '',
  );
  const sp = $$('span', m),
    bs = $$('button', l);
  let keep = -1;
  const show = (i) => {
    sp.forEach((s, k) => s.classList.toggle('on', k === i));
    m.classList.toggle('fo', i >= 0);
    bs.forEach((b, k) => {
      b.classList.toggle('on', k === i);
      b.setAttribute('aria-pressed', k === i);
    });
  };
  bs.forEach((b, i) => {
    b.onclick = () => {
      keep = keep === i ? -1 : i;
      show(keep);
    };
    b.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') show(i);
    });
    b.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') show(keep);
    });
  });
});
part('ファイル名', () => {
  // アプリと同じ決まりで、名前と FP・SP を見つける
  const RE = [
      ['SP', /(^|[^a-z])(sp|short)([^a-z]|$)|ショート|しょーと/i],
      ['FP', /(^|[^a-z])(fp|fs|free)([^a-z]|$)|フリー|ふりー/i],
    ],
    kata = (s) =>
      s
        .normalize('NFKC')
        .toLowerCase()
        .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96))
        .replace(/\s+/g, ''),
    i = $('fnI'),
    r = $('fnR'),
    EX = ['さくら_FP_氷のワルツ.mp3', 'ゆい ショート 星空のボレロ.m4a', '03 フリー みさき 風のマーチ.wav', 'track07.mp3'];
  $('fnE').innerHTML = EX.map((e) => `<button>${e}</button>`).join('');
  on1($('fnE'), (b) => {
    i.value = b.textContent;
    go();
  });
  const go = () => {
    const src = i.value.replace(/\.[a-z0-9]{2,5}$/i, '').normalize('NFKC'),
      p = RE.find((x) => x[1].test(src))?.[0] || null,
      hit = SK.filter((s) => kata(src).includes(kata(s.n)))[0],
      a = src
        .replace(/(^|[^A-Za-z])(SP|FP|FS|short|free)(?=[^A-Za-z]|$)/gi, '$1 ')
        .replace(/ショート|フリー/g, ' ')
        .split(/[\s_\-‐–—・、,.()[\]{}「」【】]+/)
        .filter((x) => x && !/^\d+$/.test(x));
    let nm = '',
      nw = false;
    if (hit) nm = hit.n;
    else if (a.length && (p || a.length > 1)) {
      nm = a.find((x) => /^[ぁ-んー]{2,8}$/.test(x)) || (p ? a[0] : '');
      nw = !!nm;
    }
    const song = a.filter((x) => x !== nm).join(' ');
    r.innerHTML = nm
      ? `<i class="av" style="--c:${hit?.c || '#5a6e86'}" aria-hidden="true">${esc([...nm][0])}</i><div><b>${esc(nm)}</b>${p ? pg(p) : ''}<small>${nw ? '新しいスケーターとして登録します。' : ''}${song ? `曲名は「${esc(song)}」` : ''}</small></div>`
      : `<i class="av non" aria-hidden="true">?</i><div><b>だれの曲か、まだ決まりません</b><small>あとから、スケーターを選んで登録できます。</small></div>`;
  };
  i.addEventListener('input', go);
  go();
});

/* ========== 順番の並び(αとplusの見本で共通)========== */
// 行をつかんで動かす。指ではつまみから、マウスでは行のどこからでも。矢印キーでも動く
function dragList(ol, move) {
  let d = null;
  const rows = () => $$('.oi', ol);
  ol.addEventListener('pointerdown', (e) => {
    const row = e.target.closest('.oi'),
      grip = e.target.closest('.gr');
    if (!row || e.button || d || (e.pointerType !== 'mouse' && !grip)) return;
    const a = rows();
    d = {
      a,
      i: a.indexOf(row),
      to: a.indexOf(row),
      row,
      y: e.clientY,
      sy: scrollY,
      t: a.map((r) => r.offsetTop),
      h: a.map((r) => r.offsetHeight),
      on: false,
      id: e.pointerId,
    };
    ol.setPointerCapture(e.pointerId);
    if (grip) e.preventDefault();
  });
  ol.addEventListener('pointermove', (e) => {
    if (!d || e.pointerId !== d.id) return;
    const dy = e.clientY - d.y + scrollY - d.sy;
    if (!d.on) {
      if (Math.abs(dy) < 5) return;
      d.on = true;
      ol.classList.add('drg');
      d.a.forEach((r) => r.classList.toggle('mv', r !== d.row));
      d.row.classList.add('drag');
      getSelection()?.removeAllRanges();
    }
    d.row.style.transform = `translateY(${dy}px)`;
    const c = d.t[d.i] + dy + d.h[d.i] / 2;
    d.to = d.a.reduce((n, r, k) => n + (k !== d.i && c > d.t[k] + d.h[k] / 2 ? 1 : 0), 0);
    d.a.forEach((r, k) => {
      if (k !== d.i)
        r.style.transform = k > d.i && k <= d.to ? `translateY(${-d.h[d.i]}px)` : k < d.i && k >= d.to ? `translateY(${d.h[d.i]}px)` : '';
    });
  });
  const end = (e) => {
    if (!d || e.pointerId !== d.id) return;
    const o = d;
    d = null;
    ol.classList.remove('drg');
    o.a.forEach((r) => {
      r.classList.remove('mv', 'drag');
      r.style.transform = '';
    });
    if (o.on && e.type === 'pointerup' && o.to !== o.i) move(o.i, o.to);
  };
  ol.addEventListener('pointerup', end);
  ol.addEventListener('pointercancel', end);
  ol.addEventListener('keydown', (e) => {
    const g = e.target.closest('.gr');
    if (!g || !/^Arrow(Up|Down)$/.test(e.key)) return;
    e.preventDefault();
    const a = rows(),
      i = a.indexOf(g.closest('.oi')),
      t = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (t < 0 || t >= a.length) return;
    move(i, t);
    rows()[t].querySelector('.gr').focus();
  });
}
const ICE = 'ice',
  isIce = (x) => x === ICE;
// 始まる時刻を計算する。q=順番(人の番号か整氷) まで=分(0は決めない)
function plan(q, p, till) {
  let t = 0,
    n = 0,
    cut = -1;
  const rows = q.map((x, i) => {
    const st = t;
    if (isIce(x)) {
      t += 600;
      return {x, st};
    }
    const d = SONG[songOf(SK[x], p)].d,
      end = t + d;
    if (till && cut < 0 && end > till * 60 + 15) cut = i;
    t = end + 1;
    return {x, st, d, no: ++n};
  });
  return {rows, cut, sec: Math.max(0, t - 1), n};
}
const rowHtml = (r, p, t0, over) =>
  isIce(r.x)
    ? `<li class="oi br${over ? ' over' : ''}"><span class="ox"><b class="n">${clock(t0 + r.st * 1000)}</b></span><span class="om">${ic('ice')}整氷</span><span class="oc n">10分</span><button class="gr" aria-label="整氷を動かす。上下の矢印キーでも動かせます">${ic('grip')}</button></li>`
    : ((s) =>
        `<li class="oi${over ? ' over' : ''}" style="--c:${s.c};--n:${r.no}"><span class="ox"><b class="n">${clock(t0 + r.st * 1000)}</b><small>${r.no}番</small></span><span class="om"><b>${s.n}<small>${s.cb}</small></b><span>${pg(pgOf(s, p))}<em>${SONG[songOf(s, p)].t}</em></span></span><span class="oc n">${fmtR(r.d)}</span><button class="gr" aria-label="${s.n}を動かす。上下の矢印キーでも動かせます">${ic('grip')}</button></li>`)(
        SK[r.x],
      );
const mv = (a, i, t) => {
  const b = a.slice(),
    [x] = b.splice(i, 1);
  b.splice(t, 0, x);
  return b;
};
part('つかんで動かす', () => {
  let q = [0, 1, 2, 3, 4],
    un = [];
  const box = $('mord');
  box.innerHTML = `<div class="top"><span></span><button class="q sm" disabled>${ic('undo')}元に戻す</button></div><ol></ol>`;
  const ol = box.querySelector('ol'),
    b = box.querySelector('button'),
    h = box.querySelector('.top span');
  const draw = () => {
    const r = plan(q, 'FP', 0),
      t0 = Date.now();
    ol.innerHTML = r.rows.map((x) => rowHtml(x, 'FP', t0)).join('');
    h.innerHTML = `${r.n}人 <b class="n">${clock(t0 + r.sec * 1000)}</b> に終了`;
    b.disabled = !un.length;
  };
  dragList(ol, (i, t) => {
    un.push(q);
    q = mv(q, i, t);
    draw();
  });
  b.onclick = () => {
    if (un.length) {
      q = un.pop();
      draw();
    }
  };
  draw();
  setInterval(() => {
    if (!ol.classList.contains('drg') && !box.contains(document.activeElement)) draw();
  }, 20000);
});

/* ========== きせかえ ========== */
part('きせかえ', () => {
  const T = [
      ['ice', '氷'],
      ['aurora', 'オーロラ'],
      ['sakura', '桜'],
      ['twilight', '夕暮れ'],
      ['noir', 'モノトーン'],
      ['gold', '金メダル'],
    ],
    E = document.documentElement,
    box = $('tints'),
    d = rinkPath(200, 122, 7, 38);
  box.innerHTML = T.map(
    ([k, n]) =>
      `<button data-tint="${k}" aria-pressed="${k === 'ice'}" class="${k === 'ice' ? 'on' : ''}"><svg viewBox="0 0 200 130" aria-hidden="true"><path class="t1" d="${d}" transform="translate(0 5)"/><path class="t4" d="M22 92C60 20 120 30 176 88S60 60 40 40" transform="translate(0 5)"/><path class="t2" d="${d}" transform="translate(0 5)"/><path class="t3" d="${d}" pathLength="100" stroke-dasharray="34 100" transform="translate(0 5)"/><text x="100" y="75">さくら</text></svg>${n}</button>`,
  ).join('');
  on1(box, (b) => {
    const k = b.dataset.tint;
    pick1(box, b);
    E.dataset.tint = k;
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(E).getPropertyValue('--bg').trim();
    replayAlpha();
    drawWvs();
    toast(
      `このページを「${b.textContent.replace('さくら', '')}」に着替えました`,
      k === 'ice' ? null : {label: '氷に戻す', run: () => box.querySelector('[data-tint=ice]').click()},
    );
  });
  // 時計。文字盤の形は、アプリと同じ計算で作る
  const face = (k) => {
    let m = '';
    const Q = Math.PI;
    if (k === 'rect') {
      const hit = (th, a, b, r) => {
        const x = Math.sin(th),
          y = -Math.cos(th),
          ins = (s) => {
            const X = Math.abs(x * s),
              Y = Math.abs(y * s);
            if (X > a || Y > b) return false;
            const u = X - (a - r),
              v = Y - (b - r);
            return u <= 0 || v <= 0 || u * u + v * v <= r * r;
          };
        let lo = 0,
          hi = 90;
        for (let i = 0; i < 22; i++) {
          const s = (lo + hi) / 2;
          ins(s) ? (lo = s) : (hi = s);
        }
        return [x * lo, y * lo];
      };
      for (let i = 0; i < 60; i++) {
        const th = (i * Q) / 30,
          h = i % 5 === 0,
          q = i % 15 === 0,
          A = hit(th, 54, 40, 21);
        if (h && !q) {
          const l = Math.hypot(...A),
            f = (l - 9) / l;
          m += `<path class="tk" d="M${A.map((v) => v.toFixed(1)).join(' ')}L${A.map((v) => (v * f).toFixed(1)).join(' ')}"/>`;
        } else if (!h) m += `<circle class="dt" cx="${A[0].toFixed(1)}" cy="${A[1].toFixed(1)}" r=".95"/>`;
      }
      m += [
        ['12', 0, -27.5],
        ['3', 47, 5.6],
        ['6', 0, 38.6],
        ['9', -47, 5.6],
      ]
        .map(([n, x, y]) => `<text x="${x}" y="${y}">${n}</text>`)
        .join('');
      return `<svg viewBox="-64 -50 128 100" aria-hidden="true"><rect class="rim" x="-62" y="-48" width="124" height="96" rx="29"/><rect class="fc" x="-59" y="-45" width="118" height="90" rx="26"/>${m}<g data-h="h"><path class="hd" d="M0 5V-21"/></g><g data-h="m"><path class="hd mn" d="M0 5V-33"/></g><g data-h="s"><path class="sc" d="M0 9V-36"/></g><circle class="pin" r="3.1"/><circle class="pin2" r="1.2"/></svg>`;
    }
    for (let i = 0; i < 60; i++) {
      const a = (i * Q) / 30,
        h = i % 5 === 0,
        s = Math.sin(a),
        c = -Math.cos(a),
        r2 = h ? 36.6 : 38.8;
      m += `<path class="${h ? 'tk' : 'tm'}" d="M${(s * 41.5).toFixed(1)} ${(c * 41.5).toFixed(1)}L${(s * r2).toFixed(1)} ${(c * r2).toFixed(1)}"/>`;
    }
    for (let i = 1; i <= 12; i++) {
      const a = (i * Q) / 6;
      m += `<text x="${(Math.sin(a) * 28.6).toFixed(1)}" y="${(-Math.cos(a) * 28.6 + 4).toFixed(1)}">${i}</text>`;
    }
    return `<svg class="ck-round" viewBox="-50 -50 100 100" aria-hidden="true"><circle class="rim" r="49"/><circle class="rim2" r="45.4"/><circle class="fc" r="43.6"/>${m}<g data-h="h"><path class="hd" d="M-1.9 7L-2.7 -13L0 -23.5L2.7 -13L1.9 7Z"/></g><g data-h="m"><path class="hd" d="M-1.5 8L-2 -20L0 -36L2 -20L1.5 8Z"/></g><g data-h="s"><path class="sc" d="M0 13V-37"/><circle class="sd" cy="9" r="2.6"/></g><circle class="pin" r="2.7"/><circle class="pin2" r="1"/></svg>`;
  };
  const ck = $('clks');
  ck.innerHTML = `<div class="dg"><b class="n"></b></div><div>${face('rect')}</div><div>${face('round')}</div>`;
  const tk = () => {
    const n = new Date(),
      s = n.getHours() * 3600 + n.getMinutes() * 60 + n.getSeconds();
    ck.querySelector('.dg b').innerHTML = `${n.getHours()}:${pad2(n.getMinutes())}<small>${pad2(n.getSeconds())}</small>`;
    $$('[data-h]', ck).forEach((g) => g.setAttribute('transform', `rotate(${g.dataset.h === 's' ? s * 6 : g.dataset.h === 'm' ? s / 10 : s / 120})`));
    $('bdC').textContent = clock(n);
    setTimeout(tk, 1005 - n.getMilliseconds());
  };
  tk();
  const wv = $('wvs');
  wv.innerHTML = '<canvas></canvas>'.repeat(3);
  const drawWvs = () => $$('canvas', wv).forEach((c, i) => paintWave(c, SONG[0].w, {style: ['bar', 'soft', 'line'][i], at: 0.42}));
  new ResizeObserver(drawWvs).observe(wv);
});

/* ========== OTOBAKO sound ========== */
part('音質', () => {
  const MD = [
    ['pure', '高音質', '濁りを抑え、曲の良さをきれいに引き出します。迷ったらこれ。'],
    ['rink', '反響を抑える', '響くリンク向け。残りやすい音を減らし、拍と出だしを聞き取りやすくします。'],
    ['deep', '豊かな低音', '低音を太く力強く。低音が強い曲では、鳴りすぎないように自動で控えます。'],
    ['vocal', '歌とメロディー', '歌声や主旋律を前に出します。'],
    ['stage', '左右の広がり', '左右の広がりを大きくします。左右に分かれたスピーカーやヘッドホン向け。'],
    ['pocket', '小さなスピーカー', 'スマホや小さなスピーカー向け。出せない低音を、倍音で感じられるようにします。'],
  ];
  const sg = (v) => (v > 0 ? '+' : '−') + Math.abs(v).toFixed(1) + 'dB',
    lo = (a) => Math.min(...a);
  // 中で働いている部品と、その量。アプリの音の処理が使う値を、そのまま読んで出す
  const PT = [
    ['聞こえない低音を切る', '大きなスピーカーの負担を減らします', (d) => `${d.hp}Hzより下`],
    ['低音の量', '太さと迫力', (d) => Math.abs(d.bass) > 0.05 && sg(d.bass)],
    ['低音の番人', '低音が強すぎるときだけ、低音だけを下げます', () => '自動'],
    ['響きの整理', '鳴り続けている音だけを下げ、出だしは残します', (d) => lo(d.hold) < -0.05 && '最大 ' + sg(lo(d.hold))],
    ['濁りを減らす', '180Hzから850Hz', (d) => lo(d.mud) < -0.05 && sg(lo(d.mud))],
    ['輪郭', '3kHzあたり。出だしほど、はっきり', (d) => d.pres + d.hit > 0.05 && sg(d.pres + d.hit)],
    ['歌を前へ', '真ん中から出る音の中域', (d) => d.mid > 0.05 && sg(d.mid)],
    ['空気感', '高い音のきらめき', (d) => d.air > 0.05 && sg(d.air)],
    ['左右の広がり', '低い音の左右は動かしません', (d) => Math.abs(d.width) > 0.05 && sg(d.width)],
    ['低音を倍音で補う', '小さなスピーカーでも低音を感じられます', (d) => d.harm > 0 && 'あり'],
    ['静かな所を持ち上げる', '小さな音も、離れた所まで', (d) => d.lift > 0.05 && '最大 ' + sg(d.lift)],
    ['仕上げ', '5ミリ秒先を見て、音割れを防ぎます', () => '自動'],
  ];
  $('parts').innerHTML = PT.map((p) => `<li><b>${p[0]}</b><span></span><small>${p[1]}</small></li>`).join('');
  const xf = (x) => 40 * Math.pow(400, x),
    curve = (m) => {
      let s = '';
      for (let i = 0; i <= 30; i++) s += (i ? 'L' : 'M') + (i * 2 + 1) + ' ' + cl(11 - osCurve(m, 'mid', xf(i / 30)) * 1.25, 1, 21).toFixed(1);
      return s;
    };
  $('oms').innerHTML = MD.map(
    ([m, n]) =>
      `<button data-m="${m}" aria-pressed="${m === 'pure'}" class="${m === 'pure' ? 'on' : ''}"><svg viewBox="0 0 62 22" aria-hidden="true"><path d="${curve(m)}"/></svg><b>${OS_NAME[m]}</b><small>${n}</small></button>`,
  ).join('');
  let m = 'pure',
    lv = 'mid',
    chg = -1e9;
  const info = () => {
    const i = MD.find((x) => x[0] === m),
      d = osDesign(m, lv);
    $('dkT').textContent = OS_NAME[m];
    $('dkD').textContent = i[2];
    $$('#parts li').forEach((li, k) => {
      const v = PT[k][2](d);
      li.classList.toggle('on', !!v);
      li.querySelector('span').textContent = v || 'なし';
    });
  };
  on1($('oms'), (b) => {
    m = b.dataset.m;
    pick1($('oms'), b);
    chg = performance.now();
    P.mode(m, lv);
    info();
  });
  on1($('dkL'), (b) => {
    lv = b.dataset.v;
    pick1($('dkL'), b);
    chg = performance.now();
    P.mode(m, lv);
    info();
  });
  info();
  const pb = $('dkP'),
    hb = $('dkH'),
    dk = $('deck');
  pb.onclick = () => P.toggle();
  P.on((S) => {
    const on = S.st === 'play' || S.st === 'load';
    pb.innerHTML = ic(on ? 'pause' : 'play') + `<span>${on ? '一時停止' : P.cur() ? 'つづきから流す' : '曲を流して聞き比べる'}</span>`;
  });
  const hold = (v) => {
    if (P.S.hold === v) return;
    P.hold(v);
    hb.classList.toggle('on', v);
    dk.classList.toggle('raw', v);
    hb.textContent = v ? '元の音' : '押している間は元の音';
  };
  hb.onpointerdown = (e) => {
    hb.setPointerCapture(e.pointerId);
    hold(true);
  };
  hb.onpointerup = hb.onpointercancel = hb.onblur = () => hold(false);
  hb.onkeydown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      hold(true);
    }
  };
  hb.onkeyup = () => hold(false);
  hb.oncontextmenu = (e) => e.preventDefault();
  // 氷の上に立つ音と、その映り込み。止まっているあいだは、音色の形を見せる
  const cv = $('dkC'),
    g = cv.getContext('2d'),
    N = 112,
    v = new Float32Array(N),
    peak = new Float32Array(N),
    tone = new Float32Array(N);
  let last = 0,
    glow = 0,
    data = null,
    ca = 1;
  const smooth = (Q, y, W) => {
    Q.moveTo(0, y(0));
    for (let i = 0; i < N - 1; i++) Q.quadraticCurveTo((i / (N - 1)) * W, y(i), ((i + 0.5) / (N - 1)) * W, (y(i) + y(i + 1)) / 2);
    Q.lineTo(W, y(N - 1));
    return Q;
  };
  const frame = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000 || 0.016),
      W = cv.clientWidth,
      H = cv.clientHeight,
      dpr = Math.min(2, devicePixelRatio || 1);
    last = now;
    if (!W) return;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const live = P.live && P.an,
      raw = new Float32Array(N),
      B = Math.round(H * 0.78),
      top = B - 12,
      col = P.S.hold ? ['#46525d', '#97a5b1', '#eef2f5'] : ['#6b4312', '#e0a940', '#fff1cf'];
    let low = 0;
    if (live) {
      data ||= new Float32Array(P.an.frequencyBinCount);
      P.an.getFloatFrequencyData(data);
      const hz = P.ac.sampleRate / P.an.fftSize;
      for (let i = 0; i < N; i++) {
        const f = xf(i / (N - 1)),
          a = xf((i - 0.5) / (N - 1)) / hz,
          b = xf((i + 0.5) / (N - 1)) / hz;
        let d;
        if (b - a < 1.5) {
          const j = Math.floor(f / hz),
            k = f / hz - j;
          d = data[j] * (1 - k) + data[j + 1] * k;
        } else {
          d = -200;
          for (let j = Math.floor(a); j <= b && j < data.length; j++) if (data[j] > d) d = data[j];
        }
        raw[i] = cl((d + 3.4 * Math.log2(f / 1000) + 82) / 60) || 0;
      }
    }
    const up = 1 - Math.exp(-dt / 0.03),
      dn = 1 - Math.exp(-dt / 0.2),
      hd = 1 - Math.exp(-dt / 1.1);
    for (let i = 0; i < N; i++) {
      const r = (raw[Math.max(0, i - 1)] + 2 * raw[i] + raw[Math.min(N - 1, i + 1)]) / 4,
        x = Math.pow(r, 1.55);
      v[i] += (x - v[i]) * (x > v[i] ? up : dn);
      peak[i] = Math.max(peak[i] + (v[i] - peak[i]) * hd, v[i]);
      if (i < N * 0.3) low += v[i] / (N * 0.3);
    }
    glow += (low - glow) * (1 - Math.exp(-dt / 0.06));
    const rs = W * 0.55,
      r = g.createRadialGradient(0, 0, 0, 0, 0, rs);
    r.addColorStop(
      0,
      col[1] +
        Math.round(30 + glow * 96)
          .toString(16)
          .padStart(2, '0'),
    );
    r.addColorStop(1, col[1] + '00');
    g.save();
    g.translate(W / 2, B);
    g.scale(1, B / rs);
    g.fillStyle = r;
    g.fillRect(-W / 2, -rs, W, rs * 2);
    g.restore();
    const lg = g.createLinearGradient(0, B, 0, 8);
    lg.addColorStop(0, col[0]);
    lg.addColorStop(0.35, col[1]);
    lg.addColorStop(1, col[2]);
    const A = new Path2D(),
      Q = new Path2D(),
      n = Math.floor(W / 5),
      off = (W - (n - 1) * 5) / 2;
    let any = false;
    for (let j = 0; j < n; j++) {
      const x = off + j * 5,
        q = (x / W) * (N - 1),
        k = Math.min(N - 2, Math.floor(q)),
        h = (v[k] + (v[k + 1] - v[k]) * (q - k)) * top;
      if (h < 1) continue;
      any = true;
      A.moveTo(x, B - 1);
      A.lineTo(x, B - h);
      Q.moveTo(x, B + 3);
      Q.lineTo(x, B + 3 + h * 0.26);
    }
    if (any) {
      g.lineWidth = 2.1;
      g.strokeStyle = lg;
      g.stroke(A);
      const rg = g.createLinearGradient(0, B, 0, H);
      rg.addColorStop(0, col[1] + '6b');
      rg.addColorStop(1, col[1] + '00');
      g.strokeStyle = rg;
      g.stroke(Q);
      g.lineJoin = 'round';
      g.strokeStyle = col[2] + '3d';
      g.lineWidth = 1;
      g.stroke(smooth(new Path2D(), (i) => B - peak[i] * top - 2, W));
      const z = smooth(new Path2D(), (i) => B - v[i] * top, W);
      g.strokeStyle = col[1] + '33';
      g.lineWidth = 7;
      g.stroke(z);
      g.strokeStyle = col[2];
      g.lineWidth = 1.7;
      g.stroke(z);
    }
    const bl = g.createLinearGradient(0, 0, W, 0);
    bl.addColorStop(0, col[1] + '00');
    bl.addColorStop(0.5, col[2] + 'cc');
    bl.addColorStop(1, col[1] + '00');
    g.fillStyle = bl;
    g.fillRect(0, B, W, 1.3);
    const ez = 1 - Math.exp(-dt / 0.09);
    for (let i = 0; i < N; i++) tone[i] += ((P.S.hold ? 0 : osCurve(m, lv, xf(i / (N - 1)))) - tone[i]) * ez;
    ca += ((!live || now - chg < 2600 ? 1 : 0) - ca) * (1 - Math.exp(-dt / 0.25));
    if (ca > 0.02) {
      const Y = (i) => H * 0.4 - tone[i] * H * 0.042,
        z = smooth(new Path2D(), Y, W);
      g.globalAlpha = ca;
      g.setLineDash([3, 6]);
      g.strokeStyle = col[1] + '66';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(0, H * 0.4);
      g.lineTo(W, H * 0.4);
      g.stroke();
      g.setLineDash([]);
      g.strokeStyle = col[1] + '30';
      g.lineWidth = 10;
      g.stroke(z);
      g.strokeStyle = col[2];
      g.lineWidth = 2.6;
      g.stroke(z);
      g.globalAlpha = 1;
    }
  };
  whileSeen(cv, frame);
});

/* ========== おとばこplus ========== */
part('5つの画面', () => {
  const G = [
      ['songs', 'note', '曲', '曲を入れると、だれの曲かまで見つけます。名前の横の線は、その曲だけが描く軌跡です。'],
      ['sk', 'person', 'スケーター', '1人に1枚。フリーとショート、滑った回数、ひとことが並びます。'],
      ['prep', 'prep', 'じゅんび', '来ている人を押して、きめかたを選ぶ。順番と終わる時刻が、すぐに出ます。'],
      ['rink', 'rink', '曲かけ', '名前、残り時間、つぎの人。流れているあいだ、氷に軌跡が描かれていきます。'],
      ['rec', 'chart', 'きろく', 'だれが何回滑ったか。曲かけをするだけで、たまっていきます。'],
    ],
    N = $('galN'),
    B = $('galB');
  let now = -1;
  N.innerHTML = G.map((g, i) => `<button role="tab" aria-controls="galB" data-i="${i}">${ic(g[1])}${g[2]}</button>`).join('');
  B.setAttribute('role', 'tabpanel');
  const bs = $$('button', N);
  const show = (i, first) => {
    if (i === now) return;
    now = i;
    bs.forEach((b, k) => {
      b.classList.toggle('on', k === i);
      b.setAttribute('aria-selected', k === i);
      b.tabIndex = k === i ? 0 : -1;
    });
    const [k, , n, d] = G[i];
    $('galC').innerHTML = `<b>${n}</b>${d}`;
    const set = () => {
      for (const [id, p] of [
        ['galI', 'shot'],
        ['galJ', 'phone'],
      ]) {
        const im = $(id);
        im.src = `${p}-plus-${k}.webp`;
        im.alt = `${p === 'phone' ? 'スマホで開いた' : 'おとばこplusの'}「${n}」の画面`;
      }
    };
    if (first || calm) return set();
    B.classList.add('ch0');
    const wide = matchMedia('(min-width:641px)').matches,
      im = new Image();
    im.onload = im.onerror = () => {
      if (now === i) {
        set();
        B.classList.remove('ch0');
      }
    };
    im.src = `${wide ? 'shot' : 'phone'}-plus-${k}.webp`;
  };
  on1(N, (b) => show(+b.dataset.i));
  N.addEventListener('keydown', (e) => {
    const s = {ArrowRight: 1, ArrowLeft: -1}[e.key];
    if (s) {
      e.preventDefault();
      show((now + s + 5) % 5);
      bs[now].focus();
    }
  });
  show(2, true);
});

part('じゅんび', () => {
  let q = [0, 1, 2, 3, 4, 5, ICE, 6, 7],
    p = 'FP',
    till = 15,
    un = [],
    club = '';
  const T = $('pvP'),
    Q = $('pvQ'),
    byName = [...SK].sort((a, b) => JA.compare(a.n, b.n)),
    seen = () => byName.filter((s) => !club || s.cb === club),
    ppl = () => q.filter((x) => !isIce(x));
  $('pvW').innerHTML = [
    ['fair', 'even', '公平に', '滑った回数が少ない人から。同じなら、しばらく滑っていない人が先です。'],
    ['cont', 'cont', '前のつづき', '前回の最後に滑った人の、つぎの人から。時間がきて滑れなかった人にも、番が回ります。'],
    ['lot', 'dice', 'くじ引き', '1番から順に決まっていきます。'],
    ['abc', 'abc', 'あいうえお', '漢字の名前は、よみがなで並びます。'],
    ['ev', 'trophy', '試合・発表会', 'グループに分けて、練習時間と整氷もはさみます。'],
  ]
    .map(([k, i, n, d]) => `<button data-k="${k}">${ic(i)}<b>${n}</b><small>${d}</small></button>`)
    .join('');
  $('pvC').innerHTML = ['', ...new Set(SK.map((s) => s.cb))]
    .map((x) => `<button data-c="${x}" class="${x ? '' : 'on'}" aria-pressed="${!x}">${x || 'すべて'}</button>`)
    .join('');
  const draw = (fx) => {
    const r = plan(q, p, till),
      t0 = Date.now(),
      at = new Map(r.rows.filter((x) => x.no).map((x) => [x.x, x.no]));
    T.innerHTML = seen()
      .map((s) => {
        const n = at.get(s.i);
        return `<button class="pt${n ? ' on' : ''}" data-s="${s.i}" style="--c:${s.c}" aria-pressed="${!!n}">${n ? `<i class="av">${n}</i>` : av(s)}<span><b>${s.n}</b><small>30日で${s.f + s.s}回</small></span><small class="cb">${s.cb}</small></button>`;
      })
      .join('');
    Q.innerHTML = r.rows.length
      ? r.rows
          .map((x, i) => (i === r.cut ? '<li class="cut">ここから先は、時間が足りません</li>' : '') + rowHtml(x, p, t0, r.cut >= 0 && i >= r.cut))
          .join('')
      : '<li class="emp">名前を押すと、ここに順番ができます。</li>';
    Q.classList.toggle('flip', fx === 'flip');
    if (fx === 'flip') setTimeout(() => Q.classList.remove('flip'), 900);
    const e = clock(t0 + r.sec * 1000),
      no = r.cut < 0 ? 0 : r.rows.slice(r.cut).filter((x) => x.no).length;
    $('pvO').innerHTML = !r.n
      ? '<span>まだ、だれも入っていません</span>'
      : `<span>${r.n}人・${Math.round(r.sec / 60)}分</span><span><b class="n end">${e}</b> に終了</span>${till ? `<span class="${no ? 'ng' : 'good'}">${clock(t0 + till * 60000)}までに${no ? `${no}人 入りません` : '間に合います'}</span>` : ''}`;
    $('pvN').textContent = r.n + '人';
    $('pvA').textContent = seen().every((s) => q.includes(s.i)) ? '全員をはずす' : '全員を入れる';
    $('pvU').disabled = !un.length;
    $('pvG').disabled = !r.n;
    $('pvB').innerHTML = ic('ice') + (q.includes(ICE) ? '整氷を外す' : '整氷を入れる');
  };
  const set = (a, fx) => {
      un.push(q);
      if (un.length > 50) un.shift();
      q = a;
      draw(fx);
    },
    back = () => {
      if (un.length) {
        q = un.pop();
        draw();
      }
    };
  const keepIce = (a) => {
    const i = q.indexOf(ICE),
      b = a.slice();
    if (i >= 0) b.splice(Math.min(i, b.length), 0, ICE);
    return b;
  };
  on1(T, (b) => {
    const s = +b.dataset.s;
    set(q.includes(s) ? q.filter((x) => x !== s) : [...q, s]);
    T.querySelector(`[data-s="${s}"]`).focus({preventScroll: true});
  });
  on1($('pvS'), (b) => {
    p = b.dataset.p;
    pick1($('pvS'), b);
    draw('flip');
  });
  on1($('pvT'), (b) => {
    till = +b.dataset.m;
    pick1($('pvT'), b);
    draw();
  });
  $('pvA').onclick = () => {
    const a = seen().map((s) => s.i),
      all = a.every((x) => q.includes(x)),
      b = all ? q.filter((x) => !a.includes(x)) : [...q, ...SK.map((s) => s.i).filter((x) => a.includes(x) && !q.includes(x))];
    set(b.some((x) => !isIce(x)) ? b : []);
  };
  on1($('pvC'), (b) => {
    club = b.dataset.c;
    pick1($('pvC'), b);
    draw();
  });
  $('pvU').onclick = back;
  $('pvB').onclick = () =>
    set(
      q.includes(ICE)
        ? q.filter((x) => !isIce(x))
        : ((a) => {
            a.splice(Math.ceil(a.length * 0.7), 0, ICE);
            return a;
          })(q.slice()),
    );
  dragList(Q, (i, t) => set(mv(q, i, t)));
  on1($('pvW'), async (b) => {
    const a = ppl(),
      k = b.dataset.k;
    if (k === 'ev') return $('ev').scrollIntoView({behavior: calm ? 'auto' : 'smooth', block: 'center'});
    if (a.length < 2) return toast('順番に2人以上いるときに使えます');
    let m = '';
    if (k === 'fair') {
      a.sort((x, y) => SK[x].f + SK[x].s - SK[y].f - SK[y].s);
      m = '滑った回数が少ない人から並べました';
    }
    if (k === 'cont') {
      const i = a.indexOf(4);
      if (i < 0) return toast('前回の最後に滑った そうた が、いまの順番にいません');
      a.push(...a.splice(0, i + 1));
      m = '前回の最後は そうた。そのつぎの人から並べました';
    }
    if (k === 'abc') {
      a.sort((x, y) => JA.compare(SK[x].n, SK[y].n));
      m = 'あいうえお順に並べました';
    }
    if (k === 'lot') {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      m = 'くじ引きで決まりました';
    }
    const nq = keepIce(a);
    if (k === 'lot') await lot(a);
    set(nq, 'flip');
    toast(m, {label: '元に戻す', run: back});
  });
  const lot = (a) =>
    calm
      ? Promise.resolve()
      : new Promise((res) => {
          const L = $('pvL');
          L.hidden = false;
          L.innerHTML = `<h4>くじ引き</h4><div class="lotg">${a.map((_, i) => `<div><i>${i + 1}</i><b></b></div>`).join('')}</div>`;
          const cs = $$('.lotg div', L),
            t0 = performance.now() + 500,
            end = () => {
              clearInterval(iv);
              L.hidden = true;
              res();
            },
            iv = setInterval(() => {
              const k = Math.floor((performance.now() - t0) / 230);
              cs.forEach((c, i) => {
                const b = c.lastChild;
                if (i <= k) {
                  if (!c.classList.contains('ok')) {
                    c.classList.add('ok');
                    b.textContent = SK[a[i]].n;
                  }
                } else b.textContent = SK[a[Math.floor(Math.random() * a.length)]].n;
              });
              if (k > a.length + 2) end();
            }, 60);
          L.onclick = end;
        });
  $('pvG').onclick = () => {
    P.order(ppl(), p);
    P.go(0);
    $('top').scrollIntoView({behavior: calm ? 'auto' : 'smooth'});
  };
  draw();
  setInterval(() => {
    if (!Q.classList.contains('drg') && !$('pv').contains(document.activeElement)) draw();
  }, 20000);
});

part('部分練習', () => {
  const NM = ['スピン', 'ジャンプ', '見せ場', 'さいご'],
    cv = $('cuW').querySelector('canvas'),
    D = SONG[0].d,
    mine = () => {
      const c = P.cur();
      return !!c && c.s.i === 0 && c.pg === 'FP';
    },
    T = () => (mine() ? P.t() : 0);
  let key = '';
  const end = (i) => (i < CUE.length - 1 ? CUE[i + 1].t : D - 0.3),
    tick = () => {
      if (!see.on) return;
      const t = T(),
        u = t / D;
      $('cuT').textContent = `${fmt(t)} / ${fmt(D)}`;
      $('cuP').style.left = u * 100 + '%';
      const k = Math.round(u * cv.clientWidth) + '|' + cv.clientWidth + document.documentElement.dataset.tint;
      if (k !== key) {
        key = k;
        paintWave(cv, SONG[0].w, {at: Math.max(u, 0.0001), step: 5});
      }
    },
    see = eye($('cue'), tick);
  const draw = () => {
    const S = P.S,
      me = mine(),
      on = me && (S.st === 'play' || S.st === 'load');
    $('cuG').innerHTML = ic(on ? 'pause' : 'play') + `<span>${on ? '一時停止' : me ? 'つづきから' : '流す'}</span>`;
    $('cuB').disabled = !me;
    $('cuA').disabled = !me || CUE.length >= 12;
    const lp = (i) => me && S.loop && Math.abs(S.loop.a - CUE[i].t) < 0.1;
    $('cuF').innerHTML = CUE.map(
      (c, i) =>
        `${lp(i) ? `<div class="lpz" style="left:${(c.t / D) * 100}%;width:${((end(i) - c.t) / D) * 100}%"></div>` : ''}<button data-i="${i}" style="left:${(c.t / D) * 100}%" aria-label="「${c.n}」から流す"><span>${c.n}</span></button>`,
    ).join('');
    $('cuL').innerHTML = CUE.map(
      (c, i) =>
        `<div class="cui"><button class="pl" data-i="${i}">${ic('play')}${c.n}<span class="n">${fmtR(c.t)}</span></button><button class="lo${lp(i) ? ' on' : ''}" data-l="${i}" aria-pressed="${!!lp(i)}" aria-label="「${c.n}」の区間をくり返す">${ic('loop')}<span>くり返す</span></button>${i > 1 || CUE.length > 2 ? `<button class="rm" data-x="${i}" aria-label="「${c.n}」を消す">${ic('x')}</button>` : ''}</div>`,
    ).join('');
    pick1(
      $('cuS'),
      $$('button', $('cuS')).find((b) => +b.dataset.v === (me ? S.tempo : 1)),
    );
    tick();
  };
  const from = (i) => P.who(0, 'FP', CUE[i].t);
  on1($('cuF'), (b) => from(+b.dataset.i));
  on1($('cuL'), (b) => {
    const {i, l, x} = b.dataset;
    if (i) from(+i);
    if (l) {
      const k = +l,
        on = mine() && P.S.loop && Math.abs(P.S.loop.a - CUE[k].t) < 0.1;
      on ? P.loop(null) : P.who(0, 'FP', CUE[k].t, {a: CUE[k].t, b: end(k)});
    }
    if (x) {
      CUE.splice(+x, 1);
      P.loop(null);
      draw();
      drawCues();
    }
  });
  $('cuW').addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    const r = $('cuW').getBoundingClientRect();
    P.who(0, 'FP', cl((e.clientX - r.left) / r.width) * (D - 1));
  });
  $('cuG').onclick = () => (mine() ? P.toggle() : P.who(0, 'FP', 0));
  $('cuB').onclick = () => P.seek(P.t() - 5);
  $('cuA').onclick = () => {
    const t = Math.round(P.t() * 10) / 10;
    if (CUE.some((c) => Math.abs(c.t - t) < 0.6)) return toast('すぐ近くに、もうしるしがあります');
    const n = NM.find((x) => !CUE.some((c) => c.n === x)) || 'しるし';
    CUE.push({t, n});
    CUE.sort((a, b) => a.t - b.t);
    draw();
    drawCues();
    toast(`${fmt(t)} に「${n}」のしるしを付けました`);
  };
  on1($('cuS'), (b) => {
    const v = +b.dataset.v;
    if (!mine()) P.who(0, 'FP', CUE[0].t);
    P.tempo(v);
  });
  P.on(draw);
  P.tick(tick);
  new ResizeObserver(() => {
    key = '';
    tick();
  }).observe(cv);
});

part('きろく', () => {
  const L = $('recL'),
    mx = Math.max(...SK.map((s) => s.f + s.s)),
    sum = (s) => s.f + s.s;
  L.innerHTML = SK.map(
    (s) =>
      `<div class="rci" data-s="${s.i}">${av(s)}<span>${s.n}</span><span class="bar" role="img" aria-label="フリー${s.f}回、ショート${s.s}回"><i style="width:${(s.f / mx) * 100}%"></i>${s.s ? `<i style="width:${(s.s / mx) * 100}%"></i>` : ''}</span><b>${sum(s)}<small>回</small></b></div>`,
  ).join('');
  const go = (v) => {
    const rs = $$('.rci', L),
      y0 = new Map(rs.map((r) => [r, r.offsetTop])),
      f = {
        many: (a, b) => sum(b) - sum(a) || JA.compare(a.n, b.n),
        few: (a, b) => sum(a) - sum(b) || JA.compare(a.n, b.n),
        name: (a, b) => JA.compare(a.n, b.n),
      }[v];
    [...SK].sort(f).forEach((s) => L.append(rs.find((r) => +r.dataset.s === s.i)));
    if (!calm)
      rs.forEach((r) => {
        const d = y0.get(r) - r.offsetTop;
        if (d) r.animate([{transform: `translateY(${d}px)`}, {transform: 'none'}], {duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)'});
      });
  };
  on1($('recS'), (b) => {
    pick1($('recS'), b);
    go(b.dataset.v);
  });
  go('many');
});

part('リンクボード', () => {
  // 上の曲かけと同じ中身を、もう1枚に大きく出す
  const box = $('bRink'),
    R = Rink(box, 260, 0),
    n = $('bNow');
  let key = '';
  const tick = () => {
      if (!see.on) return;
      const c = P.cur(),
        t = P.t(),
        d = P.dur();
      R.prog(c ? cl(t / d) : 0);
      const r = n.querySelector('.rest');
      if (r) r.textContent = fmt(restOf());
    },
    see = eye(box, tick);
  P.on((S) => {
    const c = P.cur() || {k: 0, s: SK[0], pg: 'FP', song: 0},
      k = JSON.stringify([c.s.i, c.pg, S.st, S.tempo, !!S.loop, S.order, S.pg]);
    if (k !== key) {
      key = k;
      n.innerHTML = nowHtml(c, {big: 1, idle: !P.cur()});
      const a = P.cur() ? [P.after(1), P.after(2)] : [1, 2].map((i) => ({s: SK[i], pg: 'FP', song: SK[i].fp}));
      $('bNext').innerHTML = a
        .map(
          (x, i) =>
            `<div class="af"><span>${i ? 'そのつぎ' : 'つぎ'}</span><b>${x.s.n}</b><small>${pg(x.pg)}<em>${SONG[x.song].t}</em></small></div>`,
        )
        .join('');
      R.show(P.cur() ? c.song : null, c.s.c, P.cur() ? c.pg : '');
      document.querySelector('.tvh b').textContent = c.s.cb;
    }
    const on = S.st === 'play' || S.st === 'load';
    $('bdG').innerHTML = ic(on ? 'pause' : 'play') + `<span>${on ? '一時停止' : P.cur() ? 'つづきから流す' : '流して、ここにも出す'}</span>`;
    tick();
  });
  P.tick(tick);
  $('bdG').onclick = () => P.toggle();
});

part('試合', () => {
  // アプリと同じ分け方。人数の差が1人までになるよう、後ろのグループを多くする
  const f = {n: 24, g: 6, w: 6, ice: 2, im: 10, s: 180},
    C = $('evC'),
    st = (k, v) =>
      `<span class="stp"><button data-k="${k}" data-d="-1" aria-label="減らす">−</button><b>${v}</b><button data-k="${k}" data-d="1" aria-label="増やす">+</button></span>`;
  const draw = () => {
    const k = Math.max(1, Math.ceil(f.n / f.g)),
      base = Math.floor(f.n / k),
      ex = f.n % k,
      G = Array.from({length: k}, (_, i) => base + (i >= k - ex ? 1 : 0));
    let t = 10 * 3600,
      no = 1;
    const row = [],
      hm = (s) => Math.floor(s / 3600) + ':' + pad2(Math.floor(s / 60) % 60),
      add = (s, h) => {
        row.push(`<div class="evg"><span>${hm(t)}</span><div class="ln">${h}</div></div>`);
        t += s;
      };
    G.forEach((m, i) => {
      if (i && f.ice && i % f.ice === 0) add(f.im * 60, `<i class="ic" style="flex:1">${ic('ice')}整氷 ${f.im}分</i>`);
      const sk = m * (f.s + 30),
        a = f.w * 60;
      add(
        a + sk,
        `${a ? `<i class="wm" style="flex:${Math.max(a, 300)} 0 0">練習<small>${f.w}分</small></i>` : ''}<i style="flex:${Math.max(sk, 700)} 0 0">第${i + 1}グループ<small>${no}〜${no + m - 1}番 ${m}人・${Math.round(sk / 60)}分</small></i>`,
      );
      no += m;
    });
    const all = t - 36000,
      h = Math.floor(all / 3600),
      mi = Math.round(all / 60) % 60;
    $('evS').textContent = `${k}グループ・${f.n}人で、およそ${h ? h + '時間' : ''}${mi}分`;
    $('evL').innerHTML =
      row.join('') + `<div class="evg"><span>${hm(t)}</span><div class="ln" style="align-items:center;font-weight:700">おわり</div></div>`;
    for (const [id, v] of [
      ['g', f.g + '人'],
      ['w', f.w ? f.w + '分' : 'なし'],
      ['im', f.im + '分'],
      ['s', fmt(f.s)],
    ])
      C.querySelector(`[data-r="${id}"] .stp b`).textContent = v;
    $('evN').textContent = f.n + '人';
    C.querySelector('[data-r="gd"]').textContent = G.join('・') + '人に分けます';
    C.querySelector('[data-r="im"]').hidden = !f.ice;
  };
  C.innerHTML = `<label>出る人<b id="evN"></b><input class="sl" type="range" id="evR" min="6" max="48" value="${f.n}"></label><div class="rw" data-r="g"><span>1グループの人数<small data-r="gd"></small></span>${st('g')}</div><div class="rw" data-r="w"><span>グループごとの練習時間<small>滑る前に、全員で練習する時間です</small></span>${st('w')}</div><div class="rw"><span>整氷</span><div class="seg" id="evI" role="group" aria-label="整氷">${[
    [0, 'なし'],
    [1, '毎回'],
    [2, '2つごと'],
    [3, '3つごと'],
  ]
    .map(([v, n]) => `<button data-v="${v}" class="${v === 2 ? 'on' : ''}" aria-pressed="${v === 2}">${n}</button>`)
    .join(
      '',
    )}</div></div><div class="rw" data-r="im"><span>整氷の長さ</span>${st('im')}</div><div class="rw" data-r="s"><span>1人の曲<small>呼び出しの30秒も足します</small></span>${st('s')}</div>`;
  const LM = {g: [2, 12, 1], w: [0, 15, 1], im: [5, 30, 1], s: [60, 270, 10]};
  C.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    const [a, z, q] = LM[b.dataset.k];
    f[b.dataset.k] = cl(f[b.dataset.k] + b.dataset.d * q, a, z);
    draw();
  });
  on1($('evI'), (b) => {
    f.ice = +b.dataset.v;
    pick1($('evI'), b);
    draw();
  });
  const r = $('evR');
  r.oninput = () => {
    f.n = +r.value;
    fillR(r);
    draw();
  };
  fillR(r);
  draw();
  // 本番:1人ずつ呼んで30秒を数え、位置についたら流す(アプリの「呼び出し中」と同じ流れ)
  const H = $('evH');
  let k = 0,
    at = 0,
    iv = 0,
    st0 = 'wait';
  const left = () => Math.max(0, 30 - (Date.now() - at) / 1000),
    mine = () => {
      const c = P.cur();
      return !!c && st0 === 'play' && c.s.i === k;
    };
  H.innerHTML = `<div class="hr"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="hp" cx="50" cy="50" r="44" pathLength="100"/></svg><b class="n">30</b><small>秒</small></div><div class="ht"><small></small><b></b><p></p></div><div class="hb"></div>`;
  const num = H.querySelector('.hr b'),
    ring = H.querySelector('.hp'),
    [lab, nm] = H.querySelectorAll('.ht small,.ht b'),
    tx = H.querySelector('.ht p'),
    bx = H.querySelector('.hb');
  const tick = () => {
    const x = st0 === 'call' ? left() : 30;
    num.textContent = Math.ceil(x - 0.02);
    ring.style.strokeDasharray = `${(x / 30) * 100} 100`;
    H.classList.toggle('late', st0 === 'call' && x < 10);
    if (st0 === 'call' && x <= 0) {
      clearInterval(iv);
      tx.textContent = '30秒たちました。もう一度呼ぶか、そのまま流せます。';
    }
  };
  const show = () => {
    const s = SK[k];
    H.dataset.st = st0;
    lab.textContent = st0 === 'call' ? '呼び出し中' : st0 === 'play' ? '滑っています' : '本番の画面';
    nm.innerHTML = `${k + 1}番 ${s.n}<i>${s.cb}</i>`;
    tx.textContent =
      st0 === 'call'
        ? '位置についたら「流す」を押します。'
        : st0 === 'play'
          ? '終わると止まって、つぎの人を待ちます。'
          : '1人終わるごとに止まり、つぎの人を呼びます。';
    bx.innerHTML =
      st0 === 'call'
        ? `<button class="q" data-h="call">もう一度呼ぶ</button><button class="go" data-h="go">${ic('play')}流す</button>`
        : st0 === 'play'
          ? `<button class="go" data-h="next">${ic('next')}つぎの人を呼ぶ</button>`
          : `<button class="go" data-h="call">${ic('horn')}呼び出す</button>`;
    tick();
  };
  const call = () => {
    at = Date.now();
    st0 = 'call';
    show();
    clearInterval(iv);
    iv = setInterval(tick, 200);
  };
  on1(H, (b) => {
    const h = b.dataset.h;
    if (h === 'call') call();
    if (h === 'go') {
      clearInterval(iv);
      st0 = 'play';
      show();
      P.who(k, 'FP', 0);
    }
    if (h === 'next') {
      if (mine()) P.stop();
      k = (k + 1) % SK.length;
      call();
    }
    H.querySelector('.hb .go')?.focus({preventScroll: true});
  });
  show();
  P.on((S) => {
    if (st0 !== 'play') return;
    const c = P.cur();
    if (S.st === 'gap' && c?.s.i === k) {
      k = (k + 1) % SK.length;
      call();
      setTimeout(() => P.stop());
    } else if (S.st === 'idle' || (c && c.s.i !== k)) {
      st0 = 'wait';
      show();
    }
  });
});

part('名前コール', () => {
  const b = $('calB'),
    L = [
      [0, 'FP'],
      [1, 'SP'],
      [2, 'FP'],
      [5, 'SP'],
    ];
  let k = 0;
  if (!('speechSynthesis' in window)) {
    b.hidden = true;
    return;
  }
  speechSynthesis.getVoices();
  b.onclick = () => {
    const [s, p] = L[k++ % L.length],
      m = `${SK[s].n}さん、${p === 'FP' ? 'フリー' : 'ショート'}です。`;
    $('calT').textContent = m;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(m),
      v = speechSynthesis.getVoices().filter((x) => /^ja/i.test(x.lang));
    u.lang = 'ja-JP';
    u.rate = 0.95;
    if (v.length) u.voice = v.find((x) => x.localService) || v[0];
    let ok = false;
    u.onstart = () => {
      ok = true;
    };
    speechSynthesis.speak(u);
    setTimeout(() => {
      if (!ok) toast('この端末では、日本語の声を出せませんでした');
    }, 2500);
  };
});
part('音量そろえ', () => {
  const H = [88, 36, 64, 94, 28, 76, 52, 44],
    B = $('lvB');
  B.innerHTML = H.map(() => '<i></i>').join('');
  const go = (v) =>
    [...B.children].forEach((e, i) => {
      e.style.setProperty('--h', v ? 60 : H[i]);
      e.style.background = v || Math.abs(H[i] - 60) < 14 ? '' : H[i] > 60 ? 'var(--ink)' : 'var(--line2)';
    });
  on1($('lvS'), (b) => {
    pick1($('lvS'), b);
    go(+b.dataset.v);
  });
  go(1);
});

/* ========== 画面のコード・端末・くらべる ========== */
part('画面のコード', () => {
  const c = $('cdC'),
    g = c.getContext('2d'),
    n = 11,
    m = 15,
    z = 14,
    C = ['#000', '#ff2b2b', '#16e0e6', '#fff'],
    put = (x, y) => {
      g.fillStyle = C[(Math.random() * 4) | 0];
      g.fillRect(x * z, y * z, z, z);
    };
  for (let x = 0; x < n; x++) for (let y = 0; y < m; y++) put(x, y);
  const mark = (x, y) => {
      g.fillStyle = '#fff';
      g.fillRect(x * z, y * z, z * 3, z * 3);
      g.fillStyle = '#000';
      g.fillRect(x * z + 4, y * z + 4, z * 3 - 8, z * 3 - 8);
      g.fillStyle = '#fff';
      g.fillRect(x * z + 13, y * z + 13, z * 3 - 26, z * 3 - 26);
    },
    marks = () => {
      mark(0, 0);
      mark(n - 3, 0);
      mark(0, m - 3);
    };
  marks();
  let u = 0.42,
    last = 0;
  $('cdB').style.width = u * 100 + '%';
  if (calm) return; // 点滅にならないよう、少しずつ、ゆっくり替える
  whileSeen(c, (t) => {
    if (t - last < 420) return;
    last = t;
    for (let i = 0; i < 16; i++) put((Math.random() * n) | 0, (Math.random() * m) | 0);
    marks();
    u += 0.022;
    if (u > 1.12) u = 0;
    $('cdB').style.width = Math.min(1, u) * 100 + '%';
    $('cdN').textContent = u >= 1 ? '受け取りました' : '受け取り中';
  });
});
part('はじめかた', () => {
  const N = $('stN'),
    b = $$('button', N),
    show = (i) =>
      b.forEach((x, k) => {
        x.setAttribute('aria-selected', k === i);
        x.tabIndex = k === i ? 0 : -1;
        $('tp' + k).hidden = k !== i;
      });
  b.forEach((x, i) => {
    x.onclick = () => show(i);
  });
  N.addEventListener('keydown', (e) => {
    const s = {ArrowRight: 1, ArrowLeft: -1}[e.key];
    if (!s) return;
    e.preventDefault();
    const i = (b.indexOf(document.activeElement) + s + 4) % 4;
    show(i);
    b[i].focus();
  });
  const u = navigator.userAgent;
  if (/iP(hone|ad|od)/.test(u) || (/Mac/.test(u) && navigator.maxTouchPoints > 1)) show(2);
  else if (/Android/.test(u)) show(3);
  else if (/Windows|Macintosh/.test(u)) show(1);
});
part('くらべる', () => {
  $('cmpO').onchange = (e) => $('cmp').classList.toggle('df', e.target.checked);
});

part('条文', () => {
  // ライセンスの文は、ページの中で開く
  const a = $('licA'),
    d = $('lic');
  if (!d.showModal) return;
  a.onclick = async (e) => {
    e.preventDefault();
    const t = d.querySelector('pre');
    if (!t.textContent)
      try {
        const r = await fetch('LICENSES.txt');
        if (!r.ok) throw 0;
        t.textContent = await r.text();
      } catch {
        t.textContent = 'いまは開けませんでした。SIL Open Font License 1.1 の全文は openfontlicense.org で読めます。';
      }
    d.showModal();
  };
  d.onclick = (e) => {
    if (e.target === d || e.target.closest('button')) d.close();
  };
});

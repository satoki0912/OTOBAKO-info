// 起動の演出。アプリを開いたときと同じ絵を、ページの章のはじまりで見せる。
//   Opening.alpha … 青と赤の2本のエッジが名前の下を通り、1本になって α を描く(おとばこα)
//   Opening.sound … 金の刃が真ん中を切り、OTOBAKO sound が開く(おとばこα・plus)
//   Opening.plus  … 青と赤のエッジが別々の方向から来て、交わって ＋ になる(おとばこplus)
// どれも play() で最初から流し、終わったら最後の1枚のまま止まる。動きを減らす設定の端末では、最後の1枚だけを出す。
'use strict';
const Opening = (() => {
  // 「OTOBAKO」の字。[左端, 形]。高さは 0〜48
  const O =
    'M31.5 0C54.65 0 63 6.36 63 24C63 41.64 54.65 48 31.5 48C8.35 48 0 41.64 0 24C0 6.36 8.35 0 31.5 0ZM31.5 8.3C16.31 8.3 9.8 13.01 9.8 24C9.8 34.99 16.31 39.7 31.5 39.7C46.69 39.7 53.2 34.99 53.2 24C53.2 13.01 46.69 8.3 31.5 8.3Z';
  const GL = [
      [0, O],
      [67.6, 'M0 0H48V8.3H28.9V48H19.1V8.3H0Z'],
      [120.2, O],
      [
        192.6,
        'M0 0H26.5C39.5 0 44.8 4 44.8 12C44.8 17.4 42.3 21 37.2 22.6C44.9 23.9 48.8 28 48.8 34.6C48.8 43.6 42.4 48 28.5 48H0ZM9.8 7.9V19.5H27.2C32.9 19.5 35.2 17.8 35.2 13.7C35.2 9.6 32.9 7.9 27.2 7.9ZM9.8 27V40.1H28C35.8 40.1 39 38.2 39 33.5C39 28.9 35.8 27 28 27Z',
      ],
      [244.6, 'M0 48L22.3 0H33.7L56 48H45.2L40.5 37.6H15.5L10.8 48ZM18.9 30H37.1L28 9.8Z'],
      [308, 'M0 0H9.8V20.4L33.2 0H47.4L24.3 20L49.2 48H36.7L17.3 26L9.8 32.5V48H0Z'],
      [359.8, O],
    ],
    NW = 422.8;
  // 「sound」の字と、その左を走る刃
  const SD = [
      [
        275.14,
        'M21.7 0V3.9H8.6C5.6 3.9 4.3 4.7 4.3 7C4.3 9.2 5.6 10.05 8.6 10.05H14C19.8 10.05 22.5 12.6 22.5 17C22.5 21.6 19.8 24 14 24H.6V20.1H13.9C16.9 20.1 18.2 19.3 18.2 17C18.2 14.8 16.9 13.95 13.9 13.95H8.5C2.7 13.95 0 11.4 0 7C0 2.4 2.7 0 8.5 0Z',
      ],
      [
        304.58,
        'M12.5 0C21.25 0 25 3.6 25 12C25 20.4 21.25 24 12.5 24C3.75 24 0 20.4 0 12C0 3.6 3.75 0 12.5 0ZM12.5 3.9C7.09 3.9 4.3 6.65 4.3 12C4.3 17.35 7.09 20.1 12.5 20.1C17.91 20.1 20.7 17.35 20.7 12C20.7 6.65 17.91 3.9 12.5 3.9Z',
      ],
      [336.32, 'M0 0H4.3V12C4.3 18.9 6.9 20.1 12.5 20.1C18.1 20.1 20.7 18.9 20.7 12V0H25V12C25 21.8 20.4 24 12.5 24C4.6 24 0 21.8 0 12Z'],
      [368.06, 'M25 24H20.7V12C20.7 5.1 18.1 3.9 12.5 3.9C6.9 3.9 4.3 5.1 4.3 12V24H0V12C0 2.2 4.6 0 12.5 0C20.4 0 25 2.2 25 12Z'],
      [
        399.8,
        'M25 -11V24H12.5C3.75 24 0 20.4 0 12C0 3.6 3.75 0 12.5 0H20.7V-11ZM20.7 3.9H12.5C7.09 3.9 4.3 6.65 4.3 12C4.3 17.35 7.09 20.1 12.5 20.1H20.7Z',
      ],
    ],
    LN = 'M0 79L258.54 77.1H260.14L258.54 80.9Z',
    LX = 260.14;
  // きせかえごとの色(αの演出と同じ)
  const TINT = {
    ice: ['#7dbcff', '#a9cdec', '#4a9dff', '#6db4ff', '#86c2f6', '#bfe0ff'],
    aurora: ['#23d4ac', '#97d8c3', '#0db592', '#11cca5', '#5ad4b2', '#adebd6'],
    sakura: ['#ff8eba', '#f3b3ca', '#fe4da0', '#fd7fb3', '#fd97be', '#feccdd'],
    twilight: ['#b9a9fc', '#c9bff8', '#a083fd', '#b19eff', '#bdaefd', '#dcd6ff'],
    noir: ['#b4b7bc', '#c7c8ca', '#989ca2', '#acafb4', '#b9bbbf', '#dadcde'],
    gold: ['#d7af7a', '#d9c5ab', '#c78f3c', '#d3a66a', '#d7b58a', '#ecd8bf'],
  };
  const cl = (x) => Math.max(0, Math.min(1, x)),
    out = (x, n = 3) => 1 - Math.pow(1 - cl(x), n),
    calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

  // 絵を描く台。box の中に canvas を1枚置き、大きさが変わったら最後の絵を描き直す
  function stage(box, scene) {
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    box.prepend(cv);
    const g = cv.getContext('2d');
    let W = 0,
      H = 0,
      dpr = 1,
      raf = 0,
      S = null,
      done = false;
    const fit = () => {
      W = box.clientWidth;
      H = box.clientHeight;
      dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
    };
    const still = () => {
      cancelAnimationFrame(raf);
      if (!box.clientWidth) return;
      fit();
      S = scene(g, W, H, dpr, box);
      S.still();
      done = true;
    };
    function play() {
      cancelAnimationFrame(raf);
      if (!box.clientWidth) return;
      if (calm()) return still();
      fit();
      S = scene(g, W, H, dpr, box);
      done = false;
      let last = 0,
        t = 0;
      const f = (now) => {
        const dt = last ? Math.min(34, now - last) : 0;
        last = now;
        t += dt;
        if (S.frame(t, dt)) raf = requestAnimationFrame(f);
        else done = true;
      };
      raf = requestAnimationFrame(f);
    }
    new ResizeObserver(() => {
      if (done && (box.clientWidth !== W || box.clientHeight !== H)) still();
    }).observe(box);
    return {
      play,
      still,
      wait() {
        fit();
      },
    };
  }
  // 削れた氷のつぶ
  function snow(max) {
    const p = [];
    return {
      add(x, y, vx, vy, life, r) {
        if (p.length >= max) p.shift();
        p.push({x, y, vx, vy, l: life, m: life, r});
      },
      draw(g, dt, drag, col) {
        const s = dt / 1000,
          k = Math.pow(drag, s);
        g.fillStyle = col;
        for (let i = p.length; i--;) {
          const o = p[i];
          o.l -= s;
          if (o.l <= 0) {
            p.splice(i, 1);
            continue;
          }
          o.x += o.vx * s;
          o.y += o.vy * s;
          o.vx *= k;
          o.vy *= k;
          const q = cl(o.l / o.m);
          g.globalAlpha = q;
          g.beginPath();
          g.arc(o.x, o.y, o.r * (0.6 + 0.4 * q), 0, 7);
          g.fill();
        }
        g.globalAlpha = 1;
        return p.length;
      },
    };
  }
  const glyphs = () => GL.map((d) => new Path2D(d[1]));

  /* ---------- おとばこα ---------- */
  // 1本の道。最後に α を描く
  const A = (x, y) => [569 + (x - 411) * 0.7, 111 + (y - 117) * 0.7];
  const road = (x0) => [
    [x0, 176],
    [x0 * 0.45, 150],
    [-70, 134],
    [110, 132],
    [330, 130],
    [560, 137],
    [686, 137],
    [730, 137],
    [763, 133],
    A(664, 117),
    A(620, 68),
    A(540, -30),
    A(486, -30),
    A(440, -30),
    A(411, 6),
    A(411, 46),
    A(411, 87),
    A(438, 117),
    A(482, 117),
    A(546, 117),
    A(602, 38),
    A(638, -58),
  ];
  function sample(P) {
    // 等間隔の点に直し、曲がり具合(=傾き)と、そこを通る時刻を求める
    const q = [],
      S = 90;
    for (let i = 0; i + 3 < P.length; i += 3)
      for (let k = i ? 1 : 0; k <= S; k++) {
        const t = k / S,
          u = 1 - t,
          a = u * u * u,
          b = 3 * u * u * t,
          c = 3 * u * t * t,
          d = t * t * t;
        q.push([0, 1].map((j) => a * P[i][j] + b * P[i + 1][j] + c * P[i + 2][j] + d * P[i + 3][j]));
      }
    const pts = [q[0]];
    let need = 1.6,
      prev = q[0];
    for (let i = 1; i < q.length; i++) {
      let [x, y] = prev,
        dx = q[i][0] - x,
        dy = q[i][1] - y,
        L = Math.hypot(dx, dy);
      while (L >= need) {
        x += (dx / L) * need;
        y += (dy / L) * need;
        pts.push([x, y]);
        dx = q[i][0] - x;
        dy = q[i][1] - y;
        L = Math.hypot(dx, dy);
        need = 1.6;
      }
      prev = [x, y];
      if (L > 0) {
        need -= L;
        prev = q[i];
      }
      if (need <= 0) need = 1.6;
    }
    const n = pts.length,
      X = new Float32Array(n),
      Y = new Float32Array(n),
      NX = new Float32Array(n),
      NY = new Float32Array(n),
      K = new Float32Array(n),
      T = new Float32Array(n),
      R = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      X[i] = pts[i][0];
      Y[i] = pts[i][1];
      const a = pts[Math.max(0, i - 3)],
        b = pts[Math.min(n - 1, i + 3)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      NX[i] = -(b[1] - a[1]) / l;
      NY[i] = (b[0] - a[0]) / l;
    }
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 5),
        b = Math.min(n - 1, i + 5);
      R[i] = ((NX[a] * NY[b] - NY[a] * NX[b]) / ((b - a) * 1.6)) * 80;
    }
    for (let i = 0; i < n; i++) {
      let s = 0,
        c = 0;
      for (let j = Math.max(0, i - 22); j <= Math.min(n - 1, i + 22); j++) {
        s += R[j];
        c++;
      }
      K[i] = Math.max(-1, Math.min(1, s / c));
    }
    let s = 0;
    for (let i = 0; i < n; i++) {
      s += 0.72 + Math.abs(K[i]) * 0.95 - (i > n - 90 ? (0.5 * (i - n + 90)) / 90 : 0);
      T[i] = s;
    }
    for (let i = 0; i < n; i++) T[i] /= s;
    return {n, X, Y, NX, NY, K, T};
  }
  function alphaScene(b, W, H, dpr, box) {
    const [hot, low, sh, gl, cv, pb] = TINT[document.documentElement.dataset.tint] || TINT.ice,
      DRAW = 1700,
      bx = [-2, -12, 768, 146],
      bw = bx[2] - bx[0],
      bh = bx[3] - bx[1];
    const z = Math.min((W * 0.8) / bw, (H * 0.56) / bh),
      ox = W / 2 - (bx[0] + bw / 2) * z,
      oy = H * 0.5 - (bx[1] + bh / 2) * z,
      P = road(-ox / z - 60),
      C = sample(P),
      n = C.n;
    const ca = document.createElement('canvas');
    ca.width = b.canvas.width;
    ca.height = b.canvas.height;
    const a = ca.getContext('2d'),
      unit = (g) => g.setTransform(z * dpr, 0, 0, z * dpr, ox * dpr, oy * dpr);
    unit(a);
    a.lineCap = 'round';
    a.lineJoin = 'round';
    const glyph = glyphs(),
      ns = 545 / NW,
      ny = 104 - 48 * ns,
      face = b.createLinearGradient(0, 0, 0, 48);
    face.addColorStop(0, '#fff');
    face.addColorStop(0.55, '#fff');
    face.addColorStop(1, low);
    const ice = snow(420),
      dim = box.querySelector('.dim'),
      light = (x, y, s) => {
        if (dim) dim.style.transform = `translate(${x - W / 2}px,${y - H / 2}px) scale(${s})`;
      };
    const seg = (i, o, w, col) => {
      a.strokeStyle = col;
      a.lineWidth = w;
      a.beginPath();
      a.moveTo(C.X[i - 1] + C.NX[i - 1] * o, C.Y[i - 1] + C.NY[i - 1] * o);
      a.lineTo(C.X[i] + C.NX[i] * o, C.Y[i] + C.NY[i] * o);
      a.stroke();
    };
    const af = A(664, 117);
    let fuse = 0;
    for (let i = 0, m = 1e9; i < n; i++) {
      const d = Math.hypot(C.X[i] - af[0], C.Y[i] - af[1]);
      if (d < m) {
        m = d;
        fuse = i;
      }
    } // U字に返す所で、2本が1本になる
    const deep = (i) => {
        const l = cl((i - fuse + 44) / 40);
        return l * l * (3 - 2 * l);
      },
      wid = (i) => deep(i) * (0.16 + 0.84 * Math.sqrt(cl((n - 1 - i) / 60))) * (0.86 + 0.34 * Math.abs(C.K[i]));
    const chip = (i) => {
      const k = C.K[i],
        w = Math.abs(k);
      if (w < 0.25 || Math.random() > 0.8) return;
      const o = -Math.sign(k) * (8 + Math.random() * Math.random() * 16);
      a.fillStyle = '#e6f4ff';
      a.globalAlpha = 0.18 + Math.random() * 0.4;
      a.beginPath();
      a.arc(C.X[i] + C.NX[i] * o, C.Y[i] + C.NY[i] * o, 0.3 + Math.random() * 0.75, 0, 7);
      a.fill();
      a.globalAlpha = 1;
    };
    const carve = (f, e) => {
      // 影・青・白を分けて重ね、継ぎ目を出さない
      for (let i = f; i < e; i++) {
        const d = deep(i),
          of = 3.1 * (1 - d);
        if (d < 1) {
          a.globalAlpha = 1 - d * d;
          seg(i, -of, 1.8, '#5aa8ff');
          seg(i, of, 1.8, '#ff5470');
          a.globalAlpha = 1;
        }
        if (d) seg(i, 2.8, 15 * wid(i), 'rgba(2,10,24,.075)');
      }
      for (let i = Math.max(1, f - 7); i < e; i++) if (deep(i)) seg(i, 0, 13 * wid(i), cv);
      for (let i = Math.max(1, f - 15); i < e; i++) if (deep(i)) seg(i, -0.8, 9.8 * wid(i), '#fff');
      for (let i = Math.max(1, f - 22); i < e; i++) if (deep(i) > 0.6) seg(i, 1.5 * wid(i), 0.8, cv);
      for (let i = f; i < e; i++) chip(i);
    };
    const hit = GL.map((_, k) => {
      let i = 0;
      while (i < n && !(C.X[i] > (GL[k][0] + 28) * ns)) i++;
      return C.T[Math.min(n - 1, i)];
    }); // 名前は、刃が下を通った瞬間に立ち上がる
    const letters = (tm, shine) =>
      GL.forEach(([gx], k) => {
        const q = (tm - hit[k] * DRAW) / 330;
        if (q <= 0) return;
        const e = out(q, 4),
          ink = (c) => {
            b.fillStyle = c;
            b.fill(glyph[k]);
          };
        b.save();
        b.beginPath();
        b.rect(-20, -60, 900, 186);
        b.clip();
        b.translate(gx * ns, ny + (1 - e) * 92);
        b.scale(ns, ns);
        ink(face);
        if (q < 1.6) {
          b.globalAlpha = 1 - cl(q / 1.6);
          ink(hot);
          b.globalAlpha = 1;
        }
        if (shine > 0 && shine < 1) {
          const x = -120 + shine * 720 - gx,
            s = b.createLinearGradient(x, 0, x + 90, 30);
          s.addColorStop(0, sh + '00');
          s.addColorStop(0.5, sh);
          s.addColorStop(1, sh + '00');
          ink(s);
        }
        b.restore();
      });
    const base = () => {
      b.setTransform(1, 0, 0, 1, 0, 0);
      b.clearRect(0, 0, b.canvas.width, b.canvas.height);
      b.drawImage(ca, 0, 0);
      unit(b);
    };
    let at = 1,
      burst = false,
      lx = null,
      ly = null;
    return {
      still() {
        carve(1, n);
        base();
        letters(9e9, 0);
        light(W / 2, H / 2, 1.7);
      },
      frame(tm, dt) {
        const u = cl(tm / DRAW);
        let e = at;
        while (e < n && C.T[e] <= u) e++;
        if (e > at) carve(at, e);
        for (let i = at; i < e; i++)
          for (let k = i > fuse - 40 ? 2 : 1; k--;) {
            const w = Math.abs(C.K[i]);
            if (Math.random() < 0.1 + w * 0.7) {
              const s = -Math.sign(C.K[i] || 1),
                j = Math.random(),
                sp = 70 + 330 * w * Math.random();
              ice.add(
                C.X[i],
                C.Y[i],
                (C.NX[i] * s * (0.35 + w * j) + C.NY[i] * (0.2 + j * 0.5)) * sp,
                (C.NY[i] * s * (0.35 + w * j) - C.NX[i] * (0.2 + j * 0.5)) * sp,
                0.22 + Math.random() * 0.42,
                0.5 + Math.random() * 1.3,
              );
            }
          }
        at = e;
        const i = Math.min(n - 1, at),
          x = C.X[i],
          y = C.Y[i],
          tx = C.NY[i],
          ty = -C.NX[i],
          fin = tm - DRAW;
        if (u >= 1 && !burst) {
          burst = true;
          for (let k = 0; k < 200; k++) {
            const q = (Math.random() - 0.5) * 1.9,
              c = Math.cos(q),
              s = Math.sin(q),
              sp = 40 + 820 * Math.pow(Math.random(), 1.6);
            ice.add(x, y, (tx * c - ty * s) * sp, (tx * s + ty * c) * sp, 0.3 + Math.random() * 0.6, 0.5 + Math.random() * 1.9);
          }
        }
        base();
        letters(tm, fin > 0 ? fin / 620 : 0);
        const left = ice.draw(b, dt, 0.02, '#f4faff');
        const g0 = u < 1 ? 1 : 1 - cl(fin / 260);
        if (g0 > 0) {
          const R = 26 + (u >= 1 ? 40 * (1 - g0) : 0),
            g = b.createRadialGradient(x, y, 0, x, y, R);
          g.addColorStop(0, '#fff');
          g.addColorStop(0.14, pb + 'cc');
          g.addColorStop(0.45, gl + '33');
          g.addColorStop(1, gl + '00');
          b.globalAlpha = g0;
          b.fillStyle = g;
          b.fillRect(x - R, y - R, R * 2, R * 2);
          b.globalAlpha = 1;
        }
        // 照明は滑りを少し遅れて追い、止まると全体へ広がる
        const gx = ox + x * z,
          gy = oy + y * z,
          o = out(fin / 700),
          wx = gx + (W / 2 - gx) * o,
          wy = gy + (H / 2 - gy) * o;
        if (lx === null) {
          lx = wx;
          ly = wy;
        }
        const f = 1 - Math.pow(0.0009, dt / 1000);
        lx += (wx - lx) * f;
        ly += (wy - ly) * f;
        light(lx, ly, 0.62 + 1.08 * o);
        return fin < 1500 || left > 0;
      },
    };
  }

  /* ---------- OTOBAKO sound ---------- */
  function soundScene(b, W, H, dpr) {
    const pz = Math.min(W * 0.74, H * 1.7, 760) / NW,
      cy = H * 0.46,
      glyph = glyphs(),
      sdg = SD.map((d) => new Path2D(d[1])),
      edg = new Path2D(LN),
      ice = snow(260),
      END = 2300;
    const face = b.createLinearGradient(0, 0, 0, 48);
    face.addColorStop(0, '#fffaf0');
    face.addColorStop(0.55, '#fff6e2');
    face.addColorStop(1, '#d9bf8c');
    const draw = (pw) => {
      b.setTransform(dpr, 0, 0, dpr, 0, 0);
      b.clearRect(0, 0, W, H);
      const hx = W * (-0.08 + 1.2 * cl((pw - 60) / 260)),
        o = out((pw - 230) / 460, 4),
        hh = o * 37 * pz;
      if (o > 0) {
        b.save();
        b.beginPath();
        b.rect(0, cy - hh, W, hh * 2);
        b.clip();
        b.translate(W / 2, cy);
        b.scale(pz, pz);
        b.translate(-NW / 2, -24);
        const sn = (pw - 1080) / 560;
        GL.forEach(([gx], k) => {
          b.save();
          b.translate(gx, 0);
          b.fillStyle = face;
          b.fill(glyph[k]);
          const hot = 1 - cl((pw - 280) / 520);
          if (hot > 0) {
            b.globalAlpha = hot;
            b.fillStyle = '#ffd98a';
            b.fill(glyph[k]);
            b.globalAlpha = 1;
          }
          if (sn > 0 && sn < 1) {
            const x = -120 + sn * 720 - gx,
              g = b.createLinearGradient(x, 0, x + 90, 30);
            g.addColorStop(0, '#e6b45000');
            g.addColorStop(0.5, '#e6b450');
            g.addColorStop(1, '#e6b45000');
            b.fillStyle = g;
            b.fill(glyph[k]);
          }
          b.restore();
        });
        b.restore();
        const la = 1 - cl((pw - 340) / 420);
        if (la > 0)
          for (const s of [-1, 1]) {
            const g = b.createLinearGradient(0, 0, W, 0);
            g.addColorStop(0, 'rgba(230,180,80,0)');
            g.addColorStop(0.25, `rgba(230,180,80,${la})`);
            g.addColorStop(0.75, `rgba(230,180,80,${la})`);
            g.addColorStop(1, 'rgba(230,180,80,0)');
            b.fillStyle = g;
            b.fillRect(0, cy + s * hh - 1, W, 2);
          }
      }
      if (pw > 60 && o < 0.5) {
        const tr = W * 0.75,
          g = b.createLinearGradient(hx - tr, 0, hx, 0);
        g.addColorStop(0, '#e6b45000');
        g.addColorStop(0.6, '#ffdf98');
        g.addColorStop(1, '#fff');
        b.globalAlpha = 1 - o * 2;
        b.fillStyle = g;
        b.beginPath();
        b.moveTo(hx - tr, cy);
        b.lineTo(hx, cy - 2.2);
        b.lineTo(hx, cy + 2.2);
        b.fill();
        b.globalAlpha = 1;
      }
      if (pw > 560) {
        // 金の刃が入り、止まった所から sound が開く
        const e = cl((pw - 560) / 460),
          X = out(e, 2.4) * LX,
          lg = b.createLinearGradient(0, 0, LX, 0);
        lg.addColorStop(0, '#a87420');
        lg.addColorStop(0.7, '#e6b450');
        lg.addColorStop(1, '#ffdf98');
        b.save();
        b.translate(W / 2, cy);
        b.scale(pz, pz);
        b.translate(-NW / 2, -24);
        b.save();
        b.beginPath();
        b.rect(0, 70, X, 18);
        b.clip();
        b.fillStyle = lg;
        b.fill(edg);
        b.restore();
        const fl = e < 1 ? 1 : 1 - cl((pw - 1020) / 320);
        if (fl > 0) {
          const R = 26 + (1 - fl) * 26,
            q = b.createRadialGradient(X, 79, 0, X, 79, R);
          q.addColorStop(0, '#fff');
          q.addColorStop(0.14, '#ffe9bbcc');
          q.addColorStop(0.5, '#e6b45044');
          q.addColorStop(1, '#e6b45000');
          b.globalAlpha = fl;
          b.fillStyle = q;
          b.fillRect(X - R, 79 - R, R * 2, R * 2);
          b.globalAlpha = 1;
        }
        b.fillStyle = '#fffaf0';
        sdg.forEach((d, k) => {
          const o3 = out((pw - 920 - k * 60) / 360);
          if (o3 <= 0) return;
          b.save();
          b.globalAlpha = o3;
          b.translate(SD[k][0] - (1 - o3) * 16, 68);
          b.scale(0.92, 0.92);
          b.fill(d);
          b.restore();
        });
        b.restore();
      }
      return hx;
    };
    let hs = 0;
    return {
      still() {
        draw(9e9);
      },
      frame(tm, dt) {
        const hx = draw(tm);
        if (tm < 340)
          for (let k = 0; k < 8 && hx > hs; k++) {
            const d = Math.random() < 0.5 ? -1 : 1,
              sp = 60 + 260 * Math.random();
            ice.add(
              hs + (hx - hs) * Math.random(),
              cy,
              (0.25 + Math.random() * 0.7) * sp,
              d * Math.random() * 0.8 * sp,
              0.3 + Math.random() * 0.5,
              0.4 + Math.random() * 1.1,
            );
          }
        hs = hx;
        return !!ice.draw(b, dt, 0.02, '#ffe9bb') || tm < END;
      },
    };
  }

  /* ---------- おとばこplus ---------- */
  const BL =
    'M433.56 26.60L434.83 27.21L437.33 27.65L439.81 27.94L442.28 28.19L444.76 28.42L445.99 28.44L448.44 28.21L450.88 27.99L453.33 27.79L455.77 27.60L458.22 27.42L460.67 27.25L463.12 27.10L465.91 26.95L466.76 17.97L464.95 18.18L462.51 18.47L460.07 18.78L457.63 19.11L455.20 19.45L452.76 19.82L450.33 20.20L447.90 20.60L445.47 21.02L444.26 21.38L441.87 22.31L439.48 23.29L437.09 24.35L434.72 25.58ZM481.36 26.45L483.99 26.42L487.70 26.41L491.42 26.43L495.18 26.49L499.01 26.57L502.97 26.68L508.68 26.85L505.32 15.91L502.27 15.87L498.91 15.90L495.40 15.98L491.80 16.10L488.16 16.26L484.50 16.46L481.68 16.64Z';
  const RD =
    'M474.60 -14.44L473.40 -12.06L472.72 -9.65L472.12 -7.23L471.55 -4.81L471.08 -2.38L470.97 .07L470.85 2.52L470.72 4.97L470.58 7.42L470.42 9.87L470.25 12.32L470.06 14.76L469.86 17.21L469.65 19.65L469.42 22.10L469.17 24.54L468.91 26.98L468.64 29.42L468.35 31.87L468.05 34.31L467.73 36.75L467.39 39.20L467.04 41.65L466.68 44.11L466.29 46.59L465.89 49.10L465.47 51.66L465.04 54.29L464.57 57.02L464.09 59.92L475.39 58.08L475.69 56.11L475.99 53.98L476.27 51.74L476.54 49.42L476.80 47.06L477.05 44.67L477.28 42.25L477.49 39.82L477.69 37.39L477.87 34.94L478.03 32.50L478.18 30.05L478.31 27.60L478.42 25.15L478.51 22.70L478.59 20.25L478.65 17.79L478.70 15.34L478.72 12.88L478.73 10.42L478.72 7.96L478.70 5.50L478.65 3.04L478.58 .58L478.50 -1.89L478.02 -4.38L477.40 -6.88L476.72 -9.38L475.94 -11.89L475.45 -13.15Z';
  function plusScene(b, W, H, dpr, box) {
    const css = getComputedStyle(box),
      INK = css.getPropertyValue('--ink').trim(),
      FP = css.getPropertyValue('--fp').trim(),
      SP = css.getPropertyValue('--sp').trim(),
      SN = css.getPropertyValue('--etch').trim(),
      WW = 507,
      PX = 471,
      PY = 23,
      PH = 36;
    const cx = W / 2,
      cy = H * 0.5,
      h0 = Math.max(52, Math.min(128, Math.min(W, H) * 0.24)),
      k1 = Math.min(W * 0.78, 760, H * 2.4) / WW,
      x1 = cx - (WW * k1) / 2,
      y1 = cy - PY * k1,
      glyph = glyphs(),
      pb = new Path2D(BL),
      pr = new Path2D(RD),
      ice = snow(260);
    const edge = (p0, p1, back, s, e) => {
      // s→e が ＋ の刃。back は、そこへまっすぐ入ってくる長さ
      const dx = e[0] - s[0],
        dy = e[1] - s[1],
        l = Math.hypot(dx, dy),
        P = [p0, p1, [s[0] - (dx / l) * back, s[1] - (dy / l) * back], s],
        pts = [],
        L = [0];
      for (let i = 0; i <= 220; i++) {
        const t = i / 220,
          u = 1 - t;
        pts.push([0, 1].map((j) => u * u * u * P[0][j] + 3 * u * u * t * P[1][j] + 3 * u * t * t * P[2][j] + t * t * t * P[3][j]));
        if (i) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      }
      return {pts, L, run: L[220], len: l, s, e};
    };
    const EA = edge([-W * 0.62, H * 0.5], [-W * 0.52, H * 0.05], W * 0.3, [-1.04 * h0, 0.1 * h0], [h0, -0.045 * h0]),
      EB = edge([W * 0.62, -H * 0.12], [W * 0.34, -H * 0.7], H * 0.24, [0.1 * h0, -1.04 * h0], [-0.035 * h0, h0]),
      T = {a: 0, b: 170, d: 1050, mv: 1260};
    const pos = (q) => {
      const e = out(q, 4);
      return {e, x: cx + (x1 + PX * k1 - cx) * e, h: h0 + (PH * k1 - h0) * e};
    };
    const trail = (E, u, c, fade) => {
      const p = u * (E.run + E.len),
        n = E.L.findIndex((l) => l > p),
        m = n < 0 ? 220 : Math.max(1, n),
        at = (i) => [cx + E.pts[i][0], cy + E.pts[i][1]];
      if (fade > 0) {
        b.strokeStyle = c;
        b.lineJoin = 'round';
        for (const [w, k, f0] of [
          [1.5, 0.42, 0],
          [2.6, 0.4, 0.45],
        ]) {
          const f = Math.floor(f0 * 220);
          if (m <= f + 1) continue;
          b.globalAlpha = fade * k;
          b.lineWidth = w;
          b.beginPath();
          b.moveTo(...at(f));
          for (let i = f + 1; i <= m; i++) b.lineTo(...at(i));
          b.stroke();
        }
        b.globalAlpha = 1;
      }
      const f = cl((p - E.run) / E.len),
        h = at(m);
      return f > 0
        ? [cx + E.s[0] + (E.e[0] - E.s[0]) * f, cy + E.s[1] + (E.e[1] - E.s[1]) * f, E.e[0] - E.s[0], E.e[1] - E.s[1]]
        : [h[0], h[1], E.pts[m][0] - E.pts[m - 1][0], E.pts[m][1] - E.pts[m - 1][1]];
    };
    let hit = false;
    const draw = (tm, dt) => {
      const ua = out((tm - T.a) / T.d, 1.55),
        ub = out((tm - T.b) / T.d, 1.55),
        q = (tm - T.mv) / 720,
        P = pos(q),
        k = P.h / PH,
        bump = 1 + 0.05 * Math.sin(Math.PI * cl((tm - T.b - T.d) / 220));
      b.setTransform(dpr, 0, 0, dpr, 0, 0);
      b.clearRect(0, 0, W, H);
      const fd = 1 - cl((tm - T.d - 60) / 900) * 0.82,
        ha = trail(EA, ua, FP, fd),
        hb = trail(EB, ub, SP, fd);
      if (dt)
        for (const [u, h] of [
          [ua, ha],
          [ub, hb],
        ])
          if (u < 0.995 && u > 0.05) {
            const l = Math.hypot(h[2], h[3]) || 1;
            for (let i = 0; i < 2; i++) {
              const s = Math.random() < 0.5 ? -1 : 1,
                sp = 30 + 90 * Math.random();
              ice.add(
                h[0],
                h[1],
                ((-h[2] / l) * 0.3 + ((s * h[3]) / l) * Math.random()) * sp,
                ((-h[3] / l) * 0.3 - ((s * h[2]) / l) * Math.random()) * sp,
                0.3 + Math.random() * 0.4,
                0.8 + Math.random() * 1.5,
              );
            }
          }
      if (dt && !hit && tm > T.b + T.d - 40) {
        hit = true;
        for (let i = 0; i < 90; i++) {
          const z = Math.random() * 6.3,
            s = 60 + 420 * Math.pow(Math.random(), 1.8);
          ice.add(cx, cy, Math.cos(z) * s, Math.sin(z) * s, 0.3 + Math.random() * 0.5, 0.8 + Math.random() * 2.2);
        }
      }
      const left = ice.draw(b, dt, 0.05, SN);
      if (P.e > 0) {
        b.save();
        b.beginPath();
        b.rect(-10, 0, P.x - P.h * 1.02 + 10, H);
        b.clip();
        b.translate(x1 + (cx - x1) * (1 - P.e), y1);
        b.scale(k1, k1);
        b.fillStyle = INK;
        GL.forEach((g, i) => {
          b.save();
          b.translate(g[0], 0);
          b.fill(glyph[i]);
          b.restore();
        });
        b.restore();
      } // 名前は、＋ の左の縁から出てくる
      const fa = cl((ua * (EA.run + EA.len) - EA.run) / EA.len),
        fb = cl((ub * (EB.run + EB.len) - EB.run) / EB.len);
      b.save();
      b.translate(P.x, cy);
      b.scale(k * bump, k * bump);
      b.translate(-PX, -PY);
      if (fa > 0) {
        b.save();
        b.beginPath();
        b.rect(PX - 45, PY - 60, 90 * fa, 120);
        b.clip();
        b.fillStyle = FP;
        b.fill(pb);
        b.restore();
      }
      if (fb > 0) {
        b.save();
        b.beginPath();
        b.rect(PX - 60, PY - 45, 120, 90 * fb);
        b.clip();
        b.fillStyle = SP;
        b.fill(pr);
        b.restore();
      }
      b.restore();
      return left;
    };
    return {
      still() {
        draw(9e9, 0);
      },
      frame(tm, dt) {
        return draw(tm, dt) > 0 || tm < T.mv + 1200;
      },
    };
  }
  return {alpha: (box) => stage(box, alphaScene), sound: (box) => stage(box, soundScene), plus: (box) => stage(box, plusScene)};
})();

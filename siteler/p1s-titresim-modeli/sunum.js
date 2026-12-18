/* P1S Titreşim Modellemesi — Sunum Hâli (ES2020, çerçevesiz) */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2;
const C = {
  ink: '#202428', led: '#FF2D20', ledY: '#C4241A', mavi: '#1E5F8A',
  kagit: '#EAE2CF', k2: '#E0D7C2', yuzey: '#F7F2E6', y2: '#FBF8F0',
  cizgi: '#CBBFA5', soluk: '#6B6F72',
};
const tr = (n, d = 2) => (Number.isFinite(n) ? n.toFixed(d) : '–').replace('.', ',');

/* ───────────── KaTeX (yerel kopya) ───────────── */
function renderMath(root) {
  if (typeof katex === 'undefined') return;
  const nodes = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      const p = n.parentElement;
      if (!p || p.closest('script,style,.katex,textarea,svg,canvas,pre,code')) return NodeFilter.FILTER_REJECT;
      return n.nodeValue.includes('$') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    },
  });
  while (walker.nextNode()) nodes.push(walker.currentNode);
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  for (const n of nodes) {
    const s = n.nodeValue;
    const frag = document.createDocumentFragment();
    let last = 0, m;
    re.lastIndex = 0;
    while ((m = re.exec(s))) {
      if (m.index > last) frag.append(s.slice(last, m.index));
      const disp = m[1] !== undefined;
      const sp = document.createElement('span');
      try { katex.render((disp ? m[1] : m[2]).trim(), sp, { displayMode: disp, throwOnError: false, strict: 'ignore' }); }
      catch (e) { sp.textContent = m[0]; }
      frag.append(sp);
      last = re.lastIndex;
    }
    if (last < s.length) frag.append(s.slice(last));
    n.replaceWith(frag);
  }
}

/* ───────────── SVG yardımcıları (app.js ile birebir) ───────────── */
function zigD(x1, x2, y, n, a) {
  const dx = (x2 - x1) / n; let d = `M${x1} ${y}`;
  for (let i = 1; i < n; i++) d += `L${(x1 + dx * i).toFixed(1)} ${y + (i % 2 ? -a : a)}`;
  return d + `L${x2} ${y}`;
}
function icon(k) {
  const mx = 150, cy = 63;
  let s = `<path d="M10 78 H210" class="k th"/>
    <rect x="22" y="48" width="36" height="30" rx="2" class="k fk"/><text x="40" y="68" class="c">M</text>
    <path class="${k === 3 ? 'b' : 'k'}" d="${zigD(58, mx, cy, 7, 8)}"/>
    <rect x="${mx}" y="48" width="36" height="30" rx="2" class="k fk"/><text x="${mx + 18}" y="68" class="c">m</text>
    <text x="40" y="94" class="c sm">u</text><text x="${mx + 18}" y="94" class="c sm">x</text>`;
  if (k === 1) s += `<path d="M${mx + 18} 26 V92" class="r th dash"/><text x="${mx + 18}" y="20" class="c rd">x = 0</text>`;
  if (k === 2) s += `<path d="M${mx} 36 H${mx + 36}" class="r dash"/><path d="M${mx + 12} 28 l12 16 M${mx + 24} 28 l-12 16" class="r"/><text x="${mx + 18}" y="20" class="c rd">hız = 0</text>`;
  if (k === 3) s += `<text x="104" y="34" class="c bl">u = x</text><text x="104" y="46" class="c sm">ek uzama = 0</text>`;
  if (k === 4) s += `<path d="M24 36 H54" class="b" marker-end="url(#ah-b)"/><path d="M${mx + 2} 36 H${mx + 32}" class="b" marker-end="url(#ah-b)"/><text x="104" y="26" class="c bl">u̇ = ẋ</text><text x="104" y="40" class="c sm">uzama hızı 0</text>`;
  return s;
}
function initSvgWidgets() {
  $$('path[data-zig]').forEach(p => { const [a, b, y, n, amp] = p.dataset.zig.split(',').map(Number); p.setAttribute('d', zigD(a, b, y, n, amp)); });
  $$('path[data-wave]').forEach(p => {
    const [x0, y0, y1, A, tau, wl] = p.dataset.wave.split(',').map(Number);
    let d = `M${x0} ${y0}`;
    for (let y = y0 + 2; y <= y1; y += 2) d += `L${(x0 + A * Math.exp(-(y - y0) / tau) * Math.sin(TAU * (y - y0) / wl)).toFixed(1)} ${y}`;
    p.setAttribute('d', d);
  });
  $$('svg[data-ic]').forEach(s => { s.innerHTML = icon(+s.dataset.ic); });
}

/* ───────────── Dönüşüm sahnesi: a → b → c (Slayt 5) ───────────── */
function initTs() {
  const btns = $$('[data-ts]'); let tm = [];
  const show = n => {
    btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.ts == n));
    $$('.ts-g').forEach(g => g.classList.toggle('on', g.dataset.g == n));
  };
  const stop = () => { tm.forEach(clearTimeout); tm = []; };
  btns.forEach(b => b.addEventListener('click', () => { stop(); show(b.dataset.ts); }));
  $('#ts-oynat').addEventListener('click', () => {
    stop(); show(1);
    tm.push(setTimeout(() => show(2), 2000), setTimeout(() => show(3), 4000));
  });
}

/* ───────────── Canvas Altyapısı (Slayt Yaşam Döngüsü) ───────────── */
function mk(canvas) {
  const o = { c: canvas, ctx: canvas.getContext('2d'), w: 0, h: 0 };
  o.fit = () => {
    const par = canvas.parentElement;
    if (!par) return;
    canvas.style.width = '0px';
    canvas.style.height = '0px';
    const pw = par.clientWidth;
    const ph = par.clientHeight;
    if (pw === 0) return; // gizli slayt
    const w = Math.max(200, pw);
    const ar = w < 560 ? +(canvas.dataset.arM || canvas.dataset.ar) : +canvas.dataset.ar;
    let h = Math.round(w / ar);
    if (ph > 60) h = Math.min(h, ph);
    h = Math.max(95, h);
    const d = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    o.ctx.setTransform(d, 0, 0, d, 0, 0);
    o.w = w;
    o.h = h;
  };
  return o;
}

const widgets = [];
let currentSlide = 1;

function reg(slide, w) {
  w.slide = slide;
  w.os = w.os || [w.o];
  widgets.push(w);
  if (slide === currentSlide) {
    w.os.forEach(o => o.fit());
    w.draw();
  }
  return w;
}

let last = performance.now();
function loop(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000);
  last = ts;
  for (const w of widgets) {
    if (w.slide === currentSlide && w.play && w.step) {
      w.step(dt);
      w.draw();
    }
  }
  requestAnimationFrame(loop);
}

let rz = 0;
addEventListener('resize', () => {
  cancelAnimationFrame(rz);
  rz = requestAnimationFrame(() => {
    for (const w of widgets) {
      if (w.slide === currentSlide) {
        w.os.forEach(o => o.fit());
        w.draw();
      }
    }
  });
});

function line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function arrow(ctx, x1, y1, x2, y2, col, lw = 2, hs = 8) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw;
  line(ctx, x1, y1, x2 - Math.cos(a) * hs * .6, y2 - Math.sin(a) * hs * .6);
  ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - hs * Math.cos(a - .4), y2 - hs * Math.sin(a - .4)); ctx.lineTo(x2 - hs * Math.cos(a + .4), y2 - hs * Math.sin(a + .4)); ctx.closePath(); ctx.fill(); ctx.restore();
}
function zig(ctx, x1, x2, y, n, a) {
  ctx.beginPath(); ctx.moveTo(x1, y); const dx = (x2 - x1) / n;
  for (let i = 1; i < n; i++) ctx.lineTo(x1 + dx * i, y + (i % 2 ? -a : a));
  ctx.lineTo(x2, y); ctx.stroke();
}
function txt(ctx, s, x, y, col, size = 12, al = 'left', w = 600, mono = false) {
  ctx.fillStyle = col; ctx.textAlign = al; ctx.textBaseline = 'alphabetic';
  ctx.font = `${w} ${size}px ${mono ? '"JetBrains Mono",Consolas,monospace' : 'Archivo,"Segoe UI",sans-serif'}`; ctx.fillText(s, x, y);
}
function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function nice(r, n) {
  const raw = r / n, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
  return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
}
const THL = { grid: 'rgba(120,105,70,.22)', txt: '#6B6F72', axis: '#202428' };
const THD = { grid: 'rgba(255,255,255,.10)', txt: '#9AA3AE', axis: '#C5CBD3' };
function axes(ctx, b, x0, x1, y0, y1, th, xl, yl, sx, sy) {
  const X = v => b.x + (v - x0) / (x1 - x0) * b.w, Y = v => b.y + b.h - (v - y0) / (y1 - y0) * b.h;
  sx = sx || nice(x1 - x0, 6); sy = sy || nice(y1 - y0, 5);
  const dx = Math.max(0, -Math.floor(Math.log10(sx) + 1e-9)), dy = Math.max(0, -Math.floor(Math.log10(sy) + 1e-9));
  ctx.save(); ctx.lineWidth = 1; ctx.strokeStyle = th.grid;
  for (let i = Math.ceil(x0 / sx - 1e-9); i * sx <= x1 + 1e-9; i++) { const v = i * sx; line(ctx, X(v), b.y, X(v), b.y + b.h); txt(ctx, tr(v, dx), X(v), b.y + b.h + 13, th.txt, 10, 'center', 500, true); }
  for (let i = Math.ceil(y0 / sy - 1e-9); i * sy <= y1 + 1e-9; i++) { const v = i * sy; line(ctx, b.x, Y(v), b.x + b.w, Y(v)); txt(ctx, tr(v, dy), b.x - 6, Y(v) + 3.5, th.txt, 10, 'right', 500, true); }
  ctx.strokeStyle = th.axis; ctx.lineWidth = 1.2; ctx.strokeRect(b.x, b.y, b.w, b.h);
  if (xl) txt(ctx, xl, b.x + b.w, b.y + b.h + 25, th.txt, 10.5, 'right', 600, true);
  if (yl) txt(ctx, yl, b.x - 4, b.y - 5, th.txt, 10.5, 'left', 600, true);
  ctx.restore();
  return { X, Y };
}

/* ───────────── Slayt 1 · Hero ───────────── */
function initHero() {
  const o = mk($('#cv-hero'));
  const DT = 1 / 480, TT = 9.5, N = Math.round(TT / DT), W0 = 8, Z = 0.07, TC = 2.6, V0 = 0.4255, MAG = 2.5;
  const uProf = t => {
    if (t < 0.6) return V0 * t * t / 1.2;
    if (t < TC) return 0.3 * V0 + V0 * (t - 0.6);
    const s = t - TC, b = 0.3 * V0 + V0 * (TC - 0.6);
    return s < 0.25 ? b + V0 * (s - s * s / 0.5) : b + V0 * 0.125;
  };
  const U = new Float32Array(N + 1), X = new Float32Array(N + 1);
  let x = 0, vx = 0;
  for (let i = 0; i <= N; i++) {
    const u = uProf(i * DT); U[i] = u; X[i] = x;
    vx += (W0 * W0 * (u - x) - 2 * Z * W0 * vx) * DT; x += vx * DT;
  }
  const Uend = U[N];
  const st = { t: RM ? 4.6 : 0, rate: 1, hold: 0 };
  const hp = i => U[i] / Uend + MAG * (X[i] - U[i]) / Uend;
  const w = {
    o, play: !RM,
    step(dt) {
      if (st.hold > 0) { st.hold -= dt; if (st.hold <= 0) st.t = 0; return; }
      st.t += dt * st.rate;
      if (st.t >= TT) { st.t = TT; st.hold = 1.4; }
    },
    draw() {
      const { ctx, w: W, h: H } = o;
      if (!W || !H) return;
      ctx.clearRect(0, 0, W, H);
      const sc = Math.max(0.65, Math.min(1.42, W / 780, H / 350)), railY = 0.21 * H;
      const i = Math.min(N, Math.floor(st.t / DT));
      const X0 = 0.3 * W, XC = 0.78 * W, span = XC - X0;
      const hw = Math.max(52, 72 * sc), hh = Math.max(34, 48 * sc);
      const hx = X0 + hp(i) * span, ux = X0 + U[i] / Uend * span;
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.fillStyle = C.y2; ctx.strokeStyle = C.cizgi; ctx.lineWidth = 1.2;
      rrect(ctx, 0.2 * W, 0.46 * H, 0.74 * W, 0.51 * H, 8); ctx.fill(); ctx.stroke();
      txt(ctx, 'baskı yüzeyi (üstten)', 0.215 * W, 0.51 * H, C.soluk, 11.5 * sc, 'left', 600, true);
      ctx.strokeStyle = C.cizgi; ctx.lineWidth = 3 * sc; line(ctx, 0.2 * W, railY + hh / 2 + 4, 0.95 * W, railY + hh / 2 + 4);
      const px = 0.155 * W, pr = 17 * sc + 2;
      ctx.fillStyle = C.k2; ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
      rrect(ctx, 0.025 * W, railY - 34 * sc - 4, 0.1 * W, 68 * sc + 8, 6); ctx.fill(); ctx.stroke();
      const rcx = 0.075 * W, rr = 20 * sc + 2, ang = U[i] / Uend * span / pr;
      ctx.fillStyle = 'rgba(255,45,32,.13)'; ctx.strokeStyle = C.led; ctx.beginPath(); ctx.arc(rcx, railY, rr, 0, TAU); ctx.fill(); ctx.stroke();
      for (let k = 0; k < 3; k++) { const a = ang + k * TAU / 3; line(ctx, rcx, railY, rcx + rr * Math.cos(a), railY + rr * Math.sin(a)); }
      ctx.strokeStyle = C.ink; line(ctx, rcx + rr, railY, px, railY);
      ctx.fillStyle = C.yuzey; ctx.beginPath(); ctx.arc(px, railY, pr, 0, TAU); ctx.fill(); ctx.stroke();
      for (let k = 0; k < 8; k++) { const a = ang + k * TAU / 8; line(ctx, px + pr * .6 * Math.cos(a), railY + pr * .6 * Math.sin(a), px + pr * Math.cos(a), railY + pr * Math.sin(a)); }
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2.2; zig(ctx, px + pr, hx - hw / 2, railY, 16, 6 * sc + 1);
      ctx.fillStyle = C.led; ctx.beginPath(); ctx.moveTo(ux, railY - hh / 2 - 5); ctx.lineTo(ux - 6 * sc, railY - hh / 2 - 14 * sc); ctx.lineTo(ux + 6 * sc, railY - hh / 2 - 14 * sc); ctx.closePath(); ctx.fill();
      txt(ctx, 'motorun komut verdiği yer', ux, railY - hh / 2 - 18 * sc, C.ledY, 11.5 * sc, 'center', 600);
      ctx.fillStyle = C.yuzey; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.4; rrect(ctx, hx - hw / 2, railY - hh / 2, hw, hh, 5); ctx.fill(); ctx.stroke();
      txt(ctx, 'kafa', hx, railY + 4 * sc, C.ink, 13 * sc, 'center', 700);
      const nz = railY + hh / 2;
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(hx - 8 * sc, nz + 4); ctx.lineTo(hx + 8 * sc, nz + 4); ctx.lineTo(hx, nz + 18 * sc); ctx.closePath(); ctx.fill();
      txt(ctx, 'motor', rcx, railY + 34 * sc + 20 * sc, C.soluk, 12 * sc, 'center', 600);
      txt(ctx, 'kayış (yay)', (px + hx) / 2, railY + 20 * sc + 16 * sc, C.soluk, 12 * sc, 'center', 600);
      const y0 = 0.6 * H, y1 = 0.94 * H, vy = (y1 - y0) / (TT - TC - 0.4);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.setLineDash([5, 5]); line(ctx, XC, y0, XC, y1); ctx.setLineDash([]);
      txt(ctx, 'ideal duvar', XC + 8 * sc, y1 - 2, C.soluk, 11.5 * sc, 'left', 600);
      ctx.strokeStyle = C.led; ctx.lineWidth = 3.2; ctx.beginPath(); let py = y0, px2 = X0;
      for (let j = 0; j <= i; j += 3) { const t = j * DT; px2 = X0 + hp(j) * span; py = t < TC ? y0 : Math.min(y1, y0 + vy * (t - TC)); j ? ctx.lineTo(px2, py) : ctx.moveTo(px2, py); }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(32,36,40,.35)'; ctx.lineWidth = 1; ctx.setLineDash([2, 3]); line(ctx, hx, nz + 18 * sc, hx, py); ctx.setLineDash([]);
      ctx.fillStyle = C.led; ctx.beginPath(); ctx.arc(px2, py, 4.5 * sc, 0, TAU); ctx.fill();
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(XC, y0, 4.5 * sc, 0, TAU); ctx.fill(); txt(ctx, 'köşe', XC + 8 * sc, y0 - 6 * sc, C.ink, 12 * sc, 'left', 700);
      txt(ctx, '×200 büyütülmüş', 0.925 * W, 0.54 * H, C.ledY, 13 * sc, 'right', 700, true);
      const t = st.t, msg = t < 0.6 ? 'hızlanıyor: kayış gerildi' : t < TC ? 'sabit hız' : t < TC + 0.25 ? 'köşede fren: motor duruyor' : 'motor durdu, kafa sallanıyor';
      txt(ctx, msg, W - 14, 18 * sc, t >= TC ? C.ledY : '#4A4F54', 13 * sc, 'right', 700);
    },
  };
  reg(1, w);
  const bo = $('#hero-oynat'), by = $('#hero-yavas');
  bo.addEventListener('click', () => { st.t = 0; st.hold = 0; w.play = true; $('span:last-child', bo).textContent = 'Yeniden oynat'; w.draw(); });
  by.addEventListener('click', () => { st.rate = st.rate === 1 ? 0.25 : 1; by.setAttribute('aria-pressed', st.rate !== 1); });
}

/* ───────────── Slayt 2 · CoreXY ───────────── */
function initCoreXY() {
  const o = mk($('#cv-corexy')); const st = { t: RM ? 1.3 : 0 };
  const w = {
    o, play: !RM, step(dt) { st.t += dt; },
    draw() {
      const { ctx, w: W, h: H } = o;
      if (!W || !H) return;
      ctx.clearRect(0, 0, W, H);
      const sc = Math.max(0.85, Math.min(1.5, W / 620, H / 380));
      const xl = 0.13 * W, xr = 0.87 * W, yt = 0.21 * H, yb = 0.86 * H, ym = 0.57 * H, cx = (xl + xr) / 2;
      const amp = 0.3 * (xr - xl), s = amp * Math.sin(1.0 * st.t), v = Math.cos(st.t);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = C.cizgi; ctx.lineWidth = 7 * sc; line(ctx, xl, yt, xl, yb); line(ctx, xr, yt, xr, yb);
      ctx.strokeStyle = '#8D8670'; ctx.lineWidth = 8 * sc; line(ctx, xl, ym, xr, ym);
      txt(ctx, 'Y köprüsü (yerinde)', xl + 16 * sc, ym + 32 * sc, C.soluk, 12.5 * sc, 'left', 600);
      const dash = (pts, col, sign) => {
        ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.2 * sc; ctx.setLineDash([10 * sc, 7 * sc]); ctx.lineDashOffset = -sign * s;
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => ctx.lineTo(p[0], p[1])); ctx.stroke(); ctx.restore();
      };
      dash([[xl + 9 * sc, yt], [xl + 9 * sc, ym - 11 * sc], [xr + 9 * sc, ym - 11 * sc], [xr + 9 * sc, yb]], C.led, 1);
      dash([[xr - 9 * sc, yt], [xr - 9 * sc, ym + 11 * sc], [xl - 9 * sc, ym + 11 * sc], [xl - 9 * sc, yb]], C.mavi, -1);
      const phi = s / (12 * sc);
      const mb = 24 * sc, mr = 14 * sc;
      [[xl, 'motor A'], [xr, 'motor B']].forEach(([mx, nm]) => {
        ctx.fillStyle = C.k2; ctx.strokeStyle = C.ink; ctx.lineWidth = 2 * sc; rrect(ctx, mx - mb, yt - mb - 2, mb * 2, mb * 2, 6 * sc); ctx.fill(); ctx.stroke();
        ctx.fillStyle = C.yuzey; ctx.beginPath(); ctx.arc(mx, yt - 2, mr, 0, TAU); ctx.fill(); ctx.stroke();
        for (let k = 0; k < 3; k++) { const a = phi + k * TAU / 3; line(ctx, mx, yt - 2, mx + mr * Math.cos(a), yt - 2 + mr * Math.sin(a)); }
        txt(ctx, nm, mx, yt - mb - 11 * sc, C.ink, 13 * sc, 'center', 700);
      });
      txt(ctx, 'iki motor aynı yöne döner ' + (v >= 0 ? '↻' : '↺'), cx, yt - mb - 10 * sc, C.ledY, 14 * sc, 'center', 700);
      ctx.fillStyle = C.yuzey; ctx.strokeStyle = C.ink; ctx.lineWidth = 2 * sc;
      [xl, xr].forEach(ix => { ctx.beginPath(); ctx.arc(ix, yb, 9 * sc, 0, TAU); ctx.fill(); ctx.stroke(); });
      const hx = cx + s, hw = 24 * sc, hh = 20 * sc;
      ctx.fillStyle = C.yuzey; ctx.strokeStyle = C.led; ctx.lineWidth = 2.8 * sc; rrect(ctx, hx - hw, ym - hh, hw * 2, hh * 2, 6 * sc); ctx.fill(); ctx.stroke();
      txt(ctx, 'kafa', hx, ym + 5 * sc, C.ink, 13 * sc, 'center', 700);
      arrow(ctx, hx, ym - hh - 14 * sc, hx + Math.sign(v) * 32 * sc, ym - hh - 14 * sc, C.ledY, 2.5 * sc, 8 * sc);
      txt(ctx, 'yalnız kafa X\'te kayar', cx, yb + 22 * sc, C.soluk, 13 * sc, 'center', 600);
    },
  };
  reg(3, w);
}

/* ───────────── Slayt 7 · L1 etkileşimi ───────────── */
function initL1() {
  const o = mk($('#cv-l1')), sl = $('#l1-sl'), out = $('#l1-out');
  const w = {
    o, draw() {
      const { ctx, w: W, h: H } = o;
      if (!W || !H) return;
      const lam = +sl.value, kk = 1 / (lam * (1 - lam)); ctx.clearRect(0, 0, W, H);
      const m = W < 440, pad = m ? 14 : 24, topH = H * 0.37;
      const xa = pad + 18, xb = W - pad - 18, y = topH * 0.44, hx = xa + lam * (xb - xa);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.fillStyle = C.k2;
      rrect(ctx, xa - 16, y - 20, 16, 40, 3); ctx.fill(); ctx.stroke(); rrect(ctx, xb, y - 20, 16, 40, 3); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; zig(ctx, xa, hx - 20, y, 10, 7);
      ctx.strokeStyle = C.mavi; zig(ctx, hx + 20, xb, y, 10, 7);
      ctx.fillStyle = C.yuzey; ctx.strokeStyle = C.led; ctx.lineWidth = 2.6; rrect(ctx, hx - 20, y - 16, 40, 32, 5); ctx.fill(); ctx.stroke();
      txt(ctx, 'kafa', hx, y + 4, C.ink, 11.5, 'center');
      const yd = y + 29; ctx.lineWidth = 1.4;
      arrow(ctx, hx - 4, yd, xa, yd, C.ink, 1.4, 6); arrow(ctx, xa, yd, hx - 4, yd, C.ink, 1.4, 6);
      arrow(ctx, hx + 4, yd, xb, yd, C.mavi, 1.4, 6); arrow(ctx, xb, yd, hx + 4, yd, C.mavi, 1.4, 6);
      txt(ctx, 'L₁', (xa + hx) / 2, yd + 14, C.ink, 12, 'center', 700); txt(ctx, 'L₂ = L − L₁', (hx + xb) / 2, yd + 14, C.mavi, 12, 'center', 700);
      const b = { x: pad + 34, y: topH + 18, w: W - pad * 2 - 38, h: H - topH - 18 - 34 };
      const ax = axes(ctx, b, 0.1, 0.9, 0, 12, THL, 'L₁ / L', 'k / (EA/L)', 0.2, 4);
      ctx.strokeStyle = C.ink; ctx.setLineDash([5, 4]); ctx.lineWidth = 1; line(ctx, b.x, ax.Y(4), b.x + b.w, ax.Y(4)); ctx.setLineDash([]);
      txt(ctx, 'k_min = 4·EA/L', b.x + b.w - 4, ax.Y(4) - 5, C.soluk, 11, 'right', 600, true);
      ctx.strokeStyle = C.led; ctx.lineWidth = 2.8; ctx.beginPath();
      for (let i = 0; i <= 160; i++) { const l = 0.1 + 0.8 * i / 160, k = 1 / (l * (1 - l)); i ? ctx.lineTo(ax.X(l), ax.Y(k)) : ctx.moveTo(ax.X(l), ax.Y(k)); }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(32,36,40,.4)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; line(ctx, ax.X(lam), b.y, ax.X(lam), b.y + b.h); line(ctx, hx, yd + 20, hx, b.y); ctx.setLineDash([]);
      ctx.fillStyle = C.led; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ax.X(lam), ax.Y(kk), 6.5, 0, TAU); ctx.fill(); ctx.stroke();
      txt(ctx, 'k = ' + tr(kk, 2) + '·EA/L', ax.X(lam) + (lam > 0.7 ? -10 : 10), ax.Y(kk) - 10, C.ledY, 12, lam > 0.7 ? 'right' : 'left', 700, true);
      out.textContent = `L₁ = ${tr(lam, 2)} L · k = ${tr(kk, 2)} EA/L`;
    },
  };
  reg(7, w);
  sl.addEventListener('input', () => w.draw());
}

/* ───────────── Slayt 12 · İki parça grafiği (statik) ───────────── */
function initIki() {
  const cv = $('#cv-iki');
  if (!cv) return;
  const o = mk(cv);
  const w = {
    o, draw() {
      const { ctx, w: W, h: H } = o;
      if (!W || !H) return;
      ctx.clearRect(0, 0, W, H);
      const a = 20, om = TAU * 60, T1 = 0.04, m = W < 480;
      const b1 = m ? { x: 44, y: 20, w: W - 62, h: (H - 96) / 2 } : { x: 44, y: 22, w: (W - 114) / 2, h: H - 56 };
      const b2 = m ? { x: 52, y: b1.y + b1.h + 48, w: W - 70, h: b1.h } : { x: b1.x + b1.w + 64, y: 22, w: (W - 114) / 2, h: H - 56 };
      let A = axes(ctx, b1, 0, 40, 0, 16, THL, 't (ms)', 'x_ort (mm)', 10, 4);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2.2; ctx.setLineDash([7, 5]); ctx.beginPath();
      for (let i = 0; i <= 80; i++) { const t = T1 * i / 80; const y = 0.5 * a * t * t * 1000; i ? ctx.lineTo(A.X(t * 1000), A.Y(y)) : ctx.moveTo(A.X(0), A.Y(0)); }
      ctx.stroke(); ctx.setLineDash([]);
      txt(ctx, 'a·t²/2: ortak hızlanma', b1.x + 8, b1.y + 15, C.ink, 11, 'left', 600);
      A = axes(ctx, b2, 0, 40, -0.32, 0.04, THL, 't (ms)', 'sapma (mm)', 10, 0.1);
      ctx.strokeStyle = C.led; ctx.lineWidth = 2.6; ctx.beginPath();
      for (let i = 0; i <= 200; i++) { const t = T1 * i / 200, d = -(a / (om * om)) * (1 - Math.cos(om * t)) * 1000; i ? ctx.lineTo(A.X(t * 1000), A.Y(d)) : ctx.moveTo(A.X(0), A.Y(0)); }
      ctx.stroke();
      ctx.strokeStyle = C.mavi; ctx.lineWidth = 1.2; ctx.setLineDash([5, 4]); const e = -2 * a / (om * om) * 1000; line(ctx, b2.x, A.Y(e), b2.x + b2.w, A.Y(e)); ctx.setLineDash([]);
      txt(ctx, '−2a/ω² = ' + tr(e, 2) + ' mm', b2.x + b2.w - 4, A.Y(e) - 5, C.mavi, 10.5, 'right', 600, true);
      txt(ctx, '−(a/ω²)(1 − cos ωt)', b2.x + 8, b2.y + 15, C.ledY, 11, 'left', 600);
    },
  };
  reg(12, w);
}

/* ───────────── Slayt 13 · CANLI DENEY ───────────── */
const DEF = { a: 20, m: 0.4, M: 0.29, k: 23893, t: 20, z: 0 };
const S = { ...DEF };
const AIZIN = 0.02e-3;
function derive(s = S) {
  const mu = s.M * s.m / (s.M + s.m), w2 = s.k * (1 / s.m + 1 / s.M), w = Math.sqrt(w2);
  const A2 = 2 * s.a / w2, t1 = s.t * 1e-3;
  const am = AIZIN * w2 / 2, v = L => Math.min(0.5, Math.sqrt(am * L));
  return { mu, w, w2, f: w / TAU, T: TAU / w, A2, A: A2 * Math.abs(Math.sin(w * t1 / 2)), am, v20: v(0.02), v100: v(0.1) };
}
function simulate() {
  const D = derive(), dt = 1e-5, n1 = Math.round(S.t * 100);
  const t1 = n1 * dt, tEnd = t1 + Math.max(6 * D.T, 0.06), N = Math.round(tEnd / dt), SK = 10, cnt = Math.floor(N / SK) + 1;
  const { M, m, k } = S, c = 2 * S.z * D.w * D.mu, MM = M + m, F0 = MM * S.a;
  const ts = new Float64Array(cnt), dev = new Float64Array(cnt), uu = new Float64Array(cnt), xx = new Float64Array(cnt);
  let u = 0, v = 0, x = 0, w = 0, F = F0;
  const fu = (u, v, x, w) => (F - k * (u - x) - c * (v - w)) / M, fx = (u, v, x, w) => (k * (u - x) + c * (v - w)) / m;
  for (let i = 0; i <= N; i++) {
    if (i % SK === 0) { const j = i / SK; ts[j] = i * dt; dev[j] = x - (M * u + m * x) / MM; uu[j] = u; xx[j] = x; }
    if (i === N) break;
    F = i < n1 ? F0 : 0;
    const a1 = fu(u, v, x, w), b1 = fx(u, v, x, w);
    const u2 = u + .5 * dt * v, v2 = v + .5 * dt * a1, x2 = x + .5 * dt * w, w2 = w + .5 * dt * b1;
    const a2 = fu(u2, v2, x2, w2), b2 = fx(u2, v2, x2, w2);
    const u3 = u + .5 * dt * v2, v3 = v + .5 * dt * a2, x3 = x + .5 * dt * w2, w3 = w + .5 * dt * b2;
    const a3 = fu(u3, v3, x3, w3), b3 = fx(u3, v3, x3, w3);
    const u4 = u + dt * v3, v4 = v + dt * a3, x4 = x + dt * w3, w4 = w + dt * b3;
    const a4 = fu(u4, v4, x4, w4), b4 = fx(u4, v4, x4, w4);
    u += dt / 6 * (v + 2 * v2 + 2 * v3 + v4); v += dt / 6 * (a1 + 2 * a2 + 2 * a3 + a4);
    x += dt / 6 * (w + 2 * w2 + 2 * w3 + w4); w += dt / 6 * (b1 + 2 * b2 + 2 * b3 + b4);
  }
  return { ts, dev, uu, xx, cnt, t1, tEnd, D, dt };
}

function initLive() {
  const ids = { a: 'c-a', m: 'c-m', M: 'c-M', k: 'c-k', t: 'c-t', z: 'c-z' };
  const fmt = { a: v => tr(v, 1) + ' m/s²', m: v => tr(v, 2) + ' kg', M: v => tr(v, 2) + ' kg', k: v => Math.round(v) + ' N/m', t: v => tr(v, 2) + ' ms', z: v => tr(v, 3) };
  const oMain = mk($('#cv-main')), oAnim = mk($('#cv-anim')), oAmp = mk($('#cv-amp'));
  let sim = simulate();
  const an = { t: RM ? sim.tEnd * 0.35 : 0 };
  const setTxt = (id, s) => { $('#' + id).textContent = s; };

  function readouts() {
    const D = sim.D;
    for (const k in ids) setTxt('o-' + (k === 't' ? 't' : k), fmt[k](S[k]));
    setTxt('r-f', tr(D.f, 1)); setTxt('r-T', tr(D.T * 1e3, 2)); setTxt('r-A2', tr(D.A2 * 1e3, 3)); setTxt('r-A', tr(D.A * 1e3, 3));
    setTxt('r-am', tr(D.am, 2)); setTxt('r-v20', tr(D.v20 * 1e3, 0)); setTxt('r-v100', tr(D.v100 * 1e3, 0));
    setTxt('r-leg', S.z === 0 ? 'kırmızı: RK4 · mavi kesikli: dsolve (sönümsüz)' : 'kırmızı: RK4 (ζ > 0)');
  }
  function drawMain() {
    const { ctx, w: W, h: H } = oMain, D = sim.D;
    if (!W || !H) return;
    ctx.clearRect(0, 0, W, H);
    const b = { x: 52, y: 16, w: W - 66, h: H - 48 }, tmax = sim.tEnd * 1e3, ym = D.A2 * 1e3 * 1.18;
    const ax = axes(ctx, b, 0, tmax, -ym, ym, THD, 'ms', 'mm');
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1; line(ctx, b.x, ax.Y(0), b.x + b.w, ax.Y(0));
    const t1 = sim.t1 * 1e3;
    ctx.strokeStyle = '#F6BE5C'; ctx.setLineDash([6, 4]); line(ctx, ax.X(t1), b.y, ax.X(t1), b.y + b.h); ctx.setLineDash([]);
    txt(ctx, 't₁', ax.X(t1) + 5, b.y + 12, '#F6BE5C', 11.5, 'left', 700, true);
    ctx.strokeStyle = '#FF5A4D'; ctx.lineWidth = 1.8; ctx.beginPath();
    const step = Math.max(1, Math.floor(sim.cnt / (b.w * 1.5)));
    for (let i = 0; i < sim.cnt; i += step) { const px = ax.X(sim.ts[i] * 1e3), py = ax.Y(sim.dev[i] * 1e3); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke();
    if (S.z === 0) {
      ctx.strokeStyle = '#6BC1F5'; ctx.lineWidth = 1.3; ctx.setLineDash([5, 4]); ctx.beginPath();
      for (let i = 0; i <= 160; i++) { const t = sim.t1 * i / 160, d = -(S.a / D.w2) * (1 - Math.cos(D.w * t)) * 1e3; i ? ctx.lineTo(ax.X(t * 1e3), ax.Y(d)) : ctx.moveTo(ax.X(0), ax.Y(0)); }
      ctx.stroke(); ctx.setLineDash([]);
    }
    const j = Math.min(sim.cnt - 1, Math.round(an.t / (sim.dt * 10)));
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; line(ctx, ax.X(an.t * 1e3), b.y, ax.X(an.t * 1e3), b.y + b.h);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ax.X(an.t * 1e3), ax.Y(sim.dev[j] * 1e3), 4, 0, TAU); ctx.fill();
  }
  function drawAnim() {
    const { ctx, w: W, h: H } = oAnim;
    if (!W || !H) return;
    ctx.clearRect(0, 0, W, H);
    const D = sim.D, j = Math.min(sim.cnt - 1, Math.round(an.t / (sim.dt * 10))), MM = S.M + S.m;
    const cm = (S.M * sim.uu[j] + S.m * sim.xx[j]) / MM, sc = 0.17 * W / D.A2, cy = H * 0.5, bw = Math.max(32, W * 0.13), bh = Math.min(H * 0.4, 48);
    const g = 0.22 * W, cx = W / 2;
    const ux = cx - g + (sim.uu[j] - cm) * sc, xx = cx + g + (sim.xx[j] - cm) * sc;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); line(ctx, cx - g, H * 0.16, cx - g, H * 0.88); line(ctx, cx + g, H * 0.16, cx + g, H * 0.88); ctx.setLineDash([]);
    ctx.strokeStyle = '#6BC1F5'; ctx.lineWidth = 2; zig(ctx, ux + bw / 2, xx - bw / 2, cy, 12, 8);
    ctx.fillStyle = '#2A2F36'; ctx.strokeStyle = '#E8E2D5'; ctx.lineWidth = 2;
    rrect(ctx, ux - bw / 2, cy - bh / 2, bw, bh, 5); ctx.fill(); ctx.stroke(); rrect(ctx, xx - bw / 2, cy - bh / 2, bw, bh, 5); ctx.fill(); ctx.stroke();
    txt(ctx, 'M', ux, cy + 5, '#fff', 13.5, 'center', 700); txt(ctx, 'm', xx, cy + 5, '#fff', 13.5, 'center', 700);
    if (an.t < sim.t1) arrow(ctx, ux - bw / 2 - 34, cy, ux - bw / 2 - 4, cy, '#FF5A4D', 2.4, 8);
    txt(ctx, an.t < sim.t1 ? 'F açık' : 'F = 0', ux - bw / 2 - 8, cy - 11, '#FF8A80', 10.5, 'right', 700, true);
    txt(ctx, 't = ' + tr(an.t * 1e3, 1) + ' ms', W - 8, 15, '#C5CBD3', 11, 'right', 600, true);
  }
  function drawAmp() {
    const { ctx, w: W, h: H } = oAmp, D = sim.D;
    if (!W || !H) return;
    ctx.clearRect(0, 0, W, H);
    const b = { x: 48, y: 14, w: W - 62, h: H - 44 }, ymax = D.A2 * 1e3 * 1.12;
    const ax = axes(ctx, b, 5, 60, 0, ymax, THD, 't₁ (ms)', 'A (mm)', 10);
    ctx.strokeStyle = '#FF5A4D'; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i <= 300; i++) { const t = 5 + 55 * i / 300, A = D.A2 * 1e3 * Math.abs(Math.sin(D.w * t * 1e-3 / 2)); i ? ctx.lineTo(ax.X(t), ax.Y(A)) : ctx.moveTo(ax.X(t), ax.Y(A)); }
    ctx.stroke();
    ctx.fillStyle = '#F6BE5C';
    for (let n = 1; n * D.T * 1e3 <= 60; n++) { const t = n * D.T * 1e3; if (t < 5) continue; ctx.beginPath(); ctx.arc(ax.X(t), ax.Y(0), 3.2, 0, TAU); ctx.fill(); if (n <= 3) txt(ctx, n + 'T', ax.X(t), ax.Y(0) - 7, '#F6BE5C', 10, 'center', 700, true); }
    const cx = ax.X(S.t), cyy = ax.Y(D.A * 1e3);
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; line(ctx, cx, b.y, cx, b.y + b.h); ctx.setLineDash([]);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#FF2D20'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, cyy, 5.5, 0, TAU); ctx.fill(); ctx.stroke();
  }
  const all = () => { drawMain(); drawAnim(); drawAmp(); };
  const wAnim = { o: oAnim, os: [oMain, oAnim, oAmp], play: !RM, step(dt) { an.t += dt * sim.tEnd / 9; if (an.t >= sim.tEnd) an.t = 0; }, draw: all };
  reg(13, wAnim);

  const bAnim = $('#b-anim');
  bAnim.setAttribute('aria-pressed', wAnim.play);
  bAnim.textContent = wAnim.play ? 'Duraklat' : 'Oynat';
  bAnim.addEventListener('click', () => {
    wAnim.play = !wAnim.play;
    bAnim.setAttribute('aria-pressed', wAnim.play);
    bAnim.textContent = wAnim.play ? 'Duraklat' : 'Oynat';
  });

  const upd = () => { sim = simulate(); an.t = Math.min(an.t, sim.tEnd); readouts(); all(); };
  for (const k in ids) $('#' + ids[k]).addEventListener('input', e => { S[k] = +e.target.value; upd(); });
  $('#b-periyot').addEventListener('click', () => {
    const t = Math.min(60, Math.max(5, Math.round(derive().T * 1e5) / 100));
    S.t = t; $('#c-t').value = t; upd();
  });
  $('#b-sifirla').addEventListener('click', () => {
    Object.assign(S, DEF);
    for (const k in ids) $('#' + ids[k]).value = S[k];
    upd();
  });
  readouts();
}

/* ───────────── Slayt Gezintisi & Tam Ekran ───────────── */
const TOTAL_SLIDES = 14;
function initDeck() {
  const slides = $$('.slide');
  const pills = $$('.pill');
  const badgeText = $('#badge-text');
  const counter = $('#slide-counter');
  const btnPrev = $('#btn-prev');
  const btnNext = $('#btn-next');
  const edgePrev = $('#edge-prev');
  const edgeNext = $('#edge-next');
  const btnFs = $('#btn-fs');

  function goTo(n, pushHash = true) {
    const idx = Math.max(1, Math.min(TOTAL_SLIDES, n));
    currentSlide = idx;
    slides.forEach(s => s.classList.toggle('active', +s.dataset.slide === idx));
    pills.forEach(p => p.classList.toggle('active', +p.dataset.go === idx));

    const activeSlide = slides[idx - 1];
    if (activeSlide && badgeText) badgeText.textContent = activeSlide.dataset.badge || `Slayt ${idx}`;
    counter.textContent = `${idx} / ${TOTAL_SLIDES}`;
    btnPrev.disabled = idx === 1;
    btnNext.disabled = idx === TOTAL_SLIDES;
    if (edgePrev) edgePrev.disabled = idx === 1;
    if (edgeNext) edgeNext.disabled = idx === TOTAL_SLIDES;

    if (pushHash && location.hash !== '#' + idx) {
      history.replaceState(null, '', '#' + idx);
    }

    requestAnimationFrame(() => {
      for (const w of widgets) {
        if (w.slide === currentSlide) {
          w.os.forEach(o => o.fit());
          w.draw();
        }
      }
    });
  }

  function toggleFs() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }
  document.addEventListener('fullscreenchange', () => {
    const isFs = !!document.fullscreenElement;
    btnFs.setAttribute('aria-pressed', isFs);
  });

  btnPrev.addEventListener('click', () => goTo(currentSlide - 1));
  btnNext.addEventListener('click', () => goTo(currentSlide + 1));
  edgePrev?.addEventListener('click', () => goTo(currentSlide - 1));
  edgeNext?.addEventListener('click', () => goTo(currentSlide + 1));
  pills.forEach(p => p.addEventListener('click', () => goTo(+p.dataset.go)));
  $('#logo-home').addEventListener('click', e => { e.preventDefault(); goTo(1); });
  btnFs.addEventListener('click', toggleFs);

  document.addEventListener('keydown', e => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); goTo(currentSlide + 1); }
    else if (e.key === ' ') {
      if (tag === 'BUTTON' || tag === 'A') return;
      e.preventDefault(); goTo(currentSlide + 1);
    }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goTo(currentSlide - 1); }
    else if (e.key === 'Home') { e.preventDefault(); goTo(1); }
    else if (e.key === 'End') { e.preventDefault(); goTo(TOTAL_SLIDES); }
    else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault(); toggleFs();
    }
  });

  window.addEventListener('hashchange', () => {
    const h = parseInt(location.hash.slice(1), 10);
    if (h >= 1 && h <= TOTAL_SLIDES && h !== currentSlide) goTo(h, false);
  });

  // MATLAB Kopyala butonu
  const btnCopy = $('#btn-copy-matlab');
  if (btnCopy) {
    btnCopy.addEventListener('click', async () => {
      const code = $('#matlab-code')?.textContent || '';
      const setDone = () => {
        $('span:last-child', btnCopy).textContent = 'Kopyalandı ✓';
        setTimeout(() => { $('span:last-child', btnCopy).textContent = 'Kopyala'; }, 1600);
      };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(code);
          setDone();
        } else throw new Error('no clipboard');
      } catch {
        const ta = document.createElement('textarea');
        ta.value = code; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.append(ta); ta.select();
        try { document.execCommand('copy'); setDone(); }
        catch { $('span:last-child', btnCopy).textContent = 'Seçip Ctrl+C'; setTimeout(() => { $('span:last-child', btnCopy).textContent = 'Kopyala'; }, 1600); }
        ta.remove();
      }
    });
  }

  const startHash = parseInt(location.hash.slice(1), 10);
  goTo(startHash >= 1 && startHash <= TOTAL_SLIDES ? startHash : 1, false);

  // Görsel büyütme (Lightbox)
  const lb = $('#lightbox'), lbImg = $('#lb-img');
  if (lb && lbImg) {
    $$('img[data-zoom]').forEach(img => {
      img.addEventListener('click', () => { lbImg.src = img.src; lbImg.alt = img.alt; lb.hidden = false; });
    });
    lb.addEventListener('click', () => { lb.hidden = true; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) lb.hidden = true; });
  }
}

/* ───────────── Başlat ───────────── */
function boot() {
  initSvgWidgets();
  initTs();
  renderMath(document.body);
  initHero();
  initCoreXY();
  initL1();
  initIki();
  if ($('#canli')) initLive();
  initDeck();
  requestAnimationFrame(loop);
  window.__sunumReady = true;
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

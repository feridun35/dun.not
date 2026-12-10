"use strict";

/* Termo Final Atölyesi — 13 Etkileşimli 60fps Canvas Simülasyonu
 * Sözleşme: window.SIMS = { mount(simId, containerEl) -> cleanup(), list: [...] }
 * Tüm hesaplar sıfıra bölme ve NaN korumalıdır; window.TABLES / window.TermoMath yoksa
 * yerleşik yedek verilerle sorunsuz çalışır.
 */
(function () {
  const LOGICAL_W = 720;
  const LOGICAL_H = 310;

  const C = {
    bg: "#121519",
    grid: "rgba(255,255,255,0.04)",
    gridBold: "rgba(255,255,255,0.08)",
    text: "#F2ECE0",
    muted: "#9AA3AE",
    dim: "#5D6672",
    led: "#FF2D20",
    red: "#FF6B61",
    redFill: "rgba(255,107,97,0.22)",
    blue: "#5CB8F2",
    blueFill: "rgba(92,184,242,0.22)",
    amber: "#F5B841",
    amberFill: "rgba(245,184,65,0.22)",
    green: "#4CD98B",
    greenFill: "rgba(76,217,139,0.20)",
    wall: "#7E8894",
    wallDark: "#2A3038"
  };

  const FONT_MONO = "'JetBrains Mono', 'Cascadia Mono', Consolas, monospace";
  const FONT_SANS = "'Archivo', 'Segoe UI', system-ui, sans-serif";

  // ── Yardımcı Matematik & Formatlama ──
  function clamp(v, lo, hi) {
    if (!Number.isFinite(v)) return lo;
    return v < lo ? lo : v > hi ? hi : v;
  }

  function safeDiv(a, b, fallback) {
    if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(b) < 1e-12) {
      return fallback === undefined ? 0 : fallback;
    }
    return a / b;
  }

  function fmt(v, d) {
    if (!Number.isFinite(v)) return "—";
    if (window.TermoMath && typeof window.TermoMath.fmt === "function") {
      return window.TermoMath.fmt(v, d);
    }
    if (d === undefined) {
      const a = Math.abs(v);
      d = a >= 1000 ? 1 : a >= 100 ? 2 : a >= 10 ? 2 : a >= 1 ? 3 : 4;
    }
    let s = (+v).toFixed(d);
    if (s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, "");
    return s;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpColor(rgbA, rgbB, t) {
    const k = clamp(t, 0, 1);
    const r = Math.round(lerp(rgbA[0], rgbB[0], k));
    const g = Math.round(lerp(rgbA[1], rgbB[1], k));
    const b = Math.round(lerp(rgbA[2], rgbB[2], k));
    return `rgb(${r},${g},${b})`;
  }

  const RGB_BLUE = [92, 184, 242];
  const RGB_AMBER = [245, 184, 65];
  const RGB_RED = [255, 92, 82];

  function tempColor(tNorm) {
    const k = clamp(tNorm, 0, 1);
    if (k < 0.5) return lerpColor(RGB_BLUE, RGB_AMBER, k * 2);
    return lerpColor(RGB_AMBER, RGB_RED, (k - 0.5) * 2);
  }

  // ── Termodinamik Tablo Yardımcıları (Fallback'li) ──
  const FALLBACK_A4 = {
    20: [2.3392, 0.001002, 57.762, 83.913, 2318.4, 2402.3, 83.915, 2453.5, 2537.4],
    40: [7.3851, 0.001008, 19.515, 167.53, 2261.9, 2429.4, 167.53, 2406.0, 2573.5],
    60: [19.947, 0.001017, 7.6670, 251.16, 2204.7, 2455.9, 251.18, 2357.7, 2608.8],
    80: [47.416, 0.001029, 3.4053, 334.97, 2146.6, 2481.6, 335.02, 2308.0, 2643.0],
    100: [101.42, 0.001043, 1.6720, 419.06, 2087.0, 2506.0, 419.17, 2256.4, 2675.6],
    120: [198.67, 0.001060, 0.89133, 503.60, 2025.3, 2528.9, 503.81, 2202.1, 2706.0],
    150: [476.16, 0.001091, 0.39248, 631.66, 1927.4, 2559.1, 632.18, 2113.8, 2745.9],
    200: [1554.9, 0.001157, 0.12721, 850.46, 1743.7, 2594.2, 852.26, 1939.8, 2792.0],
    250: [3976.2, 0.001252, 0.050085, 1080.7, 1521.1, 2601.8, 1085.7, 1715.3, 2801.0],
    300: [8587.9, 0.001404, 0.021659, 1332.7, 1230.9, 2563.6, 1344.8, 1404.8, 2749.6]
  };

  const FALLBACK_A5 = {
    10: [45.81, 0.001010, 14.670, 191.80, 2245.4, 2437.2, 191.81, 2392.1, 2583.9],
    50: [81.32, 0.001030, 3.2403, 340.49, 2142.7, 2483.2, 340.54, 2304.7, 2645.2],
    100: [99.61, 0.001043, 1.6941, 417.40, 2088.2, 2505.6, 417.51, 2257.5, 2675.0],
    200: [120.21, 0.001061, 0.88578, 504.50, 2024.6, 2529.1, 504.71, 2201.6, 2706.3],
    300: [133.52, 0.001073, 0.60582, 561.11, 1982.1, 2543.2, 561.43, 2163.5, 2724.9],
    500: [151.83, 0.001093, 0.37483, 639.54, 1921.2, 2560.7, 640.09, 2108.0, 2748.1],
    800: [170.41, 0.001115, 0.24035, 719.97, 1856.1, 2576.0, 720.87, 2047.5, 2768.3],
    1000: [179.88, 0.001127, 0.19436, 761.39, 1821.4, 2582.8, 762.51, 2014.6, 2777.1],
    2000: [212.38, 0.001177, 0.099587, 906.12, 1693.0, 2599.1, 908.47, 1889.8, 2798.3],
    4000: [250.35, 0.001252, 0.049779, 1082.4, 1519.3, 2601.7, 1087.4, 1713.5, 2800.8],
    6000: [275.59, 0.001319, 0.032449, 1205.8, 1383.8, 2589.6, 1213.7, 1570.9, 2784.6],
    10000: [311.00, 0.001452, 0.018028, 1393.3, 1152.1, 2545.4, 1407.8, 1317.9, 2725.5]
  };

  function getTable(name) {
    if (window.TABLES && window.TABLES[name]) return window.TABLES[name];
    if (name === "A4") return FALLBACK_A4;
    if (name === "A5") return FALLBACK_A5;
    return null;
  }

  function interpRow(tab, key) {
    const ks = Object.keys(tab).map(Number).sort((a, b) => a - b);
    if (!ks.length) return [];
    if (key <= ks[0]) return tab[ks[0]].slice();
    if (key >= ks[ks.length - 1]) return tab[ks[ks.length - 1]].slice();
    for (let i = 0; i < ks.length - 1; i++) {
      const k0 = ks[i];
      const k1 = ks[i + 1];
      if (key >= k0 && key <= k1) {
        const t = (key - k0) / (k1 - k0);
        const r0 = tab[k0];
        const r1 = tab[k1];
        return r0.map((v, idx) => lerp(v, r1[idx], t));
      }
    }
    return tab[ks[0]].slice();
  }

  // Basınca göre log-interpolasyon (eğriler P ile logaritmik ölçeklenir)
  function interpA5ByP(P_kPa) {
    const tab = getTable("A5");
    const ks = Object.keys(tab).map(Number).sort((a, b) => a - b);
    if (P_kPa <= ks[0]) return tab[ks[0]].slice();
    if (P_kPa >= ks[ks.length - 1]) return tab[ks[ks.length - 1]].slice();
    for (let i = 0; i < ks.length - 1; i++) {
      const p0 = ks[i];
      const p1 = ks[i + 1];
      if (P_kPa >= p0 && P_kPa <= p1) {
        const t = (Math.log(P_kPa) - Math.log(p0)) / (Math.log(p1) - Math.log(p0));
        const r0 = tab[p0];
        const r1 = tab[p1];
        return r0.map((v, idx) => lerp(v, r1[idx], t));
      }
    }
    return tab[ks[0]].slice();
  }

  // ── Canvas Çizim Araçları ──
  function clearCanvas(ctx) {
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 30; x < LOGICAL_W; x += 30) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, LOGICAL_H);
    }
    for (let y = 30; y < LOGICAL_H; y += 30) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(LOGICAL_W, y + 0.5);
    }
    ctx.stroke();
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, lw, head) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 2) return;
    const ang = Math.atan2(dy, dx);
    const hs = head || 7;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw || 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - Math.cos(ang) * (hs * 0.6), y2 - Math.sin(ang) * (hs * 0.6));
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - hs * Math.cos(ang - 0.45), y2 - hs * Math.sin(ang - 0.45));
    ctx.lineTo(x2 - hs * Math.cos(ang + 0.45), y2 - hs * Math.sin(ang + 0.45));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawWavyHeat(ctx, x1, y1, x2, y2, time, color, label, count) {
    const n = count || 3;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 6) return;
    const ux = dx / len;
    const uy = dy / len;
    const px = -uy;
    const py = ux;

    ctx.save();
    for (let k = 0; k < n; k++) {
      const off = (k - (n - 1) / 2) * 11;
      const sx = x1 + px * off;
      const sy = y1 + py * off;
      const ex = x2 + px * off;
      const ey = y2 + py * off;

      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const amp = (i === 0 || i > steps - 2) ? 0 : Math.sin(u * Math.PI * 3.5 - time * 6 + k) * 3.2;
        const x = lerp(sx, ex, u * 0.88) + px * amp;
        const y = lerp(sy, ey, u * 0.88) + py * amp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      drawArrow(ctx, lerp(sx, ex, 0.85), lerp(sy, ey, 0.85), ex, ey, color, 1.8, 5.5);
    }
    if (label) {
      ctx.fillStyle = color;
      ctx.font = `600 11px ${FONT_MONO}`;
      if (Math.abs(px) > Math.abs(py)) {
        ctx.textAlign = px >= 0 ? "left" : "right";
        ctx.fillText(label, (x1 + x2) / 2 + px * (n * 5.5 + 8), (y1 + y2) / 2 + 4);
      } else {
        ctx.textAlign = "center";
        ctx.fillText(label, (x1 + x2) / 2, (y1 + y2) / 2 + py * (n * 6 + 12) + 4);
      }
    }
    ctx.restore();
  }

  function drawLabel(ctx, text, x, y, color, align, size, weight) {
    ctx.fillStyle = color || C.text;
    ctx.font = `${weight || 600} ${size || 11}px ${FONT_MONO}`;
    ctx.textAlign = align || "left";
    ctx.fillText(text, x, y);
  }

  function drawBar(ctx, x, y, w, h, frac, color, label, valText) {
    const f = clamp(frac, 0, 1);
    ctx.save();
    roundRect(ctx, x, y, w, h, 4);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    ctx.stroke();

    if (f > 0.005) {
      roundRect(ctx, x + 1, y + 1, Math.max(4, (w - 2) * f), h - 2, 3);
      ctx.fillStyle = color;
      ctx.fill();
    }
    if (label) {
      ctx.fillStyle = C.text;
      ctx.font = `500 10.5px ${FONT_MONO}`;
      ctx.textAlign = "left";
      ctx.fillText(label, x, y - 5);
    }
    if (valText) {
      ctx.fillStyle = color;
      ctx.font = `600 10.5px ${FONT_MONO}`;
      ctx.textAlign = "right";
      ctx.fillText(valText, x + w, y - 5);
    }
    ctx.restore();
  }

  function drawGauge(ctx, cx, cy, r, frac, title, valStr, color) {
    const f = clamp(frac, 0, 1);
    const startA = Math.PI * 0.78;
    const endA = Math.PI * 2.22;
    const curA = lerp(startA, endA, f);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, startA, endA);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r, startA, curA);
    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.stroke();

    const nx = cx + Math.cos(curA) * (r - 6);
    const ny = cy + Math.sin(curA) * (r - 6);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(nx, ny);
    ctx.strokeStyle = C.text;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.fillStyle = C.muted;
    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.textAlign = "center";
    ctx.fillText(title, cx, cy + r + 9);

    ctx.fillStyle = C.text;
    ctx.font = `600 11px ${FONT_MONO}`;
    ctx.fillText(valStr, cx, cy + 16);
    ctx.restore();
  }

  // ── Ortak DOM Kurucu ──
  function createSimUI(containerEl, cfg) {
    const cleanups = [];
    let box;
    if (containerEl.classList && containerEl.classList.contains("sim-kutu")) {
      box = containerEl;
      box.innerHTML = "";
    } else {
      containerEl.innerHTML = "";
      box = document.createElement("div");
      box.className = "sim-kutu";
      containerEl.appendChild(box);
    }

    const head = document.createElement("div");
    head.className = "sim-bas";
    const titleEl = document.createElement("div");
    titleEl.className = "sim-ad";
    titleEl.textContent = cfg.ad;
    const hintEl = document.createElement("div");
    hintEl.className = "sim-ipucu";
    hintEl.textContent = cfg.ipucu;
    head.appendChild(titleEl);
    head.appendChild(hintEl);
    box.appendChild(head);

    const senButtons = [];
    if (cfg.senaryolar && cfg.senaryolar.length) {
      const senBar = document.createElement("div");
      senBar.className = "sim-senaryolar";
      const etik = document.createElement("span");
      etik.className = "sb-etik";
      etik.textContent = "HEMEN DENE:";
      senBar.appendChild(etik);
      cfg.senaryolar.forEach((s, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sim-sen-btn" + (s.aktif ? " aktif" : "");
        btn.textContent = s.ad;
        const onClick = () => {
          senButtons.forEach((b, j) => b.classList.toggle("aktif", j === idx));
          if (s.onClick) s.onClick(btn, idx);
        };
        btn.addEventListener("click", onClick);
        cleanups.push(() => btn.removeEventListener("click", onClick));
        senButtons.push(btn);
        senBar.appendChild(btn);
      });
      box.appendChild(senBar);
    }

    const wrap = document.createElement("div");
    wrap.className = "sim-tuval-sar";
    const canvas = document.createElement("canvas");
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(LOGICAL_W * dpr);
    canvas.height = Math.round(LOGICAL_H * dpr);
    wrap.appendChild(canvas);
    box.appendChild(wrap);

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const modButtons = {};
    let modBar = null;
    if (cfg.modlar && cfg.modlar.length) {
      modBar = document.createElement("div");
      modBar.className = "sim-modlar";
      cfg.modlar.forEach((m) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sim-mod" + (m.aktif ? " aktif" : "");
        btn.textContent = m.label;
        const onClick = () => m.onClick(btn, modButtons);
        btn.addEventListener("click", onClick);
        cleanups.push(() => btn.removeEventListener("click", onClick));
        modButtons[m.id] = btn;
        modBar.appendChild(btn);
      });
      box.appendChild(modBar);
    }

    const ctrlRefs = {};
    if (cfg.kontroller && cfg.kontroller.length) {
      const ctrls = document.createElement("div");
      ctrls.className = "sim-kontroller";
      cfg.kontroller.forEach((c) => {
        const div = document.createElement("div");
        div.className = "sim-ctrl";
        const lbl = document.createElement("label");
        const span = document.createElement("span");
        span.textContent = c.label;
        const strong = document.createElement("strong");
        strong.textContent = c.format ? c.format(c.value) : String(c.value);
        lbl.appendChild(span);
        lbl.appendChild(strong);

        const input = document.createElement("input");
        input.type = "range";
        input.min = String(c.min);
        input.max = String(c.max);
        input.step = String(c.step || 1);
        input.value = String(c.value);

        const onInput = () => {
          const val = parseFloat(input.value);
          strong.textContent = c.format ? c.format(val) : String(val);
          if (c.onChange) c.onChange(val);
        };
        input.addEventListener("input", onInput);
        cleanups.push(() => input.removeEventListener("input", onInput));

        div.appendChild(lbl);
        div.appendChild(input);
        ctrls.appendChild(div);
        ctrlRefs[c.id] = { div, input, strong, span, cfg: c };
      });
      box.appendChild(ctrls);
    }

    const metricRefs = {};
    if (cfg.metrikler && cfg.metrikler.length) {
      const mGrid = document.createElement("div");
      mGrid.className = "sim-metrikler";
      cfg.metrikler.forEach((m) => {
        const card = document.createElement("div");
        card.className = "sim-metrik";
        const mk = document.createElement("div");
        mk.className = "mk";
        mk.textContent = m.label;
        const mv = document.createElement("div");
        mv.className = "mv" + (m.cls ? " " + m.cls : "");
        mv.textContent = "—";
        card.appendChild(mk);
        card.appendChild(mv);
        mGrid.appendChild(card);
        metricRefs[m.id] = { mk, mv };
      });
      box.appendChild(mGrid);
    }

    const commentEl = document.createElement("div");
    commentEl.className = "sim-yorum";
    box.appendChild(commentEl);

    function setActiveMod(groupPrefixOrIds, activeId) {
      groupPrefixOrIds.forEach((id) => {
        if (modButtons[id]) {
          modButtons[id].classList.toggle("aktif", id === activeId);
        }
      });
    }

    function setMetric(id, value, cls) {
      const ref = metricRefs[id];
      if (!ref) return;
      ref.mv.textContent = value;
      if (cls !== undefined) {
        ref.mv.className = "mv" + (cls ? " " + cls : "");
      }
    }

    function setCtrlValue(id, val) {
      const r = ctrlRefs[id];
      if (!r) return;
      r.input.value = String(val);
      r.strong.textContent = r.cfg.format ? r.cfg.format(val) : String(val);
    }

    let rafId = 0;
    let disposed = false;
    let lastTs = 0;

    function startLoop(renderFn) {
      function tick(ts) {
        if (disposed) return;
        const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 0.016;
        lastTs = ts;
        renderFn(ts / 1000, dt);
        rafId = window.requestAnimationFrame(tick);
      }
      rafId = window.requestAnimationFrame(tick);
    }

    function cleanup() {
      disposed = true;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      cleanups.forEach((fn) => fn());
      cleanups.length = 0;
    }

    function setActiveSen(idx) {
      senButtons.forEach((b, j) => b.classList.toggle("aktif", j === idx));
    }

    return {
      ctx,
      box,
      ctrlRefs,
      modButtons,
      senButtons,
      commentEl,
      setActiveMod,
      setActiveSen,
      setMetric,
      setCtrlValue,
      startLoop,
      cleanup
    };
  }

  // =========================================================================
  // 1. "tv-kubbe" — Vize Köprüsü: Su T-v Kubbesi & Faz Bölgeleri
  // =========================================================================
  function mountTvKubbe(containerEl) {
    // Su doyma eğrisi noktaları (T °C -> [vf, vg]) kritik nokta 373.95°C, vkr = 0.003106
    const domePts = [
      [20, 0.001002, 57.762],
      [40, 0.001008, 19.515],
      [60, 0.001017, 7.667],
      [80, 0.001029, 3.4053],
      [100, 0.001043, 1.6720],
      [120, 0.001060, 0.8913],
      [150, 0.001091, 0.3925],
      [180, 0.001127, 0.1940],
      [200, 0.001157, 0.1272],
      [250, 0.001252, 0.0501],
      [300, 0.001404, 0.02166],
      [340, 0.001638, 0.0108],
      [365, 0.00199, 0.00595],
      [373.95, 0.003106, 0.003106]
    ];

    const state = {
      mode: "pv", // "pv" | "pt"
      P: 500,     // kPa
      vSlider: 640, // 0..1000 log scale 0.001..2.5
      T_in: 180   // °C (pt modunda)
    };

    function sliderToV(s) {
      const f = clamp(s / 1000, 0, 1);
      return Math.pow(10, lerp(Math.log10(0.001), Math.log10(2.5), f));
    }

    function vToSlider(v) {
      const f = (Math.log10(clamp(v, 0.001, 2.5)) - Math.log10(0.001)) / (Math.log10(2.5) - Math.log10(0.001));
      return Math.round(clamp(f, 0, 1) * 1000);
    }

    const ui = createSimUI(containerEl, {
      id: "tv-kubbe",
      ad: "Vize Köprüsü · Su T-v Kubbesi & Tablo Seçici",
      ipucu: "Basıncı ve özgül hacmi (veya sıcaklığı) kaydır; noktanın kubbe içindeki fazını ve tabloyu izle",
      modlar: [
        {
          id: "pv",
          label: "P ve v Seç (Kubbede Gez)",
          aktif: true,
          onClick: () => {
            state.mode = "pv";
            ui.setActiveMod(["pv", "pt"], "pv");
            ui.ctrlRefs.v.div.style.display = "";
            ui.ctrlRefs.T.div.style.display = "none";
          }
        },
        {
          id: "pt",
          label: "P ve T Seç (T ile Tdoy Kıyasla)",
          aktif: false,
          onClick: () => {
            state.mode = "pt";
            ui.setActiveMod(["pv", "pt"], "pt");
            ui.ctrlRefs.v.div.style.display = "none";
            ui.ctrlRefs.T.div.style.display = "";
          }
        }
      ],
      kontroller: [
        {
          id: "P",
          label: "Basınç P (kPa)",
          min: 100,
          max: 3000,
          step: 25,
          value: state.P,
          format: (v) => `${Math.round(v)} kPa`,
          onChange: (v) => { state.P = v; }
        },
        {
          id: "v",
          label: "Özgül Hacim v (log ölçek)",
          min: 0,
          max: 1000,
          step: 5,
          value: state.vSlider,
          format: (s) => `${fmt(sliderToV(s), 4)} m³/kg`,
          onChange: (s) => { state.vSlider = s; }
        },
        {
          id: "T",
          label: "Sıcaklık T (°C)",
          min: 40,
          max: 380,
          step: 2,
          value: state.T_in,
          format: (v) => `${Math.round(v)} °C`,
          onChange: (v) => { state.T_in = v; }
        }
      ],
      metrikler: [
        { id: "bolge", label: "Bölge / Tablo", cls: "v-amber" },
        { id: "tdoy", label: "T_doy @ P", cls: "v-mavi" },
        { id: "x", label: "Kuruluk (x)", cls: "v-ok" },
        { id: "tv", label: "Anlık T · v", cls: "v-led" }
      ]
    });

    ui.ctrlRefs.T.div.style.display = "none";

    // Parçacıklar (buhar molekülleri)
    const parts = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 37) % 100 / 100,
      y: (i * 53) % 100 / 100,
      vx: ((i % 7) - 3) * 0.14,
      vy: (((i * 3) % 7) - 3) * 0.14
    }));

    // Koordinat dönüşümleri (sol panel T-v grafiği)
    const gx0 = 56, gx1 = 445, gy0 = 26, gy1 = 278;
    const vMin = 0.0007, vMax = 3.2;
    const tMin = 20, tMax = 410;
    function mapV(v) {
      const f = (Math.log10(clamp(v, vMin, vMax)) - Math.log10(vMin)) / (Math.log10(vMax) - Math.log10(vMin));
      return gx0 + f * (gx1 - gx0);
    }
    function mapT(T) {
      const f = (clamp(T, tMin, tMax) - tMin) / (tMax - tMin);
      return gy1 - f * (gy1 - gy0);
    }

    function computeState() {
      const row = interpA5ByP(state.P);
      const Tdoy = row[0];
      const vf = row[1];
      const vg = row[2];

      let v, T, bolge, tablo, x = NaN, color, tankFrac;
      if (state.mode === "pv") {
        v = sliderToV(state.vSlider);
        if (v < vf) {
          bolge = "Sıkıştırılmış Sıvı";
          tablo = "Tablo A-7 (≈ A-4 @ T)";
          color = C.blue;
          // İzobar solda neredeyse dik iner
          const ratio = clamp((vf - v) / (vf * 0.25), 0, 1);
          T = clamp(Tdoy - ratio * 85, 25, Tdoy - 1);
          tankFrac = 0.0;
        } else if (v <= vg) {
          bolge = "Doymuş Karışım";
          tablo = "Tablo A-4 / A-5";
          color = C.amber;
          T = Tdoy;
          x = clamp(safeDiv(v - vf, vg - vf, 0), 0, 1);
          tankFrac = x;
        } else {
          bolge = "Kızgın Buhar";
          tablo = "Tablo A-6";
          color = C.red;
          const Tk = (Tdoy + 273.15) * Math.pow(v / vg, 0.92);
          T = clamp(Tk - 273.15, Tdoy + 1, 520);
          tankFrac = 1.0;
        }
      } else {
        T = state.T_in;
        if (T < Tdoy - 0.5) {
          bolge = "Sıkıştırılmış Sıvı";
          tablo = "Tablo A-7 (≈ A-4 @ T)";
          color = C.blue;
          const rA4 = interpRow(getTable("A4"), clamp(T, 20, 300));
          v = rA4[1] * (1 - 0.0005 * (state.P / 1000));
          tankFrac = 0.0;
        } else if (T <= Tdoy + 0.5) {
          bolge = "Doyma Sınırı (f–g)";
          tablo = "Tablo A-4 / A-5";
          color = C.amber;
          v = (vf + vg) * 0.35;
          x = safeDiv(v - vf, vg - vf, 0.5);
          tankFrac = x;
        } else {
          bolge = "Kızgın Buhar";
          tablo = "Tablo A-6";
          color = C.red;
          v = vg * ((T + 273.15) / (Tdoy + 273.15));
          tankFrac = 1.0;
        }
      }
      return { Tdoy, vf, vg, v, T, bolge, tablo, x, color, tankFrac };
    }

    ui.startLoop((time, dt) => {
      const { ctx } = ui;
      clearCanvas(ctx);
      const st = computeState();

      // Eksenler
      ctx.strokeStyle = C.muted;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(gx0, gy0);
      ctx.lineTo(gx0, gy1);
      ctx.lineTo(gx1, gy1);
      ctx.stroke();

      drawLabel(ctx, "T (°C)", gx0 - 6, gy0 - 8, C.muted, "center", 10.5);
      drawLabel(ctx, "v (m³/kg, log)", gx1, gy1 + 22, C.muted, "right", 10.5);

      // Eksen işaretleri
      [100, 200, 300, 374].forEach((tVal) => {
        const py = mapT(tVal);
        ctx.strokeStyle = C.gridBold;
        ctx.beginPath(); ctx.moveTo(gx0, py); ctx.lineTo(gx1, py); ctx.stroke();
        drawLabel(ctx, String(tVal), gx0 - 6, py + 4, C.dim, "right", 9.5);
      });
      [0.001, 0.01, 0.1, 1.0].forEach((vVal) => {
        const px = mapV(vVal);
        ctx.strokeStyle = C.gridBold;
        ctx.beginPath(); ctx.moveTo(px, gy0); ctx.lineTo(px, gy1); ctx.stroke();
        drawLabel(ctx, String(vVal), px, gy1 + 13, C.dim, "center", 9.5);
      });

      // Kubbe dolgusu
      ctx.beginPath();
      domePts.forEach((p, idx) => {
        const px = mapV(p[1]), py = mapT(p[0]);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      for (let i = domePts.length - 1; i >= 0; i--) {
        ctx.lineTo(mapV(domePts[i][2]), mapT(domePts[i][0]));
      }
      ctx.closePath();
      ctx.fillStyle = "rgba(245,184,65,0.08)";
      ctx.fill();

      // Doymuş sıvı (mavi) ve doymuş buhar (kırmızı) eğrileri
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = C.blue;
      ctx.beginPath();
      domePts.forEach((p, i) => {
        const x = mapV(p[1]), y = mapT(p[0]);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      ctx.strokeStyle = C.red;
      ctx.beginPath();
      domePts.forEach((p, i) => {
        const x = mapV(p[2]), y = mapT(p[0]);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Kritik nokta
      const knX = mapV(0.003106), knY = mapT(373.95);
      ctx.fillStyle = C.amber;
      ctx.beginPath(); ctx.arc(knX, knY, 4.5, 0, Math.PI * 2); ctx.fill();
      drawLabel(ctx, "K.N. (374°C, 22.1 MPa)", knX + 8, knY + 3, C.amber, "left", 9.5);

      // Bölge etiketleri
      drawLabel(ctx, "Sıkıştırılmış", gx0 + 6, gy1 - 120, C.blue, "left", 9.5);
      drawLabel(ctx, "Sıvı (A-7)", gx0 + 6, gy1 - 108, C.blue, "left", 9.5);
      drawLabel(ctx, "Islak Buhar", (mapV(st.vf) + mapV(st.vg)) / 2, mapT(105), C.amber, "center", 10);
      drawLabel(ctx, "Kızgın Buhar (A-6)", gx1 - 6, gy1 - 160, C.red, "right", 10);

      // Seçili P sabit basınç izobarı
      const pY = mapT(st.Tdoy);
      const vfX = mapV(st.vf);
      const vgX = mapV(st.vg);
      ctx.save();
      ctx.strokeStyle = "rgba(245,184,65,0.65)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(vfX - 18, gy1 - 8);
      ctx.lineTo(vfX, pY);
      ctx.lineTo(vgX, pY);
      ctx.lineTo(Math.min(gx1, vgX + 65), mapT(Math.min(400, st.Tdoy + 190)));
      ctx.stroke();
      ctx.restore();
      drawLabel(ctx, `P = ${Math.round(state.P)} kPa (Tdoy=${fmt(st.Tdoy, 1)}°C)`, gx0 + 8, pY - 6, C.amber, "left", 9.5);

      // Anlık durum noktası
      const curX = mapV(st.v);
      const curY = mapT(st.T);
      const pulse = 6 + Math.sin(time * 5) * 1.8;
      ctx.beginPath();
      ctx.arc(curX, curY, pulse + 4, 0, Math.PI * 2);
      ctx.fillStyle = st.color === C.blue ? C.blueFill : st.color === C.red ? C.redFill : C.amberFill;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(curX, curY, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = st.color;
      ctx.fill();
      ctx.strokeStyle = "#FFF";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Sağ taraf: Canlı Silindir / Tank Kesiti
      const tx = 485, ty = 26, tw = 210, th = 252;
      roundRect(ctx, tx, ty, tw, th, 8);
      ctx.fillStyle = "rgba(255,255,255,0.03)";
      ctx.fill();
      ctx.strokeStyle = C.wall;
      ctx.lineWidth = 2;
      ctx.stroke();

      drawLabel(ctx, "SİLİNDİR KESİTİ", tx + tw / 2, ty + 18, C.muted, "center", 10.5);

      const chX = tx + 22, chW = tw - 44, chBot = ty + th - 26, chTopMax = ty + 42;
      const maxH = chBot - chTopMax;
      // Piston konumu hacme göre (log ölçekli görsel yükseklik)
      const vLogFrac = clamp((Math.log10(clamp(st.v, 0.001, 2.5)) - Math.log10(0.001)) / (Math.log10(2.5) - Math.log10(0.001)), 0.16, 1);
      const chH = maxH * vLogFrac;
      const pistonY = chBot - chH;

      // Sıvı vs Buhar doluluğu
      const liqFrac = st.tankFrac === 0 ? 1 : st.tankFrac === 1 ? 0 : clamp(1 - st.tankFrac, 0.06, 0.94);
      const liqH = chH * liqFrac;

      if (liqH > 1) {
        ctx.fillStyle = "rgba(92,184,242,0.34)";
        ctx.fillRect(chX, chBot - liqH, chW, liqH);
        ctx.strokeStyle = C.blue;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let px = 0; px <= chW; px += 6) {
          const wy = (chBot - liqH) + Math.sin(px * 0.14 + time * 4) * 1.5;
          if (px === 0) ctx.moveTo(chX + px, wy); else ctx.lineTo(chX + px, wy);
        }
        ctx.stroke();
      }

      // Buhar bölgesi moleküller
      const vapH = chH - liqH;
      if (vapH > 6) {
        const vapTop = pistonY + 8;
        const spd = 0.4 + clamp((st.T - 40) / 300, 0, 1.5);
        parts.forEach((p) => {
          p.x = (p.x + p.vx * dt * spd + 1) % 1;
          p.y = (p.y + p.vy * dt * spd + 1) % 1;
          const mx = chX + 6 + p.x * (chW - 12);
          const my = vapTop + p.y * Math.max(4, vapH - 14);
          ctx.fillStyle = st.color === C.red ? C.red : C.amber;
          ctx.beginPath();
          ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Piston kapağı
      ctx.fillStyle = "#525C68";
      ctx.fillRect(chX - 2, pistonY - 7, chW + 4, 8);
      ctx.strokeStyle = C.text;
      ctx.lineWidth = 1;
      ctx.strokeRect(chX - 2, pistonY - 7, chW + 4, 8);
      // Piston kolu
      ctx.fillStyle = "#8C96A2";
      ctx.fillRect(tx + tw / 2 - 4, ty + 28, 8, Math.max(4, pistonY - 7 - (ty + 28)));

      // İç duvarlar
      ctx.strokeStyle = C.wall;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(chX, ty + 34);
      ctx.lineTo(chX, chBot);
      ctx.lineTo(chX + chW, chBot);
      ctx.lineTo(chX + chW, ty + 34);
      ctx.stroke();

      drawLabel(ctx, st.bolge.toUpperCase(), tx + tw / 2, ty + th - 8, st.color, "center", 10.5);

      // Metrikler & Yorum
      ui.setMetric("bolge", st.tablo, st.color === C.blue ? "v-mavi" : st.color === C.red ? "v-led" : "v-amber");
      ui.setMetric("tdoy", `${fmt(st.Tdoy, 2)} °C`, "v-mavi");
      ui.setMetric("x", Number.isFinite(st.x) ? `${fmt(st.x * 100, 1)}% (${fmt(st.x, 3)})` : "Tek Faz", Number.isFinite(st.x) ? "v-ok" : "");
      ui.setMetric("tv", `${fmt(st.T, 1)}°C · ${fmt(st.v, 4)}`, st.color === C.red ? "v-led" : st.color === C.blue ? "v-mavi" : "v-amber");

      if (st.bolge.includes("Sıkıştırılmış")) {
        ui.commentEl.textContent = `Basınç ${Math.round(state.P)} kPa iken madde tamamen sıvı bölgede (v < v_f=${fmt(st.vf, 5)}). Sıkıştırılmış sıvı tablosu A-7 yoksa T sıcaklığındaki A-4 doymuş sıvı değerleri (h ≈ h_f@T) kullanılır.`;
      } else if (Number.isFinite(st.x)) {
        ui.commentEl.textContent = `Kubbe içindesiniz! Sıcaklık Tdoy = ${fmt(st.Tdoy, 1)}°C'ye kilitlendi. Kuruluk x = ${fmt(st.x, 3)} yani kütlenin %${fmt(st.x * 100, 1)}'i buhar, %${fmt((1 - st.x) * 100, 1)}'i sıvı fazda.`;
      } else {
        ui.commentEl.textContent = `Kızgın buhar bölgesindesiniz (v > v_g=${fmt(st.vg, 4)} m³/kg, T > Tdoy). Doyma tabloları artık geçersiz; P ve T ile doğrudan Tablo A-6'ya girilir.`;
      }
    });

    return ui.cleanup;
  }

  // =========================================================================
  // 2. "enerji-terazi" — K1 · I. Yasa Kapalı Sistem Terazisi
  // =========================================================================
  function mountEnerjiTerazi(containerEl) {
    const state = {
      mode: "m3", // m1, m2, m3, m4
      Q: 120,     // kJ
      We: 40      // kJ
    };

    const ui = createSimUI(containerEl, {
      id: "enerji-terazi",
      ad: "K1 · I. Yasa Kapalı Sistem Enerji Terazisi",
      ipucu: "4 farklı kapalı sistem durumunu seç; Q ve W sınırlarının ΔU ile ΔH'ı nasıl doldurduğunu izle",
      senaryolar: [
        {
          ad: "① Sabit Basınç Isıtma",
          aktif: true,
          onClick: () => {
            setMode("m3");
            state.Q = 140; state.We = 0;
            ui.setCtrlValue("Q", 140); ui.setCtrlValue("We", 0);
          }
        },
        {
          ad: "② Adyabatik Pervane (Q=0)",
          onClick: () => {
            setMode("m2");
            state.Q = 0; state.We = 110;
            ui.setCtrlValue("Q", 0); ui.setCtrlValue("We", 110);
          }
        },
        {
          ad: "③ Vakumda Genişleme (W=0)",
          onClick: () => {
            setMode("m4");
            state.Q = 0; state.We = 0;
            ui.setCtrlValue("Q", 0); ui.setCtrlValue("We", 0);
          }
        }
      ],
      modlar: [
        { id: "m1", label: "1. Sadece Isı (V=sbt)", aktif: false, onClick: () => setMode("m1") },
        { id: "m2", label: "2. Adyabatik İş (Q=0)", aktif: false, onClick: () => setMode("m2") },
        { id: "m3", label: "3. Sabit Basınç Piston", aktif: true, onClick: () => setMode("m3") },
        { id: "m4", label: "4. Vakumda Genişleme", aktif: false, onClick: () => setMode("m4") }
      ],
      kontroller: [
        {
          id: "Q",
          label: "Net Isı Girişi Q_giren (kJ)",
          min: -100,
          max: 250,
          step: 5,
          value: state.Q,
          format: (v) => `${v >= 0 ? "+" : ""}${Math.round(v)} kJ`,
          onChange: (v) => { state.Q = v; }
        },
        {
          id: "We",
          label: "Mil + Elektrik İşi W_e/mil (kJ)",
          min: 0,
          max: 150,
          step: 5,
          value: state.We,
          format: (v) => `${Math.round(v)} kJ`,
          onChange: (v) => { state.We = v; }
        }
      ],
      metrikler: [
        { id: "du", label: "İç Enerji ΔU", cls: "v-led" },
        { id: "ws", label: "Sınır İşi W_s", cls: "v-amber" },
        { id: "dh", label: "Entalpi ΔH (Hava)", cls: "v-ok" },
        { id: "enet", label: "Net Giren E_net", cls: "v-mavi" }
      ]
    });

    function setMode(m) {
      state.mode = m;
      ui.setActiveMod(["m1", "m2", "m3", "m4"], m);
    }

    const parts = Array.from({ length: 28 }, (_, i) => ({
      x: (i * 23) % 100 / 100,
      y: (i * 41) % 100 / 100,
      vx: ((i % 5) - 2) * 0.25,
      vy: (((i * 3) % 5) - 2) * 0.25
    }));

    function calc() {
      let Q_eff = state.Q;
      let We_eff = state.We;
      let Ws = 0;
      let dU = 0;
      let dH = 0;
      if (state.mode === "m1") {
        // Sadece ısı: sabit hacimli tank, We=0, Ws=0
        We_eff = 0;
        Ws = 0;
        dU = Q_eff;
        dH = dU * 1.4; // V=sbt iken H=U+PV artar ama iş yoktur
      } else if (state.mode === "m2") {
        // Adyabatik iş: Q=0, We içeri iş yapar -> dU = We
        Q_eff = 0;
        Ws = 0;
        dU = We_eff;
        dH = dU * 1.4;
      } else if (state.mode === "m3") {
        // Sabit basınçlı piston (hava k=1.4): Q + We = ΔH = ΔU + Ws
        const totalIn = Q_eff + We_eff;
        dH = totalIn;
        dU = totalIn / 1.4;
        Ws = totalIn - dU;
      } else {
        // Vakumda genişleme (serbest genişleme): Q=0, We=0, Ws=0 -> dU=0
        Q_eff = 0;
        We_eff = 0;
        Ws = 0;
        dU = 0;
        dH = 0;
      }
      return { Q_eff, We_eff, Ws, dU, dH, E_net: Q_eff + We_eff - Ws };
    }

    ui.startLoop((time, dt) => {
      const { ctx } = ui;
      clearCanvas(ctx);
      const r = calc();

      // Sol Panel (20..330): Sistem Çizimi
      const bx = 55, bw = 220, bot = 246;
      const speed = 0.5 + clamp((r.dU + 120) / 240, 0.05, 1.8);

      if (state.mode === "m1") {
        // Sabit hacimli rijit tank + alev/soğutma
        const top = 76;
        roundRect(ctx, bx, top, bw, bot - top, 6);
        ctx.fillStyle = "rgba(255,255,255,0.03)";
        ctx.fill();
        ctx.strokeStyle = C.wall;
        ctx.lineWidth = 3;
        ctx.stroke();

        // Kilitli pimler
        ctx.fillStyle = C.amber;
        ctx.fillRect(bx - 10, top + 6, 10, 8);
        ctx.fillRect(bx + bw, top + 6, 10, 8);
        drawLabel(ctx, "V = SABİT (W = 0)", bx + bw / 2, top - 10, C.muted, "center", 10.5);

        parts.forEach((p) => {
          p.x = (p.x + p.vx * dt * speed + 1) % 1;
          p.y = (p.y + p.vy * dt * speed + 1) % 1;
          ctx.fillStyle = r.Q_eff >= 0 ? C.red : C.blue;
          ctx.beginPath();
          ctx.arc(bx + 12 + p.x * (bw - 24), top + 12 + p.y * (bot - top - 24), 2.8, 0, Math.PI * 2);
          ctx.fill();
        });

        if (r.Q_eff >= 0) {
          drawWavyHeat(ctx, bx + bw / 2, bot + 44, bx + bw / 2, bot + 4, time, C.red, `Q = +${Math.round(r.Q_eff)} kJ`, 4);
        } else {
          drawWavyHeat(ctx, bx + bw / 2, bot + 4, bx + bw / 2, bot + 44, time, C.blue, `Q = ${Math.round(r.Q_eff)} kJ`, 4);
        }
      } else if (state.mode === "m2") {
        // Adyabatik kap + dönen mil + elektrik rezistansı
        const top = 74;
        // Çift duvar (yalıtım)
        ctx.strokeStyle = C.dim;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        roundRect(ctx, bx - 8, top - 8, bw + 16, bot - top + 16, 9);
        ctx.stroke();
        ctx.setLineDash([]);

        roundRect(ctx, bx, top, bw, bot - top, 6);
        ctx.fillStyle = "rgba(255,255,255,0.03)";
        ctx.fill();
        ctx.strokeStyle = C.wall;
        ctx.lineWidth = 3;
        ctx.stroke();
        drawLabel(ctx, "YALITIMLI (Q = 0)", bx + bw / 2, top - 14, C.amber, "center", 10.5);

        parts.forEach((p) => {
          p.x = (p.x + p.vx * dt * speed + 1) % 1;
          p.y = (p.y + p.vy * dt * speed + 1) % 1;
          ctx.fillStyle = C.red;
          ctx.beginPath();
          ctx.arc(bx + 12 + p.x * (bw - 24), top + 12 + p.y * (bot - top - 24), 2.8, 0, Math.PI * 2);
          ctx.fill();
        });

        // Dönen çark (mil işi)
        const cx = bx + bw * 0.68, cy = (top + bot) / 2;
        ctx.strokeStyle = C.text;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx, top - 26); ctx.lineTo(cx, cy); ctx.stroke();
        const rot = time * (1.5 + state.We * 0.06);
        for (let b = 0; b < 4; b++) {
          const a = rot + b * Math.PI / 2;
          ctx.strokeStyle = C.amber;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26);
          ctx.stroke();
        }

        // Elektrik rezistansı (solda)
        ctx.strokeStyle = state.We > 0 ? C.red : C.dim;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(bx - 16, bot - 36);
        ctx.lineTo(bx + 20, bot - 36);
        for (let z = 0; z < 5; z++) {
          ctx.lineTo(bx + 24 + z * 8, bot - (z % 2 ? 46 : 26));
        }
        ctx.lineTo(bx + 68, bot - 36);
        ctx.lineTo(bx - 16, bot - 20);
        ctx.stroke();
        drawLabel(ctx, `W_e/mil = ${Math.round(r.We_eff)} kJ`, bx + bw / 2, bot + 26, C.amber, "center", 11);
      } else if (state.mode === "m3") {
        // Sabit basınçlı piston
        const pisY = clamp(150 - r.Ws * 0.85, 58, 200);
        const topWall = 44;

        // İç gaz
        ctx.fillStyle = r.dU >= 0 ? "rgba(255,107,97,0.10)" : "rgba(92,184,242,0.12)";
        ctx.fillRect(bx, pisY, bw, bot - pisY);

        parts.forEach((p) => {
          p.x = (p.x + p.vx * dt * speed + 1) % 1;
          p.y = (p.y + p.vy * dt * speed + 1) % 1;
          ctx.fillStyle = r.dU >= 0 ? C.red : C.blue;
          ctx.beginPath();
          ctx.arc(bx + 12 + p.x * (bw - 24), pisY + 8 + p.y * Math.max(12, bot - pisY - 16), 2.7, 0, Math.PI * 2);
          ctx.fill();
        });

        // Silindir duvarları
        ctx.strokeStyle = C.wall;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx, topWall); ctx.lineTo(bx, bot); ctx.lineTo(bx + bw, bot); ctx.lineTo(bx + bw, topWall);
        ctx.stroke();

        // Hareketli piston + ağırlık
        ctx.fillStyle = "#56616E";
        ctx.fillRect(bx + 2, pisY - 10, bw - 4, 10);
        ctx.strokeStyle = C.text;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(bx + 2, pisY - 10, bw - 4, 10);
        roundRect(ctx, bx + bw / 2 - 22, pisY - 30, 44, 18, 3);
        ctx.fillStyle = C.amberFill;
        ctx.fill();
        ctx.strokeStyle = C.amber;
        ctx.stroke();
        drawLabel(ctx, "P=sbt", bx + bw / 2, pisY - 17, C.amber, "center", 10);

        // Sınır işi oku
        if (Math.abs(r.Ws) > 1) {
          if (r.Ws > 0) {
            drawArrow(ctx, bx + bw + 18, pisY + 12, bx + bw + 18, pisY - 28, C.amber, 2.6, 8);
            drawLabel(ctx, `W_s=+${fmt(r.Ws, 1)}`, bx + bw + 24, pisY - 10, C.amber, "left", 10);
          } else {
            drawArrow(ctx, bx + bw + 18, pisY - 28, bx + bw + 18, pisY + 12, C.blue, 2.6, 8);
            drawLabel(ctx, `W_s=${fmt(r.Ws, 1)}`, bx + bw + 24, pisY - 10, C.blue, "left", 10);
          }
        }
        if (r.Q_eff >= 0) {
          drawWavyHeat(ctx, bx + bw / 2, bot + 44, bx + bw / 2, bot + 4, time, C.red, `Q=+${Math.round(r.Q_eff)}`, 4);
        } else {
          drawWavyHeat(ctx, bx + bw / 2, bot + 4, bx + bw / 2, bot + 44, time, C.blue, `Q=${Math.round(r.Q_eff)}`, 4);
        }
      } else {
        // Vakumda serbest genişleme
        const top = 80;
        ctx.strokeStyle = C.dim;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        roundRect(ctx, bx - 8, top - 8, bw + 16, bot - top + 16, 9);
        ctx.stroke();
        ctx.setLineDash([]);

        roundRect(ctx, bx, top, bw, bot - top, 6);
        ctx.fillStyle = "rgba(255,255,255,0.03)";
        ctx.fill();
        ctx.strokeStyle = C.wall;
        ctx.lineWidth = 3;
        ctx.stroke();

        // Orta yırtık zar / açık vana
        const midX = bx + bw / 2;
        ctx.strokeStyle = C.amber;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(midX, top); ctx.lineTo(midX, top + 45);
        ctx.moveTo(midX, bot - 45); ctx.lineTo(midX, bot);
        ctx.stroke();

        drawLabel(ctx, "GAZ", bx + bw * 0.25, top - 14, C.red, "center", 10.5);
        drawLabel(ctx, "VAKUM (P=0)", bx + bw * 0.75, top - 14, C.muted, "center", 10.5);

        parts.forEach((p) => {
          p.x = (p.x + p.vx * dt * 1.1 + 1) % 1;
          p.y = (p.y + p.vy * dt * 1.1 + 1) % 1;
          ctx.fillStyle = C.amber;
          ctx.beginPath();
          ctx.arc(bx + 10 + p.x * (bw - 20), top + 10 + p.y * (bot - top - 20), 2.7, 0, Math.PI * 2);
          ctx.fill();
        });
        drawLabel(ctx, "Q = 0, W_s = 0 ⇒ ΔU = 0!", bx + bw / 2, bot + 24, C.green, "center", 11);
      }

      // Sağ Panel (365..690): Canlı Yığılı Enerji Barları
      const rx = 368, rw = 322;
      roundRect(ctx, rx - 12, 22, rw + 24, 264, 9);
      ctx.fillStyle = "rgba(255,255,255,0.025)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();

      drawLabel(ctx, "CANLI ENERJİ TERAZİSİ (Q + W_ek = ΔU + W_s)", rx, 44, C.text, "left", 11);

      const maxScale = 400;
      drawBar(ctx, rx, 72, rw, 20, Math.abs(r.Q_eff) / maxScale, r.Q_eff >= 0 ? C.red : C.blue,
        "Isı Etkileşimi Q", `${r.Q_eff >= 0 ? "+" : ""}${fmt(r.Q_eff, 1)} kJ`);
      drawBar(ctx, rx, 118, rw, 20, r.We_eff / maxScale, C.amber,
        "Mil / Elektrik İşi W_e/mil", `+${fmt(r.We_eff, 1)} kJ`);
      drawBar(ctx, rx, 164, rw, 20, Math.abs(r.dU) / maxScale, C.red,
        "İç Enerji Değişimi ΔU", `${r.dU >= 0 ? "+" : ""}${fmt(r.dU, 1)} kJ`);
      drawBar(ctx, rx, 210, rw, 20, Math.abs(r.Ws) / maxScale, C.amber,
        "Sınır İşi W_s = ∫P dV", `${r.Ws >= 0 ? "+" : ""}${fmt(r.Ws, 1)} kJ`);

      // Birleşik ΔH barı (Sabit basınçta ΔU + Ws)
      const hY = 252;
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      roundRect(ctx, rx, hY, rw, 20, 4); ctx.fill();
      const duW = clamp(Math.abs(r.dU) / maxScale, 0, 1) * rw;
      const wsW = clamp(Math.abs(r.Ws) / maxScale, 0, 1) * rw;
      if (duW > 1) {
        ctx.fillStyle = C.red;
        roundRect(ctx, rx, hY, duW, 20, 4); ctx.fill();
      }
      if (wsW > 1 && state.mode === "m3") {
        ctx.fillStyle = C.amber;
        roundRect(ctx, rx + duW, hY, Math.min(wsW, rw - duW), 20, 4); ctx.fill();
      }
      drawLabel(ctx, state.mode === "m3" ? "ΔH = ΔU + W_s (Birleşik!)" : "ΔH = ΔU + VΔP (V=sbt)", rx, hY - 5, C.green, "left", 10.5);
      drawLabel(ctx, `${r.dH >= 0 ? "+" : ""}${fmt(r.dH, 1)} kJ`, rx + rw, hY - 5, C.green, "right", 10.5);

      ui.setMetric("du", `${r.dU >= 0 ? "+" : ""}${fmt(r.dU, 1)} kJ`, "v-led");
      ui.setMetric("ws", `${fmt(r.Ws, 1)} kJ`, "v-amber");
      ui.setMetric("dh", `${r.dH >= 0 ? "+" : ""}${fmt(r.dH, 1)} kJ`, "v-ok");
      ui.setMetric("enet", `${fmt(r.E_net, 1)} kJ`, "v-mavi");

      if (state.mode === "m1") {
        ui.commentEl.textContent = `Rijit kapta hacim değişmediği için sınır işi W_s = 0. Verilen ısı tamamen iç enerjiye gider: ΔU = Q = ${fmt(r.dU, 1)} kJ.`;
      } else if (state.mode === "m2") {
        ui.commentEl.textContent = `Kap yalıtımlı olduğundan Q = 0. Ancak pervane ve rezistansla içeri ${fmt(r.We_eff, 1)} kJ iş verildiği için sıcaklık ve iç enerji artar (ΔU = +${fmt(r.dU, 1)} kJ).`;
      } else if (state.mode === "m3") {
        ui.commentEl.textContent = `Sabit basınçta piston serbestçe genişler: verilen enerjinin %${fmt(100 / 1.4, 1)}'i iç enerjiye (ΔU), %${fmt(40 / 1.4, 1)}'i sınır işine (W_s) gider; ikisinin toplamı Q + W_ek = ΔH = ${fmt(r.dH, 1)} kJ olarak birleşir!`;
      } else {
        ui.commentEl.textContent = `Vakumda karşı basınç P_karşı = 0 olduğu için gaz genişlerken iş yapmaz (W_s = 0). Yalıtım da Q = 0 yaptığı için ΔU = 0 kalır!`;
      }
    });

    return ui.cleanup;
  }

  // =========================================================================
  // 3. "ozgul-isi" — K2 · c_v vs c_p İkiz Silindir Yarışı
  // =========================================================================
  function mountOzgulIsi(containerEl) {
    const GASES = {
      He: { ad: "Helyum (He)", cp: 5.1926, cv: 3.1156, R: 2.0769, k: 1.667 },
      Hava: { ad: "Hava", cp: 1.005, cv: 0.718, R: 0.2870, k: 1.400 },
      H2: { ad: "Hidrojen (H₂)", cp: 14.307, cv: 10.183, R: 4.1240, k: 1.405 }
    };

    const state = { gas: "He", dT: 20 };

    const ui = createSimUI(containerEl, {
      id: "ozgul-isi",
      ad: "K2 · c_v ve c_p İkiz Silindir Yarışı (1 kg Gaz)",
      ipucu: "Aynı ΔT artışı için neden sabit basınçta (c_p) her zaman daha fazla ısı gerektiğini gör",
      senaryolar: [
        {
          ad: "① He s.74 (ΔT=1°C)",
          onClick: () => { setGas("He"); state.dT = 1; ui.setCtrlValue("dT", 1); }
        },
        {
          ad: "② He Büyük Isıtma (ΔT=30°C)",
          onClick: () => { setGas("He"); state.dT = 30; ui.setCtrlValue("dT", 30); }
        },
        {
          ad: "③ Hava (k=1.4 · ΔT=20°C)",
          onClick: () => { setGas("Hava"); state.dT = 20; ui.setCtrlValue("dT", 20); }
        }
      ],
      modlar: [
        { id: "He", label: "Helyum (s.74 Örneği)", aktif: true, onClick: () => setGas("He") },
        { id: "Hava", label: "Hava (k=1.4)", aktif: false, onClick: () => setGas("Hava") },
        { id: "H2", label: "Hidrojen H₂", aktif: false, onClick: () => setGas("H2") }
      ],
      kontroller: [
        {
          id: "dT",
          label: "Sıcaklık Artışı ΔT (°C / K)",
          min: 1,
          max: 50,
          step: 1,
          value: state.dT,
          format: (v) => `+${Math.round(v)} °C`,
          onChange: (v) => { state.dT = v; }
        }
      ],
      metrikler: [
        { id: "qv", label: "Q_v = c_v·ΔT (ΔU)", cls: "v-mavi" },
        { id: "qp", label: "Q_p = c_p·ΔT (ΔH)", cls: "v-led" },
        { id: "ws", label: "Fark W_s = R·ΔT", cls: "v-amber" },
        { id: "k", label: "k = c_p / c_v", cls: "v-ok" }
      ]
    });

    function setGas(g) {
      state.gas = g;
      ui.setActiveMod(["He", "Hava", "H2"], g);
    }

    const pL = Array.from({ length: 20 }, (_, i) => ({ x: (i * 19) % 100 / 100, y: (i * 31) % 100 / 100, vx: ((i % 5) - 2) * 0.25, vy: (((i * 2) % 5) - 2) * 0.25 }));
    const pR = Array.from({ length: 20 }, (_, i) => ({ x: (i * 29) % 100 / 100, y: (i * 43) % 100 / 100, vx: ((i % 5) - 2) * 0.25, vy: (((i * 3) % 5) - 2) * 0.25 }));

    ui.startLoop((time, dt) => {
      const { ctx } = ui;
      clearCanvas(ctx);
      const tblA2 = window.TABLES && window.TABLES.A2a && window.TABLES.A2a[state.gas];
      const g = tblA2 || GASES[state.gas];
      const Qv = g.cv * state.dT;
      const Qp = g.cp * state.dT;
      const Ws = g.R * state.dT;

      const speed = 0.5 + (state.dT / 50) * 1.8;
      const bot = 244, w = 135;

      // Sol silindir (V = sbt)
      const lx = 52, lTop = 108;
      ctx.fillStyle = "rgba(92,184,242,0.10)";
      ctx.fillRect(lx, lTop, w, bot - lTop);
      pL.forEach((p) => {
        p.x = (p.x + p.vx * dt * speed + 1) % 1;
        p.y = (p.y + p.vy * dt * speed + 1) % 1;
        ctx.fillStyle = C.blue;
        ctx.beginPath();
        ctx.arc(lx + 10 + p.x * (w - 20), lTop + 10 + p.y * (bot - lTop - 20), 2.6, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.strokeStyle = C.wall; ctx.lineWidth = 3;
      ctx.strokeRect(lx, lTop, w, bot - lTop);
      // Kilit pimleri
      ctx.fillStyle = C.blue;
      ctx.fillRect(lx - 8, lTop + 4, 8, 6);
      ctx.fillRect(lx + w, lTop + 4, 8, 6);
      drawLabel(ctx, "V = SABİT (Kilitli)", lx + w / 2, lTop - 12, C.blue, "center", 10.5);
      drawWavyHeat(ctx, lx + w / 2, bot + 42, lx + w / 2, bot + 4, time, C.blue, `Q_v=${fmt(Qv, 1)} kJ`, 3);

      // Sağ silindir (P = sbt)
      const rx = 250;
      const lift = (state.dT / 50) * 58;
      const rTop = 108 - lift;
      ctx.fillStyle = "rgba(255,107,97,0.12)";
      ctx.fillRect(rx, rTop, w, bot - rTop);
      pR.forEach((p) => {
        p.x = (p.x + p.vx * dt * speed + 1) % 1;
        p.y = (p.y + p.vy * dt * speed + 1) % 1;
        ctx.fillStyle = C.red;
        ctx.beginPath();
        ctx.arc(rx + 10 + p.x * (w - 20), rTop + 10 + p.y * (bot - rTop - 20), 2.6, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.strokeStyle = C.wall; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(rx, 42); ctx.lineTo(rx, bot); ctx.lineTo(rx + w, bot); ctx.lineTo(rx + w, 42);
      ctx.stroke();
      // Hareketli piston
      ctx.fillStyle = "#56616E";
      ctx.fillRect(rx + 2, rTop - 8, w - 4, 8);
      ctx.strokeStyle = C.text; ctx.lineWidth = 1;
      ctx.strokeRect(rx + 2, rTop - 8, w - 4, 8);
      drawLabel(ctx, "P = SABİT (Serbest)", rx + w / 2, 32, C.red, "center", 10.5);

      // Yukarı sınır işi oku!
      drawArrow(ctx, rx + w + 18, 108, rx + w + 18, rTop - 6, C.amber, 2.8, 8);
      drawLabel(ctx, `W_s=${fmt(Ws, 1)}`, rx + w + 24, (108 + rTop) / 2 + 4, C.amber, "left", 10.5);
      drawWavyHeat(ctx, rx + w / 2, bot + 42, rx + w / 2, bot + 4, time, C.red, `Q_p=${fmt(Qp, 1)} kJ`, 4);

      // Sağ taraf: Karşılaştırma Barları
      const bx = 468, bw = 226;
      roundRect(ctx, bx - 14, 24, bw + 28, 258, 9);
      ctx.fillStyle = "rgba(255,255,255,0.025)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();

      drawLabel(ctx, `${GASES[state.gas].ad} · 1 kg`, bx, 46, C.text, "left", 11.5);
      drawLabel(ctx, `c_v=${fmt(g.cv, 3)} · c_p=${fmt(g.cp, 3)}`, bx, 64, C.muted, "left", 10);

      const maxQ = Math.max(Qp, 1);
      drawBar(ctx, bx, 102, bw, 22, Qv / maxQ, C.blue, "Q_v = c_v·ΔT (Yalnız ΔU)", `${fmt(Qv, 2)} kJ`);
      drawBar(ctx, bx, 152, bw, 22, Qp / maxQ, C.red, "Q_p = c_p·ΔT (ΔU + W_s)", `${fmt(Qp, 2)} kJ`);

      // Yığılı fark gösterimi
      const qvW = (Qv / maxQ) * bw;
      const wsW = bw - qvW;
      ctx.fillStyle = C.blue;
      roundRect(ctx, bx, 206, Math.max(4, qvW), 22, 4); ctx.fill();
      ctx.fillStyle = C.amber;
      roundRect(ctx, bx + qvW, 206, Math.max(4, wsW), 22, 4); ctx.fill();
      drawLabel(ctx, "c_p·ΔT = c_v·ΔT + R·ΔT", bx, 198, C.amber, "left", 10.5);
      drawLabel(ctx, `Fark W_s = R·ΔT = ${fmt(Ws, 2)} kJ`, bx, 248, C.amber, "left", 11);
      drawLabel(ctx, `c_p - c_v = R = ${fmt(g.R, 4)} kJ/kg·K`, bx, 266, C.green, "left", 10);

      ui.setMetric("qv", `${fmt(Qv, 2)} kJ`, "v-mavi");
      ui.setMetric("qp", `${fmt(Qp, 2)} kJ`, "v-led");
      ui.setMetric("ws", `${fmt(Ws, 2)} kJ`, "v-amber");
      ui.setMetric("k", fmt(g.k, 3), "v-ok");

      ui.commentEl.textContent = `1 kg ${GASES[state.gas].ad} sıcaklığını +${Math.round(state.dT)}°C artırmak için kilitli kapta ${fmt(Qv, 1)} kJ yeter; ama serbest pistonda gaz yukarı doğru ${fmt(Ws, 1)} kJ sınır işi yaptığı için ${fmt(Qp, 1)} kJ ısı gerekir!`;
    });

    return ui.cleanup;
  }

  // =========================================================================
  // 4. "joule-gaz" — K3 · Joule Deneyi & Gazlarda c_p(T), c_v(T), k(T)
  // =========================================================================
  function mountJouleGaz(containerEl) {
    const state = {
      gas: "He",
      T: 300,
      valveOpen: false,
      mixProg: 0
    };

    function getProps(gas, T) {
      if (gas === "He") {
        return { cp: 5.1926, cv: 3.1156, k: 1.667, R: 2.0769 };
      }
      if (gas === "Hava") {
        const tab = getTable("A2b_Hava") || {
          250: [1.003, 0.716, 1.401], 300: [1.005, 0.718, 1.400], 400: [1.013, 0.726, 1.395],
          500: [1.029, 0.742, 1.387], 600: [1.051, 0.764, 1.376], 700: [1.075, 0.788, 1.364], 800: [1.099, 0.812, 1.354]
        };
        const r = interpRow(tab, clamp(T, 250, 800));
        return { cp: r[0], cv: r[1], k: r[2], R: 0.2870 };
      }
      if (gas === "H2") {
        const tab = getTable("A2b_H2") || {
          250: [14.051, 9.927, 1.416], 300: [14.307, 10.183, 1.405], 400: [14.476, 10.352, 1.398],
          500: [14.513, 10.389, 1.397], 600: [14.546, 10.422, 1.396]
        };
        const r = interpRow(tab, clamp(T, 250, 600));
        if (T > 600) {
          const extra = (T - 600) * 0.00055;
          const cp = r[0] + extra;
          const cv = cp - 4.1240;
          return { cp, cv, k: cp / cv, R: 4.1240 };
        }
        return { cp: r[0], cv: r[1], k: r[2], R: 4.1240 };
      }
      // CO2 çok atomlu: sıcaklıkla belirgin artar (R = 0.1889)
      const f = (T - 250) / 550;
      const cp = 0.791 + 0.375 * Math.pow(clamp(f, 0, 1), 0.85);
      const cv = cp - 0.1889;
      return { cp, cv, k: cp / cv, R: 0.1889 };
    }

    const ui = createSimUI(containerEl, {
      id: "joule-gaz",
      ad: "K3 · Joule Deneyi & Gazlarda c(T) Eğrisi",
      ipucu: "Vanayı açıp gazın vakuma doluşunu izle; termometre kıpırdamayınca sağdaki c_p(T) eğrisini incele",
      senaryolar: [
        {
          ad: "① He Sabit (k=1.667)",
          aktif: true,
          onClick: () => {
            setGas("He"); state.T = 300; ui.setCtrlValue("T", 300);
            state.valveOpen = true;
            ui.modButtons.vana.textContent = "Sıfırla (Vakumu Kapat)";
            ui.modButtons.vana.classList.add("aktif");
          }
        },
        {
          ad: "② Hava @ 700 K",
          onClick: () => {
            setGas("Hava"); state.T = 700; ui.setCtrlValue("T", 700);
            state.valveOpen = true;
            ui.modButtons.vana.textContent = "Sıfırla (Vakumu Kapat)";
            ui.modButtons.vana.classList.add("aktif");
          }
        },
        {
          ad: "③ CO₂ Sıcaklık Etkisi",
          onClick: () => {
            setGas("CO2"); state.T = 760; ui.setCtrlValue("T", 760);
            state.valveOpen = true;
            ui.modButtons.vana.textContent = "Sıfırla (Vakumu Kapat)";
            ui.modButtons.vana.classList.add("aktif");
          }
        }
      ],
      modlar: [
        {
          id: "vana",
          label: "Vanayı Aç",
          aktif: false,
          onClick: () => {
            state.valveOpen = !state.valveOpen;
            if (!state.valveOpen) state.mixProg = 0;
            ui.modButtons.vana.textContent = state.valveOpen ? "Sıfırla (Vakumu Kapat)" : "Vanayı Aç";
            ui.modButtons.vana.classList.toggle("aktif", state.valveOpen);
          }
        },
        { id: "He", label: "He", aktif: true, onClick: () => setGas("He") },
        { id: "Hava", label: "Hava", aktif: false, onClick: () => setGas("Hava") },
        { id: "H2", label: "H₂", aktif: false, onClick: () => setGas("H2") },
        { id: "CO2", label: "CO₂", aktif: false, onClick: () => setGas("CO2") }
      ],
      kontroller: [
        {
          id: "T",
          label: "Sıcaklık T (K)",
          min: 250,
          max: 800,
          step: 10,
          value: state.T,
          format: (v) => `${Math.round(v)} K`,
          onChange: (v) => { state.T = v; }
        }
      ],
      metrikler: [
        { id: "t", label: "Banyo T (ΔT = 0)", cls: "v-ok" },
        { id: "cp", label: "c_p(T)", cls: "v-led" },
        { id: "cv", label: "c_v(T)", cls: "v-mavi" },
        { id: "k", label: "k = c_p / c_v", cls: "v-amber" }
      ]
    });

    function setGas(g) {
      state.gas = g;
      ["He", "Hava", "H2", "CO2"].forEach((id) => {
        ui.modButtons[id].classList.toggle("aktif", id === g);
      });
    }

    const parts = Array.from({ length: 32 }, (_, i) => ({
      ang: (i * 2.1) % (Math.PI * 2),
      rad: ((i * 17) % 85) / 100,
      side: 0, // 0 sol, 1 sağ
      vx: ((i % 7) - 3) * 0.6,
      vy: (((i * 3) % 7) - 3) * 0.6,
      px: 0,
      py: 0
    }));

    const c1x = 115, c2x = 245, cy = 175, cr = 46;
    parts.forEach((p, idx) => {
      p.px = c1x + Math.cos(p.ang) * p.rad * (cr - 8);
      p.py = cy + Math.sin(p.ang) * p.rad * (cr - 8);
      p.targetRight = idx % 2 === 1;
    });

    ui.startLoop((time, dt) => {
      const { ctx } = ui;
      clearCanvas(ctx);
      const pr = getProps(state.gas, state.T);

      if (state.valveOpen) {
        state.mixProg = clamp(state.mixProg + dt * 0.9, 0, 1);
      } else {
        state.mixProg = 0;
      }

      // Sol Panel: Su Banyosu & İki Küre
      roundRect(ctx, 30, 56, 300, 214, 10);
      ctx.fillStyle = "rgba(92,184,242,0.10)";
      ctx.fill();
      ctx.strokeStyle = C.blue;
      ctx.lineWidth = 2;
      ctx.stroke();
      drawLabel(ctx, "SU BANYOSU (Q = 0, W = 0)", 180, 44, C.blue, "center", 11);

      // Termometre
      ctx.fillStyle = "#2A3038";
      roundRect(ctx, 294, 24, 14, 100, 7); ctx.fill();
      ctx.strokeStyle = C.wall; ctx.stroke();
      const thermH = 18 + ((state.T - 250) / 550) * 56;
      ctx.fillStyle = C.red;
      ctx.fillRect(298, 114 - thermH, 6, thermH);
      ctx.beginPath(); ctx.arc(301, 116, 6, 0, Math.PI * 2); ctx.fill();
      drawLabel(ctx, `${Math.round(state.T)}K`, 301, 18, C.green, "center", 10);

      // İki küre ve boru
      ctx.fillStyle = "#121519";
      ctx.fillRect(c1x + cr - 4, cy - 8, (c2x - c1x) - 2 * cr + 8, 16);
      ctx.strokeStyle = C.wall; ctx.lineWidth = 2;
      ctx.strokeRect(c1x + cr - 4, cy - 8, (c2x - c1x) - 2 * cr + 8, 16);

      [c1x, c2x].forEach((cx, idx) => {
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fillStyle = idx === 0 ? "rgba(255,107,97,0.12)" : state.valveOpen ? "rgba(255,107,97,0.08)" : "rgba(255,255,255,0.03)";
        ctx.fill();
        ctx.strokeStyle = C.wall;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      });

      // Vana
      const vx = (c1x + c2x) / 2;
      ctx.fillStyle = state.valveOpen ? C.green : C.led;
      ctx.fillRect(vx - 3, cy - 16, 6, 32);
      drawLabel(ctx, state.valveOpen ? "AÇIK" : "KAPALI", vx, cy - 22, state.valveOpen ? C.green : C.red, "center", 9.5);
      drawLabel(ctx, "A (Gaz)", c1x, cy + cr + 18, C.red, "center", 10);
      drawLabel(ctx, state.valveOpen ? "B (Denge)" : "B (Vakum)", c2x, cy + cr + 18, C.muted, "center", 10);

      // Parçacık hareketi
      const spd = 28 + (state.T - 250) * 0.08;
      parts.forEach((p) => {
        const useRight = state.valveOpen && p.targetRight && state.mixProg > 0.15;
        const tcx = useRight ? c2x : c1x;
        p.px += (tcx - p.px) * dt * 2.2 + p.vx * dt * spd;
        p.py += (cy - p.py) * dt * 0.4 + p.vy * dt * spd;
        const dist = Math.hypot(p.px - tcx, p.py - cy);
        if (dist > cr - 7) {
          const ang = Math.atan2(p.py - cy, p.px - tcx);
          p.px = tcx + Math.cos(ang) * (cr - 8);
          p.py = cy + Math.sin(ang) * (cr - 8);
          p.vx *= -1;
          p.vy *= -1;
        }
        ctx.fillStyle = C.amber;
        ctx.beginPath();
        ctx.arc(p.px, p.py, 2.3, 0, Math.PI * 2);
        ctx.fill();
      });

      drawLabel(ctx, "ΔT = 0 ⇒ Δu = 0 ⇒ u = u(T)", 180, 255, C.green, "center", 10.5);

      // Sağ Panel: c_p(T), c_v(T), k(T) Eğrisi
      const gx0 = 382, gx1 = 694, gy0 = 42, gy1 = 250;
      roundRect(ctx, 352, 22, 354, 260, 9);
      ctx.fillStyle = "rgba(255,255,255,0.025)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();

      drawLabel(ctx, `${state.gas} · c_p(T), c_v(T) & k(T)`, 528, 38, C.text, "center", 11);

      ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gy1); ctx.lineTo(gx1, gy1); ctx.stroke();

      const minVal = state.gas === "H2" ? 9 : state.gas === "He" ? 1.0 : 0.6;
      const maxVal = state.gas === "H2" ? 15.5 : state.gas === "He" ? 6.0 : 1.7;

      function mapX(T) { return gx0 + ((T - 250) / 550) * (gx1 - gx0); }
      function mapY(val) { return gy1 - clamp((val - minVal) / (maxVal - minVal), 0, 1) * (gy1 - gy0); }

      // Eğrileri çiz
      const Ts = [];
      for (let t = 250; t <= 800; t += 25) Ts.push(t);

      [
        { key: "cp", color: C.red, label: "c_p" },
        { key: "cv", color: C.blue, label: "c_v" },
        { key: "k", color: C.amber, label: "k" }
      ].forEach((curve) => {
        ctx.strokeStyle = curve.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        Ts.forEach((t, idx) => {
          const v = getProps(state.gas, t)[curve.key];
          const x = mapX(t), y = mapY(v);
          if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
      });

      // Seçili T dikey çizgi & noktalar
      const tx = mapX(state.T);
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.35)";
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(tx, gy0); ctx.lineTo(tx, gy1); ctx.stroke();
      ctx.restore();

      [
        { v: pr.cp, c: C.red, n: `c_p=${fmt(pr.cp, 3)}` },
        { v: pr.cv, c: C.blue, n: `c_v=${fmt(pr.cv, 3)}` },
        { v: pr.k, c: C.amber, n: `k=${fmt(pr.k, 3)}` }
      ].forEach((pt, idx) => {
        const py = mapY(pt.v);
        ctx.fillStyle = pt.c;
        ctx.beginPath(); ctx.arc(tx, py, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#FFF"; ctx.lineWidth = 1; ctx.stroke();
        drawLabel(ctx, pt.n, gx0 + 10 + idx * 102, gy1 + 22, pt.c, "left", 10);
      });

      drawLabel(ctx, "250K", gx0, gy1 + 11, C.dim, "center", 9);
      drawLabel(ctx, "525K", mapX(525), gy1 + 11, C.dim, "center", 9);
      drawLabel(ctx, "800K", gx1, gy1 + 11, C.dim, "center", 9);

      ui.setMetric("t", `${Math.round(state.T)} K (Sabit)`, "v-ok");
      ui.setMetric("cp", `${fmt(pr.cp, 3)} kJ/kg·K`, "v-led");
      ui.setMetric("cv", `${fmt(pr.cv, 3)} kJ/kg·K`, "v-mavi");
      ui.setMetric("k", fmt(pr.k, 3), "v-amber");

      if (state.gas === "He") {
        ui.commentEl.textContent = `Helyum tek atomlu olduğu için dönme/titreşim modu yoktur: c_p, c_v ve k=1.667 tüm sıcaklıklarda dümdüz sabittir!`;
      } else if (state.gas === "CO2") {
        ui.commentEl.textContent = `CO₂ çok atomludur: sıcaklık arttıkça titreşim modları uyanır; c_p ve c_v yükselirken k = c_p/c_v düşer.`;
      } else {
        ui.commentEl.textContent = `${state.gas} iki atomlu ideal gazdır; ${Math.round(state.T)} K civarında c_p=${fmt(pr.cp, 3)} kJ/kg·K. Joule deneyi u=u(T) olduğunu kanıtlar.`;
      }
    });

    return ui.cleanup;
  }

  // =========================================================================
  // 5. "sikistirilmis-sivi" — K4 · Sıkıştırılmış Sıvı Yaklaşımı & Hata Testi
  // =========================================================================
  function mountSikistirilmisSivi(containerEl) {
    const state = { T: 80, P: 5000 };

    const ui = createSimUI(containerEl, {
      id: "sikistirilmis-sivi",
      ad: "K4 · Sıkıştırılmış Sıvı Entalpi Yaklaşımı (h ≈ h_f@T + v_f·ΔP)",
      ipucu: "Basıncı 20.000 kPa'ya kadar çıkar; sıvı neredeyse sıkışmadığı için v_f·ΔP teriminin ne kadar küçük kaldığını gör",
      kontroller: [
        {
          id: "T",
          label: "Sıcaklık T (°C)",
          min: 20,
          max: 200,
          step: 5,
          value: state.T,
          format: (v) => `${Math.round(v)} °C`,
          onChange: (v) => { state.T = v; }
        },
        {
          id: "P",
          label: "Basınç P (kPa)",
          min: 100,
          max: 20000,
          step: 100,
          value: state.P,
          format: (v) => `${Math.round(v)} kPa`,
          onChange: (v) => { state.P = v; }
        }
      ],
      metrikler: [
        { id: "hf", label: "h_f @ T (Yaklaşım)", cls: "v-mavi" },
        { id: "vdp", label: "v_f·(P - P_doy)", cls: "v-amber" },
        { id: "htam", label: "Düzeltilmiş h", cls: "v-ok" },
        { id: "hata", label: "% Hata (h_f alınırsa)", cls: "v-led" }
      ]
    });

    ui.startLoop((time) => {
      const { ctx } = ui;
      clearCanvas(ctx);

      const row = interpRow(getTable("A4"), state.T);
      const Pdoy = row[0];
      const vf = row[1];
      const hf = row[6];

      const dP = Math.max(0, state.P - Pdoy);
      const isCompressed = state.P >= Pdoy;
      const vdp = vf * dP;
      const hTam = hf + vdp;
      const errPct = safeDiv(vdp, hTam, 0) * 100;

      // Sol: Yüksek Basınçlı Su Pistonu
      const bx = 66, bw = 180, bot = 248;
      // Sıvı sıkışması çok minik (%0..1 arası görsel)
      const squeeze = (state.P / 20000) * 7;
      const liqTop = 104 + squeeze;

      ctx.fillStyle = "rgba(92,184,242,0.34)";
      ctx.fillRect(bx, liqTop, bw, bot - liqTop);
      ctx.strokeStyle = C.blue;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx, liqTop); ctx.lineTo(bx + bw, liqTop);
      ctx.stroke();

      // Duvarlar
      ctx.strokeStyle = C.wall; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx, 48); ctx.lineTo(bx, bot); ctx.lineTo(bx + bw, bot); ctx.lineTo(bx + bw, 48);
      ctx.stroke();

      // Piston + Basınç yükü
      ctx.fillStyle = "#56616E";
      ctx.fillRect(bx + 2, liqTop - 10, bw - 4, 10);
      ctx.strokeStyle = C.text; ctx.lineWidth = 1;
      ctx.strokeRect(bx + 2, liqTop - 10, bw - 4, 10);

      const numArrows = 1 + Math.floor(state.P / 5000);
      for (let i = 0; i < numArrows; i++) {
        const ax = bx + 32 + (i * (bw - 64)) / Math.max(1, numArrows - 1 || 1);
        const bob = Math.sin(time * 4 + i) * 2;
        drawArrow(ctx, numArrows === 1 ? bx + bw / 2 : ax, 44 + bob, numArrows === 1 ? bx + bw / 2 : ax, liqTop - 14, C.amber, 2.4, 7);
      }
      drawLabel(ctx, `P = ${Math.round(state.P)} kPa`, bx + bw / 2, 32, C.amber, "center", 11);
      drawLabel(ctx, isCompressed ? "SIKIŞTIRILMIŞ SIVI" : "P < P_doy (KAYNAR!)", bx + bw / 2, bot + 22, isCompressed ? C.blue : C.red, "center", 10.5);
      drawLabel(ctx, `P_doy(${Math.round(state.T)}°C) = ${fmt(Pdoy, 1)} kPa`, bx + bw / 2, bot + 38, C.muted, "center", 9.5);

      // Sağ: Karşılaştırma Barları
      const rx = 310, rw = 380;
      roundRect(ctx, rx - 14, 24, rw + 28, 258, 9);
      ctx.fillStyle = "rgba(255,255,255,0.025)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();

      drawLabel(ctx, "ENTALPİ BİLEŞENLERİ (h ≈ h_f@T + v_f·ΔP)", rx, 46, C.text, "left", 11);

      const scaleH = Math.max(hTam, 900);
      drawBar(ctx, rx, 82, rw, 22, hf / scaleH, C.blue, `h_f @ ${Math.round(state.T)}°C (T'ye bağlı iç enerji)`, `${fmt(hf, 2)} kJ/kg`);
      drawBar(ctx, rx, 134, rw, 22, clamp(vdp / 50, 0, 1), C.amber, "Basınç Düzeltmesi v_f·(P - P_doy) [50 kJ/kg ölçek]", `+${fmt(vdp, 2)} kJ/kg`);

      // Yığılı toplam bar
      const hfFrac = safeDiv(hf, hTam, 1);
      const yTot = 186;
      ctx.fillStyle = C.blue;
      roundRect(ctx, rx, yTot, Math.max(4, rw * hfFrac), 22, 4); ctx.fill();
      if (vdp > 0.05) {
        ctx.fillStyle = C.amber;
        roundRect(ctx, rx + rw * hfFrac, yTot, Math.max(3, rw * (1 - hfFrac)), 22, 4); ctx.fill();
      }
      drawLabel(ctx, "Toplam h = h_f + v_f·ΔP", rx, yTot - 6, C.green, "left", 10.5);
      drawLabel(ctx, `${fmt(hTam, 2)} kJ/kg`, rx + rw, yTot - 6, C.green, "right", 10.5);

      const errColor = errPct < 0.5 ? C.green : errPct < 2.0 ? C.amber : C.red;
      drawBar(ctx, rx, 240, rw, 20, errPct / 10, errColor, "h ≈ h_f@T Yaklaşım Hatası (%0–10 ölçek)", `%${fmt(errPct, 2)}`);

      ui.setMetric("hf", `${fmt(hf, 2)} kJ/kg`, "v-mavi");
      ui.setMetric("vdp", `+${fmt(vdp, 2)} kJ/kg`, "v-amber");
      ui.setMetric("htam", `${fmt(hTam, 2)} kJ/kg`, "v-ok");
      ui.setMetric("hata", `%${fmt(errPct, 2)}`, errPct < 1 ? "v-ok" : "v-led");

      if (!isCompressed) {
        ui.commentEl.textContent = `Dikkat: ${Math.round(state.T)}°C için doyma basıncı P_doy = ${fmt(Pdoy, 1)} kPa. P < P_doy olduğundan su sıkıştırılmış sıvı değil, buharlaşma/kızgın bölgededir!`;
      } else {
        ui.commentEl.textContent = `P = ${Math.round(state.P)} kPa basınçta bile v_f = ${fmt(vf, 5)} m³/kg çok küçük olduğu için v_f·ΔP yalnızca ${fmt(vdp, 2)} kJ/kg (%${fmt(errPct, 2)} hata) ekler; bu yüzden h ≈ h_f@T çoğu soruda güvenlidir.`;
      }
    });

    return ui.cleanup;
  }

  // =========================================================================
  // 6. "debi-akis-isi" — K5 · Süreklilik & Akış İşi (Pv)
  // =========================================================================
  function mountDebiAkisIsi(containerEl) {
    const state = {
      mode: "gaz", // "gaz" | "sivi"
      dRatio: 0.70,
      rhoRatio: 0.80
    };

    const ui = createSimUI(containerEl, {
      id: "debi-akis-isi",
      ad: "K5 · Süreklilik (ṁ Sabit) ve Akış İşi (w_akış = Pv)",
      ipucu: "Çıkış çapını daralt ve yoğunluk oranını değiştir; hızın ve akış işi Pv bileşeninin nasıl tepki verdiğini izle",
      senaryolar: [
        {
          ad: "① Daralan Gaz Borusu",
          aktif: true,
          onClick: () => {
            state.mode = "gaz"; ui.setActiveMod(["gaz", "sivi"], "gaz");
            ui.ctrlRefs.rho.input.disabled = false;
            state.dRatio = 0.65; state.rhoRatio = 0.80;
            ui.setCtrlValue("d", 0.65); ui.setCtrlValue("rho", 0.80);
          }
        },
        {
          ad: "② Su Nozulu (ρ=sbt)",
          onClick: () => {
            state.mode = "sivi"; ui.setActiveMod(["gaz", "sivi"], "sivi");
            state.dRatio = 0.55; state.rhoRatio = 1.0;
            ui.setCtrlValue("d", 0.55); ui.setCtrlValue("rho", 1.0);
            ui.ctrlRefs.rho.input.disabled = true;
          }
        },
        {
          ad: "③ Genişleyen Difüzör",
          onClick: () => {
            state.mode = "gaz"; ui.setActiveMod(["gaz", "sivi"], "gaz");
            ui.ctrlRefs.rho.input.disabled = false;
            state.dRatio = 1.40; state.rhoRatio = 1.15;
            ui.setCtrlValue("d", 1.40); ui.setCtrlValue("rho", 1.15);
          }
        }
      ],
      modlar: [
        {
          id: "gaz",
          label: "Sıkıştırılabilir Gaz (Hava)",
          aktif: true,
          onClick: () => {
            state.mode = "gaz";
            ui.setActiveMod(["gaz", "sivi"], "gaz");
            ui.ctrlRefs.rho.input.disabled = false;
          }
        },
        {
          id: "sivi",
          label: "Sıkıştırılamaz Sıvı (Su · ρ=sbt)",
          aktif: false,
          onClick: () => {
            state.mode = "sivi";
            state.rhoRatio = 1.0;
            ui.setCtrlValue("rho", 1.0);
            ui.ctrlRefs.rho.input.disabled = true;
            ui.setActiveMod(["gaz", "sivi"], "sivi");
          }
        }
      ],
      kontroller: [
        {
          id: "d",
          label: "Çap Oranı D₂ / D₁",
          min: 0.50,
          max: 1.50,
          step: 0.05,
          value: state.dRatio,
          format: (v) => `${fmt(v, 2)}×`,
          onChange: (v) => { state.dRatio = v; }
        },
        {
          id: "rho",
          label: "Yoğunluk Oranı ρ₂ / ρ₁",
          min: 0.40,
          max: 1.50,
          step: 0.05,
          value: state.rhoRatio,
          format: (v) => `${fmt(v, 2)}×`,
          onChange: (v) => { state.rhoRatio = v; }
        }
      ],
      metrikler: [
        { id: "mdot", label: "Kütle Debisi ṁ (Sabit)", cls: "v-ok" },
        { id: "v2", label: "Çıkış Hızı V₂", cls: "v-led" },
        { id: "vdot", label: "Hacimsel Debi V̇₂/V̇₁", cls: "v-amber" },
        { id: "theta", label: "Akan Enerji θ = h + ke", cls: "v-mavi" }
      ]
    });

    const parts = Array.from({ length: 42 }, (_, i) => ({
      u: (i / 42),
      lane: ((i * 7) % 11) / 10 - 0.5 // -0.5..0.5
    }));

    ui.startLoop((time, dt) => {
      const { ctx } = ui;
      clearCanvas(ctx);

      const rhoEff = state.mode === "sivi" ? 1.0 : state.rhoRatio;
      const V1 = 12; // m/s
      const A1 = 0.02; // m²
      const rho1 = state.mode === "sivi" ? 1000 : 1.2;
      const mdot = rho1 * A1 * V1;
      const areaRatio = state.dRatio * state.dRatio;
      const V2 = safeDiv(V1, rhoEff * areaRatio, V1);
      const VdotRatio = safeDiv(1, rhoEff, 1);

      // Enerji terimleri (temsili kJ/kg)
      const uVal = state.mode === "sivi" ? 335 : 214;
      const pvVal = state.mode === "sivi" ? 0.5 : 86;
      const keVal = (V2 * V2) / 2000;
      const eClosed = uVal + keVal;
      const thetaFlow = uVal + pvVal + keVal;

      // Üst Yarı: Daralan/Genişleyen Boru & Akan Akışkan Paketi
      const x0 = 56, x1 = 440, midY = 104;
      const h1 = 48;
      const h2 = clamp(h1 * state.dRatio, 20, 74);

      function halfHeightAt(u) {
        if (u < 0.28) return h1;
        if (u > 0.72) return h2;
        const s = (u - 0.28) / 0.44;
        const smooth = s * s * (3 - 2 * s);
        return lerp(h1, h2, smooth);
      }

      // Boru dolgusu
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const x = lerp(x0, x1, u);
        const hh = halfHeightAt(u);
        if (i === 0) ctx.moveTo(x, midY - hh); else ctx.lineTo(x, midY - hh);
      }
      for (let i = 40; i >= 0; i--) {
        const u = i / 40;
        const x = lerp(x0, x1, u);
        ctx.lineTo(x, midY + halfHeightAt(u));
      }
      ctx.closePath();
      ctx.fillStyle = state.mode === "sivi" ? "rgba(92,184,242,0.12)" : "rgba(245,184,65,0.09)";
      ctx.fill();

      // Duvarlar
      ctx.strokeStyle = C.wall; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const x = lerp(x0, x1, u), hh = halfHeightAt(u);
        if (i === 0) ctx.moveTo(x, midY - hh); else ctx.lineTo(x, midY - hh);
      }
      ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const x = lerp(x0, x1, u), hh = halfHeightAt(u);
        if (i === 0) ctx.moveTo(x, midY + hh); else ctx.lineTo(x, midY + hh);
      }
      ctx.stroke();

      // Parçacıklar yerel hıza göre ilerler
      parts.forEach((p) => {
        const hh = halfHeightAt(p.u);
        const localV = lerp(V1, V2, clamp((p.u - 0.25) / 0.5, 0, 1));
        p.u += dt * clamp(localV / 65, 0.06, 1.4);
        if (p.u > 1) p.u -= 1;
        const px = lerp(x0, x1, p.u);
        const py = midY + p.lane * (hh * 1.65);
        ctx.fillStyle = localV > V1 * 1.15 ? C.red : C.blue;
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Akışkan paketi + Arkadan iten Pv oku
      const pktU = (time * 0.28) % 0.72 + 0.14;
      const pktX = lerp(x0, x1, pktU);
      const pktHH = halfHeightAt(pktU) * 0.55;
      roundRect(ctx, pktX - 18, midY - pktHH, 36, pktHH * 2, 4);
      ctx.fillStyle = "rgba(245,184,65,0.28)";
      ctx.fill();
      ctx.strokeStyle = C.amber;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      drawArrow(ctx, pktX - 42, midY, pktX - 19, midY, C.amber, 2.6, 7);
      drawLabel(ctx, "P·A (w_akış=Pv)", pktX, midY - pktHH - 8, C.amber, "center", 9.5);

      drawLabel(ctx, `D₁, V₁=${V1} m/s`, x0, 26, C.blue, "left", 10.5);
      drawLabel(ctx, `D₂=${fmt(state.dRatio, 2)}D₁, V₂=${fmt(V2, 1)} m/s`, x1, 26, C.red, "right", 10.5);

      // Sağ Üst: Debi Özeti
      const sx = 468, sw = 228;
      roundRect(ctx, sx, 22, sw, 148, 8);
      ctx.fillStyle = "rgba(255,255,255,0.03)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();
      drawLabel(ctx, "KÜTLE KORUNUMU", sx + 12, 42, C.text, "left", 10.5);
      drawLabel(ctx, `ṁ₁ = ṁ₂ = ${fmt(mdot, 2)} kg/s`, sx + 12, 64, C.green, "left", 11);
      drawLabel(ctx, `A₂ / A₁ = ${fmt(areaRatio, 2)}`, sx + 12, 86, C.muted, "left", 10.5);
      drawLabel(ctx, `V₂ = ${fmt(V2, 1)} m/s`, sx + 12, 108, C.red, "left", 11);
      drawLabel(ctx, `V̇₂ / V̇₁ = ${fmt(VdotRatio, 2)}`, sx + 12, 130, C.amber, "left", 10.5);
      drawLabel(ctx, state.mode === "sivi" ? "Sıvı: V̇₁ = V̇₂ = sbt!" : "Gaz: V̇ değişir, ṁ sabit!", sx + 12, 152, C.blue, "left", 10);

      // Alt Yarı: e = u + ke vs θ = u + Pv + ke = h + ke
      const bx = 36, bw = 648;
      roundRect(ctx, bx, 188, bw, 104, 9);
      ctx.fillStyle = "rgba(255,255,255,0.025)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.stroke();
      drawLabel(ctx, "KAPALI SİSTEM (e) vs AKAN AKIŞKAN (θ = h + ke)", bx + 14, 208, C.text, "left", 10.5);

      const maxE = 360;
      drawBar(ctx, bx + 14, 228, bw - 28, 18, eClosed / maxE, C.blue, "Kapalı Sistem e = u + ke", `${fmt(eClosed, 1)} kJ/kg`);

      // Yığılı θ barı
      const yT = 264;
      const wU = (uVal / maxE) * (bw - 28);
      const wPv = (pvVal / maxE) * (bw - 28);
      const wKe = clamp((keVal / maxE) * (bw - 28), 2, 100);
      ctx.fillStyle = C.blue;
      roundRect(ctx, bx + 14, yT, wU, 18, 3); ctx.fill();
      ctx.fillStyle = C.amber;
      roundRect(ctx, bx + 14 + wU, yT, Math.max(3, wPv), 18, 3); ctx.fill();
      ctx.fillStyle = C.red;
      roundRect(ctx, bx + 14 + wU + Math.max(3, wPv), yT, wKe, 18, 3); ctx.fill();
      drawLabel(ctx, "Açık Sistem θ = u + Pv (akış işi!) + ke = h + ke", bx + 14, yT - 5, C.amber, "left", 10.5);
      drawLabel(ctx, `${fmt(thetaFlow, 1)} kJ/kg`, bx + bw - 14, yT - 5, C.amber, "right", 10.5);

      ui.setMetric("mdot", `${fmt(mdot, 2)} kg/s`, "v-ok");
      ui.setMetric("v2", `${fmt(V2, 1)} m/s`, "v-led");
      ui.setMetric("vdot", `${fmt(VdotRatio, 2)}×`, "v-amber");
      ui.setMetric("theta", `${fmt(thetaFlow, 1)} kJ/kg`, "v-mavi");

      if (state.mode === "sivi") {
        ui.commentEl.textContent = `Sıvıda yoğunluk sabit olduğundan hem ṁ hem V̇ korunur! Çapı ${fmt(state.dRatio, 2)}× yaptığınızda alan ${fmt(areaRatio, 2)}× olur ve çıkış hızı V₂ = ${fmt(V2, 1)} m/s'ye sıçrar.`;
      } else {
        ui.commentEl.textContent = `Gazda ṁ = ρAV korunur ama hacimsel debi V̇ korunmaz! Akışkanın kontrol hacmine girmek için yaptığı Pv akış işi u ile birleşip entalpiyi (h = u + Pv) oluşturur.`;
      }
    });

    return ui.cleanup;
  }

  // =========================================================================
  // 7. "saas-dengi" — K6 · SAAS Enerji Dengesi & Kinetik Enerji Tuzağı
  // =========================================================================
  function mountSaasDengi(containerEl) {
    const state = { V1: 0, dV: 45 };

    const ui = createSimUI(containerEl, {
      id: "saas-dengi",
      ad: "K6 · SAAS Enerji Dengesi & Kinetik Enerji (V²/2000) Tuzağı",
      ipucu: "Aynı ΔV artışının düşük hızda (0→45) ve yüksek hızda (500→545) Δke'yi nasıl patlattığını karşılaştır",
      modlar: [
        {
          id: "exA",
          label: "Örnek A: 0 → 45 m/s",
          aktif: true,
          onClick: () => {
            state.V1 = 0; state.dV = 45;
            ui.setCtrlValue("V1", 0); ui.setCtrlValue("dV", 45);
            ui.setActiveMod(["exA", "exB"], "exA");
          }
        },
        {
          id: "exB",
          label: "Örnek B: 500 → 502 m/s (s.88)",
          aktif: false,
          onClick: () => {
            state.V1 = 500; state.dV = 2;
            ui.setCtrlValue("V1", 500); ui.setCtrlValue("dV", 2);
            ui.setActiveMod(["exA", "exB"], "exB");
          }
        }
      ],
      kontroller: [
        {
          id: "V1",
          label: "Giriş Hızı V₁ (m/s)",
          min: 0,
          max: 500,
          step: 10,
          value: state.V1,
          format: (v) => `${Math.round(v)} m/s`,
          onChange: (v) => { state.V1 = v; }
        },
        {
          id: "dV",
          label: "Hız Artışı ΔV (m/s)",
          min: 1,
          max: 80,
          step: 1,
          value: state.dV,
          format: (v) => `+${Math.round(v)} m/s`,
          onChange: (v) => { state.dV = v; }
        }
      ],
      metrikler: [
        { id: "v12", label: "V₁ → V₂", cls: "v-mavi" },
        { id: "dke", label: "Δke = (V₂²-V₁²)/2000", cls: "v-led" },
        { id: "ke2", label: "Toplam ke₂", cls: "v-amber" },
        { id: "oran", label: "Tipik Δh (200 kJ/kg) Payı", cls: "v-ok" }
      ]
    });

    const flowPts = Array.from({ length: 14 }, (_, i) => (i / 14));

    ui.startLoop((time, dt) => {
      const { ctx } = ui;
      clearCanvas(ctx);

      const V1 = state.V1;
      const V2 = V1 + state.dV;
      const ke1 = (V1 * V1) / 2000;
      const ke2 = (V2 * V2) / 2000;
      const dke = ke2 - ke1;

      // Üst Yarı (14..136): SAAS Kontrol Hacmi Şeması
      const khx = 200, khy = 28, khw = 320, khh = 98;
      ctx.save();
      ctx.strokeStyle = C.led;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 4]);
      roundRect(ctx, khx, khy, khw, khh, 10);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "rgba(255,45,32,0.04)";
      roundRect(ctx, khx, khy, khw, khh, 10); ctx.fill();

      drawLabel(ctx, "KONTROL HACMİ (SAAS: dm_KH/dt=0, dE_KH/dt=0)", khx + khw / 2, khy + 20, C.text, "center", 10.5);
      drawLabel(ctx, "Q̇_g - Ẇ_ç = Σ ṁ_ç(h + V²/2 + gz) - Σ ṁ_g(h + V²/2 + gz)", khx + khw / 2, khy + 52, C.amber, "center", 10);
      drawLabel(ctx, "1000 J/kg = 1 kJ/kg → V²/2'yi 2000'e BÖL!", khx + khw / 2, khy + 78, C.green, "center", 10.5);

      // Giriş & çıkış akış okları
      drawArrow(ctx, 42, khy + khh / 2, khx - 6, khy + khh / 2, C.blue, 2.5, 7);
      drawLabel(ctx, `ṁ_g (V₁=${Math.round(V1)})`, 115, khy + khh / 2 - 12, C.blue, "center", 10);
      drawArrow(ctx, khx + khw + 6, khy + khh / 2, 680, khy + khh / 2, C.red, 2.5, 7);
      drawLabel(ctx, `ṁ_ç (V₂=${Math.round(V2)})`, 602, khy + khh / 2 - 12, C.red, "center", 10);

      for (let i = 0; i < flowPts.length; i++) {
        flowPts[i] = (flowPts[i] + dt * 0.45) % 1;
        const px = lerp(45, khx - 10, flowPts[i]);
        ctx.fillStyle = C.blue;
        ctx.beginPath(); ctx.arc(px, khy + khh / 2, 2.2, 0, Math.PI * 2); ctx.fill();
        const px2 = lerp(khx + khw + 10, 675, flowPts[i]);
        ctx.fillStyle = C.red;
        ctx.beginPath(); ctx.arc(px2, khy + khh / 2, 2.2, 0, Math.PI * 2); ctx.fill();
      }

      drawWavyHeat(ctx, khx + 70, khy + khh + 30, khx + 70, khy + khh + 2, time, C.red, "Q̇", 3);
      drawArrow(ctx, khx + 240, khy + khh + 2, khx + 240, khy + khh + 28, C.amber, 2.4, 7);
      drawLabel(ctx, "Ẇ", khx + 258, khy + khh + 20, C.amber, "left", 10.5);

      // Alt Yarı (156..294): Parabolik ke = V²/2000 Grafiği + Δke Karşılaştırması
      const gx0 = 64, gx1 = 418, gy0 = 162, gy1 = 278;
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(gx0, gy0); ctx.lineTo(gx0, gy1); ctx.lineTo(gx1, gy1); ctx.stroke();

      const maxV = 580, maxKe = (580 * 580) / 2000;
      const mx = (v) => gx0 + (clamp(v, 0, maxV) / maxV) * (gx1 - gx0);
      const my = (k) => gy1 - (clamp(k, 0, maxKe) / maxKe) * (gy1 - gy0);

      // Parabol eğrisi
      ctx.strokeStyle = C.amber; ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let v = 0; v <= 580; v += 20) {
        const px = mx(v), py = my((v * v) / 2000);
        if (v === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // V1 -> V2 taralı alan
      ctx.fillStyle = "rgba(255,45,32,0.28)";
      ctx.beginPath();
      ctx.moveTo(mx(V1), gy1);
      ctx.lineTo(mx(V1), my(ke1));
      ctx.lineTo(mx(V2), my(ke2));
      ctx.lineTo(mx(V2), gy1);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = C.blue;
      ctx.beginPath(); ctx.arc(mx(V1), my(ke1), 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = C.red;
      ctx.beginPath(); ctx.arc(mx(V2), my(ke2), 4.5, 0, Math.PI * 2); ctx.fill();

      drawLabel(ctx, "ke = V²/2000 (Parabol!)", gx0 + 10, gy0 + 12, C.amber, "left", 10);
      drawLabel(ctx, "0", gx0, gy1 + 12, C.dim, "center", 9);
      drawLabel(ctx, "250", mx(250), gy1 + 12, C.dim, "center", 9);
      drawLabel(ctx, "500 m/s", mx(500), gy1 + 12, C.dim, "center", 9);

      // Sağ alt: Δke Barları (0->45 vs Şu anki)
      const rx = 446, rw = 248;
      drawLabel(ctx, "Δke KARŞILAŞTIRMA", rx, 172, C.text, "left", 10.5);
      drawBar(ctx, rx, 200, rw, 18, 1.0125 / 40, C.blue, "Referans 0 → 45 m/s", "1.01 kJ/kg");
      drawBar(ctx, rx, 244, rw, 18, clamp(dke / 40, 0.01, 1), C.red, `Seçilen ${Math.round(V1)} → ${Math.round(V2)} m/s`, `${fmt(dke, 2)} kJ/kg`);
      drawLabel(ctx, `V² farkı = ${fmt(V2 * V2 - V1 * V1, 0)} m²/s²`, rx, 284, C.muted, "left", 10);

      ui.setMetric("v12", `${Math.round(V1)} → ${Math.round(V2)} m/s`, "v-mavi");
      ui.setMetric("dke", `${fmt(dke, 2)} kJ/kg`, "v-led");
      ui.setMetric("ke2", `${fmt(ke2, 2)} kJ/kg`, "v-amber");
      ui.setMetric("oran", `%${fmt((dke / 200) * 100, 2)}`, "v-ok");

      if (dke < 1.5) {
        ui.commentEl.textContent = `Δke = ${fmt(dke, 2)} kJ/kg (örneğin 200 kJ/kg'lık bir Δh yanında sadece %${fmt((dke / 200) * 100, 2)}!). 500→502 ile 0→45 neredeyse aynı Δke verir — ihmal kararı hızın karesine bakar.`;
      } else {
        ui.commentEl.textContent = `Yüksek başlangıç hızında (${Math.round(V1)} m/s) aynı +${Math.round(state.dV)} m/s artış Δke = ${fmt(dke, 2)} kJ/kg üretir! Kinetik enerji hızla doğrusal değil, kareyle büyür.`;
      }
    });

    return ui.cleanup;
  }

  // =========================================================================
  // 8. "lule-yayici" — K7 · Lüle (Nozul) ve Yayıcı (Difüzör)
  // =========================================================================
  function mountLuleYayici(containerEl) {
    const state = {
      mode: "lule", // "lule" | "yayici"
      V1: 50,
      areaRatio: 0.45
    };

    const ui = createSimUI(containerEl, {
      id: "lule-yayici",
      ad: "K7 · Lüle (Nozul) & Yayıcı (Difüzör) Enerji Tahterevallisi",
      ipucu: "Kesit daraldıkça hız artar, entalpi düşer (soğur); kesit genişledikçe akış yavaşlar, entalpi artar",
      senaryolar: [
        {
          ad: "① Jet Lülesi (Daralan)",
          aktif: true,
          onClick: () => {
            state.mode = "lule"; state.V1 = 50; state.areaRatio = 0.35;
            ui.ctrlRefs.ar.input.min = "0.25"; ui.ctrlRefs.ar.input.max = "0.90";
            ui.setCtrlValue("V1", 50); ui.setCtrlValue("ar", 0.35);
            ui.setActiveMod(["lule", "yayici"], "lule");
          }
        },
        {
          ad: "② Yayıcı (Basınç Artır)",
          onClick: () => {
            state.mode = "yayici"; state.V1 = 220; state.areaRatio = 2.20;
            ui.ctrlRefs.ar.input.min = "1.15"; ui.ctrlRefs.ar.input.max = "2.80";
            ui.setCtrlValue("V1", 220); ui.setCtrlValue("ar", 2.20);
            ui.setActiveMod(["lule", "yayici"], "yayici");
          }
        },
        {
          ad: "③ Yüksek Hız Soğuması",
          onClick: () => {
            state.mode = "lule"; state.V1 = 120; state.areaRatio = 0.30;
            ui.ctrlRefs.ar.input.min = "0.25"; ui.ctrlRefs.ar.input.max = "0.90";
            ui.setCtrlValue("V1", 120); ui.setCtrlValue("ar", 0.30);
            ui.setActiveMod(["lule", "yayici"], "lule");
          }
        }
      ],
      modlar: [
        {
          id: "lule",
          label: "Lüle / Nozul (Daralan · Hızlandırır)",
          aktif: true,
          onClick: () => {
            state.mode = "lule";
            state.V1 = 50;
            state.areaRatio = 0.45;
            ui.ctrlRefs.ar.input.min = "0.25";
            ui.ctrlRefs.ar.input.max = "0.90";
            ui.setCtrlValue("V1", 50);
            ui.setCtrlValue("ar", 0.45);
            ui.setActiveMod(["lule", "yayici"], "lule");
          }
        },
        {
          id: "yayici",
          label: "Yayıcı / Difüzör (Genişleyen · Yavaşlatır)",
          aktif: false,
          onClick: () => {
            state.mode = "yayici";
            state.V1 = 220;
            state.areaRatio = 2.00;
            ui.ctrlRefs.ar.input.min = "1.15";
            ui.ctrlRefs.ar.input.max = "2.80";
            ui.setCtrlValue("V1", 220);
            ui.setCtrlValue("ar", 2.00);
            ui.setActiveMod(["lule", "yayici"], "yayici");
          }
        }
      ],
      kontroller: [
        {
          id: "V1",
          label: "Giriş Hızı V₁ (m/s)",
          min: 20,
          max: 260,
          step: 5,
          value: state.V1,
          format: (v) => `${Math.round(v)} m/s`,
          onChange: (v) => { state.V1 = v; }
        },
        {
          id: "ar",
          label: "Kesit Oranı A₂ / A₁",
          min: 0.25,
          max: 0.90,
          step: 0.05,
          value: state.areaRatio,
          format: (v) => `${fmt(v, 2)}×`,
          onChange: (v) => { state.areaRatio = v; }
        }
      ],
      metrikler: [
        { id: "v12", label: "Hız V₁ → V₂", cls: "v-amber" },
        { id: "dke", label: "Δke = (V₂²-V₁²)/2000", cls: "v-mavi" },
        { id: "dh", label: "Entalpi Δh = -Δke", cls: "v-led" },
        { id: "dt", label: "Sıcaklık ΔT (Hava)", cls: "v-ok" }
      ]
    });

    const parts = Array.from({ length: 44 }, (_, i) => ({
      u: (i / 44),
      lane: ((i * 7) % 11) / 10 - 0.5
    }));

    ui.startLoop((time, dt) => {
      const { ctx } = ui;
      clearCanvas(ctx);

      const V1 = state.V1;
      const V2 = clamp(safeDiv(V1, state.areaRatio, V1), 10, 620);
      const ke1 = (V1 * V1) / 2000;
      const ke2 = (V2 * V2) / 2000;
      const dke = ke2 - ke1;
      const dh = -dke;
      const dT = dh / 1.005;

      // Toplam enerji h + ke sabit
      const h1 = 420; // referans kJ/kg
      const h2 = Math.max(20, h1 + dh);
      const totE = h1 + ke1;

      // Kanal Geometrisi (x: 60..660, y: 98 merkez)
      const x0 = 65, x1 = 655, midY = 98;
      const hh1 = state.mode === "lule" ? 56 : clamp(56 / state.areaRatio, 20, 56);
      const hh2 = clamp(hh1 * state.areaRatio, 18, 66);

      // Akışkan dolgusu gradyanlı
      const grad = ctx.createLinearGradient(x0, 0, x1, 0);
      if (state.mode === "lule") {
        grad.addColorStop(0, "rgba(255,107,97,0.22)");
        grad.addColorStop(1, "rgba(92,184,242,0.22)");
      } else {
        grad.addColorStop(0, "rgba(92,184,242,0.22)");
        grad.addColorStop(1, "rgba(255,107,97,0.22)");
      }
      ctx.beginPath();
      ctx.moveTo(x0, midY - hh1);
      ctx.lineTo(x1, midY - hh2);
      ctx.lineTo(x1, midY + hh2);
      ctx.lineTo(x0, midY + hh1);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Duvarlar
      ctx.strokeStyle = C.wall; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x0, midY - hh1); ctx.lineTo(x1, midY - hh2);
      ctx.moveTo(x0, midY + hh1); ctx.lineTo(x1, midY + hh2);
      ctx.stroke();

      // Parçacıklar
      parts.forEach((p) => {
        const localV = lerp(V1, V2, p.u);
        p.u += dt * clamp(localV / 180, 0.08, 1.8);
        if (p.u > 1) p.u -= 1;
        const px = lerp(x0, x1, p.u);
        const hh = lerp(hh1, hh2, p.u);
        const py = midY + p.lane * hh * 1.65;
        const col = state.mode === "lule"
          ? lerpColor(RGB_RED, RGB_BLUE, p.u)
          : lerpColor(RGB_BLUE, RGB_RED, p.u);
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(px, py, 2.7, 0, Math.PI * 2); ctx.fill();
      });

      drawLabel(ctx, `GİRİŞ: V₁=${Math.round(V1)} m/s`, x0, 26, state.mode === "lule" ? C.red : C.blue, "left", 11);
      drawLabel(ctx, `ÇIKIŞ: V₂=${fmt(V2, 1)} m/s`, x1, 26, state.mode === "lule" ? C.blue : C.red, "right", 11);
      drawLabel(ctx, "Q̇ = 0, Ẇ = 0 ⇒ h₁ + V₁²/2 = h₂ + V₂²/2", 360, 174, C.green, "center", 11);

      // Alt Yarı: Enerji Tahterevallisi (h + ke = Sabit)
      const rx = 56, rw = 608;
      roundRect(ctx, rx - 10, 188, rw + 20, 108, 9);
      ctx.fillStyle = "rgba(255,255,255,0.025)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();

      const scaleE = Math.max(totE, 520);
      const y1 = 216, y2 = 258;
      // Giriş barı
      const h1w = (h1 / scaleE) * rw;
      const k1w = (ke1 / scaleE) * rw;
      ctx.fillStyle = C.red; roundRect(ctx, rx, y1, h1w, 20, 4); ctx.fill();
      ctx.fillStyle = C.blue; roundRect(ctx, rx + h1w, y1, Math.max(3, k1w), 20, 4); ctx.fill();
      drawLabel(ctx, `1 (Giriş): h₁=${fmt(h1, 1)} + ke₁=${fmt(ke1, 1)}`, rx, y1 - 5, C.text, "left", 10);

      // Çıkış barı
      const h2w = (h2 / scaleE) * rw;
      const k2w = (ke2 / scaleE) * rw;
      ctx.fillStyle = C.red; roundRect(ctx, rx, y2, Math.max(4, h2w), 20, 4); ctx.fill();
      ctx.fillStyle = C.blue; roundRect(ctx, rx + h2w, y2, Math.max(3, k2w), 20, 4); ctx.fill();
      drawLabel(ctx, `2 (Çıkış): h₂=${fmt(h2, 1)} + ke₂=${fmt(ke2, 1)}`, rx, y2 - 5, C.text, "left", 10);

      // Sabit toplam çizgisi
      const totX = rx + (totE / scaleE) * rw;
      ctx.save();
      ctx.strokeStyle = C.green;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(totX, y1 - 6); ctx.lineTo(totX, y2 + 24); ctx.stroke();
      ctx.restore();
      drawLabel(ctx, `SABİT TOPLAM = ${fmt(totE, 1)} kJ/kg`, totX - 4, y2 + 34, C.green, "right", 9.5);

      ui.setMetric("v12", `${Math.round(V1)} → ${fmt(V2, 1)} m/s`, "v-amber");
      ui.setMetric("dke", `${dke >= 0 ? "+" : ""}${fmt(dke, 1)} kJ/kg`, "v-mavi");
      ui.setMetric("dh", `${dh >= 0 ? "+" : ""}${fmt(dh, 1)} kJ/kg`, "v-led");
      ui.setMetric("dt", `${dT >= 0 ? "+" : ""}${fmt(dT, 1)} °C`, "v-ok");

      if (state.mode === "lule") {
        ui.commentEl.textContent = `Lüle kesiti daralttı: hız ${Math.round(V1)} → ${fmt(V2, 1)} m/s fırlarken bu ekstra kinetik enerji (+${fmt(dke, 1)} kJ/kg) akışkanın entalpisinden ödünç alındı (ΔT = ${fmt(dT, 1)}°C soğuma).`;
      } else {
        ui.commentEl.textContent = `Yayıcı kesiti genişletti: akış yavaşlarken kaybettiği ${fmt(-dke, 1)} kJ/kg kinetik enerji entalpiye ve sıcaklığa (+${fmt(dT, 1)}°C) dönüştü.`;
      }
    });

    return ui.cleanup;
  }

  // =========================================================================
  // 9. "turbin-kompresor" — K7 · Türbin ve Kompresör
  // =========================================================================
  function mountTurbinKompresor(containerEl) {
    const state = {
      mode: "turbin", // "turbin" | "kompresor"
      mdot: 5.0,
      dh: 450,
      qc: 10
    };

    const ui = createSimUI(containerEl, {
      id: "turbin-kompresor",
      ad: "K7 · Buhar Türbini (İş Üretir) vs Gaz Kompresörü (İş Tüketir)",
      ipucu: "Debiyi, entalpi farkını ve ısı kaybını ayarla; çarkın dönüş hızını ve mil gücünü gözle",
      senaryolar: [
        {
          ad: "① Buhar Türbini (6 kg/s)",
          aktif: true,
          onClick: () => {
            state.mode = "turbin"; state.mdot = 6; state.dh = 550; state.qc = 10;
            ui.setCtrlValue("mdot", 6); ui.setCtrlValue("dh", 550); ui.setCtrlValue("qc", 10);
            ui.setActiveMod(["turbin", "kompresor"], "turbin");
          }
        },
        {
          ad: "② Adyabatik Kompresör",
          onClick: () => {
            state.mode = "kompresor"; state.mdot = 4; state.dh = 300; state.qc = 0;
            ui.setCtrlValue("mdot", 4); ui.setCtrlValue("dh", 300); ui.setCtrlValue("qc", 0);
            ui.setActiveMod(["turbin", "kompresor"], "kompresor");
          }
        },
        {
          ad: "③ Isı Kayıplı Kompresör",
          onClick: () => {
            state.mode = "kompresor"; state.mdot = 5; state.dh = 350; state.qc = 32;
            ui.setCtrlValue("mdot", 5); ui.setCtrlValue("dh", 350); ui.setCtrlValue("qc", 32);
            ui.setActiveMod(["turbin", "kompresor"], "kompresor");
          }
        }
      ],
      modlar: [
        {
          id: "turbin",
          label: "Buhar Türbini (Ẇ_ç Üretir)",
          aktif: true,
          onClick: () => { state.mode = "turbin"; ui.setActiveMod(["turbin", "kompresor"], "turbin"); }
        },
        {
          id: "kompresor",
          label: "Gaz Kompresörü (Ẇ_g Tüketir)",
          aktif: false,
          onClick: () => { state.mode = "kompresor"; ui.setActiveMod(["turbin", "kompresor"], "kompresor"); }
        }
      ],
      kontroller: [
        {
          id: "mdot",
          label: "Kütle Debisi ṁ (kg/s)",
          min: 1,
          max: 15,
          step: 0.5,
          value: state.mdot,
          format: (v) => `${fmt(v, 1)} kg/s`,
          onChange: (v) => { state.mdot = v; }
        },
        {
          id: "dh",
          label: "Entalpi Farkı |h₂ - h₁| (kJ/kg)",
          min: 50,
          max: 800,
          step: 10,
          value: state.dh,
          format: (v) => `${Math.round(v)} kJ/kg`,
          onChange: (v) => { state.dh = v; }
        },
        {
          id: "qc",
          label: "Isı Kaybı q_ç (kJ/kg)",
          min: 0,
          max: 40,
          step: 2,
          value: state.qc,
          format: (v) => `${Math.round(v)} kJ/kg`,
          onChange: (v) => { state.qc = v; }
        }
      ],
      metrikler: [
        { id: "mdot", label: "Kütle Debisi ṁ", cls: "v-mavi" },
        { id: "qdot", label: "Isı Kaybı Q̇_ç", cls: "v-amber" },
        { id: "wdot", label: "Mil Gücü Ẇ", cls: "v-ok" },
        { id: "wbirim", label: "Birim İş w", cls: "v-led" }
      ]
    });

    const parts = Array.from({ length: 34 }, (_, i) => ({
      u: i / 34,
      lane: ((i * 5) % 9) / 8 - 0.5
    }));
    let rotorAngle = 0;

    ui.startLoop((time, dt) => {
      const { ctx } = ui;
      clearCanvas(ctx);

      const isT = state.mode === "turbin";
      const wBirim = isT ? Math.max(0, state.dh - state.qc) : (state.dh + state.qc);
      const Qdot = state.mdot * state.qc;
      const Wdot = state.mdot * wBirim; // kW

      rotorAngle += dt * (1.2 + clamp(Wdot / 1800, 0.2, 8.5));

      // Gövde yamuğu (türbinde sol dar -> sağ geniş; kompresörde sol geniş -> sağ dar)
      const x0 = 150, x1 = 410, cy = 148;
      const hL = isT ? 42 : 76;
      const hR = isT ? 78 : 42;

      const grad = ctx.createLinearGradient(x0, 0, x1, 0);
      grad.addColorStop(0, isT ? "rgba(255,107,97,0.22)" : "rgba(92,184,242,0.22)");
      grad.addColorStop(1, isT ? "rgba(92,184,242,0.22)" : "rgba(255,107,97,0.22)");

      ctx.beginPath();
      ctx.moveTo(x0, cy - hL); ctx.lineTo(x1, cy - hR);
      ctx.lineTo(x1, cy + hR); ctx.lineTo(x0, cy + hL);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = C.wall; ctx.lineWidth = 3; ctx.stroke();

      // Akan parçacıklar
      parts.forEach((p) => {
        p.u = (p.u + dt * (0.25 + state.mdot * 0.04)) % 1;
        const px = lerp(60, 465, p.u);
        const insideU = clamp((px - x0) / (x1 - x0), 0, 1);
        const hh = px < x0 ? hL * 0.65 : px > x1 ? hR * 0.65 : lerp(hL, hR, insideU) * 0.8;
        const py = cy + p.lane * hh * 1.4;
        ctx.fillStyle = isT ? lerpColor(RGB_RED, RGB_BLUE, insideU) : lerpColor(RGB_BLUE, RGB_RED, insideU);
        ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI * 2); ctx.fill();
      });

      // Merkez rotor çarkı (çok kanatlı)
      const rcx = (x0 + x1) / 2, rcy = cy;
      ctx.strokeStyle = C.text; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(rcx - 45, rcy); ctx.lineTo(rcx + 115, rcy); ctx.stroke();

      for (let b = 0; b < 8; b++) {
        const a = rotorAngle + (b * Math.PI) / 4;
        const rx = Math.cos(a) * 14;
        const ry = Math.sin(a) * 44;
        ctx.strokeStyle = isT ? C.green : C.red;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(rcx, rcy); ctx.lineTo(rcx + rx, rcy + ry); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(rcx, rcy, 11, 0, Math.PI * 2);
      ctx.fillStyle = "#3A424C"; ctx.fill();
      ctx.strokeStyle = C.text; ctx.lineWidth = 2; ctx.stroke();

      // Giriş & Çıkış akış okları
      drawArrow(ctx, 48, cy, x0 - 6, cy, isT ? C.red : C.blue, 2.8, 8);
      drawLabel(ctx, isT ? "Yüksek P, T" : "Düşük P, T", 96, cy - 16, isT ? C.red : C.blue, "center", 10);
      drawArrow(ctx, x1 + 6, cy, 486, cy, isT ? C.blue : C.red, 2.8, 8);
      drawLabel(ctx, isT ? "Genişlemiş" : "Sıkışmış", 450, cy - 16, isT ? C.blue : C.red, "center", 10);

      // Mil iş oku
      if (isT) {
        drawArrow(ctx, rcx + 85, rcy - 18, rcx + 125, rcy - 18, C.green, 3, 8);
        drawLabel(ctx, `Ẇ_ç = ${fmt(Wdot / 1000, 2)} MW`, rcx + 102, rcy - 32, C.green, "center", 11);
      } else {
        drawArrow(ctx, rcx + 125, rcy - 18, rcx + 85, rcy - 18, C.red, 3, 8);
        drawLabel(ctx, `Ẇ_g = ${fmt(Wdot / 1000, 2)} MW`, rcx + 102, rcy - 32, C.red, "center", 11);
      }

      // Isı kaybı Q̇_ç
      if (state.qc > 0) {
        drawWavyHeat(ctx, rcx, cy + 62, rcx, cy + 104, time, C.amber, `Q̇_ç = ${fmt(Qdot, 0)} kW`, 3);
      } else {
        drawLabel(ctx, "Adyabatik (Q̇_ç = 0)", rcx, cy + 86, C.green, "center", 10.5);
      }

      // Sağ Panel: Güç Dağılımı & Gösterge
      const px = 516, pw = 186;
      roundRect(ctx, px, 24, pw, 260, 9);
      ctx.fillStyle = "rgba(255,255,255,0.025)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();

      drawGauge(ctx, px + pw / 2, 86, 42, Wdot / 12000, isT ? "ÜRETİLEN GÜÇ" : "HARCANAN GÜÇ", `${fmt(Wdot, 0)} kW`, isT ? C.green : C.red);

      drawBar(ctx, px + 14, 166, pw - 28, 16, (state.mdot * state.dh) / 12000, C.blue, "ṁ·|Δh|", `${fmt(state.mdot * state.dh, 0)} kW`);
      drawBar(ctx, px + 14, 206, pw - 28, 16, Qdot / 1200, C.amber, "Isı Kaybı Q̇_ç", `${fmt(Qdot, 0)} kW`);
      drawBar(ctx, px + 14, 246, pw - 28, 16, Wdot / 12000, isT ? C.green : C.red, isT ? "Ẇ_ç = ṁ|Δh|-Q̇_ç" : "Ẇ_g = ṁ|Δh|+Q̇_ç", `${fmt(Wdot, 0)} kW`);

      ui.setMetric("mdot", `${fmt(state.mdot, 1)} kg/s`, "v-mavi");
      ui.setMetric("qdot", `${fmt(Qdot, 0)} kW`, "v-amber");
      ui.setMetric("wdot", `${fmt(Wdot, 0)} kW (${fmt(Wdot / 1000, 2)} MW)`, isT ? "v-ok" : "v-led");
      ui.setMetric("wbirim", `${fmt(wBirim, 1)} kJ/kg`, isT ? "v-ok" : "v-led");

      if (isT) {
        ui.commentEl.textContent = `Türbinde akışkanın kaybettiği entalpi işe dönüşür; ancak çevreye kaçan Q̇_ç = ${fmt(Qdot, 0)} kW ısı gücü azaltır (Ẇ_ç = ${fmt(Wdot, 0)} kW).`;
      } else {
        ui.commentEl.textContent = `Kompresörde gaza hem Δh kadar enerji kazandırmak hem de dışarı kaçan Q̇_ç = ${fmt(Qdot, 0)} kW ısıyı telafi etmek gerekir; motorun çektiği güç Ẇ_g = ${fmt(Wdot, 0)} kW!`;
      }
    });

    return ui.cleanup;
  }

  // =========================================================================
  // 10. "kisilma-vanasi" — K8 · Kısılma Vanası (h₂ = h₁)
  // =========================================================================
  function mountKisilmaVanasi(containerEl) {
    const state = {
      mode: "gercek", // "gercek" | "ideal"
      ratio: 0.35     // P2 / P1
    };

    const ui = createSimUI(containerEl, {
      id: "kisilma-vanasi",
      ad: "K8 · Kısılma Vanası (h₁ = h₂ · İzentalpik Genleşme)",
      ipucu: "Kısılma oranını düşür; gerçek akışkanda u ile Pv değişip sıcaklığın nasıl düştüğünü ideal gazla kıyasla",
      senaryolar: [
        {
          ad: "① Gerçek Gaz (Soğur)",
          aktif: true,
          onClick: () => {
            state.mode = "gercek"; state.ratio = 0.35;
            ui.setCtrlValue("ratio", 0.35);
            ui.setActiveMod(["gercek", "ideal"], "gercek");
          }
        },
        {
          ad: "② İdeal Gaz (T Sabit)",
          onClick: () => {
            state.mode = "ideal"; state.ratio = 0.30;
            ui.setCtrlValue("ratio", 0.30);
            ui.setActiveMod(["gercek", "ideal"], "ideal");
          }
        },
        {
          ad: "③ Ağır Kısılma (P₂/P₁=0.2)",
          onClick: () => {
            state.mode = "gercek"; state.ratio = 0.20;
            ui.setCtrlValue("ratio", 0.20);
            ui.setActiveMod(["gercek", "ideal"], "gercek");
          }
        }
      ],
      modlar: [
        {
          id: "gercek",
          label: "Gerçek Akışkan (R-134a Soğutucu)",
          aktif: true,
          onClick: () => { state.mode = "gercek"; ui.setActiveMod(["gercek", "ideal"], "gercek"); }
        },
        {
          id: "ideal",
          label: "İdeal Gaz (Hava · T₂ = T₁)",
          aktif: false,
          onClick: () => { state.mode = "ideal"; ui.setActiveMod(["gercek", "ideal"], "ideal"); }
        }
      ],
      kontroller: [
        {
          id: "ratio",
          label: "Basınç Oranı P₂ / P₁",
          min: 0.10,
          max: 0.90,
          step: 0.05,
          value: state.ratio,
          format: (v) => `${fmt(v, 2)}`,
          onChange: (v) => { state.ratio = v; }
        }
      ],
      metrikler: [
        { id: "p12", label: "Basınç P₁ → P₂", cls: "v-amber" },
        { id: "h", label: "Sabit Entalpi h₁ = h₂", cls: "v-ok" },
        { id: "t12", label: "Sıcaklık T₁ → T₂", cls: "v-mavi" },
        { id: "dt", label: "Soğuma ΔT", cls: "v-led" }
      ]
    });

    const parts = Array.from({ length: 42 }, (_, i) => ({
      u: i / 42,
      lane: ((i * 7) % 11) / 10 - 0.5
    }));

    ui.startLoop((time, dt) => {
      const { ctx } = ui;
      clearCanvas(ctx);

      const isReal = state.mode === "gercek";
      const P1 = 1000; // kPa
      const P2 = P1 * state.ratio;
      const h = isReal ? 107.32 : 300.19;
      let T1, T2, u1, pv1, u2, pv2;

      if (isReal) {
        // R-134a 1000 kPa doymuş sıvı (T1=39.37°C, uf=106.45, hf=107.32) -> P2'ye kısılınca soğur
        T1 = 39.4;
        const row2 = interpA5ByP(Math.max(10, P2)) ; // referans şekil değil R-134a tablosu kullan
        const r134a = getTable("A12") || { 160: [-15.60, 0.000744, 0.1235, 31.09, 190.27, 221.36, 31.21, 209.90, 241.11], 1000: [39.37, 0.00087, 0.0203, 106.45, 143.75, 250.20, 107.32, 163.67, 270.99] };
        const rowP2 = interpRow(r134a, clamp(P2, 160, 1000));
        // P2 = 100..160 arası biraz daha düşük
        T2 = P2 < 160 ? -15.6 - (160 - P2) * 0.14 : rowP2[0];
        // h = u + Pv sabit; basınç düşüp buharlaşınca Pv büyür, u düşer (s.91 sezgisi)
        pv1 = 0.87;
        u1 = h - pv1;
        pv2 = clamp(0.87 + (1 - state.ratio) * 28, 0.87, 32);
        u2 = h - pv2;
      } else {
        T1 = 27.0; // 300 K
        T2 = 27.0;
        u1 = 214.07;
        pv1 = h - u1;
        u2 = u1;
        pv2 = pv1;
      }
      const dT = T2 - T1;

      // Üst Yarı: Kısılma Vanası Borusu
      const x0 = 60, x1 = 660, vx = 360, midY = 95, hh = 42;
      const grad = ctx.createLinearGradient(x0, 0, x1, 0);
      grad.addColorStop(0, isReal ? "rgba(255,107,97,0.22)" : "rgba(245,184,65,0.16)");
      grad.addColorStop(0.5, isReal ? "rgba(245,184,65,0.18)" : "rgba(245,184,65,0.16)");
      grad.addColorStop(1, isReal ? "rgba(92,184,242,0.24)" : "rgba(245,184,65,0.16)");
      ctx.fillStyle = grad;
      ctx.fillRect(x0, midY - hh, x1 - x0, hh * 2);

      // Dar boğaz vana plakaları
      ctx.fillStyle = "#3A424C";
      const gap = 8 + state.ratio * 10;
      ctx.fillRect(vx - 8, midY - hh, 16, hh - gap);
      ctx.fillRect(vx - 8, midY + gap, 16, hh - gap);
      ctx.strokeStyle = C.wall; ctx.lineWidth = 3;
      ctx.strokeRect(x0, midY - hh, x1 - x0, hh * 2);
      // Vana kolu
      ctx.strokeStyle = C.amber; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(vx, midY - hh); ctx.lineTo(vx, midY - hh - 20); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(vx - 14, midY - hh - 20); ctx.lineTo(vx + 14, midY - hh - 20); ctx.stroke();

      // Parçacıklar
      parts.forEach((p) => {
        p.u = (p.u + dt * (p.u > 0.48 && p.u < 0.56 ? 0.52 : 0.24)) % 1;
        const px = lerp(x0, x1, p.u);
        // Dar geçitte ortaya topla
        const squeeze = Math.abs(p.u - 0.5) < 0.08 ? lerp(0.25, 1, Math.abs(p.u - 0.5) / 0.08) : 1;
        const py = midY + p.lane * hh * 1.65 * squeeze;
        ctx.fillStyle = isReal ? (p.u < 0.5 ? C.red : C.blue) : C.amber;
        ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI * 2); ctx.fill();
      });

      drawLabel(ctx, `P₁ = ${P1} kPa · T₁ = ${fmt(T1, 1)}°C`, x0 + 6, 36, isReal ? C.red : C.amber, "left", 11);
      drawLabel(ctx, `P₂ = ${Math.round(P2)} kPa · T₂ = ${fmt(T2, 1)}°C`, x1 - 6, 36, isReal ? C.blue : C.amber, "right", 11);
      drawLabel(ctx, "KISILMA (Q=0, W=0 ⇒ h₂ = h₁)", vx, midY + hh + 18, C.green, "center", 10.5);

      // Alt Yarı: u + Pv = h sabit barı
      const bx = 60, bw = 600;
      roundRect(ctx, bx - 10, 174, bw + 20, 120, 9);
      ctx.fillStyle = "rgba(255,255,255,0.025)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();

      drawLabel(ctx, "h = u + Pv = SABİT (İç Enerji ve Akış İşi Takası)", bx, 194, C.text, "left", 10.5);

      const barW = bw * 0.78;
      // Durum 1 barı
      const u1w = (u1 / h) * barW;
      ctx.fillStyle = C.red; roundRect(ctx, bx, 218, u1w, 20, 3); ctx.fill();
      ctx.fillStyle = C.amber; roundRect(ctx, bx + u1w, 218, Math.max(4, barW - u1w), 20, 3); ctx.fill();
      drawLabel(ctx, `Giriş: u₁=${fmt(u1, 1)} + P₁v₁=${fmt(pv1, 2)} = ${fmt(h, 1)}`, bx, 212, C.muted, "left", 10);

      // Durum 2 barı
      const u2w = (u2 / h) * barW;
      ctx.fillStyle = isReal ? C.blue : C.red; roundRect(ctx, bx, 260, u2w, 20, 3); ctx.fill();
      ctx.fillStyle = C.amber; roundRect(ctx, bx + u2w, 260, Math.max(4, barW - u2w), 20, 3); ctx.fill();
      drawLabel(ctx, `Çıkış: u₂=${fmt(u2, 1)} + P₂v₂=${fmt(pv2, 2)} = ${fmt(h, 1)}`, bx, 254, C.muted, "left", 10);

      // Sabit h çizgisi
      ctx.strokeStyle = C.green; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx + barW, 210); ctx.lineTo(bx + barW, 286); ctx.stroke();
      drawLabel(ctx, `h₁ = h₂ = ${fmt(h, 1)}`, bx + barW + 10, 252, C.green, "left", 11);

      ui.setMetric("p12", `${P1} → ${Math.round(P2)} kPa`, "v-amber");
      ui.setMetric("h", `${fmt(h, 1)} kJ/kg`, "v-ok");
      ui.setMetric("t12", `${fmt(T1, 1)} → ${fmt(T2, 1)} °C`, "v-mavi");
      ui.setMetric("dt", `${dT >= 0 ? "+" : ""}${fmt(dT, 1)} °C`, dT < -1 ? "v-mavi" : "v-ok");

      if (isReal) {
        ui.commentEl.textContent = `Soğutucu akışkan dar yarıktan geçip basıncı düşerken (P₂/P₁=${fmt(state.ratio, 2)}), Pv akış işi büyür ve bu enerji iç enerjiden çekildiği için sıcaklık ${fmt(T1, 1)}°C → ${fmt(T2, 1)}°C'ye düşer!`;
      } else {
        ui.commentEl.textContent = `İdeal gazda h yalnızca sıcaklığa bağlıdır: h₂ = h₁ demek doğrudan T₂ = T₁ demektir! Bu yüzden ideal gaz vanadan geçerken hiç soğumaz (ΔT = 0).`;
      }
    });

    return ui.cleanup;
  }

  // =========================================================================
  // 11. "karisma-odasi" — K8 · Karışma Odası (T-Bağlantı Duş Simülatörü)
  // =========================================================================
  function mountKarismaOdasi(containerEl) {
    const state = { m1: 0.6, T1: 70, m2: 0.9, T2: 20 };

    const ui = createSimUI(containerEl, {
      id: "karisma-odasi",
      ad: "K8 · Karışma Odası (T-Bağlantı Duş Simülatörü)",
      ipucu: "Sıcak ve soğuk su debilerini / sıcaklıklarını değiştir; ṁ₁h₁ + ṁ₂h₂ = ṁ₃h₃ kütle ağırlıklı ortalamasını izle",
      kontroller: [
        { id: "m1", label: "Sıcak Debi ṁ₁ (kg/s)", min: 0.1, max: 2.0, step: 0.1, value: state.m1, format: (v) => `${fmt(v, 1)} kg/s`, onChange: (v) => { state.m1 = v; } },
        { id: "T1", label: "Sıcak Su T₁ (°C)", min: 50, max: 90, step: 2, value: state.T1, format: (v) => `${Math.round(v)} °C`, onChange: (v) => { state.T1 = v; } },
        { id: "m2", label: "Soğuk Debi ṁ₂ (kg/s)", min: 0.1, max: 2.0, step: 0.1, value: state.m2, format: (v) => `${fmt(v, 1)} kg/s`, onChange: (v) => { state.m2 = v; } },
        { id: "T2", label: "Soğuk Su T₂ (°C)", min: 10, max: 35, step: 1, value: state.T2, format: (v) => `${Math.round(v)} °C`, onChange: (v) => { state.T2 = v; } }
      ],
      metrikler: [
        { id: "m3", label: "Çıkış Debisi ṁ₃", cls: "v-amber" },
        { id: "t3", label: "Çıkış Sıcaklığı T₃", cls: "v-ok" },
        { id: "pay", label: "Sıcak Su Payı", cls: "v-led" },
        { id: "durum", label: "Duş Konforu", cls: "v-mavi" }
      ]
    });

    const pHot = Array.from({ length: 18 }, (_, i) => i / 18);
    const pCold = Array.from({ length: 18 }, (_, i) => i / 18);
    const pMix = Array.from({ length: 24 }, (_, i) => ({ u: i / 24, lane: ((i * 3) % 7) / 6 - 0.5 }));

    ui.startLoop((time, dt) => {
      const { ctx } = ui;
      clearCanvas(ctx);

      const m3 = state.m1 + state.m2;
      const T3 = safeDiv(state.m1 * state.T1 + state.m2 * state.T2, m3, state.T2);
      const hotFrac = safeDiv(state.m1, m3, 0.5);
      const tNorm = clamp((T3 - 15) / 65, 0, 1);
      const mixCol = tempColor(tNorm);

      // T-boru geometrisi
      const jx = 250, cy = 155, bw = 46;
      // Üst kol (sıcak)
      ctx.fillStyle = "rgba(255,107,97,0.18)";
      ctx.fillRect(jx - bw / 2, 24, bw, cy - 24);
      // Alt kol (soğuk)
      ctx.fillStyle = "rgba(92,184,242,0.18)";
      ctx.fillRect(jx - bw / 2, cy, bw, 286 - cy);
      // Sağ kol (karışım)
      ctx.fillStyle = mixCol.replace("rgb", "rgba").replace(")", ",0.22)");
      ctx.fillRect(jx - bw / 2, cy - bw / 2, 540 - jx, bw);

      // Duvar çizgileri
      ctx.strokeStyle = C.wall; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(jx - bw / 2, 24); ctx.lineTo(jx - bw / 2, 286);
      ctx.moveTo(jx + bw / 2, 24); ctx.lineTo(jx + bw / 2, cy - bw / 2); ctx.lineTo(540, cy - bw / 2);
      ctx.moveTo(jx + bw / 2, 286); ctx.lineTo(jx + bw / 2, cy + bw / 2); ctx.lineTo(540, cy + bw / 2);
      ctx.stroke();

      // Kesikli KH kutusu
      ctx.save();
      ctx.strokeStyle = C.amber; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]);
      roundRect(ctx, jx - 56, cy - 56, 112, 112, 10);
      ctx.stroke();
      ctx.restore();

      // Akan damlacıklar
      pHot.forEach((u, idx) => {
        pHot[idx] = (u + dt * (0.3 + state.m1 * 0.45)) % 1;
        const py = lerp(28, cy, pHot[idx]);
        const px = jx + Math.sin(idx * 2.1) * 12;
        ctx.fillStyle = C.red;
        ctx.beginPath(); ctx.arc(px, py, 2.8, 0, Math.PI * 2); ctx.fill();
      });
      pCold.forEach((u, idx) => {
        pCold[idx] = (u + dt * (0.3 + state.m2 * 0.45)) % 1;
        const py = lerp(282, cy, pCold[idx]);
        const px = jx + Math.cos(idx * 2.3) * 12;
        ctx.fillStyle = C.blue;
        ctx.beginPath(); ctx.arc(px, py, 2.8, 0, Math.PI * 2); ctx.fill();
      });
      pMix.forEach((p) => {
        p.u = (p.u + dt * (0.25 + m3 * 0.35)) % 1;
        const px = lerp(jx + 14, 534, p.u);
        const py = cy + p.lane * (bw * 0.65);
        ctx.fillStyle = mixCol;
        ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();
      });

      drawArrow(ctx, jx - 44, 62, jx - 44, 104, C.red, 2.5, 7);
      drawLabel(ctx, `ṁ₁=${fmt(state.m1, 1)} · ${Math.round(state.T1)}°C`, jx - 52, 76, C.red, "right", 10.5);
      drawArrow(ctx, jx - 44, 248, jx - 44, 206, C.blue, 2.5, 7);
      drawLabel(ctx, `ṁ₂=${fmt(state.m2, 1)} · ${Math.round(state.T2)}°C`, jx - 52, 238, C.blue, "right", 10.5);
      drawArrow(ctx, 450, cy - 36, 515, cy - 36, mixCol, 2.8, 8);
      drawLabel(ctx, `ṁ₃=${fmt(m3, 1)} kg/s · T₃=${fmt(T3, 1)}°C`, 420, cy - 46, mixCol, "center", 11);

      // Sağ Termometre & Konfor Bandı
      const tx = 580, tw = 114;
      roundRect(ctx, tx - 14, 24, tw + 24, 260, 9);
      ctx.fillStyle = "rgba(255,255,255,0.025)"; ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 1; ctx.stroke();

      drawLabel(ctx, "ÇIKIŞ T₃", tx + tw / 2 - 2, 44, C.text, "center", 11);
      // Konfor bandı (36..42°C)
      const barTop = 64, barBot = 248;
      const mapTY = (t) => lerp(barBot, barTop, clamp((t - 10) / 80, 0, 1));
      ctx.fillStyle = "rgba(255,255,255,0.07)";
      roundRect(ctx, tx + 24, barTop, 22, barBot - barTop, 11); ctx.fill();

      const cTop = mapTY(42), cBot = mapTY(36);
      ctx.fillStyle = "rgba(76,217,139,0.28)";
      ctx.fillRect(tx + 20, cTop, 30, cBot - cTop);
      drawLabel(ctx, "İdeal", tx + 56, (cTop + cBot) / 2 + 3, C.green, "left", 9.5);

      const curY = mapTY(T3);
      ctx.fillStyle = mixCol;
      roundRect(ctx, tx + 27, curY, 16, barBot - curY, 8); ctx.fill();
      drawLabel(ctx, `${fmt(T3, 1)}°C`, tx + tw / 2 - 2, 272, mixCol, "center", 12);

      const durum = T3 > 43 ? "Çok Sıcak!" : T3 < 35 ? "Soğuk" : "İdeal Duş";
      ui.setMetric("m3", `${fmt(m3, 1)} kg/s`, "v-amber");
      ui.setMetric("t3", `${fmt(T3, 1)} °C`, T3 >= 35 && T3 <= 43 ? "v-ok" : T3 > 43 ? "v-led" : "v-mavi");
      ui.setMetric("pay", `%${fmt(hotFrac * 100, 1)}`, "v-led");
      ui.setMetric("durum", durum, T3 >= 35 && T3 <= 43 ? "v-ok" : "v-amber");

      ui.commentEl.textContent = `Kütle korunumu ṁ₃ = ${fmt(state.m1, 1)} + ${fmt(state.m2, 1)} = ${fmt(m3, 1)} kg/s. Aynı akışkan (su) karıştığı için T₃ = ${fmt(T3, 1)}°C, sıcaklıkların debi ağırlıklı ortalamasıdır.`;
    });

    return ui.cleanup;
  }

  // =========================================================================
  // 12. "isi-degistirici" — K9 · Isı Değiştiricisi & Elektrikli Kanal
  // =========================================================================
  function mountIsiDegistirici(containerEl) {
    const state = {
      mode: "tum", // "tum" | "ic" | "kanal"
      mdot: 1.2,
      val: 140     // T_sıcak (60..180) veya kanalda We (0.6..3.0 kW ölçekli)
    };

    const ui = createSimUI(containerEl, {
      id: "isi-degistirici",
      ad: "K9 · Isı Değiştiricisi (KH Sınırı!) & Elektrikli Kanal",
      ipucu: "Kontrol hacmi (KH) sınırını değiştir; iç ısı transferinin neden sadece iç boruda Q̇≠0 olduğunu gör",
      senaryolar: [
        {
          ad: "① KH = Tüm Cihaz (Q̇=0)",
          aktif: true,
          onClick: () => {
            state.mdot = 1.2; state.val = 140;
            ui.setCtrlValue("mdot", 1.2);
            setMode("tum");
          }
        },
        {
          ad: "② KH = İç Boru (Q̇≠0)",
          onClick: () => {
            state.mdot = 1.2; state.val = 160;
            ui.setCtrlValue("mdot", 1.2);
            setMode("ic");
          }
        },
        {
          ad: "③ Saç Kurutucusu Kanalı",
          onClick: () => {
            state.mdot = 1.0; state.val = 120;
            ui.setCtrlValue("mdot", 1.0);
            setMode("kanal");
          }
        }
      ],
      modlar: [
        { id: "tum", label: "1. KH = Tüm Cihaz (Q̇ = 0)", aktif: true, onClick: () => setMode("tum") },
        { id: "ic", label: "2. KH = Yalnız İç Boru (Q̇ ≠ 0)", aktif: false, onClick: () => setMode("ic") },
        { id: "kanal", label: "3. Elektrikli Kanal (Saç Kurutucusu)", aktif: false, onClick: () => setMode("kanal") }
      ],
      kontroller: [
        {
          id: "mdot",
          label: "Sıcak / Hava Debisi ṁ (kg/s)",
          min: 0.2,
          max: 3.0,
          step: 0.1,
          value: state.mdot,
          format: (v) => `${fmt(v, 1)} kg/s`,
          onChange: (v) => { state.mdot = v; }
        },
        {
          id: "val",
          label: "Sıcak Giriş T₁ / Isıtma Şiddeti",
          min: 60,
          max: 180,
          step: 5,
          value: state.val,
          format: (v) => state.mode === "kanal" ? `${fmt((v - 40) * 0.04, 2)} kW` : `${Math.round(v)} °C`,
          onChange: (v) => { state.val = v; }
        }
      ],
      metrikler: [
        { id: "qtr", label: "Aktarılan Q̇ / Ẇ_e", cls: "v-amber" },
        { id: "khq", label: "KH Sınırı Q̇", cls: "v-led" },
        { id: "t2", label: "Çıkış Sıcaklığı", cls: "v-mavi" },
        { id: "denk", label: "Enerji Dengesi", cls: "v-ok" }
      ]
    });

    function setMode(m) {
      state.mode = m;
      ui.setActiveMod(["tum", "ic", "kanal"], m);
      ui.setCtrlValue("val", state.val);
    }

    const pInner = Array.from({ length: 24 }, (_, i) => i / 24);
    const pOuter = Array.from({ length: 24 }, (_, i) => i / 24);

    ui.startLoop((time, dt) => {
      const { ctx } = ui;
      clearCanvas(ctx);

      if (state.mode === "kanal") {
        // Mod 3: Elektrikli Kanal (Saç kurutucusu)
        const We = (state.val - 40) * 0.04; // kW
        const T1 = 22; // °C
        const cpAir = 1.005;
        const mAir = state.mdot * 0.05; // saç kurutucusu ölçeği kg/s
        const T2 = T1 + safeDiv(We, mAir * cpAir, 0);

        const kx = 90, ky = 90, kw = 540, kh = 110;
        const grad = ctx.createLinearGradient(kx, 0, kx + kw, 0);
        grad.addColorStop(0, "rgba(92,184,242,0.18)");
        grad.addColorStop(0.5, "rgba(245,184,65,0.16)");
        grad.addColorStop(1, "rgba(255,107,97,0.28)");
        ctx.fillStyle = grad;
        ctx.fillRect(kx, ky, kw, kh);
        ctx.strokeStyle = C.wall; ctx.lineWidth = 3;
        ctx.strokeRect(kx, ky, kw, kh);

        // Kızgın rezistans telleri
        const glow = clamp(We / 5.6, 0.2, 1);
        ctx.strokeStyle = lerpColor([160, 80, 60], RGB_RED, glow);
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        for (let z = 0; z < 11; z++) {
          const zx = 250 + z * 18;
          const zy = ky + (z % 2 ? 22 : kh - 22);
          if (z === 0) ctx.moveTo(zx, ky + kh / 2);
          else ctx.lineTo(zx, zy);
        }
        ctx.stroke();

        // KH sınırı
        ctx.save();
        ctx.strokeStyle = C.led; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
        roundRect(ctx, kx - 12, ky - 14, kw + 24, kh + 28, 10); ctx.stroke();
        ctx.restore();

        // Hava parçacıkları
        pInner.forEach((u, idx) => {
          pInner[idx] = (u + dt * (0.25 + state.mdot * 0.2)) % 1;
          const px = lerp(kx - 20, kx + kw + 20, pInner[idx]);
          const py = ky + 18 + ((idx * 19) % (kh - 36));
          ctx.fillStyle = lerpColor(RGB_BLUE, RGB_RED, pInner[idx]);
          ctx.beginPath(); ctx.arc(px, py, 2.8, 0, Math.PI * 2); ctx.fill();
        });

        drawArrow(ctx, 340, ky - 44, 340, ky - 4, C.amber, 2.8, 7);
        drawLabel(ctx, `Ẇ_e = ${fmt(We, 2)} kW (Elektrik İşi)`, 340, ky - 52, C.amber, "center", 11);
        drawLabel(ctx, `Hava Giriş: ${T1}°C`, kx + 10, ky + kh + 24, C.blue, "left", 11);
        drawLabel(ctx, `Sıcak Çıkış: ${fmt(T2, 1)}°C`, kx + kw - 10, ky + kh + 24, C.red, "right", 11);
        drawLabel(ctx, "Ẇ_e = ṁ·c_p·(T₂ - T₁)", 360, 278, C.green, "center", 12);

        ui.setMetric("qtr", `${fmt(We, 2)} kW`, "v-amber");
        ui.setMetric("khq", "≈ 0 kW (Yalıtımlı)", "v-ok");
        ui.setMetric("t2", `${fmt(T2, 1)} °C`, "v-led");
        ui.setMetric("denk", "Ẇ_e = ṁ·Δh", "v-ok");

        ui.commentEl.textContent = `Elektrikli kanalda ısı transferi değil, sınırı kesen elektrik işi Ẇ_e = ${fmt(We, 2)} kW vardır; hava ${fmt(T2, 1)}°C'ye ısınır.`;
        return;
      }

      // Mod 1 & 2: Eşmerkezli Çift Borulu Isı Değiştiricisi
      const cp = 4.18;
      const T1_hot = state.val;
      const T2_hot = T1_hot - clamp(35 / Math.sqrt(state.mdot), 10, 65);
      const Q_transfer = state.mdot * cp * (T1_hot - T2_hot); // kW

      const ex0 = 85, ex1 = 635, cy = 148;
      const outH = 88, inH = 34;

      // Dış ceket (Soğuk su, sağdan sola ters akış)
      ctx.fillStyle = "rgba(92,184,242,0.14)";
      ctx.fillRect(ex0, cy - outH, ex1 - ex0, outH * 2);
      ctx.strokeStyle = C.wall; ctx.lineWidth = 3;
      ctx.strokeRect(ex0, cy - outH, ex1 - ex0, outH * 2);

      // İç boru (Sıcak su, soldan sağa)
      ctx.fillStyle = "rgba(255,107,97,0.22)";
      ctx.fillRect(ex0 - 20, cy - inH, ex1 - ex0 + 40, inH * 2);
      ctx.strokeStyle = C.amber; ctx.lineWidth = 2;
      ctx.strokeRect(ex0 - 20, cy - inH, ex1 - ex0 + 40, inH * 2);

      // Parçacıklar
      pInner.forEach((u, idx) => {
        pInner[idx] = (u + dt * (0.2 + state.mdot * 0.16)) % 1;
        const px = lerp(ex0 - 10, ex1 + 10, pInner[idx]);
        const py = cy + ((idx % 5) - 2) * 10;
        ctx.fillStyle = lerpColor(RGB_RED, RGB_AMBER, pInner[idx]);
        ctx.beginPath(); ctx.arc(px, py, 2.6, 0, Math.PI * 2); ctx.fill();
      });
      pOuter.forEach((u, idx) => {
        pOuter[idx] = (u + dt * 0.25) % 1;
        const px = lerp(ex1 - 10, ex0 + 10, pOuter[idx]);
        const topLane = idx % 2 === 0;
        const py = topLane ? cy - inH - 26 + (idx % 3) * 8 : cy + inH + 26 - (idx % 3) * 8;
        ctx.fillStyle = lerpColor(RGB_BLUE, RGB_AMBER, pOuter[idx] * 0.5);
        ctx.beginPath(); ctx.arc(px, py, 2.4, 0, Math.PI * 2); ctx.fill();
      });

      // Duvar boyunca ısı transfer okları
      for (let k = 0; k < 4; k++) {
        const ax = 180 + k * 120;
        drawWavyHeat(ctx, ax, cy - inH + 4, ax, cy - inH - 36, time, C.amber, k === 1 ? "Q̇_iç" : "", 1);
        drawWavyHeat(ctx, ax, cy + inH - 4, ax, cy + inH + 36, time, C.amber, "", 1);
      }

      // Kontrol Hacmi Kesikli LED Çerçevesi (Moda göre!)
      ctx.save();
      ctx.strokeStyle = C.led;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([7, 4]);
      if (state.mode === "tum") {
        roundRect(ctx, ex0 - 12, cy - outH - 12, ex1 - ex0 + 24, outH * 2 + 24, 12);
        ctx.stroke();
        drawLabel(ctx, "KH = TÜM CİHAZ (Dış yalıtımlı ⇒ Q̇_çevre = 0)", 360, 32, C.green, "center", 11);
      } else {
        roundRect(ctx, ex0 - 24, cy - inH - 8, ex1 - ex0 + 48, inH * 2 + 16, 8);
        ctx.stroke();
        drawLabel(ctx, "KH = YALNIZ İÇ BORU (Sınırı kesen Q̇ ≠ 0!)", 360, 32, C.red, "center", 11);
      }
      ctx.restore();

      drawLabel(ctx, `Sıcak: ${Math.round(T1_hot)}°C → ${fmt(T2_hot, 1)}°C`, ex0, 272, C.red, "left", 10.5);
      drawLabel(ctx, `Aktarılan Isı: Q̇ = ${fmt(Q_transfer, 1)} kW`, ex1, 272, C.amber, "right", 10.5);

      ui.setMetric("qtr", `${fmt(Q_transfer, 1)} kW`, "v-amber");
      ui.setMetric("khq", state.mode === "tum" ? "0 kW (İçte kalır)" : `-${fmt(Q_transfer, 1)} kW`, state.mode === "tum" ? "v-ok" : "v-led");
      ui.setMetric("t2", `${fmt(T2_hot, 1)} °C`, "v-mavi");
      ui.setMetric("denk", state.mode === "tum" ? "ṁ_A·Δh_A + ṁ_B·Δh_B = 0" : "-Q̇_ç = ṁ_A·(h_2 - h_1)", "v-ok");

      if (state.mode === "tum") {
        ui.commentEl.textContent = `KH tüm cihazı sardığında sıcak ve soğuk akışkan arasındaki ${fmt(Q_transfer, 1)} kW'lık ısı geçişi içeride kalır; dış sınırda Q̇ = 0 alınır!`;
      } else {
        ui.commentEl.textContent = `KH'yi yalnızca iç boru seçtiğiniz için dışa aktarılan ${fmt(Q_transfer, 1)} kW sınırı keser ve Q̇_çıkış ≠ 0 olarak denkleme girer!`;
      }
    });

    return ui.cleanup;
  }

  // =========================================================================
  // 13. "tank-dolum" — K10 · Zamana Değişen Tank Dolumu
  // =========================================================================
  function mountTankDolum(containerEl) {
    const state = {
      running: false,
      closedMode: false,
      That: 350, // °C
      Qc: 120,   // kJ
      prog: 0    // 0..1 dolum ilerlemesi
    };

    const ui = createSimUI(containerEl, {
      id: "tank-dolum",
      ad: "K10 · Zamana Değişen Tank Dolumu (dE_KH/dt ≠ 0)",
      ipucu: "Vanayı aç ve tank dolarken kütle, sıcaklık ile giren m_g·h_g enerjisinin tanka nasıl biriktiğini izle",
      senaryolar: [
        {
          ad: "① Hızlı Dolum Başlat",
          onClick: () => {
            state.closedMode = false; state.prog = 0; state.running = true;
            state.That = 380; state.Qc = 80;
            ui.setCtrlValue("That", 380); ui.setCtrlValue("Qc", 80);
            ui.modButtons.closed.classList.remove("aktif");
            ui.modButtons.run.textContent = "Duraklat";
            ui.modButtons.run.classList.add("aktif");
          }
        },
        {
          ad: "② Yalıtımlı Hat (Q_ç=0)",
          onClick: () => {
            state.closedMode = false; state.prog = 0.2; state.running = true;
            state.That = 430; state.Qc = 0;
            ui.setCtrlValue("That", 430); ui.setCtrlValue("Qc", 0);
            ui.modButtons.closed.classList.remove("aktif");
            ui.modButtons.run.textContent = "Duraklat";
            ui.modButtons.run.classList.add("aktif");
          }
        },
        {
          ad: "③ Vana Kapalı (Kapalı Sistem)",
          onClick: () => {
            state.closedMode = true; state.running = false; state.Qc = 200;
            ui.setCtrlValue("Qc", 200);
            ui.modButtons.closed.classList.add("aktif");
            ui.modButtons.run.textContent = "Vanayı Aç";
            ui.modButtons.run.classList.remove("aktif");
          }
        }
      ],
      modlar: [
        {
          id: "run",
          label: "Vanayı Aç",
          aktif: false,
          onClick: () => {
            if (state.closedMode) return;
            state.running = !state.running;
            ui.modButtons.run.textContent = state.running ? "Duraklat" : "Vanayı Aç";
            ui.modButtons.run.classList.toggle("aktif", state.running);
          }
        },
        {
          id: "reset",
          label: "Sıfırla",
          aktif: false,
          onClick: () => {
            state.running = false;
            state.prog = 0;
            ui.modButtons.run.textContent = "Vanayı Aç";
            ui.modButtons.run.classList.remove("aktif");
          }
        },
        {
          id: "closed",
          label: "Vanayı Kapat (Kapalı Sisteme İndirge)",
          aktif: false,
          onClick: () => {
            state.closedMode = !state.closedMode;
            if (state.closedMode) {
              state.running = false;
              ui.modButtons.run.textContent = "Vanayı Aç";
              ui.modButtons.run.classList.remove("aktif");
            }
            ui.modButtons.closed.classList.toggle("aktif", state.closedMode);
          }
        }
      ],
      kontroller: [
        {
          id: "That",
          label: "Besleme Hattı T_hat (°C)",
          min: 200,
          max: 450,
          step: 10,
          value: state.That,
          format: (v) => `${Math.round(v)} °C`,
          onChange: (v) => { state.That = v; }
        },
        {
          id: "Qc",
          label: "Çevreye Isı Kaybı Q_ç (kJ)",
          min: 0,
          max: 500,
          step: 20,
          value: state.Qc,
          format: (v) => `${Math.round(v)} kJ`,
          onChange: (v) => { state.Qc = v; }
        }
      ],
      metrikler: [
        { id: "m", label: "Tank Kütlesi m(t)", cls: "v-mavi" },
        { id: "t", label: "Tank Sıcaklığı T(t)", cls: "v-led" },
        { id: "mghg", label: "Giren m_g·h_g", cls: "v-amber" },
        { id: "du", label: "ΔU = m₂u₂ - m₁u₁", cls: "v-ok" }
      ]
    });

    const parts = Array.from({ length: 40 }, (_, i) => ({
      x: (i * 19) % 100 / 100,
      y: (i * 37) % 100 / 100,
      vx: ((i % 5) - 2) * 0.25,
      vy: (((i * 3) % 5) - 2) * 0.25
    }));

    ui.startLoop((time, dt) => {
      const { ctx } = ui;
      clearCanvas(ctx);

      if (state.running && !state.closedMode) {
        state.prog = clamp(state.prog + dt * 0.16, 0, 1);
        if (state.prog >= 1) {
          state.running = false;
          ui.modButtons.run.textContent = "Dolum Tamam";
          ui.modButtons.run.classList.remove("aktif");
        }
      }

      // Fizik hesabı (Hava/Buhar benzeri net enerji bilançosu)
      const m1 = 0.50; // kg başlangıç
      const T1 = 150;  // °C
      const cv = 0.75; // temsili kJ/kg·K (veya buhar ölçekli u1=1800)
      const u1 = 1800; // kJ/kg
      const hHat = 2650 + 2.1 * (state.That - 150); // kJ/kg (hat entalpisi u + Pv içerir!)

      const mg = state.closedMode ? 0 : state.prog * 2.50; // giren kütle 0..2.5 kg
      const m2 = m1 + mg;
      const QcCur = state.closedMode ? state.Qc : state.prog * state.Qc;

      // Enerji dengesi: m2*u2 - m1*u1 = mg*h_g - Qc
      const E_in = mg * hHat;
      const dU_tank = E_in - QcCur;
      const u2 = safeDiv(m1 * u1 + dU_tank, m2, u1);
      // T hesabı: u2 - u1 farkından sıcaklık değişimi
      const T2 = clamp(T1 + (u2 - u1) * 0.24, 30, 580);
      const P2 = clamp(100 * (m2 / m1) * ((T2 + 273.15) / (T1 + 273.15)), 50, 2200);

      // Sol Yarı: Besleme Hattı + Vana + Sabit Hacimli Tank
      // Besleme borusu
      ctx.fillStyle = "rgba(255,107,97,0.18)";
      ctx.fillRect(42, 34, 152, 26);
      ctx.strokeStyle = C.wall; ctx.lineWidth = 2.5;
      ctx.strokeRect(42, 34, 152, 26);
      drawLabel(ctx, `HAT: T=${Math.round(state.That)}°C, h_g=${fmt(hHat, 0)}`, 112, 24, C.red, "center", 10);

      // Dikey giriş boynu
      ctx.fillStyle = state.running ? "rgba(255,107,97,0.22)" : "rgba(255,255,255,0.04)";
      ctx.fillRect(172, 60, 22, 46);
      ctx.strokeRect(172, 60, 22, 46);

      // Vana
      ctx.fillStyle = state.closedMode ? C.muted : state.running ? C.green : C.led;
      ctx.fillRect(166, 78, 34, 8);
      drawLabel(ctx, state.closedMode ? "MÜHÜRLÜ" : state.running ? "DOLUYOR" : "VANA", 214, 86, state.running ? C.green : C.amber, "left", 9.5);

      // Sabit Hacimli Tank
      const tx = 86, ty = 106, tw = 194, th = 160;
      roundRect(ctx, tx, ty, tw, th, 12);
      ctx.fillStyle = "rgba(255,107,97,0.08)";
      ctx.fill();
      ctx.strokeStyle = C.wall; ctx.lineWidth = 3; ctx.stroke();

      // Molekül sayısı kütleye orantılı
      const visCount = Math.round(clamp(8 + m2 * 10, 8, parts.length));
      const spd = 0.5 + clamp((T2 - 80) / 350, 0.1, 1.8);
      for (let i = 0; i < visCount; i++) {
        const p = parts[i];
        p.x = (p.x + p.vx * dt * spd + 1) % 1;
        p.y = (p.y + p.vy * dt * spd + 1) % 1;
        ctx.fillStyle = tempColor((T2 - 100) / 400);
        ctx.beginPath();
        ctx.arc(tx + 12 + p.x * (tw - 24), ty + 12 + p.y * (th - 24), 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      if (QcCur > 5) {
        drawWavyHeat(ctx, tx + tw / 2, ty + th + 2, tx + tw / 2, ty + th + 36, time, C.blue, `Q_ç=${fmt(QcCur, 0)} kJ`, 3);
      }

      // Orta: Canlı İbreler m(t), P(t), T(t)
      drawGauge(ctx, 348, 80, 34, m2 / 3.2, "KÜTLE m", `${fmt(m2, 2)} kg`, C.blue);
      drawGauge(ctx, 348, 174, 34, P2 / 1600, "BASINÇ P", `${fmt(P2, 0)} kPa`, C.amber);
      drawGauge(ctx, 348, 262, 34, T2 / 550, "SICAKLIK T", `${fmt(T2, 0)} °C`, C.red);

      // Sağ Panel: Enerji Bilançosu
      const rx = 420, rw = 276;
      roundRect(ctx, rx - 12, 22, rw + 24, 264, 9);
      ctx.fillStyle = "rgba(255,255,255,0.025)"; ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 1; ctx.stroke();

      drawLabel(ctx, state.closedMode ? "KAPALI SİSTEME İNDİRGENMİŞ DENKLEM" : "ZAMANA DEĞİŞEN KH DENGESİ", rx, 44, C.text, "left", 10.5);
      drawLabel(ctx, state.closedMode ? "m_g=0 ⇒ -Q_ç = m·(u₂ - u₁)" : "m_g·h_g - Q_ç = m₂u₂ - m₁u₁", rx, 64, C.green, "left", 11);

      const scaleE = 9500;
      drawBar(ctx, rx, 102, rw, 20, E_in / scaleE, C.amber, "Giren Akış Enerjisi (m_g·h_g)", `+${fmt(E_in, 0)} kJ`);
      drawBar(ctx, rx, 148, rw, 20, QcCur / 1000, C.blue, "Çıkan Isı Kaybı Q_ç [1000 kJ ölçek]", `-${fmt(QcCur, 0)} kJ`);
      drawBar(ctx, rx, 194, rw, 20, Math.abs(dU_tank) / scaleE, dU_tank >= 0 ? C.red : C.blue, "Tank İç Enerji Değişimi (m₂u₂-m₁u₁)", `${dU_tank >= 0 ? "+" : ""}${fmt(dU_tank, 0)} kJ`);
      drawBar(ctx, rx, 240, rw, 20, (m2 * u2) / 11000, C.green, "Tanktaki Toplam Enerji m₂u₂", `${fmt(m2 * u2, 0)} kJ`);

      ui.setMetric("m", `${fmt(m2, 2)} kg`, "v-mavi");
      ui.setMetric("t", `${fmt(T2, 1)} °C`, "v-led");
      ui.setMetric("mghg", `${fmt(E_in, 0)} kJ`, "v-amber");
      ui.setMetric("du", `${dU_tank >= 0 ? "+" : ""}${fmt(dU_tank, 0)} kJ`, "v-ok");

      if (state.closedMode) {
        ui.commentEl.textContent = `Vana kapalı: m_g = 0 olduğu için m₂ = m₁ = 0.50 kg sabit kalır ve zamana değişen açık sistem denklemi doğrudan kapalı sistem I. Yasası'na (-Q_ç = m·Δu) indirgenir!`;
      } else if (state.prog === 0) {
        ui.commentEl.textContent = `"Vanayı Aç" düğmesine bas! Hattan tanka giren gaz yalnız kendi iç enerjisini (u_g) değil, itilme işini de (P_g·v_g) taşıdığı için m_g·h_g ile girer ve tankın sıcaklığını hat sıcaklığının bile üstüne çıkarabilir.`;
      } else {
        ui.commentEl.textContent = `Dolum %${fmt(state.prog * 100, 0)}: Hattan giren ${fmt(E_in, 0)} kJ (m_g·h_g) enerjinin ${fmt(QcCur, 0)} kJ'si dışarı kaçtı, kalanı tankta m₂u₂ olarak birikti (T = ${fmt(T2, 1)}°C).`;
      }
    });

    return ui.cleanup;
  }

  // =========================================================================
  // 14. "cevrim-vakum" — K1 · Çevrim (ΔU=0) & Vakumda Genişleme (W=0)
  // =========================================================================
  function mountCevrimVakum(containerEl) {
    const state = {
      Qnet: 80,   // kJ
      Pgaz: 600,  // kPa
      burst: false,
      burstProg: 0,
      phase: 0
    };

    const ui = createSimUI(containerEl, {
      id: "cevrim-vakum",
      ad: "K1 · Çevrim (ΔU = 0) & Vakumda Serbest Genişleme (W = 0)",
      ipucu: "Solda kapalı çevrimde ΔU=0 iken W_net=Q_net oluşunu, sağda ise zarı patlatıp P_karşı=0 olduğu için W_s=0 kalışını izle",
      senaryolar: [
        {
          ad: "① Çevrimi İzle (ΔU=0)",
          aktif: true,
          onClick: () => {
            state.Qnet = 80; state.Pgaz = 600; state.burst = false; state.burstProg = 0;
            ui.setCtrlValue("Qnet", 80); ui.setCtrlValue("Pgaz", 600);
            ui.modButtons.patlat.textContent = "Zarı Patlat (Vakuma Genişlet)";
            ui.modButtons.patlat.classList.remove("aktif");
          }
        },
        {
          ad: "② Zarı Patlat (W=0!)",
          onClick: () => {
            state.burst = true;
            ui.modButtons.patlat.textContent = "Sıfırla (Zarı Kapat)";
            ui.modButtons.patlat.classList.add("aktif");
          }
        },
        {
          ad: "③ Yüksek Basınçlı Gaz",
          onClick: () => {
            state.Qnet = 135; state.Pgaz = 1100; state.burst = true; state.burstProg = 0;
            ui.setCtrlValue("Qnet", 135); ui.setCtrlValue("Pgaz", 1100);
            ui.modButtons.patlat.textContent = "Sıfırla (Zarı Kapat)";
            ui.modButtons.patlat.classList.add("aktif");
          }
        }
      ],
      modlar: [
        {
          id: "patlat",
          label: "Zarı Patlat (Vakuma Genişlet)",
          aktif: false,
          onClick: () => {
            state.burst = !state.burst;
            if (!state.burst) state.burstProg = 0;
            ui.modButtons.patlat.textContent = state.burst ? "Sıfırla (Zarı Kapat)" : "Zarı Patlat (Vakuma Genişlet)";
            ui.modButtons.patlat.classList.toggle("aktif", state.burst);
          }
        }
      ],
      kontroller: [
        {
          id: "Qnet",
          label: "Çevrim Net Isısı Q_net (kJ)",
          min: 20,
          max: 150,
          step: 5,
          value: state.Qnet,
          format: (v) => `${Math.round(v)} kJ`,
          onChange: (v) => { state.Qnet = v; }
        },
        {
          id: "Pgaz",
          label: "Sol Oda Basıncı P_gaz (kPa)",
          min: 200,
          max: 1200,
          step: 50,
          value: state.Pgaz,
          format: (v) => `${Math.round(v)} kPa`,
          onChange: (v) => { state.Pgaz = v; }
        }
      ],
      metrikler: [
        { id: "duc", label: "Çevrim ΔU", cls: "v-ok" },
        { id: "wnet", label: "Çevrim W_net = Q_net", cls: "v-amber" },
        { id: "wvak", label: "Vakum İşi W_s", cls: "v-mavi" },
        { id: "durum", label: "Vakum Odası", cls: "v-led" }
      ]
    });

    const parts = Array.from({ length: 30 }, (_, i) => ({
      x: ((i * 23) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      vx: ((i % 7) - 3) * 0.22,
      vy: (((i * 3) % 7) - 3) * 0.22,
      goRight: i % 2 === 1
    }));

    ui.startLoop((time, dt) => {
      const { ctx } = ui;
      clearCanvas(ctx);

      state.phase = (state.phase + dt * 0.28) % 1;
      if (state.burst) {
        state.burstProg = clamp(state.burstProg + dt * 1.4, 0, 1);
      }

      // ── SOL YARI: Canlı P-V Çevrimi (1→2→3→1) ──
      const gx0 = 54, gx1 = 330, gy0 = 36, gy1 = 248;
      roundRect(ctx, 20, 18, 328, 274, 9);
      ctx.fillStyle = "rgba(255,255,255,0.02)"; ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 1; ctx.stroke();

      drawLabel(ctx, "KAPALI ÇEVRİM (1 → 2 → 3 → 1)", 184, 34, C.text, "center", 11);
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(gx0, gy0 + 10); ctx.lineTo(gx0, gy1); ctx.lineTo(gx1, gy1); ctx.stroke();
      drawLabel(ctx, "P", gx0 - 10, gy0 + 18, C.muted, "right", 10);
      drawLabel(ctx, "V", gx1, gy1 + 14, C.muted, "right", 10);

      const scale = 0.4 + (state.Qnet / 150) * 0.6;
      const p1 = { x: gx0 + 38, y: gy0 + 42 };
      const p2 = { x: gx0 + 38 + 180 * scale, y: gy0 + 42 + 62 * scale };
      const p3 = { x: p2.x, y: gy1 - 30 };

      // İç alan (W_net = Q_net)
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.quadraticCurveTo((p1.x + p2.x) / 2, p1.y + 12, p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.quadraticCurveTo(p1.x + 26, p3.y - 16, p1.x, p1.y);
      ctx.closePath();
      ctx.fillStyle = "rgba(245,184,65,0.18)";
      ctx.fill();
      ctx.strokeStyle = C.amber; ctx.lineWidth = 2.2; ctx.stroke();

      // Köşe noktaları
      [
        { pt: p1, t: "1" },
        { pt: p2, t: "2" },
        { pt: p3, t: "3" }
      ].forEach((n) => {
        ctx.fillStyle = C.text;
        ctx.beginPath(); ctx.arc(n.pt.x, n.pt.y, 4, 0, Math.PI * 2); ctx.fill();
        drawLabel(ctx, n.t, n.pt.x - 10, n.pt.y - 6, C.amber, "center", 10.5);
      });

      // Çevrim üstünde tur atan parlak nokta
      let cx, cy;
      if (state.phase < 0.36) {
        const u = state.phase / 0.36;
        const qx = (p1.x + p2.x) / 2, qy = p1.y + 12;
        cx = (1 - u) * (1 - u) * p1.x + 2 * (1 - u) * u * qx + u * u * p2.x;
        cy = (1 - u) * (1 - u) * p1.y + 2 * (1 - u) * u * qy + u * u * p2.y;
      } else if (state.phase < 0.62) {
        const u = (state.phase - 0.36) / 0.26;
        cx = lerp(p2.x, p3.x, u);
        cy = lerp(p2.y, p3.y, u);
      } else {
        const u = (state.phase - 0.62) / 0.38;
        const qx = p1.x + 26, qy = p3.y - 16;
        cx = (1 - u) * (1 - u) * p3.x + 2 * (1 - u) * u * qx + u * u * p1.x;
        cy = (1 - u) * (1 - u) * p3.y + 2 * (1 - u) * u * qy + u * u * p1.y;
      }
      ctx.fillStyle = C.led;
      ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#FFF"; ctx.lineWidth = 1.5; ctx.stroke();

      drawLabel(ctx, `W_net = Q_net = ${Math.round(state.Qnet)} kJ`, (p1.x + p2.x) / 2 + 12, (p1.y + p3.y) / 2 + 10, C.amber, "center", 10.5);
      drawLabel(ctx, "Başlangıç = Bitiş ⇒ ΔU_çevrim = 0!", 184, 276, C.green, "center", 11);

      // ── SAĞ YARI: İki Bölmeli Vakum Kabı ──
      const bx = 374, by = 52, bw = 320, bh = 166;
      roundRect(ctx, 362, 18, 342, 274, 9);
      ctx.fillStyle = "rgba(255,255,255,0.02)"; ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 1; ctx.stroke();
      drawLabel(ctx, "YALITIMLI KAPTA VAKUMA GENİŞLEME", 533, 34, C.text, "center", 11);

      // Yalıtımlı dış çerçeve
      ctx.save();
      ctx.strokeStyle = C.dim; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]);
      roundRect(ctx, bx - 6, by - 6, bw + 12, bh + 12, 8); ctx.stroke();
      ctx.restore();

      roundRect(ctx, bx, by, bw, bh, 6);
      ctx.fillStyle = "rgba(255,255,255,0.03)"; ctx.fill();
      ctx.strokeStyle = C.wall; ctx.lineWidth = 2.5; ctx.stroke();

      const midX = bx + bw / 2;
      // Zar (patlamışsa ortası açılır)
      ctx.strokeStyle = state.burst ? C.green : C.led;
      ctx.lineWidth = 2.5;
      if (!state.burst) {
        ctx.beginPath(); ctx.moveTo(midX, by); ctx.lineTo(midX, by + bh); ctx.stroke();
        drawLabel(ctx, "ZAR", midX, by + bh / 2, C.led, "center", 10);
      } else {
        ctx.beginPath();
        ctx.moveTo(midX, by); ctx.lineTo(midX, by + 28);
        ctx.moveTo(midX, by + bh - 28); ctx.lineTo(midX, by + bh);
        ctx.stroke();
      }

      drawLabel(ctx, `GAZ (${Math.round(state.Pgaz)} kPa)`, bx + bw * 0.25, by - 10, C.red, "center", 10);
      drawLabel(ctx, state.burst ? "GENİŞLEDİ" : "VAKUM (P=0)", bx + bw * 0.75, by - 10, state.burst ? C.amber : C.muted, "center", 10);

      // Moleküller
      const spd = 0.6 + (state.Pgaz / 1200) * 1.4;
      parts.forEach((p) => {
        p.x = (p.x + p.vx * dt * spd + 1) % 1;
        p.y = (p.y + p.vy * dt * spd + 1) % 1;
        const maxRight = state.burst && p.goRight ? lerp(0.46, 0.96, state.burstProg) : 0.46;
        const minLeft = state.burst && p.goRight && state.burstProg > 0.3 ? 0.52 : 0.03;
        const px = bx + lerp(minLeft, maxRight, p.x) * bw;
        const py = by + 10 + p.y * (bh - 20);
        ctx.fillStyle = state.burst ? C.amber : C.red;
        ctx.beginPath(); ctx.arc(px, py, 2.7, 0, Math.PI * 2); ctx.fill();
      });

      // Alt ibre: W_s = 0 çakılı!
      drawGauge(ctx, 434, 252, 26, 0, "W_s (VAKUM)", "0 kJ", C.blue);
      drawLabel(ctx, "P_karşı = 0 ⇒ W_s = 0!", 585, 250, C.green, "center", 11);
      drawLabel(ctx, "Q = 0, W = 0 ⇒ ΔU = 0", 585, 270, C.amber, "center", 10.5);

      ui.setMetric("duc", "0 kJ (Hal Özelliği)", "v-ok");
      ui.setMetric("wnet", `${Math.round(state.Qnet)} kJ`, "v-amber");
      ui.setMetric("wvak", "0 kJ (P_karşı = 0)", "v-mavi");
      ui.setMetric("durum", state.burst ? "Zar Patladı · ΔU=0" : "Zar Kapalı", state.burst ? "v-led" : "v-ok");

      if (state.burst) {
        ui.commentEl.textContent = `Zar patlayınca ${Math.round(state.Pgaz)} kPa basınçlı gaz vakuma doldu ama itecek bir karşı basınç (P_karşı=0) olmadığı için yapılan iş W_s = 0'da çakılı kaldı!`;
      } else {
        ui.commentEl.textContent = `Çevrimde sistem başladığı noktaya döndüğü için iç enerji değişimi sıfırdır (ΔU = 0 ⇒ W_net = Q_net = ${Math.round(state.Qnet)} kJ). Sağdaki zarı patlatıp vakum tuzağını gör!`;
      }
    });

    return ui.cleanup;
  }

  // =========================================================================
  // 15. "akis-isi-paket" — K5 · Akış İşi (Pv) & Neden h = u + Pv Kullanırız?
  // =========================================================================
  function mountAkisIsiPaket(containerEl) {
    const state = {
      P: 400,    // kPa
      v: 0.50,   // m³/kg
      pushing: false,
      prog: 0
    };

    const ui = createSimUI(containerEl, {
      id: "akis-isi-paket",
      ad: "K5 · Akış İşi (Pv) & Açık Sistemde Neden u Yerine h Kullanırız?",
      ipucu: "Hayali pistonun akışkan paketini kontrol hacmine nasıl ittiğini ve u + Pv'nin h bloğuna birleşmesini izle",
      senaryolar: [
        {
          ad: "① Paketi İçeri İt",
          aktif: true,
          onClick: () => {
            state.P = 400; state.v = 0.50; state.prog = 0; state.pushing = true;
            ui.setCtrlValue("P", 400); ui.setCtrlValue("v", 0.50);
            ui.modButtons.it.textContent = "Duraklat";
            ui.modButtons.it.classList.add("aktif");
          }
        },
        {
          ad: "② Yüksek Basınç (P=850 kPa)",
          onClick: () => {
            state.P = 850; state.v = 0.50; state.prog = 0; state.pushing = true;
            ui.setCtrlValue("P", 850); ui.setCtrlValue("v", 0.50);
            ui.modButtons.it.textContent = "Duraklat";
            ui.modButtons.it.classList.add("aktif");
          }
        },
        {
          ad: "③ Düşük P (Küçük Pv)",
          onClick: () => {
            state.P = 120; state.v = 0.30; state.prog = 1; state.pushing = false;
            ui.setCtrlValue("P", 120); ui.setCtrlValue("v", 0.30);
            ui.modButtons.it.textContent = "Paketi İçeri İt";
            ui.modButtons.it.classList.remove("aktif");
          }
        }
      ],
      modlar: [
        {
          id: "it",
          label: "Paketi İçeri İt (Oynat)",
          aktif: false,
          onClick: () => {
            if (state.prog >= 1) state.prog = 0;
            state.pushing = !state.pushing;
            ui.modButtons.it.textContent = state.pushing ? "Duraklat" : "Paketi İçeri İt (Oynat)";
            ui.modButtons.it.classList.toggle("aktif", state.pushing);
          }
        },
        {
          id: "reset",
          label: "Sıfırla",
          aktif: false,
          onClick: () => {
            state.pushing = false; state.prog = 0;
            ui.modButtons.it.textContent = "Paketi İçeri İt (Oynat)";
            ui.modButtons.it.classList.remove("aktif");
          }
        }
      ],
      kontroller: [
        {
          id: "P",
          label: "Akışkan Basıncı P (kPa)",
          min: 100,
          max: 1000,
          step: 20,
          value: state.P,
          format: (v) => `${Math.round(v)} kPa`,
          onChange: (v) => { state.P = v; }
        },
        {
          id: "v",
          label: "Özgül Hacim v (m³/kg)",
          min: 0.10,
          max: 1.20,
          step: 0.05,
          value: state.v,
          format: (v) => `${fmt(v, 2)} m³/kg`,
          onChange: (v) => { state.v = v; }
        }
      ],
      metrikler: [
        { id: "u", label: "İç Enerji u", cls: "v-mavi" },
        { id: "pv", label: "Akış İşi w_akış = Pv", cls: "v-amber" },
        { id: "h", label: "Entalpi h = u + Pv", cls: "v-ok" },
        { id: "pay", label: "Pv / h Payı", cls: "v-led" }
      ]
    });

    const durgunPts = Array.from({ length: 16 }, (_, i) => ({
      x: ((i * 29) % 100) / 100, y: ((i * 47) % 100) / 100,
      vx: ((i % 5) - 2) * 0.2, vy: (((i * 3) % 5) - 2) * 0.2
    }));

    ui.startLoop((time, dt) => {
      const { ctx } = ui;
      clearCanvas(ctx);

      if (state.pushing) {
        state.prog = clamp(state.prog + dt * 0.42, 0, 1);
        if (state.prog >= 1) {
          state.pushing = false;
          ui.modButtons.it.textContent = "Tekrar İt";
          ui.modButtons.it.classList.remove("aktif");
        }
      }

      const uVal = 250; // kJ/kg sabit iç enerji
      const pvVal = state.P * state.v; // kPa * m³/kg = kJ/kg
      const hVal = uVal + pvVal;
      const pvShare = safeDiv(pvVal, hVal, 0) * 100;

      // ── SOL YARI: Durgun Kapalı Sistem (e = u) ──
      roundRect(ctx, 22, 18, 226, 178, 9);
      ctx.fillStyle = "rgba(255,255,255,0.02)"; ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 1; ctx.stroke();
      drawLabel(ctx, "DURGUN KAPALI KUTU", 135, 36, C.blue, "center", 11);

      const sbx = 58, sby = 54, sbw = 154, sbh = 102;
      roundRect(ctx, sbx, sby, sbw, sbh, 6);
      ctx.fillStyle = "rgba(92,184,242,0.12)"; ctx.fill();
      ctx.strokeStyle = C.wall; ctx.lineWidth = 2.5; ctx.stroke();

      durgunPts.forEach((p) => {
        p.x = (p.x + p.vx * dt + 1) % 1;
        p.y = (p.y + p.vy * dt + 1) % 1;
        ctx.fillStyle = C.blue;
        ctx.beginPath(); ctx.arc(sbx + 10 + p.x * (sbw - 20), sby + 10 + p.y * (sbh - 20), 2.5, 0, Math.PI * 2); ctx.fill();
      });
      drawLabel(ctx, "Akış yok ⇒ Pv = 0", 135, 174, C.muted, "center", 10);
      drawLabel(ctx, `e = u = ${uVal} kJ/kg`, 135, 189, C.blue, "center", 10.5);

      // ── SAĞ YARI: Hayali Piston Paketi İçeri İter ──
      roundRect(ctx, 266, 18, 432, 178, 9);
      ctx.fillStyle = "rgba(255,255,255,0.02)"; ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 1; ctx.stroke();
      drawLabel(ctx, "KONTROL HACMİ GİRİŞİ (Hayali Piston F = P·A)", 482, 36, C.amber, "center", 11);

      // Giriş borusu ve KH sınırı
      const pyTop = 64, pyH = 82, pipeX0 = 290, khX = 485, pipeX1 = 680;
      ctx.fillStyle = "rgba(255,255,255,0.03)";
      ctx.fillRect(pipeX0, pyTop, pipeX1 - pipeX0, pyH);
      ctx.strokeStyle = C.wall; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(pipeX0, pyTop); ctx.lineTo(pipeX1, pyTop);
      ctx.moveTo(pipeX0, pyTop + pyH); ctx.lineTo(pipeX1, pyTop + pyH);
      ctx.stroke();

      // KH Kesikli sınırı
      ctx.save();
      ctx.strokeStyle = C.led; ctx.lineWidth = 2.2; ctx.setLineDash([6, 4]);
      roundRect(ctx, khX, pyTop - 14, pipeX1 - khX + 6, pyH + 28, 8); ctx.stroke();
      ctx.restore();
      drawLabel(ctx, "KH SINIRI", khX + 95, pyTop + pyH + 26, C.led, "center", 10);

      // Hareket eden akışkan paketi (genişliği L ~ 86)
      const pktW = 88;
      const pktX = lerp(370, khX + 18, state.prog);
      roundRect(ctx, pktX, pyTop + 8, pktW, pyH - 16, 5);
      ctx.fillStyle = state.prog > 0.85 ? "rgba(76,217,139,0.28)" : "rgba(245,184,65,0.25)";
      ctx.fill();
      ctx.strokeStyle = state.prog > 0.85 ? C.green : C.amber;
      ctx.lineWidth = 2; ctx.stroke();
      drawLabel(ctx, "1 kg Paket", pktX + pktW / 2, pyTop + pyH / 2 - 4, C.text, "center", 10);
      drawLabel(ctx, `u=${uVal}`, pktX + pktW / 2, pyTop + pyH / 2 + 12, C.blue, "center", 10);

      // Hayali piston & F=P·A oku
      const pisX = pktX - 10;
      ctx.fillStyle = "#626E7C";
      ctx.fillRect(pisX, pyTop + 4, 10, pyH - 8);
      drawArrow(ctx, pisX - 54, pyTop + pyH / 2, pisX - 2, pyTop + pyH / 2, C.amber, 3, 8);
      drawLabel(ctx, "F=P·A", pisX - 30, pyTop + pyH / 2 - 12, C.amber, "center", 10);
      drawLabel(ctx, `w_akış = F·L/m = P·v = ${fmt(pvVal, 1)} kJ/kg`, 482, 189, C.amber, "center", 10.5);

      // ── ALT ŞERİT: u + Pv Bloklarının h'ye Birleşmesi ──
      const bx = 22, bw = 676;
      roundRect(ctx, bx, 208, bw, 88, 9);
      ctx.fillStyle = "rgba(255,255,255,0.025)"; ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 1; ctx.stroke();

      const mergeU = clamp((state.prog - 0.35) / 0.55, 0, 1);
      const maxBar = 1450;
      const barMaxW = 540;
      const uW = clamp((uVal / maxBar) * barMaxW, 44, barMaxW);
      const pvW = clamp((pvVal / maxBar) * barMaxW, 24, barMaxW - uW);

      const uX = bx + 20;
      const pvXSep = uX + uW + lerp(76, 0, mergeU);
      const barY = 248;

      ctx.fillStyle = C.blue;
      roundRect(ctx, uX, barY, uW, 28, mergeU > 0.9 ? 4 : 5); ctx.fill();
      drawLabel(ctx, `u=${uVal}`, uX + uW / 2, barY + 18, "#0F1419", "center", 10.5, 700);

      if (mergeU < 0.85) {
        drawLabel(ctx, "+", uX + uW + 38, barY + 19, C.text, "center", 14, 700);
      }

      ctx.fillStyle = C.amber;
      roundRect(ctx, pvXSep, barY, pvW, 28, mergeU > 0.9 ? 4 : 5); ctx.fill();
      drawLabel(ctx, `Pv=${fmt(pvVal, 0)}`, pvXSep + pvW / 2, barY + 18, "#0F1419", "center", 10.5, 700);

      if (mergeU > 0.75) {
        ctx.strokeStyle = C.green; ctx.lineWidth = 2;
        roundRect(ctx, uX - 3, barY - 3, uW + pvW + 6, 34, 6); ctx.stroke();
        drawLabel(ctx, `= ENTALPİ  h = u + Pv = ${fmt(hVal, 1)} kJ/kg`, uX + uW + pvW + 14, barY + 18, C.green, "left", 11);
      } else {
        drawLabel(ctx, "Paket içeri girince u ile Pv birleşip entalpiyi (h) oluşturur!", bx + 20, 230, C.muted, "left", 10.5);
      }

      ui.setMetric("u", `${uVal} kJ/kg`, "v-mavi");
      ui.setMetric("pv", `${fmt(pvVal, 1)} kJ/kg`, "v-amber");
      ui.setMetric("h", `${fmt(hVal, 1)} kJ/kg`, "v-ok");
      ui.setMetric("pay", `%${fmt(pvShare, 1)}`, "v-led");

      ui.commentEl.textContent = `Paketi KH'ye itmek için arkasındaki akışkan w_akış = P·v = ${Math.round(state.P)}×${fmt(state.v, 2)} = ${fmt(pvVal, 1)} kJ/kg iş yapar. Bu iş u ile birleştiği için açık sistemlerde toplam ${fmt(hVal, 1)} kJ/kg olarak h yazılır!`;
    });

    return ui.cleanup;
  }

  // =========================================================================
  // 16. "hiz-enerji-patlama" — K6 · Hız-Kinetik Enerji Yarışı (s.88)
  // =========================================================================
  function mountHizEnerjiPatlama(containerEl) {
    const V1_LIST = [0, 50, 100, 200, 500];
    const state = {
      dkeTarget: 1.0, // kJ/kg
      running: true,
      focusHigh: false
    };

    const ui = createSimUI(containerEl, {
      id: "hiz-enerji-patlama",
      ad: "K6 · Hız-Kinetik Enerji Yarışı (s.88 Tablosu)",
      ipucu: "5 farklı giriş hızında aynı +Δke enerjisinin neden giderek çok daha küçük ΔV artışıyla sağlandığını gör",
      senaryolar: [
        {
          ad: "① s.88 Tablosu (Δke=1 kJ/kg)",
          aktif: true,
          onClick: () => {
            state.dkeTarget = 1.0; state.running = true; state.focusHigh = false;
            ui.setCtrlValue("dke", 1.0);
            ui.modButtons.play.textContent = "Duraklat"; ui.modButtons.play.classList.add("aktif");
            ui.modButtons.focus.classList.remove("aktif");
          }
        },
        {
          ad: "② Büyük Δke (4 kJ/kg)",
          onClick: () => {
            state.dkeTarget = 4.0; state.running = true;
            ui.setCtrlValue("dke", 4.0);
            ui.modButtons.play.textContent = "Duraklat"; ui.modButtons.play.classList.add("aktif");
          }
        },
        {
          ad: "③ Yüksek Hızı Vurgula",
          onClick: () => {
            state.focusHigh = true; state.running = true;
            ui.modButtons.focus.classList.add("aktif");
          }
        }
      ],
      modlar: [
        {
          id: "play",
          label: "Duraklat",
          aktif: true,
          onClick: () => {
            state.running = !state.running;
            ui.modButtons.play.textContent = state.running ? "Duraklat" : "Yarışı Başlat";
            ui.modButtons.play.classList.toggle("aktif", state.running);
          }
        },
        {
          id: "focus",
          label: "Sadece Yüksek Hızı Vurgula",
          aktif: false,
          onClick: () => {
            state.focusHigh = !state.focusHigh;
            ui.modButtons.focus.classList.toggle("aktif", state.focusHigh);
          }
        }
      ],
      kontroller: [
        {
          id: "dke",
          label: "Ortak Enerji Artışı Δke (kJ/kg)",
          min: 0.5,
          max: 5.0,
          step: 0.5,
          value: state.dkeTarget,
          format: (v) => `+${fmt(v, 1)} kJ/kg`,
          onChange: (v) => { state.dkeTarget = v; }
        }
      ],
      metrikler: [
        { id: "dv0", label: "0 m/s'de Gereken ΔV", cls: "v-mavi" },
        { id: "dv500", label: "500 m/s'de Gereken ΔV", cls: "v-led" },
        { id: "dke", label: "Ortak Δke", cls: "v-ok" },
        { id: "kat", label: "ΔV Oranı (0 vs 500)", cls: "v-amber" }
      ]
    });

    const laneU = [0, 0.2, 0.4, 0.6, 0.8];

    ui.startLoop((time, dt) => {
      const { ctx } = ui;
      clearCanvas(ctx);

      drawLabel(ctx, "PİST (V₁ → V₂)", 30, 26, C.muted, "left", 10.5);
      drawLabel(ctx, "PARÇACIK HIZI", 295, 26, C.muted, "center", 10.5);
      drawLabel(ctx, `ORTAK Δke (+${fmt(state.dkeTarget, 1)} kJ/kg)`, 590, 26, C.green, "center", 10.5);

      let dv0 = 0, dv500 = 0;

      V1_LIST.forEach((V1, i) => {
        const V2 = Math.sqrt(V1 * V1 + 2000 * state.dkeTarget);
        const dV = V2 - V1;
        if (i === 0) dv0 = dV;
        if (i === 4) dv500 = dV;

        const y = 48 + i * 50;
        const isHigh = i === 4;
        const dimRow = state.focusHigh && !isHigh;

        roundRect(ctx, 22, y - 10, 676, 40, 6);
        ctx.fillStyle = isHigh && state.focusHigh ? "rgba(255,45,32,0.12)" : "rgba(255,255,255,0.025)";
        ctx.fill();
        ctx.strokeStyle = isHigh && state.focusHigh ? C.led : "rgba(255,255,255,0.07)";
        ctx.lineWidth = isHigh && state.focusHigh ? 1.8 : 1;
        ctx.stroke();

        const col = dimRow ? C.dim : i === 0 ? C.blue : i === 4 ? C.red : C.amber;
        drawLabel(ctx, `${V1} → ${fmt(V2, 1)} m/s`, 32, y + 8, col, "left", 10.5);
        drawLabel(ctx, `ΔV = +${fmt(dV, 1)} m/s`, 32, y + 22, dimRow ? C.dim : C.muted, "left", 9.5);

        // Pist çizgisi & uçan parçacık
        const tx0 = 185, tx1 = 465;
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(tx0, y + 10); ctx.lineTo(tx1, y + 10); ctx.stroke();

        if (state.running) {
          laneU[i] = (laneU[i] + dt * (0.14 + (V2 / 520) * 1.15)) % 1;
        }
        const px = lerp(tx0, tx1, laneU[i]);
        // Kuyruk izi hızla uzar
        const tail = clamp((V2 / 520) * 44, 6, 44);
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(Math.max(tx0, px - tail), y + 10);
        ctx.lineTo(px, y + 10);
        ctx.stroke();
        ctx.fillStyle = "#FFF";
        ctx.beginPath(); ctx.arc(px, y + 10, 3.6, 0, Math.PI * 2); ctx.fill();

        // Sağda hepsi aynı +Δke barını doldurur
        const bx = 492, bw = 192;
        const barFrac = clamp(state.dkeTarget / 5.0, 0.08, 1);
        drawBar(ctx, bx, y + 3, bw, 15, barFrac, dimRow ? C.dim : C.green, "", `+${fmt(state.dkeTarget, 1)} kJ/kg`);
      });

      const kat = safeDiv(dv0, dv500, 1);
      ui.setMetric("dv0", `+${fmt(dv0, 1)} m/s`, "v-mavi");
      ui.setMetric("dv500", `+${fmt(dv500, 1)} m/s`, "v-led");
      ui.setMetric("dke", `+${fmt(state.dkeTarget, 1)} kJ/kg`, "v-ok");
      ui.setMetric("kat", `${fmt(kat, 1)}×`, "v-amber");

      ui.commentEl.textContent = `Aynı +${fmt(state.dkeTarget, 1)} kJ/kg kinetik enerji artışı için 0 m/s'den başlayan akışkanın +${fmt(dv0, 1)} m/s hızlanması gerekirken, 500 m/s'de giden akışkana sadece +${fmt(dv500, 1)} m/s yetiyor!`;
    });

    return ui.cleanup;
  }

  // =========================================================================
  // 17. "boru-elektrik" — K9 · Boru İçi Elektrikli Isıtıcı & Isı Kaybı (s.94)
  // =========================================================================
  function mountBoruElektrik(containerEl) {
    const state = {
      fluid: "hava", // "hava" | "su"
      We: 15.0,      // kW
      Qc: 0.2,       // kW
      mdot: 0.50     // kg/s
    };

    const ui = createSimUI(containerEl, {
      id: "boru-elektrik",
      ad: "K9 · Boru İçi Elektrikli Isıtıcı & Isı Kaybı (s.94)",
      ipucu: "Rezistans gücünü (Ẇ_e,g), dış ısı kaybını (Q̇_ç) ve debiyi (ṁ) ayarla; çıkış sıcaklığını izle",
      senaryolar: [
        {
          ad: "① s.94 Örneği (15 kW, 0.2 kW)",
          aktif: true,
          onClick: () => {
            state.fluid = "hava"; state.We = 15.0; state.Qc = 0.2; state.mdot = 0.50;
            ui.setActiveMod(["hava", "su"], "hava");
            ui.setCtrlValue("We", 15.0); ui.setCtrlValue("Qc", 0.2); ui.setCtrlValue("mdot", 0.50);
          }
        },
        {
          ad: "② Yüksek Isı Kaybı (4 kW)",
          onClick: () => {
            state.fluid = "hava"; state.We = 15.0; state.Qc = 4.0; state.mdot = 0.50;
            ui.setActiveMod(["hava", "su"], "hava");
            ui.setCtrlValue("We", 15.0); ui.setCtrlValue("Qc", 4.0); ui.setCtrlValue("mdot", 0.50);
          }
        },
        {
          ad: "③ Su Isıtıcısı (c_p=4.18)",
          onClick: () => {
            state.fluid = "su"; state.We = 20.0; state.Qc = 0.4; state.mdot = 0.30;
            ui.setActiveMod(["hava", "su"], "su");
            ui.setCtrlValue("We", 20.0); ui.setCtrlValue("Qc", 0.4); ui.setCtrlValue("mdot", 0.30);
          }
        }
      ],
      modlar: [
        { id: "hava", label: "Hava (c_p = 1.005)", aktif: true, onClick: () => { state.fluid = "hava"; ui.setActiveMod(["hava", "su"], "hava"); } },
        { id: "su", label: "Su (c_p = 4.18)", aktif: false, onClick: () => { state.fluid = "su"; ui.setActiveMod(["hava", "su"], "su"); } }
      ],
      kontroller: [
        { id: "We", label: "Elektrik Gücü Ẇ_e,g (kW)", min: 0, max: 25, step: 0.5, value: state.We, format: (v) => `${fmt(v, 1)} kW`, onChange: (v) => { state.We = v; } },
        { id: "Qc", label: "Isı Kaybı Q̇_ç (kW)", min: 0, max: 5, step: 0.1, value: state.Qc, format: (v) => `${fmt(v, 1)} kW`, onChange: (v) => { state.Qc = v; } },
        { id: "mdot", label: "Kütle Debisi ṁ (kg/s)", min: 0.05, max: 3.0, step: 0.05, value: state.mdot, format: (v) => `${fmt(v, 2)} kg/s`, onChange: (v) => { state.mdot = v; } }
      ],
      metrikler: [
        { id: "net", label: "Net Güç (Ẇ_e - Q̇_ç)", cls: "v-amber" },
        { id: "t12", label: "Sıcaklık T₁ → T₂", cls: "v-led" },
        { id: "dt", label: "Artış ΔT", cls: "v-ok" },
        { id: "verim", label: "Isıl Etkinlik", cls: "v-mavi" }
      ]
    });

    const parts = Array.from({ length: 34 }, (_, i) => ({
      u: i / 34,
      lane: ((i * 5) % 9) / 8 - 0.5
    }));

    ui.startLoop((time, dt) => {
      const { ctx } = ui;
      clearCanvas(ctx);

      const cp = state.fluid === "hava" ? 1.005 : 4.18;
      const T1 = 20;
      const netW = state.We - state.Qc;
      const dT = safeDiv(netW, state.mdot * cp, 0);
      const T2 = T1 + dT;
      const verim = state.We > 0 ? clamp((netW / state.We) * 100, 0, 100) : 0;

      // Boru gövdesi
      const x0 = 56, x1 = 526, midY = 148, hh = 52;
      const grad = ctx.createLinearGradient(x0, 0, x1, 0);
      grad.addColorStop(0, "rgba(92,184,242,0.18)");
      grad.addColorStop(0.5, "rgba(245,184,65,0.15)");
      grad.addColorStop(1, dT >= 0 ? "rgba(255,107,97,0.28)" : "rgba(92,184,242,0.28)");
      ctx.fillStyle = grad;
      ctx.fillRect(x0, midY - hh, x1 - x0, hh * 2);

      // Kontrol Hacmi sınırı
      ctx.save();
      ctx.strokeStyle = C.led; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
      roundRect(ctx, x0 + 18, midY - hh - 10, x1 - x0 - 36, hh * 2 + 20, 10);
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = C.wall; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x0, midY - hh); ctx.lineTo(x1, midY - hh);
      ctx.moveTo(x0, midY + hh); ctx.lineTo(x1, midY + hh);
      ctx.stroke();

      // Elektrik rezistans sargısı
      const glow = clamp(state.We / 25, 0.15, 1);
      ctx.strokeStyle = lerpColor([140, 80, 60], RGB_RED, glow);
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let z = 0; z < 13; z++) {
        const zx = 215 + z * 14;
        const zy = midY + (z % 2 ? -24 : 24);
        if (z === 0) ctx.moveTo(zx, midY); else ctx.lineTo(zx, zy);
      }
      ctx.stroke();

      // Akan parçacıklar
      parts.forEach((p) => {
        p.u = (p.u + dt * (0.2 + state.mdot * 0.22)) % 1;
        const px = lerp(x0, x1, p.u);
        const py = midY + p.lane * hh * 1.5;
        const heatF = clamp((p.u - 0.25) / 0.5, 0, 1) * clamp(dT / 60, 0, 1);
        ctx.fillStyle = dT >= 0 ? tempColor(heatF) : C.blue;
        ctx.beginPath(); ctx.arc(px, py, 2.7, 0, Math.PI * 2); ctx.fill();
      });

      // Elektrik güç giriş oku & ısı kaybı okları
      drawArrow(ctx, 295, 34, 295, midY - hh - 2, C.amber, 2.8, 8);
      drawLabel(ctx, `Ẇ_e,g = +${fmt(state.We, 1)} kW`, 295, 24, C.amber, "center", 11);

      if (state.Qc > 0.05) {
        drawWavyHeat(ctx, 295, midY + hh + 2, 295, midY + hh + 48, time, C.blue, `Q̇_ç = -${fmt(state.Qc, 1)} kW`, 3);
      } else {
        drawLabel(ctx, "Tam Yalıtımlı (Q̇_ç = 0)", 295, midY + hh + 34, C.green, "center", 10.5);
      }

      drawLabel(ctx, `T₁=${T1}°C`, x0 + 6, midY - hh - 16, C.blue, "left", 10.5);
      drawLabel(ctx, `T₂=${fmt(T2, 1)}°C`, x1 - 6, midY - hh - 16, dT >= 0 ? C.red : C.blue, "right", 10.5);
      drawLabel(ctx, "Ẇ_e,g - Q̇_ç = ṁ·c_p·(T₂ - T₁)", 291, 286, C.green, "center", 11);

      // Sağ Panel: Termometre & Güç Özeti
      const px = 548, pw = 152;
      roundRect(ctx, px, 22, pw, 260, 9);
      ctx.fillStyle = "rgba(255,255,255,0.025)"; ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 1; ctx.stroke();

      drawLabel(ctx, "ÇIKIŞ T₂", px + pw / 2, 42, C.text, "center", 11);
      const tTop = 58, tBot = 186;
      ctx.fillStyle = "rgba(255,255,255,0.07)";
      roundRect(ctx, px + 62, tTop, 28, tBot - tTop, 14); ctx.fill();
      const tFrac = clamp((T2 - 0) / 200, 0.04, 1);
      const fillH = (tBot - tTop) * tFrac;
      ctx.fillStyle = tempColor(tFrac);
      roundRect(ctx, px + 66, tBot - fillH, 20, fillH, 10); ctx.fill();
      drawLabel(ctx, `${fmt(T2, 1)} °C`, px + pw / 2, 206, tempColor(tFrac), "center", 13);

      drawBar(ctx, px + 14, 248, pw - 28, 18, clamp(netW / 25, 0, 1), C.amber, "Net Isıtma Gücü", `${fmt(netW, 1)} kW`);

      ui.setMetric("net", `${fmt(netW, 1)} kW`, "v-amber");
      ui.setMetric("t12", `${T1}°C → ${fmt(T2, 1)}°C`, dT >= 0 ? "v-led" : "v-mavi");
      ui.setMetric("dt", `${dT >= 0 ? "+" : ""}${fmt(dT, 1)} °C`, "v-ok");
      ui.setMetric("verim", `%${fmt(verim, 1)}`, "v-mavi");

      ui.commentEl.textContent = `Rezistans içeri ${fmt(state.We, 1)} kW elektrik işi verirken borudan dışarı ${fmt(state.Qc, 1)} kW ısı kaçtı; kalan net ${fmt(netW, 1)} kW ${state.fluid === "hava" ? "havayı" : "suyu"} ${T1}°C'den ${fmt(T2, 1)}°C'ye çıkardı.`;
    });

    return ui.cleanup;
  }

  // =========================================================================
  // 18. "kapali-indirgeme" — K10 · Vanaları Kapat → Kapalı Sisteme İndirge
  // =========================================================================
  function mountKapaliIndirgeme(containerEl) {
    const state = {
      inOpen: true,
      outOpen: true,
      Qnet: 80,   // kJ
      Wnet: 30    // kJ (W_çıkış net)
    };

    const ui = createSimUI(containerEl, {
      id: "kapali-indirgeme",
      ad: "K10 · Vanaları Kapat → Genel Denklem Nasıl Q - W = ΔU Olur?",
      ipucu: "Giriş ve çıkış vanalarını kapat; denklemdeki kütle akışı terimlerinin kırmızıyla çizilip kapalı sistem yasasına dönüşmesini izle",
      senaryolar: [
        {
          ad: "① Tam Açık Sistem (SAAS)",
          aktif: true,
          onClick: () => {
            state.inOpen = true; state.outOpen = true;
            syncButtons();
          }
        },
        {
          ad: "② Yalnız Dolum (Çıkış Kapalı)",
          onClick: () => {
            state.inOpen = true; state.outOpen = false;
            syncButtons();
          }
        },
        {
          ad: "③ İkisini de Kapat (Q - W = ΔU)",
          onClick: () => {
            state.inOpen = false; state.outOpen = false;
            syncButtons();
          }
        }
      ],
      modlar: [
        {
          id: "vin",
          label: "Giriş Vanası: AÇIK",
          aktif: true,
          onClick: () => { state.inOpen = !state.inOpen; syncButtons(); }
        },
        {
          id: "vout",
          label: "Çıkış Vanası: AÇIK",
          aktif: true,
          onClick: () => { state.outOpen = !state.outOpen; syncButtons(); }
        },
        {
          id: "both",
          label: "İkisini de Kapat (Kapalı Sistem!)",
          aktif: false,
          onClick: () => {
            const bothClosed = !state.inOpen && !state.outOpen;
            state.inOpen = bothClosed;
            state.outOpen = bothClosed;
            syncButtons();
          }
        }
      ],
      kontroller: [
        { id: "Q", label: "Net Isı Q_net (kJ)", min: -100, max: 200, step: 10, value: state.Qnet, format: (v) => `${v >= 0 ? "+" : ""}${Math.round(v)} kJ`, onChange: (v) => { state.Qnet = v; } },
        { id: "W", label: "Net İş Çıkışı W_net (kJ)", min: -100, max: 150, step: 10, value: state.Wnet, format: (v) => `${v >= 0 ? "+" : ""}${Math.round(v)} kJ`, onChange: (v) => { state.Wnet = v; } }
      ],
      metrikler: [
        { id: "mgin", label: "Giren m_g·h_g", cls: "v-amber" },
        { id: "mcout", label: "Çıkan m_ç·h_ç", cls: "v-mavi" },
        { id: "tip", label: "Sistem Türü", cls: "v-led" },
        { id: "yasa", label: "Aktif Denklem", cls: "v-ok" }
      ]
    });

    function syncButtons() {
      ui.modButtons.vin.textContent = `Giriş Vanası: ${state.inOpen ? "AÇIK" : "KAPALI"}`;
      ui.modButtons.vin.classList.toggle("aktif", state.inOpen);
      ui.modButtons.vout.textContent = `Çıkış Vanası: ${state.outOpen ? "AÇIK" : "KAPALI"}`;
      ui.modButtons.vout.classList.toggle("aktif", state.outOpen);
      ui.modButtons.both.classList.toggle("aktif", !state.inOpen && !state.outOpen);
    }

    const pIn = Array.from({ length: 8 }, (_, i) => i / 8);
    const pOut = Array.from({ length: 8 }, (_, i) => i / 8);
    const pTank = Array.from({ length: 24 }, (_, i) => ({
      x: ((i * 23) % 100) / 100, y: ((i * 37) % 100) / 100,
      vx: ((i % 5) - 2) * 0.22, vy: (((i * 3) % 5) - 2) * 0.22
    }));

    function drawCrossedText(ctx, text, x, y, active, activeCol) {
      ctx.save();
      ctx.font = `600 12px ${FONT_MONO}`;
      ctx.textAlign = "center";
      ctx.fillStyle = active ? activeCol : C.dim;
      ctx.fillText(text, x, y);
      if (!active) {
        const w = ctx.measureText(text).width + 8;
        ctx.strokeStyle = C.led;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x - w / 2, y - 4);
        ctx.lineTo(x + w / 2, y - 4);
        ctx.stroke();
      }
      ctx.restore();
    }

    ui.startLoop((time, dt) => {
      const { ctx } = ui;
      clearCanvas(ctx);

      const closed = !state.inOpen && !state.outOpen;
      const mgHg = state.inOpen ? 450 : 0;
      const mcHc = state.outOpen ? 420 : 0;
      const dU = (state.Qnet - state.Wnet) + (mgHg - mcHc);

      // Tank & borular (Üst Yarı: 16..182)
      const tx = 260, ty = 52, tw = 200, th = 114;

      // Giriş borusu (sol/üst)
      ctx.fillStyle = state.inOpen ? "rgba(245,184,65,0.18)" : "rgba(255,255,255,0.03)";
      ctx.fillRect(60, 96, tx - 60, 24);
      ctx.strokeStyle = C.wall; ctx.lineWidth = 2.5;
      ctx.strokeRect(60, 96, tx - 60, 24);

      // Çıkış borusu (sağ)
      ctx.fillStyle = state.outOpen ? "rgba(92,184,242,0.18)" : "rgba(255,255,255,0.03)";
      ctx.fillRect(tx + tw, 96, 660 - (tx + tw), 24);
      ctx.strokeRect(tx + tw, 96, 660 - (tx + tw), 24);

      // Tank
      roundRect(ctx, tx, ty, tw, th, 12);
      ctx.fillStyle = closed ? "rgba(76,217,139,0.10)" : "rgba(255,107,97,0.08)";
      ctx.fill();
      ctx.strokeStyle = closed ? C.green : C.wall; ctx.lineWidth = 3; ctx.stroke();

      // Vanalar
      const vinX = 165, voutX = 555;
      ctx.fillStyle = state.inOpen ? C.green : C.led;
      ctx.fillRect(vinX - 5, 90, 10, 36);
      drawLabel(ctx, state.inOpen ? "GİRİŞ AÇIK" : "GİRİŞ KAPALI", vinX, 80, state.inOpen ? C.green : C.red, "center", 10);

      ctx.fillStyle = state.outOpen ? C.green : C.led;
      ctx.fillRect(voutX - 5, 90, 10, 36);
      drawLabel(ctx, state.outOpen ? "ÇIKIŞ AÇIK" : "ÇIKIŞ KAPALI", voutX, 80, state.outOpen ? C.green : C.red, "center", 10);

      // Akan parçacıklar
      if (state.inOpen) {
        pIn.forEach((u, idx) => {
          pIn[idx] = (u + dt * 0.45) % 1;
          ctx.fillStyle = C.amber;
          ctx.beginPath(); ctx.arc(lerp(66, tx - 6, pIn[idx]), 108, 2.8, 0, Math.PI * 2); ctx.fill();
        });
      }
      if (state.outOpen) {
        pOut.forEach((u, idx) => {
          pOut[idx] = (u + dt * 0.45) % 1;
          ctx.fillStyle = C.blue;
          ctx.beginPath(); ctx.arc(lerp(tx + tw + 6, 654, pOut[idx]), 108, 2.8, 0, Math.PI * 2); ctx.fill();
        });
      }

      pTank.forEach((p) => {
        p.x = (p.x + p.vx * dt + 1) % 1;
        p.y = (p.y + p.vy * dt + 1) % 1;
        ctx.fillStyle = closed ? C.green : C.amber;
        ctx.beginPath(); ctx.arc(tx + 12 + p.x * (tw - 24), ty + 12 + p.y * (th - 24), 2.5, 0, Math.PI * 2); ctx.fill();
      });

      // Isı & İş okları
      if (state.Qnet >= 0) {
        drawWavyHeat(ctx, tx + 60, ty - 34, tx + 60, ty - 2, time, C.red, `Q=+${Math.round(state.Qnet)}`, 2);
      } else {
        drawWavyHeat(ctx, tx + 60, ty - 2, tx + 60, ty - 34, time, C.blue, `Q=${Math.round(state.Qnet)}`, 2);
      }
      drawArrow(ctx, tx + 140, ty - 2, tx + 140, ty - 32, C.amber, 2.4, 7);
      drawLabel(ctx, `W=${Math.round(state.Wnet)}`, tx + 140, ty - 38, C.amber, "center", 10);

      // ── ALT YARI: Canlı Denklem Paneli ──
      const dx = 32, dw = 656;
      roundRect(ctx, dx, 188, dw, 108, 10);
      ctx.fillStyle = "rgba(255,255,255,0.03)"; ctx.fill();
      ctx.strokeStyle = closed ? C.green : "rgba(255,255,255,0.12)";
      ctx.lineWidth = closed ? 2 : 1;
      ctx.stroke();

      drawLabel(ctx, "GENEL KONTROL HACMİ ENERJİ DENKLEMİ (TERİM ELEME):", 360, 210, C.muted, "center", 10.5);

      drawCrossedText(ctx, "(Q_g - Q_ç)", 112, 238, true, C.red);
      drawLabel(ctx, "-", 164, 238, C.text, "center", 12);
      drawCrossedText(ctx, "(W_ç - W_g)", 218, 238, true, C.amber);
      drawLabel(ctx, "+", 274, 238, C.text, "center", 12);
      drawCrossedText(ctx, "m_g·h_g", 322, 238, state.inOpen, C.amber);
      drawLabel(ctx, "-", 368, 238, C.text, "center", 12);
      drawCrossedText(ctx, "m_ç·h_ç", 416, 238, state.outOpen, C.blue);
      drawLabel(ctx, "=", 466, 238, C.text, "center", 12);
      drawLabel(ctx, "m₂u₂ - m₁u₁ (ΔU)", 570, 238, C.green, "center", 12);

      // İndirgenmiş sonuç satırı
      if (closed) {
        drawLabel(ctx, `İNDİRGENDİ ⇒  Q - W = ΔU  (${Math.round(state.Qnet)} - (${Math.round(state.Wnet)}) = ${Math.round(dU)} kJ)`, 360, 274, C.green, "center", 13);
      } else if (state.inOpen && !state.outOpen) {
        drawLabel(ctx, `TEK GİRİŞLİ DOLUM ⇒  Q - W + m_g·h_g = m₂u₂ - m₁u₁  (= ${Math.round(dU)} kJ)`, 360, 274, C.amber, "center", 11.5);
      } else if (!state.inOpen && state.outOpen) {
        drawLabel(ctx, `TEK ÇIKIŞLI BOŞALMA ⇒  Q - W - m_ç·h_ç = m₂u₂ - m₁u₁  (= ${Math.round(dU)} kJ)`, 360, 274, C.blue, "center", 11.5);
      } else {
        drawLabel(ctx, `TAM AÇIK SİSTEM ⇒  Tüm terimler aktif! (ΔU = ${Math.round(dU)} kJ)`, 360, 274, C.text, "center", 11.5);
      }

      const sysTip = closed ? "Kapalı Sistem (dm=0)" : (state.inOpen && state.outOpen ? "Açık Sistem" : "Yarı Açık (Dolum/Boşalma)");
      const yasaTxt = closed ? "Q - W = ΔU" : (state.inOpen && !state.outOpen ? "Q-W+m_gh_g=ΔU" : (!state.inOpen && state.outOpen ? "Q-W-m_çh_ç=ΔU" : "Tam KH Dengesi"));

      ui.setMetric("mgin", `${mgHg} kJ`, state.inOpen ? "v-amber" : "");
      ui.setMetric("mcout", `${mcHc} kJ`, state.outOpen ? "v-mavi" : "");
      ui.setMetric("tip", sysTip, closed ? "v-ok" : "v-led");
      ui.setMetric("yasa", yasaTxt, "v-ok");

      if (closed) {
        ui.commentEl.textContent = `Harika! Giriş ve çıkış vanalarını kapatınca m_g = m_ç = 0 oldu; akış terimleri denklemden düştü ve I. Yasa doğrudan kapalı sistem formuna (Q - W = ΔU) indirgendi!`;
      } else {
        ui.commentEl.textContent = `Açık sistem aslında kapalı sistem yasasının kütle giriş-çıkışlı (m·h) genel halidir. İki vanayı da kapatarak kapalı sistem denkleminin buradan nasıl çıktığını test et!`;
      }
    });

    return ui.cleanup;
  }

  // ── Kayıt Defteri & Dışa Aktarım ──
  const REGISTRY = {
    "tv-kubbe": { ad: "Vize Köprüsü · Su T-v Kubbesi", konu: "Vize Köprüsü", mount: mountTvKubbe },
    "enerji-terazi": { ad: "K1 · I. Yasa Enerji Terazisi", konu: "K1", mount: mountEnerjiTerazi },
    "cevrim-vakum": { ad: "K1 · Çevrim & Vakumda Genişleme", konu: "K1", mount: mountCevrimVakum },
    "ozgul-isi": { ad: "K2 · c_v vs c_p İkiz Silindir", konu: "K2", mount: mountOzgulIsi },
    "joule-gaz": { ad: "K3 · Joule Deneyi & c(T)", konu: "K3", mount: mountJouleGaz },
    "sikistirilmis-sivi": { ad: "K4 · Sıkıştırılmış Sıvı Yaklaşımı", konu: "K4", mount: mountSikistirilmisSivi },
    "debi-akis-isi": { ad: "K5 · Süreklilik & Akış İşi (Pv)", konu: "K5", mount: mountDebiAkisIsi },
    "akis-isi-paket": { ad: "K5 · Akış İşi Paketi & Entalpi", konu: "K5", mount: mountAkisIsiPaket },
    "saas-dengi": { ad: "K6 · SAAS & Kinetik Enerji", konu: "K6", mount: mountSaasDengi },
    "hiz-enerji-patlama": { ad: "K6 · Hız-Kinetik Enerji Yarışı", konu: "K6", mount: mountHizEnerjiPatlama },
    "lule-yayici": { ad: "K7 · Lüle & Yayıcı", konu: "K7", mount: mountLuleYayici },
    "turbin-kompresor": { ad: "K7 · Türbin & Kompresör", konu: "K7", mount: mountTurbinKompresor },
    "kisilma-vanasi": { ad: "K8 · Kısılma Vanası", konu: "K8", mount: mountKisilmaVanasi },
    "karisma-odasi": { ad: "K8 · Karışma Odası", konu: "K8", mount: mountKarismaOdasi },
    "isi-degistirici": { ad: "K9 · Isı Değiştiricisi & Kanal", konu: "K9", mount: mountIsiDegistirici },
    "boru-elektrik": { ad: "K9 · Boru İçi Elektrikli Isıtıcı", konu: "K9", mount: mountBoruElektrik },
    "tank-dolum": { ad: "K10 · Tank Dolumu (dE/dt ≠ 0)", konu: "K10", mount: mountTankDolum },
    "kapali-indirgeme": { ad: "K10 · Vanaları Kapat → Kapalı Sistem", konu: "K10", mount: mountKapaliIndirgeme }
  };

  window.SIMS = {
    list: Object.keys(REGISTRY).map((id) => ({
      id,
      ad: REGISTRY[id].ad,
      konu: REGISTRY[id].konu
    })),
    mount(simId, containerEl) {
      if (!containerEl) return function () {};
      if (typeof containerEl.__simCleanup === "function") {
        containerEl.__simCleanup();
        containerEl.__simCleanup = null;
      }
      const entry = REGISTRY[simId];
      if (!entry) {
        containerEl.innerHTML = `<div class="sim-kutu"><div class="sim-yorum">Simülasyon bulunamadı: ${String(simId)}</div></div>`;
        return function () {};
      }
      const cleanup = entry.mount(containerEl);
      const safeCleanup = function () {
        if (typeof cleanup === "function") cleanup();
        if (containerEl.__simCleanup === safeCleanup) {
          containerEl.__simCleanup = null;
        }
      };
      containerEl.__simCleanup = safeCleanup;
      return safeCleanup;
    }
  };
})();

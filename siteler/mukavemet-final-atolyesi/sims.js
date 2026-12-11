(function () {
  "use strict";

  var C = {
    bg: "#121519",
    panel: "#171B20",
    grid: "#1E242B",
    grid2: "#262E37",
    border: "#2B3440",
    ivory: "#E8E2D5",
    muted: "#95A0AF",
    dim: "#5C6675",
    red: "#FF4D42",
    redSoft: "rgba(255, 77, 66, 0.20)",
    blue: "#58B9F5",
    blueSoft: "rgba(88, 185, 245, 0.20)",
    green: "#5FE09E",
    greenSoft: "rgba(95, 224, 158, 0.20)",
    amber: "#F6BE5C",
    amberSoft: "rgba(246, 190, 92, 0.20)"
  };

  var FONT_MONO = 'ui-monospace, "Cascadia Mono", "SFMono-Regular", Menlo, Consolas, monospace';
  var FONT_SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function safeDiv(a, b, fallback) {
    if (!Number.isFinite(b) || Math.abs(b) < 1e-12) return fallback || 0;
    var r = a / b;
    return Number.isFinite(r) ? r : (fallback || 0);
  }

  function fmt(n, d) {
    if (d === undefined) d = 1;
    if (!Number.isFinite(n)) return "0";
    var val = Math.abs(n) < 0.5 * Math.pow(10, -d) ? 0 : n;
    return val.toFixed(d).replace(".", ",");
  }

  function deg2rad(deg) {
    return (deg * Math.PI) / 180;
  }

  function rad2deg(rad) {
    return (rad * 180) / Math.PI;
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  /* ==================== CANVAS PRIMITIVES ==================== */

  function drawGrid(ctx, W, H, step) {
    step = step || 24;
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var x = 0.5; x < W; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
    }
    for (var y = 0.5; y < H; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();

    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
  }

  function drawPanel(ctx, x, y, w, h, title) {
    ctx.save();
    ctx.fillStyle = "rgba(23, 27, 32, 0.72)";
    ctx.strokeStyle = C.grid2;
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, 8);
    } else {
      ctx.rect(x, y, w, h);
    }
    ctx.fill();
    ctx.stroke();
    if (title) {
      ctx.fillStyle = C.muted;
      ctx.font = "600 10.5px " + FONT_MONO;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(title, x + 10, y + 8);
    }
    ctx.restore();
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, lw, head) {
    lw = lw || 2;
    head = head || 8;
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.hypot(dx, dy);
    if (len < 1.5) return;
    var ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - Math.cos(ang) * (head * 0.55), y2 - Math.sin(ang) * (head * 0.55));
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - Math.cos(ang - 0.42) * head, y2 - Math.sin(ang - 0.42) * head);
    ctx.lineTo(x2 - Math.cos(ang + 0.42) * head, y2 - Math.sin(ang + 0.42) * head);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawDoubleArrow(ctx, x1, y1, x2, y2, color, lw) {
    drawArrow(ctx, x1, y1, x2, y2, color, lw || 1.5, 6);
    drawArrow(ctx, x2, y2, x1, y1, color, lw || 1.5, 6);
  }

  function drawDim(ctx, x1, y1, x2, y2, label, color) {
    color = color || C.muted;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1;
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var nx = -Math.sin(ang) * 4;
    var ny = Math.cos(ang) * 4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.moveTo(x1 - nx, y1 - ny);
    ctx.lineTo(x1 + nx, y1 + ny);
    ctx.moveTo(x2 - nx, y2 - ny);
    ctx.lineTo(x2 + nx, y2 + ny);
    ctx.stroke();

    if (label) {
      var mx = (x1 + x2) / 2;
      var my = (y1 + y2) / 2;
      ctx.font = "600 10.5px " + FONT_MONO;
      var tw = ctx.measureText(label).width + 8;
      ctx.fillStyle = C.bg;
      ctx.fillRect(mx - tw / 2, my - 7, tw, 14);
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, mx, my);
    }
    ctx.restore();
  }

  function drawPin(ctx, x, y, r, color) {
    ctx.save();
    ctx.fillStyle = C.bg;
    ctx.strokeStyle = color || C.ivory;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color || C.ivory;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(2, r * 0.35), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBadge(ctx, x, y, text, color, bg) {
    ctx.save();
    ctx.font = "700 11px " + FONT_MONO;
    var tw = ctx.measureText(text).width + 14;
    ctx.fillStyle = bg || "rgba(18, 21, 25, 0.9)";
    ctx.strokeStyle = color || C.ivory;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x - tw / 2, y - 10, tw, 20, 5);
    } else {
      ctx.rect(x - tw / 2, y - 10, tw, 20);
    }
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color || C.ivory;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawWallHatch(ctx, x, y1, y2, dir) {
    dir = dir || -1;
    ctx.save();
    ctx.strokeStyle = C.ivory;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y1);
    ctx.lineTo(x, y2);
    ctx.stroke();
    ctx.strokeStyle = C.dim;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (var y = y1 + 4; y <= y2 - 2; y += 8) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + dir * 9, y + 6);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawSupportTriangle(ctx, x, y, isRoller, color) {
    color = color || C.green;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.fillStyle = "rgba(95, 224, 158, 0.12)";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 10, y + 16);
    ctx.lineTo(x + 10, y + 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (isRoller) {
      ctx.beginPath();
      ctx.arc(x - 5, y + 20, 3, 0, Math.PI * 2);
      ctx.arc(x + 5, y + 20, 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 13, y + 24);
      ctx.lineTo(x + 13, y + 24);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(x - 13, y + 17);
      ctx.lineTo(x + 13, y + 17);
      ctx.stroke();
      ctx.strokeStyle = C.dim;
      ctx.lineWidth = 1;
      for (var xx = x - 11; xx <= x + 9; xx += 5) {
        ctx.beginPath();
        ctx.moveTo(xx, y + 17);
        ctx.lineTo(xx - 4, y + 23);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawMomentArc(ctx, cx, cy, r, ccw, color, lw) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw || 2.2;
    var a1 = ccw ? -0.6 : -2.55;
    var a2 = ccw ? 2.55 : 0.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a1, a2, ccw);
    ctx.stroke();
    var ex = cx + Math.cos(a2) * r;
    var ey = cy + Math.sin(a2) * r;
    var tang = ccw ? a2 - Math.PI / 2 : a2 + Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex - Math.cos(tang - 0.45) * 8, ey - Math.sin(tang - 0.45) * 8);
    ctx.lineTo(ex - Math.cos(tang + 0.45) * 8, ey - Math.sin(tang + 0.45) * 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* ==================== SHELL BUILDER ==================== */

  function createSimShell(container, spec) {
    container.innerHTML = "";
    var W = spec.width || 760;
    var H = spec.height || 330;

    var state = {
      mode: spec.defaultMode || (spec.modes && spec.modes[0] ? spec.modes[0].id : null),
      presetIdx: 0
    };
    var slidersById = {};
    if (spec.sliders) {
      spec.sliders.forEach(function (s) {
        state[s.id] = s.def;
      });
    }
    if (spec.initState) spec.initState(state);

    var root = el("div", "sim-kutu");

    // Header
    var bas = el("div", "sim-bas");
    bas.appendChild(el("div", "sim-ad", spec.title));
    if (spec.hint) {
      bas.appendChild(el("div", "sim-ipucu", spec.hint));
    }
    root.appendChild(bas);

    // Presets
    var presetBtns = [];
    if (spec.presets && spec.presets.length) {
      var senBar = el("div", "sim-senaryolar");
      senBar.appendChild(el("span", "sb-etik", "Hemen Dene:"));
      var matchedInit = false;
      spec.presets.forEach(function (p, idx) {
        var isInit = false;
        if (!matchedInit) {
          var modeOk = p.mode === undefined || p.mode === state.mode;
          var valsOk = !p.values || Object.keys(p.values).every(function (k) {
            return Math.abs(Number(state[k]) - Number(p.values[k])) < 1e-6;
          });
          if (modeOk && valsOk && (p.values || p.mode !== undefined)) {
            isInit = true;
            matchedInit = true;
          }
        }
        var b = el("button", "sim-sen-btn" + (isInit ? " aktif" : ""), p.label);
        b.type = "button";
        b.addEventListener("click", function () {
          state.presetIdx = idx;
          presetBtns.forEach(function (btn, j) {
            btn.classList.toggle("aktif", j === idx);
          });
          if (p.mode !== undefined) {
            state.mode = p.mode;
            syncModeBtns();
          }
          if (p.values) {
            Object.keys(p.values).forEach(function (k) {
              state[k] = p.values[k];
              if (slidersById[k]) {
                slidersById[k].input.value = String(p.values[k]);
              }
            });
          }
          if (p.onApply) p.onApply(state);
          syncLabelsAndMetrics();
        });
        presetBtns.push(b);
        senBar.appendChild(b);
      });
      root.appendChild(senBar);
    }

    // Canvas wrap
    var wrap = el("div", "sim-tuval-sar");
    var canvas = document.createElement("canvas");
    wrap.appendChild(canvas);
    root.appendChild(wrap);

    // Modes
    var modeBtns = [];
    function syncModeBtns() {
      modeBtns.forEach(function (item) {
        item.btn.classList.toggle("aktif", item.id === state.mode);
      });
    }
    if (spec.modes && spec.modes.length) {
      var modBar = el("div", "sim-modlar");
      spec.modes.forEach(function (m) {
        var b = el("button", "sim-mod" + (m.id === state.mode ? " aktif" : ""), m.label);
        b.type = "button";
        b.addEventListener("click", function () {
          if (spec.onModeClick) {
            spec.onModeClick(state, m.id);
          } else {
            state.mode = m.id;
          }
          clearPresetActive();
          syncModeBtns();
          syncLabelsAndMetrics();
        });
        modeBtns.push({ id: m.id, btn: b });
        modBar.appendChild(b);
      });
      root.appendChild(modBar);
    }

    function clearPresetActive() {
      state.presetIdx = -1;
      presetBtns.forEach(function (btn) {
        btn.classList.remove("aktif");
      });
    }

    // Controls
    if (spec.sliders && spec.sliders.length) {
      var ctrlGrid = el("div", "sim-kontroller");
      spec.sliders.forEach(function (s) {
        var box = el("div", "sim-ctrl");
        var lbl = el("label");
        var span = el("span", "", s.label);
        var strong = el("strong", "", "");
        lbl.appendChild(span);
        lbl.appendChild(strong);
        var inp = document.createElement("input");
        inp.type = "range";
        inp.min = String(s.min);
        inp.max = String(s.max);
        inp.step = String(s.step || 1);
        inp.value = String(state[s.id]);
        inp.addEventListener("input", function () {
          state[s.id] = parseFloat(inp.value);
          clearPresetActive();
          syncLabelsAndMetrics();
        });
        box.appendChild(lbl);
        box.appendChild(inp);
        ctrlGrid.appendChild(box);
        slidersById[s.id] = { input: inp, strong: strong, def: s };
      });
      root.appendChild(ctrlGrid);
    }

    // Metrics
    var metGrid = el("div", "sim-metrikler");
    var metricEls = [];
    for (var i = 0; i < (spec.metricCount || 4); i++) {
      var mCard = el("div", "sim-metrik");
      var mk = el("div", "mk", "");
      var mv = el("div", "mv", "");
      mCard.appendChild(mk);
      mCard.appendChild(mv);
      metGrid.appendChild(mCard);
      metricEls.push({ mk: mk, mv: mv });
    }
    root.appendChild(metGrid);

    // Commentary
    var yorumEl = el("div", "sim-yorum", "");
    root.appendChild(yorumEl);

    container.appendChild(root);

    function syncLabelsAndMetrics() {
      if (spec.sliders) {
        spec.sliders.forEach(function (s) {
          var item = slidersById[s.id];
          if (item) {
            item.input.value = String(state[s.id]);
            item.strong.textContent = s.format ? s.format(state[s.id], state) : fmt(state[s.id], 1);
          }
        });
      }
      if (spec.onUpdate) spec.onUpdate(state);
      var out = spec.compute(state);
      var metrics = out.metrics || [];
      for (var i = 0; i < metricEls.length; i++) {
        var m = metrics[i];
        if (m) {
          metricEls[i].mk.textContent = m.label;
          metricEls[i].mv.textContent = m.value;
          metricEls[i].mv.className = "mv " + (m.cls || "v-ok");
        } else {
          metricEls[i].mk.textContent = "";
          metricEls[i].mv.textContent = "";
        }
      }
      yorumEl.innerHTML = out.comment || "";
      syncModeBtns();
    }

    // Canvas sizing & animation loop
    var ctx = canvas.getContext("2d");
    var cssW = W;
    var cssH = H;
    var dpr = 1;

    function resizeCanvas() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var cw = wrap.clientWidth || W;
      cssW = Math.max(260, cw);
      cssH = Math.round(cssW * (H / W));
      var targetW = Math.round(cssW * dpr);
      var targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
    }

    resizeCanvas();
    var ro = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(function () {
        resizeCanvas();
      });
      ro.observe(wrap);
    }
    window.addEventListener("resize", resizeCanvas);

    syncLabelsAndMetrics();

    var rafId = 0;
    var startMs = performance.now();
    var lastMs = startMs;

    function tick(now) {
      var t = (now - startMs) / 1000;
      var dt = Math.min(0.05, Math.max(0.001, (now - lastMs) / 1000));
      lastMs = now;
      if (ctx) {
        ctx.save();
        ctx.setTransform(dpr * (cssW / W), 0, 0, dpr * (cssH / H), 0, 0);
        spec.draw(ctx, W, H, state, t, dt);
        ctx.restore();
      }
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    return function cleanup() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      if (ro) ro.disconnect();
      window.removeEventListener("resize", resizeCanvas);
    };
  }

  /* ==================== 15 SIMULATIONS ==================== */

  var REGISTRY = {};

  // 1. sim-vize-kopru
  REGISTRY["sim-vize-kopru"] = function (container) {
    var TAU_EM = 33.3;
    return createSimShell(container, {
      title: "Tek vs Çift Kesme Pim & Kol Dengesi",
      hint: "A piminde tek/çift kesme alanını değiştirerek kopma sınırını izle",
      width: 760,
      height: 320,
      defaultMode: "double",
      modes: [
        { id: "double", label: "Çift Kesme (2 alan)" },
        { id: "single", label: "Tek Kesme (1 alan)" }
      ],
      sliders: [
        { id: "P", label: "Uç Yükü P (kN)", min: 1, max: 8, step: 0.02, def: 3.72, format: function (v) { return fmt(v, 2) + " kN"; } },
        { id: "dA", label: "A Pimi Çapı d_A (mm)", min: 6, max: 16, step: 0.5, def: 8, format: function (v) { return fmt(v, 1) + " mm"; } }
      ],
      presets: [
        { label: "Son Ders P1 (3,72 kN · Çift)", mode: "double", values: { P: 3.72, dA: 8 } },
        { label: "Tek Kesme Yap (Kopma!)", mode: "single", values: { P: 3.72, dA: 8 } },
        { label: "B/D Pimi (12 mm)", mode: "double", values: { P: 3.72, dA: 12 } }
      ],
      compute: function (st) {
        var FA = st.P * (180 / 200); // kN
        var FB = st.P + FA; // kN
        var areaPin = (Math.PI * st.dA * st.dA) / 4; // mm^2
        var nPlanes = st.mode === "double" ? 2 : 1;
        var tauA = safeDiv(FA * 1000, nPlanes * areaPin, 0);
        var sf = safeDiv(TAU_EM, tauA, 99);
        var fail = tauA > TAU_EM + 0.05;
        return {
          FA: FA,
          FB: FB,
          tauA: tauA,
          sf: sf,
          fail: fail,
          nPlanes: nPlanes,
          metrics: [
            { label: "F_A (kN)", value: fmt(FA, 3) + " kN", cls: "v-amber" },
            { label: "τ_A (MPa)", value: fmt(tauA, 1) + " MPa", cls: fail ? "v-led" : "v-ok" },
            { label: "Emniyet (τ_em=33,3 MPa)", value: fmt(sf, 2) + "×", cls: fail ? "v-led" : "v-mavi" },
            { label: "Durum", value: fail ? "KOPMA! (τ > 33,3)" : "EMNİYETLİ", cls: fail ? "v-led" : "v-ok" }
          ],
          comment: fail
            ? "<strong>KRİTİK KOPMA:</strong> " + (nPlanes === 1 ? "Tek kesmede tüm <code>F_A = " + fmt(FA, 2) + " kN</code> kuvveti tek kesit alanına biner;" : "Yüksek yük veya ince pim nedeniyle") + " <code>τ_A = " + fmt(tauA, 1) + " MPa > 33,3 MPa</code> sınırını aştı!"
            : "<strong>EMNİYETTE:</strong> B noktasına göre momentten <code>F_A = 0,9·P = " + fmt(FA, 2) + " kN</code>. Çift kesme kuvveti <strong>2 kesme düzlemine</strong> böldüğü için <code>τ_A = " + fmt(tauA, 1) + " MPa ≤ 33,3 MPa</code>."
        };
      },
      draw: function (ctx, W, H, st, t) {
        drawGrid(ctx, W, H, 24);
        var res = this.compute(st);
        var pulse = 0.5 + 0.5 * Math.sin(t * (res.fail ? 10 : 3));

        // Left: Lever Mechanism
        drawPanel(ctx, 14, 14, 466, H - 28, "ABC KOL DENGESİ (B SABİT ÇUBUK · C YÜKÜ)");
        var ax = 82, ay = 148;
        var bx = 262, by = 148;
        var cx = 424, cy = 148;

        // Vertical link BD standing BELOW B (compression, matching Son Ders P1)
        ctx.save();
        ctx.strokeStyle = C.blue;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx, 236);
        ctx.stroke();
        drawSupportTriangle(ctx, bx, 236, false, C.green);
        drawPin(ctx, bx, 236, 5, C.green);
        drawArrow(ctx, bx - 16, 224, bx - 16, by + 16, C.blue, 2.2, 7);
        ctx.fillStyle = C.blue;
        ctx.font = "600 10.5px " + FONT_MONO;
        ctx.fillText("BD Basma (F_B=" + fmt(res.FB, 2) + " kN ↑)", bx + 12, 198);
        ctx.fillStyle = C.ivory;
        ctx.font = "700 11px " + FONT_MONO;
        ctx.fillText("D", bx + 16, 244);
        ctx.restore();

        // A wall clevis
        drawWallHatch(ctx, ax - 32, ay - 26, ay + 26, -1);
        ctx.strokeStyle = C.muted;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(ax - 32, ay - 10);
        ctx.lineTo(ax + 12, ay - 10);
        ctx.moveTo(ax - 32, ay + 10);
        ctx.lineTo(ax + 12, ay + 10);
        ctx.stroke();

        // Lever ABC slight elastic tilt
        var tilt = (res.fail ? 0.04 : 0.015) * Math.sin(t * 2.5) + st.P * 0.004;
        var cyTilt = cy + tilt * 180;
        ctx.save();
        ctx.strokeStyle = C.ivory;
        ctx.lineWidth = 14;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.lineTo(cx, cyTilt);
        ctx.stroke();
        ctx.strokeStyle = C.bg;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(cx, cyTilt);
        ctx.stroke();
        ctx.restore();

        // Pins
        var pinColor = res.fail ? C.red : C.green;
        drawPin(ctx, ax, ay, 8, pinColor);
        drawPin(ctx, bx, by, 7, C.blue);
        drawPin(ctx, cx, cyTilt, 5, C.amber);

        // Animated flowing arrows for P and F_A
        var flow = (t * 28) % 16;
        drawArrow(ctx, cx, cyTilt - 56 + flow * 0.25, cx, cyTilt - 10, C.red, 2.8, 9);
        drawBadge(ctx, cx, cyTilt - 68, "P = " + fmt(st.P, 2) + " kN", C.red);

        // Reaction at A (downward!)
        drawArrow(ctx, ax, ay + 14, ax, ay + 62 + flow * 0.25, C.amber, 2.5, 8);
        drawBadge(ctx, ax + 14, ay + 78, "F_A = " + fmt(res.FA, 2) + " kN ↓", C.amber);

        // Dimensions
        drawDim(ctx, ax, 278, bx, 278, "200 mm", C.muted);
        drawDim(ctx, bx, 278, cx, 278, "180 mm", C.muted);

        ctx.fillStyle = C.ivory;
        ctx.font = "700 11px " + FONT_MONO;
        ctx.fillText("A", ax - 4, ay - 22);
        ctx.fillText("B", bx - 16, by - 20);
        ctx.fillText("C", cx + 10, cyTilt + 4);

        // Right: Pin Shear Zoom
        drawPanel(ctx, 492, 14, 254, H - 28, "A PİMİ KESME DETAYI (d=" + fmt(st.dA, 1) + " mm)");
        var px = 619, py = 148;
        var pinH = clamp(st.dA * 3.2, 22, 54);
        var pinW = 148;

        // Clevis plates (top/bottom or single)
        if (st.mode === "double") {
          // Two outer ears + center lever eye
          ctx.fillStyle = "rgba(88, 185, 245, 0.16)";
          ctx.strokeStyle = C.blue;
          ctx.lineWidth = 1.4;
          ctx.fillRect(px - 62, py - pinH / 2 - 22, 34, pinH + 44);
          ctx.strokeRect(px - 62, py - pinH / 2 - 22, 34, pinH + 44);
          ctx.fillRect(px + 28, py - pinH / 2 - 22, 34, pinH + 44);
          ctx.strokeRect(px + 28, py - pinH / 2 - 22, 34, pinH + 44);

          ctx.fillStyle = "rgba(232, 226, 213, 0.14)";
          ctx.strokeStyle = C.ivory;
          ctx.fillRect(px - 26, py - pinH / 2 - 14, 52, pinH + 54);
          ctx.strokeRect(px - 26, py - pinH / 2 - 14, 52, pinH + 54);
        } else {
          // Single shear: left plate up, right plate down
          ctx.fillStyle = "rgba(88, 185, 245, 0.16)";
          ctx.strokeStyle = C.blue;
          ctx.lineWidth = 1.4;
          ctx.fillRect(px - 56, py - pinH / 2 - 26, 54, pinH + 42);
          ctx.strokeRect(px - 56, py - pinH / 2 - 26, 54, pinH + 42);

          ctx.fillStyle = "rgba(232, 226, 213, 0.14)";
          ctx.strokeStyle = C.ivory;
          ctx.fillRect(px + 2, py - pinH / 2 - 10, 54, pinH + 46);
          ctx.strokeRect(px + 2, py - pinH / 2 - 10, 54, pinH + 46);
        }

        // Pin body
        ctx.fillStyle = res.fail ? "rgba(255, 77, 66, 0.25)" : "rgba(95, 224, 158, 0.2)";
        ctx.strokeStyle = res.fail ? C.red : C.green;
        ctx.lineWidth = 2;
        ctx.fillRect(px - pinW / 2, py - pinH / 2, pinW, pinH);
        ctx.strokeRect(px - pinW / 2, py - pinH / 2, pinW, pinH);

        // Glowing shear planes
        var planes = st.mode === "double" ? [px - 27, px + 27] : [px];
        planes.forEach(function (sx) {
          ctx.save();
          ctx.strokeStyle = res.fail ? C.red : C.amber;
          ctx.lineWidth = res.fail ? 2.5 + pulse * 1.5 : 2;
          ctx.shadowColor = res.fail ? C.red : C.amber;
          ctx.shadowBlur = res.fail ? 10 + pulse * 8 : 4;
          ctx.setLineDash([5, 3]);
          ctx.beginPath();
          ctx.moveTo(sx, py - pinH / 2 - 18);
          ctx.lineTo(sx, py + pinH / 2 + 18);
          ctx.stroke();
          ctx.restore();
        });

        drawBadge(ctx, px, 64, st.mode === "double" ? "2 KESME ALANI (F_A / 2)" : "1 KESME ALANI (TÜM F_A!)", res.fail ? C.red : C.green);
        drawBadge(ctx, px, H - 40, "τ = " + fmt(res.tauA, 1) + " / 33,3 MPa", res.fail ? C.red : C.green);
      }
    });
  };

  // 2. sim-mohr-lab
  REGISTRY["sim-mohr-lab"] = function (container) {
    return createSimShell(container, {
      title: "Canlı Gerilme Elemanı ↔ Mohr Çemberi",
      hint: "Gerçek elemanda θ döndürürken Mohr çemberinde 2θ dönüşünü ve C(σ_n, τ_n) noktasını izle",
      width: 760,
      height: 340,
      sliders: [
        { id: "sx", label: "σ_x (MPa)", min: -100, max: 140, step: 5, def: 80, format: function (v) { return fmt(v, 0) + " MPa"; } },
        { id: "sy", label: "σ_y (MPa)", min: -100, max: 100, step: 5, def: 20, format: function (v) { return fmt(v, 0) + " MPa"; } },
        { id: "txy", label: "τ_xy (MPa)", min: -80, max: 80, step: 5, def: -40, format: function (v) { return fmt(v, 0) + " MPa"; } },
        { id: "theta", label: "Kesit Açısı θ (°)", min: 0, max: 180, step: 1, def: 30, format: function (v) { return fmt(v, 0) + "°"; } }
      ],
      presets: [
        { label: "Hoca GA1 (100, 0, 0)", values: { sx: 100, sy: 0, txy: 0, theta: 30 } },
        { label: "Hoca GA2 (80, 20, τ=40)", values: { sx: 80, sy: 20, txy: -40, theta: 30 } },
        { label: "Hoca GA4 (100, -50, τ=75)", values: { sx: 100, sy: -50, txy: 75, theta: 30 } },
        { label: "Saf Kayma (+60, -60)", values: { sx: 60, sy: -60, txy: 0, theta: 45 } }
      ],
      compute: function (st) {
        var OM = (st.sx + st.sy) / 2;
        var dx = (st.sx - st.sy) / 2;
        var R = Math.hypot(dx, st.txy);
        var smax = OM + R;
        var smin = OM - R;
        var rad2 = deg2rad(2 * st.theta);
        var sn = OM + dx * Math.cos(rad2) + st.txy * Math.sin(rad2);
        var tn = -dx * Math.sin(rad2) + st.txy * Math.cos(rad2);
        var alpha = rad2deg(0.5 * Math.atan2(st.txy, dx));
        return {
          OM: OM, R: R, smax: smax, smin: smin, sn: sn, tn: tn, alpha: alpha,
          metrics: [
            { label: "OM / R (MPa)", value: fmt(OM, 1) + " / " + fmt(R, 1), cls: "v-amber" },
            { label: "σ_max / σ_min", value: fmt(smax, 1) + " / " + fmt(smin, 1), cls: "v-mavi" },
            { label: "σ_n(θ) / τ_n(θ)", value: fmt(sn, 1) + " / " + fmt(tn, 1), cls: "v-led" },
            { label: "Asal Açı α", value: fmt(alpha, 1) + "°", cls: "v-ok" }
          ],
          comment: "<strong>2θ KURALI:</strong> Elemanı saat yönü tersine <code>θ = " + fmt(st.theta, 0) + "°</code> çevirince Mohr çemberinde yarıçap <code>2θ = " + fmt(2 * st.theta, 0) + "°</code> döner! Kırmızı nokta şu an <code>C(" + fmt(sn, 1) + "; " + fmt(tn, 1) + ")</code> MPa değerinde."
        };
      },
      draw: function (ctx, W, H, st, t) {
        drawGrid(ctx, W, H, 24);
        var res = this.compute(st);
        var pulse = 0.5 + 0.5 * Math.sin(t * 4);

        // Left: Rotating 2D element
        drawPanel(ctx, 14, 14, 316, H - 28, "2B GERİLME ELEMANI (θ = " + fmt(st.theta, 0) + "°)");
        var ecx = 172, ecy = 178;
        var th = deg2rad(st.theta);

        // Reference dashed axes
        ctx.save();
        ctx.strokeStyle = C.dim;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(ecx - 110, ecy); ctx.lineTo(ecx + 110, ecy);
        ctx.moveTo(ecx, ecy - 110); ctx.lineTo(ecx, ecy + 110);
        ctx.stroke();
        ctx.restore();

        // Rotated square element (CCW in math = -th in screen coords)
        ctx.save();
        ctx.translate(ecx, ecy);
        ctx.rotate(-th);
        var b = 42;
        ctx.fillStyle = "rgba(232, 226, 213, 0.08)";
        ctx.strokeStyle = C.ivory;
        ctx.lineWidth = 2;
        ctx.fillRect(-b, -b, 2 * b, 2 * b);
        ctx.strokeRect(-b, -b, 2 * b, 2 * b);

        // Dashed cut plane indicator along x' face
        ctx.strokeStyle = C.red;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(b, -b - 10);
        ctx.lineTo(b, b + 10);
        ctx.stroke();
        ctx.setLineDash([]);

        // Normal stress arrows on rotated faces
        var syRot = 2 * res.OM - res.sn;
        function drawFaceNormal(isX, val) {
          var len = clamp(Math.abs(val) * 0.35, 10, 44);
          var col = val >= 0 ? C.red : C.blue;
          if (Math.abs(val) < 0.5) return;
          if (isX) {
            if (val > 0) {
              drawArrow(ctx, b, 0, b + len, 0, col, 2.4, 7);
              drawArrow(ctx, -b, 0, -b - len, 0, col, 2.4, 7);
            } else {
              drawArrow(ctx, b + len, 0, b, 0, col, 2.4, 7);
              drawArrow(ctx, -b - len, 0, -b, 0, col, 2.4, 7);
            }
          } else {
            if (val > 0) {
              drawArrow(ctx, 0, -b, 0, -b - len, col, 2.4, 7);
              drawArrow(ctx, 0, b, 0, b + len, col, 2.4, 7);
            } else {
              drawArrow(ctx, 0, -b - len, 0, -b, col, 2.4, 7);
              drawArrow(ctx, 0, b + len, 0, b, col, 2.4, 7);
            }
          }
        }
        drawFaceNormal(true, res.sn);
        drawFaceNormal(false, syRot);

        // Shear arrows
        if (Math.abs(res.tn) > 0.5) {
          var sLen = clamp(Math.abs(res.tn) * 0.32, 10, 32);
          var dir = res.tn >= 0 ? -1 : 1; // +tau on +x face points up (-y screen)
          drawArrow(ctx, b + 8, -dir * sLen * 0.5, b + 8, dir * sLen * 0.5, C.amber, 2, 6);
          drawArrow(ctx, -b - 8, dir * sLen * 0.5, -b - 8, -dir * sLen * 0.5, C.amber, 2, 6);
          drawArrow(ctx, -dir * sLen * 0.5, -b - 8, dir * sLen * 0.5, -b - 8, C.amber, 2, 6);
          drawArrow(ctx, dir * sLen * 0.5, b + 8, -dir * sLen * 0.5, b + 8, C.amber, 2, 6);
        }
        ctx.restore();

        // Angle arc theta
        if (st.theta > 1) {
          ctx.save();
          ctx.strokeStyle = C.green;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(ecx, ecy, 62, 0, -th, true);
          ctx.stroke();
          ctx.fillStyle = C.green;
          ctx.font = "700 10.5px " + FONT_MONO;
          ctx.fillText("θ=" + fmt(st.theta, 0) + "°", ecx + 64, ecy - 18);
          ctx.restore();
        }
        drawBadge(ctx, ecx, H - 36, "σ_n=" + fmt(res.sn, 1) + " · τ_n=" + fmt(res.tn, 1) + " MPa", C.ivory);

        // Right: Mohr Circle
        drawPanel(ctx, 342, 14, 404, H - 28, "MOHR ÇEMBERİ (σ YATAY · +τ AŞAĞI)");
        var mcx = 544, mcy = 180;
        var maxExtent = Math.max(Math.abs(res.smax), Math.abs(res.smin), res.R, 60);
        var scale = 112 / maxExtent;

        function sx2px(s) { return mcx + (s - res.OM) * scale * 0.72 + res.OM * scale * 0.25; }
        // Keep circle centered comfortably while showing origin
        var span = Math.max(res.R * 2.4, Math.abs(res.smax) + 20, Math.abs(res.smin) + 20, 140);
        var pxPerMpa = 220 / span;
        var minS = Math.min(0, res.smin) - 18;
        var maxS = Math.max(0, res.smax) + 18;
        var midS = (minS + maxS) / 2;
        pxPerMpa = Math.min(2.2, 270 / Math.max(60, maxS - minS));
        function toX(s) { return mcx + (s - midS) * pxPerMpa; }
        function toY(tau) { return mcy + tau * pxPerMpa; } // +tau downwards

        var x0 = toX(0);
        ctx.strokeStyle = C.dim;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(356, mcy); ctx.lineTo(732, mcy);
        ctx.moveTo(clamp(x0, 360, 725), 48); ctx.lineTo(clamp(x0, 360, 725), H - 32);
        ctx.stroke();

        ctx.fillStyle = C.muted;
        ctx.font = "600 10px " + FONT_MONO;
        ctx.fillText("σ (MPa)", 692, 58);
        ctx.fillText("+τ ↓", clamp(x0, 360, 705) + 6, H - 44);

        var omX = toX(res.OM);
        var rPx = Math.max(2, res.R * pxPerMpa);

        // Circle
        ctx.save();
        ctx.strokeStyle = C.amber;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(omX, mcy, rPx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Reference diameter A(sx, txy) - B(sy, -txy)
        var axM = toX(st.sx), ayM = toY(st.txy);
        var bxM = toX(st.sy), byM = toY(-st.txy);
        ctx.save();
        ctx.strokeStyle = C.dim;
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(axM, ayM);
        ctx.lineTo(bxM, byM);
        ctx.stroke();
        ctx.restore();

        // Rotated diameter C(sn, tn) - D
        var cxM = toX(res.sn), cyM = toY(res.tn);
        var dxM = toX(2 * res.OM - res.sn), dyM = toY(-res.tn);
        ctx.save();
        ctx.strokeStyle = C.red;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(dxM, dyM);
        ctx.lineTo(cxM, cyM);
        ctx.stroke();
        ctx.restore();

        // 2*theta arc from A to C around OM
        if (rPx > 12 && st.theta > 1) {
          var angA = Math.atan2(ayM - mcy, axM - omX);
          var angC = Math.atan2(cyM - mcy, cxM - omX);
          ctx.save();
          ctx.strokeStyle = C.green;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(omX, mcy, Math.min(28, rPx * 0.55), angA, angC, true);
          ctx.stroke();
          ctx.fillStyle = C.green;
          ctx.font = "700 10px " + FONT_MONO;
          ctx.fillText("2θ=" + fmt(2 * st.theta, 0) + "°", omX + 10, mcy - 22);
          ctx.restore();
        }

        // Principal points
        var s1X = toX(res.smax), s2X = toX(res.smin);
        ctx.fillStyle = C.blue;
        ctx.beginPath(); ctx.arc(s2X, mcy, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = C.green;
        ctx.beginPath(); ctx.arc(s1X, mcy, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = C.ivory;
        ctx.beginPath(); ctx.arc(omX, mcy, 3.5, 0, Math.PI * 2); ctx.fill();

        // Point A and Point C
        ctx.fillStyle = C.muted;
        ctx.beginPath(); ctx.arc(axM, ayM, 4, 0, Math.PI * 2); ctx.fill();
        ctx.font = "600 10px " + FONT_MONO;
        ctx.fillText("A", axM + 6, ayM - 4);

        ctx.save();
        ctx.fillStyle = C.red;
        ctx.shadowColor = C.red;
        ctx.shadowBlur = 8 + pulse * 6;
        ctx.beginPath(); ctx.arc(cxM, cyM, 6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.fillStyle = C.red;
        ctx.font = "700 10.5px " + FONT_MONO;
        ctx.fillText("C(" + fmt(res.sn, 0) + "," + fmt(res.tn, 0) + ")", clamp(cxM + 8, 355, 650), clamp(cyM - 6, 52, H - 36));
        ctx.fillStyle = C.green;
        ctx.fillText("σ₁=" + fmt(res.smax, 0), clamp(s1X - 18, 355, 680), mcy + 16);
        ctx.fillStyle = C.blue;
        ctx.fillText("σ₂=" + fmt(res.smin, 0), clamp(s2X - 20, 355, 680), mcy + 16);
      }
    });
  };

  // 3. sim-asal-duzlem
  REGISTRY["sim-asal-duzlem"] = function (container) {
    return createSimShell(container, {
      title: "Asal Düzlem (τ=0) vs Max Kayma (45°) vs Hidrostatik",
      hint: "Asal düzlemde kayma gerilmesinin tamamen sıfırlandığını, 45° ileride τ_max oluştuğunu gör",
      width: 760,
      height: 330,
      defaultMode: "principal",
      modes: [
        { id: "principal", label: "Asal Düzlem (α)" },
        { id: "maxshear", label: "Max Kayma (α+45°)" },
        { id: "hydro", label: "3B Hidrostatik (P)" }
      ],
      sliders: [
        { id: "sx", label: "σ_x / Basınç P (MPa)", min: 20, max: 120, step: 5, def: 100, format: function (v) { return fmt(v, 0) + " MPa"; } },
        { id: "sy", label: "σ_y (MPa)", min: -80, max: 80, step: 5, def: -20, format: function (v) { return fmt(v, 0) + " MPa"; } },
        { id: "txy", label: "τ_xy (MPa)", min: 0, max: 80, step: 5, def: 45, format: function (v) { return fmt(v, 0) + " MPa"; } }
      ],
      presets: [
        { label: "Hoca GA4 (100,-50,75)", mode: "principal", values: { sx: 100, sy: -50, txy: 75 } },
        { label: "Saf Çekme (100,0,0)", mode: "maxshear", values: { sx: 100, sy: 0, txy: 0 } },
        { label: "Hidrostatik (-80 MPa)", mode: "hydro", values: { sx: 80, sy: -80, txy: 0 } }
      ],
      compute: function (st) {
        if (st.mode === "hydro") {
          var P = -Math.abs(st.sx);
          return {
            OM: P, R: 0, s1: P, s2: P, alpha: 0, rot: 0,
            metrics: [
              { label: "σ_x = σ_y = σ_z", value: fmt(P, 0) + " MPa", cls: "v-mavi" },
              { label: "Mohr Yarıçapı R", value: "0,0 MPa", cls: "v-ok" },
              { label: "τ_max", value: "0,0 MPa", cls: "v-ok" },
              { label: "Hacim / Şekil", value: "Yalnız Hacim", cls: "v-amber" }
            ],
            comment: "<strong>3B HİDROSTATİK DURUM:</strong> Tüm yüzlerde eşit <code>P = " + fmt(P, 0) + " MPa</code> basıncı varken Mohr çemberi tek bir noktaya <code>(" + fmt(P, 0) + ", 0)</code> büzüşür! Hiçbir açıda kayma gerilmesi (<code>τ_max = 0</code>) doğmaz."
          };
        }
        var OM = (st.sx + st.sy) / 2;
        var dx = (st.sx - st.sy) / 2;
        var R = Math.hypot(dx, st.txy);
        var s1 = OM + R;
        var s2 = OM - R;
        var alpha = rad2deg(0.5 * Math.atan2(st.txy, dx));
        var isMax = st.mode === "maxshear";
        return {
          OM: OM, R: R, s1: s1, s2: s2, alpha: alpha, rot: isMax ? alpha + 45 : alpha,
          metrics: [
            { label: isMax ? "σ_ort = (σ_x+σ_y)/2" : "σ₁ (Max Asal)", value: fmt(isMax ? OM : s1, 1) + " MPa", cls: isMax ? "v-amber" : "v-led" },
            { label: isMax ? "τ_max = R" : "σ₂ (Min Asal)", value: fmt(isMax ? R : s2, 1) + " MPa", cls: isMax ? "v-amber" : "v-mavi" },
            { label: "Dönüş Açısı", value: fmt(isMax ? alpha + 45 : alpha, 1) + "°", cls: "v-ok" },
            { label: "Yüzeydeki τ", value: isMax ? "±" + fmt(R, 1) + " MPa" : "0,0 MPa!", cls: isMax ? "v-led" : "v-ok" }
          ],
          comment: isMax
            ? "<strong>MAKSİMUM KAYMA DÜZLEMİ (α + 45°):</strong> Asal eksenden tam 45° döndüğünde kesit tepede/altta Mohr çemberinin tepe noktasına çıkar: tüm 4 yüzde eşit <code>σ_ort = " + fmt(OM, 1) + " MPa</code> ve maksimum kayma <code>τ_max = " + fmt(R, 1) + " MPa</code>!"
            : "<strong>ASAL DÜZLEM (α = " + fmt(alpha, 1) + "°):</strong> Eleman asal açıya oturduğunda tüm kayma okları yok olur (<code>τ = 0</code>). Yalnızca saf çekme/basma <code>σ₁ = " + fmt(s1, 1) + "</code> ve <code>σ₂ = " + fmt(s2, 1) + " MPa</code> kalır."
        };
      },
      draw: function (ctx, W, H, st, t) {
        drawGrid(ctx, W, H, 24);
        var res = this.compute(st);
        var pulse = 0.5 + 0.5 * Math.sin(t * 4);

        // Left: Element or 3D Cube
        drawPanel(ctx, 14, 14, 340, H - 28, st.mode === "hydro" ? "3B HİDROSTATİK KÜP (σ_x = σ_y = σ_z)" : ("DÖNDÜRÜLMÜŞ ELEMAN (" + fmt(res.rot, 1) + "°)"));
        var cx = 184, cy = 172;

        if (st.mode === "hydro") {
          // Isometric cube compressed equally on all faces
          var s = 44 - Math.abs(st.sx) * 0.04 * (0.8 + 0.2 * Math.sin(t * 3));
          var ox = 24, oy = -18;
          ctx.save();
          ctx.fillStyle = "rgba(88, 185, 245, 0.14)";
          ctx.strokeStyle = C.blue;
          ctx.lineWidth = 2;
          // Front face
          ctx.fillRect(cx - s, cy - s, 2 * s, 2 * s);
          ctx.strokeRect(cx - s, cy - s, 2 * s, 2 * s);
          // Top face
          ctx.beginPath();
          ctx.moveTo(cx - s, cy - s); ctx.lineTo(cx - s + ox, cy - s + oy);
          ctx.lineTo(cx + s + ox, cy - s + oy); ctx.lineTo(cx + s, cy - s);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          // Right face
          ctx.beginPath();
          ctx.moveTo(cx + s, cy - s); ctx.lineTo(cx + s + ox, cy - s + oy);
          ctx.lineTo(cx + s + ox, cy + s + oy); ctx.lineTo(cx + s, cy + s);
          ctx.closePath(); ctx.fill(); ctx.stroke();

          // Equal compression arrows
          drawArrow(ctx, cx + 10, cy - s - 46, cx + 10, cy - s - 10, C.blue, 2.5, 8);
          drawArrow(ctx, cx - s - 42, cy, cx - s - 6, cy, C.blue, 2.5, 8);
          drawArrow(ctx, cx + s + ox + 40, cy + oy, cx + s + ox + 6, cy + oy, C.blue, 2.5, 8);
          drawArrow(ctx, cx, cy + s + 40, cx, cy + s + 6, C.blue, 2.5, 8);
          ctx.restore();
          drawBadge(ctx, cx, H - 38, "τ = 0 HER AÇIDA", C.green);
        } else {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-deg2rad(res.rot));
          var b = 44;
          ctx.fillStyle = "rgba(232, 226, 213, 0.08)";
          ctx.strokeStyle = C.ivory;
          ctx.lineWidth = 2;
          ctx.fillRect(-b, -b, 2 * b, 2 * b);
          ctx.strokeRect(-b, -b, 2 * b, 2 * b);

          if (st.mode === "principal") {
            // s1 along x', s2 along y', NO shear
            var l1 = clamp(Math.abs(res.s1) * 0.36, 12, 46);
            var c1 = res.s1 >= 0 ? C.red : C.blue;
            if (res.s1 >= 0) {
              drawArrow(ctx, b, 0, b + l1, 0, c1, 2.8, 8);
              drawArrow(ctx, -b, 0, -b - l1, 0, c1, 2.8, 8);
            } else {
              drawArrow(ctx, b + l1, 0, b, 0, c1, 2.8, 8);
              drawArrow(ctx, -b - l1, 0, -b, 0, c1, 2.8, 8);
            }
            var l2 = clamp(Math.abs(res.s2) * 0.36, 12, 46);
            var c2 = res.s2 >= 0 ? C.red : C.blue;
            if (res.s2 >= 0) {
              drawArrow(ctx, 0, -b, 0, -b - l2, c2, 2.8, 8);
              drawArrow(ctx, 0, b, 0, b + l2, c2, 2.8, 8);
            } else {
              drawArrow(ctx, 0, -b - l2, 0, -b, c2, 2.8, 8);
              drawArrow(ctx, 0, b + l2, 0, b, c2, 2.8, 8);
            }
          } else {
            // Max shear: sigma_ort on all 4 faces + max shear
            var lo = clamp(Math.abs(res.OM) * 0.36, 10, 38);
            var co = res.OM >= 0 ? C.red : C.blue;
            if (Math.abs(res.OM) > 1) {
              if (res.OM > 0) {
                drawArrow(ctx, b, 0, b + lo, 0, co, 2.2, 7);
                drawArrow(ctx, -b, 0, -b - lo, 0, co, 2.2, 7);
                drawArrow(ctx, 0, -b, 0, -b - lo, co, 2.2, 7);
                drawArrow(ctx, 0, b, 0, b + lo, co, 2.2, 7);
              } else {
                drawArrow(ctx, b + lo, 0, b, 0, co, 2.2, 7);
                drawArrow(ctx, -b - lo, 0, -b, 0, co, 2.2, 7);
                drawArrow(ctx, 0, -b - lo, 0, -b, co, 2.2, 7);
                drawArrow(ctx, 0, b + lo, 0, b, co, 2.2, 7);
              }
            }
            var ls = clamp(res.R * 0.35, 14, 34);
            drawArrow(ctx, b + 8, -ls * 0.6, b + 8, ls * 0.6, C.amber, 2.6, 7);
            drawArrow(ctx, -b - 8, ls * 0.6, -b - 8, -ls * 0.6, C.amber, 2.6, 7);
            drawArrow(ctx, -ls * 0.6, -b - 8, ls * 0.6, -b - 8, C.amber, 2.6, 7);
            drawArrow(ctx, ls * 0.6, b + 8, -ls * 0.6, b + 8, C.amber, 2.6, 7);
          }
          ctx.restore();
          drawBadge(ctx, cx, H - 38, st.mode === "principal" ? "τ = 0 (SAF ASAL)" : "τ_max = ±" + fmt(res.R, 1) + " MPa", st.mode === "principal" ? C.green : C.amber);
        }

        // Right: Mohr representation
        drawPanel(ctx, 366, 14, 380, H - 28, "MOHR ÇEMBERİ ÜZERİNDEKİ KONUM");
        var mx = 556, my = 175;
        ctx.strokeStyle = C.dim;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(382, my); ctx.lineTo(730, my);
        ctx.stroke();

        if (st.mode === "hydro") {
          var hx = mx - 40;
          ctx.strokeStyle = C.dim;
          ctx.beginPath(); ctx.moveTo(mx + 60, 54); ctx.lineTo(mx + 60, H - 36); ctx.stroke();
          ctx.save();
          ctx.fillStyle = C.blue;
          ctx.shadowColor = C.blue;
          ctx.shadowBlur = 12 + pulse * 10;
          ctx.beginPath();
          ctx.arc(hx, my, 8 + pulse * 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          drawBadge(ctx, hx, my - 28, "NOKTA MOHR: (" + fmt(res.OM, 0) + "; 0)", C.blue);
          drawBadge(ctx, mx, H - 38, "R = 0 → Yön Değişse de Gerilme Aynı!", C.green);
        } else {
          var radPx = 88;
          ctx.strokeStyle = C.amber;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(mx, my, radPx, 0, Math.PI * 2);
          ctx.stroke();

          // Horizontal vs Vertical diameter
          ctx.save();
          ctx.strokeStyle = st.mode === "principal" ? C.green : C.amber;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          if (st.mode === "principal") {
            ctx.moveTo(mx - radPx, my); ctx.lineTo(mx + radPx, my);
          } else {
            ctx.moveTo(mx, my - radPx); ctx.lineTo(mx, my + radPx);
          }
          ctx.stroke();
          ctx.restore();

          // Points
          if (st.mode === "principal") {
            ctx.fillStyle = C.red;
            ctx.beginPath(); ctx.arc(mx + radPx, my, 6 + pulse * 1.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = C.blue;
            ctx.beginPath(); ctx.arc(mx - radPx, my, 6 + pulse * 1.5, 0, Math.PI * 2); ctx.fill();
            drawBadge(ctx, mx + radPx, my - 22, "σ₁=" + fmt(res.s1, 0), C.red);
            drawBadge(ctx, mx - radPx, my - 22, "σ₂=" + fmt(res.s2, 0), C.blue);
          } else {
            ctx.fillStyle = C.amber;
            ctx.beginPath(); ctx.arc(mx, my - radPx, 6 + pulse * 1.5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(mx, my + radPx, 6 + pulse * 1.5, 0, Math.PI * 2); ctx.fill();
            drawBadge(ctx, mx, my - radPx - 18, "(σ_ort, -τ_max)", C.amber);
            drawBadge(ctx, mx, my + radPx + 18, "(σ_ort, +τ_max)", C.amber);
          }
        }
      }
    });
  };

  // 4. sim-hooke-3d
  REGISTRY["sim-hooke-3d"] = function (container) {
    var AB0 = 120; // mm
    var BC0 = 90;  // mm
    var AC0 = Math.hypot(AB0, BC0); // 150 mm
    return createSimShell(container, {
      title: "2B/3B Genelleştirilmiş Hooke, Köşegen & Hacim Laboratuvarı",
      hint: "Poisson etkisiyle kenar, köşegen AC ve kalınlık Δt değişimini canlı incele",
      width: 760,
      height: 330,
      defaultMode: "free",
      modes: [
        { id: "free", label: "Serbest Plaka (σ_y=0)" },
        { id: "rigid", label: "Rijit Oyuk (ε_x=ε_z=0)" }
      ],
      sliders: [
        { id: "sx", label: "σ_x / Rijit σ_y (MPa)", min: -150, max: 200, step: 5, def: 120, format: function (v) { return fmt(v, 0) + " MPa"; } },
        { id: "sz", label: "σ_z (MPa)", min: -150, max: 200, step: 5, def: 160, format: function (v) { return fmt(v, 0) + " MPa"; } },
        { id: "nu", label: "Poisson Oranı ν", min: 0.0, max: 0.49, step: 0.01, def: 0.34, format: function (v) { return fmt(v, 2); } },
        { id: "E", label: "Elastisite E (GPa)", min: 50, max: 210, step: 1, def: 87, format: function (v) { return fmt(v, 0) + " GPa"; } }
      ],
      presets: [
        { label: "Son Ders P4 (120, 160 MPa)", mode: "free", values: { sx: 120, sz: 160, nu: 0.34, E: 87 } },
        { label: "Rijit Oyuk SD-3 (-125 MPa)", mode: "rigid", values: { sx: -125, sz: 0, nu: 0.34, E: 87 } },
        { label: "Hacim Sabit SD-4 (-σ,+3σ,-2σ)", mode: "free", values: { sx: -100, sz: 100, nu: 0.33, E: 200 } },
        { label: "Daire→Elips SD-5 (85, 150)", mode: "free", values: { sx: 85, sz: 150, nu: 0.30, E: 70 } }
      ],
      compute: function (st) {
        var E_MPa = st.E * 1000;
        var ex, ey, ez, sxWall = 0;
        if (st.mode === "free") {
          ex = (st.sx - st.nu * st.sz) / E_MPa;
          ez = (st.sz - st.nu * st.sx) / E_MPa;
          ey = (-st.nu * (st.sx + st.sz)) / E_MPa;
        } else {
          var sy = st.sx;
          sxWall = (st.nu / Math.max(0.01, 1 - st.nu)) * sy;
          ex = 0;
          ez = 0;
          ey = (sy - 2 * st.nu * sxWall) / E_MPa;
        }
        var ev = ex + ey + ez;
        var dAB = AB0 * ex;
        var dBC = BC0 * ez;
        var AC1 = Math.hypot(AB0 * (1 + ex), BC0 * (1 + ez));
        var dAC = AC1 - AC0;
        return {
          ex: ex, ey: ey, ez: ez, ev: ev, sxWall: sxWall,
          dAB: dAB, dBC: dBC, dAC: dAC,
          metrics: [
            { label: "δ_AB (mm)", value: fmt(dAB, 3) + " mm", cls: dAB >= 0 ? "v-led" : "v-mavi" },
            { label: "δ_BC (mm)", value: fmt(dBC, 3) + " mm", cls: dBC >= 0 ? "v-led" : "v-mavi" },
            { label: "δ_AC Köşegen (mm)", value: fmt(dAC, 3) + " mm", cls: "v-amber" },
            { label: "ε_v (Hacim)", value: fmt(ev * 1000, 3) + "‰", cls: Math.abs(ev) < 1e-6 ? "v-ok" : "v-mavi" }
          ],
          comment: st.mode === "rigid"
            ? "<strong>RİJİT OYUK ETKİSİ:</strong> Yan duvarlar genleşmeyi sıfırladığı için (<code>ε_x = ε_z = 0</code>) duvarlardan otomatik <code>σ_duvar = " + fmt(sxWall, 1) + " MPa</code> tepki basıncı doğar; parça yalnızca düşeyde ezilir."
            : "<strong>GENELLEŞTİRİLMİŞ HOOKE:</strong> Çekilen eksen uzarken dik eksen ve kalınlık <code>ν = " + fmt(st.nu, 2) + "</code> oranında incelir (<code>ε_y = " + fmt(ey * 1000, 2) + "‰</code>). Köşegen <code>δ_AC = " + fmt(dAC, 3) + " mm</code>."
        };
      },
      draw: function (ctx, W, H, st, t) {
        drawGrid(ctx, W, H, 24);
        var res = this.compute(st);
        var breath = 1 + 0.04 * Math.sin(t * 3);

        // Left: Top view plate + diagonal AC
        drawPanel(ctx, 14, 14, 412, H - 28, "ÜSTTEN GÖRÜNÜM: PLAKA AB×BC & KÖŞEGEN AC");
        var cx = 220, cy = 172;
        var w0 = 180, h0 = 135;
        var exScale = clamp(res.ex * 12000 * breath, -35, 45);
        var ezScale = clamp(res.ez * 12000 * breath, -35, 45);
        var w1 = w0 + exScale;
        var h1 = h0 + ezScale;

        // Original dashed rect
        ctx.save();
        ctx.strokeStyle = C.dim;
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.4;
        ctx.strokeRect(cx - w0 / 2, cy - h0 / 2, w0, h0);
        ctx.restore();

        // Rigid walls if rigid mode
        if (st.mode === "rigid") {
          drawWallHatch(ctx, cx - w0 / 2 - 2, cy - h0 / 2 - 8, cy + h0 / 2 + 8, -1);
          drawWallHatch(ctx, cx + w0 / 2 + 2, cy - h0 / 2 - 8, cy + h0 / 2 + 8, 1);
        }

        // Deformed rect
        ctx.save();
        ctx.fillStyle = "rgba(88, 185, 245, 0.12)";
        ctx.strokeStyle = C.ivory;
        ctx.lineWidth = 2;
        ctx.fillRect(cx - w1 / 2, cy - h1 / 2, w1, h1);
        ctx.strokeRect(cx - w1 / 2, cy - h1 / 2, w1, h1);
        ctx.restore();

        // Diagonal AC
        ctx.save();
        ctx.strokeStyle = C.green;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(cx - w1 / 2, cy + h1 / 2);
        ctx.lineTo(cx + w1 / 2, cy - h1 / 2);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = C.ivory;
        ctx.font = "700 11px " + FONT_MONO;
        ctx.fillText("A", cx - w1 / 2 - 14, cy + h1 / 2 + 4);
        ctx.fillText("B", cx + w1 / 2 + 6, cy + h1 / 2 + 4);
        ctx.fillText("C", cx + w1 / 2 + 6, cy - h1 / 2 - 4);
        drawBadge(ctx, cx, cy, "δ_AC = " + fmt(res.dAC, 3) + " mm", C.amber);

        if (st.mode === "free") {
          if (Math.abs(st.sx) > 2) {
            var sxCol = st.sx > 0 ? C.red : C.blue;
            if (st.sx > 0) drawArrow(ctx, cx + w1 / 2, cy, cx + w1 / 2 + 34, cy, sxCol, 2.2, 7);
            else drawArrow(ctx, cx + w1 / 2 + 34, cy, cx + w1 / 2, cy, sxCol, 2.2, 7);
          }
          if (Math.abs(st.sz) > 2) {
            var szCol = st.sz > 0 ? C.red : C.blue;
            if (st.sz > 0) drawArrow(ctx, cx, cy - h1 / 2, cx, cy - h1 / 2 - 30, szCol, 2.2, 7);
            else drawArrow(ctx, cx, cy - h1 / 2 - 30, cx, cy - h1 / 2, szCol, 2.2, 7);
          }
        }

        // Right: 3D Cube showing thickness & volume
        drawPanel(ctx, 438, 14, 308, H - 28, "3B KÜP: KALINLIK Δt & HACİM ε_v");
        var kx = 584, ky = 175;
        var cw = 90 + exScale * 0.6;
        var cd = 70 + ezScale * 0.6;
        var ch = clamp(44 + res.ey * 10000 * breath, 18, 72);
        var ox = 34, oy = -24;

        ctx.save();
        // Original cube wireframe
        ctx.strokeStyle = C.dim;
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(kx - 45, ky - 22, 90, 44);
        ctx.restore();

        // Deformed cube
        ctx.save();
        ctx.fillStyle = Math.abs(res.ev) < 1e-6 ? "rgba(95, 224, 158, 0.16)" : (res.ev > 0 ? "rgba(255, 77, 66, 0.16)" : "rgba(88, 185, 245, 0.16)");
        ctx.strokeStyle = C.ivory;
        ctx.lineWidth = 1.8;
        ctx.fillRect(kx - cw / 2, ky - ch / 2, cw, ch);
        ctx.strokeRect(kx - cw / 2, ky - ch / 2, cw, ch);
        // Top
        ctx.beginPath();
        ctx.moveTo(kx - cw / 2, ky - ch / 2); ctx.lineTo(kx - cw / 2 + ox, ky - ch / 2 + oy);
        ctx.lineTo(kx + cw / 2 + ox, ky - ch / 2 + oy); ctx.lineTo(kx + cw / 2, ky - ch / 2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Side
        ctx.beginPath();
        ctx.moveTo(kx + cw / 2, ky - ch / 2); ctx.lineTo(kx + cw / 2 + ox, ky - ch / 2 + oy);
        ctx.lineTo(kx + cw / 2 + ox, ky + ch / 2 + oy); ctx.lineTo(kx + cw / 2, ky + ch / 2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();

        drawBadge(ctx, 592, 66, "ε_y = " + fmt(res.ey * 1000, 2) + "‰ (Kalınlık)", C.ivory);
        drawBadge(ctx, 592, H - 38, "Hacim Değişimi ε_v = " + fmt(res.ev * 1000, 3) + "‰", Math.abs(res.ev) < 1e-6 ? C.green : C.amber);
      }
    });
  };

  // 5. sim-kayma-modulu
  REGISTRY["sim-kayma-modulu"] = function (container) {
    var A_SHEAR = 2000; // mm^2
    var B_LEN = 160;    // mm
    return createSimShell(container, {
      title: "Kayma Modülü G = E/[2(1+ν)] & Hacimsel Modül K",
      hint: "Blokun γ açısıyla paralelkenara dönüşmesini ve ν → 0,5'te K → ∞ sınırını gör",
      width: 760,
      height: 330,
      sliders: [
        { id: "V", label: "Kesme Kuvveti V (kN)", min: 20, max: 160, step: 2, def: 112, format: function (v) { return fmt(v, 0) + " kN"; } },
        { id: "E", label: "Elastisite Modülü E (GPa)", min: 70, max: 210, step: 5, def: 210, format: function (v) { return fmt(v, 0) + " GPa"; } },
        { id: "nu", label: "Poisson Oranı ν", min: 0.10, max: 0.48, step: 0.01, def: 0.30, format: function (v) { return fmt(v, 2); } }
      ],
      presets: [
        { label: "Hoca SD-2 (Çelik 210 GPa)", values: { V: 112, E: 210, nu: 0.30 } },
        { label: "Alüminyum (70 GPa, 0.33)", values: { V: 60, E: 70, nu: 0.33 } },
        { label: "Kauçuk Sınırı (ν=0.48)", values: { V: 60, E: 70, nu: 0.48 } }
      ],
      compute: function (st) {
        var E_MPa = st.E * 1000;
        var G_MPa = E_MPa / (2 * (1 + st.nu));
        var K_GPa = st.E / (3 * Math.max(0.02, 1 - 2 * st.nu));
        var tau = (st.V * 1000) / A_SHEAR;
        var gamma_rad = tau / G_MPa;
        var gamma_mrad = gamma_rad * 1000;
        var delta_mm = gamma_rad * B_LEN;
        return {
          G_MPa: G_MPa, K_GPa: K_GPa, tau: tau, gamma_mrad: gamma_mrad, delta_mm: delta_mm,
          metrics: [
            { label: "G (MPa)", value: fmt(G_MPa, 0) + " MPa", cls: "v-amber" },
            { label: "K (GPa)", value: fmt(K_GPa, 1) + " GPa", cls: st.nu >= 0.45 ? "v-led" : "v-mavi" },
            { label: "τ = V/A (MPa)", value: fmt(tau, 1) + " MPa", cls: "v-ok" },
            { label: "γ (mrad)", value: fmt(gamma_mrad, 3) + " mrad", cls: "v-amber" }
          ],
          comment: "<strong>KAYMA VE SIKIŞMA:</strong> <code>G = E / [2(1+ν)] = " + fmt(G_MPa, 0) + " MPa</code>. " + (st.nu >= 0.45 ? "<span style='color:#FF4D42'>Dikkat: ν → 0,5 yaklaşırken malzeme sıkıştırılamaz hale gelir ve K hızla sonsuza gider!</span>" : "Malzeme kayma kuvveti <code>V</code> altında <code>γ = " + fmt(gamma_mrad, 3) + " mrad</code> açıyla eğilir.")
        };
      },
      draw: function (ctx, W, H, st, t) {
        drawGrid(ctx, W, H, 24);
        var res = this.compute(st);
        var osc = 1 + 0.06 * Math.sin(t * 3.5);

        // Left: Sheared parallelogram
        drawPanel(ctx, 14, 14, 356, H - 28, "KAYMA DEFORMASYONU (AD SABİT · V YÜKÜ)");
        var x0 = 96, y0 = 104, bw = 175, bh = 122;
        var drop = clamp(res.gamma_mrad * 14 * osc, 4, 58);

        drawWallHatch(ctx, x0, y0 - 16, y0 + bh + 18, -1);

        // Dashed original
        ctx.save();
        ctx.strokeStyle = C.dim;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(x0, y0, bw, bh);
        ctx.restore();

        // Parallelogram
        ctx.save();
        ctx.fillStyle = "rgba(246, 190, 92, 0.14)";
        ctx.strokeStyle = C.ivory;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0 + bw, y0 + drop);
        ctx.lineTo(x0 + bw, y0 + bh + drop);
        ctx.lineTo(x0, y0 + bh);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Angle gamma arc
        ctx.save();
        ctx.strokeStyle = C.amber;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x0, y0, 44, 0, Math.atan2(drop, bw));
        ctx.stroke();
        ctx.fillStyle = C.amber;
        ctx.font = "700 11px " + FONT_MONO;
        ctx.fillText("γ=" + fmt(res.gamma_mrad, 2) + " mrad", x0 + 50, y0 + 18);
        ctx.restore();

        drawArrow(ctx, x0 + bw + 14, y0 + drop - 34, x0 + bw + 14, y0 + drop + 28, C.red, 2.8, 8);
        drawBadge(ctx, x0 + bw + 14, y0 + drop - 46, "V = " + fmt(st.V, 0) + " kN", C.red);
        drawBadge(ctx, 192, H - 38, "δ_düşey = " + fmt(res.delta_mm, 3) + " mm", C.green);

        // Right: Plot G/E and K/E vs nu
        drawPanel(ctx, 384, 14, 362, H - 28, "G/E VE K/E ORANLARI vs POISSON ν");
        var px0 = 432, py0 = H - 54, pw = 290, ph = 206;

        ctx.strokeStyle = C.dim;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px0, py0 - ph); ctx.lineTo(px0, py0); ctx.lineTo(px0 + pw, py0);
        ctx.stroke();

        // Asymptote at nu = 0.5
        var xAsym = px0 + pw;
        ctx.save();
        ctx.strokeStyle = C.red;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(xAsym, py0 - ph); ctx.lineTo(xAsym, py0);
        ctx.stroke();
        ctx.fillStyle = C.red;
        ctx.font = "700 10px " + FONT_MONO;
        ctx.fillText("ν=0,5 (K→∞)", xAsym - 78, py0 - ph + 12);
        ctx.restore();

        function nuToX(n) { return px0 + (n / 0.5) * pw; }
        function ratioToY(r) { return py0 - clamp(r / 3.0, 0, 1) * ph; }

        // K/E curve
        ctx.save();
        ctx.strokeStyle = C.blue;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (var n = 0; n <= 0.49; n += 0.005) {
          var ke = 1 / (3 * (1 - 2 * n));
          var x = nuToX(n), y = ratioToY(ke);
          if (n === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // G/E curve
        ctx.strokeStyle = C.amber;
        ctx.beginPath();
        for (var n2 = 0; n2 <= 0.49; n2 += 0.01) {
          var ge = 1 / (2 * (1 + n2));
          var x2 = nuToX(n2), y2 = ratioToY(ge);
          if (n2 === 0) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
        }
        ctx.stroke();
        ctx.restore();

        // Current dots
        var curX = nuToX(st.nu);
        var curGE = 1 / (2 * (1 + st.nu));
        var curKE = 1 / (3 * (1 - 2 * st.nu));
        ctx.save();
        ctx.strokeStyle = C.muted;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(curX, py0); ctx.lineTo(curX, py0 - ph);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = C.amber;
        ctx.beginPath(); ctx.arc(curX, ratioToY(curGE), 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = C.blue;
        ctx.beginPath(); ctx.arc(curX, ratioToY(curKE), 5.5, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = C.blue;
        ctx.font = "700 10.5px " + FONT_MONO;
        ctx.fillText("K/E = " + fmt(curKE, 2), px0 + 10, 62);
        ctx.fillStyle = C.amber;
        ctx.fillText("G/E = " + fmt(curGE, 2), px0 + 10, 78);
        ctx.fillStyle = C.muted;
        ctx.fillText("ν = " + fmt(st.nu, 2), curX - 18, py0 + 14);
      }
    });
  };

  // 6. sim-strain-gauge
  REGISTRY["sim-strain-gauge"] = function (container) {
    return createSimShell(container, {
      title: "Strain Gauge & Wheatstone Köprüsü Simülatörü",
      hint: "Çeyrek köprünün ısıdan etkilendiğini, Yarım ve Tam köprünün ısıyı nasıl iptal ettiğini izle",
      width: 760,
      height: 330,
      defaultMode: "quarter",
      modes: [
        { id: "quarter", label: "Çeyrek Köprü (1 Aktif)" },
        { id: "half", label: "Yarım Köprü (2 Aktif)" },
        { id: "full", label: "Tam Köprü (4 Aktif)" }
      ],
      sliders: [
        { id: "F", label: "Kuvvet F (N)", min: 0, max: 100, step: 1, def: 50, format: function (v) { return fmt(v, 0) + " N"; } },
        { id: "dT", label: "Isı Sapması ΔT (°C)", min: 0, max: 40, step: 1, def: 0, format: function (v) { return "+" + fmt(v, 0) + " °C"; } }
      ],
      presets: [
        { label: "Normal Ölçüm", mode: "quarter", values: { F: 50, dT: 0 } },
        { label: "Isı Etkisi (+30°C) — Çeyrek Bozulur!", mode: "quarter", values: { F: 50, dT: 30 } },
        { label: "Tam Köprü +30°C (Temiz!)", mode: "full", values: { F: 50, dT: 30 } }
      ],
      compute: function (st) {
        var eMech = st.F * 12; // microstrain
        var eTherm = st.dT * 15; // apparent thermal microstrain
        var factor = st.mode === "quarter" ? 1 : (st.mode === "half" ? 2 : 4);
        var err = st.mode === "quarter" ? eTherm : 0;
        var outMicro = factor * eMech + err;
        var mvPerV = outMicro * 0.001; // assuming GF=2 -> mV/V = (factor*eMech+err)*2e-3/4 -> scaled display
        var hasErr = err > 0.5;
        return {
          eMech: eMech, eTherm: eTherm, factor: factor, err: err, outMicro: outMicro, mvPerV: mvPerV, hasErr: hasErr,
          metrics: [
            { label: "Gerçek Mekanik ε", value: fmt(eMech, 0) + " με", cls: "v-ok" },
            { label: "Isıl Hata Payı", value: hasErr ? "+" + fmt(err, 0) + " με (HATA!)" : "0 με (İPTAL)", cls: hasErr ? "v-led" : "v-ok" },
            { label: "Köprü Kazancı", value: factor + "× Sinyal", cls: "v-mavi" },
            { label: "Okunan Toplam", value: fmt(outMicro, 0) + " με", cls: hasErr ? "v-led" : "v-amber" }
          ],
          comment: st.mode === "quarter"
            ? (hasErr ? "<strong style='color:#FF4D42'>ISI HATASI:</strong> Çeyrek köprüde tek aktif pul hem mekanik uzamayı hem ısıl genleşmeyi okur; <code>+" + fmt(err, 0) + " με</code> sahte gerinim eklenir!" : "<strong>ÇEYREK KÖPRÜ:</strong> Tek aktif direnç R1 çalışıyor. Sıcaklık sabitken doğru ölçer ama ΔT gelirse sapıtır.")
            : (st.mode === "half"
              ? "<strong>YARIM KÖPRÜ (2× KAZANÇ & ISI İPTALİ):</strong> Üstte <code>+ε + ε_T</code>, altta <code>-ε + ε_T</code> komşu kollara konunca fark devresi ısıyı sıfırlar: <code>(ε+ε_T) - (-ε+ε_T) = 2ε</code>!"
              : "<strong>TAM KÖPRÜ (4× KAZANÇ & SIFIR ISI HATASI):</strong> 4 aktif pul simetrik yerleşir; sinyal 4 katına çıkar ve sıcaklık değişimi matematiksel olarak tamamen yok edilir.")
        };
      },
      draw: function (ctx, W, H, st, t) {
        drawGrid(ctx, W, H, 24);
        var res = this.compute(st);
        var pulse = 0.5 + 0.5 * Math.sin(t * 5);

        // Left: Cantilever Beam + Gauges
        drawPanel(ctx, 14, 14, 360, H - 28, "ANKASTRE KİRİŞ & STRAIN GAUGE PULLARI");
        var wx = 52, by = 160, bl = 266;
        drawWallHatch(ctx, wx, by - 48, by + 48, -1);

        var tipDefl = (st.F / 100) * 38 + (st.dT / 40) * 3;
        ctx.save();
        ctx.strokeStyle = C.ivory;
        ctx.lineWidth = 20;
        ctx.lineCap = "butt";
        ctx.beginPath();
        ctx.moveTo(wx, by);
        ctx.quadraticCurveTo(wx + bl * 0.55, by + tipDefl * 0.15, wx + bl, by + tipDefl);
        ctx.stroke();
        ctx.strokeStyle = "#1E252D";
        ctx.lineWidth = 14;
        ctx.stroke();
        ctx.restore();

        // Top gauge(s)
        var gx = wx + 56, gyTop = by - 12;
        ctx.fillStyle = C.amber;
        ctx.fillRect(gx, gyTop - 5, 36, 6);
        ctx.fillStyle = C.red;
        ctx.font = "700 10px " + FONT_MONO;
        ctx.fillText("R1 (+ε)", gx, gyTop - 12);

        if (st.mode === "full") {
          ctx.fillStyle = C.amber;
          ctx.fillRect(gx + 44, gyTop - 4, 36, 6);
          ctx.fillStyle = C.red;
          ctx.fillText("R3 (+ε)", gx + 44, gyTop - 12);
        }

        // Bottom gauge(s)
        if (st.mode !== "quarter") {
          ctx.fillStyle = C.blue;
          ctx.fillRect(gx, by + 10, 36, 6);
          ctx.fillText("R2 (-ε)", gx, by + 29);
        }
        if (st.mode === "full") {
          ctx.fillStyle = C.blue;
          ctx.fillRect(gx + 44, by + 11, 36, 6);
          ctx.fillText("R4 (-ε)", gx + 44, by + 29);
        }

        if (st.F > 0) {
          drawArrow(ctx, wx + bl - 8, by + tipDefl - 50, wx + bl - 8, by + tipDefl - 12, C.red, 2.6, 8);
          drawBadge(ctx, wx + bl - 16, by + tipDefl - 62, "F=" + fmt(st.F, 0) + " N", C.red);
        }
        if (st.dT > 0) {
          drawBadge(ctx, 188, 60, "SICAKLIK ΔT = +" + fmt(st.dT, 0) + " °C", C.amber);
        }
        drawBadge(ctx, 194, H - 38, "Gerçek ε = " + fmt(res.eMech, 0) + " με", C.green);

        // Right: Wheatstone Bridge Diamond
        drawPanel(ctx, 388, 14, 358, H - 28, "WHEATSTONE KÖPRÜSÜ & OKUMA");
        var cx = 567, cy = 152, d = 72;
        var topP = { x: cx, y: cy - d }, botP = { x: cx, y: cy + d };
        var leftP = { x: cx - d, y: cy }, rightP = { x: cx + d, y: cy };

        ctx.strokeStyle = C.muted;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(topP.x, topP.y); ctx.lineTo(leftP.x, leftP.y);
        ctx.lineTo(botP.x, botP.y); ctx.lineTo(rightP.x, rightP.y);
        ctx.closePath();
        ctx.stroke();

        // Bridge output line
        ctx.strokeStyle = res.hasErr ? C.red : C.green;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(leftP.x + 14, leftP.y);
        ctx.lineTo(rightP.x - 14, rightP.y);
        ctx.stroke();
        ctx.setLineDash([]);

        function drawResistor(x, y, label, active, col) {
          ctx.save();
          ctx.fillStyle = active ? col : C.panel;
          ctx.strokeStyle = active ? col : C.dim;
          ctx.lineWidth = 2;
          if (active) {
            ctx.shadowColor = col;
            ctx.shadowBlur = 6 + pulse * 6;
          }
          ctx.fillRect(x - 16, y - 10, 32, 20);
          ctx.strokeRect(x - 16, y - 10, 32, 20);
          ctx.shadowBlur = 0;
          ctx.fillStyle = active ? C.bg : C.muted;
          ctx.font = "700 10.5px " + FONT_MONO;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(label, x, y);
          ctx.restore();
        }

        var actR1 = true;
        var actR2 = st.mode !== "quarter";
        var actR3 = st.mode === "full";
        var actR4 = st.mode === "full";

        drawResistor((topP.x + leftP.x) / 2, (topP.y + leftP.y) / 2, "R1+", actR1, C.red);
        drawResistor((leftP.x + botP.x) / 2, (leftP.y + botP.y) / 2, "R2-", actR2, C.blue);
        drawResistor((botP.x + rightP.x) / 2, (botP.y + rightP.y) / 2, "R3+", actR3, C.red);
        drawResistor((topP.x + rightP.x) / 2, (topP.y + rightP.y) / 2, "R4-", actR4, C.blue);

        drawBadge(ctx, cx, cy, "V_out: " + fmt(res.outMicro, 0) + " με", res.hasErr ? C.red : C.green);
        drawBadge(ctx, cx, H - 38, res.hasErr ? "HATA: +" + fmt(res.err, 0) + " με Isıl Sapma!" : "TEMİZ OKUMA (" + res.factor + "× Kazanç)", res.hasErr ? C.red : C.green);
      }
    });
  };

  // 7. sim-burulma-temel
  REGISTRY["sim-burulma-temel"] = function (container) {
    var G_MPa = 27000; // Aluminum default
    return createSimShell(container, {
      title: "3D Şaft Burulması: Helis Çizgiler & Lineer τ(r) Dağılımı",
      hint: "İç çekirdeği boşaltınca ağırlığın hızla düştüğünü, J ve τ_max'ın çok az değiştiğini gör",
      width: 760,
      height: 330,
      sliders: [
        { id: "T", label: "Tork T (kN·m)", min: 0.05, max: 5.0, step: 0.01, def: 0.133, format: function (v) { return fmt(v, 3) + " kN·m"; } },
        { id: "D", label: "Dış Çap D (mm)", min: 20, max: 80, step: 1, def: 30, format: function (v) { return fmt(v, 0) + " mm"; } },
        { id: "d", label: "İç Çap d (mm)", min: 0, max: 60, step: 0.2, def: 0, format: function (v) { return fmt(v, 1) + " mm"; } },
        { id: "L", label: "Boy L (m)", min: 0.5, max: 3.0, step: 0.1, def: 1.5, format: function (v) { return fmt(v, 1) + " m"; } }
      ],
      presets: [
        { label: "Son Ders P7 · Dolu Al (30 mm)", values: { T: 0.133, D: 30, d: 0, L: 1.5 } },
        { label: "Son Ders P7 · Boşluklu Pirinç (25/15.2)", values: { T: 0.133, D: 25, d: 15.2, L: 1.5 } },
        { label: "Büyük Boşluklu Şaft (72/54)", values: { T: 2.5, D: 72, d: 54, L: 1.5 } }
      ],
      onUpdate: function (st) {
        if (st.d > st.D - 4) st.d = Math.max(0, st.D - 4);
      },
      compute: function (st) {
        var dSafe = clamp(st.d, 0, Math.max(0, st.D - 4));
        var J = (Math.PI / 32) * (Math.pow(st.D, 4) - Math.pow(dSafe, 4));
        var rOut = st.D / 2;
        var tauMax = safeDiv(st.T * 1e6 * rOut, J, 0);
        var phiDeg = rad2deg(safeDiv(st.T * 1e6 * (st.L * 1000), G_MPa * J, 0));
        var weightSave = (Math.pow(dSafe / st.D, 2)) * 100;
        return {
          dSafe: dSafe, J: J, tauMax: tauMax, phiDeg: phiDeg, weightSave: weightSave,
          metrics: [
            { label: "J (mm⁴)", value: fmt(J / 1000, 1) + "×10³", cls: "v-mavi" },
            { label: "τ_max (MPa)", value: fmt(tauMax, 1) + " MPa", cls: tauMax > 80 ? "v-led" : "v-amber" },
            { label: "φ (derece)", value: fmt(phiDeg, 2) + "°", cls: "v-ok" },
            { label: "Ağırlık Tasarrufu", value: "%" + fmt(weightSave, 1), cls: "v-ok" }
          ],
          comment: "<strong>BURULMA VERİMLİLİĞİ:</strong> Merkeze yakın malzeme neredeyse hiç yük taşımaz (<code>τ(0)=0</code>). İç çapı <code>" + fmt(dSafe, 1) + " mm</code> açınca ağırlıktan <strong>%" + fmt(weightSave, 1) + "</strong> tasarruf edilirken <code>τ_max = " + fmt(tauMax, 1) + " MPa</code>."
        };
      },
      draw: function (ctx, W, H, st, t) {
        drawGrid(ctx, W, H, 24);
        var res = this.compute(st);

        // Left: 3D Twisting Cylinder
        drawPanel(ctx, 14, 14, 444, H - 28, "3D ŞAFT BURULMASI: HELİS LİFLER & AÇI φ");
        var sx = 74, ex = 382, cy = 166;
        var rad = clamp(st.D * 0.72, 24, 58);
        var innerRad = rad * (res.dSafe / st.D);
        var twistVis = clamp(res.phiDeg * 0.035, 0.08, 1.35) * (0.94 + 0.06 * Math.sin(t * 2.5));

        drawWallHatch(ctx, sx, cy - rad - 18, cy + rad + 18, -1);

        // Cylinder body fill
        ctx.save();
        var grad = ctx.createLinearGradient(0, cy - rad, 0, cy + rad);
        grad.addColorStop(0, "rgba(88, 185, 245, 0.16)");
        grad.addColorStop(0.5, "rgba(232, 226, 213, 0.08)");
        grad.addColorStop(1, "rgba(246, 190, 92, 0.16)");
        ctx.fillStyle = grad;
        ctx.fillRect(sx, cy - rad, ex - sx, 2 * rad);
        ctx.strokeStyle = C.ivory;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(sx, cy - rad); ctx.lineTo(ex, cy - rad);
        ctx.moveTo(sx, cy + rad); ctx.lineTo(ex, cy + rad);
        ctx.stroke();
        ctx.restore();

        // Helical lines twisting along length
        for (var li = -2; li <= 2; li++) {
          var th0 = li * 0.45;
          ctx.save();
          ctx.strokeStyle = li === 0 ? C.amber : C.muted;
          ctx.lineWidth = li === 0 ? 2.2 : 1.1;
          ctx.beginPath();
          for (var u = 0; u <= 1.001; u += 0.04) {
            var px = sx + u * (ex - sx);
            var th = th0 + u * twistVis;
            var py = cy + Math.sin(th) * rad;
            if (u === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.restore();
        }

        // End face ellipse + hollow bore
        ctx.save();
        ctx.fillStyle = "rgba(18, 21, 25, 0.85)";
        ctx.strokeStyle = C.ivory;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(ex, cy, rad * 0.34, rad, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (innerRad > 2) {
          ctx.fillStyle = C.bg;
          ctx.strokeStyle = C.blue;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(ex, cy, innerRad * 0.34, innerRad, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        // Radius vector showing phi
        ctx.strokeStyle = C.green;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ex, cy);
        ctx.lineTo(ex + Math.cos(twistVis) * rad * 0.34, cy + Math.sin(twistVis) * rad);
        ctx.stroke();
        ctx.restore();

        drawMomentArc(ctx, ex + 26, cy, 34, false, C.red, 2.4);
        drawBadge(ctx, ex - 20, 62, "T = " + fmt(st.T, 2) + " kN·m", C.red);
        drawBadge(ctx, 232, H - 38, "φ = " + fmt(res.phiDeg, 2) + "° · L = " + fmt(st.L, 1) + " m", C.green);

        // Right: Linear tau(r) distribution
        drawPanel(ctx, 470, 14, 276, H - 28, "KESİTTE LİNEER τ(r) = T·r / J");
        var cx = 608, rcy = 166;
        var Rpx = 78;
        var rInPx = Rpx * (res.dSafe / st.D);

        ctx.save();
        ctx.fillStyle = "rgba(246, 190, 92, 0.12)";
        ctx.strokeStyle = C.ivory;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, rcy, Rpx, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (rInPx > 2) {
          ctx.fillStyle = C.bg;
          ctx.strokeStyle = C.blue;
          ctx.beginPath();
          ctx.arc(cx, rcy, rInPx, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();

        // Linear vector arrows from r_in to R_out
        for (var k = 1; k <= 4; k++) {
          var frac = (rInPx + (Rpx - rInPx) * (k / 4)) / Rpx;
          var rCur = frac * Rpx;
          var aLen = frac * 34;
          drawArrow(ctx, cx + rCur, rcy + aLen * 0.4, cx + rCur, rcy - aLen * 0.6, k === 4 ? C.red : C.amber, k === 4 ? 2.6 : 1.6, 6);
        }
        // Triangle profile line
        ctx.strokeStyle = C.red;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx, rcy);
        ctx.lineTo(cx + Rpx, rcy - 30);
        ctx.stroke();

        drawBadge(ctx, cx, H - 38, "τ_max = " + fmt(res.tauMax, 1) + " MPa (En Dışta)", res.tauMax > 80 ? C.red : C.amber);
      }
    });
  };

  // 8. sim-burulma-kompozit
  REGISTRY["sim-burulma-kompozit"] = function (container) {
    var D_OUT = 72;
    var G_AL = 27; // GPa
    var L_MM = 2500;
    return createSimShell(container, {
      title: "Hiperstatik Kompozit (P8) & Seri Şaft (P7) Laboratuvarı",
      hint: "Paralelde sert malzeme daha büyük tork kapar; ara yüzeyde τ(r) aniden sıçrar!",
      width: 760,
      height: 330,
      defaultMode: "composite",
      modes: [
        { id: "composite", label: "İç İçe Kompozit (P8: φ₁=φ₂)" },
        { id: "series", label: "Seri Şaft (P7: T₁=T₂)" }
      ],
      sliders: [
        { id: "T", label: "Tork T (kN·m)", min: 1, max: 8, step: 0.1, def: 4, format: function (v) { return fmt(v, 1) + " kN·m"; } },
        { id: "di", label: "Çekirdek Çapı d_iç (mm)", min: 30, max: 62, step: 1, def: 54, format: function (v) { return fmt(v, 0) + " mm"; } },
        { id: "Gc", label: "G_çekirdek (GPa)", min: 27, max: 100, step: 1, def: 77, format: function (v) { return fmt(v, 0) + " GPa"; } }
      ],
      presets: [
        { label: "Son Ders P8 (4 kN·m, 54/72 mm)", mode: "composite", values: { T: 4, di: 54, Gc: 77 } },
        { label: "Eşit Malzeme (G=77/77)", mode: "composite", values: { T: 4, di: 54, Gc: 27 } },
        { label: "Seri Mod · P7", mode: "series", values: { T: 2.0, di: 44, Gc: 77 } }
      ],
      compute: function (st) {
        var Jc = (Math.PI / 32) * Math.pow(st.di, 4);
        var Jout = (Math.PI / 32) * Math.pow(D_OUT, 4);
        var Ja = Jout - Jc;
        if (st.mode === "composite") {
          var k1 = st.Gc * Jc;
          var k2 = G_AL * Ja;
          var Tc = st.T * safeDiv(k1, k1 + k2, 0.5);
          var Ta = st.T - Tc;
          var tauC = safeDiv(Tc * 1e6 * (st.di / 2), Jc, 0);
          var tauA = safeDiv(Ta * 1e6 * (D_OUT / 2), Ja, 0);
          var tauA_inner = tauA * (st.di / D_OUT);
          var phi = rad2deg(safeDiv(st.T * 1e6 * L_MM, (k1 + k2) * 1000, 0));
          return {
            Tc: Tc, Ta: Ta, tauC: tauC, tauA: tauA, tauA_inner: tauA_inner, phi: phi,
            pctC: safeDiv(Tc * 100, st.T, 50),
            metrics: [
              { label: "T_çekirdek / T_al", value: fmt(Tc, 2) + " / " + fmt(Ta, 2) + " kN·m", cls: "v-mavi" },
              { label: "τ_çekirdek (MPa)", value: fmt(tauC, 1) + " MPa", cls: "v-led" },
              { label: "τ_al (MPa)", value: fmt(tauA, 1) + " MPa", cls: "v-amber" },
              { label: "φ_A (derece)", value: fmt(phi, 2) + "°", cls: "v-ok" }
            ],
            comment: "<strong>KOMPOZİT PAYLAŞIMI (φ₁=φ₂):</strong> Çekirdek daha rijit olduğu için torkun <strong>%" + fmt(safeDiv(Tc * 100, st.T, 50), 1) + "</strong>'ini kapar! Ara yüzeyde <code>r = " + fmt(st.di / 2, 1) + " mm</code> noktasında gerilme <code>" + fmt(tauC, 1) + " → " + fmt(tauA_inner, 1) + " MPa</code>'ya zıplar."
          };
        } else {
          // Series: Segment 1 (Core mat, d=di, L=0.75m) + Segment 2 (Al, D=72mm, L=0.75m), T1=T2=T
          var tau1 = safeDiv(st.T * 1e6 * (st.di / 2), Jc, 0);
          var tau2 = safeDiv(st.T * 1e6 * (D_OUT / 2), Jout, 0);
          var phi1 = rad2deg(safeDiv(st.T * 1e6 * 750, st.Gc * 1000 * Jc, 0));
          var phi2 = rad2deg(safeDiv(st.T * 1e6 * 750, G_AL * 1000 * Jout, 0));
          var phiTot = phi1 + phi2;
          return {
            Tc: st.T, Ta: st.T, tauC: tau1, tauA: tau2, phi1: phi1, phi2: phi2, phi: phiTot,
            metrics: [
              { label: "T₁ = T₂ (Seri)", value: fmt(st.T, 2) + " kN·m", cls: "v-amber" },
              { label: "τ₁ Çekirdek", value: fmt(tau1, 1) + " MPa", cls: tau1 > 100 ? "v-led" : "v-mavi" },
              { label: "τ₂ Alüminyum", value: fmt(tau2, 1) + " MPa", cls: "v-amber" },
              { label: "φ_toplam = φ₁+φ₂", value: fmt(phiTot, 2) + "°", cls: "v-ok" }
            ],
            comment: "<strong>SERİ ŞAFT (T₁ = T₂ = T):</strong> Uç uca bağlı iki şaft aynı torku taşır; toplam dönme açısı toplanır: <code>φ = " + fmt(phi1, 2) + "° + " + fmt(phi2, 2) + "° = " + fmt(phiTot, 2) + "°</code>."
          };
        }
      },
      draw: function (ctx, W, H, st, t) {
        drawGrid(ctx, W, H, 24);
        var res = this.compute(st);
        var rotOsc = 0.08 * Math.sin(t * 2.5);

        if (st.mode === "composite") {
          drawPanel(ctx, 14, 14, 340, H - 28, "EŞ MERKEZLİ KOMPOZİT KESİT & TORK PAYI");
          var cx = 184, cy = 152;
          var rOut = 74;
          var rIn = rOut * (st.di / D_OUT);

          // Al outer ring
          ctx.save();
          ctx.fillStyle = "rgba(246, 190, 92, 0.16)";
          ctx.strokeStyle = C.amber;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, rOut, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Steel inner core
          ctx.fillStyle = "rgba(88, 185, 245, 0.25)";
          ctx.strokeStyle = C.blue;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, rIn, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Rotating radial reference line (same angle phi1=phi2!)
          ctx.strokeStyle = C.green;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(rotOsc - 0.5) * rOut, cy + Math.sin(rotOsc - 0.5) * rOut);
          ctx.stroke();
          ctx.restore();

          // Torque split bar
          var bx = 42, by = 246, bw = 284, bh = 18;
          var wC = bw * (res.pctC / 100);
          ctx.fillStyle = C.blue;
          ctx.fillRect(bx, by, wC, bh);
          ctx.fillStyle = C.amber;
          ctx.fillRect(bx + wC, by, bw - wC, bh);
          ctx.strokeStyle = C.ivory;
          ctx.strokeRect(bx, by, bw, bh);
          ctx.fillStyle = C.ivory;
          ctx.font = "700 10.5px " + FONT_MONO;
          ctx.fillText("Çekirdek: %" + fmt(res.pctC, 0), bx, by + 32);
          ctx.fillStyle = C.amber;
          ctx.fillText("Al Kılıf: %" + fmt(100 - res.pctC, 0), bx + 170, by + 32);

          // Right: Radial tau(r) jump plot
          drawPanel(ctx, 368, 14, 378, H - 28, "RADYAL τ(r) GRAFİĞİ (ARA YÜZEY SIÇRAMASI)");
          var px0 = 414, py0 = H - 56, pw = 294, ph = 200;
          ctx.strokeStyle = C.dim;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(px0, py0 - ph); ctx.lineTo(px0, py0); ctx.lineTo(px0 + pw, py0);
          ctx.stroke();

          var maxTau = Math.max(res.tauC, res.tauA, 60);
          var xInt = px0 + (st.di / D_OUT) * pw;
          var xEnd = px0 + pw;
          var yC = py0 - (res.tauC / maxTau) * (ph - 22);
          var yA1 = py0 - (res.tauA_inner / maxTau) * (ph - 22);
          var yA2 = py0 - (res.tauA / maxTau) * (ph - 22);

          // Core ramp
          ctx.strokeStyle = C.blue;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(px0, py0);
          ctx.lineTo(xInt, yC);
          ctx.stroke();

          // Vertical jump dashed
          ctx.save();
          ctx.strokeStyle = C.red;
          ctx.setLineDash([4, 3]);
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(xInt, yC);
          ctx.lineTo(xInt, yA1);
          ctx.stroke();
          ctx.restore();

          // Al ramp
          ctx.strokeStyle = C.amber;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(xInt, yA1);
          ctx.lineTo(xEnd, yA2);
          ctx.stroke();

          drawBadge(ctx, xInt, yC - 16, "τ_çek=" + fmt(res.tauC, 1), C.blue);
          drawBadge(ctx, xEnd - 34, yA2 - 16, "τ_al=" + fmt(res.tauA, 1), C.amber);
        } else {
          // Series Shaft View
          drawPanel(ctx, 14, 14, 732, H - 28, "SERİ ŞAFT (T₁ = T₂ = " + fmt(st.T, 1) + " kN·m · φ_toplam = φ₁ + φ₂)");
          var sx = 86, cy = 166;
          drawWallHatch(ctx, sx, cy - 56, cy + 56, -1);

          var r1 = clamp(st.di * 0.65, 16, 44);
          var r2 = 46;
          // Seg 1
          ctx.fillStyle = "rgba(88, 185, 245, 0.2)";
          ctx.strokeStyle = C.blue;
          ctx.lineWidth = 2;
          ctx.fillRect(sx, cy - r1, 250, 2 * r1);
          ctx.strokeRect(sx, cy - r1, 250, 2 * r1);
          // Seg 2
          ctx.fillStyle = "rgba(246, 190, 92, 0.16)";
          ctx.strokeStyle = C.amber;
          ctx.fillRect(sx + 250, cy - r2, 260, 2 * r2);
          ctx.strokeRect(sx + 250, cy - r2, 260, 2 * r2);

          drawMomentArc(ctx, sx + 536, cy, 34, false, C.red, 2.5);
          drawBadge(ctx, sx + 125, cy, "Parça 1: φ₁=" + fmt(res.phi1, 2) + "°", C.blue);
          drawBadge(ctx, sx + 380, cy, "Parça 2: φ₂=" + fmt(res.phi2, 2) + "°", C.amber);
          drawBadge(ctx, 380, H - 40, "Toplam Dönme φ = " + fmt(res.phi, 2) + "°", C.green);
        }
      }
    });
  };

  // 9. sim-disli-guc
  REGISTRY["sim-disli-guc"] = function (container) {
    var TAU_ALLOW = 75.0;
    var D_AB = 16;
    var D_EF = 28;
    return createSimShell(container, {
      title: "Dönen 4 Dişli · 3 Şaft Güç İletimi (Son Ders P9)",
      hint: "Devir düştükçe tork i = 2,5 kat artar; önce ara şaft CD 75 MPa sınırına dayanır!",
      width: 760,
      height: 335,
      sliders: [
        { id: "P", label: "Motor Gücü P (kW)", min: 2, max: 12, step: 0.05, def: 7.11, format: function (v) { return fmt(v, 2) + " kW"; } },
        { id: "f", label: "Motor Frekansı f (Hz)", min: 10, max: 40, step: 1, def: 24, format: function (v) { return fmt(v, 0) + " Hz"; } },
        { id: "dCD", label: "Ara Şaft d_CD (mm)", min: 16, max: 26, step: 0.5, def: 20, format: function (v) { return fmt(v, 1) + " mm"; } }
      ],
      presets: [
        { label: "Son Ders P9 Sınır (7,11 kW)", values: { P: 7.11, f: 24, dCD: 20 } },
        { label: "Aşırı Yük (9,5 kW — CD Kırılır!)", values: { P: 9.5, f: 24, dCD: 20 } },
        { label: "Frekansı 2× Artır (Tork Yarıya İner!)", values: { P: 7.11, f: 40, dCD: 20 } }
      ],
      compute: function (st) {
        var omegaAB = 2 * Math.PI * st.f;
        var TAB = (st.P * 1000) / omegaAB;
        var TCD = 2.5 * TAB;
        var TEF = 6.25 * TAB;
        function shaftTau(T_Nm, d_mm) {
          return safeDiv(16 * (T_Nm * 1000), Math.PI * Math.pow(d_mm, 3), 0);
        }
        var tauAB = shaftTau(TAB, D_AB);
        var tauCD = shaftTau(TCD, st.dCD);
        var tauEF = shaftTau(TEF, D_EF);
        var failCD = tauCD > TAU_ALLOW + 0.1;
        return {
          TAB: TAB, TCD: TCD, TEF: TEF, tauAB: tauAB, tauCD: tauCD, tauEF: tauEF, failCD: failCD,
          metrics: [
            { label: "T_AB / T_CD / T_EF", value: fmt(TAB, 1) + " / " + fmt(TCD, 1) + " / " + fmt(TEF, 0) + " N·m", cls: "v-amber" },
            { label: "τ_AB (MPa)", value: fmt(tauAB, 1) + " MPa", cls: tauAB > TAU_ALLOW ? "v-led" : "v-ok" },
            { label: "τ_CD (MPa — Darboğaz)", value: fmt(tauCD, 1) + " MPa", cls: failCD ? "v-led" : "v-ok" },
            { label: "τ_EF (MPa)", value: fmt(tauEF, 1) + " MPa", cls: tauEF > TAU_ALLOW ? "v-led" : "v-mavi" }
          ],
          comment: failCD
            ? "<strong style='color:#FF4D42'>DARBOĞAZ AŞILDI:</strong> CD şaftındaki tork motorun 2,5 katıdır (<code>" + fmt(TCD, 1) + " N·m</code>). <code>τ_CD = " + fmt(tauCD, 1) + " MPa > 75 MPa</code> olduğu için sistem CD'den kırılır!"
            : "<strong>GÜÇ İLETİMİ DENGESİ:</strong> Aynı güçte hız her kademede <code>2,5×</code> düşerken tork <code>2,5×</code> büyür. CD şaftı <code>" + fmt(tauCD, 1) + " / 75,0 MPa</code> ile çalışıyor."
        };
      },
      draw: function (ctx, W, H, st, t) {
        drawGrid(ctx, W, H, 24);
        var res = this.compute(st);

        drawPanel(ctx, 14, 14, 732, H - 28, "4 DİŞLİ · 3 ŞAFT GÜÇ İLETİMİ (i₁ = 150/60 = 2,5 · i₂ = 2,5)");

        function drawGear(cx, cy, r, teeth, ang, color, label) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(ang);
          ctx.fillStyle = "rgba(23, 27, 32, 0.9)";
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (var i = 0; i < teeth; i++) {
            var a0 = (i / teeth) * Math.PI * 2;
            var a1 = ((i + 0.35) / teeth) * Math.PI * 2;
            var a2 = ((i + 0.5) / teeth) * Math.PI * 2;
            var a3 = ((i + 0.85) / teeth) * Math.PI * 2;
            var ri = r - 4, ro = r + 5;
            if (i === 0) ctx.moveTo(Math.cos(a0) * ri, Math.sin(a0) * ri);
            else ctx.lineTo(Math.cos(a0) * ri, Math.sin(a0) * ri);
            ctx.lineTo(Math.cos(a1) * ro, Math.sin(a1) * ro);
            ctx.lineTo(Math.cos(a2) * ro, Math.sin(a2) * ro);
            ctx.lineTo(Math.cos(a3) * ri, Math.sin(a3) * ri);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Spokes
          ctx.beginPath();
          ctx.moveTo(-r + 8, 0); ctx.lineTo(r - 8, 0);
          ctx.moveTo(0, -r + 8); ctx.lineTo(0, r - 8);
          ctx.stroke();
          ctx.restore();

          drawPin(ctx, cx, cy, 5, color);
          ctx.fillStyle = color;
          ctx.font = "700 10.5px " + FONT_MONO;
          ctx.textAlign = "center";
          ctx.fillText(label, cx, cy - r - 12);
          ctx.textAlign = "left";
        }

        var speed = (st.f / 24) * 3.2;
        var aB = t * speed;
        var aCD = -aB / 2.5;
        var aC = aCD + Math.PI / 30;
        var aD = aCD;
        var aE = -aD / 2.5 + Math.PI / 30;

        // Horizontal shafts & gears (r = 26, R = 65 -> spacing = 91 px)
        var gBx = 160, gCy = 132;
        var gCx = gBx + 91, gDy = 132;
        var gDx = 400;
        var gEx = gDx + 91;

        // Shaft AB
        ctx.fillStyle = C.muted;
        ctx.fillRect(62, gCy - 6, gBx - 62, 12);
        drawBadge(ctx, 74, gCy - 24, "Motor A", C.green);

        // Shaft CD
        ctx.fillStyle = res.failCD ? C.red : C.amber;
        ctx.fillRect(gCx, gCy - 8, gDx - gCx, 16);

        // Shaft EF
        ctx.fillStyle = C.blue;
        ctx.fillRect(gEx, gCy - 10, 184, 20);
        drawBadge(ctx, 682, gCy - 26, "Makine F", C.blue);

        // Draw 4 gears with true relative rotation
        drawGear(gBx, gCy, 26, 12, aB, C.green, "B (r=60)");
        drawGear(gCx, gCy, 65, 30, aC, C.amber, "C (r=150)");
        drawGear(gDx, gCy, 26, 12, aD, res.failCD ? C.red : C.amber, "D (r=60)");
        drawGear(gEx, gCy, 65, 30, aE, C.blue, "E (r=150)");

        // Stress bars under each shaft
        function drawStressBar(x, y, w, title, tau) {
          var over = tau > TAU_ALLOW;
          var pct = clamp(tau / TAU_ALLOW, 0, 1.25);
          ctx.fillStyle = C.bg;
          ctx.strokeStyle = C.grid2;
          ctx.fillRect(x, y, w, 46);
          ctx.strokeRect(x, y, w, 46);
          ctx.fillStyle = over ? C.red : (pct > 0.85 ? C.amber : C.green);
          ctx.fillRect(x + 8, y + 24, clamp(pct, 0, 1) * (w - 16), 12);
          ctx.strokeStyle = C.ivory;
          ctx.strokeRect(x + 8, y + 24, w - 16, 12);
          ctx.fillStyle = over ? C.red : C.ivory;
          ctx.font = "700 10.5px " + FONT_MONO;
          ctx.fillText(title + ": " + fmt(tau, 1) + " / 75 MPa", x + 8, y + 15);
        }

        drawStressBar(44, 232, 204, "AB (d=16)", res.tauAB);
        drawStressBar(272, 232, 214, "CD (d=" + fmt(st.dCD, 0) + ")", res.tauCD);
        drawStressBar(510, 232, 204, "EF (d=28)", res.tauEF);
      }
    });
  };

  // 10. sim-vm-diyagram
  REGISTRY["sim-vm-diyagram"] = function (container) {
    return createSimShell(container, {
      title: "Canlı Kiriş Kesimi, V(x) & M(x) Diyagram Çizici",
      hint: "Tekil momentte M(x) dikey zıplar (CCW aşağı, CW yukarı); 4-nokta eğilmede V=0 iken saf eğilme görülür",
      width: 760,
      height: 360,
      defaultMode: "p6_ccw",
      modes: [
        { id: "p6_ccw", label: "P6 (CCW 30 kN·m · Aşağı Zıplar)" },
        { id: "p6_cw", label: "CW 30 kN·m (Yukarı Zıplar)" },
        { id: "pure_bend", label: "4-Nokta Basit Eğilme (V=0)" }
      ],
      sliders: [
        { id: "x", label: "Kesim Konumu x (m)", min: 0, max: 6.0, step: 0.05, def: 3.95, format: function (v) { return fmt(v, 2) + " m"; } },
        { id: "w", label: "Yayılı Yük w (kN/m)", min: 3, max: 15, step: 0.5, def: 9, format: function (v) { return fmt(v, 1) + " kN/m"; } },
        { id: "M0", label: "Tekil Moment M₀ (kN·m)", min: 0, max: 45, step: 1, def: 30, format: function (v) { return fmt(v, 0) + " kN·m"; } }
      ],
      presets: [
        { label: "Son Ders P6 · x=4⁻ (M=+26)", mode: "p6_ccw", values: { x: 3.95, w: 9, M0: 30 } },
        { label: "Son Ders P6 · x=4⁺ (M=-4)", mode: "p6_ccw", values: { x: 4.05, w: 9, M0: 30 } },
        { label: "CW Moment Yap (+16)", mode: "p6_cw", values: { x: 4.05, w: 9, M0: 30 } },
        { label: "Basit Eğilme (V=0)", mode: "pure_bend", values: { x: 3.0, w: 9, M0: 30 } }
      ],
      compute: function (st) {
        var L = 6.0;
        var RA, RB, Vfn, Mfn, Mmax;
        if (st.mode === "pure_bend") {
          var P = st.w * 2; // symmetric loads at x=1.5 and x=4.5
          RA = P; RB = P;
          Vfn = function (x) {
            if (x < 1.5) return P;
            if (x <= 4.5) return 0;
            return -P;
          };
          Mfn = function (x) {
            if (x < 1.5) return P * x;
            if (x <= 4.5) return P * 1.5;
            return P * (L - x);
          };
          Mmax = P * 1.5;
        } else {
          var signM = st.mode === "p6_ccw" ? -1 : 1; // CCW jumps down (-M0), CW jumps up (+M0)
          // 0-2 m UDL w => total W = 2*w at x=1m; moment at x=4m: +30 CCW gives +30 in sumMA=0
          // sumMA = -W*1 + (-signM)*M0 + RB*6 = 0 => RB = (2*w + signM*M0)/6
          RB = (2 * st.w + signM * st.M0) / 6;
          RA = 2 * st.w - RB;
          Vfn = function (x) {
            if (x <= 2) return RA - st.w * x;
            return RA - 2 * st.w;
          };
          Mfn = function (x) {
            if (x <= 2) return RA * x - 0.5 * st.w * x * x;
            var base = RA * 2 - 2 * st.w + (RA - 2 * st.w) * (x - 2);
            if (x >= 4.0) return base + signM * st.M0;
            return base;
          };
          var vals = [0, Math.abs(Mfn(2)), Math.abs(Mfn(3.999)), Math.abs(Mfn(4.001))];
          Mmax = Math.max.apply(null, vals);
        }
        var Vx = Vfn(st.x);
        var Mx = Mfn(st.x);
        return {
          RA: RA, RB: RB, Vx: Vx, Mx: Mx, Mmax: Mmax, Vfn: Vfn, Mfn: Mfn,
          metrics: [
            { label: "R_A / R_B (kN)", value: fmt(RA, 1) + " / " + fmt(RB, 1), cls: "v-ok" },
            { label: "V(x) (kN)", value: fmt(Vx, 1) + " kN", cls: Math.abs(Vx) < 0.05 ? "v-ok" : "v-mavi" },
            { label: "M(x) (kN·m)", value: fmt(Mx, 1) + " kN·m", cls: "v-amber" },
            { label: "|M|_max (kN·m)", value: fmt(Mmax, 1) + " kN·m", cls: "v-led" }
          ],
          comment: st.mode === "pure_bend"
            ? "<strong>4-NOKTA BASİT EĞİLME:</strong> Orta bölgede (1,5–4,5 m) <code>V(x) = 0</code> olduğu için kesme gerilmesi yoktur ve eğilme momenti sabit <code>M = " + fmt(Mmax, 1) + " kN·m</code> kalır!"
            : "<strong>ALAN YÖNTEMİ:</strong> <code>M(x) = ∫V dx</code> olduğu için yayılı yük altında M parabolik, sabit V altında doğrusaldır. D'de (x=4 m) " + (st.mode === "p6_ccw" ? "CCW moment M'yi <strong>AŞAĞI (−" + fmt(st.M0, 0) + ")</strong> zıplatır." : "CW moment M'yi <strong>YUKARI (+" + fmt(st.M0, 0) + ")</strong> zıplatır.")
        };
      },
      draw: function (ctx, W, H, st, t) {
        drawGrid(ctx, W, H, 24);
        var res = this.compute(st);
        var bx = 68, bw = 630;
        function x2px(x) { return bx + (x / 6.0) * bw; }

        // 1. Beam panel
        var yBeam = 64;
        ctx.strokeStyle = C.ivory;
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(bx, yBeam); ctx.lineTo(bx + bw, yBeam); ctx.stroke();
        drawSupportTriangle(ctx, bx, yBeam + 3, true, C.green);
        drawSupportTriangle(ctx, bx + bw, yBeam + 3, false, C.green);

        if (st.mode === "pure_bend") {
          var f1x = x2px(1.5), f2x = x2px(4.5);
          drawArrow(ctx, f1x, 16, f1x, yBeam - 5, C.red, 2.4, 7);
          drawArrow(ctx, f2x, 16, f2x, yBeam - 5, C.red, 2.4, 7);
          drawBadge(ctx, (f1x + f2x) / 2, 24, "4-Nokta: Orta Bölgede V = 0", C.green);
        } else {
          // UDL 0..2m
          var x2m = x2px(2.0);
          ctx.strokeStyle = C.blue;
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(bx, 24); ctx.lineTo(x2m, 24); ctx.stroke();
          for (var ux = bx; ux <= x2m; ux += 26) {
            drawArrow(ctx, ux, 24, ux, yBeam - 5, C.blue, 1.5, 6);
          }
          ctx.fillStyle = C.blue;
          ctx.font = "700 10px " + FONT_MONO;
          ctx.fillText("w=" + fmt(st.w, 0) + " kN/m (0-2m)", bx + 18, 16);

          // Moment at D (x=4m)
          var dx4 = x2px(4.0);
          drawMomentArc(ctx, dx4, yBeam, 18, st.mode === "p6_ccw", C.red, 2.2);
          ctx.fillStyle = C.red;
          ctx.fillText("M₀=" + fmt(st.M0, 0) + (st.mode === "p6_ccw" ? " CCW" : " CW"), dx4 + 22, yBeam - 18);
        }

        // 2. V(x) Diagram
        var yV0 = 166, hV = 48;
        ctx.strokeStyle = C.dim;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(bx, yV0); ctx.lineTo(bx + bw, yV0); ctx.stroke();
        ctx.fillStyle = C.blue;
        ctx.font = "700 10.5px " + FONT_MONO;
        ctx.fillText("V(x) [kN]", 14, yV0 - 20);

        var maxV = 35;
        // Shaded up to st.x
        ctx.save();
        ctx.fillStyle = "rgba(88, 185, 245, 0.22)";
        ctx.beginPath();
        ctx.moveTo(bx, yV0);
        for (var xv = 0; xv <= st.x; xv += 0.05) {
          ctx.lineTo(x2px(xv), yV0 - (res.Vfn(xv) / maxV) * hV);
        }
        ctx.lineTo(x2px(st.x), yV0 - (res.Vfn(st.x) / maxV) * hV);
        ctx.lineTo(x2px(st.x), yV0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = C.blue;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (var xs = 0; xs <= 6.001; xs += 0.05) {
          var vy = yV0 - (res.Vfn(Math.min(6, xs)) / maxV) * hV;
          if (xs === 0) ctx.moveTo(x2px(xs), vy); else ctx.lineTo(x2px(xs), vy);
        }
        ctx.stroke();

        // 3. M(x) Diagram
        var yM0 = 286, hM = 58;
        ctx.strokeStyle = C.dim;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(bx, yM0); ctx.lineTo(bx + bw, yM0); ctx.stroke();
        ctx.fillStyle = C.amber;
        ctx.fillText("M(x) [kN·m]", 14, yM0 - 20);

        var maxM = Math.max(res.Mmax, 30);
        ctx.save();
        ctx.fillStyle = "rgba(246, 190, 92, 0.16)";
        ctx.beginPath();
        ctx.moveTo(bx, yM0);
        for (var xm = 0; xm <= 6.001; xm += 0.04) {
          var xmC = Math.min(6, xm);
          ctx.lineTo(x2px(xmC), yM0 - (res.Mfn(xmC) / maxM) * hM);
        }
        ctx.lineTo(x2px(6), yM0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = C.amber;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (var xm2 = 0; xm2 <= 6.001; xm2 += 0.03) {
          var xmC2 = Math.min(6, xm2);
          var my = yM0 - (res.Mfn(xmC2) / maxM) * hM;
          if (xm2 === 0) ctx.moveTo(x2px(xmC2), my); else ctx.lineTo(x2px(xmC2), my);
        }
        ctx.stroke();

        // Movable cut knife at x
        var kx = x2px(st.x);
        ctx.save();
        ctx.strokeStyle = C.red;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        ctx.moveTo(kx, 22);
        ctx.lineTo(kx, H - 16);
        ctx.stroke();
        ctx.restore();

        var kyV = yV0 - (res.Vx / maxV) * hV;
        var kyM = yM0 - (res.Mx / maxM) * hM;
        ctx.fillStyle = C.red;
        ctx.beginPath(); ctx.arc(kx, kyV, 5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(kx, kyM, 5.5, 0, Math.PI * 2); ctx.fill();

        drawBadge(ctx, clamp(kx, 80, W - 80), H - 18, "x=" + fmt(st.x, 2) + "m | V=" + fmt(res.Vx, 1) + " | M=" + fmt(res.Mx, 1), C.red);
      }
    });
  };

  // 11. sim-egilme-lif
  REGISTRY["sim-egilme-lif"] = function (container) {
    var PROFILES = {
      rect_v: { name: "Dikdörtgen 60×120", I: 8.64e6, c: 60, W: 144e3, b: 60, h: 120 },
      rect_h: { name: "Dikdörtgen 120×60", I: 2.16e6, c: 30, W: 72e3, b: 120, h: 60 },
      w200:   { name: "W200×22.5 I-Profil", I: 20.0e6, c: 103, W: 194e3, b: 102, h: 206 },
      ring:   { name: "Halka (D=100, d=70)", I: (Math.PI / 64) * (Math.pow(100, 4) - Math.pow(70, 4)), c: 50, W: ((Math.PI / 64) * (Math.pow(100, 4) - Math.pow(70, 4))) / 50, D: 100, d: 70 }
    };
    return createSimShell(container, {
      title: "Eğilen Kiriş Lifleri & Kesit Gerilme Kelebeği (σ = My/I)",
      hint: "Tarafsız eksende gerilme sıfırdır; aynı kesiti dik çevirince I'nın 4 kat büyüdüğünü gör!",
      width: 760,
      height: 330,
      defaultMode: "w200",
      modes: [
        { id: "rect_v", label: "Dikdörtgen (Dik 60×120)" },
        { id: "rect_h", label: "Dikdörtgen (Yatay 120×60)" },
        { id: "w200", label: "W200×22.5 I-Profil" },
        { id: "ring", label: "Halka (D=100, d=70)" }
      ],
      sliders: [
        { id: "M", label: "Eğilme Momenti M (kN·m)", min: -40, max: 40, step: 1, def: 26, format: function (v) { return fmt(v, 0) + " kN·m"; } }
      ],
      presets: [
        { label: "Son Ders P6 (W200×22.5, 26 kN·m)", mode: "w200", values: { M: 26 } },
        { label: "Dik vs Yatay Farkı Gör!", mode: "rect_h", values: { M: 20 } },
        { label: "Ters Moment (-20 kN·m)", mode: "rect_v", values: { M: -20 } },
        { label: "Halka Kesit (Doğru W!)", mode: "ring", values: { M: 15 } }
      ],
      compute: function (st) {
        var p = PROFILES[st.mode] || PROFILES.w200;
        var sigMag = safeDiv(Math.abs(st.M) * 1e6, p.W, 0);
        // Positive M (+): top compression (-), bottom tension (+)
        var sigTop = st.M >= 0 ? -sigMag : sigMag;
        var sigBot = -sigTop;
        return {
          p: p, sigTop: sigTop, sigBot: sigBot, sigMag: sigMag,
          metrics: [
            { label: "I_z (×10⁶ mm⁴)", value: fmt(p.I / 1e6, 2), cls: "v-mavi" },
            { label: "W_z (×10³ mm³)", value: fmt(p.W / 1e3, 1), cls: "v-amber" },
            { label: "σ_üst (MPa)", value: fmt(sigTop, 1) + " MPa", cls: sigTop >= 0 ? "v-led" : "v-mavi" },
            { label: "σ_alt (MPa)", value: fmt(sigBot, 1) + " MPa", cls: sigBot >= 0 ? "v-led" : "v-mavi" }
          ],
          comment: "<strong>BERNOULLI-NAVİER & KELEBEK:</strong> Pozitif moment (<code>M > 0</code>) kirişi gülen yüz gibi büker: üst lifler kısalır (<strong>basma</strong>), alt lifler uzar (<strong>çekme</strong>). <code>|σ_max| = " + fmt(sigMag, 1) + " MPa</code>."
        };
      },
      draw: function (ctx, W, H, st, t) {
        drawGrid(ctx, W, H, 24);
        var res = this.compute(st);
        var osc = 1 + 0.05 * Math.sin(t * 2.5);

        // Left: Curved beam fibers
        drawPanel(ctx, 14, 14, 376, H - 28, "EĞİLEN KİRİŞ LİFLERİ (DÜZLEM KESİT DÜZLEM KALIR)");
        var cx = 202, yMid = 172;
        var bend = clamp(st.M / 40, -1, 1) * 32 * osc;
        var span = 270;
        var halfH = 38;

        // Draw curved top, neutral axis, bottom fibers
        ctx.save();
        for (var frac = -1; frac <= 1.001; frac += 0.5) {
          var isNA = Math.abs(frac) < 0.01;
          var isTop = frac < -0.5;
          var isBot = frac > 0.5;
          ctx.strokeStyle = isNA ? C.green : (isTop ? (st.M >= 0 ? C.blue : C.red) : (isBot ? (st.M >= 0 ? C.red : C.blue) : C.muted));
          ctx.lineWidth = isNA ? 2.2 : (Math.abs(frac) > 0.9 ? 2.6 : 1.1);
          if (isNA) ctx.setLineDash([6, 4]); else ctx.setLineDash([]);
          ctx.beginPath();
          for (var u = -1; u <= 1.001; u += 0.05) {
            var px = cx + u * (span / 2);
            var py = yMid + frac * halfH + bend * (1 - u * u);
            if (u === -1) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        ctx.setLineDash([]);

        // Plane cross-section ribs staying perpendicular
        for (var u2 = -0.8; u2 <= 0.81; u2 += 0.4) {
          var px2 = cx + u2 * (span / 2);
          var slope = -(2 * bend * u2) / (span / 2);
          var nx = -slope;
          var ny = 1;
          var nl = Math.hypot(nx, ny);
          nx /= nl; ny /= nl;
          var pyMid = yMid + bend * (1 - u2 * u2);
          ctx.strokeStyle = C.ivory;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(px2 - nx * halfH, pyMid - ny * halfH);
          ctx.lineTo(px2 + nx * halfH, pyMid + ny * halfH);
          ctx.stroke();
        }
        ctx.restore();

        drawBadge(ctx, cx, 62, st.M >= 0 ? "Üst: BASMA (Mavi) · Alt: ÇEKME (Kırmızı)" : "Üst: ÇEKME (Kırmızı) · Alt: BASMA (Mavi)", C.ivory);
        drawBadge(ctx, cx, H - 38, "Tarafsız Eksen (Yeşil): σ = 0", C.green);

        // Right: Cross section + Butterfly diagram
        drawPanel(ctx, 404, 14, 342, H - 28, res.p.name + " & GERİLME KELEBEĞİ");
        var sx = 482, sy = 172;
        var scale = 0.72;
        if (st.mode === "w200") {
          var bw = 102 * scale, bh = 206 * scale, tf = 9, tw = 7;
          ctx.fillStyle = "rgba(232, 226, 213, 0.14)";
          ctx.strokeStyle = C.ivory;
          ctx.lineWidth = 1.8;
          ctx.fillRect(sx - bw / 2, sy - bh / 2, bw, tf);
          ctx.strokeRect(sx - bw / 2, sy - bh / 2, bw, tf);
          ctx.fillRect(sx - bw / 2, sy + bh / 2 - tf, bw, tf);
          ctx.strokeRect(sx - bw / 2, sy + bh / 2 - tf, bw, tf);
          ctx.fillRect(sx - tw / 2, sy - bh / 2 + tf, tw, bh - 2 * tf);
          ctx.strokeRect(sx - tw / 2, sy - bh / 2 + tf, tw, bh - 2 * tf);
        } else if (st.mode === "ring") {
          var ro = 54, ri = 38;
          ctx.fillStyle = "rgba(232, 226, 213, 0.14)";
          ctx.strokeStyle = C.ivory;
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(sx, sy, ro, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = C.bg;
          ctx.beginPath(); ctx.arc(sx, sy, ri, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          var rw = res.p.b * 0.85, rh = res.p.h * 0.95;
          ctx.fillStyle = "rgba(232, 226, 213, 0.14)";
          ctx.strokeStyle = C.ivory;
          ctx.lineWidth = 2;
          ctx.fillRect(sx - rw / 2, sy - rh / 2, rw, rh);
          ctx.strokeRect(sx - rw / 2, sy - rh / 2, rw, rh);
        }

        // Butterfly diagram at x = 626
        var bx = 626;
        var profH = st.mode === "w200" ? 206 * 0.72 : (st.mode === "ring" ? 108 : res.p.h * 0.95);
        var halfP = profH / 2;
        var dxTop = clamp((res.sigTop / 180) * 68, -68, 68);
        var dxBot = -dxTop;

        ctx.strokeStyle = C.dim;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(bx, sy - halfP - 10); ctx.lineTo(bx, sy + halfP + 10); ctx.stroke();

        // Top triangle
        ctx.fillStyle = res.sigTop >= 0 ? C.redSoft : C.blueSoft;
        ctx.strokeStyle = res.sigTop >= 0 ? C.red : C.blue;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx, sy);
        ctx.lineTo(bx + dxTop, sy - halfP);
        ctx.lineTo(bx, sy - halfP);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Bottom triangle
        ctx.fillStyle = res.sigBot >= 0 ? C.redSoft : C.blueSoft;
        ctx.strokeStyle = res.sigBot >= 0 ? C.red : C.blue;
        ctx.beginPath();
        ctx.moveTo(bx, sy);
        ctx.lineTo(bx + dxBot, sy + halfP);
        ctx.lineTo(bx, sy + halfP);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = res.sigTop >= 0 ? C.red : C.blue;
        ctx.font = "700 10.5px " + FONT_MONO;
        ctx.fillText(fmt(res.sigTop, 1) + " MPa", bx + 12, sy - halfP - 8);
        ctx.fillStyle = res.sigBot >= 0 ? C.red : C.blue;
        ctx.fillText(fmt(res.sigBot, 1) + " MPa", bx + 12, sy + halfP + 14);
      }
    });
  };

  // 12. sim-atalet-steiner
  REGISTRY["sim-atalet-steiner"] = function (container) {
    var TW = 20; // web thickness fixed at 20 mm
    return createSimShell(container, {
      title: "T-Kesit Ağırlık Merkezi (ȳ) & Steiner (I = Σ(Iᵢ + Aᵢdᵢ²))",
      hint: "Başlık genişledikçe Tarafsız Eksen yukarı kaçar; üst ve alt kenar gerilmeleri asimetrik olur",
      width: 760,
      height: 330,
      sliders: [
        { id: "bf", label: "Başlık Genişliği b_f (mm)", min: 60, max: 200, step: 5, def: 140, format: function (v) { return fmt(v, 0) + " mm"; } },
        { id: "tf", label: "Başlık Kalınlığı t_f (mm)", min: 10, max: 35, step: 1, def: 20, format: function (v) { return fmt(v, 0) + " mm"; } },
        { id: "hw", label: "Gövde Yüksekliği h_w (mm)", min: 60, max: 180, step: 5, def: 120, format: function (v) { return fmt(v, 0) + " mm"; } },
        { id: "M", label: "Moment M (kN·m)", min: 10, max: 50, step: 1, def: 25, format: function (v) { return fmt(v, 0) + " kN·m"; } }
      ],
      presets: [
        { label: "Standart T-Kesit", values: { bf: 140, tf: 20, hw: 120, M: 25 } },
        { label: "Geniş Başlık (ȳ Yukarı Kaçar!)", values: { bf: 200, tf: 30, hw: 120, M: 25 } },
        { label: "Simetrik Dikdörtgen Yap", values: { bf: 60, tf: 20, hw: 120, M: 25 } }
      ],
      compute: function (st) {
        var A1 = st.bf * st.tf;
        var y1 = st.hw + st.tf / 2;
        var A2 = TW * st.hw;
        var y2 = st.hw / 2;
        var ybar = (A1 * y1 + A2 * y2) / (A1 + A2);
        var Htot = st.hw + st.tf;
        var cTop = Htot - ybar;
        var cBot = ybar;
        var I1 = (st.bf * Math.pow(st.tf, 3)) / 12 + A1 * Math.pow(y1 - ybar, 2);
        var I2 = (TW * Math.pow(st.hw, 3)) / 12 + A2 * Math.pow(y2 - ybar, 2);
        var Iz = I1 + I2;
        var sigTop = -safeDiv(st.M * 1e6 * cTop, Iz, 0);
        var sigBot = safeDiv(st.M * 1e6 * cBot, Iz, 0);
        return {
          ybar: ybar, Htot: Htot, cTop: cTop, cBot: cBot, Iz: Iz, d1: y1 - ybar, d2: ybar - y2,
          sigTop: sigTop, sigBot: sigBot,
          metrics: [
            { label: "ȳ (alttan mm)", value: fmt(ybar, 1) + " mm", cls: "v-ok" },
            { label: "I_z (×10⁶ mm⁴)", value: fmt(Iz / 1e6, 2), cls: "v-mavi" },
            { label: "σ_üst (Basma)", value: fmt(sigTop, 1) + " MPa", cls: "v-mavi" },
            { label: "σ_alt (Çekme)", value: fmt(sigBot, 1) + " MPa", cls: "v-led" }
          ],
          comment: "<strong>STEİNER TEOREMİ:</strong> Tarafsız eksen başlığa yakın olduğu için <code>c_üst = " + fmt(cTop, 1) + " mm</code> küçük, <code>c_alt = " + fmt(cBot, 1) + " mm</code> büyüktür; bu yüzden alttaki çekme gerilmesi (<code>" + fmt(sigBot, 1) + " MPa</code>) üst basmadan büyüktür!"
        };
      },
      draw: function (ctx, W, H, st) {
        drawGrid(ctx, W, H, 24);
        var res = this.compute(st);

        // Left: T-Section
        drawPanel(ctx, 14, 14, 386, H - 28, "T-KESİT GEOMETRİSİ & STEİNER MESAFELERİ");
        var cx = 207, yBot = 278;
        var sc = Math.min(1.05, 195 / res.Htot);
        var bfPx = st.bf * sc, tfPx = st.tf * sc, hwPx = st.hw * sc, twPx = TW * sc;
        var yNA = yBot - res.ybar * sc;

        // Web
        ctx.fillStyle = "rgba(88, 185, 245, 0.2)";
        ctx.strokeStyle = C.blue;
        ctx.lineWidth = 1.8;
        ctx.fillRect(cx - twPx / 2, yBot - hwPx, twPx, hwPx);
        ctx.strokeRect(cx - twPx / 2, yBot - hwPx, twPx, hwPx);

        // Flange
        ctx.fillStyle = "rgba(246, 190, 92, 0.2)";
        ctx.strokeStyle = C.amber;
        ctx.fillRect(cx - bfPx / 2, yBot - hwPx - tfPx, bfPx, tfPx);
        ctx.strokeRect(cx - bfPx / 2, yBot - hwPx - tfPx, bfPx, tfPx);

        // Neutral axis
        ctx.save();
        ctx.strokeStyle = C.green;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(54, yNA); ctx.lineTo(368, yNA);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = C.green;
        ctx.font = "700 10.5px " + FONT_MONO;
        ctx.fillText("TE (ȳ=" + fmt(res.ybar, 1) + ")", 54, yNA - 12);

        drawDim(ctx, cx + bfPx / 2 + 24, yBot - res.Htot * sc, cx + bfPx / 2 + 24, yNA, "c₁=" + fmt(res.cTop, 0), C.blue);
        drawDim(ctx, cx + bfPx / 2 + 24, yNA, cx + bfPx / 2 + 24, yBot, "c₂=" + fmt(res.cBot, 0), C.red);

        // Right: Asymmetric Butterfly
        drawPanel(ctx, 414, 14, 332, H - 28, "ASİMETRİK GERİLME KELEBEĞİ");
        var bx = 576;
        var yTop = yBot - res.Htot * sc;
        var maxS = Math.max(Math.abs(res.sigTop), Math.abs(res.sigBot), 80);
        var dxTop = -(Math.abs(res.sigTop) / maxS) * 95;
        var dxBot = (Math.abs(res.sigBot) / maxS) * 95;

        ctx.strokeStyle = C.dim;
        ctx.beginPath(); ctx.moveTo(bx, yTop - 10); ctx.lineTo(bx, yBot + 10); ctx.stroke();

        ctx.fillStyle = C.blueSoft;
        ctx.strokeStyle = C.blue;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx, yNA); ctx.lineTo(bx + dxTop, yTop); ctx.lineTo(bx, yTop); ctx.closePath();
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = C.redSoft;
        ctx.strokeStyle = C.red;
        ctx.beginPath();
        ctx.moveTo(bx, yNA); ctx.lineTo(bx + dxBot, yBot); ctx.lineTo(bx, yBot); ctx.closePath();
        ctx.fill(); ctx.stroke();

        drawBadge(ctx, bx + dxTop, yTop - 14, fmt(res.sigTop, 1) + " MPa", C.blue);
        drawBadge(ctx, bx + dxBot, yBot + 14, "+" + fmt(res.sigBot, 1) + " MPa", C.red);
      }
    });
  };

  // 13. sim-enine-kayma
  REGISTRY["sim-enine-kayma"] = function (container) {
    return createSimShell(container, {
      title: "Enine Kayma Gerilmesi τ = V·Q / (I·t) & Kayan Tahtalar",
      hint: "Çivisiz tahtalar eğilirken birbiri üstünde kayar; enine kayma τ tam ortada (tarafsız eksende) maksimumdur!",
      width: 760,
      height: 330,
      defaultMode: "rect",
      modes: [
        { id: "rect", label: "Dikdörtgen Kesit" },
        { id: "iprop", label: "I-Profil (W200×22.5)" },
        { id: "unnailed", label: "Çivisiz Tahtalar" }
      ],
      sliders: [
        { id: "V", label: "Kesme Kuvveti V (kN)", min: 20, max: 150, step: 2, def: 60, format: function (v) { return fmt(v, 0) + " kN"; } },
        { id: "yc", label: "Kesim Seviyesi y/c", min: -1.0, max: 1.0, step: 0.05, def: 0.0, format: function (v) { return fmt(v, 2); } }
      ],
      presets: [
        { label: "Tarafsız Eksen (y=0 → τ_max!)", mode: "rect", values: { V: 60, yc: 0.0 } },
        { label: "Üst Kenar (y=c → τ=0!)", mode: "rect", values: { V: 60, yc: 1.0 } },
        { label: "I-Profil Gövde Yükü", mode: "iprop", values: { V: 80, yc: 0.0 } }
      ],
      compute: function (st) {
        var tauOrt, tauY, tauMax;
        if (st.mode === "iprop") {
          // W200x22.5: I = 20e6, d = 206, bf = 102, tf = 8, tw = 6.2, A = 2860
          var I = 20e6, c = 103, bf = 102, tf = 8, tw = 6.2, A = 2860;
          var yAbs = Math.abs(st.yc) * c;
          var Q, t;
          if (yAbs >= c - tf) {
            var dy = c - yAbs;
            Q = bf * dy * (yAbs + dy / 2);
            t = bf;
          } else {
            var Qf = bf * tf * (c - tf / 2);
            var dw = (c - tf) - yAbs;
            Q = Qf + tw * dw * (yAbs + dw / 2);
            t = tw;
          }
          var Qmax = bf * tf * (c - tf / 2) + tw * (c - tf) * ((c - tf) / 2);
          tauOrt = (st.V * 1000) / A;
          tauY = (st.V * 1000 * Q) / (I * t);
          tauMax = (st.V * 1000 * Qmax) / (I * tw);
        } else {
          // Rect 60x120 -> A = 7200 mm^2
          var A_r = 7200;
          tauOrt = (st.V * 1000) / A_r;
          tauMax = 1.5 * tauOrt;
          tauY = tauMax * (1 - st.yc * st.yc);
        }
        return {
          tauOrt: tauOrt, tauY: tauY, tauMax: tauMax,
          ratio: safeDiv(tauMax, tauOrt, 1.5),
          metrics: [
            { label: "τ_ort = V/A", value: fmt(tauOrt, 1) + " MPa", cls: "v-mavi" },
            { label: "τ(y) (MPa)", value: fmt(tauY, 1) + " MPa", cls: "v-amber" },
            { label: "τ_max (MPa)", value: fmt(tauMax, 1) + " MPa", cls: "v-led" },
            { label: "τ_max / τ_ort", value: fmt(safeDiv(tauMax, tauOrt, 1.5), 2) + "×", cls: "v-ok" }
          ],
          comment: st.mode === "unnailed"
            ? "<strong>ÇİVİSİZ TAHTALAR:</strong> Aradaki kayma gerilmesi τ aktaracak çivi olmadığı için tahtalar birbirinin üstünden kayar, kiriş çok daha zayıf eğilir!"
            : (st.mode === "iprop"
              ? "<strong>I-PROFİL GÖVDE ETKİSİ:</strong> Gövde kalınlığı <code>t_w = 6,2 mm</code> çok ince olduğu için kesme kuvvetinin ~%95'ini gövde taşır ve başlık-gövde birleşiminde τ aniden sıçrar."
              : "<strong>PARABOL DAĞILIMI:</strong> Üst/alt serbest kenarda <code>Q = 0 → τ = 0</code>. Tarafsız eksende <code>y = 0</code> iken <code>τ_max = 1,5·(V/A) = " + fmt(tauMax, 1) + " MPa</code>.")
        };
      },
      draw: function (ctx, W, H, st, t) {
        drawGrid(ctx, W, H, 24);
        var res = this.compute(st);
        var osc = 0.5 + 0.5 * Math.sin(t * 2.5);

        // Left: Stacked boards demonstration
        drawPanel(ctx, 14, 14, 344, H - 28, st.mode === "unnailed" ? "ÇİVİSİZ TAHTALAR: BİRBİRİ ÜSTÜNDE KAYAR!" : "YEKPARE / ÇİVİLİ KİRİŞ: τ KAYMAYI ENGELLER");
        var bx = 46, by = 148, bw = 270;
        var drop = (st.mode === "unnailed" ? 34 : 18) * (0.8 + 0.2 * osc) * (st.V / 100);
        for (var bIdx = 0; bIdx < 3; bIdx++) {
          var yOff = (bIdx - 1) * 20;
          var slip = st.mode === "unnailed" ? (1 - bIdx) * 14 * (0.7 + 0.3 * osc) : 0;
          ctx.save();
          ctx.fillStyle = bIdx === 1 ? "rgba(246, 190, 92, 0.16)" : "rgba(88, 185, 245, 0.14)";
          ctx.strokeStyle = C.ivory;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(bx, by + yOff - 8);
          ctx.quadraticCurveTo(bx + bw * 0.5, by + yOff - 8 + drop * 0.2, bx + bw + slip, by + yOff - 8 + drop);
          ctx.lineTo(bx + bw + slip, by + yOff + 8 + drop);
          ctx.quadraticCurveTo(bx + bw * 0.5, by + yOff + 8 + drop * 0.2, bx, by + yOff + 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        if (st.mode !== "unnailed") {
          drawBadge(ctx, 186, H - 38, "Uçlar Hizalı (Çiviler τ Taşır)", C.green);
        } else {
          drawBadge(ctx, 186, H - 38, "Uçlar Kaydı! (τ = 0 İletim Yok)", C.red);
        }

        // Right: Section + A' highlight + Parabolic tau(y)
        drawPanel(ctx, 372, 14, 374, H - 28, "KESİT A' (Q) & KAYMA PARABOLÜ τ(y)");
        var sx = 460, sy = 166, hh = 94;
        var yCutPx = sy - st.yc * hh;

        if (st.mode === "iprop") {
          var bwI = 88, tfI = 10, twI = 10;
          ctx.fillStyle = "rgba(232, 226, 213, 0.12)";
          ctx.strokeStyle = C.ivory;
          ctx.fillRect(sx - bwI / 2, sy - hh, bwI, tfI);
          ctx.strokeRect(sx - bwI / 2, sy - hh, bwI, tfI);
          ctx.fillRect(sx - bwI / 2, sy + hh - tfI, bwI, tfI);
          ctx.strokeRect(sx - bwI / 2, sy + hh - tfI, bwI, tfI);
          ctx.fillRect(sx - twI / 2, sy - hh + tfI, twI, 2 * (hh - tfI));
          ctx.strokeRect(sx - twI / 2, sy - hh + tfI, twI, 2 * (hh - tfI));
        } else {
          ctx.fillStyle = "rgba(232, 226, 213, 0.12)";
          ctx.strokeStyle = C.ivory;
          ctx.fillRect(sx - 44, sy - hh, 88, 2 * hh);
          ctx.strokeRect(sx - 44, sy - hh, 88, 2 * hh);
          // Highlight A' above yCutPx
          ctx.fillStyle = "rgba(246, 190, 92, 0.28)";
          ctx.fillRect(sx - 44, sy - hh, 88, Math.max(0, yCutPx - (sy - hh)));
        }

        // Cut line
        ctx.strokeStyle = C.red;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(sx - 56, yCutPx); ctx.lineTo(sx + 56, yCutPx); ctx.stroke();
        ctx.setLineDash([]);

        // Parabolic / I-beam tau(y) plot at x = 588
        var px = 588, maxW = 110;
        ctx.strokeStyle = C.dim;
        ctx.beginPath(); ctx.moveTo(px, sy - hh); ctx.lineTo(px, sy + hh); ctx.stroke();

        ctx.strokeStyle = C.amber;
        ctx.lineWidth = 2.6;
        ctx.fillStyle = C.amberSoft;
        ctx.beginPath();
        ctx.moveTo(px, sy - hh);
        for (var u = 1.0; u >= -1.001; u -= 0.05) {
          var py = sy - u * hh;
          var xOff;
          if (st.mode === "iprop") {
            xOff = Math.abs(u) > 0.91 ? (1 - u * u) * 35 : (0.55 + 0.45 * (1 - u * u)) * maxW;
          } else {
            xOff = (1 - u * u) * maxW;
          }
          ctx.lineTo(px + xOff, py);
        }
        ctx.lineTo(px, sy + hh);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Marker dot
        var dotX = px + safeDiv(res.tauY, res.tauMax, 0) * maxW;
        ctx.fillStyle = C.red;
        ctx.beginPath(); ctx.arc(dotX, yCutPx, 5.5, 0, Math.PI * 2); ctx.fill();
        drawBadge(ctx, 646, H - 38, "τ(y)=" + fmt(res.tauY, 1) + " | τ_max=" + fmt(res.tauMax, 1) + " MPa", C.amber);
      }
    });
  };

  // 14. sim-eksantrik-direk
  REGISTRY["sim-eksantrik-direk"] = function (container) {
    return createSimShell(container, {
      title: "Eksantrik Basma & Çift Eksenli Eğilme (Son Ders P5)",
      hint: "Dört simetrik yükten biri kalkınca kesitte moment doğar; tarafsız eksen kayar!",
      width: 760,
      height: 335,
      defaultMode: "p5a",
      modes: [
        { id: "all4", label: "4 Kuvvet (A,B,C,D)" },
        { id: "p5a", label: "P5(a): D Yok (A,B,C)" },
        { id: "p5b", label: "P5(b): C & D Yok (A,B)" },
        { id: "onlyB", label: "Tek Kuvvet (Sadece B)" }
      ],
      sliders: [
        { id: "P", label: "Kuvvet P (kN)", min: 40, max: 160, step: 5, def: 100, format: function (v) { return fmt(v, 0) + " kN"; } },
        { id: "a", label: "Yarıçap a (mm)", min: 25, max: 60, step: 1, def: 40, format: function (v) { return fmt(v, 0) + " mm"; } }
      ],
      presets: [
        { label: "P5(a): -139,3 MPa", mode: "p5a", values: { P: 100, a: 40 } },
        { label: "P5(b): -152,3 MPa", mode: "p5b", values: { P: 100, a: 40 } },
        { label: "4 Kuvvet (-79,6 MPa)", mode: "all4", values: { P: 100, a: 40 } },
        { label: "Sadece B (Çekme de Çıkar!)", mode: "onlyB", values: { P: 100, a: 40 } }
      ],
      compute: function (st) {
        var active = {
          A: st.mode !== "onlyB",
          B: true,
          C: st.mode === "all4" || st.mode === "p5a",
          D: st.mode === "all4"
        };
        var n = (active.A ? 1 : 0) + (active.B ? 1 : 0) + (active.C ? 1 : 0) + (active.D ? 1 : 0);
        var F = n * st.P; // kN compression
        // Coordinates: A(+a, 0), B(0, -a), C(-a, 0), D(0, +a)
        var sumX = (active.A ? 1 : 0) - (active.C ? 1 : 0);
        var sumZ = (active.D ? 1 : 0) - (active.B ? 1 : 0);
        var eccFactor = Math.hypot(sumX, sumZ); // in units of a
        var M_kNm = (st.P * (st.a / 1000)) * eccFactor;
        var A_mm2 = Math.PI * st.a * st.a;
        var W_mm3 = (Math.PI * Math.pow(st.a, 3)) / 4;
        var sigAxial = -(F * 1000) / A_mm2;
        var sigBend = (M_kNm * 1e6) / W_mm3;
        var sigMaxComp = sigAxial - sigBend;
        var sigOpposite = sigAxial + sigBend;
        return {
          active: active, n: n, F: F, sumX: sumX, sumZ: sumZ, M_kNm: M_kNm,
          sigAxial: sigAxial, sigBend: sigBend, sigMaxComp: sigMaxComp, sigOpposite: sigOpposite,
          metrics: [
            { label: "F (kN)", value: fmt(F, 0) + " kN (" + n + "P)", cls: "v-mavi" },
            { label: "M_bileşke (kN·m)", value: fmt(M_kNm, 2) + " kN·m", cls: "v-amber" },
            { label: "σ_max Basma (MPa)", value: fmt(sigMaxComp, 1) + " MPa", cls: "v-led" },
            { label: "σ_min (Karşı Kenar)", value: fmt(sigOpposite, 1) + " MPa", cls: sigOpposite > 0.1 ? "v-led" : "v-ok" }
          ],
          comment: st.mode === "onlyB"
            ? "<strong>TEK KUVVET ÇEKME DOĞURUR:</strong> Tek P kuvveti merkezden a kadar uzakta olduğundan <code>|σ_eğilme| = 4P/(πa²) > |σ_eksenel| = P/(πa²)</code>! Karşı kenarda <code>+" + fmt(sigOpposite, 1) + " MPa</code> çekme oluşur."
            : "<strong>DAİRESEL KESİT AVANTAJI:</strong> Daire tüm yönlerde simetrik olduğundan iki dik moment bileşkesi vektörel alınır: <code>M = " + (eccFactor > 1.3 ? "√2·P·a" : (eccFactor > 0.5 ? "P·a" : "0")) + "</code> → <code>σ_max = " + fmt(sigMaxComp, 1) + " MPa</code>."
        };
      },
      draw: function (ctx, W, H, st, t) {
        drawGrid(ctx, W, H, 24);
        var res = this.compute(st);
        var pulse = 0.5 + 0.5 * Math.sin(t * 4);

        // Left: 3D Column + 4 corner loads
        drawPanel(ctx, 14, 14, 344, H - 28, "3D DİREK & ÜST RİJİT PLAKA YÜKLERİ");
        var cx = 186, cy = 198, r = 56;

        // Column body
        ctx.save();
        var grad = ctx.createLinearGradient(cx - r, 0, cx + r, 0);
        grad.addColorStop(0, "rgba(88, 185, 245, 0.22)");
        grad.addColorStop(0.5, "rgba(232, 226, 213, 0.08)");
        grad.addColorStop(1, "rgba(255, 77, 66, 0.14)");
        ctx.fillStyle = grad;
        ctx.fillRect(cx - r, 108, 2 * r, 154);
        ctx.strokeStyle = C.ivory;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(cx - r, 108); ctx.lineTo(cx - r, 262);
        ctx.moveTo(cx + r, 108); ctx.lineTo(cx + r, 262);
        ctx.ellipse(cx, 262, r, 18, 0, 0, Math.PI);
        ctx.stroke();

        // Top ellipse plate
        ctx.fillStyle = "rgba(23, 27, 32, 0.9)";
        ctx.beginPath();
        ctx.ellipse(cx, 108, r + 8, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        var pts = [
          { id: "A", x: cx + r, y: 108, on: res.active.A },
          { id: "B", x: cx, y: 88, on: res.active.B },
          { id: "C", x: cx - r, y: 108, on: res.active.C },
          { id: "D", x: cx, y: 128, on: res.active.D }
        ];
        pts.forEach(function (pt) {
          if (pt.on) {
            drawArrow(ctx, pt.x, pt.y - 38, pt.x, pt.y - 3, C.red, 2.5, 7);
            ctx.fillStyle = C.red;
          } else {
            ctx.fillStyle = C.dim;
          }
          ctx.font = "700 10.5px " + FONT_MONO;
          ctx.fillText(pt.id, pt.x + 6, pt.y - 4);
        });
        drawBadge(ctx, cx, H - 36, "F = " + fmt(res.F, 0) + " kN · M = " + fmt(res.M_kNm, 2) + " kN·m", C.amber);

        // Right: Top-down 2D heatmap & Neutral axis
        drawPanel(ctx, 372, 14, 374, H - 28, "ÜSTTEN KESİT GERİLME HARİTASI & TARAFSIZ EKSEN");
        var hx = 559, hy = 166, hr = 88;
        var ang = Math.atan2(res.sumZ, res.sumX); // direction of max compression
        var ux = Math.cos(ang), uy = Math.sin(ang);

        // Render ring/strip heatmap cleanly inside circle
        ctx.save();
        ctx.beginPath();
        ctx.arc(hx, hy, hr, 0, Math.PI * 2);
        ctx.clip();
        var maxScale = Math.max(Math.abs(res.sigMaxComp), 160);
        if (res.M_kNm < 0.01) {
          ctx.fillStyle = "rgba(88, 185, 245, 0.55)";
          ctx.fillRect(hx - hr, hy - hr, 2 * hr, 2 * hr);
        } else {
          for (var s = -hr; s <= hr; s += 3) {
            var frac = s / hr; // +1 at compression peak, -1 at opposite
            var sig = res.sigAxial - frac * res.sigBend;
            var alpha = clamp(Math.abs(sig) / maxScale, 0.1, 0.9);
            ctx.fillStyle = sig <= 0
              ? "rgba(88, 185, 245, " + alpha.toFixed(2) + ")"
              : "rgba(255, 77, 66, " + alpha.toFixed(2) + ")";
            // Draw strip perpendicular to (ux, uy)
            var px = hx + ux * s, py = hy + uy * s;
            var nx = -uy * hr * 1.4, ny = ux * hr * 1.4;
            ctx.strokeStyle = ctx.fillStyle;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(px - nx, py - ny);
            ctx.lineTo(px + nx, py + ny);
            ctx.stroke();
          }
          // Neutral axis where sigAxial - frac*sigBend = 0 => frac = sigAxial / sigBend
          var naFrac = res.sigAxial / res.sigBend;
          if (Math.abs(naFrac) <= 1.05) {
            var naX = hx + ux * (naFrac * hr), naY = hy + uy * (naFrac * hr);
            var nxx = -uy * hr * 1.2, nyy = ux * hr * 1.2;
            ctx.strokeStyle = C.ivory;
            ctx.lineWidth = 2.2;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.moveTo(naX - nxx, naY - nyy);
            ctx.lineTo(naX + nxx, naY + nyy);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }
        ctx.restore();

        // Circle border
        ctx.strokeStyle = C.ivory;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.stroke();

        // Peak crosshair
        if (res.M_kNm > 0.01) {
          var pkX = hx + ux * hr, pkY = hy + uy * hr;
          ctx.save();
          ctx.strokeStyle = C.red;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pkX, pkY, 7 + pulse * 3, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          drawBadge(ctx, clamp(pkX, 445, 675), clamp(pkY - 18, 52, H - 56), "σ_max=" + fmt(res.sigMaxComp, 1) + " MPa", C.blue);
        } else {
          drawBadge(ctx, hx, hy, "Üniform: " + fmt(res.sigMaxComp, 1) + " MPa", C.blue);
        }
        drawBadge(ctx, hx, H - 36, "Karşı Kenar: " + fmt(res.sigOpposite, 1) + " MPa", res.sigOpposite > 0.1 ? C.red : C.green);
      }
    });
  };

  // 15. sim-birlesik-kesit
  REGISTRY["sim-birlesik-kesit"] = function (container) {
    return createSimShell(container, {
      title: "Birleşik Yükleme (F + M + T) → Kritik Nokta → Mohr Çemberi",
      hint: "Eksenel + Eğilme + Burulmayı üst noktada toplayıp σ₁ ve τ_max asal değerlerini çıkar",
      width: 760,
      height: 335,
      sliders: [
        { id: "F", label: "Eksenel F (kN)", min: -80, max: 80, step: 2, def: 30, format: function (v) { return fmt(v, 0) + " kN"; } },
        { id: "M", label: "Eğilme M (kN·m)", min: 0, max: 10, step: 0.2, def: 4, format: function (v) { return fmt(v, 1) + " kN·m"; } },
        { id: "T", label: "Burulma T (kN·m)", min: 0, max: 10, step: 0.2, def: 3, format: function (v) { return fmt(v, 1) + " kN·m"; } },
        { id: "d", label: "Şaft Çapı d (mm)", min: 40, max: 100, step: 2, def: 60, format: function (v) { return fmt(v, 0) + " mm"; } }
      ],
      presets: [
        { label: "Sadece Eğilme", values: { F: 0, M: 5, T: 0, d: 60 } },
        { label: "Eğilme + Burulma (Mil)", values: { F: 0, M: 4, T: 3, d: 60 } },
        { label: "Hepsi Bir Arada (F+M+T)", values: { F: 30, M: 4, T: 3, d: 60 } }
      ],
      compute: function (st) {
        var r = st.d / 2;
        var A = (Math.PI * st.d * st.d) / 4;
        var I = (Math.PI * Math.pow(st.d, 4)) / 64;
        var J = 2 * I;
        var sigF = (st.F * 1000) / A;
        var sigM = (st.M * 1e6 * r) / I; // top tension under upward/positive bend or +F + Mc/I
        var sigX = sigF + sigM;
        var tauXY = (st.T * 1e6 * r) / J;
        var OM = sigX / 2;
        var R = Math.hypot(sigX / 2, tauXY);
        var s1 = OM + R;
        var s2 = OM - R;
        return {
          sigF: sigF, sigM: sigM, sigX: sigX, tauXY: tauXY, OM: OM, R: R, s1: s1, s2: s2,
          metrics: [
            { label: "σ_x (MPa)", value: fmt(sigX, 1) + " MPa", cls: sigX >= 0 ? "v-led" : "v-mavi" },
            { label: "τ_xy (MPa)", value: fmt(tauXY, 1) + " MPa", cls: "v-amber" },
            { label: "σ₁ Asal (MPa)", value: fmt(s1, 1) + " MPa", cls: "v-led" },
            { label: "τ_max (MPa)", value: fmt(R, 1) + " MPa", cls: "v-amber" }
          ],
          comment: "<strong>SÜPERPOZİSYON + MOHR:</strong> Üst kritik A noktasında normal gerilme <code>σ_x = F/A + Mc/I = " + fmt(sigX, 1) + " MPa</code>, kayma gerilmesi <code>τ_xy = Tc/J = " + fmt(tauXY, 1) + " MPa</code>. Mohr çemberiyle birleşik asal gerilme <code>σ₁ = " + fmt(s1, 1) + " MPa</code> olur."
        };
      },
      draw: function (ctx, W, H, st, t) {
        drawGrid(ctx, W, H, 24);
        var res = this.compute(st);
        var pulse = 0.5 + 0.5 * Math.sin(t * 4);

        // Panel 1: 3D Cantilever Shaft with F, M, T
        drawPanel(ctx, 14, 14, 254, H - 28, "1. YÜKLÜ ŞAFT & A NOKTASI");
        var sx = 46, ex = 216, cy = 172;
        var rPx = clamp(st.d * 0.36, 18, 36);
        drawWallHatch(ctx, sx, cy - 48, cy + 48, -1);

        ctx.fillStyle = "rgba(232, 226, 213, 0.12)";
        ctx.strokeStyle = C.ivory;
        ctx.lineWidth = 1.8;
        ctx.fillRect(sx, cy - rPx, ex - sx, 2 * rPx);
        ctx.strokeRect(sx, cy - rPx, ex - sx, 2 * rPx);
        ctx.beginPath();
        ctx.ellipse(ex, cy, rPx * 0.36, rPx, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        // Point A on top surface
        var ax = sx + 48, ay = cy - rPx;
        ctx.save();
        ctx.fillStyle = C.red;
        ctx.shadowColor = C.red;
        ctx.shadowBlur = 8 + pulse * 6;
        ctx.beginPath(); ctx.arc(ax, ay, 5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.fillStyle = C.red;
        ctx.font = "700 10.5px " + FONT_MONO;
        ctx.fillText("A", ax - 3, ay - 10);

        if (Math.abs(st.F) > 1) {
          if (st.F > 0) drawArrow(ctx, ex + 8, cy, ex + 44, cy, C.red, 2.2, 7);
          else drawArrow(ctx, ex + 44, cy, ex + 8, cy, C.blue, 2.2, 7);
        }
        if (st.M > 0.1) drawMomentArc(ctx, ex - 20, cy - rPx - 20, 14, false, C.green, 2);
        if (st.T > 0.1) drawMomentArc(ctx, ex + 24, cy, 24, false, C.amber, 2);
        drawBadge(ctx, 141, H - 36, "F:" + fmt(st.F, 0) + " M:" + fmt(st.M, 1) + " T:" + fmt(st.T, 1), C.ivory);

        // Panel 2: 2D Stress Element at A
        drawPanel(ctx, 280, 14, 212, H - 28, "2. A NOKTASI ELEMANI");
        var ecx = 386, ecy = 166, b = 34;
        ctx.fillStyle = "rgba(232, 226, 213, 0.08)";
        ctx.strokeStyle = C.ivory;
        ctx.lineWidth = 2;
        ctx.fillRect(ecx - b, ecy - b, 2 * b, 2 * b);
        ctx.strokeRect(ecx - b, ecy - b, 2 * b, 2 * b);

        if (Math.abs(res.sigX) > 0.5) {
          var nl = clamp(Math.abs(res.sigX) * 0.25, 12, 38);
          var nc = res.sigX >= 0 ? C.red : C.blue;
          if (res.sigX > 0) {
            drawArrow(ctx, ecx + b, ecy, ecx + b + nl, ecy, nc, 2.4, 7);
            drawArrow(ctx, ecx - b, ecy, ecx - b - nl, ecy, nc, 2.4, 7);
          } else {
            drawArrow(ctx, ecx + b + nl, ecy, ecx + b, ecy, nc, 2.4, 7);
            drawArrow(ctx, ecx - b - nl, ecy, ecx - b, ecy, nc, 2.4, 7);
          }
        }
        if (res.tauXY > 0.5) {
          drawArrow(ctx, ecx + b + 7, ecy + 14, ecx + b + 7, ecy - 14, C.amber, 2, 6);
          drawArrow(ctx, ecx - b - 7, ecy - 14, ecx - b - 7, ecy + 14, C.amber, 2, 6);
          drawArrow(ctx, ecx + 14, ecy - b - 7, ecx - 14, ecy - b - 7, C.amber, 2, 6);
          drawArrow(ctx, ecx - 14, ecy + b + 7, ecx + 14, ecy + b + 7, C.amber, 2, 6);
        }
        drawBadge(ctx, ecx, H - 36, "σ=" + fmt(res.sigX, 1) + " · τ=" + fmt(res.tauXY, 1), C.amber);

        // Panel 3: Live Mohr Circle
        drawPanel(ctx, 504, 14, 242, H - 28, "3. MOHR → σ₁ & τ_max");
        var mcx = 625, mcy = 166;
        var span = Math.max(Math.abs(res.s1), Math.abs(res.s2), res.R * 2, 80);
        var pxPerMpa = Math.min(1.6, 175 / span);
        var mid = res.OM;
        function tx(s) { return mcx + (s - mid) * pxPerMpa; }
        function ty(tau) { return mcy + tau * pxPerMpa; }

        ctx.strokeStyle = C.dim;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(516, mcy); ctx.lineTo(734, mcy);
        var x0 = clamp(tx(0), 520, 728);
        ctx.moveTo(x0, 52); ctx.lineTo(x0, H - 48);
        ctx.stroke();

        var rPx = Math.max(2, res.R * pxPerMpa);
        ctx.strokeStyle = C.amber;
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(tx(res.OM), mcy, rPx, 0, Math.PI * 2); ctx.stroke();

        ctx.strokeStyle = C.muted;
        ctx.beginPath();
        ctx.moveTo(tx(res.sigX), ty(res.tauXY));
        ctx.lineTo(tx(0), ty(-res.tauXY));
        ctx.stroke();

        ctx.fillStyle = C.red;
        ctx.beginPath(); ctx.arc(tx(res.s1), mcy, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = C.amber;
        ctx.beginPath(); ctx.arc(tx(res.OM), mcy - rPx, 5, 0, Math.PI * 2); ctx.fill();

        drawBadge(ctx, 625, H - 36, "σ₁=" + fmt(res.s1, 1) + " · τ_max=" + fmt(res.R, 1) + " MPa", C.red);
      }
    });
  };

  /* ==================== PUBLIC API ==================== */

  function mount(arg1, arg2, opts) {
    var simId, container;
    if (typeof arg1 === "string") {
      simId = arg1;
      container = typeof arg2 === "string" ? document.querySelector(arg2) : arg2;
    } else {
      container = arg1;
      simId = arg2;
    }
    if (!container) return function () {};
    var factory = REGISTRY[simId];
    if (!factory) {
      container.innerHTML = '<div class="sim-kutu"><div class="sim-yorum">Simülasyon bulunamadı: ' + String(simId) + "</div></div>";
      return function () {};
    }
    return factory(container, opts);
  }

  window.SIMS = {
    mount: mount,
    register: function (id, fn) {
      REGISTRY[id] = fn;
    },
    list: function () {
      return Object.keys(REGISTRY);
    }
  };
})();

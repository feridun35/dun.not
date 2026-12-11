(function () {
  "use strict";

  /* ==================== YARDIMCILAR & STİL ==================== */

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

  function rad2deg(rad) {
    return Number.isFinite(rad) ? (rad * 180) / Math.PI : 0;
  }

  function deg2rad(deg) {
    return Number.isFinite(deg) ? (deg * Math.PI) / 180 : 0;
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function inject3DStyles() {
    if (document.getElementById("sim-3d-styles")) return;
    var st = document.createElement("style");
    st.id = "sim-3d-styles";
    st.textContent =
      ".sim-tuval-sar.sim-3d-wrap{background:radial-gradient(circle at 50% 42%,#1C222B 0%,#0E1115 100%);}" +
      ".sim-tuval-sar.sim-3d-wrap canvas{width:100%;height:375px;display:block;cursor:grab;touch-action:none;}" +
      ".sim-tuval-sar.sim-3d-wrap canvas:active{cursor:grabbing;}" +
      ".sim-3d-hint{position:absolute;top:9px;left:10px;z-index:3;pointer-events:none;padding:4px 9px;border-radius:6px;background:rgba(11,14,18,0.78);border:1px solid rgba(255,255,255,0.14);color:#C5CBD3;font:500 11px var(--mono);letter-spacing:.01em;backdrop-filter:blur(4px);max-width:calc(100% - 20px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
      "@media (max-width:600px){.sim-tuval-sar.sim-3d-wrap canvas{height:295px;}.sim-3d-hint{font-size:10px;padding:3px 7px;}}";
    document.head.appendChild(st);
  }

  /* ==================== ORTAK 3D KABUK ==================== */

  function create3DSimShell(container, spec) {
    if (!window.E3) {
      container.innerHTML = '<div class="sim-kutu"><div class="sim-yorum">3D motor (e3d.js) yüklenemedi.</div></div>';
      return function () {};
    }
    inject3DStyles();
    container.innerHTML = "";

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

    // Üst başlık
    var bas = el("div", "sim-bas");
    bas.appendChild(el("div", "sim-ad", spec.title));
    if (spec.hint) {
      bas.appendChild(el("div", "sim-ipucu", spec.hint));
    }
    root.appendChild(bas);

    // Hemen Dene senaryoları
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
            return Math.abs(Number(state[k]) - Number(p.values[k])) < 1e-4;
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
          syncAll(true);
        });
        presetBtns.push(b);
        senBar.appendChild(b);
      });
      root.appendChild(senBar);
    }

    // 3D Tuval
    var wrap = el("div", "sim-tuval-sar sim-3d-wrap");
    var badge = el("div", "sim-3d-hint", "Sürükle: 360° döndür · Tekerlek: yakınlaş · Çift tık: sıfırla");
    var canvas = document.createElement("canvas");
    wrap.appendChild(badge);
    wrap.appendChild(canvas);
    root.appendChild(wrap);

    // Mod tuşları
    var modeBtns = [];
    function syncModeBtns() {
      modeBtns.forEach(function (item) {
        item.btn.classList.toggle("aktif", item.id === state.mode);
      });
    }
    function clearPresetActive() {
      state.presetIdx = -1;
      presetBtns.forEach(function (btn) {
        btn.classList.remove("aktif");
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
          syncAll(true);
        });
        modeBtns.push({ id: m.id, btn: b });
        modBar.appendChild(b);
      });
      root.appendChild(modBar);
    }

    // Sürgüler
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
          syncAll(false);
        });
        box.appendChild(lbl);
        box.appendChild(inp);
        ctrlGrid.appendChild(box);
        slidersById[s.id] = { input: inp, strong: strong, def: s };
      });
      root.appendChild(ctrlGrid);
    }

    // Canlı metrik kartları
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

    // Dinamik fiziksel yorum
    var yorumEl = el("div", "sim-yorum", "");
    root.appendChild(yorumEl);

    container.appendChild(root);

    // E3 3D Görünüm
    var view = new window.E3.View(canvas);
    if (spec.cam) view.setCam(spec.cam);

    var currentRes = null;

    function syncAll(rebuildHint) {
      if (spec.onUpdate) spec.onUpdate(state);
      if (spec.sliders) {
        spec.sliders.forEach(function (s) {
          var item = slidersById[s.id];
          if (item) {
            item.input.value = String(state[s.id]);
            item.strong.textContent = s.format ? s.format(state[s.id], state) : fmt(state[s.id], 1);
          }
        });
      }
      currentRes = spec.compute(state);
      var metrics = currentRes.metrics || [];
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
      yorumEl.innerHTML = currentRes.comment || "";
      syncModeBtns();
      if (spec.onChange) spec.onChange(view, state, currentRes, !!rebuildHint);
    }

    syncAll(true);
    if (spec.initScene) spec.initScene(view, state, currentRes);

    view.onFrame = function (dt, t) {
      if (spec.onFrame) spec.onFrame(view, state, currentRes, dt, t);
    };
    view.start();

    return function cleanup() {
      view.destroy();
    };
  }

  // 3D Çeyrek/yay tork oku çizici (E3.View.ov içine ekler)
  function pushTorqueArc(ov, center, radius, axis, dir, color, label, labelPos) {
    var segs = 22;
    var aStart = -0.85 * Math.PI;
    var aEnd = 0.55 * Math.PI;
    var pts = [];
    for (var i = 0; i <= segs; i++) {
      var a = aStart + (aEnd - aStart) * (i / segs);
      var ca = Math.cos(a) * radius;
      var sa = Math.sin(a) * radius;
      if (axis === "x") {
        pts.push([center[0], center[1] + ca, center[2] + sa]);
      } else {
        pts.push([center[0] + ca, center[1] + sa, center[2]]);
      }
    }
    ov.push({ k: "line", p: pts, color: color, w: 3.2 });
    var n = pts.length;
    var tipA = dir >= 0 ? pts[n - 2] : pts[1];
    var tipB = dir >= 0 ? pts[n - 1] : pts[0];
    ov.push({ k: "arrow", a: tipA, b: tipB, color: color, w: 3.2, hs: 12 });
    if (label) {
      ov.push({
        k: "text",
        p: labelPos || [center[0], center[1] + radius + 0.35, center[2]],
        t: label,
        color: color,
        size: 13,
        box: true
      });
    }
  }

  /* ==================== 1. sim-vize-kopru (3D Clevis, ABC Kolu & Tek/Çift Kesme) ==================== */

  function registerVizeKopru() {
    var TAU_EM = 33.3;

    window.SIMS.register("sim-vize-kopru", function (container) {
      var E3 = window.E3;
      var objs = {};
      var builtKey = "";

      function buildMeshes(view, st, res) {
        view.clear();
        var pinR = 0.085 + (st.dA - 6) * 0.011;
        var pinBD_R = 0.11;

        // Sabit duvar bloğu (x = -2.85)
        objs.wall = view.add(E3.box(0.42, 2.35, 1.85), { color: "#2A313A", pos: [-2.85, 0.0, 0] });
        objs.wallPlate = view.add(E3.box(0.14, 1.55, 1.35), { color: "#434E5C", pos: [-2.58, 0.0, 0] });

        // Clevis arka tabanı + 2 paralel kulak (z = -0.34 ve +0.34)
        objs.clevisBase = view.add(E3.box(0.28, 0.85, 1.05), { color: "#58B9F5", pos: [-2.40, 0.0, 0] });
        objs.earBack = view.add(E3.box(0.86, 0.66, 0.18), { color: "#4DA8E0", pos: [-2.02, 0.0, -0.34] });
        objs.earFront = view.add(E3.box(0.86, 0.66, 0.18), { color: "#4DA8E0", pos: [-2.02, 0.0, 0.34] });

        // ABC Kolu: A [-2.0, 0.0, 0], B [0.2, 0.0, 0], C [2.18, 0.0, 0]
        // Çubuk boyu 4.55, pivot B [0.2, 0.0, 0] etrafında z-ekseninde eğilir
        var leverMesh = E3.shift(E3.box(4.55, 0.38, 0.44), -0.09, 0, 0);
        objs.lever = view.add(leverMesh, { color: "#D9D2C5", pos: [0.09, 0.0, 0], piv: [0.11, 0, 0] });

        // D zemin mesnet bloğu & B'yi alttan yukarı iten BD paralel basma çubukları (Son Ders P1)
        objs.baseMount = view.add(E3.box(1.15, 0.28, 1.15), { color: "#2A313A", pos: [0.2, -2.15, 0] });
        objs.baseEarBack = view.add(E3.box(0.55, 0.50, 0.16), { color: "#3D4754", pos: [0.2, -1.82, -0.34] });
        objs.baseEarFront = view.add(E3.box(0.55, 0.50, 0.16), { color: "#3D4754", pos: [0.2, -1.82, 0.34] });
        objs.bdBack = view.add(E3.box(0.26, 2.08, 0.14), { color: "#3B8EC4", pos: [0.2, -0.89, -0.31] });
        objs.bdFront = view.add(E3.box(0.26, 2.08, 0.14), { color: "#3B8EC4", pos: [0.2, -0.89, 0.31] });

        // Pin B ve Pin D
        objs.pinB = view.add(E3.cyl(pinBD_R, 0.94, 24, "z"), { color: "#5FE09E", pos: [0.2, 0.0, 0], bias: -0.05 });
        objs.pinD = view.add(E3.cyl(pinBD_R, 0.94, 24, "z"), { color: "#5FE09E", pos: [0.2, -1.78, 0], bias: -0.05 });

        // Pin C (yük uygulama pimi)
        objs.pinC = view.add(E3.cyl(0.09, 0.62, 20, "z"), { color: "#F6BE5C", pos: [2.18, 0.0, 0], bias: -0.05 });

        // Pin A: 3 parçalı (arka kulak içi, kol gözü içi, ön kulak içi) -> kesilince fiziksel kayma!
        objs.pinABack = view.add(E3.cyl(pinR, 0.34, 26, "z"), { color: "#5FE09E", pos: [-2.0, 0.0, -0.38], bias: -0.06 });
        objs.pinAMid = view.add(E3.cyl(pinR, 0.44, 26, "z"), { color: "#5FE09E", pos: [-2.0, 0.0, 0.0], bias: -0.08 });
        objs.pinAFront = view.add(E3.cyl(pinR, 0.34, 26, "z"), { color: "#5FE09E", pos: [-2.0, 0.0, 0.38], bias: -0.06 });

        // Parlayan kırmızı kesme düzlemi diskleri (z = -0.22 ve z = +0.22)
        objs.shearDisk1 = view.add(E3.cyl(pinR * 1.48, 0.035, 24, "z"), { color: "#FF2D20", pos: [-2.0, 0.0, -0.22], alpha: 0.92, bias: -0.1 });
        objs.shearDisk2 = view.add(E3.cyl(pinR * 1.48, 0.035, 24, "z"), { color: "#FF2D20", pos: [-2.0, 0.0, 0.22], alpha: 0.92, bias: -0.1 });

        builtKey = String(st.dA);
      }

      return create3DSimShell(container, {
        title: "3D Clevis, ABC Kolu & Tek/Çift Kesme Pim Simülatörü",
        hint: "Pimdeki 1 vs 2 kesme düzlemini 360° çevirip izle; τ > 33,3 MPa olunca pim fiziksel olarak kesilir",
        cam: { yaw: -0.52, pitch: 0.26, dist: 8.6, t: [0.0, -0.4, 0] },
        defaultMode: "double",
        modes: [
          { id: "double", label: "Çift Kesme (2 Alan · P1)" },
          { id: "single", label: "Tek Kesme (1 Alan · 2× Gerilme!)" }
        ],
        sliders: [
          { id: "P", label: "Yük P (kN)", min: 1, max: 8, step: 0.02, def: 3.72, format: function (v) { return fmt(v, 2) + " kN"; } },
          { id: "dA", label: "Pim Çapı d_A (mm)", min: 6, max: 16, step: 0.5, def: 8, format: function (v) { return fmt(v, 1) + " mm"; } },
          { id: "exag", label: "Şekli Abart", min: 0, max: 1, step: 0.05, def: 0.5, format: function (v) { return "%" + fmt(v * 100, 0); } }
        ],
        presets: [
          { label: "Son Ders P1 (3,72 kN · Çift)", mode: "double", values: { P: 3.72, dA: 8, exag: 0.5 } },
          { label: "Tek Kesme Yap (Kopma!)", mode: "single", values: { P: 3.72, dA: 8, exag: 0.7 } },
          { label: "B/D Pimi (12 mm)", mode: "double", values: { P: 3.72, dA: 12, exag: 0.5 } },
          { label: "Aşırı Yük (6 kN)", mode: "double", values: { P: 6.0, dA: 8, exag: 0.8 } }
        ],
        compute: function (st) {
          var FA = st.P * (180 / 200);
          var FB = st.P + FA;
          var areaPin = (Math.PI * st.dA * st.dA) / 4;
          var nPlanes = st.mode === "double" ? 2 : 1;
          var totalArea = nPlanes * areaPin;
          var tauA = safeDiv(FA * 1000, totalArea, 0);
          var fail = tauA > TAU_EM + 0.05;
          return {
            FA: FA,
            FB: FB,
            areaPin: areaPin,
            totalArea: totalArea,
            tauA: tauA,
            nPlanes: nPlanes,
            fail: fail,
            metrics: [
              { label: "F_A (kN)", value: fmt(FA, 3) + " kN", cls: "v-amber" },
              { label: "Kesme Alanı (mm²)", value: fmt(totalArea, 1) + " mm² (" + nPlanes + "×)", cls: "v-mavi" },
              { label: "τ_A (MPa)", value: fmt(tauA, 1) + " MPa", cls: fail ? "v-led" : "v-ok" },
              { label: "Durum (τ_em=33,3)", value: fail ? "KOPMA! (τ > 33,3)" : "EMNİYETLİ", cls: fail ? "v-led" : "v-ok" }
            ],
            comment: fail
              ? "<strong style='color:#FF6B61'>KESME KOPMASI:</strong> " + (nPlanes === 1 ? "Tek kulaklı cleviste tüm <code>F_A = " + fmt(FA, 2) + " kN</code> kuvveti tek kesit alanına (<code>" + fmt(areaPin, 1) + " mm²</code>) yığıldı;" : "Aşırı yük / ince pim yüzünden") + " <code>τ_A = " + fmt(tauA, 1) + " MPa > 33,3 MPa</code>! Kırmızı kesme düzleminden pim sıyrılıyor."
              : "<strong>EMNİYETTE:</strong> B noktasına göre momentten <code>F_A = 0,9·P = " + fmt(FA, 2) + " kN</code>. Çift kesmede <strong>2 paralel clevis kulağı</strong> kuvveti iki alana böler → <code>τ_A = " + fmt(tauA, 1) + " MPa ≤ 33,3 MPa</code>."
          };
        },
        initScene: function (view, st, res) {
          buildMeshes(view, st, res);
        },
        onChange: function (view, st, res) {
          if (String(st.dA) !== builtKey) {
            buildMeshes(view, st, res);
          }
        },
        onFrame: function (view, st, res, dt, t) {
          var isDouble = st.mode === "double";
          var pulse = E3.loop(t, res.fail ? 6.5 : 2.2);
          var stressRatio = clamp(res.tauA / TAU_EM, 0, 2.2);

          // Tek kesmede ön kulak gizlenir -> 1 kesme yüzeyi!
          objs.earFront.visible = isDouble;

          // Kopma varsa veya Şekli Abart artırıldıysa pim ve kol fiziksel kayar
          var failExtra = res.fail ? (0.11 + 0.08 * pulse) : 0;
          var shearSlide = st.exag * (0.045 * stressRatio + failExtra);
          var tilt = -clamp(st.P / 8, 0.1, 1) * (0.04 + 0.10 * st.exag) - shearSlide * 0.28;

          // Kol B etrafında C ucu aşağı, A ucu yukarı esner/devrilir
          objs.lever.rot = [0, 0, tilt];
          objs.lever.pos = [0.09, shearSlide * 0.45, 0];

          // C pimi kol ucunu takip eder
          var cY = shearSlide * 0.45 + 1.98 * Math.sin(tilt);
          var cX = 0.2 + 1.98 * Math.cos(tilt);
          objs.pinC.pos = [cX, cY, 0];

          // A pimi parçaları: orta parça yukarı sıyrılır (çift kesmede ön+arka sabit; tek kesmede yalnız arka sabit!)
          var pinCol = res.fail ? E3.mixHex("#FF2D20", "#FF7B73", pulse) : (stressRatio > 0.88 ? "#F6BE5C" : "#5FE09E");
          objs.pinABack.color = pinCol;
          objs.pinAMid.color = pinCol;
          objs.pinAFront.color = pinCol;

          objs.pinABack.pos = [-2.0, 0.0, -0.38];
          objs.pinAMid.pos = [-2.0, shearSlide, 0];
          objs.pinAFront.pos = [-2.0, isDouble ? 0.0 : shearSlide, 0.38];
          objs.pinAMid.glow = res.fail ? 0.3 + 0.4 * pulse : 0;

          // Kesme düzlemi diskleri
          objs.shearDisk1.visible = true;
          objs.shearDisk1.pos = [-2.0, shearSlide * 0.5, -0.22];
          objs.shearDisk1.glow = res.fail ? 0.5 + 0.4 * pulse : 0.15;

          objs.shearDisk2.visible = isDouble;
          objs.shearDisk2.pos = [-2.0, shearSlide * 0.5, 0.22];
          objs.shearDisk2.glow = res.fail ? 0.5 + 0.4 * pulse : 0.15;

          // Ekran üstü 3D teknik katman
          var ov = [];
          // Duvar ve zemin destek taramaları
          ov.push({ k: "hatch", a: [-3.06, -1.15, 0.92], b: [-3.06, 1.15, 0.92], n: [-0.24, -0.18, 0], color: "#8B95A1" });
          ov.push({ k: "hatch", a: [-0.45, -2.29, 0.58], b: [0.85, -2.29, 0.58], n: [-0.18, -0.22, 0], color: "#8B95A1" });

          // C'de aşağı doğru P yük oku
          var flow = 0.08 * Math.sin(t * 4);
          ov.push({
            k: "arrow",
            a: [cX, cY + 1.25 + flow, 0],
            b: [cX, cY + 0.22, 0],
            color: "#FF4D42",
            w: 3.4,
            hs: 13,
            label: "P = " + fmt(st.P, 2) + " kN",
            lp: [cX, cY + 1.48, 0],
            box: true
          });

          // A'da aşağı doğru pim tepkisi F_A
          ov.push({
            k: "arrow",
            a: [-2.0, shearSlide - 0.22, 0.58],
            b: [-2.0, -1.02 + shearSlide, 0.58],
            color: "#F6BE5C",
            w: 2.8,
            hs: 11,
            label: "F_A = " + fmt(res.FA, 2) + " kN",
            lp: [-2.0, -1.24 + shearSlide, 0.58],
            box: true
          });

          // BD basma çubuğunda B'yi YUKARI iten kuvvet F_B (basma!)
          ov.push({
            k: "arrow",
            a: [0.2, -1.42, 0.54],
            b: [0.2, -0.24, 0.54],
            color: "#58B9F5",
            w: 2.8,
            hs: 11,
            label: "F_B = " + fmt(res.FB, 2) + " kN (Basma ↑)",
            lp: [1.18, -0.88, 0.54],
            box: true
          });

          // Ölçü çizgileri
          ov.push({ k: "dim", a: [-2.0, 0.24, 0], b: [0.2, 0.24, 0], off: [0, 0.92, 0], t: "200 mm", color: "#9AA3AE" });
          ov.push({ k: "dim", a: [0.2, 0.24, 0], b: [2.18, 0.24, 0], off: [0, 0.92, 0], t: "180 mm", color: "#9AA3AE" });

          // Etiketler
          ov.push({ k: "text", p: [-2.0, 0.72, 0], t: isDouble ? "A (2 Kesme Alanı)" : "A (1 Kesme Alanı!)", color: res.fail ? "#FF6B61" : "#5FE09E", size: 12, box: true });
          ov.push({ k: "text", p: [0.2, 0.42, 0.45], t: "B", color: "#E8E2D5", size: 13, box: true });
          ov.push({ k: "text", p: [cX + 0.25, cY, 0], t: "C", color: "#E8E2D5", size: 13, box: true });
          ov.push({ k: "text", p: [0.2, -1.78, 0.55], t: "D", color: "#E8E2D5", size: 12, box: true });

          view.ov = ov;
        }
      });
    });
  }

  /* ==================== 2. sim-burulma-temel (3D Şaft Burulması) ==================== */

  function registerBurulmaTemel() {
    var G_MPA = 27000;
    var L_MM = 1500;

    window.SIMS.register("sim-burulma-temel", function (container) {
      var E3 = window.E3;
      var objs = {};
      var builtKey = "";

      function buildMeshes(view, st, res) {
        view.clear();
        var Rvis = 0.44 + (st.D - 20) * 0.011;
        var rvis = Rvis * (res.dSafe / st.D);
        var isCut = st.mode === "cut";
        var arc = isCut ? 1.48 * Math.PI : 2 * Math.PI;
        var a0 = isCut ? 1.05 * Math.PI : 0;

        // Ankastre duvar
        objs.wall = view.add(E3.box(0.42, 2.5, 2.5), { color: "#2A313A", pos: [-2.35, 0, 0] });
        objs.flange = view.add(E3.cyl(Rvis + 0.24, 0.16, 28, "x"), { color: "#434E5C", pos: [-2.06, 0, 0] });

        // Şaft (dolu veya boşluklu)
        var shaftMesh = res.dSafe > 0.2
          ? E3.tube(Rvis, Math.max(0.06, rvis), 3.8, 32, "x", a0, arc)
          : E3.cyl(Rvis, 3.8, 32, "x", a0, arc);
        objs.shaft = view.add(shaftMesh, { color: res.dSafe > 0.2 ? "#6BC1F5" : "#9AA6B2", pos: [-0.1, 0, 0], two: isCut });

        // Ön tarafta yüzen 3D kesit inceleme halkası (x = +2.55)
        var ringMesh = res.dSafe > 0.2
          ? E3.tube(Rvis * 1.15, Math.max(0.06, rvis * 1.15), 0.14, 32, "x")
          : E3.cyl(Rvis * 1.15, 0.14, 32, "x");
        objs.frontRing = view.add(ringMesh, { color: "#27303A", pos: [2.58, 0, 0], alpha: 0.88 });

        builtKey = [st.mode, st.D, Math.round(res.dSafe * 10)].join("_");
      }

      return create3DSimShell(container, {
        title: "3D Şaft Burulması: Helis Çizgiler, Boşluklu Kesit & τ(r)",
        hint: "İçini kes moduyla boşluklu boruyu gör; merkeze yakın malzeme τ=0 olduğu için neredeyse hiç yük taşımaz",
        cam: { yaw: -0.56, pitch: 0.30, dist: 8.6, t: [0.35, 0, 0] },
        defaultMode: "cut",
        modes: [
          { id: "full", label: "Tam Görünüm" },
          { id: "cut", label: "İçini Kes & Gör (Kesit)" }
        ],
        sliders: [
          { id: "T", label: "Tork T (kN·m)", min: 0.1, max: 5.0, step: 0.01, def: 0.133, format: function (v) { return fmt(v, 3) + " kN·m"; } },
          { id: "D", label: "Dış Çap D (mm)", min: 20, max: 80, step: 1, def: 30, format: function (v) { return fmt(v, 0) + " mm"; } },
          { id: "d", label: "İç Çap d_i (mm)", min: 0, max: 60, step: 0.2, def: 0, format: function (v) { return fmt(v, 1) + " mm"; } },
          { id: "exag", label: "Şekli Abart", min: 0, max: 1, step: 0.05, def: 0.6, format: function (v) { return "%" + fmt(v * 100, 0); } }
        ],
        presets: [
          { label: "Son Ders P7 · Dolu Al (30 mm)", values: { T: 0.133, D: 30, d: 0, exag: 0.6 } },
          { label: "Son Ders P7 · Boşluklu Pirinç (25/15,2)", values: { T: 0.133, D: 25, d: 15.2, exag: 0.6 } },
          { label: "Boşluklu Büyük Şaft (72/54)", values: { T: 2.5, D: 72, d: 54, exag: 0.6 } }
        ],
        onUpdate: function (st) {
          if (st.d > st.D - 4) st.d = Math.max(0, st.D - 4);
        },
        compute: function (st) {
          var dSafe = clamp(st.d, 0, Math.max(0, st.D - 4));
          var J = (Math.PI / 32) * (Math.pow(st.D, 4) - Math.pow(dSafe, 4));
          var rOut = st.D / 2;
          var tauMax = safeDiv(st.T * 1e6 * rOut, J, 0);
          var phiDeg = rad2deg(safeDiv(st.T * 1e6 * L_MM, G_MPA * J, 0));
          var weightSave = Math.pow(dSafe / st.D, 2) * 100;
          return {
            dSafe: dSafe,
            J: J,
            tauMax: tauMax,
            phiDeg: phiDeg,
            weightSave: weightSave,
            metrics: [
              { label: "J (mm⁴)", value: fmt(J / 1000, 1) + "×10³", cls: "v-mavi" },
              { label: "τ_max (MPa)", value: fmt(tauMax, 1) + " MPa", cls: tauMax > 80 ? "v-led" : "v-amber" },
              { label: "φ (derece)", value: fmt(phiDeg, 2) + "°", cls: "v-ok" },
              { label: "Ağırlık Tasarrufu", value: "%" + fmt(weightSave, 1), cls: "v-ok" }
            ],
            comment: "<strong>BURULMA VERİMLİLİĞİ:</strong> Merkeze yakın bölgede <code>τ(r) ≈ 0</code> olduğu için çekirdek yük taşımaz. İç çap <code>" + fmt(dSafe, 1) + " mm</code> açılınca ağırlıktan <strong>%" + fmt(weightSave, 1) + "</strong> tasarruf edilirken dış yüzeyde <code>τ_max = " + fmt(tauMax, 1) + " MPa</code> oluşur."
          };
        },
        initScene: function (view, st, res) {
          buildMeshes(view, st, res);
        },
        onChange: function (view, st, res) {
          var key = [st.mode, st.D, Math.round(res.dSafe * 10)].join("_");
          if (key !== builtKey) {
            buildMeshes(view, st, res);
          }
        },
        onFrame: function (view, st, res, dt, t) {
          var Rvis = 0.44 + (st.D - 20) * 0.011;
          var rvis = Rvis * (res.dSafe / st.D);
          var osc = 0.90 + 0.10 * E3.loop(t, 2.2);
          var twistRad = clamp(deg2rad(res.phiDeg) * (0.4 + 4.2 * st.exag), 0.08, 1.85) * osc;
          var xStart = -1.98;
          var xEnd = 1.80;
          var ov = [];

          // Duvar taraması
          ov.push({ k: "hatch", a: [-2.56, -1.2, 1.2], b: [-2.56, 1.2, 1.2], n: [-0.22, -0.18, 0], color: "#8B95A1" });

          // Orijinal düz referans çizgisi (kesikli, sağ el kuralı +x: +y -> +z)
          var theta0 = 1.15 * Math.PI;
          ov.push({
            k: "line",
            p: [
              [xStart, Rvis * 1.02 * Math.cos(theta0), Rvis * 1.02 * Math.sin(theta0)],
              [xEnd, Rvis * 1.02 * Math.cos(theta0), Rvis * 1.02 * Math.sin(theta0)]
            ],
            color: "#9AA3AE",
            w: 1.6,
            dash: [5, 4]
          });

          // Animasyonlu 3D helis çizgi (kırmızı) + yardımcı sarı helis
          var helisPts = [];
          for (var i = 0; i <= 28; i++) {
            var u = i / 28;
            var x = xStart + u * (xEnd - xStart);
            var th = theta0 + u * twistRad;
            helisPts.push([x, Rvis * 1.03 * Math.cos(th), Rvis * 1.03 * Math.sin(th)]);
          }
          ov.push({ k: "line", p: helisPts, color: "#FF4D42", w: 3.0 });

          // İkinci karşı helis (sarı) derinlik algısını artırır
          var helisPts2 = [];
          for (var j = 0; j <= 24; j++) {
            var u2 = j / 24;
            var x2 = xStart + u2 * (xEnd - xStart);
            var th2 = theta0 + Math.PI + u2 * twistRad;
            helisPts2.push([x2, Rvis * 1.03 * Math.cos(th2), Rvis * 1.03 * Math.sin(th2)]);
          }
          ov.push({ k: "line", p: helisPts2, color: "#F6BE5C", w: 1.8, alpha: 0.75 });

          // Serbest uçtaki dönme açısı φ yarıçap çizgileri (+x etrafında +y -> +z)
          ov.push({
            k: "line",
            p: [[xEnd, 0, 0], [xEnd, Rvis * Math.cos(theta0), Rvis * Math.sin(theta0)]],
            color: "#9AA3AE",
            w: 1.4,
            dash: [3, 3]
          });
          ov.push({
            k: "line",
            p: [[xEnd, 0, 0], [xEnd, Rvis * Math.cos(theta0 + twistRad), Rvis * Math.sin(theta0 + twistRad)]],
            color: "#5FE09E",
            w: 2.8
          });
          ov.push({
            k: "text",
            p: [xEnd + 0.05, Rvis * 0.65 * Math.cos(theta0 + twistRad * 0.5), Rvis * 0.65 * Math.sin(theta0 + twistRad * 0.5) + 0.2],
            t: "φ=" + fmt(res.phiDeg, 2) + "°",
            color: "#5FE09E",
            size: 12,
            box: true
          });

          // Serbest uçta eğrisel 3D tork oku
          pushTorqueArc(
            ov,
            [xEnd + 0.12, 0, 0],
            Rvis + 0.34,
            "x",
            1,
            "#FF4D42",
            "T = " + fmt(st.T, 3) + " kN·m",
            [xEnd + 0.12, Rvis + 0.68, 0]
          );

          // Ön tarafta yüzen 3D kesit ve radyal τ(r) okları (x = 2.66)
          var fx = 2.68;
          var Rfront = Rvis * 1.15;
          var rfront = rvis * 1.15;
          ov.push({ k: "ring", c: [fx, 0, 0], u: [0, 1, 0], v: [0, 0, 1], r: Rfront, color: "#E8E2D5", w: 2.0 });
          if (res.dSafe > 0.2) {
            ov.push({ k: "ring", c: [fx, 0, 0], u: [0, 1, 0], v: [0, 0, 1], r: rfront, color: "#6BC1F5", w: 1.8 });
          }

          // 4 radyal yönde doğrusal τ(r) kayma okları (+x sağ el kuralı: +y -> +z)
          var dirs = [
            { ry: 1, rz: 0, ty: 0, tz: 1 },
            { ry: -1, rz: 0, ty: 0, tz: -1 },
            { ry: 0, rz: 1, ty: -1, tz: 0 },
            { ry: 0, rz: -1, ty: 1, tz: 0 }
          ];
          dirs.forEach(function (d, di) {
            for (var step = 1; step <= 3; step++) {
              var frac = (rfront + (Rfront - rfront) * (step / 3)) / Rfront;
              var rr = frac * Rfront;
              var len = frac * 0.48;
              var py = d.ry * rr;
              var pz = d.rz * rr;
              ov.push({
                k: "arrow",
                a: [fx, py, pz],
                b: [fx, py + d.ty * len, pz + d.tz * len],
                color: step === 3 ? "#FF4D42" : "#F6BE5C",
                w: step === 3 ? 2.6 : 1.6,
                hs: step === 3 ? 9 : 6
              });
            }
            if (di === 0) {
              ov.push({
                k: "text",
                p: [fx, Rfront + 0.32, -0.35],
                t: "τ_max = " + fmt(res.tauMax, 1) + " MPa",
                color: res.tauMax > 80 ? "#FF6B61" : "#F6BE5C",
                size: 12,
                box: true
              });
            }
          });

          view.ov = ov;
        }
      });
    });
  }

  /* ==================== 3. sim-burulma-kompozit (3D Kompozit P8 & Seri Şaft P7) ==================== */

  function registerBurulmaKompozit() {
    var D_OUT = 72;
    var G_AL = 27;
    var L_MM = 2500; // P8 tam boy 2,5 m

    window.SIMS.register("sim-burulma-kompozit", function (container) {
      var E3 = window.E3;
      var objs = {};
      var builtKey = "";

      function buildMeshes(view, st, res) {
        view.clear();
        objs = {};
        // Sabit ankastre duvar (sol, x = -2.35)
        objs.wall = view.add(E3.box(0.42, 2.6, 2.6), { color: "#2A313A", pos: [-2.35, 0, 0] });

        if (st.mode === "kompozit") {
          var R_al = 1.02;
          var r_c = R_al * (st.di / D_OUT);

          // İçteki çelik çekirdek (E3.cyl, mavi-çelik)
          objs.core = view.add(E3.cyl(r_c, 3.85, 30, "x"), { color: "#58B9F5", pos: [-0.12, 0, 0], bias: 0.05 });

          // Dıştaki kesilmiş alüminyum ceket (ön-üst kameraya açık pencere: a0=1.05π, arc=1.45π)
          objs.jacket = view.add(E3.tube(R_al, r_c + 0.015, 3.85, 32, "x", 1.05 * Math.PI, 1.45 * Math.PI), {
            color: "#D9A952",
            pos: [-0.12, 0, 0],
            two: true
          });
        } else {
          // Seri Mod: Parça 1 (Dolu Al 30 mm) + Parça 2 (Kesilmiş Boşluklu Pirinç 25/15,2 mm)
          var r1 = 0.62;
          var R2 = 0.52;
          var r2 = R2 * (15.2 / 25);

          objs.seg1 = view.add(E3.cyl(r1, 1.9, 28, "x"), { color: "#7DB9DF", pos: [-1.15, 0, 0] });
          objs.coupling = view.add(E3.cyl(0.74, 0.16, 28, "x"), { color: "#434E5C", pos: [-0.15, 0, 0] });
          objs.seg2 = view.add(E3.tube(R2, r2, 1.9, 30, "x", 1.05 * Math.PI, 1.45 * Math.PI), {
            color: "#E3B254",
            pos: [0.85, 0, 0],
            two: true
          });
        }

        builtKey = [st.mode, st.di].join("_");
      }

      return create3DSimShell(container, {
        title: "3D İç İçe Kompozit (P8) & Seri Şaft (P7) Modeli",
        hint: "Pencere kesitten iç çekirdeğin ceketle aynı φ açısı kadar döndüğünü, seri modda ise φ₁+φ₂ toplamını gör",
        cam: { yaw: -0.52, pitch: 0.32, dist: 8.6, t: [0.0, 0, 0] },
        defaultMode: "kompozit",
        modes: [
          { id: "kompozit", label: "İç İçe Kompozit (P8 · φ₁=φ₂)" },
          { id: "seri", label: "Seri Şaft (P7 · T₁=T₂)" }
        ],
        sliders: [
          {
            id: "T",
            label: "Tork T (kN·m)",
            min: 0.1,
            max: 8.0,
            step: 0.0025,
            def: 4.0,
            format: function (v) {
              return v < 1 ? fmt(v * 1000, 1) + " N·m" : fmt(v, 2) + " kN·m";
            }
          },
          { id: "di", label: "Çekirdek d (mm)", min: 36, max: 62, step: 1, def: 54, format: function (v) { return fmt(v, 0) + " mm"; } },
          { id: "Gc", label: "G_çekirdek (GPa)", min: 27, max: 100, step: 1, def: 77, format: function (v) { return fmt(v, 0) + " GPa"; } }
        ],
        presets: [
          { label: "Son Ders P8 (4 kN·m, 54/72)", mode: "kompozit", values: { T: 4.0, di: 54, Gc: 77 } },
          { label: "Eşit Malzeme (G=77/77)", mode: "kompozit", values: { T: 4.0, di: 54, Gc: 27 } },
          { label: "Seri Mod · P7 (132,5 N·m)", mode: "seri", values: { T: 0.1325, di: 54, Gc: 39 } }
        ],
        compute: function (st) {
          if (st.mode === "kompozit") {
            var Jc = (Math.PI / 32) * Math.pow(st.di, 4);
            var Jout = (Math.PI / 32) * Math.pow(D_OUT, 4);
            var Ja = Jout - Jc;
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
                { label: "T_çelik / T_al", value: fmt(Tc, 2) + " / " + fmt(Ta, 2) + " kN·m", cls: "v-mavi" },
                { label: "τ_çelik (MPa)", value: fmt(tauC, 1) + " MPa", cls: "v-led" },
                { label: "τ_al (MPa)", value: fmt(tauA, 1) + " MPa", cls: "v-amber" },
                { label: "φ_A (derece)", value: fmt(phi, 2) + "°", cls: "v-ok" }
              ],
              comment: "<strong>KOMPOZİT UYUMLULUK (φ_ç = φ_al):</strong> Çelik çekirdek daha rijit olduğundan torkun <strong>%" + fmt(safeDiv(Tc * 100, st.T, 50), 1) + "</strong>'ini taşır. Ara yüzeyde (r=" + fmt(st.di / 2, 1) + " mm) gerilme aniden <code>" + fmt(tauC, 1) + " → " + fmt(tauA_inner, 1) + " MPa</code>'ya sıçrar."
            };
          } else {
            // Seri: Dolu Al (30 mm, L=1 m, G=27 GPa) + Boşluklu Pirinç (25/15.2 mm, L=1 m, G=Gc)
            var J1 = (Math.PI / 32) * Math.pow(30, 4);
            var J2 = (Math.PI / 32) * (Math.pow(25, 4) - Math.pow(15.2, 4));
            var tau1 = safeDiv(st.T * 1e6 * 15, J1, 0);
            var tau2 = safeDiv(st.T * 1e6 * 12.5, J2, 0);
            var phi1 = rad2deg(safeDiv(st.T * 1e6 * 1000, G_AL * 1000 * J1, 0));
            var phi2 = rad2deg(safeDiv(st.T * 1e6 * 1000, st.Gc * 1000 * J2, 0));
            var phiTot = phi1 + phi2;
            return {
              Tc: st.T, Ta: st.T, tauC: tau1, tauA: tau2, phi1: phi1, phi2: phi2, phi: phiTot,
              metrics: [
                { label: "T₁ = T₂ (Seri)", value: st.T < 1 ? fmt(st.T * 1000, 1) + " N·m" : fmt(st.T, 2) + " kN·m", cls: "v-amber" },
                { label: "τ_Al (30 mm)", value: fmt(tau1, 1) + " MPa", cls: tau1 > 25.5 ? "v-led" : "v-mavi" },
                { label: "τ_Pirinç (25/15,2)", value: fmt(tau2, 1) + " MPa", cls: tau2 > 50.5 ? "v-led" : "v-amber" },
                { label: "φ_A = φ₁+φ₂", value: fmt(phiTot, 2) + "°", cls: "v-ok" }
              ],
              comment: "<strong>SERİ ŞAFT (P7 · T₁ = T₂):</strong> İki parça da aynı <code>T = " + (st.T < 1 ? fmt(st.T * 1000, 1) + " N·m" : fmt(st.T, 2) + " kN·m") + "</code> torkunu taşır. Dönme açıları uç uca toplanır: <code>φ₁ (" + fmt(phi1, 2) + "°) + φ₂ (" + fmt(phi2, 2) + "°) = " + fmt(phiTot, 2) + "°</code>."
            };
          }
        },
        initScene: function (view, st, res) {
          buildMeshes(view, st, res);
        },
        onChange: function (view, st, res) {
          var key = [st.mode, st.di].join("_");
          if (key !== builtKey) {
            buildMeshes(view, st, res);
          }
        },
        onFrame: function (view, st, res, dt, t) {
          var ov = [];
          var osc = 0.88 + 0.12 * E3.loop(t, 2.2);
          ov.push({ k: "hatch", a: [-2.56, -1.25, 1.25], b: [-2.56, 1.25, 1.25], n: [-0.22, -0.18, 0], color: "#8B95A1" });

          if (st.mode === "kompozit") {
            var R_al = 1.02;
            var r_c = R_al * (st.di / D_OUT);
            var twist = clamp(deg2rad(res.phi) * 8.5, 0.18, 1.55) * osc;
            var x0 = -2.02, x1 = 1.80;

            // Senkronize mavi (çekirdek) ve kırmızı (alüminyum ceket) 3D helis çizgiler (+x sağ el kuralı)
            var ptsCore = [], ptsJacket = [];
            for (var i = 0; i <= 26; i++) {
              var u = i / 26;
              var x = x0 + u * (x1 - x0);
              var thC = 0.78 * Math.PI + u * twist;
              var thJ = 1.12 * Math.PI + u * twist;
              ptsCore.push([x, (r_c + 0.025) * Math.cos(thC), (r_c + 0.025) * Math.sin(thC)]);
              ptsJacket.push([x, (R_al + 0.025) * Math.cos(thJ), (R_al + 0.025) * Math.sin(thJ)]);
            }
            ov.push({ k: "line", p: ptsCore, color: "#58B9F5", w: 3.0 });
            ov.push({ k: "line", p: ptsJacket, color: "#FF4D42", w: 3.0 });

            // Ön yüzde gerilme sıçrama vektörleri (+z yönünde, sağ el kuralıyla uyumlu)
            var scaleV = 0.55 / Math.max(res.tauC, res.tauA, 30);
            var lenC = clamp(res.tauC * scaleV, 0.1, 0.75);
            var lenAi = clamp(res.tauA_inner * scaleV, 0.06, 0.75);
            var lenAo = clamp(res.tauA * scaleV, 0.08, 0.75);
            ov.push({ k: "arrow", a: [x1 + 0.04, r_c, 0], b: [x1 + 0.04, r_c, lenC], color: "#58B9F5", w: 2.8, hs: 9 });
            ov.push({ k: "arrow", a: [x1 + 0.04, r_c + 0.03, 0], b: [x1 + 0.04, r_c + 0.03, lenAi], color: "#F6BE5C", w: 2.2, hs: 7 });
            ov.push({ k: "arrow", a: [x1 + 0.04, R_al, 0], b: [x1 + 0.04, R_al, lenAo], color: "#FF4D42", w: 2.8, hs: 9 });
            ov.push({ k: "line", p: [[x1 + 0.04, 0, 0], [x1 + 0.04, r_c, lenC], [x1 + 0.04, r_c + 0.03, lenAi], [x1 + 0.04, R_al, lenAo]], color: "#5FE09E", w: 1.6, dash: [4, 3] });

            pushTorqueArc(ov, [x1 + 0.18, 0, 0], R_al + 0.28, "x", 1, "#FF4D42", "T = " + fmt(st.T, 2) + " kN·m", [x1 + 0.18, R_al + 0.65, 0]);
            ov.push({ k: "text", p: [-1.9, 1.35, 0], t: "B (Ankastre)", color: "#9AA3AE", size: 12, box: true });
            ov.push({ k: "text", p: [-0.2, -1.25, 0.6], t: "Çekirdek: %" + fmt(res.pctC, 0) + " T · Kılıf: %" + fmt(100 - res.pctC, 0) + " T", color: "#5FE09E", size: 12, box: true });
          } else {
            // Seri mod helisleri (eklemeli φ1 + φ2)
            var tw1 = clamp(deg2rad(res.phi1) * 3.8, 0.12, 0.95) * osc;
            var tw2 = clamp(deg2rad(res.phi2) * 3.8, 0.15, 1.15) * osc;
            var p1 = [], p2 = [];
            for (var k = 0; k <= 16; k++) {
              var u1 = k / 16;
              var xx1 = -2.1 + u1 * 1.85;
              var th1 = 0.15 + u1 * tw1;
              p1.push([xx1, -0.64 * Math.cos(th1), 0.64 * Math.sin(th1)]);
            }
            for (var m = 0; m <= 16; m++) {
              var u2 = m / 16;
              var xx2 = -0.05 + u2 * 1.85;
              var th2 = 0.15 + tw1 + u2 * tw2;
              p2.push([xx2, -0.54 * Math.cos(th2), 0.54 * Math.sin(th2)]);
            }
            ov.push({ k: "line", p: p1, color: "#58B9F5", w: 3.0 });
            ov.push({ k: "line", p: p2, color: "#FF4D42", w: 3.0 });

            pushTorqueArc(ov, [1.96, 0, 0], 0.85, "x", 1, "#FF4D42", "T = " + (st.T < 1 ? fmt(st.T * 1000, 1) + " N·m" : fmt(st.T, 2) + " kN·m"), [1.96, 1.15, 0]);
            ov.push({ k: "text", p: [-1.15, 0.96, 0], t: "Al 30 mm · φ₁=" + fmt(res.phi1, 2) + "°", color: "#58B9F5", size: 12, box: true });
            ov.push({ k: "text", p: [0.95, 0.96, 0], t: "Pirinç 25/15,2 · φ₂=" + fmt(res.phi2, 2) + "°", color: "#F6BE5C", size: 12, box: true });
          }

          view.ov = ov;
        }
      });
    });
  }

  /* ==================== 4. sim-disli-guc (3D Dönen 4 Dişli · 3 Şaft) ==================== */

  function registerDisliGuc() {
    var TAU_ALLOW = 75.0;
    var D_AB = 16;
    var D_EF = 28;

    window.SIMS.register("sim-disli-guc", function (container) {
      var E3 = window.E3;
      var objs = {};
      var builtKey = "";

      function buildMeshes(view, st) {
        view.clear();
        var rCD = 0.11 + (st.dCD - 16) * 0.008;
        var Rs = 0.50;
        var Rb = 1.25; // tam 2,50:1 oranı (30 / 12 = 2,5)
        var yCD = 0.95 - (Rs + Rb); // -0.80

        // Motor A (sol üst) ve Makine F (sağ üst)
        objs.motor = view.add(E3.box(0.85, 0.88, 0.88), { color: "#2D4A3E", pos: [-2.85, 0.95, 0] });
        objs.machine = view.add(E3.box(0.85, 0.95, 0.95), { color: "#2B3F54", pos: [2.85, 0.95, 0] });

        // 3 Şaft
        objs.shAB = view.add(E3.cyl(0.11, 1.55, 22, "x"), { color: "#9AA6B2", pos: [-1.70, 0.95, 0] });
        objs.shCD = view.add(E3.cyl(rCD, 2.25, 24, "x"), { color: "#F6BE5C", pos: [0.0, yCD, 0] });
        objs.shEF = view.add(E3.cyl(0.18, 1.55, 24, "x"), { color: "#58B9F5", pos: [1.70, 0.95, 0] });

        // Yatak blokları
        objs.brg1 = view.add(E3.box(0.20, 0.45, 0.45), { color: "#363E47", pos: [-1.85, 0.95, 0] });
        objs.brg2 = view.add(E3.box(0.20, 0.45, 0.45), { color: "#363E47", pos: [1.85, 0.95, 0] });
        objs.brg3 = view.add(E3.box(0.20, 0.48, 0.48), { color: "#363E47", pos: [0.0, yCD, 0] });

        // 4 adet 3D ekstrüde dişli (E3.gear) B(12 diş) <-> C(30 diş) ve D(12 diş) <-> E(30 diş)
        objs.gearB = view.add(E3.gear(Rs, 12, 0.26, "x"), { color: "#5FE09E", pos: [-0.95, 0.95, 0], bias: -0.04 });
        objs.gearC = view.add(E3.gear(Rb, 30, 0.26, "x"), { color: "#F6BE5C", pos: [-0.95, yCD, 0], bias: -0.04 });
        objs.gearD = view.add(E3.gear(Rs, 12, 0.26, "x"), { color: "#F6BE5C", pos: [0.95, yCD, 0], bias: -0.04 });
        objs.gearE = view.add(E3.gear(Rb, 30, 0.26, "x"), { color: "#58B9F5", pos: [0.95, 0.95, 0], bias: -0.04 });

        builtKey = String(st.dCD);
      }

      return create3DSimShell(container, {
        title: "3D Dönen 4 Dişli · 3 Şaft Güç Aktarma Sistemi (P9)",
        hint: "Her kademede devir 2,5× düşerken tork 2,5× katlanır; τ_CD > 75 MPa olunca ara şaft CD LED kırmızısına döner",
        cam: { yaw: -0.45, pitch: 0.26, dist: 9.2, t: [0, 0.08, 0] },
        sliders: [
          { id: "P", label: "Güç P (kW)", min: 2, max: 12, step: 0.05, def: 7.11, format: function (v) { return fmt(v, 2) + " kW"; } },
          { id: "f", label: "Frekans f (Hz)", min: 10, max: 40, step: 1, def: 24, format: function (v) { return fmt(v, 0) + " Hz"; } },
          { id: "dCD", label: "Ara Şaft d_CD (mm)", min: 16, max: 26, step: 0.5, def: 20, format: function (v) { return fmt(v, 1) + " mm"; } }
        ],
        presets: [
          { label: "Son Ders P9 Sınır (7,11 kW)", values: { P: 7.11, f: 24, dCD: 20 } },
          { label: "Aşırı Yük (9,5 kW — CD Kırılır!)", values: { P: 9.5, f: 24, dCD: 20 } },
          { label: "Frekansı 2× Artır (Tork Yarıya!)", values: { P: 7.11, f: 40, dCD: 20 } }
        ],
        compute: function (st) {
          var omegaAB = 2 * Math.PI * st.f;
          var TAB = safeDiv(st.P * 1000, omegaAB, 0);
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
            TAB: TAB,
            TCD: TCD,
            TEF: TEF,
            tauAB: tauAB,
            tauCD: tauCD,
            tauEF: tauEF,
            failCD: failCD,
            metrics: [
              { label: "T_AB / T_CD / T_EF", value: fmt(TAB, 1) + " / " + fmt(TCD, 1) + " / " + fmt(TEF, 0) + " N·m", cls: "v-amber" },
              { label: "τ_AB (MPa)", value: fmt(tauAB, 1) + " MPa", cls: tauAB > TAU_ALLOW ? "v-led" : "v-ok" },
              { label: "τ_CD (Darboğaz)", value: fmt(tauCD, 1) + " MPa", cls: failCD ? "v-led" : "v-ok" },
              { label: "τ_EF (MPa)", value: fmt(tauEF, 1) + " MPa", cls: tauEF > TAU_ALLOW ? "v-led" : "v-mavi" }
            ],
            comment: failCD
              ? "<strong style='color:#FF6B61'>DARBOĞAZ AŞILDI:</strong> CD şaftındaki tork motorun 2,5 katıdır (<code>" + fmt(TCD, 1) + " N·m</code>). <code>τ_CD = " + fmt(tauCD, 1) + " MPa > 75 MPa</code> sınırını aştığı için ara şaft CD'de kırmızı alarm yanıyor!"
              : "<strong>GÜÇ İLETİMİ DENGESİ:</strong> Aynı güçte hız her kademede <code>2,5×</code> düşerken tork <code>2,5×</code> büyür. Kritik CD şaftı <code>" + fmt(tauCD, 1) + " / 75,0 MPa</code> sınırında dönüyor."
          };
        },
        initScene: function (view, st, res) {
          buildMeshes(view, st, res);
        },
        onChange: function (view, st) {
          if (String(st.dCD) !== builtKey) {
            buildMeshes(view, st);
          }
        },
        onFrame: function (view, st, res, dt, t) {
          var speed = (st.f / 24) * 3.0;
          var aB = t * speed;
          var aCD = -aB / 2.5;

          objs.gearB.rot = [aB, 0, 0];
          objs.shAB.rot = [aB, 0, 0];
          objs.gearC.rot = [aCD + Math.PI / 30, 0, 0];
          objs.shCD.rot = [aCD, 0, 0];
          objs.gearD.rot = [aCD, 0, 0];
          objs.gearE.rot = [-aCD / 2.5 + Math.PI / 30, 0, 0];
          objs.shEF.rot = [-aCD / 2.5 + Math.PI / 30, 0, 0];

          var pulse = E3.loop(t, 6.5);
          if (res.failCD) {
            objs.shCD.color = E3.mixHex("#FF2D20", "#FF7B73", pulse);
            objs.shCD.glow = 0.45 + 0.35 * pulse;
            objs.gearC.color = "#FF4D42";
            objs.gearD.color = "#FF4D42";
          } else {
            objs.shCD.color = res.tauCD > 68 ? "#F6BE5C" : "#E5AE4E";
            objs.shCD.glow = 0;
            objs.gearC.color = "#F6BE5C";
            objs.gearD.color = "#F6BE5C";
          }

          var ov = [];
          ov.push({ k: "text", p: [-2.85, 1.72, 0], t: "Motor A\n" + fmt(st.P, 2) + " kW · " + fmt(st.f, 0) + " Hz", color: "#5FE09E", size: 11, box: true });
          ov.push({ k: "text", p: [2.85, 1.75, 0], t: "Makine F", color: "#58B9F5", size: 11, box: true });

          ov.push({ k: "text", p: [-1.75, 1.48, 0.35], t: "AB: " + fmt(res.TAB, 1) + " N·m\nτ=" + fmt(res.tauAB, 1) + " MPa", color: res.tauAB > TAU_ALLOW ? "#FF6B61" : "#E8E2D5", size: 11, box: true });
          ov.push({ k: "text", p: [0.0, -1.56, 0.45], t: "CD (Darboğaz): " + fmt(res.TCD, 1) + " N·m\nτ=" + fmt(res.tauCD, 1) + " / 75 MPa", color: res.failCD ? "#FF4D42" : "#F6BE5C", size: 12, box: true });
          ov.push({ k: "text", p: [1.75, 1.48, 0.35], t: "EF: " + fmt(res.TEF, 0) + " N·m\nτ=" + fmt(res.tauEF, 1) + " MPa", color: res.tauEF > TAU_ALLOW ? "#FF6B61" : "#6BC1F5", size: 11, box: true });

          ov.push({ k: "text", p: [-0.95, 0.10, 0.6], t: "B(60) ↔ C(150)\ni₁ = 2,5", color: "#C5CBD3", size: 10, box: true });
          ov.push({ k: "text", p: [0.95, 0.10, 0.6], t: "D(60) ↔ E(150)\ni₂ = 2,5", color: "#C5CBD3", size: 10, box: true });

          view.ov = ov;
        }
      });
    });
  }

  /* ==================== 5. sim-egilme-lif (3D Eğilen Kiriş & Gerilme Prizması) ==================== */

  function registerEgilmeLif() {
    var PROFILES = {
      w200:   { name: "W200×22.5 I-Profil", I: 20.0e6, c: 103, W: 194e3, hVis: 1.24, wVis: 0.72 },
      rect_v: { name: "Dikdörtgen (Dik 60×120)", I: 8.64e6, c: 60, W: 144e3, hVis: 1.16, wVis: 0.58 },
      rect_h: { name: "Dikdörtgen (Yatay 120×60)", I: 2.16e6, c: 30, W: 72e3, hVis: 0.58, wVis: 1.16 },
      ring:   { name: "Halka Boru (D=100, d=70)", I: (Math.PI / 64) * (Math.pow(100, 4) - Math.pow(70, 4)), c: 50, W: ((Math.PI / 64) * (Math.pow(100, 4) - Math.pow(70, 4))) / 50, hVis: 1.04, wVis: 1.04 }
    };

    window.SIMS.register("sim-egilme-lif", function (container) {
      var E3 = window.E3;
      var segs = [];
      var topStrips = [];
      var botStrips = [];
      var frontSec = null;
      var builtMode = "";
      var N_SEGS = 12;
      var SPAN = 4.6;
      var dL = SPAN / N_SEGS;

      function makeSegMesh(mode) {
        if (mode === "w200") return E3.ibeam(0.72, 1.24, 0.12, 0.08, dL + 0.015);
        if (mode === "rect_v") return E3.box(dL + 0.015, 1.16, 0.58);
        if (mode === "rect_h") return E3.box(dL + 0.015, 0.58, 1.16);
        return E3.tube(0.52, 0.364, dL + 0.015, 24, "x");
      }

      function makeFrontMesh(mode) {
        if (mode === "w200") return E3.ibeam(0.72, 1.24, 0.12, 0.08, 0.16);
        if (mode === "rect_v") return E3.box(0.16, 1.16, 0.58);
        if (mode === "rect_h") return E3.box(0.16, 0.58, 1.16);
        return E3.tube(0.52, 0.364, 0.16, 26, "x");
      }

      function buildMeshes(view, st) {
        view.clear();
        segs = [];
        topStrips = [];
        botStrips = [];
        var p = PROFILES[st.mode] || PROFILES.w200;
        var isTwo = st.mode === "w200" || st.mode === "ring";
        var segMesh = makeSegMesh(st.mode);
        var stripW = st.mode === "ring" ? 0.36 : p.wVis * 0.96;
        var stripMesh = E3.box(dL + 0.01, 0.055, stripW);

        for (var i = 0; i < N_SEGS; i++) {
          var ob = view.add(segMesh, { color: "#8B95A1", two: isTwo });
          var ts = view.add(stripMesh, { color: "#58B9F5", bias: -0.05 });
          var bs = view.add(stripMesh, { color: "#FF4D42", bias: -0.05 });
          segs.push(ob);
          topStrips.push(ts);
          botStrips.push(bs);
        }

        // Mesnet blokları (sol sabit mafsal, sağ kayıcı)
        view.add(E3.box(0.32, 0.36, 0.95), { color: "#3A424D", pos: [-SPAN / 2, -p.hVis / 2 - 0.20, 0] });
        view.add(E3.cyl(0.12, 0.95, 20, "z"), { color: "#5FE09E", pos: [SPAN / 2, -p.hVis / 2 - 0.14, 0] });

        // Sağda kesit + gerilme prizması gösterge modeli (x = +3.10)
        frontSec = view.add(makeFrontMesh(st.mode), { color: "#3D4754", pos: [3.15, 0, 0], two: isTwo });

        builtMode = st.mode;
      }

      return create3DSimShell(container, {
        title: "3D Eğilen Kiriş, Tarafsız Eksen & Kesit Gerilme Prizması",
        hint: "Aynı dikdörtgeni dikten yataya çevirince atalet momentinin 4× düştüğünü ve kirişin çok daha fazla eğildiğini gör",
        cam: { yaw: -0.50, pitch: 0.28, dist: 9.2, t: [0.35, 0, 0] },
        defaultMode: "w200",
        modes: [
          { id: "w200", label: "W200×22.5 I-Profil" },
          { id: "rect_v", label: "Dikdörtgen (Dik)" },
          { id: "rect_h", label: "Dikdörtgen (Yatay — 4× Zayıf!)" },
          { id: "ring", label: "Halka Boru" }
        ],
        sliders: [
          { id: "M", label: "Moment M (kN·m)", min: -40, max: 40, step: 1, def: 26, format: function (v) { return fmt(v, 0) + " kN·m"; } }
        ],
        presets: [
          { label: "Son Ders P6 (W200×22.5, 26 kN·m)", mode: "w200", values: { M: 26 } },
          { label: "Dik vs Yatay Farkı!", mode: "rect_h", values: { M: 20 } },
          { label: "Ters Moment (-20 kN·m)", mode: "rect_v", values: { M: -20 } },
          { label: "Halka (Doğru W!)", mode: "ring", values: { M: 15 } }
        ],
        compute: function (st) {
          var p = PROFILES[st.mode] || PROFILES.w200;
          var sigMag = safeDiv(Math.abs(st.M) * 1e6, p.W, 0);
          var sigTop = st.M >= 0 ? -sigMag : sigMag;
          var sigBot = -sigTop;
          return {
            p: p,
            sigMag: sigMag,
            sigTop: sigTop,
            sigBot: sigBot,
            metrics: [
              { label: "I_z (×10⁶ mm⁴)", value: fmt(p.I / 1e6, 2), cls: "v-mavi" },
              { label: "W_z (×10³ mm³)", value: fmt(p.W / 1e3, 1), cls: "v-amber" },
              { label: "σ_üst (MPa)", value: fmt(sigTop, 1) + " MPa", cls: sigTop >= 0 ? "v-led" : "v-mavi" },
              { label: "σ_alt (MPa)", value: fmt(sigBot, 1) + " MPa", cls: sigBot >= 0 ? "v-led" : "v-mavi" }
            ],
            comment: "<strong>BERNOULLI-NAVİER (σ = M·y / I):</strong> Pozitif moment (<code>M > 0</code>) kirişi gülen yüz gibi büker: üst lif kısalır (<strong>basma · mavi</strong>), alt lif uzar (<strong>çekme · kırmızı</strong>), yeşil tarafsız eksende <code>σ = 0</code>! <code>|σ_max| = " + fmt(sigMag, 1) + " MPa</code>."
          };
        },
        initScene: function (view, st) {
          buildMeshes(view, st);
        },
        onChange: function (view, st) {
          if (st.mode !== builtMode) buildMeshes(view, st);
        },
        onFrame: function (view, st, res, dt, t) {
          var p = res.p;
          var osc = 0.94 + 0.06 * E3.loop(t, 2.3);
          // I düştükçe eğrilik artar (rect_h belirgin daha çok bükülür!)
          var stiffScale = Math.pow(8.64e6 / p.I, 0.55);
          var bend = clamp((st.M / 40) * 0.42 * stiffScale, -0.58, 0.58) * osc;
          var halfSpan = SPAN / 2;
          var halfH = p.hVis / 2;
          var topCol = st.M >= 0 ? "#58B9F5" : "#FF4D42";
          var botCol = st.M >= 0 ? "#FF4D42" : "#58B9F5";
          var glowLvl = clamp(Math.abs(st.M) / 40, 0, 1) * 0.35;

          var naPts = [];
          for (var i = 0; i < N_SEGS; i++) {
            var u = -1 + 2 * ((i + 0.5) / N_SEGS);
            var x = u * halfSpan;
            var y = -bend * (1 - u * u);
            var dydx = (2 * bend * u) / halfSpan;
            var ang = Math.atan(dydx);
            var nx = -Math.sin(ang);
            var ny = Math.cos(ang);

            segs[i].pos = [x, y, 0];
            segs[i].rot = [0, 0, ang];

            topStrips[i].pos = [x + nx * (halfH + 0.02), y + ny * (halfH + 0.02), 0];
            topStrips[i].rot = [0, 0, ang];
            topStrips[i].color = topCol;
            topStrips[i].glow = glowLvl;

            botStrips[i].pos = [x - nx * (halfH + 0.02), y - ny * (halfH + 0.02), 0];
            botStrips[i].rot = [0, 0, ang];
            botStrips[i].color = botCol;
            botStrips[i].glow = glowLvl;

            naPts.push([x, y, p.wVis / 2 + 0.04]);
          }

          var ov = [];
          // Yeşil kesikli tarafsız eksen
          ov.push({ k: "line", p: [[-halfSpan, 0, p.wVis / 2 + 0.04]].concat(naPts, [[halfSpan, 0, p.wVis / 2 + 0.04]]), color: "#5FE09E", w: 2.6, dash: [6, 4] });
          ov.push({ k: "text", p: [0, -bend + 0.05, p.wVis / 2 + 0.25], t: "Tarafsız Eksen (σ=0)", color: "#5FE09E", size: 11, box: true });

          // Üst / alt etiketler
          if (Math.abs(st.M) > 0.5) {
            ov.push({ k: "text", p: [0, -bend + halfH + 0.42, 0], t: st.M >= 0 ? "Üst: BASMA (" + fmt(res.sigTop, 1) + " MPa)" : "Üst: ÇEKME (+" + fmt(res.sigTop, 1) + " MPa)", color: topCol, size: 12, box: true });
            ov.push({ k: "text", p: [0, -bend - halfH - 0.42, 0], t: st.M >= 0 ? "Alt: ÇEKME (+" + fmt(res.sigBot, 1) + " MPa)" : "Alt: BASMA (" + fmt(res.sigBot, 1) + " MPa)", color: botCol, size: 12, box: true });
          }

          // Sağda kesit + 3D Gerilme Prizması okları (x = 3.15)
          var sx = 3.15;
          var axBase = sx + 0.58;
          var maxArrow = clamp((res.sigMag / 220) * 0.75, 0.08, 0.85);
          // Düşey referans ekseni
          ov.push({ k: "line", p: [[axBase, -halfH, 0], [axBase, halfH, 0]], color: "#9AA3AE", w: 1.5 });
          ov.push({ k: "line", p: [[sx - p.wVis / 2, 0, 0], [sx + p.wVis / 2 + 0.12, 0, 0]], color: "#5FE09E", w: 1.8, dash: [4, 3] });

          if (Math.abs(st.M) > 0.2) {
            var sgn = st.M >= 0 ? 1 : -1; // M>0: üst basma (-x yönü sola itiyor), alt çekme (+x yönü sağa çekiyor)
            for (var k = -2; k <= 2; k++) {
              if (k === 0) continue;
              var yf = (k / 2) * halfH;
              var frac = k / 2; // +1 üst, -1 alt
              var dir = -sgn * frac; // M>0 ve k>0 -> sola (-1, basma); k<0 -> sağa (+1, çekme)
              var colA = dir < 0 ? "#58B9F5" : "#FF4D42";
              var dxA = dir * maxArrow;
              ov.push({ k: "arrow", a: [axBase, yf, 0], b: [axBase + dxA, yf, 0], color: colA, w: Math.abs(k) === 2 ? 2.6 : 1.7, hs: 7 });
            }
            // Kelebek / prizma eğik çizgisi
            ov.push({
              k: "line",
              p: [[axBase - sgn * maxArrow, halfH, 0], [axBase + sgn * maxArrow, -halfH, 0]],
              color: "#F6BE5C",
              w: 2.0
            });
            ov.push({ k: "text", p: [axBase + 0.15, halfH + 0.30, 0], t: fmt(res.sigTop, 1) + " MPa", color: topCol, size: 11, box: true });
            ov.push({ k: "text", p: [axBase + 0.15, -halfH - 0.30, 0], t: fmt(res.sigBot, 1) + " MPa", color: botCol, size: 11, box: true });
          }

          view.ov = ov;
        }
      });
    });
  }

  /* ==================== 6. sim-eksantrik-direk (3D Dairesel Direk & Eksantrik Basma P5) ==================== */

  function registerEksantrikDirek() {
    window.SIMS.register("sim-eksantrik-direk", function (container) {
      var E3 = window.E3;
      var objs = {};
      var builtKey = "";

      function buildMeshes(view, st) {
        view.clear();
        var rCol = 0.62 + (st.a - 25) * 0.014;
        var rCap = rCol * 1.24;

        // Taban kaidesi
        objs.base = view.add(E3.box(2.9, 0.24, 2.9), { color: "#2A313A", pos: [0, -1.62, 0] });

        // Dairesel direk (E3.cyl)
        objs.col = view.add(E3.cyl(rCol, 2.55, 32, "y"), { color: "#8B95A1", pos: [0, -0.22, 0] });

        // Eğilen üst rijit plaka
        objs.cap = view.add(E3.cyl(rCap, 0.18, 32, "y"), { color: "#4B5666", pos: [0, 1.14, 0], bias: -0.05 });

        // 4 yük pedi (A, B, C, D)
        objs.pads = {
          A: view.add(E3.cyl(0.12, 0.08, 14, "y"), { color: "#FF4D42" }),
          B: view.add(E3.cyl(0.12, 0.08, 14, "y"), { color: "#FF4D42" }),
          C: view.add(E3.cyl(0.12, 0.08, 14, "y"), { color: "#FF4D42" }),
          D: view.add(E3.cyl(0.12, 0.08, 14, "y"), { color: "#FF4D42" })
        };

        builtKey = String(st.a);
      }

      return create3DSimShell(container, {
        title: "3D Dairesel Direk: 4 Kuvvet Aç/Kapa & Eksantrik Eğilme (P5)",
        hint: "Simetrik yüklerden biri kalkınca rijit kapak eğilir; taban halkasındaki mavi/kırmızı oklar gerilme düzlemini gösterir",
        cam: { yaw: -0.64, pitch: 0.36, dist: 8.6, t: [0, -0.1, 0] },
        defaultMode: "p5a",
        modes: [
          { id: "all4", label: "4 Kuvvet" },
          { id: "p5a", label: "P5(a): D Yok" },
          { id: "p5b", label: "P5(b): C & D Yok" },
          { id: "onlyB", label: "Sadece B (Çekme Çıkar!)" }
        ],
        sliders: [
          { id: "P", label: "Kuvvet P (kN)", min: 40, max: 160, step: 5, def: 100, format: function (v) { return fmt(v, 0) + " kN"; } },
          { id: "a", label: "Yarıçap a (mm)", min: 25, max: 60, step: 1, def: 40, format: function (v) { return fmt(v, 0) + " mm"; } }
        ],
        presets: [
          { label: "P5(a): -139,3 MPa", mode: "p5a", values: { P: 100, a: 40 } },
          { label: "P5(b): -152,3 MPa", mode: "p5b", values: { P: 100, a: 40 } },
          { label: "4 Kuvvet (-79,6 MPa)", mode: "all4", values: { P: 100, a: 40 } },
          { label: "Sadece B (Çekme de Var!)", mode: "onlyB", values: { P: 100, a: 40 } }
        ],
        compute: function (st) {
          var active = {
            A: st.mode !== "onlyB",
            B: true,
            C: st.mode === "all4" || st.mode === "p5a",
            D: st.mode === "all4"
          };
          var n = (active.A ? 1 : 0) + (active.B ? 1 : 0) + (active.C ? 1 : 0) + (active.D ? 1 : 0);
          var F = n * st.P;
          // Koordinatlar: A(+a, 0), B(0, -a), C(-a, 0), D(0, +a)
          var sumX = (active.A ? 1 : 0) - (active.C ? 1 : 0);
          var sumZ = (active.D ? 1 : 0) - (active.B ? 1 : 0);
          var eccFactor = Math.hypot(sumX, sumZ);
          var M_kNm = st.P * (st.a / 1000) * eccFactor;
          var A_mm2 = Math.PI * st.a * st.a;
          var W_mm3 = (Math.PI * Math.pow(st.a, 3)) / 4;
          var sigAxial = safeDiv(-(F * 1000), A_mm2, 0);
          var sigBend = safeDiv(M_kNm * 1e6, W_mm3, 0);
          var sigMaxComp = sigAxial - sigBend;
          var sigOpposite = sigAxial + sigBend;
          return {
            active: active,
            n: n,
            F: F,
            sumX: sumX,
            sumZ: sumZ,
            eccFactor: eccFactor,
            M_kNm: M_kNm,
            sigAxial: sigAxial,
            sigBend: sigBend,
            sigMaxComp: sigMaxComp,
            sigOpposite: sigOpposite,
            metrics: [
              { label: "F (kN)", value: fmt(F, 0) + " kN (" + n + "P)", cls: "v-mavi" },
              { label: "M_bileşke (kN·m)", value: fmt(M_kNm, 2) + " kN·m", cls: "v-amber" },
              { label: "σ_max Basma", value: fmt(sigMaxComp, 1) + " MPa", cls: "v-led" },
              { label: "σ_karşı Kenar", value: fmt(sigOpposite, 1) + " MPa", cls: sigOpposite > 0.1 ? "v-led" : "v-ok" }
            ],
            comment: sigOpposite > 0.1
              ? "<strong>TARAFSIZ EKSEN KESİTİN İÇİNDE (ÇEKME DOĞAR):</strong> Eksantriklik momenti eksenel basmayı yendi! Karşı kenarda <code>+" + fmt(sigOpposite, 1) + " MPa</code> <strong>çekme</strong> (kırmızı yukarı oklar), diğer kenarda <code>" + fmt(sigMaxComp, 1) + " MPa</code> basma oluşuyor."
              : "<strong>DAİRESEL KESİT SİMETRİSİ:</strong> İki dik eksendeki momentlerin vektörel bileşkesi <code>M = " + (eccFactor > 1.3 ? "√2·P·a" : (eccFactor > 0.5 ? "P·a" : "0")) + "</code> doğrudan tek eğilme terimi verir → <code>σ_max = " + fmt(sigMaxComp, 1) + " MPa</code>."
          };
        },
        initScene: function (view, st) {
          buildMeshes(view, st);
        },
        onChange: function (view, st) {
          if (String(st.a) !== builtKey) buildMeshes(view, st);
        },
        onFrame: function (view, st, res, dt, t) {
          var rCol = 0.62 + (st.a - 25) * 0.014;
          var rLoad = rCol * 0.98;
          var pulse = E3.loop(t, 3.0);
          var tiltScale = clamp(res.M_kNm / 6.0, 0, 1.2) * (0.14 + 0.02 * pulse);
          var eccLen = res.eccFactor || 1;
          var ux = res.eccFactor > 1e-4 ? res.sumX / eccLen : 0;
          var uz = res.eccFactor > 1e-4 ? res.sumZ / eccLen : 0;

          // Kapak eğilme açıları: +x basarsa rz < 0; +z basarsa rx > 0
          var rx = tiltScale * uz;
          var rz = -tiltScale * ux;
          var sink = clamp(res.F / 640, 0.02, 0.14);
          var capY = 1.14 - sink;

          objs.cap.pos = [0, capY, 0];
          objs.cap.rot = [rx, 0, rz];

          var corners = [
            { id: "A", x: rLoad, z: 0, on: res.active.A },
            { id: "B", x: 0, z: -rLoad, on: res.active.B },
            { id: "C", x: -rLoad, z: 0, on: res.active.C },
            { id: "D", x: 0, z: rLoad, on: res.active.D }
          ];

          var ov = [];
          corners.forEach(function (pt) {
            var dyTilt = pt.x * rz - pt.z * rx;
            var py = capY + 0.11 + dyTilt;
            var pad = objs.pads[pt.id];
            pad.pos = [pt.x, py, pt.z];
            pad.color = pt.on ? "#FF4D42" : "#3E4752";
            pad.alpha = pt.on ? 1 : 0.45;

            if (pt.on) {
              var bob = 0.08 * pulse;
              ov.push({
                k: "arrow",
                a: [pt.x, py + 0.92 + bob, pt.z],
                b: [pt.x, py + 0.08, pt.z],
                color: "#FF4D42",
                w: 3.0,
                hs: 10,
                label: pt.id + " (" + fmt(st.P, 0) + " kN)",
                lp: [pt.x, py + 1.12 + bob, pt.z],
                size: 11,
                box: true
              });
            } else {
              ov.push({
                k: "text",
                p: [pt.x, py + 0.30, pt.z],
                t: pt.id + " (YOK)",
                color: "#6B737D",
                size: 10,
                box: true
              });
            }
          });

          // Taban çevresinde 16 gerilme oku + doğrusal gerilme düzlemi çerçevesi (yBase = -1.48)
          var yBase = -1.46;
          var rRing = rCol * 1.18;
          var maxSig = Math.max(Math.abs(res.sigMaxComp), Math.abs(res.sigOpposite), 80);
          var tipPts = [];
          var N_RING = 16;

          for (var i = 0; i < N_RING; i++) {
            var th = (2 * Math.PI * i) / N_RING;
            var cx = Math.cos(th);
            var cz = Math.sin(th);
            var proj = res.eccFactor > 1e-4 ? (cx * ux + cz * uz) : 0;
            var sig = res.sigAxial - proj * res.sigBend;
            var len = clamp((Math.abs(sig) / maxSig) * 0.72, 0.06, 0.85);
            var px = rRing * cx;
            var pz = rRing * cz;
            if (sig <= 0) {
              // Basma: aşağı mavi ok
              ov.push({ k: "arrow", a: [px, yBase + len, pz], b: [px, yBase, pz], color: "#58B9F5", w: 2.0, hs: 6 });
              tipPts.push([px, yBase + len, pz]);
            } else {
              // Çekme: yukarı kırmızı ok
              ov.push({ k: "arrow", a: [px, yBase, pz], b: [px, yBase + len, pz], color: "#FF4D42", w: 2.2, hs: 6 });
              tipPts.push([px, yBase - len * 0.35, pz]);
            }
          }
          ov.push({ k: "line", p: tipPts, color: "#F6BE5C", w: 1.5, close: true, alpha: 0.8 });

          // Parlayan yeşil Tarafsız Eksen çizgisi (σ = 0 kesitin içindeyse!)
          if (res.eccFactor > 1e-4 && res.sigBend > 1e-3) {
            var naFrac = res.sigAxial / res.sigBend; // -1..+1 içindeyse kesitten geçer
            if (Math.abs(naFrac) <= 1.05) {
              var naCx = ux * (naFrac * rRing);
              var naCz = uz * (naFrac * rRing);
              var tx = -uz * rRing * 1.15;
              var tz = ux * rRing * 1.15;
              ov.push({
                k: "line",
                p: [[naCx - tx, yBase + 0.04, naCz - tz], [naCx + tx, yBase + 0.04, naCz + tz]],
                color: "#5FE09E",
                w: 3.0,
                dash: [6, 4]
              });
              ov.push({
                k: "text",
                p: [naCx + tx * 0.7, yBase + 0.25, naCz + tz * 0.7],
                t: "Tarafsız Eksen (σ=0)",
                color: "#5FE09E",
                size: 11,
                box: true
              });
            }
          }

          ov.push({
            k: "text",
            p: [0, -1.96, 1.35],
            t: "σ_max = " + fmt(res.sigMaxComp, 1) + " MPa · Karşı: " + fmt(res.sigOpposite, 1) + " MPa",
            color: res.sigOpposite > 0.1 ? "#FF6B61" : "#6BC1F5",
            size: 12,
            box: true
          });

          view.ov = ov;
        }
      });
    });
  }

  /* ==================== KAYIT ==================== */

  if (window.SIMS && typeof window.SIMS.register === "function") {
    registerVizeKopru();
    registerBurulmaTemel();
    registerBurulmaKompozit();
    registerDisliGuc();
    registerEgilmeLif();
    registerEksantrikDirek();
  }
})();

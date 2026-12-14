(function (global) {
  'use strict';

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function tempToRGB(tNorm) {
    var t = clamp(tNorm, 0, 1);
    var r, g, b;
    if (t < 0.5) {
      var u = t * 2;
      r = Math.round(lerp(41, 246, u));
      g = Math.round(lerp(130, 180, u));
      b = Math.round(lerp(255, 60, u));
    } else {
      var u2 = (t - 0.5) * 2;
      r = Math.round(lerp(246, 255, u2));
      g = Math.round(lerp(180, 74, u2));
      b = Math.round(lerp(60, 62, u2));
    }
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, width, headLen) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.hypot(dx, dy);
    if (len < 2) return;
    var angle = Math.atan2(dy, dx);
    var hl = headLen || 8;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width || 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - hl * Math.cos(angle - Math.PI / 6), y2 - hl * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - hl * Math.cos(angle + Math.PI / 6), y2 - hl * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function setupCanvas(canvas, targetH) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    var wrap = canvas.parentElement;
    var w = Math.max(300, Math.floor((wrap ? wrap.clientWidth : canvas.clientWidth) || 640));
    var h = targetH || 330;
    if (canvas.style.height !== h + 'px') {
      canvas.style.height = h + 'px';
    }
    var pw = Math.floor(w * dpr);
    var ph = Math.floor(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  function bindResize(target, onResize) {
    if (typeof ResizeObserver === 'function' && target) {
      var ro = new ResizeObserver(function () { onResize(); });
      ro.observe(target);
      return function () { ro.disconnect(); };
    }
    window.addEventListener('resize', onResize);
    return function () { window.removeEventListener('resize', onResize); };
  }

  function createSlider(parent, cfg) {
    var wrap = document.createElement('div');
    wrap.className = 'sim-ctrl';

    var lbl = document.createElement('label');
    var nameSpan = document.createElement('span');
    nameSpan.textContent = cfg.label;
    var valEl = document.createElement('strong');
    lbl.appendChild(nameSpan);
    lbl.appendChild(valEl);

    var input = document.createElement('input');
    input.type = 'range';
    input.min = String(cfg.min);
    input.max = String(cfg.max);
    input.step = String(cfg.step);
    input.value = String(cfg.value);

    function formatVal(v) {
      return cfg.fmt ? cfg.fmt(v) : String(v);
    }
    valEl.textContent = formatVal(cfg.value);

    input.addEventListener('input', function () {
      var num = parseFloat(input.value);
      valEl.textContent = formatVal(num);
      cfg.onChange(num);
    });

    wrap.appendChild(lbl);
    wrap.appendChild(input);
    parent.appendChild(wrap);

    return {
      wrap: wrap,
      input: input,
      setValue: function (v) {
        input.value = String(v);
        valEl.textContent = formatVal(v);
      },
      setRange: function (min, max, val) {
        input.min = String(min);
        input.max = String(max);
        if (val !== undefined) {
          input.value = String(val);
          valEl.textContent = formatVal(val);
        }
      },
      setVisible: function (vis) {
        wrap.style.display = vis ? '' : 'none';
      }
    };
  }

  function createShell(container, title, hint, modeDefs, onMode) {
    container.innerHTML = '';
    var box = document.createElement('div');
    box.className = 'sim-kutu';

    var header = document.createElement('div');
    header.className = 'sim-bas';
    var titleEl = document.createElement('div');
    titleEl.className = 'sim-ad';
    titleEl.textContent = title;
    var hintEl = document.createElement('div');
    hintEl.className = 'sim-ipucu';
    hintEl.textContent = hint || 'Canlı parametre laboratuvarı';
    header.appendChild(titleEl);
    header.appendChild(hintEl);
    box.appendChild(header);

    var modeBtns = {};
    if (modeDefs && modeDefs.length) {
      var modeWrap = document.createElement('div');
      modeWrap.className = 'sim-modlar';
      modeWrap.style.marginBottom = '10px';
      modeDefs.forEach(function (m) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sim-mod';
        btn.textContent = m.label;
        btn.addEventListener('click', function () {
          onMode(m.id);
        });
        modeWrap.appendChild(btn);
        modeBtns[m.id] = btn;
      });
      box.appendChild(modeWrap);
    }

    var canvasWrap = document.createElement('div');
    canvasWrap.className = 'sim-tuval-sar';
    var canvas = document.createElement('canvas');
    canvas.style.height = '330px';
    canvasWrap.appendChild(canvas);

    var controls = document.createElement('div');
    controls.className = 'sim-kontroller';

    var metrics = document.createElement('div');
    metrics.className = 'sim-metrikler';

    var comment = document.createElement('div');
    comment.className = 'sim-yorum';

    box.appendChild(canvasWrap);
    box.appendChild(controls);
    box.appendChild(metrics);
    box.appendChild(comment);
    container.appendChild(box);

    function setActiveMode(id) {
      Object.keys(modeBtns).forEach(function (k) {
        modeBtns[k].classList.toggle('aktif', k === id);
      });
    }

    function renderMetrics(items) {
      metrics.innerHTML = '';
      items.forEach(function (it) {
        var card = document.createElement('div');
        card.className = 'sim-metrik';
        var k = document.createElement('div');
        k.className = 'mk';
        k.textContent = it.k;
        var v = document.createElement('div');
        v.className = 'mv' + (it.tone ? ' ' + it.tone : '');
        v.textContent = it.v;
        card.appendChild(k);
        card.appendChild(v);
        metrics.appendChild(card);
      });
    }

    return {
      box: box,
      header: header,
      canvas: canvas,
      controls: controls,
      comment: comment,
      setActiveMode: setActiveMode,
      renderMetrics: renderMetrics
    };
  }

  // =========================================================================
  // 1. DUVAR: 1B Isı İletimi & Δx -> 0 Dilim Laboratuvarı
  // =========================================================================
  function mountDuvar(container, preset) {
    var p = preset || {};
    var L = 0.20; // m
    var k = 1.2;  // W/(m.C)
    var state = {
      T1: p.T1 !== undefined ? p.T1 : 100,
      T2: p.T2 !== undefined ? p.T2 : 20,
      dxRatio: 0.14,
      xRatio: 0.45,
      gdotKW: p.gdot ? Math.round(p.gdot / 1000) : 0,
      phase: 0
    };

    var shell = createShell(
      container,
      '1B Düzlem Duvar & Δx → 0 Dilim Laboratuvarı',
      'L = 0.20 m · k = 1.2 W/m°C',
      [
        { id: 'nog', label: 'Isı Üretimsiz (ġ = 0)' },
        { id: 'gen', label: 'Isı Üretimli (ġ > 0)' }
      ],
      function (id) {
        if (id === 'nog') {
          state.gdotKW = 0;
        } else if (state.gdotKW <= 0) {
          state.gdotKW = 150;
        }
        gSlider.setValue(state.gdotKW);
        syncUI();
      }
    );

    createSlider(shell.controls, {
      label: 'Sol Yüzey T₁', min: 40, max: 200, step: 1, value: state.T1,
      fmt: function (v) { return v.toFixed(0) + ' °C'; },
      onChange: function (v) { state.T1 = v; syncUI(); }
    });
    createSlider(shell.controls, {
      label: 'Sağ Yüzey T₂', min: 0, max: 150, step: 1, value: state.T2,
      fmt: function (v) { return v.toFixed(0) + ' °C'; },
      onChange: function (v) { state.T2 = v; syncUI(); }
    });
    createSlider(shell.controls, {
      label: 'Dilim Kalınlığı Δx/L', min: 0.02, max: 0.30, step: 0.01, value: state.dxRatio,
      fmt: function (v) { return (v * 100).toFixed(0) + '% (' + (v * L * 100).toFixed(1) + ' cm)'; },
      onChange: function (v) {
        state.dxRatio = v;
        if (state.xRatio + state.dxRatio > 0.96) {
          state.xRatio = Math.max(0.04, 0.96 - state.dxRatio);
          xSlider.setValue(state.xRatio);
        }
        syncUI();
      }
    });
    var xSlider = createSlider(shell.controls, {
      label: 'Dilim Konumu x/L', min: 0.05, max: 0.85, step: 0.01, value: state.xRatio,
      fmt: function (v) { return 'x = ' + (v * L * 100).toFixed(1) + ' cm'; },
      onChange: function (v) {
        state.xRatio = Math.min(v, 0.96 - state.dxRatio);
        xSlider.setValue(state.xRatio);
        syncUI();
      }
    });
    var gSlider = createSlider(shell.controls, {
      label: 'İç Isı Üretimi ġ', min: 0, max: 300, step: 5, value: state.gdotKW,
      fmt: function (v) { return v.toFixed(0) + ' kW/m³'; },
      onChange: function (v) { state.gdotKW = v; syncUI(); }
    });

    function tempAt(x) {
      var g = state.gdotKW * 1000;
      return -(g / (2 * k)) * x * x + ((state.T2 - state.T1) / L + (g * L) / (2 * k)) * x + state.T1;
    }

    function dTdxAt(x) {
      var g = state.gdotKW * 1000;
      return -(g / k) * x + ((state.T2 - state.T1) / L + (g * L) / (2 * k));
    }

    function computeStats() {
      var g = state.gdotKW * 1000;
      var Tmax = Math.max(state.T1, state.T2);
      if (g > 0) {
        var xStar = (k / g) * ((state.T2 - state.T1) / L + (g * L) / (2 * k));
        if (xStar > 0 && xStar < L) Tmax = Math.max(Tmax, tempAt(xStar));
      }
      var q0 = -k * dTdxAt(0);
      var x0 = state.xRatio * L;
      var dx = state.dxRatio * L;
      var qLeft = -k * dTdxAt(x0);
      var qRight = -k * dTdxAt(x0 + dx);
      return { Tmax: Tmax, q0: q0, x0: x0, dx: dx, qLeft: qLeft, qRight: qRight };
    }

    function syncUI() {
      shell.setActiveMode(state.gdotKW > 0 ? 'gen' : 'nog');
      var st = computeStats();
      var secantSlope = (tempAt(st.x0 + st.dx) - tempAt(st.x0)) / st.dx;
      var exactSlope = dTdxAt(st.x0);
      var errPct = Math.abs(exactSlope) > 1e-3 ? Math.abs((secantSlope - exactSlope) / exactSlope) * 100 : 0;

      shell.renderMetrics([
        { k: 'Dilim Δx', v: (st.dx * 100).toFixed(2) + ' cm', tone: 'v-amber' },
        { k: 'Maks. Sıcaklık T_max', v: st.Tmax.toFixed(1) + ' °C', tone: 'v-led' },
        { k: 'Sol Akı q"(0)', v: (st.q0 / 1000).toFixed(2) + ' kW/m²', tone: 'v-mavi' },
        { k: 'Denklem Tipi', v: state.gdotKW > 0 ? "T'' = -ġ/k" : "T'' = 0", tone: 'v-ok' }
      ]);

      if (state.gdotKW <= 0) {
        shell.comment.innerHTML =
          '<strong>Kararlı, üretimsiz duvar (ġ = 0):</strong> Dilime solundan giren <b>Q̇ₓ</b> ısısı sağından çıkan <b>Q̇ₓ₊Δₓ</b> ısısına eşittir. ' +
          'Bu yüzden <b>q" sabit</b> kalır ve T(x) profili <b>tam bir doğrudur</b>. ' +
          'Δx küçülse de kiriş eğimi (' + secantSlope.toFixed(0) + ' °C/m) teğetle (' + exactSlope.toFixed(0) + ' °C/m) özdeştir.';
      } else {
        shell.comment.innerHTML =
          '<strong>İç ısı üretimi aktif (ġ = ' + state.gdotKW + ' kW/m³):</strong> Dilim içinde ısı üretildiği için çıkan akı giren akıdan büyüktür ' +
          '(<b>q"<sub>sağ</sub> − q"<sub>sol</sub> = ġ·Δx = ' + ((st.qRight - st.qLeft) / 1000).toFixed(2) + ' kW/m²</b>). ' +
          'Sıcaklık profili yukarı şişen bir paraboldür! Δx = ' + (st.dx * 100).toFixed(1) + ' cm iken kiriş-teğet farkı <b>%' + errPct.toFixed(1) +
          '</b> — Δx → 0 yaptıkça kiriş teğete yapışır.';
      }
      draw();
    }

    function draw() {
      var setup = setupCanvas(shell.canvas, 330);
      var ctx = setup.ctx, w = setup.w, h = setup.h;
      ctx.fillStyle = '#121519';
      ctx.fillRect(0, 0, w, h);

      var splitX = Math.floor(w * 0.48);
      var st = computeStats();

      ctx.strokeStyle = '#242B34';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(splitX, 12);
      ctx.lineTo(splitX, h - 12);
      ctx.stroke();

      // LEFT: Wall cross-section
      var wallX = 40;
      var wallW = Math.max(110, splitX - 76);
      var wallY = 48;
      var wallH = h - 92;

      var minT = Math.min(state.T1, state.T2, 0);
      var maxT = Math.max(st.Tmax, state.T1, state.T2, 100);
      var spanT = Math.max(20, maxT - minT);

      var strips = 60;
      for (var i = 0; i < strips; i++) {
        var frac = (i + 0.5) / strips;
        var T = tempAt(frac * L);
        ctx.fillStyle = tempToRGB((T - minT) / spanT);
        ctx.fillRect(wallX + (i / strips) * wallW, wallY, wallW / strips + 1, wallH);
      }

      ctx.strokeStyle = '#4A5568';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(wallX, wallY, wallW, wallH);

      var sliceX = wallX + state.xRatio * wallW;
      var sliceW = Math.max(4, state.dxRatio * wallW);
      ctx.fillStyle = state.gdotKW > 0 ? 'rgba(246, 190, 92, 0.28)' : 'rgba(255, 99, 132, 0.24)';
      ctx.fillRect(sliceX, wallY, sliceW, wallH);
      ctx.strokeStyle = '#F6BE5C';
      ctx.lineWidth = 2;
      ctx.strokeRect(sliceX, wallY, sliceW, wallH);

      if (state.gdotKW > 0) {
        var count = Math.max(4, Math.min(18, Math.round(state.gdotKW / 20)));
        for (var j = 0; j < count; j++) {
          var px = sliceX + ((j * 37 + 13) % 100) / 100 * Math.max(2, sliceW - 4) + 2;
          var py = wallY + 14 + ((j * 53 + 19) % 100) / 100 * (wallH - 28);
          var pulse = 0.5 + 0.5 * Math.sin(state.phase * 3 + j);
          ctx.beginPath();
          ctx.arc(px, py, 2 + pulse * 2.2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 240, 150, ' + (0.45 + 0.5 * pulse) + ')';
          ctx.fill();
        }
      }

      var midY = wallY + wallH * 0.5;
      var maxQ = Math.max(Math.abs(st.qLeft), Math.abs(st.qRight), 500);
      function drawFluxArrow(bx, qVal, label, isLeftSide) {
        var dir = qVal >= 0 ? 1 : -1;
        var len = clamp((Math.abs(qVal) / maxQ) * 32, 12, 36);
        var yPos = isLeftSide ? midY - 26 : midY + 26;
        var xStart = isLeftSide ? (dir > 0 ? bx - len - 4 : bx - 3) : (dir > 0 ? bx + 3 : bx + len + 4);
        var xEnd = isLeftSide ? (dir > 0 ? bx - 3 : bx - len - 4) : (dir > 0 ? bx + len + 4 : bx + 3);
        drawArrow(ctx, xStart, yPos, xEnd, yPos, '#6BC1F5', 2.4, 7);
        ctx.fillStyle = '#D2E6FF';
        ctx.font = '600 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, (xStart + xEnd) / 2, yPos - 8);
      }
      drawFluxArrow(sliceX, st.qLeft, 'Q̇ₓ', true);
      drawFluxArrow(sliceX + sliceW, st.qRight, 'Q̇ₓ₊Δₓ', false);

      ctx.fillStyle = '#E8E2D5';
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Duvar Kesiti (L = 20 cm)', wallX, 26);

      ctx.font = '600 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FF9B85';
      ctx.fillText('T₁=' + state.T1 + '°', wallX, wallY - 10);
      ctx.fillStyle = '#6BC1F5';
      ctx.fillText('T₂=' + state.T2 + '°', wallX + wallW, wallY - 10);
      ctx.fillStyle = '#F6BE5C';
      ctx.fillText('Δx', sliceX + sliceW / 2, wallY + wallH + 16);
      ctx.fillStyle = '#8B98A5';
      ctx.fillText('x=0', wallX, wallY + wallH + 16);
      ctx.fillText('x=L', wallX + wallW, wallY + wallH + 16);

      // RIGHT: T(x) Profile
      var gx = splitX + 44;
      var gw = Math.max(110, w - gx - 18);
      var gy = 48;
      var gh = h - 92;

      ctx.fillStyle = '#E8E2D5';
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Sıcaklık Profili T(x) & Kiriş → Teğet', gx, 26);

      ctx.strokeStyle = '#1E252D';
      ctx.lineWidth = 1;
      for (var gIdx = 0; gIdx <= 4; gIdx++) {
        var yy = gy + (gIdx / 4) * gh;
        ctx.beginPath();
        ctx.moveTo(gx, yy);
        ctx.lineTo(gx + gw, yy);
        ctx.stroke();
        ctx.fillStyle = '#7B8794';
        ctx.font = '10px monospace';
        ctx.textAlign = 'right';
        ctx.fillText((maxT - (gIdx / 4) * spanT).toFixed(0) + '°', gx - 6, yy + 3);
      }

      ctx.strokeStyle = '#3B4654';
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + gh);
      ctx.lineTo(gx + gw, gy + gh);
      ctx.stroke();

      function toPlotX(xm) { return gx + (xm / L) * gw; }
      function toPlotY(tc) { return gy + gh - ((tc - minT) / spanT) * gh; }

      ctx.fillStyle = 'rgba(246, 190, 92, 0.10)';
      ctx.fillRect(toPlotX(st.x0), gy, (st.dx / L) * gw, gh);

      if (state.gdotKW > 0) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(toPlotX(0), toPlotY(state.T1));
        ctx.lineTo(toPlotX(L), toPlotY(state.T2));
        ctx.stroke();
        ctx.restore();
      }

      ctx.strokeStyle = '#6BC1F5';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (var s = 0; s <= 80; s++) {
        var xm = (s / 80) * L;
        var px = toPlotX(xm), py = toPlotY(tempAt(xm));
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      var slope = dTdxAt(st.x0);
      var xA = clamp(st.x0 - 0.05, 0, L);
      var xB = clamp(st.x0 + 0.05, 0, L);
      var t0 = tempAt(st.x0);
      ctx.strokeStyle = '#5FE09E';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(toPlotX(xA), toPlotY(t0 + slope * (xA - st.x0)));
      ctx.lineTo(toPlotX(xB), toPlotY(t0 + slope * (xB - st.x0)));
      ctx.stroke();

      var px1 = toPlotX(st.x0), py1 = toPlotY(tempAt(st.x0));
      var px2 = toPlotX(st.x0 + st.dx), py2 = toPlotY(tempAt(st.x0 + st.dx));
      ctx.strokeStyle = '#F6BE5C';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(px1, py1);
      ctx.lineTo(px2, py2);
      ctx.stroke();

      [[px1, py1], [px2, py2]].forEach(function (pt) {
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 4, 0, Math.PI * 2);
        ctx.fillStyle = '#F6BE5C';
        ctx.fill();
      });

      ctx.font = '11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#6BC1F5';
      ctx.fillText('— T(x)', gx + 6, gy + 14);
      ctx.fillStyle = '#F6BE5C';
      ctx.fillText('— Kiriş (Δx)', gx + 56, gy + 14);
      ctx.fillStyle = '#5FE09E';
      ctx.fillText('— Teğet', gx + 132, gy + 14);
    }

    var rafId = null;
    var lastTime = 0;
    function tick(ts) {
      var dt = lastTime ? Math.min(0.05, (ts - lastTime) / 1000) : 0.016;
      lastTime = ts;
      if (state.gdotKW > 0) {
        state.phase += dt;
        draw();
      }
      rafId = requestAnimationFrame(tick);
    }

    syncUI();
    draw();
    var unbindDuvarResize = bindResize(shell.canvas.parentElement, draw);
    rafId = requestAnimationFrame(tick);

    return {
      destroy: function () {
        if (rafId) cancelAnimationFrame(rafId);
        unbindDuvarResize();
      }
    };
  }

  // =========================================================================
  // 2. BORU: Silindirik & Küresel A(r) Değişimi & ln(r) Eğrisi
  // =========================================================================
  function mountBoru(container, preset) {
    var p = preset || {};
    var L = 20; // m
    var k = 20; // W/(m.C)
    var initR1 = p.r1 !== undefined ? p.r1 : 6;
    var initR2 = p.r2 !== undefined ? p.r2 : 8;
    var state = {
      geom: p.geom || 'silindir',
      r1: initR1,
      r2: initR2,
      T1: p.T1 !== undefined ? p.T1 : 150,
      T2: p.T2 !== undefined ? p.T2 : 60,
      r: (initR1 + initR2) / 2
    };

    var shell = createShell(
      container,
      'Değişken Alan A(r) & Radyal Isı İletimi Laboratuvarı',
      'Slayt varsayılanı: L = 20 m · k = 20 W/m°C',
      [
        { id: 'silindir', label: 'Silindirik Boru (A = 2πrL)' },
        { id: 'kure', label: 'Küresel Kabuk (A = 4πr²)' },
        { id: 'kiyas', label: 'Düzlemle Kıyasla' }
      ],
      function (id) {
        state.geom = id;
        syncUI();
      }
    );

    createSlider(shell.controls, {
      label: 'İç Yarıçap r₁', min: 3, max: 7, step: 0.5, value: state.r1,
      fmt: function (v) { return v.toFixed(1) + ' cm'; },
      onChange: function (v) {
        state.r1 = v;
        if (state.r2 <= state.r1 + 0.5) {
          state.r2 = state.r1 + 1.0;
          r2Slider.setValue(state.r2);
        }
        state.r = clamp(state.r, state.r1, state.r2);
        rSlider.setRange(state.r1, state.r2, state.r);
        syncUI();
      }
    });
    var r2Slider = createSlider(shell.controls, {
      label: 'Dış Yarıçap r₂', min: 8, max: 16, step: 0.5, value: state.r2,
      fmt: function (v) { return v.toFixed(1) + ' cm'; },
      onChange: function (v) {
        state.r2 = Math.max(v, state.r1 + 1.0);
        r2Slider.setValue(state.r2);
        state.r = clamp(state.r, state.r1, state.r2);
        rSlider.setRange(state.r1, state.r2, state.r);
        syncUI();
      }
    });
    createSlider(shell.controls, {
      label: 'İç Sıcaklık T₁', min: 80, max: 220, step: 1, value: state.T1,
      fmt: function (v) { return v.toFixed(0) + ' °C'; },
      onChange: function (v) { state.T1 = v; syncUI(); }
    });
    createSlider(shell.controls, {
      label: 'Dış Sıcaklık T₂', min: 20, max: 120, step: 1, value: state.T2,
      fmt: function (v) { return v.toFixed(0) + ' °C'; },
      onChange: function (v) { state.T2 = v; syncUI(); }
    });
    var rSlider = createSlider(shell.controls, {
      label: 'İncelenen Kabuk r', min: state.r1, max: state.r2, step: 0.05, value: state.r,
      fmt: function (v) { return v.toFixed(2) + ' cm'; },
      onChange: function (v) { state.r = v; syncUI(); }
    });

    function T_cyl(r) {
      return state.T1 + ((state.T2 - state.T1) / Math.log(state.r2 / state.r1)) * Math.log(r / state.r1);
    }
    function T_sph(r) {
      return state.T1 + (state.T2 - state.T1) * ((1 / state.r1 - 1 / r) / (1 / state.r1 - 1 / state.r2));
    }
    function T_lin(r) {
      return state.T1 + (state.T2 - state.T1) * ((r - state.r1) / (state.r2 - state.r1));
    }

    function computeStats() {
      var r1m = state.r1 / 100;
      var r2m = state.r2 / 100;
      var QcylKW = (2 * Math.PI * k * L * (state.T1 - state.T2)) / Math.log(r2m / r1m) / 1000;
      var QsphKW = (4 * Math.PI * k * (state.T1 - state.T2)) / (1 / r1m - 1 / r2m) / 1000;
      var C1cyl = (state.T2 - state.T1) / Math.log(state.r2 / state.r1);
      var areaRatioCyl = state.r / state.r1;
      var areaRatioSph = areaRatioCyl * areaRatioCyl;
      return {
        QcylKW: QcylKW, QsphKW: QsphKW,
        C1cyl: C1cyl,
        areaRatioCyl: areaRatioCyl, areaRatioSph: areaRatioSph,
        TrCyl: T_cyl(state.r), TrSph: T_sph(state.r), TrLin: T_lin(state.r)
      };
    }

    function syncUI() {
      shell.setActiveMode(state.geom);
      var st = computeStats();
      var isSph = state.geom === 'kure';
      var activeT = isSph ? st.TrSph : st.TrCyl;
      var areaRatio = isSph ? st.areaRatioSph : st.areaRatioCyl;

      shell.renderMetrics([
        { k: isSph ? 'Alan Oranı A(r)/A(r₁)' : "C₁ = r·T' (A/A₁)", v: isSph ? areaRatio.toFixed(2) + '×' : st.C1cyl.toFixed(1) + ' °C (' + areaRatio.toFixed(2) + '×)', tone: 'v-amber' },
        { k: isSph ? 'Küresel Kabuk Q̇' : 'Isı Kaybı Q̇', v: (isSph ? st.QsphKW : st.QcylKW).toFixed(1) + ' kW', tone: 'v-mavi' },
        { k: "Seçili r'de T(r)", v: activeT.toFixed(1) + ' °C', tone: 'v-led' },
        { k: 'Aktif DD', v: isSph ? "rT'' + 2T' = 0" : (state.geom === 'kiyas' ? 'ln(r) vs 1/r vs r' : "rT'' + T' = 0"), tone: 'v-ok' }
      ]);

      if (state.geom === 'silindir') {
        shell.comment.innerHTML =
          '<strong>Silindirik boru (A(r) = 2πrL):</strong> Yarıçap r büyüdükçe aynı <b>Q̇ = ' + st.QcylKW.toFixed(1) +
          ' kW</b> ısısı daha geniş bir çevreden geçer (' + st.areaRatioCyl.toFixed(2) + '× alan). Akı q" ∝ 1/r küçülür; ' +
          'sıcaklık içte dik düşer, dışa doğru <b>ln(r)</b> eğrisiyle yataylaşır.';
      } else if (state.geom === 'kure') {
        shell.comment.innerHTML =
          '<strong>Küresel kabuk (A(r) = 4πr²):</strong> Alan r² ile büyüdüğü için dışa gittikçe kesit ' + st.areaRatioSph.toFixed(2) +
          '× genişler! Eğim dT/dr ∝ 1/r² çok hızlı sönümlenir ve çözüm logaritmik değil <b>1/r</b> tipindedir.';
      } else {
        shell.comment.innerHTML =
          '<strong>Geometri kıyası:</strong> Düzlem duvarda alan sabit olduğu için T(r) kesikli doğru çıkar (' + st.TrLin.toFixed(1) +
          ' °C). Silindirde <b>' + st.TrCyl.toFixed(1) + ' °C</b>, kürede ise alan daha da hızlı büyüdüğü için <b>' +
          st.TrSph.toFixed(1) + ' °C</b> ile en keskin başlangıç düşüşü görülür.';
      }
      draw();
    }

    function draw() {
      var setup = setupCanvas(shell.canvas, 330);
      var ctx = setup.ctx, w = setup.w, h = setup.h;
      ctx.fillStyle = '#121519';
      ctx.fillRect(0, 0, w, h);

      var splitX = Math.floor(w * 0.44);
      ctx.strokeStyle = '#242B34';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(splitX, 12);
      ctx.lineTo(splitX, h - 12);
      ctx.stroke();

      var cx = splitX * 0.5;
      var cy = h * 0.54;
      var maxPixR = Math.min(splitX * 0.40, h * 0.37);
      var scale = maxPixR / state.r2;
      var pxR1 = state.r1 * scale;
      var pxR2 = state.r2 * scale;
      var pxR = state.r * scale;

      ctx.fillStyle = '#E8E2D5';
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(state.geom === 'kure' ? 'Küresel Kabuk Kesiti' : 'Boru Enine Kesiti (A ∝ r)', 16, 26);

      var minT = Math.min(state.T1, state.T2);
      var maxT = Math.max(state.T1, state.T2);
      var spanT = Math.max(10, maxT - minT);

      for (var i = 36; i >= 1; i--) {
        var rr = lerp(state.r1, state.r2, i / 36);
        var T = state.geom === 'kure' ? T_sph(rr) : T_cyl(rr);
        ctx.beginPath();
        ctx.arc(cx, cy, rr * scale, 0, Math.PI * 2);
        ctx.fillStyle = tempToRGB((T - minT) / spanT);
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(cx, cy, pxR1, 0, Math.PI * 2);
      ctx.fillStyle = '#121519';
      ctx.fill();
      ctx.strokeStyle = '#FF9B85';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, pxR2, 0, Math.PI * 2);
      ctx.strokeStyle = '#6BC1F5';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, pxR, 0, Math.PI * 2);
      ctx.strokeStyle = '#F6BE5C';
      ctx.lineWidth = 4;
      ctx.stroke();

      var dirSign = state.T1 >= state.T2 ? 1 : -1;
      for (var a = 0; a < 8; a++) {
        var ang = (a / 8) * Math.PI * 2;
        var ra = dirSign > 0 ? pxR1 + 4 : pxR2 - 4;
        var rb = dirSign > 0 ? pxR2 - 4 : pxR1 + 4;
        drawArrow(
          ctx,
          cx + ra * Math.cos(ang), cy + ra * Math.sin(ang),
          cx + rb * Math.cos(ang), cy + rb * Math.sin(ang),
          'rgba(255, 255, 255, 0.72)', 1.5, 6
        );
      }

      ctx.fillStyle = '#F6BE5C';
      ctx.font = '600 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('r₁=' + state.r1 + '  r=' + state.r.toFixed(1) + '  r₂=' + state.r2 + ' cm', cx, h - 14);

      // RIGHT: T(r) graph
      var gx = splitX + 44;
      var gw = Math.max(110, w - gx - 18);
      var gy = 48;
      var gh = h - 92;

      ctx.fillStyle = '#E8E2D5';
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('T(r) Eğrisi & Doğrusal Referans', gx, 26);

      ctx.strokeStyle = '#1E252D';
      ctx.lineWidth = 1;
      for (var g = 0; g <= 4; g++) {
        var yy = gy + (g / 4) * gh;
        ctx.beginPath();
        ctx.moveTo(gx, yy);
        ctx.lineTo(gx + gw, yy);
        ctx.stroke();
        ctx.fillStyle = '#7B8794';
        ctx.font = '10px monospace';
        ctx.textAlign = 'right';
        ctx.fillText((maxT - (g / 4) * spanT).toFixed(0) + '°', gx - 6, yy + 3);
      }

      ctx.strokeStyle = '#3B4654';
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + gh);
      ctx.lineTo(gx + gw, gy + gh);
      ctx.stroke();

      function pxX(rVal) { return gx + ((rVal - state.r1) / (state.r2 - state.r1)) * gw; }
      function pxY(tVal) { return gy + gh - ((tVal - minT) / spanT) * gh; }

      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pxX(state.r1), pxY(state.T1));
      ctx.lineTo(pxX(state.r2), pxY(state.T2));
      ctx.stroke();
      ctx.restore();

      function plotCurve(fn, color, width) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        for (var s = 0; s <= 64; s++) {
          var rv = lerp(state.r1, state.r2, s / 64);
          var x = pxX(rv), y = pxY(fn(rv));
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      if (state.geom === 'silindir') plotCurve(T_cyl, '#6BC1F5', 2.8);
      else if (state.geom === 'kure') plotCurve(T_sph, '#FF6B61', 2.8);
      else {
        plotCurve(T_cyl, '#6BC1F5', 2.4);
        plotCurve(T_sph, '#FF6B61', 2.4);
      }

      var activeFn = state.geom === 'kure' ? T_sph : T_cyl;
      var tActive = activeFn(state.r);
      var mx = pxX(state.r), my = pxY(tActive);

      ctx.strokeStyle = 'rgba(246, 190, 92, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(mx, gy);
      ctx.lineTo(mx, gy + gh);
      ctx.stroke();

      var dr = 0.001;
      var rLo = clamp(state.r - dr, state.r1, state.r2);
      var rHi = clamp(state.r + dr, state.r1, state.r2);
      var dTdr = (activeFn(rHi) - activeFn(rLo)) / Math.max(1e-6, rHi - rLo);
      var spanR = (state.r2 - state.r1) * 0.22;
      var raT = clamp(state.r - spanR, state.r1, state.r2);
      var rbT = clamp(state.r + spanR, state.r1, state.r2);
      ctx.strokeStyle = '#5FE09E';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(pxX(raT), pxY(tActive + dTdr * (raT - state.r)));
      ctx.lineTo(pxX(rbT), pxY(tActive + dTdr * (rbT - state.r)));
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(mx, my, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#F6BE5C';
      ctx.fill();

      ctx.font = '11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#94A3B8';
      ctx.fillText('--- Düzlem', gx + 6, gy + 14);
      if (state.geom !== 'kure') {
        ctx.fillStyle = '#6BC1F5';
        ctx.fillText('— Silindir (ln r)', gx + 80, gy + 14);
      }
      if (state.geom !== 'silindir') {
        ctx.fillStyle = '#FF6B61';
        ctx.fillText('— Küre (1/r)', gx + (state.geom === 'kiyas' ? 176 : 80), gy + 14);
      }
    }

    syncUI();
    var unbindResize = bindResize(shell.canvas.parentElement, draw);
    return { destroy: function () { unbindResize(); } };
  }

  // =========================================================================
  // 3. SIVI: Dönen Silindirik Kap Paraboloid & Taşma / Taban Açılma
  // =========================================================================
  function mountSivi(container, preset) {
    var p = preset || {};
    var g = 9.81;
    var state = {
      omega: p.omega !== undefined ? p.omega : 12.0,
      R: p.R ? p.R * 100 : 10,
      h0: p.h0 ? p.h0 * 100 : 50,
      H: p.H ? p.H * 100 : 60,
      rho: 850,
      lastChanged: '',
      spinPhase: 0
    };

    var shell = createShell(
      container,
      'Dönen Silindirik Kap & Paraboloid Yüzey Laboratuvarı',
      'dP = ρω²r dr − ρg dz = 0',
      [
        { id: 'slayt', label: 'Slayt Örneği (H=60, h₀=50)' },
        { id: 'taban', label: 'Tabanı Açılan Kap (H=90, h₀=30)' }
      ],
      function (id) {
        if (id === 'slayt') {
          state.H = 60; state.h0 = 50; state.R = 10; state.omega = 12.0;
        } else {
          state.H = 90; state.h0 = 30; state.R = 10; state.omega = 35.0;
        }
        state.lastChanged = '';
        HSlider.setValue(state.H);
        h0Slider.setValue(state.h0);
        RSlider.setValue(state.R);
        omegaSlider.setValue(state.omega);
        syncUI();
      }
    );

    var omegaSlider = createSlider(shell.controls, {
      label: 'Açısal Hız ω', min: 0, max: 38, step: 0.1, value: state.omega,
      fmt: function (v) { return v.toFixed(1) + ' rad/s'; },
      onChange: function (v) { state.omega = v; state.lastChanged = 'omega'; syncUI(); }
    });
    var RSlider = createSlider(shell.controls, {
      label: 'Yarıçap R', min: 5, max: 15, step: 0.5, value: state.R,
      fmt: function (v) { return v.toFixed(1) + ' cm'; },
      onChange: function (v) { state.R = v; state.lastChanged = 'R'; syncUI(); }
    });
    var h0Slider = createSlider(shell.controls, {
      label: 'İlk Yükseklik h₀', min: 15, max: 55, step: 1, value: state.h0,
      fmt: function (v) { return v.toFixed(0) + ' cm'; },
      onChange: function (v) { state.h0 = Math.min(v, state.H); h0Slider.setValue(state.h0); state.lastChanged = 'h0'; syncUI(); }
    });
    var HSlider = createSlider(shell.controls, {
      label: 'Kap Yüksekliği H', min: 50, max: 100, step: 1, value: state.H,
      fmt: function (v) { return v.toFixed(0) + ' cm'; },
      onChange: function (v) {
        state.H = v;
        if (state.h0 > state.H) {
          state.h0 = state.H;
          h0Slider.setValue(state.h0);
        }
        state.lastChanged = 'H';
        syncUI();
      }
    });
    createSlider(shell.controls, {
      label: 'Yoğunluk ρ (Sürpriz!)', min: 600, max: 1400, step: 10, value: state.rho,
      fmt: function (v) { return v.toFixed(0) + ' kg/m³'; },
      onChange: function (v) { state.rho = v; state.lastChanged = 'rho'; syncUI(); }
    });

    function computePhysics() {
      var Rm = state.R / 100;
      var h0m = state.h0 / 100;
      var Hm = state.H / 100;
      var w = state.omega;
      var dzHalf = (w * w * Rm * Rm) / (4 * g);
      var hc = h0m - dzHalf;
      var zEdge = h0m + dzHalf;
      var wOverflow = Math.sqrt(4 * g * Math.max(0, Hm - h0m)) / Rm;
      var wDry = Math.sqrt(4 * g * h0m) / Rm;
      var dryBottom = hc < -1e-6;
      var rDry = 0;
      var zEdgeActual = zEdge;
      if (dryBottom && w > 0.1) {
        var r0sq = Rm * Rm - Rm * (Math.sqrt(4 * g * h0m) / w);
        rDry = r0sq > 0 ? Math.sqrt(r0sq) : 0;
        zEdgeActual = (w * w / (2 * g)) * (Rm * Rm - r0sq);
      }
      var overflow = zEdgeActual > Hm + 1e-6;
      return {
        Rm: Rm, h0m: h0m, Hm: Hm, w: w,
        hcCm: hc * 100, zEdgeCm: zEdge * 100, zEdgeActualCm: zEdgeActual * 100,
        dzMaxCm: 2 * dzHalf * 100,
        wOverflow: wOverflow, wDry: wDry,
        overflow: overflow, dryBottom: dryBottom, rDryCm: rDry * 100,
        rpm: (30 * w) / Math.PI
      };
    }

    function syncUI() {
      var activePreset = (Math.abs(state.H - 90) < 2 && Math.abs(state.h0 - 30) < 2) ? 'taban' : 'slayt';
      shell.setActiveMode(activePreset);
      var st = computePhysics();

      shell.renderMetrics([
        { k: 'Devir Sayısı n', v: st.rpm.toFixed(1) + ' dev/dk', tone: 'v-mavi' },
        { k: 'Merkez h_c', v: st.dryBottom ? '0.0 cm (AÇIK)' : st.hcCm.toFixed(1) + ' cm', tone: st.dryBottom ? 'v-led' : 'v-amber' },
        { k: 'Kenar z_s(R)', v: st.overflow ? 'TAŞTI (>' + state.H + ')' : st.zEdgeActualCm.toFixed(1) + ' cm', tone: st.overflow ? 'v-led' : 'v-ok' },
        { k: 'ω_taşma / ω_taban', v: st.wOverflow.toFixed(1) + ' / ' + st.wDry.toFixed(1) + ' rad/s', tone: '' }
      ]);

      if (state.lastChanged === 'rho') {
        shell.comment.innerHTML =
          '<strong>Pedagojik Sürpriz (ρ = ' + state.rho + ' kg/m³):</strong> Yoğunluk değişti ama yüzey şekli <b>milim kıpırdamadı</b> çünkü ' +
          'dP = 0 denkleminde <b>ρ sadeleşti</b>! Su, yağ ya da cıva aynı ω ve R değerinde aynı parabolü çizer.';
      } else if (st.overflow && st.dryBottom) {
        shell.comment.innerHTML =
          '<strong>Hem taşma hem taban açılması!</strong> ω = ' + state.omega.toFixed(1) + ' rad/s hem taşma sınırını (' + st.wOverflow.toFixed(1) +
          ') hem taban sınırını (' + st.wDry.toFixed(1) + ') aştı.';
      } else if (st.overflow) {
        shell.comment.innerHTML =
          '<strong>Taşma başladı!</strong> Kenar yüksekliği ' + st.zEdgeCm.toFixed(1) + ' cm olmak isterken H = ' + state.H +
          ' cm sınırını aştı. İlk taşma <b>ω<sub>taşma</sub> = ' + st.wOverflow.toFixed(1) + ' rad/s</b> değerinde başlar.';
      } else if (st.dryBottom) {
        shell.comment.innerHTML =
          '<strong>Taban açıldı!</strong> h₀ = ' + state.h0 + ' cm olduğu için merkez sıfıra indi (ω > ' + st.wDry.toFixed(1) +
          ' rad/s). Tabanda r = ' + st.rDryCm.toFixed(1) + ' cm yarıçaplı kuru daire açıldı; kenar yüksekliği ' +
          st.zEdgeActualCm.toFixed(1) + ' cm oldu.';
      } else {
        shell.comment.innerHTML =
          '<strong>Hacim korunumu dengesi:</strong> Merkezdeki <span style="color:#F6BE5C">amber çukur</span> hacmi, ' +
          'kenardaki <span style="color:#6BC1F5">mavi yükselme</span> hacmine eşittir (Δz<sub>merkez</sub> = Δz<sub>kenar</sub> = ' +
          (st.dzMaxCm / 2).toFixed(1) + ' cm).';
      }
    }

    function draw() {
      var setup = setupCanvas(shell.canvas, 330);
      var ctx = setup.ctx, w = setup.w, h = setup.h;
      ctx.fillStyle = '#121519';
      ctx.fillRect(0, 0, w, h);

      var st = computePhysics();
      var cx = w * 0.42;
      var tankBottom = h - 42;
      var tankTop = 54;
      var scaleY = (tankBottom - tankTop) / Math.max(state.H, 60);
      var tankPixH = state.H * scaleY;
      var tankY = tankBottom - tankPixH;
      var tankHalfW = clamp(state.R * 9.5, 52, Math.min(165, w * 0.27));

      function yFromCm(cm) { return tankBottom - cm * scaleY; }
      function zCmAt(rRatio) {
        var r = rRatio * st.Rm;
        if (st.dryBottom && st.w > 0.1) {
          var r0 = st.rDryCm / 100;
          if (r <= r0) return 0;
          var zd = ((st.w * st.w) / (2 * g)) * (r * r - r0 * r0) * 100;
          return st.overflow ? Math.min(state.H, zd) : zd;
        }
        var z = (st.h0m - ((st.w * st.w) / (4 * g)) * (st.Rm * st.Rm - 2 * r * r)) * 100;
        return st.overflow ? Math.min(state.H, z) : z;
      }

      ctx.fillStyle = '#E8E2D5';
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Katı Cisim Dönmesi: z_s(r) = h₀ − (ω²/4g)(R² − 2r²)', 16, 26);

      var samples = 80;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - tankHalfW, tankBottom);
      for (var i = 0; i <= samples; i++) {
        var u = -1 + (2 * i) / samples;
        ctx.lineTo(cx + u * tankHalfW, yFromCm(clamp(zCmAt(Math.abs(u)), 0, state.H)));
      }
      ctx.lineTo(cx + tankHalfW, tankBottom);
      ctx.closePath();

      var liqGrad = ctx.createLinearGradient(0, tankY, 0, tankBottom);
      liqGrad.addColorStop(0, 'rgba(56, 152, 255, 0.55)');
      liqGrad.addColorStop(1, 'rgba(18, 72, 148, 0.72)');
      ctx.fillStyle = liqGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.rect(cx - tankHalfW, tankY, tankHalfW * 2, tankPixH);
      ctx.clip();

      var yH0 = yFromCm(state.h0);
      for (var j = 0; j < samples; j++) {
        var u1 = -1 + (2 * j) / samples;
        var u2 = -1 + (2 * (j + 1)) / samples;
        var xm1 = cx + u1 * tankHalfW, xm2 = cx + u2 * tankHalfW;
        var zMid = zCmAt(Math.abs((u1 + u2) * 0.5));
        var yMid = yFromCm(clamp(zMid, 0, state.H));
        if (zMid < state.h0) {
          ctx.fillStyle = 'rgba(246, 190, 92, 0.24)';
          ctx.fillRect(xm1, yH0, xm2 - xm1 + 0.5, Math.max(0, yMid - yH0));
        } else if (zMid > state.h0) {
          ctx.fillStyle = 'rgba(107, 193, 245, 0.30)';
          ctx.fillRect(xm1, yMid, xm2 - xm1 + 0.5, Math.max(0, yH0 - yMid));
        }
      }

      if (state.omega > 0.2) {
        for (var k = 0; k < 14; k++) {
          var radFrac = ((k * 31 + 17) % 90) / 100;
          var ang = state.spinPhase * (state.omega * 0.35) + k * 1.1;
          var xOff = Math.cos(ang) * radFrac * (tankHalfW - 8);
          var zTop = zCmAt(Math.abs(xOff / tankHalfW));
          var pz = ((k * 43 + 11) % 85) / 100 * Math.max(2, zTop - 2);
          if (pz > 0 && zTop > 2) {
            ctx.beginPath();
            ctx.arc(cx + xOff, yFromCm(pz), 2.2, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(200, 235, 255, 0.55)';
            ctx.fill();
          }
        }
      }
      ctx.restore();

      ctx.strokeStyle = '#6BC1F5';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (var s = 0; s <= samples; s++) {
        var uu = -1 + (2 * s) / samples;
        var sx = cx + uu * tankHalfW;
        var sy = yFromCm(clamp(zCmAt(Math.abs(uu)), 0, state.H));
        if (s === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      if (st.overflow) {
        ctx.fillStyle = '#6BC1F5';
        for (var d = 0; d < 6; d++) {
          var dropProg = ((state.spinPhase * 1.8 + d * 0.33) % 1);
          var dropY = tankY + dropProg * 46;
          var dropX = (d % 2 === 0 ? -1 : 1) * (tankHalfW + 8 + dropProg * 14);
          ctx.beginPath();
          ctx.arc(cx + dropX, dropY, 2.8 * (1 - dropProg * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#F6BE5C';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx - tankHalfW, yH0);
      ctx.lineTo(cx + tankHalfW, yH0);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.moveTo(cx, tankY - 20);
      ctx.lineTo(cx, tankBottom);
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = '#9AA8B8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - tankHalfW, tankY);
      ctx.lineTo(cx - tankHalfW, tankBottom);
      ctx.lineTo(cx + tankHalfW, tankBottom);
      ctx.lineTo(cx + tankHalfW, tankY);
      ctx.stroke();

      ctx.strokeStyle = '#5FE09E';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(cx, tankY - 14, 28, 7, 0, 0.2, Math.PI * 1.65);
      ctx.stroke();
      ctx.fillStyle = '#5FE09E';
      ctx.font = '700 11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('ω = ' + state.omega.toFixed(1) + ' rad/s', cx + 34, tankY - 10);

      var calX = cx + tankHalfW + 20;
      var yHc = yFromCm(Math.max(0, st.hcCm));
      var yEdge = yFromCm(Math.min(state.H, st.zEdgeActualCm));

      ctx.font = '600 11px monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#9AA8B8';
      ctx.fillText('H = ' + state.H + ' cm', cx - tankHalfW - 14, tankY + 4);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#F6BE5C';
      ctx.fillText('h₀ = ' + state.h0 + ' cm', calX, yH0 + 4);
      ctx.fillStyle = '#6BC1F5';
      var yEdgeLbl = Math.abs(yEdge - yH0) < 15 ? yEdge - 14 : yEdge - 4;
      ctx.fillText('z_kenar = ' + (st.overflow ? state.H + ' (taşma)' : st.zEdgeActualCm.toFixed(1) + ' cm'), calX, yEdgeLbl);
      ctx.fillStyle = st.dryBottom ? '#FF6B61' : '#F6BE5C';
      var yHcLbl = Math.min(tankBottom - 4, Math.max(yH0 + 18, yHc + 14));
      ctx.fillText('h_c = ' + (st.dryBottom ? '0 (taban açık)' : st.hcCm.toFixed(1) + ' cm'), calX, yHcLbl);

      var lx = Math.max(calX, w * 0.65);
      ctx.font = '11px sans-serif';
      ctx.fillStyle = '#F6BE5C';
      ctx.fillText('■ Merkez çukur (V_inen)', lx, h - 42);
      ctx.fillStyle = '#6BC1F5';
      ctx.fillText('■ Kenar yükselme (V_çıkan)', lx, h - 24);
    }

    var rafId = null;
    var lastTime = 0;
    function tick(ts) {
      var dt = lastTime ? Math.min(0.05, (ts - lastTime) / 1000) : 0.016;
      lastTime = ts;
      state.spinPhase += dt;
      draw();
      rafId = requestAnimationFrame(tick);
    }

    syncUI();
    rafId = requestAnimationFrame(tick);

    return {
      destroy: function () {
        if (rafId) cancelAnimationFrame(rafId);
      }
    };
  }

  // =========================================================================
  // 4. EĞİK DÜZLEM: Çıkış vs İniş Faz Animasyonu
  // =========================================================================
  function mountEgik(container, preset) {
    var p = preset || {};
    var g = 9.81;
    var state = {
      theta: p.theta !== undefined ? p.theta : 37,
      v0: p.v0 !== undefined ? p.v0 : 12,
      mu: p.mu !== undefined ? p.mu : 0.25,
      playing: true,
      t: 0
    };

    var shell = createShell(
      container,
      'Eğik Düzlemde Sürtünme Yönü Değişimi Laboratuvarı',
      'v(t) işaret değiştirince f_s ters döner',
      null,
      function () {}
    );

    var actWrap = document.createElement('div');
    actWrap.className = 'sim-senaryolar';
    actWrap.style.marginBottom = '10px';
    var etik = document.createElement('span');
    etik.className = 'sb-etik';
    etik.textContent = 'KONTROL:';
    actWrap.appendChild(etik);

    function addBtn(text, isPrimary, fn) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sim-sen-btn' + (isPrimary ? ' aktif' : '');
      b.textContent = text;
      b.addEventListener('click', fn);
      actWrap.appendChild(b);
    }
    addBtn('▶ Fırlat / Oynat', true, function () {
      var m = computeMotion();
      if (state.t >= m.tTotal - 0.02) state.t = 0;
      state.playing = true;
    });
    addBtn('⏸ Duraklat', false, function () { state.playing = false; });
    addBtn('↺ Sıfırla', false, function () { state.t = 0; state.playing = false; syncUI(); });
    addBtn('⛰ Tepeye Zıpla', false, function () {
      var m = computeMotion();
      state.t = m.tUp;
      state.playing = false;
      syncUI();
    });
    shell.box.insertBefore(actWrap, shell.box.querySelector('.sim-tuval-sar'));

    createSlider(shell.controls, {
      label: 'Eğim Açısı θ', min: 10, max: 60, step: 1, value: state.theta,
      fmt: function (v) { return v.toFixed(0) + '°'; },
      onChange: function (v) { state.theta = v; state.t = 0; syncUI(); }
    });
    createSlider(shell.controls, {
      label: 'İlk Hız v₀', min: 4, max: 20, step: 0.5, value: state.v0,
      fmt: function (v) { return v.toFixed(1) + ' m/s'; },
      onChange: function (v) { state.v0 = v; state.t = 0; syncUI(); }
    });
    createSlider(shell.controls, {
      label: 'Sürtünme μ', min: 0, max: 0.90, step: 0.05, value: state.mu,
      fmt: function (v) { return v.toFixed(2); },
      onChange: function (v) { state.mu = v; state.t = 0; syncUI(); }
    });

    function computeMotion() {
      var rad = (state.theta * Math.PI) / 180;
      var sinT = Math.sin(rad);
      var cosT = Math.cos(rad);
      var tanT = Math.tan(rad);
      var aUpMag = g * (sinT + state.mu * cosT);
      var tUp = state.v0 / aUpMag;
      var xMax = (state.v0 * state.v0) / (2 * aUpMag);
      var canSlideDown = tanT > state.mu + 1e-6;
      var aDownMag = canSlideDown ? g * (sinT - state.mu * cosT) : 0;
      var tDown = canSlideDown ? Math.sqrt((2 * xMax) / aDownMag) : 1.5;
      var vRet = canSlideDown ? Math.sqrt(2 * aDownMag * xMax) : 0;
      var tTotal = tUp + tDown;

      var t = clamp(state.t, 0, tTotal);
      var x = 0, v = 0, phase = 'up';
      if (t <= tUp) {
        phase = 'up';
        x = state.v0 * t - 0.5 * aUpMag * t * t;
        v = state.v0 - aUpMag * t;
      } else if (!canSlideDown) {
        phase = 'stuck';
        x = xMax;
        v = 0;
      } else {
        phase = 'down';
        var td = t - tUp;
        x = xMax - 0.5 * aDownMag * td * td;
        v = -aDownMag * td;
      }

      return {
        rad: rad, sinT: sinT, cosT: cosT, tanT: tanT, mu: state.mu,
        aUpMag: aUpMag, aDownMag: aDownMag,
        tUp: tUp, tDown: tDown, tTotal: tTotal,
        xMax: xMax, canSlideDown: canSlideDown, vRet: vRet,
        x: clamp(x, 0, xMax), v: v, phase: phase
      };
    }

    function syncUI() {
      var m = computeMotion();
      shell.renderMetrics([
        { k: 'Çıkış Mesafesi x_max', v: m.xMax.toFixed(2) + ' m', tone: 'v-amber' },
        { k: 'Dönüş Hızı v_dönüş', v: m.canSlideDown ? m.vRet.toFixed(2) + ' m/s' : 'KAYMAZ', tone: m.canSlideDown ? 'v-mavi' : 'v-led' },
        { k: 'a_çıkış / a_iniş', v: '-' + m.aUpMag.toFixed(2) + ' / ' + (m.canSlideDown ? '+' + m.aDownMag.toFixed(2) : '0') + ' m/s²', tone: '' },
        { k: 'tan θ vs μ', v: m.tanT.toFixed(2) + (m.canSlideDown ? ' > ' : ' ≤ ') + m.mu.toFixed(2), tone: m.canSlideDown ? 'v-ok' : 'v-led' }
      ]);

      if (!m.canSlideDown && m.phase === 'stuck') {
        shell.comment.innerHTML =
          '<strong>Tepede yapıştı!</strong> tan θ (' + m.tanT.toFixed(2) + ') ≤ μ (' + m.mu.toFixed(2) +
          ') olduğundan ağırlık bileşeni sürtünmeyi yenemez; cisim <b>x<sub>max</sub> = ' + m.xMax.toFixed(2) + ' m</b> noktasında durur.';
      } else if (m.phase === 'up') {
        shell.comment.innerHTML =
          '<strong>ÇIKIŞ FAZI (v &gt; 0):</strong> Sürtünme <span style="color:#FF6B61">f<sub>s</sub> (kırmızı)</span> hareketin tersi olan ' +
          '<b>yokuş aşağı</b> yöndedir — yani mg sin θ ile el ele verip cismi hızla yavaşlatır (|a<sub>çıkış</sub>| = ' + m.aUpMag.toFixed(2) + ' m/s²).';
      } else {
        shell.comment.innerHTML =
          '<strong>İNİŞ FAZI (v &lt; 0):</strong> Tepede v = 0 anında <span style="color:#FF6B61">f<sub>s</sub> yön değiştirdi</span>! ' +
          'Artık <b>yokuş yukarı</b> etki eder ve mg sin θ\'ya karşı koyar. İvme küçüldüğü için dönüş hızı (<b>' + m.vRet.toFixed(2) +
          ' m/s</b>) her zaman v₀\'dan (' + state.v0.toFixed(1) + ' m/s) küçüktür.';
      }
      draw();
    }

    function draw() {
      var setup = setupCanvas(shell.canvas, 330);
      var ctx = setup.ctx, w = setup.w, h = setup.h;
      ctx.fillStyle = '#121519';
      ctx.fillRect(0, 0, w, h);

      var m = computeMotion();
      ctx.fillStyle = '#E8E2D5';
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Serbest Cisim Diyagramı (Canlı Vektörler)', 16, 26);

      var baseX = 56;
      var baseY = h - 42;
      var maxRun = w * 0.56;
      var maxRise = h - 98;
      var rampLen = Math.min(maxRun / Math.max(0.25, m.cosT), maxRise / Math.max(0.25, m.sinT));
      var topX = baseX + rampLen * m.cosT;
      var topY = baseY - rampLen * m.sinT;

      ctx.fillStyle = '#1B222B';
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.lineTo(topX, baseY);
      ctx.lineTo(topX, topY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#536275';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.strokeStyle = '#F6BE5C';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(baseX, baseY, 34, -m.rad, 0);
      ctx.stroke();
      ctx.fillStyle = '#F6BE5C';
      ctx.font = '600 11px monospace';
      ctx.fillText('θ=' + state.theta + '°', baseX + 40, baseY - 8);

      var marginStart = 32;
      var usableLen = Math.max(40, rampLen - 76);
      var sPos = marginStart + (m.xMax > 0 ? (m.x / m.xMax) * usableLen : 0);

      var apexS = marginStart + usableLen;
      var axX = baseX + apexS * m.cosT;
      var axY = baseY - apexS * m.sinT;
      ctx.strokeStyle = '#F6BE5C';
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(axX, axY);
      ctx.lineTo(axX - 18 * m.sinT, axY - 18 * m.cosT);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#F6BE5C';
      ctx.font = '10px monospace';
      ctx.fillText('x_max', axX - 24 * m.sinT - 12, axY - 24 * m.cosT);

      var bx = baseX + sPos * m.cosT;
      var by = baseY - sPos * m.sinT;
      var bw = 34, bh = 22;
      var cx = bx - (bh / 2) * m.sinT;
      var cy = by - (bh / 2) * m.cosT;

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(-m.rad);
      ctx.fillStyle = '#2B4C7E';
      ctx.strokeStyle = '#6BC1F5';
      ctx.lineWidth = 2;
      ctx.fillRect(-bw / 2, -bh, bw, bh);
      ctx.strokeRect(-bw / 2, -bh, bw, bh);
      ctx.restore();

      var fScale = 56;
      drawArrow(ctx, cx, cy, cx, cy + fScale, '#7D8B99', 1.8, 6);
      ctx.fillStyle = '#9AA8B8';
      ctx.font = '10px sans-serif';
      ctx.fillText('mg', cx + 5, cy + fScale - 2);

      var nLen = fScale * m.cosT;
      var nx = cx - nLen * m.sinT, ny = cy - nLen * m.cosT;
      drawArrow(ctx, cx, cy, nx, ny, '#6BC1F5', 2.2, 7);
      ctx.fillStyle = '#6BC1F5';
      ctx.fillText('N', nx - 12, ny - 2);

      var gxLen = fScale * m.sinT;
      var gxx = cx - gxLen * m.cosT, gxy = cy + gxLen * m.sinT;
      drawArrow(ctx, cx, cy, gxx, gxy, '#F6BE5C', 2.2, 7);
      ctx.fillStyle = '#F6BE5C';
      ctx.fillText('mg sinθ', gxx - 36, gxy + 14);

      if (state.mu > 0 || m.phase === 'stuck') {
        var fMag = m.phase === 'stuck' ? m.sinT : state.mu * m.cosT;
        var fsLen = Math.max(10, fScale * fMag);
        var fsSign = m.phase === 'up' ? -1 : 1;
        var fx = cx + fsSign * fsLen * m.cosT;
        var fy = cy - fsSign * fsLen * m.sinT;
        drawArrow(ctx, cx, cy, fx, fy, '#FF2D20', 2.8, 8);
        ctx.fillStyle = '#FF6B61';
        ctx.font = '700 11px sans-serif';
        ctx.fillText('f_s', fx + (fsSign > 0 ? 6 : -18), fy - 6);
      }

      if (Math.abs(m.v) > 0.15) {
        var vLen = (Math.abs(m.v) / Math.max(1, state.v0)) * 46;
        var vSign = m.v >= 0 ? 1 : -1;
        var vx = cx + vSign * vLen * m.cosT;
        var vy = cy - vSign * vLen * m.sinT;
        drawArrow(ctx, cx - 16 * m.sinT, cy - 16 * m.cosT, vx - 16 * m.sinT, vy - 16 * m.cosT, '#5FE09E', 2.4, 7);
        ctx.fillStyle = '#5FE09E';
        ctx.font = '700 11px sans-serif';
        ctx.fillText('v', vx - 16 * m.sinT + 4, vy - 16 * m.cosT - 4);
      }

      var pw = clamp(w * 0.31, 150, 230);
      var ph = 148;
      var px0 = w - pw - 18;
      var py0 = 36;
      ctx.fillStyle = '#171C22';
      ctx.strokeStyle = '#2E3742';
      ctx.lineWidth = 1;
      ctx.fillRect(px0, py0, pw, ph);
      ctx.strokeRect(px0, py0, pw, ph);

      ctx.fillStyle = '#E8E2D5';
      ctx.font = '700 11px sans-serif';
      ctx.fillText('Faz Portresi v(x)', px0 + 10, py0 + 17);

      var plotX = px0 + 28, plotW = pw - 40, plotMidY = py0 + 84, plotAmpY = 50;
      ctx.strokeStyle = '#3B4654';
      ctx.beginPath();
      ctx.moveTo(plotX, py0 + 28);
      ctx.lineTo(plotX, py0 + ph - 14);
      ctx.moveTo(plotX, plotMidY);
      ctx.lineTo(plotX + plotW, plotMidY);
      ctx.stroke();

      function mapPX(xVal) { return plotX + (m.xMax > 0 ? (xVal / m.xMax) * plotW : 0); }
      function mapPY(vVal) { return plotMidY - (vVal / state.v0) * plotAmpY; }

      ctx.strokeStyle = '#5FE09E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (var k = 0; k <= 40; k++) {
        var xv = (k / 40) * m.xMax;
        var vv = Math.sqrt(Math.max(0, state.v0 * state.v0 - 2 * m.aUpMag * xv));
        if (k === 0) ctx.moveTo(mapPX(xv), mapPY(vv));
        else ctx.lineTo(mapPX(xv), mapPY(vv));
      }
      ctx.stroke();

      if (m.canSlideDown) {
        ctx.strokeStyle = '#6BC1F5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (var k2 = 0; k2 <= 40; k2++) {
          var xv2 = m.xMax - (k2 / 40) * m.xMax;
          var vv2 = -Math.sqrt(Math.max(0, 2 * m.aDownMag * (m.xMax - xv2)));
          if (k2 === 0) ctx.moveTo(mapPX(xv2), mapPY(vv2));
          else ctx.lineTo(mapPX(xv2), mapPY(vv2));
        }
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(mapPX(m.x), mapPY(m.v), 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#F6BE5C';
      ctx.fill();

      ctx.fillStyle = '#8B98A5';
      ctx.font = '10px monospace';
      ctx.fillText('v₀', px0 + 8, mapPY(state.v0) + 4);
      ctx.fillText('0', px0 + 12, plotMidY + 3);
      ctx.fillText('x_max', plotX + plotW - 22, plotMidY - 5);
    }

      var rafId = null;
    var lastTime = 0;
    function tick(ts) {
      var dt = lastTime ? Math.min(0.04, (ts - lastTime) / 1000) : 0.016;
      lastTime = ts;
      if (state.playing) {
        var m = computeMotion();
        state.t += dt;
        if (state.t >= m.tTotal) {
          state.t = m.tTotal;
          state.playing = false;
        }
        syncUI();
      }
      rafId = requestAnimationFrame(tick);
    }

    syncUI();
    var unbindEgikResize = bindResize(shell.canvas.parentElement, draw);
    rafId = requestAnimationFrame(tick);

    return {
      destroy: function () {
        if (rafId) cancelAnimationFrame(rafId);
        unbindEgikResize();
      }
    };
  }

  // =========================================================================
  // 5. ATALET: Alan Atalet Momenti (y² Etkisi & Kesit Şeridi)
  // =========================================================================
  function mountAtalet(container, preset) {
    var p = preset || {};
    var state = {
      shape: p.shape || 'dikdortgen',
      b: p.b !== undefined ? p.b : 4,
      h: p.h !== undefined ? p.h : 10,
      uY: 0.70,
      t: 0.8
    };

    var shell = createShell(
      container,
      'Alan Atalet Momenti Iₓ = ∫ y² dA & Kiriş Direnci Laboratuvarı',
      'Tarafsız eksenden uzaklaştıkça katkı y² ile artar',
      [
        { id: 'dikdortgen', label: 'Dikdörtgen (bh³/12)' },
        { id: 'kiyas', label: 'Yatay vs Dikey Kıyas' },
        { id: 'kutu', label: 'Kutu Profil' },
        { id: 'ucgen', label: 'Üçgen Kesit' }
      ],
      function (id) {
        state.shape = id;
        syncUI();
      }
    );

    createSlider(shell.controls, {
      label: 'Genişlik b', min: 2, max: 12, step: 0.5, value: state.b,
      fmt: function (v) { return v.toFixed(1) + ' cm'; },
      onChange: function (v) { state.b = v; clampT(); syncUI(); }
    });
    createSlider(shell.controls, {
      label: 'Yükseklik h', min: 4, max: 16, step: 0.5, value: state.h,
      fmt: function (v) { return v.toFixed(1) + ' cm'; },
      onChange: function (v) { state.h = v; clampT(); syncUI(); }
    });
    var ySlider = createSlider(shell.controls, {
      label: 'Şerit Konumu y', min: -1, max: 1, step: 0.02, value: state.uY,
      fmt: function (v) {
        var yVal = mapUtoY(v);
        return (yVal >= 0 ? '+' : '') + yVal.toFixed(2) + ' cm';
      },
      onChange: function (v) { state.uY = v; syncUI(); }
    });
    var tSlider = createSlider(shell.controls, {
      label: 'Et Kalınlığı t', min: 0.3, max: 3.0, step: 0.1, value: state.t,
      fmt: function (v) { return v.toFixed(1) + ' cm'; },
      onChange: function (v) { state.t = v; clampT(); syncUI(); }
    });

    function clampT() {
      var maxT = Math.max(0.4, Math.min(state.b, state.h) / 2 - 0.25);
      if (state.t > maxT) state.t = Math.floor(maxT * 10) / 10;
      tSlider.setRange(0.3, Math.max(0.4, Number(maxT.toFixed(1))), state.t);
    }

    function mapUtoY(u) {
      if (state.shape === 'ucgen') return ((u + 1) / 2) * state.h - state.h / 3;
      return u * (state.h / 2);
    }

    function widthAtY(y) {
      if (state.shape === 'ucgen') {
        var fromBase = y + state.h / 3;
        if (fromBase < 0 || fromBase > state.h) return 0;
        return state.b * (1 - fromBase / state.h);
      }
      if (Math.abs(y) > state.h / 2) return 0;
      if (state.shape === 'kutu') {
        var innerH = state.h - 2 * state.t;
        if (Math.abs(y) < innerH / 2) return Math.min(state.b, 2 * state.t);
      }
      return state.b;
    }

    function computeStats() {
      var b = state.b, h = state.h, t = state.t;
      var Ix = (b * h * h * h) / 12;
      var integralTxt = '∫₋ₕ/₂ʰ/₂ y²·b dy';
      if (state.shape === 'kutu') {
        var bi = Math.max(0, b - 2 * t), hi = Math.max(0, h - 2 * t);
        Ix = (b * h * h * h - bi * hi * hi * hi) / 12;
        integralTxt = '∫ y²·w(y) dy (kutu)';
      } else if (state.shape === 'ucgen') {
        Ix = (b * h * h * h) / 36;
        integralTxt = '∫₋ₕ/₃²ʰ/₃ y²·w(y) dy';
      }
      var IxFlat = (h * b * b * b) / 12;
      var ySel = mapUtoY(state.uY);
      var yMax = state.shape === 'ucgen' ? (2 * h) / 3 : h / 2;
      var relY2 = (ySel * ySel) / (yMax * yMax);
      return { Ix: Ix, IxFlat: IxFlat, ySel: ySel, relY2: relY2, integralTxt: integralTxt };
    }

    function syncUI() {
      shell.setActiveMode(state.shape);
      tSlider.setVisible(state.shape === 'kutu');
      ySlider.setValue(state.uY);
      var st = computeStats();
      var rHB = (state.h / state.b) * (state.h / state.b);

      shell.renderMetrics([
        { k: 'Atalet Momenti Iₓ', v: st.Ix.toFixed(1) + ' cm⁴', tone: 'v-amber' },
        { k: 'Seçili y² Katkısı', v: '%' + (st.relY2 * 100).toFixed(0) + ' (y=' + st.ySel.toFixed(1) + ')', tone: 'v-led' },
        { k: 'Dikey/Yatay (h/b)²', v: (rHB >= 1 ? rHB : 1 / rHB).toFixed(2) + '×', tone: 'v-ok' },
        { k: 'Aktif İntegral', v: st.integralTxt, tone: 'v-mavi' }
      ]);

      if (Math.abs(st.ySel) < state.h * 0.08) {
        shell.comment.innerHTML =
          '<strong>Tarafsız eksen civarı (y ≈ 0):</strong> Şerit merkeze çok yakın olduğu için <b>y² ≈ 0</b> olur; bu bölgedeki malzeme eğilmeye ' +
          'neredeyse <b>hiç direnç vermez</b> (katkı %' + (st.relY2 * 100).toFixed(0) + '). I-profillerin ortasının ince olmasının sebebi budur!';
      } else if (state.shape === 'kutu') {
        var solidIx = (state.b * Math.pow(state.h, 3)) / 12;
        var areaBox = state.b * state.h - Math.max(0, state.b - 2 * state.t) * Math.max(0, state.h - 2 * state.t);
        shell.comment.innerHTML =
          '<strong>Kutu profil verimliliği:</strong> Ortayı boşaltınca malzemenin yalnızca <b>%' + ((areaBox / (state.b * state.h)) * 100).toFixed(0) +
          '</b>\'ini kullandık ama dış lifler korunduğu için Iₓ değerinin <b>%' + ((st.Ix / solidIx) * 100).toFixed(0) +
          '</b>\'ini (' + st.Ix.toFixed(1) + ' cm⁴) koruduk!';
      } else if (state.shape === 'kiyas') {
        shell.comment.innerHTML =
          '<strong>Yatay vs Dikey (b = ' + state.b + ', h = ' + state.h + '):</strong> Dikdörtgeni dik koyduğumuzda ' +
          'I<sub>dikey</sub> = <b>' + ((state.b * Math.pow(state.h, 3)) / 12).toFixed(1) + ' cm⁴</b>, yatırdığımızda ' +
          'I<sub>yatay</sub> = <b>' + st.IxFlat.toFixed(1) + ' cm⁴</b>! Aynı kesit alanı, tam <b>' + rHB.toFixed(2) + '×</b> eğilme direnci farkı.';
      } else if (state.shape === 'ucgen') {
        shell.comment.innerHTML =
          '<strong>Üçgen kesit (I<sub>TE</sub> = bh³/36):</strong> Ağırlık merkezi tabandan h/3 yukarıdadır. Tabana göre atalet (bh³/12) ' +
          'ise 3 kat büyüktür. Tepeye yaklaştıkça y büyür ama genişlik w(y) daralır.';
      } else {
        shell.comment.innerHTML =
          '<strong>Kare yasası (y² etkisi):</strong> Seçili dA şeridi y = ' + st.ySel.toFixed(1) + ' cm\'de; birim alan başına katkısı ' +
          'maksimuma göre <b>%' + (st.relY2 * 100).toFixed(0) + '</b>. Dış liflere gittikçe eğilme direnci parabolik (y²) patlar.';
      }
      draw();
    }

    function draw() {
      var setup = setupCanvas(shell.canvas, 330);
      var ctx = setup.ctx, w = setup.w, h = setup.h;
      ctx.fillStyle = '#121519';
      ctx.fillRect(0, 0, w, h);

      var st = computeStats();
      var splitX = Math.floor(w * 0.46);
      ctx.strokeStyle = '#242B34';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(splitX, 12);
      ctx.lineTo(splitX, h - 12);
      ctx.stroke();

      ctx.fillStyle = '#E8E2D5';
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Kesit & Tarafsız Eksen (TE)', 16, 26);

      var cx = splitX * 0.44;
      var cy = h * 0.54;
      var maxDim = Math.max(state.b, state.h, 12);
      var pixScale = Math.min((splitX * 0.52) / maxDim, (h * 0.68) / maxDim);
      var bw = state.b * pixScale;
      var bh = state.h * pixScale;
      var naY = state.shape === 'ucgen' ? cy + bh / 6 : cy;
      function yCmToPix(yCm) { return naY - yCm * pixScale; }

      if (state.shape === 'kiyas') {
        var hRectW = state.h * pixScale, hRectH = state.b * pixScale;
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.fillStyle = 'rgba(107, 193, 245, 0.08)';
        ctx.strokeStyle = 'rgba(107, 193, 245, 0.45)';
        ctx.fillRect(cx - hRectW / 2, naY - hRectH / 2, hRectW, hRectH);
        ctx.strokeRect(cx - hRectW / 2, naY - hRectH / 2, hRectW, hRectH);
        ctx.restore();
      }

      if (state.shape === 'ucgen') {
        var baseY = yCmToPix(-state.h / 3), apexY = yCmToPix((2 * state.h) / 3);
        ctx.fillStyle = '#223042';
        ctx.strokeStyle = '#6BC1F5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - bw / 2, baseY);
        ctx.lineTo(cx + bw / 2, baseY);
        ctx.lineTo(cx, apexY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = '#223042';
        ctx.strokeStyle = '#6BC1F5';
        ctx.lineWidth = 2;
        ctx.fillRect(cx - bw / 2, naY - bh / 2, bw, bh);
        ctx.strokeRect(cx - bw / 2, naY - bh / 2, bw, bh);
        if (state.shape === 'kutu') {
          var iw = Math.max(0, state.b - 2 * state.t) * pixScale;
          var ih = Math.max(0, state.h - 2 * state.t) * pixScale;
          ctx.fillStyle = '#121519';
          ctx.fillRect(cx - iw / 2, naY - ih / 2, iw, ih);
          ctx.strokeStyle = '#475569';
          ctx.strokeRect(cx - iw / 2, naY - ih / 2, iw, ih);
        }
      }

      var stripPixY = yCmToPix(st.ySel);
      var stripH = 6;
      var wStrip = widthAtY(st.ySel) * pixScale;
      if (state.shape === 'kutu' && Math.abs(st.ySel) < (state.h - 2 * state.t) / 2) {
        var wallPix = state.t * pixScale;
        ctx.fillStyle = '#F6BE5C';
        ctx.fillRect(cx - bw / 2, stripPixY - stripH / 2, wallPix, stripH);
        ctx.fillRect(cx + bw / 2 - wallPix, stripPixY - stripH / 2, wallPix, stripH);
      } else {
        ctx.fillStyle = '#F6BE5C';
        ctx.fillRect(cx - wStrip / 2, stripPixY - stripH / 2, wStrip, stripH);
      }

      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#6BC1F5';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(16, naY);
      ctx.lineTo(splitX - 18, naY);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#6BC1F5';
      ctx.font = '600 10px monospace';
      ctx.fillText('TE (y=0)', 18, naY - 5);

      if (Math.abs(st.ySel) > 0.3) {
        drawArrow(ctx, cx + bw / 2 + 12, naY, cx + bw / 2 + 12, stripPixY, '#F6BE5C', 1.6, 5);
        ctx.fillStyle = '#F6BE5C';
        ctx.fillText('y', cx + bw / 2 + 18, (naY + stripPixY) / 2 + 3);
      }

      var bmX = 18, bmY = h - 48, bmW = 72, bmH = 26;
      ctx.fillStyle = '#181E25';
      ctx.strokeStyle = '#2F3A47';
      ctx.fillRect(bmX, bmY, bmW, bmH);
      ctx.strokeRect(bmX, bmY, bmW, bmH);
      ctx.strokeStyle = '#FF6B61';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(bmX + 6, bmY + 5);
      ctx.quadraticCurveTo(bmX + bmW / 2, bmY + 11, bmX + bmW - 6, bmY + 5);
      ctx.stroke();
      ctx.strokeStyle = '#5FE09E';
      ctx.beginPath();
      ctx.moveTo(bmX + 6, bmY + bmH - 9);
      ctx.quadraticCurveTo(bmX + bmW / 2, bmY + bmH - 2, bmX + bmW - 6, bmY + bmH - 9);
      ctx.stroke();
      ctx.fillStyle = '#9AA8B8';
      ctx.font = '9px sans-serif';
      ctx.fillText('Basma / Çekme', bmX + 4, bmY + bmH + 11);

      var rLeft = splitX + 20, rW = w - rLeft - 16, colW = Math.max(70, (rW - 26) / 2);
      var yTop = yCmToPix(state.shape === 'ucgen' ? (2 * state.h) / 3 : state.h / 2);
      var yBot = yCmToPix(state.shape === 'ucgen' ? -state.h / 3 : -state.h / 2);

      var c1Axis = rLeft + colW * 0.5;
      ctx.fillStyle = '#E8E2D5';
      ctx.font = '700 11px sans-serif';
      ctx.fillText('Gerilme σ(y) ∝ y', rLeft, 26);

      ctx.strokeStyle = '#3B4654';
      ctx.beginPath();
      ctx.moveTo(c1Axis, yTop - 6);
      ctx.lineTo(c1Axis, yBot + 6);
      ctx.stroke();

      var sigAmp = colW * 0.42;
      ctx.fillStyle = 'rgba(255, 107, 97, 0.35)';
      ctx.strokeStyle = '#FF6B61';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(c1Axis, naY);
      ctx.lineTo(c1Axis - sigAmp, yTop);
      ctx.lineTo(c1Axis, yTop);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(95, 224, 158, 0.35)';
      ctx.strokeStyle = '#5FE09E';
      ctx.beginPath();
      ctx.moveTo(c1Axis, naY);
      ctx.lineTo(c1Axis + sigAmp * (state.shape === 'ucgen' ? 0.5 : 1), yBot);
      ctx.lineTo(c1Axis, yBot);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      var c2Left = rLeft + colW + 24, c2Axis = c2Left + 10;
      ctx.fillStyle = '#E8E2D5';
      ctx.font = '700 11px sans-serif';
      ctx.fillText('Katkı y²·w(y)', c2Left, 26);

      ctx.strokeStyle = '#3B4654';
      ctx.beginPath();
      ctx.moveTo(c2Axis, yTop - 6);
      ctx.lineTo(c2Axis, yBot + 6);
      ctx.stroke();

      var yMinCm = state.shape === 'ucgen' ? -state.h / 3 : -state.h / 2;
      var yMaxCm = state.shape === 'ucgen' ? (2 * state.h) / 3 : state.h / 2;
      var maxContrib = 1e-6;
      for (var s = 0; s <= 60; s++) {
        var yy = lerp(yMinCm, yMaxCm, s / 60);
        maxContrib = Math.max(maxContrib, yy * yy * widthAtY(yy));
      }

      var c2Amp = colW - 22;
      ctx.fillStyle = 'rgba(246, 190, 92, 0.32)';
      ctx.strokeStyle = '#F6BE5C';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(c2Axis, yCmToPix(yMinCm));
      for (var s2 = 0; s2 <= 60; s2++) {
        var yy2 = lerp(yMinCm, yMaxCm, s2 / 60);
        var val = (yy2 * yy2 * widthAtY(yy2)) / maxContrib;
        ctx.lineTo(c2Axis + val * c2Amp, yCmToPix(yy2));
      }
      ctx.lineTo(c2Axis, yCmToPix(yMaxCm));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      var selContrib = (st.ySel * st.ySel * widthAtY(st.ySel)) / maxContrib;
      ctx.strokeStyle = '#F6BE5C';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(rLeft, stripPixY);
      ctx.lineTo(c2Axis + selContrib * c2Amp, stripPixY);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(c2Axis + selContrib * c2Amp, stripPixY, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#F6BE5C';
      ctx.fill();
    }

    clampT();
    syncUI();
    var unbindResize = bindResize(shell.canvas.parentElement, draw);
    return { destroy: function () { unbindResize(); } };
  }

  // =========================================================================
  // 6. KİRİŞ: Ankastre Kiriş Eğilmesi & Sehim Laboratuvarı
  // =========================================================================
  function mountKiris(container, preset) {
    var p = preset || {};
    var state = {
      P: p.P !== undefined ? p.P : 10,
      L: p.L !== undefined ? p.L : 3.0,
      E: p.E !== undefined ? p.E : 200,
      I: p.I !== undefined ? p.I : 4000,
      xFrac: p.xFrac !== undefined ? p.xFrac : 1.0,
      activePreset: (p.E === 70) ? 'alu' : (p.E === 110 ? 'bakir' : 'sinav')
    };

    var shell = createShell(
      container,
      'Ankastre Kiriş Eğilmesi & Sehim Laboratuvarı',
      'd²y/dx² = M(x)/(EI) · Eğrilik duvardan birikir',
      [
        { id: 'celik', label: 'Çelik (200 GPa)' },
        { id: 'alu', label: 'Alüminyum (70 GPa)' },
        { id: 'bakir', label: 'Bakır (110 GPa)' },
        { id: 'sinav', label: 'Sınav Örneği' }
      ],
      function (id) {
        if (id === 'celik') {
          state.E = 200;
          state.activePreset = 'celik';
        } else if (id === 'alu') {
          state.E = 70;
          state.activePreset = 'alu';
        } else if (id === 'bakir') {
          state.E = 110;
          state.activePreset = 'bakir';
        } else if (id === 'sinav') {
          state.P = 10;
          state.L = 3.0;
          state.E = 200;
          state.I = 4000;
          state.xFrac = 1.0;
          state.activePreset = 'sinav';
          pSlider.setValue(state.P);
          lSlider.setValue(state.L);
          iSlider.setValue(state.I);
          xSlider.setValue(state.xFrac);
        }
        syncUI();
      }
    );
    shell.canvas.style.height = '340px';

    function refreshPresetTag() {
      var isExam = state.P === 10 && state.L === 3.0 && state.E === 200 && state.I === 4000 && state.xFrac === 1.0;
      if (isExam && state.activePreset === 'sinav') return;
      if (state.E === 200) state.activePreset = 'celik';
      else if (state.E === 70) state.activePreset = 'alu';
      else if (state.E === 110) state.activePreset = 'bakir';
      else state.activePreset = '';
    }

    var pSlider = createSlider(shell.controls, {
      label: 'Uç Yükü P', min: 2, max: 25, step: 1, value: state.P,
      fmt: function (v) { return v + ' kN'; },
      onChange: function (v) { state.P = v; refreshPresetTag(); syncUI(); }
    });
    var lSlider = createSlider(shell.controls, {
      label: 'Kiriş Boyu L', min: 1, max: 5, step: 0.5, value: state.L,
      fmt: function (v) { return v.toFixed(1) + ' m'; },
      onChange: function (v) { state.L = v; xSlider.setValue(state.xFrac); refreshPresetTag(); syncUI(); }
    });
    var iSlider = createSlider(shell.controls, {
      label: 'Atalet Momenti I', min: 1000, max: 10000, step: 500, value: state.I,
      fmt: function (v) { return v + ' cm⁴'; },
      onChange: function (v) { state.I = v; refreshPresetTag(); syncUI(); }
    });
    var xSlider = createSlider(shell.controls, {
      label: 'Kesit Konumu x/L', min: 0, max: 1, step: 0.05, value: state.xFrac,
      fmt: function (v) { return (v * state.L).toFixed(2) + ' m'; },
      onChange: function (v) { state.xFrac = v; refreshPresetTag(); syncUI(); }
    });

    function computeStats() {
      var P_N = state.P * 1000;
      var E_Pa = state.E * 1e9;
      var I_m4 = state.I * 1e-8;
      var EI = E_Pa * I_m4;
      var L = state.L;
      var xProbe = state.xFrac * L;

      function yAt(x) {
        return (P_N / EI) * (-(L * x * x) / 2 + (x * x * x) / 6);
      }
      function slopeAt(x) {
        return (P_N / EI) * (-L * x + (x * x) / 2);
      }
      function momentAt(x) {
        return -state.P * (L - x);
      }

      var ymax_mm = Math.abs(yAt(L)) * 1000;
      var yProbe_mm = Math.abs(yAt(xProbe)) * 1000;
      var thetaTip_deg = Math.abs(slopeAt(L)) * (180 / Math.PI);

      return {
        EI: EI,
        xProbe: xProbe,
        yAt: yAt,
        slopeAt: slopeAt,
        momentAt: momentAt,
        mWallAbs: state.P * L,
        mProbe: momentAt(xProbe),
        ymax_mm: ymax_mm,
        yProbe_mm: yProbe_mm,
        thetaTip_deg: thetaTip_deg
      };
    }

    function momentColor(mNorm) {
      var t = clamp(mNorm, 0, 1);
      var r, g, b;
      if (t < 0.5) {
        var u = t * 2;
        r = Math.round(lerp(95, 246, u));
        g = Math.round(lerp(224, 190, u));
        b = Math.round(lerp(158, 92, u));
      } else {
        var u2 = (t - 0.5) * 2;
        r = Math.round(lerp(246, 255, u2));
        g = Math.round(lerp(190, 107, u2));
        b = Math.round(lerp(92, 97, u2));
      }
      return 'rgb(' + r + ',' + g + ',' + b + ')';
    }

    function syncUI() {
      shell.setActiveMode(state.activePreset);
      var st = computeStats();

      shell.renderMetrics([
        { k: 'Duvar Momenti |M(0)|', v: st.mWallAbs.toFixed(1) + ' kN·m', tone: 'v-led' },
        { k: 'Kesit Momenti M(x)', v: st.mProbe.toFixed(1) + ' kN·m', tone: 'v-amber' },
        { k: 'Maks. Sehim |y_max|', v: st.ymax_mm.toFixed(2) + ' mm', tone: 'v-mavi' },
        { k: 'Kesit |y(x)| · Uç θ', v: st.yProbe_mm.toFixed(2) + ' mm · ' + st.thetaTip_deg.toFixed(2) + '°', tone: 'v-ok' }
      ]);

      shell.comment.innerHTML =
        '<strong>E = ' + state.E + ' GPa · L³ etkisi:</strong> Duvar momentinin büyüklüğü <b>|M(0)| = ' +
        st.mWallAbs.toFixed(1) + ' kN·m</b> iken uçtaki sehim <b>PL³/(3EI) = ' + st.ymax_mm.toFixed(2) + ' mm</b>. ' +
        'Seçili kesitte (x = ' + st.xProbe.toFixed(2) + ' m) moment <b>' + st.mProbe.toFixed(1) + ' kN·m</b>, sehim <b>' +
        st.yProbe_mm.toFixed(2) + ' mm</b>; boyu 2 katına çıkarmak sehimi <b>8×</b> büyütür.';

      draw();
    }

    function draw() {
      var setup = setupCanvas(shell.canvas, 340);
      var ctx = setup.ctx, w = setup.w, h = setup.h;
      ctx.fillStyle = '#14191F';
      ctx.fillRect(0, 0, w, h);

      var st = computeStats();
      var splitX = Math.floor(w * 0.60);
      ctx.strokeStyle = '#242B34';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(splitX, 12);
      ctx.lineTo(splitX, h - 12);
      ctx.stroke();

      // ---- SOL %60: ANKASTRE KİRİŞ & EĞİLME ----
      var wallX = 48;
      var wallW = 16;
      var tipX = Math.max(wallX + 110, splitX - 112);
      var beamLenPx = tipX - wallX;
      var beamY0 = 96;
      var visTip = clamp(st.ymax_mm * 3.2, 16, 118);

      ctx.fillStyle = '#E8E2D5';
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Ankastre Kiriş Eğilmesi (E = ' + state.E + ' GPa)', 14, 24);

      // Fixed wall block + hatching
      var wallTop = beamY0 - 46;
      var wallBot = beamY0 + 130;
      ctx.fillStyle = '#1D252F';
      ctx.fillRect(wallX - wallW, wallTop, wallW, wallBot - wallTop);
      ctx.strokeStyle = '#4B5868';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (var hy = wallTop + 6; hy < wallBot; hy += 10) {
        ctx.moveTo(wallX - wallW, hy);
        ctx.lineTo(wallX, hy - 8);
      }
      ctx.stroke();
      ctx.strokeStyle = '#7A899B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wallX, wallTop);
      ctx.lineTo(wallX, wallBot);
      ctx.stroke();

      ctx.fillStyle = '#C9D3DF';
      ctx.font = '700 10px monospace';
      ctx.fillText('ANKASTRE (x=0)', 10, wallTop - 10);
      ctx.fillStyle = '#6BC1F5';
      ctx.font = '600 10px monospace';
      ctx.fillText("y=0, y'=0", 10, wallBot + 14);

      // Undeformed reference axis (y = 0)
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = 'rgba(154, 168, 184, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(wallX, beamY0);
      ctx.lineTo(tipX + 18, beamY0);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#8FA0B3';
      ctx.font = '10px monospace';
      ctx.fillText('y=0', wallX + 6, beamY0 - 6);

      function shapeAt(u) {
        return (3 * u * u - u * u * u) / 2;
      }

      // Bent beam ribbon segmented by N=48 colored by |M(x)|/(PL) = 1 - u
      var N = 48;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineWidth = 10;
      for (var i = 0; i < N; i++) {
        var u1 = i / N;
        var u2 = (i + 1) / N;
        var uMid = (u1 + u2) * 0.5;
        var x1 = wallX + u1 * beamLenPx;
        var y1 = beamY0 + visTip * shapeAt(u1);
        var x2 = wallX + u2 * beamLenPx;
        var y2 = beamY0 + visTip * shapeAt(u2);
        ctx.strokeStyle = momentColor(1 - uMid);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();

      // Bent tip coordinates & downward force arrow P
      var tipY = beamY0 + visTip;
      drawArrow(ctx, tipX, tipY - 48, tipX, tipY - 8, '#FF6B61', 2.4, 8);
      ctx.fillStyle = '#FF6B61';
      ctx.font = '700 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('P = ' + state.P + ' kN', tipX, tipY - 54);

      // Vertical red dashed deflection measurement line between original tip and bent tip
      var measX = tipX + 16;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 107, 97, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tipX + 2, tipY);
      ctx.lineTo(measX + 4, tipY);
      ctx.moveTo(tipX + 2, beamY0);
      ctx.lineTo(measX + 4, beamY0);
      ctx.stroke();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = '#FF6B61';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(measX, beamY0);
      ctx.lineTo(measX, tipY);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#FF8A80';
      ctx.font = '700 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('|y_max|', measX + 6, (beamY0 + tipY) * 0.5 - 2);
      ctx.fillText('= ' + st.ymax_mm.toFixed(1) + ' mm', measX + 6, (beamY0 + tipY) * 0.5 + 10);

      // Probe dot + tangent segment illustrating slope dy/dx
      var uP = state.xFrac;
      var probeX = wallX + uP * beamLenPx;
      var probeY = beamY0 + visTip * shapeAt(uP);
      var slopeScr = (visTip * 3 * uP * (1 - uP * 0.5)) / beamLenPx;
      var tNorm = Math.hypot(1, slopeScr);
      var tanLen = 22;
      var tx = (1 / tNorm) * tanLen;
      var ty = (slopeScr / tNorm) * tanLen;

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(probeX - tx, probeY - ty);
      ctx.lineTo(probeX + tx, probeY + ty);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(probeX, probeY, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#F6BE5C';
      ctx.fill();
      ctx.strokeStyle = '#14191F';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = '#F6BE5C';
      ctx.font = '700 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('x=' + st.xProbe.toFixed(2) + 'm', probeX, probeY + 18);

      // Left area bottom caption
      ctx.fillStyle = '#9AA8B8';
      ctx.font = '600 10.5px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('M(L) = 0 ama biriken eğrilik yüzünden |y| uçta (x=L) maksimum!', 14, h - 14, splitX - 24);

      // ---- SAĞ %36: İKİ SENKRON GRAFİK ----
      var rLeft = splitX + Math.floor(w * 0.04);
      var rW = Math.max(120, w - rLeft - 14);

      // Top plot: M(x) = -P(L - x)
      var mTitleY = 24;
      var mAxisY = 52;
      var mPlotH = 92;
      ctx.fillStyle = '#E8E2D5';
      ctx.font = '700 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Moment M(x) (duvarda max)', rLeft, mTitleY);

      ctx.strokeStyle = '#3B4654';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(rLeft, mAxisY);
      ctx.lineTo(rLeft + rW, mAxisY);
      ctx.stroke();

      var mPeakY = mAxisY + mPlotH;
      var gradM = ctx.createLinearGradient(rLeft, mAxisY, rLeft + rW, mAxisY);
      gradM.addColorStop(0, 'rgba(255, 107, 97, 0.42)');
      gradM.addColorStop(1, 'rgba(246, 190, 92, 0.14)');
      ctx.fillStyle = gradM;
      ctx.beginPath();
      ctx.moveTo(rLeft, mAxisY);
      ctx.lineTo(rLeft, mPeakY);
      ctx.lineTo(rLeft + rW, mAxisY);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#FF6B61';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(rLeft, mPeakY);
      ctx.lineTo(rLeft + rW, mAxisY);
      ctx.stroke();

      ctx.fillStyle = '#FF8A80';
      ctx.font = '600 10px monospace';
      ctx.fillText('-' + st.mWallAbs.toFixed(0) + ' kN·m', rLeft + 4, mPeakY + 12);
      ctx.fillStyle = '#8FA0B3';
      ctx.textAlign = 'right';
      ctx.fillText('0', rLeft + rW, mAxisY - 5);

      var mpX = rLeft + uP * rW;
      var mpY = mAxisY + (1 - uP) * mPlotH;
      ctx.beginPath();
      ctx.arc(mpX, mpY, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#F6BE5C';
      ctx.fill();

      // Bottom plot: y(x)
      var yTitleY = 186;
      var yAxisY = 208;
      var yPlotH = 92;
      ctx.fillStyle = '#E8E2D5';
      ctx.font = '700 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Sehim y(x) (uçta max)', rLeft, yTitleY);

      ctx.strokeStyle = '#3B4654';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(rLeft, yAxisY);
      ctx.lineTo(rLeft + rW, yAxisY);
      ctx.stroke();

      ctx.fillStyle = 'rgba(107, 193, 245, 0.25)';
      ctx.beginPath();
      ctx.moveTo(rLeft, yAxisY);
      for (var j = 0; j <= 40; j++) {
        var uj = j / 40;
        ctx.lineTo(rLeft + uj * rW, yAxisY + shapeAt(uj) * yPlotH);
      }
      ctx.lineTo(rLeft + rW, yAxisY);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#6BC1F5';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (var k = 0; k <= 40; k++) {
        var uk = k / 40;
        var xk = rLeft + uk * rW;
        var yk = yAxisY + shapeAt(uk) * yPlotH;
        if (k === 0) ctx.moveTo(xk, yk);
        else ctx.lineTo(xk, yk);
      }
      ctx.stroke();

      ctx.fillStyle = '#6BC1F5';
      ctx.font = '600 10px monospace';
      ctx.textAlign = 'right';
      ctx.fillText('-' + st.ymax_mm.toFixed(1) + ' mm', rLeft + rW, yAxisY + yPlotH + 13);

      var ypX = rLeft + uP * rW;
      var ypY = yAxisY + shapeAt(uP) * yPlotH;
      ctx.beginPath();
      ctx.arc(ypX, ypY, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#F6BE5C';
      ctx.fill();
    }

    syncUI();
    var unbindResize = bindResize(shell.canvas.parentElement, draw);
    return { destroy: function () { unbindResize(); } };
  }

  global.DIF_SIMS = {
    mount: function (containerEl, simId, preset) {
      if (!containerEl) return { destroy: function () {} };
      if (simId === 'duvar') return mountDuvar(containerEl, preset);
      if (simId === 'boru') return mountBoru(containerEl, preset);
      if (simId === 'sivi') return mountSivi(containerEl, preset);
      if (simId === 'egik') return mountEgik(containerEl, preset);
      if (simId === 'atalet') return mountAtalet(containerEl, preset);
      if (simId === 'kiris') return mountKiris(containerEl, preset);
      return mountDuvar(containerEl, preset);
    }
  };
})(window);

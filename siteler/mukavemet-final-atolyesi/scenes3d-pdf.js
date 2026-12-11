(function () {
  "use strict";

  window.PROBLEM_SCENES = window.PROBLEM_SCENES || {};

  var C = {
    steel: "#7e8ea0",
    steelDark: "#46515e",
    brass: "#d49b42",
    alum: "#b6c5d6",
    plastic: "#e2b64d",
    wall: "#2c3540",
    red: "#FF5C52",
    blue: "#6BC1F5",
    amber: "#F6BE5C",
    green: "#5FE09E",
    ivory: "#E8E2D5",
    muted: "#95A0AF"
  };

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

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function rot2D(x, y, ang) {
    var c = Math.cos(ang), s = Math.sin(ang);
    return [x * c - y * s, x * s + y * c];
  }

  function makeWireBox(cx, cy, cz, w, h, d, color, alpha, dash) {
    var hx = w / 2, hy = h / 2, hz = d / 2;
    var p = [
      [cx - hx, cy - hy, cz - hz], [cx + hx, cy - hy, cz - hz],
      [cx + hx, cy + hy, cz - hz], [cx - hx, cy + hy, cz - hz],
      [cx - hx, cy - hy, cz + hz], [cx + hx, cy - hy, cz + hz],
      [cx + hx, cy + hy, cz + hz], [cx - hx, cy + hy, cz + hz]
    ];
    var edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7]
    ];
    return edges.map(function (e) {
      return {
        k: "line",
        p: [p[e[0]], p[e[1]]],
        color: color || C.ivory,
        w: 1.2,
        dash: dash || [4, 4],
        alpha: alpha === undefined ? 0.55 : alpha
      };
    });
  }

  function addStressArrowsOnRotatedBlock(ov, opts) {
    var cx = opts.cx, cy = opts.cy, cz = opts.cz || 0;
    var ang = opts.ang || 0; // rad CCW
    var half = opts.half || 1.0;
    var sx = opts.sx || 0, sy = opts.sy || 0, txy = opts.txy || 0;
    var scale = opts.scale || 100;
    var alpha = opts.alpha === undefined ? 1 : opts.alpha;

    function toW(lx, ly, lz) {
      var r = rot2D(lx, ly, ang);
      return [cx + r[0], cy + r[1], cz + (lz || 0)];
    }

    // Normal stress on x-faces (normal +-cos, +-sin)
    if (Math.abs(sx) > 1.5) {
      var lenX = clamp(0.35 + (Math.abs(sx) / scale) * 0.65, 0.35, 1.15);
      var colX = sx >= 0 ? C.red : C.blue;
      var txtX = (sx >= 0 ? "+" : "") + fmt(sx, 1);
      if (sx > 0) {
        ov.push({
          k: "arrow", a: toW(half + 0.05, 0, 0), b: toW(half + 0.05 + lenX, 0, 0),
          color: colX, w: 2.6, label: txtX, lp: toW(half + 0.35 + lenX, 0.18, 0), size: 12, box: true, alpha: alpha
        });
        ov.push({
          k: "arrow", a: toW(-half - 0.05, 0, 0), b: toW(-half - 0.05 - lenX, 0, 0),
          color: colX, w: 2.6, alpha: alpha
        });
      } else {
        ov.push({
          k: "arrow", a: toW(half + 0.05 + lenX, 0, 0), b: toW(half + 0.05, 0, 0),
          color: colX, w: 2.6, label: txtX, lp: toW(half + 0.35 + lenX, 0.18, 0), size: 12, box: true, alpha: alpha
        });
        ov.push({
          k: "arrow", a: toW(-half - 0.05 - lenX, 0, 0), b: toW(-half - 0.05, 0, 0),
          color: colX, w: 2.6, alpha: alpha
        });
      }
    }

    // Normal stress on y-faces
    if (Math.abs(sy) > 1.5) {
      var lenY = clamp(0.35 + (Math.abs(sy) / scale) * 0.65, 0.35, 1.15);
      var colY = sy >= 0 ? C.red : C.blue;
      var txtY = fmt(sy, 1);
      if (sy > 0) {
        ov.push({
          k: "arrow", a: toW(0, half + 0.05, 0), b: toW(0, half + 0.05 + lenY, 0),
          color: colY, w: 2.6, label: txtY, lp: toW(0.22, half + 0.28 + lenY, 0), size: 12, box: true, alpha: alpha
        });
        ov.push({
          k: "arrow", a: toW(0, -half - 0.05, 0), b: toW(0, -half - 0.05 - lenY, 0),
          color: colY, w: 2.6, alpha: alpha
        });
      } else {
        ov.push({
          k: "arrow", a: toW(0, half + 0.05 + lenY, 0), b: toW(0, half + 0.05, 0),
          color: colY, w: 2.6, label: txtY, lp: toW(0.22, half + 0.28 + lenY, 0), size: 12, box: true, alpha: alpha
        });
        ov.push({
          k: "arrow", a: toW(0, -half - 0.05 - lenY, 0), b: toW(0, -half - 0.05, 0),
          color: colY, w: 2.6, alpha: alpha
        });
      }
    }

    // Shear stress: positive txy here = right face UP (+y -> CCW on element)
    if (Math.abs(txy) > 1.2) {
      var sgn = txy >= 0 ? 1 : -1;
      var hS = clamp(0.35 + (Math.abs(txy) / scale) * 0.45, 0.35, 0.85);
      var off = half + 0.14;
      // Right face
      ov.push({
        k: "arrow", a: toW(off, -sgn * hS, 0), b: toW(off, sgn * hS, 0),
        color: C.amber, w: 2.2, label: "τ=" + fmt(Math.abs(txy), 1),
        lp: toW(off + 0.35, -0.35, 0), size: 11, box: true, alpha: alpha
      });
      // Left face
      ov.push({ k: "arrow", a: toW(-off, sgn * hS, 0), b: toW(-off, -sgn * hS, 0), color: C.amber, w: 2.2, alpha: alpha });
      // Top face (equilibrium: meets at corner with right face)
      ov.push({ k: "arrow", a: toW(-sgn * hS, off, 0), b: toW(sgn * hS, off, 0), color: C.amber, w: 2.2, alpha: alpha });
      // Bottom face
      ov.push({ k: "arrow", a: toW(sgn * hS, -off, 0), b: toW(-sgn * hS, -off, 0), color: C.amber, w: 2.2, alpha: alpha });
    }
  }

  function addMohr3D(ov, opts) {
    var cx = opts.cx, cy = opts.cy, cz = opts.cz || 0;
    var rWorld = opts.rWorld || 1.25;
    var om = opts.om, R = opts.R;
    var phiDeg = opts.phiDeg || 0; // angle on Mohr circle from +sigma axis (CCW)
    var aDeg = opts.aDeg; // reference point 'a' angle (optional)
    var showTarget = opts.showTarget;
    var targetDeg = opts.targetDeg;
    var targetLbl = opts.targetLbl;
    var alpha = opts.alpha === undefined ? 1 : opts.alpha;
    var maxSig = opts.maxSig || (Math.abs(om) + R);
    var minSig = opts.minSig || (om - R);
    var scale = R > 1e-6 ? rWorld / R : 0.01;

    // Sigma-axis origin offset in world X
    var originX = cx - om * scale;
    var axLeft = Math.min(cx - rWorld - 0.45, originX - 0.35);
    var axRight = Math.max(cx + rWorld + 0.5, originX + 0.35);

    // Axes
    ov.push({ k: "arrow", a: [axLeft, cy, cz], b: [axRight, cy, cz], color: C.muted, w: 1.5, hs: 8, alpha: alpha * 0.85, label: "σ", lp: [axRight + 0.14, cy, cz], size: 12 });
    ov.push({ k: "arrow", a: [originX, cy - rWorld - 0.4, cz], b: [originX, cy + rWorld + 0.45, cz], color: C.muted, w: 1.5, hs: 8, alpha: alpha * 0.85, label: "τ", lp: [originX, cy + rWorld + 0.58, cz], size: 12 });

    // Circle ring in 3D space
    ov.push({ k: "ring", c: [cx, cy, cz], r: rWorld, u: [1, 0, 0], v: [0, 1, 0], color: C.blue, w: 2.3, alpha: alpha });

    // Center M
    ov.push({ k: "text", p: [cx, cy - 0.17, cz], t: "OM=" + fmt(om, 0), color: C.ivory, size: 11, box: true, alpha: alpha });

    // Principal stress labels
    ov.push({ k: "text", p: [cx + rWorld + 0.08, cy + 0.18, cz], t: fmt(om + R, 1), color: C.red, size: 11, box: true, alpha: alpha });
    ov.push({ k: "text", p: [cx - rWorld - 0.08, cy + 0.18, cz], t: fmt(om - R, 1), color: C.blue, size: 11, box: true, alpha: alpha });

    // Reference point 'a' radius if provided
    if (aDeg !== undefined) {
      var ar = deg2rad(aDeg);
      var ax = cx + rWorld * Math.cos(ar), ay = cy + rWorld * Math.sin(ar);
      ov.push({ k: "line", p: [[cx, cy, cz], [ax, ay, cz]], color: C.muted, w: 1.5, dash: [4, 3], alpha: alpha * 0.8 });
      ov.push({ k: "text", p: [ax + 0.2 * Math.cos(ar), ay + 0.2 * Math.sin(ar), cz], t: "a", color: C.muted, size: 11, box: true, alpha: alpha * 0.9 });
    }

    // Active rotating diameter
    var pr = deg2rad(phiDeg);
    var px = cx + rWorld * Math.cos(pr), py = cy + rWorld * Math.sin(pr);
    var qx = cx - rWorld * Math.cos(pr), qy = cy - rWorld * Math.sin(pr);
    ov.push({ k: "line", p: [[qx, qy, cz], [px, py, cz]], color: C.red, w: 2.4, alpha: alpha });
    ov.push({ k: "ring", c: [px, py, cz], r: 0.06, u: [1, 0, 0], v: [0, 1, 0], color: C.red, w: 3, alpha: alpha });

    if (opts.activeLbl) {
      ov.push({
        k: "text",
        p: [px + 0.35 * Math.cos(pr), py + 0.28 * Math.sin(pr), cz],
        t: opts.activeLbl,
        color: C.amber,
        size: 11,
        box: true,
        alpha: alpha
      });
    }

    // Target plane point if requested
    if (showTarget && targetDeg !== undefined) {
      var tr = deg2rad(targetDeg);
      var tx = cx + rWorld * Math.cos(tr), ty = cy + rWorld * Math.sin(tr);
      ov.push({ k: "line", p: [[cx, cy, cz], [tx, ty, cz]], color: C.green, w: 2.2, alpha: alpha });
      ov.push({ k: "ring", c: [tx, ty, cz], r: 0.07, u: [1, 0, 0], v: [0, 1, 0], color: C.green, w: 3.2, alpha: alpha });
      if (targetLbl) {
        var lblDeg = opts.targetLblDeg !== undefined ? opts.targetLblDeg : targetDeg;
        var lblRad = deg2rad(lblDeg);
        var lblPos = opts.targetLblOff !== undefined
          ? [cx + (rWorld + opts.targetLblOff) * Math.cos(lblRad), cy + (rWorld + opts.targetLblOff) * Math.sin(lblRad), cz]
          : [tx + 0.32 * Math.cos(tr), ty + 0.26 * Math.sin(tr), cz];
        ov.push({ k: "text", p: lblPos, t: targetLbl, color: C.green, size: 11, box: true, alpha: alpha });
      }
    }

    return { maxSig: maxSig, minSig: minSig };
  }

  /* ============================================================================
     GA1 · Tek Eksenli 100 MPa & 60° Taralı Düzlem (Hafta 5–6 s.13–15)
     ============================================================================ */
  window.PROBLEM_SCENES.GA1 = {
    cam: { yaw: -0.35, pitch: 0.26, dist: 10.2, t: [0.1, 0, 0] },
    steps: [
      {
        t: "1. Tek eksenli yükleme (σ_x = 100 MPa)",
        st: { split: 0, mohr: 0.4, phi: 0, maxShear: 0, ex: 1 },
        h: "Tek yönde çekilen blokta kesme olmadan bile iç düzlemlerde kayma doğar.",
        f: "σ_x = 100 MPa, σ_y = 0, τ_xy = 0  →  OM = R = 50 MPa",
        why: "Düzlem x eksenine dikse yalnız 100 MPa çekme taşır; fakat eğik kesildiğinde kuvvet iki bileşene ayrılır."
      },
      {
        t: "2. 60° eğik kesim (Normal açısı θ = 30°)",
        st: { split: 0.25, mohr: 1, phi: 60, maxShear: 0, ex: 1 },
        cam: { yaw: -0.25, pitch: 0.28, dist: 10.0, t: [0.15, 0, 0] },
        h: "Düzlem yatayla 60° yapıyorsa, normali x ekseniyle θ = 30° yapar!",
        f: "θ = 90° − 60° = 30°  →  Mohr açısı 2θ = 60°",
        why: "TUZAK: Formüle doğrudan 60° yazmak en yaygın hatadır; açı daima normal üzerinden ölçülür."
      },
      {
        t: "3. Kama dengesi: σ_c = 75 MPa, τ_c = 43,3 MPa",
        st: { split: 1, mohr: 1, phi: 60, maxShear: 0, ex: 1 },
        cam: { yaw: -0.45, pitch: 0.30, dist: 10.2, t: [0.15, 0, 0] },
        h: "Sağ kama ayrılınca taralı kesit açığa çıkar: 100 MPa normal ve kaymaya bölünür.",
        f: "σ_c = 50 + 50·cos(60°) = 75,0 MPa  |  τ_c = 50·sin(60°) = 43,3 MPa",
        why: "Kesit alanı 1/cos(30°) büyüdüğü için normal gerilme 100·cos²(30°) = 75 MPa'ya düşer."
      },
      {
        t: "4. 45° düzlemde maksimum kayma (τ_max = 50 MPa)",
        st: { split: 0.8, mohr: 1, phi: 90, maxShear: 1, ex: 1 },
        h: "Mohr çemberinin tepe noktasında (2θ = 90°) kayma gerilmesi yarıçap kadar olur.",
        f: "θ = 45° (2θ = 90°)  →  σ = 50 MPa,  τ_max = ±50 MPa",
        why: "Sünek çelik çekme deneyinde bu yüzden 45° eğik düzlemden kayarak kopar!"
      }
    ],
    scene: function (view) {
      var tan60 = Math.sqrt(3);
      var x0 = 1 / tan60; // 0.57735
      var d = 0.8;
      var mL = E3.extrude([[-1, -1], [-x0, -1], [x0, 1], [-1, 1]], d);
      mL.f[3].cut = 1; // edge 1: (-x0,-1) -> (x0,1)
      var mR = E3.extrude([[-x0, -1], [1, -1], [1, 1], [x0, 1]], d);
      mR.f[5].cut = 1; // edge 3: (x0,1) -> (-x0,-1)

      var obL = view.add(mL, { color: C.steel, pos: [-2.4, 0, 0] });
      var obR = view.add(mR, { color: C.steel, pos: [-2.4, 0, 0] });

      return {
        def: { split: 0, mohr: 1, phi: 60, maxShear: 0, ex: 1 },
        apply: function (S, time, view) {
          var ex = S.ex === undefined ? 1 : S.ex;
          var pulse = 0.85 + 0.15 * E3.loop(time, 1.5);
          var sp = S.split * ex * (0.72 + 0.16 * E3.loop(time, 1.3));
          // Normal to 60 deg cut plane pointing into right wedge: (cos(-30), sin(-30)) = (0.866, -0.5)
          var nx = Math.cos(-deg2rad(30)), ny = Math.sin(-deg2rad(30));
          var bx = -2.4, by = 0;

          obL.pos = [bx - sp * 0.25 * nx, by - sp * 0.25 * ny, 0];
          obR.pos = [bx + sp * 0.85 * nx, by + sp * 0.85 * ny, 0];
          obL.glow = S.split > 0.3 ? 0.14 * pulse : 0;

          var ov = [];
          // External uniaxial 100 MPa arrows
          var rx = obR.pos[0], ry = obR.pos[1];
          var lx = obL.pos[0], ly = obL.pos[1];
          ov.push({ k: "arrow", a: [rx + 1.05, ry, 0], b: [rx + 1.85, ry, 0], color: C.red, w: 2.8, label: "σ_x = 100 MPa", lp: [rx + 1.55, ry + 0.34, 0], size: 12, box: true });
          ov.push({ k: "arrow", a: [lx - 1.05, ly, 0], b: [lx - 1.85, ly, 0], color: C.red, w: 2.8 });

          // Cut line highlight when closed
          if (S.split < 0.3) {
            ov.push({ k: "line", p: [[bx - x0, by - 1, 0.42], [bx + x0, by + 1, 0.42]], color: C.amber, w: 2.6 });
            ov.push({ k: "text", p: [bx + 0.28, by - 0.65, 0.46], t: "60° C düzlemi", color: C.amber, size: 11, box: true });
          }

          // Internal stresses on cut face of left wedge when split > 0.15
          if (S.split > 0.15) {
            var aCut = clamp((S.split - 0.1) / 0.5, 0, 1);
            var cx = lx, cy = ly;
            ov.push({
              k: "arrow", a: [cx, cy, 0], b: [cx + nx * 0.95, cy + ny * 0.95, 0],
              color: C.red, w: 2.8, alpha: aCut, label: "σ_c = 75 MPa", lp: [cx + nx * 1.1, cy + ny * 1.1 - 0.15, 0], size: 12, box: true
            });
            // Tangential direction up-right along cut: (0.5, 0.866)
            var tx = 0.5, ty = 0.866025;
            ov.push({
              k: "arrow", a: [cx - tx * 0.35, cy - ty * 0.35, 0.05], b: [cx + tx * 0.65, cy + ty * 0.65, 0.05],
              color: C.amber, w: 2.6, alpha: aCut, label: "τ_c = 43,3 MPa", lp: [cx + tx * 0.6, cy + ty * 0.78 + 0.25, 0.1], size: 12, box: true
            });
          }

          if (S.maxShear > 0.2) {
            ov.push({ k: "line", p: [[bx - 0.95, by - 0.95, 0.44], [bx + 0.95, by + 0.95, 0.44]], color: C.green, w: 2.2, dash: [5, 3], alpha: S.maxShear });
            ov.push({ k: "text", p: [bx - 0.45, by + 0.95, 0.48], t: "45°: τ_max=50", color: C.green, size: 11, box: true, alpha: S.maxShear });
          }

          // 3D Mohr Circle on right side
          var lbl = S.phi > 75 ? "τ_max = 50" : (S.phi > 10 ? "C(75; 43,3)" : "a(100; 0)");
          addMohr3D(ov, {
            cx: 2.6, cy: 0, cz: 0, rWorld: 1.25,
            om: 50, R: 50, phiDeg: S.phi,
            aDeg: 0,
            showTarget: S.phi > 20, targetDeg: 60, targetLbl: "2θ=60°",
            targetLblDeg: 30, targetLblOff: 0.58,
            activeLbl: lbl, alpha: S.mohr
          });

          view.ov = ov;
        }
      };
    }
  };

  /* ============================================================================
     GA2 · 2B Gerilme (80, 20, τ=40) & Mohr (Hafta 5–6 s.39–41)
     ============================================================================ */
  window.PROBLEM_SCENES.GA2 = {
    cam: { yaw: -0.3, pitch: 0.20, dist: 10.2, t: [0.1, 0, 0] },
    steps: [
      {
        t: "1. Başlangıç elemanı: σ_x = 80, σ_y = 20, τ_xy = 40 MPa",
        st: { rotDeg: 0, phiDeg: -53.13, sx: 80, sy: 20, txy: -40, showC: 0, ex: 1 },
        h: "Sağ yüzde aşağı inen τ = 40 MPa elemanı saat yönünde zorlar; 3-4-5 üçgeni hazır!",
        f: "σ_x = 80,  σ_y = 20,  τ_xy = 40 MPa (CW)",
        why: "(80 − 20)/2 = 30 ve τ = 40 dik kenarları hemen 30-40-50 üçgenini kurar."
      },
      {
        t: "2. Mohr Merkezi OM = 50 ve Yarıçap R = 50 MPa",
        st: { rotDeg: 0, phiDeg: -53.13, sx: 80, sy: 20, txy: -40, showC: 0, ex: 1 },
        h: "Merkez iki normal gerilmenin ortalamasıdır; çember tam sıfır eksenine teğet!",
        f: "OM = (80 + 20)/2 = 50 MPa  |  R = √(30² + 40²) = 50 MPa",
        why: "OM = R = 50 çıktığı için σ_min tam 0 MPa olur!"
      },
      {
        t: "3. Asal düzlem (α = 26,57°): Kayma sıfırlanır!",
        st: { rotDeg: -26.57, phiDeg: 0, sx: 100, sy: 0, txy: 0, showC: 0, ex: 1 },
        cam: { yaw: -0.25, pitch: 0.21, dist: 10.0, t: [0.15, 0, 0] },
        h: "Blok 26,57° döndüğünde kayma okları yok olur; tüm enerji normal çekmeye dönüşür.",
        f: "tan(2α) = 40/30 → α = 26,57°  |  σ_max = 100 MPa,  σ_min = 0",
        why: "Asal düzlemlerde τ = 0 olması tanımın kendisidir; maksimum gerilme bu açıdadır."
      },
      {
        t: "4. Taralı C düzlemi (2θ = 60°): σ_c = 99,6, τ_c = −5,98 MPa",
        st: { rotDeg: -30, phiDeg: 6.87, sx: 99.6, sy: 0.4, txy: 5.98, showC: 1, ex: 1 },
        h: "Normali 30° dönen C düzlemi asal eksene yalnızca 6,87° uzaktadır!",
        f: "β = 60° − 53,13° = 6,87°  →  σ_c = 99,6 MPa,  τ_c = −5,98 MPa",
        why: "Asal eksene çok yakın olduğu için σ_c ≈ σ_max (99,6 MPa), kayma ise çok küçüktür."
      },
      {
        t: "5. Maksimum kayma düzlemi (α + 45° = 71,57°): τ_max = ±50 MPa",
        st: { rotDeg: 18.43, phiDeg: 90, sx: 50, sy: 50, txy: -50, showC: 0, ex: 1 },
        h: "Asal düzlemden 45° uzakta iki eksen de ortalama gerilme 50 MPa taşır, kayma zirvededir.",
        f: "θ_τ = 26,57° + 45° = 71,57°  →  σ_ort = 50 MPa,  τ_max = ±50 MPa",
        why: "Maksimum kayma düzleminde normal gerilme sıfır değildir, daima OM değerine eşittir!"
      }
    ],
    scene: function (view) {
      var blk = view.add(E3.box(1.9, 1.9, 0.55), { color: C.steel, pos: [-1.85, 0, 0] });
      return {
        def: { rotDeg: 0, phiDeg: -53.13, sx: 80, sy: 20, txy: -40, showC: 0, ex: 1 },
        apply: function (S, time, view) {
          var ex = S.ex === undefined ? 1 : S.ex;
          var ang = deg2rad(S.rotDeg);
          blk.rot = [0, 0, ang];
          blk.glow = S.showC ? 0.14 : (Math.abs(S.txy) < 1 ? 0.18 : 0);

          var ov = [];
          addStressArrowsOnRotatedBlock(ov, {
            cx: -1.85, cy: 0, cz: 0, ang: ang, half: 0.95,
            sx: S.sx, sy: S.sy, txy: S.txy, scale: 100
          });

          if (S.showC > 0.2) {
            var p1 = rot2D(0, -0.95, ang), p2 = rot2D(0, 0.95, ang);
            ov.push({ k: "line", p: [[-1.85 + p1[0], p1[1], 0.3], [-1.85 + p2[0], p2[1], 0.3]], color: C.green, w: 2.6, alpha: S.showC });
            ov.push({ k: "text", p: [-1.85, -1.35, 0], t: "C düzlemi (θ=30°)", color: C.green, size: 11, box: true, alpha: S.showC });
          }

          ov.push({ k: "text", p: [-1.85, 1.65, 0], t: "Düzlem açısı: " + fmt(S.rotDeg, 1) + "°", color: C.ivory, size: 12, box: true });

          addMohr3D(ov, {
            cx: 1.8, cy: 0, cz: 0, rWorld: 1.3,
            om: 50, R: 50, phiDeg: S.phiDeg,
            aDeg: -53.13,
            showTarget: S.showC > 0.2, targetDeg: 6.87, targetLbl: "C(99,6; -6,0)",
            activeLbl: S.showC > 0.2 ? "" : (Math.abs(S.txy) < 1 ? "Asal: 100 / 0" : (Math.abs(S.phiDeg - 90) < 2 ? "τ_max = ±50" : "σ=" + fmt(S.sx, 1)))
          });

          view.ov = ov;
        }
      };
    },
    whatif: {
      not: "Gerilme bileşenlerini değiştirerek 3-4-5 üçgeni dışındaki genel 2B Mohr çemberi davranışını canlı incele.",
      p0: { sx: 80, sy: 20, txy: 40 },
      sliders: [
        { k: "sx", l: "σ_x (MPa)", min: -80, max: 160, step: 5, u: "MPa" },
        { k: "sy", l: "σ_y (MPa)", min: -80, max: 140, step: 5, u: "MPa" },
        { k: "txy", l: "τ_xy (MPa)", min: 0, max: 100, step: 5, u: "MPa" }
      ],
      solve: function (p) {
        var om = (p.sx + p.sy) / 2;
        var dx = (p.sx - p.sy) / 2;
        var R = Math.hypot(dx, p.txy);
        var smax = om + R, smin = om - R;
        var alpha = R > 1e-6 ? 0.5 * rad2deg(Math.atan2(p.txy, dx)) : 0;
        return {
          metrics: [
            { l: "OM (Merkez)", v: fmt(om, 1) + " MPa" },
            { l: "R = τ_max", v: fmt(R, 2) + " MPa" },
            { l: "σ_max / σ_min", v: fmt(smax, 1) + " / " + fmt(smin, 1) + " MPa" },
            { l: "Asal Açı α", v: fmt(alpha, 2) + "°" }
          ],
          note: "OM = (" + fmt(p.sx, 0) + " + " + fmt(p.sy, 0) + ")/2 = " + fmt(om, 1) + " MPa, R = √(" + fmt(dx, 1) + "² + " + fmt(p.txy, 0) + "²) = " + fmt(R, 2) + " MPa."
        };
      }
    }
  };

  /* ============================================================================
     GA3 · P ve R Kuvvetli 3D Prizmada AB Köşegeni (Hafta 5–6 s.42–43)
     ============================================================================ */
  window.PROBLEM_SCENES.GA3 = {
    cam: { yaw: -0.42, pitch: 0.32, dist: 7.4, t: [0, 0, 0] },
    steps: [
      {
        t: "1. Prizma geometrisi (taban 2a, yükseklik a, kalınlık δ) ve P, R kuvvetleri",
        st: { split: 0, fn: 0, ft: 0, eqPR: 0, ex: 1 },
        h: "Mohr çemberi yok! Sayı yoksa bile serbest cisim dengesi doğrudan sonucu verir.",
        f: "Taban = 2a,  üst kenar = a,  yükseklik = a,  kalınlık = δ",
        why: "Sağ üstte kenarları a × a olan bir ikizkenar dik üçgen gizlidir."
      },
      {
        t: "2. 45° AB köşegeninden kes: İki 3D parça ayrılır!",
        st: { split: 1, fn: 0, ft: 0, eqPR: 0, ex: 1 },
        cam: { yaw: -0.5, pitch: 0.34, dist: 7.6, t: [0.15, 0, 0] },
        h: "Ayrılan sağ üçgenin AB kesiti 45° eğimli, boyu a√2 ve alanı A_AB = a√2·δ'dır.",
        f: "AB = √(a² + a²) = a√2   →   A_AB = a√2 · δ",
        why: "Kesit kalınlığını (δ) çarpmayı unutmak en sık yapılan hatadır!"
      },
      {
        t: "3. Normal denge ΣF_n = 0 → σ_n = (P + R) / (2aδ)",
        st: { split: 1, fn: 1, ft: 0, eqPR: 0, ex: 1 },
        h: "Hem P hem R kesiti çekmeye çalışır; iki bileşen toplanır!",
        f: "σ_n · (a√2·δ) = P·cos45° + R·cos45°  →  σ_n = (P + R) / (2aδ)",
        why: "Paydadaki √2 ile cos45° = √2/2 çarpılınca tam 2 elde edilir."
      },
      {
        t: "4. Teğet denge ΣF_t = 0 → τ_t = (P − R) / (2aδ)",
        st: { split: 1, fn: 1, ft: 1, eqPR: 1, ex: 1 },
        h: "P ve R teğet yönde zıt çalışır: özel halde P = R ise kayma τ_t = 0 olur!",
        f: "τ_t · (a√2·δ) = P·sin45° − R·sin45°  →  τ_t = (P − R) / (2aδ)",
        why: "Hidrostatik gibi P = R eşitliğinde 45° düzlemde kayma gerilmesi sıfırlanır!"
      }
    ],
    scene: function (view) {
      var a = 1.65, th = 0.9;
      // Left triangle ABD: (-a, -a/2), (a, -a/2), (0, a/2)
      var mL = E3.extrude([[-a, -a / 2], [a, -a / 2], [0, a / 2]], th);
      mL.f[3].cut = 1; // edge 1: B -> A
      // Right triangle ABC: (0, a/2), (a, -a/2), (a, a/2)
      var mR = E3.extrude([[0, a / 2], [a, -a / 2], [a, a / 2]], th);
      mR.f[2].cut = 1; // edge 0: A -> B

      var obL = view.add(mL, { color: C.steelDark, pos: [-0.25, 0, 0] });
      var obR = view.add(mR, { color: C.steel, pos: [-0.25, 0, 0] });

      return {
        def: { split: 0, fn: 0, ft: 0, eqPR: 0, ex: 1 },
        apply: function (S, time, view) {
          var ex = S.ex === undefined ? 1 : S.ex;
          var sp = S.split * ex * (0.78 + 0.14 * E3.loop(time, 1.3));
          var nx = 0.707107, ny = 0.707107;
          var bx = -0.25;
          obL.pos = [bx - sp * 0.3 * nx, -sp * 0.3 * ny, 0];
          obR.pos = [bx + sp * 0.8 * nx, sp * 0.8 * ny, 0];
          obR.glow = S.split > 0.3 ? 0.12 : 0;

          var rx = obR.pos[0], ry = obR.pos[1];
          var lx = obL.pos[0], ly = obL.pos[1];
          var ov = [];

          // External forces P (vertical up) and R (horizontal right)
          ov.push({
            k: "arrow", a: [rx + a * 0.5, ry + a / 2, 0], b: [rx + a * 0.5, ry + a / 2 + 1.05, 0],
            color: C.red, w: 3, label: "P (çekme)", lp: [rx + a * 0.5 + 0.45, ry + a / 2 + 0.9, 0], size: 12, box: true
          });
          ov.push({
            k: "arrow", a: [rx + a, ry, 0], b: [rx + a + 1.05, ry, 0],
            color: C.blue, w: 3, label: "R (çekme)", lp: [rx + a + 0.95, ry + 0.32, 0], size: 12, box: true
          });

          // Dimensions on left/base
          ov.push({ k: "dim", a: [lx - a, ly - a / 2, 0.45], b: [lx + a, ly - a / 2, 0.45], off: [0, -0.38, 0], t: "2a", color: C.ivory, size: 12 });
          ov.push({ k: "dim", a: [rx + a, ry - a / 2, -0.45], b: [rx + a, ry - a / 2, 0.45], off: [0.3, -0.22, 0], t: "δ", color: C.ivory, size: 12 });
          ov.push({ k: "text", p: [rx - 0.1, ry + a / 2 + 0.18, 0.45], t: "A", color: C.amber, size: 13, box: true });
          ov.push({ k: "text", p: [rx + a + 0.18, ry - a / 2 - 0.12, 0.45], t: "B", color: C.amber, size: 13, box: true });

          if (S.split < 0.25) {
            ov.push({ k: "line", p: [[bx, a / 2, 0.47], [bx + a, -a / 2, 0.47]], color: C.amber, w: 2.8 });
            ov.push({ k: "text", p: [bx + a * 0.52, -0.05, 0.5], t: "45° AB", color: C.amber, size: 12, box: true });
          }

          // Cut face normal & shear resultants on ABC cut face
          var midX = rx + a * 0.5, midY = ry;
          if (S.fn > 0.2) {
            ov.push({
              k: "arrow", a: [midX, midY, 0], b: [midX - 0.9 * nx, midY - 0.9 * ny, 0],
              color: C.green, w: 2.8, alpha: S.fn, label: "σ_n = (P+R)/(2aδ)",
              lp: [midX - 1.25 * nx - 0.2, midY - 1.25 * ny - 0.15, 0], size: 12, box: true
            });
          }
          if (S.ft > 0.2) {
            // Along AB: (0.707, -0.707)
            ov.push({
              k: "arrow", a: [midX - 0.45 * nx, midY + 0.45 * ny, 0.05], b: [midX + 0.55 * nx, midY - 0.55 * ny, 0.05],
              color: C.amber, w: 2.6, alpha: S.ft, label: "τ_t = (P−R)/(2aδ)",
              lp: [midX + 0.85, midY - 0.85, 0.1], size: 12, box: true
            });
          }
          if (S.eqPR > 0.2) {
            ov.push({ k: "text", p: [0, -1.68, 0], t: "Özel hal: P = R ise τ_t = 0 olur!", color: C.green, size: 12, box: true, alpha: S.eqPR });
          }

          view.ov = ov;
        }
      };
    }
  };

  /* ============================================================================
     GA4 · Çekme 100 + Basma −50 + Kayma 75 (Hafta 5–6 s.44–45)
     ============================================================================ */
  window.PROBLEM_SCENES.GA4 = {
    cam: { yaw: -0.32, pitch: 0.22, dist: 10.3, t: [0.1, 0, 0] },
    steps: [
      {
        t: "1. İşaret kuralı: Basma σ_y = −50 MPa!",
        st: { rotDeg: 0, phiDeg: 45, sx: 100, sy: -50, txy: 75, showC: 0, ex: 1 },
        h: "Kırmızı oklar dışarı çekiyor (+100), mavi oklar içeri basıyor (−50), kayma CCW (75).",
        f: "σ_x = +100 MPa,  σ_y = −50 MPa,  τ_xy = 75 MPa (CCW)",
        why: "TUZAK: Fark alırken (100 − (−50))/2 = +75 çıkar; eksiyi unutmak tüm yarıçapı bozar!"
      },
      {
        t: "2. OM = 25 MPa ve İkizkenar Üçgen: R = 75√2 = 106,07 MPa",
        st: { rotDeg: 0, phiDeg: 45, sx: 100, sy: -50, txy: 75, showC: 0, ex: 1 },
        h: "Yatay kenar 75 ve düşey kenar 75 eşit olduğu için 45-45-90 üçgeni oluşur!",
        f: "OM = (100 − 50)/2 = 25 MPa  |  R = √(75² + 75²) = 106,07 MPa",
        why: "İkizkenar dik üçgeni görür görmez 2α = 45° olduğu kafadan çıkar!"
      },
      {
        t: "3. Asal düzlem (α = 22,5°): σ_max = +131,1, σ_min = −81,1 MPa",
        st: { rotDeg: 22.5, phiDeg: 0, sx: 131.07, sy: -81.07, txy: 0, showC: 0, ex: 1 },
        h: "Eleman 22,5° döndüğünde kayma okları yok olur; biri güçlü çekme, diğeri basmadır.",
        f: "α = 22,5°  →  σ_1 = +131,1 MPa,  σ_2 = −81,1 MPa",
        why: "Basma gerilmesi asal değerlerden birini negatife (−81,1 MPa) çeker."
      },
      {
        t: "4. 60° taralı düzlem: σ_c = −2,4 MPa, τ_c = −102,4 MPa",
        st: { rotDeg: -30, phiDeg: 105, sx: -2.45, sy: 52.45, txy: 102.45, showC: 1, ex: 1 },
        h: "Toplam Mohr açısı 45° + 60° = 105° → C noktası sol yarıda, neredeyse saf kayma!",
        f: "σ_c = 25 + 106,07·cos(105°) = −2,4 MPa  |  τ_c = −102,4 MPa",
        why: "90°'ye çok yakın (105°) olduğu için normal gerilme sıfıra yakın, kayma ise çok yüksektir."
      },
      {
        t: "5. Maksimum kayma (τ_max = ±106,1 MPa)",
        st: { rotDeg: 67.5, phiDeg: 90, sx: 25, sy: 25, txy: -106.07, showC: 0, ex: 1 },
        h: "Mohr tepe noktasında kayma 106,1 MPa'ya ulaşır; her iki yüz +25 MPa taşır.",
        f: "τ_max = ±R = ±106,1 MPa  |  σ_ort = +25 MPa",
        why: "Çekme ve basma zıt yönde olduğundan τ_max oldukça büyük çıkar."
      }
    ],
    scene: function (view) {
      var blk = view.add(E3.box(1.9, 1.9, 0.55), { color: C.steel, pos: [-1.85, 0, 0] });
      return {
        def: { rotDeg: 0, phiDeg: 45, sx: 100, sy: -50, txy: 75, showC: 0, ex: 1 },
        apply: function (S, time, view) {
          var ex = S.ex === undefined ? 1 : S.ex;
          var ang = deg2rad(S.rotDeg);
          blk.rot = [0, 0, ang];
          blk.glow = S.showC ? 0.14 : (Math.abs(S.txy) < 1 ? 0.18 : 0);

          var ov = [];
          addStressArrowsOnRotatedBlock(ov, {
            cx: -1.85, cy: 0, cz: 0, ang: ang, half: 0.95,
            sx: S.sx, sy: S.sy, txy: S.txy, scale: 135
          });

          if (S.showC > 0.2) {
            var p1 = rot2D(0, -0.95, ang), p2 = rot2D(0, 0.95, ang);
            ov.push({ k: "line", p: [[-1.85 + p1[0], p1[1], 0.3], [-1.85 + p2[0], p2[1], 0.3]], color: C.green, w: 2.6, alpha: S.showC });
            ov.push({ k: "text", p: [-1.85, -1.35, 0], t: "60° taralı C düzlemi", color: C.green, size: 11, box: true, alpha: S.showC });
          }

          ov.push({ k: "text", p: [-1.85, 1.65, 0], t: "Döndürme: " + fmt(S.rotDeg, 1) + "°", color: C.ivory, size: 12, box: true });

          addMohr3D(ov, {
            cx: 1.8, cy: 0, cz: 0, rWorld: 1.3,
            om: 25, R: 106.07, phiDeg: S.phiDeg,
            aDeg: 45,
            showTarget: S.showC > 0.2, targetDeg: 105, targetLbl: "C(-2,4; -102,4)",
            activeLbl: S.showC > 0.2 ? "" : (Math.abs(S.txy) < 1 ? "131,1 / -81,1" : (Math.abs(S.phiDeg - 90) < 2 ? "τ_max=±106,1" : "a(100; -75)"))
          });

          view.ov = ov;
        }
      };
    },
    whatif: {
      not: "Basma gerilmesinin (−σ_y) yarıçapı ve τ_max'ı nasıl büyüttüğünü canlı dene.",
      p0: { sx: 100, sy: -50, txy: 75 },
      sliders: [
        { k: "sx", l: "σ_x (MPa)", min: -100, max: 150, step: 5, u: "MPa" },
        { k: "sy", l: "σ_y (MPa)", min: -100, max: 100, step: 5, u: "MPa" },
        { k: "txy", l: "τ_xy (MPa)", min: 0, max: 120, step: 5, u: "MPa" }
      ],
      solve: function (p) {
        var om = (p.sx + p.sy) / 2;
        var dx = (p.sx - p.sy) / 2;
        var R = Math.hypot(dx, p.txy);
        var smax = om + R, smin = om - R;
        return {
          metrics: [
            { l: "OM (Merkez)", v: fmt(om, 1) + " MPa" },
            { l: "R = τ_max", v: fmt(R, 2) + " MPa" },
            { l: "σ_max", v: fmt(smax, 1) + " MPa" },
            { l: "σ_min", v: fmt(smin, 1) + " MPa" }
          ],
          note: "Yarım fark (σ_x − σ_y)/2 = " + fmt(dx, 1) + " MPa → Çift eksi yarıçapı R = " + fmt(R, 2) + " MPa'ya çıkarır."
        };
      }
    }
  };

  /* ============================================================================
     GA5 · Ters Mohr: Dik Düzlemlerden σ_x, τ, θ (Hafta 5–6 s.46–47)
     ============================================================================ */
  window.PROBLEM_SCENES.GA5 = {
    cam: { yaw: -0.34, pitch: 0.25, dist: 11.5, t: [0.0, 0, 0] },
    steps: [
      {
        t: "1. Bilinenler: Birbirine dik iki düzlemde 450 ve 150 MPa",
        st: { knownSx: 0, showMohr: 0.35, showTau: 0, ex: 1 },
        h: "Dik iki düzlem Mohr çemberinde 180° karşı karşıya duran çapın iki ucudur!",
        f: "σ_c1 = 450 MPa,  σ_c2 = 150 MPa  (Aralarındaki açı = 90°)",
        why: "Tek eksenli çubukta σ_x bilinmiyor ama içerde dik iki yüzey ölçülmüş."
      },
      {
        t: "2. 1. Gerilme Değişmezi Hilesi: σ_x = 450 + 150 = 600 MPa",
        st: { knownSx: 1, showMohr: 0.85, showTau: 0, ex: 1 },
        h: "Dik iki düzlemin normal gerilmeleri toplamı daima σ_x + σ_y'ye eşittir!",
        f: "σ_x + σ_y = σ_c1 + σ_c2   (σ_y = 0)  →  σ_x = 450 + 150 = 600 MPa",
        why: "Uzun trigonometrik denklem kurmaya hiç gerek yok; tek toplamla σ_x bulunur!"
      },
      {
        t: "3. OM = R = 300 MPa ve Açı: cos(2θ) = 150/300 = 0,5 → θ = 30°",
        st: { knownSx: 1, showMohr: 1, showTau: 0.4, ex: 1 },
        h: "Tek eksenli çember orijinden geçer: merkez ve yarıçap tam 300 MPa!",
        f: "OM = R = 300 MPa  |  450 = 300 + 300·cos(2θ)  →  2θ = 60°  →  θ = 30°",
        why: "450 ile merkez 300 arasındaki mesafe 150 = R/2 olduğu için 2θ doğrudan 60° çıkar."
      },
      {
        t: "4. Kayma gerilmesi: τ = 300·sin(60°) = 259,8 MPa",
        st: { knownSx: 1, showMohr: 1, showTau: 1, ex: 1 },
        h: "İki dik düzlemden birinde +259,8 MPa, diğerinde −259,8 MPa kayma oluşur.",
        f: "τ = R · sin(60°) = 300 × 0,8660 = 259,8 MPa",
        why: "Çapın zıt uçları olduğu için iki düzlemdeki kayma büyüklükleri daima eşittir."
      }
    ],
    scene: function (view) {
      var bar = view.add(E3.box(2.4, 1.45, 0.55), { color: C.steel, pos: [-3.0, 0, 0] });
      return {
        def: { knownSx: 0, showMohr: 1, showTau: 1, ex: 1 },
        apply: function (S, time, view) {
          var ex = S.ex === undefined ? 1 : S.ex;
          var pulse = 0.8 + 0.2 * E3.loop(time, 1.6);
          bar.glow = S.knownSx * 0.1;

          var bx = -3.0;
          var ov = [];

          // Unknown or known axial sigma_x arrows
          var sxTxt = S.knownSx > 0.5 ? "σ_x = 600 MPa" : "σ_x = ?";
          ov.push({ k: "arrow", a: [bx + 1.23, 0, 0], b: [bx + 1.98, 0, 0], color: C.red, w: 3, label: sxTxt, lp: [bx + 1.75, 0.36, 0], size: 12, box: true });
          ov.push({ k: "arrow", a: [bx - 1.23, 0, 0], b: [bx - 1.98, 0, 0], color: C.red, w: 3 });

          // Two perpendicular internal cut planes inside the bar (normal 30° and 120°)
          // c1 plane at 60° (from bottom-left to top-right)
          var c1A = [bx - 0.42, -0.725, 0.3], c1B = [bx + 0.42, 0.725, 0.3];
          // c2 plane perpendicular (-30°: from top-left to bottom-right)
          var c2A = [bx - 0.95, 0.55, 0.3], c2B = [bx + 0.95, -0.55, 0.3];
          ov.push({ k: "line", p: [c1A, c1B], color: C.amber, w: 2.8 });
          ov.push({ k: "line", p: [c2A, c2B], color: C.green, w: 2.8 });

          // Normal stress indicators on c1 (450) and c2 (150)
          ov.push({ k: "arrow", a: [bx + 0.15, 0.26, 0.32], b: [bx + 0.82 * ex, -0.12 * ex, 0.32], color: C.amber, w: 2.3, label: "450", lp: [bx + 0.98, 0.15, 0.35], size: 11, box: true });
          ov.push({ k: "arrow", a: [bx - 0.3, 0.18, 0.32], b: [bx - 0.05 * ex, 0.62 * ex, 0.32], color: C.green, w: 2.3, label: "150", lp: [bx - 0.35, 0.96, 0.35], size: 11, box: true });
          ov.push({ k: "text", p: [bx, -1.08, 0], t: "Dik iki iç düzlem (90°) · θ = 30°", color: C.ivory, size: 11, box: true });

          if (S.showTau > 0.2) {
            ov.push({
              k: "arrow", a: [bx - 0.18, -0.32, 0.34], b: [bx + 0.25, 0.42, 0.34],
              color: C.red, w: 2.2 * pulse, alpha: S.showTau, label: "τ = 259,8", lp: [bx + 0.25, 0.96, 0.36], size: 11, box: true
            });
          }

          // Mohr circle on right
          addMohr3D(ov, {
            cx: 2.8, cy: 0, cz: 0, rWorld: 1.6,
            om: 300, R: 300, phiDeg: 60,
            aDeg: 0,
            showTarget: S.showTau > 0.2, targetDeg: 240, targetLbl: "C2(150; -259,8)",
            activeLbl: S.showTau > 0.2 ? "C1(450; 259,8)" : "σ_c1 = 450",
            alpha: S.showMohr
          });

          view.ov = ov;
        }
      };
    }
  };

  /* ============================================================================
     SD1 · Çekme Çubuğu Başı Silindirik Sıyrılma L (Hafta 7–8 s.31–32)
     ============================================================================ */
  window.PROBLEM_SCENES.SD1 = {
    cam: { yaw: -0.58, pitch: 0.34, dist: 9.0, t: [0, 0, 0] },
    steps: [
      {
        t: "1. Çubuk gövdesi çekme altında (D = 10 mm, σ_0 = 200 MPa)",
        st: { pull: 0, showShearCyl: 0, showFormula: 0, ex: 1 },
        h: "Önce ince gövde ne kadar kuvvet taşıyabilir, onu buluruz.",
        f: "D = 10 mm,  σ_0 = 200 MPa",
        why: "Baş kısmı gövdeden daha kalın olduğu için çekme kopması gövdeden sınırlandırılır."
      },
      {
        t: "2. Maksimum çekme kuvveti: F = 200·π·10²/4 = 15 708 N",
        st: { pull: 0.15, showShearCyl: 0.3, showFormula: 0, ex: 1 },
        h: "Gövde en fazla 15 708 N taşır; aynı kuvvet başı da yuvadan sıyırmaya çalışır.",
        f: "F = σ_0 · (π·D²/4) = 200 × 78,54 = 15 708 N",
        why: "Aynı F kuvveti gövdede çekme, başta ise kayma yaratır."
      },
      {
        t: "3. Başta silindirik sıyrılma yüzeyi: A_k = π·D·L",
        st: { pull: 1, showShearCyl: 1, showFormula: 0.5, ex: 1 },
        cam: { yaw: -0.68, pitch: 0.38, dist: 8.8, t: [-0.2, 0, 0] },
        h: "TUZAK: Alan πD²/4 DEĞİL! Çubuk D çaplı bir silindir zımba gibi başın içinden sıyrılır.",
        f: "A_k = (Çevre) × (Boy) = π · D · L",
        why: "Kırmızı parlayan silindirik kabuk, başın içinde yırtılan gerçek kayma yüzeyidir!"
      },
      {
        t: "4. Emniyet uzunluğu: L = 16,67 mm (slayt: 16,6 mm)",
        st: { pull: 0.75, showShearCyl: 1, showFormula: 1, ex: 1 },
        h: "π ve D sadeleşince şık bir kısa yol kalır: L ≥ σ_0·D / (4·τ_0).",
        f: "L = 15 708 / (π·10·30) = (200 × 10) / (4 × 30) = 16,67 mm",
        why: "Baş boyu 16,67 mm'den kısa yapılırsa gövde kopmadan baş sıyrılıp çıkar."
      }
    ],
    scene: function (view) {
      // Shaft along x, head on right, cutaway grip around head
      var shaft = view.add(E3.cyl(0.45, 2.5, 28, "x"), { color: C.steel, pos: [-1.05, 0, 0] });
      var head = view.add(E3.cyl(0.88, 1.15, 28, "x"), { color: C.brass, pos: [0.78, 0, 0] });
      // Cutaway rigid outer grip holding the collar
      var grip = view.add(E3.tube(1.32, 0.90, 1.25, 32, "x", 0.32 * Math.PI, 1.38 * Math.PI), {
        color: C.wall, pos: [0.78, 0, 0], bias: 0.05
      });
      // Glowing red inner shear cylinder (radius D/2 = 0.46) sliding out of the head!
      var shearCyl = view.add(E3.tube(0.47, 0.42, 1.15, 28, "x", 0, 2 * Math.PI), {
        color: C.red, pos: [0.78, 0, 0], alpha: 0, bias: -0.05
      });

      return {
        def: { pull: 0, showShearCyl: 0, showFormula: 0, ex: 1 },
        apply: function (S, time, view) {
          var ex = S.ex === undefined ? 1 : S.ex;
          var slide = S.pull * ex * 0.55 * E3.loop(time, 1.6);

          shaft.pos = [-1.05 - slide, 0, 0];
          head.pos = [0.78 - slide * 0.25, 0, 0];
          shearCyl.pos = [0.78 - slide, 0, 0];
          shearCyl.alpha = S.showShearCyl > 0.05 ? clamp(S.showShearCyl * 0.92, 0, 0.95) : 0;
          shearCyl.glow = 0.45 * E3.loop(time, 2.2);
          grip.pos = [0.78, 0, 0];

          var ov = [];
          // Pulling force F to the left
          ov.push({
            k: "arrow", a: [shaft.pos[0] - 1.25, 0, 0], b: [shaft.pos[0] - 2.35, 0, 0],
            color: C.red, w: 3.2, label: "F = 15 708 N", lp: [shaft.pos[0] - 2.05, 0.36, 0], size: 12, box: true
          });

          // Dimensions D and L
          ov.push({ k: "dim", a: [shaft.pos[0] - 0.5, -0.45, 0.48], b: [shaft.pos[0] - 0.5, 0.45, 0.48], off: [-0.25, 0, 0.3], t: "D = 10 mm", color: C.blue, size: 11 });
          ov.push({ k: "dim", a: [head.pos[0] - 0.575, -0.9, 0.5], b: [head.pos[0] + 0.575, -0.9, 0.5], off: [0, -0.42, 0.2], t: "L = 16,67 mm", color: C.green, size: 12 });

          if (S.showShearCyl > 0.25) {
            ov.push({
              k: "text", p: [0.65, 1.38, 0],
              t: "Sıyrılan silindir yan alanı: A_k = π·D·L",
              color: C.red, size: 12, box: true, alpha: S.showShearCyl
            });
          }
          if (S.showFormula > 0.25) {
            ov.push({
              k: "text", p: [0.65, -1.68, 0],
              t: "τ_0 = 30 MPa  →  L = (200·10)/(4·30) = 16,67 mm",
              color: C.amber, size: 11, box: true, alpha: S.showFormula
            });
          }

          view.ov = ov;
        }
      };
    }
  };

  /* ============================================================================
     SD2 · Dikdörtgen Levha 3D Kayma Deformasyonu h (Hafta 7–8 s.33–34)
     ============================================================================ */
  window.PROBLEM_SCENES.SD2 = {
    cam: { yaw: -0.44, pitch: 0.28, dist: 7.6, t: [0, -0.1, 0] },
    steps: [
      {
        t: "1. Ankastre levha ve V = 112 kN kesme yükü",
        st: { shear: 0.15, showG: 0, showGamma: 0, showH: 0, ex: 1 },
        h: "Sol AD kenarı duvara gömülüdür; sağ BC kenarı V = 112 kN ile aşağı çekilir.",
        f: "Genişlik = 80 mm,  kalınlık a = 5 mm,  V = 112 kN",
        why: "Levha eğilmeden çok saf kayma şekil değiştirmesiyle paralelkenara dönüşür."
      },
      {
        t: "2. Kayma modülü G = E/[2(1+ν)] = 80 769 MPa (slayt: 80 000)",
        st: { shear: 0.55, showG: 1, showGamma: 0, showH: 0, ex: 1 },
        h: "Malzeme sertliği E ve ν verilmişse kayma sertliği G tek adımda buradan çıkar.",
        f: "G = 210 000 / [2·(1 + 0,3)] = 80 769,2 MPa  (slayt: 80 000)",
        why: "Slayt hesabında 80 000'e yuvarlandığı için iki sonuç arasında küçük fark doğar."
      },
      {
        t: "3. Kayma açısı γ = 1/80 = 0,0125 rad ve τ = G·γ = 1009,6 MPa",
        st: { shear: 1, showG: 1, showGamma: 1, showH: 0, ex: 1 },
        h: "80 mm açıklıkta 1 mm çökme, sağ açıyı γ = 0,0125 radyan eğikleştirir.",
        f: "γ = δ / 80 = 1/80 = 0,0125 rad  |  τ = 80 769,2 × 0,0125 = 1009,6 MPa",
        why: "Küçük açılarda tan(γ) ≈ γ olduğundan doğrudan δ / L kullanılır."
      },
      {
        t: "4. Gerekli yükseklik h = 22,19 mm (slayt: 22,4 mm)",
        st: { shear: 1, showG: 1, showGamma: 1, showH: 1, ex: 1 },
        h: "Kesme kuvvetini taşıyan alan kalınlık × yükseklik (A = a·h) alanıdır.",
        f: "h = V / (a · τ) = 112 000 / (5 × 1009,6) = 22,19 mm  (slayt: 22,4 mm)",
        why: "A = 80 × 5 almamak kritik! Kesme yüzeyi BC kenarının kendi kesitidir (a × h)."
      }
    ],
    scene: function (view) {
      var wall = view.add(E3.box(0.45, 2.35, 1.15), { color: C.wall, pos: [-1.72, 0, 0] });
      var N = 14;
      var wTotal = 2.8, hPlate = 1.25, th = 0.45;
      var wSlice = wTotal / N;
      var slices = [];
      for (var i = 0; i < N; i++) {
        var sx0 = -1.5 + wSlice * (i + 0.5);
        slices.push(view.add(E3.box(wSlice * 1.02, hPlate, th), {
          color: i % 2 === 0 ? C.steel : E3.mixHex(C.steel, C.blue, 0.14),
          pos: [sx0, 0, 0],
          edge: i === 0 || i === N - 1
        }));
      }

      return {
        def: { shear: 1, showG: 1, showGamma: 1, showH: 1, ex: 1 },
        apply: function (S, time, view) {
          var ex = S.ex === undefined ? 1 : S.ex;
          var dropMax = S.shear * ex * 0.72 * (0.65 + 0.35 * E3.loop(time, 1.5));

          for (var i = 0; i < N; i++) {
            var frac = (i + 0.5) / N;
            var sx0 = -1.5 + wSlice * (i + 0.5);
            slices[i].pos = [sx0, -dropMax * frac, 0];
          }
          wall.glow = 0.04;

          var ov = [];
          // Wall hatch along AD
          ov.push({ k: "hatch", a: [-1.5, -1.15, 0.58], b: [-1.5, 1.15, 0.58], n: [-0.28, -0.14, 0], color: C.ivory, alpha: 0.75 });
          // Undeformed reference wireframe
          makeWireBox(-0.1, 0, 0, wTotal, hPlate, th, C.blue, 0.45, [4, 4]).forEach(function (w) { ov.push(w); });

          // Shear load V on BC edge
          var endY = -dropMax;
          ov.push({
            k: "arrow", a: [1.46, endY + 0.55, 0], b: [1.46, endY - 0.85, 0],
            color: C.red, w: 3.2, label: "V = 112 kN", lp: [2.02, endY - 0.15, 0], size: 12, box: true
          });

          // Dimensions
          ov.push({ k: "dim", a: [-1.5, hPlate / 2, 0.25], b: [1.3, hPlate / 2, 0.25], off: [0, 0.36, 0], t: "80 mm", color: C.ivory, size: 12 });
          if (S.showGamma > 0.2) {
            ov.push({ k: "dim", a: [1.3, hPlate / 2, 0.25], b: [1.3, hPlate / 2 - dropMax, 0.25], off: [0.42, 0, 0], t: "δ = 1 mm", color: C.green, size: 11, alpha: S.showGamma });
            ov.push({ k: "text", p: [-0.55, -0.1, 0.32], t: "γ = 0,0125 rad", color: C.amber, size: 12, box: true, alpha: S.showGamma });
          }
          if (S.showG > 0.2) {
            ov.push({ k: "text", p: [-0.1, 1.35, 0], t: "G = 80 769 MPa  |  τ = 1009,6 MPa", color: C.blue, size: 11, box: true, alpha: S.showG });
          }
          if (S.showH > 0.2) {
            ov.push({ k: "dim", a: [1.3, endY - hPlate / 2, -0.25], b: [1.3, endY + hPlate / 2, -0.25], off: [0.85, 0, 0], t: "h = 22,19 mm", color: C.green, size: 12, alpha: S.showH });
          }

          view.ov = ov;
        }
      };
    },
    whatif: {
      not: "Kesme kuvveti V, çökme δ ve Poisson oranı ν değiştirilince levha yüksekliği h nasıl değişir?",
      p0: { V: 112, delta: 1.0, nu: 0.30 },
      sliders: [
        { k: "V", l: "Kesme Yükü V (kN)", min: 40, max: 180, step: 4, u: "kN" },
        { k: "delta", l: "Çökme δ (mm)", min: 0.5, max: 2.5, step: 0.1, u: "mm" },
        { k: "nu", l: "Poisson Oranı ν", min: 0.20, max: 0.42, step: 0.02, u: "" }
      ],
      solve: function (p) {
        var E = 210000, L = 80, a = 5;
        var G = E / (2 * (1 + p.nu));
        var gamma = p.delta / L;
        var tau = G * gamma;
        var h = (p.V * 1000) / (a * tau);
        return {
          metrics: [
            { l: "Kayma Modülü G", v: fmt(G, 0) + " MPa" },
            { l: "Kayma Açısı γ", v: fmt(gamma, 4) + " rad" },
            { l: "Kayma Gerilmesi τ", v: fmt(tau, 1) + " MPa" },
            { l: "Gerekli h (mm)", v: fmt(h, 2) + " mm" }
          ],
          note: "δ büyürse γ ve τ artar → aynı V yükünü daha küçük h yüksekliği taşır."
        };
      }
    }
  };

  /* ============================================================================
     SD3 · Rijit 3D Oyuk İçinde Plastik Prizma (Hafta 7–8 s.35–36)
     ============================================================================ */
  window.PROBLEM_SCENES.SD3 = {
    cam: { yaw: -0.62, pitch: 0.36, dist: 7.4, t: [0, -0.1, 0] },
    steps: [
      {
        t: "1. Rijit oyuk ve F = 50 kN basma → σ_y = −125 MPa",
        st: { comp: 0.2, wallStress: 0, showDh: 0, compare: 0, ex: 1 },
        h: "20 × 20 mm tabana 50 kN basılırsa düşey eksende −125 MPa basma gerilmesi doğar.",
        f: "σ_y = −50 000 / (20 × 20) = −125 MPa",
        why: "Prizma aşağı basıldıkça Poisson etkisiyle yanlara doğru şişmek ister."
      },
      {
        t: "2. Duvarlar yanal genişlemeyi engeller: ε_x = ε_z = 0 ve σ_x = σ_z",
        st: { comp: 0.65, wallStress: 0.4, showDh: 0, compare: 0, ex: 1 },
        h: "Sürtünmesiz rijit duvarlar yan genişlemeyi sıfırda tutar!",
        f: "ε_x = ε_z = 0   ve kare simetriden   σ_x = σ_z",
        why: "Kare kesitli ve iki yanal yönde kısıtlı olduğu için x ve z basınçları eşittir."
      },
      {
        t: "3. (a) Yanal duvar gerilmesi: σ_x = σ_z = −53,57 MPa",
        st: { comp: 1, wallStress: 1, showDh: 0, compare: 0, ex: 1 },
        h: "3B Hooke denkleminde ε_x = 0 yazınca duvarın geri ittiği basınç çıkar.",
        f: "0 = σ_x − 0,3·(−125 + σ_x)  →  0,7·σ_x = −37,5  →  σ_x = σ_z = −53,57 MPa",
        why: "Bu negatif basınç prizmayı yanlardan sıkıştırarak aşağı ezilmesini de azaltır!"
      },
      {
        t: "4. (b) Düşey kısalma ε_y = −4,643×10⁻⁴ → Δh = −0,0464 mm",
        st: { comp: 1, wallStress: 1, showDh: 1, compare: 0, ex: 1 },
        h: "Slaytta −0,04 mm yazılmış olsa da tam hesap −0,0464 mm'dir.",
        f: "ε_y = [−125 − 0,3·(−107,14)] / 200 000  →  Δh = −0,0464 mm",
        why: "Yan duvar basıncı düşey kısalmayı %26 oranında azaltır."
      },
      {
        t: "5. Karşılaştırma: Duvar olmasaydı Δh = −0,0625 mm olurdu!",
        st: { comp: 1, wallStress: 1, showDh: 1, compare: 1, ex: 1 },
        h: "Rijit oyuk plastik bloğu yanlardan kilitleyerek etkin olarak sertleştirir.",
        f: "Oyukta: Δh = −0,0464 mm   vs   Serbest: Δh = −125·100/200 000 = −0,0625 mm",
        why: "Duvar basıncını atlayıp tek eksenli Hooke kullanmak en büyük kavramsal tuzaktır."
      }
    ],
    scene: function (view) {
      // Base floor + 4 semi-transparent rigid cavity walls
      view.add(E3.box(2.3, 0.25, 2.3), { color: C.wall, pos: [0, -1.42, 0] });
      var wL = view.add(E3.box(0.22, 2.6, 1.9), { color: C.wall, pos: [-0.78, 0, 0], alpha: 0.34, bias: 0.08 });
      var wR = view.add(E3.box(0.22, 2.6, 1.9), { color: C.wall, pos: [0.78, 0, 0], alpha: 0.34, bias: 0.08 });
      var wB = view.add(E3.box(1.78, 2.6, 0.22), { color: C.wall, pos: [0, 0, -0.78], alpha: 0.34, bias: 0.12 });
      var wF = view.add(E3.box(1.78, 2.6, 0.22), { color: C.wall, pos: [0, 0, 0.78], alpha: 0.28, bias: -0.1 });

      // Golden-yellow plastic prism (20x20x100 mm -> 1.3x2.6x1.3)
      var prism = view.add(E3.box(1.3, 2.6, 1.3), { color: C.plastic, pos: [0, 0, 0], bias: 0 });

      return {
        def: { comp: 1, wallStress: 1, showDh: 1, compare: 0, ex: 1 },
        apply: function (S, time, view) {
          var ex = S.ex === undefined ? 1 : S.ex;
          var drop = S.comp * ex * 0.26 * (0.6 + 0.4 * E3.loop(time, 1.6));
          var syScl = 1 - drop;
          prism.scl = [1, syScl, 1];
          // Keep bottom on floor y = -1.30
          prism.pos = [0, -1.3 + 1.3 * syScl, 0];
          prism.glow = 0.08;

          wL.alpha = 0.34; wR.alpha = 0.34; wB.alpha = 0.34; wF.alpha = 0.25;

          var topY = -1.3 + 2.6 * syScl;
          var ov = [];

          // Top load F = 50 kN
          ov.push({
            k: "arrow", a: [0, topY + 1.15, 0], b: [0, topY + 0.06, 0],
            color: C.red, w: 3.4, label: "F = 50 kN (σ_y=−125)", lp: [0.95, topY + 0.78, 0], size: 12, box: true
          });

          // Ghost top reference line
          makeWireBox(0, 0, 0, 1.3, 2.6, 1.3, C.ivory, 0.35, [4, 4]).forEach(function (w) { ov.push(w); });

          // Lateral wall reaction arrows pushing inward from all 4 walls
          if (S.wallStress > 0.15) {
            var aW = S.wallStress;
            ov.push({ k: "arrow", a: [-1.55, 0, 0], b: [-0.68, 0, 0], color: C.blue, w: 2.8, alpha: aW, label: "σ_x=−53,6", lp: [-1.65, 0.32, 0], size: 11, box: true });
            ov.push({ k: "arrow", a: [1.55, 0, 0], b: [0.68, 0, 0], color: C.blue, w: 2.8, alpha: aW, label: "σ_x=−53,6", lp: [1.65, 0.32, 0], size: 11, box: true });
            ov.push({ k: "arrow", a: [0, 0, 1.55], b: [0, 0, 0.68], color: C.blue, w: 2.6, alpha: aW, label: "σ_z=−53,6", lp: [0.55, -0.35, 1.4], size: 11, box: true });
            ov.push({ k: "arrow", a: [0, 0, -1.55], b: [0, 0, -0.68], color: C.blue, w: 2.6, alpha: aW });
          }

          if (S.showDh > 0.2) {
            ov.push({ k: "dim", a: [0.68, topY, 0.68], b: [0.68, 1.3, 0.68], off: [0.55, 0, 0], t: "Δh = −0,0464 mm", color: C.green, size: 12, alpha: S.showDh });
          }
          if (S.compare > 0.2) {
            ov.push({
              k: "text", p: [0, -1.78, 0],
              t: "Oyukta: −0,0464 mm  |  Serbest kalsaydı: −0,0625 mm",
              color: C.amber, size: 11, box: true, alpha: S.compare
            });
          }

          view.ov = ov;
        }
      };
    },
    whatif: {
      not: "Basma kuvveti F ve Poisson oranı ν arttıkça duvarların geri itme basıncı nasıl büyür?",
      p0: { F: 50, nu: 0.30 },
      sliders: [
        { k: "F", l: "Basma Yükü F (kN)", min: 20, max: 100, step: 5, u: "kN" },
        { k: "nu", l: "Poisson Oranı ν", min: 0.10, max: 0.48, step: 0.02, u: "" }
      ],
      solve: function (p) {
        var A = 400, h = 100, E = 200000;
        var sy = -(p.F * 1000) / A;
        var sx = (p.nu * sy) / (1 - p.nu);
        var ey = (sy - 2 * p.nu * sx) / E;
        var dh = h * ey;
        var dhFree = (sy * h) / E;
        return {
          metrics: [
            { l: "Düşey σ_y", v: fmt(sy, 1) + " MPa" },
            { l: "Duvar σ_x = σ_z", v: fmt(sx, 2) + " MPa" },
            { l: "Δh (oyukta)", v: fmt(dh, 4) + " mm" },
            { l: "Δh (serbest)", v: fmt(dhFree, 4) + " mm" }
          ],
          note: "ν → 0,5'e yaklaştıkça (sıkıştırılamaz malzeme) duvar basıncı σ_y'ye eşitlenir ve Δh → 0 olur!"
        };
      }
    }
  };

  /* ============================================================================
     SD4 · Hacim Değişimsiz 3D Gerilme Küpü (Hafta 7–8 s.37–38)
     ============================================================================ */
  window.PROBLEM_SCENES.SD4 = {
    cam: { yaw: -0.65, pitch: 0.36, dist: 7.2, t: [0, 0, 0] },
    steps: [
      {
        t: "1. Üç eksenli yükleme: σ_x = −σ, σ_y = +3σ, σ_z = −2σ",
        st: { deform: 0.25, showSum: 0, showProof: 0, ex: 1 },
        h: "Küp düşeyde +3σ ile uzarken, x (−σ) ve z (−2σ) eksenlerinden sıkıştırılıyor.",
        f: "σ_x = −σ,  σ_y = +3σ,  σ_z = −2σ",
        why: "Bir eksendeki uzama diğer iki eksendeki büzülmeyle yarışıyor."
      },
      {
        t: "2. 3B Hooke denklemlerini yaz: ε_x, ε_y, ε_z",
        st: { deform: 0.7, showSum: 0.5, showProof: 0, ex: 1 },
        h: "Üç eksenin her birinde kendi gerilmesi + diğer iki eksenin Poisson katkısı vardır.",
        f: "ε_x = −σ(1+ν)/E,  ε_y = +3σ(1+ν)/E,  ε_z = −2σ(1+ν)/E",
        why: "Dikkat: Katsayılar (−1, +3, −2) oranı hiç bozulmadan taşınır!"
      },
      {
        t: "3. Üçünü topla: ε_v = [(1 − 2ν)/E] · (σ_x + σ_y + σ_z)",
        st: { deform: 1, showSum: 1, showProof: 0.4, ex: 1 },
        h: "Hacimsel birim şekil değiştirme, üç dik birim uzamanın cebirsel toplamıdır.",
        f: "ε_v = ΔV / V = ε_x + ε_y + ε_z = [(1 − 2ν)/E] · (σ_x + σ_y + σ_z)",
        why: "Kenarları tek tek açmak yerine doğrudan bu ana bağıntıyı yazmak en hızlı yoldur."
      },
      {
        t: "4. Toplam gerilme = 0 → E ve ν ne olursa olsun ΔV = 0!",
        st: { deform: 1, showSum: 1, showProof: 1, ex: 1 },
        h: "Hayalet küp ile kıyasla: yükseklik artsa da yanlar daraldığı için hacim birebir korunur!",
        f: "−σ + 3σ − 2σ = 0   →   ε_v = 0   →   ΔV = 0",
        why: "TUZAK: E ve ν verilmedi diye soru eksik sanılmaz; sıfırla çarpılan katsayı elenir."
      }
    ],
    scene: function (view) {
      var cube = view.add(E3.box(1.65, 1.65, 1.65), { color: C.steel, pos: [0, 0, 0] });

      return {
        def: { deform: 1, showSum: 1, showProof: 1, ex: 1 },
        apply: function (S, time, view) {
          var ex = S.ex === undefined ? 1 : S.ex;
          var d = S.deform * ex * (0.45 + 0.55 * E3.loop(time, 1.5));
          // Exact zero-sum strain proportions: (-1, +3, -2)
          var sxScl = 1 - 0.14 * d;
          var syScl = 1 + 0.42 * d;
          var szScl = 1 - 0.28 * d;
          cube.scl = [sxScl, syScl, szScl];
          cube.glow = 0.08;

          var hx = 0.825 * sxScl, hy = 0.825 * syScl, hz = 0.825 * szScl;
          var ov = [];

          // Ghost undeformed cube wireframe
          makeWireBox(0, 0, 0, 1.65, 1.65, 1.65, C.ivory, 0.45, [4, 4]).forEach(function (w) { ov.push(w); });

          // +3sigma tall red tension along Y
          ov.push({ k: "arrow", a: [0, hy + 0.05, 0], b: [0, hy + 1.1, 0], color: C.red, w: 3.2, label: "σ_y = +3σ", lp: [0.55, hy + 0.88, 0], size: 12, box: true });
          ov.push({ k: "arrow", a: [0, -hy - 0.05, 0], b: [0, -hy - 0.9, 0], color: C.red, w: 3.2 });

          // -sigma blue compression along X
          ov.push({ k: "arrow", a: [hx + 0.8, 0, 0], b: [hx + 0.06, 0, 0], color: C.blue, w: 2.8, label: "σ_x = −σ", lp: [hx + 0.92, 0.3, 0], size: 12, box: true });
          ov.push({ k: "arrow", a: [-hx - 0.8, 0, 0], b: [-hx - 0.06, 0, 0], color: C.blue, w: 2.8 });

          // -2sigma blue compression along Z
          ov.push({ k: "arrow", a: [0, 0, hz + 0.95], b: [0, 0, hz + 0.06], color: C.blue, w: 3, label: "σ_z = −2σ", lp: [-0.45, -0.35, hz + 1.05], size: 12, box: true });
          ov.push({ k: "arrow", a: [0, 0, -hz - 0.95], b: [0, 0, -hz - 0.06], color: C.blue, w: 3 });

          if (S.showSum > 0.2) {
            ov.push({ k: "text", p: [0, -1.72, 0], t: "ε_v = [(1−2ν)/E] · (−σ + 3σ − 2σ)", color: C.amber, size: 12, box: true, alpha: S.showSum });
          }
          if (S.showProof > 0.2) {
            ov.push({ k: "text", p: [-1.45, 1.5, 0], t: "Toplam = 0  →  ΔV = 0!", color: C.green, size: 13, box: true, alpha: S.showProof });
          }

          view.ov = ov;
        }
      };
    }
  };

  /* ============================================================================
     SD5 · Alüminyum 3D Plakada Daire → Elips & Hacim (Hafta 7–8 s.39–40)
     ============================================================================ */
  window.PROBLEM_SCENES.SD5 = {
    cam: { yaw: -0.6, pitch: 0.48, dist: 7.4, t: [0, -0.1, 0] },
    steps: [
      {
        t: "1. Alüminyum plaka (E = 70 GPa, ν = 1/3) ve d = 200 mm daire",
        st: { morph: 0.15, showDiam: 1, showThick: 0, showVol: 0, ex: 1 },
        h: "Üst yüzeye d = 200 mm daire çizilmiş kare plaka x ve z yönünde çekiliyor.",
        f: "350 × 350 × 18 mm  |  σ_x = 85 MPa,  σ_z = 150 MPa,  σ_y = 0",
        why: "z yönündeki gerilme neredeyse iki katı olduğu için daire tek yönde daha fazla uzayacak."
      },
      {
        t: "2. Üç eksenli birim uzamalar: ε_x, ε_y, ε_z",
        st: { morph: 0.65, showDiam: 1, showThick: 0.3, showVol: 0, ex: 1 },
        h: "y yönünde yük yok (σ_y = 0) ama Poisson etkisi yüzünden ε_y negatiftir!",
        f: "ε_x = 5×10⁻⁴  |  ε_z = 1,738×10⁻³  |  ε_y = −1,119×10⁻³",
        why: "TUZAK: σ_y = 0 diye ε_y = 0 sanmak kalınlık ve hacim hesabını tamamen bozar."
      },
      {
        t: "3. (a) & (b) Daire elipse döner: ΔD_AB = +0,100, ΔD_CD = +0,3476 mm",
        st: { morph: 1, showDiam: 1, showThick: 0.4, showVol: 0, ex: 1 },
        h: "Yeşil elips kesikli referans daireden özellikle CD (z) yönünde dışarı taşar.",
        f: "(a) ΔD_AB = 200·ε_x = +0,100 mm   |   (b) ΔD_CD = 200·ε_z = +0,3476 mm",
        why: "Elipsin eksen oranları doğrudan ε_z / ε_x = 3,48 oranını yansıtır."
      },
      {
        t: "4. (c) Kalınlık incelir: Δt = −0,0201 mm",
        st: { morph: 1, showDiam: 1, showThick: 1, showVol: 0.2, ex: 1 },
        cam: { yaw: -0.72, pitch: 0.28, dist: 7.2, t: [0, -0.05, 0] },
        h: "İki eksenli çekme plaka kalınlığını 18 mm'den 17,9799 mm'ye düşürür.",
        f: "(c) Δt = 18 × (−1,119×10⁻³) = −0,0201 mm",
        why: "İki yöndeki çekmenin toplamı (85 + 150) kalınlığı aşağı çeker."
      },
      {
        t: "5. (d) Hacim artışı: ε_v = +1,119×10⁻³ → ΔV = +2467,5 mm³",
        st: { morph: 1, showDiam: 1, showThick: 1, showVol: 1, ex: 1 },
        h: "Kalınlık azalması yüzey genişlemesinin tam yarısını geri alır; net hacim yine artar.",
        f: "V_0 = 2 205 000 mm³  →  ΔV = V_0 · ε_v = +2467,5 mm³",
        why: "Sadece ε_x + ε_z alınırsa ΔV tam iki katı yanlış bulunurdu!"
      }
    ],
    scene: function (view) {
      var plate = view.add(E3.box(2.8, 0.38, 2.8), { color: C.alum, pos: [0, 0, 0] });

      return {
        def: { morph: 1, showDiam: 1, showThick: 1, showVol: 1, ex: 1 },
        apply: function (S, time, view) {
          var ex = S.ex === undefined ? 1 : S.ex;
          var m = S.morph * ex * (0.45 + 0.55 * E3.loop(time, 1.5));

          // Exaggerated proportional strains: ex:ey:ez = +0.500 : -1.119 : +1.738
          var sxScl = 1 + 0.08 * m;
          var syScl = 1 - 0.22 * m;
          var szScl = 1 + 0.28 * m;
          plate.scl = [sxScl, syScl, szScl];

          var hx = 1.4 * sxScl, hy = 0.19 * syScl, hz = 1.4 * szScl;
          var topY = hy + 0.025;
          var ov = [];

          // External biaxial tension arrows in X and Z
          ov.push({ k: "arrow", a: [hx + 0.05, 0, 0], b: [hx + 0.72, 0, 0], color: C.red, w: 2.8, label: "σ_x = 85", lp: [hx + 0.58, 0.34, 0], size: 12, box: true });
          ov.push({ k: "arrow", a: [-hx - 0.05, 0, 0], b: [-hx - 0.72, 0, 0], color: C.red, w: 2.8 });
          ov.push({ k: "arrow", a: [0, 0, hz + 0.05], b: [0, 0, hz + 0.92], color: C.blue, w: 3.1, label: "σ_z = 150", lp: [0.48, 0.32, hz + 0.78], size: 12, box: true });
          ov.push({ k: "arrow", a: [0, 0, -hz - 0.05], b: [0, 0, -hz - 0.92], color: C.blue, w: 3.1 });

          // Original dashed circle d = 200 mm on top surface
          var r0 = 0.85;
          ov.push({ k: "ring", c: [0, topY, 0], r: r0, u: [1, 0, 0], v: [0, 0, 1], color: C.ivory, w: 1.5, dash: [4, 4], alpha: 0.65 });

          // Morphed ellipse on top surface
          var rx = r0 * sxScl, rz = r0 * szScl;
          var ellPts = [];
          for (var i = 0; i <= 40; i++) {
            var a = (2 * Math.PI * i) / 40;
            ellPts.push([rx * Math.cos(a), topY + 0.005, rz * Math.sin(a)]);
          }
          ov.push({ k: "line", p: ellPts, color: C.green, w: 2.8 });

          if (S.showDiam > 0.2) {
            ov.push({ k: "line", p: [[-rx, topY + 0.008, 0], [rx, topY + 0.008, 0]], color: C.red, w: 1.8, dash: [4, 3] });
            ov.push({ k: "line", p: [[0, topY + 0.008, -rz], [0, topY + 0.008, rz]], color: C.blue, w: 1.8, dash: [4, 3] });
            ov.push({ k: "text", p: [rx + 0.22, topY + 0.14, 0], t: "ΔD_AB=+0,100", color: C.red, size: 11, box: true });
            ov.push({ k: "text", p: [0, topY + 0.18, rz + 0.18], t: "ΔD_CD=+0,3476", color: C.blue, size: 11, box: true });
          }

          if (S.showThick > 0.2) {
            ov.push({ k: "dim", a: [hx, -hy, hz], b: [hx, hy, hz], off: [0.35, 0, 0.2], t: "Δt = −0,0201 mm", color: C.amber, size: 11, alpha: S.showThick });
          }
          if (S.showVol > 0.2) {
            ov.push({ k: "text", p: [0, -1.25, 0], t: "ε_v = 1,119×10⁻³  →  ΔV = +2467,5 mm³", color: C.green, size: 12, box: true, alpha: S.showVol });
          }

          view.ov = ov;
        }
      };
    },
    whatif: {
      not: "İki eksenli çekme gerilmeleri ve plaka kalınlığı değiştiğinde dairenin elipsleşmesini ve ΔV'yi izle.",
      p0: { sx: 85, sz: 150, t: 18 },
      sliders: [
        { k: "sx", l: "σ_x (MPa)", min: 20, max: 180, step: 5, u: "MPa" },
        { k: "sz", l: "σ_z (MPa)", min: 20, max: 200, step: 5, u: "MPa" },
        { k: "t", l: "Kalınlık t (mm)", min: 10, max: 30, step: 1, u: "mm" }
      ],
      solve: function (p) {
        var E = 70000, nu = 1 / 3, d = 200;
        var ex = (p.sx - nu * p.sz) / E;
        var ez = (p.sz - nu * p.sx) / E;
        var ey = (-nu * (p.sx + p.sz)) / E;
        var ev = ex + ey + ez;
        var dAB = d * ex, dCD = d * ez, dt = p.t * ey;
        var V0 = 350 * 350 * p.t;
        var dV = V0 * ev;
        return {
          metrics: [
            { l: "ΔD_AB (x)", v: (dAB >= 0 ? "+" : "") + fmt(dAB, 4) + " mm" },
            { l: "ΔD_CD (z)", v: (dCD >= 0 ? "+" : "") + fmt(dCD, 4) + " mm" },
            { l: "Δt (kalınlık)", v: fmt(dt, 4) + " mm" },
            { l: "ΔV (hacim)", v: (dV >= 0 ? "+" : "") + fmt(dV, 1) + " mm³" }
          ],
          note: "ε_x = " + fmt(ex * 1e3, 3) + "×10⁻³, ε_z = " + fmt(ez * 1e3, 3) + "×10⁻³, ε_y = " + fmt(ey * 1e3, 3) + "×10⁻³."
        };
      }
    }
  };
})();

(function () {
  "use strict";

  window.PROBLEM_SCENES = window.PROBLEM_SCENES || {};

  var C = {
    steel: "#7d8c9b",
    darkSteel: "#3d546e",
    alu: "#b9c5d1",
    brass: "#d4a24c",
    plate: "#66a9d8",
    wall: "#2c3540",
    wood: "#8c795b",
    red: "#ff5c52",
    blue: "#6bc1f5",
    green: "#5fe09e",
    amber: "#f6be5c",
    white: "#eef2f6",
    mute: "#96a3b3",
    dim: "#6c7988"
  };

  function f1(n) { return Number(n).toFixed(1).replace(".", ","); }
  function f2(n) { return Number(n).toFixed(2).replace(".", ","); }
  function f3(n) { return Number(n).toFixed(3).replace(".", ","); }
  function f4(n) { return Number(n).toFixed(4).replace(".", ","); }
  function fmt(n, d) {
    d = d || 0;
    var s = Number(n).toFixed(d).split(".");
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return d ? s.join(",") : s[0];
  }

  function P3x(x, yc, r, t) {
    return [x, yc + r * Math.cos(t), r * Math.sin(t)];
  }
  function arcPtsX(x, yc, r, a0, a1, n) {
    n = n || 20;
    var out = [];
    for (var i = 0; i <= n; i++) {
      out.push(P3x(x, yc, r, a0 + (a1 - a0) * i / n));
    }
    return out;
  }
  function arcArrowX(O, x, yc, r, a0, a1, color, alpha, w, hs) {
    if (alpha <= 0.01) return;
    var pts = arcPtsX(x, yc, r, a0, a1, 22);
    var n = pts.length;
    O.push({ k: "line", p: pts.slice(0, n - 1), color: color, w: w || 2.6, alpha: alpha });
    O.push({ k: "arrow", a: pts[n - 3], b: pts[n - 1], color: color, w: w || 2.6, hs: hs || 11, alpha: alpha });
  }

  /* ========================================================================
     F1 · SON DERS PROB. 4 — 2B GENELLEŞTİRİLMİŞ HOOKE PLAKASI & AC KÖŞEGENİ
     ======================================================================== */
  window.PROBLEM_SCENES.F1 = {
    cam: { yaw: -0.62, pitch: 0.56, dist: 8.2, t: [0, 0, 0] },
    steps: [
      {
        t: "Şekle bak: 100 × 75 mm plaka ve iki eksenli yük",
        st: { lab: 1, dim: 1, xLoad: 1, zLoad: 1, poisson: 0, hlAB: 0, hlBC: 0, tri: 0, hlAC: 0, thin: 0 },
        cam: { yaw: -0.62, pitch: 0.56, dist: 8.2, t: [0, 0, 0] },
        h: "Havayla şişirilmiş yapıdan kesilen <b>100 mm × 75 mm</b>'lik dikdörtgen bölge iki eksenden birden çekiliyor: x yönünde <b>σ<sub>x</sub> = 120 MPa</b> (kırmızı), z yönünde <b>σ<sub>z</sub> = 160 MPa</b> (mavi). Kalınlık yönü serbest (<b>σ<sub>y</sub> = 0</b>).",
        f: "E = 87 GPa = 87 000 MPa &nbsp;|&nbsp; ν = 0,34 &nbsp;|&nbsp; AB = 100 mm, BC = 75 mm",
        why: "Tek cümle: Plakayı iki dik yönden birden çekiyoruz; kesikli gri çerçeve yüklenmeden önceki orijinal hâlini gösteriyor."
      },
      {
        t: "Poisson etkisi: z çekmesi x kenarını daraltmaya çalışır!",
        st: { lab: 1, dim: 0, xLoad: 1, zLoad: 1, poisson: 1, hlAB: 0, hlBC: 0, tri: 0, hlAC: 0, thin: 0 },
        cam: { yaw: -0.45, pitch: 0.72, dist: 7.8, t: [0, 0, 0] },
        h: "Lastik bir bandı z yönünde çektiğinde eni daralır! Aynı şekilde büyük olan <b>σ<sub>z</sub> = 160 MPa</b> çekmesi, x kenarını Poisson oranıyla (<b>−ν·σ<sub>z</sub>/E</b>) içe doğru kısaltmaya çalışır.",
        f: "ε<sub>x</sub> = (σ<sub>x</sub> − ν·σ<sub>z</sub>) / E &nbsp;&nbsp;|&nbsp;&nbsp; ε<sub>z</sub> = (σ<sub>z</sub> − ν·σ<sub>x</sub>) / E",
        why: "Sınavda en sık yapılan hata sadece σ_x / E yazmaktır. İki eksenli gerilmede diğer yöndeki çekme mutlaka −ν·σ_diğer/E olarak çıkarılır!"
      },
      {
        t: "ε_x hesabı ve (a) AB kenarının uzaması",
        st: { lab: 1, dim: 0, xLoad: 1, zLoad: 1, poisson: 0.35, hlAB: 1, hlBC: 0, tri: 0, hlAC: 0, thin: 0 },
        cam: { yaw: -0.35, pitch: 0.68, dist: 7.4, t: [0, 0, 0.2] },
        h: "<b>σ<sub>x</sub> = 120 MPa</b>'nın uzatma etkisi, <b>σ<sub>z</sub> = 160 MPa</b>'nın Poisson daraltmasından büyük kaldığı için x yönü net olarak uzar. Yeşil vurgulanan <b>AB</b> kenarı 100 mm'den biraz büyür.",
        f: "ε<sub>x</sub> = [120 − 0,34·(160)] / 87 000 = 65,6 / 87 000 = 754,02 × 10<sup>−6</sup><br><b>(a) δ<sub>AB</sub> = 100 × 754,02 × 10<sup>−6</sup> = +0,0754 mm</b>",
        why: "Eğer σ_z çok daha büyük olsaydı (örneğin 400 MPa), σ_x çekmesine rağmen AB kenarı kısalabilirdi (ε_x < 0)."
      },
      {
        t: "ε_z hesabı ve (b) BC kenarının uzaması",
        st: { lab: 1, dim: 0, xLoad: 1, zLoad: 1, poisson: 0, hlAB: 0.4, hlBC: 1, tri: 0, hlAC: 0, thin: 0 },
        cam: { yaw: -0.78, pitch: 0.64, dist: 7.4, t: [0.3, 0, 0] },
        h: "<b>σ<sub>z</sub> = 160 MPa</b> daha güçlü olduğu için z yönündeki net birim şekil değiştirme x'e göre neredeyse iki kat büyüktür. Sağdaki <b>BC</b> kenarı (75 mm) belirgin şekilde uzar.",
        f: "ε<sub>z</sub> = [160 − 0,34·(120)] / 87 000 = 119,2 / 87 000 = 1,3701 × 10<sup>−3</sup><br><b>(b) δ<sub>BC</sub> = 75 × 1,3701 × 10<sup>−3</sup> = +0,1028 mm</b>",
        why: "Kenar değişimi her zaman δ = ε × ilk boy bağıntısından gelir. Birimsiz ε ile mm çarpılınca sonuç doğrudan mm olur."
      },
      {
        t: "(c) AC köşegeni: 3-4-5 dik üçgeni (Pisagor)",
        st: { lab: 1, dim: 0, xLoad: 1, zLoad: 1, poisson: 0, hlAB: 0.5, hlBC: 0.5, tri: 1, hlAC: 1, thin: 0 },
        cam: { yaw: -0.08, pitch: 1.24, dist: 6.6, t: [0.1, 0, 0] },
        h: "Üstten bak: <b>ABC</b> bir 3-4-5 dik üçgenidir (100 = 4×25, 75 = 3×25 → <b>AC<sub>0</sub> = 125 mm</b>). Kayma gerilmesi olmadığı için B açısı 90° kalır; yeni kenarlarla Pisagor yapıp farkı alırız!",
        f: "AC<sub>0</sub> = √(100² + 75²) = 125,0000 mm<br>AC<sub>1</sub> = √(100,0754² + 75,1028²) = 125,1220 mm<br><b>(c) δ<sub>AC</sub> = 125,1220 − 125 = +0,1220 mm</b>",
        why: "Büyük tuzak: √(δ_AB² + δ_BC²) = 0,1275 mm bulmak YANLIŞTIR! Çünkü δ_AB ve δ_BC köşegen boyunca aynı doğrultuda değil; yeni uzunluk AC₁ ile ilk uzunluk AC₀'ın farkı alınmalıdır."
      },
      {
        t: "Özet: Plaka uzarken kalınlıktan incelir (ε_y < 0)",
        st: { lab: 1, dim: 0, xLoad: 1, zLoad: 1, poisson: 0, hlAB: 0.4, hlBC: 0.4, tri: 1, hlAC: 1, thin: 1 },
        cam: { yaw: -0.78, pitch: 0.34, dist: 7.4, t: [0, 0, 0] },
        h: "Düzlem gerilmede (σ<sub>y</sub> = 0) malzeme iki yönden çekildiği için kalınlık (y) yönünde gerilme sıfır olsa bile <b>kalınlıktan incelir</b>. Kenar görünümünde plakanın kesikli çerçeveden daha ince kaldığını görüyorsun.",
        f: "ε<sub>y</sub> = −ν·(σ<sub>x</sub> + σ<sub>z</sub>) / E = −0,34·(280)/87 000 = <b>−1,0943 × 10<sup>−3</sup></b><br>δ<sub>AB</sub> = +0,0754 mm | δ<sub>BC</sub> = +0,1028 mm | δ<sub>AC</sub> = +0,1220 mm",
        why: "Hacim korunmaya çalışır: iki eksende uzayan plaka üçüncü eksende büzülmek zorundadır. Sadece ν = 0,5 iken hacim değişimi sıfır olur."
      }
    ],
    scene: function (view) {
      var W0 = 4.0, H0 = 0.32, D0 = 3.0;
      var plate = view.add(E3.box(W0, H0, D0), { color: C.plate, alpha: 0.94 });
      var def = {
        lab: 0, dim: 0, xLoad: 0, zLoad: 0, poisson: 0,
        hlAB: 0, hlBC: 0, tri: 0, hlAC: 0, thin: 0
      };
      return {
        def: def,
        apply: function (S, time, v) {
          var O = v.ov;
          var ex = S.ex || 0;
          var examp = 0.16 + 0.42 * ex;

          var exNet = (120 * S.xLoad - 0.34 * 160 * S.zLoad) / 160;
          var ezNet = (160 * S.zLoad - 0.34 * 120 * S.xLoad) / 160;
          var eyNet = -0.34 * (120 * S.xLoad + 160 * S.zLoad) / 160;

          var pulse = S.poisson > 0.05 ? 0.12 * S.poisson * Math.sin(time * 2.6) : 0;
          var sx = 1 + examp * 0.42 * exNet - Math.max(0, pulse) * 0.35;
          var sz = 1 + examp * 0.42 * ezNet + Math.max(0, pulse) * 0.45;
          var sy = Math.max(0.42, 1 + examp * 0.58 * eyNet);

          plate.scl = [sx, sy, sz];
          plate.color = E3.mixHex(C.plate, "#88c6ee", 0.25 * (S.xLoad + S.zLoad) * 0.5);

          var hx0 = W0 / 2, hy0 = H0 / 2, hz0 = D0 / 2;
          var hx = hx0 * sx, hy = hy0 * sy, hz = hz0 * sz;

          // Kesikli orijinal çerçeve (üst yüzey düzleminde referans)
          var ghost = [
            [-hx0, hy0 + 0.004, hz0],
            [hx0, hy0 + 0.004, hz0],
            [hx0, hy0 + 0.004, -hz0],
            [-hx0, hy0 + 0.004, -hz0]
          ];
          O.push({ k: "line", p: ghost, close: true, color: C.dim, w: 1.5, dash: [6, 4], alpha: 0.78 });

          var A = [-hx, hy + 0.01, hz];
          var B = [hx, hy + 0.01, hz];
          var Cp = [hx, hy + 0.01, -hz];
          var D = [-hx, hy + 0.01, -hz];

          if (S.tri > 0.01) {
            O.push({
              k: "line", p: [A, B, Cp], close: true,
              color: C.green, w: 1.8, fill: "rgba(95,224,158," + (0.18 * S.tri) + ")", alpha: S.tri
            });
            // B köşesinde dik açı işareti
            var sq = 0.26;
            O.push({
              k: "line",
              p: [[hx - sq, hy + 0.015, hz], [hx - sq, hy + 0.015, hz - sq], [hx, hy + 0.015, hz - sq]],
              color: C.green, w: 1.8, alpha: S.tri
            });
            O.push({ k: "text", t: "90°", p: [hx - 0.36, hy + 0.06, hz - 0.34], color: C.green, size: 12, alpha: S.tri });
          }

          if (S.hlAB > 0.01) {
            O.push({ k: "line", p: [A, B], color: C.green, w: 4.2, alpha: S.hlAB });
            O.push({ k: "text", t: "δ_AB = +0,0754 mm", p: [0, hy + 0.22, hz + 0.26], color: C.green, size: 13, box: 1, alpha: S.hlAB });
          }
          if (S.hlBC > 0.01) {
            O.push({ k: "line", p: [B, Cp], color: C.amber, w: 4.2, alpha: S.hlBC });
            O.push({ k: "text", t: "δ_BC = +0,1028 mm", p: [hx + 0.72, hy + 0.22, 0], color: C.amber, size: 13, box: 1, alpha: S.hlBC });
          }
          if (S.hlAC > 0.01) {
            O.push({ k: "line", p: [A, Cp], color: C.green, w: 4.0, alpha: S.hlAC });
            O.push({ k: "text", t: "AC₀ = 125 mm → AC₁ = 125,1220 mm\nδ_AC = +0,1220 mm", p: [-0.25, hy + 0.26, -0.15], color: C.green, size: 13, box: 1, alpha: S.hlAC });
          }

          if (S.lab > 0.01) {
            O.push({ k: "text", t: "A", p: [-hx - 0.2, hy + 0.1, hz + 0.18], size: 15, color: C.white, alpha: S.lab });
            O.push({ k: "text", t: "B", p: [hx + 0.2, hy + 0.1, hz + 0.18], size: 15, color: C.white, alpha: S.lab });
            O.push({ k: "text", t: "C", p: [hx + 0.2, hy + 0.1, -hz - 0.18], size: 15, color: C.white, alpha: S.lab });
            O.push({ k: "text", t: "D", p: [-hx - 0.2, hy + 0.1, -hz - 0.18], size: 15, color: C.white, alpha: S.lab });
          }

          if (S.dim > 0.01) {
            O.push({ k: "dim", a: [-hx0, -hy, hz0], b: [hx0, -hy, hz0], off: [0, 0, 0.55], t: "AB = 100 mm", alpha: S.dim });
            O.push({ k: "dim", a: [hx0, -hy, -hz0], b: [hx0, -hy, hz0], off: [0.55, 0, 0], t: "BC = 75 mm", alpha: S.dim });
          }

          // x yönü çekme okları (σx = 120 MPa)
          if (S.xLoad > 0.01) {
            var zs = [-0.95, 0, 0.95];
            for (var i = 0; i < zs.length; i++) {
              O.push({ k: "arrow", a: [hx + 0.08, 0, zs[i] * sz], b: [hx + 0.95, 0, zs[i] * sz], color: C.red, w: 2.4, alpha: S.xLoad });
              O.push({ k: "arrow", a: [-hx - 0.08, 0, zs[i] * sz], b: [-hx - 0.95, 0, zs[i] * sz], color: C.red, w: 2.4, alpha: S.xLoad });
            }
            O.push({ k: "text", t: "σ_x = 120 MPa", p: [hx + 1.15, 0.25, 0], color: C.red, size: 13, box: 1, alpha: S.xLoad });
            O.push({ k: "text", t: "σ_x = 120 MPa", p: [-hx - 1.15, 0.25, 0], color: C.red, size: 13, box: 1, alpha: S.xLoad });
          }

          // z yönü çekme okları (σz = 160 MPa)
          if (S.zLoad > 0.01) {
            var xs = [-1.25, 0, 1.25];
            for (var j = 0; j < xs.length; j++) {
              O.push({ k: "arrow", a: [xs[j] * sx, 0, hz + 0.08], b: [xs[j] * sx, 0, hz + 1.05], color: C.blue, w: 2.6, alpha: S.zLoad });
              O.push({ k: "arrow", a: [xs[j] * sx, 0, -hz - 0.08], b: [xs[j] * sx, 0, -hz - 1.05], color: C.blue, w: 2.6, alpha: S.zLoad });
            }
            O.push({ k: "text", t: "σ_z = 160 MPa", p: [0, 0.26, hz + 1.25], color: C.blue, size: 13, box: 1, alpha: S.zLoad });
            O.push({ k: "text", t: "σ_z = 160 MPa", p: [0, 0.26, -hz - 1.25], color: C.blue, size: 13, box: 1, alpha: S.zLoad });
          }

          // Poisson daralma okları
          if (S.poisson > 0.01) {
            var pLen = 0.52 + 0.14 * Math.sin(time * 3.0);
            O.push({ k: "arrow", a: [hx + 0.65, hy + 0.18, -0.45], b: [hx + 0.65 - pLen, hy + 0.18, -0.45], color: C.amber, w: 2.5, alpha: S.poisson });
            O.push({ k: "arrow", a: [-hx - 0.65, hy + 0.18, -0.45], b: [-hx - 0.65 + pLen, hy + 0.18, -0.45], color: C.amber, w: 2.5, alpha: S.poisson });
            O.push({ k: "text", t: "−ν·σ_z/E (Poisson sıkması)", p: [0, hy + 0.48, -0.6], color: C.amber, size: 13, box: 1, alpha: S.poisson });
          }

          // Kalınlık incelmesi (εy < 0)
          if (S.thin > 0.01) {
            O.push({ k: "arrow", a: [-hx - 0.35, hy + 0.55, hz + 0.1], b: [-hx - 0.35, hy + 0.05, hz + 0.1], color: C.amber, w: 2.3, alpha: S.thin });
            O.push({ k: "arrow", a: [-hx - 0.35, -hy - 0.55, hz + 0.1], b: [-hx - 0.35, -hy - 0.05, hz + 0.1], color: C.amber, w: 2.3, alpha: S.thin });
            O.push({ k: "text", t: "σ_y = 0 ama\nε_y = −1,094×10⁻³ < 0\n(kalınlık incelir)", p: [-hx - 1.05, 0.55, hz + 0.35], color: C.amber, size: 12, box: 1, alpha: S.thin });
          }
        }
      };
    },
    whatif: {
      not: "Gerilmeleri veya Poisson oranını değiştir: σ_z arttıkça z uzar ama x kenarı Poisson sıkması yüzünden kısalmaya başlar!",
      p0: { sx: 120, sz: 160, nu: 0.34, E: 87 },
      sliders: [
        { k: "sx", ad: "σ_x", min: 40, max: 200, step: 10, u: "MPa" },
        { k: "sz", ad: "σ_z", min: 40, max: 200, step: 10, u: "MPa" },
        { k: "nu", ad: "Poisson ν", min: 0.15, max: 0.45, step: 0.01, u: "" },
        { k: "E", ad: "Elastisite E", min: 50, max: 210, step: 5, u: "GPa" }
      ],
      solve: function (p) {
        var Em = p.E * 1000;
        var ex = (p.sx - p.nu * p.sz) / Em;
        var ez = (p.sz - p.nu * p.sx) / Em;
        var ey = -p.nu * (p.sx + p.sz) / Em;
        var dAB = 100 * ex;
        var dBC = 75 * ez;
        var AC0 = 125;
        var AC1 = Math.hypot(100 + dAB, 75 + dBC);
        var dAC = AC1 - AC0;
        var sgn = function (v) { return (v >= 0 ? "+" : "") + f4(v) + " mm"; };
        return {
          metrics: [
            { ad: "δ_AB (x)", val: sgn(dAB), accent: false },
            { ad: "δ_BC (z)", val: sgn(dBC), accent: false },
            { ad: "δ_AC (köşegen)", val: sgn(dAC), accent: true },
            { ad: "ε_y (kalınlık)", val: f3(ey * 1000) + " ×10⁻³", accent: false }
          ],
          note: dAB < 0
            ? "Dikkat: σ_z'nin Poisson daraltması σ_x çekmesini yendiği için AB kenarı çekme altında bile kısaldı (δ_AB < 0)!"
            : "İki kenar da uzuyor; köşegen uzaması δ_AC ≈ (100·δ_AB + 75·δ_BC)/125 projeksiyonuyla birebir uyumludur."
        };
      }
    }
  };

  /* ========================================================================
     F2 · SON DERS PROB. 7 — SERİ BURULMA: DOLU ALÜMİNYUM + BOŞLUKLU PİRİNÇ
     ======================================================================== */
  window.PROBLEM_SCENES.F2 = {
    cam: { yaw: -0.68, pitch: 0.36, dist: 8.6, t: [0.1, 0.1, 0] },
    steps: [
      {
        t: "İki parça seri bağlı: T ikisinden de AYNEN geçer!",
        st: { lab: 1, dim: 1, tqA: 1, demo: 0, lines: 0, sec: 0, hlBC: 0, cutAB: 0, hlAB: 0, boreDim: 0 },
        cam: { yaw: -0.68, pitch: 0.36, dist: 8.6, t: [0.1, 0.1, 0] },
        h: "A ucundan uygulanan tork <b>T</b> önce pirinç <b>AB</b> şaftından, ardından alüminyum <b>BC</b> şaftından geçip ankastre duvar <b>C</b>'ye ulaşır. Seri bağlantıda iki şaftın da taşıdığı iç tork aynıdır: <b>T<sub>AB</sub> = T<sub>BC</sub> = T</b>.",
        f: "BC: Dolu Alüminyum (d = 30 mm, τ<sub>em</sub> = 25 MPa)<br>AB: Boşluklu Pirinç (D = 25 mm, τ<sub>em</sub> = 50 MPa)",
        why: "Tek hat üzerinde ne kadar şaft arka arkaya bağlanırsa bağlansın, aradan ekstra tork girmiyorsa kesit nereden atılırsa atılsın iç tork değişmez."
      },
      {
        t: "Burulma fiziği: düz çizgi helis olur, kesitte τ(r) doğrusal artar",
        st: { lab: 1, dim: 0, tqA: 1, demo: 1, lines: 1, sec: 1, hlBC: 0, cutAB: 0, hlAB: 0, boreDim: 0 },
        cam: { yaw: -0.92, pitch: 0.28, dist: 7.5, t: [0.1, -0.05, 0.45] },
        h: "C duvarı sabitken A döndürülürse yüzeydeki başlangıç çizgisi (kesikli) <b>helis</b> şeklinde kıvrılır. Büyütülmüş kesitte kayma gerilmesi merkezde <b>τ = 0</b>, dış yüzeyde en büyük <b>τ<sub>max</sub> = T·c / J</b> olur.",
        f: "τ(ρ) = T·ρ / J &nbsp;&nbsp;→&nbsp;&nbsp; τ<sub>max</sub> = T·c / J",
        why: "Merkez çevresi yük taşımadığı için ortayı oymak (boşluklu şaft yapmak) dayanımı az etkiler ama ağırlığı ciddi düşürür."
      },
      {
        t: "Alüminyum BC (d = 30 mm) dayanım sınırı → T_max",
        st: { lab: 1, dim: 0, tqA: 1, demo: 0.3, lines: 1, sec: 0, hlBC: 1, cutAB: 0, hlAB: 0, boreDim: 0 },
        cam: { yaw: -0.58, pitch: 0.36, dist: 7.6, t: [1.1, 0.1, 0] },
        h: "Ölçüleri tamamen belli olan şaft <b>BC</b>'dir (c<sub>BC</sub> = 15 mm). Alüminyumun sınırı τ<sub>em</sub> = 25 MPa olduğuna göre, BC'nin kırılmadan taşıyabileceği tork üst sınırı hemen bulunur.",
        f: "J<sub>BC</sub> = π·30⁴ / 32 = 79 521,6 mm⁴<br><b>(b) T<sub>max</sub> = 25 × 79 521,6 / 15 = 132 536 N·mm = 132,54 N·m</b>",
        why: "Önce ölçüleri tam bilinen parçadan T_max'ı bulmak şart; çünkü bu tork seri bağlı AB şaftına da aynen girecek."
      },
      {
        t: "Pirinç AB (D = 25 mm) içi neden boşaltılır?",
        st: { lab: 1, dim: 0, tqA: 1, demo: 0, lines: 0, sec: 0, hlBC: 0, cutAB: 1, hlAB: 1, boreDim: 0 },
        cam: { yaw: -0.82, pitch: 0.42, dist: 6.5, t: [-1.1, 0.1, 0.1] },
        h: "Kesit açıldı, içine bak! Pirinç çok daha dayanıklıdır (<b>50 MPa</b>), bu yüzden aynı <b>132,54 N·m</b> torku daha ince (D = 25 mm) ve <b>içi boş</b> bir boru olarak taşıyabilir. Ama delik fazla büyürse et incelir ve kırılır!",
        f: "Dış yarıçap c<sub>AB</sub> = 25 / 2 = 12,5 mm &nbsp;|&nbsp; τ<sub>Pr</sub> = 50 MPa",
        why: "İki çubukta da emniyet katsayısının aynı olması demek, T = 132,54 N·m uygulandığında ikisinin de aynı anda kendi emniyet gerilmesine ulaşması demektir."
      },
      {
        t: "İç çap hesabı: d_i = 15,18 mm",
        st: { lab: 1, dim: 0, tqA: 1, demo: 0, lines: 0, sec: 0, hlBC: 0, cutAB: 1, hlAB: 1, boreDim: 1 },
        cam: { yaw: -1.02, pitch: 0.34, dist: 5.8, t: [-1.25, 0.08, 0.15] },
        h: "Pirinç AB'nin dış yüzeyinde tam 50 MPa oluşması için gereken polar atalet momenti <b>J<sub>AB</sub> = 33 134 mm⁴</b>'tür. Halka kesit formülünden iç çap <b>d<sub>i</sub></b> çözülür.",
        f: "J<sub>AB</sub> = 132 536 × 12,5 / 50 = 33 134,0 mm⁴<br>π·(25⁴ − d<sub>i</sub>⁴) / 32 = 33 134 → d<sub>i</sub>⁴ = 390 625 − 337 500 = 53 125<br><b>(a) d<sub>i,max</sub> = 15,18 mm</b>",
        why: "Çok yapılan hata: (D − d_i)⁴ yazmak! Halka kesitte D⁴ − d_i⁴ ayrı ayrı 4. kuvvet alınıp çıkarılır; ayrıca c her zaman dış yarıçaptır (12,5 mm)."
      },
      {
        t: "Özet: d_i = 15,18 mm iken ikisi aynı anda sınıra ulaşır",
        st: { lab: 1, dim: 0, tqA: 1, demo: 0.4, lines: 1, sec: 0, hlBC: 0.5, cutAB: 1, hlAB: 0.5, boreDim: 1 },
        cam: { yaw: -0.72, pitch: 0.38, dist: 8.2, t: [0.05, 0.1, 0] },
        h: "Delik çapı <b>15,18 mm</b>'den büyük açılırsa pirinç AB et kalınlığını kaybedip 132,54 N·m'ye dayanamadan önce akmaya başlar. Tam 15,18 mm iken iki şaft dengeli tasarıma ulaşır.",
        f: "(a) d<sub>i,max</sub> = 15,18 mm &nbsp;|&nbsp; (b) T<sub>max</sub> = 132,54 N·m",
        why: "Boşluklu şaft sadece ağırlık değil, aynı zamanda iç çap toleransıyla iki farklı malzemeyi tam eş emniyet katsayısına getirme esnekliği sağlar."
      }
    ],
    scene: function (view) {
      var rBC = 0.60, rAB = 0.50, rIn = 0.304;
      var L_BC = 2.6, L_AB = 2.5;
      // Duvar C (x = +2.85)
      view.add(E3.box(0.42, 2.35, 2.35), { color: C.wall, pos: [2.85, 0, 0] });
      // Dolu Alüminyum BC (x = +0.05 .. +2.65)
      var shaftBC = view.add(E3.cyl(rBC, L_BC, 32, "x"), { color: C.alu, pos: [1.35, 0, 0] });
      // Ara bağlantı flanşı (B noktası, x = +0.05)
      view.add(E3.cyl(0.64, 0.14, 32, "x"), { color: C.steel, pos: [0.05, 0, 0] });
      // Boşluklu Pirinç AB: tam ve kesit açılmış versiyon
      var tubeFull = view.add(E3.tube(rAB, rIn, L_AB, 32, "x"), { color: C.brass, pos: [-1.25, 0, 0] });
      var tubeCut = view.add(E3.tube(rAB, rIn, L_AB, 32, "x", 1.05 * Math.PI, 1.45 * Math.PI), {
        color: C.brass, pos: [-1.25, 0, 0], alpha: 0
      });
      // İç delik koyu gölge referansı
      var boreGhost = view.add(E3.cyl(rIn * 0.96, L_AB * 0.98, 24, "x"), {
        color: "#1b2129", pos: [-1.25, 0, 0], alpha: 0
      });
      // Büyütülmüş kesit diski (önde z = +1.7)
      var SZ = 1.65;
      var secDisk = view.add(E3.cyl(0.62, 0.04, 36, "x"), {
        color: C.alu, pos: [0.25, 0, SZ], alpha: 0, two: true
      });

      var def = {
        lab: 0, dim: 0, tqA: 0, demo: 0, lines: 0, sec: 0,
        hlBC: 0, cutAB: 0, hlAB: 0, boreDim: 0
      };
      return {
        def: def,
        apply: function (S, time, v) {
          var O = v.ov;
          var ex = S.ex || 0;
          var dm = S.demo * E3.loop(time, 1.05);
          var twScale = (0.12 + 0.38 * ex) * (0.35 + 0.65 * dm);

          shaftBC.color = E3.mixHex(C.alu, "#dce9f5", S.hlBC * 0.6);
          shaftBC.glow = S.hlBC * 0.25;

          tubeFull.alpha = Math.max(0, 1 - S.cutAB);
          tubeCut.alpha = S.cutAB;
          boreGhost.alpha = S.cutAB * 0.55;
          tubeFull.color = E3.mixHex(C.brass, "#f7ca74", S.hlAB * 0.5);
          tubeCut.color = E3.mixHex(C.brass, "#f7ca74", S.hlAB * 0.5);
          tubeCut.glow = S.hlAB * 0.22;

          secDisk.alpha = S.sec * 0.62;

          // Duvar taraması
          O.push({ k: "hatch", a: [2.64, -1.05, 1.18], b: [2.64, 1.05, 1.18], n: [0.2, -0.18, 0], color: C.mute, alpha: 0.75 });

          // Helisel burulma çizgileri
          if (S.lines > 0.01) {
            var phiB = twScale * 0.55;
            var phiA = phiB + twScale * 0.95;
            var t0 = 0.88 * Math.PI;
            var P_BC = [], R_BC = [], P_AB = [], R_AB = [];
            for (var i = 0; i <= 24; i++) {
              var u = i / 24;
              var xbc = 2.64 - u * 2.54;
              P_BC.push(P3x(xbc, 0, rBC + 0.014, t0 + phiB * u));
              R_BC.push(P3x(xbc, 0, rBC + 0.014, t0));
              var xab = 0.0 - u * 2.5;
              P_AB.push(P3x(xab, 0, rAB + 0.014, t0 + phiB + (phiA - phiB) * u));
              R_AB.push(P3x(xab, 0, rAB + 0.014, t0));
            }
            O.push({ k: "line", p: R_BC, color: C.dim, w: 1.4, dash: [5, 4], alpha: S.lines * 0.85 });
            O.push({ k: "line", p: P_BC, color: C.red, w: 2.8, alpha: S.lines });
            if (S.cutAB < 0.5) {
              O.push({ k: "line", p: R_AB, color: C.dim, w: 1.4, dash: [5, 4], alpha: S.lines * (1 - S.cutAB * 2) * 0.85 });
              O.push({ k: "line", p: P_AB, color: C.red, w: 2.8, alpha: S.lines * (1 - S.cutAB * 2) });
            }
          }

          // A ucundaki T torku oku
          if (S.tqA > 0.01) {
            arcArrowX(O, -2.56, 0, rAB + 0.24, -0.4, 2.5, C.red, S.tqA, 3.0, 12);
            O.push({ k: "text", t: "T = 132,54 N·m", p: [-2.65, 0.92, 0.2], color: C.red, size: 14, box: 1, alpha: S.tqA });
          }

          // Büyütülmüş kesitte doğrusal τ(r) dağılımı
          if (S.sec > 0.01) {
            var sx = 0.25, Rr = 0.58;
            O.push({ k: "line", p: [[1.35, 0, rBC], [0.25, 0, SZ - Rr]], color: C.mute, w: 1.2, dash: [4, 4], alpha: S.sec });
            O.push({ k: "ring", c: [sx, 0, SZ], r: Rr, u: [0, 1, 0], v: [0, 0, 1], color: C.white, w: 1.6, alpha: S.sec });
            for (var k = 0; k < 8; k++) {
              var ang = k * Math.PI / 4;
              var pairs = [[Rr, 0.28, C.red], [Rr * 0.5, 0.14, C.blue]];
              for (var q = 0; q < pairs.length; q++) {
                var rr = pairs[q][0], ll = pairs[q][1], col = pairs[q][2];
                var pt = P3x(sx, 0, rr, ang);
                var tg = [0, -Math.sin(ang), Math.cos(ang)];
                O.push({
                  k: "arrow",
                  a: [pt[0], pt[1] - tg[1] * ll / 2, pt[2] + SZ - tg[2] * ll / 2],
                  b: [pt[0], pt[1] + tg[1] * ll / 2, pt[2] + SZ + tg[2] * ll / 2],
                  color: col, w: rr === Rr ? 2.2 : 1.6, hs: 7, alpha: S.sec
                });
              }
            }
            O.push({ k: "text", t: "Merkezde τ = 0\nYüzeyde τ_max = Tc/J", p: [sx, -Rr - 0.36, SZ], color: C.white, size: 12, box: 1, alpha: S.sec });
          }

          // Etiketler ve ölçüler
          if (S.lab > 0.01) {
            O.push({ k: "text", t: "A", p: [-2.52, -0.78, 0.15], size: 15, color: C.white, alpha: S.lab });
            O.push({ k: "text", t: "B", p: [0.05, -0.88, 0.15], size: 15, color: C.white, alpha: S.lab });
            O.push({ k: "text", t: "C (Ankastre)", p: [2.62, -1.22, 0.15], size: 13, color: C.mute, alpha: S.lab });
          }
          if (S.dim > 0.01) {
            O.push({ k: "text", t: "Pirinç AB (Boşluklu)\nD = 25 mm | τ_em = 50 MPa", p: [-1.25, 1.02, 0], color: C.amber, size: 12, box: 1, alpha: S.dim });
            O.push({ k: "text", t: "Alüminyum BC (Dolu)\nd = 30 mm | τ_em = 25 MPa", p: [1.35, 1.12, 0], color: C.blue, size: 12, box: 1, alpha: S.dim });
          }
          if (S.hlBC > 0.01) {
            O.push({ k: "text", t: "J_BC = 79 521,6 mm⁴\nT_max = 132,54 N·m", p: [1.35, 1.05, 0.15], color: C.blue, size: 13, box: 1, alpha: S.hlBC });
          }
          if (S.boreDim > 0.01) {
            O.push({ k: "dim", a: [-2.48, -rIn, 0], b: [-2.48, rIn, 0], off: [-0.36, 0, 0.15], t: "d_i = 15,18 mm", color: C.green, alpha: S.boreDim });
            O.push({ k: "text", t: "D = 25 mm | d_i = 15,18 mm\nJ_AB = 33 134 mm⁴", p: [-1.25, 0.96, 0.1], color: C.green, size: 13, box: 1, alpha: S.boreDim });
          }
        }
      };
    },
    whatif: {
      not: "Alüminyum BC çapını veya pirincin dış çapını değiştir: T_max değiştikçe pirinçte gereken iç çap d_i nasıl değişiyor izle!",
      p0: { dBC: 30, tauAl: 25, DAB: 25, tauPr: 50 },
      sliders: [
        { k: "dBC", ad: "Alüminyum d_BC", min: 20, max: 45, step: 1, u: "mm" },
        { k: "tauAl", ad: "Alüminyum τ_em", min: 15, max: 45, step: 1, u: "MPa" },
        { k: "DAB", ad: "Pirinç D_AB", min: 20, max: 40, step: 1, u: "mm" },
        { k: "tauPr", ad: "Pirinç τ_em", min: 35, max: 80, step: 5, u: "MPa" }
      ],
      solve: function (p) {
        var JBC = Math.PI * Math.pow(p.dBC, 4) / 32;
        var Tmax = p.tauAl * JBC / (p.dBC / 2); // N·mm
        var JAB = Tmax * (p.DAB / 2) / p.tauPr;
        var di4 = Math.pow(p.DAB, 4) - JAB * 32 / Math.PI;
        var possible = di4 >= 0;
        var di = possible ? Math.pow(di4, 0.25) : 0;
        return {
          metrics: [
            { ad: "T_max", val: f2(Tmax / 1000) + " N·m", accent: false },
            { ad: "Gereken J_AB", val: fmt(JAB, 0) + " mm⁴", accent: false },
            { ad: "En büyük d_i", val: possible ? f2(di) + " mm" : "İmkânsız!", accent: true }
          ],
          note: possible
            ? "Pirinç AB'nin duvar kalınlığı t = " + f2((p.DAB - di) / 2) + " mm olur; iki şaft da tam sınırda aynı emniyetle çalışır."
            : "Uyarı: T_max o kadar büyük ki D_AB = " + p.DAB + " mm pirinç şaft içi DOLU olsa bile " + p.tauPr + " MPa'yı aşar!"
        };
      }
    }
  };

  /* ========================================================================
     F3 · SON DERS PROB. 8 — HİPERSTATİK KOMPOZİT ŞAFT (ÇELİK + ALÜMİNYUM)
     ======================================================================== */
  window.PROBLEM_SCENES.F3 = {
    cam: { yaw: -0.74, pitch: 0.40, dist: 8.6, t: [0.05, 0.05, 0] },
    steps: [
      {
        t: "İç içe iki malzeme: Çelik çekirdek + Alüminyum ceket",
        st: { lab: 1, dim: 1, tq: 1, lines: 0, twist: 0, gj: 0, split: 0, sec: 0, phiNote: 0 },
        cam: { yaw: -0.74, pitch: 0.40, dist: 8.6, t: [0.05, 0.05, 0] },
        h: "Kesip açtığımız ceket içine bak! Ortada koyu mavi-çelik çekirdek (<b>Ø54 mm, G<sub>ç</sub> = 77 GPa</b>), onun çevresinde sıkı geçme alüminyum ceket (<b>Ø72 mm, G<sub>a</sub> = 27 GPa</b>) var. İkisi birlikte <b>T = 4 kN·m</b> torku taşıyor.",
        f: "L = 2,5 m = 2500 mm &nbsp;|&nbsp; B ucu ankastre duvar, A ucu serbest",
        why: "Alüminyum ceket içi dolu değildir! Çekirdeği çevrelediği için iç çapı 54 mm, dış çapı 72 mm olan boşluklu bir borudur."
      },
      {
        t: "Hiperstatik kilit: Yapışık oldukları için φ_ç = φ_a",
        st: { lab: 1, dim: 0, tq: 1, lines: 1, twist: 1, gj: 0, split: 0, sec: 0, phiNote: 0 },
        cam: { yaw: -0.68, pitch: 0.36, dist: 7.8, t: [0, 0.05, 0] },
        h: "Tek başına denge yetmez (<b>T<sub>ç</sub> + T<sub>a</sub> = 4 kN·m</b>, iki bilinmeyen!). Anahtar bilgi: iki malzeme birbirine yapışık olduğu için <b>A ucunda aynı açıyla burulurlar</b> — mavi ve kırmızı helis çizgileri birbirinden kopmadan birlikte döner!",
        f: "Denge: T<sub>ç</sub> + T<sub>a</sub> = 4 kN·m<br>Uygunluk: <b>φ<sub>ç</sub> = φ<sub>a</sub> = φ<sub>A</sub></b> &nbsp;→&nbsp; T<sub>ç</sub>·L/(G<sub>ç</sub>J<sub>ç</sub>) = T<sub>a</sub>·L/(G<sub>a</sub>J<sub>a</sub>)",
        why: "Seri burulmada tork aynıydı, açılar toplanıyordu. Paralel (kompozit) burulmada ise AÇI AYNI, torklar rijitlik oranında bölüşülür!"
      },
      {
        t: "Polar atalet momentleri ve rijitlik yarışı (G·J)",
        st: { lab: 1, dim: 0, tq: 1, lines: 1, twist: 0.6, gj: 1, split: 0, sec: 0, phiNote: 0 },
        cam: { yaw: -0.66, pitch: 0.38, dist: 8.2, t: [0, 0.1, 0] },
        h: "Alüminyum dışta olduğu için J<sub>a</sub> daha büyüktür; ama çeliğin kayma modülü (77 GPa) alüminyumun (27 GPa) neredeyse 3 katıdır! Burulma direnci <b>G·J</b> çarpımıyla ölçülür.",
        f: "J<sub>ç</sub> = π·54⁴/32 = 834 786 mm⁴ &nbsp;→&nbsp; G<sub>ç</sub>·J<sub>ç</sub> = <b>6,428 × 10<sup>10</sup> N·mm²</b><br>J<sub>a</sub> = π·(72⁴−54⁴)/32 = 1 803 549 mm⁴ &nbsp;→&nbsp; G<sub>a</sub>·J<sub>a</sub> = <b>4,870 × 10<sup>10</sup> N·mm²</b>",
        why: "Kim daha yüksek G·J rijitliğine sahipse aynı açıya direnmek için daha büyük tork çeker."
      },
      {
        t: "Tork paylaşımı: Çelik %56,9 — Alüminyum %43,1",
        st: { lab: 1, dim: 0, tq: 1, lines: 1, twist: 1, gj: 0, split: 1, sec: 0, phiNote: 0 },
        cam: { yaw: -0.78, pitch: 0.38, dist: 7.6, t: [-0.2, 0.05, 0] },
        h: "Daha ince ve içte olmasına rağmen çelik daha rijit olduğu için 4 kN·m'nin yarıdan fazlasını sırtlar! Kalanı alüminyum ceket taşır.",
        f: "Σ(G·J) = 1,12974 × 10<sup>11</sup> N·mm²<br><b>T<sub>ç</sub> = 4 × (6,428 / 11,297) = 2,276 kN·m (%56,9)</b><br><b>T<sub>a</sub> = 4 − 2,276 = 1,724 kN·m (%43,1)</b>",
        why: "Kontrol: T_ç + T_a = 2,276 + 1,724 = 4,000 kN·m ✓"
      },
      {
        t: "(a) & (b) Kayma gerilmeleri: Ara yüzeyde gerilme sıçraması!",
        st: { lab: 0.4, dim: 0, tq: 0.3, lines: 0, twist: 0.3, gj: 0, split: 0, sec: 1, phiNote: 0 },
        cam: { yaw: -1.16, pitch: 0.22, dist: 4.8, t: [-1.9, 0.05, 0.2] },
        h: "A ucundaki kesite yakından bak! Aynı r = 27 mm sınırında şekil değiştirme γ aynıdır ama <b>G<sub>ç</sub> > G<sub>a</sub></b> olduğu için gerilme <b>73,61 MPa'dan 25,81 MPa'ya zıplar</b>. Alüminyum en dış yüzeyde (36 mm) <b>34,41 MPa</b> görür.",
        f: "<b>(a) τ<sub>ç,max</sub> = (2,2759×10⁶ × 27) / 834 786 = 73,61 MPa</b><br><b>(b) τ<sub>a,max</sub> = (1,7241×10⁶ × 36) / 1 803 549 = 34,41 MPa</b>",
        why: "Kritik tuzak: Alüminyum için r = 36 mm (dış yarıçap), çelik için r = 27 mm (çekirdek yarıçapı) kullanılır!"
      },
      {
        t: "(c) A ucunun burulma açısı: φ_A = 0,08852 rad = 5,07°",
        st: { lab: 1, dim: 0, tq: 1, lines: 1, twist: 1, gj: 0, split: 0, sec: 0, phiNote: 1 },
        cam: { yaw: -0.72, pitch: 0.36, dist: 8.2, t: [0, 0.05, 0] },
        h: "Çelik veya alüminyumdan hangisini kullanırsan kullan aynı φ<sub>A</sub> açısını bulursun — ya da doğrudan toplam rijitlik <b>G<sub>ç</sub>J<sub>ç</sub> + G<sub>a</sub>J<sub>a</sub></b> ile bölersin!",
        f: "<b>(c) φ<sub>A</sub> = (4×10⁶ × 2500) / (1,12974×10<sup>11</sup>) = 0,08852 rad = 5,07°</b>",
        why: "Tahta fotoğrafında L = 2.5 m'nin noktası silik çıktığı için 25 m sanılabilir; gerçek boy 2,5 m'dir (2500 mm)."
      }
    ],
    scene: function (view) {
      var L = 4.8;
      var rC = 0.54, rA = 0.72;
      view.add(E3.box(0.42, 2.4, 2.4), { color: C.wall, pos: [2.65, 0, 0] });
      // Çelik çekirdek
      var core = view.add(E3.cyl(rC, L, 32, "x"), { color: C.darkSteel, pos: [0.05, 0, 0] });
      // Kalıcı kesit açılmış alüminyum ceket (ön-üst çeyrek açık, içteki çekirdek net görünür)
      var jacket = view.add(E3.tube(rA, rC + 0.008, L, 32, "x", 1.05 * Math.PI, 1.48 * Math.PI), {
        color: C.alu, pos: [0.05, 0, 0]
      });
      // A ucunda ince kesit halkası (sadece adım 5'te yakın çekimde daha belirgin)
      var endCore = view.add(E3.cyl(rC, 0.03, 36, "x"), { color: "#4d6b8a", pos: [-2.36, 0, 0], alpha: 0, two: true });
      var endAlu = view.add(E3.tube(rA, rC + 0.01, 0.03, 36, "x"), { color: C.alu, pos: [-2.36, 0, 0], alpha: 0, two: true });

      var def = { lab: 0, dim: 0, tq: 0, lines: 0, twist: 0, gj: 0, split: 0, sec: 0, phiNote: 0 };
      return {
        def: def,
        apply: function (S, time, v) {
          var O = v.ov;
          var ex = S.ex || 0;
          var phi = S.twist * (0.28 + 0.55 * ex) * (0.55 + 0.45 * E3.loop(time, 1.1));

          core.color = E3.mixHex(C.darkSteel, "#5d82ab", S.split * 0.35);
          core.glow = S.split * 0.2;
          jacket.color = E3.mixHex(C.alu, "#dce6f0", S.split * 0.25);

          endCore.alpha = S.sec * 0.92;
          endAlu.alpha = S.sec * 0.72;

          O.push({ k: "hatch", a: [2.44, -1.08, 1.2], b: [2.44, 1.08, 1.2], n: [0.22, -0.18, 0], color: C.mute, alpha: 0.75 });

          // İki paralel helisel çizgi: çekirdekte mavi, cekette kırmızı — ikisi de TAM AYNI φ açısıyla burulur!
          if (S.lines > 0.01) {
            var tc0 = 0.78 * Math.PI; // kesit penceresinin tam ortasında (çelik çekirdek üzerinde görünür)
            var ta0 = 1.12 * Math.PI; // ceket üst yüzeyinde
            var Pc = [], Rc = [], Pa = [], Ra = [];
            for (var i = 0; i <= 26; i++) {
              var u = i / 26;
              var x = 2.44 - u * 4.78;
              Pc.push(P3x(x, 0, rC + 0.014, tc0 + phi * u));
              Rc.push(P3x(x, 0, rC + 0.014, tc0));
              Pa.push(P3x(x, 0, rA + 0.016, ta0 + phi * u));
              Ra.push(P3x(x, 0, rA + 0.016, ta0));
            }
            O.push({ k: "line", p: Rc, color: C.dim, w: 1.3, dash: [5, 4], alpha: S.lines * 0.75 });
            O.push({ k: "line", p: Pc, color: C.blue, w: 3.0, alpha: S.lines });
            O.push({ k: "line", p: Ra, color: C.dim, w: 1.3, dash: [5, 4], alpha: S.lines * 0.75 });
            O.push({ k: "line", p: Pa, color: C.red, w: 3.0, alpha: S.lines });
          }

          if (S.tq > 0.01) {
            arcArrowX(O, -2.44, 0, rA + 0.25, -0.35, 2.55, C.red, S.tq, 3.0, 12);
            O.push({ k: "text", t: "T = 4 kN·m", p: [-2.55, 1.15, 0.2], color: C.red, size: 14, box: 1, alpha: S.tq });
          }

          if (S.lab > 0.01) {
            O.push({ k: "text", t: "A", p: [-2.42, -1.02, 0.1], size: 15, color: C.white, alpha: S.lab });
            O.push({ k: "text", t: "B (Ankastre)", p: [2.42, -1.25, 0.1], size: 13, color: C.mute, alpha: S.lab });
          }
          if (S.dim > 0.01) {
            O.push({ k: "dim", a: [-2.35, -rA, 0.4], b: [2.44, -rA, 0.4], off: [0, -0.58, 0.4], t: "L = 2,5 m", alpha: S.dim });
            O.push({ k: "text", t: "Çelik Çekirdek\nØ54 mm | G_ç = 77 GPa", p: [-0.2, 0.28, 0.55], color: C.blue, size: 12, box: 1, alpha: S.dim });
            O.push({ k: "text", t: "Alüminyum Ceket\nØ72 mm | G_a = 27 GPa", p: [0.4, 1.12, -0.15], color: C.white, size: 12, box: 1, alpha: S.dim });
          }
          if (S.gj > 0.01) {
            O.push({ k: "text", t: "G_ç·J_ç = 6,43×10¹⁰ (%56,9)", p: [-0.3, 0.25, 0.58], color: C.blue, size: 13, box: 1, alpha: S.gj });
            O.push({ k: "text", t: "G_a·J_a = 4,87×10¹⁰ (%43,1)", p: [0.4, 1.12, -0.1], color: C.amber, size: 13, box: 1, alpha: S.gj });
          }
          if (S.split > 0.01) {
            O.push({ k: "text", t: "T_ç = 2,276 kN·m", p: [-0.3, 0.24, 0.58], color: C.blue, size: 14, box: 1, alpha: S.split });
            O.push({ k: "text", t: "T_a = 1,724 kN·m", p: [0.4, 1.12, -0.1], color: C.red, size: 14, box: 1, alpha: S.split });
          }

          // A ucu kesit gerilme sıçraması (Adım 5)
          if (S.sec > 0.01) {
            var xs = -2.39;
            // Çekirdek kesit okları (r=27 -> rC) ve Ceket iç/dış (rC -> rA)
            O.push({ k: "ring", c: [xs, 0, 0], r: rC, u: [0, 1, 0], v: [0, 0, 1], color: C.blue, w: 2.0, alpha: S.sec });
            O.push({ k: "ring", c: [xs, 0, 0], r: rA, u: [0, 1, 0], v: [0, 0, 1], color: C.amber, w: 2.0, alpha: S.sec });
            // Yukarı (+y) ekseni üzerinde doğrusal gerilme profili
            O.push({ k: "line", p: [[xs, 0, 0], [xs, rC, 0.52]], color: C.blue, w: 2.6, alpha: S.sec });
            O.push({ k: "line", p: [[xs, rC, 0.52], [xs, rC, 0.18]], color: C.red, w: 2.0, dash: [4, 3], alpha: S.sec });
            O.push({ k: "line", p: [[xs, rC, 0.18], [xs, rA, 0.25]], color: C.amber, w: 2.6, alpha: S.sec });
            O.push({ k: "arrow", a: [xs, rC, 0], b: [xs, rC, 0.52], color: C.blue, w: 2.4, alpha: S.sec });
            O.push({ k: "arrow", a: [xs, rA, 0], b: [xs, rA, 0.25], color: C.amber, w: 2.4, alpha: S.sec });
            O.push({ k: "text", t: "τ_ç,max = 73,61 MPa\n(r = 27 mm)", p: [xs, rC - 0.05, 0.85], color: C.blue, size: 13, box: 1, alpha: S.sec });
            O.push({ k: "text", t: "Al iç: 25,8 MPa\nτ_a,max = 34,41 MPa (r = 36)", p: [xs, rA + 0.34, 0.3], color: C.amber, size: 13, box: 1, alpha: S.sec });
          }

          if (S.phiNote > 0.01) {
            var xe = -2.38;
            O.push({ k: "line", p: arcPtsX(xe, 0, rA + 0.16, 1.12 * Math.PI, 1.12 * Math.PI + phi, 16), color: C.green, w: 3.4, alpha: S.phiNote });
            O.push({ k: "text", t: "φ_ç = φ_a = φ_A\n0,08852 rad = 5,07°", p: [-2.1, -1.15, 0.45], color: C.green, size: 14, box: 1, alpha: S.phiNote });
          }
        }
      };
    },
    whatif: {
      not: "Çelik çekirdeğin çapını büyüt: çok daha küçük olan G_a·J_a'nın payı küçülür, tüm sistem sertleşir ve burulma açısı φ_A hızla düşer!",
      p0: { T: 4.0, dCore: 54, DOut: 72, L: 2.5 },
      sliders: [
        { k: "T", ad: "Uygulanan Tork T", min: 1.0, max: 8.0, step: 0.2, u: "kN·m" },
        { k: "dCore", ad: "Çelik Çekirdek Ø", min: 36, max: 62, step: 2, u: "mm" },
        { k: "DOut", ad: "Alüminyum Dış Ø", min: 64, max: 90, step: 2, u: "mm" },
        { k: "L", ad: "Şaft Boyu L", min: 1.0, max: 4.0, step: 0.25, u: "m" }
      ],
      solve: function (p) {
        var dc = Math.min(p.dCore, p.DOut - 4);
        var Jc = Math.PI * Math.pow(dc, 4) / 32;
        var Ja = Math.PI * (Math.pow(p.DOut, 4) - Math.pow(dc, 4)) / 32;
        var GJc = 77000 * Jc, GJa = 27000 * Ja, GJ = GJc + GJa;
        var Tmm = p.T * 1e6;
        var Tc = Tmm * GJc / GJ, Ta = Tmm * GJa / GJ;
        var tauc = Tc * (dc / 2) / Jc;
        var taua = Ta * (p.DOut / 2) / Ja;
        var phi = Tmm * (p.L * 1000) / GJ;
        var deg = phi * 180 / Math.PI;
        return {
          metrics: [
            { ad: "T_ç / T_a (kN·m)", val: f2(Tc / 1e6) + " / " + f2(Ta / 1e6), accent: false },
            { ad: "τ_ç,max", val: f1(tauc) + " MPa", accent: false },
            { ad: "τ_a,max", val: f1(taua) + " MPa", accent: false },
            { ad: "φ_A açısı", val: f4(phi) + " rad (" + f2(deg) + "°)", accent: true }
          ],
          note: "Çelik toplam torkun %" + f1(GJc / GJ * 100) + "'ini taşıyor. Şaft boyu L yalnızca φ_A'yı doğrusal değiştirir, gerilmeleri etkilemez."
        };
      }
    }
  };

  /* ========================================================================
     F4 · SON DERS PROB. 9 — 4 DİŞLİ ÇARK + 3 ŞAFT & MAKSİMUM GÜÇ
     ======================================================================== */
  window.PROBLEM_SCENES.F4 = {
    cam: { yaw: -0.68, pitch: 0.30, dist: 9.8, t: [0, 0.05, 0] },
    steps: [
      {
        t: "3D aktarma organı: Motor A (24 Hz) → 4 dişli → 3 şaft",
        st: { lab: 1, dim: 1, spin: 1, cap: 0, stg1: 0, stg2: 0, alarm: 0, pwr: 0 },
        cam: { yaw: -0.68, pitch: 0.30, dist: 9.8, t: [0, 0.05, 0] },
        h: "Motor <b>A</b> saniyede 24 tur (<b>f = 24 Hz</b>) ile üstteki ince şaft <b>AB</b>'yi döndürür. Güç iki kademeli dişliden (B→C ve D→E) geçip çıkış şaftı <b>EF</b> üzerinden tezgaha (F) ulaşır.",
        f: "d<sub>AB</sub> = 16 mm &nbsp;|&nbsp; d<sub>CD</sub> = 20 mm &nbsp;|&nbsp; d<sub>EF</sub> = 28 mm<br>r<sub>B</sub> = r<sub>D</sub> = 60 mm, &nbsp;r<sub>C</sub> = r<sub>E</sub> = 150 mm, &nbsp;τ<sub>em</sub> = 75 MPa",
        why: "Motor hızlı döner ama torku küçüktür. Her dişli kademesi hızı 2,5 kat düşürürken torku 2,5 kat büyütür — bu yüzden alt şaftlar giderek kalınlaşır."
      },
      {
        t: "Her şaftın kendi dayanım torku (τ_em = 75 MPa)",
        st: { lab: 1, dim: 0, spin: 0.5, cap: 1, stg1: 0, stg2: 0, alarm: 0, pwr: 0 },
        cam: { yaw: -0.62, pitch: 0.28, dist: 9.2, t: [0, 0.05, 0] },
        h: "Önce her şaftın kendi çapına göre 75 MPa'da taşıyabileceği maksimum torku (<b>T = τ<sub>em</sub>·π·d³ / 16</b>) hesaplıyoruz. Ama bu torklar doğrudan kıyaslanamaz, çünkü şaftlardaki gerçek torklar farklı!",
        f: "T<sub>AB,izin</sub> = 75·π·16³/16 = <b>60,32 N·m</b><br>T<sub>CD,izin</sub> = 75·π·20³/16 = <b>117,81 N·m</b><br>T<sub>EF,izin</sub> = 75·π·28³/16 = <b>323,27 N·m</b>",
        why: "Dikkat: En küçük izin torku AB'de (60,32 N·m) diye hemen 'AB belirleyicidir' deme! CD ve EF çok daha büyük torklar taşıyor."
      },
      {
        t: "1. Dişli kademesi (B ↔ C): Tork 2,5 kat büyür!",
        st: { lab: 1, dim: 0, spin: 0.85, cap: 0, stg1: 1, stg2: 0, alarm: 0, pwr: 0 },
        cam: { yaw: -1.18, pitch: 0.18, dist: 5.4, t: [-0.95, 0.72, 0] },
        h: "Dişli temas noktasına yakın bak! B ile C birbirini <b>aynı teğetsel kuvvetle</b> iter. Büyük dişli C'nin kolu 2,5 kat uzun olduğu için ara şaft CD'deki tork <b>2,5 kat büyür</b>.",
        f: "T<sub>CD</sub> = (r<sub>C</sub> / r<sub>B</sub>)·T<sub>AB</sub> = (150 / 60)·T<sub>AB</sub> = <b>2,5 · T<sub>AB</sub></b>",
        why: "Hız tam ters yönde 2,5 kat düşer: AB 24 Hz dönerken ara şaft CD ters yönde 24 / 2,5 = 9,6 Hz döner."
      },
      {
        t: "2. Dişli kademesi (D ↔ E): Tork 6,25 kat büyür!",
        st: { lab: 1, dim: 0, spin: 0.85, cap: 0, stg1: 0, stg2: 1, alarm: 0, pwr: 0 },
        cam: { yaw: -1.18, pitch: 0.14, dist: 5.4, t: [0.95, -0.58, 0] },
        h: "İkinci kademede D dişlisi E dişlisini iter (yine 150 / 60 = 2,5 kat!). Çıkış şaftı <b>EF</b> motor şaftının tam <b>6,25 katı</b> tork taşır.",
        f: "T<sub>EF</sub> = (150 / 60)·T<sub>CD</sub> = 2,5 × 2,5 · T<sub>AB</sub> = <b>6,25 · T<sub>AB</sub></b>",
        why: "Motor AB'den 10 N·m girerse CD'de 25 N·m, EF'de 62,5 N·m tork oluşur."
      },
      {
        t: "Darboğaz testi: Hepsini AB'ye indirge → CD KRİTİK!",
        st: { lab: 1, dim: 0, spin: 0.4, cap: 0, stg1: 0, stg2: 0, alarm: 1, pwr: 0 },
        cam: { yaw: -0.66, pitch: 0.30, dist: 9.2, t: [0, 0.05, 0] },
        h: "Tüm sınırları motor şaftı T<sub>AB</sub> cinsine çeviriyoruz. <b>Kırmızı yanan ara şaft CD</b> en küçük T<sub>AB</sub> sınırını verdiği için tüm sistemin darboğazı odur!",
        f: "• AB sınırı: T<sub>AB</sub> ≤ 60,32 N·m<br>• <b>CD sınırı: T<sub>AB</sub> ≤ 117,81 / 2,5 = 47,124 N·m ← BELİRLEYİCİ!</b><br>• EF sınırı: T<sub>AB</sub> ≤ 323,27 / 6,25 = 51,723 N·m",
        why: "Eğer T_AB = 50 N·m uygulasaydın AB ve EF güvende olurdu ama CD şaftında kayma gerilmesi 75 MPa'yı aşardı!"
      },
      {
        t: "Maksimum güç: P_max = 7,11 kW",
        st: { lab: 1, dim: 0, spin: 1.0, cap: 0, stg1: 0, stg2: 0, alarm: 0.65, pwr: 1 },
        cam: { yaw: -0.68, pitch: 0.30, dist: 9.6, t: [0, 0.05, 0] },
        h: "En sıkı sınır olan <b>T<sub>AB,max</sub> = 47,124 N·m</b>'yi motorun kendi açısal hızı <b>ω<sub>A</sub> = 2π·f</b> ile çarparak sisteme verilebilecek maksimum gücü buluruz.",
        f: "ω<sub>A</sub> = 2π·24 = 150,796 rad/s<br><b>P<sub>max</sub> = 47,124 × 150,796 = 7 106 W = 7,11 kW</b>",
        why: "Sürtünmesiz sistemde güç her şaftta aynıdır: CD şaftından hesaplasan da T_CD,izin · ω_CD = 117,81 × (150,796/2,5) = 7,11 kW çıkar!"
      }
    ],
    scene: function (view) {
      var Rs = 0.42, Rb = 1.05; // 1.05 / 0.42 = 2.50!
      var yAB = 1.48, yCD = yAB - (Rs + Rb), yEF = yCD - (Rs + Rb); // 1.48, 0.01, -1.46
      var x1 = -0.92, x2 = 0.92;

      // Motor A & Tezgah F
      view.add(E3.cyl(0.36, 0.68, 24, "x"), { color: "#3b4754", pos: [-3.15, yAB, 0] });
      view.add(E3.box(0.62, 0.22, 0.56), { color: C.wall, pos: [-3.15, yAB - 0.38, 0] });
      view.add(E3.box(0.76, 0.76, 0.76), { color: "#4e5b68", pos: [3.15, yEF, 0] });

      // 3 Şaft (kalınlıklar gerçek çaplarla orantılı: 16 : 20 : 28)
      var sAB = view.add(E3.cyl(0.14, 2.05, 20, "x"), { color: C.steel, pos: [-1.92, yAB, 0] });
      var sCD = view.add(E3.cyl(0.175, 2.15, 20, "x"), { color: C.steel, pos: [0.0, yCD, 0] });
      var sEF = view.add(E3.cyl(0.245, 2.05, 22, "x"), { color: C.steel, pos: [1.92, yEF, 0] });

      // 4 Dişli Çark (12 ve 30 diş → tam 2.5:1 oranı)
      var gB = view.add(E3.gear(Rs, 12, 0.16, "x"), { color: C.amber, pos: [x1, yAB, 0] });
      var gC = view.add(E3.gear(Rb, 30, 0.16, "x"), { color: C.blue, pos: [x1, yCD, 0] });
      var gD = view.add(E3.gear(Rs, 12, 0.16, "x"), { color: C.amber, pos: [x2, yCD, 0] });
      var gE = view.add(E3.gear(Rb, 30, 0.16, "x"), { color: C.green, pos: [x2, yEF, 0] });

      // Göbekler
      view.add(E3.cyl(0.22, 0.24, 18, "x"), { color: C.darkSteel, pos: [x1, yAB, 0] });
      view.add(E3.cyl(0.26, 0.24, 18, "x"), { color: C.darkSteel, pos: [x1, yCD, 0] });
      view.add(E3.cyl(0.24, 0.24, 18, "x"), { color: C.darkSteel, pos: [x2, yCD, 0] });
      view.add(E3.cyl(0.30, 0.24, 18, "x"), { color: C.darkSteel, pos: [x2, yEF, 0] });

      var ph = 0, lastT = null;
      var def = { lab: 0, dim: 0, spin: 0, cap: 0, stg1: 0, stg2: 0, alarm: 0, pwr: 0 };
      return {
        def: def,
        apply: function (S, time, v) {
          var O = v.ov;
          var dt = lastT == null ? 0 : Math.min(0.05, Math.max(0, time - lastT));
          lastT = time;
          ph += dt * 2.2 * S.spin;

          var aAB = ph;
          var aCD = -ph / 2.5;
          var aEF = ph / 6.25;

          gB.rot = [aAB, 0, 0];
          gC.rot = [aCD + Math.PI / 30, 0, 0];
          gD.rot = [aCD, 0, 0];
          gE.rot = [aEF + Math.PI / 30, 0, 0];

          // CD alarm parlaması
          var pulse = S.alarm > 0.05 ? 0.5 + 0.5 * Math.sin(time * 5.2) : 0;
          sCD.color = E3.mixHex(C.steel, C.red, S.alarm * (0.55 + 0.45 * pulse));
          sCD.glow = S.alarm * 0.45;
          sAB.color = C.steel;
          sEF.color = C.steel;

          // Dişliler üstünde dönme yönü okları
          if (S.spin > 0.1) {
            arcArrowX(O, -2.55, yAB, 0.34, 0.4, 2.2, C.white, S.spin * 0.85, 2.0, 9);
            arcArrowX(O, 0.0, yCD, 0.36, 2.2, 0.4, C.blue, S.spin * 0.85, 2.0, 9);
            arcArrowX(O, 2.45, yEF, 0.40, 0.4, 2.2, C.green, S.spin * 0.85, 2.0, 9);
          }

          if (S.lab > 0.01) {
            O.push({ k: "text", t: "Motor A\n(24 Hz)", p: [-3.15, yAB + 0.65, 0], color: C.blue, size: 12, box: 1, alpha: S.lab });
            O.push({ k: "text", t: "B (r=60)", p: [x1, yAB + 0.68, 0.15], color: C.amber, size: 12, alpha: S.lab });
            O.push({ k: "text", t: "C (r=150)", p: [x1 - 0.55, yCD - 0.95, 0.15], color: C.blue, size: 12, alpha: S.lab });
            O.push({ k: "text", t: "D (r=60)", p: [x2 + 0.25, yCD + 0.65, 0.15], color: C.amber, size: 12, alpha: S.lab });
            O.push({ k: "text", t: "E (r=150)", p: [x2 - 0.45, yEF - 0.95, 0.15], color: C.green, size: 12, alpha: S.lab });
            O.push({ k: "text", t: "Tezgah F", p: [3.15, yEF + 0.65, 0], color: C.green, size: 12, box: 1, alpha: S.lab });
          }

          if (S.dim > 0.01) {
            O.push({ k: "text", t: "AB: Ø16", p: [-1.95, yAB + 0.38, 0.2], color: C.white, size: 12, box: 1, alpha: S.dim });
            O.push({ k: "text", t: "CD: Ø20", p: [0.0, yCD + 0.42, 0.2], color: C.white, size: 12, box: 1, alpha: S.dim });
            O.push({ k: "text", t: "EF: Ø28", p: [1.95, yEF + 0.48, 0.2], color: C.white, size: 12, box: 1, alpha: S.dim });
          }

          if (S.cap > 0.01) {
            O.push({ k: "text", t: "T_AB,izin = 60,32 N·m", p: [-1.95, yAB + 0.45, 0.2], color: C.white, size: 12, box: 1, alpha: S.cap });
            O.push({ k: "text", t: "T_CD,izin = 117,81 N·m", p: [0.0, yCD + 0.48, 0.2], color: C.white, size: 12, box: 1, alpha: S.cap });
            O.push({ k: "text", t: "T_EF,izin = 323,27 N·m", p: [1.95, yEF + 0.52, 0.2], color: C.white, size: 12, box: 1, alpha: S.cap });
          }

          if (S.stg1 > 0.01) {
            O.push({ k: "ring", c: [x1, yAB - Rs, 0], r: 0.12, u: [0, 1, 0], v: [0, 0, 1], color: C.red, w: 2.4, alpha: S.stg1 });
            O.push({ k: "arrow", a: [x1, yAB - Rs, -0.05], b: [x1, yAB - Rs, -0.85], color: C.red, w: 2.6, label: "T_CD = 2,5 · T_AB", lp: [x1, yAB - Rs + 0.3, -1.05], alpha: S.stg1 });
          }

          if (S.stg2 > 0.01) {
            O.push({ k: "ring", c: [x2, yCD - Rs, 0], r: 0.12, u: [0, 1, 0], v: [0, 0, 1], color: C.red, w: 2.4, alpha: S.stg2 });
            O.push({ k: "arrow", a: [x2, yCD - Rs, 0.05], b: [x2, yCD - Rs, 0.85], color: C.red, w: 2.6, label: "T_EF = 2,5·T_CD = 6,25·T_AB", lp: [x2, yCD - Rs + 0.3, 1.05], alpha: S.stg2 });
          }

          if (S.alarm > 0.01) {
            O.push({ k: "text", t: "KRİTİK ŞAFT CD!\nT_AB ≤ 47,124 N·m", p: [0, yCD + 0.68, 0.25], color: C.red, size: 14, box: 1, alpha: S.alarm });
            O.push({ k: "text", t: "AB: 60,32 N·m (güvende)", p: [-1.95, yAB + 0.45, 0.2], color: C.green, size: 12, box: 1, alpha: S.alarm });
            O.push({ k: "text", t: "EF: 51,72 N·m (güvende)", p: [1.95, yEF + 0.52, 0.2], color: C.green, size: 12, box: 1, alpha: S.alarm });
          }

          if (S.pwr > 0.01) {
            O.push({ k: "text", t: "ω_A = 2π·24 = 150,8 rad/s\nP_max = 47,124 × 150,8 = 7,11 kW", p: [-1.85, yAB - 0.85, 0.55], color: C.green, size: 14, box: 1, alpha: S.pwr });
          }
        }
      };
    },
    whatif: {
      not: "Ara şaft CD'nin çapını artır veya motor frekansını değiştir: darboğaz hangi şafta kayıyor ve P_max nasıl değişiyor izle!",
      p0: { f: 24, tau: 75, dAB: 16, dCD: 20, dEF: 28 },
      sliders: [
        { k: "f", ad: "Motor Frekansı f", min: 10, max: 40, step: 1, u: "Hz" },
        { k: "tau", ad: "Emniyet τ_em", min: 40, max: 120, step: 5, u: "MPa" },
        { k: "dAB", ad: "Şaft d_AB", min: 12, max: 24, step: 1, u: "mm" },
        { k: "dCD", ad: "Şaft d_CD", min: 16, max: 28, step: 1, u: "mm" },
        { k: "dEF", ad: "Şaft d_EF", min: 22, max: 36, step: 1, u: "mm" }
      ],
      solve: function (p) {
        var tCap = function (d) { return p.tau * Math.PI * Math.pow(d, 3) / 16 / 1000; }; // N·m
        var limAB = tCap(p.dAB);
        var limCD = tCap(p.dCD) / 2.5;
        var limEF = tCap(p.dEF) / 6.25;
        var crit = "AB";
        var tMin = limAB;
        if (limCD < tMin) { tMin = limCD; crit = "CD"; }
        if (limEF < tMin) { tMin = limEF; crit = "EF"; }
        var wA = 2 * Math.PI * p.f;
        var Pmax = tMin * wA / 1000;
        return {
          metrics: [
            { ad: "Belirleyici Şaft", val: crit + " şaftı", accent: true },
            { ad: "T_AB,max", val: f2(tMin) + " N·m", accent: false },
            { ad: "P_max", val: f2(Pmax) + " kW", accent: true }
          ],
          note: "AB sınırı " + f1(limAB) + " N·m, CD sınırı " + f1(limCD) + " N·m, EF sınırı " + f1(limEF) + " N·m. En küçüğü (" + crit + ") gücü belirler!"
        };
      }
    }
  };

  /* ========================================================================
     F5 · SON DERS PROB. 6 — KİRİŞ V–M DİYAGRAMLARI & W200×22.5 EĞİLME
     ======================================================================== */
  window.PROBLEM_SCENES.F5 = {
    cam: { yaw: -0.32, pitch: 0.28, dist: 9.2, t: [0, -0.2, 0] },
    steps: [
      {
        t: "Kiriş ve yükler: 6 m W200×22.5, AC'de 9 kN/m, D'de CCW 30 kN·m",
        st: { lab: 1, dim: 1, loads: 1, react: 0, diagV: 0, diagM: 0, slice: 0, jump: 0, bend: 0, sec: 0 },
        cam: { yaw: -0.32, pitch: 0.28, dist: 9.2, t: [0, -0.2, 0] },
        h: "6 m'lik <b>W200×22.5 I-profil</b> kirişin sol tarafında (0–2 m arası) <b>9 kN/m</b> yayılı yük var. D noktasında (x = 4 m) saat yönü tersi (<b>CCW</b>) <b>30 kN·m</b> tekil moment etkiyor.",
        f: "Toplam yayılı yük = 9 × 2 = 18 kN (x = 1 m merkezde)<br>D'de tekil moment M<sub>0</sub> = 30 kN·m (CCW)",
        why: "Tekil moment kirişte kesme kuvveti oluşturmaz ama moment diyagramında ani bir basamak (zıplama) yaratır."
      },
      {
        t: "Mesnet tepkileri: R_B = −2 kN (AŞAĞI çeker!), R_A = +20 kN",
        st: { lab: 1, dim: 0, loads: 1, react: 1, diagV: 0, diagM: 0, slice: 0, jump: 0, bend: 0, sec: 0 },
        cam: { yaw: -0.24, pitch: 0.24, dist: 9.0, t: [0, -0.15, 0] },
        h: "A'ya göre moment alınca D'deki CCW 30 kN·m momenti, 18 kN'luk yükün CW momentini bastırır! Bu yüzden B mesnedi kirişi yukarı itmek yerine <b>2 kN ile AŞAĞI tutmak zorunda</b> kalır.",
        f: "ΣM<sub>A</sub> = 0 → −18·(1) + 30 + R<sub>B</sub>·(6) = 0 → <b>R<sub>B</sub> = −2 kN (↓)</b><br>ΣF<sub>y</sub> = 0 → R<sub>A</sub> − 18 − 2 = 0 → <b>R<sub>A</sub> = +20 kN (↑)</b>",
        why: "Eksi işareti görünce korkma: R_B'yi yukarı varsaymıştık, eksi çıkması yönünün aşağı olduğunu kanıtlar!"
      },
      {
        t: "AC bölgesi (0–2 m): V doğrusal düşer, M(2) = +22 kN·m",
        st: { lab: 1, dim: 0, loads: 1, react: 1, diagV: 1, diagM: 0.45, slice: 0, jump: 0, bend: 0, sec: 0 },
        cam: { yaw: -0.18, pitch: 0.22, dist: 9.2, t: [-0.2, -0.55, 0] },
        h: "Altta V ve M grafikleri açıldı! A'da +20 kN ile başlayan kesme, 9 kN/m yayılı yük altında x = 2 m'de <b>+2 kN</b>'a iner. V grafiğinin altındaki yamuk alanı ise momenti <b>+22 kN·m</b>'ye çıkarır.",
        f: "V(0) = +20 kN &nbsp;→&nbsp; V(2) = 20 − 9·2 = +2 kN<br>M(2) = [(20 + 2) / 2] × 2 = <b>+22 kN·m</b>",
        why: "Yayılı yük V'yi doğrusal azaltır; V'nin eğimi −w = −9'dur, M ise parabolik (ikinci derece) artar."
      },
      {
        t: "CD bölgesi (2–4⁻ m): 3D kesim x = 4⁻'te → M(4⁻) = +26 kN·m",
        st: { lab: 1, dim: 0, loads: 1, react: 1, diagV: 1, diagM: 0.78, slice: 1, jump: 0, bend: 0, sec: 0 },
        cam: { yaw: -0.46, pitch: 0.28, dist: 7.4, t: [0.65, -0.35, 0] },
        h: "2 ile 4 m arasında yeni yük yok; <b>V = +2 kN</b> sabit kalır. D'nin hemen soluna (x = 4⁻) kesim attığımızda alan biraz daha eklenir ve moment en büyük değerine ulaşır.",
        f: "M(4⁻) = 22 + (+2 × 2) = <b>+26 kN·m</b> &nbsp;(← mutlak maksimum!)",
        why: "Kesme kuvveti pozitif kaldığı sürece moment artmaya devam eder."
      },
      {
        t: "KRİTİK ADIM: D'de CCW 30 kN·m M grafiğini AŞAĞI zıplatır!",
        st: { lab: 1, dim: 0, loads: 1, react: 1, diagV: 1, diagM: 1, slice: 0, jump: 1, bend: 0, sec: 0 },
        cam: { yaw: -0.22, pitch: 0.22, dist: 9.2, t: [0.25, -0.6, 0] },
        h: "Kırmızı zıplamaya bak! Soldan sağa giderken saat yönü tersi (<b>CCW</b>) tekil moment M diyagramını <b>−30 kN·m AŞAĞI</b> indirir (+26 → −4). Ardından +2×2 = +4 alanıyla x = 6 m'de tam <b>0'a kapanır!</b>",
        f: "M(4⁺) = 26 − 30 = <b>−4 kN·m</b><br>M(6) = −4 + (+2 × 2) = <b>0</b> ✓ (Kapanış doğrulandı!)",
        why: "Tuzak: Eğer +30 zıplasa M(4⁺) = +56 olur, uçta +60 kalıp sıfıra kapanmazdı. Kapanış kontrolü işareti %100 garantiler!"
      },
      {
        t: "Kiriş eğilmesi: 3D I-profil yük altında esner",
        st: { lab: 1, dim: 0, loads: 1, react: 1, diagV: 0, diagM: 0.55, slice: 0, jump: 0, bend: 1, sec: 0 },
        cam: { yaw: -0.45, pitch: 0.30, dist: 8.6, t: [0, -0.1, 0] },
        h: "Pozitif moment bölgesi (0–4 m) kirişi gülen yüz (aşağı doğru) büker. En kritik kesit x = 4⁻ m'deki <b>|M|<sub>max</sub> = 26 kN·m</b> noktasıdır. 'Abart' kaydırıcısını artırıp esnemeyi gör!",
        f: "|M|<sub>max</sub> = 26 kN·m = 26 × 10⁶ N·mm &nbsp;(x = 4⁻ m kesitinde)",
        why: "Eğilmede moment pozitifken üst başlık kısalır (basma), alt başlık uzar (çekme)."
      },
      {
        t: "W200×22.5 kesit gerilmesi: σ_max = 134,0 MPa",
        st: { lab: 0.3, dim: 0, loads: 0, react: 0, diagV: 0, diagM: 0, slice: 1, jump: 0, bend: 0.4, sec: 1 },
        cam: { yaw: -1.12, pitch: 0.24, dist: 4.5, t: [0.85, 0.02, 0.1] },
        h: "Kesilen 3D I-profilin yüzüne yakından bak! Tarafsız eksende <b>σ = 0</b>. Üst başlıkta <b>−134,0 MPa</b> basma (mavi oklar), alt başlıkta <b>+134,0 MPa</b> çekme (kırmızı oklar) oluşur.",
        f: "W200×22.5 tablosu: S<sub>x</sub> = 194 × 10³ mm³<br><b>σ<sub>max</sub> = |M|<sub>max</sub> / S<sub>x</sub> = (26 × 10⁶) / (194 × 10³) = 134,0 MPa</b>",
        why: "I-profil neden bu kadar verimli? Malzemenin büyük kısmını tarafsız eksenden en uzağa (üst ve alt başlıklara) koyarak S_x değerini maksimize eder."
      }
    ],
    scene: function (view) {
      var NSEG = 12, Ltot = 6.0, segL = Ltot / NSEG;
      var segs = [];
      for (var i = 0; i < NSEG; i++) {
        var xm = -3.0 + (i + 0.5) * segL;
        var ob = view.add(E3.ibeam(0.46, 0.66, 0.075, 0.055, segL * 0.985), {
          color: C.steel, pos: [xm, 0, 0]
        });
        segs.push({ i: i, x0: xm, ob: ob });
      }
      // Mesnetler: A (x = -3.0 hareketli) & B (x = +3.0 sabit)
      var tri = E3.extrude([[0, 0], [-0.24, -0.38], [0.24, -0.38]], 0.36);
      view.add(tri, { color: C.green, pos: [-3.0, -0.34, 0] });
      view.add(E3.cyl(0.08, 0.36, 16, "z"), { color: C.alu, pos: [-3.0, -0.80, 0] });
      view.add(E3.box(0.68, 0.08, 0.52), { color: C.wall, pos: [-3.0, -0.92, 0] });

      view.add(tri, { color: C.green, pos: [3.0, -0.34, 0] });
      view.add(E3.box(0.68, 0.14, 0.52), { color: C.wall, pos: [3.0, -0.78, 0] });

      var def = {
        lab: 0, dim: 0, loads: 0, react: 0, diagV: 0, diagM: 0,
        slice: 0, jump: 0, bend: 0, sec: 0
      };
      return {
        def: def,
        apply: function (S, time, v) {
          var O = v.ov;
          var ex = S.ex || 0;
          var bAmp = S.bend * (0.28 + 0.62 * ex);

          // Basit elastik eğri profili (0..6 m arası, A ve B'de v=0, x=3.5 civarı max çökme)
          var defl = function (xm) {
            var u = (xm + 3.0) / 6.0; // 0..1
            return -bAmp * Math.sin(Math.PI * u) * (0.85 + 0.35 * u * (1 - u));
          };

          for (var i = 0; i < segs.length; i++) {
            var s = segs[i];
            var y0 = defl(s.x0);
            var dy = defl(s.x0 + 0.05) - defl(s.x0 - 0.05);
            var ang = Math.atan2(dy, 0.1);
            s.ob.pos = [s.x0, y0, 0];
            s.ob.rot = [0, 0, ang];
            // Sağ 4 segment (x > 4 m, yani i >= 8) slice sırasında saydamlaşır
            s.ob.alpha = i >= 8 ? Math.max(0.18, 1 - 0.82 * S.slice) : 1;
            var isPeak = (i === 7 || i === 6) ? (S.bend + S.slice) * 0.45 : 0;
            s.ob.color = E3.mixHex(C.steel, C.amber, Math.min(1, isPeak));
            s.ob.glow = i === 7 ? S.slice * 0.25 : 0;
          }

          if (S.loads > 0.01) {
            // 0–2 m (x = -3..-1) yayılı yük okları
            O.push({ k: "line", p: [[-3.0, 1.05, 0], [-1.0, 1.05, 0]], color: C.blue, w: 2.2, alpha: S.loads });
            for (var k = 0; k < 5; k++) {
              var ax = -2.9 + k * 0.45;
              O.push({ k: "arrow", a: [ax, 1.05, 0], b: [ax, 0.38, 0], color: C.blue, w: 2.0, hs: 9, alpha: S.loads });
            }
            O.push({ k: "text", t: "w = 9 kN/m (0–2 m)", p: [-2.0, 1.28, 0], color: C.blue, size: 13, box: 1, alpha: S.loads });

            // D noktasında (x = +1.0 -> 4 m) CCW 30 kN·m tekil moment (xy düzleminde)
            var xd = 1.0, yd = defl(xd);
            var mPts = [];
            for (var m = 0; m <= 20; m++) {
              var a = -0.75 * Math.PI + (1.5 * Math.PI) * m / 20;
              mPts.push([xd + 0.52 * Math.cos(a), yd + 0.52 * Math.sin(a), 0.16]);
            }
            O.push({ k: "line", p: mPts.slice(0, mPts.length - 1), color: C.red, w: 3.0, alpha: S.loads });
            O.push({ k: "arrow", a: mPts[mPts.length - 3], b: mPts[mPts.length - 1], color: C.red, w: 3.0, hs: 11, alpha: S.loads });
            O.push({ k: "text", t: "30 kN·m (CCW)", p: [xd + 0.15, yd + 0.92, 0.2], color: C.red, size: 13, box: 1, alpha: S.loads });
          }

          if (S.react > 0.01) {
            O.push({ k: "arrow", a: [-3.0, -1.65, 0], b: [-3.0, -0.96, 0], color: C.green, w: 2.8, alpha: S.react });
            O.push({ k: "text", t: "R_A = +20 kN ↑", p: [-3.0, -1.9, 0.1], color: C.green, size: 13, box: 1, alpha: S.react });
            O.push({ k: "arrow", a: [3.0, -0.96, 0], b: [3.0, -1.65, 0], color: C.red, w: 2.8, alpha: S.react });
            O.push({ k: "text", t: "R_B = −2 kN ↓", p: [3.0, -1.9, 0.1], color: C.red, size: 13, box: 1, alpha: S.react });
          }

          if (S.lab > 0.01) {
            O.push({ k: "text", t: "A (0 m)", p: [-3.0, 0.52, 0.3], size: 13, color: C.white, alpha: S.lab });
            O.push({ k: "text", t: "C (2 m)", p: [-1.0, -0.56, 0.3], size: 13, color: C.white, alpha: S.lab });
            O.push({ k: "text", t: "D (4 m)", p: [1.0, -0.56, 0.3], size: 13, color: C.white, alpha: S.lab });
            O.push({ k: "text", t: "B (6 m)", p: [3.0, 0.52, 0.3], size: 13, color: C.white, alpha: S.lab });
          }

          if (S.dim > 0.01) {
            O.push({ k: "dim", a: [-3.0, -0.95, 0.4], b: [-1.0, -0.95, 0.4], off: [0, -0.45, 0], t: "2 m", alpha: S.dim });
            O.push({ k: "dim", a: [-1.0, -0.95, 0.4], b: [1.0, -0.95, 0.4], off: [0, -0.45, 0], t: "2 m", alpha: S.dim });
            O.push({ k: "dim", a: [1.0, -0.95, 0.4], b: [3.0, -0.95, 0.4], off: [0, -0.45, 0], t: "2 m", alpha: S.dim });
          }

          // V(x) diyagramı (y = -1.65 ekseni)
          if (S.diagV > 0.01) {
            var yV = -1.65, scV = 0.032;
            O.push({ k: "line", p: [[-3.0, yV, 0.3], [3.0, yV, 0.3]], color: C.dim, w: 1.2, alpha: S.diagV });
            var vPoly = [
              [-3.0, yV, 0.3], [-3.0, yV + 20 * scV, 0.3],
              [-1.0, yV + 2 * scV, 0.3], [3.0, yV + 2 * scV, 0.3], [3.0, yV, 0.3]
            ];
            O.push({ k: "line", p: vPoly, close: true, color: C.blue, w: 2.2, fill: "rgba(107,193,245," + (0.20 * S.diagV) + ")", alpha: S.diagV });
            O.push({ k: "text", t: "V(kN): +20", p: [-3.25, yV + 0.72, 0.3], color: C.blue, size: 12, box: 1, alpha: S.diagV });
            O.push({ k: "text", t: "+2 kN", p: [0.0, yV + 0.25, 0.3], color: C.blue, size: 12, box: 1, alpha: S.diagV });
          }

          // M(x) diyagramı (y = -2.65 ekseni)
          if (S.diagM > 0.01) {
            var yM = -2.65, scM = 0.028;
            O.push({ k: "line", p: [[-3.0, yM, 0.3], [3.0, yM, 0.3]], color: C.dim, w: 1.2, alpha: S.diagM });
            var mPts = [[-3.0, yM, 0.3]];
            for (var p = 0; p <= 10; p++) {
              var xm = 2.0 * p / 10;
              var mx = 20 * xm - 4.5 * xm * xm;
              mPts.push([-3.0 + xm, yM + mx * scM, 0.3]);
            }
            if (S.diagM > 0.5) mPts.push([1.0, yM + 26 * scM, 0.3]);
            if (S.diagM > 0.82) {
              mPts.push([1.0, yM - 4 * scM, 0.3]);
              mPts.push([3.0, yM, 0.3]);
            } else {
              mPts.push([mPts[mPts.length - 1][0], yM, 0.3]);
            }
            O.push({ k: "line", p: mPts, close: true, color: C.amber, w: 2.4, fill: "rgba(246,190,92," + (0.20 * S.diagM) + ")", alpha: S.diagM });
            O.push({ k: "text", t: "M(2)=+22", p: [-1.0, yM + 0.85, 0.3], color: C.amber, size: 12, box: 1, alpha: S.diagM });
            if (S.diagM > 0.65) {
              O.push({ k: "text", t: "M(4⁻)=+26 kN·m", p: [0.75, yM + 0.96, 0.3], color: C.red, size: 12, box: 1, alpha: S.diagM });
            }
            if (S.jump > 0.01) {
              O.push({ k: "arrow", a: [1.06, yM + 26 * scM, 0.34], b: [1.06, yM - 4 * scM, 0.34], color: C.red, w: 3.0, alpha: S.jump });
              O.push({ k: "text", t: "CCW −30 zıplama!\nM(4⁺) = −4 → M(6) = 0", p: [2.05, yM - 0.38, 0.34], color: C.red, size: 12, box: 1, alpha: S.jump });
            }
          }

          // 3D Kesim düzlemi x = 4⁻ (x = +1.0)
          if (S.slice > 0.01 && S.sec < 0.3) {
            O.push({
              k: "line",
              p: [[1.0, -0.58, -0.45], [1.0, 0.58, -0.45], [1.0, 0.58, 0.45], [1.0, -0.58, 0.45]],
              close: true, color: C.green, w: 2.2, fill: "rgba(95,224,158," + (0.16 * S.slice) + ")", alpha: S.slice
            });
            O.push({ k: "text", t: "Kesim x=4⁻\nV=+2 kN | M=+26 kN·m", p: [1.0, 0.86, 0.3], color: C.green, size: 12, box: 1, alpha: S.slice });
          }

          // I-Profil kesit gerilme dağılımı (Adım 7)
          if (S.sec > 0.01) {
            var xc = 1.0, yc = defl(1.0);
            O.push({ k: "line", p: [[xc, yc, -0.35], [xc, yc, 0.35]], color: C.green, w: 2.4, alpha: S.sec });
            // Üst başlık basma (mavi, içeri -x)
            for (var z = -0.18; z <= 0.19; z += 0.18) {
              O.push({ k: "arrow", a: [xc + 0.68, yc + 0.31, z], b: [xc + 0.04, yc + 0.31, z], color: C.blue, w: 2.4, alpha: S.sec });
              O.push({ k: "arrow", a: [xc + 0.04, yc - 0.31, z], b: [xc + 0.68, yc - 0.31, z], color: C.red, w: 2.4, alpha: S.sec });
            }
            O.push({ k: "arrow", a: [xc + 0.34, yc + 0.16, 0], b: [xc + 0.04, yc + 0.16, 0], color: C.blue, w: 1.8, hs: 7, alpha: S.sec });
            O.push({ k: "arrow", a: [xc + 0.04, yc - 0.16, 0], b: [xc + 0.34, yc - 0.16, 0], color: C.red, w: 1.8, hs: 7, alpha: S.sec });
            O.push({ k: "text", t: "Üst Başlık: −134,0 MPa (Basma)", p: [xc + 0.55, yc + 0.56, 0.1], color: C.blue, size: 13, box: 1, alpha: S.sec });
            O.push({ k: "text", t: "Tarafsız Eksen (σ = 0)", p: [xc + 0.1, yc + 0.04, 0.56], color: C.green, size: 12, box: 1, alpha: S.sec });
            O.push({ k: "text", t: "Alt Başlık: +134,0 MPa (Çekme)", p: [xc + 0.55, yc - 0.56, 0.1], color: C.red, size: 13, box: 1, alpha: S.sec });
          }
        }
      };
    },
    whatif: {
      not: "Tekil moment M₀ değerini değiştir: M₀ küçülürse R_B yukarı dönmeye başlar, büyürse aşağı çekiş artar ve M(4⁻) ile yarışabilir!",
      p0: { w: 9, M0: 30, Sx: 194 },
      sliders: [
        { k: "w", ad: "Yayılı yük w (0–2 m)", min: 3, max: 15, step: 0.5, u: "kN/m" },
        { k: "M0", ad: "CCW Moment M₀ (x=4 m)", min: 0, max: 45, step: 2.5, u: "kN·m" },
        { k: "Sx", ad: "Kesit modülü S_x", min: 120, max: 400, step: 10, u: "×10³ mm³" }
      ],
      solve: function (p) {
        var W = p.w * 2;
        var RB = (W * 1 - p.M0) / 6;
        var RA = W - RB;
        var M2 = ((RA + (RA - W)) / 2) * 2;
        var V24 = RA - W;
        var M4m = M2 + V24 * 2;
        var M4p = M4m - p.M0;
        // Yayılı yük altında iç ekstremum varsa (RA/w < 2)
        var M_in = (RA > 0 && RA / p.w < 2) ? (RA * RA) / (2 * p.w) : 0;
        var Mmax = Math.max(Math.abs(M2), Math.abs(M4m), Math.abs(M4p), Math.abs(M_in));
        var smax = (Mmax * 1e6) / (p.Sx * 1e3);
        return {
          metrics: [
            { ad: "R_A / R_B", val: f2(RA) + " / " + f2(RB) + " kN", accent: false },
            { ad: "|M|_max", val: f2(Mmax) + " kN·m", accent: false },
            { ad: "σ_max", val: f1(smax) + " MPa", accent: true }
          ],
          note: RB < 0
            ? "R_B = " + f2(RB) + " kN negatif: B mesnedi kirişi aşağı doğru tutuyor! Kapanış kontrolü: M(6) = 0 ✓."
            : "M₀ küçük olduğu için R_B = +" + f2(RB) + " kN yukarı itiyor; B mesnedinde ters tepki kalmadı."
        };
      }
    }
  };

  /* ========================================================================
     F6 · SON DERS PROB. 5 — 4 KUVVETLİ DAİRESEL DİREKTE EKSANTRİK BASMA
     ======================================================================== */
  window.PROBLEM_SCENES.F6 = {
    cam: { yaw: -0.68, pitch: 0.44, dist: 8.6, t: [0, 0.15, 0] },
    steps: [
      {
        t: "4 kuvvet birden (simetrik): Moment yok, üniform basma",
        st: { lab: 1, dim: 1, pA: 1, pB: 1, pC: 1, pD: 1, momA: 0, momB: 0, resM: 0, tilt: 0, stress: 1 },
        cam: { yaw: -0.68, pitch: 0.44, dist: 8.6, t: [0, 0.15, 0] },
        h: "Çevredeki 4 noktadan da (A, B, C, D) eşit <b>P = 100 kN</b> basınca yükler birbirini tamamen dengeler! Direk hiç eğilmez; tüm kesit aynı <b>−79,6 MPa</b> basma gerilmesini taşır.",
        f: "a = 40 mm → A = π·40² = 5 026,5 mm²<br>F = 4P = 400 kN → <b>σ = −4P / (πa²) = −79,6 MPa</b> (üniform)",
        why: "Alttaki mavi basma oklarının hepsi eşit boyda: kesitte eğilme sıfır."
      },
      {
        t: "(a) D'deki kuvvet kaldırılıyor! Yük merkezi B'ye kayar",
        st: { lab: 1, dim: 0, pA: 1, pB: 1, pC: 1, pD: 0, momA: 1, momB: 0, resM: 0, tilt: 1, stress: 0.35 },
        cam: { yaw: -0.92, pitch: 0.48, dist: 8.4, t: [0, 0.2, 0] },
        h: "<b>D(+z)</b> kuvvetini sildik! Sağ-sol (A ve C) hâlâ dengede ama arka taraftaki <b>B(−z)</b> artık karşılıksız kaldı. Rijit plaka B yönüne doğru devrilmeye çalışır ve merkezde <b>M<sub>x</sub> = P·a</b> eğilme momenti doğar.",
        f: "Kalan eksenel kuvvet: F = 3P = 300 kN<br>Dengesiz moment: <b>M<sub>x</sub> = P·a = 100 kN × 40 mm = 4 000 N·m</b>",
        why: "Kuvveti çevre noktasından direğin merkezine taşıdığımızda, yanında mutlaka (kuvvet × kol = P·a) eğilme momenti getirir!"
      },
      {
        t: "(a) Süperpozisyon: B kenarında σ_max = −139,3 MPa",
        st: { lab: 1, dim: 0, pA: 1, pB: 1, pC: 1, pD: 0, momA: 1, momB: 0, resM: 0, tilt: 1, stress: 1 },
        cam: { yaw: -1.04, pitch: 0.36, dist: 8.2, t: [0, 0.0, 0] },
        h: "Tabandaki dağılıma bak! Eksenel basma ile eğilme basması <b>B(−z) kenarında toplanır</b> ve kırmızı ok <b>−139,3 MPa</b>'ya fırlar. Karşıdaki D kenarı ise neredeyse yükselir (+19,9 MPa hafif çekme).",
        f: "σ<sub>max</sub> = −3P/(πa²) − (P·a)/(πa³/4) = −7P/(πa²)<br>P/a² = 62,5 MPa → <b>σ<sub>max</sub> = −(7/π)·62,5 = −139,3 MPa</b>",
        why: "Bir kuvvet eksilince toplam yük 4P'den 3P'ye düştü ama gerilme −79,6'dan −139,3 MPa'ya fırladı! Simetriyi bozmak eksenel yükü azaltıp hasar riskini büyütür."
      },
      {
        t: "(b) C ve D birlikte kaldırılıyor! Yalnız A ve B kalır",
        st: { lab: 1, dim: 0, pA: 1, pB: 1, pC: 0, pD: 0, momA: 0, momB: 1, resM: 0, tilt: 1, stress: 0.3 },
        cam: { yaw: -0.54, pitch: 0.52, dist: 8.4, t: [0, 0.2, 0] },
        h: "Şimdi hem <b>C(−x)</b> hem <b>D(+z)</b> kuvvetleri yok! Kalan yalnız <b>A(+x)</b> ve <b>B(−z)</b>. Plaka bu kez iki eksenin tam ortasına, yani A ile B arasındaki 45° yöne doğru eğilir.",
        f: "F = 2P = 200 kN<br>M<sub>x</sub> = P·a &nbsp;(B'den) &nbsp;|&nbsp; M<sub>z</sub> = P·a &nbsp;(A'dan)",
        why: "İki kuvvet birbirine 90° dik iki eksen üzerinde olduğu için iki ayrı dik eğilme momenti üretir."
      },
      {
        t: "(b) Dairesel simetri hilesi: Bileşke M = √2·P·a",
        st: { lab: 1, dim: 0, pA: 1, pB: 1, pC: 0, pD: 0, momA: 0, momB: 1, resM: 1, tilt: 1, stress: 0.5 },
        cam: { yaw: -0.45, pitch: 0.62, dist: 8.0, t: [0, 0.35, 0] },
        h: "Dikdörtgen kesit olsaydı eğik eğilme yapardık. Ama <b>daire her yönde simetriktir</b> (I<sub>x</sub> = I<sub>z</sub> = πa⁴/4)! İki dik momenti tek bileşke vektörde toplayıp klasik tek eksenli eğilme formülüne koyabiliriz.",
        f: "<b>M = √(M<sub>x</sub>² + M<sub>z</sub>²) = √((Pa)² + (Pa)²) = √2 · P · a</b>",
        why: "Bu yöntem SADECE dairesel veya kare gibi tüm eksenlerde atalet momenti eşit (veya aynı) kesitlerde doğrudur; dairede sınır nokta her zaman r = a uzaklıktadır."
      },
      {
        t: "(b) Maksimum basma 45° noktada: σ_max = −152,3 MPa",
        st: { lab: 1, dim: 0, pA: 1, pB: 1, pC: 0, pD: 0, momA: 0, momB: 0.4, resM: 1, tilt: 1, stress: 1 },
        cam: { yaw: -0.62, pitch: 0.38, dist: 8.2, t: [0, 0.05, 0] },
        h: "Toplam yük <b>2P</b>'ye düşmüşken bile A ile B arasındaki 45° köşede kırmızı basma oku <b>−152,3 MPa</b>'ya ulaşır (simetrik 4 kuvvetli hâlin neredeyse 2 katı!).",
        f: "σ<sub>max</sub> = −2P/(πa²) − (√2·P·a)/(πa³/4) = −[(2 + 4√2)/π]·(P/a²)<br><b>σ<sub>max</sub> = −2,4373 × 62,5 = −152,3 MPa</b>",
        why: "Mühendislik dersi: Dört cıvatalı veya dört ayaklı bir kolonda karşılıklı iki yükü sökmek, toplam yükü yarıya indirse de gerilmeyi iki katına çıkarır!"
      }
    ],
    scene: function (view) {
      var Rcol = 0.88, Hcol = 2.7, Rcap = 1.12;
      // Ağır taban bloğu
      view.add(E3.box(3.3, 0.34, 3.3), { color: C.wall, pos: [0, -1.72, 0] });
      // Dairesel kolon
      view.add(E3.cyl(Rcol, Hcol, 36, "y"), { color: C.steel, pos: [0, -0.20, 0] });
      // Üst rijit dairesel plaka (eğilme ile tilt edecek)
      var cap = view.add(E3.cyl(Rcap, 0.22, 36, "y"), { color: C.alu, pos: [0, 1.26, 0] });

      var def = { lab: 0, dim: 0, pA: 0, pB: 0, pC: 0, pD: 0, momA: 0, momB: 0, resM: 0, tilt: 0, stress: 0 };
      return {
        def: def,
        apply: function (S, time, v) {
          var O = v.ov;
          var ex = S.ex || 0;
          var tAng = S.tilt * (0.09 + 0.22 * ex);

          // Kalan kuvvet yönüne göre plaka eğilmesi:
          // pD=0, pC=1 → B(-z) ağır basar → rx < 0
          // pC=0, pD=0 → A(+x) ve B(-z) ağır basar → rx < 0 ve rz < 0
          var wZ = S.pB - S.pD; // +1 iken -z tarafına eğilir
          var wX = S.pA - S.pC; // +1 iken +x tarafına eğilir
          var mag = Math.hypot(wX, wZ) || 1;
          var rx = -tAng * (wZ / mag);
          var rz = -tAng * (wX / mag);
          cap.rot = [rx, 0, rz];

          var pts = [
            { k: "A", x: Rcol, z: 0, a: S.pA, col: C.green, txt: "A (+x): P" },
            { k: "B", x: 0, z: -Rcol, a: S.pB, col: C.green, txt: "B (−z): P" },
            { k: "C", x: -Rcol, z: 0, a: S.pC, col: C.amber, txt: "C (−x): P" },
            { k: "D", x: 0, z: Rcol, a: S.pD, col: C.red, txt: "D (+z): P" }
          ];

          for (var i = 0; i < pts.length; i++) {
            var q = pts[i];
            var dyTilt = q.x * rz - q.z * rx;
            var yBase = 1.37 + dyTilt * 0.7;
            if (q.a > 0.05) {
              O.push({
                k: "arrow",
                a: [q.x, yBase + 1.05, q.z],
                b: [q.x, yBase + 0.04, q.z],
                color: C.red, w: 3.0, hs: 12, alpha: q.a
              });
              if (S.lab > 0.01) {
                O.push({ k: "text", t: q.txt, p: [q.x * 1.25, yBase + 1.22, q.z * 1.25], color: q.col, size: 12, box: 1, alpha: q.a * S.lab });
              }
            } else if (S.lab > 0.01) {
              O.push({
                k: "arrow",
                a: [q.x, yBase + 0.85, q.z],
                b: [q.x, yBase + 0.08, q.z],
                color: C.dim, w: 1.4, dash: [4, 4], hs: 8, alpha: 0.42
              });
              O.push({ k: "text", t: q.k + " (YOK)", p: [q.x * 1.22, yBase + 0.96, q.z * 1.22], color: C.dim, size: 11, box: 1, alpha: 0.85 });
            }
          }

          if (S.dim > 0.01) {
            O.push({ k: "dim", a: [0, 1.38, 0], b: [Rcol, 1.38, 0], off: [0, 0.22, 0.22], t: "a = 40 mm", alpha: S.dim });
          }

          // Moment vektörleri (sağ el kuralı: B(-z) → M_x = -Pa, A(+x) → M_z = -Pa)
          if (S.momA > 0.01) {
            O.push({ k: "arrow", a: [0, 1.45, 0], b: [-1.35, 1.45, 0], color: C.amber, w: 3.0, label: "M_x = −P·a", lp: [-1.55, 1.65, 0], alpha: S.momA });
          }
          if (S.momB > 0.01) {
            O.push({ k: "arrow", a: [0, 1.45, 0], b: [-1.2, 1.45, 0], color: C.amber, w: 2.6, label: "M_x = −Pa", lp: [-1.38, 1.65, 0], alpha: S.momB });
            O.push({ k: "arrow", a: [0, 1.45, 0], b: [0, 1.45, -1.2], color: C.blue, w: 2.6, label: "M_z = −Pa", lp: [0, 1.65, -1.4], alpha: S.momB });
          }
          if (S.resM > 0.01) {
            O.push({ k: "arrow", a: [0, 1.48, 0], b: [-1.25, 1.48, -1.25], color: C.green, w: 3.4, label: "Bileşke M = √2·P·a", lp: [-1.45, 1.82, -1.45], alpha: S.resM });
          }

          // Alt taban gerilme dağılımı halkası (16 ok: σ(θ) = -F/A - M·(r cos)/I)
          if (S.stress > 0.01) {
            var nF = S.pA + S.pB + S.pC + S.pD;
            var dirX = wX, dirZ = -wZ; // max basma yönü (A:+x, B:-z)
            var mNorm = Math.hypot(dirX, dirZ);
            var ux = mNorm > 0 ? dirX / mNorm : 0;
            var uz = mNorm > 0 ? dirZ / mNorm : 0;
            var scS = 0.0046; // MPa -> ok boyu
            var P0 = 62.5 / Math.PI; // P/(pi*a^2) = 19.89 MPa

            for (var k = 0; k < 16; k++) {
              var th = 2 * Math.PI * k / 16;
              var cx = Math.cos(th), cz = Math.sin(th);
              var px = Rcol * cx, pz = Rcol * cz;
              var proj = cx * ux + cz * uz; // +1 max basma tarafında
              var sig = -nF * P0 - 4 * mNorm * P0 * proj; // MPa
              var len = Math.max(0.08, Math.abs(sig) * scS);
              var isPeak = sig < -110 && proj > 0.88;
              var col = sig > 0 ? C.green : (isPeak ? C.red : C.blue);
              var y0 = -1.52;
              if (sig <= 0) {
                O.push({ k: "arrow", a: [px, y0 + len, pz], b: [px, y0, pz], color: col, w: isPeak ? 3.2 : 1.9, hs: isPeak ? 10 : 7, alpha: S.stress });
              } else {
                O.push({ k: "arrow", a: [px, y0, pz], b: [px, y0 + len, pz], color: col, w: 1.9, hs: 7, alpha: S.stress });
              }
            }
            var peakTxt = nF > 3.5 ? "Üniform: −79,6 MPa" : (nF > 2.5 ? "σ_max = −139,3 MPa (B)" : "σ_max = −152,3 MPa (45°)");
            var peakCol = nF > 3.5 ? C.blue : C.red;
            O.push({ k: "text", t: peakTxt, p: [ux * 1.45, -1.15, uz * 1.45], color: peakCol, size: 13, box: 1, alpha: S.stress });
          }
        }
      };
    },
    whatif: {
      not: "Tekil yük P'yi veya direk yarıçapı a'yı değiştir: yarıçapı biraz büyütmek alanın karesi (a²) yüzünden her üç gerilmeyi de hızla düşürür!",
      p0: { P: 100, a: 40 },
      sliders: [
        { k: "P", ad: "Her bir kuvvet P", min: 40, max: 160, step: 5, u: "kN" },
        { k: "a", ad: "Direk yarıçapı a", min: 25, max: 60, step: 1, u: "mm" }
      ],
      solve: function (p) {
        var Pn = p.P * 1000;
        var A = Math.PI * p.a * p.a;
        var W = Math.PI * Math.pow(p.a, 3) / 4;
        var s4 = -4 * Pn / A;
        var sa = -3 * Pn / A - (Pn * p.a) / W;
        var sb = -2 * Pn / A - (Math.SQRT2 * Pn * p.a) / W;
        var ratio = Math.abs(sb / s4);
        return {
          metrics: [
            { ad: "4 Kuvvet (Simetrik)", val: f1(s4) + " MPa", accent: false },
            { ad: "(a) D Yok", val: f1(sa) + " MPa", accent: false },
            { ad: "(b) C & D Yok", val: f1(sb) + " MPa", accent: true },
            { ad: "Artış Oranı (b / 4K)", val: f2(ratio) + "×", accent: false }
          ],
          note: "Simetri bozulunca toplam yük 4P'den 2P'ye yarıya inse bile maksimum basma gerilmesi her zaman tam " + f2(ratio) + " katına çıkar!"
        };
      }
    }
  };
})();

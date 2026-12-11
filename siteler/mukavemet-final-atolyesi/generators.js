(function () {
  "use strict";

  // ---------- Yardımcı Fonksiyonlar ----------
  function randInt(min, max, step) {
    var st = step || 1;
    var count = Math.floor((max - min) / st) + 1;
    return min + Math.floor(Math.random() * count) * st;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function round(val, dec) {
    var d = dec === undefined ? 2 : dec;
    var f = Math.pow(10, d);
    var r = Math.round((val + Number.EPSILON) * f) / f;
    return Object.is(r, -0) ? 0 : r;
  }

  function fmt(val, dec) {
    var d = dec === undefined ? 2 : dec;
    var r = round(val, d);
    var s = d > 0 ? r.toFixed(d).replace(/\.?0+$/, "") : String(r);
    return s.replace(".", ",");
  }

  function fmtSigned(val, dec) {
    var r = round(val, dec === undefined ? 2 : dec);
    var s = fmt(Math.abs(r), dec);
    if (r > 0) return "+" + s;
    if (r < 0) return "−" + s;
    return "0";
  }

  function parseUserNumber(raw) {
    if (raw === null || raw === undefined) return NaN;
    var s = String(raw).trim().replace(/[\u2212\u2013]/g, "-").replace(/\s+/g, "");
    if (!s) return NaN;
    var hasComma = s.indexOf(",") !== -1;
    var hasDot = s.indexOf(".") !== -1;
    if (hasComma && hasDot) {
      if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
        s = s.replace(/\./g, "").replace(",", ".");
      } else {
        s = s.replace(/,/g, "");
      }
    } else if (hasComma) {
      var commas = s.match(/,/g);
      if (commas && commas.length === 1) {
        s = s.replace(",", ".");
      } else {
        return NaN;
      }
    }
    if (!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(s)) return NaN;
    var v = Number(s);
    return Number.isFinite(v) ? v : NaN;
  }

  // ---------- Cevap Kontrolü ----------
  function checkField(field, raw) {
    if (!field || typeof field.ans !== "number" || !Number.isFinite(field.ans)) {
      return { ok: false, msg: "Geçersiz alan tanımı.", trap: null };
    }
    if (raw === null || raw === undefined || String(raw).trim() === "") {
      return { ok: false, msg: "Bir sayısal değer girin.", trap: null };
    }
    var v = parseUserNumber(raw);
    if (!Number.isFinite(v)) {
      return {
        ok: false,
        msg: "Geçerli bir sayı girin (ör. 12,5 veya -45.2).",
        trap: null
      };
    }

    var ans = field.ans;
    var tol = typeof field.tol === "number" ? field.tol : 0.025;
    var absTol =
      typeof field.absTol === "number"
        ? field.absTol
        : Math.abs(ans) < 1
        ? 0.002
        : 0.2;

    var diff = Math.abs(v - ans);
    var allowed = Math.max(absTol, Math.abs(ans) * tol);

    if (diff <= allowed) {
      return {
        ok: true,
        msg: "Doğru! (" + fmt(ans, 4) + (field.unit ? " " + field.unit : "") + ")",
        trap: null
      };
    }

    // Yaygın öğrenci tuzaklarını tara
    var trapMsg = null;
    if (Array.isArray(field.traps)) {
      for (var i = 0; i < field.traps.length; i++) {
        var t = field.traps[i];
        if (!t) continue;
        if (typeof t.fn === "function") {
          if (t.fn(v, ans)) {
            trapMsg = t.msg;
            break;
          }
        } else if (typeof t.val === "number" && Number.isFinite(t.val)) {
          var trapAllowed = Math.max(absTol, Math.abs(t.val) * Math.max(tol, 0.03));
          if (Math.abs(v - t.val) <= trapAllowed) {
            trapMsg = t.msg;
            break;
          }
        }
      }
    }

    if (trapMsg) {
      return {
        ok: false,
        msg: "Yaygın hata yakalandı: " + trapMsg,
        trap: trapMsg
      };
    }

    return {
      ok: false,
      msg: "Değer beklenen aralıkta değil. Formül, işaret ve birim dönüşümlerini kontrol et.",
      trap: null
    };
  }

  // ---------- 10 FİNAL SORU ÜRETECİ ----------
  var GENERATORS = [
    // 1. mohr-asal
    {
      id: "mohr-asal",
      ad: "Mohr Çemberi · Asal Gerilmeler",
      konuId: "k1",
      etiket: "K1 · Mohr",
      ozet: "Verilen σx, σy, τxy için σ_max, σ_min ve τ_max hesapla",
      make: function () {
        var sx = randInt(40, 140, 10);
        var sy = randInt(-80, 60, 10);
        var txy = randInt(20, 80, 10);

        var sAvg = (sx + sy) / 2;
        var dx = (sx - sy) / 2;
        var R = Math.sqrt(dx * dx + txy * txy);
        var smax = sAvg + R;
        var smin = sAvg - R;
        var tmax = R;

        // Tuzak değerleri
        var R_no2 = Math.sqrt((sx - sy) * (sx - sy) + txy * txy);
        var R_noSqrt = dx * dx + txy * txy;
        var R_wrongSign = Math.sqrt(Math.pow((sx - Math.abs(sy)) / 2, 2) + txy * txy);
        var sAvg_wrongSign = (sx + Math.abs(sy)) / 2;

        var smaxTraps = [
          {
            val: sAvg + R_no2,
            msg: "Mohr yarıçapı R formülünde ((σx − σy)/2)² içindeki '/2'yi unuttun!"
          },
          {
            val: sAvg + R_noSqrt,
            msg: "Karekök almayı unuttun! R = √[((σx − σy)/2)² + τxy²] olmalı."
          },
          {
            val: sx + sy + R,
            msg: "Merkez gerilmesi σ_ort = (σx + σy)/2'dir; '/2'yi unuttun."
          }
        ];
        var sminTraps = [
          {
            val: sAvg - R_no2,
            msg: "Mohr yarıçapı R formülünde ((σx − σy)/2)² içindeki '/2'yi unuttun!"
          },
          {
            val: sAvg - R_noSqrt,
            msg: "Karekök almayı unuttun! R = √[((σx − σy)/2)² + τxy²] olmalı."
          },
          {
            fn: function (v) {
              return smin < -0.5 && Math.abs(v - Math.abs(smin)) <= Math.max(0.3, Math.abs(smin) * 0.03);
            },
            msg: "σ_min basma gerilmesi olduğu için eksi (−) işaretiyle girilmelidir!"
          }
        ];
        var tmaxTraps = [
          {
            val: R_no2,
            msg: "R formülünde ((σx − σy)/2)² içindeki '/2'yi unuttun!"
          },
          {
            val: R_noSqrt,
            msg: "Karekök almayı unuttun! τ_max = R = √[((σx − σy)/2)² + τxy²]."
          },
          {
            val: 2 * R,
            msg: "2R (çap) hesapladın! Düzlem içi maksimum kayma τ_max = R = (σ_max − σ_min)/2'dir."
          },
          {
            val: Math.abs(dx) + txy,
            msg: "Pisagor yerine doğrudan toplama yaptın: R = √[((σx − σy)/2)² + τxy²]."
          }
        ];

        if (sy < 0) {
          smaxTraps.push({
            val: sAvg + R_wrongSign,
            msg: "σy negatif (−) iken (σx − σy) = σx + |σy| olur; eksi-eksi artı kuralını atladın!"
          });
          smaxTraps.push({
            val: sAvg_wrongSign + R,
            msg: "Merkez σ_ort = (σx + σy)/2 hesabında σy'nin eksi işaretini artı aldın!"
          });
          sminTraps.push({
            val: sAvg - R_wrongSign,
            msg: "σy negatif (−) iken (σx − σy) = σx + |σy| olur; işaret hatası yaptın!"
          });
          sminTraps.push({
            val: sAvg_wrongSign - R,
            msg: "Merkez σ_ort = (σx + σy)/2 hesabında σy'nin eksi işaretini artı aldın!"
          });
          tmaxTraps.push({
            val: R_wrongSign,
            msg: "σy negatif (−) iken (σx − σy)/2 = (σx + |σy|)/2 olur; işaret hatası yaptın!"
          });
        }

        return {
          soru:
            "Bir düzlem gerilme elemanında gerilme bileşenleri " +
            "<strong>σ<sub>x</sub> = " + fmt(sx, 0) + " MPa</strong>, " +
            "<strong>σ<sub>y</sub> = " + fmt(sy, 0) + " MPa</strong> ve " +
            "<strong>τ<sub>xy</sub> = " + fmt(txy, 0) + " MPa</strong> olarak verilmiştir.<br>" +
            "Mohr Çemberi yardımıyla düzlem içi asal gerilmeleri (<strong>σ<sub>max</sub>, σ<sub>min</sub></strong>) " +
            "ve düzlem içi maksimum kayma gerilmesini (<strong>τ<sub>max</sub></strong>) hesaplayın.",
          ipucu:
            "Önce Mohr çemberinin merkezini σ<sub>ort</sub> = (σ<sub>x</sub> + σ<sub>y</sub>)/2 ve yarıçapını " +
            "R = √[((σ<sub>x</sub> − σ<sub>y</sub>)/2)² + τ<sub>xy</sub>²] olarak bul. σ<sub>y</sub> negatifse (−)(−) = (+) olduğuna dikkat et!",
          fields: [
            {
              id: "smax",
              label: "σ_max (MPa)",
              unit: "MPa",
              ans: round(smax, 2),
              tol: 0.025,
              absTol: 0.3,
              traps: smaxTraps
            },
            {
              id: "smin",
              label: "σ_min (MPa)",
              unit: "MPa",
              ans: round(smin, 2),
              tol: 0.025,
              absTol: 0.3,
              traps: sminTraps
            },
            {
              id: "tmax",
              label: "τ_max (MPa)",
              unit: "MPa",
              ans: round(tmax, 2),
              tol: 0.025,
              absTol: 0.3,
              traps: tmaxTraps
            }
          ],
          cozum: [
            "Adım 1 (Merkez): σ_ort = (σx + σy) / 2 = (" + sx + " + (" + sy + ")) / 2 = " + fmt(sAvg, 2) + " MPa.",
            "Adım 2 (Yarıçap): (σx − σy) / 2 = (" + sx + " − (" + sy + ")) / 2 = " + fmt(dx, 2) + " MPa.",
            "Adım 3 (R): R = √(" + fmt(dx, 2) + "² + " + txy + "²) = √(" + fmt(dx * dx + txy * txy, 2) + ") = " + fmt(R, 2) + " MPa.",
            "Sonuç: σ_max = " + fmt(sAvg, 2) + " + " + fmt(R, 2) + " = " + fmt(smax, 2) + " MPa; " +
              "σ_min = " + fmt(sAvg, 2) + " − " + fmt(R, 2) + " = " + fmt(smin, 2) + " MPa; " +
              "τ_max = R = " + fmt(tmax, 2) + " MPa."
          ]
        };
      }
    },

    // 2. hooke-3d
    {
      id: "hooke-3d",
      ad: "3B Hooke Yasası · Levha Uzamaları",
      konuId: "k2",
      etiket: "K2 · 3B Hooke",
      ozet: "Düzlem gerilme altında dikdörtgen levhanın kenar ve köşegen uzamalarını hesapla",
      make: function () {
        var a, b, sx, sz, E, nu, ex, ez;
        // Köşegen tuzağının net ayrışması ve birim şekil değiştirmelerin net olması için güvenli seçim
        for (var k = 0; k < 50; k++) {
          a = randInt(80, 160, 10);
          b = randInt(60, 120, 10);
          sx = randInt(80, 180, 10);
          sz = randInt(60, 160, 10);
          E = pick([70, 100, 110, 200, 210]);
          nu = pick([0.28, 0.3, 0.32, 0.33, 0.35]);
          if (Math.abs(sx - sz) >= 50 && Math.abs(sx - nu * sz) >= 20 && Math.abs(sz - nu * sx) >= 15) {
            break;
          }
        }

        var Empa = E * 1000;
        ex = (sx - nu * sz) / Empa;
        ez = (sz - nu * sx) / Empa;
        var dAB = a * ex;
        var dBC = b * ez;
        var Lac = Math.sqrt(a * a + b * b);
        var dAC = (a * dAB + b * dBC) / Lac;

        // Tuzaklar
        var dAB_noPoi = (a * sx) / Empa;
        var dAB_plusPoi = (a * (sx + nu * sz)) / Empa;
        var dAB_no1000 = (a * (sx - nu * sz)) / E;

        var dBC_noPoi = (b * sz) / Empa;
        var dBC_plusPoi = (b * (sz + nu * sx)) / Empa;
        var dBC_no1000 = (b * (sz - nu * sx)) / E;

        var dAC_pyth = Math.sqrt(dAB * dAB + dBC * dBC);
        var dAC_sum = dAB + dBC;
        var dAC_no1000 = dAC * 1000;

        return {
          soru:
            "Boyutları <strong>a = " + a + " mm</strong> (AB kenarı, x doğrultusu) ve " +
            "<strong>b = " + b + " mm</strong> (BC kenarı, z doğrultusu) olan ince dikdörtgen ABCD levhası " +
            "düzlem gerilme (σ<sub>y</sub> = 0) altındadır.<br>" +
            "Levhaya <strong>σ<sub>x</sub> = " + sx + " MPa</strong> ve <strong>σ<sub>z</sub> = " + sz + " MPa</strong> " +
            "çekme gerilmeleri etki etmektedir. Malzeme sabitleri <strong>E = " + E + " GPa</strong> ve " +
            "<strong>ν = " + fmt(nu, 2) + "</strong> olduğuna göre:<br>" +
            "AB kenarı uzaması <strong>δ<sub>AB</sub></strong>, BC kenarı uzaması <strong>δ<sub>BC</sub></strong> " +
            "ve AC köşegeni uzaması <strong>δ<sub>AC</sub></strong> değerlerini (mm) hesaplayın.",
          ipucu:
            "3B Hooke: ε<sub>x</sub> = (σ<sub>x</sub> − ν·σ<sub>z</sub>)/E ve ε<sub>z</sub> = (σ<sub>z</sub> − ν·σ<sub>x</sub>)/E (E'yi MPa için ×1000 yap). " +
            "Köşegen uzaması Pisagor değil, küçük şekil değiştirme projeksiyonudur: δ<sub>AC</sub> = (a·δ<sub>AB</sub> + b·δ<sub>BC</sub>) / √(a² + b²).",
          fields: [
            {
              id: "dAB",
              label: "δ_AB (mm)",
              unit: "mm",
              ans: round(dAB, 4),
              tol: 0.03,
              absTol: 0.002,
              traps: [
                {
                  val: dAB_noPoi,
                  msg: "Poisson etkisini (−ν·σ_z) unuttun! İki eksenli gerilmede ε_x = (σ_x − ν·σ_z)/E olur."
                },
                {
                  val: dAB_plusPoi,
                  msg: "Poisson teriminin işareti eksidir (−ν·σ_z); bir yöndeki çekme dik yönde büzülme yapar."
                },
                {
                  val: dAB_no1000,
                  msg: "Birim hatası! E değeri GPa verilmiş; MPa'ya çevirmek için ×1000 yapmalısın."
                }
              ]
            },
            {
              id: "dBC",
              label: "δ_BC (mm)",
              unit: "mm",
              ans: round(dBC, 4),
              tol: 0.03,
              absTol: 0.002,
              traps: [
                {
                  val: dBC_noPoi,
                  msg: "Poisson etkisini (−ν·σ_x) unuttun! ε_z = (σ_z − ν·σ_x)/E olmalı."
                },
                {
                  val: dBC_plusPoi,
                  msg: "Poisson terimi (−ν·σ_x) eksi işaretlidir, artı değil."
                },
                {
                  val: dBC_no1000,
                  msg: "Birim hatası! E değerini GPa'dan MPa'ya (×1000) çevirmeyi unuttun."
                }
              ]
            },
            {
              id: "dAC",
              label: "δ_AC (mm)",
              unit: "mm",
              ans: round(dAC, 4),
              tol: 0.03,
              absTol: 0.002,
              traps: [
                {
                  val: dAC_pyth,
                  msg: "Klasik tuzak! Köşegen uzaması √(δ_AB² + δ_BC²) DEĞİLDİR! Doğrusu: δ_AC = (a·δ_AB + b·δ_BC) / √(a² + b²)."
                },
                {
                  val: dAC_sum,
                  msg: "Kenar uzamaları doğrudan toplanmaz; köşegen doğrultusuna izdüşüm alınmalıdır."
                },
                {
                  val: dAC_no1000,
                  msg: "E için GPa → MPa (×1000) dönüşümünü atladın."
                }
              ]
            }
          ],
          cozum: [
            "Adım 1 (Birim): E = " + E + " GPa = " + Empa + " MPa.",
            "Adım 2 (Birim Şekil Değiştirmeler): ε_x = (" + sx + " − " + fmt(nu, 2) + "·" + sz + ") / " + Empa + " = " + (ex * 1e6).toFixed(1).replace(".", ",") + "×10⁻⁶; " +
              "ε_z = (" + sz + " − " + fmt(nu, 2) + "·" + sx + ") / " + Empa + " = " + (ez * 1e6).toFixed(1).replace(".", ",") + "×10⁻⁶.",
            "Adım 3 (Kenar Uzamaları): δ_AB = a·ε_x = " + a + "·ε_x = " + fmt(dAB, 4) + " mm; " +
              "δ_BC = b·ε_z = " + b + "·ε_z = " + fmt(dBC, 4) + " mm.",
            "Sonuç (Köşegen): L_AC = √(" + a + "² + " + b + "²) = " + fmt(Lac, 2) + " mm → " +
              "δ_AC = (" + a + "·" + fmt(dAB, 4) + " + " + b + "·" + fmt(dBC, 4) + ") / " + fmt(Lac, 2) + " = " + fmt(dAC, 4) + " mm."
          ]
        };
      }
    },

    // 3. kayma-G
    {
      id: "kayma-G",
      ad: "Kayma Modülü G ve Kesit Boyutlandırma",
      konuId: "k3",
      etiket: "K3 · Kayma G",
      ozet: "E ve ν ile G'yi bul, verilen kayma yerdeğiştirmesi δ için gereken yüksekliği hesapla",
      make: function () {
        var L = randInt(120, 240, 20);
        var a = randInt(15, 35, 5);
        var V = randInt(40, 120, 10);
        var delta = pick([0.1, 0.12, 0.15, 0.2, 0.25]);
        var E = pick([70, 100, 110, 200]);
        var nu = pick([0.28, 0.3, 0.32, 0.33, 0.35]);

        var Empa = E * 1000;
        var G = Empa / (2 * (1 + nu));
        var Vn = V * 1000;
        // tau = V / (a*h) = G * (delta / L) => h = (V * L) / (G * a * delta)
        var h = (Vn * L) / (G * a * delta);

        // Tuzaklar
        var G_minus = Empa / (2 * (1 - nu));
        var G_no1000 = E / (2 * (1 + nu));
        var G_no2 = Empa / (1 + nu);

        var h_no1000 = h / 1000;
        var h_wrongG = (Vn * L) / (G_minus * a * delta);
        var h_invGamma = (Vn * delta) / (G * a * L);

        return {
          soru:
            "İki paralel rijit plaka arasına yapıştırılmış dikdörtgen prizma şeklindeki bir bloğun plakalar arası kesme boyu " +
            "<strong>L = " + L + " mm</strong>, kalınlığı <strong>a = " + a + " mm</strong> ve yüksekliği <strong>h</strong>'dır " +
            "(kesme alanı <strong>A = a · h</strong>).<br>" +
            "Üst plakaya paralel <strong>V = " + V + " kN</strong> kesme kuvveti uygulandığında üst yüzey " +
            "<strong>δ = " + fmt(delta, 2) + " mm</strong> yatay kayma yerdeğiştirmesi yapmaktadır (γ = δ / L).<br>" +
            "Malzeme <strong>E = " + E + " GPa</strong> ve <strong>ν = " + fmt(nu, 2) + "</strong> olduğuna göre " +
            "kayma modülü <strong>G (MPa)</strong> ve gereken yükseklik <strong>h (mm)</strong> değerlerini hesaplayın.",
          ipucu:
            "İzotrop malzemede G = E / [2(1 + ν)]. Sonra kayma Hooke yasasını kur: τ = V / (a·h) = G · (δ / L).",
          fields: [
            {
              id: "G",
              label: "G (MPa)",
              unit: "MPa",
              ans: round(G, 1),
              tol: 0.025,
              absTol: 5,
              traps: [
                {
                  val: G_minus,
                  msg: "Formül hatası! G = E / [2(1 + ν)] olmalı; sen paydada 2(1 − ν) kullandın."
                },
                {
                  val: G_no1000,
                  msg: "Birim hatası! G değerini GPa bıraktın; MPa için ×1000 yapmalısın."
                },
                {
                  val: G_no2,
                  msg: "Paydadaki '2' çarpanını unuttun: G = E / [2(1 + ν)]."
                }
              ]
            },
            {
              id: "h",
              label: "Gereken h (mm)",
              unit: "mm",
              ans: round(h, 2),
              tol: 0.025,
              absTol: 0.3,
              traps: [
                {
                  val: h_no1000,
                  msg: "Birim hatası! V kuvvetini kN'dan N'a (×1000) çevirmeyi unuttun."
                },
                {
                  val: h_wrongG,
                  msg: "G hesabında 2(1 − ν) kullandığın için h yanlış çıktı; doğrusu 2(1 + ν)."
                },
                {
                  val: h_invGamma,
                  msg: "Kayma açısı γ = δ / L bağlantısını ters yerleştirdin; h = (V · L) / (G · a · δ) olmalı."
                }
              ]
            }
          ],
          cozum: [
            "Adım 1 (Kayma Modülü): G = E / [2(1 + ν)] = " + Empa + " / [2·(1 + " + fmt(nu, 2) + ")] = " + fmt(G, 1) + " MPa.",
            "Adım 2 (Kayma Açısı): γ = δ / L = " + fmt(delta, 2) + " / " + L + " = " + (delta / L).toExponential(3).replace(".", ",") + " rad.",
            "Adım 3 (Denge): τ = V / (a·h) = G·γ ⇒ h = (V · L) / (G · a · δ).",
            "Sonuç: h = (" + Vn + " · " + L + ") / (" + fmt(G, 1) + " · " + a + " · " + fmt(delta, 2) + ") = " + fmt(h, 2) + " mm."
          ]
        };
      }
    },

    // 4. burulma-bosluklu
    {
      id: "burulma-bosluklu",
      ad: "Burulma · İçi Boş Mil",
      konuId: "k4",
      etiket: "K4 · Boşluklu Mil",
      ozet: "Dış çap D ve iç çap d verilen içi boş milde τ_max ve burulma açısı φ (derece) hesapla",
      make: function () {
        var D = randInt(40, 90, 5);
        var ratio = pick([0.5, 0.6, 0.65, 0.7, 0.75]);
        var d = Math.round(D * ratio);
        var Lm = pick([1.0, 1.2, 1.5, 1.8, 2.0, 2.5, 3.0]);
        var Ggpa = pick([27, 40, 77, 80]);
        var Tknm = pick([1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0, 6.0]);

        var L = Lm * 1000;
        var G = Ggpa * 1000;
        var T = Tknm * 1e6;
        var c = D / 2;
        var J = (Math.PI / 32) * (Math.pow(D, 4) - Math.pow(d, 4));
        var tauMax = (T * c) / J;
        var phiRad = (T * L) / (G * J);
        var phiDeg = phiRad * (180 / Math.PI);

        // Tuzaklar
        var J_cubed = (Math.PI / 32) * (Math.pow(D, 3) - Math.pow(d, 3));
        var J_solid = (Math.PI / 32) * Math.pow(D, 4);
        var J_diff4 = (Math.PI / 32) * Math.pow(D - d, 4);

        return {
          soru:
            "Dış çapı <strong>D = " + D + " mm</strong>, iç çapı <strong>d = " + d + " mm</strong> ve boyu " +
            "<strong>L = " + fmt(Lm, 1) + " m</strong> olan içi boş dairesel mil, " +
            "<strong>T = " + fmt(Tknm, 1) + " kN·m</strong> burulma momenti taşımaktadır.<br>" +
            "Mil malzemesinin kayma modülü <strong>G = " + Ggpa + " GPa</strong> olduğuna göre " +
            "maksimum kayma gerilmesi <strong>τ<sub>max</sub> (MPa)</strong> ve toplam burulma açısı " +
            "<strong>φ (derece)</strong> değerlerini hesaplayın.",
          ipucu:
            "İçi boş milde polar atalet momenti J = (π/32)·(D⁴ − d⁴)'tür (eğilmedeki π/64 ile karıştırma!). " +
            "φ = T·L / (G·J) formülü RADYAN verir; dereceye çevirmek için ×(180/π) yap.",
          fields: [
            {
              id: "tmax",
              label: "τ_max (MPa)",
              unit: "MPa",
              ans: round(tauMax, 2),
              tol: 0.025,
              absTol: 0.3,
              traps: [
                {
                  val: tauMax * 2,
                  msg: "Cevabın tam 2 kat fazla! Ya c = D/2 yerine çap D aldın, ya da polar J (π/32) yerine eğilme I (π/64) kullandın."
                },
                {
                  val: tauMax * 4,
                  msg: "Hem c = D/2 yerine D aldın hem de π/32 yerine π/64 kullandın (4 kat hata)."
                },
                {
                  val: (T * c) / J_cubed,
                  msg: "Üs hatası! Polar atalet momentinde çapların 4. kuvveti alınır: (D⁴ − d⁴), sen (D³ − d³) yazdın."
                },
                {
                  val: (T * c) / J_solid,
                  msg: "İç çapı (d⁴) çıkarmayı unuttun! İçi boş milde J = (π/32)(D⁴ − d⁴) olmalı."
                },
                {
                  val: (T * c) / J_diff4,
                  msg: "(D − d)⁴ değil, (D⁴ − d⁴) olmalı!"
                }
              ]
            },
            {
              id: "phi",
              label: "Burulma açısı φ (derece)",
              unit: "derece",
              ans: round(phiDeg, 2),
              tol: 0.025,
              absTol: 0.05,
              traps: [
                {
                  val: phiRad,
                  msg: "Birim hatası! Bulduğun değer RADYAN cinsinden; derece için ×(180/π) yapmalısın."
                },
                {
                  val: phiDeg * 2,
                  msg: "Polar atalet momentinde π/32 yerine π/64 (eğilme I) kullandın!"
                },
                {
                  val: ((T * L) / (G * J_cubed)) * (180 / Math.PI),
                  msg: "J formülünde (D³ − d³) değil (D⁴ − d⁴) kullanılır."
                },
                {
                  val: phiDeg / 1000,
                  msg: "L (m → mm) veya T (kN·m → N·mm) birim dönüşümünde 1000 çarpanı eksik."
                }
              ]
            }
          ],
          cozum: [
            "Adım 1 (Birimler): T = " + fmt(Tknm, 1) + "×10⁶ N·mm, L = " + L + " mm, G = " + G + " MPa, c = D/2 = " + fmt(c, 1) + " mm.",
            "Adım 2 (Polar Atalet Momenti): J = (π/32)·(" + D + "⁴ − " + d + "⁴) = " + fmt(J / 1e6, 3) + "×10⁶ mm⁴.",
            "Adım 3 (Gerilme): τ_max = T·c / J = (" + T + " · " + fmt(c, 1) + ") / " + fmt(J, 0) + " = " + fmt(tauMax, 2) + " MPa.",
            "Sonuç (Açı): φ = T·L / (G·J) = " + fmt(phiRad, 5) + " rad = " + fmt(phiRad, 5) + " · (180/π) = " + fmt(phiDeg, 2) + "°."
          ]
        };
      }
    },

    // 5. burulma-kompozit
    {
      id: "burulma-kompozit",
      ad: "Burulma · Kompozit Mil (Çelik + Alüminyum)",
      konuId: "k5",
      etiket: "K5 · Kompozit Mil",
      ozet: "Eş merkezli çelik çekirdek ve alüminyum kılıftan oluşan kompozit milde gerilmeler ve φ hesapla",
      make: function () {
        var d1 = randInt(30, 50, 5);
        var D2 = d1 + randInt(20, 40, 5);
        var Lm = pick([1.5, 2.0, 2.5, 3.0]);
        var Tknm = pick([2.0, 3.0, 4.0, 5.0, 6.0, 8.0]);

        var G1 = 77000; // Çelik (MPa)
        var G2 = 27000; // Alüminyum (MPa)
        var L = Lm * 1000;
        var T = Tknm * 1e6;

        var J1 = (Math.PI / 32) * Math.pow(d1, 4);
        var J2 = (Math.PI / 32) * (Math.pow(D2, 4) - Math.pow(d1, 4));
        var GJtot = G1 * J1 + G2 * J2;

        var T1 = (T * (G1 * J1)) / GJtot;
        var T2 = (T * (G2 * J2)) / GJtot;

        var tauSteel = (T1 * (d1 / 2)) / J1;
        var tauAl = (T2 * (D2 / 2)) / J2;
        var phiRad = (T * L) / GJtot;
        var phiDeg = phiRad * (180 / Math.PI);

        // Tuzaklar
        var tauSteel_5050 = (0.5 * T * (d1 / 2)) / J1;
        var tauAl_5050 = (0.5 * T * (D2 / 2)) / J2;
        var tauSteel_D2 = (T1 * (D2 / 2)) / J1;
        var tauSteel_full = (T * (d1 / 2)) / J1;
        var J2_solid = (Math.PI / 32) * Math.pow(D2, 4);
        var GJ_solid = G1 * J1 + G2 * J2_solid;
        var tauAl_solid = (T * ((G2 * J2_solid) / GJ_solid) * (D2 / 2)) / J2_solid;
        var phi_series = T * L * (1 / (G1 * J1) + 1 / (G2 * J2)) * (180 / Math.PI);

        return {
          soru:
            "Çapı <strong>d<sub>1</sub> = " + d1 + " mm</strong> olan dolu çelik çekirdek (<strong>G<sub>çelik</sub> = 77 GPa</strong>) " +
            "ve dış çapı <strong>D<sub>2</sub> = " + D2 + " mm</strong> olan alüminyum kılıf (<strong>G<sub>al</sub> = 27 GPa</strong>) " +
            "birbirine sıkıca bağlanarak <strong>L = " + fmt(Lm, 1) + " m</strong> boyunda kompozit bir mil oluşturulmuştur.<br>" +
            "Mil uçlarına <strong>T = " + fmt(Tknm, 1) + " kN·m</strong> burulma momenti uygulandığına göre " +
            "çelik çekirdekteki maksimum kayma gerilmesi <strong>τ<sub>çelik</sub> (MPa)</strong>, " +
            "alüminyum kılıftaki maksimum kayma gerilmesi <strong>τ<sub>al</sub> (MPa)</strong> ve " +
            "burulma açısı <strong>φ (derece)</strong> değerlerini hesaplayın.",
          ipucu:
            "İki katman birlikte döner: φ<sub>çelik</sub> = φ<sub>al</sub> = T·L / (G<sub>1</sub>J<sub>1</sub> + G<sub>2</sub>J<sub>2</sub>). " +
            "Tork %50-%50 değil, G·J burulma rijitlikleriyle orantılı paylaşılır!",
          fields: [
            {
              id: "tau_celik",
              label: "τ_çelik (MPa)",
              unit: "MPa",
              ans: round(tauSteel, 2),
              tol: 0.025,
              absTol: 0.3,
              traps: [
                {
                  val: tauSteel_5050,
                  msg: "Tuzak! Tork %50-%50 paylaşılmaz; φ₁ = φ₂ uyumluluğundan T₁ = T·(G₁J₁)/(G₁J₁+G₂J₂) olur."
                },
                {
                  val: tauSteel_D2,
                  msg: "Çelik çekirdeğin en dış yarıçapı d₁/2 = " + fmt(d1 / 2, 1) + " mm'dir; kılıfın yarıçapı D₂/2 kullanılmaz."
                },
                {
                  val: tauSteel_full,
                  msg: "Tüm torku çeliğe yükledin; alüminyum kılıf da torkun bir kısmını taşır!"
                }
              ]
            },
            {
              id: "tau_al",
              label: "τ_al (MPa)",
              unit: "MPa",
              ans: round(tauAl, 2),
              tol: 0.025,
              absTol: 0.3,
              traps: [
                {
                  val: tauAl_5050,
                  msg: "Tork %50-%50 paylaşılmaz! T₂ = T·(G₂J₂)/(G₁J₁+G₂J₂) olmalı."
                },
                {
                  val: tauAl_solid,
                  msg: "Alüminyum kılıf içi boş tüptür: J₂ = (π/32)(D₂⁴ − d₁⁴) olmalı, dolu dairesel değil."
                }
              ]
            },
            {
              id: "phi",
              label: "φ (derece)",
              unit: "derece",
              ans: round(phiDeg, 2),
              tol: 0.025,
              absTol: 0.05,
              traps: [
                {
                  val: phiRad,
                  msg: "Birim hatası! Bulduğun değer radyan cinsinden; derece için ×(180/π) yapmalısın."
                },
                {
                  val: phi_series,
                  msg: "Paralel kompozit milde rijitlikler (G₁J₁ + G₂J₂) toplanır, seri yay gibi 1/(GJ) toplanmaz!"
                }
              ]
            }
          ],
          cozum: [
            "Adım 1 (Polar Ataletler): J₁ = (π/32)·" + d1 + "⁴ = " + fmt(J1 / 1e6, 3) + "×10⁶ mm⁴; " +
              "J₂ = (π/32)·(" + D2 + "⁴ − " + d1 + "⁴) = " + fmt(J2 / 1e6, 3) + "×10⁶ mm⁴.",
            "Adım 2 (Toplam Rijitlik): Σ(G·J) = 77000·J₁ + 27000·J₂ = " + (GJtot / 1e9).toFixed(2).replace(".", ",") + "×10⁹ N·mm².",
            "Adım 3 (Paylaşım ve Gerilmeler): T₁ = " + fmt(T1 / 1e6, 3) + " kN·m ⇒ τ_çelik = T₁·(d₁/2)/J₁ = " + fmt(tauSteel, 2) + " MPa; " +
              "T₂ = " + fmt(T2 / 1e6, 3) + " kN·m ⇒ τ_al = T₂·(D₂/2)/J₂ = " + fmt(tauAl, 2) + " MPa.",
            "Sonuç (Açı): φ = T·L / Σ(G·J) = " + fmt(phiRad, 5) + " rad = " + fmt(phiDeg, 2) + "°."
          ]
        };
      }
    },

    // 6. disli-guc
    {
      id: "disli-guc",
      ad: "Dişli Takımı · Güç İletimi",
      konuId: "k6",
      etiket: "K6 · Dişli Güç",
      ozet: "Dişli sistemde tüm millerin emniyet gerilmesine göre maksimum giriş torku ve güç P_max hesapla",
      make: function () {
        var twoStage = Math.random() < 0.5;
        var f = randInt(15, 30, 5);
        var tauEm = pick([60, 70, 75, 80, 90]);

        var dAB = randInt(24, 34, 2);
        var rB = randInt(40, 80, 10);
        var i1 = pick([2, 2.5, 3]);
        var rC = Math.round(rB * i1);
        var dCD = randInt(32, 46, 2);

        var rD = randInt(40, 70, 10);
        var i2 = pick([2, 2.5]);
        var rE = Math.round(rD * i2);
        var dEF = randInt(42, 62, 2);

        function tAllowNm(d) {
          return (tauEm * Math.PI * Math.pow(d, 3)) / 16 / 1000;
        }

        var allowAB = tAllowNm(dAB);
        var allowCD = tAllowNm(dCD);
        var fromCD = allowCD * (rB / rC);

        var allowEF = 0;
        var fromEF = Infinity;
        var TabMax;
        if (twoStage) {
          allowEF = tAllowNm(dEF);
          fromEF = allowEF * (rB / rC) * (rD / rE);
          TabMax = Math.min(allowAB, fromCD, fromEF);
        } else {
          TabMax = Math.min(allowAB, fromCD);
        }

        var Pmax = (2 * Math.PI * f * TabMax) / 1000;

        // Tuzaklar
        var Tab_wrongDir = twoStage
          ? Math.min(allowAB, allowCD * (rC / rB), allowEF * (rC / rB) * (rE / rD))
          : Math.min(allowAB, allowCD * (rC / rB));

        var Tab_pickedMax = twoStage
          ? Math.max(allowAB, fromCD, fromEF)
          : Math.max(allowAB, fromCD);

        var Tab_rawMax = twoStage
          ? Math.max(allowAB, allowCD, allowEF)
          : Math.max(allowAB, allowCD);

        var soruHtml = twoStage
          ? "İki kademeli bir dişli güç aktarım sisteminde <strong>AB</strong> motor mili <strong>f = " + f + " Hz</strong> frekansla dönmektedir. " +
            "AB milindeki <strong>r<sub>B</sub> = " + rB + " mm</strong> yarıçaplı dişli, CD milindeki <strong>r<sub>C</sub> = " + rC + " mm</strong> dişliyi; " +
            "CD milindeki <strong>r<sub>D</sub> = " + rD + " mm</strong> dişli ise EF çıkış milindeki <strong>r<sub>E</sub> = " + rE + " mm</strong> dişliyi sürmektedir.<br>" +
            "Dolu dairesel mil çapları: <strong>d<sub>AB</sub> = " + dAB + " mm</strong>, <strong>d<sub>CD</sub> = " + dCD + " mm</strong>, <strong>d<sub>EF</sub> = " + dEF + " mm</strong>. " +
            "Tüm miller için emniyetli kayma gerilmesi <strong>τ<sub>em</sub> = " + tauEm + " MPa</strong> olduğuna göre " +
            "izin verilen maksimum giriş torku <strong>T<sub>AB,max</sub> (N·m)</strong> ve maksimum güç <strong>P<sub>max</sub> (kW)</strong> değerlerini bulun."
          : "Tek kademeli bir dişli sisteminde <strong>AB</strong> motor mili <strong>f = " + f + " Hz</strong> frekansla dönmektedir. " +
            "AB milindeki <strong>r<sub>B</sub> = " + rB + " mm</strong> yarıçaplı dişli, CD milindeki <strong>r<sub>C</sub> = " + rC + " mm</strong> dişliyi sürmektedir.<br>" +
            "Dolu dairesel mil çapları: <strong>d<sub>AB</sub> = " + dAB + " mm</strong> ve <strong>d<sub>CD</sub> = " + dCD + " mm</strong>. " +
            "Her iki mil için emniyetli kayma gerilmesi <strong>τ<sub>em</sub> = " + tauEm + " MPa</strong> olduğuna göre " +
            "izin verilen maksimum giriş torku <strong>T<sub>AB,max</sub> (N·m)</strong> ve maksimum güç <strong>P<sub>max</sub> (kW)</strong> değerlerini bulun.";

        var cozumArr = [
          "Adım 1 (Millerin Kendi Dayanımları): T_izin = τ_em·π·d³/16 → T_izin,AB = " + fmt(allowAB, 2) + " N·m; T_izin,CD = " + fmt(allowCD, 2) + " N·m" +
            (twoStage ? "; T_izin,EF = " + fmt(allowEF, 2) + " N·m." : "."),
          "Adım 2 (Giriş Miline İndirgeme): Dişli oranı torku büyütür (T_CD = T_AB·r_C/r_B), bu yüzden T_AB sınırı: " +
            "CD'den gelen sınır = " + fmt(allowCD, 2) + "·(" + rB + "/" + rC + ") = " + fmt(fromCD, 2) + " N·m" +
            (twoStage ? "; EF'den gelen sınır = " + fmt(allowEF, 2) + "·(" + rB + "/" + rC + ")·(" + rD + "/" + rE + ") = " + fmt(fromEF, 2) + " N·m." : "."),
          "Adım 3 (Kritik Sınır): T_AB,max = min(...) = " + fmt(TabMax, 2) + " N·m.",
          "Sonuç (Güç): P_max = 2·π·f·T_AB,max = 2·π·" + f + "·" + fmt(TabMax, 2) + " / 1000 = " + fmt(Pmax, 2) + " kW."
        ];

        return {
          soru: soruHtml,
          ipucu:
            "Her mil için T_izin = τ_em·π·d³/16 hesapla. Küçük dişliden büyüğe geçerken tork ARTAR (T_çıkış = T_giriş·r_büyük/r_küçük); " +
            "tüm sınırları AB miline indirge ve EN KÜÇÜĞÜNÜ (kritik olanı) seç! Güç: P = 2πfT.",
          fields: [
            {
              id: "T_AB",
              label: "T_AB,max (N·m)",
              unit: "N·m",
              ans: round(TabMax, 2),
              tol: 0.025,
              absTol: 0.5,
              traps: [
                {
                  val: Tab_wrongDir,
                  msg: "Dişli oranını ters uyguladın! Büyük dişliye geçerken tork artar (T_CD = T_AB·r_C/r_B), yani AB'ye indirgerken r_B/r_C ile çarpmalısın."
                },
                {
                  val: Tab_pickedMax,
                  msg: "En büyüğü değil EN KÜÇÜK (kritik) sınırı seçmelisin! Sistem en zayıf mille sınırlıdır."
                },
                {
                  val: Tab_rawMax,
                  msg: "Hem dişli indirgemesini yapmadın hem de en büyük torku seçtin; tüm sınırlar AB'ye indirgenip min alınmalı."
                },
                {
                  val: TabMax / 2,
                  msg: "T_izin formülünde π·d³/16 yerine π·d³/32 (J formülü) kullandın!"
                }
              ]
            },
            {
              id: "P_max",
              label: "P_max (kW)",
              unit: "kW",
              ans: round(Pmax, 2),
              tol: 0.025,
              absTol: 0.3,
              traps: [
                {
                  val: (f * TabMax) / 1000,
                  msg: "Güç formülünde ω = 2πf içindeki '2π' çarpanını unuttun! P = 2·π·f·T olmalı."
                },
                {
                  val: 2 * Math.PI * f * TabMax,
                  msg: "Birim hatası! Sonucu Watt (W) bıraktın; kW için 1000'e bölmelisin."
                },
                {
                  val: (2 * Math.PI * f * Tab_wrongDir) / 1000,
                  msg: "Dişli oranını ters yönde uyguladığın için P_max yanlış çıktı."
                }
              ]
            }
          ],
          cozum: cozumArr
        };
      }
    },

    // 7. kiris-vm
    {
      id: "kiris-vm",
      ad: "Kiriş · Mesnet Tepkileri ve V-M Diyagramı",
      konuId: "k7",
      etiket: "K7 · Kiriş V-M",
      ozet: "Yayılı yük ve tekil moment taşıyan basit kirişte mesnet tepkileri ve |M|_max değerini bul",
      make: function () {
        var w, M0, isCW, W, RB, RA;
        for (var k = 0; k < 50; k++) {
          w = randInt(6, 15, 1);
          M0 = randInt(18, 42, 3);
          isCW = Math.random() < 0.5;
          W = w * 2;
          RB = (W + (isCW ? M0 : -M0)) / 6;
          RA = W - RB;
          if (Math.abs(RB) >= 1 && Math.abs(RA) >= 1) break;
        }

        // Kritik moment noktaları
        var x0 = RA / w;
        var mLocal = x0 > 0 && x0 < 2 ? (RA * RA) / (2 * w) : 0;
        var m2 = 2 * RA - 2 * w;
        var m4Left = 2 * w - 4 * RB;
        var m4Right = 2 * RB;
        var MabsMax = Math.max(Math.abs(mLocal), Math.abs(m2), Math.abs(m4Left), Math.abs(m4Right));

        // Tuzaklar (M0 yönü ters)
        var RB_wrongSign = (W + (isCW ? -M0 : M0)) / 6;
        var RA_wrongSign = W - RB_wrongSign;
        var x0_w = RA_wrongSign / w;
        var mLocal_w = x0_w > 0 && x0_w < 2 ? (RA_wrongSign * RA_wrongSign) / (2 * w) : 0;
        var m2_w = 2 * RA_wrongSign - 2 * w;
        var m4L_w = 2 * w - 4 * RB_wrongSign;
        var m4R_w = 2 * RB_wrongSign;
        var MabsMax_wrongSign = Math.max(Math.abs(mLocal_w), Math.abs(m2_w), Math.abs(m4L_w), Math.abs(m4R_w));

        // Tuzak: yayılı yükün merkezi x = 2 m alındı
        var RB_udl2 = (W * 2 + (isCW ? M0 : -M0)) / 6;
        var RA_udl2 = W - RB_udl2;

        // Tuzak: M0 ihmal edildi
        var RB_noM = W / 6;
        var RA_noM = W - RB_noM;

        var dirText = isCW ? "saat yönünde (↻)" : "saat yönünün tersine (↺)";

        var mMaxTraps = [
          {
            val: MabsMax_wrongSign,
            msg: "D noktasındaki tekil momentin dönüş yönünü (" + (isCW ? "CW" : "CCW") + ") ters aldığın için |M|_max yanlış çıktı!"
          }
        ];
        if (Math.abs(Math.abs(m4Right) - MabsMax) > 0.6) {
          mMaxTraps.push({
            val: Math.abs(m4Right),
            msg: "Sadece D noktasının sağındaki momente (2·R_B) baktın; sıçramanın sol tarafını M(4⁻) veya V=0 noktasını da kontrol et!"
          });
        }
        if (Math.abs(Math.abs(m4Left) - MabsMax) > 0.6) {
          mMaxTraps.push({
            val: Math.abs(m4Left),
            msg: "D'deki sıçramanın sağ tarafı |M(4⁺)| = 2|R_B| veya açıklık momenti daha büyük çıktı!"
          });
        }

        return {
          soru:
            "Toplam açıklığı <strong>L = 6 m</strong> olan A (x = 0) ve B (x = 6 m) basit mesnetli kiriş üzerinde:<br>" +
            "• <strong>AC</strong> aralığında (0 ≤ x ≤ 2 m) aşağı yönlü <strong>w = " + w + " kN/m</strong> düzgün yayılı yük,<br>" +
            "• <strong>D</strong> noktasında (x = 4 m) <strong>" + dirText + " M<sub>0</sub> = " + M0 + " kN·m</strong> tekil moment etki etmektedir.<br>" +
            "Yukarı yönü (+) kabul ederek mesnet tepkilerini (<strong>R<sub>A</sub>, R<sub>B</sub></strong>) ve kirişteki maksimum eğilme momenti büyüklüğünü (<strong>|M|<sub>max</sub></strong>) bulun.",
          ipucu:
            "Yayılı yük bileşkesi W = 2·w kuvveti x = 1 m'de etkir. A'ya göre momentte (CCW pozitif) " +
            (isCW ? "saat yönü M₀ eksi (−M₀)" : "saat yönü tersi M₀ artı (+M₀)") +
            " girer. M diyagramında D noktasında M₀ kadar sıçrama olur; M(4⁻) ve M(4⁺) değerlerinin ikisini de kontrol et!",
          fields: [
            {
              id: "RA",
              label: "R_A (kN, ↑ pozitif)",
              unit: "kN",
              ans: round(RA, 2),
              tol: 0.025,
              absTol: 0.2,
              traps: [
                {
                  val: RA_wrongSign,
                  msg: "D noktasındaki tekil momentin dönüş yönünü (CW/CCW) ters işaretli aldın!"
                },
                {
                  val: RA_udl2,
                  msg: "Yayılı yükün bileşkesi x = 2 m'den değil kendi ortasından (x = 1 m) etkir!"
                },
                {
                  val: RA_noM,
                  msg: "Mesnet tepkisi denklemine D'deki tekil moment M₀'ı katmayı unuttun!"
                }
              ]
            },
            {
              id: "RB",
              label: "R_B (kN, ↑ pozitif)",
              unit: "kN",
              ans: round(RB, 2),
              tol: 0.025,
              absTol: 0.2,
              traps: [
                {
                  val: RB_wrongSign,
                  msg: "D noktasındaki tekil momentin dönüş yönünü (CW/CCW) ters işaretli aldın!"
                },
                {
                  val: RB_udl2,
                  msg: "Yayılı yükün ağırlık merkezi x = 1 m'dir (2 m'nin yarısı); x = 2 m aldın."
                },
                {
                  val: RB_noM,
                  msg: "∑M_A = 0 denklemine D'deki tekil moment M₀'ı dahil etmedin!"
                }
              ]
            },
            {
              id: "Mmax",
              label: "|M|_max (kN·m)",
              unit: "kN·m",
              ans: round(MabsMax, 2),
              tol: 0.025,
              absTol: 0.3,
              traps: mMaxTraps
            }
          ],
          cozum: [
            "Adım 1 (Yayılı Yük Bileşkesi): W = w·2 = " + W + " kN, etki noktası x = 1 m.",
            "Adım 2 (∑M_A = 0, CCW +): R_B·6 − " + W + "·1 " + (isCW ? "− " : "+ ") + M0 + " = 0 ⇒ R_B = " + fmt(RB, 2) + " kN; " +
              "R_A = " + W + " − (" + fmt(RB, 2) + ") = " + fmt(RA, 2) + " kN.",
            "Adım 3 (Kritik Kesit Momentleri): " +
              (x0 > 0 && x0 < 2 ? "x₀ = R_A/w = " + fmt(x0, 2) + " m'de M = " + fmt(mLocal, 2) + " kN·m; " : "") +
              "M(2) = " + fmt(m2, 2) + " kN·m; M(4⁻) = " + fmt(m4Left, 2) + " kN·m; M(4⁺) = 2·R_B = " + fmt(m4Right, 2) + " kN·m.",
            "Sonuç: |M|_max = " + fmt(MabsMax, 2) + " kN·m."
          ]
        };
      }
    },

    // 8. egilme-kesit
    {
      id: "egilme-kesit",
      ad: "Saf Eğilme · Dikdörtgen & W-Profil Kesit",
      konuId: "k8",
      etiket: "K8 · Eğilme",
      ozet: "Dikdörtgen kiriş veya standart W-profili için kesit özelliği ve σ_max hesapla",
      make: function () {
        var useW = Math.random() < 0.5;
        if (!useW) {
          var b = randInt(40, 100, 10);
          var h = randInt(120, 260, 20);
          var M = randInt(10, 40, 2);

          var Iz_mm4 = (b * Math.pow(h, 3)) / 12;
          var Iz_1e6 = Iz_mm4 / 1e6;
          var c = h / 2;
          var sigmaMax = (M * 1e6 * c) / Iz_mm4;

          var Iz_swap_1e6 = ((h * Math.pow(b, 3)) / 12) / 1e6;
          var Wz_1e6 = ((b * h * h) / 6) / 1e6;
          var sigma_swap = (M * 1e6 * (b / 2)) / ((h * Math.pow(b, 3)) / 12);
          var sigma_swap2 = (M * 1e6 * c) / ((h * Math.pow(b, 3)) / 12);

          return {
            soru:
              "Genişliği <strong>b = " + b + " mm</strong> ve yüksekliği <strong>h = " + h + " mm</strong> olan dikdörtgen kesitli bir kiriş, " +
              "yatay z ekseni etrafında <strong>M = " + M + " kN·m</strong> eğilme momenti taşımaktadır.<br>" +
              "Kesitin atalet momentini <strong>I<sub>z</sub> (×10<sup>6</sup> mm<sup>4</sup>)</strong> cinsinden ve " +
              "maksimum eğilme normal gerilmesini <strong>σ<sub>max</sub> (MPa)</strong> olarak hesaplayın.",
            ipucu:
              "Dikdörtgen için I_z = b·h³/12 (eğilme eksenine dik boyutun küpü alınır!). " +
              "1 kN·m = 10⁶ N·mm dönüşümünü unutma: σ_max = M·(h/2) / I_z.",
            fields: [
              {
                id: "Iz",
                label: "I_z (×10⁶ mm⁴)",
                unit: "×10⁶ mm⁴",
                ans: round(Iz_1e6, 2),
                tol: 0.025,
                absTol: 0.1,
                traps: [
                  {
                    val: Iz_swap_1e6,
                    msg: "Boyutları yer değiştirdin! Eğilme eksenine dik olan h'nin küpü alınır: b·h³/12 olmalı, h·b³/12 değil."
                  },
                  {
                    val: Wz_1e6,
                    msg: "I_z yerine mukavemet momenti W_z = b·h²/6 hesapladın!"
                  },
                  {
                    val: Iz_mm4,
                    msg: "Değeri doğrudan mm⁴ girdin; etiket ×10⁶ mm⁴ istiyor (10⁶'ya böl)."
                  }
                ]
              },
              {
                id: "smax",
                label: "σ_max (MPa)",
                unit: "MPa",
                ans: round(sigmaMax, 2),
                tol: 0.025,
                absTol: 0.3,
                traps: [
                  {
                    val: sigma_swap,
                    msg: "I_z hesabında b ve h'yi ters aldığın için σ_max çok büyük çıktı!"
                  },
                  {
                    val: sigma_swap2,
                    msg: "I_z = h·b³/12 aldığın için σ_max yanlış çıktı; doğrusu b·h³/12."
                  },
                  {
                    val: sigmaMax / 1000,
                    msg: "Birim dönüşümü hatası! 1 kN·m = 10⁶ N·mm'dir (×1000 eksik)."
                  },
                  {
                    val: sigmaMax / 1e6,
                    msg: "kN·m'yi N·mm'ye çevirirken 10⁶ çarpanını unuttun!"
                  },
                  {
                    val: sigmaMax * 2,
                    msg: "En dış lif uzaklığı c = h/2'dir; sen tam yükseklik h aldın!"
                  }
                ]
              }
            ],
            cozum: [
              "Adım 1 (Atalet Momenti): I_z = b·h³/12 = " + b + "·" + h + "³/12 = " + fmt(Iz_mm4, 0) + " mm⁴ = " + fmt(Iz_1e6, 2) + "×10⁶ mm⁴.",
              "Adım 2 (Birim ve Lif Uzaklığı): M = " + M + "×10⁶ N·mm, c = h/2 = " + c + " mm.",
              "Sonuç: σ_max = M·c / I_z = (" + M + "·" + c + ") / " + fmt(Iz_1e6, 2) + " = " + fmt(sigmaMax, 2) + " MPa."
            ]
          };
        } else {
          var profiles = [
            { name: "W150×24.0", Sx: 168 },
            { name: "W200×22.5", Sx: 194 },
            { name: "W250×32.7", Sx: 379 },
            { name: "W310×38.7", Sx: 549 }
          ];
          var prof = pick(profiles);
          var M2 = randInt(12, 40, 2);
          var sigmaEm = pick([150, 165, 180]);

          // Sx verilmiş (×10³ mm³): σ = (M*1e6) / (Sx*1e3) = (M*1000) / Sx
          var sigmaMaxW = (M2 * 1000) / prof.Sx;
          var Mem = (sigmaEm * prof.Sx) / 1000;

          return {
            soru:
              "Bir kiriş tasarımında kullanılan <strong>" + prof.name + "</strong> çelik profilin eğilme mukavemet momenti " +
              "<strong>S<sub>x</sub> = " + prof.Sx + "×10<sup>3</sup> mm<sup>3</sup></strong> olarak verilmiştir.<br>" +
              "1) Kiriş <strong>M = " + M2 + " kN·m</strong> eğilme momenti taşırken oluşan maksimum gerilmeyi <strong>σ<sub>max</sub> (MPa)</strong> hesaplayın.<br>" +
              "2) Çeliğin emniyet gerilmesi <strong>σ<sub>em</sub> = " + sigmaEm + " MPa</strong> ise bu profilin taşıyabileceği maksimum momenti <strong>M<sub>em</sub> (kN·m)</strong> bulun.",
            ipucu:
              "Profil tablosundan doğrudan S_x = I_x / c verildiği için σ = M / S_x ve M_em = σ_em · S_x kullanılır. " +
              "1 kN·m = 10⁶ N·mm ve S_x = " + prof.Sx + "×10³ mm³ birimlerini eşitlemeyi unutma!",
            fields: [
              {
                id: "smax",
                label: "σ_max (MPa)",
                unit: "MPa",
                ans: round(sigmaMaxW, 2),
                tol: 0.025,
                absTol: 0.3,
                traps: [
                  {
                    val: M2 / prof.Sx,
                    msg: "Birim dönüşümünü unuttun! M (×10⁶ N·mm) ve S_x (×10³ mm³) oranından ×1000 çarpanı gelir."
                  },
                  {
                    val: sigmaMaxW * 1000,
                    msg: "S_x değerindeki ×10³ mm³ çarpanını atladın!"
                  }
                ]
              },
              {
                id: "Mem",
                label: "M_em (kN·m)",
                unit: "kN·m",
                ans: round(Mem, 2),
                tol: 0.025,
                absTol: 0.3,
                traps: [
                  {
                    val: sigmaEm * prof.Sx,
                    msg: "Birim hatası! Sonucu kN·m yapmak için 1000'e bölmelisin (σ_em·S_x·10³ N·mm = σ_em·S_x / 1000 kN·m)."
                  }
                ]
              }
            ],
            cozum: [
              "Adım 1 (Gerilme): M = " + M2 + "×10⁶ N·mm, S_x = " + prof.Sx + "×10³ mm³.",
              "Adım 2: σ_max = M / S_x = (" + M2 + "×10⁶) / (" + prof.Sx + "×10³) = " + fmt(sigmaMaxW, 2) + " MPa.",
              "Sonuç (Emniyetli Moment): M_em = σ_em·S_x = " + sigmaEm + " · " + prof.Sx + "×10³ N·mm = " + fmt(Mem, 2) + " kN·m."
            ]
          };
        }
      }
    },

    // 9. enine-kayma
    {
      id: "enine-kayma",
      ad: "Enine Kayma · Dikdörtgen Kesit",
      konuId: "k9",
      etiket: "K9 · Enine Kayma",
      ozet: "Kesme kuvveti V taşıyan dikdörtgen kesitte τ_ort ve tarafsız eksendeki τ_max değerlerini bul",
      make: function () {
        var b = randInt(40, 100, 10);
        var h = randInt(100, 240, 20);
        var V = randInt(20, 120, 10);

        var A = b * h;
        var Vn = V * 1000;
        var tauOrt = Vn / A;
        var tauMax = 1.5 * tauOrt;

        return {
          soru:
            "Genişliği <strong>b = " + b + " mm</strong> ve yüksekliği <strong>h = " + h + " mm</strong> olan dikdörtgen kesitli bir kirişin " +
            "bir kesitinde <strong>V = " + V + " kN</strong> enine kesme kuvveti etki etmektedir.<br>" +
            "Kesitteki ortalama kayma gerilmesini <strong>τ<sub>ort</sub> (MPa)</strong> ve tarafsız eksendeki maksimum enine kayma gerilmesini " +
            "<strong>τ<sub>max</sub> (MPa)</strong> olarak hesaplayın.",
          ipucu:
            "Dikdörtgen kesitte kayma gerilmesi yükseklik boyunca parabolik dağılır. Ortalama V/A iken, tarafsız eksendeki tepe değeri τ_max = (3/2)·(V/A) = 1,5·τ_ort olur!",
          fields: [
            {
              id: "tau_ort",
              label: "τ_ort (MPa)",
              unit: "MPa",
              ans: round(tauOrt, 2),
              tol: 0.025,
              absTol: 0.1,
              traps: [
                {
                  val: V / A,
                  msg: "Birim hatası! Kesme kuvveti V'yi kN'dan N'a (×1000) çevirmeyi unuttun."
                },
                {
                  val: tauMax,
                  msg: "Ortalama kayma gerilmesi doğrudan V/A'dır; 1,5 katsayısı τ_max içindir."
                }
              ]
            },
            {
              id: "tau_max",
              label: "τ_max (MPa)",
              unit: "MPa",
              ans: round(tauMax, 2),
              tol: 0.025,
              absTol: 0.1,
              traps: [
                {
                  val: tauOrt,
                  msg: "Klasik tuzak! Dikdörtgen kesitte τ_max = τ_ort DEĞİLDİR! Parabolik dağılım nedeniyle τ_max = 1,5·(V/A) olur."
                },
                {
                  val: (4 / 3) * tauOrt,
                  msg: "Kesit katsayısını karıştırdın! 4/3 katsayısı DAİRE kesit içindir; DİKDÖRTGEN kesitte 3/2 = 1,5 kullanılır."
                },
                {
                  val: tauMax / 1000,
                  msg: "Birim hatası! V kuvvetini kN'dan N'a (×1000) çevirmeyi unuttun."
                }
              ]
            }
          ],
          cozum: [
            "Adım 1 (Kesit Alanı): A = b·h = " + b + "·" + h + " = " + A + " mm².",
            "Adım 2 (Ortalama Kayma): τ_ort = V / A = " + Vn + " / " + A + " = " + fmt(tauOrt, 2) + " MPa.",
            "Sonuç (Tarafsız Eksende Maksimum): τ_max = (3/2)·τ_ort = 1,5 · " + fmt(tauOrt, 2) + " = " + fmt(tauMax, 2) + " MPa."
          ]
        };
      }
    },

    // 10. eksantrik-basma
    {
      id: "eksantrik-basma",
      ad: "Eksantrik Basma · Bileşik Gerilme",
      konuId: "k10",
      etiket: "K10 · Eksantrik Basma",
      ozet: "Dairesel kolonda eksenel basma + eğilmeden doğan eksenel ve maksimum basma gerilmesini hesapla",
      make: function () {
        var isFourPoints = Math.random() < 0.5;
        var a = randInt(30, 60, 5);
        var A = Math.PI * a * a;
        var I = (Math.PI / 4) * Math.pow(a, 4);

        var Fkn, e, Pkn, Fn, M, sAxialMag, sBend, sMaxMag;
        var soruHtml, cozumArr, axialTraps, maxTraps;

        if (!isFourPoints) {
          Fkn = randInt(60, 200, 10);
          e = randInt(15, 45, 5);
          Fn = Fkn * 1000;
          M = Fn * e;
          sAxialMag = Fn / A;
          sBend = (M * a) / I;
          sMaxMag = sAxialMag + sBend;

          var sAxial_diaErr = Fn / ((Math.PI * a * a) / 4);
          var sMax_diaErr = sAxial_diaErr + (M * (a / 2)) / ((Math.PI * Math.pow(a, 4)) / 64);

          soruHtml =
            "Yarıçapı <strong>a = " + a + " mm</strong> olan dolu dairesel kesitli kısa bir kolona, kesit merkezinden " +
            "<strong>e = " + e + " mm</strong> kaçıklıkla (eksantrik) aşağı yönlü <strong>F = " + Fkn + " kN</strong> basma kuvveti etki etmektedir.<br>" +
            "Eksenel basma gerilmesini <strong>σ<sub>eksenel</sub> (MPa, basma olduğu için − işaretli)</strong> ve " +
            "kesitte oluşan en büyük basma gerilmesinin büyüklüğünü <strong>|σ<sub>max,basma</sub>| (MPa, pozitif gir)</strong> hesaplayın.";

          axialTraps = [
            {
              val: sAxialMag,
              msg: "Basma gerilmesi negatif (−) işaretlidir! Büyüklüğü doğru buldun ama eksi işaretini unuttun."
            },
            {
              val: -sAxial_diaErr,
              msg: "Soruda verilen a ÇAP değil YARIÇAP! Alan A = π·a² olmalı, π·a²/4 değil."
            },
            {
              val: -sAxialMag / 1000,
              msg: "Birim hatası! Kuvveti kN'dan N'a (×1000) çevirmeyi unuttun."
            }
          ];

          maxTraps = [
            {
              val: -sMaxMag,
              msg: "Bu alanda büyüklük |σ_max,basma| (pozitif değer) isteniyor; bulduğun negatif değerin mutlak değerini gir."
            },
            {
              val: sAxialMag,
              msg: "Eğilme terimini (M·c/I) eklemeyi unuttun! Eksantrik yükte σ = −F/A ± M·c/I olur."
            },
            {
              val: Math.abs(sAxialMag - sBend),
              msg: "En büyük basma tarafında eksenel basma ve eğilme basması aynı işaretlidir (toplanır), çıkarılmaz!"
            },
            {
              val: sMax_diaErr,
              msg: "a yarıçaptır, çap değil! A = π·a² ve I = π·a⁴/4 kullanmalısın."
            }
          ];

          cozumArr = [
            "Adım 1 (Kesit Özellikleri): a = " + a + " mm yarıçap olduğundan A = π·a² = " + fmt(A, 1) + " mm², I = π·a⁴/4 = " + fmt(I / 1e6, 3) + "×10⁶ mm⁴.",
            "Adım 2 (Eksenel Gerilme): σ_eksenel = −F/A = −" + Fn + " / " + fmt(A, 1) + " = −" + fmt(sAxialMag, 2) + " MPa.",
            "Adım 3 (Eğilme Momenti ve Gerilmesi): M = F·e = " + Fn + "·" + e + " = " + (M / 1e6).toFixed(2).replace(".", ",") + "×10⁶ N·mm ⇒ σ_eğilme = M·a/I = " + fmt(sBend, 2) + " MPa.",
            "Sonuç: σ_max,basma = −" + fmt(sAxialMag, 2) + " − " + fmt(sBend, 2) + " = −" + fmt(sMaxMag, 2) + " MPa ⇒ |σ_max,basma| = " + fmt(sMaxMag, 2) + " MPa."
          ];
        } else {
          // Son Ders P5: 4 simetrik noktadan 3'üne P kuvveti
          Pkn = randInt(20, 60, 5);
          var Pn = Pkn * 1000;
          Fn = 3 * Pn;
          M = Pn * a; // Sağ ve sol birbirini götürür, sadece üstteki P*a kalır!
          sAxialMag = Fn / A;
          sBend = (M * a) / I; // = 4*Pn / (pi*a^2)
          sMaxMag = sAxialMag + sBend; // = 7*Pn / (pi*a^2)

          var sAxial_diaErr4 = Fn / ((Math.PI * a * a) / 4);
          var sMax_3Pa = sAxialMag + ((3 * Pn * a) * a) / I;

          soruHtml =
            "Yarıçapı <strong>a = " + a + " mm</strong> olan dolu dairesel kesitli kısa bir kolonun dış çevresindeki 4 simetrik noktadan 3'üne " +
            "(üst, sağ ve sol noktalara) aşağı yönlü <strong>P = " + Pkn + " kN</strong> basma kuvveti etki etmektedir (alt nokta boştur).<br>" +
            "Merkeze indirgenen eksenel basma gerilmesini <strong>σ<sub>eksenel</sub> (MPa, basma olduğu için − işaretli)</strong> ve " +
            "kesitteki en büyük basma gerilmesinin büyüklüğünü <strong>|σ<sub>max,basma</sub>| (MPa, pozitif gir)</strong> hesaplayın.";

          axialTraps = [
            {
              val: sAxialMag,
              msg: "Basma gerilmesi negatif (−) işaretlidir! Büyüklüğü doğru ama eksi işaretini unuttun."
            },
            {
              val: -(Pn / A),
              msg: "Toplam eksenel kuvvet P değil, 3 noktadan gelen 3P'dir!"
            },
            {
              val: -((4 * Pn) / A),
              msg: "4 değil 3 noktada kuvvet var (toplam F = 3P)."
            },
            {
              val: -sAxial_diaErr4,
              msg: "a yarıçap olduğu için A = π·a² olmalı, π·a²/4 değil."
            }
          ];

          maxTraps = [
            {
              val: -sMaxMag,
              msg: "Bu alanda büyüklük |σ_max,basma| (pozitif değer) isteniyor; bulduğun değerin mutlak değerini gir."
            },
            {
              val: sMax_3Pa,
              msg: "Sağ ve sol yükler simetrik olduğundan momentleri birbirini götürür! Net moment 3P·a değil sadece P·a'dır."
            },
            {
              val: sAxialMag,
              msg: "Üstteki yükün oluşturduğu eğilme momentini (M = P·a) hesaba katmayı unuttun!"
            },
            {
              val: Math.abs(sAxialMag - sBend),
              msg: "En büyük basma yüklü üst kenarda oluşur: eksenel ve eğilme basmaları aynı yönlüdür (toplanır)."
            }
          ];

          cozumArr = [
            "Adım 1 (Merkeze İndirgeme): Toplam kuvvet F = 3P = " + (3 * Pkn) + " kN; sağ ve sol yükler momentçe birbirini dengeler, net moment M = P·a.",
            "Adım 2 (Eksenel): σ_eksenel = −3P / (π·a²) = −" + fmt(sAxialMag, 2) + " MPa.",
            "Adım 3 (Eğilme): σ_eğilme = (P·a)·a / (π·a⁴/4) = 4P / (π·a²) = " + fmt(sBend, 2) + " MPa.",
            "Sonuç: σ_max,basma = −(3P + 4P)/(π·a²) = −" + fmt(sMaxMag, 2) + " MPa ⇒ |σ_max,basma| = " + fmt(sMaxMag, 2) + " MPa."
          ];
        }

        return {
          soru: soruHtml,
          ipucu:
            "Bileşik yüklemede σ = −F/A ± M·c/I. Soruda verilen a'nın YARIÇAP olduğuna dikkat et (A = π·a², I = π·a⁴/4, c = a)!",
          fields: [
            {
              id: "s_eksenel",
              label: "σ_eksenel (MPa, basma için eksi gir)",
              unit: "MPa",
              ans: round(-sAxialMag, 2),
              tol: 0.025,
              absTol: 0.3,
              traps: axialTraps
            },
            {
              id: "s_max",
              label: "|σ_max,basma| büyüklüğü (MPa, pozitif gir)",
              unit: "MPa",
              ans: round(sMaxMag, 2),
              tol: 0.025,
              absTol: 0.3,
              traps: maxTraps
            }
          ],
          cozum: cozumArr
        };
      }
    }
  ];

  // ---------- 5 SÜTUNLU FİNAL SINAVI OLUŞTURUCU ----------
  function findGen(id) {
    for (var i = 0; i < GENERATORS.length; i++) {
      if (GENERATORS[i].id === id) return GENERATORS[i];
    }
    return null;
  }

  function buildExam() {
    var pillars = [
      ["mohr-asal", "hooke-3d"],
      ["burulma-bosluklu", "burulma-kompozit"],
      ["disli-guc"],
      ["kiris-vm", "egilme-kesit"],
      ["eksantrik-basma", "enine-kayma"]
    ];

    var exam = [];
    for (var i = 0; i < pillars.length; i++) {
      var chosenId = pick(pillars[i]);
      var gen = findGen(chosenId);
      if (!gen) continue;
      var inst = gen.make();
      exam.push({
        id: gen.id,
        title: gen.ad,
        ad: gen.ad,
        konuid: gen.konuId,
        konuId: gen.konuId,
        etiket: gen.etiket,
        puan: 20,
        soru: inst.soru,
        ipucu: inst.ipucu,
        fields: inst.fields,
        cozum: inst.cozum
      });
    }
    return exam;
  }

  // Global Dışa Aktarım
  if (typeof window !== "undefined") {
    window.GENERATORS = GENERATORS;
    window.checkField = checkField;
    window.buildExam = buildExam;
  }
  if (typeof globalThis !== "undefined") {
    globalThis.GENERATORS = GENERATORS;
    globalThis.checkField = checkField;
    globalThis.buildExam = buildExam;
  }
})();

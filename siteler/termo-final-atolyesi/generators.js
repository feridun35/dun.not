"use strict";

// Termodinamik I Final Atölyesi — 10 Sayısal Alıştırma Üreticisi + 5 Soruluk Deneme Sınavı
// Bağımlılık: window.TABLES ve window.TermoMath (data-tables.js)

(function () {
  const rInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const round = (x, d = 2) => {
    const f = Math.pow(10, d);
    return Math.round(x * f) / f;
  };
  const fmt = (x, d) => window.TermoMath.fmt(x, d);
  const lin = (x, x0, x1, y0, y1) => window.TermoMath.lin(x, x0, x1, y0, y1);
  const interp = (tab, key, col) => window.TermoMath.interpTable(tab, key, col);

  // Tablodaki monoton sütun üzerinden ters interpolasyon (örn. A6[P2] içinde h -> T)
  function interpInverse(subTable, colIdx, targetVal) {
    const keys = window.TermoMath.keysN(subTable);
    for (let i = 0; i < keys.length - 1; i++) {
      const k0 = keys[i];
      const k1 = keys[i + 1];
      const v0 = subTable[k0][colIdx];
      const v1 = subTable[k1][colIdx];
      const minV = Math.min(v0, v1);
      const maxV = Math.max(v0, v1);
      if (targetVal >= minV && targetVal <= maxV) {
        return lin(targetVal, v0, v1, k0, k1);
      }
    }
    return NaN;
  }

  // Tuzak kontrol yardımcısı: hedef değerin doğru cevaba çok yakın olmadığı durumda eşleşme kontrolü
  function near(val, wrongVal, ans, rel = 0.04, abs = 0.02) {
    if (!Number.isFinite(wrongVal) || !Number.isFinite(val)) return false;
    if (Math.abs(wrongVal - ans) <= Math.max(abs, Math.abs(ans) * 0.015)) return false;
    return Math.abs(val - wrongVal) <= Math.max(abs, Math.abs(wrongVal) * rel);
  }

  const GENERATORS = [
    // 1. SABİT HACİM GAZ
    {
      id: "sabit-hacim-gaz",
      baslik: "Sabit Hacimli Kapta İdeal Gaz Isıtma / Soğutma",
      konuId: "k3",
      etiket: "Kapalı · İdeal Gaz",
      make() {
        const isH2 = Math.random() < 0.5;
        const gasName = isH2 ? "Hidrojen (H₂)" : "Hava";
        const R = isH2 ? window.TABLES.A2a.H2.R : window.TABLES.A2a.Hava.R;
        const tabA2b = isH2 ? window.TABLES.A2b_H2 : window.TABLES.A2b_Hava;

        const T_ort = pick([300, 350, 400, 450, 500]);
        const dT = pick([-120, -100, -80, 80, 100, 120, 160, 200]);
        const T1 = T_ort - dT / 2;
        const T2 = T_ort + dT / 2;
        const V = pick([0.2, 0.3, 0.4, 0.5, 0.8, 1.0, 1.2]);
        const P1 = pick([100, 120, 150, 200, 250, 300]);

        const row = tabA2b[T_ort]; // [cp, cv, k]
        const cp = row[0];
        const cv = row[1];

        const m = (P1 * V) / (R * T1);
        const P2 = P1 * (T2 / T1);
        const Q = m * cv * (T2 - T1);

        const isHeat = T2 > T1;
        const mWrongT1 = (P1 * V) / (R * (T1 + 273));
        const P2WrongInv = P1 * (T1 / T2);
        const P2WrongC = P1 * ((T2 + 273) / (T1 + 273));
        const QWrongCp = m * cp * (T2 - T1);
        const QWrongSign = -Q;

        return {
          soru:
            `Hacmi <strong>${fmt(V)} m³</strong> olan sabit hacimli rijit bir kapta başlangıçta ` +
            `<strong>${fmt(P1)} kPa</strong> basınç ve <strong>${T1} K</strong> sıcaklıkta <strong>${gasName}</strong> bulunmaktadır. ` +
            `Gaz ${isHeat ? "ısıtılarak" : "soğutularak"} sıcaklığı <strong>${T2} K</strong> değerine getiriliyor.<br>` +
            `<small>İpucu verisi: <em>R</em> değerini Tablo A-2a'dan, <em>c<sub>v</sub></em> değerini Tablo A-2b'den ortalama sıcaklık ` +
            `<em>T<sub>ort</sub> = (T₁+T₂)/2 = ${T_ort} K</em> için okuyunuz.</small>`,
          ipucu: "Kap rijit olduğundan hacim sabit kalır ve sınır işi sıfırdır; basınç sıcaklıkla doğru orantılı değişir, aktarılan ısı ise iç enerji değişimine eşitlenir.",
          fields: [
            {
              key: "m",
              label: "Kaptaki gaz kütlesi m (kg)",
              ans: round(m, 4),
              tol: { rel: 0.03, abs: 0.005 },
              unit: "kg",
              traps: [
                {
                  check: (v) => near(v, mWrongT1, m),
                  msg: "Sıcaklık zaten Kelvin (K) cinsinden verilmiş; fazladan +273 eklemiş olabilirsin."
                },
                {
                  check: (v) => near(v, 1 / m, m),
                  msg: "Pay ve paydayı ters bölmüş gibisin: m = (P₁·V) / (R·T₁)."
                }
              ]
            },
            {
              key: "P2",
              label: "Son basınç P₂ (kPa)",
              ans: round(P2, 2),
              tol: { rel: 0.03, abs: 0.5 },
              unit: "kPa",
              traps: [
                {
                  check: (v) => near(v, P2WrongInv, P2),
                  msg: "T₁ ve T₂ oranını ters çevirmişsin! P₂ = P₁ · (T₂ / T₁) olmalı."
                },
                {
                  check: (v) => near(v, P2WrongC, P2),
                  msg: "Sıcaklık zaten Kelvin (K) verilmişti; +273 eklemeden doğrudan oranlamalısın."
                }
              ]
            },
            {
              key: "Q",
              label: "Net ısı transferi Q (kJ, sisteme giren +, çıkan -)",
              ans: round(Q, 2),
              tol: { rel: 0.03, abs: 0.5 },
              unit: "kJ",
              traps: [
                {
                  check: (v) => near(v, QWrongCp, Q),
                  msg: "Sabit hacimli süreçte Q = ΔU hesaplanırken cₚ değil cᵥ kullanmalısın!"
                },
                {
                  check: (v) => near(v, QWrongSign, Q),
                  msg: "Isı yönünün işareti ters! Isıtma durumunda sisteme ısı girer (+), soğutmada çıkar (-)."
                }
              ]
            }
          ],
          cozum: [
            `<b>1. Kütle hesabı:</b> Kapalı kapta gazın miktarı süreç boyunca değişmez. İdeal gaz denkleminden:<br>` +
              `<code>m = (P₁·V) / (R·T₁) = (${fmt(P1)} × ${fmt(V)}) / (${R} × ${T1}) = <b>${fmt(m, 4)} kg</b></code>`,
            `<b>2. Son basınç:</b> Hacim sabitken moleküller ${isHeat ? "hızlanıp çeperlere daha sık çarptığı" : "yavaşladığı"} için basınç sıcaklıkla orantılı değişir:<br>` +
              `<code>P₂ = P₁ · (T₂ / T₁) = ${fmt(P1)} × (${T2} / ${T1}) = <b>${fmt(P2, 2)} kPa</b></code>`,
            `<b>3. Isı transferi:</b> Sabit hacimde sınır işi W<sub>s</sub> = 0'dır. Tablo A-2b'den ${T_ort} K için cᵥ = ${cv} kJ/kg·K okunur:<br>` +
              `<code>Q = ΔU = m · cᵥ · (T₂ - T₁) = ${fmt(m, 4)} × ${cv} × (${T2} - ${T1}) = <b>${fmt(Q, 2)} kJ</b></code>`
          ]
        };
      }
    },

    // 2. ODADA ELEKTRİK İŞİ
    {
      id: "oda-elektrik",
      baslik: "Yalıtımlı Odada Elektrikli Fan / Isıtıcı",
      konuId: "k1",
      etiket: "Kapalı · Elektrik İşi",
      make() {
        const L = pick([4, 5, 6]);
        const W = pick([5, 6]);
        const H = pick([3, 3.5, 4]);
        const V = L * W * H;
        const P1 = pick([95, 100, 101.3, 105]);
        const T1C = pick([15, 18, 20, 22, 25]);
        const T1K = T1C + 273;
        const WeDotW = pick([80, 100, 120, 150, 200]);
        const dtSaat = pick([2, 3, 4, 5, 6]);
        const device = Math.random() < 0.5 ? "bir vantilatör" : "bir elektrikli ısıtıcı";

        const R = window.TABLES.A2a.Hava.R; // 0.2870
        const cv = window.TABLES.A2a.Hava.cv; // 0.718
        const cp = window.TABLES.A2a.Hava.cp; // 1.005

        const We = (WeDotW / 1000) * (dtSaat * 3600);
        const m = (P1 * V) / (R * T1K);
        const T2C = T1C + We / (m * cv);

        const WeNoKw = WeDotW * (dtSaat * 3600);
        const WeNoSec = (WeDotW / 1000) * dtSaat;
        const WeMin = (WeDotW / 1000) * (dtSaat * 60);
        const T2WrongCp = T1C + We / (m * cp);
        const mWrongC = (P1 * V) / (R * T1C);
        const T2WrongTC = T1C + We / (mWrongC * cv);
        const T2WrongK = T2C + 273;

        return {
          soru:
            `Boyutları <strong>${L} m × ${W} m × ${H} m</strong> olan tam yalıtımlı ve sızdırmaz bir odada başlangıçta ` +
            `<strong>${fmt(P1)} kPa</strong> basınç ve <strong>${T1C} °C</strong> sıcaklıkta hava vardır. ` +
            `Odanın içindeki <strong>${WeDotW} W</strong> gücündeki ${device} tam <strong>${dtSaat} saat</strong> boyunca çalıştırılıyor.<br>` +
            `<small>Hava için Tablo A-2a sabit değerlerini kullanınız (R = 0.287 kJ/kg·K, cᵥ = 0.718 kJ/kg·K).</small>`,
          ipucu: "Oda yalıtımlı ve sabit hacimli olduğundan odaya elektrikle aktarılan tüm enerji içerideki havanın iç enerjisini artırır.",
          fields: [
            {
              key: "We",
              label: "Odaya verilen toplam elektrik işi Wₑ (kJ)",
              ans: round(We, 1),
              tol: { rel: 0.03, abs: 1 },
              unit: "kJ",
              traps: [
                {
                  check: (v) => near(v, WeNoKw, We),
                  msg: "Gücü Watt (W) olarak bırakıp kW'a (÷1000) çevirmeyi unutmuşsun; sonuç Joule çıktı."
                },
                {
                  check: (v) => near(v, WeNoSec, We),
                  msg: "Süreyi saat olarak bırakmışsın! kJ bulmak için saati saniyeye (×3600) çevirmelisin."
                },
                {
                  check: (v) => near(v, WeMin, We),
                  msg: "Saati saniye (×3600) yerine dakikaya (×60) çevirmişsin."
                }
              ]
            },
            {
              key: "T2",
              label: "Süre sonunda odadaki havanın sıcaklığı T₂ (°C)",
              ans: round(T2C, 2),
              tol: { rel: 0.03, abs: 0.5 },
              unit: "°C",
              traps: [
                {
                  check: (v) => near(v, T2WrongCp, T2C),
                  msg: "Sabit hacimli odada cₚ = 1.005 yerine cᵥ = 0.718 kullanmalısın!"
                },
                {
                  check: (v) => near(v, T2WrongTC, T2C),
                  msg: "Kütle hesabında T₁ sıcaklığını Kelvin'e (+273) çevirmeyi unutmuşsun."
                },
                {
                  check: (v) => near(v, T2WrongK, T2C),
                  msg: "Sonucu Kelvin (K) olarak bırakmış olabilirsin; soru °C istiyor (-273)."
                }
              ]
            }
          ],
          cozum: [
            `<b>1. Elektrik işi:</b> Watt (J/s) değerini kW'a ve saati saniyeye çevirerek toplam aktarılan enerjiyi bulalım:<br>` +
              `<code>Wₑ = (${WeDotW} / 1000) kW × (${dtSaat} × 3600) s = <b>${fmt(We, 1)} kJ</b></code>`,
            `<b>2. Hava kütlesi:</b> Oda hacmi V = ${L}×${W}×${H} = ${fmt(V)} m³ ve T₁ = ${T1C} + 273 = ${fmt(T1K, 2)} K:<br>` +
              `<code>m = (P₁·V) / (R·T₁) = (${fmt(P1)} × ${fmt(V)}) / (0.287 × ${fmt(T1K, 2)}) = <b>${fmt(m, 3)} kg</b></code>`,
            `<b>3. Son sıcaklık:</b> Yalıtımlı (Q=0) ve rijit (W<sub>s</sub>=0) odada elektrik işi doğrudan iç enerjiyi artırır:<br>` +
              `<code>Wₑ = m · cᵥ · (T₂ - T₁) &Rightarrow; T₂ = ${T1C} + ${fmt(We, 1)} / (${fmt(m, 3)} × 0.718) = <b>${fmt(T2C, 2)} °C</b></code>`
          ]
        };
      }
    },

    // 3. SABİT BASINÇTA SU BUHARI (PİSTON-SİLİNDİR)
    {
      id: "sabit-basinc-su",
      baslik: "Sabit Basınçlı Piston-Silindirde Kızgın Su Buharı",
      konuId: "k1",
      etiket: "Kapalı · Buhar Piston",
      make() {
        const P = pick([300, 500, 800, 2000]);
        const temps = window.TermoMath.keysN(window.TABLES.A6[P]);
        const i1 = rInt(0, temps.length - 1);
        let i2 = rInt(0, temps.length - 1);
        while (i2 === i1) i2 = rInt(0, temps.length - 1);
        const T1 = temps[i1];
        const T2 = temps[i2];
        const m = pick([0.5, 0.8, 1.2, 1.5, 2.0, 2.5, 3.0]);

        const [v1, u1, h1] = window.TABLES.A6[P][T1];
        const [v2, u2, h2] = window.TABLES.A6[P][T2];

        const Q = m * (h2 - h1);
        const Ws = m * P * (v2 - v1);

        const QWrongDu = m * (u2 - u1);
        const QWrongSign = -Q;
        const WsWrongNoM = P * (v2 - v1);
        const WsWrongMpa = (m * (P / 1000) * (v2 - v1));
        const WsWrongPa = m * (P * 1000) * (v2 - v1);
        const WsWrongSign = -Ws;

        return {
          soru:
            `Sürtünmesiz, sabit basınçlı bir piston-silindir düzeneğinde <strong>${fmt(m)} kg</strong> kızgın su buharı ` +
            `<strong>${P} kPa</strong> basınç altında <strong>${T1} °C</strong> sıcaklıktan <strong>${T2} °C</strong> sıcaklığa ` +
            `${T2 > T1 ? "ısıtılmaktadır" : "soğutulmaktadır"}.<br>` +
            `<small>Su buharı özelliklerini Tablo A-6'dan okuyunuz.</small>`,
          ipucu: "Sabit basınçta hareketli piston hem ısı alır hem de hacim değişimiyle iş yapar; bu ikisinin birleşimi doğrudan entalpi değişimini (Δh) verir.",
          fields: [
            {
              key: "Q",
              label: "Isı transferi Q (kJ, sisteme giren +, çıkan -)",
              ans: round(Q, 2),
              tol: { rel: 0.03, abs: 1 },
              unit: "kJ",
              traps: [
                {
                  check: (v) => near(v, QWrongDu, Q),
                  msg: "Sabit basınçlı piston-silindirde sınır işini ihmal edip Q = m·Δu yazmışsın! Sabit basınçta Q = m·Δh olmalıdır."
                },
                {
                  check: (v) => near(v, QWrongSign, Q),
                  msg: "İşaret ters! (h₂ - h₁) yerine (h₁ - h₂) almış olabilirsin."
                }
              ]
            },
            {
              key: "Ws",
              label: "Sınır işi Wₛ (kJ, sistemin yaptığı +, sisteme yapılan -)",
              ans: round(Ws, 2),
              tol: { rel: 0.03, abs: 0.5 },
              unit: "kJ",
              traps: [
                {
                  check: (v) => near(v, WsWrongPa, Ws),
                  msg: "Basıncı Pa'a (×1000) çevirmişsin; kPa · m³ zaten doğrudan kJ verir!"
                },
                {
                  check: (v) => near(v, WsWrongMpa, Ws),
                  msg: "Basıncı MPa'a (÷1000) çevirmişsin; kPa · m³ doğrudan kJ verir."
                },
                {
                  check: (v) => near(v, WsWrongNoM, Ws),
                  msg: "Özgül hacim farkını kütle m ile çarpmayı unutmuşsun: Wₛ = m·P·(v₂ - v₁)."
                },
                {
                  check: (v) => near(v, WsWrongSign, Ws),
                  msg: "Sınır işinin işareti ters! Genleşmede sistem iş yapar (+), sıkışmada sisteme iş yapılır (-)."
                }
              ]
            }
          ],
          cozum: [
            `<b>1. Tablo A-6 okumaları (${P} kPa):</b><br>` +
              `Hal 1 (${T1} °C): v₁ = ${v1} m³/kg, h₁ = ${h1} kJ/kg<br>` +
              `Hal 2 (${T2} °C): v₂ = ${v2} m³/kg, h₂ = ${h2} kJ/kg`,
            `<b>2. Isı transferi:</b> Sabit basınçlı süreçte sınır işi de iç enerji değişiminin üzerine eklendiğinden net ısı entalpi değişimine eşittir:<br>` +
              `<code>Q = m · (h₂ - h₁) = ${fmt(m)} × (${h2} - ${h1}) = <b>${fmt(Q, 2)} kJ</b></code>`,
            `<b>3. Sınır işi:</b> Basınç sabit olduğu için kPa·m³ = kJ birimiyle doğrudan çarpım yapılır:<br>` +
              `<code>Wₛ = m · P · (v₂ - v₁) = ${fmt(m)} × ${P} × (${v2} - ${v1}) = <b>${fmt(Ws, 2)} kJ</b></code>`
          ]
        };
      }
    },

    // 4. ÇEVRE / SINIR İŞİ (İZOTERMİK veya POLİTROPİK)
    {
      id: "cevre-sinir-isi",
      baslik: "İzotermal veya Politropik Sınır İşi",
      konuId: "k1",
      etiket: "Kapalı · Sınır İşi",
      make() {
        const gasPick = pick([
          { ad: "Hava", R: window.TABLES.A2a.Hava.R },
          { ad: "Azot (N₂)", R: window.TABLES.A2a.N2.R },
          { ad: "Helyum (He)", R: window.TABLES.A2a.He.R }
        ]);
        const isIso = Math.random() < 0.5;
        const n = isIso ? 1 : pick([1.2, 1.25, 1.3, 1.35, 1.4]);
        const m = pick([0.2, 0.4, 0.5, 0.8, 1.0, 1.5]);
        const P1 = pick([100, 150, 200, 300, 400]);
        const T1C = pick([20, 27, 40, 50, 77, 100]);
        const T1K = T1C + 273;
        const ratio = pick([0.4, 0.5, 2, 2.5, 3]);
        const P2 = round(P1 * ratio, 1);

        const V1 = (m * gasPick.R * T1K) / P1;
        const V1WrongC = (m * gasPick.R * T1C) / P1;

        let V2, W12, trapsW;
        if (isIso) {
          V2 = V1 * (P1 / P2);
          W12 = P1 * V1 * Math.log(P1 / P2);
          const WWrongLog10 = P1 * V1 * Math.log10(P1 / P2);
          const WWrongSign = -W12;
          const WWrongC = P1 * V1WrongC * Math.log(P1 / P2);
          trapsW = [
            {
              check: (v) => near(v, WWrongLog10, W12),
              msg: "İzotermal sınır işinde onluk logaritma (log₁₀) değil doğal logaritma (ln) kullanmalısın!"
            },
            {
              check: (v) => near(v, WWrongSign, W12),
              msg: "İşaret ters! P₁/P₂ yerine P₂/P₁ almış olabilirsin (genleşmede iş +, sıkıştırmada -)."
            },
            {
              check: (v) => near(v, WWrongC, W12),
              msg: "Başlangıç hacmi V₁ hesabında T₁ sıcaklığını Kelvin'e çevirmeyi unutmuşsun."
            }
          ];
        } else {
          V2 = V1 * Math.pow(P1 / P2, 1 / n);
          W12 = (P2 * V2 - P1 * V1) / (1 - n);
          const WWrongSign = -W12;
          const V2WrongPow = V1 * Math.pow(P1 / P2, n);
          const WWrongPow = (P2 * V2WrongPow - P1 * V1) / (1 - n);
          const V2WrongC = V1WrongC * Math.pow(P1 / P2, 1 / n);
          const WWrongC = (P2 * V2WrongC - P1 * V1WrongC) / (1 - n);
          trapsW = [
            {
              check: (v) => near(v, WWrongSign, W12),
              msg: "Paydadaki (1 - n) işaretini ters çevirmişsin (n - 1 yazmış olabilirsin)!"
            },
            {
              check: (v) => near(v, WWrongPow, W12),
              msg: "Politropik hacim oranında V₂ = V₁·(P₁/P₂)^(1/n) yerine üstel olarak n kullanmış olabilirsin."
            },
            {
              check: (v) => near(v, WWrongC, W12),
              msg: "V₁ hesabında sıcaklığı Kelvin'e (+273) çevirmeyi unutmuşsun."
            }
          ];
        }

        const procText = isIso
          ? `sabit sıcaklıkta (izotermal)`
          : `<code>P·V<sup>${n}</sup> = sabit</code> politropik hal değişimi ile`;

        return {
          soru:
            `Bir piston-silindir düzeneğinde bulunan <strong>${fmt(m)} kg ${gasPick.ad}</strong>, başlangıçta ` +
            `<strong>${fmt(P1)} kPa</strong> basınç ve <strong>${T1C} °C</strong> sıcaklıktadır. Gaz ${procText} ` +
            `<strong>${fmt(P2)} kPa</strong> basınca ${P2 > P1 ? "sıkıştırılmaktadır" : "genleşmektedir"}.<br>` +
            `<small>${gasPick.ad} için gaz sabitini Tablo A-2a'dan alınız (R = ${gasPick.R} kJ/kg·K).</small>`,
          ipucu: isIso
            ? "Sıcaklık sabitken basınç-hacim çarpımı (P·V) sabit kalır; bu yüzden sınır işinin integralinden doğal logaritma (ln) çıkar."
            : "Politropik süreçte son hacmi P·Vⁿ = sabit bağıntısından bulduktan sonra kapalı formülde (1 - n) paydasının işaretine dikkat edin.",
          fields: [
            {
              key: "V1",
              label: "Başlangıç hacmi V₁ (m³)",
              ans: round(V1, 4),
              tol: { rel: 0.03, abs: 0.002 },
              unit: "m³",
              traps: [
                {
                  check: (v) => near(v, V1WrongC, V1),
                  msg: "İdeal gaz denkleminde T₁ sıcaklığını °C olarak bırakmışsın; +273 ile Kelvin'e çevirmelisin."
                }
              ]
            },
            {
              key: "W12",
              label: "Sınır işi W₁₂ (kJ, sistemin yaptığı +, sisteme yapılan -)",
              ans: round(W12, 2),
              tol: { rel: 0.03, abs: 0.5 },
              unit: "kJ",
              traps: trapsW
            }
          ],
          cozum: isIso
            ? [
                `<b>1. Başlangıç hacmi:</b> T₁ = ${T1C} + 273 = ${fmt(T1K, 2)} K olmak üzere:<br>` +
                  `<code>V₁ = (m·R·T₁) / P₁ = (${fmt(m)} × ${gasPick.R} × ${fmt(T1K, 2)}) / ${fmt(P1)} = <b>${fmt(V1, 4)} m³</b></code>`,
                `<b>2. İzotermal sınır işi:</b> P₁·V₁ = P₂·V₂ olduğu için V₂/V₁ = P₁/P₂ oranı doğal logaritma içinde yer alır:<br>` +
                  `<code>W₁₂ = P₁·V₁·ln(P₁/P₂) = ${fmt(P1)} × ${fmt(V1, 4)} × ln(${fmt(P1)}/${fmt(P2)}) = <b>${fmt(W12, 2)} kJ</b></code>`
              ]
            : [
                `<b>1. Başlangıç hacmi:</b> T₁ = ${T1C} + 273 = ${fmt(T1K, 2)} K:<br>` +
                  `<code>V₁ = (m·R·T₁) / P₁ = (${fmt(m)} × ${gasPick.R} × ${fmt(T1K, 2)}) / ${fmt(P1)} = <b>${fmt(V1, 4)} m³</b></code>`,
                `<b>2. Son hacim:</b> Politropik bağıntıdan V₂ = V₁·(P₁/P₂)<sup>1/${n}</sup> = ${fmt(V1, 4)} × (${fmt(P1)}/${fmt(P2)})<sup>1/${n}</sup> = <b>${fmt(V2, 4)} m³</b>`,
                `<b>3. Politropik sınır işi:</b><br>` +
                  `<code>W₁₂ = (P₂·V₂ - P₁·V₁) / (1 - n) = (${fmt(P2)}×${fmt(V2, 4)} - ${fmt(P1)}×${fmt(V1, 4)}) / (1 - ${n}) = <b>${fmt(W12, 2)} kJ</b></code>`
              ]
        };
      }
    },

    // 5. SÜREKLİLİK & KÜTLE DEBİSİ
    {
      id: "sureklilik-debi",
      baslik: "Boru / Kurutucuda Süreklilik ve Kütle Debisi",
      konuId: "k5",
      etiket: "Süreklilik · Kütle Debisi",
      make() {
        const Dcm = pick([6, 8, 10, 12, 15, 20]);
        const Dm = Dcm / 100;
        const A = (Math.PI * Dm * Dm) / 4;
        const P1 = pick([100, 105, 110, 120]);
        const T1C = pick([20, 22, 25, 27]);
        const T1K = T1C + 273;
        const V1 = pick([4, 5, 6, 8, 10, 12]);
        const P2 = pick([98, 100, 115, 140]);
        const T2C = pick([45, 55, 60, 75, 90]);
        const T2K = T2C + 273;

        const R = window.TABLES.A2a.Hava.R;
        const Vdot1 = A * V1;
        const v1 = (R * T1K) / P1;
        const mdot = Vdot1 / v1;
        const v2 = (R * T2K) / P2;
        const V2 = (mdot * v2) / A;

        const VdotWrong4 = (Math.PI * Dm * Dm) * V1;
        const VdotWrongCm = (Math.PI * Dcm * Dcm / 4) * V1;
        const mdotWrongC = Vdot1 / ((R * T1C) / P1);
        const mdotWrong4 = VdotWrong4 / v1;
        const V2WrongC = V1 * (P1 / P2) * (T2C / T1C);
        const V2WrongInv = V1 * (P2 / P1) * (T1K / T2K);

        const isDryer = Math.random() < 0.5;
        const place = isDryer ? "saç kurutucusu kanalına" : "sabit kesitli dairesel boruya";

        return {
          soru:
            `İç çapı <strong>${Dcm} cm</strong> olan bir ${place} hava, girişte <strong>${P1} kPa</strong> basınç, ` +
            `<strong>${T1C} °C</strong> sıcaklık ve <strong>${V1} m/s</strong> ortalama hızla girmektedir. ` +
            `Hava, çıkışta <strong>${P2} kPa</strong> basınca ve <strong>${T2C} °C</strong> sıcaklığa ulaşarak aynı çaplı kesitten çıkmaktadır.<br>` +
            `<small>Hava için R = 0.287 kJ/kg·K alınız.</small>`,
          ipucu: "Kütlenin korunumu gereği birim zamanda giren hava kütlesi çıkana eşittir; sıcaklık veya basınç değiştiğinde yoğunlukla birlikte çıkış hızı da değişir.",
          fields: [
            {
              key: "Vdot1",
              label: "Giriş hacimsel debisi V̇₁ (m³/s)",
              ans: round(Vdot1, 5),
              tol: { rel: 0.03, abs: 0.0005 },
              unit: "m³/s",
              traps: [
                {
                  check: (v) => near(v, VdotWrong4, Vdot1),
                  msg: "Çapı yarıçap sanıp A = π·D² yazmış olabilirsin! Dairesel alan A = π·D²/4 olmalıdır."
                },
                {
                  check: (v) => near(v, VdotWrongCm, Vdot1),
                  msg: "Çapı cm'den m'ye (÷100) çevirmeyi unutmuşsun!"
                }
              ]
            },
            {
              key: "mdot",
              label: "Kütle debisi ṁ (kg/s)",
              ans: round(mdot, 5),
              tol: { rel: 0.03, abs: 0.0005 },
              unit: "kg/s",
              traps: [
                {
                  check: (v) => near(v, mdotWrongC, mdot),
                  msg: "Özgül hacim hesabında T₁ sıcaklığını Kelvin'e (+273) çevirmeyi unutmuşsun."
                },
                {
                  check: (v) => near(v, mdotWrong4, mdot),
                  msg: "Alan hesabında çapı yarıçap gibi (π·D²) kullanmışsın; π·D²/4 olmalı."
                }
              ]
            },
            {
              key: "V2",
              label: "Çıkış hızı V₂ (m/s)",
              ans: round(V2, 2),
              tol: { rel: 0.03, abs: 0.2 },
              unit: "m/s",
              traps: [
                {
                  check: (v) => near(v, V2WrongC, V2),
                  msg: "Çıkış hızı oranlamasında sıcaklıkları Kelvin'e çevirmeyi unutmuşsun!"
                },
                {
                  check: (v) => near(v, V2WrongInv, V2),
                  msg: "Süreklilik denkleminde yoğunluk/özgül hacim oranını ters çevirmiş olabilirsin."
                }
              ]
            }
          ],
          cozum: [
            `<b>1. Kesit alanı ve hacimsel debi:</b> Çap D = ${Dcm} cm = ${fmt(Dm, 2)} m:<br>` +
              `<code>A = π·D²/4 = π × ${fmt(Dm, 2)}² / 4 = ${fmt(A, 5)} m² &Rightarrow; V̇₁ = A·V₁ = <b>${fmt(Vdot1, 5)} m³/s</b></code>`,
            `<b>2. Kütle debisi:</b> Giriş özgül hacmi v₁ = (R·T₁)/P₁ = (0.287 × ${fmt(T1K, 2)}) / ${P1} = ${fmt(v1, 4)} m³/kg:<br>` +
              `<code>ṁ = V̇₁ / v₁ = ${fmt(Vdot1, 5)} / ${fmt(v1, 4)} = <b>${fmt(mdot, 5)} kg/s</b></code>`,
            `<b>3. Çıkış hızı:</b> Çıkış özgül hacmi v₂ = (0.287 × ${fmt(T2K, 2)}) / ${P2} = ${fmt(v2, 4)} m³/kg ve kesit alanı aynı olduğundan:<br>` +
              `<code>V₂ = (ṁ · v₂) / A = <b>${fmt(V2, 2)} m/s</b></code>`
          ]
        };
      }
    },

    // 6. LÜLE VE YAYICI
    {
      id: "lule-yayici",
      baslik: "Adyabatik Hava Lülesi / Yayıcısı",
      konuId: "k7",
      etiket: "Açık · Lüle & Yayıcı",
      make() {
        const isNozzle = Math.random() < 0.5;
        const cp = pick([1.005, 1.02]);
        const R = window.TABLES.A2a.Hava.R;

        const T1C = isNozzle ? pick([150, 200, 250, 300]) : pick([10, 20, 25, 30]);
        const T1K = T1C + 273;
        const V1 = isNozzle ? pick([30, 40, 50, 60]) : pick([220, 250, 280, 300]);
        const V2 = isNozzle ? pick([220, 260, 300, 350]) : pick([30, 40, 50, 60]);
        const P1 = isNozzle ? pick([200, 300, 400]) : pick([80, 90, 100]);
        const A1cm2 = isNozzle ? pick([40, 60, 80, 100]) : pick([80, 100, 120, 150]);
        const A1m2 = A1cm2 * 1e-4;

        const v1 = (R * T1K) / P1;
        const mdot = (A1m2 * V1) / v1;
        const T2C = T1C + (V1 * V1 - V2 * V2) / (2000 * cp);

        const mdotWrongCm = (A1cm2 * V1) / v1;
        const mdotWrongC = (A1m2 * V1) / ((R * T1C) / P1);
        const T2WrongNoDiv = T1C + (V1 * V1 - V2 * V2) / (2 * cp);
        const T2WrongSign = T1C + (V2 * V2 - V1 * V1) / (2000 * cp);
        const T2WrongCv = T1C + (V1 * V1 - V2 * V2) / (2000 * 0.718);

        return {
          soru:
            `Yalıtımlı (adyabatik) bir ${isNozzle ? "lüleye" : "yayıcıya"} hava <strong>${P1} kPa</strong> basınç, ` +
            `<strong>${T1C} °C</strong> sıcaklık ve <strong>${V1} m/s</strong> hızla girmektedir. ` +
            `Giriş kesit alanı <strong>${A1cm2} cm²</strong> ve çıkış hızı <strong>${V2} m/s</strong> olarak ölçülmüştür.<br>` +
            `<small>Hava için cₚ = ${cp} kJ/kg·K ve R = 0.287 kJ/kg·K alınız.</small>`,
          ipucu: isNozzle
            ? "Lülede akışkan hızlanırken kinetik enerji kazanır; adyabatik olduğundan bu enerji entalpiden karşılanır ve sıcaklık düşer."
            : "Yayıcıda akışkan yavaşlayıp kinetik enerji kaybeder; bu enerji entalpiye dönüşerek sıcaklığı yükseltir.",
          fields: [
            {
              key: "mdot",
              label: "Kütle debisi ṁ (kg/s)",
              ans: round(mdot, 4),
              tol: { rel: 0.03, abs: 0.005 },
              unit: "kg/s",
              traps: [
                {
                  check: (v) => near(v, mdotWrongCm, mdot),
                  msg: "Giriş alanını cm² olarak bırakmışsın! m² için 10⁻⁴ ile çarpmalısın."
                },
                {
                  check: (v) => near(v, mdotWrongC, mdot),
                  msg: "Özgül hacim hesabında T₁ sıcaklığını Kelvin'e çevirmeyi unutmuşsun."
                }
              ]
            },
            {
              key: "T2",
              label: "Çıkış sıcaklığı T₂ (°C)",
              ans: round(T2C, 2),
              tol: { rel: 0.03, abs: 0.5 },
              unit: "°C",
              traps: [
                {
                  check: (v) => near(v, T2WrongNoDiv, T2C),
                  msg: "(V₂² - V₁²)/2 değerini 1000'e bölüp kJ/kg birimine çevirmeyi unutmuşsun! (J/kg vs kJ/kg tuzağı)"
                },
                {
                  check: (v) => near(v, T2WrongSign, T2C),
                  msg: isNozzle
                    ? "İşareti ters almışsın! Lülede hız artarken akışkan soğur (T₂ < T₁)."
                    : "İşareti ters almışsın! Yayıcıda hız düşerken akışkan ısınır (T₂ > T₁)."
                },
                {
                  check: (v) => near(v, T2WrongCv, T2C),
                  msg: "Açık sistem enerji denkleminde Δh = cₚ·ΔT kullanmalısın (cᵥ değil)!"
                }
              ]
            }
          ],
          cozum: [
            `<b>1. Kütle debisi:</b> A₁ = ${A1cm2} cm² = ${fmt(A1m2, 4)} m² ve T₁ = ${fmt(T1K, 2)} K:<br>` +
              `<code>v₁ = (R·T₁)/P₁ = ${fmt(v1, 4)} m³/kg &Rightarrow; ṁ = (A₁·V₁)/v₁ = <b>${fmt(mdot, 4)} kg/s</b></code>`,
            `<b>2. Çıkış sıcaklığı:</b> Adyabatik (Q=0) ve işsiz (W=0) açık sistemde toplam enerji korunur (h₁ + V₁²/2000 = h₂ + V₂²/2000):<br>` +
              `<code>T₂ = T₁ + (V₁² - V₂²) / (2000 · cₚ) = ${T1C} + (${V1}² - ${V2}²) / (2000 × ${cp}) = <b>${fmt(T2C, 2)} °C</b></code>`
          ]
        };
      }
    },

    // 7. TÜRBİN VE KOMPRESÖR
    {
      id: "turbin-kompresor",
      baslik: "Buhar Türbini veya Gaz Kompresörü",
      konuId: "k7",
      etiket: "Açık · Türbin & Kompresör",
      make() {
        const isTurbine = Math.random() < 0.5;
        if (isTurbine) {
          const P1 = pick([6000, 8000, 10000]);
          const T1 = pick([450, 500, 600]);
          const [ , u1, h1] = window.TABLES.A6[P1][T1];
          const mdot = pick([2, 3, 4, 5, 6, 8, 10]);

          const isMixOut = Math.random() < 0.5;
          const useKE = Math.random() < 0.5;
          const V1 = useKE ? pick([40, 50, 60]) : 0;
          const V2 = useKE ? pick([120, 150, 180]) : 0;

          let outDesc, h2, u2, h2g = NaN;
          if (isMixOut) {
            const P2 = pick([10, 20, 50, 100]);
            const x2 = pick([0.88, 0.90, 0.92, 0.95]);
            const row2 = window.TABLES.A5[P2]; // [Tdoy, vf, vg, uf, ufg, ug, hf, hfg, hg]
            h2 = row2[6] + x2 * row2[7];
            u2 = row2[3] + x2 * row2[4];
            h2g = row2[8];
            outDesc = `<strong>${P2} kPa</strong> basınca ve kuruluk derecesi <strong>x₂ = ${x2}</strong> olan ıslak buhar haline`;
          } else {
            const P2 = pick([300, 500, 800]);
            const T2 = pick([200, 300]);
            const row2 = window.TABLES.A6[P2][T2];
            u2 = row2[1];
            h2 = row2[2];
            outDesc = `<strong>${P2} kPa</strong> basınç ve <strong>${T2} °C</strong> kızgın buhar haline`;
          }

          const dKE = (V1 * V1 - V2 * V2) / 2000;
          const Wc = mdot * ((h1 - h2) + dKE);

          const WWrongU = mdot * ((u1 - u2) + dKE);
          const WWrongHg = Number.isFinite(h2g) ? mdot * ((h1 - h2g) + dKE) : NaN;
          const WWrongKE1000 = useKE ? mdot * ((h1 - h2) + (V1 * V1 - V2 * V2) / 2) : NaN;
          const WWrongKESign = useKE ? mdot * ((h1 - h2) - dKE) : NaN;

          const keText = useKE
            ? ` Giriş hızı <strong>${V1} m/s</strong>, çıkış hızı <strong>${V2} m/s</strong>'dir.`
            : " Kinetik ve potansiyel enerji değişimleri ihmal edilmektedir.";

          return {
            soru:
              `Adyabatik bir buhar türbinine <strong>${mdot} kg/s</strong> debisiyle <strong>${P1} kPa</strong> basınç ve ` +
              `<strong>${T1} °C</strong> sıcaklıkta giren buhar, türbinden ${outDesc} genişleyerek çıkmaktadır.${keText}<br>` +
              `<small>Buhar özelliklerini Tablo A-5 ve Tablo A-6'dan okuyunuz.</small>`,
            ipucu: "Adyabatik türbinde buharın kaybettiği entalpi (ve varsa kinetik enerji farkı) şafttan güç çıkışı olarak alınır.",
            fields: [
              {
                key: "Wc",
                label: "Türbinin ürettiği güç Ẇ_ç (kW)",
                ans: round(Wc, 1),
                tol: { rel: 0.03, abs: 5 },
                unit: "kW",
                traps: [
                  {
                    check: (v) => near(v, WWrongU, Wc),
                    msg: "Açık sistemde Δu değil Δh (entalpi farkı) kullanmalısın!"
                  },
                  {
                    check: (v) => near(v, WWrongHg, Wc),
                    msg: "Çıkışta kuruluk derecesi x₂'yi kullanmadan doğrudan h_g almışsın; h₂ = h_f + x₂·h_fg olmalı."
                  },
                  {
                    check: (v) => near(v, WWrongKE1000, Wc),
                    msg: "Kinetik enerji terimini (V₁² - V₂²)/2 olarak bırakıp 1000'e bölerek kJ/kg'a çevirmeyi unutmuşsun!"
                  },
                  {
                    check: (v) => near(v, WWrongKESign, Wc),
                    msg: "Kinetik enerji teriminin işareti ters! Enerji dengesinden (V₁² - V₂²)/2000 gelir."
                  }
                ]
              }
            ],
            cozum: [
              `<b>1. Tablo okumaları:</b> Giriş (${P1} kPa, ${T1} °C, A-6) h₁ = ${h1} kJ/kg. Çıkışta h₂ = <b>${fmt(h2, 2)} kJ/kg</b>.`,
              `<b>2. Türbin gücü:</b> Sürekli akış enerji denkleminden (q = 0):<br>` +
                `<code>Ẇ_ç = ṁ · [(h₁ - h₂) + (V₁² - V₂²)/2000] = ${mdot} × [(${h1} - ${fmt(h2, 2)})${useKE ? ` + (${V1}² - ${V2}²)/2000` : ""}] = <b>${fmt(Wc, 1)} kW</b></code>`
            ]
          };
        } else {
          // KOMPRESÖR
          const isHe = Math.random() < 0.5;
          const gas = isHe ? window.TABLES.A2a.He : window.TABLES.A2a.Hava;
          const gasName = isHe ? "Helyum (He)" : "Hava";
          const mdotDk = pick([6, 9, 12, 15, 18, 24]);
          const mdot = mdotDk / 60;
          const T1C = pick([15, 20, 25, 27]);
          const T2C = pick([140, 170, 200, 220, 250]);
          const qc = pick([12, 18, 25, 30]);

          const Wg = mdot * (qc + gas.cp * (T2C - T1C));

          const WWrongMin = mdotDk * (qc + gas.cp * (T2C - T1C));
          const WWrongSub = mdot * (gas.cp * (T2C - T1C) - qc);
          const WWrongCv = mdot * (qc + gas.cv * (T2C - T1C));
          const WWrongQcNoM = qc + mdot * gas.cp * (T2C - T1C);

          return {
            soru:
              `Bir kompresöre <strong>${mdotDk} kg/dk</strong> kütle debisiyle <strong>${T1C} °C</strong> sıcaklıkta giren ` +
              `<strong>${gasName}</strong>, sıkıştırılarak <strong>${T2C} °C</strong> sıcaklıkta çıkmaktadır. Sıkıştırma sırasında ` +
              `birim kütle başına çevreye <strong>${qc} kJ/kg</strong> ısı kaybı olmaktadır.<br>` +
              `<small>${gasName} için Tablo A-2a'dan cₚ = ${gas.cp} kJ/kg·K alınız (kinetik/potansiyel enerji ihmal).</small>`,
            ipucu: "Kompresöre verilen güç hem akışkanın entalpisini yükseltir hem de çevreye kaçan ısıyı telafi eder; debinin birimine (kg/dk → kg/s) dikkat edin.",
            fields: [
              {
                key: "Wg",
                label: "Kompresöre verilmesi gereken güç Ẇ_g (kW)",
                ans: round(Wg, 2),
                tol: { rel: 0.03, abs: 0.5 },
                unit: "kW",
                traps: [
                  {
                    check: (v) => near(v, WWrongMin, Wg),
                    msg: "Kütle debisini kg/dk olarak bırakmışsın! kW için ÷60 yaparak kg/s'ye çevirmelisin."
                  },
                  {
                    check: (v) => near(v, WWrongSub, Wg),
                    msg: "Çevreye atılan ısı q_ç'yi çıkarmışsın; kompresör bunu da karşılamalıdır, yani eklenmelidir (+ q_ç)!"
                  },
                  {
                    check: (v) => near(v, WWrongCv, Wg),
                    msg: "Açık sistem olan kompresörde cᵥ değil cₚ kullanmalısın!"
                  },
                  {
                    check: (v) => near(v, WWrongQcNoM, Wg),
                    msg: "q_ç birimi kJ/kg olduğu için onu da kütle debisi ṁ ile çarpmalısın."
                  }
                ]
              }
            ],
            cozum: [
              `<b>1. Birim dönüşümü:</b> <code>ṁ = ${mdotDk} kg/dk / 60 = <b>${fmt(mdot, 3)} kg/s</b></code>`,
              `<b>2. Kompresör güç dengesi:</b> Giren güç = Çıkan ısı + Entalpi artışı:<br>` +
                `<code>Ẇ_g = ṁ · [q_ç + cₚ·(T₂ - T₁)] = ${fmt(mdot, 3)} × [${qc} + ${gas.cp} × (${T2C} - ${T1C})] = <b>${fmt(Wg, 2)} kW</b></code>`
            ]
          };
        }
      }
    },

    // 8. KISILMA VANASI
    {
      id: "kisilma-vanasi",
      baslik: "Su Buharında Kısılma (Boğma) Vanası",
      konuId: "k8",
      etiket: "Açık · Kısılma Vanası",
      make() {
        const P1 = pick([8000, 10000]);
        const P2 = pick([2000, 6000]);
        const T1 = pick([350, 400, 450, 500]);
        const [, u1, h1] = window.TABLES.A6[P1][T1];
        const h2 = h1;
        const T2 = interpInverse(window.TABLES.A6[P2], 2, h2);
        const T2WrongU = interpInverse(window.TABLES.A6[P2], 1, u1);

        return {
          soru:
            `Su buharı bir kısılma vanasına <strong>${P1} kPa</strong> basınç ve <strong>${T1} °C</strong> sıcaklıkta girip ` +
            `<strong>${P2} kPa</strong> basınca düşmektedir.<br>` +
            `<small>Tablo A-6 verileriyle doğrusal interpolasyon kullanarak çıkış özelliklerini bulunuz.</small>`,
          ipucu: "Kısılma vanasında ısı ve iş aktarımı olmadığından (izentalpik süreç) giriş ve çıkış entalpileri birbirine eşit kalır.",
          fields: [
            {
              key: "h2",
              label: "Çıkış entalpisi h₂ (kJ/kg)",
              ans: round(h2, 1),
              tol: { rel: 0.02, abs: 2 },
              unit: "kJ/kg",
              traps: [
                {
                  check: (v) => near(v, u1, h2, 0.03),
                  msg: "Kısılma vanasında u₂ = u₁ değil h₂ = h₁ (entalpi sabit) olur!"
                }
              ]
            },
            {
              key: "T2",
              label: "Çıkış sıcaklığı T₂ (°C)",
              ans: round(T2, 2),
              tol: { rel: 0.03, abs: 1.5 },
              unit: "°C",
              traps: [
                {
                  check: (v) => Number.isFinite(T2WrongU) && near(v, T2WrongU, T2, 0.03, 1.5),
                  msg: "Çıkış sıcaklığını h₂ = h₁ yerine u₂ = u₁ üzerinden interpolasyonla aramış olabilirsin!"
                },
                {
                  check: (v) => near(v, T1, T2, 0.02, 1),
                  msg: "Gerçek gaz (su buharı) ideal gaz gibi davranmaz; kısılma sırasında sıcaklığı düşer (T₂ ≠ T₁)."
                }
              ]
            }
          ],
          cozum: [
            `<b>1. İzentalpik durum:</b> Kısılma vanasında Q ≈ 0, W = 0 ve ΔKE ≈ 0 olduğundan <code>h₂ = h₁</code> olur.<br>` +
              `Tablo A-6 (${P1} kPa, ${T1} °C): <code>h₁ = h₂ = <b>${fmt(h2, 1)} kJ/kg</b></code>`,
            `<b>2. Çıkış sıcaklığı:</b> Tablo A-6'da ${P2} kPa basıncında h₂ = ${fmt(h2, 1)} kJ/kg değerine karşılık gelen sıcaklık doğrusal interpolasyonla:<br>` +
              `<code>T₂ ≈ <b>${fmt(T2, 2)} °C</b></code>`
          ]
        };
      }
    },

    // 9. KARIŞMA ODASI VE ISI DEĞİŞTİRİCİSİ
    {
      id: "karisma-hx",
      baslik: "Karışma Odası veya Isı Değiştiricisi",
      konuId: "k8",
      etiket: "Açık · Karışma & Eşanjör",
      make() {
        const isMixing = Math.random() < 0.5;
        if (isMixing) {
          const T1 = pick([70, 80, 90, 100]); // sıcak su
          const T2 = pick([20, 25, 30]);      // soğuk su
          const T3 = pick([40, 45, 50, 60]);  // karışım çıkışı (T2 < T3 < T1 garanti)
          const mdot1 = pick([1.5, 2.0, 2.5, 3.0, 4.0]);

          const hf1 = window.TABLES.A4[T1][6];
          const hf2 = window.TABLES.A4[T2][6];
          const hf3 = window.TABLES.A4[T3][6];

          const mdot2 = (mdot1 * (hf1 - hf3)) / (hf3 - hf2);

          const mWrongM1Out = (mdot1 * (hf1 - hf3)) / hf2;
          const mWrongNoM1 = (hf1 - hf3) / (hf3 - hf2);
          const mWrongInv = (mdot1 * (hf3 - hf2)) / (hf1 - hf3);

          return {
            soru:
              `Yalıtımlı bir karışma odasında <strong>${mdot1} kg/s</strong> debili <strong>${T1} °C</strong> sıcak su ile ` +
              `<strong>${T2} °C</strong> soğuk su karıştırılarak <strong>${T3} °C</strong> sıcaklıkta çıkış suyu elde ediliyor.<br>` +
              `<small>Sıvı su için Tablo A-4'ten sıkıştırılmış sıvı yaklaşımıyla h ≈ h<sub>f</sub>(T) değerlerini okuyunuz.</small>`,
            ipucu: "Karışım çıkışındaki toplam debi ṁ₁ + ṁ₂'dir; bu debiyi enerji dengesinde sağ tarafa koymayı unutmayın.",
            fields: [
              {
                key: "mdot2",
                label: "Soğuk su kütle debisi ṁ₂ (kg/s)",
                ans: round(mdot2, 3),
                tol: { rel: 0.03, abs: 0.05 },
                unit: "kg/s",
                traps: [
                  {
                    check: (v) => near(v, mWrongM1Out, mdot2),
                    msg: "Çıkış debisini (ṁ₁ + ṁ₂) yerine yalnızca ṁ₁ almış olabilirsin!"
                  },
                  {
                    check: (v) => near(v, mWrongNoM1, mdot2),
                    msg: "Entalpi oranını ṁ₁ = " + mdot1 + " kg/s ile çarpmayı unutmuşsun."
                  },
                  {
                    check: (v) => near(v, mWrongInv, mdot2),
                    msg: "Sıcak ve soğuk farkların oranını ters çevirmişsin."
                  }
                ]
              }
            ],
            cozum: [
              `<b>1. Tablo A-4 entalpileri:</b> h₁ = h<sub>f</sub>(${T1}°C) = ${hf1}, h₂ = h<sub>f</sub>(${T2}°C) = ${hf2}, h₃ = h<sub>f</sub>(${T3}°C) = ${hf3} kJ/kg.`,
              `<b>2. Kütle ve enerji dengesi:</b> ṁ₃ = ṁ₁ + ṁ₂ olduğundan <code>ṁ₁·h₁ + ṁ₂·h₂ = (ṁ₁ + ṁ₂)·h₃</code>:<br>` +
                `<code>ṁ₂ = ṁ₁ · (h₁ - h₃) / (h₃ - h₂) = ${mdot1} × (${hf1} - ${hf3}) / (${hf3} - ${hf2}) = <b>${fmt(mdot2, 3)} kg/s</b></code>`
            ]
          };
        } else {
          // ISI DEĞİŞTİRİCİSİ (Sıcak su + Soğuk hava)
          const TA1 = pick([70, 80, 90, 100]);
          const TA2 = pick([30, 40, 50]);
          const mdotA = pick([1.2, 1.5, 2.0, 2.5, 3.0]);
          const TB1 = pick([15, 20, 25]);
          const TB2 = pick([45, 55, 65]);
          const cpB = window.TABLES.A2a.Hava.cp; // 1.005

          const hfA1 = window.TABLES.A4[TA1][6];
          const hfA2 = window.TABLES.A4[TA2][6];
          const Qdot = mdotA * (hfA1 - hfA2);
          const mdotB = Qdot / (cpB * (TB2 - TB1));

          const mWrongCv = Qdot / (0.718 * (TB2 - TB1));
          const mWrongCpWater = (mdotA * 1.005 * (TA1 - TA2)) / (cpB * (TB2 - TB1));
          const mWrongInv = (cpB * (TB2 - TB1)) / Qdot;

          return {
            soru:
              `İyi yalıtılmış bir ısı değiştiricisinde <strong>${mdotA} kg/s</strong> debili sıcak su (Akışkan A) <strong>${TA1} °C</strong>'tan ` +
              `<strong>${TA2} °C</strong>'a soğurken, karşı akışlı soğuk hava (Akışkan B) <strong>${TB1} °C</strong>'tan <strong>${TB2} °C</strong>'a ısıtılmaktadır.<br>` +
              `<small>Su için Tablo A-4'ten h ≈ h<sub>f</sub>(T), hava için Tablo A-2a'dan cₚ = 1.005 kJ/kg·K alınız.</small>`,
            ipucu: "İki akışkan birbirine karışmaz; suyun bıraktığı tüm ısı enerjisi doğrudan havanın entalpisini yükseltir.",
            fields: [
              {
                key: "mdotB",
                label: "Havanın kütle debisi ṁ_B (kg/s)",
                ans: round(mdotB, 3),
                tol: { rel: 0.03, abs: 0.05 },
                unit: "kg/s",
                traps: [
                  {
                    check: (v) => near(v, mWrongCv, mdotB),
                    msg: "Hava ısıtma hesabında cₚ = 1.005 yerine cᵥ = 0.718 kullanmışsın!"
                  },
                  {
                    check: (v) => near(v, mWrongCpWater, mdotB),
                    msg: "Su tarafı için suyun h_f değerleri (veya ~4.18 kJ/kg·K) yerine havanın özgül ısısını kullanmış olabilirsin."
                  },
                  {
                    check: (v) => near(v, mWrongInv, mdotB),
                    msg: "Oranlamayı ters çevirmiş gibisin: ṁ_B = Q̇ / [cₚ·(T_B2 - T_B1)]."
                  }
                ]
              }
            ],
            cozum: [
              `<b>1. Suyun verdiği ısı:</b> Tablo A-4'ten h<sub>A1</sub> = ${hfA1} ve h<sub>A2</sub> = ${hfA2} kJ/kg:<br>` +
                `<code>Q̇ = ṁ_A · (h_A1 - h_A2) = ${mdotA} × (${hfA1} - ${hfA2}) = <b>${fmt(Qdot, 2)} kW</b></code>`,
              `<b>2. Hava debisi:</b> Bu ısı havayı ısıttığından:<br>` +
                `<code>ṁ_B = Q̇ / [cₚ · (T_B2 - T_B1)] = ${fmt(Qdot, 2)} / [1.005 × (${TB2} - ${TB1})] = <b>${fmt(mdotB, 3)} kg/s</b></code>`
            ]
          };
        }
      }
    },

    // 10. ZAMANA BAĞLI TANK DOLUMU
    {
      id: "tank-dolum",
      baslik: "Sabit Hacimli Hava Tankının Dolumu",
      konuId: "k10",
      etiket: "Zamana Bağlı · Tank Dolumu",
      make() {
        const V = pick([0.5, 0.8, 1.0, 1.5, 2.0]);
        const P1 = pick([100, 120, 150, 200]);
        const T1C = pick([15, 20, 25]);
        const T1K = T1C + 273;
        const ThatC = pick([20, 25, 30]);
        const ThatK = ThatC + 273;
        const P2 = pick([600, 800, 1000, 1200]);
        const T2C = pick([35, 45, 55]);
        const T2K = T2C + 273;

        const R = window.TABLES.A2a.Hava.R;   // 0.2870
        const cp = window.TABLES.A2a.Hava.cp; // 1.005
        const cv = window.TABLES.A2a.Hava.cv; // 0.718

        const m1 = (P1 * V) / (R * T1K);
        const m2 = (P2 * V) / (R * T2K);
        const mg = m2 - m1;

        const Qc = mg * cp * ThatK - (m2 * cv * T2K - m1 * cv * T1K);

        const m1WrongC = (P1 * V) / (R * T1C);
        const m2WrongC = (P2 * V) / (R * T2C);
        const mgWrongC = m2WrongC - m1WrongC;

        const QcWrongUg = mg * cv * ThatK - (m2 * cv * T2K - m1 * cv * T1K);
        const QcWrongHinside = mg * cp * ThatK - (m2 * cp * T2K - m1 * cp * T1K);
        const QcWrongSign = -Qc;
        const QcWrongC = mgWrongC * cp * ThatC - (m2WrongC * cv * T2C - m1WrongC * cv * T1C);

        return {
          soru:
            `Hacmi <strong>${fmt(V)} m³</strong> olan rijit bir tankta başlangıçta <strong>${P1} kPa</strong> basınç ve ` +
            `<strong>${T1C} °C</strong> sıcaklıkta hava vardır. Vana açılarak <strong>${ThatC} °C</strong> sıcaklıktaki besleme hattından ` +
            `tanka hava dolduruluyor. Dolum sonunda tank <strong>${P2} kPa</strong> basınca ve <strong>${T2C} °C</strong> sıcaklığa ulaşıyor.<br>` +
            `<small>Hava için sabit özgül ısıları kullanınız: R = 0.287, cₚ = 1.005, cᵥ = 0.718 kJ/kg·K (0 K referansı: h = cₚ·T, u = cᵥ·T).</small>`,
          ipucu: "Hattan tanka giren hava akış işiyle birlikte entalpi (h_g) taşırken, tankın içinde biriken havanın enerjisi iç enerji (u) olarak depolanır.",
          fields: [
            {
              key: "mg",
              label: "Tanka giren hava kütlesi m_giren (kg)",
              ans: round(mg, 3),
              tol: { rel: 0.03, abs: 0.05 },
              unit: "kg",
              traps: [
                {
                  check: (v) => near(v, mgWrongC, mg),
                  msg: "Başlangıç ve son kütleleri bulurken sıcaklıkları Kelvin'e (+273) çevirmeyi unutmuşsun!"
                }
              ]
            },
            {
              key: "Qc",
              label: "Tanktan çevreye çıkan ısı Q_çıkan (kJ)",
              ans: round(Qc, 1),
              tol: { rel: 0.04, abs: 5 },
              unit: "kJ",
              traps: [
                {
                  check: (v) => near(v, QcWrongUg, Qc),
                  msg: "Hattan giren hava için u_g (cᵥ) kullanmışsın; akan kütle akış işi de taşıdığı için h_g (cₚ) kullanılmalıdır!"
                },
                {
                  check: (v) => near(v, QcWrongHinside, Qc),
                  msg: "Tankın içindeki ilk ve son durum için h (cₚ) kullanmışsın; sabit hacimdeki iç enerji u (cᵥ) olmalıdır!"
                },
                {
                  check: (v) => near(v, QcWrongSign, Qc),
                  msg: "Isı dengesinin işareti ters! Q_çıkan = m_giren·h_g - (m₂·u₂ - m₁·u₁) olmalı."
                },
                {
                  check: (v) => near(v, QcWrongC, Qc),
                  msg: "Sıcaklıkları °C bırakmışsın; hem kütle hem enerji terimlerinde Kelvin (K) kullanılmalıdır!"
                }
              ]
            }
          ],
          cozum: [
            `<b>1. Kütleler:</b> T₁ = ${fmt(T1K, 2)} K, T₂ = ${fmt(T2K, 2)} K, T_hat = ${fmt(ThatK, 2)} K:<br>` +
              `<code>m₁ = (${P1}×${fmt(V)})/(0.287×${fmt(T1K, 2)}) = ${fmt(m1, 3)} kg, &nbsp; m₂ = (${P2}×${fmt(V)})/(0.287×${fmt(T2K, 2)}) = ${fmt(m2, 3)} kg</code><br>` +
              `<code>m_giren = m₂ - m₁ = <b>${fmt(mg, 3)} kg</b></code>`,
            `<b>2. Enerji dengesi:</b> Giren enerji (m_giren·h_g) ile biriken iç enerji (m₂·u₂ - m₁·u₁) farkı dışarı ısı olarak çıkar:<br>` +
              `<code>Q_çıkan = m_giren·cₚ·T_hat - (m₂·cᵥ·T₂ - m₁·cᵥ·T₁) = ${fmt(mg, 3)}×1.005×${fmt(ThatK, 2)} - (${fmt(m2, 3)}×0.718×${fmt(T2K, 2)} - ${fmt(m1, 3)}×0.718×${fmt(T1K, 2)}) = <b>${fmt(Qc, 1)} kJ</b></code>`
          ]
        };
      }
    }
  ];

  window.GENERATORS = GENERATORS;

  window.checkField = function (field, rawInput) {
    if (rawInput === null || rawInput === undefined || String(rawInput).trim() === "") {
      return { state: "empty", msg: "Bir sayısal değer girin." };
    }
    const cleaned = String(rawInput).trim().replace(",", ".");
    if (!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(cleaned)) {
      return { state: "invalid", msg: "Geçerli bir sayı formatı girin (ör. 125.4 veya 125,4)." };
    }
    const val = parseFloat(cleaned);
    if (!Number.isFinite(val)) {
      return { state: "invalid", msg: "Geçerli bir sonlu sayı girin." };
    }

    const ans = field.ans;
    const diff = Math.abs(val - ans);
    let isOk = false;
    if (typeof field.tol === "object" && field.tol !== null) {
      const absTol = field.tol.abs !== undefined ? field.tol.abs : 0;
      const relTol = field.tol.rel !== undefined ? field.tol.rel : 0.03;
      isOk = diff <= Math.max(absTol, Math.abs(ans) * relTol);
    } else {
      const relTol = typeof field.tol === "number" ? field.tol : 0.03;
      isOk = diff <= Math.max(1e-4, Math.abs(ans) * relTol);
    }

    if (isOk) {
      return {
        state: "ok",
        msg: `Doğru! (${fmt(ans)} ${field.unit || ""})`.trim()
      };
    }

    if (Array.isArray(field.traps)) {
      for (let i = 0; i < field.traps.length; i++) {
        const t = field.traps[i];
        try {
          if (t && typeof t.check === "function" && t.check(val)) {
            return {
              state: "bad",
              msg: t.msg,
              trap: t.msg
            };
          }
        } catch (_) {
          // Tuzak kontrolündeki olası hatayı yut
        }
      }
    }

    return {
      state: "bad",
      msg: "Beklenen aralıkta değil; formülü, tablo okumalarını ve birimleri kontrol et.",
      trap: null
    };
  };

  window.buildExam = function () {
    const byId = {};
    GENERATORS.forEach((g) => {
      byId[g.id] = g;
    });

    const categories = [
      ["sabit-hacim-gaz", "oda-elektrik", "sabit-basinc-su", "cevre-sinir-isi"],
      ["sureklilik-debi", "lule-yayici"],
      ["turbin-kompresor"],
      ["kisilma-vanasi", "karisma-hx"],
      ["tank-dolum"]
    ];

    return categories.map((group) => {
      const id = pick(group);
      const gen = byId[id];
      return {
        genId: gen.id,
        baslik: gen.baslik,
        etiket: gen.etiket,
        puan: 20,
        inst: gen.make()
      };
    });
  };
})();

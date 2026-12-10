"use strict";
// 20 çözümlü final sorusu — özgün Türkçe anlatım, doğrulanmış tablo değerleri ve adım adım çözüm rehberi.

window.PROBLEM_GROUPS = [
  {
    id: "g1",
    baslik: "Kapalı Sistemler & Özgül Isılar",
    ids: ["ks1", "ks2", "ks3", "ks4", "ks5", "ks6", "ks7"]
  },
  {
    id: "g2",
    baslik: "Süreklilik, Kütle Debisi & İlk Açık Sistemler",
    ids: ["as1", "as2", "as3", "as4"]
  },
  {
    id: "g3",
    baslik: "Sürekli Akışlı Cihazlar (Lüle, Türbin, Kompresör, Vana, Karışma, Isı Değ., Kanal)",
    ids: ["uy2", "uy3", "uy4", "uy5", "uy6", "uy7", "uy8"]
  },
  {
    id: "g4",
    baslik: "Zamana Değişen Açık Sistemler (Tank Dolumu)",
    ids: ["uy1", "uy9"]
  }
];

window.PROBLEMS = {
  ks1: {
    id: "ks1",
    no: "KS-1",
    kaynak: "Kapalı Sistemler PDF · s.1–2",
    konuId: "k3",
    genId: "sabit-hacim-gaz",
    baslik: "Sabit Hacimli Kapta Hidrojenin Soğutulması",
    etiket: "Sabit hacim · H₂ soğutma",
    diagram: {
      tip: "cihaz",
      cihaz: "kap",
      girdi: ["V = 3 m³ (sabit)", "P₁ = 250 kPa", "T₁ = 550 K"],
      cikti: ["T₂ = 350 K", "P₂ = 159.1 kPa"],
      orta: "H₂ (İdeal Gaz)",
      oklar: ["Q çıkan"]
    },
    soru: "Hacmi 3 m³ olan rijit (esnemez) bir kapta başlangıçta 250 kPa basınçta ve 550 K sıcaklıkta hidrojen gazı (H₂) bulunmaktadır. Gaz, sıcaklığı 350 K seviyesine inene kadar soğutuluyor. Son basıncı ve kaptan dışarı atılan toplam ısıyı belirleyiniz.",
    anla: [
      ["Rijit / sabit hacimli kap", "Kap duvarları oynamaz; hacim değişimi sıfırdır, sınır işi yoktur (W_s = 0)."],
      ["İçeride hidrojen gazı var", "H₂ ideal gazdır; kritik basınca göre düşük basınç ve yüksek sıcaklıkta ideal gaz denklemi ve A-1/A-2b tabloları kullanılır."],
      ["550 K'den 350 K'e soğuma", "Sıcaklık aralığı 200 K gibi geniş olduğu için özgül ısıyı ortalama sıcaklıkta (450 K) okumak en doğru sonucu verir."],
      ["Kütle giriş-çıkışı yok", "Kapalı sistem I. yasası uygulanır; yapılan iş yoksa ısı değişimi doğrudan iç enerji değişimine eşittir."]
    ],
    tetik: [
      "\"Sabit hacimli kap\" gördüğün an sınır işini sıfırla: W_b = 0 ⇒ Q = ΔU.",
      "İdeal gazda T₁ ve T₂ yüksek veya aralık genişse c_v'yi 300 K'den değil, T_ort = (T₁ + T₂)/2 sıcaklığında Tablo A-2b'den seç."
    ],
    adimlar: [
      {
        q: "1. Adım: Kabın içindeki hidrojen kütlesi ne kadardır?",
        a: "<p>İlk olarak gaz miktarını bulalım. Sabit bir kapta basınç, hacim ve sıcaklık biliniyorsa gazın kaç kilogram olduğunu ideal gaz yasası söyler. Hidrojen çok hafif bir gaz olduğu için gaz sabiti R diğer gazlara göre oldukça büyüktür (Tablo A-1: R = 4.124 kJ/kg·K).</p><p class=\"formul\">m = (P₁ · V) / (R · T₁) = (250 × 3) / (4.124 × 550) = 750 / 2268.2 = <b>0.3307 kg</b></p>"
      },
      {
        q: "2. Adım: Soğuma sonunda basınç kaça düşer?",
        a: "<p>Hacim ve kütle aynı kalırken molekülleri yavaşlatırsak (soğutursak) duvarlara çarpan darbe sayısı ve hızı azalır; yani basınç sıcaklıkla doğru orantılı biçimde düşer.</p><p class=\"formul\">P₂ = P₁ · (T₂ / T₁) = 250 × (350 / 550) = <b>159.1 kPa</b></p>"
      },
      {
        q: "3. Adım: Hidrojenin özgül ısısı hangi sıcaklıkta okunmalı?",
        a: "<p>Soğuma boyunca sıcaklık 550 K'den 350 K'e iniyor. Bu aralığın tam ortası ortalama sıcaklığı verir: T_ort = (550 + 350) / 2 = <b>450 K</b>. Tablo A-2b'de H₂ satırından 450 K için <b>c_v,ort = 10.377 kJ/(kg·K)</b> okunur.</p>"
      },
      {
        q: "4. Adım: Kaptan çıkan ısı miktarı nedir?",
        a: "<p>Kap esnemediği için iş yoktur; gazın kaybettiği iç enerji doğrudan dışarı ısı olarak atılır. Sıcaklık düşüşünü pozitif ısı çıkışı olarak yazarsak:</p><p class=\"formul\">Q_çıkan = −ΔU = m · c_v,ort · (T₁ − T₂) = 0.3307 × 10.377 × (550 − 350) = <b>686.3 kJ</b></p>"
      }
    ],
    kagit: [
      "Tablo A-1 (H₂): R = 4.124 kJ/kg·K ⇒ m = P₁V/(RT₁) = 0.3307 kg",
      "Sabit V ve m: P₂ = P₁(T₂/T₁) = 159.1 kPa",
      "T_ort = 450 K ⇒ Tablo A-2b: c_v,ort = 10.377 kJ/kg·K",
      "W = 0 ⇒ Q_çıkan = m·c_v,ort·(T₁ − T₂) = 686.3 kJ"
    ],
    tuzaklar: [
      "H₂ için havanın R = 0.287 veya c_v = 0.718 değerini ezbere yazmak — mutlaka Tablo A-1 ve A-2b'ye bak!",
      "Sıcaklıklar zaten Kelvin (550 K, 350 K) verilmişken yanlışlıkla tekrar +273 eklemek."
    ],
    pdfNot: null,
    cevap: "P₂ = 159.1 kPa · Q_çıkan = 686.3 kJ"
  },

  ks2: {
    id: "ks2",
    no: "KS-2",
    kaynak: "Kapalı Sistemler PDF · s.3–5",
    konuId: "k1",
    genId: "oda-elektrik",
    baslik: "Yalıtımlı Odada Vantilatörün Havayı Isıtması",
    etiket: "Kapalı sistem · Elektrik işi",
    diagram: {
      tip: "cihaz",
      cihaz: "oda",
      girdi: ["V = 4×6×6 = 144 m³", "P₁ = 100 kPa, T₁ = 15°C"],
      cikti: ["T₂ = 58.2°C (iki yolla)"],
      orta: "150 W Vantilatör · 10 saat",
      oklar: ["W_e giren (5400 kJ)", "Q = 0"]
    },
    soru: "Boyutları 4 m × 6 m × 6 m olan tamamen sızdırmaz ve ısıca yalıtılmış bir odada başlangıçta 100 kPa ve 15°C'de hava vardır. Odadaki 150 W gücündeki bir vantilatör 10 saat boyunca aralıksız çalıştırılıyor. Odanın son sıcaklığını hem sabit özgül ısı (300 K) kabulüyle hem de Tablo A-17 kullanarak hesaplayınız.",
    anla: [
      ["Tamamen sızdırmaz ve yalıtımlı", "Kütle girip çıkmaz (kapalı sistem) ve duvarlardan ısı kaçağı yoktur (Q = 0)."],
      ["150 W vantilatör içeride çalışıyor", "Elektrik şebekesinden sınır içine enerji girer; bu bir elektriksel iştir (W_e,giren). Sürtünmeyle odanın havasını ısıtır."],
      ["Hacim 4 × 6 × 6 = 144 m³", "Oda duvarları esnemez, dolayısıyla sınır işi sıfırdır (W_b = 0)."],
      ["İki farklı çözüm yolu isteniyor", "Yol 1'de c_v sabit alınır; Yol 2'de sıcaklığa bağlı iç enerji tablosu (A-17) kullanılır."]
    ],
    tetik: [
      "\"Yalıtımlı oda içinde fan / rezistans / karıştırıcı\" gördüğünde: Q = 0, W_b = 0, yalnızca elektrik/mil işi sisteme girer ⇒ W_giren = ΔU.",
      "Güç (W) ve süre (saat) verilmişse hemen enerjiye çevir: W_e = (P_kW) × (saat × 3600) [kJ]."
    ],
    adimlar: [
      {
        q: "1. Adım: Vantilatör 10 saatte odaya kaç kJ enerji aktarır?",
        a: "<p>Vantilatör aslında havayı soğutmaz; kapalı bir odada elektrikten çektiği her bir Joule enerjiyi önce hava akımına, sonra sürtünmeyle havanın iç enerjisine çevirir. Önce gücü kW'a, süreyi saniyeye çevirelim:</p><p class=\"formul\">W_e,giren = 0.15 kW × (10 × 3600 s) = <b>5400 kJ</b></p>"
      },
      {
        q: "2. Adım: Odadaki havanın kütlesi nedir?",
        a: "<p>Oda hacmi V = 4 × 6 × 6 = 144 m³. Başlangıç sıcaklığı T₁ = 15 + 273 = 288 K. Hava için Tablo A-1'den R = 0.287 kJ/(kg·K) alınır:</p><p class=\"formul\">m = (P₁ · V) / (R · T₁) = (100 × 144) / (0.287 × 288) = <b>174.2 kg</b></p>"
      },
      {
        q: "3. Adım (Yol 1): Sabit özgül ısı ile son sıcaklık kaç olur?",
        a: "<p>Oda sıcaklığı (300 K) için Tablo A-2a'dan havanın <b>c_v = 0.718 kJ/(kg·K)</b> değerini alırız. Enerji dengesi W_e,giren = m · c_v · (T₂ − T₁) olduğundan:</p><p class=\"formul\">5400 = 174.2 × 0.718 × (T₂ − 15) ⇒ T₂ − 15 = 43.17°C ⇒ <b>T₂ = 58.2°C</b></p>"
      },
      {
        q: "4. Adım (Yol 2): Tablo A-17 ile daha hassas sonuç nedir?",
        a: "<p>Tablo A-17'de T₁ = 288 K doğrudan yoktur; 280 K (u = 199.75) ve 290 K (u = 206.91) arasında interpolasyon yapılır: u₁ = 199.75 + 0.8×(206.91 − 199.75) = <b>205.478 kJ/kg</b>.</p><p>Birim kütleye eklenen iş u₂ − u₁ = 5400 / 174.2 = 31.00 kJ/kg olduğuna göre <b>u₂ = 236.48 kJ/kg</b> bulunur. Tablo A-17'de 330 K (235.61) ve 340 K (242.82) arası ters interpolasyonla:</p><p class=\"formul\">T₂ = 330 + 10 × (236.48 − 235.61) / (242.82 − 235.61) = 331.21 K = <b>58.21°C</b></p>"
      }
    ],
    kagit: [
      "V = 144 m³, T₁ = 288 K ⇒ m = 100×144/(0.287×288) = 174.2 kg",
      "W_e,giren = 0.15 kW × 36000 s = 5400 kJ; Q = 0, W_b = 0",
      "Yol 1 (c_v = 0.718): 5400 = 174.2×0.718×(T₂−15) ⇒ T₂ = 58.2°C",
      "Yol 2 (A-17): u₁(288K)=205.478 ⇒ u₂=236.48 ⇒ T₂=331.21 K = 58.21°C"
    ],
    tuzaklar: [
      "Vantilatör havayı serinletir sanıp sıcaklığın düşeceğini beklemek (kapalı odada vantilatör odayı her zaman ısıtır!).",
      "150 W değerini 0.15 kW'a çevirmeyi unutup 5400 kJ yerine 5400000 kJ bulmak.",
      "Sabit hacimli odada yanlışlıkla c_p = 1.005 kullanmak (sınır işi yoksa c_v ve ΔU kullanılır)."
    ],
    pdfNot: null,
    cevap: "T₂ = 58.2°C (Sabit c_v) · T₂ = 58.21°C (Tablo A-17)"
  },

  ks3: {
    id: "ks3",
    no: "KS-3",
    kaynak: "Kapalı Sistemler PDF · s.5–8",
    konuId: "k1",
    genId: "sabit-basinc-su",
    baslik: "Sabit Basınçlı Piston-Silindirde Suyun Isıtılması",
    etiket: "Sabit basınç · Kızgın buhar",
    diagram: {
      tip: "cihaz",
      cihaz: "piston",
      halYolu: "T-v",
      not: "P = 800 kPa izobarı üzerinde kızgın buhar bölgesinde 1→2 ısıtma",
      girdi: ["P₁ = 800 kPa", "V₁ = 0.06 m³", "m = 0.2 kg su"],
      cikti: ["P₂ = 800 kPa", "T₂ = 720.9°C"],
      orta: "Serbest Piston (P = sbt)",
      oklar: ["Q giren = 200 kJ", "W_b çıkan"]
    },
    soru: "Sürtünmesiz ve serbest hareketli bir piston-silindir düzeneğinde 800 kPa basınçta 0.2 kg su, 0.06 m³ hacim kaplamaktadır. Sisteme sabit basınç altında 200 kJ ısı aktarılıyor. Suyun son sıcaklığını bulunuz.",
    anla: [
      ["Serbest hareketli piston", "Piston yukarı çıktıkça basınç sabit kalır (P₁ = P₂ = 800 kPa). Isıtma sırasında sistem genleşerek sınır işi yapar."],
      ["Sabit basınçta kapalı sistem enerjisi", "Sınır işi W_b = P(V₂ − V₁) iç enerjiyle birleştiğinde Q_giren = ΔU + PΔV = ΔH = m(h₂ − h₁) haline sadeleşir."],
      ["Su için tablo kontrolü şart", "İdeal gaz formülü kullanılamaz! Önce v₁ = V₁/m hesaplanıp 800 kPa'daki v_f ve v_g ile kıyaslanmalıdır."]
    ],
    tetik: [
      "\"Piston-silindir\" + \"sabit basınçta ısı girişi\" gördüğün anda ΔU + W_b yerine doğrudan Q = m(h₂ − h₁) yaz; zaman kazandırır.",
      "Fazı bilmiyorsan önce özgül hacmi (v = V/m) bul ve Tablo A-5'teki v_g ile karşılaştır."
    ],
    adimlar: [
      {
        q: "1. Adım: İlk hal hangi fazdadır ve h₁ değeri kaçtır?",
        a: "<p>Önce 1 kg suyun kapladığı hacmi (özgül hacim) bulalım: v₁ = 0.06 / 0.2 = <b>0.300 m³/kg</b>. Tablo A-5'ten P = 800 kPa için doymuş buhar hacmine bakalım: v_g = 0.24035 m³/kg.</p><p>v₁ = 0.300 &gt; v_g olduğundan su başlangıçta <b>kızgın buhardır</b>. Tablo A-6'da 800 kPa altında v = 0.300 m³/kg değeri 250°C (v = 0.29321, h = 2950.4) ile 300°C (v = 0.32416, h = 3056.9) arasındadır. Doğrusal interpolasyonla:</p><p class=\"formul\">h₁ = 2950.4 + [(0.300 − 0.29321) / (0.32416 − 0.29321)] × (3056.9 − 2950.4) = <b>2973.73 kJ/kg</b></p>"
      },
      {
        q: "2. Adım: Isı verildikten sonraki son entalpi (h₂) nedir?",
        a: "<p>Piston serbestçe yükseldiği için verilen 200 kJ ısının bir kısmı iç enerjiyi artırır, kalan kısmı pistonu itmek için sınır işi yapar. İkisinin toplamı doğrudan entalpi artışına eşittir:</p><p class=\"formul\">Q_giren = m · (h₂ − h₁) ⇒ h₂ = 2973.73 + (200 / 0.2) = <b>3973.73 kJ/kg</b></p>"
      },
      {
        q: "3. Adım: h₂ değerinden son sıcaklık T₂ nasıl bulunur?",
        a: "<p>800 kPa basınçta doymuş buhar entalpisi h_g = 2768.3 kJ/kg'dır. h₂ = 3973.73 &gt; h_g olduğu için son hal yine <b>kızgın buhar</b> bölgesindedir. Tablo A-6'da 800 kPa bloğunda 700°C (h = 3925.3) ve 800°C (h = 4157.0) satırları arasında ters interpolasyon yapılır:</p><p class=\"formul\">T₂ = 700 + 100 × (3973.73 − 3925.3) / (4157.0 − 3925.3) = <b>720.9°C</b></p>"
      }
    ],
    kagit: [
      "v₁ = 0.06/0.2 = 0.300 m³/kg > v_g(800 kPa)=0.24035 ⇒ kızgın buhar",
      "A-6 (800 kPa, 250–300°C interpolasyon): h₁ = 2973.73 kJ/kg",
      "Sabit basınçta piston: Q = m(h₂ − h₁) ⇒ h₂ = 2973.73 + 1000 = 3973.73 kJ/kg",
      "A-6 (800 kPa, 700–800°C interpolasyon): T₂ = 720.9°C"
    ],
    tuzaklar: [
      "Piston hareket ettiği halde Q = m(u₂ − u₁) yazıp sınır işini (PΔV) unutmak.",
      "Interpolasyonu 0.300 için v üzerinden yapıp aynı oranı h yerine yanlış sütuna uygulamak."
    ],
    pdfNot: null,
    cevap: "T₂ = 720.9°C"
  },

  ks4: {
    id: "ks4",
    no: "KS-4",
    kaynak: "Kapalı Sistemler PDF · s.9–11",
    konuId: "k1",
    genId: "sabit-basinc-su",
    baslik: "Sabit Hacimli Tankta R-134a'nın Isıtılması",
    etiket: "Sabit hacim · R-134a faz değişimi",
    diagram: {
      tip: "cihaz",
      cihaz: "kap",
      halYolu: "P-v",
      not: "Sabit v₁ = v₂ = 0.04984 m³/kg doğrusu boyunca ıslak buhardan kızgın buhara çıkış",
      girdi: ["V = 0.5 m³ (sabit)", "P₁ = 160 kPa, x₁ = 0.40"],
      cikti: ["P₂ = 700 kPa", "T₂ = 160°C"],
      orta: "R-134a Tankı",
      oklar: ["Q giren = 2703 kJ"]
    },
    soru: "Hacmi 0.5 m³ olan rijit bir tankta başlangıçta 160 kPa basınçta ve kuruluk derecesi x₁ = 0.40 olan R-134a soğutucu akışkanı bulunmaktadır. Akışkan, tank basıncı 700 kPa'a ulaşana kadar ısıtılıyor. Sisteme aktarılan ısı miktarını hesaplayınız.",
    anla: [
      ["x₁ = 0.40 verilmiş", "Akışkan başlangıçta sıvı-buhar karışımıdır (ıslak buhar); kütlenin %40'ı buhar, %60'ı sıvıdır."],
      ["Rijit tank (sabit hacim)", "Isıtma boyunca hacim değişmez (v₂ = v₁) ve sınır işi sıfırdır (W_b = 0)."],
      ["Isı sorulduğuna dikkat", "İş sıfır olduğundan enerji dengesi Q_giren = m(u₂ − u₁) şekline iner; yani h değil u gerekir."]
    ],
    tetik: [
      "Sabit hacimli kapta faz değiştiren akışkan (su veya R-134a) varsa anahtar köprü v₂ = v₁ eşitliğidir!",
      "Sınır işi olmadığında enerji formülünde mutlaka iç enerji (u) kullanılır, entalpi (h) değil."
    ],
    adimlar: [
      {
        q: "1. Adım: Başlangıç halindeki v₁, u₁ ve toplam kütle nasıl bulunur?",
        a: "<p>Tablo A-12'den P₁ = 160 kPa satırını okuruz: v_f = 0.0007437, v_g = 0.12348 m³/kg; u_f = 31.09, u_fg = 190.27 kJ/kg. Karışımın ortalama özgül hacmi ve iç enerjisi kuruluk derecesiyle hesaplanır:</p><p class=\"formul\">v₁ = 0.0007437 + 0.40 × (0.12348 − 0.0007437) = <b>0.04984 m³/kg</b></p><p class=\"formul\">u₁ = 31.09 + 0.40 × 190.27 = <b>107.19 kJ/kg</b></p><p class=\"formul\">m = V / v₁ = 0.5 / 0.04984 = <b>10.03 kg</b></p>"
      },
      {
        q: "2. Adım: Basınç 700 kPa olduğunda akışkan hangi fazdadır?",
        a: "<p>Tank rijit ve kütle sabit olduğu için son özgül hacim değişmez: v₂ = v₁ = 0.04984 m³/kg. Tablo A-12'de P₂ = 700 kPa için v_g = 0.029361 m³/kg'dır. v₂ &gt; v_g olduğu için tüm sıvı buharlaşmış, R-134a <b>kızgın buhar</b> bölgesine geçmiştir.</p>"
      },
      {
        q: "3. Adım: Son iç enerji u₂ ve sisteme verilen ısı nedir?",
        a: "<p>Tablo A-13'te P₂ = 700 kPa altında v = 0.04984 m³/kg değerine baktığımızda tam 160°C satırında <b>u₂ = 376.68 kJ/kg</b> okunur. Sabit hacimde iş olmadığından:</p><p class=\"formul\">Q_giren = m · (u₂ − u₁) = 10.03 × (376.68 − 107.19) = <b>2703 kJ</b></p>"
      }
    ],
    kagit: [
      "A-12 (160 kPa, x₁=0.40): v₁ = 0.04984 m³/kg, u₁ = 107.19 kJ/kg",
      "m = 0.5 / 0.04984 = 10.03 kg",
      "2. hal: P₂ = 700 kPa, v₂ = v₁ = 0.04984 > v_g(0.029361) ⇒ kızgın buhar",
      "A-13 (700 kPa, 160°C): u₂ = 376.68 kJ/kg ⇒ Q_giren = m(u₂ − u₁) = 2703 kJ"
    ],
    tuzaklar: [
      "Sabit hacimli kapta yanlışlıkla Q = m(h₂ − h₁) formülünü kullanmak.",
      "Kuruluk hesabında u₁ = u_f + x·u_g yazmak (doğrusu u_f + x·u_fg)."
    ],
    pdfNot: null,
    cevap: "Q_giren = 2703 kJ"
  },

  ks5: {
    id: "ks5",
    no: "KS-5",
    kaynak: "Kapalı Sistemler PDF · s.11–13",
    konuId: "k1",
    genId: "cevre-sinir-isi",
    baslik: "Üç Hal Değişimli Hava Çevriminde Net İş",
    etiket: "Çevrim · İzotermal + Politropik + İzobar",
    diagram: {
      tip: "cihaz",
      cihaz: "cevrim",
      girdi: ["m = 0.15 kg hava", "P₁ = 2 MPa, T₁ = 350°C"],
      cikti: ["W₁₂ = +37.18 kJ", "W₂₃ = −34.9 kJ", "W₃₁ = −6.98 kJ"],
      orta: "1→2 (T=sbt) · 2→3 (PV^1.2=sbt) · 3→1 (P=sbt)",
      oklar: ["W_net = −4.7 kJ"]
    },
    soru: "Piston-silindir düzeneğindeki 0.15 kg hava başlangıçta 2 MPa basınçta ve 350°C sıcaklıktadır. Hava önce sabit sıcaklıkta 500 kPa'a kadar genişliyor (1→2), ardından PV^1.2 = sabit politropik hal değişimiyle tekrar 2 MPa'a sıkıştırılıyor (2→3) ve son olarak sabit basınçta başlangıç haline geri döndürülüyor (3→1). Her adımda yapılan işi ve çevrimin net işini hesaplayınız.",
    anla: [
      ["Üç adımda başa dönen çevrim", "Çevrimde ΔU_toplam = 0'dır, ancak her işlemin sınır işi P-V eğrisi altındaki alandır; tek tek hesaplanıp toplanmalıdır."],
      ["1→2 İzotermal genişleme", "Sıcaklık sabitken basınç 4 kat düşerse hacim 4 kat artar; sistem dışarı iş verir (W₁₂ > 0)."],
      ["2→3 Politropik (n=1.2) ve 3→1 İzobar sıkışma", "Hacim azaldığı için bu iki adımda da sisteme iş verilir (W₂₃ < 0, W₃₁ < 0)."]
    ],
    tetik: [
      "İzotermal ideal gazda W = P₁V₁ ln(V₂/V₁); politropikte (n ≠ 1) W = (P₃V₃ − P₂V₂)/(1 − n); sabit basınçta W = P(V_son − V_ilk).",
      "İşaret kontrolü: Genişlemede (V_son > V_ilk) iş pozitif, sıkışmada (V_son < V_ilk) iş negatiftir."
    ],
    adimlar: [
      {
        q: "1. Adım: Başlangıç hacmi V₁ ve 1→2 izotermal genişleme işi W₁₂ nedir?",
        a: "<p>Önce başlangıç sıcaklığını Kelvin'e çevirelim: T₁ = 350 + 273 = 623 K. İdeal gaz denkleminden:</p><p class=\"formul\">V₁ = (m · R · T₁) / P₁ = (0.15 × 0.287 × 623) / 2000 = <b>0.01341 m³</b></p><p>1→2 işlemi sabit sıcaklıkta olduğu için P₁V₁ = P₂V₂ eşitliğinden V₂ = 0.01341 × (2000 / 500) = <b>0.05364 m³</b> olur. Genişleme işi:</p><p class=\"formul\">W₁₂ = P₁ · V₁ · ln(V₂ / V₁) = 2000 × 0.01341 × ln(4) = <b>+37.18 kJ</b></p>"
      },
      {
        q: "2. Adım: 2→3 politropik sıkıştırma sonunda hacim V₃ ve iş W₂₃ kaç olur?",
        a: "<p>P₂V₂^1.2 = P₃V₃^1.2 bağıntısından 3. halin hacmi çözülür:</p><p class=\"formul\">V₃ = V₂ · (P₂ / P₃)^(1/1.2) = 0.05364 × (500 / 2000)^(1/1.2) = <b>0.01690 m³</b></p><p>Politropik sınır işi formülünden (n = 1.2):</p><p class=\"formul\">W₂₃ = (P₃V₃ − P₂V₂) / (1 − 1.2) = (2000×0.01690 − 500×0.05364) / (−0.2) = <b>−34.9 kJ</b></p>"
      },
      {
        q: "3. Adım: 3→1 sabit basınç işi W₃₁ ve toplam net iş W_net nedir?",
        a: "<p>Son adımda basınç 2000 kPa'da sabit kalırken hacim 0.01690'dan 0.01341 m³'e iner:</p><p class=\"formul\">W₃₁ = P₃ · (V₁ − V₃) = 2000 × (0.01341 − 0.01690) = <b>−6.98 kJ</b></p><p>Üç adım toplandığında:</p><p class=\"formul\">W_net = 37.18 + (−34.9) + (−6.98) = <b>−4.7 kJ</b></p><p>Sonuç negatif çıktığı için bu çevrimde net olarak sisteme 4.7 kJ iş yapılmaktadır.</p>"
      }
    ],
    kagit: [
      "T₁ = 623 K ⇒ V₁ = 0.15×0.287×623/2000 = 0.01341 m³",
      "1→2 (T=sbt): V₂ = 4·V₁ = 0.05364 m³ ⇒ W₁₂ = P₁V₁ ln(4) = +37.18 kJ",
      "2→3 (n=1.2): V₃ = V₂(500/2000)^(1/1.2) = 0.01690 m³ ⇒ W₂₃ = −34.9 kJ",
      "3→1 (P=2000 kPa): W₃₁ = 2000(0.01341 − 0.01690) = −6.98 kJ",
      "W_net = 37.18 − 34.9 − 6.98 = −4.7 kJ (sisteme iş yapılır)"
    ],
    tuzaklar: [
      "Politropik iş formülünde payı P₂V₂ − P₃V₃ yazıp paydayı 1 − n bırakmak (işareti ters çevirir!).",
      "3→1 sabit basınç işleminde basıncı 500 kPa almak (doğrusu 2 MPa = 2000 kPa)."
    ],
    pdfNot: "Sıcaklık çeviriminde 273 kullanılmıştır; yuvarlama farkıyla W_net = -4.65 kJ yerine -4.7 kJ yazılır.",
    cevap: "W_net = −4.7 kJ (sisteme 4.7 kJ iş yapılır)"
  },

  ks6: {
    id: "ks6",
    no: "KS-6",
    kaynak: "Kapalı Sistemler PDF · s.13–15",
    konuId: "k4",
    genId: "sabit-basinc-su",
    baslik: "Piston-Silindirde R-134a'nın Sıkıştırılmış Sıvıya Soğutulması",
    etiket: "Sıkıştırılmış sıvı yaklaşımı · R-134a",
    diagram: {
      tip: "cihaz",
      cihaz: "piston",
      halYolu: "T-v",
      not: "P = 800 kPa izobarı üzerinde 70°C kızgın buhardan 15°C sıkıştırılmış sıvıya soğutma",
      girdi: ["m = 5 kg R-134a", "P = 800 kPa, T₁ = 70°C"],
      cikti: ["P₂ = 800 kPa, T₂ = 15°C"],
      orta: "Serbest Piston (P = sbt)",
      oklar: ["Q çıkan = 1172.7 kJ", "W_b giren"]
    },
    soru: "Piston-silindir düzeneğinde 800 kPa basınç ve 70°C sıcaklıkta 5 kg R-134a bulunmaktadır. Akışkan sabit basınç altında sıcaklığı 15°C'ye düşene kadar soğutuluyor. Çevreye atılan ısı miktarını hesaplayınız.",
    anla: [
      ["Sabit basınçta piston-silindir", "Soğudukça piston aşağı iner, sınır işi sisteme yapılır; enerji dengesi yine Q_çıkan = H₁ − H₂ = m(h₁ − h₂) şeklindedir."],
      ["800 kPa'da 15°C çok düşük bir sıcaklık", "800 kPa'da doyma sıcaklığı 31.31°C'dir; 15°C bunun altında kaldığı için son hal sıkıştırılmış sıvıdır."],
      ["R-134a sıkıştırılmış sıvı tablosu yok", "Bu durumda sıkıştırılmış sıvı yaklaşımı kullanılır: h₂ ≈ h_f@15°C."]
    ],
    tetik: [
      "Sıvı halde tablo bulamazsan hemen kuralı uygula: sıkıştırılmış sıvının h ve u değerleri aynı sıcaklıktaki h_f ve u_f değerine çok yakındır (h ≈ h_f@T).",
      "Yaklaşımı mutlaka basınçta değil, SICAKLIKTA oku (h_f@800 kPa değil, h_f@15°C!)."
    ],
    adimlar: [
      {
        q: "1. Adım: Başlangıç halindeki h₁ ve H₁ nedir?",
        a: "<p>Tablo A-12'den P = 800 kPa için T_doy = 31.31°C okunur. Başlangıç sıcaklığı 70°C &gt; 31.31°C olduğu için R-134a <b>kızgın buhar</b> bölgesindedir. Tablo A-13'ten (800 kPa, 70°C) h₁ = 306.88 kJ/kg alınır:</p><p class=\"formul\">H₁ = m · h₁ = 5 × 306.88 = <b>1534.4 kJ</b></p>"
      },
      {
        q: "2. Adım: Son haldeki h₂ ve H₂ nasıl bulunur?",
        a: "<p>T₂ = 15°C &lt; 31.31°C olduğundan akışkan yoğuşup <b>sıkıştırılmış sıvı</b> haline geçmiştir. Sıkıştırılmış sıvı yaklaşımıyla entalpiyi 15°C'deki doymuş sıvıdan alırız. Tablo A-11'de 14°C (h_f = 70.95) ve 16°C (h_f = 73.73) ortalanarak:</p><p class=\"formul\">h₂ ≈ h_f@15°C = (70.95 + 73.73) / 2 = <b>72.34 kJ/kg</b></p><p class=\"formul\">H₂ = m · h₂ = 5 × 72.34 = <b>361.7 kJ</b></p>"
      },
      {
        q: "3. Adım: Dışarı atılan ısı ne kadardır?",
        a: "<p>Sabit basınçtaki kapalı sistemde soğutma sırasında atılan ısı toplam entalpi azalmasına eşittir:</p><p class=\"formul\">Q_çıkan = H₁ − H₂ = 1534.4 − 361.7 = <b>1172.7 kJ</b></p>"
      }
    ],
    kagit: [
      "A-12 (800 kPa): T_doy = 31.31°C. T₁=70°C > T_doy ⇒ kızgın buhar",
      "A-13 (800 kPa, 70°C): h₁ = 306.88 kJ/kg ⇒ H₁ = 5×306.88 = 1534.4 kJ",
      "T₂=15°C < 31.31°C ⇒ sıkıştırılmış sıvı ⇒ h₂ ≈ h_f@15°C = 72.34 kJ/kg (A-11)",
      "H₂ = 5×72.34 = 361.7 kJ ⇒ Q_çıkan = H₁ − H₂ = 1172.7 kJ"
    ],
    tuzaklar: [
      "Sıkıştırılmış sıvı yaklaşımında 15°C yerine 800 kPa satırındaki h_f = 95.47'yi almak (entalpi basınca değil sıcaklığa bağlıdır!).",
      "Sıcaklık değiştiği için ΔH yerine yanlışlıkla m·c·ΔT aramak."
    ],
    pdfNot: "PDF s.15'te formül satırında yanlışlıkla H₂−H₁ yazılmış ancak hemen altında doğru olarak 1534.4−361.7 = 1172.7 kJ hesaplanmıştır.",
    cevap: "Q_çıkan = 1172.7 kJ"
  },

  ks7: {
    id: "ks7",
    no: "KS-7",
    kaynak: "Kapalı Sistemler PDF · s.16–19",
    konuId: "k1",
    genId: "sabit-basinc-su",
    baslik: "Durdurucular Üzerindeki Piston-Silindirde İki Aşamalı Isıtma",
    etiket: "Piston-engel · Sınır işi + Q",
    diagram: {
      tip: "cihaz",
      cihaz: "piston-engel",
      halYolu: "P-v",
      not: "1→2 sabit hacimde basınç 250→300 kPa'a çıkar (W=0); 2→3 P=300 kPa sabit basınçta V iki katına çıkar",
      girdi: ["P₁ = 250 kPa, x₁ = 1", "V₁ = 0.8 m³"],
      cikti: ["P₃ = 300 kPa, V₃ = 1.6 m³", "T₃ = 662°C"],
      orta: "Piston 300 kPa'da kalkar",
      oklar: ["Q giren ≈ 1213 kJ", "W₂₃ = 240 kJ"]
    },
    soru: "Alt durdurucular üzerinde oturan bir pistonun altında başlangıçta 250 kPa basınçta ve 0.8 m³ hacminde doymuş su buharı (x₁ = 1) bulunmaktadır. Pistonu yerinden oynatabilmek için içerideki basıncın 300 kPa seviyesine ulaşması gerekmektedir. Suya, hacmi ilk değerinin iki katına çıkıncaya kadar ısı veriliyor. Son sıcaklığı, yapılan sınır işini ve sisteme giren toplam ısıyı bulunuz.",
    anla: [
      ["Piston başlangıçta durdurucuda", "Basınç 250 kPa'dan 300 kPa'a yükselene kadar piston kımıldamaz (1→2 sabit hacim, W₁₂ = 0)."],
      ["Basınç 300 kPa olunca piston kalkar", "Bundan sonra piston serbesttir ve basınç 300 kPa'da sabit kalırken hacim 0.8 m³'ten 1.6 m³'e çıkar (2→3 sabit basınç)."],
      ["Toplam sınır işi 2→3 arasıdır", "İş yalnızca pistonun hareket ettiği 2→3 aralığında yapılır: W = P₂(V₃ − V₂)."],
      ["Enerji dengesi 1→3 arası doğrudan kurulur", "Basınç iki aşamalı değiştiği için burada Q = ΔH değil, en genel formül olan Q_giren = m(u₃ − u₁) + W_b kullanılır!"]
    ],
    tetik: [
      "Engel/durdurucu sorularında P-v diyagramını çiz: dik çizgi (W=0) + yatay çizgi (W=PΔV).",
      "İşlem tümüyle sabit basınçlı değilse sakın Q = ΔH yazma; daima Q = ΔU + W_b temel denklemine dön!"
    ],
    adimlar: [
      {
        q: "1. Adım: Başlangıç özellikleri (v₁, u₁) ve su kütlesi (m) nedir?",
        a: "<p>Başlangıçta x₁ = 1 (doymuş buhar) ve P₁ = 250 kPa verilmiş. Tablo A-5'ten 250 kPa satırından <b>v₁ = v_g = 0.71873 m³/kg</b> ve <b>u₁ = u_g = 2536.8 kJ/kg</b> okunur. Kütle:</p><p class=\"formul\">m = V₁ / v₁ = 0.8 / 0.71873 = <b>1.113 kg</b></p>"
      },
      {
        q: "2. Adım: Son hal (3. hal) hangi bölgededir; T₃ ve u₃ kaçtır?",
        a: "<p>Son hacim V₃ = 2 × 0.8 = 1.6 m³ ve son basınç P₃ = 300 kPa'dır. Son özgül hacim v₃ = 1.6 / 1.113 = <b>1.4375 m³/kg</b> olur. Tablo A-5'te 300 kPa için v_g = 0.60582 m³/kg'dır. v₃ &gt; v_g olduğundan 3. hal <b>kızgın buhardır</b>.</p><p>Tablo A-6'da 300 kPa altında 600°C (v = 1.34139, u = 3301.6) ve 700°C (v = 1.49580, u = 3479.5) değerleri arasında interpolasyon yapılır:</p><p class=\"formul\">Oran = (1.4375 − 1.34139) / (1.49580 − 1.34139) = 0.6224</p><p class=\"formul\">T₃ = 600 + 0.6224 × 100 ≈ <b>662°C</b> · u₃ = 3301.6 + 0.6224 × (3479.5 − 3301.6) = <b>3411.4 kJ/kg</b></p>"
      },
      {
        q: "3. Adım: Toplam sınır işi ve sisteme giren ısı nedir?",
        a: "<p>1→2 adımında hacim değişmediği için W₁₂ = 0'dır. 2→3 adımında basınç 300 kPa'da sabittir:</p><p class=\"formul\">W_b = W₂₃ = P₂ · (V₃ − V₁) = 300 × (1.6 − 0.8) = <b>240 kJ</b></p><p>1. halden 3. hale I. yasayı uygularsak:</p><p class=\"formul\">Q_giren = m · (u₃ − u₁) + W_b = 1.113 × (3411.4 − 2536.8) + 240 ≈ <b>1213 kJ</b></p>"
      }
    ],
    kagit: [
      "A-5 (250 kPa, x₁=1): v₁ = 0.71873 m³/kg, u₁ = 2536.8 kJ/kg ⇒ m = 1.113 kg",
      "3. hal (300 kPa, V₃=1.6 m³): v₃ = 1.4375 > v_g(0.60582) ⇒ kızgın buhar",
      "A-6 (300 kPa, 600–700°C int.): T₃ ≈ 662°C, u₃ = 3411.4 kJ/kg",
      "W = W₁₂ + W₂₃ = 0 + 300×(1.6−0.8) = 240 kJ",
      "Q_giren = 1.113×(3411.4 − 2536.8) + 240 ≈ 1213 kJ"
    ],
    tuzaklar: [
      "Sınır işini 250 kPa ile çarpmak (piston 300 kPa olmadan hareket etmiyor!).",
      "Tüm işlem sabit basınçlıymış gibi Q = m(h₃ − h₁) yazmak — 1→2'de basınç arttığı için bu kesinlikle yanlıştır!"
    ],
    pdfNot: null,
    cevap: "T₃ ≈ 662°C · W = 240 kJ · Q_giren ≈ 1213 kJ"
  },

  as1: {
    id: "as1",
    no: "AS-1",
    kaynak: "Açık Sistemler PDF · s.1",
    konuId: "k5",
    genId: "sureklilik-debi",
    baslik: "Lülede Kütle Debisi ve Çıkış Kesit Alanı",
    etiket: "Süreklilik · Kütle debisi",
    diagram: {
      tip: "cihaz",
      cihaz: "lule",
      girdi: ["ρ₁ = 2.21 kg/m³", "V₁ = 40 m/s", "A₁ = 90 cm²"],
      cikti: ["ρ₂ = 0.762 kg/m³", "V₂ = 180 m/s", "A₂ = 58.0 cm²"],
      orta: "ṁ = 0.796 kg/s (sabit)",
      oklar: ["Sürekli akış"]
    },
    soru: "Bir lüleye 2.21 kg/m³ yoğunlukta, 40 m/s hızla ve 90 cm² kesit alanından giren hava, çıkışta 0.762 kg/m³ yoğunluk ve 180 m/s hız değerlerine ulaşıyor. (a) Lüleden geçen kütle debisini ve (b) lülenin çıkış kesit alanını bulunuz.",
    anla: [
      ["Tek girişli, tek çıkışlı sürekli akış", "İçeride kütle birikmediği için giren kütle debisi çıkan kütle debisine eşittir (ṁ₁ = ṁ₂ = ṁ)."],
      ["Yoğunluk düşüyor, hız artıyor", "Gaz hızlandıkça genleşip seyrekleşmiş (2.21 → 0.762 kg/m³). Hız artışı seyrekleşmeden daha baskın olduğu için çıkış kesiti daralmıştır."],
      ["Alan birimi cm² verilmiş", "Hız m/s olduğundan alan mutlaka m²'ye (1 cm² = 10⁻⁴ m²) çevrilmelidir."]
    ],
    tetik: [
      "Yoğunluk (ρ), hız (V) ve alan (A) bir aradaysa doğrudan süreklilik denklemini yaz: ṁ = ρ · A · V.",
      "Alanları cm² → m² dönüştürmek için 10000'e böl (90 cm² = 0.009 m²)."
    ],
    adimlar: [
      {
        q: "1. Adım: (a) Kütle debisi ṁ nasıl hesaplanır?",
        a: "<p>Giriş kesitinden saniyede geçen hava kütlesi, yoğunluk ile hacimsel debinin (A₁ · V₁) çarpımıdır. Önce A₁ = 90 cm² = 0.009 m² çevrimi yapılır:</p><p class=\"formul\">ṁ = ρ₁ · A₁ · V₁ = 2.21 × 0.009 × 40 = 0.7956 ≈ <b>0.796 kg/s</b></p>"
      },
      {
        q: "2. Adım: (b) Çıkış kesit alanı A₂ nedir?",
        a: "<p>Sürekli akışta çıkışta da aynı kütle debisi geçmek zorundadır (ṁ = ρ₂ · A₂ · V₂). Buradan A₂ çekilir:</p><p class=\"formul\">A₂ = ṁ / (ρ₂ · V₂) = 0.796 / (0.762 × 180) = 0.00580 m² = <b>58.0 cm²</b></p>"
      }
    ],
    kagit: [
      "A₁ = 90 cm² = 0.009 m²",
      "(a) ṁ = ρ₁·A₁·V₁ = 2.21 × 0.009 × 40 = 0.796 kg/s",
      "(b) ṁ₁ = ṁ₂ ⇒ A₂ = 0.796 / (0.762 × 180) = 0.00580 m² = 58.0 cm²"
    ],
    tuzaklar: [
      "90 cm²'yi m²'ye çevirirken 100'e bölüp 0.9 m² yazmak (1 m² = 10000 cm²'dir!).",
      "Sıkıştırılamaz kabulü yapıp V₁A₁ = V₂A₂ yazmak — gazda ρ₁ ≠ ρ₂ olduğu için hatalıdır!"
    ],
    pdfNot: "PDF s.1'in en alt satırı taramada hafif kesilmiştir; tam hesap A₂ = 58.0 cm²'dir.",
    cevap: "(a) ṁ = 0.796 kg/s · (b) A₂ = 58.0 cm²"
  },

  as2: {
    id: "as2",
    no: "AS-2",
    kaynak: "Açık Sistemler PDF · s.2",
    konuId: "k5",
    genId: "sureklilik-debi",
    baslik: "Sabit Kesitli Saç Kurutucuda Hız Artışı Yüzdesi",
    etiket: "Sabit kesit · Yüzde hız değişimi",
    diagram: {
      tip: "cihaz",
      cihaz: "boru",
      girdi: ["ρ₁ = 1.20 kg/m³", "A₁ = A (sabit)"],
      cikti: ["ρ₂ = 1.05 kg/m³", "A₂ = A", "V₂ / V₁ = 1.143"],
      orta: "Sabit Kesitli Kanal",
      oklar: ["Isıtma ⇒ ρ düşer, V artar"]
    },
    soru: "Kesit alanı girişten çıkışa kadar sabit olan bir saç kurutma makinesine hava 1.20 kg/m³ yoğunlukla girmekte, ısınmanın etkisiyle çıkışta 1.05 kg/m³ yoğunluğa düşmektedir. Havanın çıkış hızındaki yüzde artışını bulunuz.",
    anla: [
      ["Sabit kesit alanı (A₁ = A₂)", "Boru daralıp genişlemiyor; alan her iki tarafta aynı olduğundan denklemde sadeleşir."],
      ["Hava ısınınca genleşir", "Yoğunluk 1.20'den 1.05'e düştüğüne göre aynı kütleyi aynı kesitten geçirebilmek için hava hızlanmak zorundadır."],
      ["Boyutsuz oran isteniyor", "Gerçek hız V₁ veya kesit alanı A verilmemiş; buna gerek yok çünkü oran soruluyor."]
    ],
    tetik: [
      "Kesit sabit ve gaz ısınıyorsa kütle korunumundan ρ₁·V₁ = ρ₂·V₂ yaz; oran doğrudan yoğunlukların ters oranıdır."
    ],
    adimlar: [
      {
        q: "1. Adım: Hızlar oranı V₂ / V₁ nasıl bulunur?",
        a: "<p>Sürekli akışta kütle debisi sabittir: ṁ₁ = ṁ₂ ⇒ ρ₁ · A₁ · V₁ = ρ₂ · A₂ · V₂. Alanlar eşit (A₁ = A₂) olduğu için alanlar birbirini götürür:</p><p class=\"formul\">V₂ / V₁ = ρ₁ / ρ₂ = 1.20 / 1.05 = <b>1.143</b></p>"
      },
      {
        q: "2. Adım: Yüzde artış nasıl ifade edilir?",
        a: "<p>V₂ = 1.143 · V₁ olması, çıkış hızının giriş hızından 0.143 kat daha büyük olduğu anlamına gelir:</p><p class=\"formul\">Yüzde artış = (V₂ − V₁) / V₁ × 100 = (1.143 − 1) × 100 = <b>%14.3</b> (yaklaşık <b>%14</b>)</p>"
      }
    ],
    kagit: [
      "ṁ₁ = ṁ₂ ve A₁ = A₂ ⇒ ρ₁·V₁ = ρ₂·V₂",
      "V₂ / V₁ = ρ₁ / ρ₂ = 1.20 / 1.05 = 1.143",
      "Hız artışı = %14.3 (≈ %14)"
    ],
    tuzaklar: [
      "Yoğunluk azaldı diye hızın da %12.5 azaldığını düşünmek (kütle korunumu için seyrek gaz daha hızlı akmalıdır).",
      "Alan ve giriş hızı verilmedi diye sorunun eksik olduğunu sanmak."
    ],
    pdfNot: null,
    cevap: "Hız %14.3 artar (≈ %14)"
  },

  as3: {
    id: "as3",
    no: "AS-3",
    kaynak: "Açık Sistemler PDF · s.3–4",
    konuId: "k5",
    genId: "sureklilik-debi",
    baslik: "28 cm Çaplı Boruda Havanın Debileri ve Çıkış Hızı",
    etiket: "Boru akışı · V̇ ve ṁ farkı",
    diagram: {
      tip: "cihaz",
      cihaz: "boru",
      girdi: ["D = 28 cm (sabit)", "P₁ = 200 kPa, T₁ = 20°C", "V₁ = 5 m/s"],
      cikti: ["P₂ = 180 kPa, T₂ = 40°C", "V₂ = 5.93 m/s", "V̇₂ = 0.365 m³/s"],
      orta: "ṁ = 0.732 kg/s",
      oklar: ["Isıtma + basınç düşüşü"]
    },
    soru: "İç çapı 28 cm olan sabit kesitli bir boruya hava 200 kPa basınç, 20°C sıcaklık ve 5 m/s hızla girmektedir. Boru boyunca ısıtılan hava çıkışta 180 kPa ve 40°C durumuna geliyor. (a) Girişteki hacimsel debiyi, (b) kütle debisini, (c) çıkıştaki hızı ve hacimsel debiyi hesaplayınız.",
    anla: [
      ["Hacimsel debi (V̇) vs Kütle debisi (ṁ)", "Saniyede geçen hacim V̇ = A·V ile bulunur ve akışkan sıkıştırılabilirse giriş-çıkışta değişir; oysa kütle debisi ṁ daima sabittir."],
      ["Basınç düşüp sıcaklık artıyor", "Hem genleşme hem de basınç düşüşü havanın özgül hacmini (v) büyütür; bu yüzden çıkışta hacimsel debi ve hız artar."],
      ["Çap D = 28 cm = 0.28 m", "Dairesel kesit alanı A = πD²/4 ile hesaplanır."]
    ],
    tetik: [
      "Gaz boru akışında v = RT/P ile özgül hacmi bul, ardından ṁ = V̇/v = A·V / v bağlantısını kullan.",
      "Unutma: gazlarda ṁ₁ = ṁ₂ kesindir, ama V̇₁ = V̇₂ değildir!"
    ],
    adimlar: [
      {
        q: "1. Adım: (a) Giriş hacimsel debisi V̇₁ nedir?",
        a: "<p>Önce D = 0.28 m çaplı borunun kesit alanı bulunur: A = π × (0.28)² / 4 = <b>0.061575 m²</b>. Hız 5 m/s olduğundan girişteki hacimsel debi:</p><p class=\"formul\">V̇₁ = A · V₁ = 0.061575 × 5 = <b>0.3079 m³/s</b></p>"
      },
      {
        q: "2. Adım: (b) Kütle debisi ṁ nasıl hesaplanır?",
        a: "<p>T₁ = 20 + 273 = 293 K için ideal gaz denkleminden giriş özgül hacmi v₁ (veya yoğunluk ρ₁ = 1/v₁) bulunur:</p><p class=\"formul\">v₁ = (R · T₁) / P₁ = (0.287 × 293) / 200 = <b>0.42046 m³/kg</b> ⇒ ρ₁ = <b>2.378 kg/m³</b></p><p class=\"formul\">ṁ = V̇₁ / v₁ = ρ₁ · V̇₁ = 2.378 × 0.3079 = <b>0.732 kg/s</b></p>"
      },
      {
        q: "3. Adım: (c) Çıkıştaki hız V₂ ve hacimsel debi V̇₂ kaçtır?",
        a: "<p>T₂ = 40 + 273 = 313 K ve P₂ = 180 kPa için çıkış özgül hacmi:</p><p class=\"formul\">v₂ = (0.287 × 313) / 180 = <b>0.49906 m³/kg</b> ⇒ ρ₂ = <b>2.0038 kg/m³</b></p><p>Kütle debisi değişmediğinden çıkış hacimsel debisi V̇₂ = ṁ · v₂ ve çıkış hızı V₂ = V̇₂ / A olur:</p><p class=\"formul\">V̇₂ = 0.732 × 0.49906 = <b>0.365 m³/s</b> · V₂ = 0.365 / 0.061575 = <b>5.93 m/s</b></p>"
      }
    ],
    kagit: [
      "A = π(0.28)²/4 = 0.061575 m² ⇒ (a) V̇₁ = A·V₁ = 0.3079 m³/s",
      "v₁ = 0.287×293/200 = 0.42046 m³/kg (ρ₁ = 2.378 kg/m³) ⇒ (b) ṁ = 0.732 kg/s",
      "v₂ = 0.287×313/180 = 0.49906 m³/kg (ρ₂ = 2.0038 kg/m³)",
      "(c) V̇₂ = ṁ·v₂ = 0.365 m³/s · V₂ = V̇₂/A = 5.93 m/s"
    ],
    tuzaklar: [
      "Çapı yarıçap sanıp A = π(0.28)² yazmak.",
      "Sıcaklıkları Kelvin yerine 20°C ve 40°C olarak ideal gaz formülüne koymak."
    ],
    pdfNot: null,
    cevap: "(a) V̇₁ = 0.3079 m³/s · (b) ṁ = 0.732 kg/s · (c) V₂ = 5.93 m/s, V̇₂ = 0.365 m³/s"
  },

  as4: {
    id: "as4",
    no: "AS-4",
    kaynak: "Açık Sistemler PDF · s.5–7",
    konuId: "k7",
    genId: "turbin-kompresor",
    baslik: "Adyabatik Buhar Türbininde Çıkış Sıcaklığı",
    etiket: "Türbin · Islak buhar çıkışı",
    diagram: {
      tip: "cihaz",
      cihaz: "turbin",
      halYolu: "T-v",
      not: "8 MPa, 500°C kızgın buhardan 20 kPa doyma bölgesi içine (x₂ ≈ 0.982) genleşme",
      girdi: ["P₁ = 8 MPa, T₁ = 500°C", "ṁ = 3 kg/s"],
      cikti: ["P₂ = 20 kPa", "T₂ = 60.06°C (ıslak buhar)"],
      orta: "Adyabatik Türbin (Q̇ = 0)",
      oklar: ["Ẇ_ç = 2.5 MW = 2500 kW"]
    },
    soru: "Adyabatik bir buhar türbinine 8 MPa basınç ve 500°C sıcaklıkta 3 kg/s debisinde su buharı girmekte ve 20 kPa basınçta çıkmaktadır. Kinetik ve potansiyel enerji değişimleri ihmal edildiğinde türbin 2.5 MW güç ürettiğine göre, buharın çıkış sıcaklığını belirleyiniz.",
    anla: [
      ["Adyabatik türbin (Q̇ = 0)", "Dışarıya ısı kaybı yoktur; buharın akış enerjisi (entalpi) doğrudan mil işine dönüşür."],
      ["Kinetik ve potansiyel enerji ihmal", "Hızlar verilmediği için Δke ≈ 0 ve Δpe ≈ 0 alınır; enerji dengesi Ẇ_ç = ṁ(h₁ − h₂) olur."],
      ["Çıkış basıncı 20 kPa verilmiş", "h₂'yi bulduktan sonra doğrudan T aramak yerine önce 20 kPa'daki h_f ve h_g değerleriyle kıyaslayıp fazı tespit etmeliyiz."]
    ],
    tetik: [
      "Türbinde güç çıkışı = ṁ(h₁ − h₂). Birim uyumuna dikkat: 2.5 MW = 2500 kW.",
      "Çıkışta h_f < h₂ < h_g çıkarsa buhar ıslaktır; sıcaklığı aramaya gerek yoktur, doğrudan T₂ = T_doy(P₂) yazılır!"
    ],
    adimlar: [
      {
        q: "1. Adım: Giriş entalpisi h₁ nedir?",
        a: "<p>Giriş basıncı 8 MPa = 8000 kPa ve T₁ = 500°C'dir. Tablo A-5'ten T_doy(8000 kPa) = 295.01°C olduğu için buhar kızgındır. Tablo A-6'dan (8 MPa, 500°C) doğrudan <b>h₁ = 3399.5 kJ/kg</b> okunur.</p>"
      },
      {
        q: "2. Adım: Enerji dengesinden çıkış entalpisi h₂ nasıl bulunur?",
        a: "<p>Güç birimini kW'a çevirelim: Ẇ_ç = 2.5 MW = 2500 kW (kJ/s). Sürekli akışlı adyabatik türbinde:</p><p class=\"formul\">Ẇ_ç = ṁ · (h₁ − h₂) ⇒ 2500 = 3 × (3399.5 − h₂) ⇒ h₂ = 3399.5 − 833.33 = <b>2566.2 kJ/kg</b></p>"
      },
      {
        q: "3. Adım: Çıkış fazı ve sıcaklığı T₂ nedir?",
        a: "<p>Tablo A-5'te P₂ = 20 kPa satırına bakalım: h_f = 251.42 kJ/kg ve h_g = 2608.9 kJ/kg. Bulduğumuz h₂ = 2566.2 kJ/kg değeri bu ikisinin arasındadır (h_f &lt; h₂ &lt; h_g).</p><p>Yani buhar çıkışta <b>ıslak buhar (doymuş sıvı-buhar karışımı)</b> halindedir! Doyma bölgesinde basınç ile sıcaklık birbirine kilitli olduğundan çıkış sıcaklığı doğrudan doyma sıcaklığına eşittir:</p><p class=\"formul\">T₂ = T_doy(20 kPa) = <b>60.06°C</b></p>"
      }
    ],
    kagit: [
      "A-6 (8 MPa, 500°C): h₁ = 3399.5 kJ/kg",
      "Ẇ_ç = 2500 kW = ṁ(h₁ − h₂) ⇒ h₂ = 3399.5 − 2500/3 = 2566.2 kJ/kg",
      "A-5 (20 kPa): h_f=251.42 < h₂ < h_g=2608.9 ⇒ ıslak buhar",
      "T₂ = T_doy(20 kPa) = 60.06°C"
    ],
    tuzaklar: [
      "2.5 MW'ı 2500 kW yapmak yerine 2.5 olarak bırakıp h₂ ≈ 3398.7 bulmak.",
      "h₂ < h_g kontrolünü yapmadan Tablo A-6'da 20 kPa kızgın buhar aramak."
    ],
    pdfNot: null,
    cevap: "T₂ = 60.06°C (ıslak buhar)"
  },

  uy1: {
    id: "uy1",
    no: "UY-1",
    kaynak: "Uygulamalar PDF · s.1–4",
    konuId: "k10",
    genId: "tank-dolum",
    baslik: "Yalıtımlı Buhar Tankının Doldurulması ve Hat Entalpisi",
    etiket: "Zamana değişen · Buhar tankı dolumu",
    diagram: {
      tip: "cihaz",
      cihaz: "tank",
      girdi: ["Hat: T_g = 400°C (buhar)", "m_g = 5.65 kg girer"],
      cikti: ["Başlangıç: 1 MPa, x₁=1", "Son: 2 MPa, 300°C"],
      orta: "V = 2 m³ Yalıtımlı Tank",
      oklar: ["Q = 0, W = 0"]
    },
    soru: "Hacmi 2 m³ olan ısıca yalıtımlı sabit bir tankta başlangıçta 1 MPa basınçta doymuş su buharı bulunmaktadır. Tank, içinde 400°C sıcaklıkta buhar akan bir besleme hattına bağlanıp vana açılıyor. Tanktaki buhar 2 MPa ve 300°C durumuna ulaştığında vana kapatılıyor. Besleme hattındaki buharın entalpisini (h_g) belirleyiniz.",
    anla: [
      ["Vana açılıp kapanıyor (tank doluyor)", "Sürekli akış değil, zamana değişen (kararsız) açık sistem! Tankın içinde zamanla kütle ve enerji birikiyor."],
      ["Tek giriş var, çıkış yok", "Kütle dengesi: m_giren = m₂ − m₁. Dışarıya buhar kaçmadığı için çıkan terimi sıfırdır."],
      ["İçerideki buhar u, hattan giren buhar h taşır", "Tankın içindeki buhar durgundur (u₁ ve u₂); borudan içeri giren buhar ise akış işini de sırtladığı için entalpi (h_g) taşır."]
    ],
    tetik: [
      "\"Boş/dolu tanka hat bağlanıp vana açılıyor\" görürsen tek denklem kur: m_g · h_g = m₂ · u₂ − m₁ · u₁ (+ Q_ç − Q_g).",
      "Asla içeri giren akışkan için u_g kullanma, içerideki son hal için de h₂ kullanma!"
    ],
    adimlar: [
      {
        q: "1. Adım: Başlangıçtaki (1. hal) buhar kütlesi ve iç enerjisi nedir?",
        a: "<p>Başlangıçta tankta 1 MPa = 1000 kPa basınçta doymuş buhar (x₁ = 1) var. Tablo A-5'ten v₁ = v_g = 0.19436 m³/kg ve u₁ = u_g = 2582.8 kJ/kg okunur. Başlangıç kütlesi:</p><p class=\"formul\">m₁ = V / v₁ = 2 / 0.19436 = <b>10.29 kg</b></p>"
      },
      {
        q: "2. Adım: Dolum sonundaki (2. hal) kütle ve iç enerji nedir?",
        a: "<p>Son halde P₂ = 2 MPa = 2000 kPa ve T₂ = 300°C'dir (T_doy = 212.38°C üzerinde kızgın buhar). Tablo A-6'dan (2 MPa, 300°C) v₂ = 0.12551 m³/kg ve u₂ = 2773.2 kJ/kg okunur:</p><p class=\"formul\">m₂ = V / v₂ = 2 / 0.12551 = <b>15.94 kg</b></p>"
      },
      {
        q: "3. Adım: Tanka giren buhar kütlesi ve hat entalpisi h_g nedir?",
        a: "<p>Kütle korunumundan içeri giren miktar m_g = m₂ − m₁ = 15.94 − 10.29 = <b>5.65 kg</b> olur. Tank yalıtımlı (Q = 0) ve rijit (W = 0) olduğundan enerji dengesi:</p><p class=\"formul\">m_g · h_g = m₂ · u₂ − m₁ · u₁</p><p class=\"formul\">5.65 · h_g = (15.94 × 2773.2) − (10.29 × 2582.8) = 44204.8 − 26577.0 = 17627.8 kJ</p><p class=\"formul\">h_g = 17627.8 / 5.65 ≈ <b>3120 kJ/kg</b></p>"
      }
    ],
    kagit: [
      "A-5 (1 MPa, x₁=1): v₁=0.19436, u₁=2582.8 ⇒ m₁ = 2/0.19436 = 10.29 kg",
      "A-6 (2 MPa, 300°C): v₂=0.12551, u₂=2773.2 ⇒ m₂ = 2/0.12551 = 15.94 kg",
      "m_g = m₂ − m₁ = 5.65 kg",
      "Q=0, W=0 ⇒ m_g·h_g = m₂u₂ − m₁u₁ ⇒ h_g ≈ 3120 kJ/kg"
    ],
    tuzaklar: [
      "Tanka giren için h_g yerine u_g almak ya da tankın içinde u₁, u₂ yerine h₁, h₂ kullanmak.",
      "Hattan 400°C bilgisi verilmiş olsa da hat basıncı verilmediği için h_g'nin tablodan değil enerji dengesinden çözülmesi gerektiğini fark edememek."
    ],
    pdfNot: null,
    cevap: "h_g ≈ 3120 kJ/kg (m_g = 5.65 kg)"
  },

  uy2: {
    id: "uy2",
    no: "UY-2",
    kaynak: "Uygulamalar PDF · s.5–7",
    konuId: "k7",
    genId: "lule-yayici",
    baslik: "Adyabatik Hava Lülesinde Çıkış Sıcaklığı ve Çıkış Alanı",
    etiket: "Lüle · Kinetik enerji dahil",
    diagram: {
      tip: "cihaz",
      cihaz: "lule",
      girdi: ["P₁ = 300 kPa, T₁ = 200°C", "V₁ = 30 m/s, A₁ = 80 cm²"],
      cikti: ["P₂ = 100 kPa, V₂ = 180 m/s", "T₂ = 184.6°C, A₂ = 38.7 cm²"],
      orta: "Adyabatik Lüle (Q̇=0, Ẇ=0)",
      oklar: ["ṁ = 0.5304 kg/s"]
    },
    soru: "Adyabatik bir lüleye 300 kPa, 200°C ve 30 m/s hızla giren hava, 80 cm² kesit alanından geçerek çıkışta 100 kPa ve 180 m/s hıza ulaşıyor. (a) Havanın kütle debisini, (b) çıkış sıcaklığını ve (c) lülenin çıkış kesit alanını bulunuz.",
    anla: [
      ["Lüle hızlandırıcı bir kanaldır", "İş yapmaz (Ẇ = 0) ve yalıtımlı olduğu için ısı kaybı yoktur (Q̇ = 0)."],
      ["Kinetik enerji burada ihmal edilemez!", "Hız 30 m/s'den 180 m/s'ye fırladığı için havanın iç enerjisinden/entalpisinden bir miktar harcanıp hıza dönüşür; bu yüzden sıcaklık düşer."],
      ["Enerji birimi tuzak noktası", "Hızların karesi farkı m²/s² (J/kg) verir; entalpiyi kJ/kg ile toplamak için 2000'e bölmek şarttır!"]
    ],
    tetik: [
      "Lüle ve yayıcıda ana denklem: 0 = (h₂ − h₁) + (V₂² − V₁²) / 2000.",
      "Hava 473 K civarında olduğu için c_p'yi 1.005 değil, Tablo A-2b'den 473 K'deki interpolasyon değeri (1.024 kJ/kg·K) ile almak hassas sonuç verir."
    ],
    adimlar: [
      {
        q: "1. Adım: (a) Kütle debisi ṁ nedir?",
        a: "<p>Önce giriş sıcaklığını Kelvin'e çevirelim: T₁ = 200 + 273 = 473 K. İdeal gaz yasasından giriş özgül hacmi:</p><p class=\"formul\">v₁ = (0.287 × 473) / 300 = <b>0.4525 m³/kg</b></p><p>Giriş alanı A₁ = 80 cm² = 0.008 m² olduğundan kütle debisi:</p><p class=\"formul\">ṁ = (A₁ · V₁) / v₁ = (0.008 × 30) / 0.4525 = <b>0.5304 kg/s</b></p>"
      },
      {
        q: "2. Adım: (b) Çıkış sıcaklığı T₂ kaça düşer?",
        a: "<p>Hava hızlandığı için enerjisini kendi sıcaklığından öder; dolayısıyla T₂ &lt; 200°C çıkacaktır. T₁ = 473 K civarında Tablo A-2b'den 450 K (1.020) ve 500 K (1.029) değerleri arası interpolasyonla c_p,ort = <b>1.024 kJ/(kg·K)</b> alınır. Sürekli akış enerji dengesi (Q̇ = 0, Ẇ = 0):</p><p class=\"formul\">0 = c_p · (T₂ − T₁) + (V₂² − V₁²) / 2000</p><p class=\"formul\">0 = 1.024 · (T₂ − 200) + (180² − 30²) / 2000 ⇒ 1.024 · (T₂ − 200) = −15.75 ⇒ <b>T₂ = 184.6°C</b></p>"
      },
      {
        q: "3. Adım: (c) Çıkış kesit alanı A₂ nasıl bulunur?",
        a: "<p>Çıkış sıcaklığı T₂ = 184.6 + 273 = 457.6 K ve P₂ = 100 kPa için çıkış özgül hacmi:</p><p class=\"formul\">v₂ = (0.287 × 457.6) / 100 = <b>1.313 m³/kg</b></p><p>Sürekli akışta ṁ sabit olduğundan çıkış alanı:</p><p class=\"formul\">A₂ = (ṁ · v₂) / V₂ = (0.5304 × 1.313) / 180 = 0.00387 m² = <b>38.7 cm²</b></p>"
      }
    ],
    kagit: [
      "T₁ = 473 K ⇒ v₁ = 0.4525 m³/kg ⇒ (a) ṁ = 0.008×30 / 0.4525 = 0.5304 kg/s",
      "A-2b (473 K dolayında): c_p,ort = 1.024 kJ/kg·K",
      "0 = c_p(T₂ − 200) + (180² − 30²)/2000 ⇒ (b) T₂ = 184.6°C (457.6 K)",
      "v₂ = 0.287×457.6/100 = 1.313 m³/kg ⇒ (c) A₂ = 0.5304×1.313/180 = 38.7 cm²"
    ],
    tuzaklar: [
      "Kinetik enerji terimini 2'ye bölüp 2000'e bölmeyi unutmak (T₂'yi −15000°C gibi saçma bir değer çıkarır!).",
      "Lüle olduğu halde hızı ihmal edip T₂ = T₁ = 200°C yazmak."
    ],
    pdfNot: null,
    cevap: "(a) ṁ = 0.5304 kg/s · (b) T₂ = 184.6°C · (c) A₂ = 38.7 cm²"
  },

  uy3: {
    id: "uy3",
    no: "UY-3",
    kaynak: "Uygulamalar PDF · s.8–10",
    konuId: "k7",
    genId: "turbin-kompresor",
    baslik: "Kinetik Enerji Dahil Adyabatik Buhar Türbini",
    etiket: "Türbin · Δke ve kesit alanı",
    diagram: {
      tip: "cihaz",
      cihaz: "turbin",
      girdi: ["P₁ = 10 MPa, T₁ = 450°C", "V₁ = 80 m/s, ṁ = 12 kg/s"],
      cikti: ["P₂ = 10 kPa, x₂ = 0.92", "V₂ = 50 m/s, A₁ = 0.00447 m²"],
      orta: "Adyabatik Türbin (Q̇ = 0)",
      oklar: ["Ẇ_ç = 10.22 MW"]
    },
    soru: "Adyabatik bir buhar türbinine 10 MPa basınç, 450°C sıcaklık ve 80 m/s hızla 12 kg/s debisinde buhar girmekte; 10 kPa basınç, 0.92 kuruluk derecesi ve 50 m/s hızla çıkmaktadır. (a) Birim kütlenin kinetik enerji değişimini, (b) türbinin ürettiği gücü ve (c) giriş kesit alanını hesaplayınız.",
    anla: [
      ["Hem giriş hem çıkış hızı verilmiş", "Genelde türbinde hızlar ihmal edilir ama burada özellikle Δke istendiği için kinetik enerji farkını kJ/kg olarak hesaba katacağız."],
      ["Çıkışta x₂ = 0.92 verilmiş", "Çıkış ıslak buhar bölgesindedir; h₂ = h_f + x₂·h_fg ile hesaplanır."],
      ["Giriş hızı çıkış hızından büyük (80 → 50 m/s)", "Buhar türbinden çıkarken yavaşlamış; yani kaybettiği azıcık kinetik enerji de mil gücüne katkı yapmıştır."]
    ],
    tetik: [
      "Δke = (V₂² − V₁²)/2000 [kJ/kg]. Türbin güç denkleminde dikkat: Ẇ_ç = ṁ · [(h₁ − h₂) − Δke] = ṁ · (h₁ − h₂ + (V₁² − V₂²)/2000).",
      "Giriş alanını bulmak için giriş özgül hacmi v₁'i Tablo A-6'dan okumayı unutma: A₁ = ṁ · v₁ / V₁."
    ],
    adimlar: [
      {
        q: "1. Adım: (a) Birim kütlenin kinetik enerji değişimi Δke nedir?",
        a: "<p>Hız 80 m/s'den 50 m/s'ye düştüğü için kinetik enerji azalır (negatif çıkar). 1000'e bölerek kJ/kg cinsine çevirelim:</p><p class=\"formul\">Δke = (V₂² − V₁²) / 2000 = (50² − 80²) / 2000 = −3900 / 2000 = <b>−1.95 kJ/kg</b></p>"
      },
      {
        q: "2. Adım: Giriş ve çıkış entalpileri ile (b) türbin gücü nasıl hesaplanır?",
        a: "<p>Girişte P₁ = 10 MPa (10000 kPa), T₁ = 450°C kızgın buhardır. Tablo A-6'dan <b>h₁ = 3242.4 kJ/kg</b> ve <b>v₁ = 0.029782 m³/kg</b> okunur.</p><p>Çıkışta P₂ = 10 kPa ve x₂ = 0.92'dir. Tablo A-5'ten (10 kPa: h_f = 191.81, h_fg = 2392.1):</p><p class=\"formul\">h₂ = 191.81 + 0.92 × 2392.1 = <b>2392.54 kJ/kg</b></p><p>Genel sürekli akış enerji dengesi 0 = −Ẇ_ç + ṁ(h₁ − h₂ − Δke) olduğundan:</p><p class=\"formul\">Ẇ_ç = 12 × [3242.4 − 2392.54 − (−1.95)] = 12 × 851.81 = <b>10222 kW = 10.22 MW</b></p><p>Görüldüğü gibi Δke = −1.95 kJ/kg, Δh = −849.86 kJ/kg yanında %0.23 kadar küçüktür.</p>"
      },
      {
        q: "3. Adım: (c) Türbin giriş kesit alanı A₁ nedir?",
        a: "<p>Sürekli akış kütle debisi ṁ = A₁ · V₁ / v₁ bağıntısından A₁ çekilir:</p><p class=\"formul\">A₁ = (ṁ · v₁) / V₁ = (12 × 0.029782) / 80 = <b>0.00447 m²</b> (44.7 cm²)</p>"
      }
    ],
    kagit: [
      "(a) Δke = (50² − 80²)/2000 = −1.95 kJ/kg",
      "A-6 (10 MPa, 450°C): h₁ = 3242.4 kJ/kg, v₁ = 0.029782 m³/kg",
      "A-5 (10 kPa, x₂=0.92): h₂ = 191.81 + 0.92×2392.1 = 2392.54 kJ/kg",
      "(b) Ẇ_ç = 12 × (3242.4 − 2392.54 + 1.95) = 10222 kW = 10.22 MW",
      "(c) A₁ = 12 × 0.029782 / 80 = 0.00447 m²"
    ],
    tuzaklar: [
      "Δke işaretini karıştırıp 849.86'ya 1.95 eklemek yerine çıkarmak.",
      "Türbin gücünü 10222 W sanmak (birimler kJ/kg ve kg/s olduğu için sonuç zaten kW'tır)."
    ],
    pdfNot: null,
    cevap: "(a) Δke = −1.95 kJ/kg · (b) Ẇ_ç = 10.22 MW · (c) A₁ = 0.00447 m²"
  },

  uy4: {
    id: "uy4",
    no: "UY-4",
    kaynak: "Uygulamalar PDF · s.11–13",
    konuId: "k7",
    genId: "turbin-kompresor",
    baslik: "Isı Kayıplı Helyum Kompresöründe Gereken Güç",
    etiket: "Kompresör · Tek atomlu gaz (He)",
    diagram: {
      tip: "cihaz",
      cihaz: "kompresor",
      girdi: ["P₁ = 120 kPa, T₁ = 310 K", "ṁ = 90 kg/dk (1.5 kg/s)"],
      cikti: ["P₂ = 700 kPa, T₂ = 430 K"],
      orta: "Helyum Kompresörü",
      oklar: ["Ẇ_g = 965 kW", "q_çıkan = 20 kJ/kg"]
    },
    soru: "Bir kompresöre 120 kPa ve 310 K'de 90 kg/dk debisinde giren helyum gazı (He), sıkıştırılarak 700 kPa ve 430 K durumunda çıkmaktadır. Sıkıştırma sırasında çevreye birim kütle başına 20 kJ/kg ısı kaybı olduğuna göre kompresörü çalıştırmak için gereken gücü hesaplayınız.",
    anla: [
      ["Kompresör dışarıdan iş alır", "Türbinin aksine gazı yüksek basınca çıkarmak için sisteme mil/elektrik gücü (Ẇ_g) verilmelidir."],
      ["Akışkan helyum (He)", "Helyum tek atomlu soy gazdır; moleküler titreşimi olmadığı için özgül ısısı c_p tüm sıcaklıklarda tamamen sabittir (A-2a: c_p = 5.1926 kJ/kg·K)."],
      ["Isı kaybı var + sıcaklık artıyor", "Verilen mekanik gücün bir kısmı helyumu ısıtmaya (Δh), kalan kısmı da çevreye kaçan 20 kJ/kg ısıyı karşılamaya gider."]
    ],
    tetik: [
      "Tek atomlu gazlar (He, Ar, Ne): c_p ve c_v sıcaklıktan bağımsız sabittir; ortalama sıcaklık aramana bile gerek yoktur!",
      "Debi kg/dk verilmişse hemen 60'a bölerek kg/s'ye çevir: 90 / 60 = 1.5 kg/s."
    ],
    adimlar: [
      {
        q: "1. Adım: Kütle debisi ve helyumun c_p değeri nedir?",
        a: "<p>Enerji dengesinde kW (kJ/s) elde etmek için debiyi saniyeye çeviririz: ṁ = 90 / 60 = <b>1.5 kg/s</b>. Tablo A-2a'da helyum için <b>c_p = 5.1926 kJ/(kg·K)</b> sabit değerini okuruz.</p>"
      },
      {
        q: "2. Adım: Kompresöre verilmesi gereken güç Ẇ_g nasıl bulunur?",
        a: "<p>Sürekli akış enerji dengesi (giren = çıkan): Ẇ_g + ṁ·h₁ = Q̇_ç + ṁ·h₂. Düzenlersek gereken güç hem ısı kaybını hem de entalpi yükselişini karşılar:</p><p class=\"formul\">Ẇ_g = ṁ · q_ç + ṁ · c_p · (T₂ − T₁)</p><p class=\"formul\">Ẇ_g = (1.5 × 20) + 1.5 × 5.1926 × (430 − 310) = 30 + 934.67 = <b>964.67 kW ≈ 965 kW</b></p>"
      }
    ],
    kagit: [
      "ṁ = 90 / 60 = 1.5 kg/s · He (tek atomlu, A-2a): c_p = 5.1926 kJ/kg·K sabit",
      "Ẇ_g = Q̇_ç + ṁ·(h₂ − h₁) = ṁ·q_ç + ṁ·c_p·(T₂ − T₁)",
      "Ẇ_g = 1.5×20 + 1.5×5.1926×(430 − 310) = 30 + 934.67 ≈ 965 kW"
    ],
    tuzaklar: [
      "90 kg/dk'yı 60'a bölmeyi unutup 57880 kW bulmak.",
      "Isı kaybını +30 kW olarak eklemek yerine yanlışlıkla çıkarmak (çevreye ısı kaçıyorsa motor daha fazla iş üretmelidir!)."
    ],
    pdfNot: null,
    cevap: "Ẇ_g = 964.7 kW (≈ 965 kW)"
  },

  uy5: {
    id: "uy5",
    no: "UY-5",
    kaynak: "Uygulamalar PDF · s.14–16",
    konuId: "k8",
    genId: "kisilma-vanasi",
    baslik: "Kısılma Vanasında Su Buharının Son Sıcaklığı",
    etiket: "Kısılma vanası · h₁ = h₂",
    diagram: {
      tip: "cihaz",
      cihaz: "vana",
      halYolu: "T-v",
      not: "İzentalpik (h₁ = h₂ = 3399.5 kJ/kg) basınç düşüşüyle kızgın bölgede sıcaklık hafif düşer (500→490.18°C)",
      girdi: ["P₁ = 8 MPa", "T₁ = 500°C"],
      cikti: ["P₂ = 6 MPa", "T₂ = 490.18°C"],
      orta: "Kısılma Vanası (h₁ = h₂)",
      oklar: ["Q̇ = 0, Ẇ = 0, Δke ≈ 0"]
    },
    soru: "İyi yalıtılmış bir kısılma vanasına 8 MPa basınç ve 500°C sıcaklıkta giren su buharı, 6 MPa basınca kısılıyor. Kinetik enerji değişimleri ihmal edilebilir olduğuna göre buharın çıkış sıcaklığını bulunuz.",
    anla: [
      ["Kısılma vanası akışı engeller", "Dar bir boğazdan geçerken sürtünmeyle basınç düşer; hareketli parça olmadığı için iş sıfırdır (Ẇ = 0)."],
      ["Küçük hacim, hızlı geçiş", "Yalıtımlı olduğu için ısı kaybı sıfırdır (Q̇ = 0); hız farkı da ihmal edildiğinde geriye sadece entalpi eşitliği kalır."],
      ["Gerçek gaz / buhar olduğu için sıcaklık değişir", "İdeal gazda h yalnızca T'ye bağlı olduğundan T₂ = T₁ kalırdı; ancak su buharı gerçek akışkan olduğu için h sabitken P düştüğünde sıcaklık değişir."]
    ],
    tetik: [
      "\"Kısılma vanası / genleşme valfi / gözenekli tıpa\" gördüğün saniyede ana denklemi yapıştır: h₂ = h₁.",
      "İdeal gazda kısılma ⇒ T₂ = T₁; buhar/R-134a'da kısılma ⇒ h₂ = h₁ sabit tutulup P₂ sütununda T₂ okunur!"
    ],
    adimlar: [
      {
        q: "1. Adım: Giriş entalpisi h₁ nedir ve çıkışta h₂ kaça eşittir?",
        a: "<p>Giriş hali P₁ = 8 MPa (8000 kPa) ve T₁ = 500°C'dir (kızgın buhar). Tablo A-6'dan <b>h₁ = 3399.5 kJ/kg</b> okunur. Kısılma vanasında Q̇ = 0, Ẇ = 0, Δke ≈ 0 olduğundan:</p><p class=\"formul\">h₂ = h₁ = <b>3399.5 kJ/kg</b></p>"
      },
      {
        q: "2. Adım: P₂ = 6 MPa ve h₂ = 3399.5 kJ/kg için çıkış sıcaklığı T₂ nedir?",
        a: "<p>Önce Tablo A-5'te 6 MPa (6000 kPa) için h_g = 2784.6 kJ/kg değerine bakalım. h₂ = 3399.5 &gt; h_g olduğu için buhar çıkışta da <b>kızgın buhar</b> bölgesindedir.</p><p>Tablo A-6'da 6 MPa bloğunda 450°C (h = 3302.9) ile 500°C (h = 3423.1) arasında ters interpolasyon yapılır:</p><p class=\"formul\">T₂ = 450 + 50 × (3399.5 − 3302.9) / (3423.1 − 3302.9) = 450 + 40.18 = <b>490.18°C</b></p>"
      }
    ],
    kagit: [
      "Kısılma vanası (Q̇=0, Ẇ=0, Δke≈0) ⇒ h₂ = h₁",
      "A-6 (8 MPa, 500°C): h₁ = 3399.5 kJ/kg = h₂",
      "A-5 (6 MPa): h_g = 2784.6 < h₂ ⇒ kızgın buhar",
      "A-6 (6 MPa, 450–500°C interpolasyon): T₂ = 490.18°C"
    ],
    tuzaklar: [
      "Su buharını ideal gaz sanıp kısılma vanasında T₂ = T₁ = 500°C yazmak.",
      "Kısılma vanasını tersinir türbin sanıp s₁ = s₂ aramaya çalışmak (kısılma tersinmez bir işlemdir!)."
    ],
    pdfNot: null,
    cevap: "T₂ = 490.18°C"
  },

  uy6: {
    id: "uy6",
    no: "UY-6",
    kaynak: "Uygulamalar PDF · s.17–19",
    konuId: "k8",
    genId: "karisma-hx",
    baslik: "250 kPa Karışma Odasında Soğuk Su Debisi",
    etiket: "Karışma odası · Sıkıştırılmış sıvı",
    diagram: {
      tip: "cihaz",
      cihaz: "karisma",
      girdi: ["ṁ₁ = 0.5 kg/s, 80°C", "ṁ₂ = ? kg/s, 20°C"],
      cikti: ["ṁ₃ = ṁ₁ + ṁ₂, 42°C"],
      orta: "Karışma Odası (P = 250 kPa)",
      oklar: ["Q̇ = 0, Ẇ = 0"]
    },
    soru: "250 kPa basınçta çalışan yalıtımlı bir karışma odasında 0.5 kg/s debili ve 80°C sıcaklığındaki sıcak su, 20°C sıcaklığındaki soğuk suyla doğrudan karıştırılmaktadır. Çıkıştan 42°C sıcaklıkta ılık su elde etmek için soğuk suyun kütle debisi (ṁ₂) ne olmalıdır?",
    anla: [
      ["Doğrudan temaslı karışma odası", "İki giriş tek çıkışa birleşir: ṁ₃ = ṁ₁ + ṁ₂. Yalıtımlı dış kabuk olduğu için çevreye ısı kaybı sıfırdır."],
      ["250 kPa'da doyma sıcaklığı 127.41°C", "80°C, 20°C ve 42°C suların hepsi 127.41°C'nin altındadır; yani tüm akımlar sıvı haldedir (sıkıştırılmış sıvı)."],
      ["Sıkıştırılmış sıvı entalpisi", "Sıvıların entalpisi basınca neredeyse hiç bağlı değildir; her akımın entalpisi kendi sıcaklığındaki h_f değerine eşit alınır (Tablo A-4)."]
    ],
    tetik: [
      "Yalıtımlı karışma odasında enerji dengesi iki tarafı da eşitler: ṁ₁·h₁ + ṁ₂·h₂ = (ṁ₁ + ṁ₂)·h₃.",
      "Sular sıvı halde ise 250 kPa'da takılıp kalma; Tablo A-4'te kendi sıcaklıklarından h_f değerlerini çek."
    ],
    adimlar: [
      {
        q: "1. Adım: Üç akımın entalpileri Tablo A-4'ten nasıl okunur?",
        a: "<p>Tablo A-5'ten P = 250 kPa için T_doy = 127.41°C olduğundan üç su akımı da sıkıştırılmış sıvıdır. Sıkıştırılmış sıvı yaklaşımıyla Tablo A-4'ten sıcaklıklara göre h ≈ h_f@T okuruz:</p><p>• <b>h₁</b> (80°C) = <b>335.02 kJ/kg</b></p><p>• <b>h₂</b> (20°C) = <b>83.915 kJ/kg</b></p><p>• <b>h₃</b> (42°C) için 40°C (167.53) ve 45°C (188.44) arasında interpolasyon: h₃ = 167.53 + (2/5)×(188.44 − 167.53) = <b>175.894 kJ/kg</b> (PDF çözümünde <b>175.834 kJ/kg</b>).</p>"
      },
      {
        q: "2. Adım: Kütle ve enerji dengesinden ṁ₂ nasıl çözülür?",
        a: "<p>Çıkan debi ṁ₃ = 0.5 + ṁ₂ olur. Sıcak suyun bıraktığı enerji soğuk suyu 42°C'ye ısıtır (giren enerji = çıkan enerji):</p><p class=\"formul\">ṁ₁ · h₁ + ṁ₂ · h₂ = (ṁ₁ + ṁ₂) · h₃</p><p class=\"formul\">0.5 × 335.02 + ṁ₂ × 83.915 = (0.5 + ṁ₂) × 175.834</p><p class=\"formul\">167.51 + 83.915·ṁ₂ = 87.917 + 175.834·ṁ₂ ⇒ 91.919·ṁ₂ = 79.593 ⇒ <b>ṁ₂ = 0.865 kg/s</b></p>"
      }
    ],
    kagit: [
      "T_doy(250 kPa) = 127.41°C > 80, 42, 20°C ⇒ tümü sıkıştırılmış sıvı",
      "A-4: h₁ = h_f@80 = 335.02 · h₂ = h_f@20 = 83.915 · h₃ = h_f@42 = 175.834 kJ/kg",
      "ṁ₁h₁ + ṁ₂h₂ = (ṁ₁ + ṁ₂)h₃ ⇒ 0.5(335.02) + ṁ₂(83.915) = (0.5 + ṁ₂)(175.834)",
      "ṁ₂ = 0.865 kg/s"
    ],
    tuzaklar: [
      "Basınç 250 kPa diye tüm entalpileri 250 kPa'daki h_f = 535.35 almak.",
      "42°C için Tablo A-4'te interpolasyon yapmayıp en yakın değer olan 40°C'yi olduğu gibi yazmak."
    ],
    pdfNot: null,
    cevap: "ṁ₂ = 0.865 kg/s"
  },

  uy7: {
    id: "uy7",
    no: "UY-7",
    kaynak: "Uygulamalar PDF · s.20–25",
    konuId: "k9",
    genId: "karisma-hx",
    baslik: "R-134a Yoğuşturucusunda Soğutucu Akışkan Debisi",
    etiket: "Isı değiştirici · İki akışkan + iki yol",
    diagram: {
      tip: "cihaz",
      cihaz: "hx",
      girdi: ["R-134a: 1 MPa, 90°C", "Hava: 100 kPa, 27°C, 600 m³/dk"],
      cikti: ["R-134a: 1 MPa, 30°C", "Hava: 95 kPa, 60°C"],
      orta: "Yoğuşturucu (Dışa Q̇ = 0)",
      oklar: ["ṁ_R = 100.1 kg/dk", "ṁ_H = 11.6144 kg/s"]
    },
    soru: "Bir buzdolabı yoğuşturucusunda (ısı değiştirici) 1 MPa basınçtaki R-134a, 90°C'den 30°C'ye soğutulurken ısısını havaya aktarmaktadır. Hava ısı değiştiriciye 100 kPa, 27°C ve 600 m³/dk hacimsel debiyle girip 95 kPa ve 60°C durumunda çıkmaktadır. R-134a'nın kütle debisini (kg/dk) hem Tablo A-17 kullanarak hem de ortalama c_p ile hesaplayınız.",
    anla: [
      ["İki akışkan birbirine karışmadan ısı paylaşır", "R-134a kendi borusunda, hava kendi kanalında akar: ṁ_R sabit ve ṁ_H sabit."],
      ["Kontrol hacmi tüm cihazı kapsar", "Isı transferi cihazın iç duvarından gerçekleştiği için dış kabukta net ısı sıfırdır (Q̇ = 0). R-134a'nın verdiği ısı havanın aldığı ısıya eşittir."],
      ["R-134a faz değiştiriyor, hava ise ideal gaz", "R-134a 90°C kızgın buhardan 30°C sıkıştırılmış sıvıya yoğuşuyor; hava ise ya A-17 tablosuyla ya da c_p,ort ile çözülür."]
    ],
    tetik: [
      "Isı değiştiricide daima şu dengeyi kur: ṁ_soğuyan · (h_g − h_ç) = ṁ_ısınan · (h_ç − h_g).",
      "Hacimsel debi m³/dk verilmişse 60'a bölerek m³/s'ye çevir (600 m³/dk = 10 m³/s)."
    ],
    adimlar: [
      {
        q: "1. Adım: Havanın kütle debisi ṁ_H nedir?",
        a: "<p>Hava girişinde P₃ = 100 kPa, T₃ = 27 + 273 = 300 K ve hacimsel debi V̇₃ = 600 / 60 = 10 m³/s'dir. Giriş özgül hacmi:</p><p class=\"formul\">v₃ = (0.287 × 300) / 100 = <b>0.861 m³/kg</b> ⇒ ṁ_H = 10 / 0.861 = <b>11.6144 kg/s</b></p>"
      },
      {
        q: "2. Adım: R-134a giriş ve çıkış entalpileri nelerdir?",
        a: "<p>Tablo A-12'den P = 1 MPa (1000 kPa) için T_doy = 39.37°C'dir. Girişte 90°C &gt; 39.37°C (kızgın buhar): Tablo A-13'ten <b>h₁ = 324.64 kJ/kg</b>.</p><p>Çıkışta 30°C &lt; 39.37°C (sıkıştırılmış sıvı): sıkıştırılmış sıvı yaklaşımıyla Tablo A-11'den <b>h₂ ≈ h_f@30°C = 93.58 kJ/kg</b> alınır.</p>"
      },
      {
        q: "3. Adım (Yol 1): Tablo A-17 kullanarak R-134a debisi ṁ_R kaçtır?",
        a: "<p>Hava girişi T₃ = 300 K ⇒ h₃ = <b>300.19 kJ/kg</b>; hava çıkışı T₄ = 60 + 273 = 333 K için 330 K (330.34) ile 340 K (340.42) arasında interpolasyon: h₄ = 330.34 + 0.3×(340.42 − 330.34) = <b>333.364 kJ/kg</b>.</p><p>Enerji dengesinden ṁ_R · (h₁ − h₂) = ṁ_H · (h₄ − h₃):</p><p class=\"formul\">ṁ_R = 11.6144 × (333.364 − 300.19) / (324.64 − 93.58) = <b>1.6675 kg/s = 100.05 kg/dk</b></p>"
      },
      {
        q: "4. Adım (Yol 2): Ortalama özgül ısı c_p,ort ile ṁ_R kaçtır?",
        a: "<p>Havanın ortalama sıcaklığı T_ort = (300 + 333) / 2 = 316.5 K'dir. Tablo A-2b'de 300 K (1.005) ve 350 K (1.008) arası interpolasyonla c_p,ort = <b>1.00599 kJ/(kg·K)</b> bulunur:</p><p class=\"formul\">ṁ_R = 11.6144 × 1.00599 × (60 − 27) / (324.64 − 93.58) = <b>1.6687 kg/s = 100.12 kg/dk</b></p>"
      }
    ],
    kagit: [
      "V̇₃ = 10 m³/s, v₃ = 0.287×300/100 = 0.861 ⇒ ṁ_H = 11.6144 kg/s",
      "R-134a (1 MPa, Tdoy=39.37°C): h₁ = 324.64 (A-13, 90°C), h₂ ≈ h_f@30 = 93.58 (A-11)",
      "Yol 1 (A-17): h₃=300.19, h₄(333K)=333.364 ⇒ ṁ_R = 1.6675 kg/s = 100.05 kg/dk",
      "Yol 2 (c_p,ort@316.5K=1.00599): ṁ_R = 1.6687 kg/s = 100.12 kg/dk"
    ],
    tuzaklar: [
      "Hava çıkış basıncı 95 kPa'yı görünce v₄ hesaplamaya çalışmak — oysa ṁ_H zaten girişten (100 kPa, 600 m³/dk) bulunduğu için 95 kPa ekstra bir bilgidir.",
      "Sonucu kg/s bulduktan sonra sorunun istediği kg/dk birimine (×60) çevirmeyi unutmak."
    ],
    pdfNot: "PDF s.22'de ṁ_H yazım hatasıyla 11.6444 yazılmış ama s.23–24'te doğru değer olan 11.6144 kg/s ile çözülmüştür.",
    cevap: "Yol 1: 100.05 kg/dk · Yol 2: 100.12 kg/dk"
  },

  uy8: {
    id: "uy8",
    no: "UY-8",
    kaynak: "Uygulamalar PDF · s.26–28",
    konuId: "k9",
    genId: "sureklilik-debi",
    baslik: "1200 W Saç Kurutma Makinesinde Debi ve Çıkış Hızı",
    etiket: "Boru / Kanal akışı · Elektrik ısıtma",
    diagram: {
      tip: "cihaz",
      cihaz: "boru",
      girdi: ["P₁ = 100 kPa, T₁ = 22°C", "Ẇ_e,giren = 1200 W"],
      cikti: ["P₂ = 100 kPa, T₂ = 47°C", "A₂ = 60 cm²", "V₂ = 7.31 m/s"],
      orta: "Saç Kurutucu (ṁ = 0.0478 kg/s)",
      oklar: ["Ẇ_e = 1.2 kW"]
    },
    soru: "1200 W gücündeki bir saç kurutma makinesine çevre havası 100 kPa basınçta ve 22°C sıcaklıkta girmekte, 100 kPa basınç, 47°C sıcaklık ve 60 cm² kesit alanından dışarı çıkmaktadır. Isı kaybı ve fan işi ihmal edildiğine göre (a) havanın giriş hacimsel debisini ve (b) çıkış hızını bulunuz.",
    anla: [
      ["Rezistans teli kontrol hacmi içinde", "Elektrik şebekesinden 1.2 kW güç sürekli olarak hava akımına aktarılır (Ẇ_e,giren = 1.2 kW)."],
      ["Kütle debisi verilmemiş", "Önce enerji dengesini kullanarak 1.2 kW gücün bu havayı 22°C'den 47°C'ye çıkarabilmesi için saniyede kaç kg hava geçmesi gerektiğini (ṁ) buluruz."],
      ["İki aşamalı köprü", "ṁ bulunduktan sonra v₁ = RT₁/P₁ ile giriş hacimsel debisi V̇₁, v₂ = RT₂/P₂ ile çıkış hızı V₂ hesaplanır."]
    ],
    tetik: [
      "Kanal içinde ısıtıcı/fan varsa enerji dengesi: Ẇ_e,giren = ṁ · (h₂ − h₁) = ṁ · c_p · (T₂ − T₁).",
      "1200 W = 1.2 kW çevrimini en başta yapmayı unutma!"
    ],
    adimlar: [
      {
        q: "1. Adım: Enerji dengesinden kütle debisi ṁ nasıl bulunur?",
        a: "<p>Giriş ve çıkış sıcaklıkları T₁ = 22 + 273 = 295 K ve T₂ = 47 + 273 = 320 K'dir. Ortalama sıcaklık 307.5 K için c_p,ort = <b>1.00545 kJ/(kg·K)</b> (Tablo A-2b) veya Tablo A-17'den h₁(295 K) = <b>295.17</b>, h₂(320 K) = <b>320.29 kJ/kg</b> alınır. Her iki yoldan da:</p><p class=\"formul\">Ẇ_e = ṁ · (h₂ − h₁) ⇒ 1.2 = ṁ × (320.29 − 295.17) ⇒ <b>ṁ = 0.0478 kg/s</b></p>"
      },
      {
        q: "2. Adım: (a) Giriş hacimsel debisi V̇₁ nedir?",
        a: "<p>Giriş özgül hacmi v₁ = (0.287 × 295) / 100 = <b>0.847 m³/kg</b> olduğundan:</p><p class=\"formul\">V̇₁ = ṁ · v₁ = 0.0478 × 0.847 = <b>0.0404 m³/s</b></p>"
      },
      {
        q: "3. Adım: (b) Çıkış hızı V₂ kaç m/s olur?",
        a: "<p>Çıkış özgül hacmi v₂ = (0.287 × 320) / 100 = <b>0.9184 m³/kg</b> ve çıkış kesit alanı A₂ = 60 cm² = 0.006 m² olduğundan:</p><p class=\"formul\">V₂ = (ṁ · v₂) / A₂ = (0.0478 × 0.9184) / 0.006 = <b>7.31 m/s</b></p>"
      }
    ],
    kagit: [
      "Ẇ_e = 1.2 kW; A-17 (295→320 K): h₁=295.17, h₂=320.29 ⇒ ṁ = 1.2/25.12 = 0.0478 kg/s",
      "(a) v₁ = 0.287×295/100 = 0.847 m³/kg ⇒ V̇₁ = ṁ·v₁ = 0.0404 m³/s",
      "(b) v₂ = 0.287×320/100 = 0.9184 m³/kg ⇒ V₂ = 0.0478×0.9184/0.006 = 7.31 m/s"
    ],
    tuzaklar: [
      "1200 W'ı kW'a çevirmeden 1200/25.12 = 47.8 kg/s bulmak.",
      "60 cm²'yi m²'ye çevirirken 0.06 m² yazmak (doğrusu 0.006 m²)."
    ],
    pdfNot: null,
    cevap: "(a) V̇₁ = 0.0404 m³/s · (b) V₂ = 7.31 m/s"
  },

  uy9: {
    id: "uy9",
    no: "UY-9",
    kaynak: "Uygulamalar PDF · s.29–31",
    konuId: "k10",
    genId: "tank-dolum",
    baslik: "Sabit Hava Tankının Doldurulması ve Isı Transferi",
    etiket: "Zamana değişen · Hava tankı + Q",
    diagram: {
      tip: "cihaz",
      cihaz: "tank",
      girdi: ["Hat: 600 kPa, 22°C", "m_g = 9.584 kg girer"],
      cikti: ["Başlangıç: 100 kPa, 22°C", "Son: 600 kPa, 77°C"],
      orta: "V = 2 m³ Rijit Tank",
      oklar: ["Q_çıkan = 339.35 kJ", "W = 0"]
    },
    soru: "Hacmi 2 m³ olan sabit bir tankta başlangıçta 100 kPa ve 22°C'de hava bulunmaktadır. Tank, içinde 600 kPa ve 22°C'de hava bulunan bir hatta bağlanıyor ve basınç 600 kPa, sıcaklık 77°C olana kadar dolduruluyor. (a) Tanka giren hava kütlesini ve (b) işlem sırasında tanktan çevreye geçen ısı miktarını ve yönünü bulunuz.",
    anla: [
      ["Tank başta tamamen boş değil", "İçeride 100 kPa hava varken dolum başlıyor; bu yüzden m_g = m₂ − m₁ alınır."],
      ["Yalıtımlı olduğu söylenmemiş, ısı transferi soruluyor", "Dolum sırasında içerideki hava sıkışırcasına ısınır; eğer dışarıya ısı atılmazsa sıcaklık daha da yüksek çıkardı. Isının yönünü bulmak için bir yön kabulü yapıp işarete bakarız."],
      ["Giren hava h_g, tanktaki hava u₁ ve u₂ taşır", "T_g = 22°C (295 K), T₁ = 22°C (295 K), T₂ = 77°C (350 K) olduğundan Tablo A-17'den değerler doğrudan tam satırlardan okunur!"]
    ],
    tetik: [
      "Isının yönü sorulursa önce Q_çıkan kabulüyle yaz: m_g·h_g = (m₂u₂ − m₁u₁) + Q_çıkan. Sonuç pozitif çıkarsa kabulün doğrudur (ısı çıkıyor); negatif çıkarsa ısı giriyordur.",
      "Dolum problemlerinde T₂ > T_g çıkmasının sebebi akış işinin (P_g·v_g) tank içinde iç enerjiye dönüşmesidir!"
    ],
    adimlar: [
      {
        q: "1. Adım: (a) Başlangıç, son ve giren hava kütleleri nelerdir?",
        a: "<p>Sıcaklıklar T₁ = 22 + 273 = 295 K ve T₂ = 77 + 273 = 350 K'dir. İdeal gaz denkleminden:</p><p class=\"formul\">m₁ = (100 × 2) / (0.287 × 295) = <b>2.362 kg</b></p><p class=\"formul\">m₂ = (600 × 2) / (0.287 × 350) = <b>11.946 kg</b></p><p class=\"formul\">m_giren = m₂ − m₁ = 11.946 − 2.362 = <b>9.584 kg</b></p>"
      },
      {
        q: "2. Adım: (b) Enerji dengesiyle ısı transferi ve yönü nasıl bulunur?",
        a: "<p>Tablo A-17'den tam satırlar okunur: u₁(295 K) = <b>210.49</b>, u₂(350 K) = <b>250.02</b> ve h_g(295 K) = <b>295.17 kJ/kg</b>. Sistemden ısı çıktığını kabul ederek enerji dengesini kuralım (W = 0):</p><p class=\"formul\">m_g · h_g = (m₂ · u₂ − m₁ · u₁) + Q_çıkan</p><p class=\"formul\">9.584 × 295.17 = (11.946 × 250.02 − 2.362 × 210.49) + Q_çıkan</p><p class=\"formul\">2828.91 = (2986.74 − 497.18) + Q_çıkan = 2489.56 + Q_çıkan ⇒ <b>Q_çıkan = +339.35 kJ</b></p><p>Sonuç pozitif çıktığı için tanktan çevreye <b>339.35 kJ ısı çıkışı</b> olduğu doğrulanmıştır.</p>"
      }
    ],
    kagit: [
      "T₁=T_g=295 K, T₂=350 K ⇒ m₁ = 2.362 kg, m₂ = 11.946 kg ⇒ (a) m_g = 9.584 kg",
      "A-17: u₁(295)=210.49, u₂(350)=250.02, h_g(295)=295.17 kJ/kg",
      "m_g·h_g = (m₂u₂ − m₁u₁) + Q_ç ⇒ 2828.91 = 2489.56 + Q_ç",
      "(b) Q_çıkan = +339.35 kJ (pozitif ⇒ kabul doğru, tanktan dışarı ısı çıkar)"
    ],
    tuzaklar: [
      "Hattan gelen hava için h_g(295) = 295.17 yerine u_g(295) = 210.49 yazmak.",
      "İlk kütleyi sıfır sanıp m_g = m₂ almak."
    ],
    pdfNot: null,
    cevap: "(a) m_g = 9.584 kg · (b) Q_çıkan = 339.35 kJ (dışarı doğru)"
  }
};

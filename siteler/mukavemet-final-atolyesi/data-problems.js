(function () {
  "use strict";

  window.PROBLEM_GROUPS = [
    {
      id: "son-ders",
      baslik: "Son Ders Final Soruları (Öncelikli)",
      alt: "Hocanın final öncesi son derste tahtada çözdüğü 6 vize sonrası soru",
      ids: ["F1", "F2", "F3", "F4", "F5", "F6"]
    },
    {
      id: "hafta-5-6",
      baslik: "Hafta 5–6 · Gerilme Analizi & Mohr Çemberi",
      alt: "Mukavemet_1_05_06_hafta.pdf içindeki 5 çözümlü örnek",
      ids: ["GA1", "GA2", "GA3", "GA4", "GA5"]
    },
    {
      id: "hafta-7-8",
      baslik: "Hafta 7–8 · Şekil Değiştirme & Genelleştirilmiş Hooke",
      alt: "Mukavemet_1_07_08_hafta.pdf içindeki 5 çözümlü örnek",
      ids: ["SD1", "SD2", "SD3", "SD4", "SD5"]
    }
  ];

  window.PROBLEMS = {
    F1: {
      id: "F1",
      kod: "F1",
      grup: "son-ders",
      kaynak: "Son Ders · Problem 4",
      baslik: "İki Eksenli Plaka ve AC Köşegeni Uzaması",
      etiketler: ["Hooke 2B", "Poisson", "Köşegen"],
      konuId: "k2",
      alistirmaId: "hooke-3d",
      soru: "Havayla şişirilmiş yapılarda kullanılan bir malzeme, σ<sub>x</sub> = 120 MPa ve σ<sub>z</sub> = 160 MPa'lık normal gerilmeler ortaya çıkaran iki eksenli bir yüklemeye maruzdur (σ<sub>y</sub> = 0). E = 87 GPa ve ν = 0,34 olduğuna göre, kenarları AB = 100 mm (x yönü) ve BC = 75 mm (z yönü) olan dikdörtgen bölgenin: (a) AB kenarının, (b) BC kenarının, (c) AC köşegeninin uzunluğundaki değişmeyi belirleyiniz.",
      svg: `<svg viewBox="0 0 560 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="İki eksenli gerilme altında plaka ve AC köşegeni">
  <defs>
    <marker id="m-f1-r" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="#FF5C52"/></marker>
    <marker id="m-f1-b" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="#6BC1F5"/></marker>
    <marker id="m-f1-g" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="#5FE09E"/></marker>
  </defs>
  <rect x="0" y="0" width="560" height="230" rx="10" fill="#121519"/>
  <rect x="190" y="68" width="160" height="108" fill="rgba(107,193,245,0.10)" stroke="#E8E2D5" stroke-width="2"/>
  <rect x="190" y="65" width="165" height="111" fill="none" stroke="#5FE09E" stroke-width="1.3" stroke-dasharray="5 4"/>
  <line x1="190" y1="176" x2="350" y2="68" stroke="#F6BE5C" stroke-width="2.2"/>
  <circle cx="190" cy="176" r="4" fill="#E8E2D5"/>
  <circle cx="350" cy="176" r="4" fill="#E8E2D5"/>
  <circle cx="350" cy="68" r="4" fill="#E8E2D5"/>
  <circle cx="190" cy="68" r="4" fill="#E8E2D5"/>
  <text x="176" y="191" fill="#E8E2D5" font-size="13" font-family="monospace" font-weight="700">A</text>
  <text x="354" y="191" fill="#E8E2D5" font-size="13" font-family="monospace" font-weight="700">B</text>
  <text x="355" y="64" fill="#E8E2D5" font-size="13" font-family="monospace" font-weight="700">C</text>
  <text x="175" y="64" fill="#E8E2D5" font-size="13" font-family="monospace" font-weight="700">D</text>
  <line x1="358" y1="100" x2="410" y2="100" stroke="#FF5C52" stroke-width="2.2" marker-end="url(#m-f1-r)"/>
  <line x1="358" y1="142" x2="410" y2="142" stroke="#FF5C52" stroke-width="2.2" marker-end="url(#m-f1-r)"/>
  <line x1="182" y1="100" x2="130" y2="100" stroke="#FF5C52" stroke-width="2.2" marker-end="url(#m-f1-r)"/>
  <line x1="182" y1="142" x2="130" y2="142" stroke="#FF5C52" stroke-width="2.2" marker-end="url(#m-f1-r)"/>
  <text x="418" y="125" fill="#FF5C52" font-size="13" font-family="monospace" font-weight="700">σx = 120 MPa</text>
  <text x="25" y="125" fill="#FF5C52" font-size="13" font-family="monospace" font-weight="700">σx = 120 MPa</text>
  <line x1="240" y1="60" x2="240" y2="18" stroke="#6BC1F5" stroke-width="2.2" marker-end="url(#m-f1-b)"/>
  <line x1="300" y1="60" x2="300" y2="18" stroke="#6BC1F5" stroke-width="2.2" marker-end="url(#m-f1-b)"/>
  <line x1="240" y1="184" x2="240" y2="218" stroke="#6BC1F5" stroke-width="2.2" marker-end="url(#m-f1-b)"/>
  <line x1="300" y1="184" x2="300" y2="218" stroke="#6BC1F5" stroke-width="2.2" marker-end="url(#m-f1-b)"/>
  <text x="314" y="34" fill="#6BC1F5" font-size="13" font-family="monospace" font-weight="700">σz = 160 MPa (y: σy=0)</text>
  <text x="235" y="205" fill="#E8E2D5" font-size="12" font-family="monospace">AB = 100 mm</text>
  <text x="368" y="166" fill="#E8E2D5" font-size="12" font-family="monospace">BC = 75 mm</text>
  <text x="242" y="116" fill="#F6BE5C" font-size="12" font-family="monospace" font-weight="700" transform="rotate(-34 270 122)">AC₀ = 125 mm</text>
  <text x="20" y="28" fill="#5FE09E" font-size="11" font-family="monospace">E = 87 GPa, ν = 0,34</text>
</svg>`,
      anla: [
        ["\"İki eksenli yükleme\"", "Düzlem gerilme durumu: σ<sub>x</sub> = +120 MPa, σ<sub>z</sub> = +160 MPa, üçüncü yön σ<sub>y</sub> = 0."],
        ["\"E = 87 GPa, ν = 0,34\"", "Malzeme bir yönden çekilirken dik yönden büzülür (Poisson etkisi). E = 87 000 MPa al."],
        ["\"AB = 100 mm, BC = 75 mm\"", "3-4-5 dik üçgeninin 25 katı: başlangıç köşegeni AC<sub>0</sub> = √(100² + 75²) = 125 mm."]
      ],
      tetikleyici: "Dikdörtgene iki yönden çekme uygulanıyor ve köşegen uzaması soruluyorsa: önce genelleştirilmiş Hooke ile ε<sub>x</sub>, ε<sub>z</sub> bul; kenar uzamalarını (δ = ε·L) ekle ve Pisagor ile yeni köşegeni hesapla.",
      adimlar: [
        {
          soru: "1. x yönü birim şekil değiştirmesi (ε<sub>x</sub>) nedir?",
          cevap: "σ<sub>z</sub> çekmesi x yönünü Poisson oranıyla kısaltmaya çalışır:<br><code>ε<sub>x</sub> = (σ<sub>x</sub> − ν·σ<sub>z</sub>) / E = [120 − 0,34·(160)] / 87 000 = 65,6 / 87 000 = 754,02 × 10<sup>−6</sup></code>"
        },
        {
          soru: "2. z yönü birim şekil değiştirmesi (ε<sub>z</sub>) nedir?",
          cevap: "<code>ε<sub>z</sub> = (σ<sub>z</sub> − ν·σ<sub>x</sub>) / E = [160 − 0,34·(120)] / 87 000 = 119,2 / 87 000 = 1,3701 × 10<sup>−3</sup></code>"
        },
        {
          soru: "3. (a) AB ve (b) BC kenarlarının boy değişimi nedir?",
          cevap: "<code>δ<sub>AB</sub> = AB · ε<sub>x</sub> = 100 × 754,02 × 10<sup>−6</sup> = +0,0754 mm</code><br><code>δ<sub>BC</sub> = BC · ε<sub>z</sub> = 75 × 1,3701 × 10<sup>−3</sup> = +0,1028 mm</code>"
        },
        {
          soru: "4. (c) AC köşegenindeki boy değişimi (δ<sub>AC</sub>) nasıl bulunur?",
          cevap: "Başlangıç: <code>AC<sub>0</sub> = √(100² + 75²) = 125,0000 mm</code>.<br>Yeni köşegen: <code>AC<sub>1</sub> = √[(100 + 0,0754)² + (75 + 0,1028)²] = √(100,0754² + 75,1028²) = 125,1220 mm</code>.<br>Fark: <code>δ<sub>AC</sub> = 125,1220 − 125 = +0,1220 mm</code>.<br><em>Kısa kontrol (lineer yaklaşım):</em> <code>δ<sub>AC</sub> ≈ (100·δ<sub>AB</sub> + 75·δ<sub>BC</sub>)/125 = 0,1220 mm</code>."
        }
      ],
      sonuc: "(a) δ<sub>AB</sub> = +0,0754 mm &nbsp;|&nbsp; (b) δ<sub>BC</sub> = +0,1028 mm &nbsp;|&nbsp; (c) δ<sub>AC</sub> = +0,1220 mm",
      kagit: `Verilenler: σx = 120 MPa, σz = 160 MPa, σy = 0, E = 87 000 MPa, ν = 0,34
            AB = 100 mm, BC = 75 mm

1) Birim şekil değiştirmeler (2B Hooke):
   εx = [120 - 0,34(160)] / 87 000 = 65,6 / 87 000 = 754,02×10⁻⁶
   εz = [160 - 0,34(120)] / 87 000 = 119,2 / 87 000 = 1,3701×10⁻³

2) Kenar değişimleri:
   (a) δAB = 100 × 754,02×10⁻⁶ = +0,0754 mm
   (b) δBC = 75 × 1,3701×10⁻³  = +0,1028 mm

3) AC köşegeni:
   AC0 = √(100² + 75²) = 125 mm
   AC1 = √(100,0754² + 75,1028²) = 125,1220 mm
   (c) δAC = 125,1220 - 125 = +0,1220 mm`,
      tuzak: "Poisson terimini unutmak (ε<sub>x</sub> = σ<sub>x</sub>/E almak) ve köşegen için sadece δ<sub>AB</sub> ile δ<sub>BC</sub>'nin Pisagor'unu (√(0,0754²+0,1028²)) hesaplamak en büyük hatadır! Köşegen farkı AC<sub>1</sub> − AC<sub>0</sub> ile veya cos/sin projeksiyonuyla bulunur."
    },

    F2: {
      id: "F2",
      kod: "F2",
      grup: "son-ders",
      kaynak: "Son Ders · Problem 7",
      baslik: "Seri Burulma: Dolu Alüminyum + Boşluklu Pirinç",
      etiketler: ["Seri Burulma", "Boşluklu Şaft", "Emniyet Gerilmesi"],
      konuId: "k4",
      alistirmaId: "burulma-bosluklu",
      soru: "30 mm çaplı içi dolu BC çubuğu, emniyet kayma gerilmesi 25 MPa olan alüminyumdan yapılmıştır. AB çubuğu boşluklu olup 25 mm dış çapa sahiptir ve emniyet kayma gerilmesi 50 MPa olan pirinçten yapılmıştır. (a) AB çubuğunun en büyük iç çapını, emniyet katsayısı her iki çubukta da aynı olacak şekilde belirleyiniz. (b) A'da uygulanabilecek en büyük torku belirleyiniz.",
      svg: `<svg viewBox="0 0 560 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Seri bağlı alüminyum BC ve boşluklu pirinç AB şaftı">
  <defs>
    <marker id="m-f2-r" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="#FF5C52"/></marker>
  </defs>
  <rect x="0" y="0" width="560" height="230" rx="10" fill="#121519"/>
  <rect x="448" y="42" width="14" height="146" fill="#2A313C" stroke="#E8E2D5" stroke-width="1.5"/>
  <line x1="462" y1="52" x2="474" y2="42" stroke="#E8E2D5" stroke-width="1.4"/>
  <line x1="462" y1="74" x2="474" y2="64" stroke="#E8E2D5" stroke-width="1.4"/>
  <line x1="462" y1="96" x2="474" y2="86" stroke="#E8E2D5" stroke-width="1.4"/>
  <line x1="462" y1="118" x2="474" y2="108" stroke="#E8E2D5" stroke-width="1.4"/>
  <line x1="462" y1="140" x2="474" y2="130" stroke="#E8E2D5" stroke-width="1.4"/>
  <line x1="462" y1="162" x2="474" y2="152" stroke="#E8E2D5" stroke-width="1.4"/>
  <line x1="462" y1="184" x2="474" y2="174" stroke="#E8E2D5" stroke-width="1.4"/>
  <rect x="275" y="75" width="173" height="80" fill="rgba(107,193,245,0.22)" stroke="#6BC1F5" stroke-width="2"/>
  <rect x="105" y="83" width="170" height="64" fill="rgba(246,190,92,0.20)" stroke="#F6BE5C" stroke-width="2"/>
  <line x1="105" y1="97" x2="275" y2="97" stroke="#F6BE5C" stroke-width="1.4" stroke-dasharray="5 4"/>
  <line x1="105" y1="133" x2="275" y2="133" stroke="#F6BE5C" stroke-width="1.4" stroke-dasharray="5 4"/>
  <line x1="78" y1="115" x2="480" y2="115" stroke="#E8E2D5" stroke-width="1" stroke-dasharray="6 4" opacity="0.5"/>
  <path d="M 88,82 C 74,95 74,135 88,148" fill="none" stroke="#FF5C52" stroke-width="2.5" marker-end="url(#m-f2-r)"/>
  <text x="58" y="119" fill="#FF5C52" font-size="14" font-family="monospace" font-weight="700">T</text>
  <circle cx="105" cy="115" r="3.5" fill="#E8E2D5"/>
  <circle cx="275" cy="115" r="3.5" fill="#E8E2D5"/>
  <circle cx="448" cy="115" r="3.5" fill="#E8E2D5"/>
  <text x="100" y="168" fill="#E8E2D5" font-size="13" font-family="monospace" font-weight="700">A</text>
  <text x="270" y="176" fill="#E8E2D5" font-size="13" font-family="monospace" font-weight="700">B</text>
  <text x="436" y="176" fill="#E8E2D5" font-size="13" font-family="monospace" font-weight="700">C</text>
  <text x="128" y="54" fill="#F6BE5C" font-size="12" font-family="monospace" font-weight="700">AB: Pirinç (Boşluklu)</text>
  <text x="128" y="70" fill="#E8E2D5" font-size="11" font-family="monospace">D = 25 mm, τem = 50 MPa</text>
  <text x="295" y="54" fill="#6BC1F5" font-size="12" font-family="monospace" font-weight="700">BC: Alüminyum (Dolu)</text>
  <text x="295" y="70" fill="#E8E2D5" font-size="11" font-family="monospace">d = 30 mm, τem = 25 MPa</text>
  <text x="145" y="206" fill="#5FE09E" font-size="12" font-family="monospace">Seri bağlı → Her iki şafttan da aynı T geçer!</text>
</svg>`,
      anla: [
        ["\"A'da uygulanan tork, C ankastre\"", "AB ve BC seri bağlıdır; kesit nerede alınırsa alınsın iç tork aynıdır: T<sub>AB</sub> = T<sub>BC</sub> = T."],
        ["\"Emniyet katsayısı her iki çubukta aynı\"", "İki şaft da aynı anda kendi emniyet gerilmesine (25 MPa ve 50 MPa) ulaşmalıdır."],
        ["\"En büyük iç çap d<sub>i</sub>\"", "BC dolu olduğu için zaten sabit; önce BC'nin taşıyabileceği max T bulunur, sonra AB boşlukluda bu T ile d<sub>i</sub> çözülür."]
      ],
      tetikleyici: "Seri iki şaftta tek bilinmeyen (iç çap) ve ortak bir tork varsa: önce ölçüleri tam bilinen şafttan (BC) maksimum torku bul, aynı torku ikinci şaftın (AB) polar atalet momentine eşitle.",
      adimlar: [
        {
          soru: "1. Dolu BC (Alüminyum) şaftının polar atalet momenti J<sub>BC</sub> nedir?",
          cevap: "Dolu dairesel kesit (d = 30 mm, c<sub>BC</sub> = 15 mm):<br><code>J<sub>BC</sub> = π · d⁴ / 32 = π · 30⁴ / 32 = 79 521,6 mm⁴</code>"
        },
        {
          soru: "2. (b) Alüminyum BC'nin izin verdiği en büyük tork T<sub>max</sub> kaçtır?",
          cevap: "<code>τ<sub>Al</sub> = T · c<sub>BC</sub> / J<sub>BC</sub> ≤ 25 MPa</code><br><code>T<sub>max</sub> = 25 × 79 521,6 / 15 = 132 536 N·mm = 132,54 N·m</code>"
        },
        {
          soru: "3. Pirinç AB şaftının gereken minimum J<sub>AB</sub> değeri nedir?",
          cevap: "Aynı tork T<sub>max</sub> = 132 536 N·mm altında pirincin dış yüzeyi (c<sub>AB</sub> = 25/2 = 12,5 mm) tam τ<sub>Pr</sub> = 50 MPa olmalıdır:<br><code>J<sub>AB</sub> = T<sub>max</sub> · c<sub>AB</sub> / τ<sub>Pr</sub> = 132 536 × 12,5 / 50 = 33 134,0 mm⁴</code>"
        },
        {
          soru: "4. (a) AB şaftının en büyük iç çapı d<sub>i</sub> nasıl hesaplanır?",
          cevap: "<code>J<sub>AB</sub> = π · (25⁴ − d<sub>i</sub>⁴) / 32 = 33 134,0 mm⁴</code><br><code>25⁴ − d<sub>i</sub>⁴ = 33 134,0 × 32 / π = 337 500 mm⁴</code><br><code>d<sub>i</sub>⁴ = 390 625 − 337 500 = 53 125 mm⁴</code><br><code>d<sub>i</sub> = (53 125)<sup>1/4</sup> = 15,18 mm</code>"
        }
      ],
      sonuc: "(a) d<sub>i,max</sub> = 15,18 mm &nbsp;|&nbsp; (b) T<sub>max</sub> = 132,54 N·m",
      kagit: `Seri bağlantı → TAB = TBC = T

1) Dolu Alüminyum BC (d = 30 mm, c = 15 mm, τem = 25 MPa):
   J_BC = π × 30⁴ / 32 = 79 521,6 mm⁴
   (b) Tmax = τ_Al × J_BC / c_BC = 25 × 79 521,6 / 15
       Tmax = 132 536 N·mm = 132,54 N·m

2) Boşluklu Pirinç AB (D = 25 mm, c = 12,5 mm, τem = 50 MPa):
   J_AB = Tmax × c_AB / τ_Pr = 132 536 × 12,5 / 50 = 33 134,0 mm⁴
   π(25⁴ - di⁴)/32 = 33 134,0
   390 625 - di⁴ = 337 500  →  di⁴ = 53 125
   (a) di = 15,18 mm`,
      tuzak: "Boşluklu şaftta J = π(D⁴ − d<sub>i</sub>⁴)/32 yerine (D − d<sub>i</sub>)⁴ yazmak çok yaygın bir hatadır! Ayrıca c değerini her zaman dış yarıçap (25/2 = 12,5 mm) almalısın."
    },

    F3: {
      id: "F3",
      kod: "F3",
      grup: "son-ders",
      kaynak: "Son Ders · Problem 8",
      baslik: "Hiperstatik Kompozit Şaft (Çelik Çekirdek + Alüminyum Ceket)",
      etiketler: ["Hiperstatik Burulma", "Kompozit Şaft", "Burulma Açısı"],
      konuId: "k5",
      alistirmaId: "burulma-kompozit",
      soru: "T = 4 kN·m tork, gösterilen kompozit şaftın A noktasında uygulanmaktadır (B ucu ankastre). İçteki çelik çekirdeğin çapı 54 mm (G<sub>ç</sub> = 77 GPa), dıştaki alüminyum ceketin dış çapı 72 mm (G<sub>a</sub> = 27 GPa) ve şaft boyu L = 2,5 m'dir. (a) Çelik çekirdekteki maksimum kayma gerilmesini, (b) alüminyum ceketteki maksimum kayma gerilmesini, (c) A ucundaki burulma açısını belirleyiniz.",
      svg: `<svg viewBox="0 0 560 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Çelik çekirdek ve alüminyum ceketli kompozit şaft">
  <defs>
    <marker id="m-f3-r" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="#FF5C52"/></marker>
  </defs>
  <rect x="0" y="0" width="560" height="230" rx="10" fill="#121519"/>
  <circle cx="115" cy="112" r="56" fill="rgba(107,193,245,0.22)" stroke="#6BC1F5" stroke-width="2"/>
  <circle cx="115" cy="112" r="36" fill="rgba(255,92,82,0.25)" stroke="#FF5C52" stroke-width="2"/>
  <circle cx="115" cy="112" r="2.5" fill="#E8E2D5"/>
  <text x="86" y="108" fill="#FF5C52" font-size="11" font-family="monospace" font-weight="700">Çelik</text>
  <text x="84" y="122" fill="#E8E2D5" font-size="11" font-family="monospace">Ø54 mm</text>
  <text x="66" y="38" fill="#6BC1F5" font-size="11" font-family="monospace" font-weight="700">Alüminyum Ceket Ø72 mm</text>
  <line x1="115" y1="56" x2="115" y2="42" stroke="#6BC1F5" stroke-width="1"/>
  <rect x="235" y="64" width="235" height="96" fill="rgba(107,193,245,0.18)" stroke="#6BC1F5" stroke-width="2"/>
  <rect x="235" y="80" width="235" height="64" fill="rgba(255,92,82,0.20)" stroke="#FF5C52" stroke-width="1.6" stroke-dasharray="6 4"/>
  <rect x="470" y="42" width="14" height="140" fill="#2A313C" stroke="#E8E2D5" stroke-width="1.5"/>
  <line x1="484" y1="52" x2="496" y2="42" stroke="#E8E2D5" stroke-width="1.4"/>
  <line x1="484" y1="76" x2="496" y2="66" stroke="#E8E2D5" stroke-width="1.4"/>
  <line x1="484" y1="100" x2="496" y2="90" stroke="#E8E2D5" stroke-width="1.4"/>
  <line x1="484" y1="124" x2="496" y2="114" stroke="#E8E2D5" stroke-width="1.4"/>
  <line x1="484" y1="148" x2="496" y2="138" stroke="#E8E2D5" stroke-width="1.4"/>
  <line x1="484" y1="172" x2="496" y2="162" stroke="#E8E2D5" stroke-width="1.4"/>
  <path d="M 218,74 C 202,90 202,134 218,150" fill="none" stroke="#FF5C52" stroke-width="2.5" marker-end="url(#m-f3-r)"/>
  <text x="178" y="176" fill="#FF5C52" font-size="13" font-family="monospace" font-weight="700">T = 4 kN·m</text>
  <text x="230" y="54" fill="#E8E2D5" font-size="13" font-family="monospace" font-weight="700">A</text>
  <text x="458" y="54" fill="#E8E2D5" font-size="13" font-family="monospace" font-weight="700">B</text>
  <line x1="235" y1="194" x2="470" y2="194" stroke="#F6BE5C" stroke-width="1.5"/>
  <line x1="235" y1="187" x2="235" y2="201" stroke="#F6BE5C" stroke-width="1.5"/>
  <line x1="470" y1="187" x2="470" y2="201" stroke="#F6BE5C" stroke-width="1.5"/>
  <text x="315" y="212" fill="#F6BE5C" font-size="12" font-family="monospace" font-weight="700">L = 2,5 m</text>
  <text x="255" y="116" fill="#E8E2D5" font-size="11" font-family="monospace">Gç=77 GPa | Ga=27 GPa</text>
  <text x="22" y="206" fill="#5FE09E" font-size="11" font-family="monospace">Paralel → φç = φa ve Tç + Ta = T</text>
</svg>`,
      anla: [
        ["\"İç içe kompozit şaft, A'dan tek tork\"", "İki malzeme birbirine yapışık paralel çalışır: uçtaki dönme açıları eşittir (φ<sub>ç</sub> = φ<sub>a</sub> = φ<sub>A</sub>)."],
        ["\"Çelik çekirdek 54 mm, Al ceket 72 mm\"", "Alüminyum ceket içi boş halka kesittir! İç çapı 54 mm, dış çapı 72 mm alınır."],
        ["\"T = 4 kN·m\"", "Denge denklemi: T<sub>ç</sub> + T<sub>a</sub> = 4 000 N·m = 4 × 10<sup>6</sup> N·mm. Her malzeme kendi burulma rijitliği (G·J) oranında tork taşır."]
      ],
      tetikleyici: "İki malzeme iç içe dönüyorsa (hiperstatik paralel burulma): Torklar G·J rijitlikleriyle orantılı paylaşılır; T<sub>ç</sub>/T<sub>a</sub> = (G<sub>ç</sub>J<sub>ç</sub>)/(G<sub>a</sub>J<sub>a</sub>).",
      adimlar: [
        {
          soru: "1. Çelik ve alüminyumun polar atalet momentleri (J<sub>ç</sub>, J<sub>a</sub>) nelerdir?",
          cevap: "<code>J<sub>ç</sub> = π · 54⁴ / 32 = 834 786 mm⁴</code><br><code>J<sub>a</sub> = π · (72⁴ − 54⁴) / 32 = 1 803 549 mm⁴</code>"
        },
        {
          soru: "2. Burulma rijitlikleri (G·J) ve tork paylaşımı nasıl bulunur?",
          cevap: "<code>G<sub>ç</sub>·J<sub>ç</sub> = 77 000 × 834 786 = 6,42785 × 10<sup>10</sup> N·mm²</code><br><code>G<sub>a</sub>·J<sub>a</sub> = 27 000 × 1 803 549 = 4,86958 × 10<sup>10</sup> N·mm²</code><br><code>Toplam (G<sub>ç</sub>J<sub>ç</sub> + G<sub>a</sub>J<sub>a</sub>) = 1,12974 × 10<sup>11</sup> N·mm²</code><br><code>T<sub>ç</sub> = 4 × (6,42785 / 11,2974) = 2,276 kN·m</code> (%56,9)<br><code>T<sub>a</sub> = 4 − 2,276 = 1,724 kN·m</code> (%43,1)"
        },
        {
          soru: "3. (a) Çelik ve (b) Alüminyumdaki maksimum kayma gerilmeleri kaç MPa'dır?",
          cevap: "(a) Çelikte r<sub>ç</sub> = 54/2 = 27 mm:<br><code>τ<sub>ç,max</sub> = (2,2759 × 10<sup>6</sup> × 27) / 834 786 = 73,61 MPa</code><br>(b) Alüminyumda dış yarıçap r<sub>a</sub> = 72/2 = 36 mm:<br><code>τ<sub>a,max</sub> = (1,7241 × 10<sup>6</sup> × 36) / 1 803 549 = 34,41 MPa</code>"
        },
        {
          soru: "4. (c) A noktasındaki burulma açısı φ<sub>A</sub> kaç rad ve kaç derecedir?",
          cevap: "<code>φ<sub>A</sub> = T · L / (G<sub>ç</sub>J<sub>ç</sub> + G<sub>a</sub>J<sub>a</sub>) = (4 × 10<sup>6</sup> × 2500) / (1,12974 × 10<sup>11</sup>) = 0,08852 rad</code><br>Dereceye çevir: <code>φ<sub>A</sub> = 0,08852 × (180 / π) = 5,07°</code>"
        }
      ],
      sonuc: "(a) τ<sub>ç,max</sub> = 73,61 MPa &nbsp;|&nbsp; (b) τ<sub>a,max</sub> = 34,41 MPa &nbsp;|&nbsp; (c) φ<sub>A</sub> = 0,08852 rad (5,07°)",
      kagit: `1) Polar atalet momentleri:
   Jç = π × 54⁴ / 32 = 834 786 mm⁴
   Ja = π × (72⁴ - 54⁴) / 32 = 1 803 549 mm⁴

2) Rijitlikler ve tork dağılımı (φç = φa, Tç + Ta = 4 kN·m):
   Gç·Jç = 77 000 × 834 786   = 6,42785×10¹⁰ N·mm²
   Ga·Ja = 27 000 × 1 803 549 = 4,86958×10¹⁰ N·mm²
   Σ(G·J) = 1,12974×10¹¹ N·mm²
   Tç = 4 × (6,42785 / 11,2974) = 2,276 kN·m (%56,9)
   Ta = 4 - 2,276 = 1,724 kN·m (%43,1)

3) Gerilmeler ve burulma açısı (L = 2500 mm):
   (a) τç,max = (2,2759×10⁶ × 27) / 834 786   = 73,61 MPa
   (b) τa,max = (1,7241×10⁶ × 36) / 1 803 549 = 34,41 MPa
   (c) φA = (4×10⁶ × 2500) / (1,12974×10¹¹) = 0,08852 rad = 5,07°`,
      tuzak: "<strong>Tahta Notu:</strong> Tahta fotoğrafında L = 2.5 m yazısının noktası silik çıktığı için \"25 m\" gibi görünebilir; Beer & Johnston orijinal sorusunda ve Ø72 mm şaftın fiziksel ölçeğinde boy <strong>L = 2,5 m</strong>'dir (25 m alınırsa φ<sub>A</sub> 10 katı yani 50,7° çıkar). Ayrıca τ<sub>a</sub> hesabında 36 mm (dış yarıçap), τ<sub>ç</sub> hesabında 27 mm (çekirdek yarıçapı) kullanılır!"
    },

    F4: {
      id: "F4",
      kod: "F4",
      grup: "son-ders",
      kaynak: "Son Ders · Problem 9",
      baslik: "3 Şaftlı 4 Dişli Sistemde Maksimum Güç İletimi",
      etiketler: ["Dişli Çark", "Güç İletimi", "Kritik Şaft"],
      konuId: "k6",
      alistirmaId: "disli-guc",
      soru: "Üç şaft ve dört dişli çark, A'daki motordan F'deki işletme tezgahına güç iletmektedir. Şaft çapları d<sub>AB</sub> = 16 mm, d<sub>CD</sub> = 20 mm, d<sub>EF</sub> = 28 mm; dişli yarıçapları r<sub>B</sub> = 60 mm, r<sub>C</sub> = 150 mm, r<sub>D</sub> = 60 mm, r<sub>E</sub> = 150 mm'dir. Motor frekansı f = 24 Hz ve her şaft için emniyet kayma gerilmesi τ<sub>em</sub> = 75 MPa olduğuna göre sisteme iletilebilecek maksimum gücü belirleyiniz.",
      svg: `<svg viewBox="0 0 560 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Üç şaftlı dört dişli güç iletim sistemi">
  <defs>
    <marker id="m-f4-r" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="#FF5C52"/></marker>
  </defs>
  <rect x="0" y="0" width="560" height="230" rx="10" fill="#121519"/>
  <rect x="34" y="42" width="54" height="34" rx="5" fill="#222831" stroke="#6BC1F5" stroke-width="1.8"/>
  <text x="41" y="63" fill="#6BC1F5" font-size="11" font-family="monospace" font-weight="700">Motor A</text>
  <line x1="88" y1="59" x2="220" y2="59" stroke="#E8E2D5" stroke-width="4"/>
  <rect x="215" y="44" width="10" height="30" rx="2" fill="#FF5C52"/>
  <text x="135" y="49" fill="#E8E2D5" font-size="11" font-family="monospace">AB: Ø16</text>
  <text x="200" y="34" fill="#FF5C52" font-size="11" font-family="monospace">B (r=60)</text>
  <rect x="215" y="74" width="10" height="68" rx="2" fill="#6BC1F5"/>
  <line x1="150" y1="108" x2="355" y2="108" stroke="#E8E2D5" stroke-width="5.5"/>
  <rect x="348" y="93" width="10" height="30" rx="2" fill="#FF5C52"/>
  <text x="242" y="98" fill="#6BC1F5" font-size="11" font-family="monospace">CD: Ø20 (C r=150)</text>
  <text x="330" y="84" fill="#FF5C52" font-size="11" font-family="monospace">D (r=60)</text>
  <rect x="348" y="123" width="10" height="68" rx="2" fill="#5FE09E"/>
  <line x1="348" y1="157" x2="485" y2="157" stroke="#E8E2D5" stroke-width="7.5"/>
  <rect x="485" y="139" width="52" height="36" rx="5" fill="#222831" stroke="#5FE09E" stroke-width="1.8"/>
  <text x="493" y="161" fill="#5FE09E" font-size="11" font-family="monospace" font-weight="700">Yük F</text>
  <text x="366" y="147" fill="#5FE09E" font-size="11" font-family="monospace">EF: Ø28 (E r=150)</text>
  <text x="25" y="162" fill="#F6BE5C" font-size="11" font-family="monospace">f = 24 Hz (ω = 2πf)</text>
  <text x="25" y="180" fill="#F6BE5C" font-size="11" font-family="monospace">τem = 75 MPa (tüm şaftlar)</text>
  <text x="25" y="206" fill="#FF5C52" font-size="12" font-family="monospace" font-weight="700">Dişli oranı: 150/60 = 2,5 kat tork büyütme per kademe</text>
</svg>`,
      anla: [
        ["\"f = 24 Hz\"", "Devir frekansı: ω<sub>A</sub> = 2π·f = 2π·24 = 150,80 rad/s. Güç P = T<sub>AB</sub> · ω<sub>A</sub>'dır."],
        ["\"r<sub>B</sub> = 60, r<sub>C</sub> = 150\"", "Küçük dişliden büyük dişliye geçerken hız düşer, tork büyür: T<sub>CD</sub> = (150/60)·T<sub>AB</sub> = 2,5·T<sub>AB</sub>."],
        ["\"Her şaft için τ<sub>em</sub> = 75 MPa\"", "Üç şaftın da kendi izin verilen torku vardır; motor şaftı AB'ye indirgendiğinde EN KÜÇÜK sınırı veren şaft sistemi belirler."]
      ],
      tetikleyici: "Çok kademeli dişli-şaft sorusunda önce her şaftın izin verilen torkunu (τ·πd³/16) bul, dişli oranlarıyla hepsini motor şaftına çevir ve en küçük T<sub>AB</sub> değerini P = T<sub>AB</sub>·(2πf) içine koy.",
      adimlar: [
        {
          soru: "1. Her şaftın kendi maksimum izin verilen torku T<sub>izin</sub> = τ<sub>em</sub>·πd³/16 nedir?",
          cevap: "<code>T<sub>AB,izin</sub> = 75 · π · 16³ / 16 = 60 318,6 N·mm = 60,32 N·m</code><br><code>T<sub>CD,izin</sub> = 75 · π · 20³ / 16 = 117 809,7 N·mm = 117,81 N·m</code><br><code>T<sub>EF,izin</sub> = 75 · π · 28³ / 16 = 323 269,9 N·mm = 323,27 N·m</code>"
        },
        {
          soru: "2. Dişli oranları ile şaft torkları T<sub>AB</sub> cinsinden nasıl yazılır?",
          cevap: "Temas noktasında teğetsel kuvvet aynıdır (F = T/r):<br><code>T<sub>CD</sub> = (r<sub>C</sub> / r<sub>B</sub>) · T<sub>AB</sub> = (150 / 60) · T<sub>AB</sub> = 2,5 · T<sub>AB</sub></code><br><code>T<sub>EF</sub> = (r<sub>E</sub> / r<sub>D</sub>) · T<sub>CD</sub> = (150 / 60) · (2,5 · T<sub>AB</sub>) = 6,25 · T<sub>AB</sub></code>"
        },
        {
          soru: "3. Hangi şaft belirleyicidir (T<sub>AB,max</sub> kaçtır)?",
          cevap: "AB'ye göre sınırlar:<br>• AB sınırı: <code>T<sub>AB</sub> ≤ 60,32 N·m</code><br>• CD sınırı: <code>T<sub>AB</sub> ≤ 117,81 / 2,5 = 47,124 N·m</code> ← <strong>EN KÜÇÜK (BELİRLEYİCİ!)</strong><br>• EF sınırı: <code>T<sub>AB</sub> ≤ 323,27 / 6,25 = 51,723 N·m</code>"
        },
        {
          soru: "4. İletilebilecek maksimum güç P<sub>max</sub> kaç kW'tır?",
          cevap: "<code>ω<sub>A</sub> = 2π · f = 2π · 24 = 150,796 rad/s</code><br><code>P<sub>max</sub> = T<sub>AB,max</sub> · ω<sub>A</sub> = 47,124 × 150,796 = 7106 W = 7,11 kW</code>"
        }
      ],
      sonuc: "P<sub>max</sub> = 7,11 kW (Belirleyici şaft: CD, T<sub>AB,max</sub> = 47,12 N·m)",
      kagit: `1) İzin verilen şaft torkları (Tizin = τem · πd³ / 16, τem = 75 MPa):
   TAB,izin = 75 × π × 16³ / 16 = 60,32 N·m
   TCD,izin = 75 × π × 20³ / 16 = 117,81 N·m
   TEF,izin = 75 × π × 28³ / 16 = 323,27 N·m

2) Dişli oranları (B→C ve D→E):
   TCD = (150/60) TAB = 2,5 TAB
   TEF = (150/60) TCD = 6,25 TAB

3) Motor şaftı AB'ye indirgenmiş sınırlar:
   AB'den: TAB ≤ 60,32 N·m
   CD'den: TAB ≤ 117,81 / 2,5  = 47,124 N·m  (BELİRLEYİCİ!)
   EF'den: TAB ≤ 323,27 / 6,25 = 51,723 N·m

4) Maksimum güç:
   ωA = 2π × 24 = 150,796 rad/s
   Pmax = 47,124 × 150,796 = 7106 W = 7,11 kW`,
      tuzak: "İkinci şafttaki P = T<sub>CD</sub>·ω<sub>C</sub> hesabında ω olarak motor frekansı f = 24 Hz'i kullanmak büyük hata olur (CD şaftı 2,5 kat yavaş döner: 9,6 Hz). Tüm torkları tek şafta indirgeyip onun kendi açısal hızıyla çarpmak hatasız yöntemdir."
    },

    F5: {
      id: "F5",
      kod: "F5",
      grup: "son-ders",
      kaynak: "Son Ders · Problem 6",
      baslik: "Kiriş V–M Diyagramları ve W200×22.5 Eğilme Gerilmesi",
      etiketler: ["V-M Diyagramı", "Tekil Moment", "W Profil"],
      konuId: "k7",
      alistirmaId: "kiris-vm",
      soru: "A (hareketli) ve B (sabit) mesnetli 6 m uzunluğundaki kirişin AC (0–2 m) bölgesinde 9 kN/m düzgün yayılı yük, D noktasında (x = 4 m) saat yönünün tersi (CCW) 30 kN·m tekil moment vardır. Kirişin kesme kuvveti (V) ve eğilme momenti (M) diyagramlarını çiziniz ve W200×22.5 I-profili için eğilmeden kaynaklanan maksimum normal gerilmeyi belirleyiniz.",
      svg: `<svg viewBox="0 0 560 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Yayılı yük ve tekil moment etkisindeki kiriş V-M özeti">
  <defs>
    <marker id="m-f5-r" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#FF5C52"/></marker>
    <marker id="m-f5-b" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#6BC1F5"/></marker>
    <marker id="m-f5-g" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#5FE09E"/></marker>
  </defs>
  <rect x="0" y="0" width="560" height="230" rx="10" fill="#121519"/>
  <line x1="70" y1="68" x2="460" y2="68" stroke="#E8E2D5" stroke-width="5"/>
  <rect x="70" y="34" width="130" height="14" fill="rgba(107,193,245,0.2)" stroke="#6BC1F5" stroke-width="1.2"/>
  <line x1="85" y1="48" x2="85" y2="64" stroke="#6BC1F5" stroke-width="1.6" marker-end="url(#m-f5-b)"/>
  <line x1="118" y1="48" x2="118" y2="64" stroke="#6BC1F5" stroke-width="1.6" marker-end="url(#m-f5-b)"/>
  <line x1="152" y1="48" x2="152" y2="64" stroke="#6BC1F5" stroke-width="1.6" marker-end="url(#m-f5-b)"/>
  <line x1="185" y1="48" x2="185" y2="64" stroke="#6BC1F5" stroke-width="1.6" marker-end="url(#m-f5-b)"/>
  <text x="102" y="27" fill="#6BC1F5" font-size="12" font-family="monospace" font-weight="700">w = 9 kN/m (0–2 m)</text>
  <path d="M 332,84 A 18,18 0 1,0 332,50" fill="none" stroke="#FF5C52" stroke-width="2.2" marker-end="url(#m-f5-r)"/>
  <text x="358" y="42" fill="#FF5C52" font-size="12" font-family="monospace" font-weight="700">30 kN·m (CCW, x=4 m)</text>
  <polygon points="70,71 62,86 78,86" fill="none" stroke="#5FE09E" stroke-width="1.8"/>
  <circle cx="70" cy="90" r="3" fill="none" stroke="#5FE09E" stroke-width="1.5"/>
  <polygon points="460,71 452,86 468,86" fill="none" stroke="#5FE09E" stroke-width="1.8"/>
  <text x="58" y="106" fill="#5FE09E" font-size="11" font-family="monospace">RA=+20kN</text>
  <text x="424" y="106" fill="#FF5C52" font-size="11" font-family="monospace">RB=-2kN↓</text>
  <text x="195" y="88" fill="#E8E2D5" font-size="11" font-family="monospace">C (2m)</text>
  <text x="342" y="88" fill="#E8E2D5" font-size="11" font-family="monospace">D (4m)</text>
  <line x1="70" y1="150" x2="460" y2="150" stroke="#E8E2D5" stroke-width="1" opacity="0.45"/>
  <polygon points="70,150 70,122 200,146 460,146 460,150" fill="rgba(107,193,245,0.22)" stroke="#6BC1F5" stroke-width="1.8"/>
  <text x="20" y="140" fill="#6BC1F5" font-size="11" font-family="monospace" font-weight="700">V(kN)</text>
  <text x="74" y="119" fill="#6BC1F5" font-size="10" font-family="monospace">+20</text>
  <text x="202" y="141" fill="#6BC1F5" font-size="10" font-family="monospace">+2</text>
  <line x1="70" y1="198" x2="460" y2="198" stroke="#E8E2D5" stroke-width="1" opacity="0.45"/>
  <path d="M 70,198 Q 135,172 200,174 L 330,170 L 330,206 L 460,198" fill="rgba(246,190,92,0.20)" stroke="#F6BE5C" stroke-width="2"/>
  <text x="18" y="198" fill="#F6BE5C" font-size="11" font-family="monospace" font-weight="700">M(kN·m)</text>
  <text x="190" y="168" fill="#F6BE5C" font-size="10" font-family="monospace">+22</text>
  <text x="308" y="164" fill="#FF5C52" font-size="10" font-family="monospace" font-weight="700">+26 (max)</text>
  <text x="336" y="216" fill="#F6BE5C" font-size="10" font-family="monospace">-4</text>
</svg>`,
      anla: [
        ["\"0–2 m arası 9 kN/m yayılı yük\"", "Toplam yayılı yük 9 × 2 = 18 kN olup x = 1 m (orta nokta) konumundan aşağı etkir."],
        ["\"D'de (x = 4 m) CCW 30 kN·m tekil moment\"", "Tekil moment V(x) kesme diyagramını DEĞİŞTİRMEZ; ancak M(x) diyagramında CCW yön <strong>AŞAĞI (−30 kN·m)</strong> sıçrama yaptırır!"],
        ["\"W200×22.5 I-profili\"", "Beer & Johnston Ek C tablosundan: I<sub>x</sub> = 20,0 × 10<sup>6</sup> mm⁴, d = 206 mm, kesit modülü S<sub>x</sub> = 194 × 10³ mm³."]
      ],
      tetikleyici: "Kirişte tekil moment görünce refleksin şu olsun: soldan sağa giderken saat yönü tersi (CCW) moment M diyagramını aşağı, saat yönü (CW) moment yukarı zıplatır; ve diyagram x = L sonunda sıfıra kapanmalıdır!",
      adimlar: [
        {
          soru: "1. Mesnet tepkileri R<sub>A</sub> ve R<sub>B</sub> nelerdir?",
          cevap: "A noktasına göre moment (CCW +):<br><code>ΣM<sub>A</sub> = 0 → −18·(1) + 30 + R<sub>B</sub>·(6) = 0 → R<sub>B</sub> = −12 / 6 = −2 kN</code> (2 kN <strong>AŞAĞI</strong>!)<br><code>ΣF<sub>y</sub> = 0 → R<sub>A</sub> − 18 − 2 = 0 → R<sub>A</sub> = +20 kN</code> (yukarı)"
        },
        {
          soru: "2. Kesme kuvveti diyagramı V(x) nasıl değişir?",
          cevap: "• <code>0 ≤ x ≤ 2 m: V(x) = 20 − 9x</code> → x = 0'da <strong>+20 kN</strong>, x = 2 m'de <strong>+2 kN</strong>.<br>• <code>2 &lt; x &lt; 6 m: V(x) = +2 kN</code> sabit (tekil moment V'yi etkilemez).<br>• <code>x = 6 m</code>'de R<sub>B</sub> = −2 kN ile sıfıra kapanır."
        },
        {
          soru: "3. Eğilme momenti diyagramı M(x) (alan yöntemi) nasıl çizilir?",
          cevap: "• <code>M(0) = 0</code><br>• <code>M(2) = Yamuk alanı = [(20 + 2)/2] × 2 = +22 kN·m</code> (eğri parabol)<br>• <code>M(4⁻) = 22 + (+2 × 2) = +26 kN·m</code> (doğrusal artış)<br>• D'de CCW 30 kN·m tekil moment → <strong>aşağı zıplar</strong>: <code>M(4⁺) = 26 − 30 = −4 kN·m</code><br>• <code>M(6) = −4 + (+2 × 2) = 0</code> (tam kapanır!)<br>Kritik değer: <code>|M|<sub>max</sub> = 26 kN·m</code> (x = 4⁻ noktasında)."
        },
        {
          soru: "4. W200×22.5 profili için maksimum eğilme gerilmesi σ<sub>max</sub> kaç MPa'dır?",
          cevap: "Tablodan <code>S<sub>x</sub> = 194 × 10³ mm³</code> (veya <code>I<sub>x</sub> / c = 20,0×10⁶ / 103 = 194,2×10³ mm³</code>):<br><code>σ<sub>max</sub> = |M|<sub>max</sub> / S<sub>x</sub> = (26 × 10<sup>6</sup> N·mm) / (194 × 10³ mm³) = 134,0 MPa</code>"
        }
      ],
      sonuc: "|M|<sub>max</sub> = 26 kN·m (x = 4⁻ m) &nbsp;|&nbsp; σ<sub>max</sub> = 134,0 MPa",
      kagit: `1) Mesnet tepkileri (Yayılı yük = 9×2 = 18 kN @ x = 1 m):
   ΣMA = 0 (CCW+): -18(1) + 30 + RB(6) = 0  →  RB = -2 kN (2 kN aşağı)
   ΣFy = 0: RA - 18 - 2 = 0  →  RA = +20 kN (yukarı)

2) Kesme V(x):
   0 ≤ x ≤ 2 m : V(x) = 20 - 9x  (V(0) = +20 kN, V(2) = +2 kN)
   2 < x < 6 m : V(x) = +2 kN    (x = 6 m'de -2 kN ile kapanır)

3) Moment M(x) (V alanı ile):
   M(0)  = 0
   M(2)  = (20 + 2)/2 × 2 = +22 kN·m
   M(4⁻) = 22 + 2×2 = +26 kN·m  ← |M|max = 26 kN·m
   M(4⁺) = 26 - 30 = -4 kN·m   (CCW tekil moment aşağı zıplatır)
   M(6)  = -4 + 2×2 = 0 (kapanış kontrolü OK)

4) Maksimum normal gerilme (W200×22.5 → Sx = 194×10³ mm³):
   σmax = |M|max / Sx = (26×10⁶ N·mm) / (194×10³ mm³) = 134,0 MPa`,
      tuzak: "CCW tekil momenti yukarı sıçrama (+30) almak en klasik hatadır! Eğer +30 alsaydın M(4⁺) = +56 olur ve M(6) = +60 çıkıp sıfıra kapanmazdı. Sağ uçta M(6) = 0 kapanış kontrolünü mutlaka yap."
    },

    F6: {
      id: "F6",
      kod: "F6",
      grup: "son-ders",
      kaynak: "Son Ders · Problem 5",
      baslik: "4 Kuvvetli Dairesel Direkte Eksantrik Basma",
      etiketler: ["Birleşik Yükleme", "Eksantrik Basma", "Dairesel Kesit"],
      konuId: "k10",
      alistirmaId: "eksantrik-basma",
      soru: "Gösterilen dört kuvvet (her biri P = 100 kN), a = 40 mm yarıçaplı içi dolu dairesel bir direkle tutulan rijit plakaya çevre üzerindeki A(+x), B(−z), C(−x) ve D(+z) noktalarından aşağı doğru uygulanmaktadır. (a) D'deki kuvvet kaldırıldığında, (b) hem C hem de D'deki kuvvetler kaldırıldığında direkteki maksimum normal gerilmeyi belirleyiniz.",
      svg: `<svg viewBox="0 0 560 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dört kuvvetli dairesel direkte eksantrik basma">
  <defs>
    <marker id="m-f6-r" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#FF5C52"/></marker>
    <marker id="m-f6-g" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#5FE09E"/></marker>
  </defs>
  <rect x="0" y="0" width="560" height="230" rx="10" fill="#121519"/>
  <circle cx="155" cy="115" r="66" fill="rgba(107,193,245,0.12)" stroke="#E8E2D5" stroke-width="2"/>
  <line x1="70" y1="115" x2="245" y2="115" stroke="#E8E2D5" stroke-width="1" stroke-dasharray="4 4" opacity="0.6"/>
  <line x1="155" y1="32" x2="155" y2="198" stroke="#E8E2D5" stroke-width="1" stroke-dasharray="4 4" opacity="0.6"/>
  <text x="248" y="119" fill="#E8E2D5" font-size="11" font-family="monospace">+x</text>
  <text x="159" y="34" fill="#E8E2D5" font-size="11" font-family="monospace">+z</text>
  <circle cx="221" cy="115" r="5" fill="#5FE09E"/>
  <text x="228" y="106" fill="#5FE09E" font-size="12" font-family="monospace" font-weight="700">A (P)</text>
  <circle cx="155" cy="181" r="5" fill="#5FE09E"/>
  <text x="163" y="195" fill="#5FE09E" font-size="12" font-family="monospace" font-weight="700">B (P, -z)</text>
  <circle cx="89" cy="115" r="5" fill="#F6BE5C"/>
  <text x="36" y="106" fill="#F6BE5C" font-size="12" font-family="monospace" font-weight="700">C (P)</text>
  <circle cx="155" cy="49" r="5" fill="#FF5C52"/>
  <text x="163" y="47" fill="#FF5C52" font-size="12" font-family="monospace" font-weight="700">D (P, +z)</text>
  <text x="108" y="140" fill="#6BC1F5" font-size="11" font-family="monospace">a = 40 mm</text>
  <rect x="295" y="32" width="242" height="168" rx="8" fill="#181C22" stroke="#2D3542" stroke-width="1.5"/>
  <text x="312" y="58" fill="#6BC1F5" font-size="12" font-family="monospace" font-weight="700">Durum (a): D kaldırılır</text>
  <text x="312" y="76" fill="#E8E2D5" font-size="11" font-family="monospace">• Kalan: A, B, C → F = 3P</text>
  <text x="312" y="93" fill="#E8E2D5" font-size="11" font-family="monospace">• A &amp; C dengeler; B → M = P·a</text>
  <text x="312" y="111" fill="#5FE09E" font-size="11" font-family="monospace" font-weight="700">→ σmax = -7P/(πa²) = -139,3 MPa</text>
  <line x1="312" y1="124" x2="520" y2="124" stroke="#2D3542" stroke-width="1"/>
  <text x="312" y="145" fill="#FF5C52" font-size="12" font-family="monospace" font-weight="700">Durum (b): C ve D kaldırılır</text>
  <text x="312" y="163" fill="#E8E2D5" font-size="11" font-family="monospace">• Kalan: A(+x), B(-z) → F = 2P</text>
  <text x="312" y="180" fill="#E8E2D5" font-size="11" font-family="monospace">• Bileşke M = √2·P·a</text>
  <text x="312" y="195" fill="#F6BE5C" font-size="11" font-family="monospace" font-weight="700">→ σmax = -152,3 MPa</text>
</svg>`,
      anla: [
        ["\"4 kuvvet simetrik, eksenel basma\"", "Dört kuvvetin tamamı varken momentler birbirini götürür, sadece F = 4P basma vardır."],
        ["\"D(+z) kaldırılınca\"", "Kuvvetlerin merkezi kayar! C(−x) ve A(+x) hâlâ dengededir ama B(−z)'deki P merkeze taşındığında M<sub>x</sub> = P·a eğilme momenti üretir."],
        ["\"Dairesel kesit: a = 40 mm\"", "A = πa², I = πa⁴/4, W = I/a = πa³/4. Dairesel kesit her yönde simetrik olduğu için eğik eksende bile tek bileşke M = √(M<sub>x</sub>² + M<sub>z</sub>²) yeterlidir!"]
      ],
      tetikleyici: "Dairesel bir kolona çevreden düşey yükler etkiyor ve birkaçı siliniyorsa: kalan kuvvetleri ağırlık merkezine taşı (F = ΣP ve bileşke moment M = √(M<sub>x</sub>² + M<sub>z</sub>²)), ardından σ<sub>max</sub> = −F/A − M/W süperpozisyonunu kur.",
      adimlar: [
        {
          soru: "1. Dolu dairesel kesitin alan ve mukavemet ifadeleri nelerdir?",
          cevap: "<code>A = πa²</code>, &nbsp;<code>I = πa⁴ / 4</code>, &nbsp;<code>W = I / a = πa³ / 4</code><br>Sayısal değer: <code>P / a² = 100 000 N / 40² mm² = 62,5 MPa</code>"
        },
        {
          soru: "2. (a) Yalnız D(+z) kaldırılınca gerilme dağılımı ve σ<sub>max</sub> nedir?",
          cevap: "Kalan kuvvetler A, B, C → toplam basma <code>F = 3P</code>. A ve C zıt yönlü olduklarından z ekseni etrafında moment sıfırdır; yalnız B(−z)'deki P kuvveti <code>M = P·a</code> momenti oluşturur.<br>En büyük basma B tarafında (z = −a) oluşur:<br><code>σ<sub>max</sub> = −3P/(πa²) − (P·a)/(πa³/4) = −3P/(πa²) − 4P/(πa²) = −7P/(πa²)</code><br><code>σ<sub>max</sub> = −(7 / π) × 62,5 = −139,3 MPa</code>"
        },
        {
          soru: "3. (b) Hem C(−x) hem D(+z) kaldırılınca bileşke moment M kaç olur?",
          cevap: "Kalan kuvvetler A(+x) ve B(−z) → toplam basma <code>F = 2P</code>.<br>A kuvveti <code>M<sub>z</sub> = P·a</code>, B kuvveti <code>M<sub>x</sub> = P·a</code> momenti yaratır (birbirine dik!).<br>Dairesel kesit yön bağımsız olduğundan bileşke moment:<br><code>M = √(M<sub>x</sub>² + M<sub>z</sub>²) = √2 · P · a</code>"
        },
        {
          soru: "4. (b) Durumu için maksimum normal gerilme σ<sub>max</sub> kaç MPa'dır?",
          cevap: "<code>σ<sub>max</sub> = −2P/(πa²) − (√2·P·a)/(πa³/4) = −[(2 + 4√2) / π] · (P / a²)</code><br><code>(2 + 4√2) / π = 7,6569 / 3,14159 = 2,4373</code><br><code>σ<sub>max</sub> = −2,4373 × 62,5 = −152,3 MPa</code>"
        }
      ],
      sonuc: "(a) σ<sub>max</sub> = −139,3 MPa &nbsp;|&nbsp; (b) σ<sub>max</sub> = −152,3 MPa",
      kagit: `Kesit (r = a = 40 mm): A = πa², W = I/a = πa³/4, P/a² = 100 000 / 1600 = 62,5 MPa

(a) D(+z) kaldırılınca: F = 3P, A ve C dengeler, B(-z) → M = P·a
    σmax = -3P/(πa²) - (P·a)/(πa³/4) = -7P/(πa²)
    σmax = -7 × 62,5 / π = -139,3 MPa

(b) C(-x) ve D(+z) kaldırılınca: F = 2P, Mx = P·a, Mz = P·a
    Bileşke moment (daire simetrisi): M = √(Mx² + Mz²) = √2·P·a
    σmax = -2P/(πa²) - (√2·P·a)/(πa³/4) = -(2 + 4√2)/π · (P/a²)
    σmax = -2,4373 × 62,5 = -152,3 MPa`,
      tuzak: "İki dik moment varken M = M<sub>x</sub> + M<sub>z</sub> = 2·P·a diye doğrudan toplamak büyük hatadır! Dikdörtgen kesitte köşe için |M<sub>x</sub>|/W<sub>x</sub> + |M<sub>z</sub>|/W<sub>z</sub> toplanır ama <strong>dairesel kesitte</strong> en uzak nokta bileşke moment düzlemindedir; bu yüzden vektörel bileşke <strong>√2·P·a</strong> alınır."
    },

    GA1: {
      id: "GA1",
      kod: "GA1",
      grup: "hafta-5-6",
      kaynak: "Hafta 5–6 PDF · Örnek 1 (s.13–15)",
      baslik: "Tek Eksenli Gerilme Altında Eğik Düzlem (60°)",
      etiketler: ["Tek Eksenli", "Eğik Düzlem", "Mohr Çemberi"],
      konuId: "k1",
      alistirmaId: "mohr-asal",
      soru: "Tek eksenli σ<sub>x</sub> = 100 MPa (σ<sub>y</sub> = 0, τ<sub>xy</sub> = 0) çekme gerilmesine maruz elemanda, yatay eksenle 60° açı yapan taralı C düzlemi üzerindeki normal (σ<sub>c</sub>) ve kayma (τ<sub>c</sub>) gerilmeleri ile asal gerilmeleri belirleyiniz.",
      svg: `<svg viewBox="0 0 560 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Tek eksenli gerilme elemanı ve Mohr çemberi">
  <defs>
    <marker id="m-ga1-r" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#FF5C52"/></marker>
    <marker id="m-ga1-g" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#5FE09E"/></marker>
  </defs>
  <rect x="0" y="0" width="560" height="230" rx="10" fill="#121519"/>
  <rect x="85" y="65" width="90" height="90" fill="rgba(107,193,245,0.10)" stroke="#E8E2D5" stroke-width="2"/>
  <line x1="104" y1="155" x2="156" y2="65" stroke="#F6BE5C" stroke-width="2.4"/>
  <path d="M 124,155 A 20,20 0 0,0 114,138" fill="none" stroke="#F6BE5C" stroke-width="1.5"/>
  <text x="124" y="147" fill="#F6BE5C" font-size="11" font-family="monospace">60°</text>
  <line x1="175" y1="110" x2="225" y2="110" stroke="#FF5C52" stroke-width="2.2" marker-end="url(#m-ga1-r)"/>
  <line x1="85" y1="110" x2="35" y2="110" stroke="#FF5C52" stroke-width="2.2" marker-end="url(#m-ga1-r)"/>
  <text x="182" y="96" fill="#FF5C52" font-size="12" font-family="monospace" font-weight="700">σx=100</text>
  <text x="136" y="84" fill="#F6BE5C" font-size="11" font-family="monospace" font-weight="700">C</text>
  <text x="58" y="185" fill="#6BC1F5" font-size="11" font-family="monospace">Normal açısı θ = 30° → Mohr 2θ = 60°</text>
  <line x1="305" y1="120" x2="515" y2="120" stroke="#E8E2D5" stroke-width="1.2" opacity="0.6"/>
  <line x1="335" y1="30" x2="335" y2="205" stroke="#E8E2D5" stroke-width="1.2" opacity="0.6"/>
  <circle cx="405" cy="120" r="70" fill="none" stroke="#6BC1F5" stroke-width="2"/>
  <circle cx="405" cy="120" r="3" fill="#E8E2D5"/>
  <circle cx="475" cy="120" r="4" fill="#FF5C52"/>
  <circle cx="335" cy="120" r="4" fill="#FF5C52"/>
  <line x1="405" y1="120" x2="440" y2="59" stroke="#F6BE5C" stroke-width="2"/>
  <circle cx="440" cy="59" r="4.5" fill="#5FE09E"/>
  <text x="448" y="55" fill="#5FE09E" font-size="11" font-family="monospace" font-weight="700">C(75; 43,3)</text>
  <text x="480" y="135" fill="#FF5C52" font-size="11" font-family="monospace">100</text>
  <text x="394" y="135" fill="#E8E2D5" font-size="11" font-family="monospace">M=50</text>
  <text x="424" y="110" fill="#F6BE5C" font-size="11" font-family="monospace">60°</text>
  <text x="502" y="115" fill="#E8E2D5" font-size="11" font-family="monospace">σ</text>
  <text x="342" y="38" fill="#E8E2D5" font-size="11" font-family="monospace">τ</text>
</svg>`,
      anla: [
        ["\"Tek eksenli σ<sub>x</sub> = 100 MPa\"", "Diğer eksende gerilme yok: σ<sub>y</sub> = 0, τ<sub>xy</sub> = 0. Mohr çemberi orijinden geçer (OM = R = 50 MPa)."],
        ["\"Yatayla 60° yapan C düzlemi\"", "Düzlemin kendisi yatayla 60° yapıyorsa düzlemin NORMALİ x ekseniyle θ = 90° − 60° = 30° yapar!"],
        ["\"Mohr çemberinde açı\"", "Gerçek düzlemdeki θ = 30° açısı Mohr çemberinde 2θ = 60° olarak çizilir."]
      ],
      tetikleyici: "Soruda düzlemin yatayla açısı (60°) verildiyse dikkat: formül ve Mohr'daki θ açısı normalin x ekseniyle yaptığı açıdır (90° − 60° = 30°).",
      adimlar: [
        {
          soru: "1. Mohr çemberinin merkezi (OM), yarıçapı (R) ve asal gerilmeler nelerdir?",
          cevap: "<code>OM = (σ<sub>x</sub> + σ<sub>y</sub>) / 2 = (100 + 0) / 2 = 50 MPa</code><br><code>R = (σ<sub>x</sub> − σ<sub>y</sub>) / 2 = 50 MPa</code><br><code>σ<sub>max</sub> = 100 MPa</code>, &nbsp;<code>σ<sub>min</sub> = 0 MPa</code>, &nbsp;<code>τ<sub>max</sub> = ±50 MPa</code>"
        },
        {
          soru: "2. C düzleminin normal açısı θ ve Mohr açısı 2θ nedir?",
          cevap: "Taralı düzlem yatayla 60° yaptığından, normali x ekseniyle <code>θ = 30°</code> açı yapar → Mohr'da <code>2θ = 60°</code>."
        },
        {
          soru: "3. C düzlemindeki σ<sub>c</sub> ve τ<sub>c</sub> değerleri kaç MPa'dır?",
          cevap: "<code>σ<sub>c</sub> = 50 + 50 · cos(60°) = 50 + 25 = 75,0 MPa</code><br><code>τ<sub>c</sub> = 50 · sin(60°) = 50 × 0,8660 = 43,3 MPa</code>"
        }
      ],
      sonuc: "σ<sub>max</sub> = 100 MPa, σ<sub>min</sub> = 0 &nbsp;|&nbsp; C düzlemi: σ<sub>c</sub> = 75,0 MPa, τ<sub>c</sub> = 43,3 MPa",
      kagit: `Verilenler: σx = 100 MPa, σy = 0, τxy = 0
1) Mohr Çemberi:
   OM = (100 + 0)/2 = 50 MPa,  R = 50 MPa
   σmax = 100 MPa,  σmin = 0 MPa,  τmax = ±50 MPa

2) C Düzlemi (yatayla 60° → normal x ile θ = 30° → Mohr 2θ = 60°):
   σc = 50 + 50·cos(60°) = 75,0 MPa
   τc = 50·sin(60°) = 43,3 MPa`,
      tuzak: "Doğrudan θ = 60° alıp 2θ = 120° yazmak en sık yapılan açı hatasıdır! Çizimden düzlemin normalini belirleyip x ekseniyle açısını ölç."
    },

    GA2: {
      id: "GA2",
      kod: "GA2",
      grup: "hafta-5-6",
      kaynak: "Hafta 5–6 PDF · Örnek 2 (s.39–41)",
      baslik: "İki Eksenli + Kayma Gerilmesi Mohr Analizi",
      etiketler: ["Mohr Çemberi", "Asal Açı", "Eğik Düzlem"],
      konuId: "k1",
      alistirmaId: "mohr-asal",
      soru: "Düzlem gerilme elemanında σ<sub>x</sub> = 80 MPa, σ<sub>y</sub> = 20 MPa ve τ<sub>xy</sub> = 40 MPa (sağ yüzde aşağı → elemanı saat yönünde çeviriyor) etkimektedir. (a) Asal gerilmeleri ve maksimum kayma gerilmesini, (b) asal düzlem açısı α'yı, (c) yatayla 60° açı yapan taralı C düzlemindeki σ<sub>c</sub> ve τ<sub>c</sub> gerilmelerini bulunuz.",
      svg: `<svg viewBox="0 0 560 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="İki eksenli gerilme ve kayma altında Mohr çemberi">
  <defs>
    <marker id="m-ga2-r" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#FF5C52"/></marker>
    <marker id="m-ga2-b" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#6BC1F5"/></marker>
  </defs>
  <rect x="0" y="0" width="560" height="230" rx="10" fill="#121519"/>
  <rect x="80" y="65" width="90" height="90" fill="rgba(107,193,245,0.10)" stroke="#E8E2D5" stroke-width="2"/>
  <line x1="98" y1="155" x2="152" y2="65" stroke="#F6BE5C" stroke-width="2.2"/>
  <line x1="170" y1="110" x2="215" y2="110" stroke="#FF5C52" stroke-width="2" marker-end="url(#m-ga2-r)"/>
  <line x1="80" y1="110" x2="35" y2="110" stroke="#FF5C52" stroke-width="2" marker-end="url(#m-ga2-r)"/>
  <line x1="125" y1="65" x2="125" y2="25" stroke="#6BC1F5" stroke-width="2" marker-end="url(#m-ga2-b)"/>
  <line x1="125" y1="155" x2="125" y2="195" stroke="#6BC1F5" stroke-width="2" marker-end="url(#m-ga2-b)"/>
  <line x1="176" y1="84" x2="176" y2="136" stroke="#5FE09E" stroke-width="2" marker-end="url(#m-ga2-r)"/>
  <text x="184" y="135" fill="#5FE09E" font-size="11" font-family="monospace">τ=40↓</text>
  <text x="184" y="102" fill="#FF5C52" font-size="11" font-family="monospace">σx=80</text>
  <text x="133" y="34" fill="#6BC1F5" font-size="11" font-family="monospace">σy=20</text>
  <text x="124" y="148" fill="#F6BE5C" font-size="11" font-family="monospace">60°</text>
  <line x1="295" y1="115" x2="515" y2="115" stroke="#E8E2D5" stroke-width="1.2" opacity="0.6"/>
  <line x1="330" y1="28" x2="330" y2="202" stroke="#E8E2D5" stroke-width="1.2" opacity="0.6"/>
  <circle cx="400" cy="115" r="70" fill="none" stroke="#6BC1F5" stroke-width="2"/>
  <circle cx="400" cy="115" r="3" fill="#E8E2D5"/>
  <circle cx="442" cy="171" r="4" fill="#FF5C52"/>
  <line x1="400" y1="115" x2="442" y2="171" stroke="#FF5C52" stroke-width="1.8"/>
  <circle cx="469" cy="107" r="4" fill="#5FE09E"/>
  <line x1="400" y1="115" x2="469" y2="107" stroke="#5FE09E" stroke-width="1.8"/>
  <text x="448" y="176" fill="#FF5C52" font-size="11" font-family="monospace">a(80, +40)</text>
  <text x="466" y="96" fill="#5FE09E" font-size="11" font-family="monospace">C(99,6; -6,0)</text>
  <text x="385" y="132" fill="#E8E2D5" font-size="11" font-family="monospace">M=50</text>
  <text x="475" y="130" fill="#F6BE5C" font-size="11" font-family="monospace">σmax=100</text>
  <text x="302" y="130" fill="#F6BE5C" font-size="11" font-family="monospace">0</text>
</svg>`,
      anla: [
        ["\"σ<sub>x</sub> = 80, σ<sub>y</sub> = 20, τ<sub>xy</sub> = 40 MPa\"", "Merkez OM = (80+20)/2 = 50 MPa. Dik üçgenin kenarları (80−20)/2 = 30 MPa ve τ = 40 MPa → 3-4-5 üçgeninden R = 50 MPa!"],
        ["\"Sağ yüzde aşağı τ<sub>xy</sub>\"", "Elemanı saat yönünde (CW) çeviriyor; yani x düzleminde yön CW olduğundan bu nokta Mohr'da üst/alt işaret konvansiyonuna göre asal eksene 2α = 53,13° uzaklıktadır."],
        ["\"Taralı 60° düzlemi\"", "x düzlemi ile C düzleminin normali arasında θ = 30° → Mohr'da a noktasından 2θ = 60° dönülür; asal eksenle kalan açı 60° − 53,13° = 6,87° olur."]
      ],
      tetikleyici: "Yatay eksen farkının yarısı (30) ve kayma (40) 3-4-5 üçgeni kuruyorsa hesap makinesi bile gerekmeden R = 50 çıkar! Taralı düzlemi bulurken asal eksene olan açıyı (2θ − 2α) görmek çizimi çok kolaylaştırır.",
      adimlar: [
        {
          soru: "1. Mohr çemberinin merkezi (OM) ve yarıçapı (R) kaç MPa'dır?",
          cevap: "<code>OM = (80 + 20) / 2 = 50 MPa</code><br><code>R = √[((80 − 20)/2)² + 40²] = √(30² + 40²) = 50 MPa</code>"
        },
        {
          soru: "2. (a) Asal gerilmeler ve maksimum kayma gerilmesi nedir?",
          cevap: "<code>σ<sub>max</sub> = 50 + 50 = 100 MPa</code><br><code>σ<sub>min</sub> = 50 − 50 = 0 MPa</code><br><code>τ<sub>max</sub> = ±R = ±50 MPa</code>"
        },
        {
          soru: "3. (b) Asal düzlem açısı α nasıl bulunur?",
          cevap: "<code>tan(2α) = 40 / 30 = 1,3333 → 2α = 53,13°</code><br><code>α = 26,57°</code> (slaytta yuvarlanmış: <code>26,5°</code>)"
        },
        {
          soru: "4. (c) Taralı C düzlemindeki σ<sub>c</sub> ve τ<sub>c</sub> değerleri nedir?",
          cevap: "C düzlemi a noktasından <code>2θ = 60°</code> ötededir; asal eksenden farkı <code>β = 60° − 53,13° = 6,87°</code>:<br><code>σ<sub>c</sub> = 50 + 50 · cos(6,87°) = 99,6 MPa</code><br><code>τ<sub>c</sub> = −50 · sin(6,87°) = −5,98 MPa</code> (slayt Mohr çiziminde 7° yuvarlamasıyla <code>−6 MPa</code> yazılmıştır)."
        }
      ],
      sonuc: "σ<sub>max</sub> = 100 MPa, σ<sub>min</sub> = 0, τ<sub>max</sub> = ±50 MPa &nbsp;|&nbsp; α = 26,57° &nbsp;|&nbsp; σ<sub>c</sub> = 99,6 MPa, τ<sub>c</sub> = −5,98 MPa",
      kagit: `Verilenler: σx = 80 MPa, σy = 20 MPa, τxy = 40 MPa (CW)

1) Merkez ve Yarıçap:
   OM = (80 + 20)/2 = 50 MPa
   R  = √(30² + 40²) = 50 MPa

2) Asal Gerilmeler ve Açı:
   σmax = 50 + 50 = 100 MPa,  σmin = 50 - 50 = 0 MPa,  τmax = ±50 MPa
   tan(2α) = 40/30 → 2α = 53,13° → α = 26,57°

3) C Düzlemi (2θ = 60° → asal eksenle açı β = 60° - 53,13° = 6,87°):
   σc = 50 + 50·cos(6,87°) = 99,6 MPa
   τc = -50·sin(6,87°) = -5,98 MPa`,
      tuzak: "<strong>Slayt Yuvarlama Notu:</strong> PDF slaytında grafik ölçüm yapıldığı için α = 26,5° ve 60° − 53° = 7° alınarak τ<sub>c</sub> = −6 MPa yazılmıştır; analitik tam değerler α = 26,57° ve τ<sub>c</sub> = −5,98 MPa'dır. Not: Slayttaki analitik satırda yuvarlama/yazım nedeniyle −5,78 MPa geçer; tam hesap −50·sin(6,87°) = −5,98 MPa (≈ −6,0 MPa) verir."
    },

    GA3: {
      id: "GA3",
      kod: "GA3",
      grup: "hafta-5-6",
      kaynak: "Hafta 5–6 PDF · Örnek 3 (s.42–43)",
      baslik: "Yamuk Prizmada AB Köşegen Düzlemi Gerilmesi",
      etiketler: ["Serbest Cisim", "Eğik Düzlem", "Sembolik Denge"],
      konuId: "k1",
      alistirmaId: "mohr-asal",
      soru: "Kalınlığı δ, tabanı 2a, yüksekliği a ve üst kenarı a olan prizma biçimli parça düşey P (çekme) ve yatay R (çekme) kuvvetleri altında dengededir. İçteki 45° eğimli AB köşegen düzlemi üzerindeki normal gerilme (σ<sub>n</sub>) ile kayma gerilmesini (τ<sub>t</sub>) sembolik olarak bulunuz.",
      svg: `<svg viewBox="0 0 560 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="P ve R kuvvetleri altında yamuk prizma AB köşegen kesiti">
  <defs>
    <marker id="m-ga3-r" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#FF5C52"/></marker>
    <marker id="m-ga3-b" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#6BC1F5"/></marker>
    <marker id="m-ga3-g" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#5FE09E"/></marker>
  </defs>
  <rect x="0" y="0" width="560" height="230" rx="10" fill="#121519"/>
  <polygon points="80,175 260,175 260,85 170,85" fill="rgba(107,193,245,0.12)" stroke="#E8E2D5" stroke-width="2"/>
  <line x1="170" y1="85" x2="260" y2="175" stroke="#F6BE5C" stroke-width="2.5"/>
  <text x="163" y="77" fill="#F6BE5C" font-size="13" font-family="monospace" font-weight="700">A</text>
  <text x="266" y="182" fill="#F6BE5C" font-size="13" font-family="monospace" font-weight="700">B</text>
  <line x1="215" y1="85" x2="215" y2="38" stroke="#FF5C52" stroke-width="2.2" marker-end="url(#m-ga3-r)"/>
  <text x="223" y="52" fill="#FF5C52" font-size="13" font-family="monospace" font-weight="700">P</text>
  <line x1="260" y1="130" x2="310" y2="130" stroke="#6BC1F5" stroke-width="2.2" marker-end="url(#m-ga3-b)"/>
  <text x="316" y="135" fill="#6BC1F5" font-size="13" font-family="monospace" font-weight="700">R</text>
  <text x="165" y="196" fill="#E8E2D5" font-size="12" font-family="monospace">Taban = 2a</text>
  <text x="275" y="102" fill="#E8E2D5" font-size="12" font-family="monospace">h = a, kalınlık = δ</text>
  <text x="228" y="158" fill="#F6BE5C" font-size="11" font-family="monospace">45°</text>
  <rect x="360" y="38" width="178" height="154" rx="8" fill="#181C22" stroke="#2D3542" stroke-width="1.5"/>
  <text x="374" y="64" fill="#F6BE5C" font-size="12" font-family="monospace" font-weight="700">AB Sağ Üst Üçgeni</text>
  <text x="374" y="86" fill="#E8E2D5" font-size="11" font-family="monospace">Boy AB = a√2</text>
  <text x="374" y="104" fill="#E8E2D5" font-size="11" font-family="monospace">Alan A_AB = a√2·δ</text>
  <line x1="374" y1="118" x2="524" y2="118" stroke="#2D3542" stroke-width="1"/>
  <text x="374" y="140" fill="#5FE09E" font-size="11" font-family="monospace">σn = (P + R) / (2aδ)</text>
  <text x="374" y="162" fill="#6BC1F5" font-size="11" font-family="monospace">τt = (P - R) / (2aδ)</text>
  <text x="374" y="182" fill="#E8E2D5" font-size="10" font-family="monospace">(Formülsüz doğrudan denge!)</text>
</svg>`,
      anla: [
        ["\"Üst kenar a, yükseklik a, kalınlık δ\"", "AB boyunca kesildiğinde sağ üstte kenarları a × a olan bir ikizkenar dik üçgen ayrılır!"],
        ["\"AB köşegen düzlemi\"", "45° eğimli kesitin boyu √(a² + a²) = a√2, kesit alanı ise A<sub>AB</sub> = a√2 · δ olur."],
        ["\"Sayı yok, P, R, a, δ var\"", "Mohr'a bile gerek yoktur; kesit üzerindeki kuvvet dengesi (ΣF<sub>n</sub> = 0 ve ΣF<sub>t</sub> = 0) doğrudan gerilmeleri verir."]
      ],
      tetikleyici: "Eğik düzlemde gerilme sorulup parça boyutları ve tekil kuvvetler (P, R) verildiyse, parçayı o düzlemden kes ve ayrılan üçgen parçaya ΣF<sub>n</sub> = 0, ΣF<sub>t</sub> = 0 yaz.",
      adimlar: [
        {
          soru: "1. AB kesit düzleminin alanı A<sub>AB</sub> nedir?",
          cevap: "Kenarlar a ve a → köşegen uzunluğu <code>AB = a√2</code>.<br>Kalınlık δ ile alan: <code>A<sub>AB</sub> = a√2 · δ</code>."
        },
        {
          soru: "2. Normal (n) yönde kuvvet dengesi ΣF<sub>n</sub> = 0 nasıl yazılır?",
          cevap: "P ve R kuvvetlerinin n doğrultusundaki bileşenleri <code>P·cos(45°)</code> ve <code>R·cos(45°)</code> olup her ikisi de çekme yaratır:<br><code>σ<sub>n</sub> · A<sub>AB</sub> = P·(√2/2) + R·(√2/2)</code><br><code>σ<sub>n</sub> · (a√2·δ) = [(P + R)·√2] / 2</code><br><code>σ<sub>n</sub> = (P + R) / (2aδ)</code>"
        },
        {
          soru: "3. Teğet (t) yönde kuvvet dengesi ΣF<sub>t</sub> = 0 nasıl yazılır?",
          cevap: "Teğet yönde P ve R zıt bileşen verir:<br><code>τ<sub>t</sub> · A<sub>AB</sub> = P·(√2/2) − R·(√2/2)</code><br><code>τ<sub>t</sub> · (a√2·δ) = [(P − R)·√2] / 2</code><br><code>τ<sub>t</sub> = (P − R) / (2aδ)</code>"
        }
      ],
      sonuc: "σ<sub>n</sub> = (P + R) / (2aδ) &nbsp;|&nbsp; τ<sub>t</sub> = (P − R) / (2aδ)",
      kagit: `AB kesiti sağ üst üçgen: dik kenarlar a ve a → L_AB = a√2, Alan A_AB = a√2·δ

1) Normal denge (ΣFn = 0, 45° eğim):
   σn · (a√2·δ) = P·cos45° + R·cos45° = (P + R)·(√2/2)
   σn = (P + R) / (2aδ)

2) Teğet denge (ΣFt = 0):
   τt · (a√2·δ) = P·sin45° - R·sin45° = (P - R)·(√2/2)
   τt = (P - R) / (2aδ)`,
      tuzak: "Kalınlık δ'yı alana çarpmayı unutmak veya AB kesitinin boyunu a√2 yerine 2a almak en sık yapılan hatadır. A<sub>AB</sub> = a√2·δ olduğu için paydadaki √2 ile cos45° = √2/2 çarpılıp tam 2 verir."
    },

    GA4: {
      id: "GA4",
      kod: "GA4",
      grup: "hafta-5-6",
      kaynak: "Hafta 5–6 PDF · Örnek 4 (s.44–45)",
      baslik: "Çekme-Basma + Kayma Altında Mohr (2α = 45°)",
      etiketler: ["Mohr Çemberi", "Çekme+Basma", "Eğik Düzlem"],
      konuId: "k1",
      alistirmaId: "mohr-asal",
      soru: "Düzlem gerilme elemanında σ<sub>x</sub> = +100 MPa (çekme), σ<sub>y</sub> = −50 MPa (basma) ve τ<sub>xy</sub> = 75 MPa (sağ yüzde yukarı → CCW) etkimektedir. Asal gerilmeleri, asal düzlem açısı α'yı ve yatayla 60° açı yapan taralı C düzlemindeki σ<sub>c</sub>, τ<sub>c</sub> gerilmelerini belirleyiniz.",
      svg: `<svg viewBox="0 0 560 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Çekme basma ve kayma gerilmesi altında Mohr çemberi">
  <defs>
    <marker id="m-ga4-r" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#FF5C52"/></marker>
    <marker id="m-ga4-b" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#6BC1F5"/></marker>
  </defs>
  <rect x="0" y="0" width="560" height="230" rx="10" fill="#121519"/>
  <rect x="75" y="65" width="90" height="90" fill="rgba(107,193,245,0.10)" stroke="#E8E2D5" stroke-width="2"/>
  <line x1="93" y1="155" x2="147" y2="65" stroke="#F6BE5C" stroke-width="2.2"/>
  <line x1="165" y1="110" x2="210" y2="110" stroke="#FF5C52" stroke-width="2" marker-end="url(#m-ga4-r)"/>
  <line x1="75" y1="110" x2="30" y2="110" stroke="#FF5C52" stroke-width="2" marker-end="url(#m-ga4-r)"/>
  <line x1="120" y1="25" x2="120" y2="62" stroke="#6BC1F5" stroke-width="2" marker-end="url(#m-ga4-b)"/>
  <line x1="120" y1="195" x2="120" y2="158" stroke="#6BC1F5" stroke-width="2" marker-end="url(#m-ga4-b)"/>
  <line x1="171" y1="136" x2="171" y2="82" stroke="#5FE09E" stroke-width="2" marker-end="url(#m-ga4-r)"/>
  <text x="179" y="92" fill="#5FE09E" font-size="11" font-family="monospace">τ=75↑</text>
  <text x="178" y="124" fill="#FF5C52" font-size="11" font-family="monospace">σx=+100</text>
  <text x="128" y="38" fill="#6BC1F5" font-size="11" font-family="monospace">σy=-50</text>
  <line x1="275" y1="115" x2="525" y2="115" stroke="#E8E2D5" stroke-width="1.2" opacity="0.6"/>
  <line x1="380" y1="22" x2="380" y2="208" stroke="#E8E2D5" stroke-width="1.2" opacity="0.6"/>
  <circle cx="398" cy="115" r="76" fill="none" stroke="#6BC1F5" stroke-width="2"/>
  <circle cx="398" cy="115" r="3" fill="#E8E2D5"/>
  <circle cx="452" cy="61" r="4" fill="#FF5C52"/>
  <line x1="398" y1="115" x2="452" y2="61" stroke="#FF5C52" stroke-width="1.8"/>
  <circle cx="378" cy="42" r="4" fill="#5FE09E"/>
  <line x1="398" y1="115" x2="378" y2="42" stroke="#5FE09E" stroke-width="1.8"/>
  <text x="457" y="57" fill="#FF5C52" font-size="11" font-family="monospace">a(100, -75)</text>
  <text x="366" y="34" text-anchor="end" fill="#5FE09E" font-size="11" font-family="monospace">C(-2,4; -102,4)</text>
  <text x="478" y="130" fill="#F6BE5C" font-size="11" font-family="monospace">131,1</text>
  <text x="292" y="130" fill="#F6BE5C" font-size="11" font-family="monospace">-81,1</text>
  <text x="400" y="130" fill="#E8E2D5" font-size="10" font-family="monospace">M=25</text>
</svg>`,
      anla: [
        ["\"σ<sub>y</sub> = −50 MPa (basma)\"", "İşareti eksi! Bu yüzden ortalama gerilme (100 − 50)/2 = 25 MPa, yarıçap dik kenarı ise (100 − (−50))/2 = 75 MPa olur."],
        ["\"75 MPa ve 75 MPa\"", "İki dik kenar da 75 MPa olduğundan 2α tam 45° çıkar (α = 22,5°), yarıçap da R = 75√2 = 106,07 MPa olur!"],
        ["\"Taralı 60° düzlemi\"", "Normal açısı θ = 30° → Mohr'da 2θ = 60°; a noktası zaten σ<sub>1</sub>'den 45° uzakta olduğu için 45° + 60° = 105° dönülür (yani −σ<sub>1</sub> ekseninden 75° geride!)."]
      ],
      tetikleyici: "σ<sub>x</sub> çekme, σ<sub>y</sub> basmaysa fark (σ<sub>x</sub> − σ<sub>y</sub>)/2 toplanır! Yatay kenar ve kayma eşit çıkarsa (75 = 75) 2α = 45° ve R = 75√2 hemen gelir.",
      adimlar: [
        {
          soru: "1. Merkez (OM) ve yarıçap (R) kaç MPa'dır?",
          cevap: "<code>OM = (100 + (−50)) / 2 = 25 MPa</code><br><code>(σ<sub>x</sub> − σ<sub>y</sub>) / 2 = (100 − (−50)) / 2 = 75 MPa</code><br><code>R = √(75² + 75²) = 75√2 = 106,07 MPa</code> (slayt: <code>106 MPa</code>)"
        },
        {
          soru: "2. Asal gerilmeler ve maksimum kayma gerilmesi nedir?",
          cevap: "<code>σ<sub>max</sub> = 25 + 106,07 = +131,1 MPa</code><br><code>σ<sub>min</sub> = 25 − 106,07 = −81,1 MPa</code><br><code>τ<sub>max</sub> = ±106,1 MPa</code>"
        },
        {
          soru: "3. Asal düzlem açısı α kaç derecedir?",
          cevap: "<code>tan(2α) = 75 / 75 = 1 → 2α = 45° → α = 22,5°</code>"
        },
        {
          soru: "4. Taralı C düzlemindeki σ<sub>c</sub> ve τ<sub>c</sub> nasıl bulunur?",
          cevap: "C düzlemi a noktasından <code>2θ = 60°</code> ötededir; asal eksenden toplam açı <code>45° + 60° = 105°</code> (negatif tarafta <code>180° − 105° = 75°</code>):<br><code>σ<sub>c</sub> = 25 + 106,07 · cos(105°) = 25 − 106,07 · cos(75°) = −2,45 MPa</code> (slayt <code>R = 106</code> yuvarlamasıyla <code>−2,4 MPa</code>)<br><code>τ<sub>c</sub> = −106,07 · sin(75°) = −102,4 MPa</code>"
        }
      ],
      sonuc: "σ<sub>max</sub> = 131,1 MPa, σ<sub>min</sub> = −81,1 MPa, α = 22,5° &nbsp;|&nbsp; C düzlemi: σ<sub>c</sub> = −2,4 MPa, τ<sub>c</sub> = −102,4 MPa",
      kagit: `Verilenler: σx = +100 MPa, σy = -50 MPa, τxy = 75 MPa (CCW)

1) Mohr Çemberi:
   OM = (100 - 50)/2 = 25 MPa
   R  = √[((100 - (-50))/2)² + 75²] = √(75² + 75²) = 106,07 MPa

2) Asal Gerilmeler ve Açı:
   σmax = 25 + 106,07 = 131,1 MPa
   σmin = 25 - 106,07 = -81,1 MPa,  τmax = ±106,1 MPa
   tan(2α) = 75/75 = 1  →  2α = 45°  →  α = 22,5°

3) C Düzlemi (toplam açı 45° + 60° = 105°):
   σc = 25 + 106·cos(105°) = 25 - 106·cos(75°) = -2,4 MPa
   τc = -106·sin(75°) = -102,4 MPa`,
      tuzak: "σ<sub>y</sub> = −50 basma gerilmesinin eksisini unutup (100 − 50)/2 = 25 almak tüm yarıçapı bozar! Çift eksi artı yapar: 100 − (−50) = 150. <strong>Slayt Yuvarlama Notu:</strong> Tam yarıçap R = 75√2 = 106,07 MPa ile σ<sub>c</sub> = −2,45 MPa çıkar; slayt R = 106 MPa yuvarlamasıyla −2,4 MPa yazmıştır."
    },

    GA5: {
      id: "GA5",
      kod: "GA5",
      grup: "hafta-5-6",
      kaynak: "Hafta 5–6 PDF · Örnek 5 (s.46–47)",
      baslik: "İki Dik Düzlemden Tek Eksenli Gerilmeyi Bulma",
      etiketler: ["Gerilme Değişmezi", "Tek Eksenli", "Mohr Çemberi"],
      konuId: "k1",
      alistirmaId: "mohr-asal",
      soru: "Tek eksenli yüklemeye maruz elemanda (σ<sub>y</sub> = 0, τ<sub>xy</sub> = 0) birbirine dik iki taralı düzlem üzerindeki normal gerilmeler σ<sub>c1</sub> = 450 MPa ve σ<sub>c2</sub> = 150 MPa olarak ölçülmüştür. Bilinmeyen eksenel gerilme σ<sub>x</sub>'i, düzlemlerin açısı θ'yı ve bu düzlemlerdeki kayma gerilmesi τ'yu belirleyiniz.",
      svg: `<svg viewBox="0 0 560 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Birbirine dik iki düzlemden tek eksenli gerilme bulma">
  <defs>
    <marker id="m-ga5-r" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#FF5C52"/></marker>
  </defs>
  <rect x="0" y="0" width="560" height="230" rx="10" fill="#121519"/>
  <rect x="75" y="65" width="90" height="90" fill="rgba(107,193,245,0.10)" stroke="#E8E2D5" stroke-width="2"/>
  <line x1="88" y1="155" x2="145" y2="65" stroke="#F6BE5C" stroke-width="2.2"/>
  <line x1="75" y1="88" x2="165" y2="145" stroke="#5FE09E" stroke-width="2.2"/>
  <line x1="165" y1="110" x2="215" y2="110" stroke="#FF5C52" stroke-width="2.2" marker-end="url(#m-ga5-r)"/>
  <line x1="75" y1="110" x2="25" y2="110" stroke="#FF5C52" stroke-width="2.2" marker-end="url(#m-ga5-r)"/>
  <text x="176" y="102" fill="#FF5C52" font-size="12" font-family="monospace" font-weight="700">σx = ?</text>
  <text x="58" y="180" fill="#F6BE5C" font-size="11" font-family="monospace">σc1=450 | σc2=150 (dik)</text>
  <line x1="275" y1="115" x2="520" y2="115" stroke="#E8E2D5" stroke-width="1.2" opacity="0.6"/>
  <line x1="305" y1="26" x2="305" y2="205" stroke="#E8E2D5" stroke-width="1.2" opacity="0.6"/>
  <circle cx="395" cy="115" r="82" fill="none" stroke="#6BC1F5" stroke-width="2"/>
  <circle cx="395" cy="115" r="3" fill="#E8E2D5"/>
  <line x1="354" y1="186" x2="436" y2="44" stroke="#F6BE5C" stroke-width="2"/>
  <circle cx="436" cy="44" r="4.5" fill="#F6BE5C"/>
  <circle cx="354" cy="186" r="4.5" fill="#5FE09E"/>
  <text x="442" y="42" fill="#F6BE5C" font-size="11" font-family="monospace" font-weight="700">C1(450; 259,8)</text>
  <text x="362" y="198" fill="#5FE09E" font-size="11" font-family="monospace" font-weight="700">C2(150; -259,8)</text>
  <text x="380" y="132" fill="#E8E2D5" font-size="11" font-family="monospace">M=300</text>
  <text x="480" y="130" fill="#FF5C52" font-size="11" font-family="monospace" font-weight="700">600</text>
  <text x="415" y="106" fill="#F6BE5C" font-size="11" font-family="monospace">2θ=60°</text>
</svg>`,
      anla: [
        ["\"Birbirine dik iki düzlem\"", "Mohr çemberinde 90° gerçek açı = 180° (çapın iki zıt ucu!) demektir. İki ucun apsisleri toplamı daima sabittir (1. Gerilme Değişmezi)."],
        ["\"σ<sub>c1</sub> = 450, σ<sub>c2</sub> = 150 MPa\"", "Toplam: σ<sub>c1</sub> + σ<sub>c2</sub> = σ<sub>x</sub> + σ<sub>y</sub> = 450 + 150 = 600 MPa."],
        ["\"Tek eksenli yükleme\"", "σ<sub>y</sub> = 0 olduğu için doğrudan σ<sub>x</sub> = 600 MPa çıkar!"]
      ],
      tetikleyici: "Birbirine dik iki düzlemdeki normal gerilmeler verilip asal/eksenel gerilme soruluyorsa: 1. Gerilme Değişmezi (σ<sub>c1</sub> + σ<sub>c2</sub> = σ<sub>x</sub> + σ<sub>y</sub>) soruyu tek satırda çözer!",
      adimlar: [
        {
          soru: "1. 1. Gerilme Değişmezi ile bilinmeyen σ<sub>x</sub> kaç MPa'dır?",
          cevap: "<code>σ<sub>c1</sub> + σ<sub>c2</sub> = σ<sub>x</sub> + σ<sub>y</sub></code> (σ<sub>y</sub> = 0)<br><code>σ<sub>x</sub> = 450 + 150 = 600 MPa</code>"
        },
        {
          soru: "2. Mohr çemberi merkezi (OM) ve yarıçapı (R) kaçtır?",
          cevap: "Tek eksenli olduğu için <code>OM = R = σ<sub>x</sub> / 2 = 300 MPa</code>."
        },
        {
          soru: "3. Düzlemlerin açısı θ ve kayma gerilmesi τ kaçtır?",
          cevap: "<code>σ<sub>c1</sub> = 300 + 300 · cos(2θ) = 450</code><br><code>cos(2θ) = 150 / 300 = 0,5 → 2θ = 60° → θ = 30°</code><br><code>τ = 300 · sin(60°) = 259,8 MPa</code> (diğer dik düzlemde −259,8 MPa)."
        }
      ],
      sonuc: "σ<sub>x</sub> = 600 MPa &nbsp;|&nbsp; θ = 30° &nbsp;|&nbsp; τ = 259,8 MPa",
      kagit: `1) 1. Gerilme Değişmezi (dik düzlemler, σy = 0):
   σx + 0 = σc1 + σc2 = 450 + 150 = 600 MPa

2) Mohr Çemberi:
   OM = R = 600 / 2 = 300 MPa

3) Açı ve Kayma Gerilmesi:
   σc1 = 300 + 300·cos(2θ) = 450  →  cos(2θ) = 0,5
   2θ = 60°  →  θ = 30°
   τ = 300·sin(60°) = 259,8 MPa`,
      tuzak: "İki düzlem birbirine dik olduğunda Mohr çemberinde 180° karşılıklı durduklarını görmezden gelip uzun denklem sistemine girmek vakit kaybettirir; σ<sub>c1</sub> + σ<sub>c2</sub> = 2·OM her zaman geçerlidir."
    },

    SD1: {
      id: "SD1",
      kod: "SD1",
      grup: "hafta-7-8",
      kaynak: "Hafta 7–8 PDF · Örnek 1 (s.31–32)",
      baslik: "Çekme Çubuğu Başında Silindirik Sıyrılma Boyu",
      etiketler: ["Ortalama Kayma", "Sıyrılma Alanı", "Emniyet Tasarımı"],
      konuId: "k3",
      alistirmaId: "kayma-G",
      soru: "Çapı D = 10 mm olan bir çekme çubuğunda emniyetli çekme gerilmesi σ<sub>0</sub> = 200 MPa'dır. Çubuk başının tutma yuvasından silindirik yüzey boyunca sıyrılmaması için emniyet kayma gerilmesi τ<sub>0</sub> = 30 MPa olduğuna göre gereken minimum baş uzunluğu L'yi bulunuz.",
      svg: `<svg viewBox="0 0 560 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Çekme çubuğu baş kısmında silindirik sıyrılma">
  <defs>
    <marker id="m-sd1-r" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#FF5C52"/></marker>
  </defs>
  <rect x="0" y="0" width="560" height="230" rx="10" fill="#121519"/>
  <rect x="95" y="95" width="210" height="40" fill="rgba(107,193,245,0.22)" stroke="#6BC1F5" stroke-width="2"/>
  <rect x="305" y="65" width="85" height="100" fill="rgba(246,190,92,0.22)" stroke="#F6BE5C" stroke-width="2"/>
  <line x1="305" y1="95" x2="390" y2="95" stroke="#FF5C52" stroke-width="2.2" stroke-dasharray="5 4"/>
  <line x1="305" y1="135" x2="390" y2="135" stroke="#FF5C52" stroke-width="2.2" stroke-dasharray="5 4"/>
  <line x1="95" y1="115" x2="35" y2="115" stroke="#FF5C52" stroke-width="2.5" marker-end="url(#m-sd1-r)"/>
  <text x="42" y="102" fill="#FF5C52" font-size="13" font-family="monospace" font-weight="700">F</text>
  <text x="155" y="119" fill="#E8E2D5" font-size="12" font-family="monospace">D = 10 mm</text>
  <text x="140" y="155" fill="#6BC1F5" font-size="11" font-family="monospace">σ0 = 200 MPa</text>
  <line x1="305" y1="184" x2="390" y2="184" stroke="#5FE09E" stroke-width="1.6"/>
  <line x1="305" y1="178" x2="305" y2="190" stroke="#5FE09E" stroke-width="1.6"/>
  <line x1="390" y1="178" x2="390" y2="190" stroke="#5FE09E" stroke-width="1.6"/>
  <text x="330" y="202" fill="#5FE09E" font-size="12" font-family="monospace" font-weight="700">L = ?</text>
  <text x="300" y="48" fill="#FF5C52" font-size="11" font-family="monospace">Sıyrılma yüzeyi: Ak = π·D·L</text>
  <text x="405" y="108" fill="#F6BE5C" font-size="11" font-family="monospace">τ0 = 30 MPa</text>
  <text x="405" y="126" fill="#E8E2D5" font-size="11" font-family="monospace">F = 15 708 N</text>
</svg>`,
      anla: [
        ["\"D = 10 mm, σ<sub>0</sub> = 200 MPa\"", "Çubuğun gövdesinden taşınabilecek max çekme kuvveti F = σ<sub>0</sub> · (πD²/4) ile belirlenir."],
        ["\"Baş kısmında silindirik sıyrılma\"", "Çubuk başı koptuğunda D çaplı silindirin yan yüzeyi boyunca yırtılır: kayma alanı daire kesiti değil, silindir yanal alanı <strong>A<sub>k</sub> = π·D·L</strong>'dir!"],
        ["\"τ<sub>0</sub> = 30 MPa\"", "Yanal alandaki ortalama kayma gerilmesi τ = F / (π·D·L) ≤ 30 MPa olmalıdır."]
      ],
      tetikleyici: "Civata, perçin veya çubuk başı sıyrılması sorularında kesit alanı değil, yırtılan silindirin <strong>yanal alanı (çevre × kalınlık = π·D·L)</strong> alınır!",
      adimlar: [
        {
          soru: "1. Çubuğun taşıyabileceği maksimum çekme kuvveti F kaç N'dur?",
          cevap: "<code>F = σ<sub>0</sub> · (π · D² / 4) = 200 × (π · 10² / 4) = 5000π = 15 708 N</code>"
        },
        {
          soru: "2. Sıyrılma (kesme) alanı A<sub>k</sub> ve minimum L nasıl bulunur?",
          cevap: "<code>A<sub>k</sub> = π · D · L = π · 10 · L</code><br><code>τ = F / A<sub>k</sub> ≤ τ<sub>0</sub> → [σ<sub>0</sub> · (πD²/4)] / (πDL) ≤ τ<sub>0</sub></code><br><code>L ≥ (σ<sub>0</sub> · D) / (4 · τ<sub>0</sub>) = (200 × 10) / (4 × 30) = 2000 / 120 = 16,67 mm</code> (slayt: <code>16,6 mm</code>)"
        }
      ],
      sonuc: "L<sub>min</sub> = 16,67 mm (F = 15 708 N)",
      kagit: `1) Maksimum çekme kuvveti (D = 10 mm, σ0 = 200 MPa):
   F = 200 × (π·10² / 4) = 15 708 N

2) Silindirik sıyrılma alanı Ak = π·D·L:
   τ = F / (π·D·L) ≤ τ0 = 30 MPa
   15 708 / (π·10·L) ≤ 30  →  L ≥ 16,67 mm`,
      tuzak: "Sıyrılma alanını daire alanı πD²/4 almak en kritik hatadır. Baş parçalanırken D çaplı gövdenin uzantısı L boyu kadar yanal yüzey (π·D·L) sıyrılır; hatta D'ler ve π'ler sadeleşince L = σ<sub>0</sub>·D / (4τ<sub>0</sub>) kalır."
    },

    SD2: {
      id: "SD2",
      kod: "SD2",
      grup: "hafta-7-8",
      kaynak: "Hafta 7–8 PDF · Örnek 2 (s.33–34)",
      baslik: "Dikdörtgen Levhada Kayma Deformasyonu (G ve h)",
      etiketler: ["Kayma Modülü G", "Açısal Deformasyon", "Yuvarlama Notu"],
      konuId: "k3",
      alistirmaId: "kayma-G",
      soru: "Kalınlığı a = 5 mm, genişliği 80 mm ve yüksekliği h olan dikdörtgen levha AD kenarından ankastredir. Karşı BC kenarına uygulanan V = 112 kN kesme kuvveti δ = 1 mm kayma yer değiştirmesi oluşturmaktadır. E = 2,1 × 10<sup>5</sup> MPa ve ν = 0,3 olduğuna göre h yüksekliğini bulunuz.",
      svg: `<svg viewBox="0 0 560 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dikdörtgen levhada kayma deformasyonu">
  <defs>
    <marker id="m-sd2-r" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#FF5C52"/></marker>
  </defs>
  <rect x="0" y="0" width="560" height="230" rx="10" fill="#121519"/>
  <rect x="92" y="55" width="14" height="120" fill="#2A313C" stroke="#E8E2D5" stroke-width="1.5"/>
  <rect x="106" y="65" width="160" height="100" fill="rgba(107,193,245,0.14)" stroke="#6BC1F5" stroke-width="1.8" stroke-dasharray="5 4"/>
  <polygon points="106,65 266,90 266,190 106,165" fill="rgba(95,224,158,0.16)" stroke="#5FE09E" stroke-width="2"/>
  <line x1="280" y1="90" x2="280" y2="178" stroke="#FF5C52" stroke-width="2.5" marker-end="url(#m-sd2-r)"/>
  <text x="292" y="138" fill="#FF5C52" font-size="13" font-family="monospace" font-weight="700">V = 112 kN</text>
  <text x="166" y="54" fill="#E8E2D5" font-size="12" font-family="monospace">80 mm</text>
  <text x="115" y="130" fill="#F6BE5C" font-size="12" font-family="monospace" font-weight="700">γ = δ/80</text>
  <text x="292" y="88" fill="#5FE09E" font-size="11" font-family="monospace">δ = 1 mm aşağı</text>
  <text x="112" y="84" fill="#E8E2D5" font-size="11" font-family="monospace">A</text>
  <text x="112" y="158" fill="#E8E2D5" font-size="11" font-family="monospace">D</text>
  <text x="252" y="84" fill="#E8E2D5" font-size="11" font-family="monospace">B</text>
  <text x="252" y="182" fill="#E8E2D5" font-size="11" font-family="monospace">C</text>
  <rect x="348" y="45" width="192" height="135" rx="8" fill="#181C22" stroke="#2D3542" stroke-width="1.5"/>
  <text x="360" y="68" fill="#6BC1F5" font-size="11" font-family="monospace" font-weight="700">Kalınlık a = 5 mm</text>
  <text x="360" y="88" fill="#E8E2D5" font-size="11" font-family="monospace">Kesme Alanı: A = a·h</text>
  <text x="360" y="108" fill="#E8E2D5" font-size="11" font-family="monospace">γ = 1 / 80 = 0,0125 rad</text>
  <text x="360" y="128" fill="#F6BE5C" font-size="11" font-family="monospace">G = E / [2(1+ν)]</text>
  <text x="360" y="148" fill="#5FE09E" font-size="11" font-family="monospace">h = V / (a · τ)</text>
  <text x="360" y="168" fill="#FF5C52" font-size="11" font-family="monospace">h = 22,19 mm (slayt 22,4)</text>
</svg>`,
      anla: [
        ["\"AD ankastre, BC'den δ = 1 mm kayma\"", "Küçük açı yaklaşımında kayma birim şekil değiştirmesi γ = δ / L = 1 / 80 = 0,0125 rad."],
        ["\"E = 2,1×10⁵ MPa, ν = 0,3\"", "İzotropik malzemede kayma modülü bağıntısı: G = E / [2·(1 + ν)]."],
        ["\"V = 112 kN, kalınlık a = 5 mm\"", "Kayma kuvveti a × h alanına yayılır: τ = V / (a · h) = G · γ."]
      ],
      tetikleyici: "E ve ν verilip kayma yer değiştirmesi δ soruluyorsa köprü daima şudur: E,ν → G → τ = G·(δ/L) → V/(a·h).",
      adimlar: [
        {
          soru: "1. Kayma modülü G kaç MPa'dır?",
          cevap: "<code>G = E / [2·(1 + ν)] = 210 000 / [2·(1 + 0,3)] = 210 000 / 2,6 = 80 769,2 MPa</code><br><em>Slayt notu:</em> Slaytta <code>80 769</code> yerine <code>80 000 MPa</code> yuvarlaması kullanılmıştır."
        },
        {
          soru: "2. Kayma birim şekil değiştirmesi γ ve kayma gerilmesi τ nedir?",
          cevap: "<code>γ = δ / 80 = 1 / 80 = 0,0125 rad</code><br>• Tam G ile: <code>τ = 80 769,2 × 0,0125 = 1009,6 MPa</code><br>• Slayt (G = 80 000) ile: <code>τ = 80 000 × 0,0125 = 1000 MPa</code>"
        },
        {
          soru: "3. Levha yüksekliği h kaç mm bulunur?",
          cevap: "<code>τ = V / (a · h) → h = V / (a · τ)</code><br>• Tam hesap: <code>h = 112 000 / (5 × 1009,6) = 22,19 mm</code><br>• Slayt hesabı: <code>h = 112 000 / (5 × 1000) = 22,4 mm</code>"
        }
      ],
      sonuc: "h = 22,19 mm (tam G = 80 769 MPa ile) &nbsp;|&nbsp; Slayt sonucu: h = 22,4 mm",
      kagit: `1) Kayma modülü G ve açısal şekil değiştirme γ:
   G = E / [2(1+ν)] = 210 000 / 2,6 = 80 769,2 MPa
   γ = δ / L = 1 / 80 = 0,0125 rad

2) Kayma gerilmesi ve yükseklik h:
   τ = G·γ = 80 769,2 × 0,0125 = 1009,6 MPa
   h = V / (a·τ) = 112 000 / (5 × 1009,6) = 22,19 mm
   (Not: G ≈ 80 000 MPa yuvarlanırsa τ = 1000 MPa, h = 22,4 mm bulunur.)`,
      tuzak: "<strong>Slayt Yuvarlama Notu:</strong> PDF slaytında G = 210 000 / 2,6 = 80 769 MPa değeri <strong>80 000 MPa</strong>'a yuvarlandığı için h = 22,4 mm çıkmıştır; sınavda tam G = 80 769 MPa kullanman (h = 22,19 mm) daha doğrudur, iki değeri de parantez içinde belirtmek en güvenli yoldur."
    },

    SD3: {
      id: "SD3",
      kod: "SD3",
      grup: "hafta-7-8",
      kaynak: "Hafta 7–8 PDF · Örnek 3 (s.35–36)",
      baslik: "Rijit Oyukta Sıkışmış Prizma (3B Hooke)",
      etiketler: ["Rijit Oyuk", "3B Hooke", "Kısıtlı Genleşme"],
      konuId: "k2",
      alistirmaId: "hooke-3d",
      soru: "Tabanı 20 × 20 mm, yüksekliği 100 mm olan plastik prizma sürtünmesiz rijit bir oyuğun içine yerleştirilmiş ve üstten F = 50 kN basınç kuvvetine maruz bırakılmıştır. E = 2 × 10<sup>5</sup> MPa ve ν = 0,3 olduğuna göre: (a) Yan duvarların prizmaya uyguladığı basıncı (σ<sub>x</sub> = σ<sub>z</sub>), (b) prizmanın boyundaki değişimi (Δh) bulunuz.",
      svg: `<svg viewBox="0 0 560 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Rijit oyuk içinde 3B basınç altındaki prizma">
  <defs>
    <marker id="m-sd3-r" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#FF5C52"/></marker>
    <marker id="m-sd3-b" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#6BC1F5"/></marker>
  </defs>
  <rect x="0" y="0" width="560" height="230" rx="10" fill="#121519"/>
  <path d="M 118,65 L 118,195 L 222,195 L 222,65" fill="none" stroke="#E8E2D5" stroke-width="5"/>
  <rect x="122" y="65" width="96" height="126" fill="rgba(107,193,245,0.20)" stroke="#6BC1F5" stroke-width="1.8"/>
  <line x1="170" y1="18" x2="170" y2="62" stroke="#FF5C52" stroke-width="2.6" marker-end="url(#m-sd3-r)"/>
  <text x="180" y="34" fill="#FF5C52" font-size="13" font-family="monospace" font-weight="700">F = 50 kN</text>
  <line x1="90" y1="125" x2="117" y2="125" stroke="#6BC1F5" stroke-width="2" marker-end="url(#m-sd3-b)"/>
  <line x1="250" y1="125" x2="223" y2="125" stroke="#6BC1F5" stroke-width="2" marker-end="url(#m-sd3-b)"/>
  <text x="48" y="114" fill="#6BC1F5" font-size="11" font-family="monospace">σx</text>
  <text x="234" y="114" fill="#6BC1F5" font-size="11" font-family="monospace">σx</text>
  <text x="142" y="130" fill="#E8E2D5" font-size="11" font-family="monospace">20×20 mm</text>
  <text x="145" y="148" fill="#E8E2D5" font-size="11" font-family="monospace">h = 100 mm</text>
  <text x="90" y="216" fill="#5FE09E" font-size="11" font-family="monospace">Rijit duvar → εx = εz = 0</text>
  <rect x="295" y="36" width="242" height="156" rx="8" fill="#181C22" stroke="#2D3542" stroke-width="1.5"/>
  <text x="312" y="62" fill="#FF5C52" font-size="12" font-family="monospace" font-weight="700">σy = -50 000 / 400 = -125 MPa</text>
  <text x="312" y="86" fill="#E8E2D5" font-size="11" font-family="monospace">0 = σx - ν(σy + σx)</text>
  <text x="312" y="106" fill="#6BC1F5" font-size="11" font-family="monospace" font-weight="700">σx = σz = -53,57 MPa</text>
  <line x1="312" y1="120" x2="522" y2="120" stroke="#2D3542" stroke-width="1"/>
  <text x="312" y="142" fill="#E8E2D5" font-size="11" font-family="monospace">εy = -4,643×10⁻⁴</text>
  <text x="312" y="162" fill="#5FE09E" font-size="11" font-family="monospace" font-weight="700">Δh = -0,0464 mm</text>
  <text x="312" y="180" fill="#F6BE5C" font-size="10" font-family="monospace">(Slayt yazım: -0,04 mm)</text>
</svg>`,
      anla: [
        ["\"Sürtünmesiz rijit oyuk\"", "Prizma aşağı basılırken yanlara doğru şişmek ister ama rijit duvarlar genişlemeye sıfır izin verir: <strong>ε<sub>x</sub> = ε<sub>z</sub> = 0</strong>!"],
        ["\"Taban 20 × 20 mm (kare)\"", "x ve z yönleri simetrik olduğundan duvar basınçları eşittir: σ<sub>x</sub> = σ<sub>z</sub>."],
        ["\"F = 50 kN basma\"", "Düşey gerilme negatif (basma): σ<sub>y</sub> = −50 000 / (20 × 20) = −125 MPa."]
      ],
      tetikleyici: "Parça rijit bir kalıp/oyuk içindeyse hemen <strong>ε<sub>x</sub> = 0</strong> koşulunu 3B Hooke denklemine yaz! Yan basınç çıkmadan boy kısalması (ε<sub>y</sub>) hesaplanamaz.",
      adimlar: [
        {
          soru: "1. Düşey normal gerilme σ<sub>y</sub> nedir?",
          cevap: "<code>σ<sub>y</sub> = −F / A = −50 000 / (20 × 20) = −125 MPa</code>"
        },
        {
          soru: "2. (a) ε<sub>x</sub> = 0 şartından yan duvar basıncı σ<sub>x</sub> = σ<sub>z</sub> kaç MPa çıkar?",
          cevap: "<code>ε<sub>x</sub> = [σ<sub>x</sub> − ν·(σ<sub>y</sub> + σ<sub>z</sub>)] / E = 0</code> (ve σ<sub>z</sub> = σ<sub>x</sub>)<br><code>σ<sub>x</sub> − 0,3 · (−125 + σ<sub>x</sub>) = 0</code><br><code>0,7 · σ<sub>x</sub> = −37,5 → σ<sub>x</sub> = σ<sub>z</sub> = −53,57 MPa</code> (slayt: <code>−53,6 MPa</code>)"
        },
        {
          soru: "3. (b) Düşey birim kısalma ε<sub>y</sub> ve boy değişimi Δh nedir?",
          cevap: "<code>ε<sub>y</sub> = [σ<sub>y</sub> − ν·(σ<sub>x</sub> + σ<sub>z</sub>)] / E = [−125 − 0,3·(−53,57 − 53,57)] / 200 000</code><br><code>ε<sub>y</sub> = (−125 + 32,143) / 200 000 = −92,857 / 200 000 = −4,643 × 10<sup>−4</sup></code><br><code>Δh = h · ε<sub>y</sub> = 100 × (−4,643 × 10<sup>−4</sup>) = −0,0464 mm</code>"
        }
      ],
      sonuc: "(a) σ<sub>x</sub> = σ<sub>z</sub> = −53,57 MPa &nbsp;|&nbsp; (b) Δh = −0,0464 mm",
      kagit: `1) Düşey gerilme: σy = -50 000 / (20×20) = -125 MPa

2) Rijit duvar şartı (εx = εz = 0 ve σx = σz):
   σx - 0,3(-125 + σx) = 0
   0,7·σx = -37,5  →  (a) σx = σz = -53,57 MPa

3) Boy değişimi:
   εy = [-125 - 0,3(-107,14)] / 200 000 = -4,643×10⁻⁴
   (b) Δh = 100 × (-4,643×10⁻⁴) = -0,0464 mm`,
      tuzak: "<strong>Slayt Yazım Hatası Notu:</strong> PDF slaytının en sonunda <code>Δh = -0,04 mm</code> yazılmış, ancak doğru hesap <code>100 × (-4,643×10⁻⁴) = -0,0464 mm</code> (yuvarlansa bile <code>-0,046 mm</code> veya <code>-0,05 mm</code>) olmalıdır! Ayrıca duvar basıncını unutup doğrudan Δh = σ<sub>y</sub>·h/E = −0,0625 mm hesaplamak en büyük kavramsal hatadır."
    },

    SD4: {
      id: "SD4",
      kod: "SD4",
      grup: "hafta-7-8",
      kaynak: "Hafta 7–8 PDF · Örnek 4 (s.37–38)",
      baslik: "3B Gerilme Altında Hacimsel Değişimin Sıfır Olması",
      etiketler: ["Hacimsel Şekil Değiştirme", "3B Hooke", "İspat"],
      konuId: "k2",
      alistirmaId: "hooke-3d",
      soru: "Üç boyutlu gerilme elemanına σ<sub>x</sub> = −σ, σ<sub>y</sub> = +3σ ve σ<sub>z</sub> = −2σ normal gerilmeleri etki etmektedir. Bu yükleme altında eleman malzemesinde hacimsel şekil değiştirme (ΔV) meydana gelmediğini gösteriniz.",
      svg: `<svg viewBox="0 0 560 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="3B gerilme elemanında hacimsel şekil değiştirmenin sıfır olması">
  <defs>
    <marker id="m-sd4-r" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#FF5C52"/></marker>
    <marker id="m-sd4-g" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#5FE09E"/></marker>
    <marker id="m-sd4-b" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#6BC1F5"/></marker>
  </defs>
  <rect x="0" y="0" width="560" height="230" rx="10" fill="#121519"/>
  <polygon points="110,85 190,85 190,165 110,165" fill="rgba(107,193,245,0.16)" stroke="#E8E2D5" stroke-width="2"/>
  <polygon points="110,85 142,58 222,58 190,85" fill="rgba(107,193,245,0.22)" stroke="#E8E2D5" stroke-width="1.8"/>
  <polygon points="190,85 222,58 222,138 190,165" fill="rgba(107,193,245,0.10)" stroke="#E8E2D5" stroke-width="1.8"/>
  <line x1="166" y1="58" x2="166" y2="20" stroke="#5FE09E" stroke-width="2.4" marker-end="url(#m-sd4-g)"/>
  <text x="176" y="34" fill="#5FE09E" font-size="12" font-family="monospace" font-weight="700">σy = +3σ</text>
  <line x1="255" y1="104" x2="212" y2="104" stroke="#FF5C52" stroke-width="2.4" marker-end="url(#m-sd4-r)"/>
  <text x="260" y="108" fill="#FF5C52" font-size="12" font-family="monospace" font-weight="700">σx = -σ</text>
  <line x1="88" y1="184" x2="115" y2="152" stroke="#6BC1F5" stroke-width="2.4" marker-end="url(#m-sd4-b)"/>
  <text x="34" y="198" fill="#6BC1F5" font-size="12" font-family="monospace" font-weight="700">σz = -2σ</text>
  <rect x="330" y="42" width="208" height="145" rx="8" fill="#181C22" stroke="#2D3542" stroke-width="1.5"/>
  <text x="345" y="68" fill="#F6BE5C" font-size="12" font-family="monospace" font-weight="700">εv = εx + εy + εz</text>
  <text x="345" y="92" fill="#E8E2D5" font-size="11" font-family="monospace">= [(1 - 2ν)/E] · (σx+σy+σz)</text>
  <text x="345" y="114" fill="#E8E2D5" font-size="11" font-family="monospace">= [(1 - 2ν)/E] · (-σ+3σ-2σ)</text>
  <text x="345" y="138" fill="#5FE09E" font-size="13" font-family="monospace" font-weight="700">= 0  →  ΔV = 0!</text>
  <text x="345" y="166" fill="#6BC1F5" font-size="10" font-family="monospace">E ve ν'dan bağımsız olarak</text>
  <text x="345" y="180" fill="#6BC1F5" font-size="10" font-family="monospace">toplam gerilme = 0 ise ΔV = 0</text>
</svg>`,
      anla: [
        ["\"Hacimsel şekil değiştirme\"", "Küçük deformasyonlarda birim hacim değişimi: ε<sub>v</sub> = ΔV / V = ε<sub>x</sub> + ε<sub>y</sub> + ε<sub>z</sub>."],
        ["\"Üç boyutlu Hooke yasası\"", "Üç denklemi alt alta topladığımızda (1 − 2ν)/E çarpanı ile (σ<sub>x</sub> + σ<sub>y</sub> + σ<sub>z</sub>) toplamı ortaya çıkar."],
        ["\"−σ, +3σ, −2σ\"", "Üç eksendeki gerilmelerin cebirsel toplamı sıfır olduğu için malzeme ne olursa olsun hacim korunur!"]
      ],
      tetikleyici: "Hacim değişimi (ΔV veya ε<sub>v</sub>) sorulduğunda tek tek kenar uzamalarını açmak yerine 3B Hooke'u topla: ε<sub>v</sub> = [(1 − 2ν)/E]·(σ<sub>x</sub> + σ<sub>y</sub> + σ<sub>z</sub>).",
      adimlar: [
        {
          soru: "1. Üç eksendeki birim şekil değiştirmeleri yazınız.",
          cevap: "<code>ε<sub>x</sub> = [−σ − ν·(3σ − 2σ)] / E = −σ(1 + ν) / E</code><br><code>ε<sub>y</sub> = [3σ − ν·(−σ − 2σ)] / E = 3σ(1 + ν) / E</code><br><code>ε<sub>z</sub> = [−2σ − ν·(−σ + 3σ)] / E = −2σ(1 + ν) / E</code>"
        },
        {
          soru: "2. Hacimsel birim şekil değiştirme ε<sub>v</sub> = ε<sub>x</sub> + ε<sub>y</sub> + ε<sub>z</sub> neden sıfırdır?",
          cevap: "Üçünü topla:<br><code>ε<sub>v</sub> = [(1 − 2ν) / E] · (σ<sub>x</sub> + σ<sub>y</sub> + σ<sub>z</sub>) = [(1 − 2ν) / E] · (−σ + 3σ − 2σ) = 0</code><br>Dolayısıyla <code>ΔV = V · ε<sub>v</sub> = 0</code> (malzeme E ve ν'dan bağımsız olarak hacim değiştirmez)."
        }
      ],
      sonuc: "ε<sub>v</sub> = 0 → ΔV = 0 (E ve ν ne olursa olsun hacim sabittir)",
      kagit: `3B Hooke yasası ile birim şekil değiştirmeler:
  εx = [-σ  - ν(3σ - 2σ)] / E
  εy = [3σ  - ν(-σ - 2σ)] / E
  εz = [-2σ - ν(-σ + 3σ)] / E

Toplam hacimsel birim şekil değiştirme:
  εv = ΔV / V = εx + εy + εz
  εv = [(1 - 2ν) / E] · (σx + σy + σz)
  εv = [(1 - 2ν) / E] · (-σ + 3σ - 2σ) = 0  →  ΔV = 0`,
      tuzak: "E ve ν verilmedi diye soruyu eksik sanmak! Toplam gerilme sıfır olduğu için (1 − 2ν)/E katsayısı sıfırla çarpılıp kaybolur."
    },

    SD5: {
      id: "SD5",
      kod: "SD5",
      grup: "hafta-7-8",
      kaynak: "Hafta 7–8 PDF · Örnek 5 (s.39–40)",
      baslik: "Alüminyum Plakada Daire Çapı ve Hacim Değişimi",
      etiketler: ["2B Hooke", "Daire Çapı", "Hacim Değişimi"],
      konuId: "k2",
      alistirmaId: "hooke-3d",
      soru: "350 × 350 × 18 mm boyutlu alüminyum levha yüzeyinde d = 200 mm çaplı bir daire çizilmiştir (AB çapı x yönünde, CD çapı z yönünde). Levha σ<sub>x</sub> = 85 MPa ve σ<sub>z</sub> = 150 MPa iki eksenli çekmeye maruzdur (σ<sub>y</sub> = 0). E = 70 GPa ve ν = 1/3 olduğuna göre: (a) AB çapındaki değişimi, (b) CD çapındaki değişimi, (c) kalınlıktaki değişimi, (d) plakanın hacim değişimini (ΔV) belirleyiniz.",
      svg: `<svg viewBox="0 0 560 230" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Alüminyum plakada çizili dairenin çap değişimleri">
  <defs>
    <marker id="m-sd5-r" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#FF5C52"/></marker>
    <marker id="m-sd5-b" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,1 L6,3.5 L0,6 Z" fill="#6BC1F5"/></marker>
  </defs>
  <rect x="0" y="0" width="560" height="230" rx="10" fill="#121519"/>
  <rect x="85" y="45" width="140" height="140" fill="rgba(107,193,245,0.10)" stroke="#E8E2D5" stroke-width="2"/>
  <circle cx="155" cy="115" r="46" fill="rgba(95,224,158,0.10)" stroke="#5FE09E" stroke-width="2"/>
  <line x1="109" y1="115" x2="201" y2="115" stroke="#FF5C52" stroke-width="1.6" stroke-dasharray="4 3"/>
  <line x1="155" y1="69" x2="155" y2="161" stroke="#6BC1F5" stroke-width="1.6" stroke-dasharray="4 3"/>
  <text x="112" y="110" fill="#FF5C52" font-size="11" font-family="monospace" font-weight="700">A</text>
  <text x="190" y="110" fill="#FF5C52" font-size="11" font-family="monospace" font-weight="700">B</text>
  <text x="159" y="80" fill="#6BC1F5" font-size="11" font-family="monospace" font-weight="700">C</text>
  <text x="159" y="156" fill="#6BC1F5" font-size="11" font-family="monospace" font-weight="700">D</text>
  <line x1="225" y1="115" x2="268" y2="115" stroke="#FF5C52" stroke-width="2.2" marker-end="url(#m-sd5-r)"/>
  <line x1="85" y1="115" x2="42" y2="115" stroke="#FF5C52" stroke-width="2.2" marker-end="url(#m-sd5-r)"/>
  <text x="232" y="102" fill="#FF5C52" font-size="11" font-family="monospace" font-weight="700">σx=85</text>
  <line x1="155" y1="45" x2="155" y2="15" stroke="#6BC1F5" stroke-width="2.2" marker-end="url(#m-sd5-b)"/>
  <line x1="155" y1="185" x2="155" y2="215" stroke="#6BC1F5" stroke-width="2.2" marker-end="url(#m-sd5-b)"/>
  <text x="166" y="28" fill="#6BC1F5" font-size="11" font-family="monospace" font-weight="700">σz=150</text>
  <text x="95" y="206" fill="#E8E2D5" font-size="11" font-family="monospace">350×350×18 mm | d=200 mm</text>
  <rect x="305" y="34" width="235" height="162" rx="8" fill="#181C22" stroke="#2D3542" stroke-width="1.5"/>
  <text x="320" y="58" fill="#E8E2D5" font-size="11" font-family="monospace">E = 70 GPa, ν = 1/3</text>
  <text x="320" y="79" fill="#FF5C52" font-size="11" font-family="monospace">(a) ΔD_AB = +0,100 mm</text>
  <text x="320" y="99" fill="#6BC1F5" font-size="11" font-family="monospace">(b) ΔD_CD = +0,3476 mm</text>
  <text x="320" y="119" fill="#F6BE5C" font-size="11" font-family="monospace">(c) Δt    = -0,0201 mm</text>
  <line x1="320" y1="132" x2="525" y2="132" stroke="#2D3542" stroke-width="1"/>
  <text x="320" y="152" fill="#E8E2D5" font-size="11" font-family="monospace">εv = 1,119×10⁻³</text>
  <text x="320" y="172" fill="#5FE09E" font-size="11" font-family="monospace" font-weight="700">(d) ΔV = +2467,5 mm³</text>
</svg>`,
      anla: [
        ["\"d = 200 mm daire (AB x, CD z)\"", "Daire gerilme altında elipse dönüşür: x eksenindeki çap ε<sub>x</sub> kadar, z eksenindeki çap ε<sub>z</sub> kadar değişir."],
        ["\"Kalınlıktaki değişim (y yönü)\"", "σ<sub>y</sub> = 0 olsa bile y yönünde birim kısalma SIFIR DEĞİLDİR! Poisson etkisi yüzünden levha incelir: ε<sub>y</sub> = −ν(σ<sub>x</sub> + σ<sub>z</sub>)/E."],
        ["\"Hacim değişimi ΔV\"", "Hem ε<sub>x</sub> + ε<sub>y</sub> + ε<sub>z</sub> toplamından hem de [(1 − 2ν)/E]·(σ<sub>x</sub> + σ<sub>z</sub>) formülünden aynı ε<sub>v</sub> bulunur."]
      ],
      tetikleyici: "Düzlem gerilme sorusunda \"kalınlık değişimi\" veya \"hacim değişimi\" istendiğinde σ<sub>y</sub> = 0 olmasına aldanıp ε<sub>y</sub> = 0 sanma; ε<sub>y</sub> = −(ν/E)·(σ<sub>x</sub> + σ<sub>z</sub>) mutlaka negatiftir!",
      adimlar: [
        {
          soru: "1. Üç yöndeki birim şekil değiştirmeler (ε<sub>x</sub>, ε<sub>y</sub>, ε<sub>z</sub>) nelerdir?",
          cevap: "<code>E = 70 000 MPa</code>, <code>ν = 1/3</code>:<br><code>ε<sub>x</sub> = [85 − (1/3)·150] / 70 000 = 35 / 70 000 = 5,000 × 10<sup>−4</sup></code><br><code>ε<sub>z</sub> = [150 − (1/3)·85] / 70 000 = 121,67 / 70 000 = 1,738 × 10<sup>−3</sup></code><br><code>ε<sub>y</sub> = −(1/3)·(85 + 150) / 70 000 = −78,33 / 70 000 = −1,119 × 10<sup>−3</sup></code>"
        },
        {
          soru: "2. (a) AB çapı, (b) CD çapı ve (c) kalınlıktaki değişim nedir?",
          cevap: "(a) <code>ΔD<sub>AB</sub> = 200 × 5,000 × 10<sup>−4</sup> = +0,100 mm</code><br>(b) <code>ΔD<sub>CD</sub> = 200 × 1,738 × 10<sup>−3</sup> = +0,3476 mm</code><br>(c) <code>Δt = 18 × (−1,119 × 10<sup>−3</sup>) = −0,0201 mm</code> (incelme)"
        },
        {
          soru: "3. (d) Plakanın hacim değişimi ΔV kaç mm³'tür?",
          cevap: "<code>ε<sub>v</sub> = ε<sub>x</sub> + ε<sub>y</sub> + ε<sub>z</sub> = (0,500 − 1,119 + 1,738) × 10<sup>−3</sup> = 1,119 × 10<sup>−3</sup></code><br><code>V<sub>0</sub> = 350 × 350 × 18 = 2 205 000 mm³</code><br><code>ΔV = V<sub>0</sub> · ε<sub>v</sub> = 2 205 000 × 1,119 × 10<sup>−3</sup> = +2467,5 mm³</code>"
        }
      ],
      sonuc: "(a) +0,100 mm &nbsp;|&nbsp; (b) +0,3476 mm &nbsp;|&nbsp; (c) −0,0201 mm &nbsp;|&nbsp; (d) ΔV = +2467,5 mm³",
      kagit: `Verilenler: σx = 85 MPa, σz = 150 MPa, σy = 0, E = 70 000 MPa, ν = 1/3

1) Birim şekil değiştirmeler:
   εx = [85 - (1/3)150] / 70 000 = +5,000×10⁻⁴
   εz = [150 - (1/3)85] / 70 000 = +1,738×10⁻³
   εy = -(1/3)(85 + 150) / 70 000 = -1,119×10⁻³

2) Boyut değişimleri:
   (a) ΔD_AB = 200 × 5,000×10⁻⁴ = +0,100 mm
   (b) ΔD_CD = 200 × 1,738×10⁻³ = +0,3476 mm
   (c) Δt    = 18  × (-1,119×10⁻³) = -0,0201 mm

3) Hacim değişimi:
   εv = εx + εy + εz = 1,119×10⁻³
   V0 = 350 × 350 × 18 = 2 205 000 mm³
   (d) ΔV = 2 205 000 × 1,119×10⁻³ = +2467,5 mm³`,
      tuzak: "Hacim değişimini sadece yüzey alanı değişimi (ε<sub>x</sub> + ε<sub>z</sub>) sanıp kalınlık büzülmesini (ε<sub>y</sub>) atlamak ΔV'yi tam iki katı yanlış çıkarır! (ε<sub>x</sub> + ε<sub>z</sub> = 2,238×10<sup>−3</sup> iken ε<sub>y</sub> = −1,119×10<sup>−3</sup> yarısını geri alır)."
    }
  };
})();

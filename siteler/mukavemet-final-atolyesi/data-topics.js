(function () {
  "use strict";

  window.VIZE_KOPRUSU = {
    kicker: "Vize Köprüsü · Hızlı Hatırlatma",
    title: "Vizeden Finale Taşıyacağın 4 Temel",
    lead: "Vize soruları zaten Mukavemet Atlası ve Soru Atölyesi'nde; burada final problemlerinin doğrudan üstüne kurulduğu 4 çekirdek araç ve Son Ders Prob. 1–3 hızlı özeti yer alır.",
    simId: "sim-vize-kopru",
    cards: [
      {
        etiket: "Temel 01 · Eksenel Yük",
        bas: "Eksenel Gerilme & Uzama",
        ozet: "Çubuğu boyuna çekersen (+) uzar, basarsan (−) kısalır. Kesit alanına bölünen kuvvet gerilmeyi, rijitliğe (A·E) bölünen etki ise boy değişimini verir.",
        formul: "σ = F / A   |   δ = F·L / (A·E)   (Çekme +, Basma −)"
      },
      {
        etiket: "Temel 02 · Pimler",
        bas: "Tek vs Çift Kesme Pimler",
        ozet: "Pim tek düzlemden makaslanıyorsa yükü 1 kesit alanı taşır; iki yanlı çatal (clevis) içinde sıkışmışsa yük 2 kesit alanına bölünür.",
        formul: "Tek kesme: τ = V / A   |   Çift kesme: τ = V / (2A)   |   A = πd²/4"
      },
      {
        etiket: "Temel 03 · Tasarım Kuralı",
        bas: "Emniyet Katsayısı & En Zayıf Halka",
        ozet: "İzin verilen gerilme, kopma gerilmesinin emniyet katsayısına bölümüdür. Sistemdeki tüm pim, çubuk ve şaftlar ayrı hesaplanır; en küçük P değeri sınırı belirler!",
        formul: "σ_em = σ_kopma / n   |   τ_em = τ_kopma / n   |   P_sistem = min(P₁, P₂, ...)"
      },
      {
        etiket: "Temel 04 · Statik & Uyum",
        bas: "Rijit Kiriş & Paralel Kompozit",
        ozet: "Rijit kiriş eğilmez, sadece döner: moment dengesi ΣM = 0 ve üçgen benzerliği δ₁/x₁ = δ₂/x₂ kurulur. Paralel blokta ise tüm parçalar aynı miktar kısalır.",
        formul: "Rijit kiriş: δ₁/x₁ = δ₂/x₂   |   Paralel blok: δ₁ = δ₂,  P = P₁ + P₂"
      }
    ],
    sonDersVizeOzeti: [
      {
        kod: "Son Ders P1",
        baslik: "ABC Kolu · Çift Kesmeli Pimler (A, B, D) ve BD Kolları",
        yontem: "ABC serbest cisim: P = (10/9)F_A, P = (10/19)F_BD. A pimi (d = 8 mm çift kesme): P = 3,72 kN; B/D pimleri (d = 12 mm çift kesme): P = 3,97 kN; iki BD kolu (20×8 mm basma): P = 14,04 kN.",
        sonuc: "P_em = 3,72 kN (belirleyici: A pimi çift kesme)"
      },
      {
        kod: "Son Ders P2",
        baslik: "Rijit ABC Kirişi · Pirinç BD + Alüminyum CE (δ_A ≤ 0,35 mm)",
        yontem: "ΣM_C = 0 → F_BD = 1,5P; ΣM_B = 0 → F_CE = 0,56P. δ_BD = 1,337×10⁻⁵·P, δ_CE = 0,256×10⁻⁵·P. Benzer üçgen dönme merkezi x = 188,84 mm.",
        sonuc: "P_max = 15,74 kN"
      },
      {
        kod: "Son Ders P3",
        baslik: "Kompozit Blok · Pirinç Çekirdek + İki Alüminyum Plaka (P = 450 kN)",
        yontem: "Aynı boyda kısalma: ε = P / (E_b·A_b + E_a·A_a) = 1,3393×10⁻³ (A_b = 2400 mm², A_a = 1200 mm²).",
        sonuc: "σ_pirinç = 140,6 MPa · σ_al = 93,75 MPa"
      }
    ]
  };

  window.TOPIC_GROUPS = [
    { id: "modA", baslik: "Modül A · Gerilme & Şekil Değiştirme", alt: "Hafta 5–8 PDF & P4", ids: ["k1", "k2", "k3"] },
    { id: "modB", baslik: "Modül B · Burulma & Şaftlar", alt: "Son Ders P7, P8, P9", ids: ["k4", "k5", "k6"] },
    { id: "modC", baslik: "Modül C · Kirişlerde Eğilme & V–M", alt: "Hafta 9–11 & P6", ids: ["k7", "k8"] },
    { id: "modD", baslik: "Modül D · Enine Kayma & Birleşik Yük", alt: "Hafta 12–13 & P5", ids: ["k9", "k10"] }
  ];

  window.TOPICS = [
    {
      id: "k1",
      no: "K1",
      grup: "modA",
      hafta: "Hafta 5–6",
      baslik: "Gerilme Dönüşümü & Mohr Çemberi",
      kisa: "Eğik düzlem gerilmeleri, asal düzlem ve maksimum kayma.",
      tekCumle: "Aynı malzeme noktasına farklı açıdan baktığında iç kuvvetlerin dağılımı değişir; Mohr çemberi tüm olası düzlemlerin gerilme haritasını tek dairede gösterir.",
      sims: [
        { id: "sim-mohr-lab", ipucu: "Açıyı çevir: gerçek elemanda θ dönerken Mohr çemberinde 2θ döndüğünü izle." },
        { id: "sim-asal-duzlem", ipucu: "Asal eksende τ = 0 iken, bundan 45° uzakta τ_max oluştuğunu gör." }
      ],
      kartlar: [
        {
          etiket: "İşaret Kuralı",
          bas: "Normal & Kayma İşaretleri",
          acik: "Normal gerilmede çekme (+), basma (−) alınır. Mohr çemberinde ise sağ yüzeydeki τ_xy elemanı saat yönünde (CW) çeviriyorsa üst yarıda (+), saat yönü tersinde (CCW) çeviriyorsa alt yarıda (−) işaretlenir.",
          formul: "Çekme (+) · Basma (−) · Sağ yüz CW → üst (+)"
        },
        {
          etiket: "Geometri Bağıntısı",
          bas: "Gerçekte θ ↔ Çemberde 2θ",
          acik: "Birbirine 90° dik x ve y yüzeyleri, Mohr çemberinde 180° karşı uçlarda durur. Bu yüzden gerçek elemanı θ döndürmek, çember yarıçapını aynı yönde 2θ döndürmektir.",
          formul: "Asal düzlem (θ_p) ile τ_max düzlemi arası: gerçekte 45°, çemberde 90°"
        },
        {
          etiket: "Özel Durumlar",
          bas: "1. Değişmez & Hidrostatik Basınç",
          acik: "Hangi açıya dönersen dön iki dik normal gerilmenin toplamı değişmez. Üç eksende eşit basınç (σ_x = σ_y = σ_z = −p) varsa çember yarıçapı sıfırdır; tek noktaya çöker ve hiç kayma oluşmaz.",
          formul: "σ_x' + σ_y' = σ_x + σ_y = I₁   |   Hidrostatik: R = 0 → τ_max = 0"
        }
      ],
      zincir: [
        { n: "01", bas: "İşaretleri Sabitle", acik: "σ_x ve σ_y için çekme (+), basma (−) yaz. Sağ yüzdeki τ_xy elemanı saat yönünde çeviriyorsa X noktasının ordinatını +τ_xy, tersiyse −τ_xy al. (Analitik dönüşüm denklemlerinde ise θ CCW pozitif olup +τ_xy sağ yüzde yukarı/+y yani CCW yönündedir; Mohr çemberinde CW üst yarıya çizildiği için dönüş yönünü çemberde X noktasından hedef düzleme doğru doğrudan oku.)" },
        { n: "02", bas: "Merkez ve Yarıçapı Bul", acik: "Çember merkezi OM = (σ_x + σ_y)/2 ve yarıçap R = √[((σ_x − σ_y)/2)² + τ_xy²] değerlerini hesapla." },
        { n: "03", bas: "Asal ve Max Kayma Değerlerini Oku", acik: "En sağ nokta σ₁ = OM + R, en sol nokta σ₂ = OM − R (buralarda τ = 0). En tepe nokta τ_max = R olup bu düzlemde normal gerilme σ_ort = OM'dir." },
        { n: "04", bas: "İstenen θ Açısına Dön", acik: "tan(2θ_p) = 2τ_xy / (σ_x − σ_y) ile asal açıyı bul veya X noktasından gerçek dönme yönünde 2θ ilerleyip σ_x', σ_y', τ_x'y' koordinatlarını yaz." }
      ],
      formuller: [
        {
          bas: "Mohr Çemberi Merkezi & Yarıçapı",
          ifade: "σ_ort = (σ_x + σ_y) / 2   |   R = √[ ((σ_x − σ_y)/2)² + τ_xy² ]",
          not: "σ₁ = σ_ort + R,  σ₂ = σ_ort − R,  τ_max = R"
        },
        {
          bas: "Genel Dönüşüm Denklemleri",
          ifade: "σ_x' = σ_ort + ((σ_x − σ_y)/2)·cos(2θ) + τ_xy·sin(2θ)   |   τ_x'y' = −((σ_x − σ_y)/2)·sin(2θ) + τ_xy·cos(2θ)",
          not: "θ açısı x ekseninden CCW yönde pozitif alınır ve analitik formülde +τ_xy sağ yüzde yukarı (+y, CCW) yönündedir (Mohr çemberinde ise CW üst yarıya çizilir; dönüş yönünü çemberde X'ten hedef düzleme doğrudan oku). σ_y' = σ_x + σ_y − σ_x'."
        }
      ],
      kanca: "Bunu unutma: Çemberin en sağ ve en sol noktaları asal gerilmelerdir (τ = 0); en tepe ve en dip noktaları ise τ_max düzlemidir ve orada normal gerilme sıfır DEĞİL, σ_ort = (σ_x+σ_y)/2 değerindedir!",
      tuzak: "Sınav tuzağı: Eğik düzlem sorusunda verilen açıyı formüle doğrudan θ diye koyup 2 ile çarpmayı unutmak ve Y yüzündeki kayma okunu çemberde X ile aynı yönde işaretleyip merkezin simetrisini bozmak!",
      ilgiliSorular: ["GA1", "GA2", "GA3", "GA4", "GA5"],
      ilgiliAlistirma: "mohr-asal",
      quiz: [
        {
          q: "Bir elemanda asal düzlemler ile maksimum kayma gerilmesi (τ_max) düzlemi arasındaki açı gerçekte kaç derecedir?",
          siklar: ["90°", "45°", "22,5°"],
          dogru: 1,
          aciklama: "Mohr çemberinde asal uçlar (yatay eksen) ile τ_max noktası (düşey tepe) arası 90°'dir; gerçek elemanda açı yarısı olduğu için 45° olur."
        },
        {
          q: "σ_x = 80 MPa, σ_y = −20 MPa ve τ_xy = 0 ise maksimum düzlem içi kayma gerilmesi τ_max ve bu düzlemdeki normal gerilme kaçtır?",
          siklar: ["τ_max = 50 MPa, σ_ort = 30 MPa", "τ_max = 30 MPa, σ_ort = 50 MPa", "τ_max = 50 MPa, σ_ort = 0 MPa"],
          dogru: 0,
          aciklama: "σ_ort = (80 + (−20))/2 = 30 MPa. Yarıçap R = (80 − (−20))/2 = 50 MPa = τ_max."
        }
      ]
    },
    {
      id: "k2",
      no: "K2",
      grup: "modA",
      hafta: "Hafta 7–8 & P4",
      baslik: "Genelleştirilmiş Hooke, Poisson & Hacim Değişimi",
      kisa: "3B gerilme-şekil değiştirme, sınır şartları ve köşegen uzaması.",
      tekCumle: "Malzemeyi bir yönde çektiğinde yanlardan otomatik olarak incelir; 3B Hooke yasası, üç eksendeki çekme ve yan etkilerin üst üste toplanmasından ibarettir.",
      sims: [
        { id: "sim-hooke-3d", ipucu: "σ_x, σ_y, σ_z yüklerini ve Poisson oranı ν'yü değiştirip blok boyutlarının nasıl inceldiğini izle." }
      ],
      kartlar: [
        {
          etiket: "Poisson Etkisi",
          bas: "Enine İncelme & ν Sınırları",
          acik: "Çekilen çubuk enine daralır; bu yüzden Poisson oranı tanımında eksi işareti vardır. Tüm izotropik kararlı malzemelerde ν değeri 0 ile 0,5 arasındadır (çelik ~0,30; kauçuk ~0,50).",
          formul: "ν = −ε_enine / ε_boyuna   |   0 ≤ ν ≤ 0,5"
        },
        {
          etiket: "Sınır Koşulları",
          bas: "Düzlem Şekil Değiştirme vs Rijit Oyuk",
          acik: "Kalın bir parça z yönünde kıpırdayamıyorsa ε_z = 0 olur ve duvar buna karşı σ_z = ν(σ_x+σ_y) tepkisi üretir. Blok x ve z yönlerinde rijit oyuk içindeyse ε_x = ε_z = 0 yazılır.",
          formul: "ε_z = 0 → σ_z = ν(σ_x + σ_y)   |   Oyukta: ε_x = ε_z = 0"
        },
        {
          etiket: "P4 Köşegeni",
          bas: "Hacimsel Değişim & Köşegen Uzaması",
          acik: "Hacimsel birim şekil değiştirme üç eksendeki birim uzamaların toplamıdır; ν = 0,5 iken hacim hiç değişmez. Köşegen uzamasında ilk boy a,b ve son boy (a+δ_x), (b+δ_z) Pisagor ile fark alınır.",
          formul: "ε_v = (1−2ν)(σ_x+σ_y+σ_z)/E   |   AC₀ = √(a²+b²),  AC₁ = √((a+δ_x)²+(b+δ_z)²)"
        }
      ],
      zincir: [
        { n: "01", bas: "Bilinen ve Kısıtlı Eksenleri Ayır", acik: "Hangi eksende gerilme biliniyor, hangi eksende hareket sıfır (rijit duvar / oyuk: ε = 0) önce bunu listele." },
        { n: "02", bas: "3B Hooke Denklemlerini Kur", acik: "Her eksen için ε_i = [σ_i − ν(σ_j + σ_k)] / E (+ αΔT varsa ekle) yaz; ε = 0 olan eksenden bilinmeyen σ tepkisini çöz." },
        { n: "03", bas: "Boyut Değişimlerini Hesapla", acik: "Bulduğun birim uzamaları başlangıç boyutlarıyla çarp: δ_x = ε_x·a, δ_y = ε_y·h, δ_z = ε_z·b." },
        { n: "04", bas: "Hacim veya Köşegen İstendiyse Tamamla", acik: "ΔV = ε_v·V₀ veya Δ(AC) = √((a+δ_x)²+(b+δ_z)²) − √(a²+b²) bağıntısıyla sonuca git." }
      ],
      formuller: [
        {
          bas: "3B Genelleştirilmiş Hooke Yasası",
          ifade: "ε_x = [σ_x − ν(σ_y + σ_z)] / E + αΔT",
          not: "y ve z yönleri simetrik olarak x, y, z döndürülerek yazılır."
        },
        {
          bas: "Hacimsel Şekil Değiştirme",
          ifade: "ε_v = ΔV / V₀ = ε_x + ε_y + ε_z = [(1 − 2ν) / E] · (σ_x + σ_y + σ_z)",
          not: "Basma gerilmelerini eksi (−) girmeyi unutma; hacim küçülüyorsa ε_v < 0 çıkar."
        }
      ],
      kanca: "Bunu unutma: Serbest bir yönde gerilme sıfırdır (σ = 0) ama şekil değiştirme sıfır DEĞİLDİR (Poisson yüzünden şişer/incelir). Rijit duvarlı yönde ise şekil değiştirme sıfırdır (ε = 0) ama duvar tepki gerilmesi (σ ≠ 0) doğar!",
      tuzak: "Sınav tuzağı (P4!): Basma gerilmelerini formüle artı yazmak ve birimleri karıştırmak! MPa = N/mm² cinsinden çalışıyorsan E'yi de GPa yerine MPa (×10³) gir: örneğin 200 GPa = 200.000 MPa.",
      ilgiliSorular: ["F1", "SD3", "SD4", "SD5"],
      ilgiliAlistirma: "hooke-3d",
      quiz: [
        {
          q: "Bir blok z yönünde iki rijit duvar arasında sıkıştırılıp serbest kalması engellenmişse hangi koşul geçerlidir?",
          siklar: ["σ_z = 0 ve ε_z ≠ 0", "ε_z = 0 ve σ_z = ν(σ_x + σ_y)", "ε_z = 0 ve σ_z = 0"],
          dogru: 1,
          aciklama: "Rijit duvar z yönünde uzamaya izin vermez (ε_z = 0), bu yüzden 3B Hooke denkleminden σ_z = ν(σ_x + σ_y) duvar tepkisi çıkar."
        },
        {
          q: "Poisson oranı ν = 0,5 olan ideal kauçuk bir blok hidrostatik basınca maruz kalırsa hacmi nasıl değişir?",
          siklar: ["Hacmi artar", "Hacmi yarıya iner", "Hacmi değişmez (ε_v = 0)"],
          dogru: 2,
          aciklama: "ε_v = (1 − 2ν)(σ_x+σ_y+σ_z)/E formülünde ν = 0,5 konursa (1 − 2×0,5) = 0 olur; malzeme sıkıştırılamaz."
        }
      ]
    },
    {
      id: "k3",
      no: "K3",
      grup: "modA",
      hafta: "Hafta 7–8",
      baslik: "Kayma Modülü (G), Hacimsel Modül (K) & Strain Gauge",
      kisa: "Açısal kayma, elastik sabit üçlüsü (E, G, K) ve Wheatstone köprüsü.",
      tekCumle: "Normal gerilme bloğun boyunu değiştirirken kayma gerilmesi dik açıları yamultur; üç elastik sabit (E, G, K) ise tek bir ν üzerinden birbirine kilitlidir.",
      sims: [
        { id: "sim-kayma-modulu", ipucu: "Yatay kayma kuvvetini artırıp dikdörtgen bloğun γ açısıyla paralelkenara dönüşmesini izle." },
        { id: "sim-strain-gauge", ipucu: "Çeyrek, Yarım ve Tam köprü seçip aktif dirençlerin köprü çıkış gerilimini nasıl büyüttüğünü gör." }
      ],
      kartlar: [
        {
          etiket: "Basit Kayma",
          bas: "Kayma Gerilmesi & Açısı",
          acik: "Blok yüzeyine paralel τ gerilmesi 90°'lik köşeyi γ radyan kadar daraltır. Küçük açılarda tan(γ) ≈ γ = δ/L kabulü geçerlidir.",
          formul: "τ = G · γ   |   γ ≈ tan(γ) = δ / L  (radyan)"
        },
        {
          etiket: "Elastik Sabitler",
          bas: "E, G, K ve ν Bağıntısı",
          acik: "İzotropik malzemede sadece iki sabit bağımsızdır (örneğin E ve ν). Kayma modülü G ve hacimsel modül K buradan çıkar; ν → 0,5 iken K → ∞ (sıkıştırılamaz) olur.",
          formul: "G = E / [2(1 + ν)]   |   K = E / [3(1 − 2ν)]"
        },
        {
          etiket: "Ölçüm Devresi",
          bas: "Wheatstone Köprü Tipleri",
          acik: "Strain gauge direnci uzadıkça artar (ΔR/R = GF·ε). Çeyrek köprü tek aktif dirençle basit ölçüm yapar; Yarım köprü (komşu kollarda R1, R2) ısıl/eğilme gürültüsünü iptal eder; Tam köprü (R1..R4) en yüksek hassasiyeti verir.",
          formul: "Çeyrek: 1 aktif · Yarım: 2 aktif (ısı iptali) · Tam: 4 aktif (4× çıkış)"
        }
      ],
      zincir: [
        { n: "01", bas: "Kayma Açısını Radyana Çevir", acik: "δ/L verilmişse γ = δ/L yaz; açı derece verilmişse mutlaka radyan (× π/180) yap." },
        { n: "02", bas: "Eksik Elastik Sabiti Türet", acik: "E ve ν verilip G isteniyorsa G = E/[2(1+ν)], hidrostatik basınç ve ΔV/V₀ verilmişse K = −p / ε_v kullan." },
        { n: "03", bas: "Gerilme veya Yer Değiştirmeyi Çöz", acik: "τ = G·γ veya δ = τ·L / G ile kayma yer değiştirmesini hesapla." },
        { n: "04", bas: "Köprü Sorularında Aktif Kolları Say", acik: "Çeyrek köprüde ΔV/V_ex = (GF·ε)/4, tam köprüde iki çekme + iki basma gauge ile 4 kat sinyal (GF·ε) elde edildiğini hatırla." }
      ],
      formuller: [
        {
          bas: "Kayma Hooke Yasası & Elastik İlişki",
          ifade: "τ = G · γ   |   G = E / [2(1 + ν)]",
          not: "Çelik için ν ≈ 0,30 olduğundan G ≈ 0,385·E çıkar (her zaman E/3 ile E/2 arasındadır)."
        },
        {
          bas: "Hacimsel Modül (Bulk Modulus)",
          ifade: "K = −p / ε_v = E / [3(1 − 2ν)]",
          not: "p dış hidrostatik basınç (+) olduğunda hacim küçüldüğü için ε_v = −p/K negatif çıkar."
        }
      ],
      kanca: "Bunu unutma: Kayma şekil değiştirmesi γ her zaman RADYAN cinsindendir ve birimsizdir. Ayrıca izotropik malzemede G hiçbir zaman E/2'den büyük olamaz (çünkü ν ≥ 0 için 2(1+ν) ≥ 2)!",
      tuzak: "Sınav tuzağı: Yarım köprü ile Tam köprüyü karıştırmak! Tek taraflı sıcaklık kompanzasyonu veya eğilme ayrıştırması için 2 aktif dirençli Yarım Köprü yeterlidir; 4 aktif dirençli Tam Köprü hem sıcaklık iptali hem maksimum çıkış sağlar.",
      ilgiliSorular: ["SD1", "SD2"],
      ilgiliAlistirma: "kayma-G",
      quiz: [
        {
          q: "E = 210 GPa ve ν = 0,30 olan çeliğin kayma modülü G yaklaşık kaç GPa'dır?",
          siklar: ["80,8 GPa", "105,0 GPa", "161,5 GPa"],
          dogru: 0,
          aciklama: "G = 210 / [2 × (1 + 0,30)] = 210 / 2,6 = 80,77 ≈ 80,8 GPa."
        },
        {
          q: "Hem sıcaklık etkisini iptal etmek hem de en yüksek köprü çıkış duyarlılığını almak için hangi Wheatstone bağlantısı seçilir?",
          siklar: ["Çeyrek köprü (1 aktif)", "Tam köprü (4 aktif)", "Açık köprü (aktif yok)"],
          dogru: 1,
          aciklama: "4 aktif strain gauge kullanan Tam Köprü (Full Bridge), karşıt kollardaki eşit yönlü ısıl değişimleri iptal eder ve çeyrek köprüye göre 4 kat sinyal üretir."
        }
      ]
    },
    {
      id: "k4",
      no: "K4",
      grup: "modB",
      hafta: "Son Ders P7–P9",
      baslik: "Burulma Temelleri: Tork, Kayma Gerilmesi & Burulma Açısı",
      kisa: "Dolu ve boşluklu şaftlarda τ_max, polar atalet momenti J ve φ.",
      tekCumle: "Bir şaftı burktuğunda tam merkezdeki nokta hiç dönmez (τ = 0), en dış yüzeydeki lifler ise en çok kayar ve ilk oradan kırılır (τ_max = T·c / J).",
      sims: [
        { id: "sim-burulma-temel", ipucu: "Dolu vs Boşluklu şaft arasında geçiş yap: iç çekirdeği boşaltınca ağırlık düşerken J'nin çok az düştüğünü gör." }
      ],
      kartlar: [
        {
          etiket: "Dağılım Mantığı",
          bas: "Merkezden Dışa Doğrusal Artış",
          acik: "Dairesel şaftta kesit düzlem kalır ve yarıçap doğru gibi döner. Bu nedenle kayma gerilmesi merkezde sıfır, yarıçap r ile doğru orantılı artarak dış yüzeyde (r = c) tepe yapar.",
          formul: "τ(r) = T·r / J   |   τ_max = T·c / J"
        },
        {
          etiket: "Kesit Geometrisi",
          bas: "Dolu vs Boşluklu Polar Atalet (J)",
          acik: "Polar atalet momenti J, kesitin burulmaya karşı geometrik direncidir. Dolu şaftta yarıçapın 4. kuvvetiyle artar; merkezdeki malzeme çok az tork taşıdığı için içi boş boru aynı ağırlıkta çok daha dayanıklıdır.",
          formul: "Dolu: J = πd⁴/32 = πc⁴/2   |   Boşluklu: J = π(D⁴−d⁴)/32"
        },
        {
          etiket: "Açısal Esneme",
          bas: "Burulma Açısı φ (Radyan!)",
          acik: "Şaftın bir ucunun diğer ucuna göre dönme açısı T ve boy L ile artar, burulma rijitliği (J·G) ile azalır. Formül sonucu daima RADYAN çıkar.",
          formul: "φ = T·L / (J·G)  [rad]   |   φ° = φ · (180 / π)"
        }
      ],
      zincir: [
        { n: "01", bas: "İç Tork T(x) Değerini Kes", acik: "Şaftı ilgilenilen bölgeden kesip sağ el kuralıyla o kesitten geçen net tork T'yi N·mm (veya N·m) olarak belirle." },
        { n: "02", bas: "Polar Atalet Momenti J'yi Hesapla", acik: "Dolu ise J = πd⁴/32, boşluklu ise J = π(D⁴−d⁴)/32 (D ve d çaplarına dikkat, yarıçap c = D/2)." },
        { n: "03", bas: "Maksimum Kayma Gerilmesini Bul", acik: "τ_max = T·(D/2) / J yaz; dolu şaftta kısayol olarak doğrudan τ_max = 16T / (πd³) kullanabilirsin." },
        { n: "04", bas: "Burulma Açısını Dereceye Çevir", acik: "φ = T·L / (J·G) ile radyan cinsinden açıyı bul; soru derece istiyorsa 180/π ile çarp." }
      ],
      formuller: [
        {
          bas: "Burulma Gerilmesi & Dolu Şaft Kısayolu",
          ifade: "τ_max = T·c / J   |   Dolu kesit: τ_max = 16·T / (π·d³)",
          not: "Boşluklu kesitte iç yüzeydeki kayma gerilmesi τ_min = τ_max · (d / D) ile bulunur."
        },
        {
          bas: "Elastik Burulma Açısı",
          ifade: "φ = T·L / (J·G)",
          not: "T [N·mm], L [mm], J [mm⁴], G [MPa = N/mm²] girersen φ doğrudan birimsiz RADYAN çıkar."
        }
      ],
      kanca: "Bunu unutma: Atalet momentinde çapın DÖRDÜNCÜ kuvveti vardır (D⁴ − d⁴)! Sakın (D − d)⁴ yazma. Ayrıca boşluklu şaftta çapı 2 katına çıkarmak J'yi 16 kat büyütür!",
      tuzak: "Sınav tuzağı: 1) Torku N·m alıp boyu mm, G'yi MPa girmek (1 kN·m = 10⁶ N·mm dönüşümünü unutma!), 2) J yerine eğilme atalet momenti I = πd⁴/64 koymak (J = 2·I'dır!), 3) φ radyan sonucunu derece sanmak.",
      ilgiliSorular: ["F2"],
      ilgiliAlistirma: "burulma-bosluklu",
      quiz: [
        {
          q: "Dış çapı D = 40 mm olan dolu bir şaftın içine d = 20 mm delik açılırsa polar atalet momenti J yüzde kaç azalır?",
          siklar: ["%50 azalır", "%25 azalır", "%6,25 azalır"],
          dogru: 2,
          aciklama: "d/D = 1/2 olduğu için (d/D)⁴ = (1/2)⁴ = 1/16 = %6,25! Kesit alanı %25 azalırken burulma dayanımı J sadece %6,25 düşer."
        },
        {
          q: "τ_max = 16T / (πd³) kısayol formülü hangi kesit için doğrudur?",
          siklar: ["Sadece dolu dairesel kesitler", "Hem dolu hem boşluklu kesitler", "Dikdörtgen kesitler"],
          dogru: 0,
          aciklama: "J = πd⁴/32 ve c = d/2 yalnız dolu dairede sadeleşip 16T/(πd³) verir; boşluklu boruda J = π(D⁴−d⁴)/32 kullanılmak zorundadır."
        }
      ]
    },
    {
      id: "k5",
      no: "K5",
      grup: "modB",
      hafta: "Son Ders P7 & P8",
      baslik: "Seri & Hiperstatik Kompozit Şaftlar",
      kisa: "Uç uca seri şaftlar (P7) ve eş merkezli paralel kompozit şaftlar (P8).",
      tekCumle: "Seri şaftlar zincir halkası gibidir (aynı tork geçer, açılar toplanır); paralel/kompozit şaftlar ise el ele tutuşmuş iki kardeş gibidir (aynı açı dönerler, torku rijitlikleri oranında paylaşırlar).",
      sims: [
        { id: "sim-burulma-kompozit", ipucu: "Seri vs Paralel Kompozit moduna geçip tork paylaşımı T₁/T₂ = (G₁J₁)/(G₂J₂) oranını izle." }
      ],
      kartlar: [
        {
          etiket: "Seri Bağlantı (P7)",
          bas: "Uç Uca Ekli Farklı Çap/Malzeme",
          acik: "Bir ucundan sabitlenip diğer ucundan T torkuyla döndürülen seri şaftta (AB + BC) iki parçadan da aynı tork geçer (dış arada tork yoksa). Toplam uç dönmesi parçaların açılarının toplamıdır.",
          formul: "T₁ = T₂ = T   |   φ_toplam = φ₁ + φ₂ = Σ (T_i·L_i / (G_i·J_i))"
        },
        {
          etiket: "Paralel Kompozit (P8)",
          bas: "Çekirdek + Ceket (Hiperstatik)",
          acik: "İçte çelik çekirdek, dışta alüminyum boru uçlardan birbirine kaynaklıysa toplam tork ikisine bölünür. İki parça aynı boyda ve birlikte dönmek zorunda olduğu için burulma açıları eşittir.",
          formul: "Denge: T = T₁ + T₂   |   Uyum: φ₁ = φ₂ → T₁/(G₁J₁) = T₂/(G₂J₂)"
        },
        {
          etiket: "Emniyet Kontrolü",
          bas: "İki Ayrı Gerilme Sınırı",
          acik: "Paralel şaftta çelik ve alüminyum farklı τ_em sınırlarına sahiptir. T_toplam cinsinden hem T₁ hem T₂ bulunup ayrı ayrı her iki malzemenin τ_em limitine göre T_max hesaplanır; küçük olan seçilir!",
          formul: "T_izin = min(T_izin(malz.1), T_izin(malz.2), T_izin(φ_limit))"
        }
      ],
      zincir: [
        { n: "01", bas: "Bağlantı Tipini Tanı", acik: "Uç uca mı ekli (Seri: φ_top = Σφ_i), yoksa eş merkezli iç içe / iki ucu ankastre mi (Paralel: φ₁ = φ₂) karar ver." },
        { n: "02", bas: "Denge + Geometrik Uyumu Yaz", acik: "Paralel kompozitte (P8) T₁ + T₂ = T ve φ₁ = φ₂ denklemlerinden T₁ = T·(G₁J₁)/(G₁J₁+G₂J₂) oranını çıkar." },
        { n: "03", bas: "Her Malzeme İçin İzin Verilen T'yi Bul", acik: "τ₁ = T₁·c₁/J₁ ≤ τ_em1 ve τ₂ = T₂·c₂/J₂ ≤ τ_em2 koşullarından ayrı ayrı iki T değeri hesapla." },
        { n: "04", bas: "Açı Sınırı Varsa Kontrol Et & Minimumu Seç", acik: "Soru φ ≤ φ_max limiti veriyorsa ondan da bir T değeri bul; en küçük T sistemin güvenli torkudur." }
      ],
      formuller: [
        {
          bas: "Paralel Kompozit Tork Paylaşımı",
          ifade: "T₁ = T · [ G₁·J₁ / (G₁·J₁ + G₂·J₂) ]   |   T₂ = T · [ G₂·J₂ / (G₁·J₁ + G₂·J₂) ]",
          not: "Son Ders P8'de L₁ = L₂ olduğu için L sadeleşir; boylar farklıysa (iki ucu ankastre şaft gibi) G·J/L oranına göre paylaşılır!"
        },
        {
          bas: "Seri Şaft Toplam Burulma Açısı",
          ifade: "φ_toplam = Σ ( T_i · L_i / (G_i · J_i) )",
          not: "Arada zıt yönlü dış tork varsa kesim yönteminde T_i işaretine (+ / −) dikkat et."
        }
      ],
      kanca: "Bunu unutma: Eş merkezli kompozit şaftta (P8) dış ceketin τ_em'si çok yüksek olsa bile iç çekirdeğin τ_max'ı tam arayüzeyde (r = r_çekirdek) hesaplanır ve ceketle aynı malzemeden DEĞİLDİR — hangi parça önce limitine ulaşırsa T_max'ı o belirler!",
      tuzak: "Sınav tuzağı (P8!): Alüminyum ceketin polar atalet momentini hesaplarken içi boş halka yerine dolu daire J = πD⁴/32 almak! Ceket sadece dış çap D ile iç çap d arasındadır: J_ceket = π(D⁴ − d⁴)/32.",
      ilgiliSorular: ["F2", "F3"],
      ilgiliAlistirma: "burulma-kompozit",
      quiz: [
        {
          q: "Eşit boylu çelik çekirdek (G_ç·J_ç) ve pirinç dış boru (G_p·J_p) uçlardan birbirine sabitlenip burulduğunda hangisi kesinlikle eşittir?",
          siklar: ["İki parçadaki maksimum kayma gerilmesi τ_max", "İki parçanın taşıdığı tork T_ç = T_p", "İki parçanın burulma açısı φ_ç = φ_p"],
          dogru: 2,
          aciklama: "Uçlar birlikte dönmek zorunda olduğu için geometrik uyum gereği φ_ç = φ_p eşittir; torklar rijitlik (G·J) oranında paylaşılır."
        },
        {
          q: "Uç uca kaynaklı iki seri şaftın (AB ve BC) serbest ucuna 500 N·m tork uygulanıyor. İki parçada da aynı olan büyüklük nedir?",
          siklar: ["İç tork T = 500 N·m", "Burulma açısı φ", "Maksimum kayma gerilmesi τ_max"],
          dogru: 0,
          aciklama: "Arada başka dış tork yoksa seri bağlı kesitlerin her birinden aynı T = 500 N·m tork geçer; açılar ise toplanır."
        }
      ]
    },
    {
      id: "k6",
      no: "K6",
      grup: "modB",
      hafta: "Son Ders P9",
      baslik: "Dişli Çarklı Şaftlar & Güç İletimi",
      kisa: "P = 2πfT güç-tork bağıntısı, dişli oranı ve motor şaftına indirgeme.",
      tekCumle: "Dişli çarklar enerjiyi yoktan var etmez: küçük dişliden büyük dişliye geçerken devir düşer ama aynı güçle tork dişli yarıçapı oranında katlanır.",
      sims: [
        { id: "sim-disli-guc", ipucu: "Dişli yarıçaplarını (r_B, r_C) ve motor frekansını değiştir; şaft torkları ve izin verilen maksimum gücü izle." }
      ],
      kartlar: [
        {
          etiket: "Güç – Tork – Devir",
          bas: "P = T·ω = 2π·f·T",
          acik: "Bir şaftın ilettiği güç, üzerindeki tork ile açısal hızın çarpımıdır. Aynı güçte devir (f veya rpm) artarsa şafta binen tork azalır; düşük devir yüksek tork demektir!",
          formul: "P = 2π · f · T  [Watt]   |   f [Hz] = n [rpm] / 60"
        },
        {
          etiket: "Dişli Teması",
          bas: "Teğetsel Kuvvet Eşitliği",
          acik: "Birbirine geçen B ve C dişlilerinin temas noktasında etki-tepki gereği teğetsel kuvvet F_t aynıdır. Bu yüzden torklar yarıçapla (veya diş sayısıyla) doğru orantılı büyür.",
          formul: "F_t = T_B / r_B = T_C / r_C  →  T_C = T_B · (r_C / r_B)"
        },
        {
          etiket: "İndirgeme Yöntemi (P9)",
          bas: "Tüm Limitleri Tek Şafta Taşı",
          acik: "Motor şaftı (AB) ve çıkış şaftı (CD) farklı τ_em veya çaplara sahip olabilir. Önce her şaftın kendi taşıyabileceği T_şaft bulunur; sonra CD'nin limiti dişli oranıyla AB'ye indirgenip küçüğü seçilir!",
          formul: "T_AB(CD'den) = T_CD_max · (r_B / r_C)   |   P_max = 2π·f_motor·min(T_AB)"
        }
      ],
      zincir: [
        { n: "01", bas: "Frekansı Hz'e Çevir", acik: "Devir rpm (devir/dk) olarak verilmişse f = rpm / 60 yaparak saniyedeki devir sayısını (Hz) bul." },
        { n: "02", bas: "Her Şaftın Kendi Tork Limitini Bul", acik: "AB ve CD şaftları için ayrı ayrı T_AB_izin = (π d_AB³ / 16)·τ_em ve T_CD_izin = (π d_CD³ / 16)·τ_em hesapla." },
        { n: "03", bas: "Ortak Şafta İndirge & Küçüğü Seç", acik: "T_CD_izin değerini dişli oranıyla çarpıp motor şaftına taşı: T_AB(CD) = T_CD_izin·(r_B/r_C). Güvenli tork T_motor = min(T_AB_izin, T_AB(CD))." },
        { n: "04", bas: "Maksimum Gücü Hesapla", acik: "P_max = 2π · f_motor · T_motor (T N·m ise sonuç Watt, 1000'e bölersen kW olur)." }
      ],
      formuller: [
        {
          bas: "Güç, Frekans ve Tork Bağıntısı",
          ifade: "P = T · ω = 2π · f · T = (2π · n / 60) · T",
          not: "P [W], T [N·m], f [Hz = 1/s], n [rpm]. Örnek: 1800 rpm = 30 Hz."
        },
        {
          bas: "Dişli Oranı & Şaft Tork İlişkisi",
          ifade: "T₂ / T₁ = r₂ / r₁ = z₂ / z₁ = ω₁ / ω₂",
          not: "r₂ > r₁ ise çıkış torku T₂ büyür ama çıkış hızı ω₂ küçülür; güç korunur (P₁ = P₂)."
        }
      ],
      kanca: "Bunu unutma: Motor gücü P her iki şaftta da aynıdır (kayıpsız dişli); bu yüzden yüksek hızlı ince şaftta küçük tork, düşük hızlı kalın şaftta büyük tork oluşur — asla iki şaftın torkunu eşit alma!",
      tuzak: "Sınav tuzağı (P9!): Güç formülü P = 2πfT içine T değerini N·mm cinsinden koyup sonucu Watt sanmak (1000 kat hata!) veya frekansı rpm yerine saniyeye bölmeden (÷ 60 yapmadan) çarpmak.",
      ilgiliSorular: ["F4"],
      ilgiliAlistirma: "disli-guc",
      quiz: [
        {
          q: "Motor şaftındaki küçük dişli r_B = 60 mm, çıkış şaftındaki büyük dişli r_C = 150 mm'dir. Çıkış şaftı 500 N·m tork taşıyabiliyorsa motor şaftında bunun karşılığı kaç N·m'dir?",
          siklar: ["1250 N·m", "200 N·m", "500 N·m"],
          dogru: 1,
          aciklama: "T_AB = T_CD × (r_B / r_C) = 500 × (60 / 150) = 200 N·m. Büyük dişlide tork 2,5 kat büyüdüğü için motor tarafında 2,5 kat küçüktür."
        },
        {
          q: "Bir şaft 20 Hz frekansta 250 N·m tork iletiyorsa iletilen güç kaç kW'tır?",
          siklar: ["31,4 kW", "5,0 kW", "15,7 kW"],
          dogru: 0,
          aciklama: "P = 2π · f · T = 2π × 20 × 250 = 10.000π ≈ 31.416 W ≈ 31,4 kW."
        }
      ]
    },
    {
      id: "k7",
      no: "K7",
      grup: "modC",
      hafta: "Son Ders P6",
      baslik: "Kirişlerde Kesme Kuvveti (V) & Eğilme Momenti (M) Diyagramları",
      kisa: "Mesnet tepkileri, alan yöntemi ve tekil moment CW/CCW sıçraması.",
      tekCumle: "Kesme kuvveti grafiği yüklerin birikimli toplamı, eğilme momenti grafiği ise kesme kuvveti grafiğinin altındaki birikimli alandır.",
      sims: [
        { id: "sim-vm-diyagram", ipucu: "Yükleri ve özellikle tekil moment yönünü (CW/CCW) değiştirip V ve M grafiğindeki sıçramayı gör." }
      ],
      kartlar: [
        {
          etiket: "Diferansiyel İlişki",
          bas: "Yük → V → M Zinciri",
          acik: "Soldan sağa giderken: noktasal kuvvet V'yi dikey zıplatır, yayılı yük w ise V'yi eğimli indirir. M grafiğinin eğimi her noktada V'ye eşittir; bu yüzden V'nin sıfırdan geçtiği yerde M maksimum (yerel tepe) yapar.",
          formul: "dV/dx = −w(x)   |   dM/dx = V(x)   |   ΔM = ∫ V dx (Alan)"
        },
        {
          etiket: "KRİTİK TUZAK (P6!)",
          bas: "Tekil Dış Moment M₀ Sıçraması",
          acik: "Kirişe dışarıdan tekil bir çift moment M₀ uygulanırsa V diyagramı hiç kıpırdamaz. Ancak M diyagramı tam o noktada dikey sıçrar: saat yönü (CW) YUKARI (+M₀), saat yönünün tersi (CCW) AŞAĞI (−M₀)!",
          formul: "CW dış moment → M grafiği +M₀ YUKARI   |   CCW dış moment → −M₀ AŞAĞI"
        },
        {
          etiket: "Kapanış Kontrolü",
          bas: "Sıfırdan Başla, Sıfırda Bitir",
          acik: "Serbest uçta (veya pim mesnette) M = 0'dır. Soldan sağa tüm V alanlarını ve dış moment sıçramalarını topladığında kirişin sağ ucunda V ve M mutlaka sıfıra kapanmalıdır; kapanmıyorsa mesnet tepkini kontrol et!",
          formul: "Sağ uçta M_son = 0  (Self-check garantisi)"
        }
      ],
      zincir: [
        { n: "01", bas: "Mesnet Tepkilerini Bul", acik: "ΣM_A = 0 ile B mesnedini, ΣF_y = 0 ile A mesnedini çöz. Tepki eksi çıkarsa yönünü ters çevirip şemaya yaz." },
        { n: "02", bas: "V Diyagramını Soldan Sağa Çiz", acik: "Yukarı kuvvetler V'yi yukarı çıkarır, aşağı kuvvetler indirir. Yayılı yük w·L boyunca doğrusal düşüş (üçgen/yamuk) çizer." },
        { n: "03", bas: "V Alanlarını & V = 0 Noktalarını Hesapla", acik: "Her bölgedeki dikdörtgen/üçgen alanını bul. V çizgisi yatay ekseni kesiyorsa benzer üçgenden x₀ konumunu bul." },
        { n: "04", bas: "M Diyagramını Alan + Tekil Momentlerle Çiz", acik: "M_sağ = M_sol + (V alanı) ± M₀ sıçraması. Dikkat: dış moment CW ise +M₀ yukarı zıplat, CCW ise −M₀ aşağı indir!" }
      ],
      formuller: [
        {
          bas: "Grafik Alan Yöntemi Bağıntıları",
          ifade: "V_2 − V_1 = −(yayılı yük alanı)   |   M_2 − M_1 = (V diyagramı alanı) ± M_dış",
          not: "Sabit V → doğrusal M; doğrusal V (yayılı yük) → parabolik M (V azalıyorsa kambur/içbükey)."
        }
      ],
      kanca: "Bunu unutma: Moment diyagramı çizip sağ uca ulaştığında sıfıra dönemiyorsan hata ya mesnet tepkisindedir ya da tekil moment M₀'ın CW/CCW sıçrama yönünü ters almışsındır!",
      tuzak: "Sınav tuzağı (P6!): Tekil dış moment M₀'ı V diyagramında zıplatmak (YANLIŞ, V'yi sadece kuvvet etkiler!) ve M diyagramında saat yönü (CW) momenti aşağı indirip grafikten tamamen farklı |M|_max bulmak.",
      ilgiliSorular: ["F5"],
      ilgiliAlistirma: "kiris-vm",
      quiz: [
        {
          q: "Bir kirişin ortasında saat yönünün tersinde (CCW) 12 kN·m tekil dış moment etkiyorsa V ve M diyagramlarında soldan sağa geçişte ne olur?",
          siklar: ["V değişmez, M grafiği 12 kN·m aşağı (−) zıplar", "V değişmez, M grafiği 12 kN·m yukarı (+) zıplar", "V grafiği 12 kN yukarı zıplar, M değişmez"],
          dogru: 0,
          aciklama: "Tekil dış moment V diyagramını etkilemez; soldan sağa geçerken saat yönü (CW) M'yi yukarı (+), saat yönü tersi (CCW) ise M'yi aşağı (−) zıplatır."
        },
        {
          q: "Kirişin bir bölgesinde V(x) pozitiften negatife geçerek x eksenini kesiyorsa o noktada M(x) için ne söylenebilir?",
          siklar: ["M(x) kesinlikle sıfırdır", "M(x) yerel maksimum (tepe) yapar", "M(x) dikey sıçrama yapar"],
          dogru: 1,
          aciklama: "dM/dx = V olduğu için V = 0 olan yerde eğilme momentinin türevi sıfırdır ve M(x) yerel ekstremum (burada maksimum) değerine ulaşır."
        }
      ]
    },
    {
      id: "k8",
      no: "K8",
      grup: "modC",
      hafta: "Hafta 9–10 PDF & P6",
      baslik: "Basit Eğilme (σ = M·y / I), Tarafsız Eksen & Atalet Momenti",
      kisa: "Bernoulli-Navier, Steiner paralel eksen teoremi ve slayt yazım hatası.",
      tekCumle: "Kiriş eğildiğinde iç taraftaki lifler sıkışır (basma), dış taraftaki lifler gerilir (çekme); tam ortadaki tarafsız eksen ise ne uzar ne kısalır (σ = 0).",
      sims: [
        { id: "sim-egilme-lif", ipucu: "Eğilme momenti M'yi artırıp tarafsız eksen üstünde basma, altında çekme üçgen dağılımını izle." },
        { id: "sim-atalet-steiner", ipucu: "T veya I kesit parçalarının yüksekliğini değiştirip Steiner terimi A·d²'nin I_z'yi nasıl büyüttüğünü gör." }
      ],
      kartlar: [
        {
          etiket: "Temel Varsayım",
          bas: "Bernoulli–Navier & Tarafsız Eksen",
          acik: "Düzlem kesit eğilme sonrası da düzlem kalır. Doğrusal uzama ve Hooke yasası gereği tarafsız eksen kesitin geometrik ağırlık merkezinden geçer (∫ y dA = 0).",
          formul: "σ(y) = −M·y / I   |   σ_max = |M|·c / I = |M| / W"
        },
        {
          etiket: "Rijitlik & Profil",
          bas: "Eğrilik Yarıçapı & I-Profiller",
          acik: "E·I çarpımına eğilme rijitliği denir; eğrilik 1/ρ = M/(E·I)'dır. Hadde I-profillerde (ör. W200×22.5) yükü başlıklar uzağa taşındığı için taşır ve katalogda W yerine S_x (mukavemet momenti) verilir.",
          formul: "1/r = M / (E·I)   |   W200×22.5: S_x = 194×10³ mm³"
        },
        {
          etiket: "Steiner Teoremi",
          bas: "Paralel Eksen Teoremi",
          acik: "Birleşik T, L, I kesitlerde önce ȳ = Σ(A_i·y_i)/ΣA_i ile toplam ağırlık merkezini bul. Sonra her parçanın kendi I_i'sine A_i·d_i² ekle (d_i = |y_i − ȳ|).",
          formul: "I_toplam = Σ ( I_i + A_i · d_i² )"
        }
      ],
      zincir: [
        { n: "01", bas: "Ağırlık Merkezini (ȳ) Bul", acik: "Simetrik kesitte (dikdörtgen, daire, W profil) merkez tam ortadadır; T veya U kesitte referans tabanından ȳ = Σ(A_i·y_i)/ΣA_i hesapla." },
        { n: "02", bas: "Atalet Momenti I'yı Hesapla", acik: "Katalogdan I_x / S_x oku veya Steiner formülüyle I = Σ(I_i + A_i·d_i²) değerini mm⁴ cinsinden bul." },
        { n: "03", bas: "En Uzak Lif Mesafesi c'yi Belirle", acik: "Tarafsız eksenden en üst ve en alt dış liflere olan mesafelerden büyüğünü (c_max) seç; asimetrik kesitte çekme ve basma ayrı kontrol edilir!" },
        { n: "04", bas: "σ_max = |M|_max · c / I (veya |M|_max / S_x)", acik: "M değerini N·mm'ye çevirmeyi unutma (1 kN·m = 10⁶ N·mm); I mm⁴, c mm ise sonuç doğrudan MPa çıkar." }
      ],
      formuller: [
        {
          bas: "Eğilme Gerilmesi (Navier) & Mukavemet Momenti",
          ifade: "σ_max = |M|_max · c / I = |M|_max / W   (Katalogda W = S_x)",
          not: "Pozitif M (gülümseyen kiriş): üst lif basma (−), alt lif çekme (+)."
        },
        {
          bas: "Steiner Paralel Eksen & Standart Kesitler",
          ifade: "I = Σ(I_i + A_i·d_i²)   |   Dikdörtgen: bh³/12   |   Daire: πD⁴/64   |   Üçgen: bh³/36",
          not: "Halka kesit: I = π(D⁴−d⁴)/64, c = D/2 → W = π(D⁴−d⁴)/(32·D)."
        }
      ],
      kanca: "Bunu unutma: Steiner teoremindeki A·d² terimindeki d, parçanın kendi ağırlık merkezinden SİSTEMİN toplam tarafsız eksenine olan mesafedir; referans tabana olan uzaklık değildir!",
      tuzak: "SLAYT YAZIM HATASI TUZAĞI (s.16): Ders slaytının 16. sayfasında boşluklu dairesel kesit mukavemet momenti yanlışlıkla W_z = π(D³−d³)/32 yazılmış! Doğrusu W_z = I_z / (D/2) = π(D⁴ − d⁴) / (32·D)'dir. Sınavda mutlaka D⁴−d⁴ kullan!",
      ilgiliSorular: ["F5"],
      ilgiliAlistirma: "egilme-kesit",
      quiz: [
        {
          q: "Boşluklu dairesel (halka) bir kesitin doğru mukavemet momenti W_z ifadesi hangisidir?",
          siklar: ["π(D³ − d³) / 32", "π(D⁴ − d⁴) / (32·D)", "π(D⁴ − d⁴) / 64"],
          dogru: 1,
          aciklama: "I_z = π(D⁴−d⁴)/64 ve c = D/2 olduğundan W_z = I_z / c = π(D⁴−d⁴) / (32·D) bulunur; slayttaki (D³−d³) basım hatasıdır."
        },
        {
          q: "W200×22.5 profilinden yapılmış bir kirişte |M|_max = 19,4 kN·m ise maksimum eğilme gerilmesi kaç MPa'dır? (S_x = 194×10³ mm³)",
          siklar: ["10 MPa", "100 MPa", "194 MPa"],
          dogru: 1,
          aciklama: "19,4 kN·m = 19,4×10⁶ N·mm. σ_max = M / S_x = (19,4×10⁶) / (194×10³) = 100 MPa."
        }
      ]
    },
    {
      id: "k9",
      no: "K9",
      grup: "modD",
      hafta: "Müfredat 10H & 12H",
      baslik: "Kirişlerde Enine Kayma Gerilmesi (τ = VQ/It) & Artık Gerilme",
      kisa: "Statik moment Q, parabolik dağılım (1,5·V/A) ve plastik artık gerilme.",
      tekCumle: "Üst üste çivisiz dizilmiş tahtaları eğdiğinde birbirinin üstünden kayarlar; tek parça kirişin içinde bu yatay kaymayı tutan iç yapıştırıcı etki enine kayma gerilmesidir.",
      sims: [
        { id: "sim-enine-kayma", ipucu: "y seviyesini değiştirip taranan üst alan A' ve statik moment Q = A'·ȳ' değiştikçe τ parabolünü izle." }
      ],
      kartlar: [
        {
          etiket: "Jourawski Formülü",
          bas: "τ = V·Q / (I·t)",
          acik: "V kesme kuvveti, I tüm kesitin atalet momenti, t kesildiği yerdeki genişliktir. Q = A'·ȳ' ise seçilen y çizgisinin dış tarafında (üstünde veya altında) kalan alanın tarafsız eksene göre statik momentidir.",
          formul: "τ = V · Q / (I · t)   |   Q = A' · ȳ'"
        },
        {
          etiket: "Kesit Profilleri",
          bas: "Dikdörtgen vs I-Profil Dağılımı",
          acik: "Dikdörtgen kesitte τ dağılımı paraboliktir: üst/alt dış kenarlarda sıfır, tam tarafsız eksende ortalama değerin 1,5 katıdır. I-profilde ise kesme kuvvetinin ~%90'ını ince gövde taşır.",
          formul: "Dikdörtgen τ_max = 1,5 · (V / A)   |   Daire τ_max = (4/3)·(V / A)"
        },
        {
          etiket: "Elastik Ötesi",
          bas: "Artık Gerilme (Residual Stress) Özeti",
          acik: "Kiriş akma sınırını aşarak plastik eğildikten sonra yük kaldırılırsa tam eski haline dönemez; kesit elastik geri yaylanmaya çalışırken dış ve iç liflerde birbirini dengeleyen kalıcı iç gerilmeler (artık gerilme) hapsolur.",
          formul: "σ_artık = σ_yükleme(plastik) − σ_boşaltma(elastik)"
        }
      ],
      zincir: [
        { n: "01", bas: "Maksimum V ve Kesit I Değerini Al", acik: "V diyagramından en büyük kesme kuvveti |V|_max'ı, kesitten de toplam I değerini belirle." },
        { n: "02", bas: "Kesim Çizgisi Genişliği t'yi Belirle", acik: "Kayma gerilmesini sorulan seviyedeki net et kalınlığı t'dir (I-profil gövdesinde t = t_w, başlıkta t = b_f)." },
        { n: "03", bas: "Q = A'·ȳ' Statik Momentini Hesapla", acik: "Kesim çizgisinin üstünde (veya altında) kalan alanı A' olarak al, kendi ağırlık merkezinin tarafsız eksene uzaklığı ȳ' ile çarp." },
        { n: "04", bas: "τ = V·Q / (I·t) ile Hesapla (veya Kısayol)", acik: "Tam tarafsız eksendeki dolu dikdörtgen için doğrudan τ_max = 1,5·V/(b·h), dolu daire için (4/3)·V/A kullan." }
      ],
      formuller: [
        {
          bas: "Enine Kayma Gerilmesi & Statik Moment",
          ifade: "τ = V · Q / (I · t)   |   Q = Σ ( A_i' · ȳ_i' )",
          not: "En üst ve en alt serbest yüzeylerde üstte/altta alan kalmadığı için Q = 0 → τ = 0'dır."
        },
        {
          bas: "Özel Kesit Maksimum Kayma Kısayolları",
          ifade: "Dikdörtgen: τ_max = 3V / (2bh) = 1,5·(V/A)   |   Daire: τ_max = 4V / (3A)",
          not: "Eğilme normal gerilmesi en dış kenarda max iken, enine kayma gerilmesi tam tarafsız eksende max olur!"
        }
      ],
      kanca: "Bunu unutma: Dikdörtgen bir kiriş kesitinde eğilme gerilmesi σ üst/alt kenarlarda tepe yapıp ortada sıfırlanırken, enine kayma gerilmesi τ tam tersine üst/alt kenarlarda sıfır olup ortada (tarafsız eksende) 1,5·V/A tepesine çıkar!",
      tuzak: "Sınav tuzağı: Q statik momentini hesaplarken ȳ' mesafesini toplam kesitin en altından ölçmek (YANLIŞ! Daima sistemin tarafsız ekseninden ölçülür) veya I-profilde gövde kalınlığı t_w yerine başlık genişliği b_f yazmak.",
      ilgiliSorular: ["F5"],
      ilgiliAlistirma: "enine-kayma",
      quiz: [
        {
          q: "100×200 mm dikdörtgen kesitli bir kirişte V = 60 kN kesme kuvveti varsa tarafsız eksendeki maksimum enine kayma gerilmesi kaç MPa'dır?",
          siklar: ["3,0 MPa", "4,5 MPa", "1,5 MPa"],
          dogru: 1,
          aciklama: "A = 100×200 = 20.000 mm². Ortalama kayma V/A = 60.000/20.000 = 3,0 MPa; dikdörtgende τ_max = 1,5 × 3,0 = 4,5 MPa."
        },
        {
          q: "Bir kiriş kesitinin en üst serbest lifinde enine kayma gerilmesi τ kaçtır?",
          siklar: ["Maksimumdur", "Sıfırdır (0)", "Ortalamanın yarısıdır"],
          dogru: 1,
          aciklama: "En üst serbest yüzeyin üstünde alan kalmadığı için statik moment Q = 0 olur ve τ = V·Q/(I·t) = 0 çıkar."
        }
      ]
    },
    {
      id: "k10",
      no: "K10",
      grup: "modD",
      hafta: "Müfredat 13H & P5",
      baslik: "Birleşik Yükleme: Eksantrik Basma & Çift Eksenli Eğilme",
      kisa: "Eksantriklik momenti M = P·e, süperpozisyon ve P5 dairesel direk.",
      tekCumle: "Kuvvet kesitin ağırlık merkezinden geçmezse sadece basıp çekmekle kalmaz; merkeze taşırken yanında mutlaka eğilme momenti (M = P·e) de doğurur.",
      sims: [
        { id: "sim-eksantrik-direk", ipucu: "Yük P'nin x ve z eksantrikliklerini (e_x, e_z) kaydırıp silindir direk kesitinde basma gerilmesinin nasıl yığıldığını izle." },
        { id: "sim-birlesik-kesit", ipucu: "Dikdörtgen kesitte dört köşedeki gerilme işaretlerini (±F/A ± M_x·z/I_x ± M_z·x/I_z) ve tarafsız eksen kaymasını gör." }
      ],
      kartlar: [
        {
          etiket: "Merkeze Taşıma",
          bas: "Eksantriklik → Moment Doğar",
          acik: "Ağırlık merkezinden e_x ve e_z kadar uzakta etkiyen eksenel P kuvveti, merkeze taşındığında aynı P kuvvetinin yanına iki dik eğilme momenti ekler: M_z = P·e_x ve M_x = P·e_z.",
          formul: "M_z = P · e_x   |   M_x = P · e_z"
        },
        {
          etiket: "Dairesel Simetri (P5!)",
          bas: "Bileşke Moment Kısayolu",
          acik: "Dolu veya boşluklu dairesel kesit her eksene göre simetrik olduğu için (I_x = I_z = I = πa⁴/4), iki dik moment tek bir bileşke momente toplanır ve en büyük gerilme doğrudan eksantriklik yarıçapı e = √(e_x² + e_z²) üzerinden hesaplanır!",
          formul: "M = √(M_x² + M_z²) = P·√(e_x² + e_z²)   |   σ_max = −P/A − M·a/I"
        },
        {
          etiket: "Genel Kesit & Mohr",
          bas: "Köşe Kontrolü & Kayma Birleşimi",
          acik: "Dikdörtgen gibi kesitlerde 4 köşe ayrı işaretlerle kontrol edilir. Eğer aynı noktada hem normal gerilme σ hem de (burulma/enine kesmeden) kayma gerilmesi τ varsa son adımda Mohr Çemberi ile σ₁,₂ ve τ_max bulunur.",
          formul: "σ = ±P/A ± M_x·z/I_x ± M_z·x/I_z   →   Mohr: σ₁,₂ = σ/2 ± √((σ/2)² + τ²)"
        }
      ],
      zincir: [
        { n: "01", bas: "Yükü Ağırlık Merkezine Taşı", acik: "Eksenel kuvvet F (çekme + / basma −) ile her eksendeki momentleri (M_x = F·e_z, M_z = F·e_x) hesapla." },
        { n: "02", bas: "Kesit Özelliklerini Bul (A, I)", acik: "Dairesel direkte (P5) A = πa² ve I = πa⁴/4 (a = yarıçap!). Dikdörtgende A = b·h, I_x ve I_z ayrı hesaplanır." },
        { n: "03", bas: "Süperpozisyonu Uygula", acik: "Dairesel direkte iki etki de aynı en kritik noktada basma oluşturduğundan |σ|_max = F/A + M·a/I; dikdörtgende her köşede çekme/basma işaretine bak." },
        { n: "04", bas: "τ Varsa Mohr ile Asal Gerilmeye Geç", acik: "Noktada tork veya enine kesmeden gelen τ varsa σ ve τ değerlerini Mohr Çemberine koyup σ₁ ve τ_max bul." }
      ],
      formuller: [
        {
          bas: "Çift Eksenli Eksantrik Yükleme",
          ifade: "σ = (F / A) ± (M_x · z / I_x) ± (M_z · x / I_z)",
          not: "F basma ise F/A eksi (−); momentin o köşeyi çektiği tarafta +, bastığı tarafta − yaz."
        },
        {
          bas: "Dairesel Direk Kritik Basma (Son Ders P5)",
          ifade: "σ_max = −F/A − (F · √(e_x² + e_z²) · a) / I   |   I = πa⁴/4,  A = πa²",
          not: "Çekirdek kuralı (kern): Dolu dairede gerilmenin hiçbir yerde çekmeye dönmemesi için e ≤ D/8 olmalıdır."
        }
      ],
      kanca: "Bunu unutma: Eksantrik basılan bir kolonda (P5) eksenel basma (−F/A) ile eğilme basması (−M·a/I) yük tarafındaki kenarda birbirini GÜÇLENDİRİR (toplanır), karşı kenarda ise birbirini azaltır (hatta çekmeye dönebilir)!",
      tuzak: "Sınav tuzağı (P5!): Dairesel kesitte eksantriklikleri ayrı ayrı eksenlere yazıp bir köşedeki gerilmeyi |M_x·a/I| + |M_z·a/I| diye doğrudan toplamak! Dairede kritik nokta köşe değil, bileşke moment vektörüne dik en dış noktadır; bu yüzden √(M_x² + M_z²) alınır!",
      ilgiliSorular: ["F6", "GA2"],
      ilgiliAlistirma: "eksantrik-basma",
      quiz: [
        {
          q: "Yarıçapı a = 50 mm olan dairesel bir direk üzerinde e_x = 30 mm ve e_z = 40 mm eksantriklikle P = 100 kN basma kuvveti etkiyor. Bileşke eğilme momenti M kaç kN·m'dir?",
          siklar: ["7,0 kN·m", "5,0 kN·m", "3,5 kN·m"],
          dogru: 1,
          aciklama: "Bileşke eksantriklik e = √(30² + 40²) = 50 mm = 0,05 m. M = P·e = 100 × 0,05 = 5,0 kN·m."
        },
        {
          q: "Aynı anda normal gerilme σ = −60 MPa ve kayma gerilmesi τ = 40 MPa bulunan bir kritik noktada maksimum kayma gerilmesi τ_max kaç MPa'dır?",
          siklar: ["50 MPa", "40 MPa", "70 MPa"],
          dogru: 0,
          aciklama: "Mohr çemberinde σ_y = 0 olduğundan yarıçap R = √((−60/2)² + 40²) = √(30² + 40²) = 50 MPa = τ_max."
        }
      ]
    }
  ];
})();

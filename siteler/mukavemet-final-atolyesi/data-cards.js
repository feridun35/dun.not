(function () {
  "use strict";

  window.CARDS = [
    // 1) Gerilme & Mohr (10 cards)
    {
      id: "c1",
      kat: "Gerilme & Mohr",
      onemli: true,
      q: "Mohr çemberinde normal ve kayma gerilmelerinin işaret kuralı nasıldır?",
      a: "Normal gerilmede çekme (+), basma (−) alınır. Kayma gerilmesinde ise X yüzündeki (sağ yüzey) τ_xy elemanı saat yönünde (CW) döndürüyorsa üst yarı (+), tersi (CCW) döndürüyorsa alt yarı (−) işaretlenir."
    },
    {
      id: "c2",
      kat: "Gerilme & Mohr",
      onemli: true,
      q: "Gerçek elemanda θ açısı döndüğümüzde Mohr çemberinde açı ne kadar ve hangi yönde döner?",
      a: "Çemberde aynı yönde tam 2θ dönülür. Gerçekte 90° olan x–y yüzleri çemberde 180° karşı uçlardadır."
    },
    {
      id: "c3",
      kat: "Gerilme & Mohr",
      onemli: false,
      q: "Mohr çemberinin merkezi (OM) ve yarıçapı (R) nasıl hesaplanır?",
      a: "Merkez: σ_ort = (σ_x + σ_y) / 2. Yarıçap: R = √[ ((σ_x − σ_y)/2)² + τ_xy² ]."
    },
    {
      id: "c4",
      kat: "Gerilme & Mohr",
      onemli: true,
      q: "Asal düzlemlerde kayma gerilmesi (τ) ve maksimum kayma düzleminde normal gerilme (σ) kaçtır?",
      a: "Asal düzlemlerde τ = 0'dır. Maksimum kayma düzleminde (τ_max = R) ise normal gerilme sıfır DEĞİL, σ_ort = (σ_x + σ_y) / 2 değerindedir."
    },
    {
      id: "c5",
      kat: "Gerilme & Mohr",
      onemli: false,
      q: "Asal düzlem ile maksimum düzlem içi kayma gerilmesi düzlemi arasında gerçekte kaç derece açı vardır?",
      a: "45° (Mohr çemberinde yatay asal uçlar ile tepe/dip noktaları arasında 90° olduğu için gerçekte yarısı 45° olur)."
    },
    {
      id: "c6",
      kat: "Gerilme & Mohr",
      onemli: false,
      q: "Gerilme dönüşümünde 1. değişmez (invariant) kuralı nedir ve sınavda ne işe yarar?",
      a: "σ_x' + σ_y' = σ_x + σ_y = σ₁ + σ₂ daima sabittir. σ_x' bulunduktan sonra σ_y' değerini uzun formül yerine doğrudan σ_x + σ_y − σ_x' ile bulup kontrol edebilirsin."
    },
    {
      id: "c7",
      kat: "Gerilme & Mohr",
      onemli: false,
      q: "Bir eleman 3 eksenden eşit hidrostatik basınca (σ_x = σ_y = σ_z = −p, τ = 0) maruzsa Mohr çemberi nasıl görünür?",
      a: "Yarıçap R = 0 olduğundan Mohr çemberi yatay eksende (−p, 0) noktasında tek bir noktaya çöker; hiçbir düzlemde kayma gerilmesi oluşmaz (τ_max = 0)."
    },
    {
      id: "c8",
      kat: "Gerilme & Mohr",
      onemli: false,
      q: "Sadece eksenel çekme (σ_x = σ₀, σ_y = 0, τ_xy = 0) uygulanan çubukta 45° eğik düzlemdeki gerilmeler nedir?",
      a: "σ_45° = σ₀ / 2 ve τ_max = σ₀ / 2. Bu yüzden sünek malzemeler çekme testinde 45° kayma konisiyle kopar."
    },
    {
      id: "c9",
      kat: "Gerilme & Mohr",
      onemli: true,
      q: "Eğik düzlem gerilmesi sorularında en sık yapılan açı tuzağı nedir?",
      a: "Verilen θ açısını 2 ile çarpmadan sin(θ)/cos(θ) yazmak ve düzlemin normal yönüyle yüzey paralel yönünü karıştırmak. Çemberde daima 2θ ilerlenir."
    },
    {
      id: "c10",
      kat: "Gerilme & Mohr",
      onemli: false,
      q: "Düzlem gerilme durumunda (σ_z = 0) σ₁ ve σ₂ aynı işaretliyse mutlak maksimum kayma gerilmesi τ_abs_max değişir mi?",
      a: "Evet! Eğer σ₁ ve σ₂ aynı işaretliyse (örneğin ikisi de çekme), 3B Mohr çemberinde σ₃ = 0 da dahil edilir ve mutlak max kayma τ_abs_max = max(|σ₁|/2, |σ₂|/2) olur; düzlem içi (σ₁−σ₂)/2'den büyüktür!"
    },

    // 2) Şekil Değiştirme (10 cards)
    {
      id: "c11",
      kat: "Şekil Değiştirme",
      onemli: true,
      q: "Poisson oranı (ν) tanımı nedir ve kararlı izotropik malzemelerde hangi aralıkta yer alır?",
      a: "ν = −ε_enine / ε_boyuna (çekince inceldiği için eksi konur). Kararlı izotropik malzemelerde 0 ≤ ν ≤ 0,5 arasındadır (çelik ~0,30)."
    },
    {
      id: "c12",
      kat: "Şekil Değiştirme",
      onemli: true,
      q: "3B Genelleştirilmiş Hooke yasasında x yönündeki birim uzama formülü nasıldır?",
      a: "ε_x = [σ_x − ν·(σ_y + σ_z)] / E (+ α·ΔT). Diğer eksenlerdeki çekme gerilmeleri x eksenini Poisson oranıyla kısaltır; basma gerilmeleri ise (−)(−) = + şişirir."
    },
    {
      id: "c13",
      kat: "Şekil Değiştirme",
      onemli: true,
      q: "Düzlem şekil değiştirme (z yönünde kısıtlı kalın parça) veya rijit duvar durumunda ne sıfırdır?",
      a: "ε_z = 0'dır (σ_z sıfır DEĞİLDİR!). 3B Hooke denkleminden duvar tepkisi σ_z = ν·(σ_x + σ_y) bulunur."
    },
    {
      id: "c14",
      kat: "Şekil Değiştirme",
      onemli: true,
      q: "Blok hem x hem z yönünde rijit oyuk (kalıp) içine oturtulup y'den basılırsa hangi denklemler yazılır?",
      a: "ε_x = 0 ve ε_z = 0! Simetrik oyukta σ_x = σ_z = [ν / (1 − ν)] · σ_y çıkar."
    },
    {
      id: "c15",
      kat: "Şekil Değiştirme",
      onemli: false,
      q: "Hacimsel birim şekil değiştirme (ε_v = ΔV/V₀) formülü nedir ve ν = 0,5 iken ne olur?",
      a: "ε_v = ε_x + ε_y + ε_z = [(1 − 2ν)/E] · (σ_x + σ_y + σ_z). ν = 0,5 iken (1 − 2ν) = 0 olduğu için hacim hiç değişmez (sıkıştırılamaz)."
    },
    {
      id: "c16",
      kat: "Şekil Değiştirme",
      onemli: false,
      q: "P4 tipindeki dikdörtgen bloğun köşegen uzaması Δ(AC) nasıl hesaplanır?",
      a: "İlk köşegen AC₀ = √(a² + b²). Yeni kenarlar a₁ = a + δ_x ve b₁ = b + δ_z ile son köşegen AC₁ = √(a₁² + b₁²); değişim Δ(AC) = AC₁ − AC₀."
    },
    {
      id: "c17",
      kat: "Şekil Değiştirme",
      onemli: false,
      q: "Elastik sabitler E, G, K ve ν arasındaki iki temel dönüşüm formülü nedir?",
      a: "Kayma modülü: G = E / [2(1 + ν)]. Hacimsel modül (Bulk): K = E / [3(1 − 2ν)]."
    },
    {
      id: "c18",
      kat: "Şekil Değiştirme",
      onemli: false,
      q: "Küçük şekil değiştirmede kayma açısı γ ile kayma yer değiştirmesi δ arasındaki bağıntı nedir?",
      a: "γ ≈ tan(γ) = δ / L (birimi RADYAN, birimsizdir) ve basit kaymada τ = G · γ geçerlidir."
    },
    {
      id: "c19",
      kat: "Şekil Değiştirme",
      onemli: true,
      q: "Wheatstone köprüsünde Çeyrek, Yarım ve Tam köprü farkı nedir?",
      a: "Çeyrek köprü: 1 aktif gauge (en kolay, ısı hatası var). Yarım köprü: 2 aktif gauge (sıcaklık veya eğilme etkisini iptal eder). Tam köprü: 4 aktif gauge (hem sıcaklık iptali hem 4× yüksek çıkış hassasiyeti)."
    },
    {
      id: "c20",
      kat: "Şekil Değiştirme",
      onemli: false,
      q: "Çekilen bir blokta sıcaklık da ΔT artarsa toplam birim uzamaya ne eklenir?",
      a: "Isıl uzama α·ΔT doğrudan Hooke toplamına eklenir: ε_x = [σ_x − ν(σ_y + σ_z)]/E + α·ΔT. Sıcaklık kayma açısı γ'yı etkilemez."
    },

    // 3) Burulma & Dişli (10 cards)
    {
      id: "c21",
      kat: "Burulma & Dişli",
      onemli: true,
      q: "Dairesel şaft burulurken kayma gerilmesi kesit boyunca nasıl dağılır?",
      a: "Merkezde (r = 0) τ = 0'dır; yarıçapla doğrusal artar ve en dış yüzeyde (r = c) maksimum τ_max = T·c / J değerine ulaşır."
    },
    {
      id: "c22",
      kat: "Burulma & Dişli",
      onemli: true,
      q: "Dolu ve boşluklu (boru) dairesel şaftın polar atalet momenti J formülleri nelerdir?",
      a: "Dolu: J = π·d⁴ / 32 = π·c⁴ / 2. Boşluklu (dış D, iç d): J = π·(D⁴ − d⁴) / 32. Dikkat: (D − d)⁴ yazmak yasak!"
    },
    {
      id: "c23",
      kat: "Burulma & Dişli",
      onemli: false,
      q: "Dolu dairesel şaftta maksimum kayma gerilmesi τ_max kısayol formülü nedir?",
      a: "τ_max = 16·T / (π·d³). Boşluklu şaftta ise bu kısayol KULLANILAMAZ; T·(D/2) / [π(D⁴−d⁴)/32] yazılmalıdır."
    },
    {
      id: "c24",
      kat: "Burulma & Dişli",
      onemli: false,
      q: "Aynı ağırlıkta boşluklu (boru) şaft neden dolu şafttan daha yüksek tork taşır?",
      a: "Dolu şaftta merkezdeki malzeme çok az gerilme taşır (r ≈ 0). Aynı kesit alanını daha büyük dış çapa yayınca r⁴ etkisiyle J katlanarak büyür."
    },
    {
      id: "c25",
      kat: "Burulma & Dişli",
      onemli: true,
      q: "Burulma açısı φ = T·L / (J·G) formülünden çıkan birim nedir ve dereceye nasıl çevrilir?",
      a: "Sonuç her zaman RADYAN çıkar! Dereceye çevirmek için φ · (180 / π) ile çarpılır."
    },
    {
      id: "c26",
      kat: "Burulma & Dişli",
      onemli: true,
      q: "Uç uca ekli seri şaftlarda (Son Ders P7) tork ve burulma açısı nasıl bulunur?",
      a: "Arada dış tork yoksa her parçadan aynı iç tork T geçer (T₁ = T₂ = T). Toplam burulma açısı ise parçaların açılarının toplamıdır: φ_top = Σ(T_i·L_i / (G_i·J_i))."
    },
    {
      id: "c27",
      kat: "Burulma & Dişli",
      onemli: true,
      q: "Eş merkezli paralel kompozit şaftta (Son Ders P8: çekirdek + ceket) iki temel denklem nedir?",
      a: "1) Denge: T = T₁ + T₂. 2) Geometrik uyum: φ₁ = φ₂ → T₁ = T·(G₁J₁)/(G₁J₁+G₂J₂). Sonra her iki malzemenin τ_em limiti ayrı kontrol edilip küçük T seçilir!"
    },
    {
      id: "c28",
      kat: "Burulma & Dişli",
      onemli: false,
      q: "Güç (P), frekans (f veya rpm) ve tork (T) arasındaki bağıntı ve birim tuzağı nedir?",
      a: "P = T·ω = 2π·f·T (P [W], T [N·m], f = rpm/60 [Hz]). Tuzak: T'yi N·mm girersen sonuç mW çıkar; mutlaka N·m kullan!"
    },
    {
      id: "c29",
      kat: "Burulma & Dişli",
      onemli: true,
      q: "Birbirine geçen B ve C dişlilerinde tork ve açısal hız oranı nasıldır?",
      a: "Temas noktasında teğetsel kuvvet F_t eşittir: T_B/r_B = T_C/r_C → T_C = T_B·(r_C/r_B). Büyük dişlide tork artarken devir azalır: ω_C = ω_B·(r_B/r_C)."
    },
    {
      id: "c30",
      kat: "Burulma & Dişli",
      onemli: true,
      q: "Dişli sisteminde (Son Ders P9) izin verilen maksimum güç nasıl bulunur?",
      a: "Motor şaftı (AB) ve çıkış şaftı (CD) için kendi τ_em limitlerinden T_AB_izin ve T_CD_izin bulunur. T_CD_izin değeri (r_B/r_C) ile motor şaftına indirgenir; küçük olan T_motor seçilip P_max = 2π·f·T_motor hesaplanır."
    },

    // 4) Eğilme & V–M (10 cards)
    {
      id: "c31",
      kat: "Eğilme & V–M",
      onemli: false,
      q: "Kirişlerde yük w(x), kesme kuvveti V(x) ve eğilme momenti M(x) arasındaki türev/alan ilişkisi nedir?",
      a: "dV/dx = −w(x) ve dM/dx = V(x). Yani M grafiğindeki değişim, iki nokta arasındaki V diyagramının alanına eşittir (ΔM = ∫ V dx)."
    },
    {
      id: "c32",
      kat: "Eğilme & V–M",
      onemli: false,
      q: "Kesme kuvveti V(x) sıfırdan geçerken M(x) diyagramında ne gerçekleşir?",
      a: "dM/dx = V = 0 olduğu için M(x) grafiği o noktada yerel maksimum veya minimum (tepe/çukur) yapar."
    },
    {
      id: "c33",
      kat: "Eğilme & V–M",
      onemli: true,
      q: "Kirişe uygulanan tekil dış moment M₀, V ve M diyagramlarını soldan sağa nasıl etkiler (Son Ders P6 tuzağı)?",
      a: "V diyagramını HİÇ etkilemez! M diyagramını ise o noktada dikey sıçratır: Saat yönü (CW) YUKARI (+M₀), saat yönünün tersi (CCW) AŞAĞI (−M₀)."
    },
    {
      id: "c34",
      kat: "Eğilme & V–M",
      onemli: false,
      q: "V ve M diyagramı çiziminde sonucun doğru olduğunu kendi kendine nasıl kontrol edersin?",
      a: "Soldan sağa alanları ve sıçramaları toplayıp kirişin sağ ucuna ulaştığında V ve M mutlaka sıfıra kapanmalıdır (ankastre uç hariç)."
    },
    {
      id: "c35",
      kat: "Eğilme & V–M",
      onemli: false,
      q: "Basit eğilmede Bernoulli–Navier varsayımı ne der ve tarafsız eksen nereden geçer?",
      a: "Eğilme öncesi düzlem olan kesitler eğilme sonrası da düzlem kalır. Sadece eğilme varsa tarafsız eksen (σ = 0) kesitin geometrik ağırlık merkezinden geçer."
    },
    {
      id: "c36",
      kat: "Eğilme & V–M",
      onemli: true,
      q: "Navier eğilme formülü nedir ve +M momentinde üst/alt liflerde hangi gerilme oluşur?",
      a: "σ(y) = −M·y / I ve σ_max = |M|·c / I = |M| / W. Pozitif (+M) gülümseyen kirişte üst lif basma (−), alt lif çekme (+) olur."
    },
    {
      id: "c37",
      kat: "Eğilme & V–M",
      onemli: false,
      q: "Eğilme rijitliği nedir ve eğrilik yarıçapı r nasıl hesaplanır?",
      a: "E·I çarpımı eğilme rijitliğidir. Eğrilik 1/r = M / (E·I) → r = E·I / M."
    },
    {
      id: "c38",
      kat: "Eğilme & V–M",
      onemli: true,
      q: "Steiner (Paralel Eksen) teoremi nedir ve d_i mesafesi nereden ölçülür?",
      a: "I_toplam = Σ(I_i + A_i·d_i²). d_i mesafesi, parçanın kendi ağırlık merkezinden SİSTEMİN toplam tarafsız eksenine olan mesafedir (referans tabana değil!)."
    },
    {
      id: "c39",
      kat: "Eğilme & V–M",
      onemli: true,
      q: "Ders slaytı s.16'daki boşluklu dairesel kesit mukavemet momenti yazım hatası nedir?",
      a: "Slaytta yanlışlıkla W_z = π(D³−d³)/32 yazılmıştır. Doğrusu I_z/(D/2) = π(D⁴ − d⁴) / (32·D) şeklindedir!"
    },
    {
      id: "c40",
      kat: "Eğilme & V–M",
      onemli: false,
      q: "W200×22.5 I-profil kataloğundaki S_x = 194×10³ mm³ değeri neyi ifade eder?",
      a: "S_x = I_x / c elastik mukavemet momentidir (W_x ile aynıdır). σ_max doğrudan |M|_max / S_x ile hesaplanır."
    },

    // 5) Kayma & Birleşik (8 cards)
    {
      id: "c41",
      kat: "Kayma & Birleşik",
      onemli: true,
      q: "Kirişlerde enine kayma gerilmesi formülü τ = V·Q / (I·t) içindeki Q ve t nedir?",
      a: "Q = A'·ȳ': incelenen seviyenin dış tarafında (üstünde/altında) kalan alan A' ile bu alanın merkezinin tarafsız eksene uzaklığı ȳ' çarpımıdır. t ise o seviyedeki kesit kalınlığıdır."
    },
    {
      id: "c42",
      kat: "Kayma & Birleşik",
      onemli: true,
      q: "Dikdörtgen kesitli kirişte enine kayma gerilmesi dağılımı nasıldır ve τ_max kaçtır?",
      a: "Dağılım paraboliktir: üst ve alt dış kenarlarda τ = 0, tam tarafsız eksende τ_max = 1,5·(V / A) = 3V / (2bh) değerindedir."
    },
    {
      id: "c43",
      kat: "Kayma & Birleşik",
      onemli: false,
      q: "Dolu dairesel kesitli bir kirişte maksimum enine kayma gerilmesi τ_max nedir?",
      a: "Tarafsız eksende (çap çizgisinde) τ_max = (4/3)·(V / A)."
    },
    {
      id: "c44",
      kat: "Kayma & Birleşik",
      onemli: false,
      q: "I-profilli kirişte kesme kuvvetinin büyük kısmını kim taşır ve nasıl yaklaşım yapılır?",
      a: "Kesme kuvvetinin yaklaşık %90'ını ince gövde taşır; gövdede τ dağılımı neredeyse düzdür ve pratikte τ_ort ≈ V / A_gövde (d·t_w) ile tahmin edilir."
    },
    {
      id: "c45",
      kat: "Kayma & Birleşik",
      onemli: false,
      q: "Plastik eğilme sonrası yük kaldırıldığında oluşan 'artık gerilme' (residual stress) nedir?",
      a: "Akma sınırını aşmış kesitte yük kalkınca kesit elastik geri yaylanır; ancak kalıcı plastik şekil değişimi yüzünden dış ve iç liflerde birbirini dengeleyen kalıcı iç gerilmeler kalır."
    },
    {
      id: "c46",
      kat: "Kayma & Birleşik",
      onemli: true,
      q: "Eksantrik yüklenen bir kolonda kuvvet ağırlık merkezine taşınırken hangi etkiler doğar?",
      a: "Aynı eksenel F kuvveti ile birlikte iki dik eğilme momenti doğar: M_z = F·e_x ve M_x = F·e_z. Süperpozisyon: σ = ±F/A ± M_x·z/I_x ± M_z·x/I_z."
    },
    {
      id: "c47",
      kat: "Kayma & Birleşik",
      onemli: true,
      q: "Son Ders P5'te dairesel direkte çift eksantriklik (e_x, e_z) neden tek bileşkeye indirgenir?",
      a: "Daire her yöne simetrik (I_x = I_z = πa⁴/4) olduğu için köşe yoktur; maksimum basma noktası bileşke eksantriklik e = √(e_x² + e_z²) doğrultusundaki en dış liftedir: σ_max = −F/A − (F·e·a)/I."
    },
    {
      id: "c48",
      kat: "Kayma & Birleşik",
      onemli: true,
      q: "Bir kritik noktada aynı anda hem eğilme/eksenel (σ) hem burulma/kesme (τ) varsa asal gerilmeler nasıl bulunur?",
      a: "Önce süperpozisyonla o noktadaki net σ ve net τ bulunur; ardından Mohr Çemberi formülüyle σ₁,₂ = σ/2 ± √((σ/2)² + τ²) ve τ_max = √((σ/2)² + τ²) hesaplanır."
    }
  ];

  window.FORMULA_SHEET = [
    {
      baslik: "1. Gerilme Analizi & Mohr Çemberi",
      alt: "Hafta 5–6 · Çekme +, Basma − | Mohr: Sağ yüz CW → üst (+) | Analitik formül: +τ_xy CCW (sağ yüzde yukarı)",
      maddeler: [
        { ad: "Çember Merkezi & Yarıçap", formul: "σ_ort = (σ_x + σ_y)/2   |   R = √[((σ_x − σ_y)/2)² + τ_xy²]", not: "τ_max = R (düzlem içi)" },
        { ad: "Asal Gerilmeler & Açı", formul: "σ₁,₂ = σ_ort ± R   |   tan(2θ_p) = 2τ_xy / (σ_x − σ_y)", not: "Asal düzlemde τ = 0" },
        { ad: "Dönüşüm & 1. Değişmez", formul: "σ_x' = σ_ort + ((σ_x−σ_y)/2)cos(2θ) + τ_xy·sin(2θ)", not: "σ_x' + σ_y' = σ_x + σ_y" },
        { ad: "3B Mutlak Max Kayma", formul: "τ_abs_max = (σ_max − σ_min) / 2", not: "Düzlem gerilmede σ₃ = 0 dahil et!" }
      ]
    },
    {
      baslik: "2. Şekil Değiştirme, Hooke, G ve K",
      alt: "Hafta 7–8 & Son Ders P4 · 0 ≤ ν ≤ 0,5",
      maddeler: [
        { ad: "3B Genelleştirilmiş Hooke", formul: "ε_x = [σ_x − ν(σ_y + σ_z)] / E + α·ΔT", not: "Basma gerilmelerini (−) gir" },
        { ad: "Düzlem Şekil Değiştirme", formul: "ε_z = 0  →  σ_z = ν·(σ_x + σ_y)", not: "Rijit oyuk: ε_x = ε_z = 0" },
        { ad: "Hacimsel Değişim & Köşegen", formul: "ε_v = (1−2ν)(σ_x+σ_y+σ_z)/E   |   ΔAC = √((a+δ_x)²+(b+δ_z)²) − √(a²+b²)", not: "ν=0,5 ise ε_v = 0" },
        { ad: "Elastik Sabitler (G, K)", formul: "τ = G·γ (γ = δ/L)   |   G = E/[2(1+ν)]   |   K = E/[3(1−2ν)]", not: "γ daima radyan!" }
      ]
    },
    {
      baslik: "3. Burulma, Kompozit Şaftlar & Dişli Güç",
      alt: "Son Ders P7, P8, P9",
      maddeler: [
        { ad: "Kayma Gerilmesi & Burulma Açısı", formul: "τ_max = T·c / J   |   φ = T·L / (J·G) [rad]", not: "Derece = φ · 180 / π" },
        { ad: "Polar Atalet Momenti J", formul: "Dolu: J = πd⁴/32   |   Boşluklu: J = π(D⁴−d⁴)/32", not: "Dolu kısayol: τ_max = 16T/(πd³)" },
        { ad: "Seri (P7) vs Paralel (P8)", formul: "Seri: T sabit, φ = Σφ_i   |   Paralel: φ₁=φ₂, T₁ = T·(G₁J₁)/(G₁J₁+G₂J₂)", not: "Tüm τ_em sınırlarını ayrı kontrol et" },
        { ad: "Güç & Dişli Oranı (P9)", formul: "P = 2π·f·T [W]   |   T₂/T₁ = r₂/r₁ = ω₁/ω₂", not: "f = rpm/60 [Hz], T [N·m]" }
      ]
    },
    {
      baslik: "4. Kiriş V–M Diyagramları & Basit Eğilme",
      alt: "Hafta 9–11 & Son Ders P6",
      maddeler: [
        { ad: "Diferansiyel & Alan Yöntemi", formul: "dV/dx = −w   |   dM/dx = V   |   ΔM = ∫ V dx", not: "V=0 yerinde M yerel tepe" },
        { ad: "Tekil Dış Moment M₀ Sıçraması", formul: "CW (saat yönü) → +M₀ YUKARI   |   CCW → −M₀ AŞAĞI", not: "V diyagramını değiştirmez!" },
        { ad: "Navier Eğilme & Eğrilik", formul: "σ = −M·y / I   |   σ_max = |M|_max·c / I = |M|_max / W", not: "1/r = M / (E·I)" },
        { ad: "Steiner Paralel Eksen", formul: "I_top = Σ(I_i + A_i·d_i²)   |   ȳ = Σ(A_i·y_i)/ΣA_i", not: "d_i: parça merkezinden TE'ye" }
      ]
    },
    {
      baslik: "5. Enine Kayma & Birleşik Yükleme",
      alt: "Hafta 12–13 & Son Ders P5",
      maddeler: [
        { ad: "Enine Kayma (Jourawski)", formul: "τ = V·Q / (I·t)   |   Q = A'·ȳ'", not: "TE'de dikdörtgen τ_max = 1,5·V/A" },
        { ad: "Daire & I-Profil Kayma", formul: "Daire: τ_max = (4/3)·V/A   |   I-profil: τ_gövde ≈ V/(d·t_w)", not: "Üst/alt serbest yüzeyde τ = 0" },
        { ad: "Eksantrik Basma (P5)", formul: "σ = ±F/A ± M_x·z/I_x ± M_z·x/I_z", not: "M_x = F·e_z, M_z = F·e_x" },
        { ad: "Dairesel Direk & Mohr Birleşim", formul: "M = F·√(e_x²+e_z²), σ_max = −F/A − M·a/I", not: "σ+τ varsa: σ₁,₂ = σ/2 ± √((σ/2)²+τ²)" }
      ]
    },
    {
      baslik: "6. Birim Dönüşümleri & Sınav Kontrol Listesi",
      alt: "Tutarlı N–mm–MPa sistemi kullan!",
      maddeler: [
        { ad: "Gerilme & Elastisite", formul: "1 MPa = 1 N/mm² = 10⁶ Pa   |   1 GPa = 10³ MPa = 10³ N/mm²", not: "E=200 GPa → 200.000 MPa" },
        { ad: "Kuvvet & Moment", formul: "1 kN = 10³ N   |   1 kN·m = 10³ N·m = 10⁶ N·mm", not: "Eğilme/burulmada M,T → N·mm yap" },
        { ad: "Açı & Frekans", formul: "1 rad = 180/π ≈ 57,2958°   |   1 Hz = 60 rpm", not: "Güçte P[W] = 2π·f[Hz]·T[N·m]" },
        { ad: "4 Altın Sınav Kontrolü", formul: "1) Birim tutarlılığı  2) Basma (−) işareti  3) P_em = min(P_i)  4) Sağ uç M=0", not: "Halka W = π(D⁴−d⁴)/(32D)!" }
      ]
    }
  ];

  window.PROFILES = {
    kesitler: [
      {
        ad: "Dikdörtgen (b × h)",
        alan: "b · h",
        I: "b·h³ / 12",
        W: "b·h² / 6",
        J: "— (dairesel değil)",
        not: "Tarafsız eksende enine kayma: τ_max = 1,5 · V / (b·h)"
      },
      {
        ad: "Dolu Daire (Çap D = 2a)",
        alan: "π·D² / 4 = π·a²",
        I: "π·D⁴ / 64 = π·a⁴ / 4",
        W: "π·D³ / 32 = π·a³ / 4",
        J: "π·D⁴ / 32 = π·a⁴ / 2",
        not: "J = 2·I · Burulma kısayolu: τ_max = 16·T / (π·D³)"
      },
      {
        ad: "Boşluklu Halka (Dış D, İç d)",
        alan: "π·(D² − d²) / 4",
        I: "π·(D⁴ − d⁴) / 64",
        W: "π·(D⁴ − d⁴) / (32·D)",
        J: "π·(D⁴ − d⁴) / 32",
        not: "DİKKAT (Slayt s.16 hatası!): W = π(D³−d³)/32 YANLIŞTIR; doğrusu π(D⁴−d⁴)/(32D)!"
      },
      {
        ad: "Üçgen (Taban b, Yükseklik h)",
        alan: "b · h / 2",
        I: "b·h³ / 36  (ağırlık merk.)",
        W: "b·h² / 24 (tepe) · b·h² / 12 (taban)",
        J: "—",
        not: "Ağırlık merkezi tabandan h/3 yukarıdadır; tabana göre I_taban = b·h³/12"
      }
    ],
    wProfiller: [
      {
        ad: "W200×22.5",
        A_mm2: 2860,
        d_mm: 206,
        bf_mm: 102,
        tf_mm: 8.0,
        tw_mm: 6.2,
        Ix_e6: 20.0,
        Sx_e3: 194,
        not: "Son Ders Problem 6 Profili!"
      },
      {
        ad: "W200×35.9",
        A_mm2: 4570,
        d_mm: 201,
        bf_mm: 165,
        tf_mm: 10.2,
        tw_mm: 6.2,
        Ix_e6: 34.4,
        Sx_e3: 342,
        not: "Geniş başlıklı 200 serisi"
      },
      {
        ad: "W250×32.7",
        A_mm2: 4170,
        d_mm: 258,
        bf_mm: 146,
        tf_mm: 9.1,
        tw_mm: 6.1,
        Ix_e6: 48.9,
        Sx_e3: 379,
        not: "Orta açıklıklı kirişler"
      },
      {
        ad: "W310×38.7",
        A_mm2: 4940,
        d_mm: 310,
        bf_mm: 165,
        tf_mm: 9.7,
        tw_mm: 5.8,
        Ix_e6: 85.1,
        Sx_e3: 549,
        not: "Yüksek eğilme rijitliği"
      },
      {
        ad: "W360×57.8",
        A_mm2: 7350,
        d_mm: 358,
        bf_mm: 172,
        tf_mm: 13.1,
        tw_mm: 7.9,
        Ix_e6: 161.0,
        Sx_e3: 897,
        not: "Ağır kiriş / yüksek moment"
      }
    ]
  };
})();

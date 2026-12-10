/* ==========================================================================
   Termodinamik I Final Atölyesi — Görsel-Öncelikli Veri Modülü
   Kaynak kapsamı: PAÜ Termodinamik I (s.69–98) — Bölüm 3 ve Bölüm 4
   ========================================================================== */

window.VIZE_KOPRUSU = [
  {
    id: "bolge",
    baslik: "Hal ve Bölge Bulma",
    simId: "tv-kubbe",
    ozet: "Doğru tabloyu açmak için önce akışkanın sıvı, karışım veya kızgın buhar bölgesini belirle.",
    adimlar: [
      "2 Bağımsız Özellik: Saf maddenin hali için iki bağımsız yeğin özellik gerekir. Karışımda T ve P bağımlıdır; yanına x, v, u veya h şarttır.",
      "T-P Testi: Tablodan P'deki T_doy değerini oku. T < T_doy ise sıkıştırılmış sıvı, T > T_doy ise kızgın buhardır.",
      "P-T Testi: T'deki P_doy değerini oku. P > P_doy ise sıkıştırılmış sıvı, P < P_doy ise kızgın buhardır.",
      "v / u / h Testi: v < v_f ise sıkıştırılmış sıvı, v > v_g ise kızgın buhar, v_f < v < v_g ise ıslak karışımdır.",
      "Kuruluk Hesabı: Karışımda x = (v − v_f)/(v_g − v_f) bul; diğer özellikleri y = y_f + x·y_fg ile çek."
    ],
    tuzak: "T = T_doy iken 'iki özellik tamam' deyip halin sabitlendiğini sanmak; doyma kubbesi içinde x olmadan tablo okunmaz.",
    ornek: "200 kPa'da su için v = 0,5 m³/kg verilmiş (v_f = 0,001061, v_g = 0,88578). Karışımdır: x = (0,5 − 0,001061)/(0,88578 − 0,001061) ≈ 0,564."
  },
  {
    id: "tablo",
    baslik: "Hangi Tabloya Gireceğim?",
    ozet: "Akışkanı, giriş anahtarını (T veya P) ve faz bölgesini eşleştirip doğru tabloyu saniyede seç.",
    adimlar: [
      "Su Doyma: Giriş sıcaklık (T) ise Tablo A-4, giriş basınç (P) ise Tablo A-5 açılır.",
      "Su Tek Faz: Kızgın buhar için Tablo A-6, sıkıştırılmış sıvı için Tablo A-7 (P < 5 MPa ise Tablo A-4'ten T'deki f sütunu!).",
      "R-134a: Sıcaklık doyma Tablo A-11, basınç doyma Tablo A-12, kızgın buhar Tablo A-13 kullanılır.",
      "Mükemmel Gazlar: R için A-1; c_p, c_v, k için A-2a/b; havanın T'ye bağlı u ve h değerleri için A-17 açılır.",
      "Doğrusal İnterpolasyon: Ara değer için y = y₁ + [(x − x₁)/(x₂ − x₁)] · (y₂ − y₁) oranını kur."
    ],
    tuzak: "Tablo A-7'de 5 MPa altı basınç aramak veya R-134a sorusunda su tablosu okumak.",
    ornek: "Tablo A-17'de 350 K → h = 350,49; 360 K → h = 360,58 ise 354 K'de h = 350,49 + 0,4·(360,58 − 350,49) = 354,53 kJ/kg."
  },
  {
    id: "idealgaz",
    baslik: "Mükemmel Gaz ve Birimler",
    ozet: "Birim uyumu ve mutlak Kelvin kullanılmazsa en doğru formül bile 1000 kat hatalı sonuç verir.",
    adimlar: [
      "Hal Denklemi: Toplam kütle için PV = mRT, özgül hacim için Pv = RT (R birimi kJ/kg·K).",
      "Mutlak Basınç: Her zaman kPa mutlak basınç gir (P_mut = P_atm + P_man veya P_atm − P_vak).",
      "Mutlak Sıcaklık: PV = mRT denkleminde daima Kelvin kullan — hocanın çözümlerinde T(K) = T(°C) + 273 alınır.",
      "Enerji Birimleri: kPa·m³ = kJ eder. Hız ve kot terimlerini kJ/kg yapmak için m²/s² ÷ 1000 = kJ/kg uygula.",
      "Geometri ve Zaman: cm² ÷ 10 000 = m² | litre ÷ 1000 = m³ | dakika ÷ 60 = s."
    ],
    tuzak: "PV = mRT'ye °C yazmak veya V²/2'den gelen m²/s² değerini 1000'e bölmeden entalpi ile toplamak.",
    ornek: "27 °C (300 K), 200 kPa havada v = 0,287·300/200 = 0,4305 m³/kg. Hız 200 m/s ise ke = 200²/(2·1000) = 20 kJ/kg."
  },
  {
    id: "sinirisi",
    baslik: "Sınır İşi (W_s = ∫ P dV)",
    ozet: "Hareketli pistonun P-V eğrisi altındaki alandır; genişlemede artı (+), sıkıştırmada eksi (−) işaret alır.",
    adimlar: [
      "Sabit Hacim (Rijit Kap): Sınır oynamadığı için W_s = 0.",
      "Sabit Basınç (Serbest Piston): W_s = P(V₂ − V₁) = mP(v₂ − v₁).",
      "İzotermal İdeal Gaz (T = sbt): W_s = P₁V₁·ln(V₂/V₁) = mRT·ln(V₂/V₁) = P₁V₁·ln(P₁/P₂).",
      "Politropik (P·Vⁿ = sbt, n ≠ 1): W_s = (P₂V₂ − P₁V₁)/(1 − n) = mR(T₂ − T₁)/(1 − n).",
      "İşaret Kuralı: Genişleme (V₂ > V₁) pozitif (+, çıkan iş), sıkıştırma (V₂ < V₁) negatif (−, giren iş)."
    ],
    tuzak: "Sabit basınçlı piston-silindirde hem ΔH kullanıp hem de W_s = PΔV'yi denkleme ikinci kez eklemek!",
    ornek: "300 kPa sabit basınçta 0,1 m³'ten 0,25 m³'e genişleyen gaz: W_s = 300·(0,25 − 0,10) = +45 kJ (çıkan iş)."
  }
];

window.TOPICS = [
  {
    id: "k1",
    no: "01",
    bolum: "Bölüm 3 · Kapalı Sistemler",
    sayfa: "s.69–72",
    baslik: "I. Yasa ve Kapalı Sistem Enerji Dengesi",
    kisaBaslik: "I. Yasa · Kapalı Sistem",
    kisa: "Kapalı kaba giren net enerji, içerideki enerji deposundaki değişime birebir eşittir.",
    tekCumle: "Ağzı kapalı bir kapta dışarıdan ne kadar net ısı ve iş girerse, içerideki enerji tam o kadar artar.",
    anaSimId: "enerji-terazi",
    anaSimGorev: "Üstteki mod düğmelerine bas: işsiz ısıtma, adyabatik iş, serbest piston ve vakum farkını gör.",
    bolumler: [
      {
        tip: "kartlar",
        baslik: "Kitaptaki 3 Temel Kapalı Sistem Senaryosu",
        maddeler: [
          {
            etiket: "DURUM 1 · İŞSİZ ISITMA",
            bas: "Sadece Isı Girer",
            metin: "Rijit kaptaki su alttan ısıtılır. Piston oynamadığı için tüm ısı iç enerjiyi artırır.",
            formul: "Q = ΔU"
          },
          {
            etiket: "DURUM 2 · ADYABATİK İŞ",
            bas: "Isı Yok, Sadece İş",
            metin: "Yalıtımlı kapta mikser veya elektrik ısıtıcısı çalışır. Verilen iş sıcaklığı ve iç enerjiyi yükseltir.",
            formul: "W<sub>g</sub> = ΔU"
          },
          {
            etiket: "DURUM 3 · HEM ISI HEM İŞ",
            bas: "Gerçek Piston-Silindir",
            metin: "Hem ısı girer hem piston hareket eder. Sabit basınçta sınır işi ΔU ile birleşip ΔH olur.",
            formul: "Q − W<sub>diğer</sub> = ΔH"
          }
        ]
      },
      {
        tip: "kanca",
        metin: "<b>Altın Kanca:</b> I. Yasa matematiksel bir ispat değil <i>deneysel bir doğa yasasıdır</i>. Çevrimde başlangıç=bitiş olduğu için <b>ΔE = 0 ⇒ Q<sub>net</sub> = W<sub>net</sub></b>; vakuma genişlemede karşı basınç sıfır olduğu için <b>W<sub>s</sub> = 0</b> olur!"
      },
      {
        tip: "sim",
        simId: "cevrim-vakum",
        baslik: "Çevrim Dengesi & Vakuma Genişleme",
        gorev: "Çevrim yolunu kapatıp Q_net = W_net eşitliğini ve vakum zarını patlatıp W=0 durumunu test et."
      }
    ],
    formuller: [
      {
        ad: "Genel Enerji Dengesi",
        ifade: "E<sub>giren</sub> − E<sub>çıkan</sub> = ΔE<sub>sistem</sub> = ΔU + ΔKE + ΔPE",
        aciklama: "Giren ve çıkan enerji farkı iç, kinetik ve potansiyel enerji değişimlerini verir."
      },
      {
        ad: "Hareketsiz Kapalı Sistem",
        ifade: "Q − W = ΔU = m(u<sub>2</sub> − u<sub>1</sub>)",
        aciklama: "ΔKE = ΔPE = 0; Q = Q<sub>g</sub> − Q<sub>ç</sub> ve W = W<sub>ç</sub> − W<sub>g</sub> işaret kuralıyla."
      },
      {
        ad: "Sabit Basınçlı Piston-Silindir",
        ifade: "W<sub>s</sub> + ΔU = ΔH  ⇒  Q − W<sub>diğer</sub> = ΔH = m(h<sub>2</sub> − h<sub>1</sub>)",
        aciklama: "Sabit basınç sınır işi entalpi değişimi ΔH'nin içine gömülüdür."
      },
      {
        ad: "Çevrim (Cycle) Şartı",
        ifade: "ΔE<sub>çevrim</sub> = 0  ⇒  Q<sub>net</sub> = W<sub>net</sub>",
        aciklama: "Başladığı hale dönen sistemde toplam net ısı girişi net iş çıkışına eşittir."
      }
    ],
    durumlar: [
      {
        durum: "Rijit (sabit hacimli) kap, mil/elektrik işi yok",
        sifirlanan: "W<sub>s</sub> = 0, W<sub>diğer</sub> = 0, ΔKE = ΔPE = 0",
        kalan: "Q = ΔU = m(u<sub>2</sub> − u<sub>1</sub>)"
      },
      {
        durum: "Adyabatik kapta elektrik işi / karıştırıcı",
        sifirlanan: "Q = 0, W<sub>s</sub> = 0 (rijit), ΔKE = ΔPE = 0",
        kalan: "W<sub>e,g</sub> veya W<sub>mil,g</sub> = ΔU"
      },
      {
        durum: "Sabit basınçlı piston-silindir (diğer iş yok)",
        sifirlanan: "W<sub>diğer</sub> = 0, ΔKE = ΔPE = 0",
        kalan: "Q = ΔH = m(h<sub>2</sub> − h<sub>1</sub>)"
      },
      {
        durum: "Yalıtımlı kapta vakuma genişleme",
        sifirlanan: "Q = 0, P<sub>karşı</sub> = 0 ⇒ W<sub>s</sub> = 0",
        kalan: "ΔU = 0 (u<sub>2</sub> = u<sub>1</sub>)"
      },
      {
        durum: "Kapalı çevrim",
        sifirlanan: "ΔE = 0",
        kalan: "Q<sub>net</sub> = W<sub>net</sub>"
      }
    ],
    tuzaklar: [
      "Sabit basınçlı piston-silindirde ΔH kullandıktan sonra W_s = PΔV'yi denkleme ikinci kez eklemek.",
      "Elektrik ısıtıcısı veya karıştırıcı işini (W_g) sisteme giren yerine çıkan iş gibi eksi yazmak.",
      "Kütle m ile çarpmayı unutup kJ ile kJ/kg'ı birbirinden çıkarmak."
    ],
    miniTest: [
      {
        q: "Sabit basınçlı bir piston-silindirdeki suya elektrik işi verilmeden 100 kJ ısı aktarılıyor. ΔH kaç kJ'dir?",
        siklar: ["100 kJ'den küçüktür çünkü iş yapılmıştır", "Tam 100 kJ'dir", "Sıfırdır"],
        dogru: 1,
        aciklama: "Sabit basınçta Q − W_diğer = ΔH olur; sınır işi ΔH'nin içinde olduğundan ΔH tam 100 kJ'dir."
      },
      {
        q: "Yalıtımlı rijit bir kaptaki zar patlıyor ve gaz yanındaki tamamen boş (vakum) bölmeye yayılıyor. ΔU nedir?",
        siklar: ["Pozitiftir", "Negatiftir", "Sıfırdır"],
        dogru: 2,
        aciklama: "Yalıtımlı olduğu için Q = 0, karşı basınç olmadığı için W_s = 0'dır; dolayısıyla ΔU = 0 kalır."
      }
    ],
    ilgiliSorular: ["ks2", "ks3", "ks4", "ks5", "ks6", "ks7"]
  },
  {
    id: "k2",
    no: "02",
    bolum: "Bölüm 3 · Kapalı Sistemler",
    sayfa: "s.73–74",
    baslik: "Özgül Isılar (c_v ve c_p)",
    kisaBaslik: "Özgül Isılar · c_v ve c_p",
    kisa: "1 kg maddeyi 1 °C ısıtma bedelidir; serbest piston genişlemesi yüzünden c_p daima c_v'den büyüktür.",
    tekCumle: "Aynı gazı serbest piston altında ısıtırken hem gazı ısıtır hem pistonu kaldırırsın; bu yüzden bedeli daha pahalıdır.",
    anaSimId: "ozgul-isi",
    anaSimGorev: "1 kg helyumu önce rijit kapta, sonra serbest pistonda 1 °C ısıt ve 2,07 kJ iş farkını gözle.",
    bolumler: [
      {
        tip: "kartlar",
        baslik: "Maddelerin Isı İştahı ve İki Farklı Isıtma Yolu (s.73)",
        maddeler: [
          {
            etiket: "DEMİR vs. SU (1 kg · +1 °C)",
            bas: "0,45 kJ vs 4,18 kJ",
            metin: "1 kg demiri 1 °C ısıtmak için 0,45 kJ yeter; 1 kg su için 4,18 kJ (yaklaşık 9 katı) gerekir."
          },
          {
            etiket: "SABİT HACİM (c_v)",
            bas: "1 kg Helyum → 3,12 kJ",
            metin: "Rijit kapta genişleme yoktur; verilen 3,12 kJ'nin tamamı sıcaklığı 1 °C artırır.",
            formul: "c<sub>v</sub> = (∂u/∂T)<sub>v</sub>"
          },
          {
            etiket: "SABİT BASINÇ (c_p)",
            bas: "1 kg Helyum → 5,19 kJ",
            metin: "Serbest pistonda 3,12 kJ sıcaklığa, ekstra 2,07 kJ ise pistonu yukarı itme işine gider.",
            formul: "c<sub>p</sub> = (∂h/∂T)<sub>p</sub>"
          }
        ]
      },
      {
        tip: "kanca",
        metin: "<b>Altın Kanca:</b> Tanımda 'sabit hacim / sabit basınç' geçse de c<sub>v</sub> ve c<sub>p</sub> <i>birer hal özelliğidir</i>; süreç sabit basınçlı olmasa bile du hesabı için c<sub>v</sub> kullanılabilir!"
      }
    ],
    formuller: [
      {
        ad: "Sabit Hacimde Özgül Isı",
        ifade: "c<sub>v</sub> = (∂u / ∂T)<sub>v</sub>",
        aciklama: "Birim kütleyi sabit hacimde 1 K (veya 1 °C) ısıtmak için gereken enerji."
      },
      {
        ad: "Sabit Basınçta Özgül Isı",
        ifade: "c<sub>p</sub> = (∂h / ∂T)<sub>p</sub>",
        aciklama: "Birim kütleyi sabit basınçta 1 K (veya 1 °C) ısıtmak için gereken enerji; daima c<sub>p</sub> > c<sub>v</sub>."
      },
      {
        ad: "Birim Eşdeğerliği",
        ifade: "kJ/(kg·°C) ≡ kJ/(kg·K)",
        aciklama: "1 birimlik sıcaklık değişimi söz konusu olduğundan değer °C ve K'de aynıdır."
      }
    ],
    durumlar: [
      {
        durum: "Sabit hacimli rijit kapta gaz ısıtma",
        sifirlanan: "W<sub>s</sub> = 0 (genişleme işi yok)",
        kalan: "Isı tamamen u'ya gider: c<sub>v</sub> kullanılır"
      },
      {
        durum: "Sabit basınçlı piston-silindirde gaz ısıtma",
        sifirlanan: "dP = 0",
        kalan: "Sınır işi eklendiği için c<sub>p</sub> > c<sub>v</sub> kullanılır"
      },
      {
        durum: "Katı veya sıkıştırılamayan sıvı",
        sifirlanan: "Genişleme ihmal (v ≈ sabit)",
        kalan: "c<sub>p</sub> = c<sub>v</sub> = c (tek özgül ısı)"
      }
    ],
    tuzaklar: [
      "c_v veya c_p ile ΔT çarparken °C farkına +273 eklemek (ΔT_°C = ΔT_K'dır, +273 eklenmez!).",
      "Basınç sabit değilken Q hesabı için doğrudan m·c_p·ΔT yazmak (m·c_p·ΔT yalnızca ΔH'yi verir)."
    ],
    miniTest: [
      {
        q: "1 kg helyumu 1 K ısıtmak sabit hacimde 3,12 kJ, sabit basınçta 5,19 kJ alıyor. Aradaki 2,07 kJ nereye gitmiştir?",
        siklar: ["Isı kaybına", "Pistonu itmek için yapılan sınır işine", "Molekül içi titreşime"],
        dogru: 1,
        aciklama: "Sabit basınçta gaz ısınırken genişler ve çevreye W_s = R·ΔT = 2,07 kJ kadar sınır işi yapar."
      },
      {
        q: "Havanın özgül ısısı c_p = 1,005 kJ/(kg·°C) verilmişse kJ/(kg·K) cinsinden değeri nedir?",
        siklar: ["1,005", "1,005 + 273", "1,005 / 273"],
        dogru: 0,
        aciklama: "Özgül ısı birimindeki °C ve K 1 derecelik farkı temsil ettiğinden iki birim sayıca birebir eşittir."
      }
    ],
    ilgiliSorular: ["ks1", "ks2"]
  },
  {
    id: "k3",
    no: "03",
    bolum: "Bölüm 3 · Kapalı Sistemler",
    sayfa: "s.74–77",
    baslik: "Mükemmel Gazlarda u, h, Joule Deneyi & k Oranı",
    kisaBaslik: "Mükemmel Gaz · Joule & k",
    kisa: "Mükemmel gazda u ve h yalnız sıcaklığa bağlıdır; Δu ve Δh üç doğruluk basamağıyla çözülür.",
    tekCumle: "İdeal gaz molekülleri birbirini çekmediği için basınç ne kadar değişirse değişsin enerjisi yalnızca sıcaklığa bakar.",
    anaSimId: "joule-gaz",
    anaSimGorev: "Joule'ün iki küre vanasını aç: basınç yarıya düşerken su termometresinin neden kıpırdamadığını gör.",
    bolumler: [
      {
        tip: "zincir",
        baslik: "Joule Deneyinden Δu ve Δh'ye Giden Yol",
        adimlar: [
          {
            no: "1",
            bas: "Joule Deneyi (1843)",
            metin: "Su banyosundaki dolu küreden vakuma hava boşalınca P ve v değişti ama T hiç oynamadı ⇒ u = u(T)."
          },
          {
            no: "2",
            bas: "Entalpi Çıkarımı",
            metin: "İdeal gazda Pv = RT olduğundan h = u(T) + RT olur; yani entalpi de yalnız sıcaklığa bağlıdır: h = h(T)."
          },
          {
            no: "3",
            bas: "Diferansiyel Bağlantı",
            metin: "Yalnız T'ye bağlı oldukları için her süreçte du = c_v(T)dT ve dh = c_p(T)dT geçerlidir."
          }
        ]
      },
      {
        tip: "kartlar",
        baslik: "Δu ve Δh Hesabında 3 Yöntem & Gaz Tipleri",
        maddeler: [
          {
            etiket: "YÖNTEM 1 · EN HASSAS",
            bas: "Tablo (A-17 Hava)",
            metin: "Sıcaklıktan doğrudan u ve h okunur. Büyük ΔT'lerde en doğru sonucu verir.",
            formul: "Δu = u<sub>2</sub> − u<sub>1</sub>"
          },
          {
            etiket: "YÖNTEM 2 · PRATİK",
            bas: "T_ort'da c_ort (A-2b)",
            metin: "Ortalama sıcaklık T_ort = (T_1+T_2)/2'deki c değerleri alınır; çok yüksek doğruluk sağlar.",
            formul: "Δh = c<sub>p,ort</sub>·ΔT"
          },
          {
            etiket: "YÖNTEM 3 · HIZLI & k ORANI",
            bas: "Sabit c (300 K, A-2a)",
            metin: "Tek atomlularda (He, Ar) k=1,667 ve c tüm T'lerde sabit! Hava/iki atomluda 300 K: k=1,4; c_p=1,005; c_v=0,718; R=0,287."
          }
        ]
      },
      {
        tip: "kanca",
        metin: "<b>Altın Kanca:</b> <b>h</b> ile <b>p</b> (dh = c<sub>p</sub>dT), <b>u</b> ile <b>v</b> (du = c<sub>v</sub>dT) eşleşir! Tek atomlu gazlar (He, Ar, Ne) ısındıkça dönüp titreşmediği için c<sub>p</sub> ve c<sub>v</sub> değerleri her sıcaklıkta sabittir."
      }
    ],
    formuller: [
      {
        ad: "Sıcaklık Bağımlılığı",
        ifade: "u = u(T),  h = h(T)  ⇒  du = c<sub>v</sub>(T)dT,  dh = c<sub>p</sub>(T)dT",
        aciklama: "Basınç değişse bile sıcaklık sabitken Δu = 0 ve Δh = 0 kalır."
      },
      {
        ad: "Ortalama / Sabit Özgül Isı",
        ifade: "Δu = c<sub>v,ort</sub>(T<sub>2</sub> − T<sub>1</sub>),   Δh = c<sub>p,ort</sub>(T<sub>2</sub> − T<sub>1</sub>)",
        aciklama: "T<sub>ort</sub> = (T<sub>1</sub> + T<sub>2</sub>)/2'de okunan c değerleri geniş aralıklarda da çok tutarlıdır."
      },
      {
        ad: "Mayer Bağıntısı (Kütle ve Molar)",
        ifade: "c<sub>p</sub> = c<sub>v</sub> + R   |   c̄<sub>p</sub> = c̄<sub>v</sub> + R<sub>u</sub>  (R<sub>u</sub> = 8,3145 kJ/kmol·K)",
        aciklama: "c<sub>p</sub> ile c<sub>v</sub> arasındaki fark her zaman gaz sabitine eşittir."
      },
      {
        ad: "Özgül Isı Oranı (k)",
        ifade: "k = c<sub>p</sub> / c<sub>v</sub>   (Tek atomlu: 1,667 | Hava 300 K: 1,400)",
        aciklama: "c<sub>v</sub> = R/(k−1) ve c<sub>p</sub> = kR/(k−1) ile R ve k'dan c değerleri çekilir."
      }
    ],
    durumlar: [
      {
        durum: "Hava için yüksek sıcaklık farkı (örn. 300 K → 1200 K)",
        sifirlanan: "Sabit 300 K c kabulü hata verir",
        kalan: "Tablo A-17'den u<sub>2</sub>−u<sub>1</sub> veya h<sub>2</sub>−h<sub>1</sub> oku (Yöntem 1)"
      },
      {
        durum: "Tek atomlu gaz (He, Ar, Ne) her sıcaklıkta",
        sifirlanan: "c(T) değişimi sıfırdır",
        kalan: "Sabit c ile tam sonuç verir (k = 1,667)"
      },
      {
        durum: "İzotermal mükemmel gaz (T<sub>1</sub> = T<sub>2</sub>)",
        sifirlanan: "ΔT = 0 ⇒ Δu = 0 ve Δh = 0",
        kalan: "Q = W"
      }
    ],
    tuzaklar: [
      "Δu için c_p kullanmak veya Δh için c_v kullanmak.",
      "Soruda Tablo A-17 istenmişken sabit 1,005 kJ/(kg·K) kullanmak (veya tam tersi sabit c kabulü varken A-17'ye gidip zaman kaybetmek)."
    ],
    miniTest: [
      {
        q: "Helyum gazı 300 K'den 1500 K'ye ısıtılıyor. Hangi yöntemle Δh hatasız bulunur?",
        siklar: ["Yalnızca Tablo A-17 ile", "Sabit c_p ile çünkü tek atomlu gazlarda c_p sıcaklıktan bağımsızdır", "Δh = v·ΔP ile"],
        dogru: 1,
        aciklama: "Tek atomlu gazlarda (He, Ar, Ne) molekül içi dönme/titreşim olmadığından c_p ve c_v tüm sıcaklıklarda sabittir ve k=1,667'dir."
      },
      {
        q: "Bir ideal gazın T₁ = 400 K'deki basıncı izotermal olarak 100 kPa'dan 500 kPa'ya çıkarılıyor. Δu nedir?",
        siklar: ["Pozitiftir", "Negatiftir", "Sıfırdır"],
        dogru: 2,
        aciklama: "Joule deneyinin sonucu: Mükemmel gazın iç enerjisi yalnız T'ye bağlıdır; T sabitse basınç artsa da Δu = 0 olur."
      }
    ],
    ilgiliSorular: ["ks1", "ks2", "uy4"]
  },
  {
    id: "k4",
    no: "04",
    bolum: "Bölüm 3 · Kapalı Sistemler",
    sayfa: "s.77–78",
    baslik: "Katı ve Sıvılarda u, h & Sıkıştırılmış Sıvı",
    kisaBaslik: "Katı, Sıvı & Sıkıştırılmış",
    kisa: "Katı ve sıvılar sıkıştırılamadığı için c_p=c_v=c olur; entalpi farkında v·ΔP basınç terimi yer alır.",
    tekCumle: "Su dolu bir şırıngayı ne kadar sıkıştırırsan sıkıştır hacmi kıpırdamadığı için iki ayrı özgül ısıya gerek kalmaz.",
    anaSimId: "sikistirilmis-sivi",
    anaSimGorev: "Sıkıştırılmış suya basınç bas ve hacim değişmediği için v, u ile h'nin nasıl davrandığını karşılaştır.",
    bolumler: [
      {
        tip: "kartlar",
        baslik: "Sıkıştırılamayan Maddede 2 Özel Durum & Sıkıştırılmış Sıvı",
        maddeler: [
          {
            etiket: "SABİT BASINÇTA ISITMA",
            bas: "ΔP = 0 → Basınç Terimi Yok",
            metin: "Çaydanlıkta su ısıtma veya sıcak metal blok soğutmada v·ΔP sıfırdır.",
            formul: "Δh = Δu = c<sub>ort</sub>·ΔT"
          },
          {
            etiket: "POMPADA BASINÇ ARTIŞI",
            bas: "ΔT = 0 → İç Enerji Sabit",
            metin: "Su pompası sıcaklığı değiştirmeden basıncı yükseltir; Δu=0 kalır, entalpi v·ΔP kadar artar.",
            formul: "Δh = v·(P<sub>2</sub> − P<sub>1</sub>)"
          },
          {
            etiket: "SIKIŞTIRILMIŞ SIVI YAKLAŞIMI",
            bas: "Tablo A-7 Yoksa / P < 5 MPa",
            metin: "v çok küçük (~0,001) olduğundan orta basınçta ikinci terim ihmal edilir; daima T'deki f alınır!",
            formul: "h ≈ h<sub>f@T</sub>"
          }
        ]
      },
      {
        tip: "kanca",
        metin: "<b>Altın Kanca:</b> Sıkıştırılmış sıvıda asla verilen basınçtaki (P) doyma satırına bakma; <b>daima verilen sıcaklıktaki (T) f sütununu</b> (v<sub>f@T</sub>, u<sub>f@T</sub>, h<sub>f@T</sub>) oku!"
      }
    ],
    formuller: [
      {
        ad: "Tek Özgül Isı & İç Enerji",
        ifade: "c<sub>p</sub> = c<sub>v</sub> = c  (Tablo A-3)   ⇒   Δu = c<sub>ort</sub>(T<sub>2</sub> − T<sub>1</sub>)",
        aciklama: "Katı ve sıvıların iç enerjisi yalnızca sıcaklığa bağlıdır."
      },
      {
        ad: "Genel Entalpi Değişimi",
        ifade: "Δh = Δu + v·ΔP = c<sub>ort</sub>(T<sub>2</sub> − T<sub>1</sub>) + v(P<sub>2</sub> − P<sub>1</sub>)",
        aciklama: "v sabit olduğu için Δ(Pv) = v·ΔP olarak entalpiye eklenir."
      },
      {
        ad: "Hassas Sıkıştırılmış Sıvı Entalpisi",
        ifade: "h<sub>(P,T)</sub> ≈ h<sub>f@T</sub> + v<sub>f@T</sub>(P − P<sub>doy@T</sub>)  ≈  h<sub>f@T</sub>",
        aciklama: "Orta ve düşük basınçlarda ikinci terim çok küçük kaldığından doğrudan h<sub>f@T</sub> alınır."
      }
    ],
    durumlar: [
      {
        durum: "Sabit basınçta katı veya sıvı ısıtma/soğutma",
        sifirlanan: "v·ΔP = 0",
        kalan: "Δh = Δu = c<sub>ort</sub>·ΔT"
      },
      {
        durum: "Sıvı pompasında izotermal basınçlandırma",
        sifirlanan: "ΔT = 0 ⇒ Δu = 0",
        kalan: "Δh = v·(P<sub>2</sub> − P<sub>1</sub>)"
      },
      {
        durum: "Sıkıştırılmış sıvı (P < 5 MPa)",
        sifirlanan: "v<sub>f@T</sub>(P − P<sub>doy@T</sub>) ihmal",
        kalan: "v ≈ v<sub>f@T</sub>, u ≈ u<sub>f@T</sub>, h ≈ h<sub>f@T</sub>"
      }
    ],
    tuzaklar: [
      "Sıkıştırılmış sıvı yaklaşımında T yerine P satırından f değeri okumak!",
      "Pompa sorusunda ΔT = 0 diyerek Δh = 0 yazmak (pompa işini üreten terim v·ΔP'dir)."
    ],
    miniTest: [
      {
        q: "1000 kPa ve 40 °C'deki sıkıştırılmış sıvı suyun entalpisi yaklaşım ile hangi tablo satırından alınır?",
        siklar: ["P = 1000 kPa'daki h_f", "T = 40 °C'deki h_f", "T = 40 °C'deki h_g"],
        dogru: 1,
        aciklama: "Sıkıştırılmış sıvının özellikleri basınca değil sıcaklığa duyarlıdır; bu yüzden daima T = 40 °C'deki h_f@T alınır."
      },
      {
        q: "Sıvı suyun sıcaklığı değişmeden basıncı 100 kPa'dan 5100 kPa'ya pompalanıyor (v ≈ 0,001 m³/kg). Δh kaç kJ/kg'dır?",
        siklar: ["0 kJ/kg", "5 kJ/kg", "5000 kJ/kg"],
        dogru: 1,
        aciklama: "ΔT = 0 olduğundan Δu = 0; Δh = v·ΔP = 0,001 · (5100 − 100) = 5 kJ/kg."
      }
    ],
    ilgiliSorular: ["ks6", "uy6", "uy7"]
  },
  {
    id: "k5",
    no: "05",
    bolum: "Bölüm 4 · Kontrol Hacimleri",
    sayfa: "s.78–83",
    baslik: "Kontrol Hacmi, Debi & Akış İşi",
    kisaBaslik: "Kontrol Hacmi & Akış İşi",
    kisa: "Açık sistemde akan akışkan Pv akış işi taşır; bu yüzden denklemde h kullanılır.",
    tekCumle: "Borunun içindeki su ilerlerken arkasındaki suyu ittiği için durgun halden farklı olarak ekstra bir itme enerjisi taşır.",
    anaSimId: "debi-akis-isi",
    anaSimGorev: "Sıvı ve gaz kompresörü modlarını değiştir: kütle debisinin her zaman, hacim debisinin ise sadece sıvıda korunduğunu gör.",
    bolumler: [
      {
        tip: "kartlar",
        baslik: "Debi Kuralları & Durgun vs. Akan Enerji (s.78–83)",
        maddeler: [
          {
            etiket: "SIVI (SIKIŞTIRILAMAZ)",
            bas: "Hem ṁ hem V̇ Sabit",
            metin: "Yoğunluk değişmediği için boru daralınca kütle debisi de hacim debisi de aynı kalır, hız artar.",
            formul: "V̇<sub>1</sub> = V̇<sub>2</sub> ,  ṁ<sub>1</sub> = ṁ<sub>2</sub>"
          },
          {
            etiket: "GAZ (KOMPRESÖR / LÜLE)",
            bas: "ṁ Sabit, V̇ Değişir!",
            metin: "Gaz sıkışıp yoğunluğu arttığı için çıkışta hacim debisi küçülür; yalnız kütle debisi korunur.",
            formul: "ṁ<sub>1</sub> = ṁ<sub>2</sub> ,  V̇<sub>1</sub> ≠ V̇<sub>2</sub>"
          },
          {
            etiket: "AKIŞ İŞİ PAKETİ",
            bas: "e = u+ke+pe → θ = h+ke+pe",
            metin: "Akışkanı içeri iten Pv işi, u ile birleşip entalpi (h = u+Pv) içine gömülür.",
            formul: "w<sub>akış</sub> = P·v"
          }
        ]
      },
      {
        tip: "sim",
        simId: "akis-isi-paket",
        baslik: "Akış İşi (Pv) ve Entalpi Paketi",
        gorev: "Paketi kontrol yüzeyinden içeri it: arka pistonun yaptığı Pv işinin u ile birleşip θ = h+ke+pe'ye dönüşümünü izle."
      },
      {
        tip: "kanca",
        metin: "<b>Altın Kanca:</b> Durgun kapta akış olmadığı için <b>u</b>, kontrol yüzeyinden geçen akışta akış işi Pv dahil olduğu için daima <b>h</b> yazılır!"
      }
    ],
    formuller: [
      {
        ad: "Hacim ve Kütle Debisi",
        ifade: "V̇ = V<sub>ort</sub>·A<sub>c</sub> (m³/s)   |   ṁ = ρ·V̇ = (V<sub>ort</sub>·A<sub>c</sub>)/v (kg/s)",
        aciklama: "Kesit üzerinden ortalama akış hızı V<sub>ort</sub> ile hesaplanır."
      },
      {
        ad: "Sürekli Akış Kütlenin Korunumu",
        ifade: "Σṁ<sub>g</sub> = Σṁ<sub>ç</sub>   ⇒   ρ<sub>1</sub>V<sub>1</sub>A<sub>1</sub> = ρ<sub>2</sub>V<sub>2</sub>A<sub>2</sub>",
        aciklama: "Sürekli akışta kontrol hacminin içinde kütle birikmez (Δm<sub>KH</sub> = 0)."
      },
      {
        ad: "Akış İşi ve Akan Akışkan Enerjisi",
        ifade: "w<sub>akış</sub> = P·v   |   θ = (u + Pv) + ke + pe = h + V²/2000 + gz/1000",
        aciklama: "h = u + Pv sayesinde akış işi entalpinin içinde otomatik taşınır."
      }
    ],
    durumlar: [
      {
        durum: "Sıvı akışı (ρ = sabit)",
        sifirlanan: "Yoğunluk değişimi (Δρ = 0)",
        kalan: "ṁ<sub>1</sub> = ṁ<sub>2</sub> ve V̇<sub>1</sub> = V̇<sub>2</sub>"
      },
      {
        durum: "Gaz akışı (kompresör, türbin, lüle)",
        sifirlanan: "Hacim debisi eşitliği YOKTUR",
        kalan: "Yalnız ṁ<sub>1</sub> = ṁ<sub>2</sub> (V<sub>1</sub>A<sub>1</sub>/v<sub>1</sub> = V<sub>2</sub>A<sub>2</sub>/v<sub>2</sub>)"
      },
      {
        durum: "Kontrol yüzeyini geçen akışkan enerjisi",
        sifirlanan: "Akış işi Pv ayrıca eklenmez",
        kalan: "θ = h + ke + pe"
      }
    ],
    tuzaklar: [
      "Hava kompresöründe giriş V̇_1 verilmişken çıkışta da V̇_2 = V̇_1 almak (önce ṁ = V̇_1/v_1 bul!).",
      "Çap d yerine yarıçap r yazmak veya cm² alanı 10 000'e bölmeden A·V hesabına sokmak."
    ],
    miniTest: [
      {
        q: "Bir hava kompresörüne 2 m³/s hacim debisiyle hava giriyor. Basınç 5 katına çıktığında çıkış hacim debisi V̇₂ için ne söylenir?",
        siklar: ["Yine 2 m³/s olur", "Yoğunluk arttığı için 2 m³/s'den küçüktür", "Kütle debisi azalır"],
        dogru: 1,
        aciklama: "Gaz sıkıştırıldığında kütle debisi ṁ korunur ama yoğunluk arttığı için hacim debisi V̇ = ṁ/ρ küçülür."
      },
      {
        q: "Borudan akan akışkanın enerjisinde neden u yerine h kullanılır?",
        siklar: ["Sıcaklık daha yüksek olduğu için", "h = u + Pv akış işini içine gömdüğü için", "Hız sıfır olduğu için"],
        dogru: 1,
        aciklama: "Akışkanı kontrol hacmine itmek için gereken Pv akış işi u ile toplanarak h içinde taşınır."
      }
    ],
    ilgiliSorular: ["as1", "as2", "as3"]
  },
  {
    id: "k6",
    no: "06",
    bolum: "Bölüm 4 · Kontrol Hacimleri",
    sayfa: "s.84–88",
    baslik: "Sürekli Akışlı Açık Sistemler (SAAS) Enerji Dengesi",
    kisaBaslik: "SAAS Enerji Dengesi",
    kisa: "Sürekli çalışan makinede içeride enerji birikmez; saniyede giren toplam enerji çıkana eşittir.",
    tekCumle: "Saatlerdir aynı ayarda çalışan bir makinenin kasasına her saniye giren enerji ile çıkan enerji kuruşu kuruşuna eşittir.",
    anaSimId: "saas-dengi",
    anaSimGorev: "Sürekli akış terazisinde Q̇, Ẇ ve ṁ·θ terimlerini aç-kapat; ÷1000 birim kilidini test et.",
    bolumler: [
      {
        tip: "kartlar",
        baslik: "Sürekli vs. Üniform ve Enerji Duyarlılığı (s.84–88)",
        maddeler: [
          {
            etiket: "SÜREKLİ vs. ÜNİFORM",
            bas: "Zamana Karşı Sabit",
            metin: "'Sürekli' aynı noktada zamanla değişmemek demektir (giriş≠çıkış olabilir). 'Üniform' ise konumla değişmemektir."
          },
          {
            etiket: "KİNETİK DUYARLILIK",
            bas: "500→502 m/s = 1 kJ/kg!",
            metin: "1 kJ/kg fark için hız 0→45, 50→67, 100→110, 200→205 veya 500→502 m/s artar. Yüksek hızda küçük artış dev enerji eder!"
          },
          {
            etiket: "POTANSİYEL & ÷1000",
            bas: "102 m = 1 kJ/kg",
            metin: "1 kJ/kg için 102 m kot farkı gerekir (genelde ihmal). V²/2 ve gz m²/s² çıkar; h ile toplarken mutlaka 1000'e böl!"
          }
        ]
      },
      {
        tip: "sim",
        simId: "hiz-enerji-patlama",
        baslik: "Hız Yarışı: 1 kJ/kg Ne Kadar Hız İster?",
        gorev: "Başlangıç hızını 0'dan 500 m/s'ye kaydır: 1 kJ/kg için gereken ΔV'nin nasıl daraldığını ve ÷1000 etkisini gör."
      },
      {
        tip: "kanca",
        metin: "<b>Altın Kanca:</b> SAAS denkleminde asla <b>Ẇ<sub>sınır</sub></b> arama; akış işi zaten h'nin içindedir. Denklemdeki Ẇ sadece dönen mil veya elektrik işidir!"
      }
    ],
    formuller: [
      {
        ad: "Süreklilik Şartları",
        ifade: "dm<sub>KH</sub>/dt = 0 ,  dE<sub>KH</sub>/dt = 0   ⇒   Ė<sub>giren</sub> = Ė<sub>çıkan</sub>",
        aciklama: "Kontrol hacmi içinde kütle ve enerji zamana göre değişmez."
      },
      {
        ad: "Genel SAAS Enerji Dengesi",
        ifade: "Q̇<sub>g</sub> + Ẇ<sub>g</sub> + Σṁ<sub>g</sub>(h + V²/2000 + gz/1000) = Q̇<sub>ç</sub> + Ẇ<sub>ç</sub> + Σṁ<sub>ç</sub>(h + V²/2000 + gz/1000)",
        aciklama: "Tüm terimler kW (kJ/s) birimindedir; ÷1000 m²/s² terimlerini kJ/kg yapar."
      },
      {
        ad: "Tek Giriş-Çıkış Biçimi",
        ifade: "q − w = (h<sub>2</sub> − h<sub>1</sub>) + (V<sub>2</sub>² − V<sub>1</sub>²)/2000 + g(z<sub>2</sub> − z<sub>1</sub>)/1000",
        aciklama: "Birim kütle başına net ısı eksi net iş, entalpi, KE ve PE değişimlerine eşittir."
      }
    ],
    durumlar: [
      {
        durum: "Standart tek akışlı makine (düşük hız, aynı kot)",
        sifirlanan: "Δke ≈ 0, Δpe ≈ 0",
        kalan: "Q̇<sub>g</sub> + Ẇ<sub>g</sub> + ṁh<sub>1</sub> = Q̇<sub>ç</sub> + Ẇ<sub>ç</sub> + ṁh<sub>2</sub>"
      },
      {
        durum: "Yüksek hızlı makine (lüle, yayıcı, hızlı kompresör)",
        sifirlanan: "Δpe ≈ 0",
        kalan: "(V<sub>2</sub>² − V<sub>1</sub>²)/2000 terimi korunur"
      },
      {
        durum: "Baraj türbini / derin kuyu pompası",
        sifirlanan: "Isı değişimi küçük",
        kalan: "g(z<sub>2</sub> − z<sub>1</sub>)/1000 terimi eklenir (g = 9,81 m/s²)"
      }
    ],
    tuzaklar: [
      "V²/2 sonucunu 1000'e bölmeden h ile toplamak (sonucu 1000 kat saptırır!).",
      "Sürekli akışta giriş ve çıkış sıcaklıklarının da aynı olması gerektiğini sanmak (süreklilik zamana göredir, konuma göre değil)."
    ],
    miniTest: [
      {
        q: "Hangi hız artışı tam 1 kJ/kg'lık kinetik enerji artışına karşılık gelir?",
        siklar: ["500 → 502 m/s", "0 → 1 m/s", "100 → 200 m/s"],
        dogru: 0,
        aciklama: "(502² − 500²)/2000 = (252004 − 250000)/2000 ≈ 1 kJ/kg! Yüksek hızda 2 m/s fark bile 1 kJ/kg eder."
      },
      {
        q: "200 m/s hızla akan havanın kinetik enerjisi kaç kJ/kg'dır?",
        siklar: ["20 000 kJ/kg", "20 kJ/kg", "0,2 kJ/kg"],
        dogru: 1,
        aciklama: "V²/(2·1000) = 200²/2000 = 40 000/2000 = 20 kJ/kg."
      }
    ],
    ilgiliSorular: ["as4", "uy2", "uy3", "uy4"]
  },
  {
    id: "k7",
    no: "07",
    bolum: "Bölüm 4 · Kontrol Hacimleri",
    sayfa: "s.89–90",
    baslik: "Lüle, Yayıcı, Türbin & Kompresör",
    kisaBaslik: "Lüle, Türbin & Kompresör",
    kisa: "Lüle hızı, yayıcı basıncı artırır; türbin iş üretir, kompresör/pompa/fan ise iş tüketir.",
    tekCumle: "Hortumun ucunu sıkmak basıncı hıza çevirir; çarkı çevirirsen güç üretirsin, motorla sen çevirirsen basıncı yükseltirsin.",
    anaSimId: "lule-yayici",
    anaSimGorev: "Lüle ve yayıcı arasında geçiş yap: daralma ile hızın fırlamasını, genişleme ile basınca dönüşümünü izle.",
    bolumler: [
      {
        tip: "kartlar",
        baslik: "4 Temel Akış Makinesi Karşılaştırması (s.89–90)",
        maddeler: [
          {
            etiket: "LÜLE vs. YAYICI",
            bas: "Ẇ = 0 , Q̇ ≈ 0",
            metin: "Ses altında lüle daralır (P↓, V↑); yayıcı genişler (V↓, P↑). İş yoktur, yalnız h ile V²/2000 takas edilir.",
            formul: "h<sub>1</sub> + V<sub>1</sub>²/2000 = h<sub>2</sub> + V<sub>2</sub>²/2000"
          },
          {
            etiket: "TÜRBİN",
            bas: "İş Üretir (Ẇ<sub>ç</sub> > 0)",
            metin: "Yüksek P/T'li akışkan kanatları döndürür. Genelde adyabatiktir (Q̇≈0); hız verilmemişse Δke ihmal edilir.",
            formul: "Ẇ<sub>ç</sub> ≈ ṁ(h<sub>1</sub> − h<sub>2</sub>)"
          },
          {
            etiket: "KOMPRESÖR · FAN · POMPA",
            bas: "İş Tüketir (Ẇ<sub>g</sub> > 0)",
            metin: "Kompresör gazı yüksek P'ye basar, fan düşük ΔP ile hava sürer, pompa sıvı basar. Yüksek hızda (UY-3) KE eklenir!",
            formul: "Ẇ<sub>g</sub> ≈ ṁ(h<sub>2</sub> − h<sub>1</sub>) + Q̇<sub>ç</sub>"
          }
        ]
      },
      {
        tip: "sim",
        simId: "turbin-kompresor",
        baslik: "Türbin (Ẇ_ç) vs. Kompresör (Ẇ_g) Güç Sahnesi",
        gorev: "Türbin ile kompresörü kıyasla; yüksek hız ve gövde soğutması (Q̇_ç) şalterlerini açıp etkisini gör."
      },
      {
        tip: "kanca",
        metin: "<b>Altın Kanca:</b> Soruda giriş veya çıkış hızı/kesit alanı verilmişse (ör. UY-3) Δke <b>asla ihmal edilmez</b>. Lülede ise V<sub>2</sub>'yi ihmal etmek lüleyi yok etmek demektir!"
      }
    ],
    formuller: [
      {
        ad: "Lüle ve Yayıcı Enerji Dengesi",
        ifade: "h<sub>1</sub> + V<sub>1</sub>²/2000 = h<sub>2</sub> + V<sub>2</sub>²/2000",
        aciklama: "Lüle çıkış hızı V<sub>2</sub> = √[2000·(h<sub>1</sub> − h<sub>2</sub>) + V<sub>1</sub>²] ile bulunur."
      },
      {
        ad: "Türbin Güç Çıkışı",
        ifade: "Ẇ<sub>ç</sub> = ṁ[(h<sub>1</sub> − h<sub>2</sub>) + (V<sub>1</sub>² − V<sub>2</sub>²)/2000] − Q̇<sub>ç</sub>",
        aciklama: "Adyabatik ve ihmal edilebilir Δke durumunda Ẇ<sub>ç</sub> = ṁ(h<sub>1</sub> − h<sub>2</sub>)."
      },
      {
        ad: "Kompresör / Pompa / Fan Güç Girişi",
        ifade: "Ẇ<sub>g</sub> = ṁ[(h<sub>2</sub> − h<sub>1</sub>) + (V<sub>2</sub>² − V<sub>1</sub>²)/2000] + Q̇<sub>ç</sub>",
        aciklama: "Gövde soğutması veya çevreye ısı kaybı varsa Q̇<sub>ç</sub> artı olarak sağda yer alır."
      }
    ],
    durumlar: [
      {
        durum: "Lüle (ses altı daralan)",
        sifirlanan: "Ẇ = 0, Q̇ ≈ 0, Δpe ≈ 0 (genelde V<sub>1</sub> ≪ V<sub>2</sub>)",
        kalan: "V<sub>2</sub> = √[2000(h<sub>1</sub> − h<sub>2</sub>) + V<sub>1</sub>²]"
      },
      {
        durum: "Yayıcı (ses altı genişleyen)",
        sifirlanan: "Ẇ = 0, Q̇ ≈ 0, Δpe ≈ 0 (genelde V<sub>2</sub> ≪ V<sub>1</sub>)",
        kalan: "h<sub>2</sub> = h<sub>1</sub> + (V<sub>1</sub>² − V<sub>2</sub>²)/2000"
      },
      {
        durum: "Adyabatik türbin (hız ihmal)",
        sifirlanan: "Q̇ = 0, Δke = Δpe = 0",
        kalan: "Ẇ<sub>ç</sub> = ṁ(h<sub>1</sub> − h<sub>2</sub>)"
      },
      {
        durum: "Soğutmalı & hızlı kompresör",
        sifirlanan: "Δpe = 0",
        kalan: "Ẇ<sub>g</sub> = ṁ(h<sub>2</sub> − h<sub>1</sub> + (V<sub>2</sub>²−V<sub>1</sub>²)/2000) + Q̇<sub>ç</sub>"
      }
    ],
    tuzaklar: [
      "Lüle formülünde 2000 yerine 2 yazıp karekök almak (h farkı kJ/kg'dır, ×1000 unutulmamalı!).",
      "Soğutulan kompresörde Q̇_ç ısı kaybını denklemden çıkarmak yerine eklemek gerektiğini unutmak (Ė_g = Ė_ç → Ẇ_g + ṁh_1 = Q̇_ç + ṁh_2)."
    ],
    miniTest: [
      {
        q: "Hızı yüksek bir buharın basıncını hiç iş harcamadan ve hareketli parça kullanmadan yükseltmek için hangi cihaz kullanılır?",
        siklar: ["Lüle", "Yayıcı (Difüzör)", "Kompresör"],
        dogru: 1,
        aciklama: "Yayıcı, akışkanı genişleyen kanalda yavaşlatarak kinetik enerjiyi basınca ve entalpiye dönüştürür."
      },
      {
        q: "Bir lüle sorusunda h₁ − h₂ = 20 kJ/kg ve V₁ ≈ 0 ise çıkış hızı V₂ kaç m/s'dir?",
        siklar: ["6,32 m/s", "200 m/s", "400 m/s"],
        dogru: 1,
        aciklama: "V₂ = √(2000 · 20) = √40 000 = 200 m/s."
      }
    ],
    ilgiliSorular: ["as1", "as4", "uy2", "uy3", "uy4"]
  },
  {
    id: "k8",
    no: "08",
    bolum: "Bölüm 4 · Kontrol Hacimleri",
    sayfa: "s.90–92",
    baslik: "Kısılma Vanaları & Karışma Odaları",
    kisaBaslik: "Kısılma & Karışma Odası",
    kisa: "Kısılma vanası h_2=h_1 ile basıncı (gerçek akışkanda sıcaklığı da) düşürür; karışma odası iki akışı toplar.",
    tekCumle: "Dar bir aralıktan sürtünerek geçen soğutucu basınçla birlikte soğur; T-borusunda buluşan sıcak ve soğuk su ise ılıklaşır.",
    anaSimId: "kisilma-vanasi",
    anaSimGorev: "Akışkanı R-134a ve Hava arasında değiştir: izentalpik kısılmada u ile Pv'nin nasıl takas edildiğini gör.",
    bolumler: [
      {
        tip: "kartlar",
        baslik: "Kısılma Vanası, s.91 Örneği & Karışma Odası",
        maddeler: [
          {
            etiket: "KISILMA vs. TÜRBİN",
            bas: "Ucuz ve İşsiz Basınç Düşürücü",
            metin: "Ayarlanabilir vana, gözenekli tapa veya kılcal borudur. Türbin gibi iş üretmez (Ẇ=0, Q̇≈0) ama ucuz ve basittir.",
            formul: "h<sub>2</sub> = h<sub>1</sub>"
          },
          {
            etiket: "KİTAP s.91 SAYISAL TAKASI",
            bas: "u: 94,79→88,79 | Pv: 0,68→6,68",
            metin: "Soğutucuda h = 95,47 sabit kalır ama u'dan 6 kJ/kg düşüp Pv'ye geçer; bu yüzden sıcaklık düşer!",
            formul: "İdeal gazda: T<sub>2</sub> = T<sub>1</sub>"
          },
          {
            etiket: "KARIŞMA ODASI (DUŞ T)",
            bas: "Kütle + Enerji Ortalaması",
            metin: "Banyoda sıcak ve soğuk suyun karıştığı T-parçasıdır. Ẇ=0, Q̇≈0 ile debiler ve entalpiler toplanır.",
            formul: "ṁ<sub>1</sub>h<sub>1</sub> + ṁ<sub>2</sub>h<sub>2</sub> = ṁ<sub>3</sub>h<sub>3</sub>"
          }
        ]
      },
      {
        tip: "sim",
        simId: "karisma-odasi",
        baslik: "Karışma Odası (Sıcak + Soğuk T-Bağlantısı)",
        gorev: "Sıcak ve soğuk su vanalarını ayarla: çıkan debi ṁ₃ ve karışım sıcaklığı T₃'ün nasıl dengelendiğini gör."
      },
      {
        tip: "kanca",
        metin: "<b>Altın Kanca:</b> Kısılma vanasında <b>T<sub>2</sub> = T<sub>1</sub></b> sadece <i>mükemmel gazlar</i> için doğrudur; R-134a ve su buharında <b>h<sub>2</sub> = h<sub>1</sub></b> sabit tutulup yeni basınçtan yeni T<sub>2</sub> okunur!"
      }
    ],
    formuller: [
      {
        ad: "Kısılma Vanası (İzentalpik Süreç)",
        ifade: "h<sub>2</sub> = h<sub>1</sub>   ⇒   u<sub>2</sub> + P<sub>2</sub>v<sub>2</sub> = u<sub>1</sub> + P<sub>1</sub>v<sub>1</sub>",
        aciklama: "Vana, gözenekli tapa ve kılcal boruda entalpi sabit kalır."
      },
      {
        ad: "Mükemmel Gazda Kısılma",
        ifade: "h = h(T)  ⇒  h<sub>2</sub> = h<sub>1</sub>  ⇒  T<sub>2</sub> = T<sub>1</sub>",
        aciklama: "İdeal gaz kısılmadan sonra aynı sıcaklıkta çıkar."
      },
      {
        ad: "Karışma Odası Kütle & Enerji Dengesi",
        ifade: "ṁ<sub>1</sub> + ṁ<sub>2</sub> = ṁ<sub>3</sub>   |   ṁ<sub>1</sub>h<sub>1</sub> + ṁ<sub>2</sub>h<sub>2</sub> = ṁ<sub>3</sub>h<sub>3</sub>",
        aciklama: "Genellikle tüm akışlar aynı sabit basınçta birleşir; Q̇ ≈ 0, Ẇ = 0."
      }
    ],
    durumlar: [
      {
        durum: "Kısılma vanasında R-134a veya su buharı",
        sifirlanan: "Ẇ = 0, Q̇ ≈ 0, Δke ≈ Δpe ≈ 0",
        kalan: "h<sub>2</sub> = h<sub>1</sub> (P↓, T↓, kuruluk x↑)"
      },
      {
        durum: "Kısılma vanasında mükemmel gaz (hava, azot)",
        sifirlanan: "Ẇ = 0, Q̇ ≈ 0, Δh = 0",
        kalan: "T<sub>2</sub> = T<sub>1</sub> (yalnız P düşer)"
      },
      {
        durum: "Yalıtımlı karışma odası",
        sifirlanan: "Ẇ = 0, Q̇ ≈ 0, Δke ≈ Δpe ≈ 0",
        kalan: "ṁ<sub>1</sub> + ṁ<sub>2</sub> = ṁ<sub>3</sub> ve ṁ<sub>1</sub>h<sub>1</sub> + ṁ<sub>2</sub>h<sub>2</sub> = ṁ<sub>3</sub>h<sub>3</sub>"
      }
    ],
    tuzaklar: [
      "R-134a kısılma sorusunda T₂ = T₁ sanmak (buzdolabını soğutan şey kısılma sırasındaki sıcaklık düşüşüdür!).",
      "Karışma odasında ṁ₃ = ṁ₁ + ṁ₂ yazmayı unutup iki girişi aynı debi kabul etmek."
    ],
    miniTest: [
      {
        q: "Buzdolabındaki R-134a kılcal borudan geçerken h = 95,47 kJ/kg sabit kalıyor ama sıcaklık düşüyor. Nedeni nedir?",
        siklar: ["Dışarıya yüksek ısı kaybeder", "İç enerji u azalıp Pv akış enerjisine dönüşür", "Türbin işi üretilir"],
        dogru: 1,
        aciklama: "Kitap s.91 örneğindeki gibi u (94,79→88,79) düşerken Pv (0,68→6,68) artar; u düştüğü için sıcaklık düşer."
      },
      {
        q: "Karışma odasına 2 kg/s (h₁=200) ve 3 kg/s (h₂=100) su giriyor. Çıkış entalpisi h₃ kaç kJ/kg'dır?",
        siklar: ["150", "140", "300"],
        dogru: 1,
        aciklama: "ṁ₃ = 2+3 = 5 kg/s; h₃ = (2·200 + 3·100)/5 = 700/5 = 140 kJ/kg."
      }
    ],
    ilgiliSorular: ["uy5", "uy6"]
  },
  {
    id: "k9",
    no: "09",
    bolum: "Bölüm 4 · Kontrol Hacimleri",
    sayfa: "s.92–94",
    baslik: "Isı Değiştiricileri & Boru / Kanal Akışları",
    kisaBaslik: "Eşanjör & Boru Akışları",
    kisa: "Eşanjörde iki akış karışmaz; tüm cihazda Q̇=0, tek akışkanda Q̇≠0 yazılır.",
    tekCumle: "İki akışkanı taşıyan kutuyu dıştan sararsan net ısı sıfırdır; büyüteci tek boruya tutarsan aktarılan ısıyı görürsün.",
    anaSimId: "isi-degistirici",
    anaSimGorev: "Kontrol hacmi sınırını 'Tüm Cihaz (Q̇=0)' ile 'Tek Akışkan (Q̇≠0)' arasında değiştirip denklemin dönüşümünü gör.",
    bolumler: [
      {
        tip: "kartlar",
        baslik: "Eşanjör Sınır Seçimi & Boru/Kanal Akışı (s.92–94)",
        maddeler: [
          {
            etiket: "KH = TÜM EŞANJÖR",
            bas: "Dıştan Yalıtımlı → Q̇ = 0!",
            metin: "İki akış karışmaz (ṁ_A ve ṁ_B ayrı korunur). Isı içeride kaldığı için giren = çıkan yazılır.",
            formul: "ṁ<sub>A</sub>(h<sub>1</sub>−h<sub>2</sub>) = ṁ<sub>B</sub>(h<sub>4</sub>−h<sub>3</sub>)"
          },
          {
            etiket: "KH = TEK AKIŞKAN",
            bas: "Aradaki Duvar Sınır → Q̇ ≠ 0",
            metin: "İki akışkan arasındaki ısı aktarımı Q̇ isteniyorsa kontrol hacmi yalnız bir boru seçilir.",
            formul: "Q̇ = ṁ<sub>A</sub>(h<sub>1</sub> − h<sub>2</sub>)"
          },
          {
            etiket: "BORU / KANAL AKIŞI (s.94)",
            bas: "Elektrik + Fan + Isı Kaybı",
            metin: "Saç kurutucu veya boru ısıtıcısında elektrik işi Ẇ_e,g ve çevre ısı kaybı Q̇_ç birlikte olabilir.",
            formul: "Ẇ<sub>e,g</sub> − Q̇<sub>ç</sub> = ṁ·c<sub>p</sub>(T<sub>2</sub>−T<sub>1</sub>)"
          }
        ]
      },
      {
        tip: "sim",
        simId: "boru-elektrik",
        baslik: "Elektrikli Kanal Isıtıcısı & Yalıtım Kaybı",
        gorev: "Rezistans gücünü (Ẇ_e,g), fanı ve boru dış kaybını (Q̇_ç) değiştirip çıkış sıcaklığını hesapla."
      },
      {
        tip: "kanca",
        metin: "<b>Altın Kanca:</b> Eşanjörde tüm cihazı KH seçtiysen denkleme <i>sakın</i> bir de Q̇ ekleme! Ayrıca akışkanlar karışmadığı için <b>ṁ<sub>1</sub>=ṁ<sub>2</sub></b> ve <b>ṁ<sub>3</sub>=ṁ<sub>4</sub></b> ayrı ayrı yazılır."
      }
    ],
    formuller: [
      {
        ad: "Tüm Eşanjör (Karışmayan İki Akış)",
        ifade: "ṁ<sub>1</sub> = ṁ<sub>2</sub> = ṁ<sub>A</sub> ,  ṁ<sub>3</sub> = ṁ<sub>4</sub> = ṁ<sub>B</sub>   |   ṁ<sub>A</sub>h<sub>1</sub> + ṁ<sub>B</sub>h<sub>3</sub> = ṁ<sub>A</sub>h<sub>2</sub> + ṁ<sub>B</sub>h<sub>4</sub>",
        aciklama: "Sıcak akışkanın kaybettiği enerji soğuk akışkanın kazandığına eşittir (Ẇ = 0, Q̇<sub>çevre</sub> = 0)."
      },
      {
        ad: "Tek Akışkan KH (İç Isı Aktarımı)",
        ifade: "Q̇<sub>aktarılan</sub> = ṁ<sub>A</sub>(h<sub>1</sub> − h<sub>2</sub>) = ṁ<sub>B</sub>(h<sub>4</sub> − h<sub>3</sub>)",
        aciklama: "İki akışkan arasında saniyede aktarılan ısıyı verir."
      },
      {
        ad: "Boru / Kanal Akışı (Elektrik + Fan + Kayıp)",
        ifade: "Ẇ<sub>e,g</sub> + Ẇ<sub>fan,g</sub> − Q̇<sub>ç</sub> = ṁ(h<sub>2</sub> − h<sub>1</sub>) ≈ ṁ·c<sub>p</sub>(T<sub>2</sub> − T<sub>1</sub>)",
        aciklama: "Rezistans kontrol hacminin içindeyse elektrik işi Ẇ<sub>e,g</sub> olarak girer."
      }
    ],
    durumlar: [
      {
        durum: "Isı değiştiricisi (KH = tüm cihaz)",
        sifirlanan: "Ẇ = 0, Q̇<sub>çevre</sub> = 0, Δke = Δpe = 0",
        kalan: "ṁ<sub>A</sub>(h<sub>1</sub> − h<sub>2</sub>) = ṁ<sub>B</sub>(h<sub>4</sub> − h<sub>3</sub>)"
      },
      {
        durum: "Isı değiştiricisi (KH = sadece soğuk hat)",
        sifirlanan: "Ẇ = 0, Δke = Δpe = 0",
        kalan: "Q̇<sub>g</sub> = ṁ<sub>B</sub>(h<sub>4</sub> − h<sub>3</sub>)"
      },
      {
        durum: "Elektrikli boru ısıtıcı (s.94 örneği)",
        sifirlanan: "Fan yoksa Ẇ<sub>fan</sub> = 0, Δke ≈ Δpe ≈ 0",
        kalan: "Ẇ<sub>e,g</sub> − Q̇<sub>ç</sub> = ṁ·c<sub>p</sub>(T<sub>2</sub> − T<sub>1</sub>)"
      }
    ],
    tuzaklar: [
      "Tüm eşanjörü kontrol hacmi alıp hem iki tarafı eşitlemek hem de denklemde Q̇ bırakmak.",
      "İki akışkanın debisini eşit sanmak veya elektrik rezistansını hem Ẇ_e hem Q̇ diye iki kere saymak."
    ],
    miniTest: [
      {
        q: "Bir eşanjörde tüm cihazı kontrol hacmi seçersek dış ortamla ısı transferi Q̇ ne alınır?",
        siklar: ["Sıfır (yalıtımlı kabulü)", "ṁ_A(h₁ − h₂)", "Ẇ_e'ye eşit"],
        dogru: 0,
        aciklama: "Isı transferi cihazın iç duvarında iki akışkan arasında kalır; dış kabuk yalıtımlı olduğundan sınırda Q̇ = 0 olur."
      },
      {
        q: "Saç kurutma makinesinde rezistans kontrol sınırının içinde bırakılırsa elektrik enerjisi denkleme ne olarak girer?",
        siklar: ["Q̇_g (ısı girişi)", "Ẇ_e,g (elektrik işi)", "Hiç girmez"],
        dogru: 1,
        aciklama: "Sınırı elektrik kabloları kestiği için rezistansa verilen güç Ẇ_e,g (elektrik işi) olarak yazılır."
      }
    ],
    ilgiliSorular: ["as2", "as3", "uy7", "uy8"]
  },
  {
    id: "k10",
    no: "10",
    bolum: "Bölüm 4 · Kontrol Hacimleri",
    sayfa: "s.95–98",
    baslik: "Zamana Değişen (Düzgün Akışlı) Sistemler",
    kisaBaslik: "Düzgün Akışlı · Tank Dolum",
    kisa: "Tüp dolum/boşaltmada içerisi zamanla değişir; giren-çıkan h ile, içerideki durgun u ile yazılır.",
    tekCumle: "Boş tüpe borudan gaz dolarken, borudan giren gaz itme enerjisiyle girer ama tüpün içindeki durgun kalır.",
    anaSimId: "tank-dolum",
    anaSimGorev: "Vanayı açıp vakumlu tüpü doldur: hat sıcaklığı 25 °C iken tüp içinin nasıl ~147 °C'ye fırladığını gör.",
    bolumler: [
      {
        tip: "zincir",
        baslik: "3 Düzgün Akışlı (Uniform-Flow) Kabulü (s.95–96)",
        adimlar: [
          {
            no: "1",
            bas: "İçerisi Uzaysal Homojen",
            metin: "Herhangi bir t anında kontrol hacminin her noktası aynı özelliktedir (zamana göre değişir, mekâna göre sabit)."
          },
          {
            no: "2",
            bas: "Çıkan = İçerinin O Anı",
            metin: "Tanktan çıkan akışkanın özellikleri o andaki tank içi haline eşittir (genelde baş-son ortalaması alınır)."
          },
          {
            no: "3",
            bas: "Giriş Hattı Sabit",
            metin: "Ana borudan içeri beslenen akışkanın özellikleri süreç boyunca sabit kalır."
          }
        ]
      },
      {
        tip: "kanca",
        metin: "<b>Altın Kanca:</b> Giren ve çıkan akışkan akış işi taşıdığı için <b>h (θ)</b> ile, tankın içinde başlangıçta ve sonda duran kütle ise <b>u (e)</b> ile yazılır! Boş yalıtımlı tüp dolduğunda <b>u<sub>2</sub> = h<sub>g</sub> ⇒ T<sub>2</sub> = k·T<sub>g</sub></b> olur!"
      },
      {
        tip: "sim",
        simId: "kapali-indirgeme",
        baslik: "Vanalar Kapanınca Kapalı Sisteme İndirgeme",
        gorev: "Giriş ve çıkış vanalarını kapat: m_g = m_ç = 0 olduğunda denklemin nasıl Q − W = ΔU'ya döndüğünü gör."
      }
    ],
    formuller: [
      {
        ad: "Toplam Kütle Dengesi (Δt Aralığı)",
        ifade: "m<sub>g</sub> − m<sub>ç</sub> = (m<sub>2</sub> − m<sub>1</sub>)<sub>KH</sub>",
        aciklama: "Süreç boyunca giren kütle eksi çıkan kütle tanktaki kütle değişimine eşittir."
      },
      {
        ad: "Genel Düzgün Akışlı Enerji Dengesi",
        ifade: "(Q<sub>g</sub> + W<sub>g</sub> + Σm<sub>g</sub>θ<sub>g</sub>) − (Q<sub>ç</sub> + W<sub>ç</sub> + Σm<sub>ç</sub>θ<sub>ç</sub>) = (m<sub>2</sub>e<sub>2</sub> − m<sub>1</sub>e<sub>1</sub>)<sub>KH</sub>",
        aciklama: "Akışta θ = h + ke + pe, tank içinde e = u + ke + pe yazılır."
      },
      {
        ad: "Standart Tank / Tüp Formu (ke≈0, pe≈0)",
        ifade: "(Q<sub>g</sub> + W<sub>g</sub> + m<sub>g</sub>h<sub>g</sub>) − (Q<sub>ç</sub> + W<sub>ç</sub> + m<sub>ç</sub>h<sub>ç</sub>) = m<sub>2</sub>u<sub>2</sub> − m<sub>1</sub>u<sub>1</sub>",
        aciklama: "Balon veya hareketli piston varsa çıkan sınır işi W<sub>ç</sub> unutulmaz!"
      }
    ],
    durumlar: [
      {
        durum: "Vakumlu adyabatik rijit tüp dolumu (m<sub>1</sub>=0, m<sub>ç</sub>=0, Q=W=0)",
        sifirlanan: "m<sub>1</sub> = 0, m<sub>ç</sub> = 0, Q = 0, W = 0",
        kalan: "m<sub>g</sub> = m<sub>2</sub>  ⇒  u<sub>2</sub> = h<sub>g</sub>  (İdeal gaz: T<sub>2</sub> = k·T<sub>g</sub>)"
      },
      {
        durum: "Kısmen dolu tank doldurma (m<sub>ç</sub> = 0)",
        sifirlanan: "m<sub>ç</sub> = 0",
        kalan: "m<sub>g</sub> = m<sub>2</sub> − m<sub>1</sub>  |  Q<sub>g</sub> − Q<sub>ç</sub> + m<sub>g</sub>h<sub>g</sub> = m<sub>2</sub>u<sub>2</sub> − m<sub>1</sub>u<sub>1</sub>"
      },
      {
        durum: "Tank boşaltma (m<sub>g</sub> = 0)",
        sifirlanan: "m<sub>g</sub> = 0",
        kalan: "m<sub>ç</sub> = m<sub>1</sub> − m<sub>2</sub>  |  −m<sub>ç</sub>h<sub>ç</sub> + Q<sub>net</sub> = m<sub>2</sub>u<sub>2</sub> − m<sub>1</sub>u<sub>1</sub>"
      },
      {
        durum: "Vanalar kapalı (m<sub>g</sub> = m<sub>ç</sub> = 0, m<sub>1</sub> = m<sub>2</sub>)",
        sifirlanan: "Tüm kütle geçişleri sıfır",
        kalan: "Q − W = m(u<sub>2</sub> − u<sub>1</sub>) (Kapalı sistem I. Yasa!)"
      }
    ],
    tuzaklar: [
      "Tank içindeki m₁ ve m₂ terimlerine u yerine h yazmak (veya girişteki m_g terimine h_g yerine u_g yazmak).",
      "Elastik balon veya hareketli pistonlu dolumda genişleme sınır işini (W_s) denkleme koymayı unutmak.",
      "Kısmen boşaltılan tankta çıkan kütleyi m_ç = m₁ almak (doğrusu m_ç = m₁ − m₂)."
    ],
    miniTest: [
      {
        q: "Başlangıçta tamamen boş ve yalıtımlı bir tüp, 300 K sıcaklıktaki hava (k=1,4) hattından dolduruluyor. Son sıcaklık T₂ kaç K olur?",
        siklar: ["300 K", "420 K", "214 K"],
        dogru: 1,
        aciklama: "u₂ = h_g ⇒ c_v·T₂ = c_p·T_g ⇒ T₂ = k·T_g = 1,4 · 300 = 420 K (147 °C) olur!"
      },
      {
        q: "Düzgün akışlı bir tank dolum denkleminde sol taraftaki m_g terimi ve sağ taraftaki m₂ terimi sırasıyla ne ile çarpılır?",
        siklar: ["İkisi de h ile", "m_g entalpi h_g ile, m₂ iç enerji u₂ ile", "m_g iç enerji u_g ile, m₂ entalpi h₂ ile"],
        dogru: 1,
        aciklama: "Sınırı geçen akışkan akış işi taşıdığı için h ile, tankın içinde duran kütle ise akış işi olmadığı için u ile çarpılır."
      }
    ],
    ilgiliSorular: ["uy1", "uy9"]
  }
];

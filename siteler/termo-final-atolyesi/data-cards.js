"use strict";
// 50 kavramsal sınav kartı (s.69–98 tüm tuzaklar) ve Sınav Formül Kağıdı verisi.

window.CARDS = [
  // ==================== 1. KAPALI SİSTEM (10 kart) ====================
  {
    id: "c1",
    kat: "Kapalı Sistem",
    star: true,
    q: "Kapalı bir odada vantilatörü çalıştırmak odayı neden soğutmaz, aksine ısıtır?",
    a: "Vantilatör havayı serinletmez, sadece hareket ettirir. Odadaki hava sızdırmaz ve yalıtımlıysa, vantilatörün prizden çektiği elektrik enerjisi (W_e,giren) sürtünmeyle odanın iç enerjisine dönüşür. Böylece oda sıcaklığı her saat yükselir."
  },
  {
    id: "c2",
    kat: "Kapalı Sistem",
    star: true,
    q: "Piston-silindir düzeneğinde ısıtma yaparken ne zaman ΔU, ne zaman ΔH kullanırız?",
    a: "Piston serbestçe hareket edip basıncı sabit tutuyorsa verilen ısının bir kısmı pistonu itmek için sınır işine (PΔV) gider; ΔU + PΔV = ΔH olduğundan doğrudan Q = m(h₂ − h₁) yazılır. Piston kilitliyse veya basınç değişiyorsa iş ayrı hesaplanır ve Q = m(u₂ − u₁) + W_b kullanılır."
  },
  {
    id: "c3",
    kat: "Kapalı Sistem",
    star: false,
    q: "Rijit (esnemez) bir kapta sınır işi neden her zaman sıfırdır?",
    a: "Sınır işi ancak sistemin sınırı hareket edip hacim değiştiğinde ortaya çıkar. Rijit kapta hacim değişmediği için (dV = 0) sınır işi W_b = ∫ P dV = 0 olur."
  },
  {
    id: "c4",
    kat: "Kapalı Sistem",
    star: true,
    q: "Durdurucular üzerinde oturan bir pistonlu kapta tüm işlem için Q = m(h₃ − h₁) yazmak neden yanlıştır?",
    a: "Piston durdurucudan kalkana kadar hacim sabit kalır ve basınç yükselir (1→2 adımında P sabit değil, W₁₂ = 0). Yalnızca 2→3 adımı sabit basınçlıdır. Basınç tüm işlem boyunca sabit kalmadığı için doğrudan temel denkleme dönülmelidir: Q = m(u₃ − u₁) + W₂₃."
  },
  {
    id: "c5",
    kat: "Kapalı Sistem",
    star: false,
    q: "Kapalı bir çevrimde (1→2→3→1) toplam iç enerji değişimi (ΔU_çevrim) ve net iş ilişkisi nasıldır?",
    a: "Çevrim başlangıç noktasına geri döndüğü için hal özelliği olan iç enerji net olarak değişmez (ΔU_çevrim = 0). Bu nedenle I. yasa gereği çevrim boyunca sisteme giren net ısı, sistemin ürettiği net işe eşit olur: Q_net = W_net."
  },
  {
    id: "c6",
    kat: "Kapalı Sistem",
    star: false,
    q: "Sınır işinin işareti genleşmede ve sıkışmada nasıl yorumlanır?",
    a: "Hacim büyüyorsa (V₂ > V₁) gaz pistonu dışarı iter; sistem iş üretir (W_b > 0). Hacim küçülüyorsa (V₂ < V₁) dış kuvvet gazı sıkıştırır; sisteme iş yapılır (W_b < 0)."
  },
  {
    id: "c7",
    kat: "Kapalı Sistem",
    star: false,
    q: "Bir P-V diyagramında üç işlemli bir çevrim saat yönünün tersine dönüyorsa net işin işareti nedir?",
    a: "Saat yönündeki çevrimlerde genleşme daha yüksek basınçta gerçekleştiği için net iş pozitiftir (iş üretilir). Saat yönünün tersi yönde ise sıkışma daha yüksek basınçta yapılır; W_net negatif çıkar, yani net olarak sisteme iş verilmiş olur."
  },
  {
    id: "c8",
    kat: "Kapalı Sistem",
    star: true,
    q: "Sıkıştırılmış sıvı tablosu elimizde yoksa (örneğin R-134a için) h ve u değerlerini nasıl buluruz?",
    a: "Sıvılar sıkıştırılmaya çok dirençli olduğundan özellikleri basınca neredeyse hiç bağlı değildir; sıcaklığa bağlıdır. Bu nedenle sıkıştırılmış sıvının değerleri aynı SICAKLIKTAKİ doymuş sıvı değerine eşit alınır: h ≈ h_f@T, u ≈ u_f@T, v ≈ v_f@T."
  },
  {
    id: "c9",
    kat: "Kapalı Sistem",
    star: false,
    q: "Çok yüksek basınçlı bir sıkıştırılmış sıvıda h_f@T yaklaşımı yetmezse basınç düzeltmesi nasıl yapılır?",
    a: "Basınç doyma basıncından onlarca MPa yukarıdaysa Pv terimi ihmal edilemeyecek kadar büyür. Bu durumda ince düzeltme formülü kullanılır: h(P, T) ≈ h_f@T + v_f@T · (P − P_doy@T)."
  },
  {
    id: "c10",
    kat: "Kapalı Sistem",
    star: false,
    q: "Kapalı sistemde elektrik işi, mil işi ve sınır işi aynı anda varsa enerji dengesi nasıl yazılır?",
    a: "Giren tüm enerjilerden çıkan tüm enerjiler çıkarılır ve sonuç içerideki enerji değişimine eşitlenir: (Q_giren − Q_çıkan) + (W_e,giren + W_mil,giren − W_sınır,çıkan) = ΔU + ΔKE + ΔPE."
  },

  // ==================== 2. ÖZGÜL ISI & GAZ (10 kart) ====================
  {
    id: "c11",
    kat: "Özgül Isı & Gaz",
    star: true,
    q: "Aynı gaz için neden her zaman c_p > c_v olur?",
    a: "Sabit hacimde verdiğin tüm ısı doğrudan gazın sıcaklığını (iç enerjisini) artırmaya gider. Sabit basınçta ise gaz ısınırken genleşir ve pistonu itmek için sınır işi yapar; hem sıcaklığı artırmak hem de bu işi karşılamak için daha çok ısı gerekir: c_p = c_v + R."
  },
  {
    id: "c12",
    kat: "Özgül Isı & Gaz",
    star: true,
    q: "Joule deneyi neyi kanıtlamıştır?",
    a: "Joule, içinde yüksek basınçlı gaz olan bir kapla boş bir kabı su banyosu içine koyup aradaki vanayı açtığında su sıcaklığının değişmediğini gördü (Q = 0, W = 0 ⇒ ΔU = 0). Gazın hacmi ve basıncı değiştiği halde sıcaklıkla birlikte iç enerjisi de değişmemişti; yani ideal gazın iç enerjisi ve entalpisi YALNIZCA sıcaklığa bağlıdır: u = u(T), h = h(T)."
  },
  {
    id: "c13",
    kat: "Özgül Isı & Gaz",
    star: true,
    q: "Helyum (He) ve Argon (Ar) gibi tek atomlu gazların özgül ısıları neden tüm sıcaklıklarda sabittir?",
    a: "Çok atomlu moleküller ısındıkça dönme ve titreşim hareketlerine de enerji depolarlar, bu yüzden c_p ve c_v sıcaklıkla artar. Tek atomlu soy gazlarda molekül tek bir küre gibidir; yalnızca öteleme hareketi yaptığı için c_p, c_v ve k = 1.667 değeri sıcaklıktan bağımsız olarak sabit kalır."
  },
  {
    id: "c14",
    kat: "Özgül Isı & Gaz",
    star: false,
    q: "İdeal gazın Δu ve Δh değerini hesaplarken seçebileceğimiz 3 yöntem nelerdir ve en hassası hangisidir?",
    a: "1) Tablo (ör. A-17 hava tablosu) — sıcaklığa bağlı gerçek değişimi tam yakalar, en hassastır. 2) Ortalama sıcaklıkta c_ort — T_ort = (T₁+T₂)/2 değerinde A-2b'den okunur, çok iyi sonuç verir. 3) 300 K sabit c — hızlıdır ama geniş sıcaklık aralığında hata büyür."
  },
  {
    id: "c15",
    kat: "Özgül Isı & Gaz",
    star: false,
    q: "c_p ve c_v tanımları sadece sabit basınçlı veya sabit hacimli işlemlerde mi geçerlidir?",
    a: "Hayır! İdeal gazda u ve h yalnızca sıcaklığa bağlı olduğu için hangi hal değişimi olursa olsun (izotermal, politropik, adyabatik fark etmez) Δu = c_v,ort·ΔT ve Δh = c_p,ort·ΔT bağıntıları her zaman geçerlidir."
  },
  {
    id: "c16",
    kat: "Özgül Isı & Gaz",
    star: false,
    q: "İzotermal (sabit sıcaklık) hal değişiminde bir ideal gazın Δu ve Δh değerleri kaçtır?",
    a: "İdeal gazda u ve h yalnızca sıcaklığın fonksiyonudur. Sıcaklık değişmiyorsa (ΔT = 0), basınç ve hacim ne kadar değişirse değişsin Δu = 0 ve Δh = 0 olur."
  },
  {
    id: "c17",
    kat: "Özgül Isı & Gaz",
    star: true,
    q: "Hidrojen (H₂) gazında c_v ve R değerlerini havanınkiyle karıştırmamak neden kritiktir?",
    a: "Hidrojen çok küçük mol kütlesine (M = 2.016 kg/kmol) sahip olduğundan gaz sabiti R = 4.124 kJ/(kg·K) ve c_v ≈ 10.2–10.4 kJ/(kg·K) değerindedir; yani havanın yaklaşık 14 katıdır. Daima Tablo A-1 ve A-2'den ilgili gazın satırı okunmalıdır."
  },
  {
    id: "c18",
    kat: "Özgül Isı & Gaz",
    star: false,
    q: "Sıvılar ve katılar sıkıştırılamaz kabul edildiğinde özgül ısıları nasıl davranır?",
    a: "Sıvı ve katıların hacmi basınçla neredeyse hiç değişmediğinden sınır işleri ihmal edilir; bu nedenle sabit basınç ve sabit hacim özgül ısıları birbirine eşittir: c_p ≈ c_v ≈ c."
  },
  {
    id: "c19",
    kat: "Özgül Isı & Gaz",
    star: false,
    q: "Özgül ısı oranı k = c_p / c_v tek atomlu, iki atomlu ve çok atomlu gazlarda oda sıcaklığında yaklaşık kaçtır?",
    a: "Tek atomlu gazlarda (He, Ar) k = 1.667 (tam sabit); hava, N₂, O₂, H₂ gibi iki atomlu gazlarda oda sıcaklığında k ≈ 1.40; CO₂ gibi çok atomlu gazlarda ise k ≈ 1.29 ve daha düşüktür."
  },
  {
    id: "c20",
    kat: "Özgül Isı & Gaz",
    star: false,
    q: "Sıcaklık farkı ΔT hesaplanırken Kelvin (K) ile Santigrat (°C) arasında fark olur mu?",
    a: "Hayır! ΔT = T₂ − T₁ farkında her iki sıcaklığa +273 eklendiğinde 273'ler birbirini götürür; yani ΔT(K) = ΔT(°C). Ancak ideal gaz denklemi PV = mRT veya tablo okumalarında (A-17, A-2b) sıcaklık mutlaka Kelvin olmalıdır."
  },

  // ==================== 3. DEBİ & AKIŞ İŞİ (10 kart) ====================
  {
    id: "c21",
    kat: "Debi & Akış İşi",
    star: true,
    q: "Akış işi (Pv) nedir ve neden yalnızca açık sistemlerde ortaya çıkar?",
    a: "Bir kontrol hacminin içine akışkan itebilmek veya içerideki akışkanı dışarı çıkarabilmek için arkasındaki akışkanın itme kuvvetine karşı yapılan mekanik işe akış işi denir. Birim kütle için değeri Pv'dir. Kapalı sistemde sınırdan kütle geçmediği için akış işi yoktur."
  },
  {
    id: "c22",
    kat: "Debi & Akış İşi",
    star: true,
    q: "Duran bir sistemdeki toplam enerji (e) ile akan bir akışkanın taşıdığı toplam enerji (θ) arasındaki fark nedir?",
    a: "Sistem içindeki durağan kütle iç enerji, kinetik ve potansiyel enerji taşır: e = u + ke + pe. Sınırdan geçen akışkan ise bunlara ek olarak akış işini (Pv) de sırtlar: θ = Pv + u + ke + pe = h + ke + pe."
  },
  {
    id: "c23",
    kat: "Debi & Akış İşi",
    star: true,
    q: "Sıkıştırılamaz (sıvı) akışta V̇₁ = V̇₂ eşitliği varken, kompresörde veya ısıtılan boruda neden V̇₁ ≠ V̇₂ olur?",
    a: "Kütle daima korunur: ṁ₁ = ṁ₂. Sıvıların yoğunluğu sabit olduğu için ṁ = ρV̇'den hacimsel debi de eşit kalır (V̇₁ = V̇₂). Gazlarda ise basınç ve sıcaklık değişince yoğunluk (ρ) değişir; bu yüzden ṁ sabit kalırken hacimsel debi V̇ = ṁ/ρ değişir."
  },
  {
    id: "c24",
    kat: "Debi & Akış İşi",
    star: false,
    q: "Sabit kesitli bir boruda gaz ısıtıldığında hızı neden artar?",
    a: "Gaz ısınınca genleşir ve yoğunluğu düşer (ρ₂ < ρ₁). Aynı kütle debisini (ṁ = ρ·A·V) aynı kesit alanından (A) geçirebilmek için seyrelen gazın daha hızlı akması gerekir (V₂ > V₁)."
  },
  {
    id: "c25",
    kat: "Debi & Akış İşi",
    star: true,
    q: "Kinetik enerji farkı hesaplanırken neden sıkça 500 → 502 m/s yerine (V₂² − V₁²)/2000 kullanılır, (V₂ − V₁)²/2000 değil?",
    a: "Kinetik enerji hızın karesiyle orantılıdır; fark karelerin farkıdır: Δke = (V₂² − V₁²)/2000. Örneğin 500 m/s'den 502 m/s'ye çıkışta (502−500)²/2000 = 0.002 kJ/kg gibi yanlış bir sayı çıkar; oysa gerçek fark (502² − 500²)/2000 ≈ 1.002 kJ/kg'dır. Ayrıca yüksek hızlarda (ör. 500 m/s → 125 kJ/kg) küçük değişimler bile dikkate değer enerji taşır."
  },
  {
    id: "c26",
    kat: "Debi & Akış İşi",
    star: false,
    q: "Kütle debisi (ṁ) ile hacimsel debi (V̇) arasındaki temel bağlantı nedir?",
    a: "Hacimsel debi saniyede geçen hacimdir (V̇ = A · V [m³/s]). Bunu yoğunlukla çarparak veya özgül hacme bölerek saniyede geçen kütleyi buluruz: ṁ = ρ · V̇ = V̇ / v [kg/s]."
  },
  {
    id: "c27",
    kat: "Debi & Akış İşi",
    star: false,
    q: "Sürekli akışlı bir sistemin (SAAS) temel iki koşulu nelerdir?",
    a: "Kontrol hacminin içindeki herhangi bir noktada akışkan özellikleri zamanla değişmez (∂/∂t = 0). Yani kontrol hacminde ne kütle birikir ne de enerji birikir: ∑ṁ_g = ∑ṁ_ç ve Ė_giren = Ė_çıkan."
  },
  {
    id: "c28",
    kat: "Debi & Akış İşi",
    star: false,
    q: "Kesit alanı boyunca hız homojen değilse kütle debisinde hangi hız değeri kullanılır?",
    a: "Boru çeperinde hız sıfır, merkezde maksimumdur. Mühendislik hesaplarında kesit boyunca entegre edilmiş ortalama hız V_ort kullanılır: ṁ = ρ · A · V_ort."
  },
  {
    id: "c29",
    kat: "Debi & Akış İşi",
    star: false,
    q: "Sürekli akışta potansiyel enerji değişimi Δpe = g(z₂ − z₁)/1000 ne zaman önemli hale gelir?",
    a: "Gazlarda yükseklik farkı birkaç yüz metre olsa bile Δpe çok küçüktür (100 m ≈ 1 kJ/kg) ve ihmal edilir. Ancak hidroelektrik türbinleri veya yüksek katlı binalara su basan pompalarda entalpi farkı küçük olduğu için Δpe hesaba katılmalıdır."
  },
  {
    id: "c30",
    kat: "Debi & Akış İşi",
    star: false,
    q: "Hızı 30 m/s'den 180 m/s'ye çıkan bir gazda neden Δke ihmal edilemez?",
    a: "30 m/s hızdaki kinetik enerji 30²/2000 = 0.45 kJ/kg iken, 180 m/s'de 180²/2000 = 16.2 kJ/kg olur. Bu 15.75 kJ/kg'lık fark, hava sıcaklığında yaklaşık 15.4°C'lik bir düşüşe karşılık gelir; lülelerde kesinlikle ihmal edilmez."
  },

  // ==================== 4. SAAS CİHAZLARI (12 kart) ====================
  {
    id: "c31",
    kat: "SAAS Cihazları",
    star: true,
    q: "Lüle ve yayıcının görevleri ve kesit şekilleri birbirinden nasıl ayrılır?",
    a: "Lüle, basıncı düşürerek akışkanı hızlandırır (ses altı akışta kesit daralır); yayıcı (difüzör) ise akışkanı yavaşlatarak basıncını yükseltir (ses altı akışta kesit genişler). İkisinde de Q̇ ≈ 0, Ẇ = 0 olup enerji dengesi h₁ + V₁²/2000 = h₂ + V₂²/2000 şeklindedir."
  },
  {
    id: "c32",
    kat: "SAAS Cihazları",
    star: true,
    q: "Kısılma vanası da türbin gibi basıncı düşürür; aralarındaki temel fark nedir?",
    a: "Türbin, basınç düşüşünden yararlanarak dışarıya mil işi (Ẇ_ç > 0) üretir ve entalpi düşer. Kısılma vanasında ise mil veya hareketli parça yoktur (Ẇ = 0); basınç sürtünmeyle düşer ve enerji kaybolmadığı için entalpi sabit kalır: h₂ = h₁."
  },
  {
    id: "c33",
    kat: "SAAS Cihazları",
    star: true,
    q: "İdeal bir gaz kısılma vanasından geçirildiğinde çıkış sıcaklığı nasıl değişir?",
    a: "Kısılma vanasında h₂ = h₁'dir. İdeal gazda entalpi yalnızca sıcaklığa bağlı olduğundan (h = h(T)), h₂ = h₁ olması doğrudan T₂ = T₁ olmasını zorunlu kılar. Yani ideal gaz kısılma vanasında soğumaz da ısınmaz da!"
  },
  {
    id: "c34",
    kat: "SAAS Cihazları",
    star: true,
    q: "Gerçek gazda veya buharda kısılma sırasında sıcaklık neden değişebilir (u ↔ Pv dönüşümü)?",
    a: "Kısılma boyunca h = u + Pv sabit kalır. Basınç düştüğünde özgül hacim arttığı için Pv çarpımı büyüyebilir ya da küçülebilir. Çoğu akışkanda (su buharı, R-134a) Pv artarken iç enerji u azalır ve sıcaklık düşer; ancak hidrojen ve helyum gibi gazlarda oda sıcaklığında Pv azalıp u arttığı için sıcaklık hafifçe yükselebilir."
  },
  {
    id: "c35",
    kat: "SAAS Cihazları",
    star: false,
    q: "Buzdolabı veya klimada buhar sıkıştırmalı çevrimde kısılma vanasının pratik amacı nedir?",
    a: "Yüksek basınçlı sıvı soğutucu akışkanı (ör. R-134a) kısılma vanasından geçirerek basıncını ani düşürmektir. Bu sayede bir kısmı buharlaşır (kısmi flaş buharlaşma) ve akışkanın sıcaklığı doyma sıcaklığına bağlı olarak çok aşağıya (ör. −20°C'ye) düşer."
  },
  {
    id: "c36",
    kat: "SAAS Cihazları",
    star: false,
    q: "Kompresör, fan ve pompa arasındaki fark nedir?",
    a: "Üçü de akışkanın basıncını artırmak için dışarıdan iş (Ẇ_g) alır. Pompa sıvılarla çalışır; fan gazlara çok küçük basınç artışıyla yüksek debi verir; kompresör ise gazları çok yüksek basınçlara sıkıştırır."
  },
  {
    id: "c37",
    kat: "SAAS Cihazları",
    star: false,
    q: "Karışma odasında neden iki akışkan aynı basınçta birleşir ve iş terimi sıfırdır?",
    a: "Farklı basınçtaki borular bir odada birleşirse yüksek basınçlı akım düşük basınçlı hattı geri iter. Kararlı karışma için akımlar genelde aynı oda basıncında buluşur. Hareketli parça olmadığı için Ẇ = 0'dır ve yalıtımlı kabukta ∑ṁ_g·h_g = ∑ṁ_ç·h_ç yazılır."
  },
  {
    id: "c38",
    kat: "SAAS Cihazları",
    star: true,
    q: "Isı değiştiricide (eşanjörde) kontrol hacmi seçimine göre Q̇ neden bazen sıfır, bazen sıfırdan farklıdır?",
    a: "Kontrol hacmini tüm ısı değiştiriciyi kapsayacak şekilde seçersen ısı transferi cihazın iç duvarında kalır; dış kabuktan çevreye ısı geçmediği için Q̇ = 0 olur (ṁ_A·Δh_A = ṁ_B·Δh_B). Kontrol hacmini yalnızca tek bir borunun içi seçersen öteki akışkandan o boruya giren ısı Q̇ ≠ 0 olur."
  },
  {
    id: "c39",
    kat: "SAAS Cihazları",
    star: false,
    q: "Isı değiştiricide iki akışkan birbirine karışır mı?",
    a: "Hayır! Karışma odasının aksine ısı değiştiricide akışkanlar bir metal duvarla ayrı kanallardan akar. Bu yüzden her akışkanın kendi kütle debisi ayrı ayrı korunur: ṁ_1,g = ṁ_1,ç ve ṁ_2,g = ṁ_2,ç."
  },
  {
    id: "c40",
    kat: "SAAS Cihazları",
    star: false,
    q: "Elektrikli saç kurutucu veya ısıtıcı tel içeren bir boru/kanal akışında enerji dengesi nasıl kurulur?",
    a: "Rezistans teli kontrol hacmi içinde kaldığından elektrik enerjisi sınırdan içeri giren bir iştir (Ẇ_e,giren). Isı kaybı ve KE değişimi ihmal edildiğinde enerji dengesi: Ẇ_e,giren = ṁ · (h₂ − h₁) olur."
  },
  {
    id: "c41",
    kat: "SAAS Cihazları",
    star: false,
    q: "Adyabatik bir türbinde çevreye ısı kaybı varsa üretilen güç nasıl etkilenir?",
    a: "Enerji dengesi ṁ·h₁ = ṁ·h₂ + Ẇ_ç + Q̇_ç olur. Çevreye Q̇_ç kadar ısı kaçarsa aynı giriş ve çıkış şartlarında türbinden alınabilecek mil gücü Ẇ_ç o kadar azalır."
  },
  {
    id: "c42",
    kat: "SAAS Cihazları",
    star: false,
    q: "Kompresörde soğutma (çevreye ısı atılması) neden istenen bir durumdur?",
    a: "Kompresöre verilen iş Ẇ_g = Q̇_ç + ṁ(h₂ − h₁) gibidir ama izotermal/soğutmalı sıkıştırma gazın özgül hacmini küçük tuttuğu için gerçekte çok kademeli soğutmalı kompresörler adyabatik sıkıştırmaya kıyasla daha az güç harcar."
  },

  // ==================== 5. ZAMANA DEĞİŞEN (8 kart) ====================
  {
    id: "c43",
    kat: "Zamana Değişen",
    star: true,
    q: "Zamana değişen (üniform akışlı) açık sistem analizinde yapılan 3 temel kabul nelerdir?",
    a: "1) Herhangi bir anda kontrol hacmi içindeki kütlenin hali ve özellikleri her noktada homojendir (üniformdur). 2) Belirli bir anda kontrol hacminden çıkan akışkanın hali, o andaki kontrol hacmi içi haline eşittir (boşalırken zamanla değişebilir). 3) Giriş hattındaki akışkan özellikleri zamanla değişmez (sabittir)."
  },
  {
    id: "c44",
    kat: "Zamana Değişen",
    star: true,
    q: "Tank dolumunda giren akışkan neden entalpi (h_g) taşırken, tankın içindeki kütle neden iç enerji (u₁, u₂) ile hesaplanır?",
    a: "Borudan içeri giren akışkan kontrol hacmi sınırını aştığı için arkasındaki akışkan tarafından Pv akış işiyle itilir; bu yüzden u + Pv = h taşır. Tankın içindeki başlangıç ve son kütle ise sınırdan geçmeden içeride durduğu için akış işi içermez, yalnızca iç enerji (u) taşır."
  },
  {
    id: "c45",
    kat: "Zamana Değişen",
    star: true,
    q: "Zamana değişen açık sistem denklemi nasıl kapalı sisteme indirgenir?",
    a: "Genel denklemde (Q − W) + ∑m_g·θ_g − ∑m_ç·θ_ç = m₂e₂ − m₁e₁ yazılır. Sınırdan kütle geçişi kapatıldığında m_g = m_ç = 0 ve m₁ = m₂ = m olur; denklem doğrudan kapalı sistem I. yasasına (Q − W = m(u₂ − u₁)) dönüşür."
  },
  {
    id: "c46",
    kat: "Zamana Değişen",
    star: true,
    q: "Yalıtımlı bir hava tankı 22°C'deki hava hattıyla doldurulduğunda tankın son sıcaklığı neden 22°C'den çok daha yüksek (ör. 77°C+) çıkar?",
    a: "Hattan giren her kg hava beraberinde Pv = RT akış işini de tanka taşır (h_g = u_g + RT_g). Tankın içinde akış durunca bu akış işi doğrudan iç enerjiye (u₂) dönüşür; moleküler hızlar artar ve sıcaklık hat sıcaklığının üzerine fırlar."
  },
  {
    id: "c47",
    kat: "Zamana Değişen",
    star: false,
    q: "Başlangıçta tamamen vakumlu (boş) ve yalıtımlı bir tank ideal gazla doldurulursa son sıcaklık T₂ ile hat sıcaklığı T_g arasındaki teorik ilişki nedir?",
    a: "m₁ = 0, Q = 0, W = 0 ve m_g = m₂ olduğundan denklem h_g = u₂ olur. Sabit özgül ısılı ideal gazda c_p·T_g = c_v·T₂ yazılır; buradan T₂ = (c_p/c_v)·T_g = k·T_g bulunur! Hava (k=1.4) için 300 K hat ile son sıcaklık 420 K'e çıkar."
  },
  {
    id: "c48",
    kat: "Zamana Değişen",
    star: false,
    q: "Bir tank dolarken ısı transferinin yönünü bilmiyorsak nasıl bir strateji izleriz?",
    a: "Denkleme örneğin Q_çıkan koyup sayısal değeri çözeriz. Eğer Q_çıkan pozitif çıkarsa kabulümüz doğrudur (sistemden ısı çıkıyordur); negatif çıkarsa aslında ters yönde, yani sisteme ısı giriyordur."
  },
  {
    id: "c49",
    kat: "Zamana Değişen",
    star: false,
    q: "Sabit hacimli bir tank boşaltılırken (deşarj) kütle ve enerji dengesi nasıl yazılır?",
    a: "Giriş yoksa m_g = 0'dır. Çıkan kütle m_ç = m₁ − m₂ olur. Çıkan akışkan zamanla değişebilen çıkış entalpisi ortalama h_ç ≈ (h₁ + h₂)/2 ile alınır ve enerji dengesi Q − W − m_ç·h_ç = m₂u₂ − m₁u₁ şeklinde kurulur."
  },
  {
    id: "c50",
    kat: "Zamana Değişen",
    star: false,
    q: "Zamana değişen açık sistemde hacim sabit değil de piston-silindir şeklindeyse sınır işi formüle nasıl girer?",
    a: "Piston hareket ettiği için sınır işi sıfır değildir (W_b = P(V₂ − V₁) ≠ 0). Bu iş, tank içindeki enerjinin değişimine ek olarak enerji dengesinin iş teriminde (Q_g − W_b,ç) açıkça yer almalıdır."
  }
];

window.FORMULA_SHEET = {
  kararRecetesi: [
    {
      adim: "1",
      soru: "Sınırdan kütle geçiyor mu?",
      yon: "Hayır ⇒ Kapalı Sistem (ΔE = Q − W). Evet ⇒ Açık Sistem (Kontrol Hacmi); adım 2'ye geç."
    },
    {
      adim: "2",
      soru: "Zamanla içeride kütle/enerji birikiyor mu?",
      yon: "Evet (tank dolumu/boşalması, vana açma) ⇒ Zamana Değişen (m_g·h_g − m_ç·h_ç + Q − W = m₂u₂ − m₁u₁). Hayır ⇒ Sürekli Akışlı Açık Sistem (SAAS)."
    },
    {
      adim: "3",
      soru: "Akışkan ideal gaz mı, yoksa faz değiştiren saf madde (su, R-134a) mi?",
      yon: "İdeal gaz (Hava, H₂, He) ⇒ PV = mRT ve A-1 / A-2 / A-17. Saf madde ⇒ Tablo A-4..A-6 (su) veya A-11..A-13 (R-134a); v veya T kontrolüyle fazı belirle."
    },
    {
      adim: "4",
      soru: "Hangi enerji terimleri sıfırlanır?",
      yon: "Rijit kapta W_b = 0; yalıtımlı/adyabatikte Q = 0; hareketli parça yoksa W = 0; hız verilmemişse Δke ≈ 0."
    },
    {
      adim: "5",
      soru: "u mu kullanılacak, h mı?",
      yon: "Kapalı sistemde sabit hacim veya genel durum ⇒ u (ancak P=sabit serbest pistonda Q = ΔH). SAAS akımında daima ⇒ h. Zamana değişende giren/çıkan ⇒ h, içerideki hal ⇒ u."
    },
    {
      adim: "6",
      soru: "Birimler uyumlu mu?",
      yon: "P [kPa], V [m³] ⇒ P·V [kJ]. Hız [m/s] ⇒ V²/2000 [kJ/kg]. Güç [kW] = [kg/s]×[kJ/kg]. Dakika ve saatleri saniyeye çevir."
    }
  ],

  cihazTablosu: [
    {
      cihaz: "Lüle",
      amac: "Basıncı düşürerek akışkanı hızlandırmak",
      sifirlanan: "Q̇ ≈ 0, Ẇ = 0, Δpe ≈ 0",
      denklem: "h₁ + V₁²/2000 = h₂ + V₂²/2000",
      kritikNot: "Ses altı akışta çıkış kesiti daralır (A₂ < A₁); sıcaklık genelde düşer."
    },
    {
      cihaz: "Yayıcı (Difüzör)",
      amac: "Akışkanı yavaşlatarak basıncını yükseltmek",
      sifirlanan: "Q̇ ≈ 0, Ẇ = 0, Δpe ≈ 0",
      denklem: "h₁ + V₁²/2000 = h₂ + V₂²/2000",
      kritikNot: "Ses altı akışta çıkış kesiti genişler (A₂ > A₁); V₂² ihmal edilebilir ama V₁² edilmez."
    },
    {
      cihaz: "Türbin",
      amac: "Yüksek enerjili akışkandan mil işi (güç) üretmek",
      sifirlanan: "Q̇ ≈ 0 (adyabatik), Δke ≈ 0 (verilmedikçe), Δpe ≈ 0",
      denklem: "Ẇ_ç = ṁ · (h₁ − h₂)  [KE varsa + ṁ(V₁²−V₂²)/2000]",
      kritikNot: "Çıkış entalpisi h_f < h₂ < h_g çıkarsa ıslak buhardır: T₂ = T_doy(P₂)."
    },
    {
      cihaz: "Kompresör / Pompa",
      amac: "Dışarıdan iş vererek akışkanın basıncını artırmak",
      sifirlanan: "Δke ≈ 0, Δpe ≈ 0 (pompa hariç), adyabatikse Q̇ = 0",
      denklem: "Ẇ_g = Q̇_ç + ṁ · (h₂ − h₁)",
      kritikNot: "Isı kaybı varsa kayıp kadar ekstra güç gerekir (+Q̇_ç); gazda V̇₁ ≠ V̇₂."
    },
    {
      cihaz: "Kısılma Vanası",
      amac: "Sürtünmeyle basıncı ani düşürmek (iş üretmeden)",
      sifirlanan: "Q̇ = 0, Ẇ = 0, Δke ≈ 0, Δpe ≈ 0",
      denklem: "h₂ = h₁",
      kritikNot: "İdeal gazda T₂ = T₁; buhar ve R-134a'da h₂ = h₁ tutulup P₂ altında T₂ okunur."
    },
    {
      cihaz: "Karışma Odası",
      amac: "Aynı basınçta iki veya daha fazla akımı karıştırmak",
      sifirlanan: "Q̇ = 0 (yalıtımlı), Ẇ = 0, Δke ≈ 0, Δpe ≈ 0",
      denklem: "ṁ₁·h₁ + ṁ₂·h₂ = (ṁ₁ + ṁ₂)·h₃",
      kritikNot: "Sıvı sular sıkıştırılmış sıvıysa h ≈ h_f@T (Tablo A-4) alınır."
    },
    {
      cihaz: "Isı Değiştirici",
      amac: "Akışkanları karıştırmadan aralarında ısı transferi yapmak",
      sifirlanan: "Tüm cihazda Q̇ = 0, Ẇ = 0, Δke ≈ 0, Δpe ≈ 0",
      denklem: "ṁ_A · (h_A,g − h_A,ç) = ṁ_B · (h_B,ç − h_B,g)",
      kritikNot: "Her akışkanın kütle debisi ayrı korunur: ṁ_A = sbt, ṁ_B = sbt."
    },
    {
      cihaz: "Boru / Kanal Akışı",
      amac: "Akışkanı taşımak ve elektrik/ısı ile ısıtmak-soğutmak",
      sifirlanan: "Ẇ_mil = 0, Δke ≈ 0, Δpe ≈ 0",
      denklem: "Q̇_g + Ẇ_e,g = ṁ · (h₂ − h₁)",
      kritikNot: "Rezistanslı saç kurutucuda Ẇ_e,giren elektrik gücü (kW) denkleme girer."
    }
  ],

  sistemKarsilastirma: [
    {
      ozellik: "Kütle dengesi",
      kapali: "m = sabit (Δm = 0)",
      saas: "∑ṁ_giren = ∑ṁ_çıkan",
      zamanaDegisen: "m_giren − m_çıkan = m₂ − m₁"
    },
    {
      ozellik: "Enerji dengesi",
      kapali: "Q_net − W_net = m(u₂ − u₁)",
      saas: "Q̇_net − Ẇ_net = ∑ṁ_ç·θ_ç − ∑ṁ_g·θ_g",
      zamanaDegisen: "(Q − W) + m_g·h_g − m_ç·h_ç = m₂u₂ − m₁u₁"
    },
    {
      ozellik: "İçerideki enerji",
      kapali: "u (iç enerji)",
      saas: "Zamanla değişmez (∂E/∂t = 0)",
      zamanaDegisen: "u₁ ve u₂ (duran kütle)"
    },
    {
      ozellik: "Sınırdan geçen enerji",
      kapali: "Yok (yalnız ısı ve iş)",
      saas: "h + V²/2000 + gz/1000",
      zamanaDegisen: "h_g ve h_ç (akış işi Pv içerir)"
    },
    {
      ozellik: "Tipik örnek",
      kapali: "Rijit kap, piston-silindir, kapalı oda",
      saas: "Türbin, kompresör, lüle, vana, eşanjör",
      zamanaDegisen: "Hattan tank doldurma / boşaltma"
    }
  ],

  birimTuzaklari: [
    {
      tuzak: "Kinetik enerjide 2'ye bölmek",
      dogrusu: "2000'e böl! (1 kJ/kg = 1000 m²/s²)",
      ornek: "Δke = (V₂² − V₁²) / 2000 [kJ/kg]"
    },
    {
      tuzak: "cm² → m² çevirirken 100'e bölmek",
      dogrusu: "10000'e böl! (1 m² = 10⁴ cm²)",
      ornek: "90 cm² = 0.009 m² · 60 cm² = 0.006 m²"
    },
    {
      tuzak: "Watt (W) veya MW'ı kW'a çevirmemek",
      dogrusu: "kJ/s = kW kullan; W'ı 1000'e böl, MW'ı 1000 ile çarp",
      ornek: "150 W = 0.15 kW · 1200 W = 1.2 kW · 2.5 MW = 2500 kW"
    },
    {
      tuzak: "Dakika / saat sürelerini saniye sanmak",
      dogrusu: "kg/dk ve m³/dk'yı 60'a böl; saati 3600 ile çarp",
      ornek: "90 kg/dk = 1.5 kg/s · 600 m³/dk = 10 m³/s · 10 saat = 36000 s"
    },
    {
      tuzak: "PV = mRT'de °C kullanmak",
      dogrusu: "Tekil sıcaklıklar mutlaka Kelvin (T + 273) olmalı",
      ornek: "22°C ⇒ 295 K (yalnız ΔT'de °C = K farkı aynıdır)"
    },
    {
      tuzak: "MPa değerini kPa yerine koymak",
      dogrusu: "R [kJ/kg·K] kullanırken basıncı daima kPa yaz (1 MPa = 1000 kPa)",
      ornek: "2 MPa = 2000 kPa · 8 MPa = 8000 kPa"
    },
    {
      tuzak: "Sıkıştırılmış sıvıda basınca göre h_f okumak",
      dogrusu: "Basıncı değil, SICAKLIĞI kullan: h ≈ h_f@T",
      ornek: "800 kPa, 15°C R-134a ⇒ h ≈ h_f@15°C = 72.34 kJ/kg"
    },
    {
      tuzak: "İş ve ısı işaretlerini karıştırmak",
      dogrusu: "Genleşen piston W_b > 0 (çıkan), sıkışan W_b < 0 (giren); enerji dengesinde 'Giren − Çıkan = ΔE' mantığını kur",
      ornek: "Kompresör Ẇ_g = Q̇_ç + ṁ(h₂ − h₁) · Türbin Ẇ_ç = ṁ(h₁ − h₂) − Q̇_ç"
    }
  ]
};

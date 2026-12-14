(() => {
  const R = String.raw;

  const recipe = [
    {
      no: '01',
      title: 'İnce Dilim / Eleman Kes',
      short: 'Sonsuz küçük kontrol hacmi seç',
      desc: R`Sistemi bir anda bütün olarak çözmeye çalışma. Fiziksel büyüklüğün (basınç, hız, gerilme) değiştiği doğrultuda küçük bir eleman, şerit $dA$ ya da serbest cisim diyagramı çiz.`,
      example: R`Dönen kap: $(r,z)$ akışkan elemanı · Eğik düzlem: blok SCD · Atalet momenti: $y$ mesafede $dA=b\,dy$ şeridi`
    },
    {
      no: '02',
      title: 'Fiziksel Dengeyi Yaz',
      short: 'Temel koruma / mekanik yasasını kur',
      desc: R`Seçtiğin elemana etki eden temel koruma yasasını kur. Akışkanda Euler basınç gradyanı, mekanikte Newton $F = ma$, mukavemette ise eğilme momenti $dM = y\,dF$ yazılır.`,
      example: R`Dönen kap: $P_z=-\rho g,\; P_r=\rho\omega^2 r$ · Eğik düzlem: $ma=\sum F$ · Atalet: $dM=y(ky\,dA)$`
    },
    {
      no: '03',
      title: 'Limite / İntegrale Git',
      short: '1. mertebe ODE veya kesit integrali kur',
      desc: R`Zincir kuralı $a = v\frac{dv}{dx}$, serbest yüzey şartı $dP = 0$ veya kesit üzerinden toplama ($\int y^2\,dA$) ile değişkenleri ayırıp 1. mertebe denklemi çöz.`,
      example: R`Dönen kap: $\frac{dz}{dr}=\frac{r\omega^2}{g}$ · Eğik düzlem: $v\frac{dv}{dx}=-g(\sin\theta\pm\mu\cos\theta)$ · Atalet: $I_x=\int y^2\,dA$`
    },
    {
      no: '04',
      title: 'Sadeleştir & Sınır Koşulu Koy',
      short: 'Fiziksel ipuçlarını sıfırla, birimi metre yap',
      desc: R`Soru metnindeki "sabit $\omega$" ($\partial P/\partial\theta=0$), "tepe noktası" ($v = 0$) veya hacim korunumu ipuçlarını yerleştir. İntegral sabitlerini bulmadan önce tüm santimetreleri metreye çevir.`,
      example: R`$r=0 \Rightarrow z=h_c$ + hacim korunumu ($h_0$ tuzağına düşme!) · Eğik düzlem: $v(0)=v_0,\; v(x_{\max})=0$`
    }
  ];

  const solveRecipe = [
    {
      no: '01',
      title: "Verilen ODE'yi Sadeleştir",
      short: 'Sürekli rejim, kaynak ve M(x) yerleştir',
      desc: R`Sınavda 2. mertebe denklem hazır verilir. Metindeki "sürekli rejim" ($\partial/\partial t=0$), "ısı üretimsiz" ($\dot{g}=0$) veya $M(x)$ ifadesini yerleştir; verilmeyen $E, I$ sabitlerini sembolik taşı.`,
      example: R`$y'' = \frac{M(x)}{EI}$ veya $\frac{d}{dr}(rT')=0$`
    },
    {
      no: '02',
      title: 'İntegral / Mertebe Düşür',
      short: 'Türev alma, 2 kez integral uygula',
      desc: R`2. mertebe denklemden fonksiyona inmek için türev değil iki kez integral (veya $rT'=C_1$ mertebe düşürme) uygula; $C_1, C_2$ sabitlerini mutlaka koru.`,
      example: R`$T''=0 \to C_1 x+C_2$ · $(rT')'=0 \to C_1\ln r+C_2$ · $(r^2T')'=0 \to -\frac{C_1}{r}+C_2$`
    },
    {
      no: '03',
      title: 'Doğru Sınır Şartlarıyla C₁, C₂ Bul',
      short: 'Bağımsız değişkenle 2 sınır şartı yaz',
      desc: R`2. mertebe için bağımsız değişken ($x$ veya $r$) cinsinden 2 sınır şartı yaz ($P=0$ gibi sabit parametre şartı yazılmaz!), santimetreleri metreye çevir.`,
      example: R`Ankastre: $y(0)=0,\; y'(0)=0$ · Duvar/Boru: $T(r_1)=T_1,\; T(r_2)=T_2$`
    },
    {
      no: '04',
      title: 'İstenen Büyüklüğü Hesapla',
      short: 'Maksimum değer veya ısı hızını çıkar',
      desc: R`Bulduğun çözümden istenen kritik değeri ($y_{\max}=y(L)$, $T_{\max}=T(L/2)$ veya Fourier ile $\dot{Q}$) çıkar ve birimi (mm, kW) kontrol et.`,
      example: R`$y_{\max}=-\frac{PL^3}{3EI}$ · $T_{\max}=T_s+\frac{\dot{g}L^2}{8k}$ · $\dot{Q}=-2\pi k L C_1$`
    }
  ];

  const examFormat = [
    {
      tag: 'SINAV TİPİ 1 · 1. MERTEBE KOMPLE MODELLE',
      title: '1. Mertebe: Sıfırdan Denklem Kur',
      body: R`Hoca 14 Aralık dersinde kesinleştirdi: "Kesinlikle bir tane 1. mertebe modelleme soracağız." Temel yasalar ($F=ma$, enerji dengesi, $dP=0$, $I_x=\int y^2\,dA$) dışında hazır formül veya $dA=b\,dy$ verilmeden diferansiyel denklemi sıfırdan kurman istenir.`
    },
    {
      tag: 'SINAV TİPİ 2 · 2. MERTEBE VERİLEN DENKLEMİ ÇÖZ & TUZAK YAKALA',
      title: '2. Mertebe: Denklem Verilir, Sen Çöz & Sınır Şartı Koy',
      body: R`Hoca açıkça söyledi: "2. mertebe için baştan çıkarın demem, çok ağır." Bunun yerine $\frac{d^2y}{dx^2}=\frac{M}{EI}$ gibi 2. mertebe denklemi + şekli hazır verir; verilmeyen $E, I$ sabitlerini sembolik taşıyıp $M(x)$ yazmanı, 2 kez integral alıp doğru sınır şartlarıyla $C_1, C_2$ ve $y_{\max}$'ı bulmanı (veya $r=R \Rightarrow z=h_0$ gibi sınır tuzağını yakalamanı) ister.`
    }
  ];

  const models = [
    {
      id: 'sivi',
      no: 'M1',
      order: 1,
      role: 'modelle',
      kind: 'core',
      badge: 'Akışkanlar Mekaniği · Silindirik',
      title: 'Dönen Silindirik Kapta Sıvı Serbest Yüzeyi',
      shortTitle: 'Dönen Kap Sıvı',
      source: 'Final Slayt 2 · Bölüm 2',
      simId: 'sivi',
      simPreset: { R: 0.10, H: 0.60, h0: 0.50, omega: 19.8 },
      odeSummary: R`$$dP = \rho r\omega^2\,dr - \rho g\,dz \;\xrightarrow{dP=0}\; \frac{dz}{dr} = \frac{r\omega^2}{g} \implies z_s(r) = h_0 - \frac{\omega^2}{4g}(R^2 - 2r^2)$$`,
      oneLiner: R`Merkezkaç etkisi sıvıyı dış duvara iter, yerçekimi aşağı çeker; iki kuvvet dengelenince yüzey paraboloid olur.`,
      intuition: R`Kap sabit $\omega$ ile döndüğünde sıvı içindeki tanecikler birbirine göre kaymaz (katı cisim dönmesi). Dışarı savrulmak isteyen sıvı kenarda yükselir, merkezde çöker. Yüzeydeki her nokta aynı atmosfer basıncına açık olduğundan basınç farkı $dP = 0$ alınır.`,
      steps: [
        {
          no: '1',
          label: 'DÜŞEY & RADYAL',
          title: 'Düşeyde Torricelli, radyalde merkezcil kuvvetten basınç gradyanlarını kur',
          body: R`Sıfırdan iki temel denge kurarız: Düşeyde ağırlık dengesi $P\cdot A = mg = \rho(Az)g \implies P = \rho g z$ verir; $z$ yukarı pozitif, ağırlık aşağı yönlü olduğu için eksi gelir. Radyalde ise merkezcil kuvvet $F = ma = m\frac{v^2}{r} = m\omega^2 r = P\cdot A$ yazılıp $P\cdot A = \rho(A\cdot r)\omega^2 r$ elde edilir.`,
          math: R`$$\frac{\partial P}{\partial z} = -\rho g, \qquad \frac{\partial P}{\partial r} = \rho\omega^2 r$$`
        },
        {
          no: '2',
          label: 'TAM DİF & θ',
          title: 'Üç koordinatlı tam diferansiyeli yaz ve açısal türevi kontrol et',
          body: R`Silindirik koordinatlarda basınç değişiminin üç bileşeni vardır. Kap **sabit** $\omega$ açısal hızıyla döndüğü için çevresel değişim yoktur: $\frac{\partial P}{\partial \theta} = 0$. (Dikkat: Kap $0$'dan $250\text{ dev/dk}$'ya ivmelenerek hızlanırken $\frac{\partial P}{\partial \theta}$ sıfır OLMAZ!)`,
          math: R`$$dP = \frac{\partial P}{\partial z}dz + \frac{\partial P}{\partial r}dr + \underbrace{\frac{\partial P}{\partial \theta}d\theta}_{0\text{ (sabit }\omega\text{)}} = -\rho g\,dz + \rho\omega^2 r\,dr$$`
        },
        {
          no: '3',
          label: 'SERBEST YÜZEY',
          title: 'Serbest yüzeyde dP = 0 koyarak 1. mertebe ayrılabilir ODE’yi çöz',
          body: R`Derste öğrencinin sorduğu kritik nokta: "Sıvı içinde $\rho g h$ var, neden $dP=0$?" Çünkü en üst serbest yüzeyde üstte hiç sıvı yoktur ($h=0$), yüzeye yalnız atmosfer basıncı etkir → $dP = 0$ (bir adım aşağı inince $dP \neq 0$ olur!). İki taraftan $\rho$ sadeleşir ve ayrılabilir ODE integrallenir.`,
          math: R`$$-\rho g\,dz + \rho\omega^2 r\,dr = 0 \implies dz = \frac{\omega^2}{g}r\,dr \implies z = \frac{\omega^2 r^2}{2g} + C_1$$`
        },
        {
          no: '4',
          label: 'SINIR & HACİM',
          title: '10 puanlık sınır şartı tuzağını geç ve hacim korunumuyla h_c’yi bul',
          body: R`Sınavda 10 puanlık tuzak: $r=0 \implies z=h_c$ şartı DOĞRUDUR ve $C_1 = h_c$ verir; ancak $r=R \implies z=h_0$ yazmak YANLIŞTIR çünkü $h_0$ dönmeden önceki durgun seviyedir! Taşma yoksa başlangıç hacmi dönen paraboloid hacmine eşitlenir.`,
          math: R`$$V_{\text{ilk}} = \pi R^2 h_0 = \int_0^R 2\pi r z_s\,dr \implies h_c = h_0 - \frac{\omega^2 R^2}{4g}, \quad z_s(r) = h_0 - \frac{\omega^2}{4g}(R^2 - 2r^2)$$`
        }
      ],
      kanca: R`Yoğunluk $\rho$ serbest yüzey denkleminden tamamen sadeleşir! Sıvı su da olsa cıva da olsa aynı $\omega$'da yüzey şekli birebir aynıdır; üstelik kenar $+ \frac{\omega^2 R^2}{4g}$ yükselirken merkez $- \frac{\omega^2 R^2}{4g}$ çöker.`,
      tuzak: R`10 puanlık hoca tuzağı: $r=R$'de $z=h_0$ yazmak YANLIŞTIR — $h_0$ dönmeden önceki durgun seviyedir! Ayrıca çapı yarıçap sanmak ($D=20\text{ cm} \implies R=D/2=0{,}10\text{ m}$) ve toplam fark $\Delta z_{\max} = \frac{\omega^2 R^2}{2g}$ ile başlangıçtan yükselme $\frac{\omega^2 R^2}{4g}$ ifadelerini karıştırmak en yaygın hatalardır.`,
      example: {
        title: 'Slayt Sayısal Örneği · Taşma Anı Açısal Hızı',
        given: [
          R`Kap çapı $D = 20\text{ cm} \implies R = 0{,}10\text{ m}$`,
          R`Kap yüksekliği $H = 60\text{ cm} = 0{,}60\text{ m}$`,
          R`Başlangıç sıvı yüksekliği $h_0 = 50\text{ cm} = 0{,}50\text{ m}$`,
          R`Sıvı yoğunluğu $\rho = 850\text{ kg/m}^3$ (tuzak veri!), $g = 9{,}81\text{ m/s}^2$`
        ],
        question: R`Sıvının taşmaya başladığı kritik açısal hızı $\omega$ (rad/s) ve devir sayısını $n$ (dev/dk) bulunuz.`,
        steps: [
          {
            q: '1. Taşma anında hangi sınır koşulu sağlanır?',
            a: R`Taşma kabın en dış kenarında ($r = R$) sıvı yüksekliğinin kap yüksekliğine ulaşmasıyla başlar: $z_s(R) = H$.`
          },
          {
            q: R`2. $z_s(R)$ formülünü yazıp $H$'ye eşitle`,
            a: R`$z_s(R) = h_0 + \frac{\omega^2 R^2}{4g} = H \implies 0{,}50 + \frac{\omega^2 (0{,}10)^2}{4(9{,}81)} = 0{,}60$.`
          },
          {
            q: R`3. $\omega$ değerini çöz (yoğunluk $\rho=850$ kullanıldı mı?)`,
            a: R`$\frac{0{,}01\,\omega^2}{39{,}24} = 0{,}10 \implies \omega^2 = 392{,}4 \implies \omega = 19{,}81\text{ rad/s}$. ($\rho$ kullanılmaz!)`
          },
          {
            q: R`4. Devir sayısı $n$ (dev/dk) nasıl bulunur?`,
            a: R`$n = \frac{60\,\omega}{2\pi} = \frac{60 \times 19{,}81}{2\pi} \approx 189{,}16\text{ dev/dk}$.`
          }
        ],
        result: R`$$\omega = 19{,}81\text{ rad/s}, \qquad n \approx 189{,}16\text{ dev/dk}$$`,
        slideNote: R`Slaytta ara yuvarlamalar nedeniyle $\omega = 19{,}8\text{ rad/s}$ ve $n = 189{,}25\text{ dev/dk}$ verilmiştir.`
      },
      quiz: [
        {
          q: R`Aynı kapta $\rho = 850\text{ kg/m}^3$ yağ yerine $\rho = 13\,600\text{ kg/m}^3$ cıva konulsaydı taşma hızı nasıl değişirdi?`,
          opts: [
            R`Cıva daha ağır olduğu için daha hızlı döndürmek gerekirdi`,
            R`Değişmezdi, çünkü $dP = 0$ şartında $\rho$ sadeleşir`,
            R`Daha yavaş dönerken taşardı`
          ],
          ans: 1,
          why: R`$dP = \rho r\omega^2 dr - \rho g dz = 0$ denkleminde $\rho$ iki tarafı da böldüğü için yüzey profili yoğunluktan bağımsızdır.`
        },
        {
          q: R`Kabın merkezindeki çökme $\Delta z_{\text{çökme}} = h_0 - h_c$ ile kenardaki yükselme $\Delta z_{\text{yükselme}} = z_s(R) - h_0$ arasındaki ilişki nedir?`,
          opts: [
            R`İkisi birbirine eşittir ve her biri $\frac{\omega^2 R^2}{4g}$ kadardır`,
            R`Kenar yükselmesi merkez çökmesinin iki katıdır`,
            R`Merkez her zaman tabana değer`
          ],
          ans: 0,
          why: R`Paraboloidin ortalama yüksekliği $h_0$ olduğu için $z_s(R) - h_0 = h_0 - z_s(0) = \frac{\omega^2 R^2}{4g}$ olur; toplam fark $\Delta z_{\max} = \frac{\omega^2 R^2}{2g}$'dir.`
        },
        {
          q: R`$z = \frac{\omega^2 r^2}{2g} + C_1$ için (1) $r=R \Rightarrow z=h_0$ ve (2) $r=0 \Rightarrow z=h_c$ sınır şartlarından hangileri doğrudur?`,
          opts: [
            R`Yalnız (1) doğrudur`,
            R`Yalnız (2) doğrudur`,
            R`Her ikisi de doğrudur`
          ],
          ans: 1,
          why: R`Hoca derste bunu 10 puanlık sınav tuzağı olarak verdi: $h_0$ kap durgunken ölçülen yüksekliktir, dönen paraboloidin $r=R$'deki yüksekliği $h_0$'dan büyüktür! Yalnız $r=0 \Rightarrow z=h_c$ doğrudur ve $C_1=h_c$ verir.`
        }
      ]
    },
    {
      id: 'egik',
      no: 'M2',
      order: 1,
      role: 'modelle',
      kind: 'core',
      badge: 'Dinamik · Newton Mekanik',
      title: 'Eğik Düzlemde Sürtünmeli Cisim Hareketi',
      shortTitle: 'Eğik Düzlem',
      source: 'Final Slayt 2 · Eğik Düzlem',
      simId: 'egik',
      simPreset: { theta: 37, v0: 12, mu: 0.25 },
      odeSummary: R`$$a = v\frac{dv}{dx} \;\implies\; \text{Çıkış: } v\frac{dv}{dx} = -g(\sin\theta + \mu\cos\theta), \quad \text{İniş: } v\frac{dv}{ds} = g(\sin\theta - \mu\cos\theta)$$`,
      oneLiner: R`Soruda zaman $t$ yoksa $a = v\frac{dv}{dx}$ zincir kuralını kur; çıkışta sürtünme aşağı, inişte ise yukarı bakar.`,
      intuition: R`Yukarı fırlatılan bloğu hem yerçekimi bileşeni hem de sürtünme yavaşlatır; iki kuvvet aynı yönde (aşağı) çalışır. Tepe noktasında durduktan sonra blok kaymaya başlarsa sürtünme bu kez harekete karşı koyup yukarı döner; dolayısıyla iniş ivmesi çıkıştan küçüktür.`,
      steps: [
        {
          no: '1',
          label: 'KUVVETLER',
          title: 'Serbest cisim diyagramından normal ve sürtünme kuvvetini bul',
          body: R`Eğik düzleme dik yönde hareket olmadığı için $N = mg\cos\theta$ olur. Kinetik sürtünme kuvveti büyüklüğü $f = \mu N = \mu mg\cos\theta$ olur.`,
          math: R`$$N = mg\cos\theta, \qquad f = \mu mg\cos\theta, \qquad F_g = mg\sin\theta$$`
        },
        {
          no: '2',
          label: 'ZİNCİR',
          title: 'Zaman t yerine konum x kullanmak için dt = dx/v dönüşümünü yaz',
          body: R`Bizden çıkış mesafesi $x_{\max}$ ve dönüş hızı isteniyor; zaman sorulmuyor. Derste hocanın kurduğu yerine koyma: $v = \frac{dx}{dt} \implies dt = \frac{dx}{v}$ yazılırsa ivme ayrılabilir 1. mertebe ODE'ye dönüşür.`,
          math: R`$$v = \frac{dx}{dt} \implies dt = \frac{dx}{v} \implies a = \frac{dv}{dt} = v\frac{dv}{dx}$$`
        },
        {
          no: '3',
          label: 'ÇIKIŞ',
          title: 'Yukarı çıkış (+x yukarı) ayrılabilir ODE’sini C₁ sabitiyle çöz',
          body: R`Çıkışta hem $mg\sin\theta$ hem sürtünme $f$ aşağı ($-x$) yönlüdür. Kütle $m$ sadeleşir; integral alınınca $\frac{v^2}{2} = -g(\sin\theta + \mu\cos\theta)x + C_1$ elde edilir. Başlangıçta ($x=0, v=12$) konulduğunda $C_1 = 72$ bulunur, tepe noktasında $v=0$ yazılarak $x_{\max}$ çekilir.`,
          math: R`$$v\,dv = -g(\sin\theta + \mu\cos\theta)\,dx \implies \frac{v^2}{2} = -g(\sin\theta + \mu\cos\theta)x + C_1 \quad (C_1 = 72)$$`
        },
        {
          no: '4',
          label: 'İNİŞ',
          title: 'Aşağı iniş (+s aşağı) için yeni C₂ sabitiyle sürtünme yönünü ters çevir',
          body: R`Önce $\tan\theta > \mu$ kontrolü yapılır. İnişte tepeden yeni bir koordinat başlatılır ($x=0, v=0 \implies C_2 = 0$; çıkış ve inişin iki $C$ sabiti aynı değildir!). Bu kez $mg\sin\theta$ hızlandırır, $f$ yukarı doğru yavaşlatır.`,
          math: R`$$\frac{v^2}{2} = g(\sin\theta - \mu\cos\theta)x + C_2 \quad (C_2 = 0) \implies v_{\text{dönüş}} = \sqrt{2g(\sin\theta - \mu\cos\theta)\,x_{\max}}$$`
        }
      ],
      kanca: R`Sürtünme her zaman hareketin tersi yöndedir! Çıkışta $+$, inişte $-$ işaret alır ($g(\sin\theta \pm \mu\cos\theta)$) ve ayrıca $\tan\theta \le \mu$ ise cisim tepede yapışıp kalır, aşağı dönmez.`,
      tuzak: R`Hoca 2009'da Dinamik sınavında bizzat bu sorudan kaldığını anlattı: $g\sin\theta - \mu g\cos\theta < 0$ çıkarsa cisim tepede yapışıp kalır, hiç geri kaymaz! Her zaman önce $\tan\theta > \mu$ kontrolü yap; ayrıca iki fazdaki $C_1$ ve $C_2$ sabitlerini karıştırma ($v_{\text{dönüş}} < v_0$).`,
      example: {
        title: 'Slayt Sayısal Örneği · 37° Eğik Düzlem',
        given: [
          R`Eğim açısı $\theta = 37^\circ$`,
          R`İlk fırlatma hızı $v_0 = 12\text{ m/s}$`,
          R`Sürtünme katsayısı $\mu = 0{,}25$, $g = 9{,}81\text{ m/s}^2$`
        ],
        question: R`Cismin çıkabileceği maksimum mesafeyi ($x_{\max}$) ve başlangıç noktasına dönüş hızını ($v_{\text{dönüş}}$) bulunuz.`,
        steps: [
          {
            q: R`1. Çıkış ivmesi $a_{\text{çıkış}}$ kaç m/s² olur?`,
            a: R`$a_{\text{çıkış}} = -9{,}81(\sin 37^\circ + 0{,}25\cos 37^\circ) = -9{,}81(0{,}6018 + 0{,}1997) = -7{,}862\text{ m/s}^2$.`
          },
          {
            q: R`2. Çıkış ODE integrali ve $C_1$ sabiti ile $x_{\max}$ mesafesini hesapla`,
            a: R`$\frac{v^2}{2} = -7{,}862\,x + C_1$. Başlangıçta $x=0, v=12 \implies C_1 = \frac{12^2}{2} = 72$. Tepede $v=0 \implies x_{\max} = \frac{72}{7{,}862} = 9{,}157\text{ m}$.`
          },
          {
            q: R`3. Geri kayma kontrolü ve iniş ivmesi $a_{\text{iniş}}$ nedir?`,
            a: R`Önce $\tan 37^\circ = 0{,}754 > \mu = 0{,}25$ kontrol edilir → aşağı kayar! $a_{\text{iniş}} = 9{,}81(\sin 37^\circ - 0{,}25\cos 37^\circ) = 3{,}945\text{ m/s}^2$.`
          },
          {
            q: R`4. İniş sabiti $C_2$ ve dönüş hızı $v_{\text{dönüş}}$ kaç m/s çıkar?`,
            a: R`İnişte yeni başlangıç $x=0, v=0 \implies C_2 = 0$ (iki $C$ sabiti aynı değildir!). $\frac{v^2}{2} = 3{,}945\,x + 0 \implies v_{\text{dönüş}} = \sqrt{2(3{,}945)(9{,}157)} \approx 8{,}50\text{ m/s}$.`
          }
        ],
        result: R`$$x_{\max} = 9{,}157\text{ m}, \qquad v_{\text{dönüş}} = 8{,}50\text{ m/s}$$`,
        slideNote: R`Slaytta $\sin 37^\circ \approx 0{,}602,\ \cos 37^\circ \approx 0{,}799$ ve ara yuvarlama ile $x_{\max} = 9{,}15\text{ m}$ ve $v_{\text{dönüş}} = 8{,}426\text{ m/s}$ verilmiştir.`
      },
      quiz: [
        {
          q: R`Eğik düzlemde $\theta = 20^\circ$ ve $\mu = 0{,}45$ ise cisim en tepeye çıkıp durduğunda ne olur?`,
          opts: [
            R`Aynı sürtünmeyle geri kayar`,
            R`$\tan 20^\circ \approx 0{,}364 < \mu = 0{,}45$ olduğundan tepede durur, geri kaymaz`,
            R`$v_0$ hızıyla geri döner`
          ],
          ans: 1,
          why: R`Aşağı çeken yerçekimi bileşeni sürtünmeden küçük kalırsa ($\tan\theta \le \mu$) net kuvvet oluşmaz ve cisim tepede kalır.`
        },
        {
          q: R`Zaman $t$ verilmediğinde $a = dv/dt$ yerine hangi ifade yazılır?`,
          opts: [
            R`$a = x\frac{dv}{dx}$`,
            R`$a = v\frac{dv}{dx}$`,
            R`$a = \frac{d^2 v}{dx^2}$`
          ],
          ans: 1,
          why: R`Zincir kuralıyla $\frac{dv}{dt} = \frac{dv}{dx}\frac{dx}{dt} = v\frac{dv}{dx}$ yazılır; bu ayrılabilir 1. mertebe ODE'dir.`
        }
      ]
    },
    {
      id: 'atalet',
      no: 'M3',
      order: 1,
      role: 'modelle',
      kind: 'core',
      badge: 'Mukavemet · İntegral Modelleme',
      title: 'Alan Atalet Momenti Modelleme',
      shortTitle: 'Atalet Momenti',
      source: 'Final Slayt 2 · Alan Atalet Momenti',
      simId: 'atalet',
      simPreset: { shape: 'dikdortgen', b: 10, h: 16 },
      odeSummary: R`$$dF = \sigma\,dA = k y\,dA, \quad dM = y\,dF = k y^2\,dA \;\implies\; I_x = \int_A y^2\,dA$$`,
      oneLiner: R`Eğilen bir kirişte tarafsız eksenden uzaklaştıkça gerilme doğrusal artar; bu yüzden mukavemet $y^2$ ile tartılır.`,
      intuition: R`Bir silgiyi elinizle büktüğünüzde üst lifler uzar, alt lifler kısalır, tam ortadaki tarafsız eksen ise ne uzar ne kısalır. Dikdörtgen bir cetveli yassı yerine dik tuttuğunuzda bükülmesi çok daha zor olur çünkü lifler eksenden ne kadar uzaksa ($y$), hem daha çok uzar ($\sigma \propto y$) hem de daha uzun kaldıraç koluyla direnir. Dikkat: **Alan Atalet Momenti** ($I_x = \int y^2\,dA$) kesitin eğilmeye direncidir; dönmeye direnç olan **Kütle Atalet Momenti** ($I = \int r^2\,dm$) ile karıştırma!`,
      steps: [
        {
          no: '1',
          label: 'BENZERLİK',
          title: 'Hooke yasasından üçgen benzerliğiyle tek değişken y’ye geç',
          body: R`Derste öğrencinin sorduğu soru: Hooke yasası $\sigma = k\cdot\Delta L$ iken neden $\Delta L$ yerine $y$ yazıyoruz? Çünkü $\Delta L$ kalırsa integralde iki değişken ($\Delta L$ ve $y$) olur ve çözülemez! Tarafsız eksende ($y=0$) uzama sıfırdır; lineer uzama / üçgen benzerliğiyle $\Delta L \propto y$ yazıp tek değişkene ($y$) indiririz.`,
          math: R`$$\sigma = k\cdot\Delta L \;\xrightarrow{\Delta L \propto y}\; \sigma(y) = k\cdot y \qquad (k:\text{ orantı sabiti})$$`
        },
        {
          no: '2',
          label: 'ŞERİT',
          title: 'y mesafesinde kalınlığı dy olan ince bir şerit dA seç',
          body: R`$x$ eksenine göre atalet momenti arandığı için tüm noktaları aynı $y$ uzaklığında olan yatay bir şerit seçeriz: dikdörtgende $dA = b\,dy$.`,
          math: R`$$dA = b\,dy, \qquad dF = \sigma\,dA = k y\,dA$$`
        },
        {
          no: '3',
          label: 'MOMENT',
          title: 'Şerit kuvvetinin eksene göre momentini yaz',
          body: R`Diferansiyel kuvvet $dF$, eksene $y$ koluyla etki eder. İkinci $y$ çarpanı buradan gelir.`,
          math: R`$$dM = y\,dF = y(ky\,dA) = k y^2\,dA$$`
        },
        {
          no: '4',
          label: 'İNTEGRAL',
          title: 'Tüm kesit üzerinden toplayıp I_x tanımını çıkar',
          body: R`Sabit $k$ integral dışına çıkarılır. Kalan geometrik integral kesitin eğilmeye direncini, yani alan atalet momentini ($I_x$) verir.`,
          math: R`$$M = k\int_A y^2\,dA \implies I_x = \int_A y^2\,dA$$`
        }
      ],
      kanca: R`Hangi eksene göre atalet momenti ($I_x$ mi $I_y$ mi) isteniyorsa şeridi O EKSENE PARALEL kes! $I_x$ için yatay şerit ($dA = b\,dy$), $I_y$ için dikey şerit ($dA = h\,dx$) seçilir.`,
      tuzak: R`Hoca derste açıkça uyardı: "Bunu sınavda sorarım ama $dA = b\,dy$'yi soruda vermem!" Şerit alanını sakın $dA = b\cdot y$ sanma — şeridin kalınlığı $dy$ olduğu için $dA = b\,dy$ yazılır! Ayrıca $I_x = \frac{bh^3}{12}$ formülünde küp daima eksene DİK olan boyutun ($h$) üzerindedir.`,
      example: {
        title: 'Slayt Örneği · Dikdörtgen Kesitin Merkez Atalet Momenti',
        given: [
          R`Dikdörtgen kesit: genişlik $b$, yükseklik $h$`,
          R`Referans eksen: ağırlık merkezinden geçen yatay $x$ ekseni`,
          R`Sınırlar: $y \in [-h/2,\; +h/2]$`
        ],
        question: R`Kesitin $x$ eksenine göre alan atalet momentini $I_x$ integral modelinden türetiniz (ve $b=10\text{ cm},\,h=20\text{ cm}$ için hesaplayınız).`,
        steps: [
          {
            q: R`1. Hangi diferansiyel eleman $dA$ seçilir?`,
            a: R`$x$ eksenine paralel, $y$ uzaklığında genişliği $b$, kalınlığı $dy$ olan yatay şerit: $dA = b\,dy$.`
          },
          {
            q: '2. İntegrali sınırlarıyla birlikte kur',
            a: R`$I_x = \int_A y^2\,dA = \int_{-h/2}^{h/2} y^2\,b\,dy$.`
          },
          {
            q: '3. İntegrali hesapla',
            a: R`$I_x = b\left[\frac{y^3}{3}\right]_{-h/2}^{h/2} = \frac{b}{3}\left(\frac{h^3}{8} - \left(-\frac{h^3}{8}\right)\right) = \frac{b}{3}\cdot\frac{h^3}{4} = \frac{bh^3}{12}$.`
          },
          {
            q: R`4. Sayısal kontrol ($b=10\text{ cm},\; h=20\text{ cm}$)`,
            a: R`$I_x = \frac{10 \times 20^3}{12} = \frac{80\,000}{12} \approx 6666{,}67\text{ cm}^4$.`
          }
        ],
        result: R`$$I_x = \frac{bh^3}{12} \qquad (b=10\text{ cm},\,h=20\text{ cm} \implies 6666{,}67\text{ cm}^4)$$`
      },
      quiz: [
        {
          q: R`Aynı $b \times h$ dikdörtgeninin dikey $y$ eksenine göre merkez atalet momenti $I_y$ nedir?`,
          opts: [
            R`$\frac{bh^3}{12}$`,
            R`$\frac{hb^3}{12}$`,
            R`$\frac{bh^3}{3}$`
          ],
          ans: 1,
          why: R`$I_y = \int x^2\,dA$ için $y$ eksenine paralel dikey şerit ($dA = h\,dx$) kesilir; $x \in [-b/2, b/2]$ integralinden $\frac{hb^3}{12}$ çıkar.`
        },
        {
          q: R`Dikdörtgen kesitte taban $x$ eksenine (alt kenara) göre $I_{\text{taban}}$ neden $\frac{bh^3}{3}$ olur?`,
          opts: [
            R`Sınırlar $[0, h]$ olur ve $\int_0^h y^2 b\,dy = \frac{bh^3}{3}$ verir`,
            R`$b$ iki katına çıkar`,
            R`Şerit $dA = h\,dx$ alınır`
          ],
          ans: 0,
          why: R`Taban ekseni alındığında $y$ mesafesi $0$'dan $h$'ye gider; ayrıca Steiner teoremiyle $\frac{bh^3}{12} + (bh)(h/2)^2 = \frac{bh^3}{3}$ doğrulanır.`
        },
        {
          q: R`Alan atalet momenti türetiminde Hooke yasası $\sigma = k\cdot\Delta L$ neden $\sigma = k\cdot y$ şeklinde yazılır?`,
          opts: [
            R`$\Delta L$ kalırsa integralde iki değişken ($\Delta L$ ve $y$) olur; üçgen benzerliğiyle $\Delta L \propto y$ yazıp tek değişkene indiririz`,
            R`Silgi bükülürken tüm lifler aynı $\Delta L = y$ kadar kısalır`,
            R`Kütle atalet momentine geçmek için $\Delta L$ silinir`
          ],
          ans: 0,
          why: R`Derste hocanın yanıtladığı kritik nokta: integralin yalnız $y$ üzerinden alınabilmesi için doğrusal uzama / üçgen benzerliği kullanılarak $\Delta L$ değişkeni $y$'ye bağlanır.`
        }
      ]
    },
    {
      id: 'var-taban',
      no: 'V1',
      order: 1,
      role: 'modelle',
      kind: 'var',
      parentId: 'sivi',
      badge: 'Sınav Varyasyonu · M1',
      title: 'Dönen Kapta Tabanın Açılması & Hız Sınırı',
      shortTitle: 'Taban Açılması',
      source: 'Slayt 2 Kritik Senaryo · h_c = 0 Şartı',
      simId: 'sivi',
      simPreset: { R: 0.10, H: 0.90, h0: 0.30, omega: 34.3 },
      odeSummary: R`$$h_c = h_0 - \frac{\omega^2 R^2}{4g} = 0 \;\implies\; \omega_{\text{taban}} = \frac{2\sqrt{g h_0}}{R}$$`,
      oneLiner: R`Kap yarıdan az doluysa ($h_0 < H/2$), sıvı taşmadan önce paraboloidin dibi kabın tabanına değer.`,
      intuition: R`Sıvı döndükçe kenarda ne kadar yükselirse merkezde de birebir o kadar çöker. Başlangıçta sıvı azsa (boş pay büyükse), kenar tepeye ulaşamadan merkez sıfıra iner ve taban kuru kalır. Sıvı yarıdan çoksa önce kenardan taşar.`,
      steps: [
        {
          no: '1',
          label: 'KARŞILAŞTIR',
          title: 'Kenar yükselmesi ile merkez çökmesini kıyasla',
          body: R`Kenardaki boşluk $H - h_0$, merkezdeki derinlik ise $h_0$'dır. İki taraftaki değişim miktarı eşit olduğundan küçük olan mesafe ilk önce tükenir.`,
          math: R`$$H - h_0 < h_0 \implies \text{Önce taşar}, \qquad H - h_0 > h_0 \implies \text{Önce taban açılır}$$`
        },
        {
          no: '2',
          label: 'KOŞUL',
          title: 'Merkezin tabana değme sınır koşulunu yaz',
          body: R`Paraboloidin en dip noktası $r=0$'daki yüksekliktir ($z_s(0) = h_c$). Tabanın görünmeye başladığı kritik anda $h_c = 0$ olur.`,
          math: R`$$z_s(0) = h_0 - \frac{\omega^2 R^2}{4g} = 0$$`
        },
        {
          no: '3',
          label: 'ÇÖZÜM',
          title: 'Taban açılma açısal hızını çek',
          body: R`Denklemden $\omega$ çekildiğinde taşma hızıyla aynı yapıda, yalnız $H-h_0$ yerine $h_0$ gelen formül elde edilir.`,
          math: R`$$\omega_{\text{taban}} = \frac{2\sqrt{g h_0}}{R}$$`
        },
        {
          no: '4',
          label: 'UYARI',
          title: 'Taban açıldıktan sonra hacim formülü değişir',
          body: R`$\omega > \omega_{\text{taban}}$ olursa $z_s(r)$ merkezde negatif olamayacağı için paraboloid tabanda kesilir; standart $h_c = h_0 - \frac{\omega^2 R^2}{4g}$ formülü artık geçersizdir!`,
          math: R`$$\omega \le \min\left(\omega_{\text{taşma}},\, \omega_{\text{taban}}\right) \text{ iken } h_c = h_0 - \frac{\omega^2 R^2}{4g} \text{ geçerlidir.}$$`
        }
      ],
      kanca: R`Sınav sorusu "önce taşar mı, taban mı açılır?" diye sorarsa hiç hesap yapmadan $h_0$ ile $H/2$'yi kıyasla: $h_0 > H/2$ ise taşar, $h_0 < H/2$ ise taban açılır!`,
      tuzak: R`Merkez tabana değdikten sonra ($\omega > \omega_{\text{taban}}$) hâlâ $z_s(0) < 0$ çıkarıp kenar yüksekliğini eski formülle hesaplamak. Taban açılınca hacim integrali $[r_0, R]$ aralığında alınmalıdır.`,
      example: {
        title: 'Sınav Tipi Örnek · Az Dolu Dönen Silindir',
        given: [
          R`Kap çapı $D = 20\text{ cm} \implies R = 0{,}10\text{ m}$`,
          R`Kap yüksekliği $H = 90\text{ cm} = 0{,}90\text{ m}$`,
          R`Başlangıç yüksekliği $h_0 = 30\text{ cm} = 0{,}30\text{ m}$, $g = 9{,}81\text{ m/s}^2$`
        ],
        question: R`Önce taşma mı olur yoksa taban mı açılır? Kritik açısal hızı $\omega$ ve devir sayısını $n$ bulunuz.`,
        steps: [
          {
            q: '1. Hangi olay daha önce gerçekleşir?',
            a: R`Üst boşluk $H - h_0 = 0{,}60\text{ m} > h_0 = 0{,}30\text{ m}$ (yani $h_0 < H/2$). Bu nedenle sıvı taşmadan önce merkezde taban açılır.`
          },
          {
            q: R`2. Tabanın tam açılma anı ($h_c = 0$) denklemini kur`,
            a: R`$h_0 - \frac{\omega^2 R^2}{4g} = 0 \implies 0{,}30 = \frac{\omega^2 (0{,}10)^2}{4(9{,}81)}$.`
          },
          {
            q: R`3. Kritik açısal hız $\omega_{\text{taban}}$ kaç rad/s olur?`,
            a: R`$\omega_{\text{taban}} = \frac{2\sqrt{9{,}81 \times 0{,}30}}{0{,}10} = 20\sqrt{2{,}943} \approx 34{,}31\text{ rad/s}$.`
          },
          {
            q: R`4. Devir sayısı $n$ ve taşma hızıyla kıyas nedir?`,
            a: R`$n = \frac{60(34{,}31)}{2\pi} \approx 327{,}6\text{ dev/dk}$. (Taşma hızı $\frac{2\sqrt{9{,}81\times 0{,}60}}{0{,}10} = 48{,}52\text{ rad/s}$ daha büyüktür.)`
          }
        ],
        result: R`$$\text{Önce taban açılır: } \omega_{\text{taban}} = 34{,}31\text{ rad/s}, \qquad n \approx 327{,}6\text{ dev/dk}$$`
      },
      quiz: [
        {
          q: R`$H = 80\text{ cm}$ yüksekliğinde bir kapta $h_0 = 35\text{ cm}$ su vardır. Hız artırılırsa ilk ne olur?`,
          opts: [
            R`Önce kenardan taşar`,
            R`Önce kabın merkezindeki taban açılır`,
            R`İkisi tam aynı anda olur`
          ],
          ans: 1,
          why: R`$h_0 = 35\text{ cm} < H/2 = 40\text{ cm}$ olduğundan merkezdeki $35\text{ cm}$ derinlik, kenardaki $45\text{ cm}$ boşluktan önce sıfırlanır.`
        },
        {
          q: R`Taban tam açıldığı anda ($h_c = 0$) kap kenarındaki sıvı yüksekliği $z_s(R)$ kaç $h_0$ olur?`,
          opts: [
            R`$1{,}5\,h_0$`,
            R`$2\,h_0$`,
            R`$4\,h_0$`
          ],
          ans: 1,
          why: R`Merkez $h_0$ kadar çöktüyse kenar da $h_0$ kadar yükselir: $z_s(R) = h_0 + h_0 = 2h_0$.`
        }
      ]
    },
    {
      id: 'var-kesit',
      no: 'V2',
      order: 1,
      role: 'modelle',
      kind: 'var',
      parentId: 'atalet',
      badge: 'Sınav Varyasyonu · M3',
      title: 'Kutu Profil & Üçgen Kesit Atalet Momenti',
      shortTitle: 'Kutu & Üçgen Kesit',
      source: 'Final Slayt 2 Devam · Değişken Genişlikli Şerit',
      simId: 'atalet',
      simPreset: { shape: 'ucgen', b: 12, h: 9 },
      odeSummary: R`$$I_{\text{taban, üçgen}} = \int_0^h y^2 b\left(1-\frac{y}{h}\right)dy = \frac{bh^3}{12}, \quad I_{\bar{x}} = \frac{bh^3}{36}, \quad I_{\text{kutu}} = \frac{BH^3 - bh^3}{12}$$`,
      oneLiner: R`Üçgende şerit genişliği $y$ ile küçüldüğünden $w(y)=b(1-y/h)$ yazılır; kutu profilde ise dış dikdörtgenden iç boşluk çıkarılır.`,
      intuition: R`Dikdörtgende yatay şeritlerin hepsi aynı genişlikteydi ($b$). Üçgende ise tabandan tepeye çıkarken şerit giderek daralır; yani $dA$'nın içinde de $y$ vardır. İçi boş kutu profilde iki eşmerkezli dikdörtgen aynı ekseni paylaştığı için süperpozisyonla çıkarım yaparız.`,
      steps: [
        {
          no: '1',
          label: 'BENZERLİK',
          title: 'Üçgende y yüksekliğindeki şerit genişliği w(y) değerini bul',
          body: R`Taban genişliği $b$, yüksekliği $h$ olan üçgende $y=0$ tabanda $w=b$, $y=h$ tepede $w=0$ olur. Üçgen benzerliğinden $w(y)$ doğrusal bulunur.`,
          math: R`$$\frac{w(y)}{b} = \frac{h-y}{h} \implies w(y) = b\left(1 - \frac{y}{h}\right), \quad dA = b\left(1-\frac{y}{h}\right)dy$$`
        },
        {
          no: '2',
          label: 'TABAN',
          title: 'Taban eksenine göre I_taban integralini hesapla',
          body: R`$y \in [0, h]$ aralığında $\int y^2 dA$ integralini alarak üçgenin taban atalet momentini buluruz.`,
          math: R`$$I_{\text{taban}} = \int_0^h y^2 b\left(1-\frac{y}{h}\right)dy = b\left[\frac{y^3}{3} - \frac{y^4}{4h}\right]_0^h = \frac{bh^3}{12}$$`
        },
        {
          no: '3',
          label: 'STEİNER',
          title: 'Paralel eksen teoremi ile ağırlık merkezi I_x̄ değerine geç',
          body: R`Üçgenin ağırlık merkezi tabandan $\bar{y} = h/3$ yüksektedir. $I_{\text{taban}} = I_{\bar{x}} + A\bar{y}^2$ bağıntısından $I_{\bar{x}}$ çekilir.`,
          math: R`$$I_{\bar{x}} = \frac{bh^3}{12} - \left(\frac{bh}{2}\right)\left(\frac{h}{3}\right)^2 = \frac{bh^3}{12} - \frac{bh^3}{18} = \frac{bh^3}{36}$$`
        },
        {
          no: '4',
          label: 'KUTU',
          title: 'İçi boş kutu profili süperpozisyonla yaz',
          body: R`Dış boyutları $B\times H$, iç boşluğu $b\times h$ olan eşmerkezli kutu profilde iki şeklin de ağırlık merkezi aynıdır; doğrudan çıkarılır.`,
          math: R`$$I_{x,\text{kutu}} = \frac{BH^3}{12} - \frac{bh^3}{12} = \frac{BH^3 - bh^3}{12}$$`
        }
      ],
      kanca: R`Üçgenin tabana göre atalet momenti ($bh^3/12$) ile dikdörtgenin merkeze göre atalet momenti ($bh^3/12$) aynı sayısal katsayıya sahiptir; üçgenin merkez ekseni ise $bh^3/36$ ile bunun üçte biridir!`,
      tuzak: R`Kutu profilde duvar kalınlığını çıkarıp $(B-b)(H-h)^3/12$ yazmak! Atalet momentleri küpler alındıktan sonra çıkarılır: $\frac{BH^3 - bh^3}{12}$.`,
      example: {
        title: 'Sınav Tipi Örnek · Üçgen ve Kutu Profil',
        given: [
          R`A) Üçgen kesit: taban $b = 12\text{ cm}$, yükseklik $h = 9\text{ cm}$`,
          R`B) Eşmerkezli kutu profil: dış $B = 10\text{ cm},\, H = 16\text{ cm}$; iç boşluk $b = 6\text{ cm},\, h = 12\text{ cm}$`
        ],
        question: R`Üçgenin taban ve merkez $I_{\bar{x}}$ atalet momentlerini, ayrıca kutu profilin $I_x$ değerini bulunuz.`,
        steps: [
          {
            q: R`1. Üçgenin taban eksenine göre $I_{\text{taban}}$ değeri nedir?`,
            a: R`$I_{\text{taban}} = \frac{bh^3}{12} = \frac{12 \times 9^3}{12} = 729\text{ cm}^4$.`
          },
          {
            q: R`2. Üçgenin ağırlık merkezi eksenine göre $I_{\bar{x}}$ kaç cm⁴ olur?`,
            a: R`$I_{\bar{x}} = \frac{bh^3}{36} = \frac{12 \times 729}{36} = 243\text{ cm}^4$. (Steiner kontrolü: $729 - \frac{12\times 9}{2}(3^2) = 729 - 486 = 243\text{ cm}^4$.)`
          },
          {
            q: '3. Kutu profilin dış ve iç dikdörtgen ataletlerini ayrı hesapla',
            a: R`$I_{\text{dış}} = \frac{10\times 16^3}{12} = \frac{40\,960}{12}\text{ cm}^4$, $I_{\text{iç}} = \frac{6\times 12^3}{12} = \frac{10\,368}{12}\text{ cm}^4$.`
          },
          {
            q: R`4. Kutu profilin net $I_x$ değerini bul`,
            a: R`$I_x = \frac{40\,960 - 10\,368}{12} = \frac{30\,592}{12} \approx 2549{,}33\text{ cm}^4$.`
          }
        ],
        result: R`$$I_{\text{taban, üçgen}} = 729\text{ cm}^4, \quad I_{\bar{x},\text{üçgen}} = 243\text{ cm}^4, \quad I_{x,\text{kutu}} = 2549{,}33\text{ cm}^4$$`
      },
      quiz: [
        {
          q: R`Aynı taban $b$ ve yüksekliğe $h$ sahip dikdörtgen ile üçgenin merkez eksen atalet momentleri oranı $I_{\bar{x},\text{dikdörtgen}} / I_{\bar{x},\text{üçgen}}$ kaçtır?`,
          opts: [
            R`$2$`,
            R`$3$`,
            R`$4$`
          ],
          ans: 1,
          why: R`$\frac{bh^3/12}{bh^3/36} = \frac{36}{12} = 3$. Dikdörtgenin ağırlıktan uzak üst lifleri çok daha geniştir.`
        },
        {
          q: R`Dış $B\times H$, iç $b\times h$ olan içi boş kutu profilin $I_x$ formülü hangisidir?`,
          opts: [
            R`$\frac{(B-b)(H-h)^3}{12}$`,
            R`$\frac{BH^3 - bh^3}{12}$`,
            R`$\frac{BH^3 + bh^3}{12}$`
          ],
          ans: 1,
          why: R`Eşmerkezli iki alanın atalet momenti doğrusal toplanıp çıkarılır; boyutlar çıkarılıp küp alınmaz.`
        }
      ]
    }
  ];

  const variations = [
    {
      id: 'kiris',
      no: 'Ç1',
      order: 2,
      role: 'coz',
      kind: 'core',
      badge: 'Mukavemet · 2. Mertebe Çözüm',
      title: 'Kiriş Eğilmesi ve Maksimum Sehim (Euler–Bernoulli)',
      shortTitle: 'Kiriş Sehimi',
      source: '14 Aralık 2026 Dersi · 2. Mertebe Çözüm',
      simId: 'kiris',
      simPreset: { P: 10, L: 3, E: 200, I: 4000, xFrac: 1 },
      odeSummary: R`$$\frac{1}{R} = \frac{M}{EI} \;\xrightarrow{\text{küçük eğim}}\; \frac{d^2y}{dx^2} = \frac{M(x)}{EI} \implies y_{\max} = -\frac{PL^3}{3EI}$$`,
      oneLiner: R`Sınavda $\frac{d^2y}{dx^2}=\frac{M(x)}{EI}$ hazır verilir; türetimi ezberleme — $M(x)=-PL+Px$ yaz, iki kez integral al, ankastre $y(0)=y'(0)=0$ koy ve $y_{\max}=-\frac{PL^3}{3EI}$ bul.`,
      intuition: R`Bir cetveli masanın kenarına sımsıkı bastırıp (ankastre mesnet, $x=0$) serbest ucundan ($x=L$) aşağı doğru $P$ kuvvetiyle bastır. Duvardaki noktada cetvel ne aşağı inebilir ($y(0)=0$) ne de dönebilir ($y'(0)=0$). Eğilme momenti duvarda en büyüktür ($|M|=PL$), serbest uçta sıfırdır ($M(L)=0$). Ancak eğrilik kiriş boyunca integralle biriktiği için en büyük çökme (sehim) serbest uçta ($x=L$) ortaya çıkar.`,
      steps: [
        {
          no: '1',
          label: 'VERİLEN ODE',
          title: 'Verilen denklemde E, I sabitini taşı ve M(x) yaz',
          body: R`Verilen $\frac{d^2y}{dx^2}=\frac{M(x)}{EI}$ denkleminde $E, I$ sayısı yoksa sabit olarak taşınır (uydurulmaz). Ankastre kirişte $x$ kesitinin uçtaki $P$ yüküne kolu $(L-x)$ olduğundan $M(x)=-P(L-x)=-PL+Px$ yazılır.`,
          math: R`$$\frac{d^2y}{dx^2} = \frac{P}{EI}(-L + x)$$`
        },
        {
          no: '2',
          label: '2 KEZ İNTEGRAL',
          title: "y'' ifadesinden y(x)'e iki kez integral ile in",
          body: R`$y''$'den $y$'ye inmek için türev değil İKİ KEZ İNTEGRAL alınır: $y'=\frac{P}{EI}(-Lx+\frac{x^2}{2})+C_1$ ve $y(x)=\frac{P}{EI}(-\frac{Lx^2}{2}+\frac{x^3}{6})+C_1 x+C_2$.`,
          math: R`$$\frac{dy}{dx} = \frac{P}{EI}\!\left(-Lx + \frac{x^2}{2}\right) + C_1, \qquad y(x) = \frac{P}{EI}\!\left(-\frac{Lx^2}{2} + \frac{x^3}{6}\right) + C_1 x + C_2$$`
        },
        {
          no: '3',
          label: 'SINIR ŞARTI',
          title: 'Ankastre uçta (x=0) C₁ ve C₂ sabitlerini bul',
          body: R`Sınır şartı yalnız bağımsız değişken $x$ ile $y, y'$ arasında yazılır ($P=0$ yazılmaz!). Ankastre duvarda ($x=0$) çökme ve dönme sıfırdır: $y(0)=0 \Rightarrow C_2=0$ ve $y'(0)=0 \Rightarrow C_1=0$.`,
          math: R`$$y(0)=0 \implies C_2=0, \qquad y'(0)=0 \implies C_1=0$$`
        },
        {
          no: '4',
          label: 'MAKSİMUM SEHİM',
          title: 'Serbest uçta (x=L) maksimum çökmeyi hesapla',
          body: R`Elastik eğri $y(x)=\frac{P}{EI}(-\frac{Lx^2}{2}+\frac{x^3}{6})$ içinde maksimum çökme serbest uçta ($x=L$) oluşur: $y_{\max}=y(L)=-\frac{PL^3}{3EI}$.`,
          math: R`$$y_{\max} = y(L) = \frac{P}{EI}\!\left(-\frac{L^3}{2}+\frac{L^3}{6}\right) = -\frac{PL^3}{3EI}$$`
        }
      ],
      kanca: R`Sınavda 2. mertebe denklem $\frac{d^2y}{dx^2}=\frac{M}{EI}$ HAZIR VERİLİR! Sayı yoksa $E, I$'yı sabit taşı; $M(x)=-PL+Px$ yaz; iki kez İNTEGRAL al; ankastre $y(0)=0, y'(0)=0$ koy → $y_{\max}=-\frac{PL^3}{3EI}$!`,
      tuzak: R`Derste çıkan 3 büyük tuzak: (1) $y''$'den $y$'ye giderken türev değil İNTEGRAL al; (2) "$P=0$ iken $y=0$" fiziksel olarak doğru ama diferansiyel denklemin sınır şartı DEĞİLDİR (sınır şartı yalnız $x$ ile $y, y'$ arasında yazılır!); (3) "$x=L$'de moment sıfır, çökme neden maksimum?" yanılgısına düşme — moment duvarda max, çökme serbest uçta birikir!`,
      example: {
        title: 'Derste Çözülen Sınav Tipi Örnek · Ankastre Konsol Kiriş',
        given: [
          R`Verilen ODE: $\frac{d^2y}{dx^2} = \frac{M(x)}{EI}$`,
          R`Ankastre uç: $x = 0$ (sabit mesnet)`,
          R`Serbest uç ($x = L$): aşağı tekil yük $P$`,
          R`$E, I, P, L$ sembolik (sayısal kontrol: $P=10\text{ kN}, L=3\text{ m}, E=200\text{ GPa}, I=4000\text{ cm}^4$)`
        ],
        question: R`Verilen 2. mertebe diferansiyel denklemi kullanarak ankastre kirişin elastik eğrisini $y(x)$ ve serbest uçtaki maksimum çökme miktarını $y_{\max}$ sembolik olarak bulunuz (ardından verilen sayılarla mm cinsinden kontrol ediniz).`,
        steps: [
          {
            q: R`1. $E$ ve $I$ için sayı verilmemişken ne yapmalı ve $x$ kesitindeki moment $M(x)$ nasıl yazılır?`,
            a: R`Verilmeyen $E$ ve $I$ sabit olarak aynen taşınır (uydurulmaz). $x$ kesitinden serbest uca uzaklık $(L-x)$ olduğundan $M(x) = -P(L-x) = -PL + Px$ yazılır: $\frac{d^2y}{dx^2} = \frac{P}{EI}(-L+x)$.`
          },
          {
            q: R`2. $\frac{d^2y}{dx^2}$'den $y(x)$'e geçmek için iki kez integral alındığında ne elde edilir?`,
            a: R`1. integral (eğim): $\frac{dy}{dx} = \frac{P}{EI}(-Lx + \frac{x^2}{2}) + C_1$. 2. integral (sehim): $y(x) = \frac{P}{EI}(-\frac{Lx^2}{2} + \frac{x^3}{6}) + C_1 x + C_2$.`
          },
          {
            q: R`3. $C_1$ ve $C_2$'yi bulmak için doğru sınır şartları nedir (ve neden "$P=0 \Rightarrow y=0$" yazılmaz)?`,
            a: R`Sınır şartı bağımsız değişken $x$ üzerinden yazılır ($P$ sabit parametredir). Ankastre uçta ($x=0$) çökme ve eğim sıfırdır: $y(0)=0 \implies C_2=0$ ve $y'(0)=0 \implies C_1=0$.`
          },
          {
            q: R`4. Maksimum çökme $y_{\max}$ nerede oluşur ve sembolik + sayısal değeri kaçtır?`,
            a: R`En büyük çökme serbest uçta ($x=L$) oluşur: $y_{\max}=y(L)=\frac{P}{EI}(-\frac{L^3}{2}+\frac{L^3}{6})=-\frac{PL^3}{3EI}$. Sayısal kontrol ($I=4000\times 10^{-8}=4\times 10^{-5}\text{ m}^4$): $y_{\max}=-\frac{(10^4)(3^3)}{3(200\times 10^9)(4\times 10^{-5})}=-0{,}01125\text{ m}=-11{,}25\text{ mm}$.`
          }
        ],
        result: R`$$y(x) = \frac{P}{EI}\!\left(-\frac{Lx^2}{2}+\frac{x^3}{6}\right), \qquad y_{\max} = -\frac{PL^3}{3EI}\;(\approx -11{,}25\text{ mm})$$`,
        slideNote: R`14 Aralık 2026 dersinde Osman Hoca'nın tahtada birebir çözdüğü final tipi 2. mertebe sorudur. Eksi işareti çökmenin aşağı ($-y$) yönde olduğunu gösterir.`
      },
      quiz: [
        {
          q: R`Ankastre kiriş denkleminde $C_1, C_2$'yi bulmak için "$P=0$ iken $y=0$" yazmak neden HATALIDIR?`,
          opts: [
            R`Fiziksel olarak yanlış olduğu için`,
            R`$P$ sabit yük parametresidir; sınır şartı yalnız bağımsız değişken $x$ ile $y, y'$ arasında yazılır ($y(0)=0, y'(0)=0$)`,
            R`Çünkü kirişte her zaman $C_1=C_2=1$ alınır`
          ],
          ans: 1,
          why: R`Hoca derste özellikle uyardı: sınır şartı diferansiyel denklemin bağımsız değişkeni ($x$) ile bağımlı değişkeni ($y, y'$) arasında yazılmalıdır.`
        },
        {
          q: R`Verilen $\frac{d^2y}{dx^2}=\frac{P}{EI}(-L+x)$ denkleminde $E$ ve $I$ için sayı verilmemişse doğru adım nedir?`,
          opts: [
            R`$E, I$'yı sabit olarak sembolik taşıyıp iki kez integral almak`,
            R`$E=1$ ve $I=1$ kabul edip sayıya çevirmek`,
            R`Sayı olmadığı için sınır şartını $P=0$ olarak yazmak`
          ],
          ans: 0,
          why: R`Sınavda verilmeyen $E$ ve $I$ sayıları uydurulmaz; sabit çarpan olarak korunur ve $y_{\max}=-\frac{PL^3}{3EI}$ sembolik elde edilir.`
        },
        {
          q: R`Ankastre kirişin serbest ucunda ($x=L$) moment $M(L)=0$ iken çökme $|y|$ neden tam orada maksimumdur?`,
          opts: [
            R`Hesap hatasıdır; maksimum çökme $x=0$'da olur`,
            R`Moment ile çökme farklıdır: moment duvarda maksimumdur ama eğrilik kiriş boyunca iki kez entegre edilerek uçta birikir`,
            R`Çünkü serbest uçta $E$ ve $I$ sıfır olur`
          ],
          ans: 1,
          why: R`Eğrilik $y''=M/(EI)$ duvarda en büyüktür; bu eğrilik kiriş boyunca eğime ($y'$), eğim de çökmeye ($y$) birikerek uçta maksimuma ulaşır.`
        }
      ]
    },
    {
      id: 'duvar',
      no: 'Ç2',
      order: 2,
      role: 'coz',
      kind: 'core',
      badge: 'Isı İletimi · Kartezyen (2. Mertebe)',
      title: 'Geniş Düzlem Duvarda 1B Isı İletimi',
      shortTitle: 'Düzlem Duvar',
      source: 'Final Slayt 1 · Bölüm 1.1',
      simId: 'duvar',
      simPreset: { T1: 100, T2: 20, gdot: 0 },
      odeSummary: R`$$\frac{\partial^2 T}{\partial x^2} + \frac{\dot{g}}{k} = \frac{1}{\alpha}\frac{\partial T}{\partial t} \;\xrightarrow{\text{sürekli, }\dot{g}=0}\; \frac{d^2T}{dx^2} = 0$$`,
      oneLiner: R`2. mertebe ısı denklemi sınavda verilir: sürekli ($\partial/\partial t=0$) ve $\dot{g}=0$ koyup $T''=0$'ı iki kez integralle, sınırlarla $C_1, C_2$ ve $\dot{Q}$'yu bul.`,
      intuition: R`Geniş bir duvarda ısı soldan sağa akarken geçtiği kapı alanı $A$ hiç değişmez. İçeride yeni ısı üretilmiyor ve duvar artık ısınmıyorsa, her dilime giren ısı aynen çıkar. Akı sabit kaldığından sıcaklık eğimi de sabit kalır.`,
      steps: [
        {
          no: '1',
          label: 'VERİLEN ODE',
          title: 'Sürekli rejim ve ısı üretimsiz şartlarını yerleştir',
          body: R`Verilen genel 1B ısı denkleminde ($\frac{\partial^2 T}{\partial x^2}+\frac{\dot{g}}{k}=\frac{1}{\alpha}\frac{\partial T}{\partial t}$) sorudaki "sürekli rejim" ($\partial/\partial t=0$) ve "ısı üretimsiz" ($\dot{g}=0$) şartlarını sıfırla → $\frac{d^2T}{dx^2}=0$.`,
          math: R`$$\frac{\partial^2 T}{\partial x^2} + \underbrace{\frac{\dot{g}}{k}}_{0} = \underbrace{\frac{1}{\alpha}\frac{\partial T}{\partial t}}_{0} \implies \frac{d^2T}{dx^2} = 0$$`
        },
        {
          no: '2',
          label: '2 KEZ İNTEGRAL',
          title: 'İki kez doğrudan integral alarak T(x) profilini yaz',
          body: R`İki kez doğrudan integral al: $\frac{dT}{dx}=C_1 \implies T(x)=C_1 x+C_2$ (sıcaklık profili daima doğrudur).`,
          math: R`$$\frac{dT}{dx} = C_1 \implies T(x) = C_1 x + C_2$$`
        },
        {
          no: '3',
          label: 'SINIR ŞARTI',
          title: 'Yüzey sıcaklıklarıyla C₁ ve C₂ sabitlerini çöz',
          body: R`Yüzey sıcaklıklarını $T(0)=T_1 \Rightarrow C_2=T_1$ ve $T(L)=T_2 \Rightarrow C_1=\frac{T_2-T_1}{L}$ olarak yerleştir (kalınlık $L$'yi metreye çevir!).`,
          math: R`$$T(0)=T_1 \implies C_2=T_1, \qquad T(L)=T_2 \implies C_1 = \frac{T_2 - T_1}{L}$$`
        },
        {
          no: '4',
          label: 'ISI HIZI Q̇',
          title: 'Eğimi Fourier yasasına koyarak ısı transfer hızını bul',
          body: R`Bulduğun sabit eğimi ($T'=C_1$) Fourier ifadesine koy: $\dot{Q}=-kA\frac{dT}{dx}=-kA C_1=kA\frac{T_1-T_2}{L}$ (baştaki eksi işaretini unutma!).`,
          math: R`$$\dot{Q} = -kA\frac{dT}{dx} = -kA C_1 = kA\frac{T_1 - T_2}{L}$$`
        }
      ],
      kanca: R`Alan $A$ sabittir, türevin dışına çıkar! Bu yüzden 1B düzlem duvarda diferansiyel denklem doğrudan $T'' = 0$ olur ve sıcaklık grafiği daima bir doğrudur.`,
      tuzak: R`Fourier yasasındaki eksi işaretini ($\dot{Q} = -kA\,T'$) unutmak! Sıcaklık azaldığı için $T' < 0$ çıkar; baştaki eksi ile çarpılınca $\dot{Q} > 0$ elde edilir.`,
      example: {
        title: 'Sayısal Örnek · Tek Katmanlı Tuğla Duvar',
        given: [
          R`Kalınlık $L = 0{,}20\text{ m}$`,
          R`Isı iletim katsayısı $k = 1{,}2\text{ W/(m}\cdot^\circ\text{C)}$`,
          R`Yüzey alanı $A = 15\text{ m}^2$`,
          R`Sınırlar: $T(0) = 100^\circ\text{C}$, $T(0{,}20) = 20^\circ\text{C}$`
        ],
        question: R`Sürekli rejimde sıcaklık dağılımını $T(x)$ ve duvardan geçen ısı transfer hızını $\dot{Q}$ bulunuz.`,
        steps: [
          {
            q: '1. Genel diferansiyel denklem ve çözüm yapısı nedir?',
            a: R`Sürekli ($\partial/\partial t=0$) ve ısı üretimsiz ($\dot{g}=0$) olduğu için $\frac{d^2T}{dx^2} = 0 \implies T(x) = C_1 x + C_2$.`
          },
          {
            q: R`2. İlk sınır koşulu $T(0) = 100^\circ\text{C}$ ne verir?`,
            a: R`$T(0) = C_1(0) + C_2 = 100 \implies C_2 = 100^\circ\text{C}$.`
          },
          {
            q: R`3. İkinci sınır koşulu $T(0{,}20) = 20^\circ\text{C}$ ile $C_1$ nasıl bulunur?`,
            a: R`$0{,}20\,C_1 + 100 = 20 \implies C_1 = \frac{-80}{0{,}20} = -400\ ^\circ\text{C/m}$. Profil: $T(x) = -400x + 100$.`
          },
          {
            q: R`4. Fourier yasasından ısı transfer hızı $\dot{Q}$ kaç W çıkar?`,
            a: R`$\dot{Q} = -kA\frac{dT}{dx} = -(1{,}2)(15)(-400) = 7200\text{ W} = 7{,}2\text{ kW}$. (Kontrol: $kA\frac{T_1-T_2}{L} = 7200\text{ W}$.)`
          }
        ],
        result: R`$$T(x) = -400x + 100\ ^\circ\text{C}, \qquad \dot{Q} = 7200\text{ W} = 7{,}2\text{ kW}$$`,
        slideNote: R`Slayt 1.1'de genel enerji dengesi verilir; bu sayısal örnek sürekli + ısı üretimsiz ($T''=0$) çözümüdür.`
      },
      quiz: [
        {
          q: R`Isı üretimsiz sürekli bir düzlem duvarda sıcaklık profili $T(x)$ nasıl değişir?`,
          opts: [
            R`Logaritmik ($\ln x$) olarak eğrilir`,
            R`Doğrusal ($C_1 x + C_2$) olarak azalır veya artar`,
            R`Parabolik ($x^2$) tepe yapar`
          ],
          ans: 1,
          why: R`$A$ sabit ve $\dot{g}=0$ iken $\frac{d^2T}{dx^2}=0$ çıkar; bunun iki kez integrali daima doğrudur.`
        },
        {
          q: R`Sıcaklık $x$ boyunca artıyorsa ($dT/dx > 0$), ısı akışı hangi yöndedir?`,
          opts: [
            R`$-x$ yönünde (sıcaktan soğuğa doğru)`,
            R`$+x$ yönünde`,
            R`Isı akışı sıfırdır`
          ],
          ans: 0,
          why: R`Fourier yasası $\dot{Q} = -kA\frac{dT}{dx}$ gereği $dT/dx > 0$ ise $\dot{Q} < 0$ yani akış $-x$ yönündedir.`
        }
      ]
    },
    {
      id: 'boru',
      no: 'Ç3',
      order: 2,
      role: 'coz',
      kind: 'core',
      badge: 'Isı İletimi · Silindirik (2. Mertebe)',
      title: 'Uzun Silindirik Boruda 1B Isı İletimi',
      shortTitle: 'Silindirik Boru',
      source: 'Final Slayt 1 · Bölüm 1.2',
      simId: 'boru',
      simPreset: { geom: 'silindir', r1: 6, r2: 8, T1: 150, T2: 60 },
      odeSummary: R`$$\frac{1}{r}\frac{\partial}{\partial r}\left(r\frac{\partial T}{\partial r}\right) + \frac{\dot{g}}{k} = \frac{1}{\alpha}\frac{\partial T}{\partial t} \;\xrightarrow{\text{sürekli, }\dot{g}=0}\; \frac{d}{dr}\left(r\frac{dT}{dr}\right) = 0$$`,
      oneLiner: R`2. mertebe silindirik ısı denklemi sınavda verilir: $(rT')'=0$'da mertebe düşürerek $T(r)=C_1\ln r+C_2$ çöz, $r_1, r_2$'yi metreye çevirip $\dot{Q}=-2\pi k L C_1$ bul.`,
      intuition: R`Borunun iç çeperi dar, dış çeperi geniştir. Aynı ısı miktarı dışarı doğru çıkarken daha geniş bir silindir yüzeyine yayılır. Alan büyüdükçe ısı akısı azalır ve sıcaklık eğrisi içte dik, dışta yatık bir $\ln r$ eğrisi oluşturur.`,
      steps: [
        {
          no: '1',
          label: 'VERİLEN ODE',
          title: 'Verilen silindirik denklemde sürekli ve ġ=0 uygula',
          body: R`Verilen silindirik ısı denkleminde ($\frac{1}{r}\frac{\partial}{\partial r}(r\frac{\partial T}{\partial r})+\frac{\dot{g}}{k}=\frac{1}{\alpha}\frac{\partial T}{\partial t}$) sürekli rejim ve $\dot{g}=0$ uygula → $\frac{d}{dr}\!\left(r\frac{dT}{dr}\right)=0$.`,
          math: R`$$\frac{1}{r}\frac{d}{dr}\!\left(r\frac{dT}{dr}\right) = 0 \implies \frac{d}{dr}\!\left(r\frac{dT}{dr}\right) = 0$$`
        },
        {
          no: '2',
          label: 'MERTEBE DÜŞÜRME',
          title: "rT' = C₁ ve ardından ln r integralini al",
          body: R`İlk integral $r\frac{dT}{dr}=C_1 \implies \frac{dT}{dr}=\frac{C_1}{r}$ verir. İkinci integral doğal logaritma getirir: $T(r)=C_1\ln r+C_2$ ($\log_{10}$ değil $\ln$!).`,
          math: R`$$r\frac{dT}{dr} = C_1 \implies \frac{dT}{dr} = \frac{C_1}{r} \implies T(r) = C_1\ln r + C_2$$`
        },
        {
          no: '3',
          label: 'SINIR ŞARTI',
          title: 'r₁, r₂ yarıçaplarını metreye çevirip C₁, C₂ bul',
          body: R`Yarıçapları cm'den metreye çevir ($r_1, r_2$), $T(r_1)=T_1$ ve $T(r_2)=T_2$ denklemlerini çıkararak $C_1=\frac{T_2-T_1}{\ln(r_2/r_1)}$ ve $C_2=T_1-C_1\ln r_1$ bul.`,
          math: R`$$C_1 = \frac{T_2 - T_1}{\ln(r_2/r_1)}, \qquad C_2 = T_1 - C_1\ln r_1$$`
        },
        {
          no: '4',
          label: 'ISI HIZI Q̇',
          title: 'Fourier ifadesinde r sadeleşmesiyle Q̇ hesapla',
          body: R`$T'(r)=\frac{C_1}{r}$ ifadesini $\dot{Q}=-k(2\pi r L)\frac{dT}{dr}$ içine yazınca $r$'ler sadeleşir: $\dot{Q}=-2\pi k L C_1$ (sabit ısı akışı!).`,
          math: R`$$\dot{Q} = -k(2\pi r L)\frac{C_1}{r} = -2\pi k L C_1 = 2\pi k L\frac{T_1 - T_2}{\ln(r_2/r_1)}$$`
        }
      ],
      kanca: R`Silindirde alan $A(r) = 2\pi r L$ sabit değildir! Bu yüzden $r$ türevin dışına çıkmaz ve doğrudan $\frac{d}{dr}(r\frac{dT}{dr}) = 0 \implies T(r) = C_1\ln r + C_2$ çözülür.`,
      tuzak: R`Yarıçapları santimetre cinsinden bırakmak ($r_1 = 6$ yerine $0{,}06\text{ m}$ yazmamak)! $C_1$ orandan dolayı değişmese de $C_2$ ve birim tutarlılığı için $r_1, r_2$ daima metreye çevrilmelidir.`,
      example: {
        title: 'Slayt Sayısal Örneği · Buhar Borusu',
        given: [
          R`Boru uzunluğu $L = 20\text{ m}$, iletim katsayısı $k = 20\text{ W/(m}\cdot^\circ\text{C)}$`,
          R`İç yarıçap $r_1 = 6\text{ cm} = 0{,}06\text{ m}$, dış yarıçap $r_2 = 8\text{ cm} = 0{,}08\text{ m}$`,
          R`Sınır sıcaklıkları: $T(0{,}06) = 150^\circ\text{C}$, $T(0{,}08) = 60^\circ\text{C}$`
        ],
        question: R`Sıcaklık dağılımı $T(r)$ ifadesini ve borudan kaybedilen toplam ısı hızını $\dot{Q}$ hesaplayınız.`,
        steps: [
          {
            q: '1. Genel çözümü ve iki sınır denklemini yaz',
            a: R`$T(r) = C_1\ln r + C_2$. Koşullar: $C_1\ln(0{,}06) + C_2 = 150$ ve $C_1\ln(0{,}08) + C_2 = 60$.`
          },
          {
            q: R`2. İkinci denklemden birinciyi çıkararak $C_1$ sabitini bul`,
            a: R`$C_1\ln\left(\frac{0{,}08}{0{,}06}\right) = 60 - 150 = -90 \implies C_1 = \frac{-90}{\ln(4/3)} \approx -312{,}845\ ^\circ\text{C}$.`
          },
          {
            q: R`3. $C_2$ sabitini ve $T(r)$ profilini yaz`,
            a: R`$C_2 = 150 - (-312{,}845)\ln(0{,}06) \approx -730{,}162$. Böylece $T(r) = -312{,}845\ln r - 730{,}161\ ^\circ\text{C}$.`
          },
          {
            q: R`4. Fourier yasasıyla toplam ısı kaybı $\dot{Q}$ nedir?`,
            a: R`$\dot{Q} = -k(2\pi r L)\frac{dT}{dr} = -2\pi k L C_1 = \frac{2\pi(20)(20)(90)}{\ln(4/3)} \approx 786{,}27\text{ kW}$.`
          }
        ],
        result: R`$$T(r) = -312{,}845\ln r - 730{,}161\ ^\circ\text{C}, \qquad \dot{Q} \approx 786{,}27\text{ kW}$$`,
        slideNote: R`Slaytta/Çengel kitabında $\ln(8/6)$ ara yuvarlamasıyla $\dot{Q} = 785{,}86\text{ kW}$ yazar; yöntem ve denklem birebir aynıdır.`
      },
      quiz: [
        {
          q: R`Silindirik boruda ısı akışı radyal yönde sabit midir, yoksa ısı akısı $q'' = \dot{Q}/A(r)$ dışa doğru azalır mı?`,
          opts: [
            R`Toplam ısı hızı $\dot{Q}$ sabittir; $A(r)$ arttığı için ısı akısı $q''$ dışa doğru azalır`,
            R`İkisi de sabittir`,
            R`Toplam ısı $\dot{Q}$ dışa doğru artar`
          ],
          ans: 0,
          why: R`Enerji korunumundan $\dot{Q}$ sabittir; $A(r)=2\pi r L$ büyüdüğü için birim alandaki akı $q'' = \dot{Q}/(2\pi rL)$ azalır.`
        },
        {
          q: R`Aşağıdaki ifadelerden hangisi sürekli, ısı üretimsiz silindirik boru ODE'sinin açılmış halidir?`,
          opts: [
            R`$T'' = 0$`,
            R`$rT'' + T' = 0$`,
            R`$rT'' + 2T' = 0$`
          ],
          ans: 1,
          why: R`Çarpım türevi uygulandığında $\frac{d}{dr}(rT') = rT'' + T' = 0$ elde edilir. ($rT''+2T'=0$ küreye aittir.)`
        }
      ]
    },
    {
      id: 'var-isi-uretim',
      no: 'Ç4',
      order: 2,
      role: 'coz',
      kind: 'var',
      parentId: 'duvar',
      badge: '2. Mertebe Çözüm · Ç2 Varyasyonu',
      title: 'İç Isı Üretimli Düzlem Duvar',
      shortTitle: 'Isı Üretimli Duvar',
      source: 'Slayt 1.1 Genellemesi · Elektrik / Kimyasal Isıtma',
      simId: 'duvar',
      simPreset: { T1: 40, T2: 40, gdot: 150000 },
      odeSummary: R`$$\frac{d^2T}{dx^2} = -\frac{\dot{g}}{k} \;\implies\; T(x) = -\frac{\dot{g}}{2k}x^2 + C_1 x + C_2$$`,
      oneLiner: R`Verilen 2. mertebe ısı denkleminde sürekli rejim ve $\dot{g}>0$ iken $T''=-\dot{g}/k$ çözülür; parabolik profilin tepesi $T_{\max}=T_s+\frac{\dot{g}L^2}{8k}$ verir.`,
      intuition: R`Elektrik akımı geçen bir ısıtıcı plaka düşün. İçerideki her dilim sürekli yeni ısı doğurduğu için, ısı dışarı kaçabilmek adına merkezde yüksek bir sıcaklık tepesi oluşturmak zorundadır. Eğrilik sabit ve negatiftir ($T'' < 0$).`,
      steps: [
        {
          no: '1',
          label: 'VERİLEN ODE',
          title: 'Sürekli rejim uygula, iç ısı üretimi ġ > 0 kalsın',
          body: R`Verilen 1B ısı denkleminde sürekli rejim ($\partial/\partial t=0$) uygula; iç ısı üretimi $\dot{g}>0$ kalır: $\frac{d^2T}{dx^2}=-\frac{\dot{g}}{k}$.`,
          math: R`$$\frac{d^2T}{dx^2} + \frac{\dot{g}}{k} = 0 \implies \frac{d^2T}{dx^2} = -\frac{\dot{g}}{k}$$`
        },
        {
          no: '2',
          label: '2 KEZ İNTEGRAL',
          title: 'İki kez integral ile parabolik T(x) çözümünü kur',
          body: R`İlk integral $T'=-\frac{\dot{g}}{k}x+C_1$, ikinci integral $T(x)=-\frac{\dot{g}}{2k}x^2+C_1 x+C_2$ verir (paydada $2k$ olur; $\dot{g}$'yi $\text{W/m}^3$'e çevir!).`,
          math: R`$$\frac{dT}{dx} = -\frac{\dot{g}}{k}x + C_1, \qquad T(x) = -\frac{\dot{g}}{2k}x^2 + C_1 x + C_2$$`
        },
        {
          no: '3',
          label: 'SINIR ŞARTI',
          title: 'Yüzey sıcaklıkları veya yalıtımla C₁, C₂ bul',
          body: R`İki yüzey $T(0)=T(L)=T_s$ ise $C_2=T_s$ ve $C_1=\frac{\dot{g}L}{2k}$ çıkar. Bir yüzey yalıtımlıysa ($T'(0)=0$) doğrudan $C_1=0$ olur.`,
          math: R`$$T(0)=T(L)=T_s \implies C_2=T_s,\; C_1=\frac{\dot{g}L}{2k} \qquad \text{(yalıtım: } T'(0)=0 \Rightarrow C_1=0\text{)}$$`
        },
        {
          no: '4',
          label: 'MAKSİMUM SICAKLIK',
          title: "Tepe noktasında T'(x)=0 koyup T_max değerini bul",
          body: R`Tepe noktası $T'(x)=0 \implies x=L/2$ konduğunda $T_{\max}=T_s+\frac{\dot{g}L^2}{8k}$ (payda $8k$!) ve tek yüzey akısı $q''=\dot{g}L/2$ elde edilir.`,
          math: R`$$T(x) = T_s + \frac{\dot{g}}{2k}x(L-x), \qquad T_{\max} = T_s + \frac{\dot{g}L^2}{8k}$$`
        }
      ],
      kanca: R`Sıcaklık grafiği düz çizgi değil parabolse ($\frac{d^2T}{dx^2} \ne 0$) mutlaka içeride ısı üretimi ($\dot{g} \ne 0$) vardır! Simetrik yüzeylerde tepe noktası formülü $T_{\max} = T_s + \frac{\dot{g}L^2}{8k}$ olur.`,
      tuzak: R`$\dot{g}$ birimini $\text{MW/m}^3$ görüp $\text{W/m}^3$'e çevirmeyi unutmak ($1\text{ MW/m}^3 = 10^6\text{ W/m}^3$) ve formüldeki $8k$ paydasını $2k$ ya da $4k$ ile karıştırmak!`,
      example: {
        title: 'Sınav Tipi Örnek · İçten Isıtmalı Metal Plaka',
        given: [
          R`Kalınlık $L = 0{,}10\text{ m}$, iletim katsayısı $k = 15\text{ W/(m}\cdot^\circ\text{C)}$`,
          R`Hacimsel ısı üretimi $\dot{g} = 1{,}2\times 10^6\text{ W/m}^3$`,
          R`Simetrik sınırlar: $T(0) = 40^\circ\text{C}$, $T(0{,}10) = 40^\circ\text{C}$`
        ],
        question: R`Sıcaklık dağılımı $T(x)$ fonksiyonunu ve plaka ortasındaki maksimum sıcaklığı $T_{\max}$ bulunuz.`,
        steps: [
          {
            q: '1. Genel çözümü sayısal katsayılarla yaz',
            a: R`$-\frac{\dot{g}}{2k} = -\frac{1{,}2\times 10^6}{2(15)} = -40\,000$. Yani $T(x) = -40\,000 x^2 + C_1 x + C_2$.`
          },
          {
            q: R`2. $T(0) = 40$ ve $T(0{,}10) = 40$ sınırlarını uygula`,
            a: R`$C_2 = 40$. $-40\,000(0{,}10)^2 + 0{,}10\,C_1 + 40 = 40 \implies 0{,}10\,C_1 = 400 \implies C_1 = 4000\ ^\circ\text{C/m}$.`
          },
          {
            q: R`3. Tepe noktası $x = L/2 = 0{,}05\text{ m}$ konumunda $T_{\max}$ nedir?`,
            a: R`$T(0{,}05) = -40\,000(0{,}0025) + 4000(0{,}05) + 40 = -100 + 200 + 40 = 140^\circ\text{C}$.`
          },
          {
            q: '4. Kısa formülle doğrula',
            a: R`$T_{\max} = T_s + \frac{\dot{g}L^2}{8k} = 40 + \frac{1{,}2\times 10^6 (0{,}01)}{8(15)} = 40 + 100 = 140^\circ\text{C}$.`
          }
        ],
        result: R`$$T(x) = -40\,000 x^2 + 4000 x + 40\ ^\circ\text{C}, \qquad T_{\max} = 140^\circ\text{C}$$`
      },
      quiz: [
        {
          q: R`Sürekli rejimde bir duvarda sıcaklık profili $T(x) = -500x^2 + 100x + 30$ ölçülüyor ve $k = 10\text{ W/(m}\cdot^\circ\text{C)}$ ise $\dot{g}$ nedir?`,
          opts: [
            R`$5000\text{ W/m}^3$`,
            R`$10\,000\text{ W/m}^3$`,
            R`$0\text{ W/m}^3$`
          ],
          ans: 1,
          why: R`$T''(x) = -1000$. Denklem $\frac{d^2T}{dx^2} = -\frac{\dot{g}}{k}$ olduğu için $\dot{g} = -k T'' = 10 \times 1000 = 10\,000\text{ W/m}^3$.`
        },
        {
          q: R`İç ısı üretimi $\dot{g} > 0$ olan simetrik duvarda merkez $x = L/2$ noktasında $\frac{dT}{dx}$ değeri nedir?`,
          opts: [
            R`Maksimum değerini alır`,
            R`Sıfırdır ($dT/dx = 0$, yani yalıtım sınırı gibi davranır)`,
            R`Negatiftir`
          ],
          ans: 1,
          why: R`Simetriden dolayı sıcaklık merkezde tepe yapar; tepe noktasında eğim sıfırdır ve merkezden ısı akışı geçmez.`
        }
      ]
    },
    {
      id: 'var-kure',
      no: 'Ç5',
      order: 2,
      role: 'coz',
      kind: 'var',
      parentId: 'boru',
      badge: '2. Mertebe Çözüm · Ç3 Varyasyonu',
      title: 'Küresel Kabukta 1B Isı İletimi',
      shortTitle: 'Küresel Kabuk',
      source: 'Slayt 1.2 Kardeş Modeli · Küresel Koordinat',
      simId: 'boru',
      simPreset: { geom: 'kure', r1: 6, r2: 12, T1: 200, T2: 50 },
      odeSummary: R`$$\frac{d}{dr}\left(r^2\frac{dT}{dr}\right) = 0 \;\iff\; rT'' + 2T' = 0 \;\implies\; T(r) = -\frac{C_1}{r} + C_2$$`,
      oneLiner: R`Verilen 2. mertebe küresel denklem $(r^2T')'=0$ mertebe düşürmeyle $T(r)=-\frac{C_1}{r}+C_2$ olarak çözülür; $r^2$ sadeleşip $\dot{Q}=-4\pi k C_1$ verir.`,
      intuition: R`Silindirde boru uzadıkça alan $r$ ile orantılı artıyordu; kürede ise ısı hem enine hem boyuna her yöne açıldığı için alan $r^2$ ile büyür. Bu yüzden sıcaklık iç çeperin hemen yanında çok hızlı düşer, dışa doğru $1/r$ eğrisiyle hızla yataylaşır.`,
      steps: [
        {
          no: '1',
          label: 'VERİLEN ODE',
          title: 'Verilen küresel ısı denkleminde sürekli ve ġ=0 uygula',
          body: R`Verilen küresel 1B ısı denkleminde sürekli rejim ve $\dot{g}=0$ uygula: $\frac{d}{dr}\!\left(r^2\frac{dT}{dr}\right)=0$.`,
          math: R`$$\frac{d}{dr}\!\left(r^2\frac{dT}{dr}\right) = 0 \iff r\frac{d^2T}{dr^2} + 2\frac{dT}{dr} = 0$$`
        },
        {
          no: '2',
          label: 'MERTEBE DÜŞÜRME',
          title: "r²T' = C₁ ve eksi işaretine dikkat ederek 1/r integralini al",
          body: R`İlk integral $r^2\frac{dT}{dr}=C_1 \implies \frac{dT}{dr}=C_1 r^{-2}$. İkinci integral $\int r^{-2}dr=-r^{-1}$ olduğundan $T(r)=-\frac{C_1}{r}+C_2$ (eksi işaretine dikkat!).`,
          math: R`$$r^2\frac{dT}{dr} = C_1 \implies \frac{dT}{dr} = C_1 r^{-2} \implies T(r) = -\frac{C_1}{r} + C_2$$`
        },
        {
          no: '3',
          label: 'SINIR ŞARTI',
          title: 'r₁, r₂ metreye çevirip C₁ ve C₂ sabitlerini çöz',
          body: R`$r_1, r_2$ metreye çevrilir; $T(r_1)=T_1$ ve $T(r_2)=T_2$ iki denkleminden $C_1=\frac{T_1-T_2}{\frac{1}{r_2}-\frac{1}{r_1}}$ bulunur.`,
          math: R`$$C_1 = \frac{T_1 - T_2}{\frac{1}{r_2} - \frac{1}{r_1}}, \qquad C_2 = T_1 + \frac{C_1}{r_1}$$`
        },
        {
          no: '4',
          label: 'ISI HIZI Q̇',
          title: 'Fourier ifadesinde r² sadeleşmesiyle Q̇ hesapla',
          body: R`$T'(r)=C_1/r^2$ ifadesini $\dot{Q}=-k(4\pi r^2)\frac{dT}{dr}$ içine yazınca $r^2$ sadeleşir: $\dot{Q}=-4\pi k C_1 = 4\pi k\frac{T_1-T_2}{\frac{1}{r_1}-\frac{1}{r_2}}$.`,
          math: R`$$\dot{Q} = -k(4\pi r^2)\frac{C_1}{r^2} = -4\pi k C_1 = 4\pi k\frac{T_1 - T_2}{\frac{1}{r_1} - \frac{1}{r_2}}$$`
        }
      ],
      kanca: R`Üç geometrinin tek kuralı: Düzlem $A=\text{sabit} \to T(x)=C_1x+C_2$; Silindir $A\propto r \to T(r)=C_1\ln r+C_2$; Küre $A\propto r^2 \to T(r)=-C_1/r+C_2$.`,
      tuzak: R`Küreyi silindir sanıp $\ln r$ ile çözmek veya $\frac{d}{dr}(r^2 T')=0$ ifadesinden $r^2$'yi dışarı atıp $T''=0$ yazmak!`,
      example: {
        title: 'Sınav Tipi Örnek · Küresel Basınçlı Tank',
        given: [
          R`İç yarıçap $r_1 = 0{,}10\text{ m}$, dış yarıçap $r_2 = 0{,}20\text{ m}$`,
          R`İletim katsayısı $k = 10\text{ W/(m}\cdot^\circ\text{C)}$`,
          R`Sınırlar: $T(0{,}10) = 200^\circ\text{C}$, $T(0{,}20) = 50^\circ\text{C}$`
        ],
        question: R`Sıcaklık dağılımını $T(r)$ ve küreden dışarı iletilen toplam ısı hızını $\dot{Q}$ hesaplayınız.`,
        steps: [
          {
            q: '1. Genel çözüm ve sınır koşullarını yaz',
            a: R`$T(r) = -\frac{C_1}{r} + C_2$. $-\frac{C_1}{0{,}10} + C_2 = 200$ ve $-\frac{C_1}{0{,}20} + C_2 = 50$.`
          },
          {
            q: R`2. Denklem sisteminden $C_1$ sabitini çöz`,
            a: R`$-10C_1 + C_2 = 200$ ve $-5C_1 + C_2 = 50$. Çıkarınca $-5C_1 = 150 \implies C_1 = -30\ ^\circ\text{C}\cdot\text{m}$.`
          },
          {
            q: R`3. $C_2$ sabitini ve $T(r)$ profilini bul`,
            a: R`$C_2 = 50 + 5(-30) = -100^\circ\text{C}$. Profil: $T(r) = \frac{30}{r} - 100\ ^\circ\text{C}$.`
          },
          {
            q: R`4. Toplam ısı transfer hızı $\dot{Q}$ kaç W olur?`,
            a: R`$\dot{Q} = -4\pi k C_1 = -4\pi(10)(-30) = 1200\pi \approx 3770\text{ W}$.`
          }
        ],
        result: R`$$T(r) = \frac{30}{r} - 100\ ^\circ\text{C}, \qquad \dot{Q} \approx 3770\text{ W}$$`
      },
      quiz: [
        {
          q: R`Aşağıdakilerden hangisi küresel kabuktaki sıcaklık profilidir?`,
          opts: [
            R`$T(r) = C_1 \ln r + C_2$`,
            R`$T(r) = -\frac{C_1}{r} + C_2$`,
            R`$T(r) = C_1 r + C_2$`
          ],
          ans: 1,
          why: R`$A(r) = 4\pi r^2$ olduğu için $r^2 T' = C_1$ integrali $-\frac{C_1}{r} + C_2$ verir.`
        },
        {
          q: R`Küresel kabukta neden borudaki gibi uzunluk $L$ verilmez?`,
          opts: [
            R`Kürenin yüzey alanı $4\pi r^2$ zaten kapalıdır, eksenel uzunluğu yoktur`,
            R`L her zaman 1 m kabul edilir`,
            R`Isı akışı sadece konveksiyonla olur`
          ],
          ans: 0,
          why: R`Küre üç boyutta da kapalı olduğundan tüm yüzey alanı yalnızca yarıçap $r$'ye bağlıdır.`
        }
      ]
    }
  ];

  const dict = [
    {
      phrase: 'Sürekli rejim / kararlı hal (steady-state)',
      math: R`$\frac{\partial T}{\partial t} = 0$`,
      note: 'Sistemde sıcaklığın veya akışın zamanla değişimi biter; PDE, ODE’ye dönüşür.'
    },
    {
      phrase: 'Isı üretimi yok / iç kaynak yok',
      math: R`$\dot{g} = 0$`,
      note: 'Eleman içinde elektrik, kimyasal veya nükleer ısı doğumu yoktur.'
    },
    {
      phrase: 'Tek boyutlu (1B) iletim',
      math: R`$\frac{\partial T}{\partial y} = \frac{\partial T}{\partial z} = 0$`,
      note: R`Sıcaklık yalnızca tek bir koordinata ($x$ veya $r$) bağlıdır.`
    },
    {
      phrase: 'Sabit ısı iletim katsayısı',
      math: R`$k = \text{sabit}$`,
      note: R`Fourier yasasındaki $k$ çarpanı türev dışına çıkarılabilir.`
    },
    {
      phrase: 'Yalıtımlı (adyabatik) yüzey veya simetri ekseni',
      math: R`$\left.\frac{dT}{dx}\right|_{x_0} = 0$`,
      note: R`O sınırdan geçen ısı akısı $\dot{Q} = 0$ demektir; sıcaklık eğimi sıfırlanır.`
    },
    {
      phrase: 'Serbest sıvı yüzeyi (atmosfere açık)',
      math: R`$P = P_{\text{atm}} \implies dP = 0$`,
      note: R`Basıncın tam diferansiyeli sıfıra eşitlenir ve $\rho$ denklemde sadeleşir.`
    },
    {
      phrase: 'Katı cisim dönmesi (sabit açısal hız)',
      math: R`$a_r = -r\omega^2,\quad a_z = 0$`,
      note: 'Sıvı parçacıkları birbirine göre kaymaz; tek ivme merkezcil ivmedir.'
    },
    {
      phrase: 'Taşma başlangıcı / kap ağzına ulaşma',
      math: R`$z_s(R) = H$`,
      note: R`En dış yarıçap $r = R$ noktasında sıvı yüksekliği kap boyu $H$ değerine eşitlenir.`
    },
    {
      phrase: 'Kabın tabanının açılma başlangıcı',
      math: R`$z_s(0) = h_c = 0$`,
      note: R`Dönme merkezindeki ($r=0$) sıvı derinliği sıfıra iner.`
    },
    {
      phrase: 'Durgun başlangıçtan veya sıfır zaman verisinden mesafe',
      math: R`$a = \frac{dv}{dt} = v\frac{dv}{dx}$`,
      note: R`Zaman $t$ sorulmuyorsa zincir kuralıyla $x$ ve $v$ doğrudan bağlanır.`
    },
    {
      phrase: 'Çıkabileceği maksimum nokta (tepe)',
      math: R`$v(x_{\max}) = 0$`,
      note: 'Cisim anlık durduğunda hız sıfırlanır ve yukarı faz biter.'
    },
    {
      phrase: 'Geri kayabilme şartı (sürtünmeli eğik düzlem)',
      math: R`$\tan\theta > \mu$`,
      note: R`$\sin\theta > \mu\cos\theta$ sağlanmazsa cisim tepede durur, aşağı inmez.`
    },
    {
      phrase: 'Sürtünme yönü kuralı',
      math: R`$\vec{f}\;\uparrow\downarrow\;\vec{v}$`,
      note: R`Çıkışta aşağı ($-$), inişte yukarı ($+$) yönlüdür; her zaman harekete terstir.`
    },
    {
      phrase: 'Tarafsız eksen (eğilen kiriş)',
      math: R`$y = 0 \implies \sigma = 0$`,
      note: 'Çekme ile basma bölgelerini ayıran ve gerilmenin sıfır olduğu eksendir.'
    },
    {
      phrase: 'İnce yatay / dikey şerit seçimi',
      math: R`$I_x \to dA = w(y)\,dy,\quad I_y \to dA = h(x)\,dx$`,
      note: 'Şerit daima atalet momenti sorulan eksene paralel seçilir.'
    },
    {
      phrase: 'Devir sayısından açısal hıza geçiş',
      math: R`$\omega = \frac{2\pi n}{60}\;[\text{rad/s}]$`,
      note: R`$n$ dev/dk verildiğinde rad/s’ye çevirmeden formüle konulmaz.`
    },
    {
      phrase: 'Santimetre ve milimetre birimleri',
      math: R`$1\text{ cm} = 10^{-2}\text{ m},\quad 1\text{ cm}^4 = 10^{-8}\text{ m}^4$`,
      note: R`Isı ve akışkanda SI metre şarttır; atalet momentinde $\text{cm}^4$ sıkça istenir.`
    },
    {
      phrase: 'Sabit dönme hızı vs hızlanma (dP/dθ)',
      math: R`$\frac{\partial P}{\partial \theta} = 0$ (sabit $\omega$)`,
      note: R`Kap sabit $\omega$ ile dönerken basınç açıya bağlı değildir; 0’dan 250’ye ivmelenirken ise $\partial P/\partial\theta \neq 0$ olur.`
    },
    {
      phrase: 'Durgun yükseklik h₀ sınır tuzağı',
      math: R`$z_s(R) \neq h_0,\quad z_s(0) = h_c$`,
      note: R`$h_0$ dönmeden önceki durgun seviyedir; paraboloidin $r=R$ kenarı $h_0$’dan yüksektir, sınır şartı olarak $z_s(R)=h_0$ yazılmaz!`
    },
    {
      phrase: 'Küçük sehim / küçük eğim varsayımı (kiriş)',
      math: R`$\left(\frac{dy}{dx}\right)^2 \approx 0 \implies \frac{1}{R} \approx \frac{d^2y}{dx^2}$`,
      note: R`Rijit mühendislik malzemelerinde eğim çok küçük olduğundan tam eğrilik paydası $1$ alınır.`
    },
    {
      phrase: 'Ankastre (sabit) mesnet sınır şartları',
      math: R`$y(0) = 0, \quad \left.\frac{dy}{dx}\right|_{x=0} = 0$`,
      note: R`Duvara sabitlenen uçta hem çökme ($y$) hem dönme eğimi ($y'$) sıfırdır.`
    },
    {
      phrase: 'Sınır şartı değişken kuralı (hoca tuzağı)',
      math: R`$y(x_0), \; y'(x_0)$ — $P=0$ YAZILMAZ!`,
      note: R`Sınır şartı mutlaka bağımsız değişken ($x$) ile bağımlı değişken ($y, y'$) arasında yazılır; yük $P$ parametredir.`
    },
    {
      phrase: 'Ankastre konsol kiriş momenti ve maksimum sehim',
      math: R`$M(x) = -P(L-x), \quad y_{\max} = -\frac{PL^3}{3EI}$`,
      note: R`Moment duvarda max ($-PL$), uçta sıfır; çökme ise uçta ($x=L$) maksimumdur.`
    }
  ];

  const matrix = [
    {
      order: 1,
      model: 'M1 · Dönen Kap',
      slice: R`$(r,z)$ akışkan elemanı`,
      law: R`Euler $P_r=\rho r\omega^2,\; P_z=-\rho g$`,
      ode: R`$\frac{dz}{dr}=\frac{r\omega^2}{g}\;(dP=0)$`,
      bc: R`Hacim $= \pi R^2 h_0$, $z_s(R)=H$`,
      method: 'Ayrılabilir 1. mertebe + Hacim integrali'
    },
    {
      order: 1,
      model: 'M2 · Eğik Düzlem',
      slice: R`Blok serbest cisim diyagramı`,
      law: R`Newton $ma = \sum F$, $a=v\frac{dv}{dx}$`,
      ode: R`$v\frac{dv}{dx}=-g(\sin\theta\pm\mu\cos\theta)$`,
      bc: R`Çıkış $v(0)=v_0, v(x_{\max})=0$`,
      method: 'Zincir kuralı + Ayrılabilir ODE'
    },
    {
      order: 1,
      model: 'M3 · Atalet Momenti',
      slice: R`Eksene paralel şerit $dA$`,
      law: R`$\sigma=ky,\; dM=y\,dF=ky^2dA$`,
      ode: R`$I_x = \int_A y^2\,dA$`,
      bc: R`Sınırlar $y_{\min}\to y_{\max}$`,
      method: 'Belirli integral (+ Steiner teoremi)'
    },
    {
      order: 2,
      model: 'Ç1 · Kiriş Sehimi',
      slice: 'Verilir (türetim yok)',
      law: R`$\frac{d^2y}{dx^2}=\frac{M(x)}{EI}$, $M(x)=-P(L-x)$`,
      ode: R`$\frac{d^2y}{dx^2} = \frac{M(x)}{EI}$ (sınavda verilir)`,
      bc: R`Ankastre: $y(0)=0,\; y'(0)=0$`,
      method: R`$M(x)$ yaz + 2 kez integral → $y(L)$`
    },
    {
      order: 2,
      model: 'Ç2 · Düzlem Duvar',
      slice: 'Verilir (türetim yok)',
      law: R`Sürekli + $\dot{g}=0$ + Fourier $\dot{Q}=-kA T'$`,
      ode: R`$\frac{d^2T}{dx^2}=0$ (veya $-\frac{\dot{g}}{k}$)`,
      bc: R`$T(0)=T_1,\; T(L)=T_2$`,
      method: '2 kez doğrudan integral'
    },
    {
      order: 2,
      model: 'Ç3 · Silindirik Boru',
      slice: 'Verilir (türetim yok)',
      law: R`Sürekli + $\dot{g}=0$ + Fourier $\dot{Q}=-k(2\pi rL)T'$`,
      ode: R`$\frac{d}{dr}\!\left(r\frac{dT}{dr}\right)=0$`,
      bc: R`$T(r_1)=T_1,\; T(r_2)=T_2$`,
      method: R`Mertebe düşürme ($rT'=C_1 \to \ln r$)`
    },
    {
      order: 2,
      model: 'Ç5 · Küresel Kabuk',
      slice: 'Verilir (türetim yok)',
      law: R`Sürekli + $\dot{g}=0$ + Fourier $\dot{Q}=-k(4\pi r^2)T'$`,
      ode: R`$\frac{d}{dr}\!\left(r^2\frac{dT}{dr}\right)=0$`,
      bc: R`$T(r_1)=T_1,\; T(r_2)=T_2$`,
      method: R`Mertebe düşürme ($r^2T'=C_1 \to 1/r$)`
    }
  ];

  const flashcards = [
    {
      id: 'fc1',
      cat: 'Ç2 · Düzlem Duvar',
      q: R`Verilen 2. mertebe ısı denkleminde sürekli rejim ve $\dot{g}=0$ koyunca çıkan $T''=0$ nasıl çözülür?`,
      a: R`İki kez integral alınır: $T(x)=C_1 x+C_2$. $T(0)=T_1, T(L)=T_2$ ile $C_2=T_1$ ve $C_1=(T_2-T_1)/L$ bulunur.`
    },
    {
      id: 'fc2',
      cat: 'Ç2 · Düzlem Duvar',
      q: R`Fourier yasasındaki eksi işareti ($\dot{Q}=-kA\,dT/dx$) fiziksel olarak ne anlatır?`,
      a: R`Isının daima sıcaklığın azaldığı yöne ($dT/dx < 0$ yönüne), yani sıcaktan soğuğa aktığını garanti eder.`
    },
    {
      id: 'fc3',
      cat: 'Ç4 · Isı Üretimi',
      q: R`İç ısı üretimi $\dot{g} > 0$ olan sürekli düzlem duvarda sıcaklık profili ne şekildedir?`,
      a: R`$\frac{d^2T}{dx^2}=-\frac{\dot{g}}{k}$ olduğu için aşağı bakan parabol ($T(x)=-\frac{\dot{g}}{2k}x^2+C_1x+C_2$) olur.`
    },
    {
      id: 'fc4',
      cat: 'Ç4 · Isı Üretimi',
      q: R`İki yüzeyi de $T_s$ sıcaklığında olan ısı üretimli duvarda merkezdeki maksimum sıcaklık formülü nedir?`,
      a: R`$T_{\max} = T_s + \frac{\dot{g}L^2}{8k}$ (payda $8k$!).`
    },
    {
      id: 'fc5',
      cat: 'Ç3 · Silindirik Boru',
      q: R`Verilen $\frac{d}{dr}(rT')=0$ (2. mertebe silindir) denklemi mertebe düşürmeyle nasıl çözülür?`,
      a: R`1. integral $rT'=C_1 \implies T'=C_1/r$, 2. integral $T(r)=C_1\ln r+C_2$ (mutlaka doğal logaritma $\ln$, $\log_{10}$ değil!).`
    },
    {
      id: 'fc6',
      cat: 'Ç3 · Silindirik Boru',
      q: R`Silindirik boruda $T(r) = C_1\ln r + C_2$ bilindiğinde toplam ısı hızı $\dot{Q}$ kısaca nasıl yazılır?`,
      a: R`$\dot{Q} = -k(2\pi r L)\frac{C_1}{r} = -2\pi k L C_1$ ($r$ sadeleşir, $\dot{Q}$ sabit çıkar!).`
    },
    {
      id: 'fc7',
      cat: 'Ç5 · Küresel Kabuk',
      q: R`Verilen $\frac{d}{dr}(r^2 T')=0$ (2. mertebe küre) denkleminin genel çözümü ve işaret tuzağı nedir?`,
      a: R`$r^2 T'=C_1 \implies T'=C_1 r^{-2} \implies T(r)=-\frac{C_1}{r}+C_2$. $\int r^{-2}dr = -r^{-1}$ olduğundan baştaki eksi unutulmaz!`
    },
    {
      id: 'fc8',
      cat: 'M1 · Dönen Kap',
      q: R`Dönen kapta serbest yüzey denkleminde yoğunluk $\rho$ neden kaybolur?`,
      a: R`Serbest yüzeyde $dP = \rho r\omega^2 dr - \rho g dz = 0$ olduğu için $\rho$ her iki terimi de böler ve sadeleşir.`
    },
    {
      id: 'fc9',
      cat: 'M1 · Dönen Kap',
      q: R`Dönen kapta paraboloidin kenar yüksekliği ile merkez yüksekliği arasındaki toplam fark $\Delta z_{\max}$ nedir?`,
      a: R`$\Delta z_{\max} = z_s(R) - z_s(0) = \frac{\omega^2 R^2}{2g}$. (Başlangıç $h_0$'a göre yükselme ve çökme ise yarısıdır: $\frac{\omega^2 R^2}{4g}$.)`
    },
    {
      id: 'fc10',
      cat: 'M1 · Dönen Kap',
      q: R`Çap $D$ ve devir sayısı $n$ (dev/dk) verildiğinde ilk iki zorunlu dönüşüm nedir?`,
      a: R`$R = \frac{D}{2}$ (metreye çevir!) ve $\omega = \frac{2\pi n}{60}$ rad/s.`
    },
    {
      id: 'fc11',
      cat: 'V1 · Taban Açılması',
      q: R`Dönen kapta sıvı taşmadan önce tabanın açılıp açılmayacağını 2 saniyede nasıl anlarsın?`,
      a: R`$h_0$ ile $H/2$'yi kıyasla: $h_0 < H/2$ ise önce merkezde taban açılır, $h_0 > H/2$ ise önce kenardan taşar.`
    },
    {
      id: 'fc12',
      cat: 'V1 · Taban Açılması',
      q: R`Merkez tabana tam değdiğinde ($h_c = 0$) kritik açısal hız formülü nedir?`,
      a: R`$\omega_{\text{taban}} = \frac{2\sqrt{g h_0}}{R}$.`
    },
    {
      id: 'fc13',
      cat: 'M2 · Eğik Düzlem',
      q: R`Eğik düzlem sorusunda zaman $t$ yoksa $a = dv/dt$ nasıl dönüştürülür?`,
      a: R`Zincir kuralıyla $a = \frac{dv}{dx}\frac{dx}{dt} = v\frac{dv}{dx}$ yazılır.`
    },
    {
      id: 'fc14',
      cat: 'M2 · Eğik Düzlem',
      q: R`Sürtünmeli eğik düzlemde çıkış ivmesi ile iniş ivmesi neden farklıdır?`,
      a: R`Çıkışta sürtünme aşağı ($-g(\sin\theta+\mu\cos\theta)$), inişte ise yukarı ($+g(\sin\theta-\mu\cos\theta)$) yönlüdür.`
    },
    {
      id: 'fc15',
      cat: 'M2 · Eğik Düzlem',
      q: R`Yukarı fırlatılan bloğun tepeye çıkıp tekrar aşağı kayabilmesi için hangi şart gerekir?`,
      a: R`$\tan\theta > \mu$ (yani $mg\sin\theta > \mu mg\cos\theta$). Aksi halde blok tepede kalır.`
    },
    {
      id: 'fc16',
      cat: 'M2 · Eğik Düzlem',
      q: R`Sürtünme varken blok fırlatıldığı noktaya geri döndüğünde dönüş hızı $v_{\text{dönüş}}$ için ne kesinlikle doğrudur?`,
      a: R`Çıkışta ve inişte sürtünme enerji yediği için her zaman $v_{\text{dönüş}} < v_0$ olur.`
    },
    {
      id: 'fc17',
      cat: 'M3 · Atalet Momenti',
      q: R`Eğilen kiriş modelinde atalet momentinin içinde neden $y$ değil $y^2$ bulunur?`,
      a: R`Gerilme $\sigma = ky$ bir $y$ getirir; moment kolu $dM = y\,dF$ ikinci $y$'yi getirir: $y \cdot y = y^2$.`
    },
    {
      id: 'fc18',
      cat: 'M3 · Atalet Momenti',
      q: R`$I_x$ hesaplarken yatay şerit mi dikey şerit mi seçilir?`,
      a: R`$x$ eksenine paralel yatay şerit ($dA = w(y)\,dy$) seçilir, çünkü şerit üzerindeki her noktanın $x$'e uzaklığı $y$ eşittir.`
    },
    {
      id: 'fc19',
      cat: 'V2 · Kutu & Üçgen',
      q: R`Tabanı $b$, yüksekliği $h$ olan üçgenin tabana göre ve ağırlık merkezine göre $I$ değerleri nedir?`,
      a: R`$I_{\text{taban}} = \frac{bh^3}{12}$ ve Steiner ile $I_{\bar{x}} = \frac{bh^3}{36}$.`
    },
    {
      id: 'fc20',
      cat: 'V2 · Kutu & Üçgen',
      q: R`İçi boş kutu profilin $I_x$ hesabında en yaygın hata nedir?`,
      a: R`Önce boyutları çıkarıp $\frac{(B-b)(H-h)^3}{12}$ yazmak yanlıştır; doğrusu $\frac{BH^3 - bh^3}{12}$ şeklindedir.`
    },
    {
      id: 'fc21',
      cat: 'M1 · Hoca Tuzağı',
      q: R`Dönen kapta $r=R$'de $z=h_0$ sınır şartı neden yanlıştır?`,
      a: R`Çünkü $h_0$ kap durgunken ölçülen başlangıç yüksekliğidir; kap dönünce $r=R$ kenarındaki sıvı $h_0$'ın üstüne çıkar ($z_s(R) > h_0$). Doğru sınır şartı $r=0 \Rightarrow z=h_c$ ve hacim korunumudur.`
    },
    {
      id: 'fc22',
      cat: 'M1 · Dönen Kap',
      q: R`$\frac{\partial P}{\partial \theta}$ ne zaman sıfırdır, ne zaman sıfır OLMAZ?`,
      a: R`Kap sabit $\omega$ ile dönerken sıvı katı cisim gibi döndüğünden $\frac{\partial P}{\partial \theta} = 0$ olur; ancak kap $0$'dan $250\text{ dev/dk}$'ya ivmelenerek hızlanırken sıfır OLMAZ.`
    },
    {
      id: 'fc23',
      cat: 'M3 · Atalet Momenti',
      q: R`Alan atalet momenti türetiminde Hooke yasasındaki $\Delta L$ yerine neden $y$ yazılır?`,
      a: R`$\Delta L$ kalırsa integralde iki değişken ($\Delta L$ ve $y$) olur. Üçgen benzerliğiyle $\Delta L \propto y$ yazılarak gerilme $\sigma = k\cdot y$ şeklinde tek değişkene ($y$) indirilir.`
    },
    {
      id: 'fc24',
      cat: 'Sınav Formatı',
      q: R`Osman Hoca finalde modelleme konusunda hangi 2 soru tipini soracağını söyledi?`,
      a: R`1) 1. mertebe sıfırdan komple modelleme (hazır formül veya $dA=b\,dy$ olmadan türetim), 2) 2. mertebe verilen denklemi ($y''=M/(EI)$ gibi) $M(x)$, integral ve sınır şartlarıyla çözme veya sınır tuzağını yakalama.`
    },
    {
      id: 'fc25',
      cat: 'Ç1 · Kiriş Sehimi',
      q: R`Sınavda verilen $\frac{d^2y}{dx^2}=\frac{M(x)}{EI}$ denkleminde $E$ ve $I$ için sayı verilmemişse ne yapılır?`,
      a: R`Verilmeyen sayı uydurulmaz; $E$ ve $I$ sabit olarak denklem boyunca sembolik taşınır ve iki kez integral alınır.`
    },
    {
      id: 'fc26',
      cat: 'Ç1 · Kiriş Sehimi',
      q: R`2. mertebe $\frac{d^2y}{dx^2}=\frac{P}{EI}(-L+x)$ denkleminden $y(x)$'e geçerken kaç kez integral alınır ve kaç sınır şartı gerekir?`,
      a: R`İki kez integral alınır ($C_1, C_2$ gelir) ve bağımsız değişken $x$ cinsinden 2 sınır şartı gerekir (ankastre uçta $y(0)=0$ ve $y'(0)=0$).`
    },
    {
      id: 'fc27',
      cat: 'Ç1 · Hoca Tuzağı',
      q: R`Ankastre kiriş sorusunda "$P=0$ iken $y=0$" neden sınır şartı olarak KULLANILAMAZ?`,
      a: R`Fiziksel olarak doğru olsa da $P$ bağımsız değişken değil sabit parametredir. Sınır şartı yalnız $x$ ile $y, y'$ arasında yazılır: $y(0)=0$ ve $y'(0)=0$.`
    },
    {
      id: 'fc28',
      cat: 'Ç1 · Kiriş Sehimi',
      q: R`Uçtan $P$ yüklü, boyu $L$ olan ankastre konsol kirişte $M(x)$ ve maksimum çökme $y_{\max}$ formülleri nedir?`,
      a: R`$M(x)=-P(L-x)=-PL+Px$ ve $y_{\max}=y(L)=-\frac{PL^3}{3EI}$. (Moment $x=L$'de sıfır olsa da çökme orada maksimumdur!)`
    }
  ];

  window.DIF_MODELS = { recipe, solveRecipe, examFormat, models, variations, dict, matrix, flashcards };
})();

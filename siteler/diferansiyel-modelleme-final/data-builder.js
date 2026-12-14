(() => {
  const R = String.raw;

  const builders = [
    {
      id: 'sivi',
      order: 1,
      title: 'Dönen Silindirik Kapta Sıvı Yüzeyi',
      badge: 'M1 · 1. Mertebe',
      kind: 'core',
      prompt: R`Çapı $D$, yüksekliği $H$ olan silindirik kapta başlangıçta $h_0$ yüksekliğinde $\rho$ yoğunluklu sıvı vardır. Kap sabit $\omega$ açısal hızıyla dönerken sıvının tam taşmaya başladığı anı modelleyiniz.`,
      diagramSvg: `<svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
  <rect width="360" height="150" rx="10" fill="#0f172a"/>
  <line x1="150" y1="16" x2="150" y2="138" stroke="#64748b" stroke-dasharray="4 3" stroke-width="1.2"/>
  <polyline points="82,25 82,130 218,130 218,25" fill="none" stroke="#cbd5e1" stroke-width="2.2"/>
  <path d="M 82 32 Q 150 112 218 32 L 218 130 L 82 130 Z" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2"/>
  <line x1="82" y1="62" x2="218" y2="62" stroke="#f59e0b" stroke-dasharray="3 3" stroke-width="1.2"/>
  <text x="228" y="65" fill="#fbbf24" font-size="10">h₀ (başlangıç)</text>
  <text x="228" y="36" fill="#7dd3fc" font-size="10">z_s(R) = H (taşma)</text>
  <text x="228" y="88" fill="#cbd5e1" font-size="10">dP = 0 (izobar)</text>
  <text x="155" y="92" fill="#fda4af" font-size="10">h_c</text>
  <path d="M 136 20 A 18 6 0 1 1 164 20" fill="none" stroke="#34d399" stroke-width="1.5"/>
  <text x="170" y="23" fill="#34d399" font-size="11">ω</text>
</svg>`,
      stages: [
        {
          title: 'Adım 1 · Sıfırdan Basınç Gradyanları',
          question: R`Düşeyde ağırlık dengesi ($P\cdot A=mg$) ve radyalde merkezcil kuvvet ($P\cdot A=m\omega^2 r$) kullanılarak sabit $\omega$'da silindirik kapta $\partial P/\partial z$, $\partial P/\partial r$ ve $\partial P/\partial \theta$ ne olur?`,
          opts: [
            { label: R`$\frac{\partial P}{\partial z} = +\rho g,\quad \frac{\partial P}{\partial r} = -\rho\omega^2 r,\quad \frac{\partial P}{\partial \theta} = 0$`, ok: false, fb: R`İşaretler ters! Dışa doğru basınç artar, yukarı doğru ($+z$) ise azalır.` },
            { label: R`$\frac{\partial P}{\partial z} = -\rho g,\quad \frac{\partial P}{\partial r} = \rho\omega^2 r,\quad \frac{\partial P}{\partial \theta} = 0$ (sabit $\omega$)`, ok: true, fb: R`Doğru! $P\cdot A=\rho(Az)g \implies \partial P/\partial z=-\rho g$, $P\cdot A=\rho(Ar)\omega^2 r \implies \partial P/\partial r=\rho\omega^2 r$ ve sabit $\omega$ olduğu için $\partial P/\partial \theta=0$.` },
            { label: R`$\frac{\partial P}{\partial z} = -\rho g,\quad \frac{\partial P}{\partial r} = \rho\omega^2,\quad \frac{\partial P}{\partial \theta} = \rho\omega$`, ok: false, fb: R`Merkezcil kuvvette yarıçap $r$ çarpanı unutulmuş ve sabit $\omega$'da $\partial P/\partial \theta = 0$ olur.` }
          ]
        },
        {
          title: 'Adım 2 · Serbest Yüzey Şartı',
          question: R`Atmosfere açık serbest yüzeyde tam diferansiyel $dP = \rho r\omega^2\,dr - \rho g\,dz$ nasıl basitleşir?`,
          opts: [
            { label: R`$dP = \rho g h_0$ alınır`, ok: false, fb: R`Serbest yüzeyin her noktası aynı atmosfer basıncındadır, fark sıfırdır.` },
            { label: R`$dP = 0 \implies \frac{dz}{dr} = \frac{r\omega^2}{g}$ ($\rho$ sadeleşir)`, ok: true, fb: R`Tam isabet! Yoğunluk $\rho$ iki tarafı da böler ve yüzey profili $\rho$'dan bağımsız olur.` },
            { label: R`$dz/dr = -\frac{r\omega^2}{g}$ olur`, ok: false, fb: R`Eksi işareti koyarsak kenarlar yükselmek yerine çöker.` }
          ]
        },
        {
          title: 'Adım 3 · İntegral ve Hacim Korunumu',
          question: R`$z_s(r) = \frac{\omega^2}{2g}r^2 + h_c$ denklemindeki $h_c$ sabiti hangi fiziksel yasayla bulunur?`,
          opts: [
            { label: R`Sıvı kütlesi/hacmi korunumu: $\int_0^R 2\pi r z_s(r)\,dr = \pi R^2 h_0$`, ok: true, fb: R`Kesinlikle! Buradan $h_c = h_0 - \frac{\omega^2 R^2}{4g}$ elde edilir.` },
            { label: R`Bernoulli enerji denklemi: $P + \frac{1}{2}\rho v^2 = \text{sabit}$`, ok: false, fb: R`Burada kayma yok, katı cisim dönmesinde hacim korunumu kullanılır.` },
            { label: R`Merkezde daima $h_c = 0$ kabul edilir`, ok: false, fb: R`$h_c = 0$ yalnızca tabanın açıldığı özel hızda gerçekleşir.` }
          ]
        },
        {
          title: 'Adım 4 · Taşma Sınır Koşulu',
          question: R`Sıvının taşmaya başladığı kritik hız için hangi koşul yazılır?`,
          opts: [
            { label: R`$z_s(0) = H$`, ok: false, fb: R`Sıvı merkezde çöker, en dış kenar $r=R$'de yükselir.` },
            { label: R`$z_s(R) = H \implies h_0 + \frac{\omega^2 R^2}{4g} = H$`, ok: true, fb: R`Doğru! $R = D/2$ metreye çevrilir ve $\omega = \frac{2\sqrt{g(H-h_0)}}{R}$ bulunur.` },
            { label: R`$h_0 + \frac{\omega^2 R^2}{2g} = H$`, ok: false, fb: R`$\frac{\omega^2 R^2}{2g}$ tepe ile dip arasındaki toplam farktır; $h_0$'dan yükselme bunun yarısıdır.` }
          ]
        }
      ],
      finalOde: R`$$\frac{dz}{dr} = \frac{r\omega^2}{g} \implies z_s(r) = h_0 - \frac{\omega^2}{4g}(R^2 - 2r^2)$$`,
      finalBc: R`$$\text{Hacim} = \pi R^2 h_0, \qquad \text{Taşma: } z_s(R) = H$$`,
      methodTag: 'Ayrılabilir ODE + Hacim integrali'
    },

    {
      id: 'egik',
      order: 1,
      title: 'Eğik Düzlemde Sürtünmeli Cisim',
      badge: 'M2 · 1. Mertebe',
      kind: 'core',
      prompt: R`Eğim açısı $\theta$ olan düzlemin tabanından $v_0$ ilk hızıyla yukarı fırlatılan $m$ kütleli blok ile yüzey arasındaki sürtünme katsayısı $\mu$'dür ($\tan\theta > \mu$). Çıkış mesafesini $x_{\max}$ ve tabana dönüş hızını $v_{\text{dönüş}}$ modelleyiniz.`,
      diagramSvg: `<svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
  <rect width="360" height="150" rx="10" fill="#0f172a"/>
  <polygon points="40,130 290,130 290,32" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/>
  <g transform="translate(155,85) rotate(-21.4)">
    <rect x="-18" y="-22" width="36" height="22" rx="3" fill="#334155" stroke="#38bdf8" stroke-width="1.8"/>
    <line x1="22" y1="-11" x2="54" y2="-11" stroke="#34d399" stroke-width="2"/>
    <polygon points="56,-11 49,-15 49,-7" fill="#34d399"/>
    <text x="26" y="-17" fill="#34d399" font-size="10">v₀ (+x)</text>
    <line x1="-22" y1="-6" x2="-52" y2="-6" stroke="#f43f5e" stroke-width="2"/>
    <polygon points="-54,-6 -47,-10 -47,-2" fill="#f43f5e"/>
    <text x="-76" y="-12" fill="#fda4af" font-size="9">f + mg sinθ</text>
  </g>
  <text x="72" y="124" fill="#fbbf24" font-size="11">θ</text>
  <text x="235" y="118" fill="#94a3b8" font-size="10">μ</text>
</svg>`,
      stages: [
        {
          title: 'Adım 1 · Normal ve Sürtünme',
          question: R`Eğik düzlemde sürtünme kuvvetinin büyüklüğü $f$ nasıl ifade edilir?`,
          opts: [
            { label: R`$f = \mu mg\sin\theta$`, ok: false, fb: R`Normal kuvvet yüzeye dik bileşendir, $\cos\theta$ ile bulunur.` },
            { label: R`$f = \mu mg\cos\theta$`, ok: true, fb: R`Doğru! $N = mg\cos\theta$ olduğu için $f = \mu mg\cos\theta$.` },
            { label: R`$f = \mu mg$`, ok: false, fb: R`Bu yalnız yatay düzlemde geçerlidir.` }
          ]
        },
        {
          title: 'Adım 2 · İvme Dönüşümü',
          question: R`Soruda zaman $t$ verilmemiş, mesafe $x$ ve hız $v$ isteniyorsa $a = dv/dt$ yerine ne yazılır?`,
          opts: [
            { label: R`$a = x\frac{dv}{dx}$`, ok: false, fb: R`Zincir kuralında $dx/dt = v$ çarpanı gelir, $x$ değil.` },
            { label: R`$a = \frac{d^2x}{dt^2}$ olarak bırakılır`, ok: false, fb: R`Zaman $t$ bilmediğimiz için iki adımlı zaman eleme işlemi gerekir.` },
            { label: R`$a = \frac{dv}{dx}\frac{dx}{dt} = v\frac{dv}{dx}$`, ok: true, fb: R`Mükemmel! Zincir kuralı zamanı tamamen ortadan kaldırır.` }
          ]
        },
        {
          title: 'Adım 3 · Çıkış ve İniş ODE’leri',
          question: R`Çıkışta ($+x$ yukarı) ve inişte ($+s$ aşağı) hareket denklemleri nasıldır?`,
          opts: [
            { label: R`Çıkış: $v\frac{dv}{dx}=-g(\sin\theta+\mu\cos\theta)$, İniş: $v\frac{dv}{ds}=g(\sin\theta-\mu\cos\theta)$`, ok: true, fb: R`Tam isabet! Çıkışta sürtünme aşağı, inişte ise yukarı yönde etkir.` },
            { label: R`İki fazda da $v\frac{dv}{dx}=-g(\sin\theta+\mu\cos\theta)$`, ok: false, fb: R`İnişte hareket aşağı olduğu için sürtünme yön değiştirir!` },
            { label: R`Çıkış: $-g(\sin\theta-\mu\cos\theta)$, İniş: $g(\sin\theta+\mu\cos\theta)$`, ok: false, fb: R`Çıkışta sürtünme yerçekimine yardım etmez, ikisi de yavaşlatır.` }
          ]
        },
        {
          title: 'Adım 4 · Sınır Koşulları',
          question: R`$x_{\max}$ ve dönüş hızı $v_{\text{dönüş}}$ için doğru integral sınırları hangisidir?`,
          opts: [
            { label: R`Çıkış: $v(0)=0 \to v(x_{\max})=v_0$`, ok: false, fb: R`Başlangıçta hız $v_0$, tepede $0$'dır.` },
            { label: R`Çıkış: $(0, v_0) \to (x_{\max}, 0)$; İniş: $(0, 0) \to (x_{\max}, v_{\text{dönüş}})$`, ok: true, fb: R`Kesinlikle! Her iki faz da ayrılabilir integral ile doğrudan çözülür.` },
            { label: R`Dönüşte hız başlangıç hızına eşit alınır: $v_{\text{dönüş}} = v_0$`, ok: false, fb: R`Sürtünmeli sistemde enerji korunmaz; daima $v_{\text{dönüş}} < v_0$ olur.` }
          ]
        }
      ],
      finalOde: R`$$\text{Çıkış: } v\frac{dv}{dx}=-g(\sin\theta+\mu\cos\theta), \qquad \text{İniş: } v\frac{dv}{ds}=g(\sin\theta-\mu\cos\theta)$$`,
      finalBc: R`$$v(0)=v_0,\; v(x_{\max})=0 \quad \text{ve} \quad v_{\text{iniş}}(0)=0 \to v_{\text{dönüş}}(x_{\max})$$`,
      methodTag: 'Zincir kuralı + Ayrılabilir ODE'
    },

    {
      id: 'atalet',
      order: 1,
      title: 'Alan Atalet Momenti Modelleme',
      badge: 'M3 · Sıfırdan Türetim',
      kind: 'core',
      prompt: R`Eğilmeye maruz dikdörtgen kesitli ($b\times h$) bir kirişin ağırlık merkezinden geçen yatay $x$ eksenine göre alan atalet momentini ($I_x$) sıfırdan integral modeli kurarak türetiniz.`,
      diagramSvg: `<svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
  <rect width="360" height="150" rx="10" fill="#0f172a"/>
  <rect x="65" y="20" width="90" height="110" fill="#1e293b" stroke="#64748b" stroke-width="1.8"/>
  <line x1="45" y1="75" x2="175" y2="75" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="5 3"/>
  <text x="178" y="79" fill="#fbbf24" font-size="11">x (y=0)</text>
  <rect x="65" y="38" width="90" height="10" fill="rgba(56,189,248,0.35)" stroke="#38bdf8" stroke-width="1.2"/>
  <text x="160" y="46" fill="#7dd3fc" font-size="10">dA = b dy</text>
  <line x1="56" y1="75" x2="56" y2="43" stroke="#34d399" stroke-width="1.4"/>
  <text x="43" y="62" fill="#34d399" font-size="10">y</text>
  <text x="104" y="143" fill="#cbd5e1" font-size="10">b</text>
  <text x="230" y="45" fill="#cbd5e1" font-size="10">σ(y) = k·y</text>
  <text x="230" y="64" fill="#cbd5e1" font-size="10">dF = σ dA</text>
  <text x="230" y="83" fill="#7dd3fc" font-size="10">dM = y dF = k y² dA</text>
  <text x="230" y="106" fill="#34d399" font-size="11">Iₓ = ∫ y² dA</text>
</svg>`,
      stages: [
        {
          title: 'Adım 1 · Gerilme Dağılımı',
          question: R`Tarafsız eksenden ($y=0$) uzaklaştıkça eğilme normal gerilmesi $\sigma$ nasıl değişir?`,
          opts: [
            { label: R`Tüm kesitte sabittir: $\sigma = \text{sabit}$`, ok: false, fb: R`Tarafsız eksende gerilme sıfırdır, dış liflere doğru büyür.` },
            { label: R`Üçgen benzerliğiyle doğrusal değişir: $\sigma(y) = k\cdot y$`, ok: true, fb: R`Doğru! Eksen mesafesi $y$ ile orantılıdır.` },
            { label: R`Karesel değişir: $\sigma(y) = k\cdot y^2$`, ok: false, fb: R`Gerilme $y$ ile doğrusal artar; $y^2$ moment kolunun da eklenmesiyle oluşur.` }
          ]
        },
        {
          title: 'Adım 2 · Diferansiyel Şerit Seçimi',
          question: R`Yatay $x$ eksenine göre $I_x$ hesaplamak için $dA$ şeridi nasıl kesilir?`,
          opts: [
            { label: R`Yatay şerit ($x$ eksenine paralel): $dA = b\,dy$`, ok: true, fb: R`Tam isabet! Şerit genişliği $b$, kalınlığı $dy$ olduğu için $dA = b\,dy$ yazılır ve her noktanın $x$'e uzaklığı $y$ aynıdır.` },
            { label: R`Yatay şerit alanı mesafeyle çarpılır: $dA = b\cdot y$`, ok: false, fb: R`Derste hocanın uyardığı klasik hata! $y$ şeridin eksene uzaklığıdır, kalınlığı $dy$'dir: alan $dA = b\,dy$ olur.` },
            { label: R`Dikey şerit ($y$ eksenine paralel): $dA = h\,dx$`, ok: false, fb: R`Dikey şeritte $y$ değişir; dikey şerit $I_y$ hesabı içindir.` }
          ]
        },
        {
          title: 'Adım 3 · Moment Bağıntısı',
          question: R`Diferansiyel şerit kuvveti $dF = \sigma\,dA$ üzerinden moment katkısı $dM$ nasıl yazılır?`,
          opts: [
            { label: R`$dM = dF = ky\,dA$`, ok: false, fb: R`Moment için kuvvetin kol mesafesi $y$ ile çarpılması gerekir.` },
            { label: R`$dM = y\,dF = k y^2\,dA \implies I_x = \int_A y^2\,dA$`, ok: true, fb: R`Harika! İkinci $y$ çarpanı moment kolundan gelir ve $y^2$ doğar.` },
            { label: R`$dM = x\,dF = kxy\,dA$`, ok: false, fb: R`$x$ eksenine göre moment kolu dikey uzaklık olan $y$'dir.` }
          ]
        },
        {
          title: 'Adım 4 · İntegral Sınırları',
          question: R`Ağırlık merkezinden geçen $x$ ekseni için dikdörtgende integral sınırları nedir?`,
          opts: [
            { label: R`$y \in [0,\; h] \implies \frac{bh^3}{3}$`, ok: false, fb: R`$[0, h]$ taban ekseni içindir; merkez ekseni kesiti ikiye böler.` },
            { label: R`$x \in [-b/2,\; b/2] \implies \frac{hb^3}{12}$`, ok: false, fb: R`Bu $I_y$ için geçerli sınır ve sonuçtur.` },
            { label: R`$y \in [-h/2,\; h/2] \implies I_x = \int_{-h/2}^{h/2} y^2 b\,dy = \frac{bh^3}{12}$`, ok: true, fb: R`Doğru! Küp daima eksene dik olan boyutun ($h$) üzerindedir.` }
          ]
        }
      ],
      finalOde: R`$$dM = y\,dF = k y^2\,dA \implies I_x = \int_A y^2\,dA$$`,
      finalBc: R`$$y \in \left[-\frac{h}{2},\;\frac{h}{2}\right], \quad dA = b\,dy \implies I_x = \frac{bh^3}{12}$$`,
      methodTag: 'Belirli integral (y² dA)'
    },

    {
      id: 'var-taban',
      order: 1,
      title: 'Dönen Kapta Tabanın Açılması',
      badge: 'V1 · 1. Mertebe',
      kind: 'var',
      prompt: R`Yüksekliği $H = 90\text{ cm}$, yarıçapı $R = 10\text{ cm}$ olan kapta başlangıçta $h_0 = 30\text{ cm}$ sıvı vardır. Açısal hız $\omega$ artırıldığında önce taşma mı olur yoksa taban mı açılır? Kritik hızı modelleyiniz.`,
      diagramSvg: `<svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
  <rect width="360" height="150" rx="10" fill="#0f172a"/>
  <polyline points="85,18 85,130 215,130 215,18" fill="none" stroke="#cbd5e1" stroke-width="2.2"/>
  <path d="M 85 68 Q 150 130 215 68 L 215 130 L 85 130 Z" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2"/>
  <line x1="85" y1="99" x2="215" y2="99" stroke="#f59e0b" stroke-dasharray="3 3" stroke-width="1.2"/>
  <circle cx="150" cy="130" r="4" fill="#f43f5e"/>
  <text x="135" y="144" fill="#fda4af" font-size="10">h_c = 0!</text>
  <text x="225" y="71" fill="#7dd3fc" font-size="10">z_s(R) = 2h₀ &lt; H</text>
  <text x="225" y="102" fill="#fbbf24" font-size="10">h₀ &lt; H/2</text>
  <text x="225" y="122" fill="#34d399" font-size="10">Önce taban açılır</text>
</svg>`,
      stages: [
        {
          title: 'Adım 1 · Önce Ne Olur?',
          question: R`$h_0 = 30\text{ cm}$ ve $H = 90\text{ cm}$ verildiğine göre $\omega$ artınca hangi olay daha önce gerçekleşir?`,
          opts: [
            { label: R`Kenardaki boşluk $H-h_0=60\text{ cm}$, merkez derinliği $h_0=30\text{ cm}$ olduğundan önce taban açılır`, ok: true, fb: R`Doğru! $h_0 < H/2$ olduğu için merkez tabana kenar tepeye varmadan ulaşır.` },
            { label: R`Sıvı her zaman önce kenardan taşar`, ok: false, fb: R`Kenardaki yükselme ve merkezdeki çökme eşittir; az dolu kapta önce taban açılır.` },
            { label: R`Sıvı yoğunluğuna bakmadan karar verilemez`, ok: false, fb: R`$\rho$ serbest yüzey denkleminde sadeleşir, olayı etkilemez.` }
          ]
        },
        {
          title: 'Adım 2 · Merkez Yüksekliği Denklemi',
          question: R`Hacim korunumundan gelen merkez yüksekliği $h_c = z_s(0)$ ifadesi hangisidir?`,
          opts: [
            { label: R`$h_c = h_0 - \frac{\omega^2 R^2}{2g}$`, ok: false, fb: R`Payda $2g$ değil $4g$ olmalıdır.` },
            { label: R`$h_c = h_0 + \frac{\omega^2 R^2}{4g}$`, ok: false, fb: R`Merkezde sıvı yükselmez, çöker (eksi işareti gelir).` },
            { label: R`$h_c = h_0 - \frac{\omega^2 R^2}{4g}$`, ok: true, fb: R`Tam isabet! Bu formül taban açılana ($h_c \ge 0$) kadar geçerlidir.` }
          ]
        },
        {
          title: 'Adım 3 · Kritik Sınır Koşulu',
          question: R`Tabanın tam görünmeye başladığı kritik hız için hangi koşul kurulur?`,
          opts: [
            { label: R`$h_c = 0 \implies \omega_{\text{taban}} = \frac{2\sqrt{g h_0}}{R}$`, ok: true, fb: R`Kesinlikle! $\frac{\omega^2 R^2}{4g} = h_0 \implies \omega = \frac{2\sqrt{g h_0}}{R}$.` },
            { label: R`$z_s(R) = H \implies \omega = \frac{2\sqrt{g(H-h_0)}}{R}$`, ok: false, fb: R`Bu taşma hızıdır ve burada $34{,}31$ yerine $48{,}52\text{ rad/s}$ çıkıp yanlış aşamaya gider.` },
            { label: R`$h_c = h_0/2$`, ok: false, fb: R`Tabanın açılması için merkez yüksekliği sıfır olmalıdır.` }
          ]
        },
        {
          title: 'Adım 4 · Kritik An Sonrası Geçerlilik',
          question: R`$\omega > \omega_{\text{taban}}$ olursa $h_c = h_0 - \frac{\omega^2 R^2}{4g}$ formülü neden kullanılamaz?`,
          opts: [
            { label: R`Çünkü $\rho$ değişmeye başlar`, ok: false, fb: R`Sıvı sıkıştırılamaz, $\rho$ sabittir.` },
            { label: R`Çünkü tabanın altında negatif sıvı yüksekliği fiziksel değildir; hacim integrali $[r_0, R]$ aralığında kurulmalıdır`, ok: true, fb: R`Doğru! Merkezdeki kuru daire $[0, r_0]$ dışarıda bırakılarak hacim yeniden entegre edilir.` },
            { label: R`Kullanılmaya devam edilir, $h_c$ eksi alınır`, ok: false, fb: R`Eksi yükseklik fiziksel anlam taşımaz ve hacim korunumunu bozar.` }
          ]
        }
      ],
      finalOde: R`$$\frac{dz}{dr} = \frac{r\omega^2}{g}, \qquad h_c = h_0 - \frac{\omega^2 R^2}{4g}$$`,
      finalBc: R`$$h_0 < \frac{H}{2} \implies h_c = 0 \implies \omega_{\text{taban}} = \frac{2\sqrt{g h_0}}{R}$$`,
      methodTag: 'Ayrılabilir ODE + Kritik Sınır Analizi'
    },

    {
      id: 'var-kesit',
      order: 1,
      title: 'Kutu Profil & Üçgen Kesit Atalet Momenti',
      badge: 'V2 · Sıfırdan Türetim',
      kind: 'var',
      prompt: R`Taban genişliği $b$, yüksekliği $h$ olan bir üçgen kesitin taban eksenine göre ($I_{\text{taban}}$) ve ağırlık merkezi $x$ eksenine göre ($I_{\bar{x}}$) atalet momentini modelleyiniz; ayrıca eşmerkezli kutu profil kuralını belirleyiniz.`,
      diagramSvg: `<svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
  <rect width="360" height="150" rx="10" fill="#0f172a"/>
  <polygon points="45,125 165,125 105,25" fill="#1e293b" stroke="#64748b" stroke-width="1.8"/>
  <rect x="69" y="65" width="72" height="9" fill="rgba(56,189,248,0.35)" stroke="#38bdf8" stroke-width="1.2"/>
  <line x1="35" y1="92" x2="175" y2="92" stroke="#f59e0b" stroke-dasharray="4 3" stroke-width="1.4"/>
  <text x="148" y="62" fill="#7dd3fc" font-size="10">w(y)=b(1-y/h)</text>
  <text x="146" y="88" fill="#fbbf24" font-size="10">x̄ (ȳ = h/3)</text>
  <text x="98" y="140" fill="#cbd5e1" font-size="10">b</text>
  <rect x="228" y="25" width="84" height="100" fill="#1e293b" stroke="#34d399" stroke-width="1.8"/>
  <rect x="246" y="45" width="48" height="60" fill="#0f172a" stroke="#f43f5e" stroke-width="1.5" stroke-dasharray="3 2"/>
  <text x="228" y="141" fill="#34d399" font-size="10">Iₓ = (BH³ - bh³)/12</text>
</svg>`,
      stages: [
        {
          title: 'Adım 1 · Değişken Şerit Genişliği',
          question: R`Tabandan $y \in [0, h]$ yüksekliğindeki yatay üçgen şeridin genişliği $w(y)$ nedir?`,
          opts: [
            { label: R`$w(y) = b\left(1 - \frac{y}{h}\right)$`, ok: true, fb: R`Doğru! $y=0$'da $w=b$, $y=h$ tepede $w=0$ olur.` },
            { label: R`$w(y) = b\frac{y}{h}$`, ok: false, fb: R`Bu tepeden ölçülen $y$ için geçerlidir; tabandan ölçülen $y$'de $y=0$ iken genişlik $b$ olmalıdır.` },
            { label: R`$w(y) = b$ (sabit)`, ok: false, fb: R`Üçgende yükseldikçe şerit daralır.` }
          ]
        },
        {
          title: 'Adım 2 · Taban İntegrali',
          question: R`$I_{\text{taban}} = \int_0^h y^2 b\left(1-\frac{y}{h}\right)dy$ integralinin sonucu nedir?`,
          opts: [
            { label: R`$\frac{bh^3}{3}$`, ok: false, fb: R`Bu dikdörtgenin taban atalet momentidir.` },
            { label: R`$\frac{bh^3}{12}$`, ok: true, fb: R`Tam isabet! $b\left[\frac{h^3}{3} - \frac{h^3}{4}\right] = \frac{bh^3}{12}$.` },
            { label: R`$\frac{bh^3}{36}$`, ok: false, fb: R`$bh^3/36$ ağırlık merkezine göredir, tabana göre değil.` }
          ]
        },
        {
          title: 'Adım 3 · Paralel Eksen (Steiner) Teoremi',
          question: R`Üçgenin ağırlık merkezi tabandan $\bar{y}=h/3$ yüksekte ise $I_{\bar{x}}$ nasıl bulunur?`,
          opts: [
            { label: R`$I_{\bar{x}} = I_{\text{taban}} + A\bar{y}^2$`, ok: false, fb: R`En küçük atalet momenti ağırlık merkezindedir! Merkeze geçerken $A\bar{y}^2$ çıkarılır.` },
            { label: R`$I_{\bar{x}} = I_{\text{taban}} - A\bar{y}^2 = \frac{bh^3}{12} - \frac{bh}{2}\left(\frac{h}{3}\right)^2 = \frac{bh^3}{36}$`, ok: true, fb: R`Harika! Dikkat et: $1/12 - 1/18 = 1/36$.` },
            { label: R`$I_{\bar{x}} = \frac{bh^3}{24}$`, ok: false, fb: R`Payda $36$'dır.` }
          ]
        },
        {
          title: 'Adım 4 · Kutu Profil Süperpozisyonu',
          question: R`Dış $B\times H$, iç boşluk $b\times h$ olan eşmerkezli kutu profilin $I_x$ değeri nedir?`,
          opts: [
            { label: R`$\frac{(B-b)(H-h)^3}{12}$`, ok: false, fb: R`Boyutlar çıkarılıp küp alınmaz; momentler ayrı hesaplanıp çıkarılır.` },
            { label: R`$\frac{BH^3 + bh^3}{12}$`, ok: false, fb: R`İç kısım boşluk olduğu için çıkarılmalıdır.` },
            { label: R`$\frac{BH^3 - bh^3}{12}$`, ok: true, fb: R`Kesinlikle! İki dikdörtgenin ağırlık merkezi çakıştığından doğrudan çıkarılır.` }
          ]
        }
      ],
      finalOde: R`$$I_{\text{taban}} = \int_0^h y^2 b\left(1-\frac{y}{h}\right)dy = \frac{bh^3}{12}, \qquad I_{\text{kutu}} = \frac{BH^3 - bh^3}{12}$$`,
      finalBc: R`$$\bar{y} = \frac{h}{3} \implies I_{\bar{x}} = \frac{bh^3}{12} - \frac{bh}{2}\left(\frac{h}{3}\right)^2 = \frac{bh^3}{36}$$`,
      methodTag: 'Değişken şerit integrali + Steiner'
    },

    {
      id: 'kiris',
      order: 2,
      title: 'Kiriş Sehimi',
      badge: 'Ç1 · 2. Mertebe',
      kind: 'core',
      prompt: R`Sınavda verilen $\frac{d^2y}{dx^2}=\frac{M(x)}{EI}$ denklemiyle ankastre konsol kirişin ($x=0$ sabit, $x=L$'de aşağı $P$ yükü) maksimum çökmesi $y_{\max}$'ı kur ve bul.`,
      diagramSvg: `<svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
  <rect width="360" height="150" rx="10" fill="#0f172a"/>
  <rect x="42" y="25" width="12" height="90" fill="#334155" stroke="#64748b" stroke-width="1.5"/>
  <line x1="42" y1="35" x2="32" y2="45" stroke="#64748b" stroke-width="1.3"/>
  <line x1="42" y1="55" x2="32" y2="65" stroke="#64748b" stroke-width="1.3"/>
  <line x1="42" y1="75" x2="32" y2="85" stroke="#64748b" stroke-width="1.3"/>
  <line x1="42" y1="95" x2="32" y2="105" stroke="#64748b" stroke-width="1.3"/>
  <line x1="54" y1="56" x2="295" y2="56" stroke="#94a3b8" stroke-width="3"/>
  <path d="M 54 56 Q 175 58 295 104" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="5 3"/>
  <line x1="295" y1="22" x2="295" y2="50" stroke="#f43f5e" stroke-width="2.5"/>
  <polygon points="295,54 290,45 300,45" fill="#f43f5e"/>
  <text x="303" y="38" fill="#fda4af" font-size="12" font-family="sans-serif">P</text>
  <line x1="295" y1="56" x2="295" y2="104" stroke="#34d399" stroke-width="1.4" stroke-dasharray="2 2"/>
  <text x="302" y="88" fill="#34d399" font-size="11">y_max</text>
  <text x="58" y="46" fill="#cbd5e1" font-size="10">x=0 (y=0, y'=0)</text>
  <text x="242" y="126" fill="#7dd3fc" font-size="10">x=L (M=0)</text>
  <text x="80" y="136" fill="#fbbf24" font-size="10">y'' = M(x)/(EI),  M(x) = -P(L-x)</text>
</svg>`,
      stages: [
        {
          title: 'Adım 1 · Moment',
          question: R`Boyu $L$ olan ankastre kirişin serbest ucuna ($x=L$) aşağı $P$ yükü etki ediyor. $x$ kesitindeki eğilme momenti $M(x)$ hangisidir?`,
          opts: [
            { label: R`$M(x) = -P(L - x) = -PL + Px$`, ok: true, fb: R`Doğru! $x$ kesitinin uçtaki $P$ kuvvetine kolu $(L-x)$'tir; duvarda ($x=0$) $M=-PL$, serbest uçta ($x=L$) $M=0$ olur.` },
            { label: R`$M(x) = -PL$ (kiriş boyunca sabit)`, ok: false, fb: R`Moment sabit değildir! $x$ değiştikçe kuvvet kolu $(L-x)$ değişir.` },
            { label: R`$M(x) = +Px$`, ok: false, fb: R`Bu ifadede $x=0$ duvarında moment sıfır, serbest uçta $PL$ çıkar — fiziksel olarak tam tersidir!` }
          ]
        },
        {
          title: 'Adım 2 · İntegral',
          question: R`$\frac{d^2y}{dx^2} = \frac{P}{EI}(-L + x)$ denkleminde $E, I$ için sayı verilmemiş. $y(x)$'e geçmek için doğru adım nedir?`,
          opts: [
            { label: R`$E, I, P$'yi sabit taşıyıp iki kez integral al: $y(x) = \frac{P}{EI}\!\left(-\frac{Lx^2}{2}+\frac{x^3}{6}\right) + C_1 x + C_2$`, ok: true, fb: R`Aynen! Verilmeyen $E, I$ uydurulmaz, sembolik taşınır ve iki integral $C_1 x + C_2$ sabitlerini getirir.` },
            { label: R`İki kez türev al: $y(x) = \frac{P}{EI}$`, ok: false, fb: R`Dersteki ilk tuzak! $y''$'den $y$'ye inmek için türev değil İNTEGRAL alınır.` },
            { label: R`Tek integral yeterlidir: $y(x) = \frac{P}{EI}\left(-Lx + \frac{x^2}{2}\right) + C_1$`, ok: false, fb: R`Tek integral sadece eğimi ($dy/dx$) verir; çökme $y(x)$ için ikinci integral şarttır.` }
          ]
        },
        {
          title: 'Adım 3 · Sınır Şartı',
          question: R`$C_1$ ve $C_2$'yi bulmak için ankastre mesnet ($x=0$) sınır şartları hangisidir?`,
          opts: [
            { label: R`$y(0) = 0$ ve $\left.\frac{dy}{dx}\right|_{x=0} = y'(0) = 0$`, ok: true, fb: R`Mükemmel! Ankastre duvarda ne çökme ($y=0$) ne de dönme ($y'=0$) vardır → $C_1=0, C_2=0$.` },
            { label: R`$P = 0$ iken $y = 0$ ve $P = 0$ iken $y' = 0$`, ok: false, fb: R`Hoca'nın derste uyardığı tuzak! $P$ sabit parametredir, bağımsız değişken değildir; sınır şartı yalnız $x$ ile yazılır.` },
            { label: R`$y(0) = 0$ ve $y(L) = 0$`, ok: false, fb: R`$x=L$ serbest uçtur; orada çökme sıfır değil tam tersine MAKSİMUMLUK noktasıdır!` }
          ]
        },
        {
          title: 'Adım 4 · Sonuç',
          question: R`$y(x) = \frac{P}{EI}\!\left(-\frac{Lx^2}{2}+\frac{x^3}{6}\right)$ bulunduktan sonra maksimum çökme $y_{\max}$ nerede ve kaçtır?`,
          opts: [
            { label: R`Serbest uçta ($x=L$): $y_{\max} = y(L) = -\frac{PL^3}{3EI}$`, ok: true, fb: R`Tam isabet! $-\frac{1}{2}+\frac{1}{6}=-\frac{2}{6}=-\frac{1}{3}$ verir; eksi işareti aşağı yönlü çökmeyi gösterir.` },
            { label: R`$x=L$'de $M(L)=0$ olduğu için $y_{\max}=0$ olur`, ok: false, fb: R`Moment ile çökme aynı şey değildir! Moment uçta sıfırdır ama biriken eğrilik yüzünden çökme uçta maksimumdur.` },
            { label: R`Serbest uçta ($x=L$): $y_{\max} = -\frac{PL^3}{2EI}$`, ok: false, fb: R`$\frac{x^3}{6}$ terimini unuttun: $-\frac{1}{2}+\frac{1}{6} = -\frac{1}{3}$ yapar, $-\frac{1}{2}$ değil.` }
          ]
        }
      ],
      finalOde: R`$$\frac{d^2y}{dx^2}=\frac{-PL+Px}{EI} \implies y(x)=\frac{P}{EI}\!\left(-\frac{Lx^2}{2}+\frac{x^3}{6}\right)+C_1 x+C_2$$`,
      finalBc: R`$$y(0)=0,\quad y'(0)=0 \implies C_1=C_2=0,\quad y_{\max}=y(L)=-\frac{PL^3}{3EI}$$`,
      methodTag: '2 kez integral + Ankastre sınır şartları'
    },

    {
      id: 'duvar',
      order: 2,
      title: 'Düzlem Duvar',
      badge: 'Ç2 · 2. Mertebe',
      kind: 'core',
      prompt: R`Sınavda verilen 2. mertebe ısı iletim denklemi $\frac{\partial^2 T}{\partial x^2}+\frac{\dot{g}}{k}=\frac{1}{\alpha}\frac{\partial T}{\partial t}$ için sürekli rejim, ısı üretimsiz ($\dot{g}=0$) ve $T(0)=T_1,\; T(L)=T_2$ sınır koşulları veriliyor. $T(x)$ profilini ve $\dot{Q}$'yu adım adım çözünüz.`,
      diagramSvg: `<svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
  <rect width="360" height="150" rx="10" fill="#0f172a"/>
  <rect x="85" y="22" width="190" height="96" fill="#1e293b" stroke="#475569" stroke-width="1.5"/>
  <rect x="165" y="22" width="26" height="96" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 3"/>
  <line x1="42" y1="70" x2="80" y2="70" stroke="#f43f5e" stroke-width="2.5"/>
  <polygon points="82,70 73,65 73,75" fill="#f43f5e"/>
  <text x="26" y="64" fill="#fda4af" font-size="11" font-family="sans-serif">Q̇_x</text>
  <line x1="278" y1="70" x2="318" y2="70" stroke="#38bdf8" stroke-width="2.5"/>
  <polygon points="320,70 311,65 311,75" fill="#38bdf8"/>
  <text x="288" y="64" fill="#7dd3fc" font-size="11" font-family="sans-serif">Q̇_x+Δx</text>
  <line x1="85" y1="132" x2="275" y2="132" stroke="#94a3b8" stroke-width="1.2"/>
  <text x="80" y="145" fill="#cbd5e1" font-size="11">x=0 (T₁)</text>
  <text x="255" y="145" fill="#cbd5e1" font-size="11">x=L (T₂)</text>
  <text x="167" y="16" fill="#38bdf8" font-size="11">Δx</text>
  <text x="122" y="112" fill="#94a3b8" font-size="10">Sabit Alan A, ġ=0</text>
</svg>`,
      stages: [
        {
          title: 'Adım 1 · Verilen ODE\'yi Sadeleştir',
          question: R`Verilen 2. mertebe denklemde sürekli rejim ($\partial/\partial t=0$) ve $\dot{g}=0$ konduğunda ne kalır?`,
          opts: [
            { label: R`$\frac{d^2T}{dx^2}=0$`, ok: true, fb: R`Kesinlikle! $\partial T/\partial t=0$ ve $\dot{g}=0$ olunca tek değişkenli $\frac{d^2T}{dx^2}=0$ kalır.` },
            { label: R`$\frac{d^2T}{dx^2}=-\frac{\dot{g}}{k}$`, ok: false, fb: R`Isı üretimi olmadığı ($\dot{g}=0$) için sağ taraf sıfırlanır.` },
            { label: R`$\frac{d}{dx}(xT')=0$`, ok: false, fb: R`Burada $x$ türevin içine girmez; $(rT')'=0$ silindirik boruya aittir.` }
          ]
        },
        {
          title: 'Adım 2 · İki Kez İntegral',
          question: R`$\frac{d^2T}{dx^2}=0$ denkleminin genel çözümü nedir?`,
          opts: [
            { label: R`$T(x)=C_1 x+C_2$`, ok: true, fb: R`Doğru! Birinci integral $T'=C_1$, ikinci integral doğrusal profil $T(x)=C_1 x+C_2$ verir.` },
            { label: R`$T(x)=C_1\ln x+C_2$`, ok: false, fb: R`Logaritmik profil silindirik boruya aittir, düzlem duvarda çıkmaz.` },
            { label: R`$T(x)=C_1 x^2+C_2$`, ok: false, fb: R`İki kez integralde $0$'dan $x^2$ değil doğrusal $C_1 x + C_2$ gelir.` }
          ]
        },
        {
          title: 'Adım 3 · Sınır Şartlarıyla C₁, C₂',
          question: R`$T(0)=T_1$ ve $T(L)=T_2$ uygulandığında sabitler ne çıkar?`,
          opts: [
            { label: R`$C_2=T_1,\quad C_1=\frac{T_2-T_1}{L}$`, ok: true, fb: R`Tam isabet! $T(0)=C_2=T_1$ ve $T(L)=C_1 L+T_1=T_2 \implies C_1=\frac{T_2-T_1}{L}$.` },
            { label: R`$C_2=T_2,\quad C_1=\frac{T_1-T_2}{L}$`, ok: false, fb: R`Sol yüzey $x=0$ olduğu için $C_2=T_1$ olur; işaret ve sıraya dikkat!` },
            { label: R`$C_2=0,\quad C_1=\frac{T_2}{L}$`, ok: false, fb: R`$T(0)=T_1$ sıfır değildir; $C_2=T_1$ sabitini atlayamazsın.` }
          ]
        },
        {
          title: 'Adım 4 · Fourier ile Isı Hızı Q̇',
          question: R`Verilen $\dot{Q}=-kA\frac{dT}{dx}$ bağıntısına $T'=C_1$ konduğunda sonuç nedir?`,
          opts: [
            { label: R`$\dot{Q}=-kA C_1 = kA\frac{T_1-T_2}{L}$`, ok: true, fb: R`Harika! $T'=C_1=\frac{T_2-T_1}{L}$ konduğunda eksi ile çarpılıp $\dot{Q}=kA\frac{T_1-T_2}{L}$ elde edilir.` },
            { label: R`$\dot{Q}=+kA C_1$`, ok: false, fb: R`Fourier yasasındaki eksi işareti unutulmuş; ısı yüksek sıcaklıktan düşük sıcaklığa akar.` },
            { label: R`$\dot{Q}=-k C_1$`, ok: false, fb: R`Kesit alanı $A$ ile çarpmayı unuttun (bu sadece $q''$ ısı akısıdır).` }
          ]
        }
      ],
      finalOde: R`$$\frac{d^2T}{dx^2} = 0 \implies T(x) = C_1 x + C_2$$`,
      finalBc: R`$$T(0) = T_1, \qquad T(L) = T_2$$`,
      methodTag: '2 kez doğrudan integral'
    },

    {
      id: 'boru',
      order: 2,
      title: 'Silindirik Boru',
      badge: 'Ç3 · 2. Mertebe',
      kind: 'core',
      prompt: R`Sınavda verilen 2. mertebe silindirik denklem $\frac{1}{r}\frac{\partial}{\partial r}\!\left(r\frac{\partial T}{\partial r}\right)+\frac{\dot{g}}{k}=\frac{1}{\alpha}\frac{\partial T}{\partial t}$ için sürekli rejim, $\dot{g}=0$ ve $r_1=6\text{ cm}, r_2=8\text{ cm}$ ($T(r_1)=T_1, T(r_2)=T_2$) veriliyor. $T(r)$ ve $\dot{Q}$'yu adım adım çözünüz.`,
      diagramSvg: `<svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
  <rect width="360" height="150" rx="10" fill="#0f172a"/>
  <circle cx="150" cy="75" r="56" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
  <circle cx="150" cy="75" r="40" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 3"/>
  <circle cx="150" cy="75" r="24" fill="#0f172a" stroke="#f43f5e" stroke-width="2"/>
  <line x1="150" y1="75" x2="174" y2="75" stroke="#fda4af" stroke-width="1.5"/>
  <text x="155" y="70" fill="#fda4af" font-size="10">r₁</text>
  <line x1="150" y1="75" x2="195" y2="108" stroke="#94a3b8" stroke-width="1.5"/>
  <text x="198" y="114" fill="#cbd5e1" font-size="10">r₂</text>
  <text x="232" y="55" fill="#7dd3fc" font-size="11">A(r) = 2πrL</text>
  <text x="232" y="75" fill="#cbd5e1" font-size="10">T(r₁) = T₁</text>
  <text x="232" y="92" fill="#cbd5e1" font-size="10">T(r₂) = T₂</text>
  <text x="232" y="112" fill="#f59e0b" font-size="10">Δr kabuğu</text>
</svg>`,
      stages: [
        {
          title: 'Adım 1 · Verilen ODE\'yi Sadeleştir',
          question: R`Sürekli ($\partial/\partial t=0$) ve $\dot{g}=0$ altında boru ODE'si neye iner?`,
          opts: [
            { label: R`$\frac{d}{dr}\!\left(r\frac{dT}{dr}\right)=0$`, ok: true, fb: R`Tam isabet! $\dot{g}=0$ ve $\partial T/\partial t=0$ konup $r$ ile çarpılınca $\frac{d}{dr}(rT')=0$ kalır.` },
            { label: R`$\frac{d^2T}{dr^2}=0$`, ok: false, fb: R`$r$ değişkeni türev operatörünün içinde kalmalıdır!` },
            { label: R`$\frac{d}{dr}(r^2 T')=0$`, ok: false, fb: R`$(r^2 T')'=0$ küresel kabuğun denklemidir, silindirin değil.` }
          ]
        },
        {
          title: 'Adım 2 · Mertebe Düşürme & İntegral',
          question: R`$r\frac{dT}{dr}=C_1$ ifadesinin integrali hangi genel çözümü verir?`,
          opts: [
            { label: R`$T(r)=C_1\ln r+C_2$`, ok: true, fb: R`Doğru! $\frac{dT}{dr}=\frac{C_1}{r}$ integrallenince doğal logaritma $C_1\ln r+C_2$ çıkar.` },
            { label: R`$T(r)=C_1 r+C_2$`, ok: false, fb: R`Doğrusal profil düzlem duvarda olur; burada $1/r$ integralleniyor.` },
            { label: R`$T(r)=-\frac{C_1}{r}+C_2$`, ok: false, fb: R`$-C_1/r$ profili $r^2 T'=C_1$ olan küresel kabukta çıkar.` }
          ]
        },
        {
          title: 'Adım 3 · Sınır Şartı & Birim',
          question: R`$r_1=6\text{ cm}, r_2=8\text{ cm}$ için doğru sınır şartları ve $C_1$ hangisidir?`,
          opts: [
            { label: R`$T(0{,}06)=T_1,\; T(0{,}08)=T_2 \implies C_1=\frac{T_2-T_1}{\ln(r_2/r_1)}$`, ok: true, fb: R`Kesinlikle! SI metre birimiyle sınır şartı kurulur ve $C_1 = \frac{T_2-T_1}{\ln(r_2/r_1)}$ bulunur.` },
            { label: R`$T(6)=T_1,\; T(8)=T_2$`, ok: false, fb: R`$C_1$ orandan dolayı aynı çıksa da $C_2$ ve $T(r)$ profili SI metre birimiyle tutarsız olur!` },
            { label: R`$C_1=\frac{T_2-T_1}{\log_{10}(r_2/r_1)}$`, ok: false, fb: R`$\int \frac{dr}{r}$ integralinden 10 tabanlı $\log_{10}$ değil doğal logaritma $\ln$ gelir.` }
          ]
        },
        {
          title: 'Adım 4 · Isı Kaybı Q̇',
          question: R`Verilen $\dot{Q}=-k(2\pi r L)\frac{dT}{dr}$ ifadesine $T'=C_1/r$ konduğunda $r$'ye ne olur?`,
          opts: [
            { label: R`$r$ sadeleşir: $\dot{Q}=-2\pi k L C_1$ (sabit)`, ok: true, fb: R`Harika! $\dot{Q}=-k(2\pi r L)(C_1/r)=-2\pi k L C_1$ ile yarıçaptan bağımsız sabit ısı hızı elde edilir.` },
            { label: R`$\dot{Q}=-2\pi k L r C_1$`, ok: false, fb: R`$T'=C_1/r$ içindeki $1/r$ ile alandaki $r$ birbirini sadeleştirir!` },
            { label: R`$\dot{Q}=-k\frac{T_1-T_2}{r_2-r_1}$`, ok: false, fb: R`Silindirde $(r_2-r_1)$ değil $\ln(r_2/r_1)$ ve $2\pi L$ çarpanı gelir.` }
          ]
        }
      ],
      finalOde: R`$$\frac{d}{dr}\left(r\frac{dT}{dr}\right) = 0 \implies T(r) = C_1\ln r + C_2$$`,
      finalBc: R`$$T(r_1) = T_1, \qquad T(r_2) = T_2 \quad (r_1, r_2\text{ metre cinsinden})$$`,
      methodTag: 'Mertebe düşürme (rT\' = C₁ → ln r)'
    },

    {
      id: 'var-isi-uretim',
      order: 2,
      title: 'Isı Üretimli Duvar',
      badge: 'Ç4 · 2. Mertebe',
      kind: 'var',
      prompt: R`Sınavda verilen 2. mertebe ısı iletim denklemi $\frac{\partial^2 T}{\partial x^2}+\frac{\dot{g}}{k}=\frac{1}{\alpha}\frac{\partial T}{\partial t}$ için düzlem duvar içinde düzgün $\dot{g} > 0$ hacimsel ısı üretimi vardır. Sürekli rejimde her iki yüzey $T(0)=T(L)=T_s$ veriliyor; $T(x)$ profilini ve maksimum sıcaklığı adım adım çözünüz.`,
      diagramSvg: `<svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
  <rect width="360" height="150" rx="10" fill="#0f172a"/>
  <rect x="90" y="20" width="180" height="105" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/>
  <path d="M 90 100 Q 180 22 270 100" fill="none" stroke="#f43f5e" stroke-width="2.5"/>
  <line x1="180" y1="20" x2="180" y2="125" stroke="#f59e0b" stroke-dasharray="4 3" stroke-width="1.3"/>
  <circle cx="180" cy="61" r="4" fill="#fbbf24"/>
  <text x="186" y="57" fill="#fbbf24" font-size="10">T_max (T'=0)</text>
  <text x="58" y="104" fill="#cbd5e1" font-size="10">T(0)=T_s</text>
  <text x="275" y="104" fill="#cbd5e1" font-size="10">T(L)=T_s</text>
  <text x="148" y="140" fill="#7dd3fc" font-size="10">ġ &gt; 0 (Parabol)</text>
</svg>`,
      stages: [
        {
          title: 'Adım 1 · Genel Denklemden Başla',
          question: R`1B genel ısı iletim denkleminde sürekli rejim ($\partial T/\partial t = 0$) uygulanınca ne kalır?`,
          opts: [
            { label: R`$\frac{d^2T}{dx^2} = 0$`, ok: false, fb: R`Bu kez $\dot{g} > 0$ verildiği için üretim terimi sıfırlanmaz!` },
            { label: R`$\frac{d^2T}{dx^2} + \frac{\dot{g}}{k} = 0 \implies \frac{d^2T}{dx^2} = -\frac{\dot{g}}{k}$`, ok: true, fb: R`Doğru! İkinci türev negatif sabit olduğu için sıcaklık aşağı bakan paraboldür.` },
            { label: R`$\frac{d^2T}{dx^2} = +\frac{\dot{g}}{k}$`, ok: false, fb: R`Isı üretimi terimi eşitliğin diğer tarafına eksi ile geçer.` }
          ]
        },
        {
          title: 'Adım 2 · İki Kez İntegral',
          question: R`$\frac{d^2T}{dx^2} = -\frac{\dot{g}}{k}$ denkleminin genel çözümü hangisidir?`,
          opts: [
            { label: R`$T(x) = -\frac{\dot{g}}{k}x^2 + C_1 x + C_2$`, ok: false, fb: R`$x$ integralinden $\frac{x^2}{2}$ gelir, paydada $2k$ olmalıdır.` },
            { label: R`$T(x) = C_1\ln x + C_2$`, ok: false, fb: R`Logaritma silindirik koordinatta gelir, düzlem duvarda değil.` },
            { label: R`$T(x) = -\frac{\dot{g}}{2k}x^2 + C_1 x + C_2$`, ok: true, fb: R`Tam isabet! Türev alındığında $-\frac{\dot{g}}{k}$ verdiğini hemen görebilirsin.` }
          ]
        },
        {
          title: 'Adım 3 · Simetrik Sınır Koşulları',
          question: R`$T(0) = T_s$ ve $T(L) = T_s$ yerleştirildiğinde $C_1$ ve $C_2$ ne çıkar?`,
          opts: [
            { label: R`$C_2 = T_s,\quad C_1 = \frac{\dot{g}L}{2k}$`, ok: true, fb: R`Harika! Böylece $T(x) = T_s + \frac{\dot{g}}{2k}x(L-x)$ elde edilir.` },
            { label: R`$C_2 = T_s,\quad C_1 = 0$`, ok: false, fb: R`$C_1 = 0$ olursa $T(L) = T_s - \frac{\dot{g}L^2}{2k} \ne T_s$ çıkar ($x=0$ simetri ekseni ise $C_1=0$ olur).` },
            { label: R`$C_2 = 0,\quad C_1 = \frac{\dot{g}L}{k}$`, ok: false, fb: R`Başlangıç yüzeyi sıcaklığı $T_s$ sıfır değil.` }
          ]
        },
        {
          title: 'Adım 4 · Maksimum Sıcaklık',
          question: R`Eğim $\frac{dT}{dx} = 0$ noktası neresidir ve $T_{\max}$ kaçtır?`,
          opts: [
            { label: R`$x = L/2$ noktasında $T_{\max} = T_s + \frac{\dot{g}L^2}{2k}$`, ok: false, fb: R`Payda $2k$ değil, $x=L/2$ yerine konduğunda $8k$ gelir!` },
            { label: R`$x = L/2$ noktasında $T_{\max} = T_s + \frac{\dot{g}L^2}{8k}$`, ok: true, fb: R`Kesinlikle! $-\frac{\dot{g}}{2k}\frac{L^2}{4} + \frac{\dot{g}L}{2k}\frac{L}{2} = +\frac{\dot{g}L^2}{8k}$.` },
            { label: R`$x = L$ noktasında $T_{\max} = T_s$`, ok: false, fb: R`Sınırlar en soğuk noktalardır; ısı içeride üretildiği için merkez daha sıcaktır.` }
          ]
        }
      ],
      finalOde: R`$$\frac{d^2T}{dx^2} = -\frac{\dot{g}}{k} \implies T(x) = -\frac{\dot{g}}{2k}x^2 + C_1 x + C_2$$`,
      finalBc: R`$$T(0)=T(L)=T_s \implies T_{\max} = T_s + \frac{\dot{g}L^2}{8k}$$`,
      methodTag: '2 kez doğrudan integral'
    },

    {
      id: 'var-kure',
      order: 2,
      title: 'Küresel Kabuk',
      badge: 'Ç5 · 2. Mertebe',
      kind: 'var',
      prompt: R`Sınavda verilen 2. mertebe küresel denklem $\frac{d}{dr}\!\left(r^2\frac{dT}{dr}\right)=0$ ve $T(r_1)=T_1,\; T(r_2)=T_2$ sınır koşullarıyla $T(r)$ profilini ve $\dot{Q}$'yu adım adım çözünüz.`,
      diagramSvg: `<svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">
  <rect width="360" height="150" rx="10" fill="#0f172a"/>
  <circle cx="135" cy="75" r="56" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
  <circle cx="135" cy="75" r="41" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="4 3"/>
  <circle cx="135" cy="75" r="24" fill="#0f172a" stroke="#f43f5e" stroke-width="2"/>
  <ellipse cx="135" cy="75" rx="56" ry="15" fill="none" stroke="#475569" stroke-dasharray="3 3" stroke-width="1.2"/>
  <text x="140" y="69" fill="#fda4af" font-size="10">r₁</text>
  <text x="172" y="114" fill="#cbd5e1" font-size="10">r₂</text>
  <text x="218" y="55" fill="#7dd3fc" font-size="11">A(r) = 4πr²</text>
  <text x="218" y="75" fill="#cbd5e1" font-size="10">d/dr (r² T') = 0</text>
  <text x="218" y="96" fill="#34d399" font-size="10">T(r) = -C₁/r + C₂</text>
</svg>`,
      stages: [
        {
          title: 'Adım 1 · 1. İntegral (Mertebe Düşür)',
          question: R`Verilen $\frac{d}{dr}\!\left(r^2\frac{dT}{dr}\right)=0$ bir kez integrallenince ne elde edilir?`,
          opts: [
            { label: R`$r^2\frac{dT}{dr}=C_1 \implies \frac{dT}{dr}=\frac{C_1}{r^2}$`, ok: true, fb: R`Tam isabet! Dıştaki $d/dr$ kalkınca içerisi sabit $C_1$'e eşitlenir.` },
            { label: R`$r\frac{dT}{dr}=C_1$`, ok: false, fb: R`Bu silindirik boru denkleminden gelir; kürede $r^2$ korunur.` },
            { label: R`$\frac{dT}{dr}=C_1$`, ok: false, fb: R`$r^2$ çarpanı türevin içinde olduğu için kaybolmaz.` }
          ]
        },
        {
          title: 'Adım 2 · 2. İntegral & İşaret',
          question: R`$\frac{dT}{dr}=C_1 r^{-2}$ integrallenince genel çözüm nedir?`,
          opts: [
            { label: R`$T(r)=-\frac{C_1}{r}+C_2$`, ok: true, fb: R`Doğru! $\int r^{-2}\,dr = -r^{-1}$ olduğu için eksi işareti gelir.` },
            { label: R`$T(r)=+\frac{C_1}{r}+C_2$`, ok: false, fb: R`İşareti unutma: $+\frac{C_1}{r}$'nin türevi $-C_1/r^2$ verir!` },
            { label: R`$T(r)=C_1\ln r+C_2$`, ok: false, fb: R`$\ln r$ yalnızca $r^{-1}$ integralinden (silindirden) gelir.` }
          ]
        },
        {
          title: 'Adım 3 · Sınır Şartlarıyla C₁',
          question: R`$T(r_1)=T_1$ ve $T(r_2)=T_2$ (metre cinsinden) uygulanınca $C_1$ nasıl bulunur?`,
          opts: [
            { label: R`$C_1=\frac{T_1-T_2}{\frac{1}{r_2}-\frac{1}{r_1}}$`, ok: true, fb: R`Harika! $T_1 - T_2 = C_1\!\left(\frac{1}{r_2}-\frac{1}{r_1}\right)$ yazıp $C_1$ çekilir.` },
            { label: R`$C_1=\frac{T_2-T_1}{r_2-r_1}$`, ok: false, fb: R`Bu düzlem duvar eğimidir; kürede $1/r$ farkı gelir.` },
            { label: R`$C_1=\frac{T_2-T_1}{\ln(r_2/r_1)}$`, ok: false, fb: R`Bu silindirik borudaki $C_1$ ifadesidir.` }
          ]
        },
        {
          title: 'Adım 4 · Isı Hızı Q̇',
          question: R`Verilen $\dot{Q}=-k(4\pi r^2)\frac{dT}{dr}$ içine $T'=C_1/r^2$ konduğunda sonuç nedir?`,
          opts: [
            { label: R`$r^2$ sadeleşir: $\dot{Q}=-4\pi k C_1 = 4\pi k\frac{T_1-T_2}{\frac{1}{r_1}-\frac{1}{r_2}}$`, ok: true, fb: R`Kesinlikle! $\dot{Q}=-k(4\pi r^2)(C_1/r^2)=-4\pi k C_1$ ile $r^2$ tamamen sadeleşir.` },
            { label: R`$\dot{Q}=-2\pi k L C_1$`, ok: false, fb: R`Bu silindir formülüdür; kürede $4\pi$ vardır ve uzunluk $L$ yoktur.` },
            { label: R`$\dot{Q}=-4\pi r_2^2 k C_1$`, ok: false, fb: R`$T'=C_1/r^2$ içindeki $r^2$ alandaki $r^2$'yi götürdüğü için $r_2^2$ kalmaz.` }
          ]
        }
      ],
      finalOde: R`$$\frac{d}{dr}\left(r^2\frac{dT}{dr}\right) = 0 \implies T(r) = -\frac{C_1}{r} + C_2$$`,
      finalBc: R`$$T(r_1) = T_1, \qquad T(r_2) = T_2$$`,
      methodTag: 'Mertebe düşürme (r²T\' = C₁ → 1/r)'
    }
  ];

  const rapidDrills = [
    {
      id: 'rd1',
      order: 1,
      tag: 'Eğik Düzlem · Tuzak',
      scenario: R`Eğim açısı $\theta = 25^\circ$ olan yüzeye $\mu = 0{,}55$ sürtünme katsayısıyla bir blok $v_0 = 10\text{ m/s}$ hızla yukarı fırlatılıyor.`,
      question: R`Blok en tepeye çıkıp durduktan sonraki iniş fazı nasıl modellenir?`,
      opts: [
        { text: R`$v\frac{dv}{ds} = g(\sin 25^\circ - 0{,}55\cos 25^\circ)$ ile aşağı hızlanır`, ok: false, fb: R`$\tan 25^\circ \approx 0{,}466 < \mu = 0{,}55$! Değer eksi çıkıyor, blok aşağı kayamaz.` },
        { text: R`$\tan 25^\circ < \mu$ olduğu için blok tepede sıkışıp kalır, iniş fazı yoktur ($v_{\text{dönüş}}=0$)`, ok: true, fb: R`Harika! Her zaman önce $\tan\theta > \mu$ kontrolü yapılır.` },
        { text: R`İniş ivmesi çıkış ivmesine eşit alınır`, ok: false, fb: R`Hem işaret ters hem de blok zaten hiç hareket etmez.` }
      ]
    },
    {
      id: 'rd2',
      order: 1,
      tag: 'Dönen Kap · Yoğunluk Tuzağı',
      scenario: R`İki özdeş silindirik kap ($D=24\text{ cm}, H=50\text{ cm}, h_0=35\text{ cm}$) ayrı ayrı su ($\rho=1000$) ve yağ ($\rho=800\text{ kg/m}^3$) ile doldurulup aynı $\omega$ ile döndürülüyor.`,
      question: R`Hangi kap daha düşük açısal hızda taşar?`,
      opts: [
        { text: R`Su dolu kap daha çabuk taşar`, ok: false, fb: R`Yoğunluk $dP=0$ denkleminde tamamen sadeleşir.` },
        { text: R`Yağ daha hafif olduğu için daha yüksek hızda taşar`, ok: false, fb: R`Merkezkaç ve yerçekimi kuvvetlerinin ikisi de $\rho$ ile orantılıdır, oranları değişmez.` },
        { text: R`İkisi de aynı $\omega$ hızında taşar; $\rho$ serbest yüzey denkleminden sadeleşir`, ok: true, fb: R`Tam isabet! Sınavda verilen $\rho$ çoğu zaman tuzaktır.` }
      ]
    },
    {
      id: 'rd3',
      order: 2,
      tag: 'Isı İletimi · Geometri Farkı',
      scenario: R`Sınavda verilen 2. mertebe sürekli, ısı üretimsiz bir ısı iletim ODE'sinin genel çözümü $T(r) = -\frac{C_1}{r} + C_2$ olarak bulunuyor.`,
      question: R`Bu çözüm hangi geometriye ve verilen 2. mertebe denkleme aittir?`,
      opts: [
        { text: R`Silindirik boru: $\frac{d}{dr}(rT') = 0$`, ok: false, fb: R`Silindirik boruda profil $C_1\ln r + C_2$ çıkar.` },
        { text: R`Küresel kabuk: $\frac{d}{dr}(r^2 T') = 0$`, ok: true, fb: R`Doğru! $r^2 T'=C_1$ integralinden $-\frac{C_1}{r}+C_2$ profili çıkar.` },
        { text: R`İç ısı üretimli düzlem duvar: $T'' = -\dot{g}/k$`, ok: false, fb: R`Isı üretimli duvar parabolik $x^2$ profili verir.` }
      ]
    },
    {
      id: 'rd4',
      order: 2,
      tag: 'Düzlem Duvar · Yalıtım Sınırı',
      scenario: R`Sınavda verilen 2. mertebe ısı iletim denklemi için kalınlığı $L$ olan düzlem duvarda düzgün $\dot{g} > 0$ ısı üretimi vardır. Sol yüzey $x=0$ mükemmel yalıtılmış, sağ yüzey $x=L$ ise $T_s$ sıcaklığındadır.`,
      question: R`Sadeleştirilmiş ODE ve doğru sınır koşulları çifti hangisidir?`,
      opts: [
        { text: R`$\frac{d^2T}{dx^2} = -\frac{\dot{g}}{k}$, $\quad T'(0)=0,\; T(L)=T_s$`, ok: true, fb: R`Mükemmel! Yalıtım demek ısı akısı sıfır yani $T'(0)=0$ demektir.` },
        { text: R`$\frac{d^2T}{dx^2} = 0$, $\quad T(0)=0,\; T(L)=T_s$`, ok: false, fb: R`Yalıtım $T=0$ değildir ve $\dot{g}>0$ unutulmuş.` },
        { text: R`$\frac{d^2T}{dx^2} = -\frac{\dot{g}}{k}$, $\quad T(0)=T_s,\; T(L)=T_s$`, ok: false, fb: R`Sol yüzeyin sıcaklığı verilmemiş, yalıtımlı olduğu söylenmiş.` }
      ]
    },
    {
      id: 'rd5',
      order: 1,
      tag: 'Atalet Momenti · Şerit Yönü',
      scenario: R`Genişliği $b$, yüksekliği $h$ olan bir dikdörtgenin dikey ağırlık merkezi eksenine ($y$ ekseni) göre $I_y$ atalet momenti isteniyor.`,
      question: R`İntegral kurulumu nasıl olmalıdır?`,
      opts: [
        { text: R`$I_y = \int_{-h/2}^{h/2} y^2 b\,dy = \frac{bh^3}{12}$`, ok: false, fb: R`Bu $I_x$ içindir! Eksene paralel şerit kesme kuralını unutma.` },
        { text: R`$I_y = \int_{-b/2}^{b/2} x^2 h\,dx = \frac{hb^3}{12}$`, ok: true, fb: R`Doğru! $y$ eksenine paralel dikey şerit $dA = h\,dx$ seçilir.` },
        { text: R`$I_y = \int_0^b x^2 h\,dx = \frac{hb^3}{3}$`, ok: false, fb: R`Ağırlık merkezi ekseni $[-b/2, b/2]$ sınırlarını gerektirir.` }
      ]
    },
    {
      id: 'rd6',
      order: 1,
      tag: 'Dönen Kap · Ön Analiz',
      scenario: R`Yüksekliği $H = 70\text{ cm}$ olan silindirik kapta $h_0 = 25\text{ cm}$ su vardır. Açısal hız sıfırdan itibaren yavaşça artırılıyor.`,
      question: R`Hız artarken kapta ilk önce hangi sınır olayı yaşanır?`,
      opts: [
        { text: R`Kenar yüksekliği $H$'ye daha yakın olduğu için önce taşar`, ok: false, fb: R`Boşluk $70-25=45\text{ cm}$, merkez derinliği ise $25\text{ cm}$!` },
        { text: R`$h_0 < H/2$ olduğu için sıvı taşmadan önce merkezde taban açılır`, ok: true, fb: R`Tam isabet! Merkez $25\text{ cm}$ çökünce tabana değer, kenar o sırada yalnız $50\text{ cm}$'ye çıkar.` },
        { text: R`İkisi aynı anda gerçekleşir`, ok: false, fb: R`Aynı anda olması için $h_0 = H/2 = 35\text{ cm}$ olmalıydı.` }
      ]
    },
    {
      id: 'rd7',
      order: 2,
      tag: 'Silindirik Boru · Birim Tuzağı',
      scenario: R`Verilen 2. mertebe boru denkleminin çözümünden elde edilen $T(r)=C_1\ln r+C_2$ profilinde bir öğrenci $r_1=5\text{ cm}$, $r_2=10\text{ cm}$, $T_1=120^\circ\text{C}$, $T_2=40^\circ\text{C}$ sınırlarını doğrudan $r=5$ ve $r=10$ olarak yazıyor.`,
      question: R`Bu hatanın $C_1$ ve $C_2$ üzerindeki etkisi nedir?`,
      opts: [
        { text: R`$C_1$ doğru kalır (çünkü $\ln(10/5)=\ln(0{,}10/0{,}05)$), fakat $C_2$ yanlış çıkar`, ok: true, fb: R`Kesinlikle! Oranda birim sadeleşir ama $C_2$ ve sonraki $T(r)$ yerine koymalar metre olmadan hatalı olur.` },
        { text: R`Hem $C_1$ hem $C_2$ tamamen doğru çıkar`, ok: false, fb: R`$\ln(5) \ne \ln(0{,}05)$ olduğu için $C_2$ kesinlikle değişir.` },
        { text: R`$\dot{Q}$ da yanlış çıkar`, ok: false, fb: R`$\dot{Q}=-2\pi k L C_1$ yalnız $C_1$'e bağlıdır.` }
      ]
    },
    {
      id: 'rd8',
      order: 1,
      tag: 'Eğik Düzlem · Zincir Kuralı',
      scenario: R`Sabit eğimli sürtünmeli düzlemde yukarı atılan cismin hızı yalnızca konuma bağlı olarak isteniyor ($v(x)$); süre sorulmuyor.`,
      question: R`Newton'un $m a = \sum F$ denkleminde sol taraf nasıl yazılmalıdır?`,
      opts: [
        { text: R`$m \frac{d^2x}{dt^2}$`, ok: false, fb: R`Bu zaman fonksiyonu $x(t)$ üretir, gereksiz işlem yükü çıkarır.` },
        { text: R`$m v \frac{dv}{dx}$`, ok: true, fb: R`Doğru! $\frac{dv}{dt} = \frac{dv}{dx}\frac{dx}{dt} = v\frac{dv}{dx}$ doğrudan $v$ ile $x$'i bağlar.` },
        { text: R`$m \frac{dv}{dx}$`, ok: false, fb: R`$v$ çarpanı olmadan boyut bile tutmaz ($\text{m/s}^2 \ne \text{s}^{-1}$).` }
      ]
    },
    {
      id: 'rd9',
      order: 1,
      tag: 'Dönen Kap · Hız Dönüşümü',
      scenario: R`Sıvı dolu silindirik kap $n = 240\text{ dev/dk}$ ile dönmektedir.`,
      question: R`Paraboloid formülüne koyulacak açısal hız $\omega$ ifadesi hangisidir?`,
      opts: [
        { text: R`$\omega = 240\text{ rad/s}$`, ok: false, fb: R`dev/dk doğrudan rad/s yerine kullanılamaz.` },
        { text: R`$\omega = \frac{2\pi \cdot 240}{60} = 8\pi\text{ rad/s}$`, ok: true, fb: R`Harika! $\omega = 2\pi n / 60 \approx 25{,}13\text{ rad/s}$.` },
        { text: R`$\omega = \frac{240}{2\pi}\text{ rad/s}$`, ok: false, fb: R`Çarpma ve bölme yer değiştirmiş.` }
      ]
    },
    {
      id: 'rd10',
      order: 1,
      tag: 'Kutu Profil · Süperpozisyon',
      scenario: R`Dış ölçüleri $B=12\text{ cm},\; H=20\text{ cm}$, duvar kalınlığı her kenarda $t=2\text{ cm}$ olan içi boş kutu profilin $I_x$ değeri isteniyor.`,
      question: R`İç boşluk ölçüleri ve doğru $I_x$ ifadesi nedir?`,
      opts: [
        { text: R`$b=10,\; h=18 \implies \frac{12\cdot 20^3 - 10\cdot 18^3}{12}$`, ok: false, fb: R`Duvar iki tarafta da olduğu için $2t = 4\text{ cm}$ çıkarılmalıdır!` },
        { text: R`$b=8,\; h=16 \implies \frac{12\cdot 20^3 - 8\cdot 16^3}{12}$`, ok: true, fb: R`Tam isabet! $b = B - 2t = 8\text{ cm}$, $h = H - 2t = 16\text{ cm}$.` },
        { text: R`$\frac{(12-8)(20-16)^3}{12}$`, ok: false, fb: R`Önce boyutlar çıkarılıp küp alınmaz.` }
      ]
    },
    {
      id: 'rd11',
      order: 2,
      tag: 'Isı İletimi · Çift Türev Yorumu',
      scenario: R`Sürekli rejimde 1B düzlem duvarda sıcaklık dağılımı $T(x) = -200x^2 + 60x + 25$ olarak veriliyor ($k = 12\text{ W/(m}\cdot^\circ\text{C)}$).`,
      question: R`Bu duvar hakkında hangi yorum kesinlikle doğrudur?`,
      opts: [
        { text: R`Duvar içinde $\dot{g} = 4800\text{ W/m}^3$ ısı üretimi vardır`, ok: true, fb: R`Doğru! $T''(x) = -400 = -\dot{g}/k \implies \dot{g} = 12 \times 400 = 4800\text{ W/m}^3$.` },
        { text: R`Isı üretimi yoktur ($\dot{g}=0$), yalnız $k$ değişkendir`, ok: false, fb: R`Slayt modelinde $k$ sabittir ve $x^2$ terimi doğrudan $\dot{g} > 0$ göstergesidir.` },
        { text: R`En yüksek sıcaklık $x=0$ sınırındadır`, ok: false, fb: R`$T'(x) = -400x + 60 = 0 \implies x = 0{,}15\text{ m}$'de tepe yapar.` }
      ]
    },
    {
      id: 'rd12',
      order: 1,
      tag: 'Dönen Kap · Basınç vs Yüzey',
      scenario: R`Dönen kapta $\omega$ iki katına ($2\omega$) çıkarılıyor (taşma olmadığını varsay).`,
      question: R`Merkez ile kenar arasındaki yükseklik farkı $\Delta z_{\max} = z_s(R) - z_s(0)$ nasıl değişir?`,
      opts: [
        { text: R`$2$ katına çıkar`, ok: false, fb: R`Formülde $\omega$'nın karesi vardır.` },
        { text: R`$4$ katına çıkar ($\Delta z_{\max} = \frac{\omega^2 R^2}{2g}$)`, ok: true, fb: R`Kesinlikle! Yükseklik farkı $\omega^2$ ile orantılıdır.` },
        { text: R`Yarıya düşer`, ok: false, fb: R`Hız arttıkça paraboloid daha da derinleşir.` }
      ]
    },
    {
      id: 'rd13',
      order: 1,
      tag: 'Dönen Kap · 10 Puanlık Hoca Tuzağı',
      scenario: R`Dönen kap denkleminden $z = \frac{\omega^2 r^2}{2g} + C_1$ elde edilmiştir. İki sınır şartı öneriliyor: (I) $r=R \Rightarrow z=h_0$ ve (II) $r=0 \Rightarrow z=h_c$.`,
      question: R`Bu iki sınır şartından hangisi doğrudur?`,
      opts: [
        { text: R`Yalnız (I) doğrudur`, ok: false, fb: R`10 puanlık hoca tuzağına düştün! $h_0$ durgun seviyedir; kap dönerken $r=R$ kenarı $h_0$'ın üstüne çıkar.` },
        { text: R`Yalnız (II) doğrudur`, ok: true, fb: R`Tam isabet! $r=0 \Rightarrow z=h_c$ doğrudur ve $C_1 = h_c$ verir; $h_c$ değeri hacim korunumundan bulunur.` },
        { text: R`(I) ve (II) birlikte doğrudur`, ok: false, fb: R`$h_0$ dönmeden önceki seviyedir, paraboloid eğrisinin $r=R$ noktası $h_0$'a eşit değildir.` }
      ]
    },
    {
      id: 'rd14',
      order: 1,
      tag: 'Dönen Kap · θ Türevi',
      scenario: R`Silindirik bir kap $0$'dan $250\text{ dev/dk}$'ya ivmelenerek hızlanmaktadır.`,
      question: R`Bu hızlanma süreci boyunca tam diferansiyeldeki $\frac{\partial P}{\partial \theta}$ terimi hakkında ne söylenir?`,
      opts: [
        { text: R`Sıfır OLMAZ; ancak sabit $250\text{ dev/dk}$'ya ulaşınca $\frac{\partial P}{\partial \theta} = 0$ olur`, ok: true, fb: R`Doğru! Hızlanma sırasında açısal ivme vardır; yalnız sabit $\omega$ ile dönmede basınç $\theta$'dan bağımsızdır.` },
        { text: R`Her zaman $\frac{\partial P}{\partial \theta} = 0$ alınır`, ok: false, fb: R`Yalnız sabit $\omega$ (katı cisim dönmesi) halinde sıfırdır; $0 \to 250$ hızlanırken sıfır olmaz.` },
        { text: R`Yalnız $\frac{\partial P}{\partial z} = 0$ olur`, ok: false, fb: R`Düşeyde yerçekimi hep vardır ($\partial P/\partial z = -\rho g$).` }
      ]
    },
    {
      id: 'rd15',
      order: 1,
      tag: 'Dönen Kap · Serbest Yüzey',
      scenario: R`Derste bir öğrenci soruyor: "Sıvının içinde $\rho g h$ basıncı yok mu, neden $dP=0$ aldık?"`,
      question: R`Doğru fiziksel açıklama hangisidir?`,
      opts: [
        { text: R`$dP=0$ yalnızca sıvının en üst serbest yüzeyi içindir — üstte sıvı yok, $h=0$, yalnız atmosfer basıncı vardır; $1$ adım aşağı inince $dP\neq 0$ olur!`, ok: true, fb: R`Mükemmel! Serbest yüzey boyunca her nokta aynı $P_{\text{atm}}$'ye açık olduğundan $dP=0$ yazılır.` },
        { text: R`Sıvı döndüğü için kabın tamamında $\rho g h$ basıncı sıfırlanır`, ok: false, fb: R`İçeride ve tabanda basınç vardır; $dP=0$ yalnız en üst yüzey eğrisi için geçerlidir.` },
        { text: R`Yoğunluk $\rho$ sıfır kabul edildiği için $dP=0$ olur`, ok: false, fb: R`$\rho$ sıfır değildir; $dP=0$ konulduktan sonra $\rho$ iki tarafı bölerek sadeleşir.` }
      ]
    },
    {
      id: 'rd16',
      order: 1,
      tag: 'Atalet Momenti · Hoca Vurgusu',
      scenario: R`Sınavda hazır formül verilmeden dikdörtgen kesitin $I_x = \int y^2\,dA$ türetimi isteniyor.`,
      question: R`Derste hocanın vurguladığı, öğrencilerin en sık yaptığı iki hata nedir?`,
      opts: [
        { text: R`Şeridi $dA = b\cdot y$ yazmak (doğrusu $b\,dy$) ve Hooke yasasında $\Delta L$'yi $y$'ye çevirmemek`, ok: true, fb: R`Kesinlikle! Kalınlık $dy$ olduğu için $dA=b\,dy$'dir ve integralin tek değişkenli olması için $\Delta L \propto y$ yazılmalıdır.` },
        { text: R`Sınırları $[-h/2, h/2]$ almak ve $b$'yi sabit tutmak`, ok: false, fb: R`Merkez ekseni için $[-h/2, h/2]$ sınırları ve $b$ genişliği tamamen doğrudur.` },
        { text: R`Kütle atalet momenti yerine $\int y^2\,dA$ kullanmak`, ok: false, fb: R`Kiriş eğilmesinde kullanılan zaten Alan Atalet Momenti $\int y^2\,dA$'dır.` }
      ]
    },
    {
      id: 'rd17',
      order: 2,
      tag: 'Kiriş · Sınır Şartı Tuzağı',
      scenario: R`Ankastre kiriş sehim probleminde $y(x) = \frac{P}{EI}\left(-\frac{Lx^2}{2}+\frac{x^3}{6}\right) + C_1 x + C_2$ elde ediliyor. Bir öğrenci sınır şartı olarak "$P = 0$ iken $y = 0$" öneriyor.`,
      question: R`Osman Hoca bu öneriye derste ne dedi?`,
      opts: [
        { text: R`Fiziksel olarak doğru ama ODE'nin sınır şartı DEĞİLDİR; sınır şartı bağımsız değişken $x$ ile yazılır ($y(0)=0, y'(0)=0$)`, ok: true, fb: R`Birebir hocanın sözü! $P$ bir parametredir; $C_1, C_2$'yi bulmak için $x$'e bağlı sınır şartları ($x=0$'da $y=0$ ve $y'=0$) şarttır.` },
        { text: R`Doğrudur, $P=0$ yazılınca $C_1$ ve $C_2$ doğrudan bulunur`, ok: false, fb: R`$P=0$ koyarsan $y=C_1 x+C_2$ kalır; $x$ belirsiz olduğu için tek başına $C_1, C_2$ belirlenmez ve ODE'nin sınır şartı tanımına aykırıdır.` },
        { text: R`Fiziksel olarak da yanlıştır, $P=0$ iken kiriş çöker`, ok: false, fb: R`Ağırlıksız modelde $P=0$ iken çökme olmaz; sorun fiziksel değil, $P$'nin bağımsız değişken olmamasıdır.` }
      ]
    },
    {
      id: 'rd18',
      order: 2,
      tag: 'Kiriş · Moment vs Çökme',
      scenario: R`Ankastre konsol kirişte $M(x) = -P(L-x)$ olduğu için serbest uçta $M(L) = 0$ çıkar.`,
      question: R`$x=L$ noktasında moment sıfır olmasına rağmen çökme $|y|$ neden tam bu noktada maksimumdur?`,
      opts: [
        { text: R`Moment başka, çökme başkadır: duvarda maksimum olan eğrilik ($y''=M/(EI)$) kiriş boyunca iki kez entegre edilerek serbest uçta en büyük yer değiştirmeyi biriktirir`, ok: true, fb: R`Mükemmel fiziksel sezgi! $x=0$'da eğrilik en büyük, $x=L$'de ise toplam eğim ve çökme en büyüktür.` },
        { text: R`$M(L)=0$ olduğu için $x=L$'de çökme de aslında sıfırdır`, ok: false, fb: R`Cetveli masaya bastırıp ucundan ittiğinde en çok oynayan yer serbest uçtur!` },
        { text: R`Çünkü $x=L$'de $EI$ sıfıra gider`, ok: false, fb: R`$E$ ve $I$ kiriş boyunca sabittir.` }
      ]
    },
    {
      id: 'rd19',
      order: 2,
      tag: 'Kiriş · İntegral vs Türev Tuzağı',
      scenario: R`Sınavda 2. mertebe kiriş denklemi $\frac{d^2y}{dx^2}=\frac{P}{EI}(-L+x)$ hazır veriliyor ve maksimum çökme $y_{\max}$ soruluyor.`,
      question: R`$y(x)$ fonksiyonuna ulaşmak için hangi matematiksel adım uygulanır ve kaç sınır şartı gerekir?`,
      opts: [
        { text: R`İki kez İNTEGRAL alınır ($C_1, C_2$ gelir) ve $x$ cinsinden 2 sınır şartı uygulanır`, ok: true, fb: R`Doğru! Hoca derste uyardı: $y''$'den $y$'ye giderken türev alan elenir; iki kez integral + 2 sınır şartı şarttır.` },
        { text: R`Bir kez türev alınıp sıfıra eşitlenir, sınır şartı gerekmez`, ok: false, fb: R`$y''$'nin türevini alırsan $y'''$'e gidersin, $y$'ye inemezsin!` },
        { text: R`Tek integral alınır ve $C_1$ sabitini bulmak için $P=0$ konur`, ok: false, fb: R`Tek integral sadece eğimi ($y'$) verir ve $P=0$ bir sınır şartı değildir!` }
      ]
    },
    {
      id: 'rd20',
      order: 2,
      tag: 'Sınav Formatı · 2. Mertebe',
      scenario: R`Final sınavında 2. mertebe bir mühendislik problemi ($\frac{d^2y}{dx^2}=\frac{M}{EI}$ gibi) soruldu ve soruda $E$ ile $I$ için sayısal değer verilmedi.`,
      question: R`Hocanın 14 Aralık dersindeki açıklamasına göre sınavda doğru strateji nedir?`,
      opts: [
        { text: R`Sıfırdan türetim istenmez (denklem verilir); $E, I$ sayısı yoksa uydurmadan sabit olarak taşıyıp $M(x)$, iki integral ve sınır şartlarıyla sembolik $y_{\max}$'ı bul`, ok: true, fb: R`Tam olarak hocanın istediği sınav davranışı: olmayan sayıyı uydurma, $E, I$'yı sabit taşı ve ODE'yi eksiksiz çöz!` },
        { text: R`Çelik için $E=200\text{ GPa}$ ve $I=bh^3/12$ değerlerini kendin uydurup sayısal sonuç çıkar`, ok: false, fb: R`Hoca açıkça uyardı: "Verilmemiş bir şeyi sınavda yaratmaya kalkarsan o senin sorunun; $E$ ve $I$'yı sabit olarak taşıyacaksın!"` },
        { text: R`$E$ ve $I$ verilmediği için soruyu 1. mertebeye indirip çöz`, ok: false, fb: R`2. mertebe denklemde iki kez integral alıp 2 sınır şartı koyman gerekir.` }
      ]
    }
  ];

  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const fmt = (n, d = 2) => Number(n.toFixed(d)).toString().replace('.', '{,}');

  const generators = [
    {
      id: 'gen-kiris',
      order: 2,
      title: 'Ankastre Kirişte Maksimum Sehim',
      badge: 'Ç1 · 2. Mertebe Çözüm',
      make() {
        const P_kN = pick([4, 6, 8, 10, 12, 15]);
        const L = pick([2, 2.5, 3, 4]);
        const E_GPa = pick([70, 200, 210]);
        const I_cm4 = pick([2000, 4000, 5000, 8000]);

        const P_N = P_kN * 1000;
        const E_Pa = E_GPa * 1e9;
        const I_m4 = I_cm4 * 1e-8;
        const Mmax_kNm = P_kN * L;
        const ymax_m = (P_N * Math.pow(L, 3)) / (3 * E_Pa * I_m4);
        const ymax_mm = ymax_m * 1000;

        return {
          prompt: R`Sol ucu ($x=0$) duvara ankastre sabitlenmiş, boyu $L = ${fmt(L, 1)}\text{ m}$, elastisite modülü $E = ${E_GPa}\text{ GPa}$ ve kesit atalet momenti $I = ${I_cm4}\text{ cm}^4$ olan konsol kirişin serbest ucuna ($x=L$) aşağı doğru $P = ${P_kN}\text{ kN}$ tekil yük uygulanıyor. Verilen $\frac{d^2y}{dx^2}=\frac{M(x)}{EI}$ denkleminden duvardaki maksimum moment büyüklüğünü ($|M_{\max}|$) ve serbest uçtaki maksimum çökme büyüklüğünü ($|y_{\max}|$) hesaplayınız.`,
          fields: [
            {
              key: 'Mmax',
              label: 'Duvar momenti büyüklüğü |M_max|',
              unit: 'kN·m',
              ans: Number(Mmax_kNm.toFixed(2)),
              tol: 0.2,
              traps: [
                { check: v => Math.abs(v - (-Mmax_kNm)) < 0.2, msg: R`Büyüklük ($|M_{\max}|$) istendiği için pozitif yazmalısın; işaretli değeri $-${fmt(Mmax_kNm, 1)}\text{ kN}\cdot\text{m}$'dir.` },
                { check: v => Math.abs(v - P_kN * L * 1000) < 50, msg: R`Değeri $\text{N}\cdot\text{m}$ yazdın; $\text{kN}\cdot\text{m}$ için $1000$'e böl!` }
              ]
            },
            {
              key: 'ymax',
              label: 'Maksimum çökme büyüklüğü |y_max|',
              unit: 'mm',
              ans: Number(ymax_mm.toFixed(2)),
              tol: Math.max(0.25, ymax_mm * 0.03),
              traps: [
                { check: v => Math.abs(v - (-ymax_mm)) < Math.max(0.3, ymax_mm * 0.04), msg: R`Büyüklük ($|y_{\max}|$) istendiği için pozitif değer gir; aşağı yönlü işaretli değer $-${fmt(ymax_mm, 2)}\text{ mm}$'dir.` },
                { check: v => Math.abs(v - ymax_m) < Math.max(0.002, ymax_m * 0.05), msg: R`Sonucu metre (m) olarak yazdın; mm için $1000$ ile çarp!` },
                { check: v => Math.abs(v - ymax_mm * 3) < Math.max(0.6, ymax_mm * 0.1), msg: R`Paydadaki $3$ katsayısını unuttun! $y_{\max}=-\frac{PL^3}{3EI}$ olmalıdır.` },
                { check: v => Math.abs(v - (ymax_mm * 3) / 2) < Math.max(0.5, ymax_mm * 0.08), msg: R`$1/3$ yerine $1/2$ kullandın! İntegralde $-\frac{L^3}{2}+\frac{L^3}{6}=-\frac{L^3}{3}$ gelir.` },
                { check: v => Math.abs(v - ymax_mm / L) < Math.max(0.3, (ymax_mm / L) * 0.06), msg: R`$L^3$ yerine $L^2$ kullandın! Maksimum çökme boyun küpüyle ($L^3$) orantılıdır.` }
              ]
            }
          ],
          solutionSteps: [
            R`SI dönüşümü: $P = ${P_N}\text{ N}$, $E = ${E_GPa}\times 10^9\text{ Pa}$, $I = ${I_cm4}\times 10^{-8}\text{ m}^4 = ${fmt(I_m4 * 1e5, 2)}\times 10^{-5}\text{ m}^4$.`,
            R`Moment: $M(x) = -P(L-x) = -PL + Px \implies |M_{\max}| = |M(0)| = (${P_kN})(${fmt(L, 1)}) = ${fmt(Mmax_kNm, 2)}\text{ kN}\cdot\text{m}$.`,
            R`İki kez integral + ankastre şartlar ($y(0)=0, y'(0)=0 \Rightarrow C_1=C_2=0$): $y(x) = \frac{P}{EI}\!\left(-\frac{Lx^2}{2}+\frac{x^3}{6}\right)$.`,
            R`Serbest uç ($x=L$): $|y_{\max}| = \frac{PL^3}{3EI} = \frac{(${P_N})(${fmt(L, 1)})^3}{3(${E_GPa}\times 10^9)(${I_cm4}\times 10^{-8})} = ${fmt(ymax_m, 5)}\text{ m} = ${fmt(ymax_mm, 2)}\text{ mm}$.`
          ],
          summaryMath: R`$$|M_{\max}| = ${fmt(Mmax_kNm, 2)}\text{ kN}\cdot\text{m}, \qquad |y_{\max}| = \frac{PL^3}{3EI} = ${fmt(ymax_mm, 2)}\text{ mm}$$`
        };
      }
    },

    {
      id: 'gen-duvar',
      order: 2,
      title: 'Düzlem Duvar (Klasik & Isı Üretimli)',
      badge: 'Ç2 / Ç4 · 2. Mertebe Çözüm',
      make() {
        const hasGen = Math.random() < 0.5;
        if (!hasGen) {
          const L = pick([0.15, 0.20, 0.25, 0.30, 0.40]);
          const k = pick([0.8, 1.2, 1.5, 2.0, 2.4]);
          const A = pick([8, 10, 12, 15, 20]);
          const T2 = pick([15, 20, 25, 30]);
          const T1 = T2 + pick([60, 80, 90, 100]);
          const Tmid = (T1 + T2) / 2;
          const Q_W = k * A * (T1 - T2) / L;
          const Q_kW = Q_W / 1000;
          const qFlux_kW = k * (T1 - T2) / L / 1000;
          const C1 = -(T1 - T2) / L;

          return {
            prompt: R`Verilen 2. mertebe ısı iletim denkleminden ($\frac{\partial^2 T}{\partial x^2}+\frac{\dot{g}}{k}=\frac{1}{\alpha}\frac{\partial T}{\partial t}$): kalınlığı $L = ${fmt(L)}$ m, yüzey alanı $A = ${A}\text{ m}^2$ ve sabit ısı iletim katsayısı $k = ${fmt(k, 1)}\text{ W/(m}\cdot^\circ\text{C)}$ olan düzlem duvarda ısı üretimi yoktur ($\dot{g}=0$). Sürekli rejimde $T(0) = ${T1}^\circ\text{C}$ ve $T(${fmt(L)}) = ${T2}^\circ\text{C}$ veriliyor. Duvar orta noktası sıcaklığını ($T(L/2)$) ve toplam ısı geçiş hızını ($\dot{Q}$) bulunuz.`,
            fields: [
              {
                key: 'Tmid',
                label: 'Orta nokta sıcaklığı T(L/2)',
                unit: '°C',
                ans: Number(Tmid.toFixed(2)),
                tol: 0.5,
                traps: [
                  { check: v => Math.abs(v - (T1 - T2) / 2) < 1.0, msg: R`Yalnız sıcaklık farkının yarısını aldın; doğrusal profilde $T(L/2) = (T_1+T_2)/2$ olur.` }
                ]
              },
              {
                key: 'Q',
                label: 'Isı transfer hızı Q̇',
                unit: 'kW',
                ans: Number(Q_kW.toFixed(3)),
                tol: 0.08,
                traps: [
                  { check: v => Math.abs(v - Q_W) < 20, msg: 'Sonucu Watt (W) olarak yazdın; 1000’e bölerek kW cinsine çevir!' },
                  { check: v => Math.abs(v - qFlux_kW) < 0.05, msg: R`Yüzey alanı $A$ ile çarpmayı unuttun (sen ısı akısı $q''$ hesapladın).` }
                ]
              }
            ],
            solutionSteps: [
              R`Sürekli ve $\dot{g}=0$ olduğu için $\frac{d^2T}{dx^2}=0 \implies T(x)=C_1 x + C_2$.`,
              R`Sınır koşullarından $C_2 = ${T1}$ ve $C_1 = \frac{${T2}-${T1}}{${fmt(L)}} = ${fmt(C1, 1)}\ ^\circ\text{C/m}$.`,
              R`Orta nokta: $T(${fmt(L / 2, 3)}) = ${fmt(C1, 1)}(${fmt(L / 2, 3)}) + ${T1} = ${fmt(Tmid, 1)}^\circ\text{C}$.`,
              R`Fourier: $\dot{Q} = -kA C_1 = -(${fmt(k, 1)})(${A})(${fmt(C1, 1)}) = ${fmt(Q_W, 0)}\text{ W} = ${fmt(Q_kW, 2)}\text{ kW}$.`
            ],
            summaryMath: R`$$T(x) = ${fmt(C1, 1)}x + ${T1}, \qquad T(L/2) = ${fmt(Tmid, 1)}^\circ\text{C}, \qquad \dot{Q} = ${fmt(Q_kW, 2)}\text{ kW}$$`
          };
        }

        const L = pick([0.08, 0.10, 0.12, 0.16]);
        const k = pick([10, 15, 20, 25]);
        const gMW = pick([0.8, 1.0, 1.2, 1.5, 2.0]);
        const gdot = gMW * 1e6;
        const Ts = pick([30, 40, 50, 60]);
        const Tmax = Ts + (gdot * L * L) / (8 * k);
        const qsurf_kW = (gdot * L / 2) / 1000;
        const coef = gdot / (2 * k);
        const C1 = (gdot * L) / (2 * k);

        return {
          prompt: R`Verilen 2. mertebe ısı iletim denkleminden ($\frac{\partial^2 T}{\partial x^2}+\frac{\dot{g}}{k}=\frac{1}{\alpha}\frac{\partial T}{\partial t}$): kalınlığı $L = ${fmt(L)}$ m ve iletim katsayısı $k = ${k}\text{ W/(m}\cdot^\circ\text{C)}$ olan düzlem duvarda $\dot{g} = ${fmt(gMW, 1)}\text{ MW/m}^3$ düzgün hacimsel ısı üretimi vardır. Sürekli rejimde iki yüzey de $T(0)=T(L)=${Ts}^\circ\text{C}$ tutulmaktadır. Merkezdeki maksimum sıcaklığı ($T_{\max}$) ve bir yüzeyden çıkan ısı akısını ($q''$) bulunuz.`,
          fields: [
            {
              key: 'Tmax',
              label: 'Maksimum sıcaklık T_max',
              unit: '°C',
              ans: Number(Tmax.toFixed(2)),
              tol: 0.6,
              traps: [
                { check: v => Math.abs(v - (Ts + (gdot * L * L) / (2 * k))) < 3, msg: R`Paydada $8k$ yerine $2k$ kullandın! $x=L/2$ konduğunda $T_{\max} = T_s + \frac{\dot{g}L^2}{8k}$ olur.` },
                { check: v => Math.abs(v - (Ts + (gdot * L * L) / (4 * k))) < 3, msg: R`Paydada $8k$ yerine $4k$ yazdın; $x=L/2$ karesinden $4$ ve integralden $2$ gelip $8k$ yapar.` },
                { check: v => Math.abs(v - (gdot * L * L) / (8 * k)) < 1.5, msg: R`Yüzey sıcaklığı $T_s$ değerini eklemeyi unuttun!` },
                { check: v => Math.abs(v - (Ts + (gMW * L * L) / (8 * k))) < 0.5, msg: R`$\dot{g}$ birimini $\text{MW/m}^3$’ten $\text{W/m}^3$’e ($\times 10^6$) çevirmedin!` }
              ]
            },
            {
              key: 'qsurf',
              label: 'Tek yüzey ısı akısı q\'\'',
              unit: 'kW/m²',
              ans: Number(qsurf_kW.toFixed(2)),
              tol: 0.5,
              traps: [
                { check: v => Math.abs(v - (gdot * L) / 1000) < 2, msg: R`Üretilen ısının yarısı sola, yarısı sağa gider; tek yüzey için $L/2$ alınmalıdır.` },
                { check: v => Math.abs(v - gdot * (L / 2)) < 500, msg: R`Sonucu $\text{W/m}^2$ bıraktın; $1000$’e bölüp $\text{kW/m}^2$ yaz.` }
              ]
            }
          ],
          solutionSteps: [
            R`Birim dönüşümü: $\dot{g} = ${fmt(gMW, 1)} \times 10^6\text{ W/m}^3$. ODE: $\frac{d^2T}{dx^2} = -\frac{\dot{g}}{k}$.`,
            R`Genel çözüm: $T(x) = -${fmt(coef, 0)}x^2 + C_1 x + ${Ts}$. $T(${fmt(L)})=${Ts}$ ile $C_1 = \frac{\dot{g}L}{2k} = ${fmt(C1, 0)}\ ^\circ\text{C/m}$.`,
            R`Tepe noktası $x = L/2$: $T_{\max} = ${Ts} + \frac{\dot{g}L^2}{8k} = ${fmt(Tmax, 1)}^\circ\text{C}$.`,
            R`Simetriden tek yüzey akısı: $q'' = \dot{g}\frac{L}{2} = ${fmt(qsurf_kW, 1)}\text{ kW/m}^2$.`
          ],
          summaryMath: R`$$T_{\max} = ${Ts} + \frac{\dot{g}L^2}{8k} = ${fmt(Tmax, 1)}^\circ\text{C}, \qquad q'' = ${fmt(qsurf_kW, 1)}\text{ kW/m}^2$$`
        };
      }
    },

    {
      id: 'gen-boru',
      order: 2,
      title: 'Silindirik Boruda Isı Kaybı',
      badge: 'Ç3 · 2. Mertebe Çözüm',
      make() {
        const L = pick([10, 15, 20, 25]);
        const r1cm = pick([4, 5, 6, 8]);
        const r2cm = r1cm + pick([2, 3, 4]);
        const r1 = r1cm / 100;
        const r2 = r2cm / 100;
        const k = pick([15, 20, 25, 35, 40]);
        const T2 = pick([40, 50, 60, 70]);
        const T1 = T2 + pick([80, 90, 100, 120]);
        const lnRatio = Math.log(r2 / r1);
        const C1 = (T2 - T1) / lnRatio;
        const C2 = T1 - C1 * Math.log(r1);
        const Q_W = -2 * Math.PI * k * L * C1;
        const Q_kW = Q_W / 1000;

        return {
          prompt: R`Verilen 2. mertebe ısı iletim denkleminden ($\frac{1}{r}\frac{\partial}{\partial r}\!\left(r\frac{\partial T}{\partial r}\right)+\frac{\dot{g}}{k}=\frac{1}{\alpha}\frac{\partial T}{\partial t}$): uzunluğu $L = ${L}\text{ m}$, iç yarıçapı $r_1 = ${r1cm}\text{ cm}$, dış yarıçapı $r_2 = ${r2cm}\text{ cm}$ ve iletim katsayısı $k = ${k}\text{ W/(m}\cdot^\circ\text{C)}$ olan buhar borusunda iç yüzey $T_1 = ${T1}^\circ\text{C}$, dış yüzey $T_2 = ${T2}^\circ\text{C}$ sıcaklığındadır. Sürekli, ısı üretimsiz durumda $T(r)=C_1\ln r + C_2$ profilindeki $C_1$ sabitini ve toplam ısı kaybını ($\dot{Q}$) bulunuz.`,
          fields: [
            {
              key: 'C1',
              label: 'C₁ katsayısı',
              unit: '°C',
              ans: Number(C1.toFixed(2)),
              tol: 1.0,
              traps: [
                { check: v => Math.abs(v - (T1 - T2) / lnRatio) < 1.5, msg: R`İşaret hatası! $C_1 = \frac{T_2 - T_1}{\ln(r_2/r_1)}$ olmalıdır ($T_2 < T_1$ olduğu için $C_1$ negatiftir).` },
                { check: v => Math.abs(v - (T2 - T1) / Math.log10(r2 / r1)) < 5, msg: R`Doğal logaritma $\ln$ yerine 10 tabanlı $\log_{10}$ kullandın!` }
              ]
            },
            {
              key: 'Q',
              label: 'Toplam ısı kaybı Q̇',
              unit: 'kW',
              ans: Number(Q_kW.toFixed(2)),
              tol: 2.0,
              traps: [
                { check: v => Math.abs(v - Q_W) < 1500, msg: R`Değeri Watt (W) olarak yazdın; $1000$’e bölüp kW yazmalısın!` },
                { check: v => Math.abs(v - (2 * Math.PI * k * L * (T1 - T2) / (r2 - r1)) / 1000) < 15, msg: R`Silindirde $r_2 - r_1$ yerine $\ln(r_2/r_1)$ gelir; düzlem duvar gibi çözdün!` },
                { check: v => Math.abs(v - Q_kW / L) < 0.5, msg: R`Boru uzunluğu $L = ${L}\text{ m}$ ile çarpmayı unuttun!` }
              ]
            }
          ],
          solutionSteps: [
            R`Metre dönüşümü: $r_1 = ${fmt(r1, 2)}\text{ m}$, $r_2 = ${fmt(r2, 2)}\text{ m}$.`,
            R`ODE: $\frac{d}{dr}(rT')=0 \implies T(r) = C_1\ln r + C_2$.`,
            R`$C_1 = \frac{T_2 - T_1}{\ln(r_2/r_1)} = \frac{${T2} - ${T1}}{\ln(${r2cm}/${r1cm})} = ${fmt(C1, 2)}\ ^\circ\text{C}$ (ve $C_2 = ${fmt(C2, 2)}$).`,
            R`Fourier: $\dot{Q} = -2\pi k L C_1 = -2\pi(${k})(${L})(${fmt(C1, 2)}) \approx ${fmt(Q_kW, 2)}\text{ kW}$.`
          ],
          summaryMath: R`$$C_1 = ${fmt(C1, 2)}\ ^\circ\text{C}, \qquad \dot{Q} = ${fmt(Q_kW, 2)}\text{ kW}$$`
        };
      }
    },

    {
      id: 'gen-sivi',
      order: 1,
      title: 'Dönen Kapta Taşma Hızı',
      badge: 'M1 · 1. Mertebe Kur & Çöz',
      make() {
        const g = 9.81;
        const Dcm = pick([20, 24, 30, 40]);
        const R_m = Dcm / 200;
        const Hcm = pick([60, 70, 80]);
        const diffCm = pick([10, 12, 15, 18]);
        const h0cm = Hcm - diffCm; // always > Hcm/2 so overflow happens first
        const H = Hcm / 100;
        const h0 = h0cm / 100;
        const rho = pick([800, 850, 900, 1000]);

        const omega = (2 * Math.sqrt(g * (H - h0))) / R_m;
        const n_rpm = (60 * omega) / (2 * Math.PI);

        return {
          prompt: R`Çapı $D = ${Dcm}\text{ cm}$, yüksekliği $H = ${Hcm}\text{ cm}$ olan silindirik kapta $h_0 = ${h0cm}\text{ cm}$ yüksekliğinde $\rho = ${rho}\text{ kg/m}^3$ yoğunluklu sıvı vardır ($g = 9{,}81\text{ m/s}^2$). Kabın sıvıyı taşırmaya başladığı kritik açısal hızı ($\omega$) ve devir sayısını ($n$) hesaplayınız.`,
          fields: [
            {
              key: 'omega',
              label: 'Kritik açısal hız ω',
              unit: 'rad/s',
              ans: Number(omega.toFixed(2)),
              tol: 0.3,
              traps: [
                { check: v => Math.abs(v - (2 * Math.sqrt(g * (H - h0))) / (Dcm / 100)) < 0.3, msg: R`Çapı ($D$) yarıçap ($R$) sandın! $R = D/2 = ${fmt(R_m, 2)}\text{ m}$ olmalı.` },
                { check: v => Math.abs(v - Math.sqrt(2 * g * (H - h0)) / R_m) < 0.3, msg: R`Formülde $2g$ değil $4g$ vardır! Yükselme $h_0 + \frac{\omega^2 R^2}{4g} = H$ olur.` },
                { check: v => Math.abs(v - (2 * Math.sqrt(g * (H - h0))) / (Dcm / 2)) < 0.05, msg: R`Yarıçapı cm olarak bıraktın; metreye ($\div 100$) çevir!` }
              ]
            },
            {
              key: 'n',
              label: 'Devir sayısı n',
              unit: 'dev/dk',
              ans: Number(n_rpm.toFixed(2)),
              tol: 3.0,
              traps: [
                { check: v => Math.abs(v - omega / (2 * Math.PI)) < 0.2, msg: 'Saniyedeki devri (dev/s) buldun; 60 ile çarpıp dev/dk yapmalısın.' },
                { check: v => Math.abs(v - (omega * 2 * Math.PI) / 60) < 0.2, msg: R`Dönüşüm ters! $n = \frac{60\omega}{2\pi}$ olmalıdır.` }
              ]
            }
          ],
          solutionSteps: [
            R`Birimler: $R = D/2 = ${fmt(R_m, 2)}\text{ m}$, $H = ${fmt(H, 2)}\text{ m}$, $h_0 = ${fmt(h0, 2)}\text{ m}$. ($\rho=${rho}$ kullanılmaz!)`,
            R`Serbest yüzey ($dP=0$): $z_s(r) = h_0 - \frac{\omega^2}{4g}(R^2 - 2r^2)$.`,
            R`Taşma ($r=R$): $z_s(R) = h_0 + \frac{\omega^2 R^2}{4g} = H \implies \omega = \frac{2\sqrt{g(H-h_0)}}{R} = ${fmt(omega, 2)}\text{ rad/s}$.`,
            R`Devir sayısı: $n = \frac{60\omega}{2\pi} = ${fmt(n_rpm, 2)}\text{ dev/dk}$.`
          ],
          summaryMath: R`$$\omega = ${fmt(omega, 2)}\text{ rad/s}, \qquad n = ${fmt(n_rpm, 2)}\text{ dev/dk}$$`
        };
      }
    },

    {
      id: 'gen-egik',
      order: 1,
      title: 'Eğik Düzlem Çıkış & Dönüş',
      badge: 'M2 · 1. Mertebe Kur & Çöz',
      make() {
        const g = 9.81;
        const theta = pick([30, 35, 37, 40, 45]);
        const v0 = pick([10, 12, 14, 15, 16]);
        const mu = pick([0.15, 0.20, 0.25, 0.30]);
        const rad = (theta * Math.PI) / 180;
        const sinT = Math.sin(rad);
        const cosT = Math.cos(rad);

        const aUp = g * (sinT + mu * cosT);
        const xmax = (v0 * v0) / (2 * aUp);
        const aDown = g * (sinT - mu * cosT);
        const vret = Math.sqrt(2 * aDown * xmax);

        const xmaxNoFric = (v0 * v0) / (2 * g * sinT);
        const xmaxWrongSign = (v0 * v0) / (2 * g * (sinT - mu * cosT));
        const vretNoFric = Math.sqrt(2 * g * sinT * xmax);

        return {
          prompt: R`Eğim açısı $\theta = ${theta}^\circ$ ve kinetik sürtünme katsayısı $\mu = ${fmt(mu, 2)}$ olan eğik düzlemin tabanından $v_0 = ${v0}\text{ m/s}$ hızla yukarı fırlatılan bloğun çıkabileceği maksimum mesafeyi ($x_{\max}$) ve başlangıç noktasına dönüş hızını ($v_{\text{dönüş}}$) bulunuz ($g = 9{,}81\text{ m/s}^2$).`,
          fields: [
            {
              key: 'xmax',
              label: 'Maksimum çıkış mesafesi x_max',
              unit: 'm',
              ans: Number(xmax.toFixed(2)),
              tol: 0.15,
              traps: [
                { check: v => Math.abs(v - xmaxNoFric) < 0.25, msg: R`Sürtünmeyi ihmal ettin! Çıkışta $\mu\cos\theta$ terimini eklemelisin.` },
                { check: v => Math.abs(v - xmaxWrongSign) < 0.35, msg: R`Çıkışta sürtünme yönünü yanlış aldın! Hem yerçekimi hem sürtünme aşağı çeker ($+$).` },
                { check: v => Math.abs(v - 2 * xmax) < 0.25, msg: R`$\int v\,dv = v^2/2$ integralindeki $2$ bölenini unuttun!` }
              ]
            },
            {
              key: 'vret',
              label: 'Tabana dönüş hızı v_dönüş',
              unit: 'm/s',
              ans: Number(vret.toFixed(2)),
              tol: 0.15,
              traps: [
                { check: v => Math.abs(v - v0) < 0.2, msg: R`Dönüş hızı $v_0$ ile aynı kalamaz: ya sürtünmeyi ihmal ettin ya da inişte sürtünme yönünü ters çevirmeyi unuttun (inişte $\sin\theta - \mu\cos\theta$ olmalı)!` },
                { check: v => Math.abs(v - vretNoFric) < 0.2, msg: R`İniş fazında sürtünmeyi yok saydın; $\sin\theta - \mu\cos\theta$ kullanmalısın.` }
              ]
            }
          ],
          solutionSteps: [
            R`Çıkış ODE: $v\frac{dv}{dx} = -g(\sin ${theta}^\circ + ${fmt(mu, 2)}\cos ${theta}^\circ) = -${fmt(aUp, 3)}\text{ m/s}^2$.`,
            R`$x_{\max} = \frac{${v0}^2}{2(${fmt(aUp, 3)})} = ${fmt(xmax, 2)}\text{ m}$.`,
            R`Kontrol: $\tan ${theta}^\circ = ${fmt(Math.tan(rad), 3)} > ${fmt(mu, 2)}$ olduğundan geri kayar. İniş ivmesi $a_{\text{iniş}} = g(\sin ${theta}^\circ - ${fmt(mu, 2)}\cos ${theta}^\circ) = ${fmt(aDown, 3)}\text{ m/s}^2$.`,
            R`Dönüş hızı: $v_{\text{dönüş}} = \sqrt{2(${fmt(aDown, 3)})(${fmt(xmax, 2)})} = ${fmt(vret, 2)}\text{ m/s}$.`
          ],
          summaryMath: R`$$x_{\max} = ${fmt(xmax, 2)}\text{ m}, \qquad v_{\text{dönüş}} = ${fmt(vret, 2)}\text{ m/s}$$`
        };
      }
    },

    {
      id: 'gen-atalet',
      order: 1,
      title: 'Kesit Alan Atalet Momenti',
      badge: 'M3 / V2 · Sıfırdan Kur & Çöz',
      make() {
        const mode = pick([0, 1, 2]);
        if (mode === 0) {
          const b = pick([6, 8, 10, 12]);
          const h = pick([14, 16, 18, 20, 24]);
          const Ix = (b * Math.pow(h, 3)) / 12;
          return {
            prompt: R`Genişliği $b = ${b}\text{ cm}$, yüksekliği $h = ${h}\text{ cm}$ olan dolu dikdörtgen kesitin ağırlık merkezinden geçen yatay $x$ eksenine göre alan atalet momentini ($I_x$) hesaplayınız.`,
            fields: [
              {
                key: 'Ix',
                label: 'Merkez atalet momenti I_x',
                unit: 'cm⁴',
                ans: Number(Ix.toFixed(2)),
                tol: 2.0,
                traps: [
                  { check: v => Math.abs(v - (h * Math.pow(b, 3)) / 12) < 5, msg: R`$b$ ile $h$’nin yerini karıştırdın! Küp daima $x$ eksenine DİK olan yüksekliğin ($h^3$) üzerindedir.` },
                  { check: v => Math.abs(v - (b * Math.pow(h, 3)) / 3) < 10, msg: R`Merkez eksen ($1/12$) yerine taban ekseni ($1/3$) formülünü kullandın!` },
                  { check: v => Math.abs(v - (b * Math.pow(h, 3)) / 36) < 5, msg: R`Dikdörtgende katsayı $1/36$ değil $1/12$’dir ($1/36$ üçgen içindir).` }
                ]
              }
            ],
            solutionSteps: [
              R`Yatay şerit $dA = b\,dy$, sınırlar $y \in [-${h / 2},\; ${h / 2}]\text{ cm}$.`,
              R`$I_x = \int_{-${h / 2}}^{${h / 2}} y^2 (${b})\,dy = \frac{bh^3}{12} = \frac{${b} \times ${h}^3}{12} = ${fmt(Ix, 2)}\text{ cm}^4$.`
            ],
            summaryMath: R`$$I_x = \frac{${b}\cdot ${h}^3}{12} = ${fmt(Ix, 2)}\text{ cm}^4$$`
          };
        }

        if (mode === 1) {
          const B = pick([10, 12, 14]);
          const H = pick([16, 18, 20]);
          const t = pick([1.5, 2, 2.5]);
          const b = B - 2 * t;
          const h = H - 2 * t;
          const Ix = (B * Math.pow(H, 3) - b * Math.pow(h, 3)) / 12;
          return {
            prompt: R`Dış ölçüleri $B = ${B}\text{ cm}$, $H = ${H}\text{ cm}$ ve tüm kenarlarda et kalınlığı $t = ${fmt(t, 1)}\text{ cm}$ olan eşmerkezli içi boş kutu profilin ağırlık merkezi $x$ eksenine göre atalet momentini ($I_x$) hesaplayınız.`,
            fields: [
              {
                key: 'Ix',
                label: 'Kutu profil I_x',
                unit: 'cm⁴',
                ans: Number(Ix.toFixed(2)),
                tol: 3.0,
                traps: [
                  { check: v => Math.abs(v - (H * Math.pow(B, 3) - h * Math.pow(b, 3)) / 12) < 5, msg: R`$B$ ve $H$’nin yerini karıştırdın; küp yüksekliğin ($H^3, h^3$) üzerinde olmalıdır.` },
                  { check: v => Math.abs(v - (B * Math.pow(H, 3) + b * Math.pow(h, 3)) / 12) < 10, msg: 'İç kısım boşluk olduğu için toplamamalısın, çıkarmalısın!' },
                  { check: v => Math.abs(v - ((B - b) * Math.pow(H - h, 3)) / 12) < 5, msg: R`Önce kenarları çıkarıp sonra küp alamazsın! Doğrusu $\frac{BH^3 - bh^3}{12}$ şeklindedir.` }
                ]
              }
            ],
            solutionSteps: [
              R`İç boşluk ölçüleri: $b = ${B} - 2(${fmt(t, 1)}) = ${fmt(b, 1)}\text{ cm}$, $h = ${H} - 2(${fmt(t, 1)}) = ${fmt(h, 1)}\text{ cm}$.`,
              R`Süperpozisyon: $I_x = \frac{BH^3 - bh^3}{12} = \frac{${B}\cdot${H}^3 - ${fmt(b, 1)}\cdot${fmt(h, 1)}^3}{12} = ${fmt(Ix, 2)}\text{ cm}^4$.`
            ],
            summaryMath: R`$$I_x = \frac{${B}\cdot ${H}^3 - ${fmt(b, 1)}\cdot ${fmt(h, 1)}^3}{12} = ${fmt(Ix, 2)}\text{ cm}^4$$`
          };
        }

        const b = pick([6, 9, 12, 15]);
        const h = pick([8, 10, 14, 16]);
        const Itaban = (b * Math.pow(h, 3)) / 12;
        const Ixbar = (b * Math.pow(h, 3)) / 36;
        return {
          prompt: R`Taban genişliği $b = ${b}\text{ cm}$ ve yüksekliği $h = ${h}\text{ cm}$ olan üçgen kesitin taban eksenine göre ($I_{\text{taban}}$) ve ağırlık merkezi eksenine göre ($I_{\bar{x}}$) alan atalet momentlerini bulunuz.`,
          fields: [
            {
              key: 'Itaban',
              label: 'Taban atalet momenti I_taban',
              unit: 'cm⁴',
              ans: Number(Itaban.toFixed(2)),
              tol: 2.0,
              traps: [
                { check: v => Math.abs(v - Ixbar) < 2, msg: R`Bu ağırlık merkezi değeri ($bh^3/36$); taban ekseni için $bh^3/12$ gerekir.` }
              ]
            },
            {
              key: 'Ixbar',
              label: 'Merkez atalet momenti I_x̄',
              unit: 'cm⁴',
              ans: Number(Ixbar.toFixed(2)),
              tol: 2.0,
              traps: [
                { check: v => Math.abs(v - Itaban) < 2, msg: R`Ağırlık merkezinde $1/12$ değil $1/36$ katsayısı gelir!` },
                { check: v => Math.abs(v - (h * Math.pow(b, 3)) / 36) < 2, msg: R`$b$ ile $h$’yi karıştırdın; küp daima yükseklik $h$ üzerindedir.` }
              ]
            }
          ],
          solutionSteps: [
            R`Yatay şerit genişliği $w(y) = ${b}(1 - y/${h})$ ile $I_{\text{taban}} = \int_0^{${h}} y^2 ${b}(1-y/${h})\,dy = \frac{bh^3}{12} = ${fmt(Itaban, 2)}\text{ cm}^4$.`,
            R`Steiner teoremi ($\bar{y}=${h}/3$): $I_{\bar{x}} = \frac{bh^3}{12} - \frac{bh}{2}\left(\frac{h}{3}\right)^2 = \frac{bh^3}{36} = ${fmt(Ixbar, 2)}\text{ cm}^4$.`
          ],
          summaryMath: R`$$I_{\text{taban}} = ${fmt(Itaban, 2)}\text{ cm}^4, \qquad I_{\bar{x}} = ${fmt(Ixbar, 2)}\text{ cm}^4$$`
        };
      }
    }
  ];

  window.DIF_BUILDER = { builders, rapidDrills, generators };
})();

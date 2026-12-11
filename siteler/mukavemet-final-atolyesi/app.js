/* Mukavemet I Final Atölyesi — Ana Uygulama, Hash Router ve 8 Ekran
 * Sözleşme (klasik scriptler, ES modülü yok):
 * - window.VIZE_KOPRUSU, window.TOPIC_GROUPS, window.TOPICS (data-topics.js)
 * - window.CARDS, window.FORMULA_SHEET, window.PROFILES (data-cards.js)
 * - window.PROBLEM_GROUPS, window.PROBLEMS (data-problems.js)
 * - window.GENERATORS, window.checkField(field, raw), window.buildExam() (generators.js)
 * - window.SIMS.mount(simId, el) -> cleanup() (sims.js)
 */
(function () {
  "use strict";

  var STORAGE_KEY = "mukavemet-final-v1";

  var NAV_ITEMS = [
    { key: "basla", label: "Başla", href: "#/" },
    { key: "vize", label: "Vize Köprüsü", href: "#/vize" },
    { key: "konu", label: "Konular", href: "#/konu/k1" },
    { key: "sorular", label: "Hoca Soruları", href: "#/sorular" },
    { key: "alistirma", label: "Alıştırma", href: "#/alistirma" },
    { key: "kartlar", label: "Kartlar", href: "#/kartlar" },
    { key: "deneme", label: "Deneme", href: "#/deneme" },
    { key: "formul", label: "Formül & Kesit", href: "#/formul" }
  ];

  // Sayfa yaşam döngüsü temizliği
  var activeCleanups = [];
  var activeTimer = null;
  var activeKeyHandler = null;

  // Kartlar ekranı kalıcı olmayan gezinme durumu
  var cardUI = {
    filter: "Hepsi",
    index: 0,
    flipped: false,
    order: null
  };

  // Formül & Kesit ekranı alt sekme ve canlı hesaplayıcı durumu
  var formulUI = {
    subtab: "sheet", // "sheet" | "kesit"
    shape: "dikdortgen" // "dikdortgen" | "daire" | "halka" | "ucgen"
  };

  // Deneme sınavı oturum durumu
  var examUI = {
    items: null,
    startedAt: 0,
    elapsedSec: 0,
    graded: false,
    inputs: {},
    result: null
  };

  // Alıştırma ekranı mevcut örnek durumu
  var practiceUI = {
    genId: null,
    inst: null,
    solvedCurrent: false
  };

  // ── Yardımcılar ──────────────────────────────────────────────────────────
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadState() {
    var def = {
      doneTopics: [],
      doneProblems: [],
      knownCards: [],
      repeatCards: [],
      practiceSolved: 0
    };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      return {
        doneTopics: Array.isArray(parsed.doneTopics) ? parsed.doneTopics : [],
        doneProblems: Array.isArray(parsed.doneProblems) ? parsed.doneProblems : [],
        knownCards: Array.isArray(parsed.knownCards) ? parsed.knownCards : [],
        repeatCards: Array.isArray(parsed.repeatCards) ? parsed.repeatCards : [],
        practiceSolved: Number.isFinite(parsed.practiceSolved) ? parsed.practiceSolved : 0
      };
    } catch (_) {
      return def;
    }
  }

  var appState = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (_) {
      // Gizli sekme veya kota hatasında sessizce devam et
    }
    updateHeaderProgress();
  }

  function toggleInList(list, id, force) {
    var idx = list.indexOf(id);
    var shouldAdd = force !== undefined ? !!force : idx === -1;
    if (shouldAdd && idx === -1) list.push(id);
    if (!shouldAdd && idx !== -1) list.splice(idx, 1);
  }

  function getTopicById(id) {
    var topics = window.TOPICS || [];
    for (var i = 0; i < topics.length; i++) {
      if (topics[i].id === id) return topics[i];
    }
    return null;
  }

  function getProblemsOrder() {
    var groups = window.PROBLEM_GROUPS || [];
    var ids = [];
    groups.forEach(function (g) {
      (g.ids || []).forEach(function (id) {
        if (window.PROBLEMS && window.PROBLEMS[id] && ids.indexOf(id) === -1) {
          ids.push(id);
        }
      });
    });
    if (window.PROBLEMS) {
      Object.keys(window.PROBLEMS).forEach(function (id) {
        if (ids.indexOf(id) === -1) ids.push(id);
      });
    }
    return ids;
  }

  function updateHeaderProgress() {
    var el = document.getElementById("ust-progress");
    if (!el) return;
    var totalTopics = (window.TOPICS || []).length || 10;
    var totalProblems = window.PROBLEMS ? Object.keys(window.PROBLEMS).length : 16;
    el.innerHTML =
      '<span class="dot"></span> Konu ' +
      appState.doneTopics.length +
      "/" +
      totalTopics +
      " · Soru " +
      appState.doneProblems.length +
      "/" +
      totalProblems;
  }

  function renderNav(activeKey) {
    var nav = document.getElementById("nav");
    if (!nav) return;
    nav.innerHTML = NAV_ITEMS.map(function (item) {
      var cls = item.key === activeKey ? "acik" : "";
      return '<a href="' + item.href + '" class="' + cls + '">' + esc(item.label) + "</a>";
    }).join("");
  }

  function mountSim(simId, containerEl) {
    if (!containerEl) return;
    if (window.SIMS && typeof window.SIMS.mount === "function") {
      try {
        var cleanup = window.SIMS.mount(simId, containerEl);
        if (typeof cleanup === "function") {
          activeCleanups.push(cleanup);
        }
      } catch (err) {
        containerEl.innerHTML =
          '<div class="kart duz"><p class="dim kucuk">Simülasyon (<code>' +
          esc(simId) +
          "</code>) başlatılamadı: " +
          esc(err && err.message ? err.message : err) +
          "</p></div>";
      }
    } else {
      containerEl.innerHTML =
        '<div class="sim-kutu"><div class="sim-bas"><span class="sim-ad">' +
        esc(simId) +
        '</span><span class="sim-ipucu">simülasyon modülü bekleniyor</span></div><p class="dim kucuk" style="color:#B9C0C8">Canlı animasyon modülü (<code>sims.js</code>) yüklendiğinde bu panel otomatik aktifleşir.</p></div>';
    }
  }

  function cleanupPage() {
    while (activeCleanups.length) {
      var fn = activeCleanups.pop();
      try {
        fn();
      } catch (_) {
        // Temizlik hatasını yut
      }
    }
    if (activeTimer !== null) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
    if (activeKeyHandler !== null) {
      window.removeEventListener("keydown", activeKeyHandler);
      activeKeyHandler = null;
    }
  }

  function formatSec(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return String(m).padStart(2, "0") + ":" + String(r).padStart(2, "0");
  }

  function fmtNum(v, d) {
    if (!Number.isFinite(v)) return "—";
    var dec = d === undefined ? 2 : d;
    var factor = Math.pow(10, dec);
    var rounded = Math.round((v + Number.EPSILON) * factor) / factor;
    if (Object.is(rounded, -0)) rounded = 0;
    return rounded.toLocaleString("tr-TR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: dec
    });
  }

  function parseUserNum(raw) {
    if (raw === null || raw === undefined) return NaN;
    var s = String(raw).trim().replace(/\s+/g, "");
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
      s = s.replace(",", ".");
    }
    var n = Number(s);
    return Number.isFinite(n) ? n : NaN;
  }

  // ── 1. BAŞLA EKRANI (#/) ────────────────────────────────────────────────
  function renderBasla(app) {
    renderNav("basla");

    var topics = window.TOPICS || [];
    var groups = window.TOPIC_GROUPS || [];
    var totalTopics = topics.length || 10;
    var totalProblems = window.PROBLEMS ? Object.keys(window.PROBLEMS).length : 16;
    var totalCards = (window.CARDS || []).length || 48;

    var doneT = appState.doneTopics.length;
    var doneP = appState.doneProblems.length;
    var doneC = appState.knownCards.length;
    var totalUnits = totalTopics + totalProblems + totalCards;
    var doneUnits = doneT + doneP + doneC;
    var pct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;

    var mapHtml = groups
      .map(function (grp) {
        var tiles = (grp.ids || [])
          .map(function (tid) {
            var t = getTopicById(tid);
            if (!t) return "";
            var isDone = appState.doneTopics.indexOf(t.id) !== -1;
            return (
              '<a class="fayans ' +
              (isDone ? "bitti" : "") +
              '" href="#/konu/' +
              esc(t.id) +
              '">' +
              '<div class="ust-etiket"><span>' +
              esc(t.no) +
              " · " +
              esc(t.hafta) +
              "</span></div>" +
              '<div class="bas">' +
              esc(t.baslik) +
              "</div>" +
              '<div class="acik">' +
              esc(t.kisa) +
              "</div>" +
              "</a>"
            );
          })
          .join("");

        return (
          '<div class="bant">' +
          "<h2>" +
          esc(grp.baslik) +
          "</h2>" +
          "<span>" +
          esc(grp.alt) +
          "</span>" +
          "</div>" +
          '<div class="izgara">' +
          tiles +
          "</div>"
        );
      })
      .join("");

    app.innerHTML =
      '<section class="hero">' +
      '<span class="kicker">PAÜ MAKİNE MÜH. · MUKAVEMET I FİNAL</span>' +
      "<h1>Sıfırdan <em>Mukavemet I</em> Final Atölyesi</h1>" +
      '<p class="ozet">PDF okumadan, video izlemeden: 3D döndürülebilir modellerle adım adım 16 hoca çözümü + 15 etkileşimli laboratuvarla olayı gör, alıştırma ve denemeyle sınava gir.</p>' +
      '<div class="tuslar">' +
      '<a class="tus koyu" href="#/konu/k1"><span class="led"></span>K1\'den Başla</a>' +
      '<a class="tus" href="#/sorular">Son Ders Soruları (F1–F6)</a>' +
      '<a class="tus" href="#/vize">Vize Köprüsü</a>' +
      "</div>" +
      "</section>" +
      '<section class="kart">' +
      '<div class="bolum-bas">' +
      '<div><span class="no">İLERLEME DURUMU</span><h2>Çalışma Özeti</h2></div>' +
      '<span class="cip mavi">Genel Hazırlık: %' +
      pct +
      "</span>" +
      "</div>" +
      '<div class="sayac-bar"><i style="width:' +
      pct +
      '%"></i></div>' +
      '<div class="cipler">' +
      '<span class="cip yesil">Konular ' +
      doneT +
      "/" +
      totalTopics +
      "</span>" +
      '<span class="cip kirmizi">Hoca Soruları ' +
      doneP +
      "/" +
      totalProblems +
      "</span>" +
      '<span class="cip mavi">Biliyorum Kart ' +
      doneC +
      "/" +
      totalCards +
      "</span>" +
      '<span class="cip">Çözülen Alıştırma ' +
      appState.practiceSolved +
      "</span>" +
      "</div>" +
      '<div class="tuslar">' +
      '<button type="button" class="tus kucuk" id="btn-reset-progress">İlerlemeyi Sıfırla</button>' +
      "</div>" +
      "</section>" +
      '<section class="kart">' +
      '<div class="bolum-bas">' +
      '<div><span class="no">SINAV REÇETESİ</span><h2>Sınavda 10 Saniyede Yöntem Seç</h2></div>' +
      '<span class="cip">6 Anahtar Tetikleyici</span>' +
      "</div>" +
      '<div class="karar-adim"><div class="kn">1</div><div><strong>Eğik düzlem, asal gerilme veya τ<sub>max</sub> soruluyorsa:</strong> <a href="#/konu/k1">Mohr Çemberi &amp; Gerilme Dönüşümü</a> — gerçekte θ, çemberde 2θ dön; σ<sub>ort</sub> ve R = τ<sub>max</sub> yaz.</div></div>' +
      '<div class="karar-adim"><div class="kn">2</div><div><strong>İki/üç eksenli uzama, köşegen ΔAC veya rijit duvar tepkisi varsa:</strong> <a href="#/konu/k2">Genelleştirilmiş Hooke</a> — diğer eksenleri −ν ile düş, sınır koşulunda ε = 0 al.</div></div>' +
      '<div class="karar-adim"><div class="kn">3</div><div><strong>Şaft, tork, burulma açısı φ veya dişli güç aktarımı varsa:</strong> <a href="#/konu/k4">Burulma &amp; P = 2πfT</a> — seri (T sabit), paralel (φ₁ = φ₂) ve r₂/r₁ oranını kur.</div></div>' +
      '<div class="karar-adim"><div class="kn">4</div><div><strong>Kirişte yayılı yük w(x) veya tekil dış moment M₀ varsa:</strong> <a href="#/konu/k7">V–M Diyagramı &amp; σ = My/I</a> — CW moment M\'yi yukarı sıçratır; W200×22.5 için S<sub>x</sub> tablodan okunur.</div></div>' +
      '<div class="karar-adim"><div class="kn">5</div><div><strong>Kiriş kesitinde enine kayma gerilmesi isteniyorsa:</strong> <a href="#/konu/k9">Jourawski τ = V·Q/(I·t)</a> — dikdörtgende τ<sub>max</sub> = 1,5·V/A, serbest kenarlarda τ = 0.</div></div>' +
      '<div class="karar-adim"><div class="kn">6</div><div><strong>Eksantrik kolon veya aynı noktada çoklu yük (eksenel + eğilme + tork) varsa:</strong> <a href="#/konu/k10">Süperpozisyon ±F/A ± M·y/I</a> — dairesel direkte M = F·√(e<sub>x</sub>² + e<sub>z</sub>²), τ da varsa Mohr ile birleştir.</div></div>' +
      "</section>" +
      mapHtml;

    var resetBtn = document.getElementById("btn-reset-progress");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (window.confirm("Tamamlanan konular, sorular, kartlar ve alıştırma sayacı sıfırlansın mı?")) {
          appState = {
            doneTopics: [],
            doneProblems: [],
            knownCards: [],
            repeatCards: [],
            practiceSolved: 0
          };
          saveState();
          renderBasla(app);
        }
      });
    }
  }

  // ── 2. VİZE KÖPRÜSÜ (#/vize) ───────────────────────────────────────────
  function renderVize(app) {
    renderNav("vize");
    var vk = window.VIZE_KOPRUSU;
    if (!vk) {
      app.innerHTML = '<div class="kart"><p>Vize Köprüsü verisi bulunamadı.</p></div>';
      return;
    }

    var cardsHtml = (vk.cards || [])
      .map(function (c) {
        return (
          '<article class="k-kutu">' +
          '<div class="k-etiket">' +
          esc(c.etiket) +
          "</div>" +
          '<div class="k-bas">' +
          esc(c.bas) +
          "</div>" +
          "<p>" +
          esc(c.ozet) +
          "</p>" +
          (c.formul ? '<div class="k-formul">' + esc(c.formul) + "</div>" : "") +
          "</article>"
        );
      })
      .join("");

    var sonDersHtml = (vk.sonDersVizeOzeti || [])
      .map(function (item) {
        return (
          '<article class="sdr-kart">' +
          '<div class="sdr-kod">' +
          esc(item.kod) +
          "</div>" +
          '<div class="sdr-bas">' +
          esc(item.baslik) +
          "</div>" +
          '<div class="sdr-yontem">' +
          esc(item.yontem) +
          "</div>" +
          '<div class="sdr-sonuc">' +
          esc(item.sonuc) +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    app.innerHTML =
      '<section class="hero">' +
      '<span class="kicker">' +
      esc(vk.kicker) +
      "</span>" +
      "<h1>" +
      esc(vk.title) +
      "</h1>" +
      '<p class="ozet">' +
      esc(vk.lead) +
      "</p>" +
      "</section>" +
      '<div id="vize-sim-host"></div>' +
      '<div class="bant"><h2>Vizeden Gelen 4 Çekirdek Araç</h2><span>Final sorularının yapı taşı</span></div>' +
      '<div class="karsilastir">' +
      cardsHtml +
      "</div>" +
      '<section class="kart">' +
      '<div class="bolum-bas">' +
      '<div><span class="no">SON DERS · P1–P3</span><h2>Son Dersin İlk 3 Sorusu (Vize Konuları · Hızlı Özet)</h2></div>' +
      '<span class="cip mavi">P1 · P2 · P3</span>' +
      "</div>" +
      '<p class="dim kucuk">Vize konularının tam 3B görsel adımları ve etkileşimli çözümleri <strong>Mukavemet Soru Atölyesi</strong> içinde yer alır; burada final öncesi hızlı hatırlatma özeti sunulur.</p>' +
      '<div class="son-ders-ref">' +
      sonDersHtml +
      "</div>" +
      "</section>" +
      '<div class="sayfa-gecis">' +
      '<a class="tus" href="#/">← Başla</a>' +
      '<a class="tus koyu" href="#/konu/k1"><span class="led"></span>Final Konularına Geç: K1 Mohr Çemberi →</a>' +
      "</div>";

    if (vk.simId) {
      mountSim(vk.simId, document.getElementById("vize-sim-host"));
    }
  }

  // ── 3. KONULAR (#/konu/<id>) ────────────────────────────────────────────
  function renderKonu(topicId, app) {
    renderNav("konu");
    var topics = window.TOPICS || [];
    var groups = window.TOPIC_GROUPS || [];
    var idx = -1;
    for (var i = 0; i < topics.length; i++) {
      if (topics[i].id === topicId) {
        idx = i;
        break;
      }
    }
    if (idx === -1) {
      idx = 0;
    }
    var topic = topics[idx];
    if (!topic) {
      app.innerHTML = '<div class="kart"><p>Konu verisi bulunamadı.</p></div>';
      return;
    }

    var isDone = appState.doneTopics.indexOf(topic.id) !== -1;

    var solNavHtml = groups
      .map(function (grp) {
        var links = (grp.ids || [])
          .map(function (tid) {
            var t = getTopicById(tid);
            if (!t) return "";
            var cls = [];
            if (t.id === topic.id) cls.push("acik");
            if (appState.doneTopics.indexOf(t.id) !== -1) cls.push("bitti");
            return (
              '<a href="#/konu/' +
              esc(t.id) +
              '" class="' +
              cls.join(" ") +
              '"><span class="k-no">' +
              esc(t.no) +
              "</span><span>" +
              esc(t.baslik) +
              "</span></a>"
            );
          })
          .join("");
        return '<div class="grup-bas">' + esc(grp.baslik) + "</div>" + links;
      })
      .join("");

    var mobileStripHtml = topics
      .map(function (t) {
        var cls = [];
        if (t.id === topic.id) cls.push("acik");
        if (appState.doneTopics.indexOf(t.id) !== -1) cls.push("bitti");
        return (
          '<a href="#/konu/' +
          esc(t.id) +
          '" class="' +
          cls.join(" ") +
          '">' +
          esc(t.no) +
          "</a>"
        );
      })
      .join("");

    var simsHtml = (topic.sims || [])
      .map(function (s, sIdx) {
        return (
          '<div class="konu-sim-sar" style="margin:14px 0">' +
          '<div id="konu-sim-host-' +
          sIdx +
          '"></div>' +
          (s.ipucu
            ? '<p class="dim kucuk" style="margin-top:6px"><strong>Dene:</strong> ' +
              esc(s.ipucu) +
              "</p>"
            : "") +
          "</div>"
        );
      })
      .join("");

    var cardsHtml = (topic.kartlar || [])
      .map(function (k) {
        return (
          '<article class="k-kutu">' +
          '<div class="k-etiket">' +
          esc(k.etiket) +
          "</div>" +
          '<div class="k-bas">' +
          esc(k.bas) +
          "</div>" +
          "<p>" +
          esc(k.acik) +
          "</p>" +
          (k.formul ? '<div class="k-formul">' + esc(k.formul) + "</div>" : "") +
          "</article>"
        );
      })
      .join("");

    var zincirHtml = (topic.zincir || [])
      .map(function (z) {
        return (
          '<div class="z-adim">' +
          '<div class="zn">ADIM ' +
          esc(z.n) +
          "</div>" +
          '<div class="zb">' +
          esc(z.bas) +
          "</div>" +
          '<div class="za">' +
          esc(z.acik) +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    var formullerHtml = (topic.formuller || [])
      .map(function (f) {
        return (
          '<div class="formul-kutu">' +
          '<div class="f-bas">' +
          esc(f.bas) +
          "</div>" +
          "<div><strong>" +
          esc(f.ifade) +
          "</strong></div>" +
          (f.not ? '<div style="font-size:12.5px;color:#C5CBD3;margin-top:4px">' + esc(f.not) + "</div>" : "") +
          "</div>"
        );
      })
      .join("");

    var quizHtml = (topic.quiz || [])
      .map(function (qItem, qIdx) {
        var opts = (qItem.siklar || [])
          .map(function (sik, sIdx) {
            return (
              '<button type="button" class="mq-sik" data-q="' +
              qIdx +
              '" data-s="' +
              sIdx +
              '">' +
              esc(sik) +
              "</button>"
            );
          })
          .join("");
        return (
          '<div class="mq-soru" data-qwrap="' +
          qIdx +
          '">' +
          '<div class="mq-q">' +
          (qIdx + 1) +
          ". " +
          esc(qItem.q) +
          "</div>" +
          '<div class="mq-siklar">' +
          opts +
          "</div>" +
          '<div class="mq-aciklama" hidden>' +
          esc(qItem.aciklama) +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    var relProblemsHtml = (topic.ilgiliSorular || [])
      .map(function (pid) {
        var p = window.PROBLEMS && window.PROBLEMS[pid];
        if (!p) return "";
        return (
          '<a class="tus kucuk" href="#/soru/' +
          esc(p.id) +
          '"><span class="led ' +
          (appState.doneProblems.indexOf(p.id) !== -1 ? "yanik" : "") +
          '"></span>' +
          esc(p.kod) +
          " · " +
          esc(p.baslik) +
          "</a>"
        );
      })
      .join("");

    var prevTopic = idx > 0 ? topics[idx - 1] : null;
    var nextTopic = idx < topics.length - 1 ? topics[idx + 1] : null;

    app.innerHTML =
      '<div class="konu-serit">' +
      mobileStripHtml +
      "</div>" +
      '<div class="konu-duzen">' +
      '<aside class="konu-sol" aria-label="Konu listesi">' +
      solNavHtml +
      "</aside>" +
      '<div class="konu-sag">' +
      '<section class="hero" style="margin-bottom:14px;padding-bottom:16px">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">' +
      "<div>" +
      '<span class="kicker">' +
      esc(topic.no) +
      " · " +
      esc(topic.hafta) +
      "</span>" +
      "<h1>" +
      esc(topic.baslik) +
      "</h1>" +
      "</div>" +
      '<label class="tamam-kutusu">' +
      '<input type="checkbox" id="chk-topic-done" ' +
      (isDone ? "checked" : "") +
      "> Bu konuyu anladım" +
      "</label>" +
      "</div>" +
      "</section>" +
      '<div class="tek-cumle"><span class="etik">TEK CÜMLE</span>' +
      esc(topic.tekCumle) +
      "</div>" +
      simsHtml +
      '<div class="bant"><h2>Temel Kavram Kartları</h2><span>Önce mantık, sonra formül</span></div>' +
      '<div class="karsilastir">' +
      cardsHtml +
      "</div>" +
      '<div class="bant"><h2>Sınavda Adım Adım</h2><span>Çözüm zinciri</span></div>' +
      '<div class="zincir">' +
      zincirHtml +
      "</div>" +
      '<div class="bant"><h2>Formüller</h2><span>Birim: N · mm · MPa</span></div>' +
      formullerHtml +
      '<div class="kanca"><span class="etik">KANCA</span>' +
      esc(topic.kanca) +
      "</div>" +
      '<div class="tuzak-kutu"><span class="etik">TUZAK</span>' +
      esc(topic.tuzak) +
      "</div>" +
      '<section class="mini-quiz">' +
      '<div class="bolum-bas"><div><span class="no">HIZLI KONTROL</span><h2>Anladın mı?</h2></div><span class="cip">2 Soru</span></div>' +
      quizHtml +
      "</section>" +
      '<section class="kart">' +
      '<div class="bolum-bas"><div><span class="no">UYGULAMA</span><h2>Bu Konunun Hoca Soruları &amp; Alıştırması</h2></div></div>' +
      (relProblemsHtml
        ? '<div class="tuslar">' + relProblemsHtml + "</div>"
        : '<p class="dim kucuk">Bu konu için doğrudan soru bağlantısı eklenmedi.</p>') +
      (topic.ilgiliAlistirma
        ? '<div class="tuslar" style="margin-top:12px"><a class="tus koyu" href="#/alistirma/' +
          esc(topic.ilgiliAlistirma) +
          '"><span class="led"></span>Benzer Sayılarla Kendin Çöz (Alıştırma)</a></div>'
        : "") +
      "</section>" +
      '<div class="sayfa-gecis">' +
      (prevTopic
        ? '<a class="tus" href="#/konu/' + esc(prevTopic.id) + '">← ' + esc(prevTopic.no) + ": " + esc(prevTopic.baslik) + "</a>"
        : '<a class="tus" href="#/vize">← Vize Köprüsü</a>') +
      (nextTopic
        ? '<a class="tus koyu" href="#/konu/' + esc(nextTopic.id) + '"><span class="led"></span>' + esc(nextTopic.no) + ": " + esc(nextTopic.baslik) + " →</a>"
        : '<a class="tus koyu" href="#/sorular"><span class="led"></span>Hoca Sorularına Geç →</a>') +
      "</div>" +
      "</div>" +
      "</div>";

    // Tüm canlı simülasyonları hemen bağla
    (topic.sims || []).forEach(function (s, sIdx) {
      mountSim(s.id, document.getElementById("konu-sim-host-" + sIdx));
    });

    // Tamamlandı kutusu
    var chk = document.getElementById("chk-topic-done");
    if (chk) {
      chk.addEventListener("change", function () {
        toggleInList(appState.doneTopics, topic.id, chk.checked);
        saveState();
        // Yan menü ve şerit sınıflarını anında güncelle
        var links = app.querySelectorAll('a[href="#/konu/' + topic.id + '"]');
        links.forEach(function (a) {
          a.classList.toggle("bitti", chk.checked);
        });
      });
    }

    // Mini-quiz etkileşimi
    app.querySelectorAll(".mq-sik").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var qIdx = Number(btn.dataset.q);
        var sIdx = Number(btn.dataset.s);
        var qObj = (topic.quiz || [])[qIdx];
        if (!qObj) return;
        var wrap = app.querySelector('[data-qwrap="' + qIdx + '"]');
        if (!wrap) return;
        var allBtns = wrap.querySelectorAll(".mq-sik");
        allBtns.forEach(function (b, bIdx) {
          b.classList.remove("dogru", "yanlis");
          if (bIdx === qObj.dogru) {
            b.classList.add("dogru");
          } else if (bIdx === sIdx) {
            b.classList.add("yanlis");
          }
        });
        var exp = wrap.querySelector(".mq-aciklama");
        if (exp) exp.hidden = false;
      });
    });
  }

  // ── 4A. HOCA SORULARI LİSTESİ (#/sorular) ───────────────────────────────
  function renderSorular(app) {
    renderNav("sorular");

    var groups = window.PROBLEM_GROUPS || [];
    var problems = window.PROBLEMS || {};
    var total = Object.keys(problems).length;
    var done = appState.doneProblems.length;

    var sectionsHtml = groups
      .map(function (grp) {
        var cards = (grp.ids || [])
          .map(function (pid) {
            var p = problems[pid];
            if (!p) return "";
            var isDone = appState.doneProblems.indexOf(p.id) !== -1;
            var chips = (p.etiketler || [])
              .map(function (et) {
                return '<span class="cip">' + esc(et) + "</span>";
              })
              .join("");
            return (
              '<a class="fayans ' +
              (isDone ? "bitti" : "") +
              '" href="#/soru/' +
              esc(p.id) +
              '">' +
              '<div class="ust-etiket"><span>' +
              esc(p.kod) +
              " · " +
              esc(p.kaynak) +
              "</span></div>" +
              '<div class="bas">' +
              esc(p.baslik) +
              "</div>" +
              '<div class="cipler" style="margin:4px 0 0">' +
              chips +
              "</div>" +
              "</a>"
            );
          })
          .join("");

        return (
          '<div class="bant"><h2>' +
          esc(grp.baslik) +
          "</h2><span>" +
          esc(grp.alt) +
          "</span></div>" +
          '<div class="izgara">' +
          cards +
          "</div>"
        );
      })
      .join("");

    app.innerHTML =
      '<section class="hero">' +
      '<span class="kicker">ÇÖZÜMLÜ ARŞİV · ' +
      total +
      " SORU</span>" +
      "<h1>Hoca Soruları &amp; Son Ders Çözümleri</h1>" +
      '<p class="ozet">Önce Son Ders Final Soruları (F1–F6), ardından Hafta 5–6 Mohr Çemberi ve Hafta 7–8 Hooke örnekleri. Her soruda diyagram, ne anlamalısın tablosu, adım adım çözüm ve sınav kağıdı şablonu var.</p>' +
      '<div class="cipler" style="margin-top:12px">' +
      '<span class="cip yesil">Çözülen: ' +
      done +
      " / " +
      total +
      "</span>" +
      '<span class="cip kirmizi">Öncelik: F1–F6 (Son Ders)</span>' +
      "</div>" +
      "</section>" +
      sectionsHtml;
  }

  // ── 4B. SORU DETAY (#/soru/<id>) ────────────────────────────────────────
  function renderSoru(id, app) {
    renderNav("sorular");
    var problems = window.PROBLEMS || {};
    var p = problems[id];
    if (!p) {
      renderSorular(app);
      return;
    }

    var sceneSpec =
      window.PROBLEM_SCENES && window.PROBLEM_SCENES[p.id]
        ? window.PROBLEM_SCENES[p.id]
        : null;
    var has3D = !!(sceneSpec && window.E3 && typeof window.E3.View === "function");

    var order = getProblemsOrder();
    var pos = order.indexOf(p.id);
    var prevId = pos > 0 ? order[pos - 1] : null;
    var nextId = pos !== -1 && pos < order.length - 1 ? order[pos + 1] : null;
    var isDone = appState.doneProblems.indexOf(p.id) !== -1;

    var chipsHtml = (p.etiketler || [])
      .map(function (et) {
        return '<span class="cip">' + esc(et) + "</span>";
      })
      .join("");

    var anlaRows = (p.anla || [])
      .map(function (row) {
        return "<tr><td>" + row[0] + "</td><td>" + row[1] + "</td></tr>";
      })
      .join("");

    var stepsHtml = (p.adimlar || [])
      .map(function (st, idx) {
        return (
          '<div class="adim" data-adim="' +
          idx +
          '">' +
          '<div class="adim-soru" data-i="' +
          String(idx + 1).padStart(2, "0") +
          '">' +
          st.soru +
          "</div>" +
          '<button type="button" class="tus kucuk adim-ac">Adımı Göster</button>' +
          '<div class="adim-cevap">' +
          st.cevap +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    var summaryStepsHtml = (p.adimlar || [])
      .map(function (st, idx) {
        return (
          '<div class="adim acik" style="margin:8px 0">' +
          '<div class="adim-soru" data-i="' +
          String(idx + 1).padStart(2, "0") +
          '">' +
          st.soru +
          "</div>" +
          '<div class="adim-cevap">' +
          st.cevap +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    var player3DHtml = has3D
      ? '<section class="kart">' +
        '<div class="bolum-bas">' +
        '<div><span class="no">02 · 3D ÇÖZÜM, ADIM ADIM</span><h2>Etkileşimli 3D Model</h2></div>' +
        '<span class="cip kirmizi">' +
        (sceneSpec.steps || []).length +
        " Adım</span>" +
        "</div>" +
        '<div class="player-3d">' +
        '<div class="stage-3d">' +
        '<div class="stage-hint">Sürükle: döndür · Tekerlek: yakınlaş · Çift tık: sıfırla · ← →</div>' +
        '<canvas id="p3d-cv"></canvas>' +
        '<div class="stage-ctl">' +
        '<span>ŞEKİL DEĞİŞİMİNİ ABART</span>' +
        '<input type="range" id="p3d-ex" min="0" max="1" step="0.01" value="0.6">' +
        "</div>" +
        "</div>" +
        '<div class="steps-3d">' +
        '<div class="dots-3d" id="p3d-dots">' +
        (sceneSpec.steps || [])
          .map(function (st, k) {
            return (
              '<button type="button" data-k="' +
              k +
              '" title="' +
              esc(st.t || "") +
              '">' +
              (k + 1) +
              "</button>"
            );
          })
          .join("") +
        "</div>" +
        '<div id="p3d-stepbox" class="stepbox-3d"></div>' +
        '<div class="nav-3d">' +
        '<button type="button" class="tus kucuk" id="p3d-prev">◀ GERİ</button>' +
        '<button type="button" class="tus kucuk" id="p3d-play">OYNAT</button>' +
        '<button type="button" class="tus koyu kucuk" id="p3d-next"><span class="led"></span>İLERİ ▶</button>' +
        "</div>" +
        "</div>" +
        "</div>" +
        (summaryStepsHtml
          ? '<details class="step-why" style="margin-top:12px"><summary>Tüm Yazılı Adımları Tek Listede Gör</summary><div class="sw-body">' +
            summaryStepsHtml +
            "</div></details>"
          : "") +
        "</section>"
      : '<section class="kart">' +
        '<div class="bolum-bas">' +
        '<div><span class="no">02 · ÇÖZÜM ZİNCİRİ</span><h2>Adım Adım Çözüm</h2></div>' +
        '<button type="button" class="tus kucuk" id="btn-toggle-steps">Tüm Adımları Aç / Kapat</button>' +
        "</div>" +
        stepsHtml +
        "</section>";

    var whatIfHtml =
      sceneSpec && sceneSpec.whatif
        ? '<section class="kart">' +
          '<div class="bolum-bas">' +
          '<div><span class="no">03 · YA ŞÖYLE OLSAYDI?</span><h2>Canlı Parametre Analizi</h2></div>' +
          '<span class="cip mavi">Anlık Hesap</span>' +
          "</div>" +
          '<p class="dim kucuk">' +
          esc(sceneSpec.whatif.not || "") +
          "</p>" +
          '<div class="wi-grid">' +
          '<div class="wi-ctl" id="wi-ctl"></div>' +
          '<div class="wi-out" id="wi-out"></div>' +
          "</div>" +
          "</section>"
        : "";

    var svgBlock = p.svg
      ? has3D
        ? '<details class="step-why" style="margin-top:10px"><summary>2B Referans Şemayı Göster</summary><div class="dia" style="margin-top:8px">' +
          p.svg +
          "</div></details>"
        : '<div class="dia">' + p.svg + "</div>"
      : "";

    app.innerHTML =
      '<div style="margin-bottom:10px"><a class="tus kucuk" href="#/sorular">← Tüm Hoca Soruları</a></div>' +
      '<section class="hero" style="padding-top:4px">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">' +
      "<div>" +
      '<span class="kicker">' +
      esc(p.kod) +
      " · " +
      esc(p.kaynak) +
      "</span>" +
      "<h1>" +
      esc(p.baslik) +
      "</h1>" +
      '<div class="cipler">' +
      chipsHtml +
      "</div>" +
      "</div>" +
      '<label class="tamam-kutusu">' +
      '<input type="checkbox" id="chk-problem-done" ' +
      (isDone ? "checked" : "") +
      "> Çözdüm" +
      "</label>" +
      "</div>" +
      "</section>" +
      '<section class="kart">' +
      '<div class="bolum-bas"><div><span class="no">01 · SORU</span><h2>Ne Soruluyor?</h2></div></div>' +
      "<p>" +
      p.soru +
      "</p>" +
      svgBlock +
      "</section>" +
      player3DHtml +
      whatIfHtml +
      (anlaRows || p.tetikleyici
        ? '<section class="kart">' +
          '<div class="bolum-bas"><div><span class="no">04 · ÇÖZÜCÜ BAKIŞI</span><h2>Sorudan Ne Anlamalıyım &amp; Aklına Nereden Gelecek?</h2></div></div>' +
          (anlaRows
            ? '<div class="scroll"><table class="tbl anla"><thead><tr><th>Sorudaki İfade</th><th>Mühendislik Karşılığı</th></tr></thead><tbody>' +
              anlaRows +
              "</tbody></table></div>"
            : "") +
          (p.tetikleyici
            ? '<div class="kart sezgi" style="margin:12px 0 0"><div class="bolum-bas" style="margin-bottom:6px"><div><span class="no">YÖNTEM TETİKLEYİCİ</span><h3>Aklına Nereden Gelecek?</h3></div></div><p>' +
              p.tetikleyici +
              "</p></div>"
            : "") +
          "</section>"
        : "") +
      '<section class="kart ok-kart">' +
      '<div class="bolum-bas"><div><span class="no">05 · KESİN SONUÇ</span><h2>Cevap</h2></div></div>' +
      '<p style="font:600 16.5px var(--mono);color:var(--murekkep)">' +
      p.sonuc +
      "</p>" +
      "</section>" +
      (p.kagit
        ? '<section class="kart">' +
          '<div class="bolum-bas"><div><span class="no">05 · SINAV ŞABLONU</span><h2>Kâğıda Böyle Yaz</h2></div></div>' +
          '<div class="kagit-yaz">' +
          esc(p.kagit) +
          "</div>" +
          "</section>"
        : "") +
      (p.tuzak
        ? '<div class="tuzak-kutu"><span class="etik">TUZAK</span>' + p.tuzak + "</div>"
        : "") +
      '<section class="kart duz">' +
      '<div class="tuslar" style="margin-top:0">' +
      (p.konuId
        ? '<a class="tus" href="#/konu/' + esc(p.konuId) + '">İlgili Konu &amp; Animasyon (' + esc(p.konuId.toUpperCase()) + ")</a>"
        : "") +
      (p.alistirmaId
        ? '<a class="tus koyu" href="#/alistirma/' + esc(p.alistirmaId) + '"><span class="led"></span>Benzer Sayılarla Kendin Dene</a>'
        : "") +
      "</div>" +
      "</section>" +
      '<div class="sayfa-gecis">' +
      (prevId
        ? '<a class="tus" href="#/soru/' + esc(prevId) + '">← Önceki: ' + esc(prevId) + "</a>"
        : '<a class="tus" href="#/sorular">← Soru Listesi</a>') +
      (nextId
        ? '<a class="tus koyu" href="#/soru/' + esc(nextId) + '"><span class="led"></span>Sonraki: ' + esc(nextId) + " →</a>"
        : '<a class="tus koyu" href="#/alistirma"><span class="led"></span>Alıştırmalara Geç →</a>') +
      "</div>";

    var chk = document.getElementById("chk-problem-done");
    if (chk) {
      chk.addEventListener("change", function () {
        toggleInList(appState.doneProblems, p.id, chk.checked);
        saveState();
      });
    }

    if (has3D) {
      mount3DProblem(sceneSpec, app);
    } else {
      app.querySelectorAll(".adim .adim-ac").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var stepEl = btn.closest(".adim");
          if (stepEl) stepEl.classList.add("acik");
        });
      });

      var toggleAllBtn = document.getElementById("btn-toggle-steps");
      if (toggleAllBtn) {
        toggleAllBtn.addEventListener("click", function () {
          var stepEls = Array.from(app.querySelectorAll(".adim"));
          var allOpen = stepEls.every(function (el) {
            return el.classList.contains("acik");
          });
          stepEls.forEach(function (el) {
            el.classList.toggle("acik", !allOpen);
          });
        });
      }
    }

    if (sceneSpec && sceneSpec.whatif) {
      mountWhatIf(sceneSpec.whatif, app);
    }
  }

  function mount3DProblem(sceneSpec, app) {
    var cv = app.querySelector("#p3d-cv");
    if (!cv) return;
    var view = new window.E3.View(cv);
    var sc = sceneSpec.scene(view);
    var steps = sceneSpec.steps || [];
    var S = Object.assign({}, sc.def, { ex: 0.6 });
    var T = Object.assign({}, S);
    var k = 0;
    var playing = false;
    var playT = 0;

    var box = app.querySelector("#p3d-stepbox");
    var dots = Array.from(app.querySelectorAll("#p3d-dots button"));
    var prevBtn = app.querySelector("#p3d-prev");
    var nextBtn = app.querySelector("#p3d-next");
    var playBtn = app.querySelector("#p3d-play");
    var exSlider = app.querySelector("#p3d-ex");

    function updatePlayBtn() {
      if (!playBtn) return;
      playBtn.textContent = playing ? "DURDUR" : "OYNAT";
      playBtn.classList.toggle("basili", playing);
      playBtn.classList.toggle("koyu", playing);
    }

    function showStep(idx) {
      if (!steps.length) return;
      k = Math.max(0, Math.min(steps.length - 1, idx));
      var st = steps[k];
      Object.assign(T, sc.def, st.st || {});
      T.ex = S.ex;
      view.setCam(Object.assign({}, sceneSpec.cam || {}, st.cam || {}));

      var hVal = typeof st.h === "function" ? st.h() : st.h;
      var fVal = typeof st.f === "function" ? st.f() : st.f;

      if (box) {
        box.innerHTML =
          '<div class="sn">ADIM ' +
          (k + 1) +
          " / " +
          steps.length +
          "</div>" +
          "<h3>" +
          esc(st.t || "") +
          "</h3>" +
          '<div class="sx">' +
          (hVal || "") +
          "</div>" +
          (fVal ? '<div class="formul-kutu">' + fVal + "</div>" : "") +
          (st.why
            ? '<details class="step-why"><summary>NEDEN BÖYLE?</summary><div class="sw-body">' +
              st.why +
              "</div></details>"
            : "");
      }

      dots.forEach(function (d, i) {
        d.classList.toggle("on", i === k);
        d.classList.toggle("past", i < k);
      });
      playT = 0;
    }

    dots.forEach(function (d) {
      d.addEventListener("click", function () {
        playing = false;
        updatePlayBtn();
        showStep(Number(d.dataset.k));
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        playing = false;
        updatePlayBtn();
        showStep(k - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        playing = false;
        updatePlayBtn();
        showStep(k + 1);
      });
    }
    if (playBtn) {
      playBtn.addEventListener("click", function () {
        playing = !playing;
        if (playing && k === steps.length - 1) {
          showStep(0);
        }
        updatePlayBtn();
      });
    }
    if (exSlider) {
      exSlider.addEventListener("input", function () {
        S.ex = T.ex = Number(exSlider.value);
      });
    }

    view.onFrame = function (dt, time) {
      var a = 1 - Math.exp(-dt * 3.2);
      Object.keys(T).forEach(function (key) {
        if (typeof T[key] === "number") {
          var cur = typeof S[key] === "number" ? S[key] : T[key];
          S[key] = cur + (T[key] - cur) * a;
        }
      });
      if (playing) {
        playT += dt;
        if (playT > 6.5) {
          if (k < steps.length - 1) {
            showStep(k + 1);
          } else {
            playing = false;
            updatePlayBtn();
          }
        }
      }
      view.ov = [];
      sc.apply(S, time, view);
    };

    showStep(0);
    view.start();

    activeKeyHandler = function (e) {
      var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        playing = false;
        updatePlayBtn();
        showStep(k + (e.key === "ArrowRight" ? 1 : -1));
      }
    };
    window.addEventListener("keydown", activeKeyHandler);

    activeCleanups.push(function () {
      view.destroy();
    });
  }

  function mountWhatIf(W, app) {
    var ctl = app.querySelector("#wi-ctl");
    var out = app.querySelector("#wi-out");
    if (!ctl || !out) return;

    var q = Object.assign({}, W.p0 || {});
    var sliders = W.sliders || [];

    ctl.innerHTML =
      sliders
        .map(function (s) {
          return (
            '<div class="wi-sl">' +
            '<div class="wi-top">' +
            "<label>" +
            esc(s.ad) +
            "</label>" +
            '<span class="wi-v" id="wi-v-' +
            esc(s.k) +
            '"></span>' +
            "</div>" +
            '<input type="range" data-wk="' +
            esc(s.k) +
            '" min="' +
            s.min +
            '" max="' +
            s.max +
            '" step="' +
            s.step +
            '" value="' +
            q[s.k] +
            '">' +
            "</div>"
          );
        })
        .join("") +
      '<button type="button" class="tus kucuk" id="wi-reset">Sorudaki Değerlere Dön</button>';

    function draw() {
      sliders.forEach(function (s) {
        var vEl = ctl.querySelector("#wi-v-" + s.k);
        if (vEl) {
          vEl.textContent = fmtNum(q[s.k], 3) + (s.u ? " " + s.u : "");
        }
      });
      var res = typeof W.solve === "function" ? W.solve(q) : null;
      if (!res) return;
      var metricsHtml = (res.metrics || [])
        .map(function (m) {
          return (
            '<div class="wi-m ' +
            (m.accent ? "accent" : "") +
            '">' +
            '<div class="wm-ad">' +
            esc(m.ad) +
            "</div>" +
            '<div class="wm-val">' +
            esc(m.val) +
            "</div>" +
            "</div>"
          );
        })
        .join("");
      out.innerHTML =
        '<div class="wi-mets">' +
        metricsHtml +
        "</div>" +
        (res.note ? '<div class="wi-note">' + res.note + "</div>" : "");
    }

    ctl.querySelectorAll("input[data-wk]").forEach(function (inp) {
      inp.addEventListener("input", function () {
        q[inp.dataset.wk] = Number(inp.value);
        draw();
      });
    });

    var resetBtn = ctl.querySelector("#wi-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        Object.assign(q, W.p0 || {});
        ctl.querySelectorAll("input[data-wk]").forEach(function (inp) {
          inp.value = q[inp.dataset.wk];
        });
        draw();
      });
    }

    draw();
  }

  // ── 5. ALIŞTIRMA (#/alistirma/<id>) ─────────────────────────────────────
  function renderAlistirma(genId, app) {
    renderNav("alistirma");
    var gens = window.GENERATORS || [];
    if (!gens.length) {
      app.innerHTML = '<div class="kart"><p>Soru üreteçleri yüklenemedi.</p></div>';
      return;
    }

    var activeGen = null;
    for (var i = 0; i < gens.length; i++) {
      if (gens[i].id === genId) {
        activeGen = gens[i];
        break;
      }
    }
    if (!activeGen) activeGen = gens[0];

    if (practiceUI.genId !== activeGen.id || !practiceUI.inst) {
      practiceUI.genId = activeGen.id;
      practiceUI.inst = activeGen.make();
      practiceUI.solvedCurrent = false;
    }

    var inst = practiceUI.inst;

    var selectorHtml = gens
      .map(function (g) {
        var isCur = g.id === activeGen.id;
        return (
          '<a class="fayans ' +
          (isCur ? "aktif-fayans" : "") +
          '" href="#/alistirma/' +
          esc(g.id) +
          '">' +
          '<div class="ust-etiket"><span>' +
          esc(g.etiket) +
          "</span></div>" +
          '<div class="bas">' +
          esc(g.ad) +
          "</div>" +
          '<div class="acik">' +
          esc(g.ozet) +
          "</div>" +
          "</a>"
        );
      })
      .join("");

    var fieldsHtml = (inst.fields || [])
      .map(function (f) {
        return (
          "<div>" +
          "<label>" +
          esc(f.label) +
          '<input type="text" inputmode="decimal" autocomplete="off" data-fid="' +
          esc(f.id) +
          '" placeholder="' +
          (f.unit ? esc(f.unit) : "sayı") +
          '">' +
          "</label>" +
          '<div class="fb" data-fb="' +
          esc(f.id) +
          '"></div>' +
          "</div>"
        );
      })
      .join("");

    var cozumHtml = (inst.cozum || [])
      .map(function (line) {
        return "<li>" + esc(line) + "</li>";
      })
      .join("");

    app.innerHTML =
      '<section class="hero">' +
      '<span class="kicker">CANLI SAYI ÜRETECİ · 10 TİP</span>' +
      "<h1>Rastgele Sayılı Alıştırma Atölyesi</h1>" +
      '<p class="ozet">Her "Yeni Sayılar" tıklamasında sayılar baştan üretilir; virgül veya nokta ile yaz, Enter\'a bas. Sık yapılan mühendislik tuzaklarını anında yakalar.</p>' +
      "</section>" +
      '<div class="izgara" style="margin-bottom:18px">' +
      selectorHtml +
      "</div>" +
      '<section class="kart" id="practice-card">' +
      '<div class="bolum-bas">' +
      '<div><span class="no">' +
      esc(activeGen.etiket) +
      "</span><h2>" +
      esc(activeGen.ad) +
      "</h2></div>" +
      '<div class="cipler" style="margin:0"><span class="cip yesil">Çözülen Alıştırma: ' +
      appState.practiceSolved +
      "</span>" +
      (activeGen.konuId
        ? '<a class="cip mavi" style="text-decoration:none" href="#/konu/' +
          esc(activeGen.konuId) +
          '">Konuya Git (' +
          esc(activeGen.konuId.toUpperCase()) +
          ")</a>"
        : "") +
      "</div>" +
      "</div>" +
      '<div class="tek-cumle" style="margin-top:8px">' +
      inst.soru +
      "</div>" +
      '<div class="tuslar">' +
      '<button type="button" class="tus" id="btn-new-nums">Yeni Sayılar</button>' +
      '<button type="button" class="tus" id="btn-toggle-hint">İpucu Göster</button>' +
      '<button type="button" class="tus" id="btn-toggle-sol">Tam Çözümü Göster</button>' +
      "</div>" +
      '<div class="kart not-kart" id="practice-hint" hidden style="margin-top:12px">' +
      "<strong>İpucu:</strong> " +
      esc(inst.ipucu) +
      "</div>" +
      '<div class="girdi-izgara" id="practice-fields">' +
      fieldsHtml +
      "</div>" +
      '<div class="tuslar">' +
      '<button type="button" class="tus koyu" id="btn-check-practice"><span class="led"></span>Kontrol Et</button>' +
      "</div>" +
      '<div id="practice-traps"></div>' +
      '<div class="kart duz" id="practice-sol" hidden style="margin-top:14px">' +
      '<div class="bolum-bas"><div><span class="no">TAM ÇÖZÜM</span><h3>Adımlar</h3></div></div>' +
      '<ul class="liste">' +
      cozumHtml +
      "</ul>" +
      "</div>" +
      "</section>";

    function runCheck() {
      var allOk = true;
      var traps = [];
      (inst.fields || []).forEach(function (f) {
        var inp = app.querySelector('input[data-fid="' + f.id + '"]');
        var fb = app.querySelector('[data-fb="' + f.id + '"]');
        if (!inp || !fb) return;
        var res = window.checkField(f, inp.value);
        inp.classList.remove("ok", "bad");
        fb.classList.remove("ok", "bad");
        if (res.ok) {
          inp.classList.add("ok");
          fb.classList.add("ok");
        } else {
          inp.classList.add("bad");
          fb.classList.add("bad");
          allOk = false;
        }
        fb.textContent = res.msg;
        if (res.trap) {
          traps.push({ label: f.label, msg: res.trap });
        }
      });

      var trapBox = document.getElementById("practice-traps");
      if (trapBox) {
        if (traps.length) {
          trapBox.innerHTML = traps
            .map(function (t) {
              return (
                '<div class="tuzak-uyari"><strong>Tuzak Teşhisi (' +
                esc(t.label) +
                "):</strong> " +
                esc(t.msg) +
                "</div>"
              );
            })
            .join("");
        } else if (allOk) {
          trapBox.innerHTML =
            '<div class="kart ok-kart" style="margin-top:12px"><strong>Tebrikler!</strong> Tüm alanlar doğru aralıkta çözüldü.</div>';
        } else {
          trapBox.innerHTML = "";
        }
      }

      if (allOk && !practiceUI.solvedCurrent) {
        practiceUI.solvedCurrent = true;
        appState.practiceSolved += 1;
        saveState();
        var countChip = app.querySelector("#practice-card .cip.yesil");
        if (countChip) countChip.textContent = "Çözülen Alıştırma: " + appState.practiceSolved;
      }
    }

    var checkBtn = document.getElementById("btn-check-practice");
    if (checkBtn) checkBtn.addEventListener("click", runCheck);

    app.querySelectorAll('#practice-fields input[type="text"]').forEach(function (inp) {
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          runCheck();
        }
      });
    });

    var newBtn = document.getElementById("btn-new-nums");
    if (newBtn) {
      newBtn.addEventListener("click", function () {
        practiceUI.inst = activeGen.make();
        practiceUI.solvedCurrent = false;
        renderAlistirma(activeGen.id, app);
      });
    }

    var hintBtn = document.getElementById("btn-toggle-hint");
    var hintEl = document.getElementById("practice-hint");
    if (hintBtn && hintEl) {
      hintBtn.addEventListener("click", function () {
        hintEl.hidden = !hintEl.hidden;
        hintBtn.textContent = hintEl.hidden ? "İpucu Göster" : "İpucunu Gizle";
      });
    }

    var solBtn = document.getElementById("btn-toggle-sol");
    var solEl = document.getElementById("practice-sol");
    if (solBtn && solEl) {
      solBtn.addEventListener("click", function () {
        solEl.hidden = !solEl.hidden;
        solBtn.textContent = solEl.hidden ? "Tam Çözümü Göster" : "Tam Çözümü Gizle";
      });
    }
  }

  // ── 6. KARTLAR (#/kartlar) ──────────────────────────────────────────────
  function getFilteredCards() {
    var cards = window.CARDS || [];
    if (cardUI.filter === "Hepsi") return cards.slice();
    if (cardUI.filter === "Önemli ★") {
      return cards.filter(function (c) {
        return !!c.onemli;
      });
    }
    if (cardUI.filter === "Tekrar Edilecekler") {
      return cards.filter(function (c) {
        return appState.repeatCards.indexOf(c.id) !== -1;
      });
    }
    return cards.filter(function (c) {
      return c.kat === cardUI.filter;
    });
  }

  function renderKartlar(app) {
    renderNav("kartlar");
    var cards = window.CARDS || [];
    if (!cards.length) {
      app.innerHTML = '<div class="kart"><p>Kart verisi bulunamadı.</p></div>';
      return;
    }

    var categories = ["Hepsi", "Önemli ★"];
    cards.forEach(function (c) {
      if (categories.indexOf(c.kat) === -1) categories.push(c.kat);
    });
    categories.push("Tekrar Edilecekler");

    var filtered = getFilteredCards();
    if (cardUI.order && Array.isArray(cardUI.order)) {
      var idMap = {};
      filtered.forEach(function (c) {
        idMap[c.id] = c;
      });
      var reordered = [];
      cardUI.order.forEach(function (id) {
        if (idMap[id]) {
          reordered.push(idMap[id]);
          delete idMap[id];
        }
      });
      Object.keys(idMap).forEach(function (id) {
        reordered.push(idMap[id]);
      });
      filtered = reordered;
    }

    if (cardUI.index >= filtered.length) cardUI.index = 0;
    if (cardUI.index < 0) cardUI.index = Math.max(0, filtered.length - 1);

    var cur = filtered[cardUI.index] || null;
    var isKnown = cur ? appState.knownCards.indexOf(cur.id) !== -1 : false;
    var isRepeat = cur ? appState.repeatCards.indexOf(cur.id) !== -1 : false;

    var filterHtml = categories
      .map(function (cat) {
        var active = cardUI.filter === cat;
        return (
          '<button type="button" class="tus kucuk ' +
          (active ? "koyu" : "") +
          '" data-cat="' +
          esc(cat) +
          '">' +
          (active ? '<span class="led"></span>' : "") +
          esc(cat) +
          "</button>"
        );
      })
      .join("");

    var cardBodyHtml = cur
      ? '<div class="flash-sar">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap">' +
        '<div class="cipler" style="margin:0">' +
        '<span class="cip">' +
        esc(cur.kat) +
        "</span>" +
        (cur.onemli ? '<span class="cip kirmizi">Önemli ★</span>' : "") +
        (isKnown ? '<span class="cip yesil">Biliyorum ✓</span>' : "") +
        (isRepeat ? '<span class="cip mavi">Tekrar Et</span>' : "") +
        "</div>" +
        '<span class="mono kucuk dim">Kart ' +
        (cardUI.index + 1) +
        " / " +
        filtered.length +
        "</span>" +
        "</div>" +
        '<div class="fc ' +
        (cardUI.flipped ? "acik" : "") +
        '" id="fc-box" tabindex="0" role="button" aria-label="Kartı çevir">' +
        '<div class="fc-q">' +
        esc(cur.q) +
        "</div>" +
        '<div class="fc-ipucu">Cevabı görmek için tıkla veya Boşluk (Space) tuşuna bas</div>' +
        '<div class="fc-a">' +
        esc(cur.a) +
        "</div>" +
        "</div>" +
        '<div class="tuslar" style="justify-content:space-between;align-items:center">' +
        '<div class="tuslar" style="margin-top:0">' +
        '<button type="button" class="tus" id="btn-fc-prev">← Önceki</button>' +
        '<button type="button" class="tus" id="btn-fc-flip">Çevir (Space)</button>' +
        '<button type="button" class="tus" id="btn-fc-next">Sonraki →</button>' +
        "</div>" +
        '<div class="tuslar" style="margin-top:0">' +
        '<button type="button" class="tus ok-led ' +
        (isKnown ? "basili" : "") +
        '" id="btn-fc-known"><span class="led"></span>Biliyorum ✓</button>' +
        '<button type="button" class="tus ' +
        (isRepeat ? "basili" : "") +
        '" id="btn-fc-repeat">Tekrar Et ↻</button>' +
        '<button type="button" class="tus" id="btn-fc-shuffle">Karıştır</button>' +
        "</div>" +
        "</div>" +
        "</div>"
      : '<div class="kart"><p class="dim">Bu filtrede henüz kart yok (ör. "Tekrar Et ↻" ile işaretlediklerin burada toplanır).</p></div>';

    app.innerHTML =
      '<section class="hero">' +
      '<span class="kicker">AKTİF HATIRLAMA · ' +
      cards.length +
      " KART</span>" +
      "<h1>Kavram &amp; Formül Kartları</h1>" +
      '<p class="ozet">Boşluk tuşuyla çevir, ← / → ile gez. Biliyorum: ' +
      appState.knownCards.length +
      "/" +
      cards.length +
      " · Tekrar işaretli: " +
      appState.repeatCards.length +
      ".</p>" +
      "</section>" +
      '<div class="tuslar" style="margin-bottom:16px">' +
      filterHtml +
      "</div>" +
      cardBodyHtml;

    app.querySelectorAll("button[data-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        cardUI.filter = btn.dataset.cat;
        cardUI.index = 0;
        cardUI.flipped = false;
        cardUI.order = null;
        renderKartlar(app);
      });
    });

    if (!cur) return;

    function flipCard() {
      cardUI.flipped = !cardUI.flipped;
      var box = document.getElementById("fc-box");
      if (box) box.classList.toggle("acik", cardUI.flipped);
    }

    function stepCard(delta) {
      if (!filtered.length) return;
      cardUI.index = (cardUI.index + delta + filtered.length) % filtered.length;
      cardUI.flipped = false;
      renderKartlar(app);
    }

    var fcBox = document.getElementById("fc-box");
    if (fcBox) fcBox.addEventListener("click", flipCard);

    var btnFlip = document.getElementById("btn-fc-flip");
    if (btnFlip) btnFlip.addEventListener("click", flipCard);

    var btnPrev = document.getElementById("btn-fc-prev");
    if (btnPrev) btnPrev.addEventListener("click", function () { stepCard(-1); });

    var btnNext = document.getElementById("btn-fc-next");
    if (btnNext) btnNext.addEventListener("click", function () { stepCard(1); });

    var btnKnown = document.getElementById("btn-fc-known");
    if (btnKnown) {
      btnKnown.addEventListener("click", function () {
        toggleInList(appState.knownCards, cur.id, true);
        toggleInList(appState.repeatCards, cur.id, false);
        saveState();
        stepCard(1);
      });
    }

    var btnRepeat = document.getElementById("btn-fc-repeat");
    if (btnRepeat) {
      btnRepeat.addEventListener("click", function () {
        toggleInList(appState.repeatCards, cur.id, true);
        toggleInList(appState.knownCards, cur.id, false);
        saveState();
        stepCard(1);
      });
    }

    var btnShuffle = document.getElementById("btn-fc-shuffle");
    if (btnShuffle) {
      btnShuffle.addEventListener("click", function () {
        var ids = filtered.map(function (c) { return c.id; });
        for (var k = ids.length - 1; k > 0; k--) {
          var j = Math.floor(Math.random() * (k + 1));
          var tmp = ids[k];
          ids[k] = ids[j];
          ids[j] = tmp;
        }
        cardUI.order = ids;
        cardUI.index = 0;
        cardUI.flipped = false;
        renderKartlar(app);
      });
    }

    activeKeyHandler = function (e) {
      var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space" || e.key === " ") {
        e.preventDefault();
        flipCard();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepCard(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepCard(-1);
      }
    };
    window.addEventListener("keydown", activeKeyHandler);
  }

  // ── 7. DENEME SINAVI (#/deneme) ─────────────────────────────────────────
  function startNewExam() {
    examUI.items = typeof window.buildExam === "function" ? window.buildExam() : [];
    examUI.startedAt = Date.now();
    examUI.elapsedSec = 0;
    examUI.graded = false;
    examUI.inputs = {};
    examUI.result = null;
  }

  function renderDeneme(app) {
    renderNav("deneme");

    if (!examUI.items) {
      app.innerHTML =
        '<section class="hero">' +
        '<span class="kicker">5 SÜTUNLU FİNAL SİMÜLASYONU</span>' +
        "<h1>Süreli Mukavemet I Deneme Sınavı</h1>" +
        '<p class="ozet">Her sütundan rastgele üretilen 5 soru (5 × 20 = 100 puan): Gerilme/Hooke, Burulma, Dişli Güç, Eğilme V–M ve Birleşik/Kayma.</p>' +
        '<div class="tuslar">' +
        '<button type="button" class="tus koyu" id="btn-start-exam"><span class="led"></span>Deneme Sınavını Başlat</button>' +
        "</div>" +
        "</section>" +
        '<section class="kart">' +
        '<div class="bolum-bas"><div><span class="no">SINAV KURALLARI</span><h2>Nasıl Değerlendirilir?</h2></div></div>' +
        '<ul class="liste">' +
        "<li>5 soru × 20 puan = 100 tam puan. Birden fazla boşluk içeren sorularda her doğru alan soru puanının eşit payını alır.</li>" +
        "<li>Ondalık ayraç olarak hem virgül (<code>12,5</code>) hem nokta (<code>12.5</code>) kabul edilir; standart %2,5 mühendislik toleransı uygulanır.</li>" +
        "<li>Sınavı bitirdiğinde tüm soruların adım adım çözümleri ve varsa yakalanan öğrenci tuzakları açılır.</li>" +
        "</ul>" +
        "</section>";

      var startBtn = document.getElementById("btn-start-exam");
      if (startBtn) {
        startBtn.addEventListener("click", function () {
          startNewExam();
          renderDeneme(app);
        });
      }
      return;
    }

    var items = examUI.items;
    if (!examUI.graded) {
      examUI.elapsedSec = Math.floor((Date.now() - examUI.startedAt) / 1000);
    }

    var questionsHtml = items
      .map(function (qItem, qIdx) {
        var resQ = examUI.result ? examUI.result.questions[qIdx] : null;
        var fieldsHtml = (qItem.fields || [])
          .map(function (f) {
            var key = qIdx + ":" + f.id;
            var val = examUI.inputs[key] !== undefined ? examUI.inputs[key] : "";
            var fRes = resQ ? resQ.fieldResults[f.id] : null;
            var inpCls = fRes ? (fRes.ok ? "ok" : "bad") : "";
            var fbCls = fRes ? (fRes.ok ? "ok" : "bad") : "";
            return (
              "<div>" +
              "<label>" +
              esc(f.label) +
              '<input type="text" inputmode="decimal" data-ekey="' +
              esc(key) +
              '" class="' +
              inpCls +
              '" value="' +
              esc(val) +
              '" ' +
              (examUI.graded ? "disabled" : "") +
              ' placeholder="' +
              (f.unit ? esc(f.unit) : "sayı") +
              '">' +
              "</label>" +
              '<div class="fb ' +
              fbCls +
              '">' +
              (fRes ? esc(fRes.msg) : "") +
              "</div>" +
              "</div>"
            );
          })
          .join("");

        var solHtml = examUI.graded
          ? '<div class="kart duz" style="margin-top:12px">' +
            '<div class="bolum-bas"><div><span class="no">ÇÖZÜM · ' +
            (resQ ? fmtNum(resQ.earned, 1) : "0") +
            " / " +
            qItem.puan +
            " PUAN</span><h3>Adım Adım Çözüm</h3></div></div>" +
            '<ul class="liste">' +
            (qItem.cozum || [])
              .map(function (line) {
                return "<li>" + esc(line) + "</li>";
              })
              .join("") +
            "</ul>" +
            "</div>"
          : "";

        return (
          '<section class="kart">' +
          '<div class="bolum-bas">' +
          '<div><span class="no">SORU ' +
          (qIdx + 1) +
          " · " +
          esc(qItem.etiket || "") +
          "</span><h2>" +
          esc(qItem.ad || qItem.title) +
          "</h2></div>" +
          '<span class="cip ' +
          (resQ ? (resQ.earned >= qItem.puan - 0.01 ? "yesil" : "kirmizi") : "mavi") +
          '">' +
          (resQ ? fmtNum(resQ.earned, 1) + " / " + qItem.puan + " Puan" : qItem.puan + " Puan") +
          "</span>" +
          "</div>" +
          "<p>" +
          qItem.soru +
          "</p>" +
          '<div class="girdi-izgara">' +
          fieldsHtml +
          "</div>" +
          solHtml +
          "</section>"
        );
      })
      .join("");

    var summaryHtml = examUI.graded && examUI.result
      ? '<section class="kart ' +
        (examUI.result.total >= 60 ? "ok-kart" : "tuzak-kart") +
        '">' +
        '<div class="bolum-bas">' +
        '<div><span class="no">SINAV SONUCU</span><h2>Toplam Puan: ' +
        fmtNum(examUI.result.total, 1) +
        " / 100</h2></div>" +
        '<span class="cip">' +
        "Süre: " +
        formatSec(examUI.elapsedSec) +
        "</span>" +
        "</div>" +
        "<p>" +
        (examUI.result.total >= 80
          ? "Harika! Sınav temposuna ve formül seçimine hakimsin."
          : examUI.result.total >= 50
          ? "İyi gidiyorsun; yanlış veya eksik kalan adımların çözümlerini inceleyip yeni bir deneme başlat."
          : "Eksik kalan sütunların konu anlatımına ve Hoca Sorularına (F1–F6) dönüp tekrar deneme çöz.") +
        "</p>" +
        "</section>"
      : "";

    app.innerHTML =
      '<section class="hero" style="padding-bottom:16px">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">' +
      "<div>" +
      '<span class="kicker">5 × 20 = 100 PUAN</span>' +
      "<h1>Deneme Sınavı</h1>" +
      "</div>" +
      '<div class="timer" id="exam-timer">' +
      formatSec(examUI.elapsedSec) +
      "</div>" +
      "</div>" +
      "</section>" +
      summaryHtml +
      questionsHtml +
      '<div class="tuslar">' +
      (!examUI.graded
        ? '<button type="button" class="tus koyu" id="btn-finish-exam"><span class="led"></span>Sınavı Bitir &amp; Puanla</button>'
        : "") +
      '<button type="button" class="tus" id="btn-new-exam">Yeni Deneme Başlat</button>' +
      "</div>";

    if (!examUI.graded) {
      activeTimer = setInterval(function () {
        examUI.elapsedSec = Math.floor((Date.now() - examUI.startedAt) / 1000);
        var tEl = document.getElementById("exam-timer");
        if (tEl) tEl.textContent = formatSec(examUI.elapsedSec);
      }, 1000);
    }

    app.querySelectorAll("input[data-ekey]").forEach(function (inp) {
      inp.addEventListener("input", function () {
        examUI.inputs[inp.dataset.ekey] = inp.value;
      });
    });

    var finishBtn = document.getElementById("btn-finish-exam");
    if (finishBtn) {
      finishBtn.addEventListener("click", function () {
        examUI.elapsedSec = Math.floor((Date.now() - examUI.startedAt) / 1000);
        var total = 0;
        var qResults = items.map(function (qItem, qIdx) {
          var fields = qItem.fields || [];
          var fieldResults = {};
          var okCount = 0;
          fields.forEach(function (f) {
            var key = qIdx + ":" + f.id;
            var raw = examUI.inputs[key] || "";
            var res = window.checkField(f, raw);
            fieldResults[f.id] = res;
            if (res.ok) okCount += 1;
          });
          var earned = fields.length > 0 ? (qItem.puan * okCount) / fields.length : 0;
          total += earned;
          return { earned: earned, fieldResults: fieldResults };
        });
        examUI.graded = true;
        examUI.result = { total: total, questions: qResults };
        renderDeneme(app);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    var newExamBtn = document.getElementById("btn-new-exam");
    if (newExamBtn) {
      newExamBtn.addEventListener("click", function () {
        startNewExam();
        renderDeneme(app);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  // ── 8. FORMÜL & KESİT (#/formul) ────────────────────────────────────────
  function renderFormul(app) {
    renderNav("formul");

    var sheet = window.FORMULA_SHEET || [];
    var profiles = window.PROFILES || { kesitler: [], wProfiller: [] };

    var subtabsHtml =
      '<div class="tuslar" style="margin-top:0;margin-bottom:18px">' +
      '<button type="button" class="tus ' +
      (formulUI.subtab === "sheet" ? "koyu" : "") +
      '" id="tab-formul-sheet">' +
      (formulUI.subtab === "sheet" ? '<span class="led"></span>' : "") +
      "Formül Kağıdı</button>" +
      '<button type="button" class="tus ' +
      (formulUI.subtab === "kesit" ? "koyu" : "") +
      '" id="tab-formul-kesit">' +
      (formulUI.subtab === "kesit" ? '<span class="led"></span>' : "") +
      "Kesit Tablosu &amp; Hesaplayıcı</button>" +
      '<button type="button" class="tus" id="btn-print-sheet">Yazdır / PDF</button>' +
      "</div>";

    var bodyHtml = "";
    if (formulUI.subtab === "sheet") {
      bodyHtml = sheet
        .map(function (sec) {
          var rows = (sec.maddeler || [])
            .map(function (m) {
              return (
                '<div class="formul-kutu" style="margin:8px 0">' +
                '<div class="f-bas">' +
                esc(m.ad) +
                "</div>" +
                "<div><strong>" +
                esc(m.formul) +
                "</strong></div>" +
                (m.not
                  ? '<div style="font-size:12.5px;color:#C5CBD3;margin-top:3px">' +
                    esc(m.not) +
                    "</div>"
                  : "") +
                "</div>"
              );
            })
            .join("");
          return (
            '<section class="kart">' +
            '<div class="bolum-bas"><div><span class="no">ÖZET</span><h2>' +
            esc(sec.baslik) +
            '</h2></div><span class="cip">' +
            esc(sec.alt) +
            "</span></div>" +
            rows +
            "</section>"
          );
        })
        .join("");
    } else {
      var kesitRows = (profiles.kesitler || [])
        .map(function (k) {
          return (
            "<tr>" +
            "<td><strong>" +
            esc(k.ad) +
            "</strong></td>" +
            '<td class="mono">' +
            esc(k.alan) +
            "</td>" +
            '<td class="mono">' +
            esc(k.I) +
            "</td>" +
            '<td class="mono">' +
            esc(k.W) +
            "</td>" +
            '<td class="mono">' +
            esc(k.J) +
            "</td>" +
            "<td>" +
            esc(k.not) +
            "</td>" +
            "</tr>"
          );
        })
        .join("");

      var wRows = (profiles.wProfiller || [])
        .map(function (w) {
          var isP6 = w.ad.indexOf("W200×22.5") !== -1;
          return (
            '<tr class="' +
            (isP6 ? "w-profil-highlight" : "") +
            '">' +
            "<td>" +
            esc(w.ad) +
            "</td>" +
            "<td>" +
            fmtNum(w.A_mm2, 0) +
            "</td>" +
            "<td>" +
            fmtNum(w.d_mm, 1) +
            "</td>" +
            "<td>" +
            fmtNum(w.bf_mm, 1) +
            "</td>" +
            "<td>" +
            fmtNum(w.tf_mm, 1) +
            "</td>" +
            "<td>" +
            fmtNum(w.tw_mm, 1) +
            "</td>" +
            "<td>" +
            fmtNum(w.Ix_e6, 1) +
            "</td>" +
            "<td>" +
            fmtNum(w.Sx_e3, 0) +
            "</td>" +
            '<td style="text-align:left;font-family:var(--sans)">' +
            esc(w.not) +
            "</td>" +
            "</tr>"
          );
        })
        .join("");

      bodyHtml =
        '<section class="kart">' +
        '<div class="bolum-bas">' +
        '<div><span class="no">CANLI ARAÇ</span><h2>Kesit I, W, J Hesaplayıcı</h2></div>' +
        '<span class="cip mavi">Girdi: mm → Çıktı: mm², mm³, mm⁴</span>' +
        "</div>" +
        '<div class="calc-grid">' +
        "<label>Kesit Tipi" +
        '<select id="calc-shape">' +
        '<option value="dikdortgen" ' + (formulUI.shape === "dikdortgen" ? "selected" : "") + ">Dikdörtgen (b × h)</option>" +
        '<option value="daire" ' + (formulUI.shape === "daire" ? "selected" : "") + ">Dolu Daire (Çap D)</option>" +
        '<option value="halka" ' + (formulUI.shape === "halka" ? "selected" : "") + ">Boşluklu Halka (Dış D, İç d)</option>" +
        '<option value="ucgen" ' + (formulUI.shape === "ucgen" ? "selected" : "") + ">Üçgen (Taban b, Yükseklik h)</option>" +
        "</select>" +
        "</label>" +
        '<div id="calc-inputs" style="display:contents"></div>' +
        "</div>" +
        '<div id="calc-results"></div>' +
        "</section>" +
        '<section class="kart">' +
        '<div class="bolum-bas"><div><span class="no">GEOMETRİ</span><h2>Temel Kesit Özellikleri (A, I, W, J)</h2></div></div>' +
        '<div class="scroll"><table class="tbl"><thead><tr><th>Kesit</th><th>Alan A</th><th>Atalet Momenti I</th><th>Mukavemet Momenti W</th><th>Polar J</th><th>Not</th></tr></thead><tbody>' +
        kesitRows +
        "</tbody></table></div>" +
        "</section>" +
        '<section class="kart">' +
        '<div class="bolum-bas"><div><span class="no">KATALOG · SON DERS P6</span><h2>W I-Profil Kesit Tablosu</h2></div><span class="cip kirmizi">W200×22.5 Vurgulu</span></div>' +
        '<div class="scroll"><table class="tbl num"><thead><tr><th>Profil</th><th>A (mm²)</th><th>d (mm)</th><th>b<sub>f</sub> (mm)</th><th>t<sub>f</sub> (mm)</th><th>t<sub>w</sub> (mm)</th><th>I<sub>x</sub> (×10⁶ mm⁴)</th><th>S<sub>x</sub> (×10³ mm³)</th><th style="text-align:left">Not</th></tr></thead><tbody>' +
        wRows +
        "</tbody></table></div>" +
        "</section>";
    }

    app.innerHTML =
      '<section class="hero">' +
      '<span class="kicker">SINAV MASASI · TEK BAKIŞTA</span>' +
      "<h1>Formül Kağıdı &amp; Kesit Tablosu</h1>" +
      '<p class="ozet">Tüm final formülleri, birim dönüşümleri, W200×22.5 profil verileri ve anlık I, W, J kesit hesaplayıcısı.</p>' +
      "</section>" +
      subtabsHtml +
      bodyHtml;

    var tabSheet = document.getElementById("tab-formul-sheet");
    var tabKesit = document.getElementById("tab-formul-kesit");
    var printBtn = document.getElementById("btn-print-sheet");

    if (tabSheet) {
      tabSheet.addEventListener("click", function () {
        formulUI.subtab = "sheet";
        renderFormul(app);
      });
    }
    if (tabKesit) {
      tabKesit.addEventListener("click", function () {
        formulUI.subtab = "kesit";
        renderFormul(app);
      });
    }
    if (printBtn) {
      printBtn.addEventListener("click", function () {
        window.print();
      });
    }

    if (formulUI.subtab === "kesit") {
      setupSectionCalculator();
    }
  }

  function setupSectionCalculator() {
    var shapeSel = document.getElementById("calc-shape");
    var inputsHost = document.getElementById("calc-inputs");
    var resHost = document.getElementById("calc-results");
    if (!shapeSel || !inputsHost || !resHost) return;

    function renderInputsForShape() {
      var sh = formulUI.shape;
      if (sh === "dikdortgen") {
        inputsHost.innerHTML =
          '<label>Genişlik b (mm)<input type="number" step="any" min="0" id="ci-1" value="100"></label>' +
          '<label>Yükseklik h (mm)<input type="number" step="any" min="0" id="ci-2" value="200"></label>';
      } else if (sh === "daire") {
        inputsHost.innerHTML =
          '<label>Çap D (mm)<input type="number" step="any" min="0" id="ci-1" value="60"></label>';
      } else if (sh === "halka") {
        inputsHost.innerHTML =
          '<label>Dış Çap D (mm)<input type="number" step="any" min="0" id="ci-1" value="80"></label>' +
          '<label>İç Çap d (mm)<input type="number" step="any" min="0" id="ci-2" value="50"></label>';
      } else {
        inputsHost.innerHTML =
          '<label>Taban b (mm)<input type="number" step="any" min="0" id="ci-1" value="120"></label>' +
          '<label>Yükseklik h (mm)<input type="number" step="any" min="0" id="ci-2" value="90"></label>';
      }
      inputsHost.querySelectorAll("input").forEach(function (inp) {
        inp.addEventListener("input", computeAndShow);
      });
      computeAndShow();
    }

    function computeAndShow() {
      var sh = formulUI.shape;
      var v1El = document.getElementById("ci-1");
      var v2El = document.getElementById("ci-2");
      var v1 = v1El ? parseUserNum(v1El.value) : NaN;
      var v2 = v2El ? parseUserNum(v2El.value) : NaN;

      var A = NaN;
      var I = NaN;
      var W = NaN;
      var WExtra = null;
      var J = null;
      var note = "";

      if (sh === "dikdortgen") {
        if (v1 > 0 && v2 > 0) {
          A = v1 * v2;
          I = (v1 * Math.pow(v2, 3)) / 12;
          W = (v1 * Math.pow(v2, 2)) / 6;
          note = "Enine kayma (TE): τ_max = 1,5·V/A";
        }
      } else if (sh === "daire") {
        if (v1 > 0) {
          A = (Math.PI * Math.pow(v1, 2)) / 4;
          I = (Math.PI * Math.pow(v1, 4)) / 64;
          W = (Math.PI * Math.pow(v1, 3)) / 32;
          J = (Math.PI * Math.pow(v1, 4)) / 32;
          note = "Yarıçap a = " + fmtNum(v1 / 2, 2) + " mm · J = 2·I";
        }
      } else if (sh === "halka") {
        if (v1 > 0 && v2 >= 0) {
          if (v2 >= v1) {
            resHost.innerHTML =
              '<div class="tuzak-uyari">İç çap d, dış çap D\'den küçük olmalıdır (d &lt; D).</div>';
            return;
          }
          A = (Math.PI * (Math.pow(v1, 2) - Math.pow(v2, 2))) / 4;
          I = (Math.PI * (Math.pow(v1, 4) - Math.pow(v2, 4))) / 64;
          W = (Math.PI * (Math.pow(v1, 4) - Math.pow(v2, 4))) / (32 * v1);
          J = (Math.PI * (Math.pow(v1, 4) - Math.pow(v2, 4))) / 32;
          note = "Doğru formül: W = π(D⁴ − d⁴) / (32·D)";
        }
      } else if (sh === "ucgen") {
        if (v1 > 0 && v2 > 0) {
          A = (v1 * v2) / 2;
          I = (v1 * Math.pow(v2, 3)) / 36;
          W = (v1 * Math.pow(v2, 2)) / 24;
          WExtra = (v1 * Math.pow(v2, 2)) / 12;
          note = "Ağırlık merkezi tabandan h/3 = " + fmtNum(v2 / 3, 2) + " mm yukarıda";
        }
      }

      if (!Number.isFinite(A) || !Number.isFinite(I)) {
        resHost.innerHTML =
          '<div class="kart duz" style="margin-top:12px"><p class="dim kucuk">Pozitif boyut değerleri girildiğinde alan, I, W ve J burada hesaplanır.</p></div>';
        return;
      }

      resHost.innerHTML =
        '<div class="calc-sonuc">' +
        '<div class="calc-metrik"><div class="cm-ad">Alan (A)</div><div class="cm-val">' +
        fmtNum(A, 2) +
        '</div><div class="cm-birim">mm²</div></div>' +
        '<div class="calc-metrik"><div class="cm-ad">Atalet (I<sub>z</sub>)</div><div class="cm-val">' +
        fmtNum(I, 1) +
        '</div><div class="cm-birim">mm⁴ (' +
        fmtNum(I / 1e6, 4) +
        " ×10⁶)</div></div>" +
        '<div class="calc-metrik"><div class="cm-ad">' +
        (WExtra !== null ? "W<sub>tepe</sub> / W<sub>taban</sub>" : "Mukavemet (W<sub>z</sub>)") +
        '</div><div class="cm-val">' +
        (WExtra !== null ? fmtNum(W, 1) + " / " + fmtNum(WExtra, 1) : fmtNum(W, 1)) +
        '</div><div class="cm-birim">mm³ (' +
        (WExtra !== null ? fmtNum(W / 1e3, 2) + " / " + fmtNum(WExtra / 1e3, 2) : fmtNum(W / 1e3, 2)) +
        " ×10³)</div></div>" +
        '<div class="calc-metrik"><div class="cm-ad">Polar (J)</div><div class="cm-val">' +
        (J !== null ? fmtNum(J, 1) : "—") +
        '</div><div class="cm-birim">' +
        (J !== null ? "mm⁴ (" + fmtNum(J / 1e6, 4) + " ×10⁶)" : "Dairesel değil") +
        "</div></div>" +
        "</div>" +
        (note ? '<p class="dim kucuk" style="margin-top:10px">' + esc(note) + "</p>" : "");
    }

    shapeSel.addEventListener("change", function () {
      formulUI.shape = shapeSel.value;
      renderInputsForShape();
    });

    renderInputsForShape();
  }

  // ── HASH ROUTER ─────────────────────────────────────────────────────────
  function route() {
    cleanupPage();
    var app = document.getElementById("app");
    if (!app) return;

    var hash = window.location.hash || "#/";
    var clean = hash.replace(/^#\/?/, "");
    var parts = clean ? clean.split("/") : [];
    var seg0 = parts[0] || "";
    var seg1 = parts[1] ? decodeURIComponent(parts[1]) : "";

    if (!seg0) {
      renderBasla(app);
    } else if (seg0 === "vize") {
      renderVize(app);
    } else if (seg0 === "konu") {
      renderKonu(seg1 || "k1", app);
    } else if (seg0 === "sorular") {
      renderSorular(app);
    } else if (seg0 === "soru") {
      if (seg1) renderSoru(seg1, app);
      else renderSorular(app);
    } else if (seg0 === "alistirma") {
      renderAlistirma(seg1 || null, app);
    } else if (seg0 === "kartlar") {
      renderKartlar(app);
    } else if (seg0 === "deneme") {
      renderDeneme(app);
    } else if (seg0 === "formul") {
      renderFormul(app);
    } else {
      renderBasla(app);
    }

    updateHeaderProgress();
    window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", route);
  window.addEventListener("DOMContentLoaded", function () {
    updateHeaderProgress();
    route();
  });
})();

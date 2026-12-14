(function () {
  'use strict';

  var STORAGE_KEY = 'dif_final_modelleme_v1';
  var activeSim = null;

  // =========================================================================
  // STATE & PERSISTENCE
  // =========================================================================
  function loadState() {
    var empty = { doneModels: {}, doneBuilders: {}, doneDrills: {}, knownCards: {} };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return empty;
      var parsed = JSON.parse(raw);
      return {
        doneModels: parsed.doneModels || {},
        doneBuilders: parsed.doneBuilders || {},
        doneDrills: parsed.doneDrills || {},
        knownCards: parsed.knownCards || {}
      };
    } catch (e) {
      return empty;
    }
  }

  var appState = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (e) {
      // ignore quota/private mode errors
    }
    updateProgressHeader();
  }

  function getModelsData() {
    return window.DIF_MODELS || { recipe: [], models: [], variations: [], dict: [], matrix: [], flashcards: [] };
  }

  function getBuilderData() {
    return window.DIF_BUILDER || { builders: [], rapidDrills: [], generators: [] };
  }

  function allModelItems() {
    var dm = getModelsData();
    return (dm.models || []).concat(dm.variations || []);
  }

  // =========================================================================
  // MATH & DOM HELPERS
  // =========================================================================
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function renderKatex(tex, displayMode) {
    if (window.katex && typeof window.katex.renderToString === 'function') {
      try {
        return window.katex.renderToString(tex, { throwOnError: false, displayMode: !!displayMode });
      } catch (e) {
        return '<code>' + escapeHtml(tex) + '</code>';
      }
    }
    return '<code>' + escapeHtml(tex) + '</code>';
  }

  function renderMathHTML(str) {
    if (str === null || str === undefined) return '';
    var s = String(str);
    var tokens = [];
    s = s.replace(/\$\$([\s\S]+?)\$\$/g, function (_, tex) {
      var idx = tokens.length;
      tokens.push(renderKatex(tex.trim(), true));
      return '\u0000MATH' + idx + '\u0000';
    });
    s = s.replace(/(?<!\\)\$([^$\n]+?)\$/g, function (_, tex) {
      var idx = tokens.length;
      tokens.push(renderKatex(tex.trim(), false));
      return '\u0000MATH' + idx + '\u0000';
    });
    s = escapeHtml(s).replace(/\\\$/g, '$');
    s = s.replace(/\u0000MATH(\d+)\u0000/g, function (_, i) {
      return tokens[Number(i)];
    });
    return s;
  }

  function destroyActiveSim() {
    if (activeSim && typeof activeSim.destroy === 'function') {
      try {
        activeSim.destroy();
      } catch (e) {
        // ignore cleanup error
      }
    }
    activeSim = null;
  }

  function updateProgressHeader() {
    var el = document.getElementById('ust-progress');
    if (!el) return;
    var items = allModelItems();
    var builders = getBuilderData().builders || [];
    var doneM = items.filter(function (m) { return !!appState.doneModels[m.id]; }).length;
    var doneB = builders.filter(function (b) { return !!appState.doneBuilders[b.id]; }).length;
    el.innerHTML = '<span class="dot"></span><span>' + doneM + '/' + items.length + ' konu · ' + doneB + '/' + builders.length + ' kurulum</span>';
  }

  function renderNav(routePath) {
    var nav = document.getElementById('nav');
    if (!nav) return;
    var links = [
      { href: '#/', label: 'Ana Sayfa', match: function (p) { return p === '/' || p === ''; } },
      { href: '#/model/duvar', label: 'Modeller', match: function (p) { return p.indexOf('/model') === 0; } },
      { href: '#/kur', label: 'Denklemi Kur', match: function (p) { return p.indexOf('/kur') === 0; } },
      { href: '#/pratik', label: 'Sınav Pratiği', match: function (p) { return p.indexOf('/pratik') === 0; } },
      { href: '#/kartlar', label: 'Sözlük & Kartlar', match: function (p) { return p.indexOf('/kartlar') === 0; } }
    ];
    nav.innerHTML = links.map(function (l) {
      return '<a href="' + l.href + '" class="' + (l.match(routePath) ? 'acik' : '') + '">' + l.label + '</a>';
    }).join('');
  }

  // =========================================================================
  // VIEW 1: ANA SAYFA (#/)
  // =========================================================================
  function renderHome(appEl) {
    var dm = getModelsData();
    var recipe = dm.recipe || [];
    var examFormat = dm.examFormat || [];
    var models = dm.models || [];
    var variations = dm.variations || [];

    var recipeHtml = recipe.map(function (r) {
      return [
        '<div class="recete-kart">',
        '  <div class="rk-no">ADIM ' + escapeHtml(r.no) + '</div>',
        '  <div class="rk-bas">' + escapeHtml(r.title) + '</div>',
        '  <div class="rk-metin">' + renderMathHTML(r.desc) + '</div>',
        '  <div class="rk-ornek">' + renderMathHTML(r.example) + '</div>',
        '</div>'
      ].join('');
    }).join('');

    function tileHtml(item) {
      var done = !!appState.doneModels[item.id];
      return [
        '<a class="fayans' + (done ? ' bitti' : '') + '" href="#/model/' + encodeURIComponent(item.id) + '">',
        '  <div class="ust-etiket"><span>' + escapeHtml(item.no) + ' · ' + escapeHtml(item.badge) + '</span></div>',
        '  <div class="bas">' + escapeHtml(item.title) + '</div>',
        '  <div class="acik">' + renderMathHTML(item.oneLiner) + '</div>',
        '  <div class="ma-math" style="margin-top:auto;background:var(--murekkep);color:#F7F2E6;border-radius:8px;padding:7px 10px;font-size:12px;overflow-x:auto;">' + renderMathHTML(item.odeSummary) + '</div>',
        '</a>'
      ].join('');
    }

    var examFormatHtml = examFormat.length > 0 ? [
      '<div class="bant"><h2>Hocanın Sınavda Soracağı 2 Tip</h2><span>Ders ses kayıtlarından · İkisi de finalde çıkacak</span></div>',
      '<div class="izgara-2">' + examFormat.map(function (ef) {
        return [
          '<div class="kart sezgi" style="margin:0;">',
          '  <div class="kicker" style="margin-bottom:6px;">' + escapeHtml(ef.tag) + '</div>',
          '  <h3 style="margin-top:0;">' + escapeHtml(ef.title) + '</h3>',
          '  <p class="kucuk">' + renderMathHTML(ef.body) + '</p>',
          '</div>'
        ].join('');
      }).join('') + '</div>'
    ].join('') : '';

    appEl.innerHTML = [
      '<section class="hero">',
      '  <div class="kicker">MAT 219 · FİNAL MODELLEME ATÖLYESİ</div>',
      '  <h1>Fiziksel olaydan <em>diferansiyel denkleme</em></h1>',
      '  <p class="ozet">Dersteki ' + models.length + ' ana mühendislik modelini ve hocanın sınavda çevirebileceği ' + variations.length + ' yakın varyasyonu tek bir 4 adımlı kalıpla, canlı fizik laboratuvarlarıyla ve adım adım denklem kurucusuyla kavra.</p>',
      '  <div class="tuslar">',
      '    <a class="tus koyu" href="#/model/duvar"><span class="led"></span>M1\'den Başla</a>',
      '    <a class="tus" href="#/kur"><span class="led"></span>Denklemi Sen Kur</a>',
      '    <a class="tus" href="#/pratik"><span class="led"></span>Sınav Pratiği</a>',
      '  </div>',
      '</section>',

      '<div class="bolum-bas">',
      '  <div><span class="no">TEK KALIP</span><h2>4 Adımda Modelleme Reçetesi</h2></div>',
      '  <span class="dim kucuk mono">Tüm ' + (models.length + variations.length) + ' problem aynı iskeletle çözülür</span>',
      '</div>',
      '<div class="recete-grid">' + recipeHtml + '</div>',
      examFormatHtml,

      '<div class="bant"><h2>' + models.length + ' Ana Ders Modeli</h2><span>Doğrudan ders notlarından · Simülasyon + Türetim + Örnek</span></div>',
      '<div class="izgara">' + models.map(tileHtml).join('') + '</div>',

      '<div class="bant"><h2>' + variations.length + ' Yakın Sınav Varyasyonu · Hoca değiştirip sorarsa?</h2><span>Aynı fizik yasası, tek değişen koşul</span></div>',
      '<div class="izgara">' + variations.map(tileHtml).join('') + '</div>'
    ].join('');
  }

  // =========================================================================
  // VIEW 2: MODEL / VARYASYON SAYFASI (#/model/<id>)
  // =========================================================================
  function renderModel(appEl, modelId) {
    var dm = getModelsData();
    var models = dm.models || [];
    var variations = dm.variations || [];
    var all = models.concat(variations);
    if (!all.length) {
      appEl.innerHTML = '<div class="kart">Model verisi bulunamadı.</div>';
      return;
    }
    var idx = all.findIndex(function (x) { return x.id === modelId; });
    if (idx < 0) idx = 0;
    var item = all[idx];
    var prevItem = idx > 0 ? all[idx - 1] : null;
    var nextItem = idx < all.length - 1 ? all[idx + 1] : null;

    function sidebarLink(x, isMobile) {
      var cls = [];
      if (x.id === item.id) cls.push('acik');
      if (appState.doneModels[x.id]) cls.push('bitti');
      if (isMobile) {
        return '<a href="#/model/' + encodeURIComponent(x.id) + '" class="' + cls.join(' ') + '">' + escapeHtml(x.no + ' ' + (x.shortTitle || x.title)) + '</a>';
      }
      return '<a href="#/model/' + encodeURIComponent(x.id) + '" class="' + cls.join(' ') + '"><span class="k-no">' + escapeHtml(x.no) + '</span><span>' + escapeHtml(x.shortTitle || x.title) + '</span></a>';
    }

    var stepsHtml = (item.steps || []).map(function (st) {
      return [
        '<div class="model-adim">',
        '  <div class="ma-ust"><span>' + escapeHtml(st.no + ' · ' + st.label) + '</span><strong>' + escapeHtml(st.title) + '</strong></div>',
        '  <div class="ma-body">' + renderMathHTML(st.body) + '</div>',
        '  <div class="ma-math">' + renderMathHTML(st.math) + '</div>',
        '</div>'
      ].join('');
    }).join('');

    var ex = item.example || { title: '', given: [], question: '', steps: [], result: '' };
    var givenHtml = (ex.given || []).map(function (g) {
      return '<span class="cip">' + renderMathHTML(g) + '</span>';
    }).join('');

    var exStepsHtml = (ex.steps || []).map(function (st, sIdx) {
      return [
        '<div class="adim" data-adim="' + sIdx + '">',
        '  <div class="adim-soru" data-i="' + (sIdx + 1) + '">' + renderMathHTML(st.q) + '</div>',
        '  <button type="button" class="tus kucuk adim-ac">Cevabı Gör</button>',
        '  <div class="adim-cevap">' + renderMathHTML(st.a) + '</div>',
        '</div>'
      ].join('');
    }).join('');

    var quizHtml = (item.quiz || []).map(function (q, qIdx) {
      var optsHtml = (q.opts || []).map(function (opt, oIdx) {
        return '<button type="button" class="mq-opt" data-q="' + qIdx + '" data-o="' + oIdx + '">' + renderMathHTML(opt) + '</button>';
      }).join('');
      return [
        '<div class="mq-soru" data-qidx="' + qIdx + '">',
        '  <div class="mq-q">' + (qIdx + 1) + '. ' + renderMathHTML(q.q) + '</div>',
        '  <div class="mq-opts">' + optsHtml + '</div>',
        '  <div class="mq-fb" hidden></div>',
        '</div>'
      ].join('');
    }).join('');

    var isDone = !!appState.doneModels[item.id];

    appEl.innerHTML = [
      '<div class="konu-serit">' + all.map(function (x) { return sidebarLink(x, true); }).join('') + '</div>',
      '<div class="konu-duzen">',
      '  <aside class="konu-sol">',
      '    <div class="grup-bas">' + models.length + ' Ana Ders Modeli</div>',
           models.map(function (x) { return sidebarLink(x, false); }).join(''),
      '    <div class="grup-bas">' + variations.length + ' Yakın Sınav Varyasyonu</div>',
           variations.map(function (x) { return sidebarLink(x, false); }).join(''),
      '  </aside>',
      '  <div class="konu-sag">',
      '    <div class="kicker">' + escapeHtml(item.no + ' · ' + item.badge) + '</div>',
      '    <h1 style="font-size:34px;margin-bottom:6px;">' + escapeHtml(item.title) + '</h1>',
      '    <div class="dim kucuk mono">' + escapeHtml(item.source || '') + '</div>',
      '    <div class="tek-cumle"><span class="etik">TEK CÜMLE</span>' + renderMathHTML(item.oneLiner) + '</div>',

      '    <div id="sim-mount"></div>',

      '    <div class="kart sezgi">',
      '      <h3>Fiziksel Sezgi</h3>',
      '      <p>' + renderMathHTML(item.intuition) + '</p>',
      '    </div>',

      '    <div class="bolum-bas" style="margin-top:20px;">',
      '      <div><span class="no">TÜRETİM</span><h2>Denklemi Nasıl Kurduk?</h2></div>',
      '      <span class="dim kucuk mono">4 adım · Dilim → Denge → Limit → Koşul</span>',
      '    </div>',
      '    <div class="model-adim-grid">' + stepsHtml + '</div>',

      '    <div class="kanca"><span class="etik">UNUTMA KANCASI</span>' + renderMathHTML(item.kanca) + '</div>',
      '    <div class="tuzak-kutu"><span class="etik">SINAV TUZAĞI</span>' + renderMathHTML(item.tuzak) + '</div>',

      '    <div class="kart">',
      '      <div class="bolum-bas">',
      '        <h3>' + escapeHtml(ex.title) + '</h3>',
      '        <button type="button" class="tus kucuk" id="btn-tum-adim">Tüm Adımları Aç</button>',
      '      </div>',
      '      <div class="cipler">' + givenHtml + '</div>',
      '      <p style="margin:10px 0 12px;"><strong>Soru:</strong> ' + renderMathHTML(ex.question) + '</p>',
             exStepsHtml,
      '      <div class="formul-kutu"><div class="f-bas">SONUÇ</div>' + renderMathHTML(ex.result) + '</div>',
             ex.slideNote ? '<p class="dim kucuk" style="margin-top:8px;">ℹ ' + renderMathHTML(ex.slideNote) + '</p>' : '',
      '    </div>',

      (item.quiz && item.quiz.length ? [
      '    <div class="mini-quiz">',
      '      <h3 style="margin-top:0;">Hızlı Mini Kontrol</h3>',
             quizHtml,
      '    </div>'
      ].join('') : ''),

      '    <div class="sayfa-gecis">',
      '      <label class="tamam-kutusu"><input type="checkbox" id="chk-model-done"' + (isDone ? ' checked' : '') + '> Bu konuyu bitirdim</label>',
      '      <a class="tus koyu" href="#/kur/' + encodeURIComponent(item.id) + '"><span class="led"></span>Denklemi kendin kur →</a>',
      '    </div>',
      '    <div class="sayfa-gecis" style="border-top:1px solid var(--cizgi);padding-top:14px;">',
             prevItem ? '<a class="tus kucuk" href="#/model/' + encodeURIComponent(prevItem.id) + '">← ' + escapeHtml(prevItem.no + ' · ' + (prevItem.shortTitle || prevItem.title)) + '</a>' : '<span></span>',
             nextItem ? '<a class="tus kucuk" href="#/model/' + encodeURIComponent(nextItem.id) + '">' + escapeHtml(nextItem.no + ' · ' + (nextItem.shortTitle || nextItem.title)) + ' →</a>' : '<span></span>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('');

    // Mount live simulation immediately
    var simContainer = document.getElementById('sim-mount');
    if (simContainer && window.DIF_SIMS) {
      activeSim = window.DIF_SIMS.mount(simContainer, item.simId, item.simPreset || {});
    }

    // Step reveal listeners
    appEl.querySelectorAll('.adim-ac').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var adim = btn.closest('.adim');
        if (adim) adim.classList.add('acik');
      });
    });

    var btnAll = document.getElementById('btn-tum-adim');
    if (btnAll) {
      var allOpen = false;
      btnAll.addEventListener('click', function () {
        allOpen = !allOpen;
        appEl.querySelectorAll('.adim').forEach(function (a) {
          a.classList.toggle('acik', allOpen);
        });
        btnAll.textContent = allOpen ? 'Adımları Kapat' : 'Tüm Adımları Aç';
      });
    }

    // Mini quiz listeners
    appEl.querySelectorAll('.mq-soru').forEach(function (qBox) {
      var qIdx = Number(qBox.getAttribute('data-qidx'));
      var qData = (item.quiz || [])[qIdx];
      if (!qData) return;
      var fbEl = qBox.querySelector('.mq-fb');
      qBox.querySelectorAll('.mq-opt').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var oIdx = Number(btn.getAttribute('data-o'));
          qBox.querySelectorAll('.mq-opt').forEach(function (b) {
            b.classList.remove('ok', 'bad');
          });
          var isRight = oIdx === qData.ans;
          btn.classList.add(isRight ? 'ok' : 'bad');
          if (!isRight) {
            var rightBtn = qBox.querySelector('.mq-opt[data-o="' + qData.ans + '"]');
            if (rightBtn) rightBtn.classList.add('ok');
          }
          fbEl.hidden = false;
          fbEl.className = 'mq-fb ' + (isRight ? 'ok' : 'bad');
          fbEl.innerHTML = '<strong>' + (isRight ? 'Doğru!' : 'Tekrar bak:') + '</strong> ' + renderMathHTML(qData.why);
        });
      });
    });

    // Completion toggle
    var chk = document.getElementById('chk-model-done');
    if (chk) {
      chk.addEventListener('change', function () {
        if (chk.checked) appState.doneModels[item.id] = true;
        else delete appState.doneModels[item.id];
        saveState();
        // Update active & mobile badges immediately
        appEl.querySelectorAll('.konu-sol a[href="#/model/' + item.id + '"], .konu-serit a[href="#/model/' + item.id + '"]').forEach(function (a) {
          a.classList.toggle('bitti', chk.checked);
        });
      });
    }
  }

  // =========================================================================
  // VIEW 3: DENKLEMİ SEN KUR (#/kur veya #/kur/<id>)
  // =========================================================================
  function renderBuilder(appEl, builderId) {
    var builders = getBuilderData().builders || [];
    if (!builders.length) {
      appEl.innerHTML = '<div class="kart">Denklem kurucu verisi bulunamadı.</div>';
      return;
    }
    var bIdx = builders.findIndex(function (b) { return b.id === builderId; });
    if (bIdx < 0) bIdx = 0;
    var b = builders[bIdx];
    var nextB = builders[(bIdx + 1) % builders.length];

    // Ephemeral interaction state for current builder session
    var stageIdx = 0;
    var solvedStages = {}; // { [idx]: true }
    var stageAttempts = {}; // { [idx]: { optIdx, ok, fb } }

    function draw() {
      var stages = b.stages || [];
      var curStage = stages[stageIdx] || stages[0];
      var allSolved = stages.length > 0 && stages.every(function (_, i) { return !!solvedStages[i]; });

      var topPills = builders.map(function (item) {
        var cls = ['kur-pill'];
        if (item.id === b.id) cls.push('aktif');
        if (appState.doneBuilders[item.id]) cls.push('bitti');
        return '<a href="#/kur/' + encodeURIComponent(item.id) + '" class="' + cls.join(' ') + '" style="text-decoration:none;">' + escapeHtml(item.badge + ' · ' + item.title) + '</a>';
      }).join('');

      var stageBar = stages.map(function (st, i) {
        var cls = ['kur-pill'];
        if (i === stageIdx && !allSolved) cls.push('aktif');
        if (solvedStages[i]) cls.push('bitti');
        return '<button type="button" class="' + cls.join(' ') + '" data-stage-jump="' + i + '">' + (i + 1) + '. ' + escapeHtml(st.title.replace(/^Adım\s*\d+\s*·\s*/i, '')) + '</button>';
      }).join('');

      var stageDone = !!solvedStages[stageIdx];
      var lastAttempt = stageAttempts[stageIdx];
      var optsHtml = (curStage.opts || []).map(function (opt, oIdx) {
        var cls = ['kur-opt'];
        if (stageDone) {
          cls.push('kilitli');
          if (opt.ok) cls.push('secili-ok');
        } else if (lastAttempt && lastAttempt.optIdx === oIdx && !lastAttempt.ok) {
          cls.push('secili-bad');
        }
        return '<button type="button" class="' + cls.join(' ') + '" data-opt="' + oIdx + '">' + renderMathHTML(opt.label) + '</button>';
      }).join('');

      var fbHtml = '';
      if (lastAttempt) {
        var fbText = String(lastAttempt.fb || '').trim();
        var hasPrefix = /^(Doğru|Yanlış|Dikkat|Tuzak|Harika|Süper)/i.test(fbText);
        fbHtml = '<div class="kur-fb ' + (lastAttempt.ok ? 'ok' : 'bad') + '">' +
          (hasPrefix ? '' : '<strong>' + (lastAttempt.ok ? 'Doğru!' : 'Dikkat:') + '</strong> ') +
          renderMathHTML(fbText) + '</div>';
      }

      var nextBtnHtml = '';
      if (stageDone && !allSolved && stageIdx < stages.length - 1) {
        nextBtnHtml = '<div class="tuslar"><button type="button" class="tus koyu" id="btn-next-stage"><span class="led"></span>Sonraki Adım (' + (stageIdx + 2) + '/' + stages.length + ') →</button></div>';
      }

      var resultHtml = '';
      if (allSolved) {
        resultHtml = [
          '<div class="kur-sonuc">',
          '  <div class="kur-rozet">✓ MODEL TAMAMLANDI · ' + escapeHtml(b.methodTag || 'Tam Kurulum') + '</div>',
          '  <p>Tebrikler! 4 adımı da doğru kurup denklemi ve sınır koşullarını eksiksiz birleştirdin:</p>',
          '  <div class="formul-kutu"><div class="f-bas">DİFERANSİYEL DENKLEM</div>' + renderMathHTML(b.finalOde) + '</div>',
          '  <div class="formul-kutu"><div class="f-bas">SINIR / BAŞLANGIÇ KOŞULLARI</div>' + renderMathHTML(b.finalBc) + '</div>',
          '  <div class="tuslar">',
          '    <a class="tus" href="#/kur/' + encodeURIComponent(nextB.id) + '">Sıradaki Modeli Kur (' + escapeHtml(nextB.title) + ') →</a>',
          '    <button type="button" class="tus koyu" id="btn-reset-builder">Tekrar Kur</button>',
          '    <a class="tus" href="#/model/' + encodeURIComponent(b.id) + '">Konu Anlatımına Git</a>',
          '  </div>',
          '</div>'
        ].join('');
      }

      appEl.innerHTML = [
        '<div class="bolum-bas">',
        '  <div><span class="no">İNTERAKTİF KURUCU</span><h1>Denklemi Sen Kur</h1></div>',
        '  <span class="dim kucuk mono">4 aşamada boş şablondan tam ODE kurulumu</span>',
        '</div>',
        '<div class="kur-adim-bar">' + topPills + '</div>',
        '<div class="kur-panel">',
        '  <div class="bolum-bas" style="margin-bottom:6px;">',
        '    <h2>' + escapeHtml(b.title) + '</h2>',
        '    <span class="cip kirmizi">' + escapeHtml(b.badge) + '</span>',
        '  </div>',
        '  <p style="margin-bottom:10px;">' + renderMathHTML(b.prompt) + '</p>',
           b.diagramSvg ? '<div class="kur-dia">' + b.diagramSvg + '</div>' : '',
        '  <div class="kur-adim-bar">' + stageBar + '</div>',
        '  <div class="kur-soru-kutu">',
        '    <div class="kicker" style="margin-bottom:4px;">' + escapeHtml(curStage.title) + '</div>',
        '    <div style="font-weight:600;margin-bottom:8px;">' + renderMathHTML(curStage.question) + '</div>',
        '    <div class="kur-secenekler">' + optsHtml + '</div>',
             fbHtml,
             nextBtnHtml,
        '  </div>',
           resultHtml,
        '</div>'
      ].join('');

      appEl.querySelectorAll('[data-stage-jump]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var target = Number(btn.getAttribute('data-stage-jump'));
          // Allow jumping to any already-solved stage or the frontier stage
          var firstUnsolved = stages.findIndex(function (_, i) { return !solvedStages[i]; });
          if (firstUnsolved === -1 || target <= firstUnsolved) {
            stageIdx = target;
            draw();
          }
        });
      });

      appEl.querySelectorAll('.kur-opt').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (solvedStages[stageIdx]) return;
          var oIdx = Number(btn.getAttribute('data-opt'));
          var opt = curStage.opts[oIdx];
          if (!opt) return;
          stageAttempts[stageIdx] = { optIdx: oIdx, ok: !!opt.ok, fb: opt.fb };
          if (opt.ok) {
            solvedStages[stageIdx] = true;
            var nowAll = stages.every(function (_, i) { return !!solvedStages[i]; });
            if (nowAll) {
              appState.doneBuilders[b.id] = true;
              saveState();
            }
          }
          draw();
        });
      });

      var nextBtn = document.getElementById('btn-next-stage');
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          if (stageIdx < stages.length - 1) {
            stageIdx += 1;
            draw();
          }
        });
      }

      var resetBtn = document.getElementById('btn-reset-builder');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          stageIdx = 0;
          solvedStages = {};
          stageAttempts = {};
          draw();
        });
      }
    }

    draw();
  }

  // =========================================================================
  // VIEW 4: SINAV PRATİĞİ & SORU ÜRETİCİ (#/pratik)
  // =========================================================================
  function renderPractice(appEl) {
    var bd = getBuilderData();
    var drills = bd.rapidDrills || [];
    var generators = bd.generators || [];

    var activeTab = 'drills'; // 'drills' | 'gen'
    var drillChoices = {}; // { [drillId]: optIdx }
    var genIdx = 0;
    var genInstance = generators[0] ? generators[0].make() : null;
    var userValues = {};
    var checkState = null; // null | { allOk, fields: { [key]: { ok, msg, isTrap } } }
    var showSolution = false;

    function draw() {
      var tabsHtml = [
        '<div class="sekme" style="display:inline-flex;margin:10px 0 16px;">',
        '  <button type="button" class="' + (activeTab === 'drills' ? 'acik' : '') + '" data-ptab="drills">A) Sadece Modelle (' + drills.length + ' Hızlı Senaryo)</button>',
        '  <button type="button" class="' + (activeTab === 'gen' ? 'acik' : '') + '" data-ptab="gen">B) Sayısal Varyasyon Üretici ("Yeni Soru Üret")</button>',
        '</div>'
      ].join('');

      var bodyHtml = '';
      if (activeTab === 'drills') {
        var rightCount = drills.filter(function (d) {
          var ch = drillChoices[d.id];
          return ch !== undefined && d.opts[ch] && d.opts[ch].ok;
        }).length;
        var answeredCount = Object.keys(drillChoices).length;

        var cardsHtml = drills.map(function (d, idx) {
          var chosen = drillChoices[d.id];
          var optsHtml = (d.opts || []).map(function (opt, oIdx) {
            var cls = ['mq-opt'];
            if (chosen !== undefined) {
              if (oIdx === chosen) cls.push(opt.ok ? 'ok' : 'bad');
              else if (opt.ok) cls.push('ok');
            }
            return '<button type="button" class="' + cls.join(' ') + '" data-drill="' + escapeHtml(d.id) + '" data-opt="' + oIdx + '">' + renderMathHTML(opt.text) + '</button>';
          }).join('');

          var fbHtml = '';
          if (chosen !== undefined && d.opts[chosen]) {
            var o = d.opts[chosen];
            var oFb = String(o.fb || '').trim();
            var oHasPrefix = /^(Doğru|Yanlış|Dikkat|Tuzak)/i.test(oFb);
            fbHtml = '<div class="mq-fb ' + (o.ok ? 'ok' : 'bad') + '">' +
              (oHasPrefix ? '' : '<strong>' + (o.ok ? 'Doğru!' : 'Dikkat:') + '</strong> ') +
              renderMathHTML(oFb) + '</div>';
          }

          return [
            '<div class="kart">',
            '  <div class="bolum-bas" style="margin-bottom:8px;">',
            '    <span class="cip mavi">' + (idx + 1) + '. ' + escapeHtml(d.tag) + '</span>',
            '  </div>',
            '  <p>' + renderMathHTML(d.scenario) + '</p>',
            '  <p style="margin-top:8px;"><strong>' + renderMathHTML(d.question) + '</strong></p>',
            '  <div class="mq-opts">' + optsHtml + '</div>',
               fbHtml,
            '</div>'
          ].join('');
        }).join('');

        bodyHtml = [
          '<div class="pratik-bar">',
          '  <div><strong>Hızlı Modelleme Skoru:</strong> <span class="mono">' + rightCount + ' / ' + drills.length + ' doğru</span> <span class="dim kucuk">(' + answeredCount + ' cevaplandı)</span></div>',
          '  <button type="button" class="tus kucuk" id="btn-reset-drills">Skoru Sıfırla</button>',
          '</div>',
          cardsHtml
        ].join('');
      } else {
        var gen = generators[genIdx];
        var genPills = generators.map(function (g, i) {
          return '<button type="button" class="kur-pill' + (i === genIdx ? ' aktif' : '') + '" data-gen-pick="' + i + '">' + escapeHtml(g.badge + ' · ' + g.title) + '</button>';
        }).join('');

        if (!gen || !genInstance) {
          bodyHtml = '<div class="kart">Soru üretici bulunamadı.</div>';
        } else {
          var fieldsHtml = (genInstance.fields || []).map(function (f) {
            var val = userValues[f.key] !== undefined ? userValues[f.key] : '';
            var st = checkState && checkState.fields[f.key];
            var inpCls = st ? (st.ok ? 'ok' : 'bad') : '';
            var fbHtml = '';
            if (st) {
              if (st.ok) {
                fbHtml = '<div class="fb ok">✓ Doğru! (Beklenen: ' + f.ans + ' ' + escapeHtml(f.unit) + ')</div>';
              } else if (st.isTrap) {
                fbHtml = '<div class="tuzak-uyari"><strong>Tuzak Yakalandı:</strong> ' + renderMathHTML(st.msg) + '</div>';
              } else {
                fbHtml = '<div class="fb bad">' + renderMathHTML(st.msg) + '</div>';
              }
            }
            return [
              '<div>',
              '  <label>' + escapeHtml(f.label) + ' <span class="mono dim">(' + escapeHtml(f.unit) + ')</span>',
              '    <input type="text" inputmode="decimal" class="' + inpCls + '" data-field="' + escapeHtml(f.key) + '" value="' + escapeHtml(val) + '" placeholder="Sayısal değer gir...">',
              '  </label>',
                 fbHtml,
              '</div>'
            ].join('');
          }).join('');

          var overallHtml = '';
          if (checkState) {
            overallHtml = '<div class="uret-sonuc ' + (checkState.allOk ? 'ok' : 'bad') + '">' +
              (checkState.allOk
                ? '<strong>Mükemmel!</strong> Tüm sayısal değerler tolerans içinde doğru.'
                : '<strong>Kontrol et:</strong> Hatalı veya boş alanlar var; kırmızı uyarılara bakabilir ya da aşağıdan çözümü açabilirsin.') +
              '</div>';
          }

          var solHtml = '';
          if (showSolution) {
            var stepsList = (genInstance.solutionSteps || []).map(function (s, i) {
              return '<div class="adim acik"><div class="adim-soru" data-i="' + (i + 1) + '">' + renderMathHTML(s) + '</div></div>';
            }).join('');
            solHtml = [
              '<div class="uret-adimlar">',
                 stepsList,
              '  <div class="formul-kutu"><div class="f-bas">ÖZET CEVAP</div>' + renderMathHTML(genInstance.summaryMath) + '</div>',
              '</div>'
            ].join('');
          }

          bodyHtml = [
            '<div class="kur-adim-bar">' + genPills + '</div>',
            '<div class="uret-kart">',
            '  <div class="bolum-bas">',
            '    <div><span class="no">' + escapeHtml(gen.badge) + '</span><h2>' + escapeHtml(gen.title) + '</h2></div>',
            '    <button type="button" class="tus kucuk" id="btn-new-nums">↻ Yeni Sayılarla Üret</button>',
            '  </div>',
            '  <p style="margin-bottom:12px;">' + renderMathHTML(genInstance.prompt) + '</p>',
            '  <div class="uret-girdi">' + fieldsHtml + '</div>',
            '  <div class="tuslar">',
            '    <button type="button" class="tus koyu" id="btn-check-gen"><span class="led"></span>Kontrol Et</button>',
            '    <button type="button" class="tus" id="btn-toggle-sol">' + (showSolution ? 'Çözümü Gizle' : 'Adım Adım Çözümü Gör') + '</button>',
            '  </div>',
               overallHtml,
               solHtml,
            '</div>'
          ].join('');
        }
      }

      appEl.innerHTML = [
        '<div class="bolum-bas">',
        '  <div><span class="no">SINAV HAZIRLIĞI</span><h1>Sınav Pratiği & Soru Üretici</h1></div>',
        '  <span class="dim kucuk mono">Model kurma refleksi + rastgele sayısal varyasyonlar</span>',
        '</div>',
        tabsHtml,
        bodyHtml
      ].join('');

      appEl.querySelectorAll('[data-ptab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeTab = btn.getAttribute('data-ptab');
          draw();
        });
      });

      // Drills listeners
      appEl.querySelectorAll('[data-drill]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var did = btn.getAttribute('data-drill');
          var oIdx = Number(btn.getAttribute('data-opt'));
          drillChoices[did] = oIdx;
          var drillObj = drills.find(function (d) { return d.id === did; });
          if (drillObj && drillObj.opts[oIdx] && drillObj.opts[oIdx].ok) {
            appState.doneDrills[did] = true;
            saveState();
          }
          draw();
        });
      });

      var resetDrillsBtn = document.getElementById('btn-reset-drills');
      if (resetDrillsBtn) {
        resetDrillsBtn.addEventListener('click', function () {
          drillChoices = {};
          draw();
        });
      }

      // Generator listeners
      appEl.querySelectorAll('[data-gen-pick]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          genIdx = Number(btn.getAttribute('data-gen-pick'));
          genInstance = generators[genIdx].make();
          userValues = {};
          checkState = null;
          showSolution = false;
          draw();
        });
      });

      appEl.querySelectorAll('[data-field]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          userValues[inp.getAttribute('data-field')] = inp.value;
        });
        inp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            var cb = document.getElementById('btn-check-gen');
            if (cb) cb.click();
          }
        });
      });

      var newNumsBtn = document.getElementById('btn-new-nums');
      if (newNumsBtn) {
        newNumsBtn.addEventListener('click', function () {
          genInstance = generators[genIdx].make();
          userValues = {};
          checkState = null;
          showSolution = false;
          draw();
        });
      }

      var toggleSolBtn = document.getElementById('btn-toggle-sol');
      if (toggleSolBtn) {
        toggleSolBtn.addEventListener('click', function () {
          showSolution = !showSolution;
          draw();
        });
      }

      var checkBtn = document.getElementById('btn-check-gen');
      if (checkBtn) {
        checkBtn.addEventListener('click', function () {
          var fieldsMap = {};
          var allOk = true;
          (genInstance.fields || []).forEach(function (f) {
            var raw = (userValues[f.key] || '').trim().replace(',', '.');
            var val = Number(raw);
            if (!raw || Number.isNaN(val)) {
              allOk = false;
              fieldsMap[f.key] = { ok: false, isTrap: false, msg: 'Lütfen geçerli bir sayı gir.' };
              return;
            }
            var tol = Math.max(f.tol || 0.05, Math.abs(f.ans) * 0.015);
            if (Math.abs(val - f.ans) <= tol) {
              fieldsMap[f.key] = { ok: true, isTrap: false, msg: '' };
              return;
            }
            allOk = false;
            var hitTrap = null;
            if (Array.isArray(f.traps)) {
              for (var t = 0; t < f.traps.length; t++) {
                try {
                  if (f.traps[t].check(val)) {
                    hitTrap = f.traps[t].msg;
                    break;
                  }
                } catch (e) {
                  // ignore trap check error
                }
              }
            }
            if (hitTrap) {
              fieldsMap[f.key] = { ok: false, isTrap: true, msg: hitTrap };
            } else {
              fieldsMap[f.key] = { ok: false, isTrap: false, msg: 'Beklenen değerden uzak (±' + Number(tol.toFixed(2)).toString().replace('.', ',') + ' ' + f.unit + '). Birim ve işareti kontrol et.' };
            }
          });
          checkState = { allOk: allOk, fields: fieldsMap };
          draw();
        });
      }
    }

    draw();
  }

  // =========================================================================
  // VIEW 5: SÖZLÜK, MATRİS & FLASHCARD'LAR (#/kartlar)
  // =========================================================================
  function renderCards(appEl) {
    var dm = getModelsData();
    var matrix = dm.matrix || [];
    var dict = dm.dict || [];
    var cards = dm.flashcards || [];

    var cats = ['Tümü'];
    cards.forEach(function (c) {
      if (c.cat && cats.indexOf(c.cat) === -1) cats.push(c.cat);
    });

    var activeCat = 'Tümü';
    var cardIdx = 0;
    var flipped = false;

    function getFiltered() {
      if (activeCat === 'Tümü') return cards;
      return cards.filter(function (c) { return c.cat === activeCat; });
    }

    function draw() {
      var matrixRows = matrix.map(function (m) {
        return [
          '<tr>',
          '  <td><strong>' + escapeHtml(m.model) + '</strong></td>',
          '  <td>' + renderMathHTML(m.slice) + '</td>',
          '  <td>' + renderMathHTML(m.law) + '</td>',
          '  <td>' + renderMathHTML(m.ode) + '</td>',
          '  <td>' + renderMathHTML(m.bc) + '</td>',
          '  <td>' + renderMathHTML(m.method) + '</td>',
          '</tr>'
        ].join('');
      }).join('');

      var dictRows = dict.map(function (d) {
        return [
          '<tr>',
          '  <td>' + renderMathHTML(d.phrase) + '</td>',
          '  <td>' + renderMathHTML(d.math) + '</td>',
          '  <td>' + renderMathHTML(d.note) + '</td>',
          '</tr>'
        ].join('');
      }).join('');

      var filtered = getFiltered();
      if (cardIdx >= filtered.length) cardIdx = 0;
      var cur = filtered[cardIdx];
      var knownTotal = cards.filter(function (c) { return !!appState.knownCards[c.id]; }).length;
      var pct = cards.length ? Math.round((knownTotal / cards.length) * 100) : 0;

      var catChips = cats.map(function (c) {
        return '<button type="button" class="kur-pill' + (c === activeCat ? ' aktif' : '') + '" data-cat="' + escapeHtml(c) + '">' + escapeHtml(c) + '</button>';
      }).join('');

      var deckHtml = '';
      if (cur) {
        var isKnown = !!appState.knownCards[cur.id];
        deckHtml = [
          '<div class="flash-sar">',
          '  <div class="bolum-bas" style="margin-bottom:6px;">',
          '    <span class="cip">' + escapeHtml(cur.cat) + '</span>',
          '    <span class="mono kucuk dim">Kart ' + (cardIdx + 1) + ' / ' + filtered.length + (isKnown ? ' · ✓ Bilindi' : '') + '</span>',
          '  </div>',
          '  <div class="fc' + (flipped ? ' acik' : '') + '" id="fc-card">',
          '    <div class="fc-q">' + renderMathHTML(cur.q) + '</div>',
          '    <div class="fc-ipucu">Cevabı görmek için karta tıkla</div>',
          '    <div class="fc-a">' + renderMathHTML(cur.a) + '</div>',
          '  </div>',
          '  <div class="tuslar" style="justify-content:space-between;">',
          '    <button type="button" class="tus kucuk" id="fc-prev">← Önceki</button>',
          '    <div style="display:flex;gap:8px;flex-wrap:wrap;">',
          '      <button type="button" class="tus kucuk ok-led" id="fc-know"><span class="led"></span>Bildim</button>',
          '      <button type="button" class="tus kucuk" id="fc-again"><span class="led"></span>Tekrarla</button>',
          '    </div>',
          '    <button type="button" class="tus kucuk" id="fc-next">Sonraki →</button>',
          '  </div>',
          '</div>'
        ].join('');
      }

      appEl.innerHTML = [
        '<div class="bolum-bas">',
        '  <div><span class="no">HIZLI REFERANS</span><h1>Sözlük, Matris & Flashcard\'lar</h1></div>',
        '  <span class="dim kucuk mono">Büyük resim · cümle çevirisi · aktif tekrar</span>',
        '</div>',

        '<div class="kart">',
        '  <h2>1. 5+1 Model Karşılaştırma Matrisi</h2>',
        '  <div class="scroll"><table class="tbl">',
        '    <thead><tr><th>Model</th><th>Dilim / Eleman</th><th>Fiziksel Yasa</th><th>Diferansiyel Denklem</th><th>Sınır Koşulu</th><th>Çözüm Yöntemi</th></tr></thead>',
        '    <tbody>' + matrixRows + '</tbody>',
        '  </table></div>',
        '</div>',

        '<div class="kart">',
        '  <h2>2. Soru Cümlesi → Matematik Çeviri Sözlüğü</h2>',
        '  <div class="scroll"><table class="tbl anla">',
        '    <thead><tr><th>Soru Cümlesi</th><th>Matematik Karşılığı</th><th>Not</th></tr></thead>',
        '    <tbody>' + dictRows + '</tbody>',
        '  </table></div>',
        '</div>',

        '<div class="kart">',
        '  <div class="bolum-bas">',
        '    <h2>3. ' + cards.length + ' Akıllı Flashcard</h2>',
        '    <button type="button" class="tus kucuk" id="fc-reset">Bilinenleri Sıfırla</button>',
        '  </div>',
        '  <div class="dim kucuk mono">Bilinen kart: ' + knownTotal + ' / ' + cards.length + ' (%' + pct + ')</div>',
        '  <div class="sayac-bar"><i style="width:' + pct + '%;"></i></div>',
        '  <div class="kur-adim-bar" style="margin-top:12px;">' + catChips + '</div>',
           deckHtml,
        '</div>'
      ].join('');

      appEl.querySelectorAll('[data-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeCat = btn.getAttribute('data-cat');
          cardIdx = 0;
          flipped = false;
          draw();
        });
      });

      var cardEl = document.getElementById('fc-card');
      if (cardEl) {
        cardEl.addEventListener('click', function () {
          flipped = !flipped;
          cardEl.classList.toggle('acik', flipped);
        });
      }

      var prevBtn = document.getElementById('fc-prev');
      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          if (!filtered.length) return;
          cardIdx = (cardIdx - 1 + filtered.length) % filtered.length;
          flipped = false;
          draw();
        });
      }

      var nextBtn = document.getElementById('fc-next');
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          if (!filtered.length) return;
          cardIdx = (cardIdx + 1) % filtered.length;
          flipped = false;
          draw();
        });
      }

      var knowBtn = document.getElementById('fc-know');
      if (knowBtn && cur) {
        knowBtn.addEventListener('click', function () {
          appState.knownCards[cur.id] = true;
          saveState();
          if (filtered.length) cardIdx = (cardIdx + 1) % filtered.length;
          flipped = false;
          draw();
        });
      }

      var againBtn = document.getElementById('fc-again');
      if (againBtn && cur) {
        againBtn.addEventListener('click', function () {
          delete appState.knownCards[cur.id];
          saveState();
          if (filtered.length) cardIdx = (cardIdx + 1) % filtered.length;
          flipped = false;
          draw();
        });
      }

      var resetFcBtn = document.getElementById('fc-reset');
      if (resetFcBtn) {
        resetFcBtn.addEventListener('click', function () {
          appState.knownCards = {};
          saveState();
          draw();
        });
      }
    }

    draw();
  }

  // =========================================================================
  // ROUTER
  // =========================================================================
  function parseRoute() {
    var hash = window.location.hash || '#/';
    if (hash.charAt(0) === '#') hash = hash.slice(1);
    if (!hash || hash.charAt(0) !== '/') hash = '/';
    var parts = hash.split('/').filter(Boolean);
    return { path: hash, parts: parts };
  }

  function route() {
    destroyActiveSim();
    var appEl = document.getElementById('app');
    if (!appEl) return;

    var r = parseRoute();
    var p0 = r.parts[0] || '';
    var p1 = r.parts[1] ? decodeURIComponent(r.parts[1]) : '';

    renderNav(r.path);
    updateProgressHeader();

    if (p0 === '') {
      renderHome(appEl);
    } else if (p0 === 'model') {
      renderModel(appEl, p1 || 'duvar');
    } else if (p0 === 'kur') {
      renderBuilder(appEl, p1 || 'duvar');
    } else if (p0 === 'pratik') {
      renderPractice(appEl);
    } else if (p0 === 'kartlar') {
      renderCards(appEl);
    } else {
      window.location.hash = '#/';
      return;
    }

    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', route);
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', route);
  } else {
    route();
  }
})();

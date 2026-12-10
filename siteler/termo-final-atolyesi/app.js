"use strict";

/* Termodinamik I Final Atölyesi — Ana Uygulama, Hash Router ve 8 Ekran
 * Sözleşme:
 * - window.TABLES, window.TermoMath (data-tables.js)
 * - window.VIZE_KOPRUSU, window.TOPICS (data-topics.js)
 * - window.PROBLEM_GROUPS, window.PROBLEMS (data-problems.js)
 * - window.CARDS, window.FORMULA_SHEET (data-cards.js)
 * - window.SIMS.mount(simId, el) -> cleanup() (sims.js)
 * - window.GENERATORS, window.checkField(field, raw), window.buildExam() (generators.js)
 */
(function () {
  const STORAGE_KEY = "termo-final-v1";

  const NAV_ITEMS = [
    { key: "basla", label: "Başla", href: "#/" },
    { key: "vize", label: "Vize Köprüsü", href: "#/vize" },
    { key: "konu", label: "Konular", href: "#/konu/k1" },
    { key: "sorular", label: "Hoca Soruları", href: "#/sorular" },
    { key: "alistirma", label: "Alıştırma", href: "#/alistirma" },
    { key: "kartlar", label: "Kartlar", href: "#/kartlar" },
    { key: "deneme", label: "Deneme", href: "#/deneme" },
    { key: "formul", label: "Formül & Tablo", href: "#/formul" }
  ];

  // Sayfa yaşam döngüsü temizliği
  let activeCleanups = [];
  let activeTimer = null;
  let activeKeyHandler = null;

  // Kartlar ekranı kalıcı olmayan gezinme durumu
  const cardUI = {
    filter: "Hepsi",
    index: 0,
    flipped: false,
    order: null
  };

  // Formül & Tablo ekranı alt sekme durumu
  const formulUI = {
    subtab: "sheet", // "sheet" | "tables"
    tableKey: "A4"
  };

  // Deneme sınavı oturum durumu
  const examUI = {
    items: null,
    startedAt: 0,
    elapsedSec: 0,
    graded: false,
    inputs: {},
    result: null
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
    const def = {
      doneTopics: [],
      doneProblems: [],
      knownCards: [],
      repeatCards: [],
      practiceSolved: 0
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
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

  let appState = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (_) {
      // Gizli sekme veya kota hatasında sessizce devam et
    }
    updateHeaderProgress();
  }

  function toggleInList(list, id, force) {
    const idx = list.indexOf(id);
    const shouldAdd = force !== undefined ? !!force : idx === -1;
    if (shouldAdd && idx === -1) list.push(id);
    if (!shouldAdd && idx !== -1) list.splice(idx, 1);
  }

  function getProblemsOrder() {
    const groups = window.PROBLEM_GROUPS || [];
    const ids = [];
    groups.forEach((g) => {
      (g.ids || []).forEach((id) => {
        if (window.PROBLEMS && window.PROBLEMS[id] && !ids.includes(id)) {
          ids.push(id);
        }
      });
    });
    if (window.PROBLEMS) {
      Object.keys(window.PROBLEMS).forEach((id) => {
        if (!ids.includes(id)) ids.push(id);
      });
    }
    return ids;
  }

  function updateHeaderProgress() {
    const el = document.getElementById("ust-progress");
    if (!el) return;
    const totalTopics = (window.TOPICS || []).length || 10;
    const totalProblems = window.PROBLEMS ? Object.keys(window.PROBLEMS).length : 20;
    el.innerHTML = `<span class="dot"></span> Konu ${appState.doneTopics.length}/${totalTopics} · Soru ${appState.doneProblems.length}/${totalProblems}`;
  }

  function renderNav(activeKey) {
    const nav = document.getElementById("nav");
    if (!nav) return;
    nav.innerHTML = NAV_ITEMS.map(
      (item) =>
        `<a href="${item.href}" class="${item.key === activeKey ? "acik" : ""}">${esc(item.label)}</a>`
    ).join("");
  }

  function mountSim(simId, containerEl) {
    if (!containerEl) return;
    if (window.SIMS && typeof window.SIMS.mount === "function") {
      try {
        const cleanup = window.SIMS.mount(simId, containerEl);
        if (typeof cleanup === "function") {
          activeCleanups.push(cleanup);
        }
      } catch (err) {
        containerEl.innerHTML = `<div class="kart duz"><p class="dim kucuk">Simülasyon (${esc(simId)}) başlatılamadı: ${esc(err.message)}</p></div>`;
      }
    } else {
      containerEl.innerHTML = `<div class="kart duz"><p class="dim kucuk">Simülasyon modülü (<code>${esc(simId)}</code>) henüz yüklenmedi.</p></div>`;
    }
  }

  function cleanupPage() {
    while (activeCleanups.length) {
      const fn = activeCleanups.pop();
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
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function fmtNum(v, d) {
    if (window.TermoMath && typeof window.TermoMath.fmt === "function") {
      return window.TermoMath.fmt(v, d);
    }
    if (!Number.isFinite(v)) return "—";
    return String(Number(v.toFixed(d === undefined ? 4 : d)));
  }

  // ── Yeniden Kullanılabilir Doğrusal İnterpolasyon Widget'ı ───────────────
  function renderInterpWidget(hostEl) {
    if (!hostEl) return;
    hostEl.innerHTML = `
      <div class="kart">
        <div class="bolum-bas">
          <div>
            <span class="no">ARAÇ · TABLO OKUMA</span>
            <h2>Canlı Doğrusal İnterpolasyon Hesaplayıcısı</h2>
          </div>
          <span class="cip mavi">y = y₁ + [(x − x₁)/(x₂ − x₁)] · (y₂ − y₁)</span>
        </div>
        <p class="dim kucuk">Tabloda aradığın sıcaklık veya basınç satırı iki değer arasında kalıyorsa komşu iki satırı gir; oran ve ara değer anında hesaplanır.</p>
        <div class="girdi-izgara">
          <label>Alt satır x₁
            <input type="number" step="any" data-interp="x1" value="350">
          </label>
          <label>Alt değer y₁
            <input type="number" step="any" data-interp="y1" value="350.49">
          </label>
          <label>Üst satır x₂
            <input type="number" step="any" data-interp="x2" value="360">
          </label>
          <label>Üst değer y₂
            <input type="number" step="any" data-interp="y2" value="360.58">
          </label>
          <label>Hedef x
            <input type="number" step="any" data-interp="x" value="354">
          </label>
        </div>
        <div class="formul-kutu" data-interp="out" style="margin-top:14px"></div>
      </div>
    `;

    const outEl = hostEl.querySelector('[data-interp="out"]');
    const inputs = Array.from(hostEl.querySelectorAll("input[data-interp]"));

    function calc() {
      const vals = {};
      inputs.forEach((inp) => {
        vals[inp.dataset.interp] = parseFloat(inp.value.replace(",", "."));
      });
      const { x1, y1, x2, y2, x } = vals;
      if (![x1, y1, x2, y2, x].every(Number.isFinite)) {
        outEl.innerHTML = `<div class="f-bas">SONUÇ</div>Geçerli sayılar girdiğinde ara değer burada görünür.`;
        return;
      }
      if (Math.abs(x2 - x1) < 1e-12) {
        outEl.innerHTML = `<div class="f-bas">UYARI</div>x₁ ve x₂ birbirine eşit olamaz (sıfıra bölme).`;
        return;
      }
      const ratio = (x - x1) / (x2 - x1);
      const y = window.TermoMath
        ? window.TermoMath.lin(x, x1, x2, y1, y2)
        : y1 + ratio * (y2 - y1);
      const minX = Math.min(x1, x2);
      const maxX = Math.max(x1, x2);
      const extrapNote =
        x < minX || x > maxX
          ? `<div style="color:#F6BE5C;font-size:12.5px;margin-top:4px">Not: Hedef x aralık dışında olduğu için ekstrapolasyon yapılıyor.</div>`
          : "";
      outEl.innerHTML = `
        <div class="f-bas">ADIM ADIM ORAN VE SONUÇ</div>
        <div>Oran: r = (${fmtNum(x)} − ${fmtNum(x1)}) / (${fmtNum(x2)} − ${fmtNum(x1)}) = <b>${fmtNum(ratio, 5)}</b></div>
        <div>Hesap: y = ${fmtNum(y1)} + ${fmtNum(ratio, 5)} · (${fmtNum(y2)} − ${fmtNum(y1)}) = <b>${fmtNum(y, 5)}</b></div>
        ${extrapNote}
      `;
    }

    inputs.forEach((inp) => inp.addEventListener("input", calc));
    calc();
  }

  // ── SVG Cihaz Şeması Çizici (13 cihaz tipi) ──────────────────────────────
  function renderDeviceSVG(diagram) {
    if (!diagram) return "";
    const cihaz = diagram.cihaz || "kap";
    const girdi = Array.isArray(diagram.girdi) ? diagram.girdi : [];
    const cikti = Array.isArray(diagram.cikti) ? diagram.cikti : [];
    const oklar = Array.isArray(diagram.oklar) ? diagram.oklar : [];
    const orta = diagram.orta || "";

    // Cihaz gövdesi merkez koordinatları: x=230..490, y=42..166 (merkez 360, 104)
    let geom = "";
    switch (cihaz) {
      case "kap":
        geom = `
          <rect x="275" y="48" width="170" height="114" rx="14" fill="#22272D" stroke="#8C96A3" stroke-width="4"/>
          <rect x="283" y="56" width="154" height="98" rx="9" fill="#181C21" stroke="#454E59" stroke-width="1.5"/>
          <circle cx="360" cy="36" r="11" fill="#181C21" stroke="#8C96A3" stroke-width="2"/>
          <line x1="360" y1="36" x2="366" y2="30" stroke="#FF2D20" stroke-width="2" stroke-linecap="round"/>
          <line x1="360" y1="47" x2="360" y2="48" stroke="#8C96A3" stroke-width="3"/>
        `;
        break;
      case "oda":
        geom = `
          <rect x="258" y="46" width="204" height="118" rx="6" fill="#181C21" stroke="#F6BE5C" stroke-width="3" stroke-dasharray="7 4"/>
          <rect x="266" y="54" width="188" height="102" rx="4" fill="#20252C" stroke="#5D6672" stroke-width="1.5"/>
          <circle cx="360" cy="92" r="18" fill="none" stroke="#6BC1F5" stroke-width="2"/>
          <ellipse cx="360" cy="80" rx="4" ry="10" fill="#6BC1F5" opacity="0.65"/>
          <ellipse cx="371" cy="98" rx="9" ry="4" transform="rotate(30 371 98)" fill="#6BC1F5" opacity="0.65"/>
          <ellipse cx="349" cy="98" rx="9" ry="4" transform="rotate(-30 349 98)" fill="#6BC1F5" opacity="0.65"/>
          <circle cx="360" cy="92" r="3.5" fill="#F2ECE0"/>
        `;
        break;
      case "piston":
        geom = `
          <path d="M275 46 L275 162 L445 162 L445 46" fill="#1A1E24" stroke="#8C96A3" stroke-width="3.5" stroke-linejoin="round"/>
          <rect x="278" y="88" width="164" height="71" fill="rgba(92,184,242,0.12)"/>
          <rect x="279" y="72" width="162" height="16" rx="2" fill="#5D6672" stroke="#C5CBD3" stroke-width="1.5"/>
          <line x1="360" y1="42" x2="360" y2="72" stroke="#C5CBD3" stroke-width="5"/>
          <path d="M360 36 L354 45 L366 45 Z" fill="#FF6B61"/>
        `;
        break;
      case "piston-engel":
        geom = `
          <path d="M275 44 L275 162 L445 162 L445 44" fill="#1A1E24" stroke="#8C96A3" stroke-width="3.5" stroke-linejoin="round"/>
          <polygon points="277,94 295,94 277,108" fill="#FF6B61"/>
          <polygon points="443,94 425,94 443,108" fill="#FF6B61"/>
          <rect x="278" y="108" width="164" height="51" fill="rgba(246,190,92,0.14)"/>
          <rect x="279" y="94" width="162" height="14" rx="2" fill="#5D6672" stroke="#C5CBD3" stroke-width="1.5"/>
          <line x1="360" y1="40" x2="360" y2="94" stroke="#C5CBD3" stroke-width="4.5"/>
        `;
        break;
      case "cevrim":
        geom = `
          <line x1="278" y1="156" x2="444" y2="156" stroke="#687380" stroke-width="1.8"/>
          <line x1="278" y1="156" x2="278" y2="48" stroke="#687380" stroke-width="1.8"/>
          <text x="268" y="54" fill="#9AA3AE" font-size="11" font-family="JetBrains Mono,monospace">P</text>
          <text x="448" y="160" fill="#9AA3AE" font-size="11" font-family="JetBrains Mono,monospace">V</text>
          <polygon points="304,64 416,136 304,136" fill="rgba(255,107,97,0.16)" stroke="#FF6B61" stroke-width="2.5" stroke-linejoin="round"/>
          <circle cx="304" cy="64" r="4" fill="#FFF"/>
          <circle cx="416" cy="136" r="4" fill="#FFF"/>
          <circle cx="304" cy="136" r="4" fill="#FFF"/>
          <text x="308" y="61" fill="#F2ECE0" font-size="11" font-family="JetBrains Mono,monospace">1</text>
          <text x="421" y="135" fill="#F2ECE0" font-size="11" font-family="JetBrains Mono,monospace">2</text>
          <text x="292" y="148" fill="#F2ECE0" font-size="11" font-family="JetBrains Mono,monospace">3</text>
        `;
        break;
      case "lule":
        geom = `
          <polygon points="268,54 452,82 452,126 268,154" fill="#22272D" stroke="#8C96A3" stroke-width="3" stroke-linejoin="round"/>
          <line x1="238" y1="104" x2="294" y2="104" stroke="#6BC1F5" stroke-width="2.5"/>
          <polygon points="294,104 285,99 285,109" fill="#6BC1F5"/>
          <line x1="426" y1="104" x2="486" y2="104" stroke="#FF6B61" stroke-width="3"/>
          <polygon points="486,104 475,98 475,110" fill="#FF6B61"/>
        `;
        break;
      case "boru":
        geom = `
          <rect x="260" y="72" width="200" height="64" fill="#22272D" stroke="#8C96A3" stroke-width="3"/>
          <line x1="234" y1="104" x2="275" y2="104" stroke="#6BC1F5" stroke-width="2.5"/>
          <polygon points="275,104 266,99 266,109" fill="#6BC1F5"/>
          <line x1="445" y1="104" x2="486" y2="104" stroke="#FF6B61" stroke-width="2.5"/>
          <polygon points="486,104 477,99 477,109" fill="#FF6B61"/>
          <path d="M312 104 L322 92 L332 116 L342 92 L352 116 L362 92 L372 116 L382 92 L392 104" fill="none" stroke="#F6BE5C" stroke-width="2.2"/>
        `;
        break;
      case "turbin":
        geom = `
          <polygon points="282,78 438,52 438,156 282,130" fill="#22272D" stroke="#8C96A3" stroke-width="3" stroke-linejoin="round"/>
          <line x1="242" y1="104" x2="282" y2="104" stroke="#6BC1F5" stroke-width="3"/>
          <polygon points="282,104 273,99 273,109" fill="#6BC1F5"/>
          <line x1="438" y1="104" x2="482" y2="104" stroke="#6BC1F5" stroke-width="3"/>
          <polygon points="482,104 473,99 473,109" fill="#6BC1F5"/>
          <line x1="360" y1="64" x2="360" y2="34" stroke="#5FE09E" stroke-width="4"/>
          <polygon points="360,26 353,37 367,37" fill="#5FE09E"/>
        `;
        break;
      case "kompresor":
        geom = `
          <polygon points="282,52 438,78 438,130 282,156" fill="#22272D" stroke="#8C96A3" stroke-width="3" stroke-linejoin="round"/>
          <line x1="242" y1="104" x2="282" y2="104" stroke="#6BC1F5" stroke-width="3"/>
          <polygon points="282,104 273,99 273,109" fill="#6BC1F5"/>
          <line x1="438" y1="104" x2="482" y2="104" stroke="#FF6B61" stroke-width="3"/>
          <polygon points="482,104 473,99 473,109" fill="#FF6B61"/>
          <line x1="360" y1="30" x2="360" y2="62" stroke="#F6BE5C" stroke-width="4"/>
          <polygon points="360,67 353,56 367,56" fill="#F6BE5C"/>
        `;
        break;
      case "vana":
        geom = `
          <line x1="246" y1="104" x2="328" y2="104" stroke="#8C96A3" stroke-width="10"/>
          <line x1="392" y1="104" x2="474" y2="104" stroke="#8C96A3" stroke-width="10"/>
          <polygon points="326,80 360,104 326,128" fill="#22272D" stroke="#FF6B61" stroke-width="2.5"/>
          <polygon points="394,80 360,104 394,128" fill="#22272D" stroke="#FF6B61" stroke-width="2.5"/>
          <line x1="360" y1="104" x2="360" y2="66" stroke="#C5CBD3" stroke-width="3"/>
          <line x1="344" y1="66" x2="376" y2="66" stroke="#C5CBD3" stroke-width="4" stroke-linecap="round"/>
        `;
        break;
      case "karisma":
        geom = `
          <rect x="296" y="54" width="128" height="100" rx="10" fill="#22272D" stroke="#8C96A3" stroke-width="3"/>
          <line x1="244" y1="78" x2="296" y2="78" stroke="#FF6B61" stroke-width="3.5"/>
          <polygon points="296,78 287,73 287,83" fill="#FF6B61"/>
          <line x1="244" y1="130" x2="296" y2="130" stroke="#6BC1F5" stroke-width="3.5"/>
          <polygon points="296,130 287,125 287,135" fill="#6BC1F5"/>
          <line x1="424" y1="104" x2="476" y2="104" stroke="#5FE09E" stroke-width="4"/>
          <polygon points="476,104 467,98 467,110" fill="#5FE09E"/>
        `;
        break;
      case "hx":
        geom = `
          <rect x="274" y="52" width="172" height="104" rx="12" fill="#22272D" stroke="#8C96A3" stroke-width="3"/>
          <path d="M244 80 L306 80 L324 128 L348 80 L372 128 L396 80 L414 128 L476 128" fill="none" stroke="#FF6B61" stroke-width="3"/>
          <line x1="244" y1="132" x2="274" y2="132" stroke="#6BC1F5" stroke-width="3"/>
          <line x1="446" y1="76" x2="476" y2="76" stroke="#6BC1F5" stroke-width="3"/>
          <polygon points="476,76 467,71 467,81" fill="#6BC1F5"/>
        `;
        break;
      case "tank":
        geom = `
          <line x1="244" y1="54" x2="476" y2="54" stroke="#6BC1F5" stroke-width="6"/>
          <line x1="360" y1="54" x2="360" y2="86" stroke="#6BC1F5" stroke-width="4"/>
          <circle cx="360" cy="70" r="8" fill="#181C21" stroke="#F6BE5C" stroke-width="2"/>
          <rect x="292" y="86" width="136" height="78" rx="12" fill="#22272D" stroke="#8C96A3" stroke-width="3"/>
          <rect x="298" y="92" width="124" height="66" rx="8" fill="#181C21" stroke="#454E59" stroke-width="1.5" stroke-dasharray="5 3"/>
        `;
        break;
      default:
        geom = `<rect x="280" y="54" width="160" height="100" rx="12" fill="#22272D" stroke="#8C96A3" stroke-width="3"/>`;
    }

    const girdiSvg = girdi
      .map(
        (txt, i) => `
      <rect x="14" y="${46 + i * 32}" width="206" height="26" rx="5" fill="#22272D" stroke="#323A42"/>
      <text x="24" y="${63 + i * 32}" fill="#6BC1F5" font-size="11.5" font-family="JetBrains Mono,monospace">${esc(txt)}</text>
    `
      )
      .join("");

    const ciktiSvg = cikti
      .map(
        (txt, i) => `
      <rect x="500" y="${46 + i * 32}" width="206" height="26" rx="5" fill="#22272D" stroke="#323A42"/>
      <text x="510" y="${63 + i * 32}" fill="#5FE09E" font-size="11.5" font-family="JetBrains Mono,monospace">${esc(txt)}</text>
    `
      )
      .join("");

    const oklarSvg = oklar
      .map((txt, i) => {
        const w = Math.min(260, Math.max(120, txt.length * 7.8 + 24));
        const totalW = oklar.length * 190;
        const startX = Math.max(20, 360 - totalW / 2);
        const x = oklar.length === 1 ? 360 - w / 2 : startX + i * 200;
        return `
        <rect x="${x}" y="176" width="${w}" height="24" rx="12" fill="#321918" stroke="#FF2D20" stroke-width="1.2"/>
        <text x="${x + w / 2}" y="192" text-anchor="middle" fill="#FF9891" font-size="11.5" font-family="JetBrains Mono,monospace">${esc(txt)}</text>
      `;
      })
      .join("");

    const halBadge =
      diagram.halYolu || diagram.not
        ? `<div class="kucuk" style="color:#DDD7CA;margin-top:8px;padding:7px 12px;border-radius:8px;background:#22272D;border:1px solid #323A42;width:100%;display:flex;gap:10px;align-items:center;flex-wrap:wrap">
             ${diagram.halYolu ? `<span class="cip kirmizi" style="margin:0">${esc(diagram.halYolu)} Diyagramı</span>` : ""}
             ${diagram.not ? `<span>${esc(diagram.not)}</span>` : ""}
           </div>`
        : "";

    return `
      <div class="dia" style="flex-direction:column;align-items:center">
        <svg viewBox="0 0 720 212" width="720" height="212" role="img" aria-label="${esc(orta || cihaz)} şeması">
          <rect x="0" y="0" width="720" height="212" rx="8" fill="#121519"/>
          <text x="16" y="28" fill="#9AA3AE" font-size="11" font-family="JetBrains Mono,monospace">GİRİŞ / BAŞLANGIÇ</text>
          <text x="502" y="28" fill="#9AA3AE" font-size="11" font-family="JetBrains Mono,monospace">ÇIKIŞ / SON HAL</text>
          ${girdiSvg}
          ${ciktiSvg}
          ${geom}
          <text x="360" y="22" text-anchor="middle" fill="#F2ECE0" font-size="12" font-weight="600" font-family="Archivo,sans-serif">${esc(orta)}</text>
          ${oklarSvg}
        </svg>
        ${halBadge}
      </div>
    `;
  }

  // ── 1. EKRAN: BAŞLA (#/) ─────────────────────────────────────────────────
  function renderHome(app) {
    renderNav("basla");
    const topics = window.TOPICS || [];
    const totalTopics = topics.length || 10;
    const totalProblems = window.PROBLEMS ? Object.keys(window.PROBLEMS).length : 20;
    const totalCards = (window.CARDS || []).length || 50;
    const pct = Math.round(
      ((appState.doneTopics.length + appState.doneProblems.length) /
        (totalTopics + totalProblems)) *
        100
    );

    const recete =
      (window.FORMULA_SHEET && window.FORMULA_SHEET.kararRecetesi) || [];

    const bolum3 = topics.filter((t, i) => i < 4);
    const bolum4 = topics.filter((t, i) => i >= 4);

    function topicTiles(list) {
      return list
        .map((t) => {
          const done = appState.doneTopics.includes(t.id);
          return `
          <a href="#/konu/${esc(t.id)}" class="fayans ${done ? "bitti" : ""}">
            <div class="ust-etiket"><span>${esc(t.no)} · ${esc(t.sayfa)}</span></div>
            <div class="bas">${esc(t.baslik)}</div>
            <div class="acik">${esc(t.kisa || t.tekCumle || "")}</div>
          </a>`;
        })
        .join("");
    }

    app.innerHTML = `
      <section class="hero">
        <span class="kicker">PAÜ MAKİNE MÜH. · BÖLÜM 3 & 4 (s.69–98)</span>
        <h1>Termodinamik I · <em>Final Atölyesi</em></h1>
        <p class="ozet">Dr. Gülay Yakar ders kitabının s.69–98 özeti, 20 adım adım çözümlü hoca sorusu ve 13 canlı fizik simülasyonu bir arada.</p>

        <div class="kart duz" style="margin-top:18px">
          <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px">
            <strong>Atölye İlerlemen (%${pct})</strong>
            <span class="mono kucuk dim">Konu ${appState.doneTopics.length}/${totalTopics} · Soru ${appState.doneProblems.length}/${totalProblems} · Bilinen Kart ${appState.knownCards.length}/${totalCards}</span>
          </div>
          <div class="sayac-bar"><i style="width:${pct}%"></i></div>
        </div>

        <div class="tuslar">
          <a class="tus koyu" href="#/konu/k1"><span class="led"></span>Konu 01'den Başla</a>
          <a class="tus" href="#/vize"><span class="led"></span>Vize Köprüsü</a>
          <a class="tus" href="#/sorular"><span class="led"></span>20 Hoca Sorusu</a>
          <a class="tus" href="#/deneme"><span class="led"></span>Deneme Sınavı</a>
        </div>
      </section>

      <section class="kart">
        <div class="bolum-bas">
          <div>
            <span class="no">KARAR AKIŞI · 6 ADIM</span>
            <h2>Sınavda hangi soruda hangi denklem?</h2>
          </div>
          <a class="tus kucuk" href="#/formul">Formül Kağıdını Aç →</a>
        </div>
        ${recete
          .map(
            (r) => `
          <div class="karar-adim">
            <div class="kn">${esc(r.adim)}</div>
            <div>
              <div><strong>${esc(r.soru)}</strong></div>
              <div class="dim kucuk">${esc(r.yon)}</div>
            </div>
          </div>`
          )
          .join("")}
      </section>

      <div class="bant">
        <h2>Bölüm 3 · Kapalı Sistemler (k1–k4)</h2>
        <span>s.69–80 · I. Yasa, Özgül Isılar, İdeal Gaz & Sıkıştırılmış Sıvı</span>
      </div>
      <div class="izgara">${topicTiles(bolum3)}</div>

      <div class="bant">
        <h2>Bölüm 4 · Kontrol Hacimleri (k5–k10)</h2>
        <span>s.81–98 · Süreklilik, SAAS Cihazları & Tank Dolumu</span>
      </div>
      <div class="izgara">${topicTiles(bolum4)}</div>
    `;
  }

  // ── 2. EKRAN: VİZE KÖPRÜSÜ (#/vize) ──────────────────────────────────────
  function renderVize(app) {
    renderNav("vize");
    const items = window.VIZE_KOPRUSU || [];

    app.innerHTML = `
      <section class="hero" style="margin-bottom:14px">
        <span class="kicker">TEMELLERİ TAZELE</span>
        <h1>Vize <em>Köprüsü</em></h1>
        <p class="ozet">Final konularına girmeden önce hal bulma, tablo seçimi, ideal gaz birimleri ve sınır işini canlı T-v kubbesi ve 4 kartla hatırla.</p>
      </section>

      <div id="vize-sim-top"></div>

      ${items
        .map(
          (v, idx) => `
        <article class="kart">
          <div class="bolum-bas">
            <div>
              <span class="no">TEMEL 0${idx + 1}</span>
              <h2>${esc(v.baslik)}</h2>
            </div>
          </div>
          <p>${esc(v.ozet)}</p>
          ${v.simId && v.simId !== "tv-kubbe" ? `<div id="vize-sim-${esc(v.id)}"></div>` : ""}
          <h3>Adım Adım Yol</h3>
          <ul class="liste">
            ${(v.adimlar || []).map((a) => `<li>${esc(a)}</li>`).join("")}
          </ul>
          ${
            v.ornek
              ? `<div class="kart ok-kart" style="margin:12px 0 8px"><strong>Örnek Uygulama:</strong> ${esc(v.ornek)}</div>`
              : ""
          }
          ${
            v.tuzak
              ? `<div class="kart tuzak-kart" style="margin:8px 0 0"><strong>Sınav Tuzağı:</strong> ${esc(v.tuzak)}</div>`
              : ""
          }
        </article>`
        )
        .join("")}

      <div id="vize-interp-host"></div>

      <div class="sayfa-gecis">
        <a class="tus" href="#/">← Başla</a>
        <a class="tus koyu" href="#/konu/k1"><span class="led"></span>Konu 01'e Geç →</a>
      </div>
    `;

    mountSim("tv-kubbe", document.getElementById("vize-sim-top"));

    items.forEach((v) => {
      if (v.simId && v.simId !== "tv-kubbe") {
        const simEl = document.getElementById(`vize-sim-${v.id}`);
        mountSim(v.simId, simEl);
      }
    });

    renderInterpWidget(document.getElementById("vize-interp-host"));
  }

  // ── 3. EKRAN: KONULAR (#/konular ve #/konu/:id) ──────────────────────────
  function renderTopic(app, topicId) {
    renderNav("konu");
    const topics = window.TOPICS || [];
    if (!topics.length) {
      app.innerHTML = `<div class="kart"><p>Konu verisi bulunamadı.</p></div>`;
      return;
    }

    const idx = Math.max(
      0,
      topics.findIndex((t) => t.id === topicId)
    );
    const t = topics[idx];
    const prevT = idx > 0 ? topics[idx - 1] : null;
    const nextT = idx < topics.length - 1 ? topics[idx + 1] : null;
    const isDone = appState.doneTopics.includes(t.id);

    const bolum3 = topics.filter((item, i) =>
      item.bolum ? item.bolum.includes("Bölüm 3") : i < 4
    );
    const bolum4 = topics.filter((item, i) =>
      item.bolum ? !item.bolum.includes("Bölüm 3") : i >= 4
    );

    function renderSidebarLinks(list) {
      return list
        .map((item) => {
          const cls = [
            item.id === t.id ? "acik" : "",
            appState.doneTopics.includes(item.id) ? "bitti" : ""
          ]
            .filter(Boolean)
            .join(" ");
          const shortNo = item.no ? item.no.replace("KONU ", "K") : item.id.toUpperCase();
          return `<a href="#/konu/${esc(item.id)}" class="${cls}"><span class="k-no">${esc(shortNo)}</span><span>${esc(item.kisaBaslik || item.baslik)}</span></a>`;
        })
        .join("");
    }

    const sidebarHtml = `
      <aside class="konu-sol" aria-label="Konu listesi">
        <div class="grup-bas">Bölüm 3 · Kapalı Sistemler</div>
        ${renderSidebarLinks(bolum3)}
        <div class="grup-bas">Bölüm 4 · Kontrol Hacimleri</div>
        ${renderSidebarLinks(bolum4)}
      </aside>
    `;

    const stripHtml = `
      <nav class="konu-serit" aria-label="Konular hızlı geçiş">
        ${topics
          .map((item) => {
            const cls = [
              item.id === t.id ? "acik" : "",
              appState.doneTopics.includes(item.id) ? "bitti" : ""
            ]
              .filter(Boolean)
              .join(" ");
            return `<a href="#/konu/${esc(item.id)}" class="${cls}">${esc(item.no.replace("KONU ", "K"))}</a>`;
          })
          .join("")}
      </nav>
    `;

    const mainSimId = t.anaSimId || (t.simIds && t.simIds[0]) || "";
    const extraLegacySims = !t.anaSimId && t.simIds && t.simIds.length > 1 ? t.simIds.slice(1) : [];

    // Görsel bloklar (t.bolumler) veya geriye dönük uyumlu yedek
    const bolumSimsToMount = [];
    let blocksHtml = "";
    if (Array.isArray(t.bolumler) && t.bolumler.length) {
      blocksHtml = t.bolumler
        .map((b, bIdx) => {
          if (b.tip === "kartlar") {
            return `
              <section style="margin:18px 0">
                ${b.baslik ? `<div class="bolum-bas"><h2>${esc(b.baslik)}</h2></div>` : ""}
                <div class="karsilastir">
                  ${(b.maddeler || [])
                    .map(
                      (m) => `
                    <div class="k-kutu">
                      ${m.etiket ? `<div class="k-etiket">${esc(m.etiket)}</div>` : ""}
                      <div class="k-bas">${esc(m.bas)}</div>
                      <p>${m.metin}</p>
                      ${m.formul ? `<div class="k-formul">${m.formul}</div>` : ""}
                    </div>`
                    )
                    .join("")}
                </div>
              </section>`;
          }
          if (b.tip === "zincir") {
            return `
              <section style="margin:18px 0">
                ${b.baslik ? `<div class="bolum-bas"><h2>${esc(b.baslik)}</h2></div>` : ""}
                <div class="zincir">
                  ${(b.adimlar || [])
                    .map(
                      (a) => `
                    <div class="z-adim">
                      <div class="zn">${esc(a.no)}</div>
                      <div class="zb">${esc(a.bas)}</div>
                      <div class="za">${a.metin}</div>
                    </div>`
                    )
                    .join("")}
                </div>
              </section>`;
          }
          if (b.tip === "kanca") {
            return `<div class="kanca"><span class="etik">KANCA</span> ${b.metin}</div>`;
          }
          if (b.tip === "sim" && b.simId) {
            const domId = `konu-bolum-sim-${bIdx}`;
            bolumSimsToMount.push({ simId: b.simId, domId });
            return `
              <section style="margin:18px 0">
                <div class="bolum-bas">
                  <h2>${esc(b.baslik || "Canlı Deney")}</h2>
                  ${b.gorev ? `<span class="cip mavi">${esc(b.gorev)}</span>` : ""}
                </div>
                <div id="${domId}"></div>
              </section>`;
          }
          return "";
        })
        .join("");
    } else if (t.olaySezgi || extraLegacySims.length) {
      blocksHtml = `
        ${
          t.olaySezgi
            ? `<section class="kart sezgi">
                 <h2>Olay ne?</h2>
                 ${t.olaySezgi.join("")}
                 ${t.nedenOnemli ? `<div class="kart ok-kart" style="margin-bottom:0"><strong>Neden önemli?</strong> ${esc(t.nedenOnemli)}</div>` : ""}
               </section>`
            : ""
        }
        ${extraLegacySims.map((sid) => `<div id="konu-sim-${esc(sid)}"></div>`).join("")}
      `;
    }

    const formulasHtml = (t.formuller || [])
      .map(
        (f) => `
        <div class="formul-kutu">
          <div class="f-bas">${esc(f.ad)}</div>
          <div><strong>${f.ifade}</strong></div>
          <div class="kucuk" style="color:#C5CBD3;margin-top:4px;font-family:var(--sans)">${f.aciklama}</div>
        </div>`
      )
      .join("");

    const durumlarHtml =
      t.durumlar && t.durumlar.length
        ? `
        <h3>Hangi durumda ne 0 olur?</h3>
        <div class="scroll">
          <table class="tbl">
            <thead>
              <tr><th>Durum</th><th>Sıfırlananlar</th><th>Kalan Denklem</th></tr>
            </thead>
            <tbody>
              ${t.durumlar
                .map(
                  (d) => `
                <tr>
                  <td><strong>${esc(d.durum)}</strong></td>
                  <td>${d.sifirlanan}</td>
                  <td class="mono">${d.kalan}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`
        : "";

    const trapsHtml =
      t.tuzaklar && t.tuzaklar.length
        ? `
        <section style="margin:18px 0">
          <div class="bolum-bas"><h2>Sınav Tuzakları</h2></div>
          ${t.tuzaklar
            .map(
              (z) =>
                `<div class="tuzak-kutu"><span class="etik">TUZAK</span> ${z}</div>`
            )
            .join("")}
        </section>`
        : "";

    const miniQuizHtml =
      Array.isArray(t.miniTest) && t.miniTest.length
        ? `
        <section class="mini-quiz" id="konu-mini-quiz">
          <div class="bolum-bas">
            <div>
              <span class="no">KENDİNİ YOKLA</span>
              <h2>Anladın mı? Mini Kontrol</h2>
            </div>
          </div>
          ${t.miniTest
            .map(
              (mq, qIdx) => `
            <div class="mq-soru" data-mq="${qIdx}">
              <div class="mq-q">${qIdx + 1}. ${mq.q}</div>
              <div class="mq-siklar">
                ${(mq.siklar || [])
                  .map(
                    (s, sIdx) =>
                      `<button type="button" class="mq-sik" data-qidx="${qIdx}" data-sidx="${sIdx}">${s}</button>`
                  )
                  .join("")}
              </div>
              <div class="mq-aciklama" hidden>${mq.aciklama}</div>
            </div>`
            )
            .join("")}
        </section>`
        : "";

    const relatedHtml = (t.ilgiliSorular || [])
      .map((pid) => {
        const p = window.PROBLEMS && window.PROBLEMS[pid];
        if (!p) return "";
        const solved = appState.doneProblems.includes(pid);
        return `
          <a href="#/soru/${esc(p.id)}" class="fayans ${solved ? "bitti" : ""}">
            <div class="ust-etiket"><span>${esc(p.no)} · ${esc(p.etiket)}</span></div>
            <div class="bas">${esc(p.baslik)}</div>
            <div class="acik">${esc(p.cevap)}</div>
          </a>`;
      })
      .join("");

    app.innerHTML = `
      ${stripHtml}
      <div class="konu-duzen">
        ${sidebarHtml}
        <div class="konu-sag">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:4px">
            <div>
              <span class="kicker">${esc(t.no)} · ${esc(t.sayfa)} · ${esc(t.bolum)}</span>
              <h1 style="font-size:30px;line-height:1.15;margin:4px 0 2px">${esc(t.baslik)}</h1>
            </div>
            <label class="tamam-kutusu">
              <input type="checkbox" id="topic-done-chk" ${isDone ? "checked" : ""}>
              <span>Anladım ✓</span>
            </label>
          </div>

          <div class="tek-cumle"><span class="etik">TEK CÜMLE</span> ${t.tekCumle || esc(t.kisa || "")}</div>

          ${
            mainSimId
              ? `${t.anaSimGorev ? `<div class="kucuk" style="margin:2px 0 6px;color:var(--ikincil)"><strong>Deney Görevi:</strong> ${t.anaSimGorev}</div>` : ""}
                 <div id="konu-ana-sim"></div>`
              : ""
          }

          ${blocksHtml}

          ${
            formulasHtml || durumlarHtml
              ? `<section class="kart" style="margin-top:18px">
                   <div class="bolum-bas">
                     <div>
                       <span class="no">FORMÜLLER & SIFIRLAMA</span>
                       <h2>${esc(t.formulBaslik || "Temel Denklemler")}</h2>
                     </div>
                   </div>
                   ${formulasHtml}
                   ${durumlarHtml}
                 </section>`
              : ""
          }

          ${trapsHtml}

          ${miniQuizHtml}

          <section style="margin-top:20px">
            <div class="bolum-bas">
              <div>
                <span class="no">PEKİŞTİRME</span>
                <h2>Bu Konunun Hoca Soruları</h2>
              </div>
            </div>
            <div class="izgara">${relatedHtml}</div>
          </section>

          <div class="sayfa-gecis">
            ${prevT ? `<a class="tus" href="#/konu/${esc(prevT.id)}">← ${esc(prevT.no)}</a>` : `<a class="tus" href="#/">← Başla</a>`}
            ${nextT ? `<a class="tus koyu" href="#/konu/${esc(nextT.id)}"><span class="led"></span>Sonraki: ${esc(nextT.no)} →</a>` : `<a class="tus koyu" href="#/sorular"><span class="led"></span>Tüm Hoca Soruları →</a>`}
          </div>
        </div>
      </div>
    `;

    // Ana simülasyonu bağla
    if (mainSimId) {
      mountSim(mainSimId, document.getElementById("konu-ana-sim"));
    }
    // Bölüm içi simülasyonları bağla
    bolumSimsToMount.forEach((bs) => {
      mountSim(bs.simId, document.getElementById(bs.domId));
    });
    // Eski şema yedek simülasyonları
    extraLegacySims.forEach((sid) => {
      mountSim(sid, document.getElementById(`konu-sim-${sid}`));
    });

    // Mini kontrol etkileşimi
    const mqHost = document.getElementById("konu-mini-quiz");
    if (mqHost && Array.isArray(t.miniTest)) {
      mqHost.querySelectorAll(".mq-sik").forEach((btn) => {
        btn.addEventListener("click", () => {
          const qIdx = Number(btn.dataset.qidx);
          const sIdx = Number(btn.dataset.sidx);
          const mq = t.miniTest[qIdx];
          if (!mq) return;
          const qBox = mqHost.querySelector(`.mq-soru[data-mq="${qIdx}"]`);
          if (!qBox) return;
          const allBtns = Array.from(qBox.querySelectorAll(".mq-sik"));
          allBtns.forEach((b, i) => {
            b.disabled = true;
            if (i === mq.dogru) b.classList.add("dogru");
          });
          if (sIdx !== mq.dogru) {
            btn.classList.add("yanlis");
          }
          const exp = qBox.querySelector(".mq-aciklama");
          if (exp) exp.hidden = false;
        });
      });
    }

    // Tamamlandı onay kutusu (hem sol menü hem mobil şeridi güncelle)
    const chk = document.getElementById("topic-done-chk");
    if (chk) {
      chk.addEventListener("change", () => {
        toggleInList(appState.doneTopics, t.id, chk.checked);
        saveState();
        const stripLink = app.querySelector(`.konu-serit a[href="#/konu/${t.id}"]`);
        if (stripLink) stripLink.classList.toggle("bitti", chk.checked);
        const sideLink = app.querySelector(`.konu-sol a[href="#/konu/${t.id}"]`);
        if (sideLink) sideLink.classList.toggle("bitti", chk.checked);
      });
    }
  }

  // ── 4. EKRAN: HOCA SORULARI (#/sorular ve #/soru/:id) ─────────────────────
  function renderProblemsList(app) {
    renderNav("sorular");
    const groups = window.PROBLEM_GROUPS || [];
    const problems = window.PROBLEMS || {};
    const total = Object.keys(problems).length;

    app.innerHTML = `
      <section class="hero">
        <span class="kicker">3 ÇÖZÜMLÜ PDF · 20 SORU</span>
        <h1>Hoca <em>Soruları</em></h1>
        <p class="ozet">Kapalı sistemler, açık sistemler ve mühendislik uygulamaları PDF'lerindeki tüm soruların sezgisel anlatımı, şemaları ve sınav kağıdı formatı.</p>
        <div class="cipler">
          <span class="cip yesil">Çözülen: ${appState.doneProblems.length} / ${total}</span>
        </div>
      </section>

      ${groups
        .map((g) => {
          const solvedCount = g.ids.filter((id) =>
            appState.doneProblems.includes(id)
          ).length;
          return `
          <div class="bant">
            <h2>${esc(g.baslik)}</h2>
            <span>${solvedCount} / ${g.ids.length} çözüldü</span>
          </div>
          <div class="izgara">
            ${g.ids
              .map((pid) => {
                const p = problems[pid];
                if (!p) return "";
                const done = appState.doneProblems.includes(pid);
                return `
                <a href="#/soru/${esc(p.id)}" class="fayans ${done ? "bitti" : ""}">
                  <div class="ust-etiket"><span>${esc(p.no)} · ${esc(p.etiket)}</span></div>
                  <div class="bas">${esc(p.baslik)}</div>
                  <div class="acik"><strong>Cevap:</strong> ${esc(p.cevap)}</div>
                </a>`;
              })
              .join("")}
          </div>`;
        })
        .join("")}
    `;
  }

  function renderProblemDetail(app, probId) {
    renderNav("sorular");
    const problems = window.PROBLEMS || {};
    const p = problems[probId];
    if (!p) {
      renderProblemsList(app);
      return;
    }

    const order = getProblemsOrder();
    const pos = order.indexOf(probId);
    const prevP = pos > 0 ? problems[order[pos - 1]] : null;
    const nextP = pos >= 0 && pos < order.length - 1 ? problems[order[pos + 1]] : null;
    const isDone = appState.doneProblems.includes(p.id);

    app.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px">
        <div class="tuslar" style="margin-top:0">
          <a class="tus kucuk" href="#/sorular">← Tüm Sorular</a>
          <a class="tus kucuk" href="#/konu/${esc(p.konuId)}">İlgili Konuya Dön</a>
        </div>
        <label class="tamam-kutusu">
          <input type="checkbox" id="prob-done-chk" ${isDone ? "checked" : ""}>
          <span>Çözdüm</span>
        </label>
      </div>

      <section class="hero" style="padding-top:4px">
        <div class="cipler">
          <span class="cip kirmizi">${esc(p.no)}</span>
          <span class="cip mavi">${esc(p.kaynak)}</span>
          <span class="cip">${esc(p.etiket)}</span>
        </div>
        <h1>${esc(p.baslik)}</h1>
      </section>

      <section class="kart">
        <div class="bolum-bas">
          <span class="no">SORU METNİ & ŞEMA</span>
          <span class="cip yesil">Sonuç: ${esc(p.cevap)}</span>
        </div>
        <p style="font-size:16.5px">${esc(p.soru)}</p>
        ${renderDeviceSVG(p.diagram)}
      </section>

      <section class="kart">
        <div class="bolum-bas">
          <div>
            <span class="no">ÇÖZÜM ÖNCESİ</span>
            <h2>Sorudan ne anlamalıyım?</h2>
          </div>
        </div>
        <div class="scroll">
          <table class="tbl anla">
            <tbody>
              ${(p.anla || [])
                .map(
                  (row) =>
                    `<tr><td>${esc(row[0])}</td><td>${esc(row[1])}</td></tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </section>

      <section class="kart sezgi">
        <div class="bolum-bas">
          <div>
            <span class="no">REFLEKS</span>
            <h2>Aklına nereden gelecek?</h2>
          </div>
        </div>
        <ul class="liste">
          ${(p.tetik || []).map((t) => `<li>${esc(t)}</li>`).join("")}
        </ul>
      </section>

      <section class="kart">
        <div class="bolum-bas">
          <div>
            <span class="no">REHBERLİ ÇÖZÜM</span>
            <h2>Adım adım çözüm</h2>
          </div>
          <button type="button" class="tus kucuk" id="toggle-all-steps">Tüm adımları aç / kapat</button>
        </div>
        <div id="steps-wrap">
          ${(p.adimlar || [])
            .map(
              (st, i) => `
            <div class="adim" data-step-idx="${i}">
              <div class="adim-soru" data-i="${i + 1}" style="cursor:pointer">${esc(st.q.replace(/^\d+\.\s*Adım[^:]*:\s*/i, ""))}</div>
              <button type="button" class="tus kucuk adim-ac">Adımı Aç</button>
              <div class="adim-cevap">${st.a}</div>
            </div>`
            )
            .join("")}
        </div>
      </section>

      <section class="kart">
        <div class="bolum-bas">
          <div>
            <span class="no">ÖZET FORMAT</span>
            <h2>Sınav kağıdına böyle yaz</h2>
          </div>
        </div>
        <div class="kagit-yaz">${esc((p.kagit || []).join("\n"))}</div>
      </section>

      <section class="kart tuzak-kart">
        <h3>Dikkat Edilecek Tuzaklar</h3>
        <ul class="liste">${(p.tuzaklar || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      </section>

      ${
        p.pdfNot
          ? `<section class="kart not-kart"><strong>PDF Fark / Şeffaflık Notu:</strong> ${esc(p.pdfNot)}</section>`
          : ""
      }

      <div class="sayfa-gecis">
        <div>
          ${prevP ? `<a class="tus" href="#/soru/${esc(prevP.id)}">← ${esc(prevP.no)}</a>` : ""}
          ${nextP ? `<a class="tus" href="#/soru/${esc(nextP.id)}">${esc(nextP.no)} →</a>` : ""}
        </div>
        ${
          p.genId
            ? `<a class="tus koyu" href="#/alistirma/${esc(p.genId)}"><span class="led"></span>Benzerini çöz →</a>`
            : ""
        }
      </div>
    `;

    // Çözdüm onay kutusu
    const chk = document.getElementById("prob-done-chk");
    if (chk) {
      chk.addEventListener("change", () => {
        toggleInList(appState.doneProblems, p.id, chk.checked);
        saveState();
      });
    }

    // Adım aç/kapat
    const stepsWrap = document.getElementById("steps-wrap");
    if (stepsWrap) {
      stepsWrap.querySelectorAll(".adim").forEach((adimEl) => {
        const btn = adimEl.querySelector(".adim-ac");
        const title = adimEl.querySelector(".adim-soru");
        const toggle = () => adimEl.classList.toggle("acik");
        if (btn) btn.addEventListener("click", toggle);
        if (title) title.addEventListener("click", toggle);
      });
    }

    const toggleAllBtn = document.getElementById("toggle-all-steps");
    if (toggleAllBtn && stepsWrap) {
      toggleAllBtn.addEventListener("click", () => {
        const all = Array.from(stepsWrap.querySelectorAll(".adim"));
        const anyClosed = all.some((el) => !el.classList.contains("acik"));
        all.forEach((el) => el.classList.toggle("acik", anyClosed));
      });
    }
  }

  // ── 5. EKRAN: ALIŞTIRMA (#/alistirma ve #/alistirma/:genId) ──────────────
  function renderPractice(app, genId) {
    renderNav("alistirma");
    const gens = window.GENERATORS || [];
    if (!gens.length) {
      app.innerHTML = `
        <section class="hero">
          <span class="kicker">SAYISAL PRATİK</span>
          <h1>Alıştırma <em>Atölyesi</em></h1>
        </section>
        <div class="kart"><p>Soru üretici modülü (<code>generators.js</code>) henüz yüklenmedi.</p></div>
      `;
      return;
    }

    const activeGen = gens.find((g) => g.id === genId) || gens[0];
    let currentInst = activeGen.make();
    let instanceCounted = false;

    const stripHtml = `
      <nav class="konu-serit" aria-label="Soru tipleri">
        ${gens
          .map(
            (g) =>
              `<a href="#/alistirma/${esc(g.id)}" class="${g.id === activeGen.id ? "acik" : ""}">${esc(g.baslik)}</a>`
          )
          .join("")}
      </nav>
    `;

    app.innerHTML = `
      <section class="hero">
        <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px">
          <div>
            <span class="kicker">RASTGELE SAYILI PRATİK · 10 TİP</span>
            <h1>Alıştırma <em>Atölyesi</em></h1>
          </div>
          <span class="cip yesil" id="practice-counter">Çözülen alıştırma: ${appState.practiceSolved}</span>
        </div>
      </section>

      ${stripHtml}

      <div id="practice-card-host"></div>
    `;

    const host = document.getElementById("practice-card-host");
    const counterEl = document.getElementById("practice-counter");

    function drawInstance() {
      instanceCounted = false;
      const fields = currentInst.fields || [];
      const cozum = currentInst.cozum || [];
      host.innerHTML = `
        <article class="kart">
          <div class="bolum-bas">
            <div>
              <span class="no">${esc(activeGen.etiket)}</span>
              <h2>${esc(activeGen.baslik)}</h2>
            </div>
            <a class="tus kucuk" href="#/konu/${esc(activeGen.konuId)}">Konu Notu →</a>
          </div>
          <p style="font-size:16.5px">${esc(currentInst.soru)}</p>
          ${
            currentInst.ipucu
              ? `<div style="margin-top:10px">
                   <button type="button" class="tus kucuk" id="prac-hint-btn">İpucu Göster</button>
                   <div class="kart not-kart" id="prac-hint-box" hidden style="margin-top:8px">${esc(currentInst.ipucu)}</div>
                 </div>`
              : ""
          }
          <div class="girdi-izgara" id="prac-fields">
            ${fields
              .map(
                (f) => `
              <label>${esc(f.label)} ${f.unit ? `<span class="dim">(${esc(f.unit)})</span>` : ""}
                <input type="text" inputmode="decimal" data-fkey="${esc(f.key)}" placeholder="Sayı gir...">
                <div class="fb" data-fb="${esc(f.key)}"></div>
              </label>`
              )
              .join("")}
          </div>
          <div id="prac-traps"></div>
          <div id="prac-ok-banner"></div>
          <div class="tuslar">
            <button type="button" class="tus koyu" id="prac-check"><span class="led"></span>Kontrol Et</button>
            <button type="button" class="tus" id="prac-new">Yeni Sayılarla Üret</button>
            <button type="button" class="tus" id="prac-sol-btn">Çözümü Göster</button>
          </div>
          <div class="kart duz" id="prac-sol-box" hidden style="margin-top:14px">
            <h3>Adım Adım Çözüm</h3>
            <ul class="liste">${cozum.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
          </div>
        </article>
      `;

      const hintBtn = document.getElementById("prac-hint-btn");
      const hintBox = document.getElementById("prac-hint-box");
      if (hintBtn && hintBox) {
        hintBtn.addEventListener("click", () => {
          hintBox.hidden = !hintBox.hidden;
        });
      }

      const solBtn = document.getElementById("prac-sol-btn");
      const solBox = document.getElementById("prac-sol-box");
      if (solBtn && solBox) {
        solBtn.addEventListener("click", () => {
          solBox.hidden = !solBox.hidden;
        });
      }

      function runCheck() {
        const checker =
          typeof window.checkField === "function"
            ? window.checkField
            : () => ({ state: "invalid", msg: "checkField bulunamadı" });
        const traps = [];
        let allOk = fields.length > 0;

        fields.forEach((f) => {
          const inp = host.querySelector(`input[data-fkey="${f.key}"]`);
          const fb = host.querySelector(`[data-fb="${f.key}"]`);
          const res = checker(f, inp ? inp.value : "");
          if (inp) {
            inp.classList.remove("ok", "bad");
            inp.classList.add(res.state === "ok" ? "ok" : "bad");
          }
          if (fb) {
            fb.className = "fb " + (res.state === "ok" ? "ok" : "bad");
            fb.textContent = res.msg || "";
          }
          if (res.state !== "ok") allOk = false;
          if (res.trap) traps.push(`${f.label}: ${res.trap}`);
        });

        const trapsBox = document.getElementById("prac-traps");
        if (trapsBox) {
          trapsBox.innerHTML = traps
            .map((t) => `<div class="tuzak-uyari"><strong>Hata Teşhisi:</strong> ${esc(t)}</div>`)
            .join("");
        }

        const okBanner = document.getElementById("prac-ok-banner");
        if (okBanner) {
          okBanner.innerHTML = allOk
            ? `<div class="kart ok-kart" style="margin-top:12px"><strong>Tebrikler!</strong> Tüm alanlar doğru hesaplandı.</div>`
            : "";
        }

        if (allOk && !instanceCounted) {
          instanceCounted = true;
          appState.practiceSolved += 1;
          saveState();
          if (counterEl) {
            counterEl.textContent = `Çözülen alıştırma: ${appState.practiceSolved}`;
          }
        }
      }

      const checkBtn = document.getElementById("prac-check");
      if (checkBtn) checkBtn.addEventListener("click", runCheck);

      host.querySelectorAll("input[data-fkey]").forEach((inp) => {
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            runCheck();
          }
        });
      });

      const newBtn = document.getElementById("prac-new");
      if (newBtn) {
        newBtn.addEventListener("click", () => {
          currentInst = activeGen.make();
          drawInstance();
        });
      }
    }

    drawInstance();
  }

  // ── 6. EKRAN: KARTLAR (#/kartlar) ────────────────────────────────────────
  function renderCards(app) {
    renderNav("kartlar");
    const allCards = window.CARDS || [];
    const cats = Array.from(new Set(allCards.map((c) => c.kat)));
    const filters = ["Hepsi", "Yalnız Yıldızlılar ★", "Tekrar Edilecekler", ...cats];

    function getFiltered() {
      let list = allCards.slice();
      if (cardUI.order) {
        const orderMap = new Map(cardUI.order.map((id, i) => [id, i]));
        list.sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
      }
      if (cardUI.filter === "Yalnız Yıldızlılar ★") {
        list = list.filter((c) => c.star);
      } else if (cardUI.filter === "Tekrar Edilecekler") {
        list = list.filter((c) => appState.repeatCards.includes(c.id));
      } else if (cardUI.filter !== "Hepsi") {
        list = list.filter((c) => c.kat === cardUI.filter);
      }
      return list;
    }

    function draw() {
      const list = getFiltered();
      if (cardUI.index >= list.length) cardUI.index = 0;
      if (cardUI.index < 0) cardUI.index = Math.max(0, list.length - 1);
      const card = list[cardUI.index] || null;
      const isKnown = card && appState.knownCards.includes(card.id);
      const isRepeat = card && appState.repeatCards.includes(card.id);

      app.innerHTML = `
        <section class="hero">
          <span class="kicker">50 KAVRAMSAL KART · s.69–98 TUZAKLARI</span>
          <h1>Sınav <em>Kartları</em></h1>
          <p class="ozet">Tıkla veya Boşluk (Space) tuşuyla cevabı çevir; Ok tuşlarıyla gez, bildiklerini işaretle.</p>
        </section>

        <div class="tuslar" style="margin-bottom:14px">
          ${filters
            .map(
              (f) =>
                `<button type="button" class="tus kucuk ${cardUI.filter === f ? "koyu" : ""}" data-cfilter="${esc(f)}"><span class="led"></span>${esc(f)}</button>`
            )
            .join("")}
        </div>

        <div class="flash-sar">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
            <span class="mono kucuk">Kart ${list.length ? cardUI.index + 1 : 0} / ${list.length}</span>
            <div class="cipler" style="margin:0">
              <span class="cip yesil">Biliyorum: ${appState.knownCards.length}/${allCards.length}</span>
              <span class="cip kirmizi">Tekrar: ${appState.repeatCards.length}</span>
            </div>
          </div>

          ${
            card
              ? `<div class="fc ${cardUI.flipped ? "acik" : ""}" id="fc-card" tabindex="0">
                   <div class="cipler" style="justify-content:center;margin-bottom:12px">
                     <span class="cip mavi">${esc(card.kat)}</span>
                     ${card.star ? `<span class="cip kirmizi">★ Yıldızlı Tuzak</span>` : ""}
                     ${isKnown ? `<span class="cip yesil">✓ Biliniyor</span>` : ""}
                     ${isRepeat ? `<span class="cip kirmizi">↻ Tekrar Listesinde</span>` : ""}
                   </div>
                   <div class="fc-q">${esc(card.q)}</div>
                   <div class="fc-ipucu">Cevabı açmak için tıkla veya Space tuşuna bas</div>
                   <div class="fc-a">${esc(card.a)}</div>
                 </div>`
              : `<div class="kart"><p>Bu filtrede kart kalmadı. Başka bir kategori seçebilirsin.</p></div>`
          }

          <div class="tuslar" style="justify-content:center;margin-top:16px">
            <button type="button" class="tus" id="fc-prev">← Önceki</button>
            <button type="button" class="tus ${isKnown ? "ok-led" : ""}" id="fc-know"><span class="led"></span>Biliyorum</button>
            <button type="button" class="tus ${isRepeat ? "basili" : ""}" id="fc-repeat"><span class="led"></span>Tekrar Gelsin</button>
            <button type="button" class="tus" id="fc-next">Sonraki →</button>
            <button type="button" class="tus" id="fc-shuffle">Karıştır</button>
          </div>
        </div>
      `;

      app.querySelectorAll("[data-cfilter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          cardUI.filter = btn.dataset.cfilter;
          cardUI.index = 0;
          cardUI.flipped = false;
          draw();
        });
      });

      const fcEl = document.getElementById("fc-card");
      if (fcEl) {
        fcEl.addEventListener("click", () => {
          cardUI.flipped = !cardUI.flipped;
          fcEl.classList.toggle("acik", cardUI.flipped);
        });
      }

      const prevBtn = document.getElementById("fc-prev");
      const nextBtn = document.getElementById("fc-next");
      const knowBtn = document.getElementById("fc-know");
      const repeatBtn = document.getElementById("fc-repeat");
      const shuffleBtn = document.getElementById("fc-shuffle");

      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          if (!list.length) return;
          cardUI.index = (cardUI.index - 1 + list.length) % list.length;
          cardUI.flipped = false;
          draw();
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          if (!list.length) return;
          cardUI.index = (cardUI.index + 1) % list.length;
          cardUI.flipped = false;
          draw();
        });
      }
      if (knowBtn && card) {
        knowBtn.addEventListener("click", () => {
          toggleInList(appState.knownCards, card.id, true);
          toggleInList(appState.repeatCards, card.id, false);
          saveState();
          if (list.length > 1) cardUI.index = (cardUI.index + 1) % list.length;
          cardUI.flipped = false;
          draw();
        });
      }
      if (repeatBtn && card) {
        repeatBtn.addEventListener("click", () => {
          toggleInList(appState.repeatCards, card.id, true);
          toggleInList(appState.knownCards, card.id, false);
          saveState();
          if (list.length > 1) cardUI.index = (cardUI.index + 1) % list.length;
          cardUI.flipped = false;
          draw();
        });
      }
      if (shuffleBtn) {
        shuffleBtn.addEventListener("click", () => {
          const ids = allCards.map((c) => c.id);
          for (let i = ids.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [ids[i], ids[j]] = [ids[j], ids[i]];
          }
          cardUI.order = ids;
          cardUI.index = 0;
          cardUI.flipped = false;
          draw();
        });
      }
    }

    activeKeyHandler = (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const list = getFiltered();
      if (!list.length) return;
      if (e.code === "Space") {
        e.preventDefault();
        cardUI.flipped = !cardUI.flipped;
        const fcEl = document.getElementById("fc-card");
        if (fcEl) fcEl.classList.toggle("acik", cardUI.flipped);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        cardUI.index = (cardUI.index + 1) % list.length;
        cardUI.flipped = false;
        draw();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        cardUI.index = (cardUI.index - 1 + list.length) % list.length;
        cardUI.flipped = false;
        draw();
      }
    };
    window.addEventListener("keydown", activeKeyHandler);

    draw();
  }

  // ── 7. EKRAN: DENEME SINAVI (#/deneme) ───────────────────────────────────
  function renderExam(app) {
    renderNav("deneme");

    function startNewExam() {
      if (typeof window.buildExam !== "function") {
        examUI.items = null;
        draw();
        return;
      }
      examUI.items = window.buildExam();
      examUI.startedAt = Date.now();
      examUI.elapsedSec = 0;
      examUI.graded = false;
      examUI.inputs = {};
      examUI.result = null;
      draw();
      startTimer();
    }

    function startTimer() {
      if (activeTimer !== null) clearInterval(activeTimer);
      if (!examUI.items || examUI.graded) return;
      activeTimer = setInterval(() => {
        examUI.elapsedSec = Math.floor((Date.now() - examUI.startedAt) / 1000);
        const tEl = document.getElementById("exam-timer");
        if (tEl) tEl.textContent = formatSec(examUI.elapsedSec);
      }, 1000);
    }

    function gradeExam() {
      if (!examUI.items) return;
      if (activeTimer !== null) {
        clearInterval(activeTimer);
        activeTimer = null;
      }
      examUI.elapsedSec = Math.floor((Date.now() - examUI.startedAt) / 1000);
      examUI.graded = true;

      const checker =
        typeof window.checkField === "function"
          ? window.checkField
          : () => ({ state: "invalid", msg: "checkField yok" });

      let totalScore = 0;
      const details = examUI.items.map((item, qIdx) => {
        const fields = (item.inst && item.inst.fields) || [];
        let okCount = 0;
        const fieldResults = fields.map((f) => {
          const val = examUI.inputs[`${qIdx}:${f.key}`] || "";
          const res = checker(f, val);
          if (res.state === "ok") okCount += 1;
          return { field: f, res };
        });
        const qScore = fields.length ? (okCount / fields.length) * (item.puan || 20) : 0;
        totalScore += qScore;
        return { qScore, fieldResults };
      });

      examUI.result = { totalScore, details };
      draw();
    }

    function draw() {
      const canBuild = typeof window.buildExam === "function";

      if (!examUI.items) {
        app.innerHTML = `
          <section class="hero">
            <span class="kicker">ZAMANLI SİMÜLASYON · 5 × 20 = 100 PUAN</span>
            <h1>Final <em>Deneme Sınavı</em></h1>
            <p class="ozet">Her soru 20 puandır. Süre tutulur, sınavı bitirdiğinde otomatik puanlama, hata/tuzak teşhisi ve adım adım çözümler açılır.</p>
          </section>
          <div class="kart">
            ${
              canBuild
                ? `<p>Hazırsan kronometreyi başlatıp 5 yeni rastgele sorudan oluşan final denemesini çözebilirsin.</p>
                   <div class="tuslar">
                     <button type="button" class="tus koyu" id="exam-start-btn"><span class="led"></span>Yeni 5 Soruluk Final Denemesi Başlat</button>
                   </div>`
                : `<p>Sınav üretici modülü (<code>generators.js</code>) henüz yüklenmedi.</p>`
            }
          </div>
        `;
        const startBtn = document.getElementById("exam-start-btn");
        if (startBtn) startBtn.addEventListener("click", startNewExam);
        return;
      }

      const res = examUI.result;
      const summaryBanner =
        examUI.graded && res
          ? `
          <div class="kart ${res.totalScore >= 60 ? "ok-kart" : "tuzak-kart"}">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
              <div>
                <span class="no" style="font:600 12px var(--mono)">SINAV SONUCU</span>
                <h2 style="margin:2px 0 0">Toplam Puan: ${fmtNum(res.totalScore, 1)} / 100</h2>
              </div>
              <span class="cip mavi">Geçen Süre: ${formatSec(examUI.elapsedSec)}</span>
            </div>
          </div>`
          : "";

      app.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px">
          <div>
            <span class="kicker">DENEME SINAVI · 5 SORU</span>
            <h1 style="margin:4px 0 0">Final Denemesi</h1>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <div class="timer" id="exam-timer">${formatSec(examUI.elapsedSec)}</div>
            <button type="button" class="tus" id="exam-restart-btn">Yeni 5 Soruluk Final Denemesi Başlat</button>
          </div>
        </div>

        ${summaryBanner}

        ${examUI.items
          .map((item, qIdx) => {
            const inst = item.inst || {};
            const fields = inst.fields || [];
            const qDetail = res && res.details[qIdx];
            const traps = [];

            const fieldsHtml = fields
              .map((f, fIdx) => {
                const k = `${qIdx}:${f.key}`;
                const val = examUI.inputs[k] || "";
                const fRes = qDetail && qDetail.fieldResults[fIdx].res;
                const cls = fRes ? (fRes.state === "ok" ? "ok" : "bad") : "";
                if (fRes && fRes.trap) traps.push(`${f.label}: ${fRes.trap}`);
                return `
                  <label>${esc(f.label)} ${f.unit ? `<span class="dim">(${esc(f.unit)})</span>` : ""}
                    <input type="text" inputmode="decimal" data-ekey="${esc(k)}" value="${esc(val)}" class="${cls}" ${examUI.graded ? "disabled" : ""} placeholder="Cevap...">
                    <div class="fb ${cls}">${fRes ? esc(fRes.msg || "") : ""}</div>
                  </label>`;
              })
              .join("");

            const solHtml = examUI.graded
              ? `
                ${traps.map((t) => `<div class="tuzak-uyari"><strong>Tuzak Teşhisi:</strong> ${esc(t)}</div>`).join("")}
                <div class="kart duz" style="margin-top:12px">
                  <strong>Adım Adım Çözüm:</strong>
                  <ul class="liste">${(inst.cozum || []).map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
                </div>`
              : "";

            return `
              <article class="kart">
                <div class="bolum-bas">
                  <div>
                    <span class="no">SORU ${qIdx + 1} / 5 · ${esc(item.puan)} PUAN</span>
                    <h2>${esc(item.baslik)}</h2>
                  </div>
                  <div class="cipler" style="margin:0">
                    <span class="cip">${esc(item.etiket)}</span>
                    ${qDetail ? `<span class="cip ${qDetail.qScore >= item.puan ? "yesil" : "kirmizi"}">${fmtNum(qDetail.qScore, 1)} / ${item.puan} p</span>` : ""}
                  </div>
                </div>
                <p>${esc(inst.soru)}</p>
                <div class="girdi-izgara">${fieldsHtml}</div>
                ${solHtml}
              </article>`;
          })
          .join("")}

        <div class="tuslar">
          ${
            !examUI.graded
              ? `<button type="button" class="tus koyu" id="exam-grade-btn"><span class="led"></span>Sınavı Bitir ve Puanla</button>`
              : `<button type="button" class="tus koyu" id="exam-restart-btn-2"><span class="led"></span>Yeni Deneme Başlat</button>`
          }
        </div>
      `;

      app.querySelectorAll("input[data-ekey]").forEach((inp) => {
        inp.addEventListener("input", () => {
          examUI.inputs[inp.dataset.ekey] = inp.value;
        });
      });

      const gradeBtn = document.getElementById("exam-grade-btn");
      if (gradeBtn) gradeBtn.addEventListener("click", gradeExam);

      const restartBtn = document.getElementById("exam-restart-btn");
      if (restartBtn) restartBtn.addEventListener("click", startNewExam);

      const restartBtn2 = document.getElementById("exam-restart-btn-2");
      if (restartBtn2) restartBtn2.addEventListener("click", startNewExam);
    }

    draw();
    if (examUI.items && !examUI.graded) {
      startTimer();
    }
  }

  // ── 8. EKRAN: FORMÜL & TABLOLAR (#/formul) ──────────────────────────────
  function renderFormulaTables(app) {
    renderNav("formul");
    const fs = window.FORMULA_SHEET || {};
    const T = window.TABLES || {};

    const TABLE_DEFS = [
      { key: "A1", label: "Tablo A-1 (Gazlar)" },
      { key: "A2a", label: "Tablo A-2a (300 K)" },
      { key: "A2b", label: "Tablo A-2b (Hava/H₂)" },
      { key: "A4", label: "Tablo A-4 (Su T)" },
      { key: "A5", label: "Tablo A-5 (Su P)" },
      { key: "A6", label: "Tablo A-6 (Kızgın Su)" },
      { key: "R134a", label: "Tablo A-11/12/13 (R-134a)" },
      { key: "A17", label: "Tablo A-17 (Hava h, u)" }
    ];

    function renderSelectedTable(key) {
      if (key === "A1" && Array.isArray(T.A1)) {
        return `
          <h3>Tablo A-1 · İdeal Gazların Mol Kütlesi, Gaz Sabiti ve Kritik Nokta Değerleri</h3>
          <div class="scroll"><table class="tbl num">
            <thead><tr><th>Gaz</th><th>Formül</th><th>M (kg/kmol)</th><th>R (kJ/kg·K)</th><th>T_kr (K)</th><th>P_kr (MPa)</th></tr></thead>
            <tbody>${T.A1.map((r) => `<tr><td><strong>${esc(r.ad)}</strong></td><td>${esc(r.formul)}</td><td>${r.M}</td><td>${r.R}</td><td>${r.Tkr}</td><td>${r.Pkr}</td></tr>`).join("")}</tbody>
          </table></div>`;
      }
      if (key === "A2a" && T.A2a) {
        return `
          <h3>Tablo A-2a · Oda Sıcaklığında (300 K) İdeal Gaz Özgül Isıları</h3>
          <div class="scroll"><table class="tbl num">
            <thead><tr><th>Gaz</th><th>R (kJ/kg·K)</th><th>c_p (kJ/kg·K)</th><th>c_v (kJ/kg·K)</th><th>k = c_p/c_v</th><th>Not</th></tr></thead>
            <tbody>${Object.entries(T.A2a).map(([g, d]) => `<tr><td><strong>${esc(g)}</strong></td><td>${d.R}</td><td>${d.cp}</td><td>${d.cv}</td><td>${d.k}</td><td style="text-align:left;font-family:var(--sans)">${esc(d.not)}</td></tr>`).join("")}</tbody>
          </table></div>`;
      }
      if (key === "A2b") {
        const renderSub = (title, obj) =>
          obj
            ? `<h3>${title}</h3><div class="scroll"><table class="tbl num">
                 <thead><tr><th>T (K)</th><th>c_p (kJ/kg·K)</th><th>c_v (kJ/kg·K)</th><th>k</th></tr></thead>
                 <tbody>${Object.entries(obj).map(([k, a]) => `<tr><td><strong>${k}</strong></td><td>${a[0]}</td><td>${a[1]}</td><td>${a[2]}</td></tr>`).join("")}</tbody>
               </table></div>`
            : "";
        return (
          renderSub("Tablo A-2b · Hava (Çeşitli Sıcaklıklarda)", T.A2b_Hava) +
          renderSub("Tablo A-2b · Hidrojen H₂ (Çeşitli Sıcaklıklarda)", T.A2b_H2)
        );
      }
      if (key === "A4" && T.A4) {
        return `
          <h3>Tablo A-4 · Doymuş Su — Sıcaklık Tablosu</h3>
          <div class="scroll"><table class="tbl num">
            <thead><tr><th>T (°C)</th><th>P_doy (kPa)</th><th>v_f</th><th>v_g</th><th>u_f</th><th>u_fg</th><th>u_g</th><th>h_f</th><th>h_fg</th><th>h_g</th></tr></thead>
            <tbody>${Object.entries(T.A4).map(([t, a]) => `<tr><td><strong>${t}</strong></td>${a.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody>
          </table></div>`;
      }
      if (key === "A5" && T.A5) {
        return `
          <h3>Tablo A-5 · Doymuş Su — Basınç Tablosu</h3>
          <div class="scroll"><table class="tbl num">
            <thead><tr><th>P (kPa)</th><th>T_doy (°C)</th><th>v_f</th><th>v_g</th><th>u_f</th><th>u_fg</th><th>u_g</th><th>h_f</th><th>h_fg</th><th>h_g</th></tr></thead>
            <tbody>${Object.entries(T.A5).map(([p, a]) => `<tr><td><strong>${p}</strong></td>${a.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody>
          </table></div>`;
      }
      if (key === "A6" && T.A6) {
        return `
          <h3>Tablo A-6 · Kızgın Su Buharı</h3>
          <div class="izgara-2">
            ${Object.entries(T.A6)
              .map(
                ([p, rows]) => `
              <div class="kart duz" style="margin:6px 0">
                <strong>P = ${p} kPa (${Number(p) >= 1000 ? Number(p) / 1000 + " MPa" : p + " kPa"})</strong>
                <div class="scroll"><table class="tbl num">
                  <thead><tr><th>T (°C)</th><th>v (m³/kg)</th><th>u (kJ/kg)</th><th>h (kJ/kg)</th></tr></thead>
                  <tbody>${Object.entries(rows).map(([t, a]) => `<tr><td><strong>${t}</strong></td><td>${a[0]}</td><td>${a[1]}</td><td>${a[2]}</td></tr>`).join("")}</tbody>
                </table></div>
              </div>`
              )
              .join("")}
          </div>`;
      }
      if (key === "R134a") {
        const a11 = T.A11
          ? `<h3>Tablo A-11 · Doymuş R-134a (Sıcaklık)</h3><div class="scroll"><table class="tbl num">
               <thead><tr><th>T (°C)</th><th>P_doy (kPa)</th><th>v_f</th><th>v_g</th><th>h_f</th><th>h_fg</th><th>h_g</th></tr></thead>
               <tbody>${Object.entries(T.A11).map(([t, a]) => `<tr><td><strong>${t}</strong></td>${a.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody>
             </table></div>`
          : "";
        const a12 = T.A12
          ? `<h3>Tablo A-12 · Doymuş R-134a (Basınç)</h3><div class="scroll"><table class="tbl num">
               <thead><tr><th>P (kPa)</th><th>T_doy (°C)</th><th>v_f</th><th>v_g</th><th>u_f</th><th>u_fg</th><th>u_g</th><th>h_f</th><th>h_fg</th><th>h_g</th></tr></thead>
               <tbody>${Object.entries(T.A12).map(([p, a]) => `<tr><td><strong>${p}</strong></td>${a.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody>
             </table></div>`
          : "";
        const a13 = T.A13
          ? `<h3>Tablo A-13 · Kızgın R-134a</h3><div class="izgara-2">${Object.entries(T.A13)
              .map(
                ([p, rows]) => `
              <div class="kart duz" style="margin:6px 0">
                <strong>P = ${p} kPa</strong>
                <div class="scroll"><table class="tbl num">
                  <thead><tr><th>T (°C)</th><th>v</th><th>u</th><th>h</th></tr></thead>
                  <tbody>${Object.entries(rows).map(([t, a]) => `<tr><td><strong>${t}</strong></td><td>${a[0]}</td><td>${a[1]}</td><td>${a[2]}</td></tr>`).join("")}</tbody>
                </table></div>
              </div>`
              )
              .join("")}</div>`
          : "";
        return a11 + a12 + a13;
      }
      if (key === "A17" && T.A17) {
        return `
          <h3>Tablo A-17 · Havanın İdeal Gaz Özellikleri</h3>
          <div class="scroll"><table class="tbl num">
            <thead><tr><th>T (K)</th><th>h (kJ/kg)</th><th>u (kJ/kg)</th></tr></thead>
            <tbody>${Object.entries(T.A17).map(([t, a]) => `<tr><td><strong>${t}</strong></td><td>${a[0]}</td><td>${a[1]}</td></tr>`).join("")}</tbody>
          </table></div>`;
      }
      return `<p>Tablo bulunamadı.</p>`;
    }

    function draw() {
      app.innerHTML = `
        <section class="hero">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
            <div>
              <span class="kicker">SINAV MASASI · ÖZET VE VERİLER</span>
              <h1>Formül Kağıdı & <em>Tablolar</em></h1>
            </div>
            <button type="button" class="tus koyu" id="print-sheet-btn"><span class="led"></span>Yazdır / PDF Al</button>
          </div>
          <div class="sekme" style="display:inline-flex;margin-top:12px">
            <button type="button" class="${formulUI.subtab === "sheet" ? "acik" : ""}" data-fsub="sheet">Formül Kağıdı</button>
            <button type="button" class="${formulUI.subtab === "tables" ? "acik" : ""}" data-fsub="tables">Tablolar & İnterpolasyon</button>
          </div>
        </section>

        ${
          formulUI.subtab === "sheet"
            ? `
          <section class="kart">
            <h2>1. Karar Reçetesi (6 Adım)</h2>
            ${(fs.kararRecetesi || [])
              .map(
                (r) => `
              <div class="karar-adim">
                <div class="kn">${esc(r.adim)}</div>
                <div><strong>${esc(r.soru)}</strong><div class="dim kucuk">${esc(r.yon)}</div></div>
              </div>`
              )
              .join("")}
          </section>

          <section class="kart">
            <h2>2. Sürekli Akışlı Cihazlar Özet Tablosu</h2>
            <div class="scroll"><table class="tbl">
              <thead><tr><th>Cihaz</th><th>Amaç</th><th>Sıfırlananlar</th><th>Enerji Denklemi</th><th>Kritik Not</th></tr></thead>
              <tbody>
                ${(fs.cihazTablosu || [])
                  .map(
                    (c) => `
                  <tr>
                    <td><strong>${esc(c.cihaz)}</strong></td>
                    <td>${esc(c.amac)}</td>
                    <td>${esc(c.sifirlanan)}</td>
                    <td class="mono">${esc(c.denklem)}</td>
                    <td>${esc(c.kritikNot)}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table></div>
          </section>

          <section class="kart">
            <h2>3. Üç Sistem Tipinin Karşılaştırması</h2>
            <div class="scroll"><table class="tbl">
              <thead><tr><th>Özellik</th><th>Kapalı Sistem</th><th>SAAS (Sürekli)</th><th>Zamana Değişen</th></tr></thead>
              <tbody>
                ${(fs.sistemKarsilastirma || [])
                  .map(
                    (s) => `
                  <tr>
                    <td><strong>${esc(s.ozellik)}</strong></td>
                    <td class="mono">${esc(s.kapali)}</td>
                    <td class="mono">${esc(s.saas)}</td>
                    <td class="mono">${esc(s.zamanaDegisen)}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table></div>
          </section>

          <section class="kart tuzak-kart">
            <h2>4. Birim & İşaret Tuzakları</h2>
            <div class="scroll"><table class="tbl">
              <thead><tr><th>Tuzak</th><th>Doğrusu</th><th>Örnek</th></tr></thead>
              <tbody>
                ${(fs.birimTuzaklari || [])
                  .map(
                    (b) => `
                  <tr>
                    <td><strong>${esc(b.tuzak)}</strong></td>
                    <td>${esc(b.dogrusu)}</td>
                    <td class="mono">${esc(b.ornek)}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table></div>
          </section>`
            : `
          <div id="formul-interp-host"></div>

          <section class="kart">
            <div class="tuslar" style="margin-top:0;margin-bottom:14px">
              ${TABLE_DEFS.map(
                (td) =>
                  `<button type="button" class="tus kucuk ${formulUI.tableKey === td.key ? "koyu" : ""}" data-tkey="${esc(td.key)}"><span class="led"></span>${esc(td.label)}</button>`
              ).join("")}
            </div>
            ${renderSelectedTable(formulUI.tableKey)}
          </section>`
        }
      `;

      const printBtn = document.getElementById("print-sheet-btn");
      if (printBtn) printBtn.addEventListener("click", () => window.print());

      app.querySelectorAll("[data-fsub]").forEach((btn) => {
        btn.addEventListener("click", () => {
          formulUI.subtab = btn.dataset.fsub;
          draw();
        });
      });

      app.querySelectorAll("[data-tkey]").forEach((btn) => {
        btn.addEventListener("click", () => {
          formulUI.tableKey = btn.dataset.tkey;
          draw();
        });
      });

      if (formulUI.subtab === "tables") {
        renderInterpWidget(document.getElementById("formul-interp-host"));
      }
    }

    draw();
  }

  // ── HASH ROUTER ──────────────────────────────────────────────────────────
  function route() {
    cleanupPage();
    window.scrollTo(0, 0);
    updateHeaderProgress();

    const app = document.getElementById("app");
    if (!app) return;

    const rawHash = window.location.hash || "#/";
    const clean = rawHash.replace(/^#\/?/, "");
    const parts = clean ? clean.split("/").map(decodeURIComponent) : [];
    const head = parts[0] || "";
    const arg = parts[1] || "";

    if (head === "" || head === "basla") {
      renderHome(app);
    } else if (head === "vize") {
      renderVize(app);
    } else if (head === "konular" || head === "konu") {
      renderTopic(app, arg || "k1");
    } else if (head === "sorular") {
      renderProblemsList(app);
    } else if (head === "soru") {
      renderProblemDetail(app, arg);
    } else if (head === "alistirma") {
      renderPractice(app, arg);
    } else if (head === "kartlar") {
      renderCards(app);
    } else if (head === "deneme") {
      renderExam(app);
    } else if (head === "formul") {
      renderFormulaTables(app);
    } else {
      renderHome(app);
    }
  }

  window.addEventListener("hashchange", route);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", route);
  } else {
    route();
  }
})();

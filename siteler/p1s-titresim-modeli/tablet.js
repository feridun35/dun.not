/* P1S.tablet — Sunum Rehberi & 2 sn Hoca Savunma Panosu (ES2020, çevrimdışı KaTeX) */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ───────────── KaTeX (yerel kopya, app.js ile aynı ağaç gezgini) ───────────── */
function renderMath(root) {
  if (typeof katex === 'undefined') return;
  const nodes = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      const p = n.parentElement;
      if (!p || p.closest('script,style,.katex,textarea,svg,canvas,pre,code')) return NodeFilter.FILTER_REJECT;
      return n.nodeValue.includes('$') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    },
  });
  while (walker.nextNode()) nodes.push(walker.currentNode);
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  for (const n of nodes) {
    const s = n.nodeValue;
    const frag = document.createDocumentFragment();
    let last = 0;
    let m;
    re.lastIndex = 0;
    while ((m = re.exec(s))) {
      if (m.index > last) frag.append(s.slice(last, m.index));
      const disp = m[1] !== undefined;
      const sp = document.createElement('span');
      try {
        katex.render((disp ? m[1] : m[2]).trim(), sp, {
          displayMode: disp,
          throwOnError: false,
          strict: 'ignore',
        });
      } catch (e) {
        sp.textContent = m[0];
      }
      frag.append(sp);
      last = re.lastIndex;
    }
    if (last < s.length) frag.append(s.slice(last));
    n.replaceWith(frag);
  }
}

/* ───────────── Türkçe & Matematik Normalizasyonu ───────────── */
function normTr(str) {
  return String(str || '')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/′/g, "'")
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildHaystack(el) {
  const raw = `${el.dataset.keys || ''} ${el.dataset.source || ''} ${el.textContent || ''}`;
  const basic = normTr(raw);
  // LaTeX süslü parantez ve $ işaretlerini de temizleyip aranabilir yap
  const flat = basic.replace(/[$\\{}]/g, ' ').replace(/\s+/g, ' ').trim();
  return `${basic} ${flat}`;
}

/* ───────────── Durum ───────────── */
const state = {
  activeTab: 'girizgah',
  searchIndex: [],
};

const TABS = ['girizgah', 'tahta', 'hoca'];

function showTab(tabName) {
  if (!TABS.includes(tabName)) tabName = 'girizgah';
  state.activeTab = tabName;

  for (const name of TABS) {
    const btn = $(`#btn-${name}`);
    const panel = $(`#tab-${name}`);
    const active = name === tabName;
    if (btn) btn.setAttribute('aria-selected', active ? 'true' : 'false');
    if (panel) panel.hidden = !active;
  }

  // Arama açık değilse aktif panel görünür olsun
  const sr = $('#search-results');
  if (sr) sr.hidden = true;
}

function clearSearch({ focusInput = false } = {}) {
  const input = $('#arama-input');
  const clearBtn = $('#arama-temizle');
  if (input) input.value = '';
  if (clearBtn) clearBtn.hidden = true;
  $$('.tag-chip').forEach((c) => c.classList.remove('aktif'));
  showTab(state.activeTab);
  if (focusInput && input) input.focus();
}

function runSearch(rawQuery) {
  const input = $('#arama-input');
  const clearBtn = $('#arama-temizle');
  const sr = $('#search-results');
  const info = $('#arama-bilgi');
  const list = $('#sonuc-liste');

  const qNorm = normTr(rawQuery);
  if (clearBtn) clearBtn.hidden = rawQuery.length === 0;

  // Aktif etiket hapını senkronize et
  $$('.tag-chip').forEach((chip) => {
    chip.classList.toggle('aktif', normTr(chip.dataset.q) === qNorm && qNorm !== '');
  });

  if (!qNorm) {
    showTab(state.activeTab);
    return;
  }

  const tokens = qNorm.split(' ').filter(Boolean);
  const matches = state.searchIndex.filter((item) =>
    tokens.every((tok) => item.haystack.includes(tok))
  );

  // Sekme panellerini gizle, birleşik arama sonuçlarını aç
  for (const name of TABS) {
    const panel = $(`#tab-${name}`);
    if (panel) panel.hidden = true;
  }
  sr.hidden = false;
  list.innerHTML = '';

  const qaCount = matches.filter((m) => m.kind === 'qa').length;
  const tahtaCount = matches.filter((m) => m.kind === 'tahta').length;

  if (matches.length === 0) {
    info.textContent = `“${rawQuery.trim()}” için sonuç yok`;
    const empty = document.createElement('div');
    empty.className = 'bos-sonuc';
    empty.innerHTML = '<b>Eşleşen kart bulunamadı.</b><br>Daha kısa anahtar kelime dene: <code>4. mertebe</code>, <code>j/r</code>, <code>hooke</code>, <code>sonum</code>, <code>matlab</code>.';
    list.append(empty);
    return;
  }

  info.textContent = `${matches.length} sonuç · ${qaCount} savunma + ${tahtaCount} tahta`;

  const frag = document.createDocumentFragment();
  for (const item of matches) {
    const clone = item.el.cloneNode(true);
    clone.removeAttribute('id');
    clone.hidden = false;
    clone.classList.remove('revealed');

    const badge = document.createElement('div');
    badge.className = 'sonuc-kaynak';
    badge.textContent = item.source;
    clone.prepend(badge);

    frag.append(clone);
  }
  list.append(frag);
  if (input && document.activeElement !== input) {
    // Etiket tıklanınca yukarı kaymasın
  }
}

/* ───────────── Pano Kopyalama (file:// güvenli yedekli) ───────────── */
function copyText(text, btn) {
  const markCopied = () => {
    const orig = btn.textContent;
    btn.textContent = 'Kopyalandı ✓';
    btn.classList.add('kopyalandi');
    setTimeout(() => {
      btn.textContent = orig;
      btn.classList.remove('kopyalandi');
    }, 1700);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(markCopied).catch(() => fallbackCopy(text, markCopied));
  } else {
    fallbackCopy(text, markCopied);
  }
}

function fallbackCopy(text, onDone) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.append(ta);
  ta.select();
  try {
    document.execCommand('copy');
    onDone();
  } catch (e) {
    // Sessiz geç
  }
  ta.remove();
}

/* ───────────── Yapışkan Başlık Yüksekliği ───────────── */
function initStickyHeight() {
  const bar = $('#ust-bar');
  if (!bar) return;
  const update = () => {
    document.documentElement.style.setProperty('--sticky-h', `${Math.ceil(bar.getBoundingClientRect().height)}px`);
  };
  update();
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(update).observe(bar);
  } else {
    window.addEventListener('resize', update);
  }
}

/* ───────────── Başlat ───────────── */
document.addEventListener('DOMContentLoaded', () => {
  // 1) Önce ham LaTeX kaynaklarıyla arama indeksini kur (Hoca Sorarsa önce, Tahtaya Yaz sonra)
  const qaCards = $$('#tab-hoca [data-search-card]').map((el) => ({
    kind: 'qa',
    source: el.dataset.source || 'Hoca Sorarsa',
    el,
    haystack: buildHaystack(el),
  }));
  const tahtaCards = $$('#tab-tahta [data-search-card]').map((el) => ({
    kind: 'tahta',
    source: el.dataset.source || 'Tahtaya Yaz',
    el,
    haystack: buildHaystack(el),
  }));
  state.searchIndex = [...qaCards, ...tahtaCards];

  // 2) Tüm matematik ifadelerini yerel KaTeX ile işle
  renderMath(document.body);

  // 3) Yapışkan bar ölçümü
  initStickyHeight();

  // 4) Sekme geçişleri
  $$('.sekme-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.tab;
      state.activeTab = targetTab;
      clearSearch();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // Logo tıklanınca aktif sekmenin başına dön
  const logoBtn = $('#logo-btn');
  if (logoBtn) {
    logoBtn.addEventListener('click', (e) => {
      e.preventDefault();
      clearSearch();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 5) Anlık arama
  const aramaInput = $('#arama-input');
  const temizleBtn = $('#arama-temizle');
  const sonucKapat = $('#sonuc-kapat');

  if (aramaInput) {
    aramaInput.addEventListener('input', (e) => {
      runSearch(e.target.value);
    });
    aramaInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        clearSearch({ focusInput: false });
        aramaInput.blur();
      }
    });
  }

  if (temizleBtn) {
    temizleBtn.addEventListener('click', () => clearSearch({ focusInput: true }));
  }
  if (sonucKapat) {
    sonucKapat.addEventListener('click', () => clearSearch({ focusInput: false }));
  }

  // Hızlı etiket hapları
  $$('.tag-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const q = chip.dataset.q || '';
      if (chip.classList.contains('aktif')) {
        clearSearch();
        return;
      }
      if (aramaInput) {
        aramaInput.value = q;
        runSearch(q);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });

  // 6) Tab 3: Kategori filtreleri
  const katBtns = $$('.kat-btn');
  const hocaCards = $$('#hoca-list .qa-kart');
  katBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat;
      katBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
      hocaCards.forEach((card) => {
        card.hidden = cat !== 'all' && card.dataset.cat !== cat;
      });
    });
  });

  // 7) Tab 3: Çalışma Modu (Cevapları Gizle)
  const calismaBtn = $('#calisma-toggle');
  const hocaList = $('#hoca-list');
  if (calismaBtn && hocaList) {
    calismaBtn.addEventListener('click', () => {
      const on = calismaBtn.getAttribute('aria-pressed') !== 'true';
      calismaBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      hocaList.classList.toggle('study-mode', on);
      if (!on) {
        hocaCards.forEach((c) => c.classList.remove('revealed'));
      }
    });

    hocaList.addEventListener('click', (e) => {
      if (!hocaList.classList.contains('study-mode')) return;
      const card = e.target.closest('.qa-kart');
      if (card) card.classList.toggle('revealed');
    });
  }

  // 8) MATLAB Kodu Kopyalama (orijinal ve arama klonları için olay delegasyonu)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    const targetId = btn.dataset.copy;
    const sourceEl = document.getElementById(targetId);
    if (!sourceEl) return;
    copyText(sourceEl.textContent.trim(), btn);
  });

  // 9) Başlangıç hash desteği (#tahta, #hoca, #w-9 vb.)
  const h = (location.hash || '').slice(1);
  if (h === 'tahta' || h.startsWith('w-')) {
    showTab('tahta');
    if (h.startsWith('w-')) {
      const el = document.getElementById(h);
      if (el) setTimeout(() => el.scrollIntoView(), 60);
    }
  } else if (h === 'hoca') {
    showTab('hoca');
  } else {
    showTab('girizgah');
  }
});

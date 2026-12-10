// dun.not ana sayfa: katalogu okur, türe göre süzer; tür sekmelerinde ders kategorileri gösterir.
(function () {
  'use strict';
  // "Hepsi" vitrindir: yalnız vitrin:true kaynaklar. Diğer sekmeler tüm kaynakları ders kategorileriyle gösterir.
  const FILTRE = {
    hepsi: { baslik: 'Son eklenenler', uy: k => !taslakMi(k) && k.vitrin !== false },
    notlar: { baslik: 'Ders notları', uy: k => !taslakMi(k) && k.tur === 'not' },
    formul: { baslik: 'Formül kağıtları', uy: k => !taslakMi(k) && k.tur === 'formul' },
    sorular: { baslik: 'Sorular', uy: k => !taslakMi(k) && (k.tur === 'cikmis' || k.tur === 'calisma') },
    siteler: { baslik: 'Etkileşimli siteler', uy: k => !taslakMi(k) && k.tur === 'site' },
    taslaklar: { baslik: 'Taslaklar (yalnız sen görüyorsun)', uy: k => k.taslak === true }
  };
  const TUR_ADI = { not: 'Ders notu', formul: 'Formül kağıdı', cikmis: 'Çıkmış soru', calisma: 'Çalışma sorusu', site: 'Etkileşimli site' };
  const TUR_SIRA = { not: 0, formul: 1, cikmis: 2, calisma: 3, site: 4 };
  const DERS_SIRA = ['Genel Matematik I', 'Genel Matematik II', 'Genel Fizik I', 'Genel Fizik II', 'Genel Kimya', 'Lineer Cebir',
    'Diferansiyel Denklemler', 'Edebiyat', 'Türk Devrim Tarihi', 'PC Programlama', 'Mukavemet I', 'Termodinamik I',
    'Elektrik-Elektronik Temelleri', 'Laboratuvar 1', 'Malzeme Bilgisi'];
  const izgara = document.getElementById('izgara');
  const kat = document.getElementById('kat');
  let katalog = [];
  let yonetici = false;
  let yayinDurum = {};
  let yayinDegistir = null;

  const taslakMi = k => k.taslak === true && yayinDurum[k.id] !== true;

  const kacis = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }[c])).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const dersSira = d => { const i = DERS_SIRA.indexOf(d); return i < 0 ? 99 : i; };

  function kart(k, taslakKontrol) {
    const site = k.tur === 'site';
    const href = site ? k.url : 'oku.html?d=' + encodeURIComponent(k.id);
    const etiket = site ? `${TUR_ADI.site} · ${k.ders}` : [TUR_ADI[k.tur], k.donem, `${k.sayfa} s.`].filter(Boolean).join(' · ');
    const disari = site ? ' target="_blank" rel="noopener"' : '';
    const acik = k.koyu === false || site ? ' acik-sayfa' : '';
    const yatay = site || k.oran < 1 ? ' yatay' : '';
    const ic = `<a class="kart${acik}${taslakKontrol ? '' : yatay}" href="${href}"${disari} data-id="${kacis(k.id)}">
      <div class="sayfa"><img src="${k.kapak}" alt="" loading="lazy"></div>
      <div class="etiket">${kacis(etiket)}</div>
      <h3>${kacis(k.baslik)}</h3>
      <p>${kacis(k.aciklama)}</p></a>`;
    if (!taslakKontrol) return ic;
    const yayinda = !taslakMi(k);
    const rozet = yayinda
      ? '<span class="taslak-rozet acik">Herkese açık</span>'
      : '<span class="taslak-rozet">Taslak · yalnız sen</span>';
    const tus = yayinda
      ? `<button class="tus kucuk" type="button" data-yayin-id="${kacis(k.id)}" data-acik="0">Taslağa al</button>`
      : `<button class="tus kucuk koyu" type="button" data-yayin-id="${kacis(k.id)}" data-acik="1"><span class="led"></span>Herkese aç</button>`;
    return `<div class="kart-sar${yatay}">${ic}<div class="kart-aksiyon">${rozet}${tus}</div></div>`;
  }

  function sirala(l) {
    return l.slice().sort((a, b) => dersSira(a.ders) - dersSira(b.ders) || TUR_SIRA[a.tur] - TUR_SIRA[b.tur] ||
      (a.tur === 'cikmis' ? b.baslik.localeCompare(a.baslik, 'tr') : 0));
  }

  function sekmeSayisiGuncelle() {
    const sek = document.getElementById('taslak-sekme');
    if (!sek) return;
    const aktifTaslak = katalog.filter(taslakMi).length;
    sek.textContent = aktifTaslak ? `Taslaklar (${aktifTaslak})` : 'Taslaklar';
  }

  function ciz() {
    sekmeSayisiGuncelle();
    const [adHam, dersSlug] = ((location.hash || '#').slice(1) || 'hepsi').split('/');
    let ad = FILTRE[adHam] ? adHam : 'hepsi';
    if (ad === 'taslaklar' && !yonetici) ad = 'hepsi';
    const f = FILTRE[ad];
    document.querySelectorAll('.sekme [data-filtre]').forEach(a => a.classList.toggle('acik', a.dataset.filtre === ad));
    let liste = katalog.filter(f.uy);
    let dersler = [];
    if (ad !== 'hepsi' && ad !== 'taslaklar') {
      const say = {}; liste.forEach(k => { say[k.ders] = (say[k.ders] || 0) + 1; });
      dersler = Object.keys(say).sort((a, b) => dersSira(a) - dersSira(b) || a.localeCompare(b, 'tr')).map(d => [d, say[d]]);
      liste = sirala(liste);
    }
    const secili = dersler.find(([d]) => slug(d) === dersSlug);
    if (secili) liste = liste.filter(k => k.ders === secili[0]);
    kat.hidden = ad === 'hepsi' || ad === 'taslaklar' || dersler.length < 2;
    kat.innerHTML = kat.hidden ? '' : [`<a href="#${ad}" class="${secili ? '' : 'acik'}">Tümü<b>${katalog.filter(f.uy).length}</b></a>`]
      .concat(dersler.map(([d, n]) => `<a href="#${ad}/${slug(d)}" class="${secili && secili[0] === d ? 'acik' : ''}">${kacis(d)}<b>${n}</b></a>`)).join('');

    document.getElementById('baslik').textContent = secili ? `${f.baslik} · ${secili[0]}` : f.baslik;
    const pdf = liste.filter(k => k.tur !== 'site').length, site = liste.length - pdf;
    document.getElementById('sayac').textContent = [pdf && `${pdf} PDF`, site && `${site} site`].filter(Boolean).join(' · ');

    if (!liste.length) { izgara.innerHTML = `<p class="bos">${ad === 'taslaklar' ? 'Henüz taslak kaynak yok.' : 'Bu türde henüz kaynak yok.'}</p>`; return; }
    let html = '', son = null;
    for (const k of liste) {
      if (ad !== 'hepsi' && ad !== 'taslaklar' && !secili && k.ders !== son) {
        son = k.ders; html += `<h3 class="grup">${kacis(k.ders)}<span>${liste.filter(x => x.ders === k.ders).length}</span></h3>`;
      }
      html += kart(k, ad === 'taslaklar');
    }
    izgara.innerHTML = html;
  }

  izgara.addEventListener('click', async e => {
    const btn = e.target.closest('[data-yayin-id]');
    if (btn && yayinDegistir) {
      e.preventDefault();
      btn.disabled = true;
      const acik = btn.dataset.acik === '1';
      try {
        await yayinDegistir(btn.dataset.yayinId, acik);
      } catch (err) {
        btn.disabled = false;
        btn.textContent = 'Hata: ' + (err.code || 'kural?');
      }
      return;
    }
    // site kartı yeni sekmede açılır; sayaç için olay
    const a = e.target.closest('a.kart[target]'); if (a && window.dunnotSay) window.dunnotSay('site/' + a.dataset.id, 'Site: ' + a.querySelector('h3').textContent, true);
  });

  window.dunnotYayinGuncelle = function (durum) {
    yonetici = !!durum.yonetici;
    yayinDurum = durum.yayin || {};
    if (durum.degistir) yayinDegistir = durum.degistir;
    ciz();
  };

  window.addEventListener('hashchange', () => {
    ciz();
    if (location.hash) document.getElementById('kaynaklar').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  fetch('data/katalog.json').then(r => r.json()).then(j => {
    const sira = { not: 0, formul: 1, site: 2 };
    katalog = j.kaynaklar.slice().sort((a, b) => (b.eklendi || '').localeCompare(a.eklendi || '') || (sira[a.tur] ?? 1) - (sira[b.tur] ?? 1));
    ciz();
  }).catch(() => { izgara.innerHTML = '<p class="bos">Katalog yüklenemedi. Sayfayı yenile.</p>'; });
})();

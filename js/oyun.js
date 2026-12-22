import { cagir, dinle, birak, simdi } from './ag.js';
import * as ses from './ses.js';
import { ciz } from './kalem.js';
import { cayUst, cayYan, kalemResmi, okeyTasi } from './resim.js';

const KONU = { genel: 'Genel kültür', spor: 'Futbol ve spor', ekran: 'Dizi, film, müzik', tarih: 'Tarih ve coğrafya' };
const SURE = 15000, DEFTER = 4300;

const ekran = document.getElementById('ekran'), uyari = document.getElementById('uyari');
const $ = (s, k = ekran) => k.querySelector(s), $$ = (s, k = ekran) => [...k.querySelectorAll(s)];
const tirnak = s => s.replace(/"([^"]*)"/g, '“$1”').replace(/'/g, '’');
const kacis = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const titre = p => { try { navigator.vibrate?.(p); } catch {} };

/* ---------- kayıtlı bilgiler ---------- */
let kayit = {};
try { kayit = JSON.parse(localStorage.getItem('yazboz')) || {}; } catch {}
const sakla = () => { try { localStorage.setItem('yazboz', JSON.stringify(kayit)); } catch {} };
if (!kayit.cihaz) {
  kayit.cihaz = crypto.randomUUID?.() ?? '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  sakla();
}
let davet = (new URLSearchParams(location.search).get('masa') || '').replace(/[^1-9]/g, '').slice(0, 4);

/* ---------- durum ---------- */
let D = null, evre = '', saatler = [], yoklama, gorulmeAni = null, gonderilen = null;
const ben = () => D.oyuncular.find(o => o.id === D.ben);
const sahipMi = () => D.sahibi === D.ben;
const kisi = id => D.oyuncular.find(o => o.id === id);
const puan = (id, n) => D.defter[n]?.[id] ?? 0;
const toplam = (id, son = D.soru_no) => { let t = 0; for (let n = 1; n <= son; n++) t += puan(id, n); return t; };

const METIN = {
  MASA_YOK: 'Bu kodla açık bir masa yok. Kodu kontrol et.',
  MASA_DOLU: 'Bu masa dolu. Bir masaya en fazla 8 kişi oturabiliyor.',
  AD_BOS: 'Önce adını yaz.',
  KOD_EKSIK: 'Masa kodu 4 rakamdan oluşuyor.',
  KONU_YOK: 'En az bir konu işaretli kalmalı.',
  BAGLANTI: 'Sunucuya ulaşılamadı. İnternetini kontrol edip tekrar dene.',
};
let uyariZ;
function bildir(m, sure = 3600) {
  uyari.textContent = METIN[m] || m; uyari.className = 'acik';
  clearTimeout(uyariZ); uyariZ = setTimeout(() => { uyari.className = ''; }, sure);
}

/* ---------- sunucuyla konuşma ---------- */
const kimlik = () => ({ p_kod: kayit.masa.kod, p_anahtar: kayit.masa.anahtar });

function al(d) {
  if (!d || (D && D.kod === d.kod && d.surum < D.surum)) return;
  const eski = D; D = d;
  if (eski && d.durum === 'lobi' && d.oyuncular.length > eski.oyuncular.length) ses.cin(d.oyuncular.length);
  if (gonderilen && (gonderilen.no !== d.soru_no || gonderilen.el !== d.el)) gonderilen = null;
  goster(); planla();
}
async function sor() {
  if (!kayit.masa) return;
  try { al(await cagir('masa_durum', kimlik())); koptu(false); }
  catch (h) { if (h.message === 'MASA_YOK') { cik(); bildir('Masa kapanmış.'); } else koptu(true); }
}
let kopukSay = 0;
function koptu(k) {
  kopukSay = k ? kopukSay + 1 : 0;
  document.body.classList.toggle('kopuk', kopukSay > 1);
}
function planla() {
  saatler.forEach(clearTimeout); saatler = []; clearInterval(yoklama);
  if (!D) return;
  const s = (an, f) => { const k = an - simdi(); if (k > 0) saatler.push(setTimeout(f, k + 8)); };
  if (D.durum === 'soru') { s(D.basla, goster); s(D.bitis + 960 + Math.random() * 250, sor); }
  if (D.durum === 'cevap') { s(D.gecis - DEFTER, goster); s(D.gecis + 60 + Math.random() * 250, sor); }
  if (!document.hidden) yoklama = setInterval(sor, D.durum === 'lobi' || D.durum === 'bitti' ? 4000 : 3000);
}
document.addEventListener('visibilitychange', () => { if (D) { if (!document.hidden) sor(); planla(); uyanikKal(); } });
addEventListener('online', sor);

let kilit;
async function uyanikKal() {
  try { if (D && !document.hidden && (!kilit || kilit.released)) kilit = await navigator.wakeLock?.request('screen'); } catch {}
}

async function gir(sonuc) {
  kayit.masa = { kod: sonuc.kod, anahtar: sonuc.anahtar }; sakla();
  history.replaceState(null, '', location.pathname); davet = '';
  dinle(sonuc.kod, s => { if (!D || s > D.surum) sor(); });
  al(sonuc.durum); uyanikKal();
}
function cik() {
  birak(); saatler.forEach(clearTimeout); clearInterval(yoklama);
  delete kayit.masa; sakla(); D = null; evre = ''; kilit?.release?.().catch(() => {}); kilit = null; koptu(false); goster();
}
async function kalk() {
  const k = kimlik(); cik();
  try { await cagir('masadan_kalk', k); } catch {}
}
const mesgul = async (dugme, is) => {
  if (dugme.disabled) return; dugme.disabled = true;
  try { await is(); } catch (h) { bildir(h.message); } finally { dugme.disabled = false; }
};

/* ---------- ekran seçimi ---------- */
function hangiEvre() {
  if (!D) return 'giris';
  if (D.durum === 'lobi') return 'lobi';
  if (D.durum === 'bitti') return `bitti-${D.el}`;
  if (D.durum === 'soru') return simdi() < D.basla ? `hazir-${D.el}-${D.soru_no}` : `soru-${D.el}-${D.soru_no}`;
  return simdi() < D.gecis - DEFTER ? `soru-${D.el}-${D.soru_no}` : `defter-${D.el}-${D.soru_no}`;
}
function goster() {
  const e = hangiEvre(), ad = e.split('-')[0];
  if (e !== evre) {
    evre = e; ekran.className = ad; window.scrollTo(0, 0);
    ({ giris, lobi, hazir, soru, defter, bitti })[ad]();
  }
  ({ lobi: lobiTaze, soru: soruTaze, bitti: bittiTaze })[ad]?.();
}
const ustBar = () => `<header class="ust"><button class="duz" id="kalk">Masadan kalk</button><button class="duz" id="ses" aria-pressed="${ses.sesAcik()}">${ses.sesAcik() ? 'Ses açık' : 'Ses kapalı'}</button></header>`;
function ustBarBagla() {
  let emin;
  $('#kalk').onclick = e => {
    if (emin) return kalk();
    emin = true; e.target.textContent = 'Kalkmak için tekrar dokun';
    setTimeout(() => { emin = false; if (e.target.isConnected) e.target.textContent = 'Masadan kalk'; }, 2600);
  };
  $('#ses').onclick = e => { ses.sesDegistir(); e.target.textContent = ses.sesAcik() ? 'Ses açık' : 'Ses kapalı'; e.target.setAttribute('aria-pressed', ses.sesAcik()); };
}

/* ---------- giriş ---------- */
function giris() {
  ekran.innerHTML = `
  <form class="bloknot" novalidate>
    <div class="cilt"></div>
    <h1 aria-label="Yazboz"><span>YAZ</span><span id="boz">BOZ</span></h1>
    <p class="alt">Arkadaş arasında 10 soruluk kapışma. İlk bilen en çok puanı yazar.</p>
    <label class="satir"><span>Adın</span><input id="ad" maxlength="12" autocomplete="nickname" autocapitalize="words" enterkeyhint="done" spellcheck="false" value="${kacis(kayit.ad || '')}"></label>
    ${davet
      ? `<button type="button" class="ana" id="otur" data-kod="${davet}">Masaya otur (${davet})</button>`
      : ''}
    <button type="button" class="${davet ? 'ikinci' : 'ana'}" id="kur">Yeni masa kur</button>
    ${davet ? '' : `
    <div class="kodla">
      <label for="kod">Masa kodun varsa</label>
      <div class="taslar"><div id="yuva" aria-hidden="true"></div><input id="kod" inputmode="numeric" pattern="[1-9]*" maxlength="4" autocomplete="off" aria-label="4 rakamlı masa kodu"></div>
      <button type="button" class="ikinci" id="otur">Otur</button>
    </div>`}
  </form>
  <div class="sahne">${cayUst({ seker: true, aci: 8 })}${kalemResmi}</div>`;
  document.fonts.ready.then(() => { const b = $('#boz'); if (b) ciz(b, 'karala', { sinif: 'boz', sure: 700, gecikme: 350, tohum: 3 }); });

  const ad = $('#ad'), kod = $('#kod');
  const adAl = () => { const a = ad.value.trim(); if (!a) { ad.focus(); throw new Error('AD_BOS'); } kayit.ad = a; sakla(); return a; };
  const yuva = () => {
    const v = kod.value;
    $('#yuva').innerHTML = [0, 1, 2, 3].map(i => v[i] ? okeyTasi(v[i], i) : `<b class="bos${i === v.length ? ' sira' : ''}"></b>`).join('');
  };
  if (kod) {
    yuva();
    kod.oninput = () => { const o = kod.value.length; kod.value = kod.value.replace(/[^1-9]/g, '').slice(0, 4); yuva(); if (kod.value.length >= o && o) ses.tik(); };
  }
  $('#kur').onclick = e => mesgul(e.currentTarget, async () => gir(await cagir('masa_kur', { p_ad: adAl(), p_cihaz: kayit.cihaz })));
  const otur = $('#otur');
  otur.onclick = () => mesgul(otur, async () => {
    const a = adAl(), k = otur.dataset.kod || kod.value;
    if (k.length !== 4) { kod.focus(); throw new Error('KOD_EKSIK'); }
    gir(await cagir('masaya_otur', { p_kod: k, p_ad: a, p_cihaz: kayit.cihaz }));
  });
  $('form').onsubmit = e => e.preventDefault();
  ad.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ad.blur(); if (davet) otur.click(); } };
  if (kod) kod.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); otur.click(); } };
}

/* ---------- lobi ---------- */
const konular = kilitli => `<fieldset class="konular"${kilitli ? ' disabled' : ''}><legend>Sorular nereden gelsin?</legend>${Object.entries(KONU).map(([k, a]) =>
  `<label><input type="checkbox" value="${k}"><span class="kutu"></span>${a}</label>`).join('')}</fieldset>`;
function konularBagla() {
  $$('.konular input').forEach(g => g.onchange = async () => {
    const s = $$('.konular input:checked').map(x => x.value);
    if (!s.length) { g.checked = true; konuCiz(); return bildir('KONU_YOK'); }
    ses.kalem(); konuCiz(true);
    try { al(await cagir('konu_sec', { ...kimlik(), p_konular: s })); } catch (h) { bildir(h.message); }
  });
}
function konuCiz(canli) {
  $$('.konular label').forEach((l, i) => {
    const k = $('.kutu', l), v = $('.cizgi', k), a = $('input', l).checked;
    if (a && !v) ciz(k, 'tik', { sure: 260, canli: !!canli, tohum: i + 2 }); else if (!a && v) v.remove();
  });
}
function konuTaze() {
  const f = $('.konular'); if (!f) return;
  f.disabled = !sahipMi();
  let d = false;
  $$('input', f).forEach(g => { const a = D.konular.includes(g.value); if (g.checked !== a) { g.checked = a; d = true; } });
  konuCiz(d);
}
const link = () => `${location.origin}${location.pathname}?masa=${D.kod}`;
async function cagirArkadas() {
  const text = `Yazboz'da masa açtım, otur. Kod: ${D.kod}`;
  if (navigator.share) { try { return await navigator.share({ title: 'Yazboz', text, url: link() }); } catch (h) { if (h.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(`${text}\n${link()}`); bildir('Davet kopyalandı. Gruba yapıştır.'); }
  catch { bildir(link(), 9000); }
}
function lobi() {
  ekran.innerHTML = `${ustBar()}
  <section class="masa-no"><h2>Masa kodu</h2><div class="istaka" aria-label="${[...D.kod].join(' ')}">${[...D.kod].map(okeyTasi).join('')}</div>
    <button class="kagit-dugme" id="cagir">Arkadaşlarını çağır</button></section>
  <ul class="tabaklar"></ul>
  <section class="fis">
    ${konular(true)}
    <p class="kural">İlk bilen 10, ikinci 7, üçüncü 5, dördüncü 3, beşinci 2 puan yazar. Sonrakiler 1.</p>
    <div class="basla"></div>
  </section>`;
  ustBarBagla(); konularBagla(); $('#cagir').onclick = cagirArkadas;
}
function lobiTaze() {
  const u = $('.tabaklar'), var_ = new Map($$('li[data-id]', u).map(l => [l.dataset.id, l]));
  const kisiler = D.oyuncular;
  kisiler.forEach((o, i) => {
    let l = var_.get(o.id);
    if (!l) {
      l = document.createElement('li'); l.dataset.id = o.id; l.className = 'yeni';
      l.innerHTML = `${cayUst({ aci: (o.sira * 67) % 360 })}<span></span>`;
    }
    var_.delete(o.id);
    l.classList.toggle('uzakta', !o.burada); $('span', l).textContent = o.ad; l.classList.toggle('uzunad', o.ad.length > 7);
    if (u.children[i] !== l) u.insertBefore(l, u.children[i] || null);
  });
  var_.forEach(l => l.remove());
  const bos = Math.min(8 - kisiler.length, kisiler.length < 4 ? 4 - kisiler.length : (4 - kisiler.length % 4) % 4);
  const eldeki = $$('.bosyer', u);
  for (let i = eldeki.length; i > bos; i--) eldeki[i - 1].remove();
  for (let i = eldeki.length; i < bos; i++) u.insertAdjacentHTML('beforeend', '<li class="bosyer" aria-hidden="true"><i></i></li>');
  u.classList.toggle('sik', kisiler.length > 4);
  konuTaze(); baslaTaze('Oyunu başlat', 'başlatınca ilk soru gelir');
}
function baslaTaze(sahipYazi, digerYazi) {
  const b = $('.basla'), s = kisi(D.sahibi), hal = sahipMi() ? `s${D.oyuncular.length > 1}` : `d${s?.ad}${s?.burada}`;
  if (b.dataset.hal === hal) return; b.dataset.hal = hal;
  if (sahipMi()) {
    b.innerHTML = `<button class="ana">${D.oyuncular.length > 1 ? sahipYazi : 'Tek başına dene'}</button>`;
    $('button', b).onclick = e => { ses.uyan(); mesgul(e.currentTarget, async () => al(await cagir('oyunu_baslat', kimlik()))); };
  } else if (s && !s.burada) {
    b.innerHTML = `<p>${kacis(s.ad)} masadan uzaklaştı.</p><button class="ikinci">Masayı devral</button>`;
    $('button', b).onclick = e => mesgul(e.currentTarget, async () => al(await cagir('masayi_devral', kimlik())));
  } else b.innerHTML = `<p>${kacis(s?.ad ?? 'Masa sahibi')} ${digerYazi}.</p>`;
}

/* ---------- soru ---------- */
const ustSoru = () => `<header class="soru-ust"><div><h2>${D.soru_no}. soru</h2><p>${KONU[D.soru.konu]}</p></div><div class="sure"><b id="sn">15</b>${cayYan()}</div></header>`;
let sayac;
function hazir() {
  clearInterval(sayac);
  ekran.innerHTML = `${ustSoru()}<section class="kagit bekle"><p>${D.soru_no === 1 ? 'Kalemler hazır mı?' : ''}</p><b id="geri"></b></section>`;
  if (D.soru_no > 1) return;
  const y = () => { const k = Math.ceil((D.basla - simdi()) / 1000), g = $('#geri'); if (!g) return clearInterval(sayac); if (k > 0 && k < 4 && g.textContent !== String(k)) { g.textContent = k; ses.tik(); g.animate([{ transform: 'scale(1.25) rotate(-4deg)' }, { transform: 'rotate(-4deg)' }], { duration: 220, easing: 'ease-out' }); } };
  y(); sayac = setInterval(y, 80);
}
function soru() {
  clearInterval(sayac);
  const gecikti = simdi() - D.basla;
  gorulmeAni = performance.now() - (gecikti > 700 ? gecikti : 0);
  ekran.innerHTML = `${ustSoru()}
  <section class="kagit">
    <h1 class="metin">${kacis(tirnak(D.soru.metin))}</h1>
    <div class="siklar">${D.soru.siklar.map((s, i) => `<button data-i="${i}"><i>${'ABCD'[i]}</i><span><u>${kacis(tirnak(s))}</u></span><em></em></button>`).join('')}</div>
    <div class="altlik" aria-live="polite"></div>
  </section>`;
  $$('.siklar button').forEach(b => b.onclick = () => cevapla(+b.dataset.i));
  $('.metin').classList.toggle('uzun', D.soru.metin.length > 56);
  const ic = $('#cay-ic'), sn = $('#sn');
  const gecen = Math.max(0, Math.min(SURE, simdi() - D.basla));
  const akis = ic.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(92px)' }], { duration: SURE, fill: 'forwards' });
  akis.currentTime = gecen;
  let son = null;
  const say = () => {
    if (!sn.isConnected) return clearInterval(sayac);
    if (D.durum !== 'soru') { akis.pause(); return clearInterval(sayac); }
    const k = Math.max(0, Math.ceil((D.bitis - simdi()) / 1000));
    if (k === son) return; son = k; sn.textContent = k;
    sn.parentNode.classList.toggle('az', k <= 5);
    if (k <= 3 && k > 0 && D.benim == null && !gonderilen) ses.tik();
  };
  say(); sayac = setInterval(say, 100);
}
async function cevapla(i) {
  if (D.durum !== 'soru' || D.benim != null || gonderilen || simdi() > D.bitis + 400) return;
  const no = D.soru_no;
  gonderilen = { no, el: D.el, i };
  const ms = Math.round(performance.now() - gorulmeAni);
  ses.uyan(); ses.kalem(); titre(12); soruTaze();
  try { al(await cagir('cevap_ver', { ...kimlik(), p_soru_no: no, p_sik: i, p_ms: ms }, 2)); }
  catch (h) { if (gonderilen?.no === no) gonderilen = null; $$('.halka').forEach(x => x.remove()); soruTaze(); bildir(h.message); }
}
function soruTaze() {
  const sec = D.benim ?? gonderilen?.i ?? null, dugme = $$('.siklar button'), acik = D.durum === 'cevap', kagit = $('.kagit');
  if (sec != null && !$('.halka')) {
    ciz($('span', dugme[sec]), 'halka', { sinif: 'halka', pay: 8, tohum: D.soru_no + sec, sure: 380 });
    dugme[sec].classList.add('benim');
  }
  if (sec == null) dugme.forEach(b => b.classList.remove('benim'));
  dugme.forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === sec));
  kagit.classList.toggle('yazildi', sec != null && !acik);
  const alt = $('.altlik');
  if (!acik) {
    const y = D.oyuncular.filter(o => o.yazdi || (o.id === D.ben && sec != null)), b = D.oyuncular.filter(o => o.burada && !y.includes(o));
    const m = y.length === 0 ? '' : b.length ? `<p>${sec != null ? 'Cevabın yazıldı.' : 'Cevabını yazanlar:'} ${sec != null ? 'Beklenen: ' : ''}<span class="el">${(sec != null ? b : y).map(o => kacis(o.ad)).join(', ')}</span></p>` : '<p>Herkes yazdı.</p>';
    if (alt.innerHTML !== m) alt.innerHTML = m;
    return;
  }
  if (kagit.classList.contains('acildi')) return;
  kagit.classList.add('acildi');
  dugme.forEach((b, i) => {
    b.classList.toggle('dogru', i === D.dogru);
    if (i === D.dogru) return; // bilenler zaten altta sıralı
    const t = $('span', b); t.style.flex = `0 0 ${t.offsetWidth + 1}px`;
    const k = D.cevaplar.filter(c => c.sik === i && c.oyuncu !== D.ben).map(c => kisi(c.oyuncu)?.ad).filter(Boolean);
    $('em', b).textContent = k.join(', ');
  });
  const bildi = sec === D.dogru;
  if (sec != null && !bildi) ciz($('u', dugme[sec]), 'karala', { sinif: 'yanlis', tohum: D.soru_no, sure: 380, gecikme: 250 });
  if (bildi) { ses.dogruSesi(); titre([14, 60, 14]); } else if (sec != null) { ses.yanlisSesi(); titre(90); }
  const bilen = D.cevaplar.filter(c => c.dogru);
  alt.innerHTML = bilen.length
    ? `<ol class="${bilen.length > 4 ? 'iki' : ''}">${bilen.map(c => `<li${c.oyuncu === D.ben ? ' class="ben"' : ''}><span class="el">${kacis(kisi(c.oyuncu)?.ad ?? '')}</span><small>${(c.ms / 1000).toFixed(1).replace('.', ',')} sn</small><b>${c.puan}</b></li>`).join('')}</ol>`
    : '<p>Bu soruyu bilen çıkmadı.</p>';
}

/* ---------- yazboz ---------- */
function tablo(yeni) {
  const o = D.oyuncular, son = D.soru_no, onceki = yeni ? son - 1 : son;
  const hucre = (k, n, i) => n > son ? '<td></td>'
    : `<td class="${n === yeni ? 'yeni' : ''}" style="--g:${.25 + i * .16}s"><span>${puan(k.id, n) || '–'}</span></td>`;
  return `<table class="yazboz${o.length > 4 ? ' kalabalik' : ''}"><thead><tr><th></th>${o.map(k => `<th scope="col" class="${k.id === D.ben ? 'ben' : ''}"><span>${kacis(k.ad)}</span></th>`).join('')}</tr></thead>
  <tbody>${Array.from({ length: D.toplam }, (_, x) => x + 1).map(n => `<tr${n === yeni ? ' class="satir-yeni"' : ''}><th scope="row">${n}</th>${o.map((k, i) => hucre(k, n, i)).join('')}</tr>`).join('')}</tbody>
  <tfoot><tr><th scope="row">Toplam</th>${o.map(k => `<td data-id="${k.id}"><span>${toplam(k.id, onceki)}</span></td>`).join('')}</tr></tfoot></table>`;
}
function defter() {
  clearInterval(sayac);
  const no = D.soru_no;
  ekran.innerHTML = `<section class="bloknot defter"><div class="cilt"></div>${tablo(no)}</section>`;
  adlariSigdir(); ses.kalem();
  D.oyuncular.forEach((k, i) => setTimeout(() => {
    const t = $(`tfoot td[data-id="${k.id}"] span`); if (!t || D?.soru_no !== no) return;
    const y = String(toplam(k.id)); if (t.textContent !== y) { t.textContent = y; t.animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); }
  }, 900 + i * 160));
}
// Uzun adlar sütuna sığana kadar küçülür
function adlariSigdir() {
  $$('.yazboz:not(.kalabalik) thead span').forEach(x => { const r = document.createRange(); r.selectNodeContents(x); for (let p = 21; p > 13 && r.getBoundingClientRect().width > x.parentNode.clientWidth - 8; p--) x.style.fontSize = `${p - 1}px`; });
}
const say = a => a.length < 2 ? a[0] ?? '' : `${a.slice(0, -1).join(', ')} ve ${a.at(-1)}`;
function bitti() {
  clearInterval(sayac); gonderilen = null;
  const p = D.oyuncular.map(o => ({ ...o, t: toplam(o.id) })), ust = Math.max(...p.map(x => x.t)), alt = Math.min(...p.map(x => x.t));
  const kaz = p.filter(x => x.t === ust), son = p.filter(x => x.t === alt);
  const [bas, ac] = p.length < 2 ? [`${ust} puan yazdın.`, 'Asıl oyun arkadaşlarla. Masayı kur, kodu gönder.']
    : ust === alt ? ['Berabere bitti.', 'Bu sefer herkes kendi çayını öder.']
    : [kaz.length > 1 ? `${say(kaz.map(x => x.ad))} berabere kazandı.` : `Masayı ${kaz[0].ad} aldı.`, `Çayları ${say(son.map(x => x.ad))} ısmarlıyor.`];
  ekran.innerHTML = `<section class="sonuc"><div><h1></h1><p></p></div>${cayUst({ aci: 20, seker: true })}</section>
  <section class="bloknot defter"><div class="cilt"></div>${tablo(0)}</section>
  <section class="fis"><div class="basla"></div>${konular(true)}<button class="duz koyu" id="kalk">Masadan kalk</button></section>`;
  $('.sonuc h1').textContent = bas; $('.sonuc p').textContent = ac;
  $('#kalk').onclick = kalk; konularBagla(); adlariSigdir();
  if (p.length > 1 && ust !== alt) document.fonts.ready.then(() => kaz.forEach((k, i) => { const h = $(`tfoot td[data-id="${k.id}"] span`); if (h) ciz(h, 'halka', { sinif: 'kirmizi', pay: p.length > 4 ? 5 : 11, tohum: 5 + i, sure: 600, gecikme: 500 }); }));
  if (kaz.some(k => k.id === D.ben)) { ses.bitis(); titre([20, 60, 20, 60, 40]); } else ses.cin();
}
function bittiTaze() { konuTaze(); baslaTaze('Rövanş', 'rövanşı başlatınca devam'); }

/* ---------- başlangıç ---------- */
addEventListener('pointerdown', ses.uyan, { capture: true });
if (kayit.masa && (!davet || davet === kayit.masa.kod)) {
  ekran.className = 'yukleniyor';
  cagir('masa_durum', kimlik(), 1).then(d => gir({ ...kayit.masa, durum: d }))
    .catch(h => { if (h.message !== 'BAGLANTI') { delete kayit.masa; sakla(); } else bildir('BAGLANTI'); goster(); });
} else goster();

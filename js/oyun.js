import { cagir, dinle, birak, simdi } from './ag.js?v=2';
import * as ses from './ses.js?v=2';
import { ciz } from './kalem.js?v=2';
import { cayUst, okeyTasi, lafSimge, sesSimge } from './resim.js?v=2';
import { LAFLAR, lafSec } from './laf.js?v=2';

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
  goster(); planla(); lafGeldi(d.laf);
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
  dinle(sonuc.kod, s => { if (!D || s > D.surum) sor(); }, lafGeldi);
  ses.lafHazirla(LAFLAR.length); ['saat', 'cay-yan', 'kalem'].forEach(a => { new Image().src = `gorsel/${a}.webp`; });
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
  ({ lobi: lobiTaze, hazir: siraTaze, soru: soruTaze, bitti: bittiTaze })[ad]?.();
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
  <div class="sahne" aria-hidden="true"><img class="tespih" src="gorsel/tespih.webp" alt="" draggable="false">${cayUst(-14)}<img class="kalemust" src="gorsel/kalem.webp" alt="" draggable="false"></div>`;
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
      l.innerHTML = `${cayUst((o.sira * 67) % 360)}<span></span>`;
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
let sayac;
function sigdir(x, p, tasti) { x.style.fontSize = `${p}px`; while (p > 11 && tasti()) x.style.fontSize = `${--p}px`; }
const kafa = () => `<header class="kafa">
  <div class="saat" role="timer" aria-label="Kalan süre"><img src="gorsel/saat.webp" alt="" draggable="false"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/><circle class="kalan" cx="50" cy="50" r="42" pathLength="1"/></svg><b id="sn">15</b></div>
  <div class="kacinci"><h2>${D.soru_no}. soru</h2><p>${KONU[D.soru.konu]}</p></div>
  <div class="cay" aria-hidden="true"><i></i><i></i></div>
</header>`;
const alt = () => `<ul class="sirada"></ul>
<footer class="tezgah"><button id="laf">${lafSimge}<span>Laf at</span></button><button id="ses" aria-label="Ses"></button></footer>`;

function caySeviye(k, aninda) {   // 15 dolu, 0 boş; iki katman birbirine geçer
  const [a, b] = $$('.cay i'), on = a.classList.contains('on') ? a : b, arka = on === a ? b : a, x = `${(Math.min(15, k) / 15) * 100}% 0`;
  if (aninda) { a.style.backgroundPosition = b.style.backgroundPosition = x; a.classList.add('on'); return; }
  arka.style.backgroundPosition = x; arka.classList.add('on'); on.classList.remove('on');
  arka.animate([{ opacity: 0 }, { opacity: 1 }], 450);
}
function altBagla() {
  const s = $('#ses'), y = () => { s.innerHTML = sesSimge(ses.sesAcik()); s.setAttribute('aria-pressed', ses.sesAcik()); };
  y(); s.onclick = () => { ses.sesDegistir(); y(); };
  const l = $('#laf'); l.onclick = lafAt;
  const kalan = lafBitis - Date.now(); if (kalan > 0) lafBeklet(l, kalan);
}
function siraTaze() {
  const u = $('.sirada'); if (!u) return;
  const kim = D.oyuncular.map(o => o.id + o.ad).join();
  if (u.dataset.kim !== kim) {
    u.dataset.kim = kim; u.style.setProperty('--n', D.oyuncular.length); u.classList.toggle('kalabalik', D.oyuncular.length > 5);
    u.innerHTML = D.oyuncular.map(o => `<li data-id="${o.id}">${cayUst((o.sira * 67) % 360)}<span>${kacis(o.ad)}</span><em></em></li>`).join('');
    $$('span', u).forEach(x => sigdir(x, D.oyuncular.length > 5 ? 15 : 17, () => x.scrollWidth > x.parentNode.clientWidth - 6));
  }
  const acik = D.durum === 'cevap' && evre.startsWith('soru');
  D.oyuncular.forEach(o => {
    const l = $(`li[data-id="${o.id}"]`, u), yazdi = D.durum !== 'soru' || !evre.startsWith('soru') ? acik : o.yazdi || (o.id === D.ben && gonderilen);
    l.classList.toggle('ben', o.id === D.ben); l.classList.toggle('uzakta', !o.burada);
    if (yazdi && !acik && !l.classList.contains('yazdi')) { l.classList.add('yazdi'); ciz(l, 'tik', { sinif: 'yazdi-tik', sure: 240, tohum: o.sira }); if (o.id !== D.ben) ses.tik(); }
    if (acik && !l.classList.contains('acik')) {
      l.classList.add('acik'); const c = D.cevaplar.find(x => x.oyuncu === o.id), e = $('em', l);
      if (c?.dogru) { e.textContent = `+${c.puan}`; e.className = c === D.cevaplar[0] ? 'ilk' : 'var'; $('span', l).insertAdjacentHTML('afterend', `<small>${(c.ms / 1000).toFixed(1).replace('.', ',')} sn</small>`); }
      else { e.textContent = '0'; e.className = 'yok'; }
    }
  });
}
function hazir() {
  clearInterval(sayac);
  const ilk = D.soru_no === 1;
  ekran.innerHTML = `${kafa()}<section class="kart bekle"><p>${ilk ? 'Kalemler hazır mı?' : KONU[D.soru.konu]}</p><b id="geri"></b></section>
  <div class="siklar kapali" aria-hidden="true">${'<div></div>'.repeat(4)}</div>${alt()}`;
  caySeviye(15, true); altBagla(); siraTaze();
  if (!ilk) return;
  const y = () => { const k = Math.ceil((D.basla - simdi()) / 1000), g = $('#geri'); if (!g) return clearInterval(sayac); if (k > 0 && k < 4 && g.textContent !== String(k)) { g.textContent = k; ses.tik(); g.animate([{ transform: 'scale(1.3) rotate(-4deg)' }, { transform: 'rotate(-4deg)' }], { duration: 220, easing: 'ease-out' }); } };
  y(); sayac = setInterval(y, 80);
}
function sars(k) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const g = 3 + (5 - k) * 1.1;
  ekran.animate([0, 1, -1, .8, -.7, .4, 0].map((x, i) => ({ transform: `translate(${x * g}px, ${(i % 2 ? -.35 : .35) * x * g}px) rotate(${x * g * .07}deg)` })), { duration: 360 });
}
function soru() {
  clearInterval(sayac);
  const gecikti = simdi() - D.basla;
  gorulmeAni = performance.now() - (gecikti > 700 ? gecikti : 0);
  ekran.innerHTML = `${kafa()}
  <section class="kart"><h1 class="metin">${kacis(tirnak(D.soru.metin))}</h1></section>
  <div class="siklar">${D.soru.siklar.map((s, i) => `<button data-i="${i}"><i>${'ABCD'[i]}</i><span><u>${kacis(tirnak(s))}</u></span><em></em></button>`).join('')}</div>${alt()}`;
  $$('.siklar button').forEach(b => b.onclick = () => cevapla(+b.dataset.i));
  $('.metin').classList.toggle('uzun', D.soru.metin.length > 56);
  altBagla();
  const sn = $('#sn'), kutu = $('.saat'), gecen = Math.max(0, Math.min(SURE, simdi() - D.basla));
  const halka = $('.kalan').animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 1 }], { duration: SURE, fill: 'forwards' }); halka.currentTime = gecen;
  let son = null;
  const say = () => {
    if (!sn.isConnected) return clearInterval(sayac);
    if (D.durum !== 'soru') { halka.pause(); return clearInterval(sayac); }
    const k = Math.max(0, Math.ceil((D.bitis - simdi()) / 1000));
    if (k === son) return; caySeviye(k, son === null); son = k; sn.textContent = k;
    kutu.classList.toggle('az', k <= 5);
    if (k <= 5 && k > 0) { sars(k); if (D.benim == null && !gonderilen) { ses.tik(); titre(45); } }
  };
  say(); sayac = setInterval(say, 80);
}
async function cevapla(i) {
  if (D.durum !== 'soru' || D.benim != null || gonderilen || simdi() > D.bitis + 400) return;
  const no = D.soru_no;
  gonderilen = { no, el: D.el, i };
  const ms = Math.round(performance.now() - gorulmeAni);
  ses.uyan(); ses.kalem(); titre(12); soruTaze();
  try { al(await cagir('cevap_ver', { ...kimlik(), p_soru_no: no, p_sik: i, p_ms: ms }, 2)); }
  catch (h) { if (gonderilen?.no === no) gonderilen = null; $$('.halka, .yazdi-tik').forEach(x => x.remove()); $$('.sirada .ben').forEach(x => x.classList.remove('yazdi')); soruTaze(); bildir(h.message); }
}
function soruTaze() {
  const sec = D.benim ?? gonderilen?.i ?? null, dugme = $$('.siklar button'), acik = D.durum === 'cevap', kutu = $('.siklar');
  if (sec != null && !$('.halka')) {
    dugme[sec].classList.add('benim');
    ciz($('span', dugme[sec]), 'halka', { sinif: 'halka', pay: 8, tohum: D.soru_no + sec, sure: 380 });
  }
  if (sec == null) dugme.forEach(b => b.classList.remove('benim'));
  dugme.forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === sec));
  kutu.classList.toggle('yazildi', sec != null && !acik);
  if (acik && !kutu.classList.contains('acildi')) {
    kutu.classList.add('acildi');
    dugme.forEach((b, i) => {
      b.classList.toggle('dogru', i === D.dogru);
      if (i === D.dogru) return; // bilenler zaten altta
      const t = $('span', b); t.style.flex = `0 0 ${t.offsetWidth + 1}px`;
      $('em', b).textContent = D.cevaplar.filter(c => c.sik === i && c.oyuncu !== D.ben).map(c => kisi(c.oyuncu)?.ad).filter(Boolean).join(', ');
    });
    const bildi = sec === D.dogru, ilk = D.cevaplar.find(c => c.dogru);
    if (sec != null && !bildi) ciz($('u', dugme[sec]), 'karala', { sinif: 'yanlis', tohum: D.soru_no, sure: 380, gecikme: 250 });
    if (bildi) { ses.dogruSesi(); titre([14, 60, 14]); } else if (sec != null) { ses.yanlisSesi(); titre(90); }
    $('.kacinci p').textContent = !ilk ? 'Bilen çıkmadı' : ilk.oyuncu === D.ben ? (D.oyuncular.length > 1 ? 'İlk bilen sensin' : 'Bildin') : `İlk bilen ${kisi(ilk.oyuncu)?.ad ?? ''}`;
  }
  siraTaze();
}

/* ---------- laf atma ---------- */
let lafBitis = 0, sonLaf = 0, balonZ;
function lafBeklet(l, ms) {
  l.disabled = true; l.style.setProperty('--b', `${ms}ms`); l.classList.add('dolar');
  setTimeout(() => { if (l.isConnected) { l.disabled = false; l.classList.remove('dolar'); } }, ms);
}
async function lafAt(e) {
  const no = lafSec(); lafBitis = Date.now() + 4000; lafBeklet(e.currentTarget, 4000);
  lafGoster({ oyuncu: D.ben, no });
  try { await cagir('laf_at', { ...kimlik(), p_no: no }); } catch (h) { bildir(h.message); }
}
function lafGeldi(v) {   // hem anlık haberden hem yoklamadan gelebilir
  if (!D || !v || v.an <= sonLaf) return;
  sonLaf = v.an;
  if (v.oyuncu !== D.ben && simdi() - v.an < 7000) lafGoster(v);
}
function lafGoster({ oyuncu, no }) {
  const m = LAFLAR[no - 1], o = kisi(oyuncu); if (!m || !o) return;
  ses.konus(no, m); titre(20);
  $('.balon', document)?.remove(); clearTimeout(balonZ);
  const b = document.createElement('div'); b.className = 'balon'; b.setAttribute('role', 'status');
  b.innerHTML = `<b>${kacis(o.ad)}</b><p>${kacis(m)}</p>`; document.body.append(b);
  const l = $(`.sirada li[data-id="${oyuncu}"]`), w = b.offsetWidth;
  if (l) {
    const r = l.getBoundingClientRect(), x = r.left + r.width / 2, sol = Math.max(10, Math.min(innerWidth - w - 10, x - w / 2));
    b.style.left = `${sol}px`; b.style.top = `${r.top + r.height * .66}px`; b.style.setProperty('--k', `${Math.max(16, Math.min(w - 16, x - sol))}px`);
    l.animate([{ transform: 'none' }, { transform: 'translateY(-7px) rotate(-4deg)' }, { transform: 'none' }], { duration: 340, iterations: 2 });
  } else { b.classList.add('duzBalon'); b.style.left = `${(innerWidth - w) / 2}px`; }
  balonZ = setTimeout(() => { b.classList.add('git'); setTimeout(() => b.remove(), 220); }, 3400);
}

/* ---------- yazboz ---------- */
// Kahvehanedeki basılı yazboz kâğıdı. yeni: bu sorunun satırı elle yazılarak eklenir
function yazboz(yeni) {
  const o = D.oyuncular, son = D.soru_no, t = new Date(), iki = x => String(x).padStart(2, '0');
  const top = o.map(k => toplam(k.id)), sirasi = i => 1 + top.filter(x => x > top[i]).length;
  return `<section class="yb${o.length > 4 ? ' kalabalik' : ''}" aria-label="Yazboz">
    <header><h2>YAZBOZ</h2><p>№<span>${String(D.el).padStart(5, '0')}</span></p></header>
    <div class="bilgi"><p>Masa No: <i class="nokta"><b class="el">${D.kod}</b></i></p><p><i class="nokta"><b class="el">${iki(t.getDate())}</b></i>/<i class="nokta"><b class="el">${iki(t.getMonth() + 1)}</b></i>/20<i class="nokta"><b class="el">${iki(t.getFullYear() % 100)}</b></i></p></div>
    <div class="cizelge" style="--n:${o.length}">${o.map((k, i) => `<div class="sut${k.id === D.ben ? ' ben' : ''}" data-id="${k.id}">
      <div class="derece el">${top[i] ? `${sirasi(i)}.` : ''}</div>
      <div class="kim el"><span>${kacis(k.ad)}</span></div>
      <ol style="--t:${D.toplam}">${Array.from({ length: son }, (_, x) => x + 1).map(n => `<li class="el${n === yeni ? ' yeni' : ''}" style="--e:${((n * 37 + i * 53) % 9) - 4}deg;--x:${((n * 29 + i * 17) % 11) - 5}px;--g:${.35 + i * .34}s"><span>${puan(k.id, n) || '–'}</span></li>`).join('')}</ol>
      <div class="toplam el"><span>${yeni ? toplam(k.id, son - 1) : top[i]}</span></div>
    </div>`).join('')}</div>
  </section>`;
}
function yazbozBitir() {   // adları sığdır, toplam çizgisini elle çek
  const dik = !!$('.yb.kalabalik');
  $$('.yb .kim span').forEach(x => sigdir(x, dik ? 19 : 23, () => dik ? x.scrollHeight > x.parentNode.clientHeight - 6 : x.offsetWidth > x.parentNode.clientWidth - 8));
  $$('.toplam').forEach((t, i) => ciz(t, 'duz', { sinif: 'ustcizgi', canli: false, tohum: i + 3 }));
}
function onde() {
  const p = D.oyuncular.map(o => ({ ad: o.ad, id: o.id, t: toplam(o.id) })), u = Math.max(...p.map(x => x.t)), k = p.filter(x => x.t === u);
  if (p.length < 2) return `${u} puandasın`;
  if (!u) return 'Daha kimse yazamadı';
  return k.length > 1 ? `${say(k.map(x => x.ad))} başa baş` : k[0].id === D.ben ? 'Öndesin' : `${k[0].ad} önde`;
}
function defter() {
  clearInterval(sayac);
  const no = D.soru_no;
  ekran.innerHTML = `<header class="kafa2"><div><h1></h1><p>${no < D.toplam ? `${D.toplam - no} soru kaldı` : 'Son soruydu'}</p></div>${cayUst()}</header>
  ${yazboz(no)}<img class="yazan" src="gorsel/kalem.webp" alt="" draggable="false">`;
  $('.kafa2 h1').textContent = onde(); yazbozBitir(); ses.kalem();
  // Kalem sütun sütun gezip puanları yazar
  const kalem = $('.yazan'), ana = ekran.getBoundingClientRect(), yer = $$('.yb li.yeni').map(l => { const r = l.getBoundingClientRect(); return [r.left - ana.left + r.width / 2, r.top - ana.top + r.height * .62]; });
  if (yer.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const T = 350 + yer.length * 340 + 500, git = (x, y, offset) => ({ translate: `${x}px ${y}px`, offset }), adim = [git(ana.width + 40, yer[0][1] + 90, 0)];
    yer.forEach(([x, y], i) => { const b = (350 + i * 340) / T; adim.push(git(x - 9, y - 9, b), git(x - 2, y + 5, b + 110 / T), git(x + 10, y - 6, b + 230 / T)); });
    adim.push(git(ana.width + 60, yer.at(-1)[1] + 130, 1));
    kalem.animate(adim, { duration: T, fill: 'both' });
  } else kalem.remove();
  D.oyuncular.forEach((k, i) => setTimeout(() => {
    const t = $(`.sut[data-id="${k.id}"] .toplam span`); if (!t || D?.soru_no !== no) return;
    const y = String(toplam(k.id)); if (t.textContent !== y) { t.textContent = y; t.animate([{ transform: 'scale(1.4)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); }
  }, 620 + i * 340));
}
const say = a => a.length < 2 ? a[0] ?? '' : `${a.slice(0, -1).join(', ')} ve ${a.at(-1)}`;
function bitti() {
  clearInterval(sayac); gonderilen = null;
  const p = D.oyuncular.map(o => ({ ...o, t: toplam(o.id) })), ust = Math.max(...p.map(x => x.t)), dip = Math.min(...p.map(x => x.t));
  const kaz = p.filter(x => x.t === ust), son = p.filter(x => x.t === dip);
  const [bas, ac] = p.length < 2 ? [`${ust} puan yazdın`, 'Asıl oyun arkadaşlarla, masayı kur çağır.']
    : ust === dip ? ['Berabere bitti', 'Bu sefer herkes kendi çayını öder.']
    : [kaz.length > 1 ? `${say(kaz.map(x => x.ad))} berabere kazandı` : `Masayı ${kaz[0].ad} aldı`, `Çayları ${say(son.map(x => x.ad))} ısmarlıyor.`];
  ekran.innerHTML = `<header class="kafa2"><div><h1></h1><p></p></div>${cayUst()}</header>${yazboz(0)}
  <footer class="tezgah son"><div class="basla"></div><div class="kucuk"><button class="duz" id="konu">Konular</button><button class="duz" id="kalk">Masadan kalk</button></div></footer>
  <dialog class="cekmece">${konular(true)}<button class="ana" id="tamam">Tamam</button></dialog>`;
  $('.kafa2 h1').textContent = bas; $('.kafa2 p').textContent = ac;
  const c = $('.cekmece'); $('#konu').onclick = () => c.showModal(); $('#tamam').onclick = () => c.close(); c.onclick = e => { if (e.target === c) c.close(); };
  $('#kalk').onclick = kalk; konularBagla(); yazbozBitir();
  if (p.length > 1 && ust !== dip) document.fonts.ready.then(() => kaz.forEach((k, i) => { const h = $(`.sut[data-id="${k.id}"] .toplam span`); if (h) ciz(h, 'halka', { sinif: 'kirmizi', pay: p.length > 4 ? 5 : 11, tohum: 5 + i, sure: 600, gecikme: 500 }); }));
  if (kaz.some(k => k.id === D.ben)) { ses.bitis(); titre([20, 60, 20, 60, 40]); } else ses.cin();
}
function bittiTaze() { $('#konu').hidden = !sahipMi(); konuTaze(); baslaTaze('Rövanş', 'rövanşı başlatınca devam'); }

/* ---------- başlangıç ---------- */
addEventListener('pointerdown', ses.uyan, { capture: true });
if (kayit.masa && (!davet || davet === kayit.masa.kod)) {
  ekran.className = 'yukleniyor';
  cagir('masa_durum', kimlik(), 1).then(d => gir({ ...kayit.masa, durum: d }))
    .catch(h => { if (h.message !== 'BAGLANTI') { delete kayit.masa; sakla(); } else bildir('BAGLANTI'); goster(); });
} else goster();

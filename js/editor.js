// Soru editörü: soruları listeler, arar, ekler, düzenler. Yetkiyi sunucu verir, burada yalnız ekran var.
import { cagir } from './ag.js?v=39';
import * as ses from './ses.js?v=39';
import { KONU, ekran, $, $$, tirnak, kacis, kayit, bildir, mesgul, pencere, kanca, sayi } from './ortak.js?v=39';
import { P, menu, menuBagla, tepe, tepeBagla, hesapSor, cagirP } from './kisi.js?v=39';
import { istakaya, TIK, CARPI } from './resim.js?v=39';
import { OZEL, bicim } from './ozel.js?v=39';
import { davet } from './acilis.js?v=39';

const EN_SORU = 110, EN_SIK = 32;
let ara = '', konu = '', yazilan = null, sonKonu = 'genel', istek = 0;
const sor = (f, v) => cagir(f, { p_anahtar: kayit.profil, ...v });

// Editör linkiyle gelen: hesabı yoksa önce onu açar
export async function editorLink() {
  if (!davet.editor) return;
  const kod = davet.editor; davet.editor = ''; history.replaceState(null, '', location.pathname);
  try { await hesapSor(); await cagirP('editor_ac', { p_kod: kod }); bildir('Editör açıldı. Profil sayfandan girebilirsin.'); if (!kanca.odada()) kanca.sekme('editor'); }
  catch (h) { if (h.message !== 'VAZGEC') bildir(h.message); }
}
export function editorEkran() {
  if (!P?.ben.yonetici) return kanca.sekme('profil');
  ara = konu = ''; yazilan = null; goster();   // her girişte bütün sorularla açılır
}
function goster() {
  ekran.classList.toggle('yaz', !!yazilan);
  return !yazilan ? liste() : OZEL[yazilan.tur] ? ozelForm() : form();
}

/* ---------- liste ---------- */
function liste() {
  ekran.innerHTML = `${tepe()}<section class="yaprak"><h1>Sorular <span id="adet"></span></h1>
    <div class="suz"><input type="search" id="ara" placeholder="Soru ya da cevap ara" aria-label="Soru ya da cevap ara" enterkeyhint="search" autocomplete="off" value="${kacis(ara)}"><select id="konusec" aria-label="Konu"></select></div>
    <div class="ic"><ul class="sorular"></ul></div>
    <div class="ekle"><button class="ana" id="yeni">Soru ekle</button></div></section>${menu('profil')}`;
  tepeBagla(); menuBagla(); konuYaz();
  let z; $('#ara').oninput = e => { ara = e.target.value; clearTimeout(z); z = setTimeout(getir, 280); };
  $('#ara').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  $('#konusec').onchange = e => { konu = e.target.value; getir(); };
  $('#yeni').onclick = () => { ses.uyan(); ses.dokun(); ac(bosSoru(OZEL[konu] ? konu : 'sik')); };
  getir();
}
const bosSoru = tur => ({ tur, konu: KONU[konu] ? konu : sonKonu, metin: '', dogru: '', yanlislar: ['', '', ''], sayi: null, birim: '', aktif: true });
function konuYaz(s = {}) {
  const k = $('#konusec'), top = Object.keys({ ...KONU, ...OZEL }).reduce((t, x) => t + (s[x] || 0), 0), n = x => s && top ? ` (${sayi(x || 0)})` : '';
  k.innerHTML = [['', `Hepsi${n(top)}`], ...Object.entries(KONU).map(([a, b]) => [a, b + n(s[a])]), ...Object.entries(OZEL).map(([a, b]) => [a, b.ad + n(s[a])]), ['kaldirilan', `Kaldırılanlar${n(s.kaldirilan)}`]].map(([a, b]) => `<option value="${a}">${b}</option>`).join('');
  k.value = konu;
}
async function getir(atla = 0) {
  atla = typeof atla === 'number' ? atla : 0; const no = ++istek; let l;
  try { l = await sor('soru_liste', { p_ara: ara, p_konu: konu || null, p_atla: atla }); } catch (h) { return bildir(h.message); }
  const u = $('.sorular'); if (!u || no !== istek) return;
  konuYaz(l.sayilar); $('#adet').textContent = sayi(l.toplam);
  const satir = l.sorular.map(q => `<li><button data-id="${q.id}"><b>${kacis(tirnak(q.metin))}</b>${q.tur === 'oylama' ? '' : `<span class="cevap">${TIK}<span class="el">${q.tur === 'tahmin' ? kacis(`${bicim(q.sayi, q.birim)} ${q.birim}`) : kacis(tirnak(q.dogru))}</span></span>`}${q.yanlislar.length ? `<span class="yanlislar">${q.yanlislar.map(y => `<i>${kacis(tirnak(y))}</i>`).join('')}</span>` : ''}${konu && konu !== 'kaldirilan' ? '' : `<small>${[OZEL[q.tur]?.ad, KONU[q.konu]].filter(Boolean).join(', ')}</small>`}</button></li>`).join('');
  if (!atla) { u.innerHTML = satir || `<li class="bosyazi">${ara ? 'Aradığın soru yok.' : 'Burada soru yok.'}</li>`; u.parentNode.scrollTop = 0; } else { $('.daha', u)?.remove(); u.insertAdjacentHTML('beforeend', satir); }
  l.sorular.forEach(q => { $(`[data-id="${q.id}"]`, u).onclick = () => { ses.uyan(); ses.dokun(); ac(q); }; });
  const say = $$('button[data-id]', u).length;
  if (say < l.toplam) { u.insertAdjacentHTML('beforeend', '<li class="daha"></li>'); new IntersectionObserver((g, o) => { if (g[0].isIntersecting) { o.disconnect(); getir(say); } }, { root: u.parentNode, rootMargin: '300px' }).observe($('.daha', u)); }
}

/* ---------- ekleme ve düzenleme: soru oyundaki haliyle yazılır ---------- */
function ac(q) { yazilan = { ...q, yanlislar: [...q.yanlislar] }; goster(); }
const listeyeDon = () => { yazilan = null; goster(); };
function form() {
  const q = yazilan, yeni = !q.id, ilk = JSON.stringify(q); let bozuk = false;
  ekran.innerHTML = `<header class="ust"><button class="duz" id="don">Listeye dön</button><button class="duz" id="ses" hidden></button></header>
  <h1 class="yazbas">${yeni ? 'Yeni soru' : q.aktif ? 'Soruyu düzenle' : 'Kaldırılmış soru'}</h1>${turSec(q)}
  <div class="konusira" role="radiogroup" aria-label="Konu">${Object.entries(KONU).map(([k, a]) => `<button role="radio" data-k="${k}" aria-checked="${k === q.konu}">${a}</button>`).join('')}</div>
  <section class="kart"><textarea class="metin" id="metin" rows="1" maxlength="${EN_SORU}" placeholder="Soruyu buraya yaz" aria-label="Soru" enterkeyhint="next">${kacis(tirnak(q.metin))}</textarea><small id="kalan"></small></section>
  ${istakaya([q.dogru, ...q.yanlislar].map((s, i) => `<label class="sik${i ? '' : ' dogru'}"><span class="govde"><span class="onyuz"><textarea rows="1" data-i="${i}" maxlength="${EN_SIK}" autocomplete="off" enterkeyhint="${i < 3 ? 'next' : 'done'}" placeholder="${i ? `${i}. yanlış şık` : 'Doğru cevap'}" aria-label="${i ? `${i}. yanlış şık` : 'Doğru cevap'}">${kacis(tirnak(s))}</textarea><s>${i ? CARPI : TIK}</s></span></span></label>`))}
  <p class="yaznot">Şıkların sırası oyunda her seferinde karışır.</p>
  <footer class="tezgah">${yeni ? '' : `<button id="durum">${q.aktif ? 'Oyundan kaldır' : 'Oyuna geri al'}</button>`}<button class="ana" id="kaydet">${yeni ? 'Soruyu ekle' : 'Kaydet'}</button></footer>`;
  const m = $('#metin'), sik = $$('.siklar textarea'), boy = x => { x.style.height = 'auto'; x.style.height = `${x.scrollHeight}px`; };
  const topla = () => { [m, ...sik].forEach(x => { if (/\n/.test(x.value)) x.value = x.value.replace(/\s*\n\s*/g, ' '); }); q.metin = m.value; q.dogru = sik[0].value; q.yanlislar = [1, 2, 3].map(i => sik[i].value); bozuk = JSON.stringify(q) !== ilk && !!(q.metin + q.dogru + q.yanlislar.join('')).trim(); boy(m); sik.forEach(boy); const k = EN_SORU - m.value.length; $('#kalan').textContent = k <= 30 ? `${k} harf kaldı` : ''; };
  m.oninput = topla; sik.forEach(s => s.oninput = topla); topla(); bozuk = false;
  m.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); sik[0].focus(); } };
  sik.forEach((s, i) => s.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); i < 3 ? sik[i + 1].focus() : s.blur(); } });
  $$('.konusira button').forEach(b => b.onclick = () => { q.konu = b.dataset.k; ses.dokun(); $$('.konusira button').forEach(x => x.setAttribute('aria-checked', x === b)); bozuk = true; });
  let emin; $('#don').onclick = e => { if (!bozuk || emin) return listeyeDon(); emin = true; e.target.textContent = 'Kaydetmeden çık? Tekrar dokun'; setTimeout(() => { emin = false; if (e.target.isConnected) e.target.textContent = 'Listeye dön'; }, 2800); };
  $('#kaydet').onclick = e => mesgul(e.currentTarget, async () => {
    const bos = !m.value.trim() ? m : sik.find(s => !s.value.trim()); if (bos) { bos.focus(); throw new Error(bos === m ? 'Önce soruyu yaz.' : 'Dört şıkkı da yaz.'); }
    if (m.value.trim().length < 8) { m.focus(); throw new Error('Soru çok kısa, biraz daha aç.'); }
    await sor('soru_yaz', { p_id: q.id ?? null, p_konu: q.konu, p_metin: q.metin, p_dogru: q.dogru, p_yanlislar: q.yanlislar });
    sonKonu = q.konu; ses.cin(); if (!yeni) { bildir('Kaydedildi.'); return listeyeDon(); }
    bildir('Soru eklendi. Sıradakini yazabilirsin.', 2600); ac(bosSoru('sik')); $('#metin').focus();
  });
  const d = $('#durum'); if (d) d.onclick = () => mesgul(d, async () => { await sor('soru_durum', { p_id: q.id, p_aktif: !q.aktif }); bildir(q.aktif ? 'Soru oyundan kaldırıldı. Kaldırılanlar listesinde duruyor.' : 'Soru oyuna geri alındı.'); listeyeDon(); });
  turBagla(q); if (yeni) m.focus();
}


// Yeni soruda üstten türü seçilir; yazılan soru metni türler arasında taşınır
const turSec = q => (q.id ? '' : `<div class="sekmeler tursec" role="tablist">${[['sik', 'Şıklı'], ['tahmin', 'Tahmin'], ['oylama', 'Oylama']].map(([k, a]) => `<button role="tab" data-tur="${k}" aria-selected="${k === (q.tur ?? 'sik')}">${a}</button>`).join('')}</div>`);
const turBagla = q => $$('.tursec button').forEach(b => b.onclick = () => { if (b.dataset.tur === (q.tur ?? 'sik')) return; ses.dokun(); ac({ ...bosSoru(b.dataset.tur), konu: KONU[q.konu] ? q.konu : sonKonu, metin: $('#metin').value }); });
function ozelForm() {
  const q = yazilan, yeni = !q.id, tahmin = q.tur === 'tahmin'; let bozuk = false;
  ekran.innerHTML = `<header class="ust"><button class="duz" id="don">Listeye dön</button><button class="duz" id="ses" hidden></button></header>
  <h1 class="yazbas">${yeni ? 'Yeni soru' : q.aktif ? 'Soruyu düzenle' : 'Kaldırılmış soru'}</h1>${turSec(q)}
  ${tahmin ? `<div class="konusira" role="radiogroup" aria-label="Konu">${Object.entries(KONU).map(([k, a]) => `<button role="radio" data-k="${k}" aria-checked="${k === q.konu}">${a}</button>`).join('')}</div>` : ''}
  <section class="kart"><textarea class="metin" id="metin" rows="1" maxlength="${EN_SORU}" placeholder="${tahmin ? 'Galata Kulesi kaç metre?' : 'Buluşmaya en geç kim gelir?'}" aria-label="Soru">${kacis(tirnak(q.metin))}</textarea><small id="kalan"></small></section>
  ${tahmin ? `<section class="sayiyaz"><label>Cevap<input id="sayi" inputmode="numeric" maxlength="7" autocomplete="off" value="${q.sayi ?? ''}"></label><label>Birim<input id="birim" maxlength="14" autocapitalize="off" autocomplete="off" placeholder="metre" value="${kacis(q.birim ?? '')}"></label></section><p class="yaznot">Cevap bir yılsa birimi boş bırak.</p>` : '<p class="yaznot">Şıklar masadaki kişilerin adları olur.</p>'}
  <footer class="tezgah">${yeni ? '' : `<button id="durum">${q.aktif ? 'Oyundan kaldır' : 'Oyuna geri al'}</button>`}<button class="ana" id="kaydet">${yeni ? 'Soruyu ekle' : 'Kaydet'}</button></footer>`;
  const m = $('#metin'), n = $('#sayi'), b = $('#birim'), boy = () => { if (/\n/.test(m.value)) m.value = m.value.replace(/\s*\n\s*/g, ' '); m.style.height = 'auto'; m.style.height = `${m.scrollHeight}px`; const k = EN_SORU - m.value.length; $('#kalan').textContent = k <= 30 ? `${k} harf kaldı` : ''; };
  m.oninput = () => { bozuk = true; boy(); }; boy(); if (n) { n.oninput = () => { bozuk = true; n.value = n.value.replace(/\D/g, ''); }; b.oninput = () => { bozuk = true; }; }
  $$('.konusira button').forEach(x => x.onclick = () => { q.konu = x.dataset.k; ses.dokun(); $$('.konusira button').forEach(y => y.setAttribute('aria-checked', y === x)); bozuk = true; });
  let emin; $('#don').onclick = e => { if (!bozuk || !m.value.trim() || emin) return listeyeDon(); emin = true; e.target.textContent = 'Kaydetmeden çık? Tekrar dokun'; setTimeout(() => { emin = false; if (e.target.isConnected) e.target.textContent = 'Listeye dön'; }, 2800); };
  $('#kaydet').onclick = e => mesgul(e.currentTarget, async () => {
    if (m.value.trim().length < 8) { m.focus(); throw new Error(m.value.trim() ? 'Soru çok kısa, biraz daha aç.' : 'Önce soruyu yaz.'); }
    if (tahmin && !n.value) { n.focus(); throw new Error('Cevabı sayıyla yaz.'); }
    await sor('ozel_yaz', { p_id: q.id ?? null, p_tur: q.tur, p_konu: tahmin ? q.konu : null, p_metin: m.value, p_sayi: tahmin ? +n.value : null, p_birim: tahmin ? b.value : null });
    if (tahmin) sonKonu = q.konu; ses.cin(); if (!yeni) { bildir('Kaydedildi.'); return listeyeDon(); }
    bildir('Soru eklendi. Sıradakini yazabilirsin.', 2600); ac(bosSoru(q.tur)); $('#metin').focus();
  });
  const d = $('#durum'); if (d) d.onclick = () => mesgul(d, async () => { await sor('soru_durum', { p_id: q.id, p_aktif: !q.aktif }); bildir(q.aktif ? 'Soru oyundan kaldırıldı. Kaldırılanlar listesinde duruyor.' : 'Soru oyuna geri alındı.'); listeyeDon(); });
  turBagla(q); if (yeni) m.focus();
}

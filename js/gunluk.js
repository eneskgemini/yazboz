// Günün 5 sorusu: duvar takvimi, sonuç ve arkadaşların tablosu
import { cagir, simdi } from './ag.js?v=26';
import * as ses from './ses.js?v=26';
import { ciz } from './kalem.js?v=26';
import { $, $$, ekran, kacis, kayit, sakla, mesgul, bildir, kanca, sakin, titre, sayi } from './ortak.js?v=26';
import { P, cagirP, hesapSor, menu, menuBagla, menuTaze, tepe, tepeBagla, yenile, yuz, yuzleriDoldur } from './kisi.js?v=26';
import { gonderResim, gunResmi, resimHazirla } from './paylasim.js?v=26';
import { itmeHal, itmeAc } from './itme.js?v=26';

export const BUGUN = 'Europe/Istanbul';
export function gunParca(t = simdi()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('tr-TR', { timeZone: BUGUN, day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' }).formatToParts(new Date(t)).map(x => [x.type, x.value]));
  const s = new Intl.DateTimeFormat('en-CA', { timeZone: BUGUN }).format(new Date(t));   // 2026-12-23
  return { gun: p.day, ay: p.month.toLocaleUpperCase('tr'), yil: p.year, ad: p.weekday, no: Math.round((Date.parse(s) - Date.parse(`${p.year}-01-01`)) / 864e5) + 1, tarih: s };
}
export const saniye = ms => (ms < 60000 ? `${Math.round(ms / 1000)} sn` : `${Math.floor(ms / 60000)} dk ${Math.round(ms / 1000) % 60} sn`);
const yaprak = g => `<div class="tust"><span>${g.yil}</span><b>${g.ay}</b><span>${g.no}. gün</span></div><p class="tgun${g.ad === 'Pazar' ? ' pazar' : ''}">${g.gun}</p><p class="tad">${g.ad}</p>`;

let T = null, tarih = '', kimin = '', yeniBitti = false;
export const gunBitti = () => { yeniBitti = true; };
export async function gunEkran() {
  const g = gunParca();
  if (tarih !== g.tarih || kimin !== P?.ben.id) { T = null; tarih = g.tarih; kimin = P?.ben.id; }   // gün ya da hesap değişti
  const oynandi = T ? T.bitti : P?.gunluk?.bitti;
  ekran.innerHTML = `${tepe()}<section class="takvim"><div class="karton"><h1>Günün 5 sorusu</h1><div class="blok"><div class="tyaprak">${yaprak(g)}<ol class="tkutu">${'<li></li>'.repeat(5)}</ol></div><i class="teneke"></i></div></div><p class="gunnot">Herkese aynı 5 soru, günde bir kez</p></section>
  <section class="yaprak gunluk"><div class="ic"></div></section><div class="altus"></div>${menu('ana')}`;
  menuBagla(); tepeBagla(); alt(oynandi);
  if (kayit.gun !== g.tarih) { kayit.gun = g.tarih; sakla(); if (!sakin()) kopar(gunParca(simdi() - 864e5)); }
  if (P) await gunTaze(true); else liste();
}
// Dünün yaprağı yırtılıp düşer
function kopar(dun) {
  const b = $('.blok'), y = document.createElement('div'); y.className = 'tyaprak eski'; y.innerHTML = yaprak(dun); $('.teneke', b).before(y);
  setTimeout(() => ses.yirt(), 380);
  y.animate([{ transform: 'none', easing: 'ease-in' }, { offset: .16, transform: 'rotate(1.5deg) translateY(2px)' }, { offset: .42, transform: 'rotate(9deg) translate(6px, 12px)', easing: 'cubic-bezier(.5, 0, .9, .6)' }, { transform: 'rotate(34deg) translate(150px, 105vh)' }], { duration: 1150, delay: 320, fill: 'both' }).finished.then(() => y.remove()).catch(() => {});
}
export async function gunTaze(ilk) {
  if (!P || !$('.takvim')) return;
  let t; try { t = await cagirP('gunluk_tablo'); } catch (h) { if (ilk) bildir(h.message); return; }
  const y = $('.takvim'); if (!y) return;
  if (t.gun !== tarih) { if (!ilk) gunEkran(); return; }
  const once = T; T = t; if (P.gunluk) Object.assign(P.gunluk, { bitti: t.bitti, dogru: t.dogru, seri: t.seri });
  if (t.bitti) { if (!$('.tkutu.dolu')) sonucYaz(yeniBitti); yeniBitti = false; }
  if (ilk || JSON.stringify(once) !== JSON.stringify(t)) { alt(t.bitti); liste(); }
}
function sonucYaz(canli) {
  const l = $$('.tkutu li'), hiz = canli && !sakin();
  $('.tkutu').classList.add('dolu'); $('.tkutu').setAttribute('aria-label', `5 soruda ${T.dogru} doğru`);
  T.cevap.forEach((d, i) => {
    const y = () => { if (!l[i].isConnected) return; l[i].className = d ? 'bildi' : 'olmadi'; ciz(l[i], d ? 'tik' : 'carpi', { sure: 220, canli: hiz, tohum: i + 2 }); if (hiz) { ses.kalem(); titre(8); } };
    hiz ? setTimeout(y, 500 + i * 330) : y();
  });
  const not = () => { const b = $('.blok .tyaprak:not(.eski)'); if (!b) return; b.insertAdjacentHTML('beforeend', `<p class="tnot el"><b>${T.dogru}/5</b></p>`); ciz($('.tnot b'), 'halka', { sinif: 'kirmizi', pay: 9, tohum: 4, sure: 460, canli: hiz }); if (hiz) { T.dogru > 3 ? ses.bitis() : ses.onay(); if (T.dogru > 3) titre([20, 60, 20]); } };
  hiz ? setTimeout(not, 500 + 5 * 330 + 150) : not();
}
function alt(bitti) {
  const a = $('.altus'), hal = `${!!bitti}${!!T}`; if (!a || a.dataset.b === hal) return; a.dataset.b = hal;
  a.innerHTML = `<button class="ana">${bitti ? 'Gruba gönder' : 'Başla'}</button>`; const b = $('button', a);
  const g = gunParca(), uret = () => gunResmi(g, T, P), ad = `gun-${g.tarih}-${P?.ben.ad}`;
  b.onclick = bitti ? () => mesgul(b, async () => { if (T) await gonderResim(ad, uret, `Yazboz'da günün 5 sorusunda ${T.dogru} bildim. Geçebilir misin?`); })
    : () => mesgul(b, async () => { ses.uyan(); ses.dokun(true); await hesapSor(); if (!T && P) { await gunTaze(true); if (T?.bitti) return; }
      try { const r = await cagirP('gunluk_basla'); if (r.bitti) { await yenile(); return gunTaze(true); } kanca.gir(r); } catch (h) { if (h.message === 'GUN_OYNANDI') gunTaze(true); throw h; } });
  if (bitti && T) resimHazirla(ad, uret);
}
async function liste() {
  const u = $('.gunluk .ic'); if (!u) return; const l = T?.liste ?? [], b = T?.bitti; ekran.classList.toggle('sade', !l.length && !b);
  u.innerHTML = `${b ? `<p class="gunsatir"><span>${T.kisi > 1 ? `${sayi(T.kisi)} kişide <b>${sayi(T.sira)}.</b> sıradasın` : 'Bugün ilk oynayan sensin'}</span>${T.seri > 1 ? `<span class="el">${T.seri} gün üst üste</span>` : ''}</p>` : T?.seri ? `<p class="gunsatir"><span>Serin bozulmasın</span><span class="el">${T.seri} gün</span></p>` : ''}
    ${l.length < 2 ? '<div class="itmeyer"></div>' : ''}${l.length ? `<ul class="liste">${l.map(k => `<li${k.id === P.ben.id ? ' class="benim"' : ''}>${yuz(k)}<span class="isim">${kacis(k.ad)}<small>${b ? saniye(k.ms) : 'Bugün oynadı'}</small></span>${b ? `<b class="puan el">${k.dogru}/5</b>` : ''}</li>`).join('')}</ul>` : ''}${l.length < 2 ? '' : '<div class="itmeyer"></div>'}`;
  yuzleriDoldur(u); if (b) itmeSatir($('.itmeyer', u), 'Akşam hatırlat');
}
// Bildirim satırı: kapalıysa açma düğmesi; iPhone'da önce ana ekrana ekleme adımı
export async function itmeSatir(yer, ad, hep) {
  const h = await itmeHal(); if (!yer.isConnected || !h || (h === 'acik' && !hep)) return;
  yer.innerHTML = `<div class="itme"><span>${ad}${h === 'ekle' ? '<small>Önce Paylaş, sonra Ana Ekrana Ekle</small>' : h === 'yasak' ? '<small>İzin kapalı. Telefonun ayarlarından aç.</small>' : ''}</span>${h === 'kapali' || h === 'acik' ? `<button class="minik${h === 'acik' ? '' : ' dolu'}">${h === 'acik' ? 'Kapat' : 'Aç'}</button>` : ''}</div>`;
  const b = $('button', yer); if (b) b.onclick = () => mesgul(b, async () => { ses.dokun(true); const y = await itmeAc(h !== 'acik'); if (y === 'acik') { ses.onay(); bildir('Bildirimler açıldı.'); } if (hep || y !== 'acik') itmeSatir(yer, ad, hep); else yer.innerHTML = ''; });
}

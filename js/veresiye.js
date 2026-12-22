// Veresiye defteri: arkadaşlar arasında çay borcu
import * as ses from './ses.js?v=21';
import { ciz } from './kalem.js?v=21';
import { ekran, $, $$, kacis, bildir, mesgul, pencere, kanca } from './ortak.js?v=21';
import { P, yuz, yuzleriDoldur, cagirP, menu, menuBagla, tepe, tepeBagla, hesapSor } from './kisi.js?v=21';

const hepsi = () => P?.veresiye ?? [];
export const alacak = () => hepsi().filter(v => !v.benden).reduce((a, v) => a + v.adet, 0);
export const borc = () => hepsi().filter(v => v.benden).reduce((a, v) => a + v.adet, 0);
export const hesabi = id => { const v = hepsi().find(x => x.id === id); return v ? (v.benden ? -v.adet : v.adet) : 0; };

// Çetele: dört dik çizgi, beşincisi üstünden geçer
function cetele(n, tohum) {
  let a = [...tohum].reduce((t, h) => (t * 31 + h.charCodeAt(0)) >>> 0, 7); const r = k => { a = (a * 1103515245 + 12345) >>> 0; return ((a >>> 16) / 65536 - .5) * k; };
  const y = Math.min(n, 25), g = Math.ceil(y / 5); let d = '';
  for (let i = 0; i < y; i++) {
    const o = Math.floor(i / 5) * 34 + 4, k = i % 5;
    d += k < 4 ? `M${(o + k * 6 + r(1.6)).toFixed(1)} ${(4 + r(3)).toFixed(1)}Q${(o + k * 6 + 1.4 + r(2)).toFixed(1)} 13 ${(o + k * 6 - .6 + r(1.8)).toFixed(1)} ${(23 + r(3)).toFixed(1)}` : `M${(o - 4 + r(1.5)).toFixed(1)} ${(19 + r(3)).toFixed(1)}Q${o + 9} ${(14 + r(2)).toFixed(1)} ${(o + 23 + r(2)).toFixed(1)} ${(6 + r(3)).toFixed(1)}`;
  }
  return `<svg class="cetele" viewBox="0 0 ${g * 34} 27" style="width:${g * 34}px" aria-hidden="true"><path d="${d}"/></svg>`;
}
const satir = v => `<li data-id="${v.id}"${v.benden ? ' class="benden"' : ''}>${yuz(v)}<div class="kimne"><b class="el">${kacis(v.ad)}</b>${cetele(v.adet, v.id)}</div><p class="kaccay"><b class="el">${v.adet}</b>çay</p>
  ${v.benden ? `<div class="defterdugme"><button class="minik dolu" data-ode="${v.id}">Öde</button></div>` : `<div class="defterdugme"><button class="minik" data-odendi="${v.id}">Borcu sil</button><button class="minik dolu" data-iste="${v.id}"${v.istek && Date.now() - v.istek < 216e5 ? ' disabled>İstendi' : '>Çayını iste'}</button></div>`}</li>`;
function defterIc() {
  const l = hepsi(), al = l.filter(v => !v.benden), ver = l.filter(v => v.benden);
  if (!l.length) return '<p class="bosyazi">Defter tertemiz, kimsenin kimseye borcu yok.</p><p class="defternot">Arkadaşlarınla oda kurup oynayınca sonuncu olan, masadaki herkese bir çay yazar.</p>';
  return `<dl class="defterozet"><div><dt>Alacağın</dt><dd><b class="el">${alacak()}</b> çay</dd></div><div><dt>Borcun</dt><dd><b class="el">${borc()}</b> çay</dd></div></dl>
    ${al.length ? `<h2>Sana borçlu olanlar</h2><ul>${al.map(satir).join('')}</ul>` : ''}
    ${ver.length ? `<h2>Senin borçların</h2><ul>${ver.map(satir).join('')}</ul><p class="defternot">Ödediğin çay senin bardağından düşer, alacaklının bardağına eklenir.</p>` : ''}`;
}
function bagla(kok, taze) {
  yuzleriDoldur(kok);
  $$('[data-iste]', kok).forEach(b => b.onclick = () => mesgul(b, async () => { const v = hepsi().find(x => x.id === b.dataset.iste); await cagirP('cay_iste', { p_kim: b.dataset.iste }); ses.cin(1); bildir(`${v.ad} haberi alacak.`); taze(); }));
  $$('[data-ode]', kok).forEach(b => b.onclick = () => ode(b.dataset.ode, taze, kok));
  $$('[data-odendi]', kok).forEach(b => b.onclick = () => odendi(b.dataset.odendi, kok, taze));
}
// Kaç çay olduğunu seçtiren küçük pencere: n değişince not yenilenir
function kacCay({ baslik, not, dugme, en, ilk = 1 }, tamam) {
  let n = ilk;
  const d = pencere(`<h2>${baslik}</h2>${en > 1 ? '<div class="kacsay"><button class="ikinci" id="eksi" aria-label="Azalt">−</button><b class="el" role="status"></b><button class="ikinci" id="arti" aria-label="Artır">+</button></div>' : ''}<p class="aciklama cayhesap"></p><button class="ana" id="sil"></button>`, 'caypen');
  const y = (k, ses1) => {
    n = Math.max(1, Math.min(en, k)); $('.cayhesap', d).innerHTML = not(n); $('#sil', d).textContent = dugme(n); if (ses1) ses.dokun(true);
    if (en > 1) { $('.kacsay b', d).textContent = n; $('#eksi', d).disabled = n < 2; $('#arti', d).disabled = n >= en; }
  };
  y(n); if (en > 1) { $('#eksi', d).onclick = () => y(n - 1, 1); $('#arti', d).onclick = () => y(n + 1, 1); }
  const s = $('#sil', d); s.onclick = () => mesgul(s, () => tamam(n, d));
}
function karalaVe(id, kok, sonra) {   // önce çetele karalanır, sonra defter yenilenir
  const l = kok && $(`li[data-id="${id}"] .cetele`, kok); if (l) { ciz(l.parentNode, 'karala', { sinif: 'silen', sure: 420, tohum: 5 }); ses.karala(420, .5); }
  setTimeout(sonra, l ? 700 : 0);
}
// Borç kendi bardağından ödenir
function ode(id, taze, kok) {
  const v = hepsi().find(x => x.id === id && x.benden); if (!v) return; const var_ = P.ben.enerji;
  if (var_ < 1) return kanca.enerji(true);
  kacCay({ baslik: v.adet > 1 ? 'Kaç çay ödüyorsun?' : 'Çay borcunu öde', en: Math.min(v.adet, var_), ilk: Math.min(v.adet, Math.max(1, var_ - 1)),   // oynamaya en az 1 çay kalsın
    not: n => `Alacaklın ${kacis(v.ad)}. Bardağında ${var_} çay var, ödeyince <b>${var_ - n}</b> kalır.`, dugme: n => `${n} çay öde` }, async (n, d) => {
    kanca.beklet = true;
    try { await cagirP('cay_ode', { p_kim: id, p_adet: n }); } finally { kanca.beklet = false; }
    d.close(); karalaVe(id, kok, () => { ses.cin(2); bildir(`${v.ad} ${n} çayını aldı.`); taze(); kanca.sor?.(); });
  });
}
kanca.ode = ode;
function odendi(id, kok, taze) {
  const v = hepsi().find(x => x.id === id && !x.benden); if (!v) return;
  kacCay({ baslik: v.adet > 1 ? 'Kaç çay silinsin?' : 'Borç silinsin mi?', en: v.adet, not: () => `${kacis(v.ad)} çayını dışarıda ısmarladıysa ya da vazgeçtiysen sil. Bardağına çay eklenmez.`, dugme: n => (v.adet > 1 ? `${n} çayı sil` : 'Borcu sil') }, async (n, d) => {
    kanca.beklet = true;
    try { await cagirP('cay_odendi', { p_kim: id, p_adet: n }); } finally { kanca.beklet = false; }
    d.close(); karalaVe(id, kok, () => { ses.onay(); taze(); });
  });
}
/* ---------- sayfa, pencere, arkadaşlar sayfasındaki kapak ---------- */
export function veresiyeEkran() {
  ekran.innerHTML = `${tepe()}<section class="defterim"><div class="yapragi"><header><h1>Veresiye Defteri</h1><button class="duz" id="geri">Kapat</button></header><div class="ic defterliste">${P ? defterIc() : '<p class="bosyazi">Defterini görmek için önce adını yaz.</p><button class="ana" id="girs">Hesap aç</button>'}</div></div></section>${menu('dost')}`;
  menuBagla(); tepeBagla(); $('#geri').onclick = () => { ses.dokun(); kanca.sekme('dost'); };
  const g = $('#girs'); if (g) g.onclick = () => hesapSor().then(() => kanca.sekme('veresiye')).catch(() => {});
  bagla($('.defterliste'), veresiyeEkran);
}
export function defterPencere() {
  const d = pencere('<h2>Veresiye Defteri</h2><div class="defterliste"></div>', 'defterpen'), k = $('.defterliste', d);
  const y = () => { if (!k.isConnected) return; k.innerHTML = defterIc(); bagla(k, y); }; y();
}
kanca.kapakYazi = () => { const a = alacak(), b = borc(); return a && b ? `${a} çay alacağın, ${b} çay borcun var` : a ? `${a} çay alacağın var` : b ? `${b} çay borcun var` : 'Şimdilik borç yok'; };

// Çay ocağı: markayla içecek, bardak, tabak ve fırlatmalık. Alınmamış olan önce denenir, sonra alınır
import { cagir } from './ag.js?v=30';
import * as ses from './ses.js?v=30';
import { $, $$, ekran, kacis, kayit, sakla, mesgul, bildir, pencere, sayi, kanca, sakin, titre } from './ortak.js?v=30';
import { P, cagirP, menu, menuBagla, tepe, tepeBagla, yuz, yuzleriDoldur, gorCoz, TABAK, ICECEK } from './kisi.js?v=30';
import { ESYA, resim, atDene } from './at.js?v=30';

let L = null, sekme = 'bardak', dene = null, secili = null;   // dene: ekrandaki örnek; secili: denenen ama daha alınmamış eşya
export const dukkanYukle = () => (L ? Promise.resolve(L) : cagir('dukkan', {}, 1).then(l => (L = l)));
const esya = kod => L?.find(e => e.kod === kod), bende = kod => !esya(kod)?.fiyat || P.ben.esyam.includes(kod);
const ALAN = { tabak: 't', icecek: 'i', boy: 'b' }, BOY = { k: 'Küçük', b: 'Büyük' };
const adi = kod => ({ ...TABAK, ...ICECEK, ...BOY, foto: 'Fotoğrafım' })[kod] ?? ESYA.find(e => e?.a === kod)?.ad;
const fiyat = n => `<i class="fiyat"><img src="gorsel/marka-tek.webp" alt="" draggable="false">${sayi(n)}</i>`;
const yazi = g => `${g.t}.${g.i}.${g.b}.${g.m}`, takili = () => gorCoz(P.ben.gor);
kanca.fiyat = kod => (esya(kod)?.fiyat ? fiyat(esya(kod).fiyat) : null);
kanca.ocak = s => { sekme = s ?? sekme; dene = secili = null; kanca.sekme('ocak'); };

export async function ocakEkran() {
  if (!P) return kanca.sekme('ana');
  ekran.innerHTML = `${tepe()}<section class="yaprak ocak"><h1>Çay ocağı</h1><div class="sahne"><ul class="sirada" style="--n:1"><li class="ben"></li></ul></div>
    <div class="sekmeler" role="tablist">${[['bardak', 'Bardağım'], ['at', 'Fırlatmalık']].map(([k, a]) => `<button role="tab" data-t="${k}" aria-selected="${k === sekme}">${a}</button>`).join('')}</div><div class="ic"></div></section><div class="altus" hidden></div>${menu('profil')}`;
  menuBagla(); tepeBagla(); sahne();
  $$('.ocak .sekmeler [data-t]').forEach(b => b.onclick = () => { sekme = b.dataset.t; dene = secili = null; ses.dokun(); $('.sahne .iz')?.remove(); $$('.ocak .sekmeler [data-t]').forEach(x => x.setAttribute('aria-selected', x === b)); sahne(); liste(); $('.ocak .ic').scrollTop = 0; });
  try { await dukkanYukle(); } catch (h) { return bildir(h.message); }
  if ($('.ocak')) liste();
}
// Başka bir telefonda değiştirilmiş olabilir; denerken dokunma
export function ocakTaze() { if (!P) return kanca.sekme('ana'); if (!secili && L && $('.ocak .ic')?.firstChild) sahne(); }

function sahne(zipla) {
  const l = $('.sahne li'); if (!l) return; const g = yazi(dene ?? takili()), b = P.ben;
  if (l.dataset.g !== g + b.foto) { l.dataset.g = g + b.foto; l.innerHTML = `${yuz({ id: b.id, foto: b.foto, gor: g })}<span class="isim">${kacis(b.ad)}</span>`; yuzleriDoldur(l); }
  if (zipla && !sakin()) $('.yuz', l).animate([{ transform: 'scale(.86)' }, { transform: 'scale(1.07)', offset: .55 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
}
const kutu = (kod, ic, basili) => `<button class="esya" data-kod="${kod}" aria-pressed="${basili}">${ic}<b>${adi(kod)}</b>${bende(kod) ? '' : fiyat(esya(kod).fiyat)}</button>`;
function liste() {
  const b = P.ben, u = $('.ocak .ic'), y = u.scrollTop, g = dene ?? takili(), sirali = tur => L.filter(e => e.tur === tur).map(e => e.kod);
  if (sekme === 'at') u.innerHTML = `<div class="esyalar">${ESYA.slice(1).map((e, i) => kutu(e.a, `<img class="at" src="${resim(e.a)}" alt="" draggable="false">`, secili ? secili === e.a : (kayit.elde ?? 1) === i + 1)).join('')}</div>`;
  else u.innerHTML = `<h2>${b.foto ? 'Tabağın üstü' : 'İçecek'}</h2><div class="esyalar">${b.foto ? kutu('foto', yuz({ id: b.id, foto: b.foto, gor: `${g.t}.cay.k.f` }), g.m === 'f') : ''}${sirali('icecek').map(k => kutu(k, yuz({ gor: `${g.t}.${k}.${g.b}.b` }), g.i === k && !(b.foto && g.m === 'f'))).join('')}</div>
    <h2>Bardak</h2><div class="esyalar">${sirali('boy').map(k => kutu(k, yuz({ gor: `${g.t}.${g.i}.${k}.b` }), g.b === k)).join('')}</div>
    <h2>Tabak</h2><div class="esyalar">${sirali('tabak').map(k => kutu(k, `<span class="yuz"><img class="tb" src="gorsel/t-${k}.webp" alt="" draggable="false"></span>`, g.t === k)).join('')}</div>`;
  u.scrollTop = y; $$('.esya', u).forEach(b => b.onclick = () => sec(b.dataset.kod, b));
  yuzleriDoldur(u);
  tus();
}
const ciz = () => { sahne(true); liste(); };
const yaz = kod => cagirP('gorunum_sec', { p_kod: kod }).then(() => { if (!secili) { dene = null; sahne(); } }).catch(h => { bildir(h.message); dene = null; ciz(); });
function sec(kod, b) {
  const e = esya(kod), ne = ESYA.findIndex(x => x?.a === kod); titre(8);
  if (ne > 0) {
    secili = bende(kod) ? null : kod; if (!secili) { kayit.elde = ne; sakla(); }
    $$('.esya').forEach(x => x.setAttribute('aria-pressed', x === b)); tus(); return atDene(ne, $('.sahne li'), $('img', b));
  }
  ses.tas(.5); const a = ALAN[e?.tur]; dene = a ? { ...takili(), [a]: kod } : { ...takili(), m: 'f' }; if (a === 'i' || a === 'b') dene.m = 'b';   // içecek denerken bardak görünsün
  secili = bende(kod) ? null : kod; ciz(); if (!secili) yaz(kod);
}
const alYazi = kod => { const e = esya(kod), eksik = e.fiyat - P.ben.coin; return eksik > 0 ? `<button class="ikinci" disabled>${sayi(eksik)} marka eksik</button>` : `<button class="ana">Al ${fiyat(e.fiyat)}</button>`; };
function tus() {
  const a = $('.altus'); a.hidden = !secili; if (!secili) { a.innerHTML = ''; return; }
  a.innerHTML = alYazi(secili); const b = $('.ana', a); if (b) b.onclick = () => mesgul(b, async () => { const k = secili; await al(k); secili = dene = null; if ($('.ocak')) ciz(); });
}
async function al(kod) {
  await cagirP('esya_al', { p_kod: kod }); ses.onay(); setTimeout(() => ses.tas(.6), 120); titre([15, 40, 15]);
  const ne = ESYA.findIndex(x => x?.a === kod); if (ne > 0) { kayit.elde = ne; sakla(); }
}
// Oyun içinde tepsideki kilitli eşyaya dokununca
kanca.esyaAl = async (kod, sonra) => {
  try { await dukkanYukle(); } catch (h) { return bildir(h.message); }
  const d = pencere(`<div class="enerjikutu"><img class="esyaresim" src="${resim(kod)}" alt=""><div><h2>${adi(kod)}</h2><p>${sayi(P.ben.coin)} markan var.</p></div></div>${alYazi(kod)}`), b = $('.ana', d);
  if (b) b.onclick = () => mesgul(b, async () => { await al(kod); d.close(); sonra?.(); });
};

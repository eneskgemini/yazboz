// Boz hakkı: yazbozda rakip seçilir, sonraki soruda sen bilir o bilemezse son puanı kırmızı kalemle karalanır
import { cagir } from './ag.js?v=41';
import * as ses from './ses.js?v=41';
import { $, $$, kacis, kayit, sakla, kanca, bildir, titre, sakin } from './ortak.js?v=41';
import { ciz } from './kalem.js?v=41';

const oda = () => kanca.odada(), kisi = id => oda().oyuncular.find(o => o.id === id), adi = id => (id === oda().ben ? 'Sen' : kisi(id)?.ad ?? '');
const siradaki = () => { const D = oda(); return D.durum === 'cevap' ? D.soru_no + 1 : D.soru_no; };
const bekleyen = () => oda().oyuncular.filter(o => o.boz && o.boz.soru === siradaki() && o.boz.tuttu == null && kisi(o.boz.kime));
// Aynı kişiyi bozmak isteyenler tek şeritte toplanır, önce beni ilgilendiren
export const seritler = () => { const g = new Map(), ben = oda().ben; bekleyen().forEach(o => g.set(o.boz.kime, [...(g.get(o.boz.kime) ?? []), o.id])); return [...g].sort((a, b) => (b[0] === ben) - (a[0] === ben) || b[1].includes(ben) - a[1].includes(ben) || b[1].length - a[1].length).slice(0, 2); };
export const silinen = (id, n) => oda().bozulan?.find(b => b.kime === id && b.soru === n);
export const yeniSilinen = id => (oda().bozulan ?? []).filter(b => b.no === oda().soru_no && (!id || b.kime === id));
// Son soru iki kat yazılır
export const ikiKat = () => { const D = oda(); return D.tur !== 'gunluk' && D.toplam > 1 && D.soru_no === D.toplam; };

const hakVar = () => { const D = oda(), b = kisi(D.ben)?.boz; return D.durum === 'cevap' && D.tur !== 'gunluk' && D.bozulan && D.oyuncular.length > 1 && D.soru_no < D.toplam && (!b || (b.soru === D.soru_no + 1 && b.tuttu == null)); };
// Yazbozun altında rakiplerin tuşu, kendi sütununda kırmızı kalem
export const bozTus = (id, puanli) => (!hakVar() ? '' : `<div class="bozyer">${id === oda().ben ? '<img src="gorsel/kalem-yatik.webp" alt="Boz hakkın duruyor" draggable="false">' : `<button class="bozt" data-boz="${id}" aria-pressed="false"${puanli ? '' : ' disabled'}>Boz</button>`}</div>`);
export function bozBagla(kimlik, al) {
  const t = $$('.bozt'); if (!t.length) return;
  t.forEach(b => b.onclick = async e => {
    e.stopPropagation(); const D = oda(), ayni = b.getAttribute('aria-pressed') === 'true'; ses.uyan();
    t.forEach(x => x.setAttribute('aria-pressed', x === b && !ayni)); if (ayni) ses.dokun(); else { ses.kalem(); titre([10, 40, 18]); }
    try { al(await cagir('boz', { ...kimlik(), p_kime: ayni ? null : b.dataset.boz })); } catch (h) { if (oda() === D) bozTaze(); bildir(h.message); }
  });
  if (!kayit.bozgor && t.some(b => !b.disabled)) { kayit.bozgor = 1; sakla(); setTimeout(() => $('.bozt') && bildir('Birini boz: sen bilir, o bilemezse puanı silinir.', 4200), 700); }
}
// Kimin kimi bozacağı herkese görünür: yazbozda adın, soruda bardağın çevresinde kırmızı halka
export function bozTaze() {
  const D = oda(); if (!D?.bozulan) return; const b = bekleyen(), hedef = new Set((D.durum === 'cevap' && !$('.yb') ? D.oyuncular.filter(o => o.boz?.soru === D.soru_no) : b).map(o => o.boz.kime));
  $$('.sirada li[data-id] .yuz, .defter .sut[data-id] .kim span').forEach(y => {
    const id = y.closest('[data-id]').dataset.id, h = $(':scope > .hedef', y);
    if (!hedef.has(id)) return h?.remove();
    if (!h) ciz(y, 'halka', { sinif: 'kirmizi hedef', pay: y.matches('.yuz') ? 5 : 7, tohum: 3 + id.charCodeAt(0), sure: 420 });
  });
  const ben = b.find(o => o.id === D.ben); $$('.bozt').forEach(t => t.setAttribute('aria-pressed', ben?.boz.kime === t.dataset.boz));
  const k = $('.bozlar'); if (!k) return;
  const g = seritler(), var_ = new Map($$('li', k).map(l => [l.dataset.k, l]));
  g.forEach(([hedef, kim], i) => {
    const adlar = kim.map(adi).join(', '), yazi = kim.length > 1 && adlar.length > 15 ? `${kim.length} kişi` : adlar; let l = var_.get(hedef); var_.delete(hedef);
    if (l) { $('span', l).textContent = yazi; return; }
    l = document.createElement('li'); l.dataset.k = hedef; l.innerHTML = `<span>${kacis(yazi)}</span><img src="gorsel/kalem-yatik.webp" alt="bozuyor" draggable="false"><b>${kacis(adi(hedef))}</b>`; k.append(l);
    const gec = Math.max(0, 1500 - (3400 - (D.basla - kanca.simdi()))) + i * 160; if (sakin()) return;
    l.animate([{ opacity: 0, transform: 'translateY(26px) rotate(3deg) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: gec, easing: 'cubic-bezier(.3,.7,.3,1.3)', fill: 'backwards' });
    setTimeout(() => { if (!l.isConnected) return; ciz($('b', l), 'halka', { sinif: 'kirmizi', pay: 6, tohum: 9 + i, sure: 380 }); ses.kalem(); if (hedef === oda()?.ben) titre([30, 50, 30]); }, gec + 240);
  });
  var_.forEach(l => l.remove());
}
// Yazboza puanlar yazıldıktan sonra kırmızı kalem gelir, silinen puanı karalar
export function karalaYeni(ekran, bekle, sonra) {
  const D = oda(), no = D.soru_no, L = yeniSilinen(), tutmayan = D.oyuncular.filter(o => o.boz?.soru === no && o.boz.tuttu === false), ayni = () => oda()?.soru_no === no && $('.defter .yb, .yb');
  const p = y => { const e = $('.kafa2 p'); if (e) e.textContent = y; };
  if (!L.length) { if (tutmayan.length) setTimeout(() => ayni() && p(tutmayan.some(o => o.id === D.ben) ? 'Bozamadın' : `${tutmayan.map(o => o.ad).join(', ')} bozamadı`), bekle); return; }
  L.forEach((b, i) => setTimeout(() => {
    if (!ayni()) return; const h = $(`.sut[data-id="${b.kime}"] li[data-n="${b.soru}"] span`), a = ekran.getBoundingClientRect(), r = h?.getBoundingClientRect(), x = r && r.left - a.left + r.width / 2, y = r && r.top - a.top + r.height / 2; if (h) ciz(h, 'karala', { sinif: 'kirmizi', pay: 9, tohum: b.soru + 3, sure: 640 }); ses.karala(640, .65, 58); titre(b.kime === D.ben ? [40, 30, 40, 30, 60] : 25);
    if (h && !sakin()) {   // silinen puan devirde kaldıysa karalanacak satır yoktur, toplam yine düşer
      const k = document.createElement('img'); k.className = 'yazan'; k.src = 'gorsel/kalem-kirmizi.webp'; k.alt = ''; ekran.append(k);
      k.animate([{ translate: `${a.width + 40}px ${y + 90}px`, offset: 0 }, ...Array.from({ length: 9 }, (_, q) => ({ translate: `${x - 15 + q * 3.6}px ${y + (q % 2 ? -8 : 7)}px`, offset: .2 + q * .065 })), { translate: `${a.width + 60}px ${y + 120}px`, offset: 1 }], { duration: 800, fill: 'both' }).finished.then(() => k.remove()).catch(() => {});
    }
    setTimeout(() => { if (!ayni()) return; sonra(b); if (b.kime === D.ben) ses.yanlisSesi(); if (i < L.length - 1) return;
      const kim = [...new Set(L.map(q => q.kime))], h1 = $('.kafa2 h1'); if (h1) h1.textContent = kim.length === 1 && kim[0] === D.ben ? 'Bozuldun' : `${kim.map(adi).join(' ve ')} bozuldu`;
      p(L.length > 1 ? L.map(q => `${adi(q.kim)} ${q.eski}`).join(', ') + ' puan sildi' : L[0].kim === D.ben ? `${L[0].eski} puanını sildin` : `${adi(L[0].kim)} ${L[0].eski} puanını sildi`); }, 600);
  }, bekle + i * 760));
}

// Şıksız sorular. Tahmin: herkes bir sayı yazar, en yakın kazanır. Oylama: şıklar masadakiler, çoğunluğu tutturan kazanır
import * as ses from './ses.js?v=41';
import { KONU, $, $$, kacis, kanca, sayi, sakin, titre } from './ortak.js?v=41';
import { yuz, yuzleriDoldur } from './kisi.js?v=41';
import { konuIz } from './rozet.js?v=41';
import { ciz } from './kalem.js?v=41';
import { TIK } from './resim.js?v=41';

const oda = () => kanca.odada(), kisi = id => oda().oyuncular.find(o => o.id === id);
export const OZEL = { tahmin: { ad: 'Tahmin', alt: 'En yakın kazanır', renk: '#c4202b', iz: '<path fill-rule="evenodd" d="M12 1.500A10.500 10.500 0 1 0 12 22.500A10.500 10.500 0 1 0 12 1.500ZM12 5A7 7 0 1 1 12 19A7 7 0 1 1 12 5Z"/><circle cx="12" cy="12" r="3.700"/>' },
  oylama: { ad: 'Oylama', alt: 'Masa kimi seçer?', renk: '#1a35ab', iz: '<path fill-rule="evenodd" d="M7 1.500H17V11H7ZM9.200 6.200L11.300 8.400L15 4.300L13.900 3.200L11.200 6.200L10.200 5.100Z"/><path d="M2.500 9H5.500V12.500H18.500V9H21.500V22H2.500Z"/>' } };
export const ozel = () => OZEL[oda()?.soru?.tur];
// Tahminin de konusu var; oylamanın yerine sandık durur
export const soruAd = s => (s.tur === 'oylama' ? OZEL.oylama.ad : KONU[s.konu]);
export const soruIz = s => (s.tur === 'oylama' ? `<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:${OZEL.oylama.renk}">${OZEL.oylama.iz}</svg>` : konuIz(s.konu));
// Birimi olmayan sayı yıldır, noktayla ayrılmaz
export const bicim = (n, birim) => (birim ? sayi(n) : String(n));
const SIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5H21V19H8.500L2 12Z" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linejoin="round"/><path d="M11.500 9.300L17 14.700M17 9.300L11.500 14.700" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg>';

export function ozelAlan() {
  const D = oda(), s = D.soru;
  if (s.tur === 'tahmin') return `<section class="tahta"><div class="tsayi"><b class="el"><u></u></b>${s.birim ? `<i>${kacis(s.birim)}</i>` : ''}</div>
    <div class="tuslar">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-n="${n}">${n}</button>`).join('')}</div><div class="talt"><button id="tsil" aria-label="Son rakamı sil">${SIL}</button><button class="ana" id="tyaz" disabled>Yaz</button></div></section>`;
  const n = s.siklar.length;
  return `<section class="oylar${n > 4 ? ' cok' : ''}" style="--s:${n > 4 ? Math.ceil(n / 2) : n}">${s.siklar.map((id, i) => { const o = kisi(id); return `<button class="oy" data-i="${i}"${o ? '' : ' disabled'}>${o ? yuz({ id: o.profil, foto: o.foto, bot: o.bot, gor: o.gor, aci: (o.sira * 67) % 360 }) : ''}<span><u>${kacis(o?.ad ?? 'Kalktı')}</u><em class="el"></em></span><s></s></button>`; }).join('')}</section>`;
}
let yazilan = '';
export function ozelBagla(cevapla) {
  const D = oda(), s = D.soru; yazilan = '';
  if (s.tur === 'oylama') { yuzleriDoldur($('.oylar')); $$('.oy').forEach(b => b.onclick = () => cevapla(+b.dataset.i)); return; }
  const u = $('.tsayi u'), yaz = $('#tyaz'), goster = () => { u.textContent = yazilan && bicim(+yazilan, s.birim); yaz.disabled = !yazilan; };
  const bas = r => { if ($('.tahta.kilit')) return; ses.uyan(); if (yazilan.length > 6) return titre(30); yazilan = yazilan === '0' ? r : yazilan + r; ses.tas(.45); titre(8); goster(); };
  $$('.tahta .tuslar button').forEach(b => b.onclick = () => bas(b.dataset.n));
  $('#tsil').onclick = () => { if ($('.tahta.kilit')) return; yazilan = yazilan.slice(0, -1); ses.dokun(); goster(); };
  yaz.onclick = () => { if (yazilan && !$('.tahta.kilit')) cevapla(+yazilan); };
  document.onkeydown = e => { if (!$('.tahta:not(.kilit)')) return; if (/^\d$/.test(e.key)) bas(e.key); else if (e.key === 'Backspace') $('#tsil').click(); else if (e.key === 'Enter') yaz.click(); };   // bilgisayarda klavye
}
export function ozelTaze(sec, acilinca) {
  const D = oda(), s = D.soru, acik = D.durum === 'cevap', baslik = y => { $('.kacinci p').textContent = y; };
  const benim = D.cevaplar?.find(c => c.oyuncu === D.ben), kazanan = acik ? D.cevaplar.filter(c => c.dogru) : [];
  if (s.tur === 'tahmin') {
    const t = $('.tahta'); if (!t || t.classList.contains('acildi')) return;
    t.classList.toggle('kilit', sec != null);
    if (sec != null) { const u = $('.tsayi u'); u.textContent = bicim(sec, s.birim); if (!$('.halka', t)) ciz(u, 'halka', { sinif: 'halka', pay: 12, tohum: D.soru_no + 2, sure: 380 }); }
    if (!acik) return;
    t.classList.add('acildi', 'kilit'); acilinca();
    const f = c => Math.abs(c.sik - D.dogru), L = [...D.cevaplar].sort((a, b) => f(a) - f(b) || a.ms - b.ms), yok = D.oyuncular.filter(o => !L.some(c => c.oyuncu === o.id)), n = L.length + yok.length;
    t.innerHTML = `<div class="tkagit"><p class="tdogru"><b class="el"><u>${bicim(D.dogru, s.birim)}</u></b>${s.birim ? `<i>${kacis(s.birim)}</i>` : ''}</p><ol class="tliste${n > 5 ? ' cok' : ''}">${[...L.map(c => [kisi(c.oyuncu)?.ad ?? '', bicim(c.sik, s.birim), c]), ...yok.map(o => [o.ad, '–', { oyuncu: o.id }])].map(([ad, y, c]) => `<li class="${c.dogru ? 'yakin' : ''}${c.oyuncu === D.ben ? ' ben' : ''}"><span>${kacis(ad)}</span><b class="el"><u>${y}</u></b></li>`).join('')}</ol></div>`;
    ses.kalem(); const satir = $$('.tliste li', t), T = sakin() ? 0 : 190;
    satir.forEach((l, i) => { if (T) l.animate([{ opacity: 0, transform: 'translateX(-18px)' }, { opacity: 1, transform: 'none' }], { duration: 200, delay: 350 + (n - 1 - i) * T, fill: 'backwards', easing: 'ease-out' }); });   // en uzaktan en yakına doğru dizilir
    setTimeout(() => { if (!t.isConnected) return; satir.filter(l => l.classList.contains('yakin')).forEach((l, i) => ciz($('u', l), 'halka', { sinif: 'kirmizi', pay: n > 5 ? 5 : 9, tohum: 4 + i, sure: 420 })); sonuc(); }, 350 + n * T);
    const tam = kazanan.length && f(kazanan[0]) === 0, ben = kazanan.some(c => c.oyuncu === D.ben), ilk = kisi(kazanan[0]?.oyuncu)?.ad ?? '';
    setTimeout(() => t.isConnected && baslik(!D.cevaplar.length ? 'Kimse yazmadı' : D.oyuncular.length < 2 ? (tam ? 'Tam isabet' : ben ? 'Yaklaştın' : 'Uzak kaldın') : tam ? `Tam isabet${ben ? '' : `, ${ilk}`}` : ben ? 'En yakın sensin' : `En yakın ${ilk}`), 350 + n * T);
  } else {
    const t = $('.oylar'); if (!t) return; const b = $$('.oy', t);
    if (sec != null && !$('.halka', t)) { b[sec].classList.add('benim'); ciz($('u', b[sec]), 'halka', { sinif: 'halka', pay: 6, tohum: D.soru_no + sec, sure: 380 }); }
    if (sec == null) b.forEach(x => x.classList.remove('benim')); t.classList.toggle('yazildi', sec != null && !acik); b.forEach((x, i) => x.setAttribute('aria-pressed', i === sec));
    if (!acik || t.classList.contains('acildi')) return;
    t.classList.add('acildi'); acilinca(); const en = [...new Set(kazanan.map(c => c.sik))];
    b.forEach((x, i) => {
      const kim = D.cevaplar.filter(c => c.sik === i); $('em', x).textContent = kim.map(c => (c.oyuncu === D.ben ? 'Sen' : kisi(c.oyuncu)?.ad)).filter(Boolean).join(', '); if (kim.length) $('s', x).textContent = kim.length;
      if (!en.includes(i)) return; const ac = () => { x.classList.add('dogru'); ses.tas(); }; if (sakin()) return ac();
      setTimeout(ac, 420); x.animate([{ transform: 'none' }, { offset: .45, transform: 'translateY(-10px) rotate(-1.5deg) scale(1.05)' }, { offset: .8, transform: 'translateY(2px)' }, { transform: 'none' }], { duration: 620, delay: 180 });
    });
    const adlar = en.map(i => s.siklar[i]); setTimeout(sonuc, 480);
    baslik(!en.length ? (D.cevaplar.length > 1 ? 'Herkes başkasını dedi' : 'Oy çıkmadı') : en.length > 1 ? 'Başa baş çıktı' : adlar[0] === D.ben ? 'Masa seni seçti' : `Masa ${kisi(adlar[0])?.ad ?? ''} dedi`);
  }
  function sonuc() { if (benim?.dogru) { ses.dogruSesi(); titre([14, 60, 14]); } else if (benim) { ses.yanlisSesi(); titre(60); } }
}

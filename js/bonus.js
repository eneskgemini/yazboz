// Günlük marka: yedi gün artan hediye. Alınmadıysa ana ekranda kendiliğinden açılır, sonra marka tuşundan bakılır
import { cagir } from './ag.js?v=41';
import * as ses from './ses.js?v=41';
import { $, ekran, kayit, mesgul, pencere, sayi, kanca, sakin, titre } from './ortak.js?v=41';
import { P, koy } from './kisi.js?v=41';
import { TIK } from './resim.js?v=41';

let sorulan = null, zaman = 0;   // sorulan: bugün bir kez kendiliğinden açıldı, kapatan yeniden rahatsız edilmez
// Açılıştaki kalem işini bitirmeden (ilk dokunuşu bekliyor olabilir) pencere açılmaz
const uygun = bos => P?.bonus && !P.bonus.alindi && P.ben.ad_secti && sorulan !== P.bonus.bugun && !bos && $('.baslik') && ekran.classList.contains('hazirim') && !$('.cizen:not(.gitti)') && !document.querySelector('dialog[open]') && !$('#oyna')?.disabled && !kanca.odada();
export function bonusSor(davetli) { clearTimeout(zaman); if (uygun(davetli)) zaman = setTimeout(() => { if (uygun(davetli) && !document.hidden) bonusAc(); }, 1500); }

const yigin = g => `<img src="gorsel/bonus${g}.webp" alt="" draggable="false">`;
export function bonusAc() {
  const b = P?.bonus; if (!b) return; sorulan = b.bugun;
  const hal = g => (g < b.gun || (g === b.gun && b.alindi) ? 'alindi' : g === b.gun ? 'bugun' : ''), marka = b.liste[b.gun - 1];
  const d = pencere(`<h2>Günlük marka</h2><ol class="gunler">${b.liste.map((m, i) => `<li class="${hal(i + 1)}"><small>${i + 1}. gün</small>${yigin(i + 1)}<b>${m}</b>${hal(i + 1) === 'alindi' ? TIK : ''}</li>`).join('')}</ol>
    ${b.alindi ? `<p class="yarin">Yarın ${b.liste[b.gun % 7]} marka.</p>` : `<button class="ana">Al <i class="fiyat"><img src="gorsel/marka-tek.webp" alt="" draggable="false">${sayi(marka)}</i></button>`}`, 'bonuspen');
  d.tabIndex = -1; d.focus();   // kendiliğinden açılınca tuşun çevresinde çerçeve çıkmasın
  const t = $('.ana', d); if (!t) return;
  t.onclick = () => mesgul(t, async () => {
    ses.uyan(); const j = await cagir('bonus_al', { p_anahtar: kayit.profil }), k = $('.bugun', d);
    if (!k || !d.open) return koy(j);
    k.className = 'alindi yeni'; k.insertAdjacentHTML('beforeend', TIK); ses.kalem(); titre([12, 60, 22]); if (b.gun === 7) ses.bitis();
    const r = $('img', k).getBoundingClientRect(); setTimeout(() => { d.close(); ucur(r, Math.min(16, 4 + b.gun * 1.7 | 0), j); }, sakin() ? 500 : 620);
  });
}
// Alınan markalar yığından kalkıp üstteki bakiyeye konar
function ucur(r, n, j) {
  const h = $('.tepe .marka img'); if (!h || sakin()) return koy(j);
  const q = h.getBoundingClientRect(), hx = q.left + q.width * .36, hy = q.top + q.height * .45, x0 = r.left + r.width / 2, y0 = r.top + r.height * .55;
  for (let i = 0; i < n; i++) {
    const m = document.createElement('img'), ax = x0 + (Math.random() - .5) * r.width * .7, ay = y0 + (Math.random() - .5) * r.height * .5, yan = (Math.random() - .5) * 150, N = 14; m.className = 'ucanmarka'; m.src = 'gorsel/marka-tek.webp'; m.alt = ''; document.body.append(m);
    m.animate(Array.from({ length: N + 1 }, (_, s) => { const t = s / N, e = t * t * (3 - 2 * t); return { transform: `translate(${ax + (hx - ax) * e + yan * Math.sin(Math.PI * t)}px, ${ay + (hy - ay) * e - 46 * Math.sin(Math.PI * Math.min(1, t * 1.6))}px) rotate(${yan * 3 * (1 - t)}deg) scale(${1.15 - .3 * t})` }; }), { duration: 560, delay: i * 55, fill: 'both' })
      .finished.then(() => { m.remove(); ses.tas(.35 + Math.random() * .2); if (!i) koy(j); }).catch(() => m.remove());
  }
}
kanca.bonus = () => (P?.bonus ? bonusAc() : kanca.ocak());

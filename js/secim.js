// Oyun türü ve soru sayısı: oda kurarken, odada ve rövanştan önce aynı taşlarla seçilir
import * as ses from './ses.js?v=40';
import { $, $$, kayit, sakla, mesgul, pencere, titre } from './ortak.js?v=40';
import { OZEL } from './ozel.js?v=40';

const SIK = { ad: 'Şıklı', renk: '#141414', iz: '<path d="M2.500 2.500H10.700V10.700H2.500ZM13.300 13.300H21.500V21.500H13.300ZM2.500 13.300H10.700V21.500H2.500Z"/><path fill-rule="evenodd" d="M13.300 2.500H21.500V10.700H13.300ZM14.700 6.700L16.700 8.800L20.200 5L19.100 4L16.600 6.700L15.700 5.700Z"/>' };
const ANLAT = { sik: 'Dört şık var, ilk bilen 10 puan yazar.', tahmin: 'Sayı yazarsın, en yakın olan 10 puan yazar.', oylama: 'Masadan birini seçersin, çoğunluğu tutturan yazar. En az 3 kişi.' };
export const turu = m => (m === 'sik' ? SIK : OZEL[m]);
export const turIz = m => `<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:${turu(m).renk}">${turu(m).iz}</svg>`;
export const PUANLAR = { sik: [['1. bilen', 10], ['2. bilen', 7], ['Sonrakiler', 5]], tahmin: [['En yakın', 10], ['2. yakın', 7], ['Sonrakiler', 5]], oylama: [['Çoğunluğu tutturan', 10]] };
const KAC = [5, 10, 15, 20];

export const secimIc = () => `<h2>Ne oynayalım?</h2><div class="turler" role="radiogroup" aria-label="Oyun türü">${['sik', 'tahmin', 'oylama'].map(m => `<button class="tasdugme" role="radio" data-mod="${m}">${turIz(m)}<b>${turu(m).ad}</b></button>`).join('')}</div><p class="turalt" role="status"></p>
  <h2 class="kach">Kaç soru?</h2><div class="kactane" role="radiogroup" aria-label="Soru sayısı">${KAC.map(n => `<button class="tasdugme" role="radio" data-kac="${n}"><b>${n}</b></button>`).join('')}</div>`;
// s: { mod, toplam }, seçildikçe değişir. stok(): türlere göre eldeki soru sayısı, bilinmiyorsa boş
export function secimBagla(kok, s, stok = () => null, degisti = () => {}) {
  const taze = () => {
    const var_ = stok()?.[s.mod] ?? 99; if (s.toplam > var_) s.toplam = KAC.filter(n => n <= var_).at(-1) ?? KAC[0];
    $$('[data-mod]', kok).forEach(b => b.setAttribute('aria-checked', b.dataset.mod === s.mod));
    $$('[data-kac]', kok).forEach(b => { b.setAttribute('aria-checked', +b.dataset.kac === s.toplam); b.disabled = +b.dataset.kac > var_ && +b.dataset.kac !== s.toplam; });
    $('.turalt', kok).textContent = ANLAT[s.mod]; degisti(s);
  };
  $$('[data-mod], [data-kac]', kok).forEach(b => b.onclick = () => { ses.uyan(); ses.tas(.6); titre(8); if (b.dataset.mod) s.mod = b.dataset.mod; else s.toplam = +b.dataset.kac; taze(); });
  taze(); return taze;
}
export const hatirla = s => { kayit.oyun = { mod: s.mod, toplam: s.toplam }; sakla(); };
export function secimPen(s, yazi, tamam, stok) {
  const d = pencere(`${secimIc()}<button class="ana">${yazi}</button>`, 'deri secpen'), b = $('.ana', d); s = { mod: s?.mod ?? 'sik', toplam: s?.toplam ?? 10 };
  secimBagla(d, s, stok); b.onclick = () => mesgul(b, async () => { ses.uyan(); ses.dokun(true); hatirla(s); await tamam(s); d.close(); });
}

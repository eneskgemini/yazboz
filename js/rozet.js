import { kacis } from './ortak.js?v=8';
// Rozetler gazoz kapağı: renkli kapak görseli + üstüne basılı işaret
export const ROZET = {
  jet:          ['Sıcak Sıcak', 'Bir soruyu ilk 3 saniyede bil.', 'kirmizi', '<path d="M12 2.500C13 6 17.500 8 17.500 13.500A5.500 5.500 0 0 1 6.500 13.500C6.500 11 7.800 9.600 8.600 8.200C9.200 9.700 10 10.300 10.700 10.400C10.300 7.500 10.800 4.700 12 2.500Z"/>'],
  seri:         ['Okeye Dönüyor', 'Üst üste 5 soruyu doğru bil.', 'mavi', '<path d="M12 3.500A8.500 8.500 0 1 1 4.200 8.600L1.800 7.200L8 4.200L8.600 11L6.500 9.800A5.900 5.900 0 1 0 12 6.100Z"/>'],
  gedik:        ['Taşı Gediğine', 'Bir oyunda 5 kez ilk bilen ol.', 'yesil', '<path fill-rule="evenodd" d="M12 2.500A9.500 9.500 0 1 1 12 21.500A9.500 9.500 0 0 1 12 2.500ZM12 5.500A6.500 6.500 0 1 0 12 18.500A6.500 6.500 0 0 0 12 5.500ZM12 9A3 3 0 1 1 12 15A3 3 0 0 1 12 9Z"/>'],
  kusursuz:     ['Çifte Kavrulmuş', '10 sorunun 10’unu da bil.', 'sari', '<text x="12" y="17" text-anchor="middle" font-size="14.500">10</text>'],
  ilk:          ['Siftah', 'İlk galibiyetini al.', 'beyaz', '<path d="M6 3H18V6H21V8A4.500 4.500 0 0 1 17.300 12.400A5.500 5.500 0 0 1 13.300 15.400V18H16.500V21H7.500V18H10.700V15.400A5.500 5.500 0 0 1 6.700 12.400A4.500 4.500 0 0 1 3 8V6H6Z"/>'],
  abi:          ['Kahvenin Abisi', '10 oyun kazan.', 'siyah', '<path d="M12 10.300C10 7.800 6.800 8 5.400 10.600C4.600 12.200 3.200 12.600 1.500 11.800C2.600 16 8.800 17.200 12 13.200C15.200 17.200 21.400 16 22.500 11.800C20.800 12.600 19.400 12.200 18.600 10.600C17.200 8 14 7.800 12 10.300Z"/>'],
  cay:          ['Çaylar Benden', 'Bir oyunu sonuncu bitir.', 'kirmizi', '<path d="M7 3H17C16.800 6.500 14.800 7.500 14.900 9.800C15 12 17 12.800 17 15.500A4 4 0 0 1 14.500 19H9.500A4 4 0 0 1 7 15.500C7 12.800 9 12 9.100 9.800C9.200 7.500 7.200 6.500 7 3ZM4.500 20H19.500V21.500H4.500Z"/>'],
  kalabalik:    ['Kalabalık Masa', '6 ya da daha çok kişiyle oyna.', 'mavi', '<path d="M8 5A3 3 0 1 1 8 11A3 3 0 0 1 8 5ZM16 5A3 3 0 1 1 16 11A3 3 0 0 1 16 5ZM2 19C2 15 4.500 12.500 8 12.500S11.300 14 12 15.300C12.700 14 14 12.500 16 12.500C19.500 12.500 22 15 22 19Z"/>'],
  gece:         ['Gece Kuşu', 'Gece yarısından sonra bir oyun bitir.', 'siyah', '<path d="M14.500 3A9 9 0 1 0 21 15.500A7.500 7.500 0 0 1 14.500 3Z"/>'],
  mudavim:      ['Müdavim', '7 gün üst üste oyna.', 'yesil', '<text x="12" y="17.500" text-anchor="middle" font-size="16">7</text>'],
  laf:          ['Laf Ebesi', '50 kez laf at.', 'sari', '<path d="M4 4H20A2 2 0 0 1 22 6V14.500A2 2 0 0 1 20 16.500H12.500L7 21V16.500H4A2 2 0 0 1 2 14.500V6A2 2 0 0 1 4 4Z"/>'],
  usta_genel:   ['Her Şeyden Anlar', 'Genel Kültür’den 25 doğru yap.', 'beyaz', '<path d="M12 2.500A6.500 6.500 0 0 1 15.500 14.500V17H8.500V14.500A6.500 6.500 0 0 1 12 2.500ZM9 18.500H15V20H9ZM10.500 21H13.500V22H10.500Z"/>'],
  usta_tarih:   ['Tarih Hocası', 'Tarih’ten 25 doğru yap.', 'kirmizi', '<path d="M12 2.500L21.500 7.500V9H2.500V7.500ZM4.500 10.500H7V17H4.500ZM10.700 10.500H13.300V17H10.700ZM17 10.500H19.500V17H17ZM2.500 18.500H21.500V21H2.500Z"/>'],
  usta_cografya:['Evliya Çelebi', 'Coğrafya’dan 25 doğru yap.', 'mavi', '<path d="M8.500 5L14.500 14.500L17 11L22.500 20H1.500ZM17.500 4A2.300 2.300 0 1 1 17.500 8.600A2.300 2.300 0 0 1 17.500 4Z"/>'],
  usta_sinema:  ['Jön', 'Sinema’dan 25 doğru yap.', 'siyah', '<path d="M2.500 9.500L20.200 4.200L21.200 7.400L10 10.800H21.500V20.500H2.500Z"/>'],
  usta_spor:    ['Tribün Lideri', 'Spor’dan 25 doğru yap.', 'yesil', '<path fill-rule="evenodd" d="M12 2.500A9.500 9.500 0 1 1 12 21.500A9.500 9.500 0 0 1 12 2.500ZM12 7.500L7.800 10.500L9.400 15.500H14.600L16.200 10.500ZM11.300 4.300L8 5.300L6.200 8.200L7 9.500L11.300 6.400ZM12.700 4.300V6.400L17 9.500L17.800 8.200L16 5.300ZM4.300 11.500L4.600 15L6.800 17.600L8.200 17L6.700 12ZM19.700 11.500L17.300 12L15.800 17L17.200 17.600L19.400 15ZM9.500 17L9.200 18.900L12 19.700L14.800 18.900L14.500 17Z"/>'],
};
// Konuların işareti ve taş üstündeki rengi
export const KONU_IZ = { genel: ['#b96f00', 'usta_genel'], tarih: ['#c4202b', 'usta_tarih'], cografya: ['#0d6b3e', 'usta_cografya'], sinema: ['#1b1b1b', 'usta_sinema'], spor: ['#1a35ab', 'usta_spor'] };
export const konuIz = k => `<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:${KONU_IZ[k][0]}">${ROZET[KONU_IZ[k][1]][3]}</svg>`;
export const kapak = (kod, { adet = 1, soluk = false } = {}) => {
  const [ad, , renk, cizim] = ROZET[kod];
  return `<span class="kapak ${renk}${soluk ? ' soluk' : ''}" role="img" aria-label="${kacis(ad)}"><img src="gorsel/kapak_${renk}.webp" alt="" draggable="false"><svg viewBox="0 0 24 24" aria-hidden="true">${cizim}</svg>${adet > 1 ? `<b>${adet > 99 ? '99+' : adet}</b>` : ''}</span>`;
};
// Oyun içinde kazanılınca tepeden düşen kapak
const sira = []; let acik = false;
export function rozetGoster(kod, adet, ses) {
  if (!ROZET[kod]) return;
  sira.push([kod, adet, ses]); if (!acik) siradaki();
}
function siradaki() {
  const x = sira.shift(); if (!x) { acik = false; return; }
  acik = true; const [kod, adet, ses] = x, d = document.createElement('div'); d.className = 'rozetdus'; d.setAttribute('role', 'status');
  d.innerHTML = `${kapak(kod)}<div><b>${kacis(ROZET[kod][0])}</b><p>${adet > 1 ? `Bu rozeti ${adet}. kez kazandın` : kacis(ROZET[kod][1].replace(/^(.)/, 'Yeni rozet! $1'))}</p></div>`;
  document.body.append(d); ses?.();
  setTimeout(() => { d.classList.add('git'); setTimeout(() => { d.remove(); siradaki(); }, 260); }, adet > 1 ? 2000 : 3000);
}

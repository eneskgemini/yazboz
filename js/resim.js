// Masadaki eşyaların görselleri gorsel/ klasöründe; burada yalnız yerleştiriliyor
export const cayUst = (aci = 0) => `<img class="cayust" src="gorsel/cay-ust.webp" alt="" style="rotate:${aci}deg" draggable="false">`;

// Oda kodu: ıstakaya dizilmiş rakam taşları
export const hane = (n, i) => `<span class="hane" data-i="${i}" style="--r:${['#bd1d28', '#1a35ab', '#171512', '#b56200'][i]};--x:${[21.8, 40.5, 59.5, 78.3][i]}%"><img src="gorsel/bos_${i}.webp" alt="" draggable="false"><b>${n}</b><s></s></span>`;
export const kodIstaka = kod => `<div class="istaka" role="img" aria-label="${[...kod].join(' ')}"><img src="gorsel/istaka.webp" alt="" draggable="false">${[...kod].map(hane).join('')}</div>`;

// İki katlı ıstaka: her katta iki taş, önünde tahtanın dudağı
export const istakaya = (h, sinif = '') => `<div class="siklar ${sinif}">${[0, 2].map(i => `<div class="raf">${h[i]}${h[i + 1]}<i class="dudak"></i></div>`).join('')}</div>`;

export const lafSimge = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3.500H20A1.800 1.800 0 0 1 21.800 5.300V15A1.800 1.800 0 0 1 20 16.800H12.500L7.300 21.300C6.900 21.700 6.200 21.400 6.200 20.800V16.800H4A1.800 1.800 0 0 1 2.200 15V5.300A1.800 1.800 0 0 1 4 3.500Z"/></svg>';
export const sesSimge = acik => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V15H7L12.500 19.500V4.500L7 9Z"/>${acik
  ? '<path d="M15.500 8.500Q18 12 15.500 15.500M18 6Q22 12 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  : '<path d="M16 9.500L21 14.500M21 9.500L16 14.500" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;

export const TIK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.500L9.500 18L20 6.500" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const CARPI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';

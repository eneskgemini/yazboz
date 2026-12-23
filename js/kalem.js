// Tükenmez kalem çizgileri. Her çizgi, saracağı kutunun ölçüsüne göre elle çizilmiş gibi üretilir.
function rastgele(tohum) {
  let a = tohum >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const n1 = x => x.toFixed(1);
function yumusat(p) {
  let d = `M${n1(p[0][0])} ${n1(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += `C${n1(b[0] + (c[0] - a[0]) / 6)} ${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (e[0] - b[0]) / 6)} ${n1(c[1] - (e[1] - b[1]) / 6)} ${n1(c[0])} ${n1(c[1])}`;
  }
  return d;
}
function halkaYolu(w, h, r, pay) {
  const cx = w / 2, cy = h / 2, rx = w / 2 + pay, ry = h / 2 + pay * .7, p = [];
  const bas = -2.5 + r() * .5, tur = 6.9 + r() * .7, adim = 17;
  const fx = r() * 6, sap = .035 + r() * .02;
  for (let i = 0; i <= adim; i++) {
    const t = i / adim, a = bas + tur * t, k = 1 + Math.sin(a * 1.7 + fx) * sap - .05 + t * .09;
    // uzun kutularda elips yerine yassı halka
    const c = Math.cos(a), s = Math.sin(a), us = w > h * 2 ? .62 : .95;
    p.push([cx + Math.sign(c) * Math.abs(c) ** us * rx * k, cy + Math.sign(s) * Math.abs(s) ** .9 * ry * k + (t - .5) * 3]);
  }
  return yumusat(p);
}
function karalamaYolu(w, h, r) {
  // bastıra bastıra, sık ve dar açılı karalama; uçları sayının dışına taşar
  const n = Math.max(12, Math.min(26, Math.round(w / 4))); let d = '';
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = u * w + (i % 2 ? 5 : -4) + (r() - .5) * 5, y = i % 2 ? h * (-.16 + r() * .22) : h * (.86 + r() * .24);
    d += i ? `Q${n1(x + (i % 2 ? -5 : 4))} ${n1(h * (.4 + r() * .2))} ${n1(x)} ${n1(y)}` : `M${n1(x)} ${n1(y)}`;
  }
  return d;
}
function duzYolu(w, h, r) {
  const p = []; for (let i = 0; i <= 6; i++) p.push([(i / 6) * w, 3 + (r() - .5) * 3]);
  return yumusat(p);
}
const carpiYolu = r => `M${n1(4 + r() * 2)} ${n1(3 + r() * 2)}C10 9 16 15 ${n1(22 + r() * 2)} ${n1(20 + r() * 2)}M${n1(22 + r() * 2)} ${n1(2.5 + r() * 2)}C17 8 10 15 ${n1(3.5 + r() * 2)} ${n1(21 + r() * 2)}`;
const tikYolu = () => 'M3 13.5C5 15 7.500 18.500 9.200 21.500C12 14.500 17 7 24.500 2.500';

export const halkaCiz = (w, h, pay, tohum) => halkaYolu(w, h, rastgele(tohum), pay), carpiCiz = tohum => carpiYolu(rastgele(tohum)), tikCiz = tikYolu, karalaCiz = (w, h, tohum) => karalamaYolu(w, h, rastgele(tohum)), duzCiz = (w, tohum) => duzYolu(w, 6, rastgele(tohum));
export function ciz(hedef, tur, { sinif = '', pay = 5, tohum = 1, sure = 420, gecikme = 0, canli = true } = {}) {
  const w = hedef.offsetWidth, h = hedef.offsetHeight, r = rastgele(tohum * 7919 + w);
  const d = tur === 'halka' ? halkaYolu(w, h, r, pay) : tur === 'karala' ? karalamaYolu(w + pay * 2, h, r) : tur === 'duz' ? duzYolu(w, h, r) : tur === 'carpi' ? carpiYolu(r) : tikYolu();
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('class', `cizgi ${sinif}`); s.setAttribute('aria-hidden', 'true');
  if (tur === 'tik' || tur === 'carpi') s.setAttribute('viewBox', '0 0 27 24');
  else { s.setAttribute('width', w); s.setAttribute('height', h); if (tur === 'karala') s.style.left = `${-pay}px`; }
  s.innerHTML = `<path d="${d}" pathLength="1"/>`;
  hedef.append(s);
  if (canli && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const y = s.firstChild; y.style.strokeDasharray = '1 1.1';
    y.animate([{ strokeDashoffset: 1.05 }, { strokeDashoffset: 0 }], { duration: sure, delay: gecikme, easing: 'cubic-bezier(.45,.1,.4,1)', fill: 'both' })
      .finished.then(() => { y.style.strokeDasharray = 'none'; }).catch(() => {});
  }
  return s;
}

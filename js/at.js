// Fırlatma: elindeki eşyayı seç, birinin bardağına (yazbozda sütununa) dokun, uçup çarpsın
import { cagir, simdi } from './ag.js?v=32';
import * as ses from './ses.js?v=32';
import { P } from './kisi.js?v=32';
import { ekran, $, kacis, kayit, sakla, bildir, kanca, sakin, titre } from './ortak.js?v=32';

// tip: vicik (patlar, izi kalır), sek (sekip düşer), gul. don: uçarken kaç tur döner
export const ESYA = [null, { a: 'domates', ad: 'Domates', don: 1.1, tip: 'vicik', iz: 'dizi' }, { a: 'yumurta', ad: 'Yumurta', don: 1.35, tip: 'vicik', iz: 'yizi' }, { a: 'terlik', ad: 'Terlik', don: 2.2, tip: 'sek' }, { a: 'kasik', ad: 'Kaşık', don: 2.6, tip: 'sek' }, { a: 'gul', ad: 'Gül', don: .12, tip: 'gul', iz: 'gul' },
  { a: 'okey', ad: 'Okey taşı', don: 2.3, tip: 'sek' }, { a: 'hamsi', ad: 'Hamsi', don: 1.4, tip: 'sek' }, { a: 'balon', ad: 'Su balonu', don: .7, tip: 'vicik', iz: 'suizi' }, { a: 'tava', ad: 'Tava', don: 1.6, tip: 'sek' }, { a: 'pasta', ad: 'Yaş pasta', don: .35, tip: 'vicik', iz: 'pizi' }];
const bende = ne => ne < 6 || !!P?.ben.esyam?.includes(ESYA[ne].a);
export const resim = a => `gorsel/at-${a}.webp`;
export const atYukle = () => [...ESYA.slice(1).map(e => e.a), 'yaprak', 'dizi', 'yizi', 'suizi', 'pizi'].forEach(a => { new Image().src = resim(a); });
const O = () => kanca.odada(), kisi = id => O()?.oyuncular.find(o => o.id === id);
const acik = () => ['cevap', 'bitti'].includes(O()?.durum);
const yerNo = () => { const d = O(); return d.el * 100 + (d.durum === 'bitti' ? 99 : d.soru_no); };
const elde = () => (ESYA[kayit.elde] && bende(kayit.elde) ? kayit.elde : 1);
let hakYer = 0, hak = 0, sonAt = 0; const gorulen = new Set();
const kalan = () => { if (!acik()) return null; const y = yerNo(); if (hakYer !== y) { hakYer = y; hak = O().durum === 'bitti' ? 6 : 2; } return hak; };

/* ---------- tuş ve tepsi ---------- */
export const atTus = () => (O().oyuncular.length > 1 ? `<button id="at"><img src="${resim(ESYA[elde()].a)}" alt="" draggable="false"><span>Fırlat</span></button>` : '');
export function atTaze() {
  const b = $('#at'); if (!b) return; const k = kalan();
  if (k == null) delete b.dataset.hak; else b.dataset.hak = k;
}
export function atBagla() {
  const b = $('#at'); if (b) b.onclick = () => { ses.dokun(); $('.tepsi:not(.git)') ? tepsiKapat() : tepsiAc(b); };
  ekran.onclick = e => {
    if ($('.tepsi:not(.git)') && !e.target.closest('.tepsi, #at')) tepsiKapat();
    const l = e.target.closest('.sirada li[data-id], .sut[data-id]'); if (l) at(l.dataset.id);
  };
  atTaze();
}
function tepsiKapat() { const t = $('.tepsi:not(.git)'); if (!t) return; t.classList.add('git'); setTimeout(() => t.remove(), 160); }
function tepsiAc(b) {
  const t = document.createElement('div'); t.className = 'tepsi'; t.setAttribute('role', 'group'); t.setAttribute('aria-label', 'Ne fırlatacaksın?');
  t.innerHTML = ESYA.slice(1).map((e, i) => `<button data-e="${i + 1}" aria-pressed="${i + 1 === elde()}"${bende(i + 1) ? '' : ' class="kilitli"'}><img src="${resim(e.a)}" alt="" draggable="false"><span>${bende(i + 1) ? e.ad : kanca.fiyat?.(e.a) ?? e.ad}</span></button>`).join('');
  const z = $('.tezgah'); z.append(t);
  const al = ne => {
    kayit.elde = ne; sakla(); ses.tas(.5); titre(8); tepsiKapat();
    const g = $('img', b); if (!b.isConnected) return; g.src = resim(ESYA[elde()].a); if (!sakin()) g.animate([{ transform: 'translateY(-34px) scale(1.5)' }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.4,0,.6,1.4)' });
    if (acik() && !kayit.atti) bildir('Kime? Dokun.', 2200, true);
  };
  t.querySelectorAll('button').forEach(x => x.onclick = () => { const ne = +x.dataset.e; if (bende(ne)) return al(ne); ses.dokun(); kanca.esyaAl(ESYA[ne].a, () => al(ne)); });
}
// Hiç atmamış olana cevaplar açılınca bir kez yol göster
export function atIpucu() {
  if (kayit.atti || (kayit.atIpucu ?? 0) > 2 || !$('#at')) return;
  kayit.atIpucu = (kayit.atIpucu ?? 0) + 1; sakla(); const y = yerNo();
  setTimeout(() => { if (acik() && yerNo() === y && !kayit.atti && $('.sirada')) bildir('Birine dokun, fırlat.', 2600, true); }, 1300);
}
async function at(kime) {
  const d = O(); if (!d || !acik() || d.oyuncular.length < 2) return;
  if (kime === d.ben) { if (!sakin()) sarsil(hedef(kime), .5); return; }
  if (Date.now() - sonAt < 260) return;
  if (kalan() < 1) return bildir(d.durum === 'bitti' ? 'Atacak bir şeyin kalmadı.' : 'Bu soruda atışların bitti.', 1600, true);
  sonAt = Date.now(); hak--; kayit.atti = 1; sakla(); atTaze(); tepsiKapat(); titre(12);
  const ne = elde(); ucur({ kim: d.ben, kime, ne });
  try { await cagir('firlat', { p_kod: kayit.masa.kod, p_anahtar: kayit.masa.anahtar, p_kime: kime, p_ne: ne }); } catch { /* bağlantı koptuysa öbürleri görmez, oyun sürer */ }
}
export function atGeldi(v) {   // hem anlık haberden hem yoklamadan gelebilir
  const d = O(), k = v && `${v.an}${v.kim}`;
  if (!d || !v || v.kim === d.ben || gorulen.has(k) || !acik() || v.yer !== yerNo() || simdi() - v.an > 5000) return;
  gorulen.add(k); ucur(v);
}
// Bilgisayara karşı oynarken bilgisayarlar da takılır
export function botAt() {
  const d = O(), bot = d.oyuncular.filter(o => o.bot), ilk = d.cevaplar.find(c => c.dogru); if (!bot.length || d.oyuncular.length - bot.length > 1) return;
  const bildi = id => d.cevaplar.some(c => c.oyuncu === id && c.dogru), b = bot[Math.floor(Math.random() * bot.length)], z = Math.random(), y = yerNo();
  const v = ilk?.oyuncu === d.ben ? z < .35 && { kime: d.ben, ne: 5 } : !bildi(d.ben) && ilk ? z < .5 && { kime: d.ben, ne: [1, 2, 3, 4, 7, 8, 9, 10][Math.floor(Math.random() * 8)] } : null;
  if (v) setTimeout(() => { if (O() && acik() && yerNo() === y) ucur({ kim: b.id, ...v }); }, 1500 + Math.random() * 900);
}
export function atisSil() { document.querySelectorAll('.atilan, .ucangolge, .camda').forEach(x => x.remove()); }

/* ---------- uçuş ---------- */
const kutu = id => $(`.sirada li[data-id="${id}"]`) || $(`.sut[data-id="${id}"]`);
const hedef = id => { const k = kutu(id); return k && ($('.yuz', k) || $('.kim', k)); };
const orta = x => { const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
function sarsil(x, k = 1) {
  x?.animate([[0, 0], [-7, 5], [6, 4], [-5, 2], [3, -3], [-2, 0], [0, 0]].map(([a, b]) => ({ transform: `translate(${a * k}px, ${b * k}px) rotate(${a * k * 1.6}deg)` })), { duration: 420, easing: 'ease-out' });
}
function ucur({ kim, kime, ne }) {
  const h = hedef(kime), d = O(), bana = kime === d.ben; if (!h) return;
  const k = kim === d.ben ? $('#at') : hedef(kim), ad = ESYA[ne]?.a; if (!ad) return;
  if (sakin()) return carp(ne, kim, kime, bana);
  const [ax, ay] = k ? orta(k) : [innerWidth / 2, innerHeight], a = ekran.getBoundingClientRect(), s = bana ? [a.left + a.width / 2 + (Math.random() - .5) * a.width * .22, innerHeight * (.36 + Math.random() * .12)] : orta(h);
  const uz = Math.hypot(s[0] - ax, s[1] - ay), sure = Math.min(820, 460 + uz * .5), tepe = Math.max(90, Math.min(230, 110 + uz * .28)), son = bana ? 2.7 : .72, yon = s[0] < ax ? -1 : 1, N = 18;
  const e = document.createElement('img'), g = document.createElement('i'); e.className = 'atilan'; e.src = resim(ad); e.alt = ''; g.className = 'ucangolge'; document.body.append(g, e); ses.vin();
  const nokta = i => { const t = i / N; return [ax + (s[0] - ax) * t, ay + (s[1] - ay) * t, 4 * tepe * t * (1 - t) * (bana ? .55 : 1), t]; };
  g.animate(Array.from({ length: N + 1 }, (_, i) => { const [x, y, z, t] = nokta(i); return { transform: `translate(${x + z * .12}px, ${y + 14 + z * .1}px) scale(${1 - z / tepe * .4})`, opacity: bana ? .5 * (1 - t) : .55 - z / tepe * .3 }; }), { duration: sure, fill: 'both' });
  e.animate(Array.from({ length: N + 1 }, (_, i) => {
    const [x, y, z, t] = nokta(i), b = bana ? .6 + (son - .6) * t ** 1.7 : .6 + (son - .6) * t + .85 * Math.sin(Math.PI * t);
    return { transform: `translate(${x}px, ${y - z}px) rotate(${yon * ESYA[ne].don * 360 * t * (bana ? .6 : 1)}deg) scale(${b})` };
  }), { duration: sure, fill: 'both' }).finished.then(() => {
    g.remove(); if (!e.isConnected) return; if (!acik()) return e.remove();
    carp(ne, kim, kime, bana, e, bana ? s : orta(hedef(kime) || h));
  }).catch(() => {});
}

// Çay ocağında deneme: eşya aşağıdan gelir, örnek bardağa çarpar
let deneZ = 0;
export function atDene(ne, k, kaynak) {
  const h = $('.yuz', k), no = ++deneZ, sek = ESYA[ne].tip === 'sek'; $('.iz', k)?.remove(); if (sakin()) { ses.carp(ne); return izBirak(k, ne); }
  const [ax, ay] = orta(kaynak), [x, y] = orta(h), e = document.createElement('img'), N = 16, yon = x < ax ? -1 : 1; e.className = 'atilan'; e.src = resim(ESYA[ne].a); e.alt = ''; document.body.append(e); ses.vin();
  e.animate(Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return { transform: `translate(${ax + (x - ax) * t}px, ${ay + (y - ay) * t - 330 * t * (1 - t)}px) rotate(${yon * ESYA[ne].don * 360 * t}deg) scale(${.7 + .5 * Math.sin(Math.PI * t) + .1 * t})` }; }), { duration: 520, fill: 'both' }).finished.then(() => {
    if (!h.isConnected || no !== deneZ) return e.remove(); ses.carp(ne); titre(15); if (ne !== 5) sarsil(h, 1.2); izBirak(k, ne);
    if (!sek) return e.remove(); if (ne === 4 || ne === 6) setTimeout(() => ses.carp(ne), 240);
    e.animate(Array.from({ length: 15 }, (_, i) => { const t = i / 14; return { transform: `translate(${x + yon * 120 * t}px, ${y - 170 * t + (innerHeight - y + 300) * t * t}px) rotate(${yon * 470 * t}deg) scale(${.8 * (1 - .15 * t)})` }; }), { duration: 720, fill: 'both' }).finished.then(() => e.remove()).catch(() => {});
  }).catch(() => {});
}

/* ---------- çarpma ---------- */
const rast = (a, b) => a + Math.random() * (b - a);
function carp(ne, kim, kime, bana, e, nokta) {
  const k = kutu(kime); ses.carp(ne);
  const tip = ESYA[ne].tip; if (k && tip !== 'gul') sarsil($('.yuz', k) || $('.kim', k), ne === 3 || ne === 9 ? 1.35 : 1);
  if (k) izBirak(k, ne);
  if (bana) { cama(ne, kim, nokta); titre(ne === 5 ? 20 : [40, 30, 60]); }
  if (!e) return;
  if (tip === 'sek') {   // sert olan sekip aşağı düşer
    const [x, y] = nokta, b = bana ? 2.7 : .72, yon = Math.random() < .5 ? -1 : 1, d = ne === 4 && !bana ? .8 : 1; if (ne === 4 || ne === 6) setTimeout(() => ses.carp(ne), 240);
    e.animate(Array.from({ length: 15 }, (_, i) => { const t = i / 14; return { transform: `translate(${x + yon * 110 * t * d}px, ${y - 190 * t * d + (innerHeight - y + 380) * t * t}px) rotate(${yon * 470 * t}deg) scale(${b * (1 - .15 * t)})` }; }), { duration: bana ? 900 : 720, fill: 'both' }).finished.then(() => e.remove()).catch(() => {});
  } else e.remove();
}
function izBirak(k, ne) {
  if (ESYA[ne].tip === 'sek') return;
  const kagit = k.classList.contains('sut'), i = document.createElement('i'), don = rast(-180, 180);
  i.className = `iz e${ne}${kagit ? ' kagitta' : ''}`;
  i.style.setProperty('--d', `${ne === 5 ? rast(-24, 14) : don}deg`);
  if (kagit) { i.style.top = `${rast(24, 78)}%`; i.style.left = `${rast(36, 64)}%`; }
  if (kagit) { const eski = k.querySelectorAll('.iz'); if (eski.length > 3) eski[0].remove(); k.append(i); if (ne !== 5) { const y = i.cloneNode(); y.classList.add('islak'); k.append(y); setTimeout(() => y.remove(), 1700); } }
  else { $('.iz', k)?.remove(); $('.yuz', k).after(i); }
  if (ne === 5) yapraklar(orta(i), 5);
}
function yapraklar([x, y], n, b = 1) {
  if (sakin()) return;
  for (let j = 0; j < n; j++) {
    const p = document.createElement('img'), dx = rast(-46, 46) * b, dy = rast(50, 120) * b, a = rast(-160, 160); p.className = 'atilan yaprak1'; p.src = resim('yaprak'); p.alt = ''; document.body.append(p);
    p.animate([{ transform: `translate(${x}px, ${y}px) rotate(${a}deg) scale(${.5 * b})`, opacity: 1 }, { offset: .35, transform: `translate(${x + dx}px, ${y - 30 * b}px) rotate(${a + 120}deg) scale(${.9 * b})`, opacity: 1 }, { offset: .7, transform: `translate(${x + dx * .6}px, ${y + dy * .5}px) rotate(${a + 60}deg) scale(${.85 * b})`, opacity: 1 }, { transform: `translate(${x + dx * 1.3}px, ${y + dy}px) rotate(${a + 200}deg) scale(${.7 * b})`, opacity: 0 }], { duration: rast(900, 1500), delay: j * 45, fill: 'both' }).finished.then(() => p.remove()).catch(() => {});
  }
}
// Sana atılan, telefonunun camına çarpar
function cama(ne, kim, nokta) {
  const c = document.createElement('div'), [x, y] = nokta || [innerWidth / 2, innerHeight * .4]; c.className = 'camda'; c.style.left = `${x}px`; c.style.top = `${y}px`;
  c.innerHTML = `${!ESYA[ne].iz ? '' : `<img src="${resim(ESYA[ne].iz)}" alt="" style="rotate:${ne === 5 ? -8 : Math.round(rast(0, 360))}deg">`}<b role="status">${kacis(kisi(kim)?.ad ?? '')} ${ne === 5 ? 'gül attı' : 'attı'}</b>`;
  document.body.append(c); if (ne === 5) yapraklar([x, y], 9, 1.7);
  if (!sakin() && ne !== 5) ekran.animate([[0, 0], [-9, 6], [8, -5], [-5, 3], [3, 0], [0, 0]].map(([a, b]) => ({ transform: `translate(${a}px, ${b}px)` })), { duration: 330 });
  setTimeout(() => c.classList.add('git'), ne === 5 ? 1300 : 950); setTimeout(() => c.remove(), 1900);
}

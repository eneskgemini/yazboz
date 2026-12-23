// Açılış: kalem YAZBOZ'u çizer, BOZ'un üstünü karalar, ıstakaya O-Y-N-A taşları dizilir
import { cagir } from './ag.js?v=41';
import * as ses from './ses.js?v=41';
import { $, $$, ekran, kayit, mesgul, hata, bildir, pencere, kanca, sakin, titre } from './ortak.js?v=41';
import { bonusSor } from './bonus.js?v=41';
import { P, cagirP, gunDugme, hesapSor, menu, menuBagla, menuTaze, tepe, tepeBagla, odayaGir, yenile } from './kisi.js?v=41';
import { secimPen } from './secim.js?v=41';
import { sabitDugme } from './sabit.js?v=41';
import { BASLIK } from './baslik.js?v=41';
import { hane, kodIstaka } from './resim.js?v=41';

const sor = new URLSearchParams(location.search);
export const davet = { oda: (sor.get('masa') || '').replace(/[^1-9]/g, '').slice(0, 4), dost: (sor.get('dost') || '').replace(/[^A-Z0-9]/gi, '').slice(0, 6), editor: (sor.get('editor') || '').slice(0, 60), sabit: (sor.get('sabit') || '').replace(/[^A-Z0-9]/gi, '').slice(0, 6), ac: sor.get('ac') || '' };
let cizildi = false, durdur = null, karalama = false;   // karalama: kırmızı kalem şu an çalışıyor

const HARF = BASLIK.harf.length;
const baslikSvg = () => `<svg class="baslik" viewBox="-6 -4 ${BASLIK.w + 12} ${BASLIK.h + 22}" role="img" aria-label="Yazboz"><g class="mavi">${BASLIK.harf.map((h, i) => `<g>${h.t.map(d => `<path class="tara" data-h="${i}" d="${d}"/>`).join('')}${h.k.map(d => `<path data-h="${i}" d="${d}"/>`).join('')}</g>`).join('')}</g><g class="kirmizi">${BASLIK.kar.map(d => `<path data-k="1" d="${d}"/>`).join('')}</g></svg>`;

function baslikCiz(bitti) {
  const svg = $('.baslik'), [mavi, kirmizi] = $$('.cizen'), plan = []; let kalem = mavi;
  let t = 260;
  for (let i = 0; i < HARF; i++) {         // önce kenarı, sonra içi
    const yol = $$(`path[data-h="${i}"]`, svg), ken = yol.filter(y => !y.classList.contains('tara')), tar = yol.filter(y => y.classList.contains('tara'));
    ken.forEach((y, j) => plan.push([y, t + j * 45, 210])); t += 170;
    tar.forEach((y, j) => plan.push([y, t + j * 70, 230])); t += 130 + tar.length * 40;
  }
  t += 420; const karaBas = t;
  $$('path[data-k]', svg).forEach((y, j) => { plan.push([y, t, 330]); t += 270; });
  const son = t + 120;
  for (const p of plan) { p[3] = p[0].getTotalLength(); p[0].style.strokeDasharray = `${p[3]} ${p[3] + 20}`; p[0].style.strokeDashoffset = p[3] + 1; }
  // Tarayıcı dokunulmadan ses açtırmazsa kırmızı kalem BOZ'un başında bekler, ilk dokunuşta sesiyle karalar
  let t0 = null, evre = 'mavi', soylendi = false, z;
  const hazirla = () => { if (!soylendi) { soylendi = true; bitti(); } };
  const tasi = u => { const m = svg.getScreenCTM(), k = kalem.offsetParent.getBoundingClientRect(); kalem.style.translate = `${u.x * m.a + u.y * m.c + m.e - k.left}px ${u.x * m.b + u.y * m.d + m.f - k.top}px`; kalem.style.opacity = 1; };
  const tamamla = () => { if (evre === 'bitti') return; evre = 'bitti'; cancelAnimationFrame(z); plan.forEach(p => { p[0].style.strokeDasharray = 'none'; }); [mavi, kirmizi].forEach(k => k.classList.add('gitti')); durdur = null; const beklemisti = soylendi; hazirla(); if (beklemisti) tasSesleri(); bonusSor(davet.oda); };
  const kara = () => {
    if (evre === 'kara' || evre === 'bitti') return; if (!svg.isConnected) { durdur = null; karalama = false; return; }
    evre = 'kara'; mavi.classList.add('gitti'); kalem = kirmizi; kalem.classList.remove('bekler'); durdur = tamamla;
    ses.karala(son - karaBas - 60); titre(25); karalama = true; setTimeout(() => { karalama = false; }, son - karaBas); t0 = performance.now() - karaBas; cancelAnimationFrame(z); z = requestAnimationFrame(adim);
  };
  const adim = s => {
    t0 ??= s; const g = s - t0; let uc = null;
    if (!svg.isConnected) return;
    if (g >= karaBas && evre === 'mavi') {
      if (ses.calabilir()) return kara();
      plan.forEach(p => { if (p[1] < karaBas) p[0].style.strokeDashoffset = 0; });
      evre = 'bekler'; mavi.classList.add('gitti'); kalem = kirmizi; tasi(plan.find(p => p[1] >= karaBas)[0].getPointAtLength(0)); kalem.classList.add('bekler'); return hazirla();
    }
    for (const p of plan) {
      const u = Math.max(0, Math.min(1, (g - p[1]) / p[2])); if (u > 0 && !p[4]) { p[0].style.strokeDashoffset = p[3] * (1 - u); if (u === 1) p[4] = true; else uc = p[0].getPointAtLength(p[3] * u); }
    }
    if (uc) tasi(uc);
    if (g >= son) return tamamla();
    z = requestAnimationFrame(adim);
  };
  ses.uyan().then(ok => { if (ok && evre === 'mavi') { const g = t0 == null ? 0 : performance.now() - t0; if (g < karaBas - 700) ses.karala(karaBas - 460 - g, .1, 70); } });
  z = requestAnimationFrame(adim); durdur = () => { durdur = null; karalama = true; ses.uyan().then(kara); };
}

const istaka = () => `<button class="istakam" id="oyna" aria-label="Oyna"><img src="gorsel/istaka.webp" alt="" draggable="false">${'OYNA'.split('').map((h, i) => `<img class="harf" style="--i:${i}" src="gorsel/tas2_${h}.webp" alt="" draggable="false">`).join('')}</button>`;
const SEC = [
  ['hemen', 'Hemen oyna', 'Rastgele rakiplerle eşleş', '<path d="M13.500 2L4 13.500H11L9.500 22L20 9.500H12.500Z"/>'],
  ['kur', 'Oda oluştur', 'Arkadaşlarını çağır', '<path d="M10.200 3H13.800V10.200H21V13.800H13.800V21H10.200V13.800H3V10.200H10.200Z"/>'],
  ['kod', 'Kodla katıl', 'Arkadaşının odasına gir', '<path d="M8.500 3L7.800 8H3.500V10.500H7.400L7 13.500H3V16H6.600L6 21H8.600L9.300 16H13.600L12.900 21H15.500L16.200 16H20.500V13.500H16.600L17 10.500H21V8H17.400L18.100 3H15.500L14.800 8H10.400L11.100 3ZM10 10.500H14.400L14 13.500H9.600Z"/>'],
];
const secenek = () => `<div class="secenekler">${SEC.map(([k, a, b, s]) => `<button data-s="${k}"><i><svg viewBox="0 0 24 24" aria-hidden="true">${s}</svg></i><span><b>${a}</b><small>${b}</small></span></button>`).join('')}</div>`;

let acik = false;   // seçenekler açık mı
// Açılışın son sesleri: taş tıkırtıları, ardından onay. dusuyor: taşlar o sırada ıstakaya iniyor
let seslendi = false;
function tasSesleri(dusuyor) {
  const o = $('#oyna'); if (seslendi || !o || o.disabled) return; seslendi = true;
  const h = $$('.harf', o), bas = dusuyor ? 420 : 60, dur = () => !o.isConnected || o.disabled;
  h.forEach((x, i) => setTimeout(() => {
    if (dur()) return;
    if (dusuyor || sakin()) return ses.tas(.6);
    x.animate([{ transform: 'none', easing: 'ease-out' }, { transform: 'translateY(-14px)', easing: 'ease-in' }, { transform: 'none' }], { duration: 170 }); setTimeout(() => ses.tas(.6), 160);
  }, bas + i * 130));
  setTimeout(() => {
    if (dur()) return; ses.onay();
    if (!sakin()) h.forEach(x => x.animate([{ transform: 'none' }, { transform: 'translateY(-7px)' }, { transform: 'none' }], { duration: 260, easing: 'ease-in-out' }));
  }, bas + 3 * 130 + (dusuyor ? 260 : 420));
}
export function anaEkran(tekrar) {
  if (tekrar && $('.baslik')) { const e = $('.tepe'); if (e) { e.outerHTML = tepe(); $('.gundugme').outerHTML = gunDugme(); $('.masadugme').outerHTML = sabitDugme(); tepeBagla(); } menuTaze('ana'); return bonusSor(davet.oda); }
  ekran.innerHTML = `${tepe()}
  <section class="sayfa1"><div class="kagit1"><header aria-hidden="true"><p>№<span>00001</span></p></header><div class="cizgiler" aria-hidden="true"><i></i><i></i><i></i></div>
    ${baslikSvg()}<div class="kagitalt"><p class="not el" aria-hidden="true">çaylar kaybedenden</p>${gunDugme()}${sabitDugme()}</div></div>
    <img class="cizen" src="gorsel/kalem.webp" alt="" draggable="false"><img class="cizen" src="gorsel/kalem-kirmizi.webp" alt="" draggable="false"></section>
  <section class="altyer">${davet.oda ? `<p class="cagri">Seni ${davet.oda} numaralı odaya çağırıyorlar.</p>` : ''}${acik ? secenek() : istaka()}</section>${menu('ana')}`;
  tepeBagla(); menuBagla(); bagla();
  if (cizildi || sakin()) { cizildi = true; ekran.classList.add('hazirim'); $$('.cizen').forEach(k => k.remove()); return bonusSor(davet.oda); }
  $('.menu').classList.add('gizli');
  baslikCiz(() => {
    cizildi = true; ekran.classList.add('hazirim', 'diziliyor'); $('.menu')?.classList.remove('gizli');
    if (ses.calabilir()) tasSesleri(true);
  });
}
addEventListener('pointerdown', () => durdur?.(), { capture: true });

function bagla() {
  const o = $('#oyna');
  if (o) o.onclick = () => { if (!cizildi) return; ses.uyan(); ses.dokun(true); titre(12); mesgul(o, async () => {
    if (karalama) await new Promise(r => setTimeout(r, 1150));   // önce karalama bitsin
    await hesapSor(); dostIste();
    if (davet.oda) { const k = davet.oda; davet.oda = ''; history.replaceState(null, '', location.pathname); return odayaGir(k); }
    acik = true; $('.altyer').innerHTML = secenek(); $('.secenekler').classList.add('gelir'); bagla(); anaEkran(true);
    if (!seslendi) { seslendi = true; [220, 310, 400].forEach(t => setTimeout(() => ses.tas(.6), t)); setTimeout(() => ses.onay(), 680); }
  }); };
  const is = { hemen: async () => kanca.gir(await cagirP('hemen_oyna')), kur: async () => secimPen(kayit.oyun, 'Odayı kur', async s => kanca.gir(await cagirP('oda_kur', { p_mod: s.mod, p_toplam: s.toplam }))), kod: async () => kodSor() };
  $$('[data-s]').forEach(b => b.onclick = () => mesgul(b, async () => { ses.uyan(); ses.dokun(true); await hesapSor(); await is[b.dataset.s](); }));
}
// Arkadaş davet linkiyle gelen
export async function dostIste() {
  if (!davet.dost || !P) return; const k = davet.dost; davet.dost = ''; history.replaceState(null, '', location.pathname);
  try { await cagirP('arkadas_ekle', { p_davet: k }); bildir('Arkadaşlık isteğin gönderildi.'); } catch (h) { bildir(h.message); }
}
const SIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5H21V19H8.500L2 12Z" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linejoin="round"/><path d="M12 9.500L17 14.500M17 9.500L12 14.500" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg>';
function kodSor() {
  const d = pencere(`<h2>Oda kodunu yaz</h2>${kodIstaka('')}<div class="tuslar">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button id="ksil" aria-label="Son rakamı sil">${SIL}</button></div>`, 'deri kodpen');
  const u = $('.istaka', d), taslar = () => $$('.hane:not(.git)', u); let kod = '', bekle = false;
  const yaz = () => u.setAttribute('aria-label', kod ? [...kod].join(' ') : 'Daha rakam yazılmadı');
  const kaldir = x => { x.classList.add('git'); setTimeout(() => x.remove(), 200); };
  function ekle(n) {   // basılan taş tuştan kalkıp ıstakadaki yerine konar
    if (bekle || kod.length > 3) return;
    const i = kod.length; kod += n; u.insertAdjacentHTML('beforeend', hane(n, i)); yaz(); titre(10);
    const x = u.lastElementChild, t = $(`[data-n="${n}"]`, d).getBoundingClientRect(), r = u.getBoundingClientRect(), hx = r.left + r.width * [.218, .405, .595, .783][i], hy = r.top + r.height * .38;
    if (!sakin()) x.animate([{ transform: `translate(${t.left + t.width / 2 - hx}px, ${t.top + t.height / 2 - hy}px) scale(.8)`, easing: 'cubic-bezier(.3,.1,.3,1)' }, { offset: .72, transform: 'translate(0, -16px) rotate(-3deg) scale(1.05)', easing: 'ease-in' }, { transform: 'none' }], { duration: 270 });
    setTimeout(() => ses.tas(.7), sakin() ? 0 : 245);
    if (kod.length === 4) { bekle = true; setTimeout(gir, 420); }
  }
  function sil() { if (bekle || !kod) return; kod = kod.slice(0, -1); yaz(); kaldir(taslar().at(-1)); ses.dokun(); }
  async function gir() {
    try { await odayaGir(kod); d.close(); }
    catch (h) {
      hata(h); titre(90); ses.yanlisSesi(); if (!d.isConnected) return;
      if (!sakin()) u.animate([0, -10, 9, -7, 5, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 380 });
      setTimeout(() => { taslar().forEach(kaldir); kod = ''; yaz(); bekle = false; }, 420);
    }
  }
  yaz(); $$('[data-n]', d).forEach(b => b.onclick = () => ekle(b.dataset.n)); $('#ksil', d).onclick = sil;
  d.onkeydown = e => { if (/^[1-9]$/.test(e.key)) { e.preventDefault(); ekle(e.key); } else if (e.key === 'Backspace') { e.preventDefault(); sil(); } };
  d.onpaste = e => [...(e.clipboardData?.getData('text') ?? '').replace(/[^1-9]/g, '').slice(0, 4)].forEach((n, i) => setTimeout(() => ekle(n), i * 90));
}

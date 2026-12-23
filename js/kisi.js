// Hesap, enerji, arkadaşlar, bildirimler, sıralama, profil
import { cagir, kisiDinle, girisYap, simdi } from './ag.js?v=41';
import { GOOGLE } from './ayar.js?v=41';
import * as ses from './ses.js?v=41';
import { $, $$, ekran, kacis, kayit, sakla, bildir, mesgul, pencere, sayi, kanca, kurSecim, KONU, bekle, sakin } from './ortak.js?v=41';
import { ROZET, kapak } from './rozet.js?v=41';
import { sesSimge } from './resim.js?v=41';
import { itmeAc } from './itme.js?v=41';

export let P = null;            // sunucudan gelen profil durumu
let dinlenen = null;
const A = () => ({ p_anahtar: kayit.profil });
export const cagirP = async (f, v = {}) => { const j = await cagir(f, { ...A(), ...v }); if (j?.ben) koy(j, f === 'cay_ode'); return j; };

export function koy(j, benOdedim) {
  const eski = P; P = j; j.veresiye ??= []; j.ikramlar ??= []; j.sabitler ??= []; j.sabit_davetler ??= [];
  if (dinlenen !== j.ben.id) { dinlenen = j.ben.id; kisiDinle(j.ben.id, yenile); }
  if (eski) {
    const yeni = j.davetler.find(d => !eski.davetler.some(e => e.kod === d.kod && e.an === d.an));
    if (yeni && !kanca.odada()) davetGoster(yeni);
    else if (j.istekler.some(i => !i.benden && !eski.istekler.some(e => e.id === i.id)) && !kanca.odada()) { bildir('Yeni arkadaşlık isteğin var.'); ses.cin(); }
    else if (j.sabit_davetler.some(s => !eski.sabit_davetler.some(e => e.sabit === s.sabit)) && !kanca.odada()) { const s = j.sabit_davetler.find(s => !eski.sabit_davetler.some(e => e.sabit === s.sabit)); bildir(`${s.ad} seni ${s.masa} masasına çağırıyor.`); ses.cin(1); }
    else {   // çay ısmarlayan, çayını isteyen ya da borcunu silen olduysa haber ver
      const oda = kanca.odada(), eskisi = v => eski.veresiye.find(e => e.id === v.id && e.benden), iste = j.veresiye.find(v => v.benden && !v.okundu && eskisi(v)?.istek !== v.istek);
      const ikram = j.ikramlar.find(i => !eski.ikramlar.some(e => e.id === i.id && e.adet >= i.adet)), silen = eski.veresiye.find(e => e.benden && e.adet > (j.veresiye.find(v => v.id === e.id && v.benden)?.adet ?? 0));
      if (ikram && (!oda || ['lobi', 'bitti'].includes(oda.durum))) { bildir(`${ikram.ad} sana ${ikram.adet} çay ısmarladı.`); ses.dogruSesi(); kanca.sor?.(); }
      else if (oda) { /* oyunda başka haber gösterme */ }
      else if (iste) { bildir(`${iste.ad} çayını istiyor.`); ses.cin(1); } else if (silen && !benOdedim) { bildir(`${silen.ad} çay borcunu defterden sildi.`); ses.onay(); }
    }
  }
  kanca.taze?.(); markaTaze();
}
export async function yenile() {
  if (!kayit.profil) return;
  try { koy(await cagir('profil_durum', A())); }
  catch (h) { if (h.message === 'PROFIL_YOK') { delete kayit.profil; sakla(); P = null; kanca.taze?.(); } }
}
setInterval(() => { if (!document.hidden && !kanca.odada()) yenile(); }, 25000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) yenile(); });
const cayIsteyen = () => P.veresiye.filter(v => v.benden && !v.okundu);
export const okunmamis = () => P ? P.davetler.length + P.istekler.filter(i => !i.benden).length + cayIsteyen().length + P.ikramlar.length + P.sabit_davetler.length : 0;

/* ---------- yüzler: çay tabağının içinde fotoğraf ---------- */
const yuzler = new Map();       // id -> { s, veri }
// gor: tabak.içecek.boy.görünen (f: fotoğraf varsa fotoğraf, b: hep bardak). Bilgisayarlar içeceğini kendi seçer
export const TABAK = { klasik: 'Klasik', kareli: 'Kareli', cini: 'Çini', sarilaci: 'Sarı lacivert', sarikirmizi: 'Sarı kırmızı', siyahbeyaz: 'Siyah beyaz', bordomavi: 'Bordo mavi', yaldiz: 'Yaldızlı', kahve: 'Kahvehane' };
export const ICECEK = { cay: 'Çay', oralet: 'Oralet', kivi: 'Kivi oralet', ihlamur: 'Ihlamur', kusburnu: 'Kuşburnu', salep: 'Salep' };
export const gorCoz = (gor, bot, aci = 0) => { const [t, i, b, m] = (gor || (bot ? `klasik.${['cay', 'oralet', 'cay', 'ihlamur', 'cay', 'kusburnu', 'kivi'][Math.floor(aci / 7) % 7]}.k.b` : 'klasik.cay.k.f')).split('.'); return { t: t in TABAK ? t : 'klasik', i: i in ICECEK ? i : 'cay', b: b === 'b' ? 'b' : 'k', m: m === 'b' ? 'b' : 'f' }; };
export function yuz({ id, foto, bot, gor, aci = 0 }) {
  const g = gorCoz(gor, bot, aci), f = foto && g.m === 'f', tabak = `<img class="tb" src="gorsel/t-${g.t}.webp" alt="" draggable="false">`;
  if (f) return `<span class="yuz" data-yuz="${id}" data-s="${foto}">${tabak}<i></i></span>`;
  return `<span class="yuz cayli${bot ? ' bot' : ''}${g.b === 'b' ? ' buyuk' : ''}">${tabak}<img class="br" src="gorsel/b-${g.i}-${g.b}.webp" alt="" style="rotate:${aci}deg" draggable="false"></span>`;
}
export async function yuzleriDoldur(kok = document) {
  const bos = [...kok.querySelectorAll('.yuz[data-yuz]:not(.dolu)')], iste = new Set();
  const koyYuz = x => { const k = yuzler.get(x.dataset.yuz); if (k && k.s === x.dataset.s && k.veri) { x.classList.add('dolu'); x.querySelector('i').style.backgroundImage = `url(${k.veri})`; return true; } };
  bos.forEach(x => { if (!koyYuz(x)) { const k = yuzler.get(x.dataset.yuz); if (!k || k.s !== x.dataset.s) iste.add(x.dataset.yuz); } });
  if (!iste.size || !kayit.profil) return;
  const s = Object.fromEntries(bos.map(x => [x.dataset.yuz, x.dataset.s]));
  iste.forEach(i => yuzler.set(i, { s: s[i], veri: null }));
  try {
    const f = await cagir('fotolar', { ...A(), p_kimler: [...iste] });
    for (const [i, v] of Object.entries(f)) if (/^data:image\/(webp|jpeg|png);base64,[\w+/=]+$/.test(v)) yuzler.set(i, { s: s[i], veri: v });
    document.querySelectorAll('.yuz[data-yuz]:not(.dolu)').forEach(koyYuz);
  } catch { iste.forEach(i => yuzler.delete(i)); }
}

/* ---------- enerji ---------- */
export const enerjiDugme = () => P ? `<button class="enerji" aria-label="Enerji ${P.ben.enerji}"><i style="--k:${Math.min(15, Math.round(P.ben.enerji * 1.5))}"></i><b>${P.ben.enerji > 10 ? P.ben.enerji : `${P.ben.enerji}/10`}</b></button>` : '<span></span>';
const sure = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h} sa ${String(m).padStart(2, '0')} dk` : `${m}:${String(s % 60).padStart(2, '0')}`; };
function dolumYaz() {
  if (!P?.ben.dolum) return; const k = P.ben.dolum - simdi();
  document.querySelectorAll('[data-dolum]').forEach(x => { x.textContent = sure(k); });
  if (k < -1500) { P.ben.dolum = null; yenile(); }
}
setInterval(dolumYaz, 1000);
export async function enerjiAc(bitti) {
  if (bitti || kanca.odada()) await yenile();
  if (!P || document.querySelector('.enerjikutu')) return;
  const b = P.ben, d = pencere(`<div class="enerjikutu"><i class="buyukcay" style="--k:${Math.min(15, Math.round(b.enerji * 1.5))}"></i><div><h2>${bitti ? 'Enerjin bitti' : `Enerjin ${b.enerji > 10 ? b.enerji : `${b.enerji}/10`}`}</h2>
    <p>${b.dolum ? 'Sıradaki enerji <b data-dolum></b> sonra gelecek.' : 'Bardak dolu, oynamaya hazırsın.'}</p></div></div>
    ${b.enerji < 10 ? `<button class="ana" id="izle"${b.video < 1 ? ' disabled' : ''}>Video izle, 1 enerji kazan</button><p class="kucukyazi">${b.video > 0 ? `Bugün ${b.video} video hakkın var.` : 'Bugünlük video hakkın bitti.'}</p>` : ''}`);
  dolumYaz(); const i = $('#izle', d); if (i) i.onclick = () => mesgul(i, async () => { d.close(); await videoIzle(); });
}
kanca.enerji = enerjiAc;

// Ödüllü video. Reklam hesabı bağlanınca yalnız bu işlevin içi değişecek; ödülü sunucu verir.
async function videoIzle() {
  const { sure: sn } = await cagir('video_basla', A());
  const izlendi = await new Promise(bitir => {
    const d = document.createElement('div'); d.className = 'video'; d.innerHTML = `<p class="videoust">Çay molası</p><i class="buyukcay" style="--k:0"></i><p class="videolaf"></p><div class="videocubuk"><i style="animation-duration:${sn}s"></i></div><button class="duz">Vazgeç</button>`;
    document.body.append(d); ses.uyan();
    const laf = ['Usta demliği aldı…', 'Bardak ısındı.', 'Demi koydu.', 'Suyu ekliyor.', 'Tavşan kanı oldu.'], t0 = Date.now(); let son = -1;
    const z = setInterval(() => {
      const g = (Date.now() - t0) / 1000, k = Math.min(15, Math.floor(g / sn * 16));
      if (k !== son) { son = k; d.querySelector('.buyukcay').style.setProperty('--k', k); d.querySelector('.videolaf').textContent = laf[Math.min(4, Math.floor(g / sn * 5))]; if (k % 3 === 0) ses.cin(k); }
      if (g >= sn) son_(true);
    }, 200);
    const son_ = v => { clearInterval(z); d.remove(); bitir(v); };
    d.querySelector('button').onclick = () => son_(false);
  });
  if (!izlendi) return bildir('VIDEO_EKSIK');
  await cagirP('video_bitir'); kanca.sor?.(); ses.dogruSesi(); bildir('1 enerji kazandın. Afiyet olsun.');
}

/* ---------- hesap açma ---------- */
let gsi;
const gsiYukle = () => gsi ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client?hl=tr'; s.onload = ok; s.onerror = () => { gsi = null; no(new Error('gsi yüklenmedi')); }; document.head.append(s); });
const onalti = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function googleDugme(yer, tamam) {
  try {
    await gsiYukle();
    const ham = onalti(crypto.getRandomValues(new Uint8Array(16))), ozet = onalti(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ham)));
    google.accounts.id.initialize({ client_id: GOOGLE, nonce: ozet, ux_mode: 'popup', callback: async y => {
      try {
        const r = await girisYap('google', y.credential, ham, kayit.profil ?? null);
        kayit.profil = r.anahtar; kayit.ad = r.profil.ben.ad; sakla(); dinlenen = null; koy(r.profil); tamam();
      } catch (h) { bildir(h.message); }
    } });
    google.accounts.id.renderButton(yer, { theme: 'outline', size: 'large', shape: 'rectangular', text: 'continue_with', locale: 'tr', width: Math.min(360, yer.clientWidth) });
  } catch (h) { console.warn(h); yer.innerHTML = '<p class="kucukyazi">Google girişi yüklenemedi. Sayfayı yenileyip tekrar dene.</p>'; }
}
// Oynamak için Google hesabı ve kimsede olmayan bir kullanıcı adı gerekir
export const hesapSor = async () => { if (!P?.ben.bagli) await girSor(); if (!P.ben.ad_secti) await adSor(); };
const girSor = () => new Promise((tamam, vazgec) => {
  let oldu = false;
  const d = pencere(`<h2>Oynamak için gir</h2><div id="gdugme"></div><p class="kucukyazi">${P ? 'Puanın ve arkadaşların aynen kalır.' : '<a href="gizlilik.html" target="_blank" rel="noopener">Gizlilik ve kullanım</a>'}</p>`);
  d.addEventListener('close', () => { if (!oldu) vazgec(new Error('VAZGEC')); });
  googleDugme($('#gdugme', d), () => { oldu = true; d.close(); tamam(); });
});
const adSor = () => new Promise((tamam, vazgec) => {
  let oldu = false; const d = adPencere('Kullanıcı adını seç', 'Tamam', () => { oldu = true; d.close(); tamam(); });
  d.addEventListener('close', () => { if (!oldu) vazgec(new Error('VAZGEC')); });
});
function adPencere(baslik, tus, bitti) {
  const d = pencere(`<h2>${baslik}</h2><label class="satir"><span>Adın</span><input id="yad" maxlength="12" value="${kacis(P.ben.ad)}" autocomplete="nickname" autocapitalize="words" enterkeyhint="done" spellcheck="false"></label><p class="adhata" role="alert"></p><button class="ana" id="kaydet">${tus}</button>`);
  const k = $('#kaydet', d), i = $('#yad', d), h = $('.adhata', d); i.focus(); i.select(); i.oninput = () => { h.textContent = ''; }; i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); k.click(); } };
  k.onclick = () => mesgul(k, async () => {
    const a = i.value.trim(); if (!a) { i.focus(); h.textContent = 'Bir ad yaz.'; return; }
    try { await cagirP('profil_ad', { p_ad: a }); } catch (e) { if (e.message !== 'AD_DOLU') throw e; h.textContent = 'Bu ad alınmış, başka bir ad yaz.'; i.select(); return; }
    kayit.ad = P.ben.ad; sakla(); bitti();
  });
  return d;
}

/* ---------- alt menü ---------- */
const SIMGE = {
  sira: '<path d="M6 3H18V5.500H21.500V8A4.700 4.700 0 0 1 17.600 12.600A5.700 5.700 0 0 1 13.300 15.800V18H17V21H7V18H10.700V15.800A5.700 5.700 0 0 1 6.400 12.600A4.700 4.700 0 0 1 2.500 8V5.500H6Z"/>',
  dost: '<path d="M8.300 4A3.700 3.700 0 1 1 8.300 11.400A3.700 3.700 0 0 1 8.300 4ZM16.800 5.500A3 3 0 1 1 16.800 11.500A3 3 0 0 1 16.800 5.500ZM1.500 20C1.500 15.700 4.300 13 8.300 13S15 15.700 15 20ZM16.600 20C16.600 17 15.900 14.900 14.700 13.400C15.300 13.100 16 13 16.800 13C20.300 13 22.500 15.500 22.500 20Z"/>',
  haber: '<path d="M12 2.500A1.700 1.700 0 0 1 13.700 4.300A6 6 0 0 1 18 10V14.500L20.500 18V19H3.500V18L6 14.500V10A6 6 0 0 1 10.300 4.300A1.700 1.700 0 0 1 12 2.500ZM9.500 20.200H14.500A2.500 2.500 0 0 1 9.500 20.200Z"/>',
  profil: '<path d="M12 3A4.700 4.700 0 1 1 12 12.400A4.700 4.700 0 0 1 12 3ZM3 21.500C3 16.700 6.700 14 12 14S21 16.700 21 21.500Z"/>',
};
const MENU = [['sira', 'Sıralama'], ['dost', 'Arkadaşlar'], ['ana', 'Oyna'], ['haber', 'Bildirimler'], ['profil', 'Profil']];
export const menu = aktif => `<nav class="menu">${MENU.map(([k, a]) => `<button data-sekme="${k}"${k === aktif ? ' aria-current="page"' : ''}>${k === 'ana' ? '<span class="menutas"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.200C7 3.300 8 2.800 8.700 3.300L19.500 11.100C20.100 11.500 20.100 12.500 19.500 12.900L8.700 20.700C8 21.200 7 20.700 7 19.800Z"/></svg></span>' : `<svg viewBox="0 0 24 24" aria-hidden="true">${SIMGE[k]}</svg>`}<span>${a}</span>${k === 'haber' && okunmamis() ? `<b>${okunmamis()}</b>` : ''}</button>`).join('')}</nav>`;
export const menuBagla = () => { const m = $('.menu'); if (m) m.dataset.y = menu($('[aria-current]', m)?.dataset.sekme); $$('.menu button').forEach(b => b.onclick = () => {
  const s = b.dataset.sekme; ses.uyan(); ses.dokun(s === 'ana'); kanca.sekme(s);
  if (s !== 'ana' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  $('.menutas')?.animate([{ transform: 'scale(.62, .94)', filter: 'saturate(.5)' }, { offset: .45, transform: 'scale(1.16, .92)', filter: 'none' }, { offset: .72, transform: 'scale(.96, 1.04)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
}); };
// Sayılar değişmediyse menüye dokunma, yoksa süren animasyon yarıda kalır
export function menuTaze(aktif) { const m = $('.menu'), y = menu(aktif); if (!m || m.dataset.y === y) return; const gizli = m.classList.contains('gizli'); m.outerHTML = y; menuBagla(); $('.menu').classList.toggle('gizli', gizli); }
// Çayın yanında marka bakiyesi (sunucudaki adı coin). Bakiye artmışsa eski sayıdan yenisine doğru sayar
export const markaSayi = n => (n < 1e6 ? sayi(n) : `${(Math.floor(n / 1e5) / 10).toLocaleString('tr-TR')} Mn`);
const markaDugme = () => `<button class="marka${P.bonus && !P.bonus.alindi ? ' bekler' : ''}" aria-label="${sayi(P.ben.coin)} marka"><img src="gorsel/marka.webp" alt="" draggable="false"><b>${markaSayi(P.ben.coin)}</b></button>`;
function markaTaze() {
  const k = $('.tepe .marka'); if (!P || !k) return; const b = $('b', k), son = P.ben.coin, bas = kayit.coin?.id === P.ben.id ? kayit.coin.n : son;
  const bitir = () => { if (kayit.coin?.id !== P.ben.id || kayit.coin.n !== son) { kayit.coin = { id: P.ben.id, n: son }; sakla(); } };
  k.setAttribute('aria-label', `${sayi(son)} marka`); k.classList.toggle('bekler', !!P.bonus && !P.bonus.alindi); if (k.dataset.son === String(son)) return; k.dataset.son = son;
  if (son <= bas || sakin()) { b.textContent = markaSayi(son); return bitir(); }
  k.classList.add('artar'); b.textContent = markaSayi(bas); const t0 = performance.now() + 350, sure = Math.min(1100, 300 + (son - bas) * 12);
  const adim = t => {
    if (!b.isConnected || k.dataset.son !== String(son)) return; const u = Math.max(0, Math.min(1, (t - t0) / sure)); b.textContent = markaSayi(Math.round(bas + (son - bas) * (1 - (1 - u) ** 3)));
    if (u < 1) return requestAnimationFrame(adim); k.classList.remove('artar'); bitir(); ses.cin(2);
  };
  requestAnimationFrame(adim);
}
export const tepe = () => `<header class="tepe">${enerjiDugme()}${P ? `${markaDugme()}<button class="ocakac" aria-label="Çay ocağı"><i></i><img src="gorsel/cayocagi.webp" alt="" draggable="false"></button>` : ''}<button class="yuvarlak" id="ses" aria-label="Ses" aria-pressed="${ses.sesAcik()}">${sesSimge(ses.sesAcik())}</button></header>`;
// Günün takvimi ana sayfadaki kâğıdın köşesinde durur: oynanmadıysa kırmızı noktalı
export const gunDugme = () => { const g = P?.gunluk, n = new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', day: 'numeric' }).format(new Date(simdi())); return `<button class="gundugme${g?.bitti ? '' : ' bekler'}" aria-label="Günün 5 sorusu${g?.bitti ? `, ${g.dogru} doğru` : ''}"><i>${n}</i><span>${g?.bitti ? `Bugün<b>${g.dogru}/5</b>` : 'Günün<b>5 sorusu</b>'}</span></button>`; };
export function tepeBagla() {
  dolumYaz();
  markaTaze(); const e = $('.enerji'), g = $('.gundugme'), sm = $('.masadugme'); if (sm) sm.onclick = () => { ses.uyan(); ses.tas(.7); kanca.sekme('sabit'); }; const mk = $('.tepe .marka'); if (e) e.onclick = () => enerjiAc(); const oc = $('.ocakac'); if (oc) oc.onclick = () => { ses.ocak(); kanca.ocak(); }; if (mk) mk.onclick = () => { ses.uyan(); ses.tas(.7); setTimeout(() => ses.tas(.5), 90); kanca.bonus(); }; if (g) g.onclick = () => { ses.uyan(); ses.dokun(true); kanca.sekme('gun'); };
  const s = $('#ses'); s.onclick = () => { ses.sesDegistir(); s.innerHTML = sesSimge(ses.sesAcik()); s.setAttribute('aria-pressed', ses.sesAcik()); };
}
// Sayfa: yazboz kâğıdı üstünde başlık + içerik. Girilmemişse önce hesap sorar.
function sayfa(ad, baslik, ic) {
  ekran.innerHTML = `${tepe()}<section class="yaprak"><h1>${baslik}</h1><div class="ic">${P ? ic() : '<p class="bosyazi">Burayı görmek için önce gir.</p><button class="ana" id="girs">Gir</button>'}</div></section>${menu(ad)}`;
  menuBagla(); tepeBagla(); yuzleriDoldur();
  const g = $('#girs'); if (g) g.onclick = () => hesapSor().then(() => kanca.sekme(ad)).catch(() => {});
}
const bas = (x, f) => $$(x).forEach(b => b.onclick = () => mesgul(b, () => f(b.dataset, b)));

/* ---------- sıralama ---------- */
let siraTur = 'hafta';
export async function siraEkran() {
  sayfa('sira', 'Sıralama', () => `<div class="sekmeler" role="tablist">${[['hafta', 'Bu hafta'], ['hep', 'Tüm zamanlar'], ['arkadas', 'Arkadaşlar']].map(([k, a]) => `<button role="tab" data-t="${k}" aria-selected="${k === siraTur}">${a}</button>`).join('')}</div><ol class="liste sirali"></ol>`);
  if (!P) return;
  $$('.sekmeler button').forEach(b => b.onclick = () => { siraTur = b.dataset.t; siraEkran(); });
  const t = siraTur; let l; try { l = await cagir('siralama', { ...A(), p_tur: t }); } catch (h) { return bildir(h.message); }
  const u = $('.sirali'); if (!u || t !== siraTur) return;
  u.innerHTML = l.length ? l.map(k => `<li${k.id === P.ben.id ? ' class="benim"' : ''}><b class="no">${k.n}</b>${yuz(k)}<span class="isim">${kacis(k.ad)}</span><b class="puan el">${sayi(k.puan)}</b></li>`).join('')
    : `<li class="bosyazi">${t === 'arkadas' ? 'Arkadaşların puan toplayınca burada sıralanacak.' : 'Bu hafta daha kimse puan yazmadı. İlk sen yaz.'}</li>`;
  yuzleriDoldur();
}

/* ---------- arkadaşlar ---------- */
const davetLink = () => `${location.origin}${location.pathname}?dost=${P.ben.davet}`;
export async function paylas(text, url) {
  if (navigator.share) { try { return await navigator.share({ title: 'Yazboz', text, url }); } catch (h) { if (h.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); bildir('Kopyalandı. Gruba yapıştır.'); } catch { bildir(url, 9000); }
}
export function dostEkran() {
  sayfa('dost', 'Arkadaşlar', () => {
    const gelen = P.istekler.filter(i => !i.benden), giden = P.istekler.filter(i => i.benden);
    return `<button class="defterac" id="defterac"><span class="kapakcik"><i>Veresiye<br>Defteri</i></span><span><b>Veresiye defteri</b><small>${kanca.kapakYazi?.() ?? ''}</small></span></button>
    <div class="kodum"><p>Arkadaş kodun</p><b>${P.ben.davet}</b><button class="ikinci" id="kodpaylas">Gönder</button></div>
    <form class="kodekle"><input id="dkod" maxlength="6" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="Arkadaşının kodu" aria-label="Arkadaşının kodu"><button class="ana">Ekle</button></form>
    ${gelen.length ? `<h2>Gelen istekler</h2><ul class="liste">${gelen.map(istekSatir).join('')}</ul>` : ''}
    ${P.arkadaslar.length ? `<ul class="liste">${P.arkadaslar.map(k => `<li>${yuz(k)}<span class="isim">${kacis(k.ad)}<small class="${k.burada ? 'burada' : ''}">${k.burada ? 'Şu an burada' : `${sayi(k.puan)} puan`}</small></span><button class="minik dolu" data-cagir="${k.id}">Oyuna çağır</button><button class="nokta3" data-sil="${k.id}" data-ad="${kacis(k.ad)}" aria-label="${kacis(k.ad)} için seçenekler">⋮</button></li>`).join('')}</ul>`
      : '<p class="bosyazi">Daha arkadaşın yok. Kodunu gönder ya da birlikte oynadıklarını profilinden ekle.</p>'}
    ${giden.length ? `<h2>Cevap beklenenler</h2><ul class="liste">${giden.map(k => `<li>${yuz(k)}<span class="isim">${kacis(k.ad)}</span><button class="minik" data-red="${k.id}">Geri çek</button></li>`).join('')}</ul>` : ''}`;
  });
  if (!P) return;
  $('#defterac').onclick = () => { ses.dokun(true); kanca.sekme('veresiye'); };
  $('#kodpaylas').onclick = () => paylas(`Yazboz'da arkadaş olalım. Kodum: ${P.ben.davet}`, davetLink());
  const f = $('.kodekle'); f.onsubmit = e => { e.preventDefault(); mesgul($('button', f), async () => { const k = $('#dkod').value.trim(); if (k.length < 6) throw new Error('KISI_YOK'); await cagirP('arkadas_ekle', { p_davet: k }); bildir('İstek gönderildi.'); dostEkran(); }); };
  istekBagla(dostEkran);
  bas('[data-cagir]', async (v) => { await hesapSor(); const r = await cagirP('oda_kur', kurSecim()); await cagirP('odaya_cagir', { p_kod: r.kod, p_kim: v.cagir }); kanca.gir(r); bildir('Oda kuruldu, arkadaşın çağrıldı.'); });
  $$('[data-sil]').forEach(b => b.onclick = () => {
    const d = pencere(`<h2>${kacis(b.dataset.ad)}</h2><p class="aciklama">Arkadaş listenden çıkarırsan birbirinizi oyuna çağıramazsınız.</p><button class="ikinci" id="cikar">Arkadaşlıktan çıkar</button>`);
    $('#cikar', d).onclick = async () => { d.close(); await cagirP('arkadas_yanit', { p_kim: b.dataset.sil, p_kabul: false }).catch(h => bildir(h.message)); dostEkran(); };
  });
}
const istekSatir = k => `<li>${yuz(k)}<span class="isim">${kacis(k.ad)}<small>Arkadaş olmak istiyor</small></span><button class="minik dolu" data-kabul="${k.id}">Kabul et</button><button class="minik" data-red="${k.id}">Sil</button></li>`;
function istekBagla(sonra) {
  bas('[data-kabul]', async v => { await cagirP('arkadas_yanit', { p_kim: v.kabul, p_kabul: true }); ses.cin(); sonra(); });
  bas('[data-red]', async v => { await cagirP('arkadas_yanit', { p_kim: v.red, p_kabul: false }); sonra(); });
}

/* ---------- bildirimler ---------- */
export async function odayaGir(kod) { await hesapSor(); kanca.gir(await cagir('odaya_gir', { ...A(), p_kod: kod })); }
export function haberEkran() {
  sayfa('haber', 'Bildirimler', () => {
    const gelen = P.istekler.filter(i => !i.benden);
    if (!gelen.length && !P.davetler.length && !cayIsteyen().length && !P.ikramlar.length && !P.sabit_davetler.length) return '<div class="itmeyer"></div><p class="bosyazi">Şimdilik haber yok. Arkadaşların seni oyuna çağırınca burada görürsün.</p>';
    return `<div class="itmeyer"></div><ul class="liste">${P.davetler.map(d => `<li>${yuz(d)}<span class="isim">${kacis(d.ad)}<small>${sabitOda(d.kod) ? `${kacis(sabitOda(d.kod))} seni bekliyor` : 'Seni oyuna çağırdı'}</small></span><button class="minik dolu" data-katil="${d.kod}">Katıl</button><button class="minik" data-gec="${d.kod}">Sil</button></li>`).join('')}${P.sabit_davetler.map(s => `<li>${yuz(s)}<span class="isim">${kacis(s.ad)}<small>Seni ${kacis(s.masa)} masasına çağırıyor</small></span><button class="minik dolu" data-sabit="${s.kod}">Katıl</button><button class="minik" data-sabitsil="${s.sabit}">Sil</button></li>`).join('')}${P.ikramlar.map(v => `<li>${yuz(v)}<span class="isim">${kacis(v.ad)}<small>Sana ${v.adet} çay ısmarladı</small></span><button class="minik" data-cay="${v.id}">Eyvallah</button></li>`).join('')}${cayIsteyen().map(v => `<li>${yuz(v)}<span class="isim">${kacis(v.ad)}<small>Senden ${v.adet > 1 ? `${v.adet} çay` : 'çayını'} istiyor</small></span><button class="minik dolu" data-ode="${v.id}">Öde</button><button class="minik" data-cay="${v.id}">Sonra</button></li>`).join('')}${gelen.map(istekSatir).join('')}</ul>`;
  });
  if (!P) return;
  kanca.itmeSatir?.($('.itmeyer'), 'Telefona bildirim', true);
  istekBagla(haberEkran); bas('[data-katil]', v => odayaGir(v.katil)); bas('[data-sabit]', async v => { await hesapSor(); await kanca.sabitKatil(v.sabit); }); bas('[data-sabitsil]', async v => { await cagirP('sabit_davet_sil', { p_id: +v.sabitsil }); haberEkran(); }); $$('[data-ode]').forEach(b => b.onclick = () => kanca.ode?.(b.dataset.ode, haberEkran)); bas('[data-cay]', async v => { await cagirP('cay_goruldu', { p_kim: v.cay }); haberEkran(); }); bas('[data-gec]', async v => { await cagirP('davet_sil', { p_kod: v.gec }); haberEkran(); });
}
const sabitOda = kod => P.sabitler.find(m => m.acik?.kod === kod)?.ad;
function davetGoster(d) {
  ses.cin(1); const sm = sabitOda(d.kod), p = pencere(`<div class="davetkart">${yuz(d)}<div>${sm ? `<h2>${kacis(d.ad)} masaya oturdu</h2><p>${kacis(sm)} seni bekliyor.</p>` : `<h2>${kacis(d.ad)} seni çağırıyor</h2><p>Oda ${d.kod} açık, oyun başlamak üzere.</p>`}</div></div><button class="ana" id="kat">Katıl</button><button class="duz koyu" id="sonra">Sonra</button>`, 'xsiz');
  yuzleriDoldur(p); const k = $('#kat', p); k.onclick = () => mesgul(k, async () => { await odayaGir(d.kod); p.close(); }); $('#sonra', p).onclick = () => p.close();
}

/* ---------- profil ---------- */
let profilTur = 'rozet';
export function profilEkran() {
  sayfa('profil', 'Profil', () => {
    const b = P.ben, sayRozet = Object.keys(P.rozetler).length;
    return `<div class="kimlik"><button class="fotodugme" id="foto" aria-label="Fotoğrafını değiştir">${b.foto ? yuz({ id: b.id, foto: b.foto, gor: `${gorCoz(b.gor).t}.cay.k.f` }) : `<span class="yuz"><img class="tb" src="gorsel/t-${gorCoz(b.gor).t}.webp" alt="" draggable="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M8.500 4H15.500L17.200 6.500H20A2 2 0 0 1 22 8.500V18A2 2 0 0 1 20 20H4A2 2 0 0 1 2 18V8.500A2 2 0 0 1 4 6.500H6.800ZM12 8.500A4.500 4.500 0 1 0 12 17.500A4.500 4.500 0 0 0 12 8.500ZM12 10.500A2.500 2.500 0 1 1 12 15.500A2.500 2.500 0 0 1 12 10.500Z"/></svg></span>`}<span>${b.foto ? 'Değiştir' : 'Fotoğraf ekle'}</span></button><input type="file" id="dosya" accept="image/*" hidden>
      <div><button class="adim" id="addegis"><span class="el">${kacis(b.ad)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V16L15.500 4.500L19.500 8.500L8 20ZM16.900 3.100L18.300 1.700A1.500 1.500 0 0 1 20.400 1.700L22.300 3.600A1.500 1.500 0 0 1 22.300 5.700L20.900 7.100Z"/></svg></button><p>${b.bagli ? 'Google hesabına bağlı' : 'Misafir hesap'}</p></div></div>
    <button class="bardakac" id="bardakac">${yuz({ id: b.id, foto: b.foto, gor: b.gor })}<span><b>Bardağını değiştir</b><small>${b.foto && gorCoz(b.gor).m === 'f' ? 'Fotoğrafın' : ICECEK[gorCoz(b.gor).i]}, ${gorCoz(b.gor).t === 'kahve' ? 'kahvehane tabağı' : `${TABAK[gorCoz(b.gor).t].toLocaleLowerCase('tr')} tabak`}</small></span></button>
    ${!b.bagli && GOOGLE ? '<div class="bagla"><p>Puanın ve arkadaşların kaybolmasın, hesabını bağla.</p><div id="gdugme"></div></div>' : ''}
    <dl class="dort"><div><dt>Puan</dt><dd class="el">${sayi(b.puan)}</dd></div><div><dt>Sıra</dt><dd class="el">${b.sira ? sayi(b.sira) : '–'}</dd></div><div><dt>Oyun</dt><dd class="el">${sayi(b.oyun)}</dd></div><div><dt>Galibiyet</dt><dd class="el">${sayi(b.galibiyet)}</dd></div></dl>
    ${b.yonetici ? '<button class="ikinci editore" id="editor">Soru editörü</button>' : ''}
    <div class="sekmeler" role="tablist"><button role="tab" data-t="rozet" aria-selected="${profilTur === 'rozet'}">Rozetler (${sayRozet}/${Object.keys(ROZET).length})</button><button role="tab" data-t="oynanan" aria-selected="${profilTur === 'oynanan'}">Oynananlar</button></div>
    ${profilTur === 'rozet' ? `<ul class="rozetler">${Object.keys(ROZET).map(k => `<li><button data-rozet="${k}">${kapak(k, { soluk: !P.rozetler[k] })}<span>${kacis(ROZET[k][0])}</span></button></li>`).join('')}</ul>`
      : P.oynananlar.length ? `<ul class="liste">${P.oynananlar.map(k => `<li>${yuz(k)}<span class="isim">${kacis(k.ad)}<small>${k.kez} oyun</small></span>${k.arkadas ? '<small class="tamam">Arkadaşın</small>' : P.istekler.some(i => i.id === k.id) ? '<small class="tamam">İstek var</small>' : `<button class="minik dolu" data-ekle="${k.id}">Arkadaş ekle</button>`}</li>`).join('')}</ul>` : '<p class="bosyazi">Birlikte oynadığın kişiler burada görünecek.</p>'}
    <button class="duz koyu" id="hesap">Hesap ayarları</button>`;
  });
  if (!P) return;
  $$('.sekmeler button').forEach(x => x.onclick = () => { profilTur = x.dataset.t; const y = $('.ic').scrollTop; profilEkran(); $('.ic').scrollTop = y; });
  const g = $('#gdugme'); if (g) googleDugme(g, () => { bildir('Hesabın bağlandı.'); profilEkran(); });
  $('#foto').onclick = () => $('#dosya').click(); $('#dosya').onchange = e => fotoSec(e.target.files[0]);
  $('#addegis').onclick = adDegis; $('#bardakac').onclick = () => { ses.dokun(true); kanca.ocak('bardak'); }; $('#hesap').onclick = hesapAyar; const ed = $('#editor'); if (ed) ed.onclick = () => kanca.sekme('editor');
  bas('[data-ekle]', async v => { await cagirP('arkadas_ekle', { p_kim: v.ekle }); bildir('İstek gönderildi.'); profilEkran(); });
  $$('[data-rozet]').forEach(b => b.onclick = () => rozetAc(b.dataset.rozet));
}
function rozetAc(k) {
  const n = P.rozetler[k] ?? 0, konu = k.startsWith('usta_') ? k.slice(5) : null, y = konu ? Math.min(25, P.konular[konu] ?? 0) : 0;
  pencere(`<div class="rozetac">${kapak(k, { soluk: !n })}<h2>${kacis(ROZET[k][0])}</h2><p>${kacis(ROZET[k][1])}</p><p class="kucukyazi">${n ? 'Kazandın.' : konu ? `${KONU[konu]}: ${y}/25` : 'Daha kazanmadın.'}</p></div>`); ses.uyan(); ses.cin(2);
}
const adDegis = () => { const d = adPencere('Kullanıcı adını değiştir', 'Kaydet', () => { d.close(); profilEkran(); }); };
async function fotoSec(f) {
  if (!f) return;
  try {
    const u = URL.createObjectURL(f), r = new Image(); r.src = u; await r.decode(); URL.revokeObjectURL(u);
    const b = Math.min(r.naturalWidth, r.naturalHeight), t = document.createElement('canvas'); t.width = t.height = 256;
    t.getContext('2d').drawImage(r, (r.naturalWidth - b) / 2, (r.naturalHeight - b) * .4, b, b, 0, 0, 256, 256);
    let q = .85, v; do { v = t.toDataURL('image/jpeg', q); q -= .12; } while (v.length > 85000 && q > .3);
    await cagirP('foto_koy', { p_veri: v }); profilEkran(); bildir('Fotoğrafın değişti.');
  } catch (h) { bildir(h.message in { FOTO_OLMAZ: 1, BAGLANTI: 1 } ? h.message : 'FOTO_OLMAZ'); }
}
function hesapAyar() {
  const d = pencere(`<h2>Hesap ayarları</h2>${P.ben.foto ? '<button class="ikinci" id="fsil">Fotoğrafı kaldır</button>' : ''}${P.ben.bagli ? '<button class="ikinci" id="cikis">Bu telefondan çık</button>' : ''}<button class="ikinci tehlike" id="sil">Hesabı sil</button><p class="kucukyazi">Hesabı silersen puanın, rozetlerin, arkadaşların ve fotoğrafın geri gelmemek üzere silinir.</p><p class="kucukyazi"><a href="gizlilik.html" target="_blank" rel="noopener">Gizlilik ve kullanım</a></p>`);
  const f = $('#fsil', d), c = $('#cikis', d), s = $('#sil', d); let emin;
  if (f) f.onclick = () => mesgul(f, async () => { await cagirP('foto_koy', { p_veri: null }); d.close(); profilEkran(); });
  const unut = () => { delete kayit.profil; delete kayit.ad; sakla(); P = null; dinlenen = null; d.close(); kanca.sekme('ana'); };
  if (c) c.onclick = async () => { if (kayit.itme) await itmeAc(false).catch(() => {}); unut(); };
  s.onclick = () => { if (!emin) { emin = true; s.textContent = 'Silmek için tekrar dokun'; return; } mesgul(s, async () => { if (kayit.itme) await itmeAc(false).catch(() => {}); await cagir('hesap_sil', A()); unut(); bildir('Hesabın silindi.'); }); };
}

/* ---------- odadayken arkadaş çağırma / oyuncu ekleme ---------- */
export function arkadasCagir(kod) {
  const d = pencere(`<h2>Arkadaşını çağır</h2>${P?.arkadaslar.length ? `<ul class="liste">${P.arkadaslar.map(k => `<li>${yuz(k)}<span class="isim">${kacis(k.ad)}<small class="${k.burada ? 'burada' : ''}">${k.burada ? 'Şu an burada' : 'Çevrimdışı'}</small></span><button class="minik dolu" data-c="${k.id}">Çağır</button></li>`).join('')}</ul>` : '<p class="bosyazi">Daha arkadaşın yok. Linki gönder, oyundan sonra ekleyebilirsin.</p>'}`);
  yuzleriDoldur(d);
  d.querySelectorAll('[data-c]').forEach(b => b.onclick = async () => { b.disabled = true; try { await cagir('odaya_cagir', { ...A(), p_kod: kod, p_kim: b.dataset.c }); b.textContent = 'Çağrıldı'; } catch (h) { b.disabled = false; bildir(h.message); } });
}
export function oyuncuEkle(oyuncular) {
  const l = oyuncular.filter(o => o.profil && o.profil !== P?.ben.id);
  const d = pencere(`<h2>Bu oyundakiler</h2><ul class="liste">${l.map(k => { const a = P.arkadaslar.some(x => x.id === k.profil), i = P.istekler.some(x => x.id === k.profil); return `<li>${yuz({ id: k.profil, foto: k.foto, gor: k.gor })}<span class="isim">${kacis(k.ad)}</span>${a ? '<small class="tamam">Arkadaşın</small>' : i ? '<small class="tamam">İstek var</small>' : `<button class="minik dolu" data-e="${k.profil}">Arkadaş ekle</button>`}</li>`; }).join('')}</ul>`);
  yuzleriDoldur(d);
  d.querySelectorAll('[data-e]').forEach(b => b.onclick = async () => { b.disabled = true; try { await cagirP('arkadas_ekle', { p_kim: b.dataset.e }); b.textContent = 'İstek gitti'; } catch (h) { b.disabled = false; bildir(h.message); } });
}

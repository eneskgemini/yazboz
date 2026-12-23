// Sabit masa: arkadaş grubunun haftalık yazbozu, adı pirinç levhada yazar
import { cagir, simdi } from './ag.js?v=38';
import * as ses from './ses.js?v=38';
import { ciz } from './kalem.js?v=38';
import { ekran, $, $$, kacis, kayit, bildir, mesgul, pencere, kanca, sakin, titre } from './ortak.js?v=38';
import { P, cagirP, yuz, yuzleriDoldur, menu, menuBagla, menuTaze, tepe, tepeBagla, hesapSor, paylas } from './kisi.js?v=38';
import { gonderResim, yazbozResmi, resimHazirla, cikma } from './paylasim.js?v=38';

const GUN = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'], AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
let secili = null, gecende = false, kuruyor = false, davetli = null, imzam = '';   // gecende: geçen haftanın kâğıdı açık. davetli: linkle gelinen masa
const hepsi = () => P?.sabitler ?? [];
export const masam = () => hepsi().find(m => m.id === secili) ?? hepsi().find(m => m.acik) ?? hepsi().find(m => !m.gordum) ?? hepsi()[0];
const say = a => (a.length < 2 ? a[0] ?? '' : `${a.slice(0, -1).join(', ')} ve ${a.at(-1)}`);
const gun = (h, n) => new Date(Date.parse(`${h}T12:00Z`) + n * 864e5);
const aralik = h => { const a = gun(h, 0), b = gun(h, 6), x = AY[a.getUTCMonth()], y = AY[b.getUTCMonth()]; return `${a.getUTCDate()}${x === y ? '' : ` ${x}`}–${b.getUTCDate()} ${y}`; };
const bugunNo = m => Math.max(0, Math.min(6, 6 - Math.floor((m.bitis - simdi()) / 864e5)));
const sayilan = u => u.filter(k => k.sayilir !== false);
const uclar = u => { const s = sayilan(u), p = s.map(k => k.puan), en = Math.max(0, ...p), dip = s.length ? Math.min(...p) : 0; return { s, en, dip, belli: s.length > 1 && en > dip }; };
const kimler = m => (m.acik?.kimler ?? []).filter(i => i !== P.ben.id).map(i => m.uyeler.find(u => u.id === i)?.ad).filter(Boolean);

// Haftadaki yerim: 0 daha oynanmadı
export function haftaSira(m) { const { s, en } = uclar(m.uyeler), b = s.find(u => u.id === P.ben.id); return b && en ? 1 + s.filter(u => u.puan > b.puan).length : 0; }
export const haftaYazi = m => { const n = haftaSira(m); return !n ? '' : n > 1 ? `Haftada ${n}. sıradasın.` : sayilan(m.uyeler).filter(u => u.puan === uclar(m.uyeler).en).length > 1 ? 'Haftada başa başsınız.' : 'Haftada öndesin.'; };
function dipYazi(u, bitti) {
  const { s, en, dip, belli } = uclar(u); if (!belli) return bitti ? 'berabere, herkes kendi çayını öder' : en ? 'başa baş gidiyor' : 'pazar gecesi sonuncu herkese duble çay ısmarlar';
  const son = s.filter(k => k.puan === dip); return `${bitti ? 'çaylar' : 'çaylar şimdilik'} ${son.length === 1 && son[0].id === P?.ben.id ? 'senden' : son.length > 2 ? `${son.length} kişiden` : cikma(say(son.map(k => k.ad)))}`;
}

/* ---------- levha ve haftanın kâğıdı ---------- */
const levha = (ic, dugme) => `<${dugme ? 'button id="levha"' : 'div'} class="levha"><img src="gorsel/levha.webp" alt="" draggable="false"><span class="oyma"><small>Rezerve</small>${ic}</span></${dugme ? 'button' : 'div'}>`;
function adSigdir(kok = ekran, en = innerHeight > 750 ? 25 : 18) {   // oyma yazı levhaya sığsın; yazı tipi sonradan gelirse yeniden ölçülür
  const y = () => $$('.levha b', kok).forEach(b => { let p = en; b.style.fontSize = `${p}px`; while (p > 12 && b.scrollWidth > b.clientWidth) b.style.fontSize = `${--p}px`; });
  y(); if (!document.fonts.check('700 25px Levha', 'Aş')) document.fonts.load('700 25px Levha', 'Aş').then(y).catch(() => {});
}
const bosKisi = ad => ({ ad, gunler: Array(7).fill(0), puan: 0, sayilir: false }), dolu = u => (u.length > 2 ? u : [...u, ...Array(3 - u.length).fill(bosKisi(''))]);   // kâğıtta en az üç sütun olsun
// u: { id, ad, gunler: [7], puan, sayilir }
export function haftaKagit(u, { hafta, bugun = 7, sol = '', sag = '', baslik = 'Bu hafta', dip }) {
  const { s, en } = uclar(u); u = dolu(u);
  return `<section class="yb haftalik${u.length > 4 ? ' kalabalik' : ''}${u.length > 6 ? ' tikis' : ''}" aria-label="${baslik}"><header><h2>${baslik}</h2><p>${hafta ? aralik(hafta) : ''}</p></header><div class="bilgi"><p>${sol}</p><p>${sag}</p></div>
    <div class="cizelge" style="--n:${u.length}"><div class="gunad"><div class="derece"></div><div class="kim"></div><ol>${GUN.map((g, i) => `<li${i === bugun ? ' class="bugun"' : ''}>${g}</li>`).join('')}</ol></div>
    ${u.map((k, i) => `<div class="sut${k.id && k.id === P?.ben.id ? ' ben' : ''}" data-id="${k.id ?? ''}"><div class="derece el">${en && s.includes(k) ? `${1 + s.filter(x => x.puan > k.puan).length}.` : ''}</div><div class="kim el"><span>${kacis(k.ad)}</span></div>
      <ol style="--t:7">${k.gunler.map((p, g) => `<li class="el${g === bugun ? ' bugun' : ''}" style="--e:${((g * 37 + i * 53) % 9) - 4}deg;--x:${((g * 29 + i * 17) % 7) - 3}px"><span>${p || (g < bugun && s.includes(k) && en ? '–' : '')}</span></li>`).join('')}</ol><div class="toplam el"><span>${en && s.includes(k) ? k.puan : ''}</span></div></div>`).join('')}</div><p class="dipyazi el">${kacis(dip)}</p></section>`;
}
function kagitBitir(kok, u, canli) {
  const kalaba = u.length > 4, { en, belli } = uclar(u);
  $$('.haftalik .sut .kim span', kok).forEach(x => { let p = kalaba ? 19 : 22; x.style.fontSize = `${p}px`; while (p > 11 && (kalaba ? x.scrollHeight > x.parentNode.clientHeight - 6 : x.offsetWidth > x.parentNode.clientWidth - 8)) x.style.fontSize = `${--p}px`; });
  $$('.haftalik .toplam', kok).forEach((t, i) => { if (t.closest('.sut')) ciz(t, 'duz', { sinif: 'ustcizgi', canli: false, tohum: i + 3 }); });
  if (belli) sayilan(u).filter(k => k.puan === en).forEach((k, i) => { const h = $(`.sut[data-id="${k.id}"] .toplam span`, kok); if (h) ciz(h, 'halka', { sinif: 'kirmizi', pay: u.length > 5 ? 5 : 9, tohum: 5 + i, sure: 560, gecikme: canli ? 500 : 0, canli }); });
}
const kalan = m => { const n = 6 - bugunNo(m); return n ? `<b>${n} gün kaldı</b>` : '<b class="songece">Son gece</b>'; };
const buKagit = (m, sag = '') => haftaKagit(m.uyeler, { hafta: m.hafta, bugun: bugunNo(m), sol: kalan(m), sag, dip: dipYazi(m.uyeler) });

/* ---------- sayfa ---------- */
const kabuk = (ust, kagit, altta) => { ekran.innerHTML = `${tepe()}<section class="masam">${ust}</section>${kagit}<div class="altus">${altta}</div>${menu('ana')}`; menuBagla(); tepeBagla(); adSigdir(); };
const imza = () => JSON.stringify([hepsi().map(m => [m.id, m.ad, m.uyeler.map(u => [u.id, u.ad, u.gunler, u.sayilir]), m.acik?.kimler, m.gecen?.hafta, m.hafta, bugunNo(m)]), secili, gecende, kuruyor]);
export function sabitEkran() {
  imzam = imza(); if (davetli) return davetEkran();
  if (!P && kayit.profil) { ekran.innerHTML = `${tepe()}<section class="masam">${levha('')}</section>${menu('ana')}`; menuBagla(); tepeBagla(); return; }   // hesap daha gelmedi, gelince sabitTaze çizer
  const m = masam(); if (!m || kuruyor) return kurEkran(); secili = m.id;
  if (!m.gordum) { gecende = true; m.gordum = true; cagirP('sabit_goruldu', { p_id: m.id }).catch(() => {}); m.yeni = true; }
  if (gecende && !m.gecen) gecende = false; imzam = imza();
  const l = hepsi(), ok = (y, a) => (l.length > 1 ? `<button class="yanok" data-ok="${y}" aria-label="${a}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${y < 0 ? 'M15 4L7 12L15 20' : 'M9 4L17 12L9 20'}" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` : ''), ust = `${ok(-1, 'Önceki masa')}${levha(`<b>${kacis(m.ad)}</b>`, true)}${ok(1, 'Sonraki masa')}`;
  if (gecende) {
    const g = m.gecen, bir = g.uyeler.filter(u => g.birinci.includes(u.id)), ben = bir.some(u => u.id === P.ben.id);
    const kazanan = !bir.length ? 'Berabere bitti' : ben && bir.length < 2 ? 'Haftayı sen aldın' : `Haftayı ${kacis(say(bir.map(u => u.ad)))} aldı`;
    kabuk(ust, haftaKagit(g.uyeler, { hafta: g.hafta, baslik: 'Geçen hafta', sol: `<b>${kazanan}</b>`, dip: dipYazi(g.uyeler, true) }), '<div class="ikili"><button class="ikinci" id="buhafta">Bu hafta</button><button class="ana" id="gonder">Paylaş</button></div>');
    kagitBitir(ekran, g.uyeler, m.yeni); if (m.yeni) { m.yeni = false; ben ? ses.bitis() : ses.cin(2); if (ben) titre([20, 60, 20, 60, 40]); }
    $('#buhafta').onclick = () => { ses.dokun(); gecende = false; sabitEkran(); }; const s = $('#gonder'), ad = `hafta-${m.id}-${g.hafta}`, uret = () => haftaResmi(m, g); s.onclick = () => mesgul(s, () => gonderResim(ad, uret)); setTimeout(() => { if (s.isConnected) resimHazirla(ad, uret); }, 700);
  } else {
    const tek = m.uyeler.length < 2, k = kimler(m);
    kabuk(ust, buKagit(m, m.gecen ? '<button class="alti" id="gecenh">Geçen hafta</button>' : ''), tek ? '<button class="ana" id="ekle">Arkadaşlarını çağır</button>' : `<div class="oturyer"><button class="ana" id="otur">Masaya otur${k.length ? `<small>${kacis(say(k))} bekliyor</small>` : ''}</button><button class="ikinci" id="ekle" aria-label="Masaya arkadaş ekle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.500 3.500A4.200 4.200 0 1 1 9.500 11.900A4.200 4.200 0 0 1 9.500 3.500ZM1.500 21C1.500 16.400 4.800 13.600 9.500 13.600C11.300 13.600 12.900 14 14.200 14.800A6.200 6.200 0 0 0 13 21ZM17.700 13.500H20.300V16.700H23.500V19.300H20.300V22.500H17.700V19.300H14.500V16.700H17.700Z"/></svg></button></div>`);
    kagitBitir(ekran, m.uyeler, false); $('#ekle').onclick = () => cagirPen(m);
    const g = $('#gecenh'); if (g) g.onclick = () => { ses.dokun(true); gecende = true; sabitEkran(); };
    const o = $('#otur'); if (o) o.onclick = () => mesgul(o, async () => { ses.uyan(); ses.dokun(true); await hesapSor(); kanca.gir(await cagirP('sabit_otur', { p_id: m.id })); });
  }
  $('#levha').onclick = () => { ses.tas(.7); ayarPen(m); };
  $$('[data-ok]').forEach(b => b.onclick = () => { ses.dokun(true); secili = l[(l.indexOf(m) + +b.dataset.ok + l.length) % l.length].id; gecende = false; sabitEkran(); });
}
let bekler = null;
export function sabitTaze() {
  menuTaze('ana'); const i = $('.levha input'); if (!$('.masam') || davetli || (i && (kuruyor || i.value || !masam())) || imza() === imzam) return;
  const d = document.querySelector('dialog[open]'); if (d) { if (bekler !== d) { bekler = d; d.addEventListener('close', () => { bekler = null; setTimeout(sabitTaze, 60); }); } return; }
  sabitEkran();
}
export const sabitAc = id => { secili = id ?? null; gecende = kuruyor = false; davetli = null; };

/* ---------- kurma ---------- */
const bosUye = () => [P?.ben.ad ?? 'Sen', '', '', ''].map(bosKisi), KURAL = 'pazar gecesi sonuncu herkese duble çay ısmarlar, gelmeyen de sonuncu sayılır';
function kurEkran() {
  kabuk(levha('<input id="masaad" maxlength="18" placeholder="Masanın adı" aria-label="Masanın adı" autocomplete="off" autocapitalize="words" enterkeyhint="done" spellcheck="false">'), haftaKagit(bosUye(), { sol: '<b>Puanlar hafta boyu birikir</b>', baslik: 'Sabit masa', dip: KURAL }),
    kuruyor ? '<div class="ikili"><button class="ikinci" id="vazgec">Vazgeç</button><button class="ana" id="kur">Masayı kur</button></div>' : '<button class="ana" id="kur">Masayı kur</button>');
  kagitBitir(ekran, bosUye(), false); const i = $('#masaad'), k = $('#kur'), v = $('#vazgec'); if (v) v.onclick = () => { kuruyor = false; ses.dokun(); sabitEkran(); };
  i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); i.blur(); k.click(); } };
  k.onclick = () => mesgul(k, async () => {
    if (i.value.trim().length < 2) { i.focus(); if (!sakin()) $('.levha').animate([0, -7, 6, -4, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 300 }); return; }
    const ad = i.value; ses.uyan(); await hesapSor(); const j = await cagirP('sabit_kur', { p_ad: ad }); secili = j.sabitler.at(-1).id; kuruyor = false; gecende = false; ses.tas(1); titre(16); sabitEkran();
    if (!sakin()) $('.levha').animate([{ transform: 'translateY(-26px)', opacity: 0, easing: 'ease-in' }, { offset: .6, transform: 'none', opacity: 1 }, { offset: .8, transform: 'translateY(-4px)' }, { transform: 'none' }], { duration: 380 });
    cagirPen(masam());
  });
}

/* ---------- davet linki ---------- */
export function sabitDavet(kod) { davetli = { kod }; }
async function davetEkran() {
  const d = davetli;
  if (!d.masa) {
    ekran.innerHTML = `${tepe()}<section class="masam">${levha('')}</section>${menu('ana')}`; menuBagla(); tepeBagla();
    try { d.masa = await cagir('sabit_bak', { p_kod: d.kod }); } catch (h) { bildir(h.message); }
    if (davetli !== d || !$('.masam')) return; if (!d.masa) { davetli = null; bildir('SABIT_YOK'); return kanca.sekme('ana'); }
  }
  const uye = hepsi().find(m => m.kod === d.kod.toUpperCase()); if (uye) { sabitAc(uye.id); return sabitEkran(); }
  const u = d.masa.uyeler.map(bosKisi);
  kabuk(levha(`<b>${kacis(d.masa.ad)}</b>`), haftaKagit(u, { baslik: 'Sabit masa', sol: '<b>Seni masaya çağırıyorlar</b>', dip: KURAL }), '<button class="ana" id="katil">Masaya katıl</button>'); kagitBitir(ekran, u, false);
  const k = $('#katil'); k.onclick = () => mesgul(k, async () => { ses.uyan(); ses.dokun(true); await hesapSor(); await sabitKatil(d.kod); });
  $$('.menu button').forEach(b => { const f = b.onclick; b.onclick = e => { davetli = null; f(e); }; });
}
export async function sabitKatil(kod) {
  const j = await cagirP('sabit_katil', { p_kod: kod }); sabitAc(j.sabitler.find(m => m.kod === kod.toUpperCase())?.id); ses.tas(1); titre(16); kanca.sekme('sabit');
}

/* ---------- pencereler ---------- */
const masaLink = m => `${location.origin}${location.pathname}?sabit=${m.kod}`;
function cagirPen(m) {
  if (m.uyeler.length > 7) return bildir('SABIT_DOLU'); const l = P.arkadaslar.filter(a => !m.uyeler.some(u => u.id === a.id));
  const d = pencere(`<h2>Masaya çağır</h2><button class="ana" id="link">Linki gönder</button>${l.length ? `<ul class="liste">${l.map(k => `<li>${yuz(k)}<span class="isim">${kacis(k.ad)}</span><button class="minik" data-c="${k.id}">Çağır</button></li>`).join('')}</ul>` : ''}`);
  yuzleriDoldur(d); $('#link', d).onclick = () => paylas(`${m.ad} masasına gel, haftanın sonuncusu çayları ısmarlıyor.`, masaLink(m));
  $$('[data-c]', d).forEach(b => b.onclick = async () => { b.disabled = true; try { await cagirP('sabit_cagir', { p_id: m.id, p_kim: b.dataset.c }); ses.cin(1); b.textContent = 'Çağrıldı'; } catch (h) { b.disabled = false; bildir(h.message); } });
}
function ayarPen(m) {
  const kuran = m.kurucu === P.ben.id;
  const d = pencere(`<h2>${kacis(m.ad)}</h2><ul class="liste">${m.uyeler.map(u => `<li>${yuz(u)}<span class="isim">${kacis(u.ad)}${u.birinci ? `<small>${u.birinci} hafta birinci</small>` : u.id === m.kurucu ? '<small>Masayı kurdu</small>' : ''}</span>${kuran && u.id !== P.ben.id ? `<button class="minik" data-cikar="${u.id}">Çıkar</button>` : ''}</li>`).join('')}</ul>
    ${kuran ? '<button class="ikinci" id="adi">Adını değiştir</button>' : ''}${hepsi().length < 3 ? '<button class="ikinci" id="yeni">Başka masa kur</button>' : ''}<button class="ikinci tehlike" id="ayril">Masadan ayrıl</button>`, 'masapen');
  yuzleriDoldur(d); const iki = (b, soru, is) => { let emin; b.onclick = () => { if (!emin) { emin = true; b.textContent = soru; return ses.dokun(); } mesgul(b, async () => { await is(); d.close(); sabitEkran(); }); }; };
  $$('[data-cikar]', d).forEach(b => iki(b, 'Emin misin?', () => cagirP('sabit_ayril', { p_id: m.id, p_kim: b.dataset.cikar })));
  iki($('#ayril', d), 'Ayrılmak için tekrar dokun', async () => { await cagirP('sabit_ayril', { p_id: m.id }); secili = null; gecende = false; });
  const y = $('#yeni', d), a = $('#adi', d); if (y) y.onclick = () => { d.close(); kuruyor = true; sabitEkran(); };
  if (a) a.onclick = () => {
    d.close(); const q = pencere(`<h2>Masanın adı</h2><label class="satir"><span>Adı</span><input id="mad" maxlength="18" value="${kacis(m.ad)}" autocomplete="off" autocapitalize="words" enterkeyhint="done" spellcheck="false"></label><button class="ana">Kaydet</button>`), i = $('#mad', q), k = $('.ana', q);
    i.focus(); i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); k.click(); } }; k.onclick = () => mesgul(k, async () => { await cagirP('sabit_ad', { p_id: m.id, p_ad: i.value }); q.close(); sabitEkran(); });
  };
}
// Oyun bitince odadan haftanın kâğıdına bakış
export function haftaPen(id) { const m = hepsi().find(x => x.id === id); if (!m) return; const d = pencere(`${levha(`<b>${kacis(m.ad)}</b>`)}${buKagit(m)}`, 'deri haftapen'); adSigdir(d, innerHeight > 750 ? 21 : 17); kagitBitir(d, m.uyeler, true); }

/* ---------- ana sayfadaki kâğıtta duran küçük levha ---------- */
export function sabitDugme() {
  const m = P ? masam() : null, haber = m && (!m.gordum || (m.acik && kimler(m).length)), n = m ? haftaSira(m) : 0;
  const yazi = !m ? ['Sabit masa', 'Masanı kur'] : [m.ad, kimler(m).length ? 'Seni bekliyor' : !m.gordum ? 'Hafta bitti' : m.uyeler.length < 2 ? 'Arkadaş çağır' : n > 1 ? `${n}. sıradasın` : n ? 'Öndesin' : 'Yeni hafta'];
  return `<button class="gundugme masadugme${haber ? ' bekler' : ''}"><img src="gorsel/levha.webp" alt="" draggable="false"><span>${kacis(yazi[0])}<b>${yazi[1]}</b></span></button>`;
}

const haftaNo = h => { const p = gun(h, 3), b = Date.UTC(p.getUTCFullYear(), 0, 1); return 1 + Math.floor((p - b) / 6048e5); };
const haftaResmi = (m, g) => { const { s, dip, belli } = uclar(g.uyeler), son = s.filter(u => u.puan === dip); return yazbozResmi({ el: haftaNo(g.hafta), kod: m.ad, tarih: aralik(g.hafta), gunler: GUN, oyuncular: g.uyeler.map(u => ({ ad: u.ad, puanlar: u.gunler, t: u.puan })), alt: belli ? ['Haftanın çayları', son.length > 2 ? `${son.length} kişiden` : cikma(say(son.map(u => u.ad)))] : ['Berabere bitti', 'Herkes kendi çayını öder'] }); };

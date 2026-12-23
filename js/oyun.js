import { cagir, dinle, birak, simdi } from './ag.js?v=41';
import * as ses from './ses.js?v=41';
import { ciz } from './kalem.js?v=41';
import { kodIstaka, istakaya, TIK, CARPI, lafSimge, sesSimge } from './resim.js?v=41';
import { LAFLAR, lafSec } from './laf.js?v=41';
import { KONU, ekran, $, $$, tirnak, kacis, titre, kayit, sakla, bildir, mesgul, pencere, disari, kanca, sakin } from './ortak.js?v=41';
import { P, yuz, yuzleriDoldur, yenile, siraEkran, dostEkran, haberEkran, profilEkran, menuTaze, arkadasCagir, oyuncuEkle, odayaGir, paylas, enerjiAc } from './kisi.js?v=41';
import { anaEkran, davet, dostIste } from './acilis.js?v=41';
import { rozetGoster, konuIz } from './rozet.js?v=41';
import { editorEkran, editorLink } from './editor.js?v=41';
import { atTus, atBagla, atTaze, atGeldi, atIpucu, atisSil, atYukle, botAt } from './at.js?v=41';
import { gunEkran, gunTaze, gunBitti, itmeSatir } from './gunluk.js?v=41';
import { ocakEkran, ocakTaze, dukkanYukle } from './ocak.js?v=41';
import { itmeTazele } from './itme.js?v=41';
import { ozel, ozelAlan, ozelBagla, ozelTaze, soruIz, soruAd } from './ozel.js?v=41';
import { PUANLAR, turu, turIz, secimIc, secimBagla, secimPen, hatirla } from './secim.js?v=41';
import { silinen, yeniSilinen, seritler, ikiKat, bozTus, bozBagla, bozTaze, karalaYeni } from './boz.js?v=41';
import { gonderResim, yazbozResmi, resimHazirla, cikma } from './paylasim.js?v=41';
import { sabitEkran, sabitTaze, sabitAc, sabitDavet, sabitKatil, haftaPen, haftaYazi } from './sabit.js?v=41';
import { veresiyeEkran, defterPencere, hesabi, borc } from './veresiye.js?v=41';

const BASLIK = 3400, defterSure = () => (D.bozulan ? (yeniSilinen().length ? 6700 : 5100) : 4300);   // yazbozun ekranda kalması; BASLIK: sunucunun soru öncesi beklemesi (ms)

/* ---------- durum ---------- */
let D = null, evre = '', saatler = [], yoklama, gorulmeAni = null, gonderilen = null;
const ben = () => D.oyuncular.find(o => o.id === D.ben);
const gunluk = () => D?.tur === 'gunluk';
const sahipMi = () => D.sahibi === D.ben;
const kisi = id => D.oyuncular.find(o => o.id === id);
const puan = (id, n) => D.defter[n]?.[id] ?? 0;
let bozOnce = false;   // kırmızı kalem gelene kadar silinecek puan daha duruyormuş gibi sayılır
const toplam = (id, son = D.soru_no) => { let t = 0; for (let n = 1; n <= son; n++) t += puan(id, n); return bozOnce ? yeniSilinen(id).reduce((a, b) => a + b.eski, t) : t; };

/* ---------- sunucuyla konuşma ---------- */
const kimlik = () => ({ p_kod: kayit.masa.kod, p_anahtar: kayit.masa.anahtar });

function al(d) {
  if (!d || d.kod !== kayit.masa?.kod || (D && D.kod === d.kod && d.surum < D.surum)) return;   // çıkılan masadan geç gelen cevap oyunu geri açmasın
  const eski = D; D = d; if (gunluk() && d.durum === 'bitti') return gunKapat();
  if (eski && d.durum === 'lobi' && d.oyuncular.length > eski.oyuncular.length) ses.cin(d.oyuncular.length);
  if (gonderilen && (gonderilen.no !== d.soru_no || gonderilen.el !== d.el)) gonderilen = null;
  if (eski && eski.el === d.el && (d.durum === 'soru' || d.durum === 'cevap')) { const g = eski.oyuncular.filter(o => !d.oyuncular.some(x => x.id === o.id)); if (g.length) bildir(`${say(g.map(o => o.ad))} oyundan çıktı.`, 2400, true); }
  goster(); planla(); lafGeldi(d.laf); d.atislar?.forEach(atGeldi); d.rozet?.forEach(r => { if (!verilen.has(r.kod)) { verilen.add(r.kod); setTimeout(() => rozetGoster(r.kod, () => ses.cin(3)), d.durum === 'cevap' ? 900 : 300); } });
}
const verilen = new Set();
async function sor() {
  if (!kayit.masa) return;
  try { al(await cagir('masa_durum', kimlik())); koptu(false); }
  catch (h) { if (h.message === 'MASA_YOK') { cik(); bildir('Oda kapanmış.'); } else koptu(true); }
}
let kopukSay = 0;
function koptu(k) {
  kopukSay = k ? kopukSay + 1 : 0;
  document.body.classList.toggle('kopuk', kopukSay > 1);
}
function planla() {
  saatler.forEach(clearTimeout); saatler = []; clearInterval(yoklama);
  if (!D) return;
  const s = (an, f) => { const k = an - simdi(); if (k > 0) saatler.push(setTimeout(f, k + 8)); };
  if (D.durum === 'soru') { s(D.basla, goster); s(D.bitis + 960 + Math.random() * 250, sor); if (D.bot_an) s(D.bot_an + 60, sor); }
  if (D.durum === 'lobi' && D.kalkis) s(D.kalkis + 80 + Math.random() * 200, sor);
  if (D.durum === 'cevap') { if (!gunluk()) s(D.gecis - defterSure(), goster); s(D.gecis + 60 + Math.random() * 250, sor); }
  if (!document.hidden) yoklama = setInterval(sor, D.durum === 'lobi' || D.durum === 'bitti' ? 4000 : 3000);
}
document.addEventListener('visibilitychange', () => { if (D) { if (!document.hidden) sor(); planla(); uyanikKal(); } });
addEventListener('online', sor);

let kilit;
async function uyanikKal() {
  try { if (D && !document.hidden && (!kilit || kilit.released)) kilit = await navigator.wakeLock?.request('screen'); } catch {}
}

async function gir(sonuc) {
  kayit.masa = { kod: sonuc.kod, anahtar: sonuc.anahtar }; sakla();
  history.replaceState(null, '', location.pathname); davet.oda = '';
  dinle(sonuc.kod, s => { if (!D || s > D.surum) sor(); }, lafGeldi, atGeldi);
  ses.lafHazirla(LAFLAR.length); atYukle(); dukkanYukle().catch(() => {}); ['cay-yan2', 'kalem', 'kalem-kirmizi', 'kalem-yatik', 'tabak', 'tas2-soru', 'raf-ust', 'raf-alt', 'dudak-ust', 'dudak-alt', 'tas2-fildisi', 'tas2-yesil', 'tas2-kirmizi'].forEach(a => { new Image().src = `gorsel/${a}.webp`; });
  al(sonuc.durum); uyanikKal();
}
function cik() {
  birak(); saatler.forEach(clearTimeout); clearInterval(yoklama);
  delete kayit.masa; sakla(); D = null; evre = ''; kilit?.release?.().catch(() => {}); kilit = null; koptu(false); atisSil(); ekran.onclick = null; sekme = 'ana'; goster(); yenile();
}
async function kalk() {
  const k = kimlik(), g = gunluk(), s = D.sabit; cik(); if (g) kanca.sekme('gun'); else if (s) { sabitAc(s.id); kanca.sekme('sabit'); }
  try { await cagir('masadan_kalk', k); } catch {}
  if (g) gunTaze();
}
// Günün son sorusu bitti: masa kapanır, takvime sonuç yazılır
function gunKapat() { const k = kimlik(); cik(); gunBitti(); kanca.sekme('gun'); cagir('masadan_kalk', k).catch(() => {}); }
/* ---------- ekran seçimi ---------- */
function hangiEvre() {
  if (!D) return `s_${sekme}`;
  if (D.durum === 'lobi') return 'lobi';
  if (D.durum === 'bitti') return `bitti-${D.el}`;
  if (D.durum === 'soru') return simdi() < D.basla ? `hazir-${D.el}-${D.soru_no}` : `soru-${D.el}-${D.soru_no}`;
  return gunluk() || simdi() < D.gecis - defterSure() ? `soru-${D.el}-${D.soru_no}` : `defter-${D.el}-${D.soru_no}`;
}
let sekme = 'ana';
kanca.odada = () => D; kanca.simdi = simdi; kanca.gir = gir; kanca.sor = () => D && sor();
kanca.sekme = s => { sekme = s; evre = ''; goster(); yenile(); };
// Profil tazelenince açık sekmeyi güncelle (yazı yazılıyorsa ya da pencere açıksa dokunma)
kanca.taze = () => {
  if (D || kanca.beklet) return; if (sekme === 'ana') return anaEkran(true); if (sekme === 'gun') { menuTaze('ana'); return gunTaze(); } if (sekme === 'ocak') { menuTaze('profil'); return ocakTaze(); } if (sekme === 'sabit') return sabitTaze();
  if (document.querySelector('dialog[open]') || document.activeElement?.matches('input') || $('#gdugme') || sekme === 'sira' || sekme === 'editor') return menuTaze({ editor: 'profil', veresiye: 'dost' }[sekme] ?? sekme);
  const y = $('.ic')?.scrollTop ?? 0; ({ dost: dostEkran, haber: haberEkran, profil: profilEkran, veresiye: veresiyeEkran })[sekme]?.(); const i = $('.ic'); if (i) i.scrollTop = y;
};
function goster() {
  const e = hangiEvre(), ad = e.split('-')[0];
  if (e !== evre) {
    evre = e; ekran.className = ad; window.scrollTo(0, 0);
    ({ s_ana: anaEkran, s_sira: siraEkran, s_dost: dostEkran, s_haber: haberEkran, s_profil: profilEkran, s_editor: editorEkran, s_veresiye: veresiyeEkran, s_gun: gunEkran, s_ocak: ocakEkran, s_sabit: sabitEkran, lobi, hazir, soru, defter, bitti })[ad]();
    const p = $('.cikispen', document); if (p && (!D || ad === 'bitti' || p.dataset.oda !== String(ad === 'lobi'))) p.close();   // oyun başladı ya da bitti, soru boşa düştü
    if (ad === 'soru') balonYer(); else balonSil();   // laf atıldığı ekranda kalır, yazboza taşınmaz
    if (ad !== 'soru' && ad !== 'defter' && ad !== 'bitti') atisSil();
  }
  ({ lobi: lobiTaze, hazir: siraTaze, soru: soruTaze, defter: bozTaze, bitti: bittiTaze })[ad]?.();
}
// Köşelerde yalnız simge durur: solda çıkış, sağda ana sayfadaki ses düğmesi
const ustBar = () => `<header class="ust"><button class="yuvarlak" id="kalk" aria-label="Odadan çık">${CIKIS}</button><button class="yuvarlak" id="ses" aria-label="Ses"></button></header>`;
function ustBarBagla() {
  $('#kalk').onclick = cikisSor;
  const s = $('#ses'), y = () => { s.innerHTML = sesSimge(ses.sesAcik()); s.setAttribute('aria-pressed', ses.sesAcik()); };
  y(); s.onclick = () => { ses.sesDegistir(); y(); };
}

/* ---------- lobi ---------- */
// Beş konu taşı ıstakada durur; dokununca ters döner, o konudan soru gelmez
const konular = kilitli => `<fieldset class="konular"${kilitli ? ' disabled' : ''}><legend>Sorular nereden gelsin?</legend><p class="konunot"></p>
  <div class="konuraf">${Object.entries(KONU).map(([k, a]) => `<label><input type="checkbox" value="${k}" checked><span class="ktg"><i class="yan"></i><i class="yan sag"></i><i class="karka"></i><span class="kyuz">${konuIz(k)}<s></s></span></span><em>${a}</em></label>`).join('')}<i class="dudak"></i></div></fieldset>`;
function konularBagla() {
  $$('.konular input').forEach(g => g.onchange = async () => {
    const s = $$('.konular input:checked').map(x => x.value);
    if (!s.length) {
      g.checked = true; if (!sakin()) g.parentNode.animate([0, -6, 6, -4, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 280 });
      return bildir('KONU_YOK');
    }
    ses.dokun(g.checked); setTimeout(() => ses.tas(.6), 300);
    try { al(await cagir('konu_sec', { ...kimlik(), p_konular: s })); } catch (h) { bildir(h.message); }
  });
}
function konuTaze() {
  const f = $('.konular'); if (!f) return;
  f.disabled = !sahipMi(); $('.konunot', f).textContent = sahipMi() ? 'Dokunduğun taş döner, o konu kapanır.' : `Konuları ${kisi(D.sahibi)?.ad ?? 'oda sahibi'} seçiyor.`;
  $$('input', f).forEach(g => { g.checked = D.konular.includes(g.value); });
}
// Odadaki fiş: ne oynanacağı, kaç soru olduğu ve puanlar. Oda sahibi dokunup değiştirir
const oyunFis = () => '<div class="oyunfis"><button class="oyunsec"></button><ul class="puanlar" aria-label="Kim kaç puan yazar"></ul></div>';
const secUygula = async s => al(await cagir('oyun_sec', { ...kimlik(), p_mod: s.mod, p_toplam: s.toplam }));
function fisTaze() {
  const b = $('.oyunsec'), o = D.oyun; if (!b || !o) return; const n = Math.min(o.toplam, o.stok?.[o.mod] ?? 99), hal = [o.mod, n, sahipMi()].join();
  $('.konular').hidden = o.mod === 'oylama'; if (b.dataset.hal === hal) return; const ilk = !b.dataset.hal; b.dataset.hal = hal;
  b.innerHTML = `${turIz(o.mod)}<b>${turu(o.mod).ad}</b><span>${n} soru</span>${sahipMi() ? '<em>Değiştir</em>' : ''}`; b.disabled = !sahipMi();
  $('.puanlar').innerHTML = PUANLAR[o.mod].map(([a, p]) => `<li>${a}<b class="el">${p}</b></li>`).join('');
  b.onclick = () => { ses.uyan(); ses.dokun(true); secimPen(D.oyun, 'Tamam', secUygula, () => D?.oyun?.stok); };
  if (!ilk && !sakin()) $('.oyunfis').animate([{ transform: 'scale(1.03)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
}
const link = () => `${location.origin}${location.pathname}?masa=${D.kod}`;
const cagirArkadas = () => paylas(`Yazboz'da oda açtım, gel. Kod: ${D.kod}`, link());
function lobi() {
  if (D.tur === 'hizli') return hizliLobi();
  ekran.innerHTML = `${ustBar()}
  <section class="masa-no"><h2>${D.sabit ? kacis(D.sabit.ad) : 'Oda kodu'}</h2>${kodIstaka(D.kod)}
    <div class="cagirlar"><button class="kagit-dugme" id="cagir">Linki gönder</button><button class="kagit-dugme" id="dostcagir">Arkadaş çağır</button></div></section>
  <section class="oturan"><p class="kackisi" role="status"><b></b><span></span></p><ul class="tabaklar"></ul></section>
  <section class="fis">${oyunFis()}${konular(true)}<div class="basla"></div></section>`;
  ustBarBagla(); konularBagla(); $('#cagir').onclick = cagirArkadas; $('#dostcagir').onclick = () => arkadasCagir(D.kod);
}
function hizliLobi() {
  const t0 = Date.now();
  ekran.innerHTML = `${ustBar()}<section class="arama"><h1></h1><p></p></section><section class="oturan"><ul class="tabaklar"></ul></section><section class="botlar" hidden><p>Şu an bekleyen başka oyuncu yok. İstersen bilgisayara karşı oyna, bu oyun sıralamaya yazılmaz.</p><button class="ana" id="bot">Bilgisayarla oyna</button></section>`;
  ustBarBagla(); $('#kalk').setAttribute('aria-label', 'Vazgeç'); $('#kalk').onclick = kalk;
  $('#bot').onclick = e => { ses.uyan(); mesgul(e.currentTarget, async () => al(await cagir('bilgisayarla', kimlik()))); };
  clearInterval(sayac);
  const y = () => {
    const h = $('.arama h1'); if (!h || !D || D.durum !== 'lobi') return clearInterval(sayac);
    const k = D.kalkis ? Math.max(0, Math.ceil((D.kalkis - simdi()) / 1000)) : null;
    h.textContent = k == null ? 'Rakip aranıyor' : `${D.oyuncular.length - 1} rakip bulundu`;
    $('.arama p').textContent = k == null ? 'Biri oturunca oyun kendiliğinden başlar.' : `Oyun ${k} saniye sonra başlıyor.`;
    $('.botlar').hidden = k != null || D.oyuncular.length > 1 || Date.now() - t0 < 8000;
  };
  y(); sayac = setInterval(y, 250);
}
function lobiTaze() {
  const u = $('.tabaklar'), var_ = new Map($$('li[data-id]', u).map(l => [l.dataset.id, l]));
  const kisiler = D.oyuncular;
  kisiler.forEach((o, i) => {
    let l = var_.get(o.id); const im = `${o.foto}${o.gor}`;
    if (!l) { l = document.createElement('li'); l.dataset.id = o.id; l.className = 'yeni'; }
    if (l.dataset.f !== im) { l.dataset.f = im; l.innerHTML = `${yuz({ id: o.profil, foto: o.foto, bot: o.bot, gor: o.gor, aci: (o.sira * 67) % 360 })}<span></span>`; }
    var_.delete(o.id);
    l.classList.toggle('uzakta', !o.burada); $(':scope > span:last-child', l).textContent = o.ad; l.classList.toggle('uzunad', o.ad.length > 7);
    const sil = $('.botsil', l), silinir = o.bot && D.tur === 'oda' && sahipMi();   // eklenen bilgisayar köşesindeki çarpıyla çıkar
    if (sil && !silinir) sil.remove();
    else if (silinir && !sil) { l.insertAdjacentHTML('afterbegin', `<button class="botsil" aria-label="${kacis(o.ad)} çıksın">${CARPI}</button>`); $('.botsil', l).onclick = e => { ses.tas(.6); mesgul(e.currentTarget, async () => al(await cagir('bot_cikar', { ...kimlik(), p_kim: o.id }))); }; }
    l.dataset.not = o.bot ? (D.tur === 'oda' ? '' : 'bilgisayar') : o.bitkin ? 'enerjisi yok' : '';
    if (u.children[i] !== l) u.insertBefore(l, u.children[i] || null);
  });
  var_.forEach(l => l.remove()); yuzleriDoldur(u);
  const n = kisiler.length; u.dataset.n = n; ekran.classList.toggle('kalaba', n > 4); u.style.setProperty('--sutun', n < 5 ? n : n < 7 ? 3 : 4);
  if (D.tur === 'hizli') return;
  const k = $('.kackisi'); const bot = kisiler.filter(o => o.bot).length;
  $('b', k).textContent = bot ? `${n - bot} kişi, ${bot} bilgisayar` : n > 7 ? 'Masa doldu, 8 kişisiniz' : `Masada ${n} kişi var`;
  $('span', k).textContent = bot && n - bot < 2 ? 'Sıralamaya yazılmaz' : n > 7 ? '' : n < 2 ? '8 kişiye kadar oynayabilirsiniz' : `8 kişiye kadar oynanır, ${8 - n} kişilik yer daha var`;
  const gel = D.sabit && P?.sabitler.find(m => m.id === D.sabit.id)?.uyeler.filter(u => !kisiler.some(o => o.profil === u.id)).map(u => u.ad);   // sabit masanın daha oturmayanları
  if (gel?.length && n < 8) $('span', k).textContent = gel.length > 3 ? `${gel.length} kişi bekleniyor` : `${say(gel)} bekleniyor`;
  fisTaze(); konuTaze(); baslaTaze('Oyunu başlat', 'başlatınca ilk soru gelir');
}
function baslaTaze(sahipYazi, digerYazi) {
  const b = $('.basla'), s = kisi(D.sahibi), biten = D.oyuncular.filter(o => o.bitkin), benBitkin = ben()?.bitkin;
  const azKisi = D.oyun?.mod === 'oylama' && D.oyuncular.length < 3, hal = [azKisi, benBitkin, sahipMi(), D.oyuncular.length > 1, D.oyuncular.length > 7, s?.ad, s?.burada, biten.map(o => o.id)].join();
  if (b.dataset.hal === hal) return; b.dataset.hal = hal;
  if (benBitkin) {
    b.innerHTML = '<button class="ana">Enerjin bitti, kazan</button>'; $('button', b).onclick = () => enerjiAc(true);
  } else if (sahipMi()) {
    b.innerHTML = biten.length ? `<p>${kacis(say(biten.map(o => o.ad)))} enerji kazanınca başlayabilirsiniz.</p>` : azKisi ? '<p>Oylama için en az 3 kişi lazım.</p>' : `<button class="ana">${D.oyuncular.length > 1 ? sahipYazi : 'Tek başına dene'}</button>`;
    if (D.durum === 'lobi' && D.tur === 'oda' && D.oyuncular.length < 8) {
      b.insertAdjacentHTML('beforeend', '<button class="ikinci botekle">Bilgisayar ekle</button>');
      $('.botekle', b).onclick = e => { ses.uyan(); mesgul(e.currentTarget, async () => al(await cagir('bot_ekle', kimlik()))); };
    }
    const g = $('.ana', b); if (g) g.onclick = () => { ses.uyan(); mesgul(g, async () => { try { al(await cagir('oyunu_baslat', kimlik())); } catch (h) { if (h.message === 'ENERJI_EKSIK') { sor(); throw new Error('Odada enerjisi biten biri var.'); } throw h; } }); };
  } else if (s && !s.burada) {
    b.innerHTML = `<p>${kacis(s.ad)} odadan uzaklaştı.</p><button class="ikinci">Odayı devral</button>`;
    $('button', b).onclick = e => mesgul(e.currentTarget, async () => al(await cagir('masayi_devral', kimlik())));
  } else b.innerHTML = `<p>${kacis(s?.ad ?? 'Oda sahibi')} ${digerYazi}.</p>`;
}

/* ---------- soru ---------- */
let sayac;
function sigdir(x, p, tasti) { x.style.fontSize = `${p}px`; while (p > 11 && tasti()) x.style.fontSize = `${--p}px`; }
const kafa = () => `<header class="kafa">
  <div class="kacinci"><h2>${D.soru_no}. soru</h2><p>${soruAd(D.soru)}${ikiKat() ? ', iki kat' : ''}</p></div>
  <b class="saat" id="sn" role="timer" aria-label="Kalan süre">15</b>
  <div class="cay" aria-hidden="true"><i></i><i></i></div>
</header>`;
const CIKIS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3H14V6H11.500V5.500H6.500V18.500H11.500V18H14V21H4ZM15.500 7L21 12L15.500 17V13.700H9.500V10.300H15.500Z"/></svg>';
const tezgah = () => gunluk() ? `<footer class="tezgah gunun"><button id="cikis">${CIKIS}<span>Çık</span></button><button id="ses" aria-label="Ses"></button></footer>` : `<footer class="tezgah"><button id="cikis">${CIKIS}<span>Çık</span></button><button id="laf">${lafSimge}<span>Laf at</span></button>${atTus()}<button id="ses" aria-label="Ses"></button></footer>`;
// Günün sorularında oyuncular yerine beş kutu durur, cevap verildikçe işaretlenir
const sirada = () => gunluk() ? `<ol class="tkutu besli">${'<li></li>'.repeat(D.toplam)}</ol>` : '<ul class="sirada"></ul>';
function besTaze() {
  $$('.besli li').forEach((l, i) => {
    const n = i + 1, belli = n < D.soru_no || (n === D.soru_no && D.durum === 'cevap'); l.classList.toggle('simdi', n === D.soru_no);
    if (!belli || l.firstChild) return; const d = puan(D.ben, n) > 0; l.classList.add(d ? 'bildi' : 'olmadi'); ciz(l, d ? 'tik' : 'carpi', { sure: 240, canli: n === D.soru_no, tohum: n + 1 });
  });
}
const alt = () => `${sirada()}${tezgah()}`;
function cikisSor() {
  const tek = D.oyuncular.filter(o => !o.bot).length < 2, oda = D.durum === 'lobi';
  const yazi = gunluk() ? 'Kalan sorular boş sayılır.' : oda ? (tek ? 'Odada başka kimse yok, çıkarsan oda kapanır.' : 'Oda açık kalır, aynı kodla geri gelebilirsin.')
    : `${tek ? 'Bu oyun yarıda kalır.' : D.tur === 'oda' ? 'Puanların silinir, herkese bir çay borçlanırsın.' : 'Puanların silinir.'}`;
  const d = pencere(`<i class="buyukcay" style="--k:8" aria-hidden="true"></i><h2>${oda ? 'Odadan' : 'Oyundan'} çıkılsın mı?</h2><p>${yazi}</p><div class="ikili"><button class="ikinci" id="hayir">${oda ? 'Kal' : 'Devam et'}</button><button class="ana" id="evet">Çık</button></div>`, 'deri xsiz cikispen');
  d.dataset.oda = oda; ses.dokun();
  $('#evet', d).onclick = () => { d.close(); if (D) kalk(); }; $('#hayir', d).onclick = () => d.close();
}

function caySeviye(k, aninda) {   // 15 dolu, 0 boş; iki katman birbirine geçer
  const [a, b] = $$('.cay i'), on = a.classList.contains('on') ? a : b, arka = on === a ? b : a, x = `${(Math.min(15, k) / 15) * 100}% 0`;
  if (aninda) { a.style.backgroundPosition = b.style.backgroundPosition = x; a.classList.add('on'); return; }
  arka.style.backgroundPosition = x; arka.classList.add('on'); on.classList.remove('on');
  arka.animate([{ opacity: 0 }, { opacity: 1 }], 450);
}
function altBagla() {
  const s = $('#ses'), y = () => { s.innerHTML = sesSimge(ses.sesAcik()); s.setAttribute('aria-pressed', ses.sesAcik()); };
  y(); s.onclick = () => { ses.sesDegistir(); y(); };
  $('#cikis').onclick = cikisSor;
  if (gunluk()) return; atBagla(); const l = $('#laf'); l.onclick = lafAt;
  const kalan = lafBitis - Date.now(); if (kalan > 0) lafBeklet(l, kalan);
}
function siraTaze() {
  if (gunluk()) return besTaze();
  const u = $('.sirada'); if (!u) return;
  const kim = D.oyuncular.map(o => o.id + o.ad + o.gor).join();
  if (u.dataset.kim !== kim) {
    u.dataset.kim = kim; u.style.setProperty('--n', D.oyuncular.length); u.classList.toggle('kalabalik', D.oyuncular.length > 5);
    u.innerHTML = D.oyuncular.map(o => `<li data-id="${o.id}">${yuz({ id: o.profil, foto: o.foto, bot: o.bot, gor: o.gor, aci: (o.sira * 67) % 360 })}<span class="isim">${kacis(o.ad)}</span><em></em></li>`).join(''); yuzleriDoldur(u);
    $$('.isim', u).forEach(x => sigdir(x, D.oyuncular.length > 5 ? 15 : 17, () => x.scrollWidth > x.parentNode.clientWidth - 6));
  }
  const acik = D.durum === 'cevap' && evre.startsWith('soru');
  D.oyuncular.forEach(o => {
    const l = $(`li[data-id="${o.id}"]`, u), yazdi = D.durum !== 'soru' || !evre.startsWith('soru') ? acik : o.yazdi || (o.id === D.ben && gonderilen);
    l.classList.toggle('ben', o.id === D.ben); l.classList.toggle('uzakta', !o.burada);
    if (yazdi && !acik && !l.classList.contains('yazdi')) { l.classList.add('yazdi'); ciz(l, 'tik', { sinif: 'yazdi-tik', sure: 240, tohum: o.sira }); if (o.id !== D.ben) ses.tik(); }
    if (acik && !l.classList.contains('acik')) {
      l.classList.add('acik'); const c = D.cevaplar.find(x => x.oyuncu === o.id), e = $('em', l);
      if (c?.puan > 0 || c?.dogru) { e.textContent = `+${c.puan}`; e.className = c === D.cevaplar[0] ? 'ilk' : 'var'; if (!ozel()) $('.isim', l).insertAdjacentHTML('afterend', `<small>${(c.ms / 1000).toFixed(1).replace('.', ',')} sn</small>`); }
      else { e.textContent = '0'; e.className = 'yok'; }
    }
  });
  bozTaze();
}
const soruKart = () => `<section class="kart"><h1 class="metin${D.soru.metin.length > 56 ? ' uzun' : ''}">${kacis(tirnak(D.soru.metin))}</h1></section>`;
const metinSigdir = () => { const m = $('.kart .metin'); sigdir(m, Math.round(parseFloat(getComputedStyle(m).fontSize)), () => m.offsetHeight > innerHeight * .155); };
// Soru gelmeden önce konu taşı ortaya atılır, döner, adı altına dizilir; sonra taş büyüyüp soru kartı olur
function hazir() {
  clearInterval(sayac);
  const ad = soruAd(D.soru), no = `${D.el}-${D.soru_no}`, gecen = Math.max(0, BASLIK - (D.basla - simdi())), durgun = matchMedia('(prefers-reduced-motion: reduce)').matches;
  ekran.innerHTML = `${kafa()}${soruKart()}${ozel() ? ozelAlan() : istakaya(Array(4).fill('<div class="sik"><div class="govde"><i class="sirt2"></i></div></div>'), 'kapali')}${sirada()}
  <div class="konuekran" role="status" aria-label="${D.soru_no}. soru, ${ad}"><p class="kacsoru">${D.soru_no === D.toplam ? 'Son soru' : `${D.soru_no}. soru`}</p>
    <div class="tasyer"><i class="kgolge"></i><div class="ktas">${Array.from({ length: 9 }, (_, i) => `<i class="kat" style="--z:${(i - 4) * 2.5}px"></i>`).join('')}<div class="yuzu">${soruIz(D.soru)}<s></s></div><div class="sirt"></div></div></div>
    <h1 class="konuad" aria-hidden="true">${ad.split(' ').map(k => `<span>${[...k].map(h => `<b>${h}</b>`).join('')}</span>`).join(' ')}</h1>${ozel() ? `<p class="altyazi">${ozel().alt}</p>` : ''}${ikiKat() ? '<b class="ikikat">İki kat</b>' : ''}<div class="bozust" style="--b:${D.bozulan ? seritler().length : 0}"><ul class="bozlar el"></ul></div></div>${tezgah()}`;
  caySeviye(15, true); altBagla(); metinSigdir(); siraTaze(); if (D.soru.tur === 'oylama') yuzleriDoldur($('.oylar'));
  const b = $('.konuad'); sigdir(b, 74, () => b.scrollWidth > b.parentNode.clientWidth - 36);
  if (durgun) return;
  const oyna = (x, kare, o) => { const a = x.animate(kare, { fill: 'both', ...o }); a.currentTime = gecen; return a; };
  const an = (t, f) => { if (t > gecen) setTimeout(() => { if (evre === `hazir-${no}`) f(); }, t - gecen); };
  const tas = $('.ktas');
  oyna(tas, [
    { transform: 'translate3d(-46vw, 74vh, 0) rotateZ(-150deg) rotateX(35deg) rotateY(180deg)', easing: 'cubic-bezier(.2,.75,.4,1)' },
    { offset: .3, transform: 'translate3d(0, 0, 0) rotateZ(-8deg) rotateX(0deg) rotateY(180deg)', easing: 'ease-out' },
    { offset: .37, transform: 'translate3d(0, 0, 14px) rotateZ(-6deg) rotateX(0deg) rotateY(180deg)', easing: 'ease-in' },
    { offset: .43, transform: 'translate3d(0, 0, 0) rotateZ(-6deg) rotateX(0deg) rotateY(180deg)', easing: 'cubic-bezier(.3,0,.3,1)' },
    { offset: .68, transform: 'translate3d(0, -26px, 150px) rotateZ(4deg) rotateX(-14deg) rotateY(290deg)', easing: 'cubic-bezier(.5,0,.8,.6)' },
    { offset: .88, transform: 'translate3d(0, 0, 0) rotateZ(-3deg) rotateX(0deg) rotateY(360deg)', easing: 'ease-out' },
    { offset: .94, transform: 'translate3d(0, 0, 9px) rotateZ(-3deg) rotateX(0deg) rotateY(360deg)', easing: 'ease-in' },
    { transform: 'translate3d(0, 0, 0) rotateZ(-3deg) rotateX(0deg) rotateY(360deg)' }], { duration: 1150 });
  oyna($('.kgolge'), [{ opacity: 0, transform: 'translate(-30vw, 50vh) scale(1.5)' }, { offset: .3, opacity: 1, transform: 'none' }, { offset: .43, opacity: 1, transform: 'none' }, { offset: .68, opacity: .45, transform: 'translate(12px, 34px) scale(1.12)' }, { offset: .88, opacity: 1, transform: 'none' }, { opacity: 1, transform: 'none' }], { duration: 1150 });
  oyna($('.yuzu'), [{ backgroundPosition: '300% 0, 0 0' }, { backgroundPosition: '-200% 0, 0 0' }], { duration: 700, delay: 1180, easing: 'ease-in-out' });
  oyna($('.kacsoru'), [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 900, easing: 'ease-out' });
  $$('.konuad b').forEach((h, i) => oyna(h, [{ opacity: 0, transform: 'translateY(-46px) rotate(-14deg) scale(1.25)' }, { offset: .62, opacity: 1, transform: 'translateY(4px) rotate(2deg) scale(1)' }, { opacity: 1, transform: 'none' }], { duration: 330, delay: 960 + i * 42, easing: 'cubic-bezier(.3,.6,.4,1)' }));
  an(345, () => ses.tas()); an(500, () => ses.vin()); an(1010, () => { ses.tas(); titre(14); });
  an(980 + ad.length * 42 + 150, () => { ciz(b, 'duz', { sinif: 'konualti', sure: 360, tohum: D.soru_no + 4 }); ses.kalem(); });
  if (ikiKat()) { oyna($('.ikikat'), [{ opacity: 0, transform: 'rotate(-22deg) scale(3.4)', easing: 'cubic-bezier(.5,0,.9,.5)' }, { offset: .6, opacity: 1, transform: 'rotate(-7deg) scale(.94)' }, { opacity: 1, transform: 'rotate(-7deg) scale(1)' }], { duration: 330, delay: 1760 }); an(1950, () => { ses.tas(1.2); titre([40, 30, 20]); sars(3); }); }
  an(BASLIK - 480, () => {   // taş soru kartına dönüşür
    const a = ekran.getBoundingClientRect(), t = $('.tasyer').getBoundingClientRect(), k = $('.hazir > .kart', document).getBoundingClientRect(), x = document.createElement('div');
    const kutu = r => ({ left: `${r.left - a.left}px`, top: `${r.top - a.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    x.className = 'donusen'; x.innerHTML = soruIz(D.soru); ekran.append(x); $('.tasyer').style.visibility = 'hidden'; ekran.classList.add('geliyor'); ses.vin();
    x.animate([{ ...kutu(t), transform: 'rotate(-3deg)' }, { ...kutu(k), transform: 'none' }], { duration: 430, easing: 'cubic-bezier(.4,0,.15,1)', fill: 'both' });
    x.firstChild.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 230, fill: 'both' });
  });
}
function sars(k) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const g = 3 + (5 - k) * 1.1;
  ekran.animate([0, 1, -1, .8, -.7, .4, 0].map((x, i) => ({ transform: `translate(${x * g}px, ${(i % 2 ? -.35 : .35) * x * g}px) rotate(${x * g * .07}deg)` })), { duration: 360 });
}
function soru() {
  clearInterval(sayac);
  const gecikti = simdi() - D.basla;
  gorulmeAni = performance.now() - (gecikti > 700 ? gecikti : 0);
  ekran.innerHTML = `${kafa()}
  ${soruKart()}
  ${ozel() ? ozelAlan() : istakaya(D.soru.siklar.map((s, i) => `<button class="sik" data-i="${i}"><span class="govde"><i class="sirt2"></i><span class="onyuz"><span class="yer"><u>${kacis(tirnak(s))}</u></span><s></s><em></em></span></span></button>`))}${alt()}`;
  $$('.siklar button').forEach(b => b.onclick = () => cevapla(+b.dataset.i));
  altBagla(); siraTaze(); if (ozel()) { metinSigdir(); ozelBagla(cevapla); } else { sikSigdir(); siklariAc(gecikti < 1500); }   // oyuncular yerleşmeden taşların boyu belli olmaz
  const e = evre; if (document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (evre === e && !ozel()) sikSigdir(); });
  const sn = $('#sn');
  let son = null;
  const say = () => {
    if (!sn.isConnected) return clearInterval(sayac);
    if (D.durum !== 'soru') return clearInterval(sayac);
    const k = Math.max(0, Math.ceil((D.bitis - simdi()) / 1000));
    if (k === son) return; caySeviye(k, son === null); son = k; sn.textContent = k;
    sn.classList.toggle('az', k <= 5);
    if (k <= 5 && k > 0) { sars(k); if (D.benim == null && !gonderilen) { ses.tik(); titre(45); } }
  };
  say(); sayac = setInterval(say, 80);
}
// Taşlar kapalı durur, sırayla yüzü döner
const katlar = n => Array.from({ length: n }, (_, i) => `<i class="kat2" style="--z:${(-7 + i * 14 / (n - 1)).toFixed(1)}px"></i>`).join('') + '<i class="yan"></i><i class="yan sag"></i>';
function cevir(g, kare, o, kat = 6) {   // dönerken taşın kalınlığı görünsün diye araya katmanlar girer
  g.insertAdjacentHTML('afterbegin', katlar(kat)); g.classList.add('uc');
  const a = g.animate(kare.map(({ d, y = 0, z = 0, r = 0, ...k }) => ({ transform: `perspective(760px) translate3d(0, ${y}px, ${z}px) rotateZ(${r}deg) rotateY(${d}deg)`, ...k })), o);
  a.finished.catch(() => {}).then(() => { $$('.kat2, .yan', g).forEach(x => x.remove()); g.classList.remove('uc'); });
}
function sikSigdir() {
  metinSigdir(); $$('.siklar .sik').forEach(b => { const u = $('u', b), y = $('.yer', b); sigdir(u, Math.round((y.clientHeight > 74 ? 27 : 23) * (u.textContent.length < 5 ? 1.5 : 1)), () => u.scrollWidth > u.clientWidth + 1 || u.offsetWidth > y.clientWidth || u.offsetHeight > y.clientHeight); });
  // yan yana taşların yazısı birbirinden çok farklı boyda durmasın
  const u = $$('.siklar u'), b = u.map(x => parseFloat(x.style.fontSize)), en = Math.max(17, Math.min(...b) * 1.2);
  u.forEach((x, i) => { if (b[i] > en) x.style.fontSize = `${en}px`; });
  // kutu yazının gerçek enine otursun; kalem halkası taştan taşmaz
  u.forEach(x => { x.style.width = ''; const r = document.createRange(); r.selectNodeContents(x.firstChild); const e = Math.max(...[...r.getClientRects()].map(k => k.width)); if (e > 0) x.style.width = `${Math.ceil(e) + 1}px`; });
}
function siklariAc(donerek) {
  if (!donerek || sakin()) return;
  $$('.siklar .govde').forEach((g, i) => {
    cevir(g, [{ d: -180, easing: 'cubic-bezier(.4,0,.5,1)' }, { offset: .5, d: -80, z: 46, y: -5, easing: 'cubic-bezier(.4,0,.4,1)' }, { offset: .88, d: 6, z: 4 }, { d: 0 }], { duration: 330, delay: i * 55, fill: 'backwards' });
    setTimeout(() => ses.tas(.5), 270 + i * 55);
  });
}
async function cevapla(i) {
  if (D.durum !== 'soru' || D.benim != null || gonderilen || simdi() > D.bitis + 400) return;
  const no = D.soru_no;
  gonderilen = { no, el: D.el, i };
  const ms = Math.round(performance.now() - gorulmeAni);
  ses.uyan(); ses.kalem(); titre(12); soruTaze();
  try { al(await cagir('cevap_ver', { ...kimlik(), p_soru_no: no, p_sik: i, p_ms: ms }, 2)); }
  catch (h) { if (gonderilen?.no === no) gonderilen = null; $$('.halka, .yazdi-tik').forEach(x => x.remove()); $$('.sirada .ben').forEach(x => x.classList.remove('yazdi')); soruTaze(); bildir(h.message); }
}
function soruTaze() {
  if (ozel()) { ozelTaze(D.benim ?? gonderilen?.i ?? null, () => { atTaze(); atIpucu(); botAt(); }); return siraTaze(); }
  const sec = D.benim ?? gonderilen?.i ?? null, dugme = $$('.siklar button'), acik = D.durum === 'cevap', kutu = $('.siklar');
  if (sec != null && !$('.halka')) {
    dugme[sec].classList.add('benim');
    ciz($('u', dugme[sec]), 'halka', { sinif: 'halka', pay: 8, tohum: D.soru_no + sec, sure: 380 });
  }
  if (sec == null) dugme.forEach(b => b.classList.remove('benim'));
  dugme.forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === sec));
  kutu.classList.toggle('yazildi', sec != null && !acik);
  if (acik && !kutu.classList.contains('acildi')) {
    kutu.classList.add('acildi'); atTaze(); atIpucu(); botAt();
    dugme.forEach((b, i) => {
      const g = $('.govde', b);
      if (i === D.dogru) {   // bilenler zaten altta; doğru taş havada dönüp yeşil iner
        $('s', b).innerHTML = TIK; if (sakin()) return b.classList.add('dogru');
        b.classList.add('ucan'); setTimeout(() => b.classList.add('dogru'), 330); setTimeout(() => b.classList.remove('ucan'), 760); setTimeout(() => ses.tas(), 690);
        return cevir(g, [{ d: 0, easing: 'cubic-bezier(.3,0,.5,1)' }, { offset: .44, d: 180, z: 120, y: -16, r: -4, easing: 'linear' }, { offset: .86, d: 360, z: 10, easing: 'ease-out' }, { offset: .93, d: 360, z: 22, easing: 'ease-in' }, { d: 360 }], { duration: 760 }, 12);
      }
      $('em', b).textContent = D.cevaplar.filter(c => c.sik === i && c.oyuncu !== D.ben).map(c => kisi(c.oyuncu)?.ad).filter(Boolean).join(', ');
    });
    const bildi = sec === D.dogru, ilk = D.cevaplar.find(c => c.dogru);
    if (sec != null && !bildi) {
      dugme[sec].classList.add('yanlis'); $('s', dugme[sec]).innerHTML = CARPI;
      if (!sakin()) $('.govde', dugme[sec]).animate([0, -9, 8, -6, 4, 0].map((x, i) => ({ transform: `translateX(${x}px) rotate(${x * .28}deg)` })), { duration: 400 });
    }
    if (bildi) { ses.dogruSesi(); titre([14, 60, 14]); } else if (sec != null) { ses.yanlisSesi(); titre(90); }
    $('.kacinci p').textContent = gunluk() ? (bildi ? 'Bildin' : sec == null ? 'Süre doldu' : 'Bilemedin') : !ilk ? 'Bilen çıkmadı' : ilk.oyuncu === D.ben ? (D.oyuncular.length > 1 ? 'İlk bilen sensin' : 'Bildin') : `İlk bilen ${kisi(ilk.oyuncu)?.ad ?? ''}`;
  }
  siraTaze();
}

/* ---------- laf atma ---------- */
let lafBitis = 0, sonLaf = 0, balonZ;
function lafBeklet(l, ms) {
  l.disabled = true; l.style.setProperty('--b', `${ms}ms`); l.classList.add('dolar');
  setTimeout(() => { if (l.isConnected) { l.disabled = false; l.classList.remove('dolar'); } }, ms);
}
async function lafAt(e) {
  const no = lafSec(); lafBitis = Date.now() + 4000; lafBeklet(e.currentTarget, 4000);
  lafGoster({ oyuncu: D.ben, no });
  try { await cagir('laf_at', { ...kimlik(), p_no: no }); } catch (h) { bildir(h.message); }
}
function lafGeldi(v) {   // hem anlık haberden hem yoklamadan gelebilir
  if (!D || !v || v.an <= sonLaf) return;
  sonLaf = v.an;
  if (v.oyuncu !== D.ben && simdi() - v.an < 7000) lafGoster(v);
}
function lafGoster({ oyuncu, no }) {
  const m = LAFLAR[no - 1], o = kisi(oyuncu); if (!m || !o) return;
  ses.konus(no); titre(20);
  balonSil();
  const b = document.createElement('div'); b.className = 'balon'; b.setAttribute('role', 'status'); b.dataset.kim = oyuncu;
  b.innerHTML = `<b>${kacis(o.ad)}</b> <p>${kacis(m)}</p>`; document.body.append(b);
  const l = balonYer();
  l?.animate([{ transform: 'none' }, { transform: 'translateY(-7px) rotate(-4deg)' }, { transform: 'none' }], { duration: 340, iterations: 2 });
  balonZ = setTimeout(() => { b.classList.add('git'); setTimeout(() => b.remove(), 220); }, 3400);
}
function balonSil() { $('.balon', document)?.remove(); clearTimeout(balonZ); }
// Soruda atanın bardağının altında; öbür ekranlarda alttaki tuşların hemen üstünde, yazıları kapatmadan durur
function balonYer() {
  const b = $('.balon', document); if (!b) return;
  const l = evre.startsWith('soru') ? $(`.sirada li[data-id="${b.dataset.kim}"]`) : null, t = $('#laf');
  b.classList.toggle('alt', !l); b.classList.toggle('benden', !l && b.dataset.kim === D.ben && !!t);
  b.style.width = '';
  if (!l) {   // iki satıra bölününce balon yazının enine otursun
    const s = document.createRange(); s.selectNodeContents(b); const q = [...s.getClientRects()].filter(x => x.width);
    const kuc = b.getBoundingClientRect().width / b.offsetWidth || 1;   // açılırken küçükten büyüyor, ölçüyü ona göre düzelt
    b.style.width = `${Math.ceil((Math.max(...q.map(x => x.right)) - Math.min(...q.map(x => x.left))) / kuc) + 30}px`;
  }
  const w = b.offsetWidth, k = l || t || ekran, r = k.getBoundingClientRect(), x = r.left + r.width / 2, a = ekran.getBoundingClientRect();
  const sol = Math.max(a.left + 10, Math.min(a.right - w - 10, l ? x - w / 2 : a.left + (a.width - w) / 2));
  b.style.left = `${sol}px`; b.style.setProperty('--k', `${Math.max(18, Math.min(w - 18, x - sol))}px`);
  b.style.top = `${l ? r.top + r.height * .66 : ($('.tezgah')?.getBoundingClientRect().top ?? innerHeight - 90) + 15 - b.offsetHeight}px`;
  return l;
}

/* ---------- yazboz ---------- */
// Kahvehanedeki basılı yazboz kâğıdı. yeni: bu sorunun satırı elle yazılarak eklenir
// On sorudan uzun oyunda kâğıda son on satır sığar, öncekiler "devir" diye tek satırda toplanır
const ilkSatir = son => (son > 11 ? son - 9 : 1), devir = (id, ilk) => { let t = 0; for (let n = 1; n < ilk; n++) t += puan(id, n); return t; };
function yazboz(yeni) {
  const o = D.oyuncular, son = D.soru_no, t = new Date(), iki = x => String(x).padStart(2, '0');
  const top = o.map(k => toplam(k.id)), sirasi = i => 1 + top.filter(x => x > top[i]).length;
  const uzun = D.toplam > 10, ilk = ilkSatir(son);
  return `<section class="yb${o.length > 4 ? ' kalabalik' : ''}" aria-label="Yazboz">
    <header><h2>YAZBOZ</h2><p>№<span>${String(D.el).padStart(5, '0')}</span></p></header>
    <div class="bilgi"><p>Masa No: <i class="nokta"><b class="el">${D.kod}</b></i></p><p><i class="nokta"><b class="el">${iki(t.getDate())}</b></i>/<i class="nokta"><b class="el">${iki(t.getMonth() + 1)}</b></i>/20<i class="nokta"><b class="el">${iki(t.getFullYear() % 100)}</b></i></p></div>
    <div class="cizelge" style="--n:${o.length}">${o.map((k, i) => `<div class="sut${k.id === D.ben ? ' ben' : ''}" data-id="${k.id}">
      <div class="derece el">${o.length > 1 && Math.max(...top) ? `${sirasi(i)}.` : ''}</div>
      <div class="kim el"><span>${kacis(k.ad)}</span></div>
      <ol style="--t:${uzun ? 11 : D.toplam}">${ilk > 1 ? `<li class="el devir"><span>${o.length < 4 ? '<i>devir</i>' : ''}${devir(k.id, ilk)}</span></li>` : ''}${Array.from({ length: son - ilk + 1 }, (_, x) => x + ilk).map(n => `<li class="el${n === yeni ? ' yeni' : ''}" data-n="${n}" style="--e:${((n * 37 + i * 53) % 9) - 4}deg;--x:${((n * 29 + i * 17) % 11) - 5}px;--g:${.35 + i * .34}s"><span>${silinen(k.id, n)?.eski ?? (puan(k.id, n) || '–')}</span></li>`).join('')}</ol>
      <div class="toplam el"><span>${yeni ? toplam(k.id, son - 1) : top[i]}</span></div>${yeni ? bozTus(k.id, top[i] > 0) : ''}
    </div>`).join('')}</div>
  </section>`;
}
function yazbozBitir() {   // adları sığdır, toplam çizgisini elle çek
  const dik = !!$('.yb.kalabalik');
  $$('.yb .kim span').forEach(x => sigdir(x, dik ? 19 : 23, () => dik ? x.scrollHeight > x.parentNode.clientHeight - 6 : x.offsetWidth > x.parentNode.clientWidth - 8));
  $$('.toplam').forEach((t, i) => ciz(t, 'duz', { sinif: 'ustcizgi', canli: false, tohum: i + 3 }));
  (D.bozulan ?? []).forEach(b => { if (bozOnce && b.no === D.soru_no) return; const h = $(`.sut[data-id="${b.kime}"] li[data-n="${b.soru}"] span`); if (h) ciz(h, 'karala', { sinif: 'kirmizi', pay: 9, canli: false, tohum: b.soru + 3 }); });
}
function onde() {
  const p = D.oyuncular.map(o => ({ ad: o.ad, id: o.id, t: toplam(o.id) })), u = Math.max(...p.map(x => x.t)), k = p.filter(x => x.t === u);
  if (p.length < 2) return `${u} puandasın`;
  if (!u) return 'Daha kimse yazamadı';
  return k.length > 1 ? `${say(k.map(x => x.ad))} başa baş` : k[0].id === D.ben ? 'Öndesin' : `${k[0].ad} önde`;
}
function defter() {
  clearInterval(sayac);
  const no = D.soru_no; bozOnce = true;
  ekran.innerHTML = `<header class="kafa2"><div><h1></h1><p>${no === D.toplam - 1 ? 'Son soru iki kat' : no < D.toplam ? `${D.toplam - no} soru kaldı` : 'Son soruydu'}</p></div><img class="cayust" src="gorsel/cay-ust.webp" alt="" draggable="false"></header>
  ${yazboz(no)}${tezgah()}<img class="yazan" src="gorsel/kalem.webp" alt="" draggable="false">`;
  altBagla(); $('.kafa2 h1').textContent = onde(); yazbozBitir(); ses.kalem(); bozBagla(kimlik, al);
  // Kalem sütun sütun gezip puanları yazar
  const kalem = $('.yazan'), ana = ekran.getBoundingClientRect(), yer = $$('.yb li.yeni').map(l => { const r = l.getBoundingClientRect(); return [r.left - ana.left + r.width / 2, r.top - ana.top + r.height * .62]; });
  if (yer.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const T = 350 + yer.length * 340 + 500, git = (x, y, offset) => ({ translate: `${x}px ${y}px`, offset }), adim = [git(ana.width + 40, yer[0][1] + 90, 0)];
    yer.forEach(([x, y], i) => { const b = (350 + i * 340) / T; adim.push(git(x - 9, y - 9, b), git(x - 2, y + 5, b + 110 / T), git(x + 10, y - 6, b + 230 / T)); });
    adim.push(git(ana.width + 60, yer.at(-1)[1] + 130, 1));
    kalem.animate(adim, { duration: T, fill: 'both' }).finished.then(() => kalem.remove()).catch(() => {});
  } else kalem.remove();
  D.oyuncular.forEach((k, i) => setTimeout(() => {
    const t = $(`.sut[data-id="${k.id}"] .toplam span`); if (!t || D?.soru_no !== no) return;
    const y = String(toplam(k.id)); if (t.textContent !== y) { t.textContent = y; t.animate([{ transform: 'scale(1.4)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); }
  }, 620 + i * 340));
  karalaYeni(ekran, 800 + D.oyuncular.length * 340, () => {   // toplamlar ve dereceler silinmiş haline döner
    bozOnce = false; const t = D.oyuncular.map(k => toplam(k.id)), en = Math.max(...t);
    D.oyuncular.forEach((k, i) => { const s = $(`.sut[data-id="${k.id}"]`), x = s && $('.toplam span', s); if (!x) return; if (x.textContent !== String(t[i])) { x.textContent = t[i]; x.animate([{ transform: 'scale(1.5)', color: '#c01e2b' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); } $('.derece', s).textContent = en ? `${1 + t.filter(q => q > t[i]).length}.` : ''; });
  });
}
const say = a => a.length < 2 ? a[0] ?? '' : `${a.slice(0, -1).join(', ')} ve ${a.at(-1)}`;
let secTazele = () => {};
function bitti() {
  clearInterval(sayac); gonderilen = null; bozOnce = false;
  const p = D.oyuncular.map(o => ({ ...o, t: toplam(o.id) })), ust = Math.max(...p.map(x => x.t)), dip = Math.min(...p.map(x => x.t));
  const kaz = p.filter(x => x.t === ust), son = p.filter(x => x.t === dip);
  const [bas, ac] = p.length < 2 ? [`${ust} puan yazdın`, 'Asıl oyun arkadaşlarla, oda kur çağır.']
    : ust === dip ? ['Berabere bitti', 'Bu sefer herkes kendi çayını öder.']
    : [kaz.length > 1 ? `${say(kaz.map(x => x.ad))} berabere kazandı` : `Masayı ${kaz[0].ad} aldı`, `Çayları ${son.length < 2 && son[0].id === D.ben ? 'sen ısmarlıyorsun' : `${say(son.map(x => x.ad))} ısmarlıyor`}.`];
  const kazanc = p.find(o => o.id === D.ben)?.t ?? 0;
  ekran.innerHTML = `<header class="kafa2"><div><h1></h1><p></p>${kazanc ? `<span class="marka artar" role="img" aria-label="${kazanc} marka kazandın"><img src="gorsel/marka.webp" alt="" draggable="false"><b>+${kazanc}</b></span>` : ''}</div><button class="paylas" id="paylas"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.500 3.500L22 11L13.500 18.500V14.200C8.500 14.200 5 15.600 2.300 19.500C3 13.600 6.700 8.800 13.500 7.900Z"/></svg><span>Paylaş</span></button></header>${yazboz(0)}
  <footer class="tezgah son"><div class="yanyana"><div class="basla"></div>${atTus()}</div><div class="kucuk"><button class="duz" id="konu">Oyun</button><button class="duz" id="ekle">Oyuncular</button><button class="duz" id="veresi">${D.sabit ? 'Hafta' : 'Defter'}</button><button class="duz" id="kalk">Odadan çık</button></div></footer>
  <dialog class="cekmece secpen" id="konupen"><div class="deric">${secimIc()}${konular(true)}<button class="ana" id="tamam">Tamam</button></div></dialog>`;
  $('.kafa2 h1').textContent = bas; $('.kafa2 p').textContent = ac;
  const c = $('#konupen'), sc = { mod: 'sik', toplam: 10 }; secTazele = secimBagla(c, sc, () => D?.oyun?.stok, s => { $('.konular', c).hidden = s.mod === 'oylama'; });
  $('#konu').onclick = () => { Object.assign(sc, { mod: D.oyun?.mod ?? 'sik', toplam: D.oyun?.toplam ?? 10 }); secTazele(); c.showModal(); };
  $('#tamam').onclick = () => mesgul($('#tamam'), async () => { if (sc.mod !== D.oyun?.mod || sc.toplam !== D.oyun?.toplam) { hatirla(sc); await secUygula(sc); } c.close(); }); c.onclick = e => { if (disari(c, e)) c.close(); };
  $('#kalk').onclick = kalk; konularBagla(); yazbozBitir(); atBagla();
  const ilk = ilkSatir(D.toplam), satir = f => Array.from({ length: D.toplam - ilk + 1 }, (_, i) => f(i + ilk));
  const ozet = { el: D.el, kod: D.kod, devir: ilk > 1, oyuncular: p.map(o => ({ ad: o.ad, t: o.t, puanlar: [...(ilk > 1 ? [devir(o.id, ilk)] : []), ...satir(n => silinen(o.id, n)?.eski ?? puan(o.id, n))], silinen: [...(ilk > 1 ? [false] : []), ...satir(n => !!silinen(o.id, n))] })), alt: p.length < 2 ? [p[0].ad, `${ust} puan yazdı`] : ust === dip ? ['Berabere bitti', 'Herkes kendi çayını öder'] : ['Çaylar', son.length > 3 ? `${son.length} kişiden` : cikma(say(son.map(x => x.ad)))] };
  const resAd = `${D.kod}-${D.el}`, uret = () => yazbozResmi(ozet), gonder = $('#paylas');
  gonder.onclick = () => mesgul(gonder, () => gonderResim(resAd, uret)); setTimeout(() => { if (gonder.isConnected) resimHazirla(resAd, uret); }, 900);
  const df = $('#veresi'); df.hidden = D.tur !== 'oda' || !P; df.onclick = () => { ses.dokun(true); D.sabit ? haftaPen(D.sabit.id) : defterPencere(); };
  const el = evre; yenile().then(() => {   // borç deftere işlendi: toplamı da söyle
    const hm = evre === el && D?.sabit && P?.sabitler.find(m => m.id === D.sabit.id), hy = hm ? haftaYazi(hm) : ''; if (hy) { $('.kafa2 p').textContent += ` ${hy}`; return; }
    if (evre !== el || D?.tur !== 'oda' || p.length < 2 || ust === dip) return;
    const b = son.some(x => x.id === D.ben), n = b ? borc() : son.length < 2 ? hesabi(son[0].profil) : 0;
    if (n > 1) $('.kafa2 p').textContent += b ? ` Defterde ${n} çay borcun var.` : ` Sana borcu ${n} çay oldu.`;
  });
  const ek = $('#ekle'); ek.hidden = !D.oyuncular.some(o => o.profil && o.id !== D.ben) || !P; ek.onclick = () => oyuncuEkle(D.oyuncular);
  if (p.length > 1 && ust !== dip) document.fonts.ready.then(() => kaz.forEach((k, i) => { const h = $(`.sut[data-id="${k.id}"] .toplam span`); if (h) ciz(h, 'halka', { sinif: 'kirmizi', pay: p.length > 4 ? 5 : 11, tohum: 5 + i, sure: 600, gecikme: 500 }); }));
  if (kaz.some(k => k.id === D.ben)) { ses.bitis(); titre([20, 60, 20, 60, 40]); } else ses.cin();
}
function bittiTaze() {
  if (D.tur === 'hizli') {
    $('#konu').hidden = true; const b = $('.basla'); if (b.firstChild) return;
    b.innerHTML = '<button class="ana">Yeni rakip bul</button>'; const g = $('button', b);
    g.onclick = () => mesgul(g, async () => { const k = kimlik(), r = await cagir('hemen_oyna', { p_anahtar: kayit.profil }); cagir('masadan_kalk', k).catch(() => {}); D = null; evre = ''; gir(r); });
    return;
  }
  $('#konu').hidden = !sahipMi(); konuTaze(); if ($('#konupen').open) secTazele(); baslaTaze('Rövanş', 'rövanşı başlatınca devam');
}

/* ---------- başlangıç ---------- */
['pointerdown', 'touchend', 'click'].forEach(o => addEventListener(o, () => ses.uyan(), { capture: true, passive: true }));   // iPhone sesi yalnız dokunuş bitince açar
document.addEventListener('visibilitychange', () => { if (!document.hidden) ses.uyan(); });
// Bildirime ya da paylaşılan linke dokununca ilgili yer açılır
const YOL = { sabit: 'sabit', gunluk: 'gun', haber: 'haber', dost: 'dost', veresiye: 'veresiye' };
kanca.itmeSatir = itmeSatir;
kanca.yol = y => {
  if (D) return; const s = new URLSearchParams(y), m = (s.get('masa') || '').replace(/[^1-9]/g, '').slice(0, 4), a = YOL[s.get('ac')];
  if (m.length === 4) odayaGir(m).catch(h => bildir(h.message)); else if (a) kanca.sekme(a);
};
kanca.sabitKatil = sabitKatil;
if (davet.sabit && !kayit.masa) { sekme = 'sabit'; sabitDavet(davet.sabit); history.replaceState(null, '', location.pathname); }
if (YOL[davet.ac] && !kayit.masa) { sekme = YOL[davet.ac]; history.replaceState(null, '', location.pathname); }
yenile().then(dostIste).then(editorLink).then(itmeTazele);
if (kayit.masa && (!davet.oda || davet.oda === kayit.masa.kod)) {
  ekran.className = 'yukleniyor';
  cagir('masa_durum', kimlik(), 1).then(d => gir({ ...kayit.masa, durum: d }))
    .catch(h => { if (h.message !== 'BAGLANTI') { delete kayit.masa; sakla(); } else bildir('BAGLANTI'); goster(); });
} else goster();

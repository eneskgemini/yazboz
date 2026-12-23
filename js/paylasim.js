// Oyun sonunu ve günün sonucunu resim yapıp gruba gönderir
import * as ses from './ses.js?v=41';
import { halkaCiz, tikCiz, carpiCiz, duzCiz, karalaCiz } from './kalem.js?v=41';
import { $, bildir, pencere } from './ortak.js?v=41';

const W = 1080, H = 1350;
const BASILI = 'Arial, "Helvetica Neue", Archivo, sans-serif', EL = 'Kalem, cursive', KIRMIZI = '#c4202b', KALEM = '#2446d8', SIYAH = '#161616';
const resim = a => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `gorsel/${a}`; });

// "Enes'ten", "Bertan'dan": son ünlü ve son harfe göre çıkma eki
export function cikma(ad) {
  const s = ad.trim().toLocaleLowerCase('tr'), r = s.match(/\d$/); if (r) return `${ad}’${{ 0: 'dan', 1: 'den', 2: 'den', 3: 'ten', 4: 'ten', 5: 'ten', 6: 'dan', 7: 'den', 8: 'den', 9: 'dan' }[r[0]]}`;
  const u = [...s].reverse().find(h => 'aeıioöuüâîû'.includes(h)) ?? 'e', h = [...s].reverse().find(x => /\p{L}/u.test(x)) ?? 'e';
  return `${ad}’${'fstkçşhp'.includes(h) ? 't' : 'd'}${'aıouâû'.includes(u) ? 'a' : 'e'}n`;
}

async function tuval() {
  const t = document.createElement('canvas'); t.width = W; t.height = H; const c = t.getContext('2d');
  const [kece] = await Promise.all([resim('kece.png'), ...['400 40px Kalem', '500 40px Archivo', '800 40px Archivo', '400 40px Eski'].map(f => document.fonts.load(f, 'AaĞğŞşİı№0123')), document.fonts.load('600 40px Eski', '№')]);
  c.fillStyle = '#1b6a4c'; c.fillRect(0, 0, W, H); const d = c.createPattern(kece, 'repeat'); d.setTransform(new DOMMatrix().scale(2)); c.fillStyle = d; c.fillRect(0, 0, W, H);
  const g = (x, y, r0, r1, a, b) => { const k = c.createRadialGradient(x, y, r0, x, y, r1); k.addColorStop(0, a); k.addColorStop(1, b); c.fillStyle = k; c.fillRect(0, 0, W, H); };
  g(W * .22, 0, 0, 1000, 'rgba(255,226,150,.26)', 'rgba(255,226,150,0)'); g(W / 2, H * .45, 620, 1150, 'rgba(3,30,18,0)', 'rgba(3,30,18,.55)');
  return [t, c];
}
function kagit(c, x, y, w, h, golge = true) {
  if (golge) { c.save(); c.shadowColor = 'rgba(2,24,14,.6)'; c.shadowBlur = 50; c.shadowOffsetX = 14; c.shadowOffsetY = 34; c.fillStyle = '#aeac9d'; c.fillRect(x, y, w, h + 14); c.restore(); }
  [['#aeac9d', 16], ['#e6e4d8', 13], ['#aeac9d', 8], ['#dbd9cc', 5]].forEach(([r, d]) => { c.fillStyle = r; c.fillRect(x, y + d, w, h); });
  const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#f1f0e8'); g.addColorStop(.6, '#eceadf'); g.addColorStop(1, '#e5e3d6'); c.fillStyle = g; c.fillRect(x, y, w, h);
}
function yaz(c, s, x, y, { f = `400 40px ${EL}`, r = KALEM, h = 'center', en, aci = 0 } = {}) {
  c.font = f; c.fillStyle = r; c.textAlign = h; c.textBaseline = 'alphabetic';
  if (en) { let p = +f.match(/(\d+)px/)[1]; while (c.measureText(s).width > en && p > 14) c.font = f.replace(/\d+px/, `${--p}px`); }
  c.save(); c.translate(x, y); c.rotate(aci * Math.PI / 180); c.fillText(s, 0, 0); c.restore(); return c.measureText(s).width;
}
const cizgi = (c, x1, y1, x2, y2) => { c.strokeStyle = SIYAH; c.lineWidth = 3; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
function kalem(c, yol, x, y, k = 1, renk = KALEM, kalin = 6) { c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = renk; c.lineWidth = kalin / k; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(yol)); c.restore(); }
const egik = (c, d, f) => { c.save(); c.translate(W / 2, H / 2); c.rotate(d * Math.PI / 180); c.translate(-W / 2, -H / 2); f(); c.restore(); };
const dosya = (t, ad) => new Promise(r => t.toBlob(b => r(new File([b], `${ad}.jpg`, { type: 'image/jpeg' })), 'image/jpeg', .92));

// o: { oyuncular: [{ ad, puanlar, t }], el, kod, alt: [küçük, büyük] }
export async function yazbozResmi(o) {
  const [t, c] = await tuval(), cay = await resim('cay-yan2.webp'), n = o.oyuncular.length, x = 74, y = 66, w = W - 148, h = 1000, sol = x + 40, en = w - 80, gg = o.gunler ? 92 : 0, sg = sol + gg, s = (en - gg) / n, ust = Math.max(...o.oyuncular.map(k => k.t)), dip = Math.min(...o.oyuncular.map(k => k.t)), z = new Date(), iki = v => String(v).padStart(2, '0');
  egik(c, -.8, () => {
    kagit(c, x, y, w, h);
    const b = yaz(c, 'YAZBOZ', sol, y + 82, { f: `700 60px ${BASILI}`, r: SIYAH, h: 'left' }); cizgi(c, sol, y + 94, sol + b, y + 94);
    const ny = yaz(c, String(o.el).padStart(5, '0'), sol + en, y + 80, { f: '400 50px Eski, Georgia, serif', r: SIYAH, h: 'right' }); yaz(c, '№', sol + en - ny - 22, y + 80, { f: '600 50px Eski, Georgia, serif', r: SIYAH, h: 'right' });
    yaz(c, o.gunler ? 'Masa:' : 'Masa No:', sol, y + 148, { f: `400 34px ${BASILI}`, r: SIYAH, h: 'left' }); yaz(c, o.kod, sol + (o.gunler ? 112 : 164), y + 148, { f: `400 44px ${EL}`, h: 'left' });
    yaz(c, o.tarih ?? `${iki(z.getDate())}.${iki(z.getMonth() + 1)}.${z.getFullYear()}`, sol + en, y + 148, { f: `400 44px ${EL}`, h: 'right' });
    const bas = y + 172, ad = n > 5 ? 172 : 78, son = y + h - 118, sat = (son - bas - ad) / o.oyuncular[0].puanlar.length;
    cizgi(c, sol, bas, sol + en, bas); cizgi(c, sol, bas + ad, sol + en, bas + ad);
    o.gunler?.forEach((g, q) => yaz(c, g, sol + 4, bas + ad + sat * (q + .66), { f: `400 34px ${BASILI}`, r: SIYAH, h: 'left' }));
    if (o.devir) { cizgi(c, sol, bas + ad + sat, sol + en, bas + ad + sat); if (n < 5) yaz(c, 'devir', sol + 6, bas + ad + sat * .74, { f: `400 34px ${EL}`, h: 'left' }); }
    o.oyuncular.forEach((k, i) => {
      const m = sg + s * (i + .5); if (i || gg) cizgi(c, sg + s * i, bas, sg + s * i, y + h - 24);
      if (n > 5) yaz(c, k.ad, m + 13, bas + ad - 12, { f: `400 42px ${EL}`, h: 'left', en: ad - 22, aci: -90 }); else yaz(c, k.ad, m, bas + ad * .7, { f: `400 54px ${EL}`, en: s - 16 });
      k.puanlar.forEach((p, q) => yaz(c, p || '–', m + ((q * 29 + i * 17) % 11 - 5) * 1.6, bas + ad + sat * (q + .74), { f: `400 ${Math.min(58, sat * .82) | 0}px ${EL}`, aci: ((q * 37 + i * 53) % 9) - 4 }));
      k.silinen?.forEach((v, q) => { if (!v) return; const b = Math.min(58, sat * .82), g = b * 1.5; kalem(c, karalaCiz(g, b * .9, q + 4), m + ((q * 29 + i * 17) % 11 - 5) * 1.6 - g / 2, bas + ad + sat * (q + .74) - b * .78, 1, KIRMIZI, 5); });
      kalem(c, duzCiz(s * .76, i + 3), m - s * .38, son - 2, 1, KALEM, 5); const g = yaz(c, k.t, m, son + 74, { f: `400 ${n > 5 ? 58 : 74}px ${EL}` });
      if (n > 1 && k.t === ust && ust !== dip) kalem(c, halkaCiz(g, 62, n > 5 ? 12 : 22, 5 + i), m - g / 2, son + 16, 1, KIRMIZI, 7);
    });
  });
  c.save(); c.shadowColor = 'rgba(2,24,14,.6)'; c.shadowBlur = 26; c.shadowOffsetY = 14; c.drawImage(cay, 330 * (o.alt[2] ?? 15), 0, 330, 400, 66, H - 268, 206, 250); c.restore();
  c.shadowColor = 'rgba(2,24,14,.7)'; c.shadowBlur = 8; c.shadowOffsetY = 3;
  yaz(c, o.alt[0], 296, H - 156, { f: '700 40px Archivo, Arial', r: '#fff', h: 'left', en: 700 }); yaz(c, o.alt[1], 292, H - 68, { f: `400 92px ${EL}`, r: '#fff', h: 'left', en: 720 });
  return dosya(t, 'yazboz');
}

export async function gunResmi(g, T, P) {
  const [t, c] = await tuval(), x = 190, w = W - 380, y = 90;
  egik(c, -1.2, () => {
    c.save(); c.shadowColor = 'rgba(2,24,14,.65)'; c.shadowBlur = 54; c.shadowOffsetY = 34; c.shadowOffsetX = 12; const k = c.createLinearGradient(0, y, 0, y + 930); k.addColorStop(0, '#a81c27'); k.addColorStop(1, '#86131d'); c.fillStyle = k; c.beginPath(); c.roundRect(x - 44, y, w + 88, 956, 20); c.fill(); c.restore();
    yaz(c, 'Günün 5 sorusu', W / 2, y + 84, { f: '800 60px Archivo, Arial', r: '#fff' });
    kagit(c, x, y + 122, w, 782, false); const m = c.createLinearGradient(0, y + 118, 0, y + 158); ['#f4f5f3', '#b9bdbb', '#e3e5e3', '#8d928f'].forEach((r, i) => m.addColorStop(i / 3, r)); c.fillStyle = m; c.fillRect(x - 10, y + 118, w + 20, 40); c.fillStyle = 'rgba(40,46,43,.75)'; [.22, .78].forEach(q => c.fillRect(x + w * q - 34, y + 134, 68, 7));
    yaz(c, g.yil, x + 34, y + 226, { f: `400 36px ${BASILI}`, r: SIYAH, h: 'left' }); yaz(c, g.ay, W / 2, y + 230, { f: `800 56px ${BASILI}`, r: SIYAH }); yaz(c, `${g.no}. gün`, x + w - 34, y + 226, { f: `400 36px ${BASILI}`, r: SIYAH, h: 'right' }); cizgi(c, x + 34, y + 254, x + w - 34, y + 254);
    yaz(c, g.gun, W / 2, y + 560, { f: `800 360px ${BASILI}`, r: g.ad === 'Pazar' ? KIRMIZI : SIYAH }); yaz(c, g.ad, W / 2, y + 640, { f: `700 50px ${BASILI}`, r: SIYAH });
    const kutu = 96, ara = 22, bas = W / 2 - (kutu * 5 + ara * 4) / 2; T.cevap.forEach((d, i) => { const q = bas + i * (kutu + ara), r = y + 712; c.strokeStyle = SIYAH; c.lineWidth = 4; c.strokeRect(q, r, kutu, kutu); kalem(c, d ? tikCiz() : carpiCiz(i + 2), q + 4, r + (d ? -8 : 4), 3.6, d ? KALEM : KIRMIZI, 11); });
    yaz(c, 'YAZBOZ', W / 2, y + 872, { f: `700 34px ${BASILI}`, r: SIYAH });
    const s = `${T.dogru}/5`, e = yaz(c, s, x + w - 104, y + 348, { f: `400 86px ${EL}`, aci: -7 }); kalem(c, halkaCiz(e, 66, 18, 4), x + w - 104 - e / 2, y + 284, 1, KIRMIZI, 8);
  });
  c.shadowColor = 'rgba(2,24,14,.7)'; c.shadowBlur = 8; c.shadowOffsetY = 3;
  yaz(c, `${P.ben.ad} ${T.dogru} bildi`, W / 2, H - 142, { f: `400 96px ${EL}`, r: '#fff', en: 940 }); yaz(c, 'Geçebilir misin?', W / 2, H - 72, { f: '700 42px Archivo, Arial', r: '#fff' });
  return dosya(t, 'yazboz-gunun-5-sorusu');
}

/* ---------- gönderme ---------- */
// Paylaşma penceresi yalnız dokunuşun hemen ardından açılır; resim bu yüzden önceden hazırlanır
let hazir = { ad: '', is: null };
export function resimHazirla(ad, uret) { if (hazir.ad !== ad) { const is = uret(); is.catch(() => { if (hazir.is === is) hazir = { ad: '', is: null }; }); hazir = { ad, is }; } return hazir.is; }
// Telefonda yalnız resim gönderilir: yanına yazı konunca bazı telefonlarda WhatsApp resmi atıp yazıyı gönderiyor.
// Bilgisayarda WhatsApp siteden resim almaz; resim panoya kopyalanır, sohbete yapıştırılır
export async function gonderResim(ad, uret) {
  ses.dokun(true); let f; try { f = await resimHazirla(ad, uret); } catch (h) { console.warn(h); return bildir('RESIM_YOK'); }
  const olur = navigator.canShare?.({ files: [f] }), telefon = matchMedia('(pointer: coarse)').matches;
  const paylas = async () => { try { await navigator.share({ files: [f] }); return true; } catch (h) { return h.name === 'AbortError'; } };
  if (telefon && olur && await paylas()) return;
  const r = URL.createObjectURL(f), png = window.ClipboardItem && navigator.clipboard?.write ? createImageBitmap(f).then(b => new Promise(ok => { const t = document.createElement('canvas'); t.width = b.width; t.height = b.height; t.getContext('2d').drawImage(b, 0, 0); t.toBlob(ok, 'image/png'); })) : null;
  const d = pencere(`<img class="onizle" src="${r}" alt="Gönderilecek resim"><button class="ana" id="kopyala">${png ? 'Resmi kopyala, WhatsApp’ı aç' : 'WhatsApp’ı aç'}</button><p class="kucukyazi">${png ? 'Sohbette yapıştır (Ctrl+V), resim gider.' : 'Önce resmi indir, sonra sohbete ekle.'}</p><div class="ikili">${olur ? '<button class="ikinci" id="paylasd">Paylaş</button>' : ''}<a class="ikinci" href="${r}" download="${f.name}">İndir</a></div>`);
  d.addEventListener('close', () => setTimeout(() => URL.revokeObjectURL(r), 4000));
  $('#kopyala', d).onclick = async () => {   // önce kopyala, sonra aç: sekme değişince tarayıcı kopyalamaya izin vermez
    let oldu = false; if (png) try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': await png })]); oldu = true; } catch (h) { console.warn(h); }
    if (png && !oldu) return bildir('Resim kopyalanamadı. İndirip sohbete ekle.');
    if (oldu) bildir('Resim kopyalandı. Sohbete yapıştır.', 6000); window.open('https://web.whatsapp.com/', '_blank', 'noopener');
  };
  const p = $('#paylasd', d); if (p) p.onclick = async () => { if (await paylas()) d.close(); };
}

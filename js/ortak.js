// Bütün ekranların ortak kullandığı küçük parçalar
export const KONU = { genel: 'Genel Kültür', tarih: 'Tarih', cografya: 'Coğrafya', sinema: 'Sinema', spor: 'Spor' };
export const ekran = document.getElementById('ekran');
const uyari = document.getElementById('uyari');
export const $ = (s, k = ekran) => k.querySelector(s), $$ = (s, k = ekran) => [...k.querySelectorAll(s)];
export const tirnak = s => s.replace(/"([^"]*)"/g, '“$1”').replace(/'/g, '’');
export const kacis = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const titre = p => { try { navigator.vibrate?.(p); } catch {} };
export const sakin = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const bekle = ms => new Promise(r => setTimeout(r, ms));

export let kayit = {};
try { kayit = JSON.parse(localStorage.getItem('yazboz')) || {}; } catch {}
// Arkadaşı doğrudan çağırırken son seçim; oylama iki kişiyle olmaz
export const kurSecim = () => { const s = kayit.oyun; return s && s.mod !== 'oylama' ? { p_mod: s.mod, p_toplam: s.toplam } : {}; };
export const sakla = () => { try { localStorage.setItem('yazboz', JSON.stringify(kayit)); } catch {} };

// Ekranlar birbirini buradan çağırır (oyun.js doldurur)
export const kanca = { gir: null, goster: null, odada: () => null };

const METIN = {
  MASA_YOK: 'Bu kodla açık bir oda yok. Kodu kontrol et.',
  MASA_DOLU: 'Bu oda dolu. Bir odaya en fazla 8 kişi girebiliyor.',
  AD_BOS: 'Önce adını yaz.',
  KOD_EKSIK: 'Oda kodu 4 rakamdan oluşuyor.',
  KONU_YOK: 'En az bir konu işaretli kalmalı.',
  BAGLANTI: 'Sunucuya ulaşılamadı. İnternetini kontrol edip tekrar dene.',
  KISI_YOK: 'Bu kodla birini bulamadık. Kodu kontrol et.',
  KENDIN: 'Bu senin kendi kodun.',
  COK_ISTEK: 'Bekleyen çok fazla isteğin var. Önce onların cevaplanmasını bekle.',
  FOTO_OLMAZ: 'Bu fotoğraf yüklenemedi. Başka bir fotoğraf dene.',
  ENERJI_DOLU: 'Enerjin zaten dolu.',
  VIDEO_BITTI: 'Bugünlük video hakkın bitti. Yarın 10 hakkın daha olacak.',
  GIRIS_YOK: 'Google girişi tamamlanamadı. Bir kez daha dene.',
  EDITOR_KOD: 'Bu editör linki geçersiz ya da süresi dolmuş.',
  EDITOR_DEGIL: 'Editöre giriş iznin yok.',
  SORU_EKSIK: 'Soru kaydedilemedi. Boş ya da çok uzun bir yer var.',
  SIK_AYNI: 'İki şık aynı olamaz.',
  SORU_VAR: 'Bu soru zaten var.',
  OYLAMA_AZ: 'Oylama için masada en az 3 kişi olmalı.',
  SORU_AZ: 'Bu konularda soru kalmamış, başka konu da aç.',
  SECIM_YOK: 'Oyun türünü yeniden seç.',
  KONU_AZ: 'Bir konuda en az 10 soru kalmalı. Önce yenisini ekle.',
  CAY_YETMEZ: 'Bardağında o kadar çay yok.',
  CAY_BEKLE: 'Az önce istedin, birkaç saat sonra tekrar isteyebilirsin.',
  GUN_OYNANDI: 'Bugünü oynadın. Yarın yenisi var.',
  ITME_OLMADI: 'Bildirimler açılamadı. Birazdan tekrar dene.',
  AD_DOLU: 'Bu ad alınmış, başka bir ad yaz.',
  RESIM_YOK: 'Resim hazırlanamadı. Bir kez daha dene.',
  BOZ_GEC: 'Geç kaldın, soru açıldı.',
  BOZ_OLMAZ: 'Silinecek puanı yok.',
  BOZ_BITTI: 'Boz hakkını kullandın.',
  MARKA_YETMEZ: 'Markan yetmiyor.',
  ESYA_YOK: 'Bu artık satılmıyor.',
  SABIT_AD: 'Masanın adı 2 ile 18 harf arasında olmalı.',
  SABIT_COK: 'En fazla 3 sabit masan olabilir.',
  SABIT_YOK: 'Bu sabit masa artık yok.',
  SABIT_DOLU: 'Bu masa dolu, en fazla 8 kişi olabiliyor.',
  SABIT_KURUCU: 'Bunu yalnız masayı kuran yapabilir.',
  VIDEO_EKSIK: 'Video sonuna kadar izlenmeden enerji gelmiyor.',
};
let uyariZ;
export function bildir(m, sure = 3600, altta = false) {
  uyari.textContent = METIN[m] || m;
  try { uyari.popover = 'manual'; if (uyari.matches(':popover-open')) uyari.hidePopover(); uyari.showPopover(); } catch {}   // açık pencerenin de üstünde dursun
  uyari.className = altta ? 'acik altta' : 'acik';
  clearTimeout(uyariZ); uyariZ = setTimeout(() => { uyari.className = ''; uyariZ = setTimeout(() => { try { uyari.hidePopover(); } catch {} }, 250); }, sure);
}
export const hata = h => { if (h.message === 'ENERJI_YOK') kanca.enerji?.(true); else if (h.message !== 'VAZGEC') bildir(h.message); };
export const mesgul = async (dugme, is) => {
  if (dugme.disabled) return; dugme.disabled = true;
  try { await is(); } catch (h) { hata(h); } finally { dugme.disabled = false; }
};
// Masanın ortasına bırakılan dikişli deri pano. Yazılı içerik panonun kâğıdında durur; 'deri' sınıfı kâğıtsız açar
export const KAPAT = '<button class="kapat" aria-label="Kapat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round"/></svg></button>';
export const disari = (d, e) => { const r = d.getBoundingClientRect(); return e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom); };
export function pencere(ic, sinif = '') {
  const d = document.createElement('dialog'), s = ` ${sinif} `; d.className = `cekmece ${sinif}`;
  d.innerHTML = `${s.includes(' deri ') ? `<div class="deric">${ic}</div>` : `<div class="fiskagit">${ic}</div>`}${s.includes(' xsiz ') ? '' : KAPAT}`;
  document.body.append(d); d.showModal();
  // Klavye açılınca görünen alanın ortasında kalsın
  const v = window.visualViewport, yer = () => d.style.setProperty('--kay', `${Math.round(v.offsetTop + v.height / 2 - document.documentElement.clientHeight / 2)}px`);
  if (v) { yer(); v.addEventListener('resize', yer); v.addEventListener('scroll', yer); }
  d.addEventListener('close', () => { v?.removeEventListener('resize', yer); v?.removeEventListener('scroll', yer); d.remove(); });
  d.addEventListener('click', e => { if (disari(d, e)) d.close(); });
  $('.kapat', d)?.addEventListener('click', () => d.close());
  return d;
}
export const sayi = n => n.toLocaleString('tr-TR');

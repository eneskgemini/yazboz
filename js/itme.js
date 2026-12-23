// Telefona bildirim: izin, abonelik, sw.js ile haberleşme
import { cagir } from './ag.js?v=33';
import { kayit, sakla, kanca } from './ortak.js?v=33';

const elma = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const ekranda = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const olur = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const coz = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const kur = () => navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready);
const A = () => ({ p_anahtar: kayit.profil });

// 'acik' | 'kapali' | 'yasak' | 'ekle' (iPhone, önce ana ekrana) | null (bu tarayıcıda olmaz)
export async function itmeHal() {
  if (!olur()) return elma && !ekranda() ? 'ekle' : null;
  if (Notification.permission === 'denied') return 'yasak';
  if (Notification.permission !== 'granted' || !kayit.itme) return 'kapali';
  const k = await navigator.serviceWorker.getRegistration(); return await k?.pushManager.getSubscription() ? 'acik' : 'kapali';
}
async function abone() {
  const k = await kur(), acik = await cagir('itme_anahtar', {}, 1); if (!acik) throw new Error('ITME_OLMADI');
  let s = await k.pushManager.getSubscription();
  if (s && s.options?.applicationServerKey && btoa(String.fromCharCode(...new Uint8Array(s.options.applicationServerKey))) !== btoa(String.fromCharCode(...coz(acik)))) { await s.unsubscribe(); s = null; }
  s ??= await k.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: coz(acik) });
  const j = s.toJSON(); await cagir('itme_kaydet', { ...A(), p_uc: j.endpoint, p_p256dh: j.keys.p256dh, p_kimlik: j.keys.auth }, 1);
  kayit.itme = { uc: j.endpoint, kim: kayit.profil, an: Date.now() }; sakla();
}
export async function itmeAc(ac) {
  if (!ac) {
    const s = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription(), uc = s?.endpoint ?? kayit.itme?.uc;
    delete kayit.itme; sakla(); if (uc) await cagir('itme_sil', { ...A(), p_uc: uc }).catch(() => {}); await s?.unsubscribe().catch(() => {}); return 'kapali';
  }
  const izin = await Notification.requestPermission(); if (izin !== 'granted') return izin === 'denied' ? 'yasak' : 'kapali';
  try { await abone(); return 'acik'; } catch (h) { console.warn(h); throw h.message === 'BAGLANTI' ? h : new Error('ITME_OLMADI'); }
}
// Açılışta: tarayıcı adresi yenilediyse ya da başka hesaba geçildiyse sunucuya yeniden yaz (en az haftada bir)
export async function itmeTazele() {
  if (!olur() || !kayit.itme || !kayit.profil || Notification.permission !== 'granted') return;
  try { const s = await (await kur()).pushManager.getSubscription(); if (s?.endpoint !== kayit.itme.uc || kayit.itme.kim !== kayit.profil || Date.now() - kayit.itme.an > 6048e5) await abone(); } catch (h) { console.warn(h); }
}
if (olur()) navigator.serviceWorker.addEventListener('message', e => { if (typeof e.data?.yol === 'string') kanca.yol?.(e.data.yol); });

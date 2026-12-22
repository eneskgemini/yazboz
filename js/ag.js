import { SUNUCU, ANAHTAR } from './ayar.js?v=4';

const yerel = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const KOK = yerel ? location.origin : SUNUCU;

// Telefonun saati şaşmış olabilir; sunucu saatini en kısa gidiş dönüşten hesaplıyoruz
let fark = 0, enIyi = Infinity;
export const simdi = () => Date.now() + fark;

const bekle = ms => new Promise(r => setTimeout(r, ms));

export async function cagir(islev, veri, tekrar = 0, jeton = null) {
  const t0 = performance.now(), d0 = Date.now();
  const kes = new AbortController(), z = setTimeout(() => kes.abort(), 8000);
  try {
    const y = await fetch(`${KOK}/rest/v1/rpc/${islev}`, {
      method: 'POST', signal: kes.signal,
      headers: { 'Content-Type': 'application/json', apikey: ANAHTAR, ...(jeton && { Authorization: `Bearer ${jeton}` }) },
      body: JSON.stringify(veri),
    });
    const j = y.status === 204 ? null : await y.json();
    if (!y.ok) throw Object.assign(new Error(j?.message || 'HATA'), { kural: y.status < 500 });
    const yol = performance.now() - t0, s = j?.durum?.simdi ?? j?.profil?.simdi ?? j?.simdi;
    if (s && yol < enIyi * 1.15) { fark = s - (d0 + yol / 2); enIyi = Math.min(enIyi, yol); }
    return j;
  } catch (h) {
    if (h.kural) throw h;
    if (tekrar > 0) { await bekle(500); return cagir(islev, veri, tekrar - 1, jeton); }
    throw new Error('BAGLANTI');
  } finally { clearTimeout(z); }
}

// Masada bir şey değişince sunucu haber verir. Haber gelmezse oyun zaten aralıklarla soruyor.
let istemci, kanal, kisiKanal;
async function baglan() {
  const { RealtimeClient } = await import('./realtime.js');
  return istemci ??= new RealtimeClient(`${KOK.replace(/^http/, 'ws')}/realtime/v1`, { params: { apikey: ANAHTAR } });
}
// Arkadaş isteği, odaya çağrılma gibi kişiye özel haberler
export async function kisiDinle(id, haber) {
  try {
    await baglan(); if (kisiKanal) istemci.removeChannel(kisiKanal);
    kisiKanal = istemci.channel(`kisi-${id}`).on('broadcast', { event: 'haber' }, haber).subscribe();
  } catch { /* yoklama yeterli */ }
}
// Google'dan gelen kimliği Supabase oturumuna çevirir
export async function girisYap(saglayici, id_token, nonce) {
  const y = await fetch(`${KOK}/auth/v1/token?grant_type=id_token`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: ANAHTAR }, body: JSON.stringify({ provider: saglayici, id_token, nonce }) });
  const j = await y.json(); if (!y.ok) throw new Error('Giriş yapılamadı. Biraz sonra tekrar dene.');
  return { jeton: j.access_token, ad: j.user?.user_metadata?.full_name || j.user?.user_metadata?.name || '' };
}
export async function dinle(kod, haber, laf) {
  birak();
  try {
    await baglan();
    kanal = istemci.channel(`masa-${kod}`, { config: { broadcast: { self: false } } })
      .on('broadcast', { event: 'degisti' }, m => haber(m.payload?.s ?? 0))
      .on('broadcast', { event: 'laf' }, m => laf(m.payload))
      .subscribe();
  } catch { /* yoklama yeterli */ }
}
export function birak() {
  if (kanal) { istemci.removeChannel(kanal); kanal = null; }
}

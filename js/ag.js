import { SUNUCU, ANAHTAR } from './ayar.js?v=35';

const yerel = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const KOK = yerel ? location.origin : SUNUCU;

// Telefonun saati şaşmış olabilir; sunucu saatini en kısa gidiş dönüşten hesaplıyoruz
let fark = 0, enIyi = Infinity;
export const simdi = () => Date.now() + fark;

const bekle = ms => new Promise(r => setTimeout(r, ms));

export async function cagir(islev, veri, tekrar = 0) {
  const t0 = performance.now(), d0 = Date.now();
  const kes = new AbortController(), z = setTimeout(() => kes.abort(), 8000);
  try {
    const y = await fetch(`${KOK}/rest/v1/rpc/${islev}`, {
      method: 'POST', signal: kes.signal,
      headers: { 'Content-Type': 'application/json', apikey: ANAHTAR },
      body: JSON.stringify(veri),
    });
    const j = y.status === 204 ? null : await y.json();
    if (!y.ok) throw Object.assign(new Error(j?.message || 'HATA'), { kural: y.status < 500 });
    const yol = performance.now() - t0, s = j?.durum?.simdi ?? j?.profil?.simdi ?? j?.simdi;
    if (s && yol < enIyi * 1.15) { fark = s - (d0 + yol / 2); enIyi = Math.min(enIyi, yol); }
    return j;
  } catch (h) {
    if (h.kural) throw h;
    if (tekrar > 0) { await bekle(500); return cagir(islev, veri, tekrar - 1); }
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
// Google'dan gelen kimliği sunucuda doğrulatıp oyunun profiline bağlar
export async function girisYap(saglayici, id_token, nonce, anahtar) {
  let y, j;
  try { y = await fetch(`${KOK}/functions/v1/giris`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: ANAHTAR }, body: JSON.stringify({ saglayici, id_token, nonce, anahtar }) }); j = await y.json(); }
  catch { throw new Error('BAGLANTI'); }
  if (!y.ok) throw new Error(j?.message || 'GIRIS_YOK');
  return j;
}
export async function dinle(kod, haber, laf, at) {
  birak();
  try {
    await baglan();
    kanal = istemci.channel(`masa-${kod}`, { config: { broadcast: { self: false } } })
      .on('broadcast', { event: 'degisti' }, m => haber(m.payload?.s ?? 0))
      .on('broadcast', { event: 'laf' }, m => laf(m.payload))
      .on('broadcast', { event: 'at' }, m => at(m.payload))
      .subscribe();
  } catch { /* yoklama yeterli */ }
}
export function birak() {
  if (kanal) { istemci.removeChannel(kanal); kanal = null; }
}

// Bütün sesler tarayıcıda üretilir: bardak şıngırtısı, taş tıkırtısı, kalem
let c, ana, kapali = false;
try { kapali = localStorage.getItem('yazboz-ses') === '0'; } catch {}

export const sesAcik = () => !kapali;
export function sesDegistir() {
  kapali = !kapali;
  try { localStorage.setItem('yazboz-ses', kapali ? '0' : '1'); } catch {}
  if (!kapali) uyan().then(cin); else sus();
}
// Telefon ekran kapanınca ya da başka uygulama araya girince sesi uyutur (iPhone'da 'interrupted').
// Uyanınca true döner; hiç uyanmıyorsa bir sonraki dokunuşta ses motoru baştan kurulur.
let bozuk = false;
export async function uyan() {
  if (kapali) return false;
  try {
    if (!c || c.state === 'closed' || bozuk) {
      c?.close().catch(() => {}); bozuk = false;
      c = new (window.AudioContext || window.webkitAudioContext)();
      ana = c.createGain(); ana.gain.value = .5; ana.connect(c.destination);
    }
    if (c.state === 'running') return true;
    const bu = c;
    await Promise.race([bu.resume().catch(() => {}), new Promise(t => setTimeout(t, 400))]);
    if (bu.state === 'running') return true;
    if (bu === c && navigator.userActivation?.isActive !== false) bozuk = true;
  } catch {}
  return false;
}
function ton(f, t, sure, guc, tip = 'sine') {
  const o = c.createOscillator(), g = c.createGain();
  o.type = tip; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(guc, t + .003);
  g.gain.exponentialRampToValueAtTime(.0001, t + sure);
  o.connect(g).connect(ana); o.start(t); o.stop(t + sure + .02);
}
function hisirti(t, sure, f, guc) {
  const n = Math.floor(c.sampleRate * sure), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
  const s = c.createBufferSource(), p = c.createBiquadFilter(), g = c.createGain();
  s.buffer = b; p.type = 'bandpass'; p.frequency.value = f; p.Q.value = 1.1; g.gain.value = guc;
  s.connect(p).connect(g).connect(ana); s.start(t);
}
const cal = f => (...a) => {
  if (kapali || !c) return;
  if (c.state === 'running') return f(c.currentTime + .01, ...a);
  const t = performance.now(); uyan().then(ok => { if (ok && performance.now() - t < 250) f(c.currentTime + .01, ...a); });
};

const cam = (t, taban, guc) => { for (const [k, s, g] of [[1, .9, 1], [2.73, .6, .55], [5.2, .35, .3], [8.1, .16, .2]]) ton(taban * k, t, s, guc * g); };
export const cin = cal((t, i = 0) => cam(t, [1180, 1320, 1240, 1410][i % 4], .16));
export const dogruSesi = cal(t => { cam(t, 1180, .16); cam(t + .13, 1575, .18); });
export const yanlisSesi = cal(t => { ton(170, t, .22, .3, 'triangle'); ton(120, t + .05, .3, .25, 'triangle'); });
export const kalem = cal(t => { hisirti(t, .13, 3200, .22); hisirti(t + .12, .2, 2600, .2); });
export const tik = cal(t => { hisirti(t, .02, 1900, .7); ton(820, t, .04, .1, 'triangle'); });
// Menü ve düğme dokunuşu: kısa, yumuşak, tiz tarafı olmayan bir "pıt"
export const dokun = cal((t, yukari) => {
  const o = c.createOscillator(), g = c.createGain(), p = c.createBiquadFilter();
  p.type = 'lowpass'; p.frequency.value = 1100; o.type = 'sine';
  o.frequency.setValueAtTime(yukari ? 330 : 470, t); o.frequency.exponentialRampToValueAtTime(yukari ? 560 : 290, t + .06);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + .13);
  o.connect(p).connect(g).connect(ana); o.start(t); o.stop(t + .15);
});
export const tas = cal((t, k = 1) => { hisirti(t, .03, 1500, .95 * k); ton(540, t, .06, .17 * k, 'triangle'); ton(250, t, .09, .15 * k, 'triangle'); });
export const vin = cal(t => hisirti(t, .3, 760, .2));
export const bitis = cal(t => { [0, .14, .3, .52].forEach((x, i) => cam(t + x, [1180, 1320, 1575, 1770][i], .15)); });

// Laflar yalnız kayıtlı seslerden çalar; telefonun kendi okuyucusu hiç kullanılmaz.
const kayitlar = new Map();
let konusan, oynatici, sonKonus = 0;
const coz = b => new Promise((r, j) => c.decodeAudioData(b, r, j)?.catch?.(j));
async function kayitAl(no) {
  if (!kayitlar.has(no)) kayitlar.set(no, fetch(`ses/${no}.mp3`).then(y => { if (!y.ok) throw 0; return y.arrayBuffer(); }).catch(() => { kayitlar.delete(no); return null; }));
  const b = await kayitlar.get(no);
  if (b instanceof ArrayBuffer && c) { const a = await coz(b.slice(0)); kayitlar.set(no, a); return a; }
  return b;
}
export function lafHazirla(adet) { for (let i = 1; i <= adet; i++) kayitAl(i).catch(() => {}); }
function sus() { try { konusan?.stop(); } catch {} oynatici?.pause(); }
export async function konus(no) {
  if (kapali) return;
  const bu = ++sonKonus, [ok, a] = await Promise.all([uyan(), kayitAl(no).catch(() => null)]);
  if (kapali || bu !== sonKonus) return;
  sus();
  if (ok && a?.duration) {
    konusan = c.createBufferSource(); konusan.buffer = a; konusan.connect(c.destination); konusan.start();
  } else {   // ses motoru uyanmadıysa aynı kaydı sıradan oynatıcı çalar
    oynatici ??= new Audio(); oynatici.src = `ses/${no}.mp3`; oynatici.play().catch(() => {});
  }
}

// Bütün sesler tarayıcıda üretilir: bardak şıngırtısı, taş tıkırtısı, kalem
let c, ana, kapali = false;
try { kapali = localStorage.getItem('yazboz-ses') === '0'; } catch {}

export const sesAcik = () => !kapali;
export const calabilir = () => kapali || c?.state === 'running';   // kapalıysa beklenecek ses de yok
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
// Kâğıtta ileri geri giden kalem: ms boyunca, her gidiş geliş ayrı bir fırça sesi
export const karala = cal((t, ms = 1000, guc = .5, adim = 82) => {
  const n = Math.ceil(c.sampleRate * ms / 1000), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let y = 0;
  for (let i = 0; i < n; i++) { y = y * .35 + (Math.random() * 2 - 1) * .65; d[i] = y; }
  const s = c.createBufferSource(), p = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; p.type = 'bandpass'; p.Q.value = .8; g.gain.setValueAtTime(0, t);
  for (let i = 0, k = 0; i < ms - 20; k++) {
    const u = adim * (.8 + Math.random() * .4), a = t + i / 1000, z = Math.min(ms, i + u) / 1000 + t;
    p.frequency.setValueAtTime(k % 2 ? 3300 : 2300, a); g.gain.linearRampToValueAtTime(guc * (.75 + Math.random() * .25), a + (z - a) * .45); g.gain.linearRampToValueAtTime(guc * .12, z); i += u;
  }
  g.gain.linearRampToValueAtTime(0, t + ms / 1000 + .03); s.connect(p).connect(g).connect(ana); s.start(t);
});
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
// Onay: iki tahta çubuk notası, ikincisi daha tiz
const cubuk = (f, t, g) => { ton(f, t, .42, g); ton(f * 3.93, t, .07, g * .22); ton(f / 2, t, .2, g * .3); };
export const ocak = cal(t => { for (let i = 0; i < 6; i++) hisirti(t + i * .05, .12, 5200 - i * 260, .16 - i * .02); cam(t + .05, 1320, .13); cam(t + .17, 1660, .09); });   // buhar tıslar, bardak çınlar
export const onay = cal(t => { cubuk(587, t, .26); cubuk(880, t + .12, .3); });
// Fırlatılan eşyanın çarpması: 1 domates, 2 yumurta, 3 terlik, 4 kaşık, 5 gül
export const carp = cal((t, ne) => {
  if (ne === 1 || ne === 2) {   // vıcık
    if (ne === 2) [0, .018, .04].forEach((x, i) => { hisirti(t + x, .016, 3400 - i * 500, .7); });
    const b = t + (ne === 2 ? .03 : 0); hisirti(b, .09, 620, 1.1); hisirti(b + .05, .2, 380, .85); hisirti(b + .13, .12, 900, .3);
    const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(210, b); o.frequency.exponentialRampToValueAtTime(62, b + .16); g.gain.setValueAtTime(.5, b); g.gain.exponentialRampToValueAtTime(.0001, b + .22); o.connect(g).connect(ana); o.start(b); o.stop(b + .24);
  } else if (ne === 3) { hisirti(t, .035, 1300, 1.5); hisirti(t + .012, .07, 700, .9); ton(150, t, .12, .45, 'triangle'); }   // şak
  else if (ne === 4) { [[2350, .5, .13], [3720, .34, .08], [5480, .2, .05]].forEach(([f, s, g]) => ton(f * (.97 + Math.random() * .06), t, s, g)); hisirti(t, .012, 4200, .5); }
  else if (ne === 6) { hisirti(t, .03, 1500, 1.3); ton(540, t, .06, .26, 'triangle'); ton(1240, t, .03, .12, 'triangle'); }   // okey taşı tıkı
  else if (ne === 7) { hisirti(t, .045, 1900, 1.5); hisirti(t + .02, .08, 620, 1.2); hisirti(t + .13, .04, 2300, .55); ton(120, t, .1, .35, 'triangle'); }   // hamsi şaplağı
  else if (ne === 8) { hisirti(t, .02, 2600, 2); ton(260, t, .05, .4, 'triangle'); for (let i = 0; i < 9; i++) hisirti(t + .03 + i * .035, .09, 2100 - i * 170 + Math.random() * 300, .75 - i * .06); }   // balon patlar, su saçılır
  else if (ne === 9) { [[392, 1.1, .34], [523, .9, .2], [1046, .7, .16], [1712, .45, .1], [2630, .25, .07]].forEach(([f, s, g]) => ton(f, t, s, g)); hisirti(t, .02, 1700, 1.1); }   // tava
  else if (ne === 10) { hisirti(t, .11, 480, 1.5); hisirti(t + .06, .22, 300, 1.1); hisirti(t + .16, .2, 760, .35); ton(95, t, .16, .5, 'sine'); }   // krema
  else [784, 988, 1175].forEach((f, i) => ton(f, t + i * .085, .5, .13));
});
export const yirt = cal(t => { for (let i = 0; i < 13; i++) hisirti(t + i * .024 + Math.random() * .01, .05, 1900 + i * 190, .16 + i * .016); hisirti(t + .3, .16, 2300, .12); });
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

// Yalnız bildirim gösterir; hiçbir dosyayı saklamaz
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let v = {}; try { v = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(v.baslik || 'Yazboz', { body: v.yazi || '', tag: v.tur || 'yazboz', renotify: true, lang: 'tr', icon: 'gorsel/simge-192.png', badge: 'gorsel/cay-beyaz.png', data: { yol: v.yol || '' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const y = e.notification.data?.yol, yol = /^\?[\w=&]*$/.test(y) ? y : '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async l => {
    const c = l.find(x => new URL(x.url).pathname.replace(/index\.html$/, '') === new URL(self.registration.scope).pathname);
    if (c) { await c.focus().catch(() => {}); return c.postMessage({ yol }); }
    return self.clients.openWindow(self.registration.scope + yol);
  }));
});

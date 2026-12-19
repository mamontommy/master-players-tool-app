// Notifiche push "tocca a te". Il service worker generato lo importa (vite.config.ts, workbox.importScripts).
// I testi arrivano già tradotti con il messaggio.

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data?.json() ?? {};
  } catch {
    // messaggio illeggibile: una notifica va mostrata comunque (altrimenti iPhone revoca il permesso)
  }
  event.waitUntil(
    self.registration.showNotification(data.title || 'MaP tool', {
      body: data.body || '',
      tag: data.tag,
      renotify: Boolean(data.tag),
      icon: new URL('pwa-192x192.png', self.registration.scope).href,
      data: { path: data.path || '' },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const scope = self.registration.scope;
  const wanted = new URL(event.notification.data?.path || '', scope).href;
  event.waitUntil(openApp(wanted.startsWith(scope) ? wanted : scope));
});

// Se l'app è già aperta la si porta davanti com'è: ricaricarla farebbe perdere quello che si sta scrivendo.
async function openApp(url) {
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const open =
    windows.find((client) => client.url === url) ??
    windows.find((client) => client.url.startsWith(self.registration.scope));
  return open ? open.focus() : self.clients.openWindow(url);
}

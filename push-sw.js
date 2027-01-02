// Ciò che il service worker generato non fa da solo: lo importa (vite.config.ts, workbox.importScripts).

// Le scritture non passano da qui (B555). Il service worker non le tocca, ma il browser gliele chiede lo stesso: se in
// quel momento la pagina si chiude o si ricarica, la scrittura non parte più, nemmeno con `keepalive`
// (src/lib/leavingFetch.ts). Dove `addRoutes` non c'è o rifiuta, tutto resta come prima.
const WRITES = ['POST', 'PATCH', 'PUT', 'DELETE'];

self.addEventListener('install', (event) => {
  event
    .addRoutes?.(WRITES.map((requestMethod) => ({ condition: { requestMethod }, source: 'network' })))
    .catch(() => undefined);
});

// Notifiche push "tocca a te". I testi arrivano già tradotti con il messaggio.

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

/* Service worker do Rumo 2027: só recebe e mostra os avisos (não guarda cache do site). */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { corpo: e.data && e.data.text() }; }
  const titulo = d.titulo || "Rumo 2027";
  e.waitUntil(
    self.registration.showNotification(titulo, {
      body: d.corpo || "",
      tag: d.tag,
      icon: new URL("icone-192.png", self.registration.scope).href,
      badge: new URL("icone-badge.png", self.registration.scope).href,
      data: { url: d.url || "/" },
    }),
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  let alvo = new URL(String(e.notification.data && e.notification.data.url || "/").replace(/^\/+/, ""), self.registration.scope).href;
  // só abre páginas do próprio site
  if (new URL(alvo).origin !== self.location.origin) alvo = self.registration.scope;
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((abertas) => {
      for (const c of abertas) {
        if ("focus" in c) { c.navigate(alvo); return c.focus(); }
      }
      return self.clients.openWindow(alvo);
    }),
  );
});

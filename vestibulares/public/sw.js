/*
 * Service worker do Rumo 2027.
 *  - Avisos: recebe e mostra as notificações (push).
 *  - Offline: guarda as páginas, os arquivos do site e os dados do Sisu neste
 *    aparelho, para o site abrir mesmo sem internet. Nada sai do aparelho; as
 *    rotas /api (avisos) nunca são guardadas.
 */
const VERSAO = "rumo-v1";
const PAGINAS = ["", "minhas-inscricoes/", "inscricoes/", "documentos/", "vestibulares/", "calendario/", "avisos/", "chances/", "outros-cursos/", "outros-cursos/cursos/", "outros-cursos/faculdades/", "outros-cursos/minha-lista/", "outros-cursos/notas-de-corte/", "outros-cursos/prouni/", "outros-cursos/usp/", "plano-sisu/", "plano-prouni/", "bolsas/", "vagas-olimpicas/", "concursos/", "resultados/", "aprovacoes/", "sisu/", "prouni/", "faculdades/", "simulados/", "valores/", "ajustes/"];
const DADOS = ["data/sisu-tech.json", "data/outros-usp.json", "manifest.webmanifest", "icone-192.png"];

const url = (p) => new URL(p, self.registration.scope).href;

/** Os arquivos de versões antigas do site vão se acumulando: guarda só os mais recentes. */
async function aparar(cache) {
  const estaticos = (await cache.keys()).filter((r) => r.url.includes("/_next/static/"));
  for (const r of estaticos.slice(0, Math.max(0, estaticos.length - 400))) await cache.delete(r);
}

/** Baixa a página e os arquivos de que ela precisa (scripts e estilos). */
async function guardarPagina(cache, p) {
  const r = await fetch(url(p), { cache: "no-cache" });
  if (!r.ok) return;
  const html = await r.clone().text();
  await cache.put(url(p), r);
  const arquivos = new Set(html.match(/[^"'\s()]*\/_next\/static\/[^"'\s()]+/g) || []);
  await Promise.all([...arquivos].map(async (a) => {
    const u = new URL(a.replace(/\\u0026/g, "&"), self.registration.scope);
    if (u.origin !== self.location.origin || (await cache.match(u.href))) return;
    try { const ra = await fetch(u.href); if (ra.ok) await cache.put(u.href, ra); } catch { /* tenta na próxima */ }
  }));
}

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const cache = await caches.open(VERSAO);
    await Promise.all([...PAGINAS.map((p) => guardarPagina(cache, p).catch(() => {})), ...DADOS.map((d) => cache.add(url(d)).catch(() => {}))]);
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSAO) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin || u.pathname.includes("/api/")) return;

  // arquivos com hash no nome nunca mudam: cache primeiro
  if (u.pathname.includes("/_next/static/")) {
    e.respondWith(caches.open(VERSAO).then(async (c) => (await c.match(req)) || fetch(req).then((r) => {
      if (r.ok) e.waitUntil(c.put(req, r.clone()).then(() => aparar(c)));
      return r;
    })));
    return;
  }
  // dados do Sisu: a versão nova primeiro (um corte corrigido tem que aparecer já). Internet lenta ou fora: a guardada
  if (u.pathname.endsWith(".json")) {
    e.respondWith(caches.open(VERSAO).then(async (c) => {
      const guardado = await c.match(req, { ignoreSearch: true });
      const rede = fetch(req).then((r) => { if (r.ok) c.put(u.origin + u.pathname, r.clone()); return r; });
      if (!guardado) return rede;
      e.waitUntil(rede.catch(() => {}));
      const espera = new Promise((ok) => setTimeout(() => ok(guardado), 4000));
      return Promise.race([rede.then((r) => (r.ok ? r : guardado), () => guardado), espera]);
    }));
    return;
  }
  // páginas e o resto: rede primeiro (sempre a versão nova); sem internet, a guardada
  e.respondWith((async () => {
    const c = await caches.open(VERSAO);
    try {
      const r = await fetch(req);
      if (r.ok && (req.mode === "navigate" || u.searchParams.has("_rsc") || u.pathname.endsWith(".txt"))) c.put(req.mode === "navigate" ? u.origin + u.pathname : req, r.clone()); // a página é a mesma com qualquer filtro
      return r;
    } catch (erro) {
      const guardado = (await c.match(req)) || (req.mode === "navigate" ? (await c.match(u.origin + u.pathname, { ignoreSearch: true })) || (await c.match(url(""))) : undefined);
      if (guardado) return guardado;
      throw erro;
    }
  })());
});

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

const a = "vanguard-calendar-v1", r = [
  "/",
  "/index.html",
  "/static/css/main.css",
  "/static/js/main.js",
  "/manifest.json"
];
self.addEventListener("install", (e) => {
  console.log("[Service Worker] Instalando..."), e.waitUntil(
    caches.open(a).then((i) => (console.log("[Service Worker] Archivos en caché"), i.addAll(r))).catch((i) => {
      console.error("[Service Worker] Error al cachear archivos:", i);
    })
  ), self.skipWaiting();
});
self.addEventListener("activate", (e) => (console.log("[Service Worker] Activando..."), e.waitUntil(
  caches.keys().then((i) => Promise.all(
    i.map((o) => {
      if (o !== a)
        return console.log("[Service Worker] Eliminando caché antigua:", o), caches.delete(o);
    })
  ))
), self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.method === "GET") {
    if (e.request.url.includes("/api/")) {
      e.respondWith(fetch(e.request));
      return;
    }
    e.request.url.startsWith(self.location.origin) && e.respondWith(
      fetch(e.request).then((i) => {
        if (i && i.status === 200) {
          const o = i.clone();
          caches.open(a).then((n) => {
            n.put(e.request, o);
          });
        }
        return i;
      }).catch(() => caches.match(e.request).then((i) => i || (e.request.mode === "navigate" ? caches.match("/index.html") : new Response("Offline - Recurso no disponible", {
        status: 503,
        statusText: "Service Unavailable",
        headers: new Headers({
          "Content-Type": "text/plain"
        })
      }))))
    );
  }
});
self.addEventListener("push", (e) => {
  console.log("[Service Worker] Push recibido:", e);
  let i = {
    title: "Vanguard Calendar",
    body: "Nueva notificación",
    icon: "/icon-192x192.png",
    badge: "/icon-96x96.png",
    tag: "default",
    requireInteraction: !1
  };
  if (e.data)
    try {
      i = e.data.json(), console.log("[Service Worker] Datos recibidos:", i);
    } catch (n) {
      console.log("[Service Worker] Error al parsear datos:", n), i.body = e.data.text();
    }
  const o = {
    body: i.body || i.mensaje || "Nueva notificación",
    icon: i.icon || "/icon-192x192.png",
    badge: i.badge || "/icon-96x96.png",
    tag: i.tag || i.relacionado_id || "default",
    requireInteraction: i.requireInteraction || !1,
    data: {
      url: i.url || "/",
      relacionado_tipo: i.relacionado_tipo,
      relacionado_id: i.relacionado_id,
      notificacion_id: i.notificacion_id
    },
    actions: [
      {
        action: "open",
        title: "Abrir",
        icon: "/icon-96x96.png"
      },
      {
        action: "close",
        title: "Cerrar",
        icon: "/icon-96x96.png"
      }
    ],
    vibrate: [200, 100, 200],
    timestamp: Date.now()
  };
  console.log("[Service Worker] Mostrando notificación con opciones:", o), e.waitUntil(
    self.registration.showNotification(i.title || i.titulo || "Vanguard Calendar", o).then(() => {
      console.log("[Service Worker] Notificación mostrada exitosamente");
    }).catch((n) => {
      console.error("[Service Worker] Error al mostrar notificación:", n);
    })
  );
});
self.addEventListener("notificationclick", (e) => {
  if (console.log("[Service Worker] Notificación clickeada:", e), e.notification.close(), e.action === "close")
    return;
  let i = "/dashboard";
  if (e.notification.data) {
    const { relacionado_tipo: o, relacionado_id: n } = e.notification.data;
    o === "tarea" ? i = `/tareas?id=${n}` : o === "evento" ? i = `/calendario?id=${n}` : e.notification.data.url && (i = e.notification.data.url);
  }
  e.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: !0 }).then((o) => {
      for (let n = 0; n < o.length; n++) {
        const t = o[n];
        if (t.url.includes(self.location.origin) && "focus" in t)
          return t.focus().then(() => t.navigate(i));
      }
      if (clients.openWindow)
        return clients.openWindow(i);
    })
  );
});
self.addEventListener("notificationclose", (e) => {
  console.log("[Service Worker] Notificación cerrada:", e);
});
self.addEventListener("sync", (e) => {
  console.log("[Service Worker] Sincronización en segundo plano:", e), e.tag === "sync-notifications" && e.waitUntil(
    // Aquí podrías sincronizar notificaciones pendientes
    Promise.resolve()
  );
});
self.addEventListener("message", (e) => {
  console.log("[Service Worker] Mensaje recibido:", e.data);
});

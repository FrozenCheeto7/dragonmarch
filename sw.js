// Shows alerts, and keeps the red number on the icon. It doesn't store the game, so updates always come through.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
const box = async (v) => { const c = await caches.open("alerts"); if (v) return c.put("count", new Response(JSON.stringify(v))); const r = await c.match("count"); return r ? r.json() : { n: 0, tags: [] }; };
self.addEventListener("push", (e) => e.waitUntil((async () => {
  let m = {}; try { m = e.data.json(); } catch {}
  await self.registration.showNotification(m.title || "Dragonmarch", { body: m.body || "", tag: m.tag, renotify: !!m.tag, icon: "icon-512.png", data: { game: m.game || "" } });
  if (m.tag === "test" || !navigator.setAppBadge) return;
  const b = await box(); if (!b.tags.includes(m.tag)) b.tags.push(m.tag); await box(b); await navigator.setAppBadge(b.n + b.tags.length);
})()));
self.addEventListener("message", (e) => { if (e.data && "count" in e.data) e.waitUntil(box({ n: e.data.count, tags: [] })); });
self.addEventListener("notificationclick", (e) => { e.notification.close(); const g = e.notification.data.game; e.waitUntil((async () => {
  const l = await self.clients.matchAll({ type: "window", includeUncontrolled: true }); if (l[0]) { l[0].postMessage({ game: g }); return l[0].focus(); }
  return self.clients.openWindow("./" + (g ? "?g=" + g : ""));
})()); });

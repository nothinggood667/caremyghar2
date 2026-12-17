/* CareMyGhar Service Worker (sw.js)
   Handles Chrome Tray Notifications & Push Events */

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let title = "CareMyGhar";
  let body = "You have a new update on CareMyGhar.";
  let targetUrl = "/";

  try {
    const data = event.data ? event.data.json() : {};
    if (data.notification) {
      title = data.notification.title || title;
      body = data.notification.body || body;
    }
    if (data.data && data.data.url) {
      targetUrl = data.data.url;
    }
  } catch (e) {
    // Fallback if payload is plain text
    if (event.data) {
      body = event.data.text() || body;
    }
  }

  event.waitUntil(
    self.registration.showNotification(title, {
      body: body,
      icon: "./logo.png",
      badge: "./logo.png",
      tag: "caremyghar-push-" + Date.now(),
      vibrate: [200, 100, 200],
      requireInteraction: false,
      data: { url: targetUrl }
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "/";

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ("focus" in client) {
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
      })
  );
});

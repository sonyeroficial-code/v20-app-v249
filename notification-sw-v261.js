'use strict';

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

function valueFrom(payload, key, fallback) {
  var notification = payload && payload.notification || {};
  var data = payload && payload.data || {};
  return notification[key] || data[key] || payload && payload[key] || fallback;
}

function optionsFrom(payload) {
  var data = payload && payload.data || {};
  var body = String(valueFrom(payload, 'body', data.message || data.text || 'Tienes un nuevo movimiento.'));
  var id = String(data.transferId || data.transfer_id || data.id || payload && payload.fcmMessageId || Date.now());
  return {
    body: body,
    icon: String(data.icon || '/assets/icons/icon-192x192.png'),
    badge: String(data.badge || '/assets/icons/icon-96x96.png'),
    tag: 'yape-pago-' + id,
    renotify: true,
    silent: data.sound === 'false' || data.sound === false,
    vibrate: data.sound === 'false' || data.sound === false ? [] : [160, 70, 160],
    data: {
      url: data.url || '/home?movimientos=1',
      payment: data,
      transferId: id
    }
  };
}

self.addEventListener('push', function (event) {
  var payload = {};
  if (event.data) {
    try { payload = event.data.json(); }
    catch (_) { payload = { body: event.data.text() }; }
  }
  var title = String(valueFrom(payload, 'title', 'Yape · Confirmación de Pago'));
  event.waitUntil(self.registration.showNotification(title, optionsFrom(payload)));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var target = event.notification.data && event.notification.data.url || '/home?movimientos=1';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (windows) {
    for (var index = 0; index < windows.length; index += 1) {
      var client = windows[index];
      if (typeof client.navigate === 'function') {
        return client.navigate(target).then(function () { return client.focus(); }).catch(function () { return client.focus(); });
      }
      if (typeof client.focus === 'function') return client.focus();
    }
    return self.clients.openWindow ? self.clients.openWindow(target) : null;
  }));
});

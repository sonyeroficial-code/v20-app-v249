'use strict';

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

function dataFrom(payload) {
  return payload && payload.data && typeof payload.data === 'object' ? payload.data : {};
}

function rawBody(payload) {
  var notification = payload && payload.notification || {};
  var data = dataFrom(payload);
  return String(notification.body || data.body || data.message || data.text || payload && payload.body || '').trim();
}

function compactAmount(value) {
  var match = String(value == null ? '' : value).match(/-?\d+(?:[.,]\d+)?/);
  var number = Number(match ? match[0].replace(',', '.') : NaN);
  if (!Number.isFinite(number)) return String(value || '').trim();
  return number.toLocaleString('es-PE', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function paymentBody(payload) {
  var data = dataFrom(payload);
  var raw = rawBody(payload);
  var name = String(data.fromName || data.sender_name || data.name || '').replace(/\s+/g, ' ').trim();
  var amount = data.amount != null ? data.amount : data.monto;
  var simulated = raw.match(/Movimiento\s+simulado\s*:\s*(.*?)\s*[·|-]\s*S\/\s*([0-9.,]+)/i);
  if (simulated) {
    if (!name) name = simulated[1].trim();
    if (amount == null || amount === '') amount = simulated[2];
  }
  var code = String(data.code3 || data.code || data.securityCode || data.op8 || data.operation || data.transferId || '')
    .replace(/\D/g, '').slice(-3);
  if (name && amount != null && amount !== '') {
    return name + ' te envió un pago por S/ ' + compactAmount(amount) + '.' +
      (code ? ' El cód. de seguridad es: ' + code : '');
  }
  return raw || 'Tienes un nuevo movimiento.';
}

function notificationOptions(payload) {
  var data = dataFrom(payload);
  var id = String(data.transferId || data.transfer_id || data.id || payload && payload.fcmMessageId || Date.now());
  var silent = data.sound === 'false' || data.sound === false;
  return {
    body: paymentBody(payload),
    icon: String(data.icon || '/assets/icons/icon-192x192.png'),
    badge: String(data.badge || '/assets/icons/icon-96x96.png'),
    tag: 'yape-pago-' + id,
    renotify: true,
    silent: silent,
    vibrate: silent ? [] : [160, 70, 160],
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
  event.waitUntil(self.registration.showNotification('Yape · Confirmación de Pago', notificationOptions(payload)));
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

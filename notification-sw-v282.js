'use strict';

var OFFLINE_VERSION = 'v345';
var OFFLINE_CACHE = 'yapeton-offline-' + OFFLINE_VERSION;
var OFFLINE_MANIFEST = '/offline-assets.json';
var APP_FALLBACKS = ['/', '/index.html'];
var CORE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/offline-assets.json',
  '/styles-5GJI7OO5.css',
  '/polyfills-FFHMD2TL.js',
  '/main-V238-ADAPTACION-EMPRESAS.js',
  '/assets/icons/Icon.png',
  '/assets/icons/icon-192x192.png',
  '/assets/icons/icon-96x96.png'
];

function canStore(response) {
  return response && (response.ok || response.type === 'opaque');
}

async function storeOne(cache, url) {
  try {
    var canonicalRequest = new Request(url, { credentials: 'same-origin' });
    var networkUrl = new URL(url, self.location.origin);
    networkUrl.searchParams.set('__app_build', OFFLINE_VERSION);
    var networkRequest = new Request(networkUrl.href, {
      cache: 'no-store',
      credentials: 'same-origin'
    });
    var response = await fetch(networkRequest);
    if (!canStore(response)) return false;
    await cache.put(canonicalRequest, response.clone());
    return true;
  } catch (_) {
    return false;
  }
}

async function storeInBatches(cache, urls, required) {
  var unique = Array.from(new Set(urls));
  var failed = [];
  for (var index = 0; index < unique.length; index += 8) {
    var batch = unique.slice(index, index + 8);
    var results = await Promise.all(batch.map(function (url) {
      return storeOne(cache, url);
    }));
    results.forEach(function (saved, resultIndex) {
      if (!saved) failed.push(batch[resultIndex]);
    });
  }
  if (required && failed.length) {
    throw new Error('No se completó el caché offline: ' + failed.join(', '));
  }
  return failed;
}

async function cacheIsComplete(cache) {
  var required = Array.from(new Set(CORE_ASSETS));
  var manifestResponse = await cache.match(OFFLINE_MANIFEST, { ignoreSearch: true });
  if (!manifestResponse) return false;
  try {
    var manifest = await manifestResponse.clone().json();
    if (manifest && Array.isArray(manifest.assets)) required = required.concat(manifest.assets);
  } catch (_) {
    return false;
  }
  for (var index = 0; index < required.length; index += 1) {
    if (!await cache.match(required[index], { ignoreSearch: true })) return false;
  }
  return true;
}

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    var cache = await caches.open(OFFLINE_CACHE);
    var assets = CORE_ASSETS.slice();
    try {
      var response = await fetch(OFFLINE_MANIFEST, { cache: 'no-store' });
      var manifest = await response.json();
      if (manifest && Array.isArray(manifest.assets)) assets = assets.concat(manifest.assets);
    } catch (_) {}
    // La versión nueva solo puede activarse si toda la interfaz quedó guardada.
    await storeInBatches(cache, assets, true);
    if (!await cacheIsComplete(cache)) throw new Error('Caché offline incompleto');
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    var names = await caches.keys();
    var current = await caches.open(OFFLINE_CACHE);
    if (!await cacheIsComplete(current)) throw new Error('No se activa un caché incompleto');
    await Promise.all(names.map(function (name) {
      if (name !== OFFLINE_CACHE) return caches.delete(name);
      return Promise.resolve(false);
    }));
    await self.clients.claim();
  })());
});

function isRemoteService(url) {
  return /(?:supabase\.co|googleapis\.com|firebaseio\.com|api\.infobip\.com|resend\.com)$/i.test(url.hostname);
}

function isStaticRequest(request, url) {
  return request.destination === 'script' || request.destination === 'style' ||
    request.destination === 'image' || request.destination === 'font' ||
    request.destination === 'audio' || request.destination === 'manifest' ||
    /\.(?:js|css|svg|png|webp|jpe?g|gif|dat|json|mp3|woff2|webmanifest)$/i.test(url.pathname);
}

async function matchOlderCaches(request) {
  var names = await caches.keys();
  for (var index = names.length - 1; index >= 0; index -= 1) {
    var name = names[index];
    if (name === OFFLINE_CACHE || name.indexOf('yapeton-offline-') !== 0) continue;
    var cache = await caches.open(name);
    var cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
  }
  return null;
}

async function navigationResponse(request) {
  var cache = await caches.open(OFFLINE_CACHE);
  for (var index = 0; index < APP_FALLBACKS.length; index += 1) {
    var cached = await cache.match(APP_FALLBACKS[index], { ignoreSearch: true });
    if (cached) return cached;
  }
  for (var fallbackIndex = 0; fallbackIndex < APP_FALLBACKS.length; fallbackIndex += 1) {
    var older = await matchOlderCaches(APP_FALLBACKS[fallbackIndex]);
    if (older) return older;
  }
  try {
    var response = await fetch(request, { cache: 'no-store' });
    if (response && response.ok) await cache.put('/index.html', response.clone());
    return response;
  } catch (_) {
    return new Response('Sin conexión', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}

async function staticResponse(request) {
  var cache = await caches.open(OFFLINE_CACHE);
  var cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;
  var older = await matchOlderCaches(request);
  if (older) return older;
  try {
    var response = await fetch(request, { cache: 'no-store' });
    if (canStore(response)) await cache.put(request, response.clone());
    return response;
  } catch (_) {
    throw _;
  }
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  var url = new URL(request.url);
  if (isRemoteService(url)) return;
  if (request.mode === 'navigate') {
    event.respondWith(navigationResponse(request));
    return;
  }
  if (url.pathname === '/assets/app-version.json') return;
  if (isStaticRequest(request, url)) event.respondWith(staticResponse(request));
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

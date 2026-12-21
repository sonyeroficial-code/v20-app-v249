'use strict';

var OFFLINE_VERSION = 'v336';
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
  '/assets/firebase-v10-access-guard.js',
  '/assets/app-features-loader-v335.js',
  '/assets/supabase-users-transfer-contact-v238.js',
  '/assets/registered-user-autocomplete-v238.js',
  '/assets/firebase-v10-auth-loader-v334.js',
  '/assets/fcm-push-loader-v334.js',
  '/assets/home-animations-lazy-v334.js',
  '/assets/roboto-local-offline-v330.css',
  '/assets/Roboto-Local-Regular-v330.woff',
  '/assets/Roboto-Local-Bold-v330.woff',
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
    if (canStore(response)) await cache.put(canonicalRequest, response.clone());
  } catch (_) {}
}

async function storeInBatches(cache, urls) {
  var unique = Array.from(new Set(urls));
  for (var index = 0; index < unique.length; index += 6) {
    await Promise.all(unique.slice(index, index + 6).map(function (url) {
      return storeOne(cache, url);
    }));
  }
}

var warmingPromise = null;

function warmFullCache() {
  if (warmingPromise) return warmingPromise;
  warmingPromise = new Promise(function (resolve) {
    setTimeout(resolve, 30000);
  }).then(async function () {
    var cache = await caches.open(OFFLINE_CACHE);
    var assets = [];
    try {
      var response = await fetch(OFFLINE_MANIFEST, { cache: 'no-store' });
      var manifest = await response.json();
      if (manifest && Array.isArray(manifest.assets)) assets = manifest.assets;
    } catch (_) {}
    await storeInBatches(cache, assets);
    var names = await caches.keys();
    await Promise.all(names.map(function (name) {
      if (name.indexOf('yapeton-offline-') === 0 && name !== OFFLINE_CACHE) {
        return caches.delete(name);
      }
      return Promise.resolve(false);
    }));
  }).catch(function () {});
  return warmingPromise;
}

async function matchAcrossOfflineCaches(request, options) {
  var names = await caches.keys();
  var ordered = [OFFLINE_CACHE].concat(names.filter(function (name) {
    return name !== OFFLINE_CACHE && name.indexOf('yapeton-offline-') === 0;
  }));
  for (var index = 0; index < ordered.length; index += 1) {
    var cache = await caches.open(ordered[index]);
    var response = await cache.match(request, options);
    if (response) return { response: response, cacheName: ordered[index] };
  }
  return null;
}

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    var cache = await caches.open(OFFLINE_CACHE);
    await storeInBatches(cache, CORE_ASSETS);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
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

async function navigationResponse(request) {
  for (var index = 0; index < APP_FALLBACKS.length; index += 1) {
    var cached = await matchAcrossOfflineCaches(APP_FALLBACKS[index], { ignoreSearch: true });
    if (cached) return cached.response;
  }
  try {
    var response = await fetch(request, { cache: 'no-store' });
    var cache = await caches.open(OFFLINE_CACHE);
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
  var cached = await matchAcrossOfflineCaches(request, { ignoreSearch: true });
  if (cached) {
    if (cached.cacheName !== OFFLINE_CACHE) {
      try { await cache.put(request, cached.response.clone()); } catch (_) {}
    }
    return cached.response;
  }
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
    event.waitUntil(warmFullCache());
    event.respondWith(navigationResponse(request));
    return;
  }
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

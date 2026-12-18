(function () {
  'use strict';

  if (!/Android/i.test(navigator.userAgent) || window.__androidScreenThemeV153) return;
  window.__androidScreenThemeV153 = true;

  var meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
  }

  var lastColor = '';
  var timers = [];
  var routeColors = {
    '/': '#9000aa',
    '/home': '#9000aa',
    '/yapeo': '#4a1972',
    '/yapeo-editado': '#4a1972',
    '/cargando': '#4a1972',
    '/multiple': '#0d0120',
    '/cuenta': '#0a0020',
    '/qrcode': '#000000',
    '/dox': '#120019',
    '/servicestg': '#09090f',
    '/monto': '#ffffff',
    '/yapear': '#ffffff',
    '/bancos': '#ffffff',
    '/bancos-pago': '#ffffff',
    '/recargar': '#ffffff',
    '/recmonto': '#ffffff',
    '/recargado': '#ffffff',
    '/contactos': '#f4eef6',
    '/editable': '#f6f7fb',
    '/nuevo-numero': '#f6f7fb',
    '/config-app': '#f4f4f8',
    '/notificaciones': '#f4eef6',
    '/movimientos': '#f7f3f8'
  };

  function byteToHex(value) {
    return Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0');
  }

  function visibleColor(value) {
    if (!value || value === 'transparent') return '';
    var rgb = value.match(/rgba?\(\s*([\d.]+)[, ]+\s*([\d.]+)[, ]+\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/i);
    if (rgb) {
      if (rgb[4] != null && Number(rgb[4]) < 0.72) return '';
      return '#' + byteToHex(Number(rgb[1])) + byteToHex(Number(rgb[2])) + byteToHex(Number(rgb[3]));
    }
    var hex = value.match(/#[0-9a-f]{6}\b/i);
    if (hex) return hex[0].toLowerCase();
    var shortHex = value.match(/#[0-9a-f]{3}\b/i);
    if (!shortHex) return '';
    return '#' + shortHex[0][1] + shortHex[0][1] + shortHex[0][2] + shortHex[0][2] + shortHex[0][3] + shortHex[0][3];
  }

  function colorFromElement(element) {
    if (!element || element.nodeType !== 1) return '';
    var style = getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return '';
    var solid = visibleColor(style.backgroundColor);
    if (solid) return solid;
    if (style.backgroundImage && style.backgroundImage !== 'none') {
      var tokens = style.backgroundImage.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}/ig) || [];
      for (var index = 0; index < tokens.length; index += 1) {
        var gradientColor = visibleColor(tokens[index]);
        if (gradientColor) return gradientColor;
      }
    }
    return '';
  }

  function belongsToFloatingNotification(element) {
    if (!element || typeof element.closest !== 'function') return false;
    return !!element.closest('#yapetonSimToastV72, .yapeton-sim-toast-v72');
  }

  function colorAt(x, y) {
    var stack = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [];
    for (var index = 0; index < stack.length; index += 1) {
      var element = stack[index];
      if (element.id === 'splash') return '#742284';
      if (belongsToFloatingNotification(element)) continue;
      if (/^(HTML|BODY|APP-ROOT)$/i.test(element.tagName || '')) continue;
      var color = colorFromElement(element);
      if (color) return color;
    }
    return '';
  }

  function detectedScreenColor() {
    var width = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 1);
    var height = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 1);
    var y = Math.min(2, height - 1);
    var colors = [colorAt(width * 0.18, y), colorAt(width * 0.5, y), colorAt(width * 0.82, y)].filter(Boolean);
    if (colors.length) {
      var counts = {};
      colors.forEach(function (color) { counts[color] = (counts[color] || 0) + 1; });
      colors.sort(function (first, second) { return counts[second] - counts[first]; });
      return colors[0];
    }
    return routeColors[location.pathname] || '#742284';
  }

  function colorIsLight(color) {
    var red = parseInt(color.slice(1, 3), 16);
    var green = parseInt(color.slice(3, 5), 16);
    var blue = parseInt(color.slice(5, 7), 16);
    return 0.299 * red + 0.587 * green + 0.114 * blue > 160;
  }

  function exactStatusBarColor() {
    var path = location.pathname;
    if (path === '/bancos' || path === '/recmonto') return '#742284';
    if (path === '/recargar') {
      var recargar = document.querySelector('app-recargar');
      var step = recargar && recargar.getAttribute('data-sonyer-recarga-step');
      return step === 'operators' ? '#742284' : '#ffffff';
    }
    return '';
  }

  function applyScreenColor() {
    var screenColor = detectedScreenColor();
    var statusColor = exactStatusBarColor() || screenColor;
    if (!screenColor || !statusColor) return;
    lastColor = screenColor + '|' + statusColor;
    meta.setAttribute('content', statusColor);
    document.documentElement.style.setProperty('--theme-color', statusColor);
    document.documentElement.style.setProperty('--sb-color', statusColor);
    document.documentElement.style.backgroundColor = screenColor;
    document.body.style.backgroundColor = screenColor;
    try {
      if (window.NativeStatusBar && typeof window.NativeStatusBar.setColor === 'function') {
        window.NativeStatusBar.setColor(statusColor);
      }
      if (window.NativeStatusBar && typeof window.NativeStatusBar.setLightIcons === 'function') {
        window.NativeStatusBar.setLightIcons(colorIsLight(statusColor));
      }
    } catch (_) {}
  }

  function scheduleUpdate() {
    timers.forEach(clearTimeout);
    timers = [0, 70, 220, 520].map(function (delay) {
      return setTimeout(function () { requestAnimationFrame(applyScreenColor); }, delay);
    });
  }

  function watchApplication() {
    var root = document.querySelector('app-root');
    if (!root) return;
    new MutationObserver(scheduleUpdate).observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'hidden', 'data-sonyer-recarga-step']
    });
  }

  ['popstate', 'hashchange', 'pageshow', 'resize', 'orientationchange'].forEach(function (eventName) {
    window.addEventListener(eventName, scheduleUpdate, { passive: true });
  });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') scheduleUpdate();
  });

  var originalPushState = history.pushState;
  var originalReplaceState = history.replaceState;
  history.pushState = function () {
    var result = originalPushState.apply(this, arguments);
    scheduleUpdate();
    return result;
  };
  history.replaceState = function () {
    var result = originalReplaceState.apply(this, arguments);
    scheduleUpdate();
    return result;
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      watchApplication();
      scheduleUpdate();
    }, { once: true });
  } else {
    watchApplication();
    scheduleUpdate();
  }
})();

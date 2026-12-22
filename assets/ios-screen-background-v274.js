(function () {
  "use strict";

  if (window.__iosScreenBackgroundV274) return;

  var userAgent = navigator.userAgent || "";
  var isIOS = /iPhone|iPad|iPod/i.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!isIOS) return;

  window.__iosScreenBackgroundV274 = true;

  var routeColors = {
    "/": "#8200a3",
    "/user": "#5b0a68",
    "/registrar": "#5b0a68",
    "/change-password": "#5b0a68",
    "/recuperar": "#5b0a68",
    "/home": "#9000aa",
    "/yapeo": "#660185",
    "/yapeo-editado": "#660185",
    "/cargando": "#660185",
    "/multiple": "#ffffff",
    "/cuenta": "#ffffff",
    "/gestionar-email": "#f4eef6",
    "/qrcode": "#000000",
    "/dox": "#120019",
    "/servicestg": "#09090f",
    "/servicios": "#87009e",
    "/monto": "#ffffff",
    "/yapear": "#ffffff",
    "/bancos": "#ffffff",
    "/bancos-pago": "#ffffff",
    "/recargar": "#ffffff",
    "/recmonto": "#ffffff",
    "/recargado": "#ffffff",
    "/contactos": "#f4eef6",
    "/editable": "#f6f7fb",
    "/nuevo-numero": "#f6f7fb",
    "/config-app": "#f4f4f8",
    "/notificaciones": "#f4eef6",
    "/movimientos": "#f7f3f8"
  };

  var hostColors = {
    "app-home": "#9000aa",
    "app-login": "#8200a3",
    "app-login-user": "#5b0a68",
    "app-registrar-user": "#5b0a68",
    "app-cambiarpassword": "#5b0a68",
    "app-recuperar-password": "#5b0a68",
    "app-multiple": "#ffffff",
    "app-cuenta": "#ffffff",
    "app-yapeo": "#660185",
    "app-qrcode": "#000000"
  };

  var timers = [];
  var lastPath = "";
  var lastColor = "";

  function routeHost() {
    return document.querySelector("app-root > router-outlet + *");
  }

  function normalizedPath() {
    var path = location.pathname || "/";
    if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
    return path;
  }

  function mappedRouteColor(path) {
    if (routeColors[path]) return routeColors[path];
    var keys = Object.keys(routeColors).filter(function (key) { return key !== "/"; });
    keys.sort(function (first, second) { return second.length - first.length; });
    for (var index = 0; index < keys.length; index += 1) {
      if (path.indexOf(keys[index] + "/") === 0) return routeColors[keys[index]];
    }
    return "";
  }

  function normalizedColor(value) {
    if (!value || value === "transparent") return "";
    var rgb = value.match(/rgba?\(\s*([\d.]+)[, ]+\s*([\d.]+)[, ]+\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/i);
    if (!rgb || (rgb[4] != null && Number(rgb[4]) < 0.72)) return "";
    return "#" + [rgb[1], rgb[2], rgb[3]].map(function (part) {
      return Math.max(0, Math.min(255, Math.round(Number(part)))).toString(16).padStart(2, "0");
    }).join("");
  }

  function colorFromHost(host) {
    if (!host) return "";
    var named = hostColors[(host.tagName || "").toLowerCase()];
    if (named) return named;

    var candidates = [host];
    for (var index = 0; index < Math.min(host.children.length, 4); index += 1) {
      candidates.push(host.children[index]);
    }
    for (var candidateIndex = 0; candidateIndex < candidates.length; candidateIndex += 1) {
      var color = normalizedColor(getComputedStyle(candidates[candidateIndex]).backgroundColor);
      if (color) return color;
    }
    return "";
  }

  function profileMenuOpen() {
    var menu = document.querySelector("app-home .menu-desplegable");
    if (!menu) return false;
    var style = getComputedStyle(menu);
    return style.display !== "none" && style.visibility !== "hidden";
  }

  function elementVisible(selector) {
    var element = document.querySelector(selector);
    if (!element || element.hidden) return false;
    var style = getComputedStyle(element);
    return style.display !== "none" &&
      style.visibility !== "hidden" &&
      style.opacity !== "0";
  }

  function screenColor(path, host) {
    if (path === "/home" && profileMenuOpen()) return "#ffffff";
    /* La entrada de recargas es morada; los pasos posteriores son blancos. */
    if (path === "/recargar" && elementVisible("#sonyer-recarga-entry-v87")) {
      return "#8b009d";
    }
    /* Pagar Servicio es una hoja blanca dentro de la ruta morada Servicios. */
    if (path === "/servicios" && elementVisible("app-servicios .service-payment")) {
      return "#ffffff";
    }
    var hostColor = colorFromHost(host);
    if (path === "/" && hostColor) return hostColor;
    return mappedRouteColor(path) || hostColor || "#742284";
  }

  function statusBarStyleFor(color) {
    var hex = String(color || "").replace("#", "");
    if (!/^[0-9a-f]{6}$/i.test(hex)) return "black-translucent";
    var red = parseInt(hex.slice(0, 2), 16);
    var green = parseInt(hex.slice(2, 4), 16);
    var blue = parseInt(hex.slice(4, 6), 16);
    var brightness = red * 299 + green * 587 + blue * 114;
    return brightness >= 180000 ? "default" : "black-translucent";
  }

  function paintRealBackground() {
    var path = normalizedPath();
    var host = routeHost();
    var color = screenColor(path, host);
    var root = document.documentElement;
    var appRoot = document.querySelector("app-root");
    var meta = document.querySelector('meta[name="theme-color"]');
    var appleStatus = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');

    root.style.setProperty("--ios-screen-background", color);
    root.style.setProperty("--theme-color", color);
    root.style.setProperty("--sb-color", color);
    root.style.setProperty("background-color", color, "important");

    if (document.body) {
      document.body.style.setProperty("background-color", color, "important");
    }
    if (appRoot) {
      appRoot.style.setProperty("background-color", color, "important");
    }
    if (host) {
      host.style.setProperty("background-color", color, "important");
    }
    if (meta) meta.setAttribute("content", color);
    if (appleStatus) appleStatus.setAttribute("content", statusBarStyleFor(color));

    lastPath = path;
    lastColor = color;
  }

  function schedulePaint() {
    timers.forEach(clearTimeout);
    timers = [0, 30, 90, 220, 520].map(function (delay) {
      return setTimeout(function () {
        requestAnimationFrame(paintRealBackground);
      }, delay);
    });
  }

  function navigationPaint() {
    /* Primero pinta por URL; después confirma cuando Angular monta la ruta. */
    paintRealBackground();
    schedulePaint();
  }

  function watchApplication() {
    var appRoot = document.querySelector("app-root");
    if (!appRoot) return;
    new MutationObserver(function () {
      var path = normalizedPath();
      var host = routeHost();
      var nextColor = screenColor(path, host);
      if (path !== lastPath || nextColor !== lastColor || host) schedulePaint();
    }).observe(appRoot, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: [
        "hidden",
        "class",
        "style",
        "data-sonyer-recarga-step",
        "data-sonyer-recarga-ready"
      ]
    });
  }

  ["popstate", "hashchange", "pageshow", "resize", "orientationchange"].forEach(function (eventName) {
    window.addEventListener(eventName, schedulePaint, { passive: true });
  });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") schedulePaint();
  });

  var originalPushState = history.pushState;
  var originalReplaceState = history.replaceState;
  history.pushState = function () {
    var result = originalPushState.apply(this, arguments);
    navigationPaint();
    return result;
  };
  history.replaceState = function () {
    var result = originalReplaceState.apply(this, arguments);
    navigationPaint();
    return result;
  };

  paintRealBackground();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      watchApplication();
      schedulePaint();
    }, { once: true });
  } else {
    watchApplication();
    schedulePaint();
  }
})();

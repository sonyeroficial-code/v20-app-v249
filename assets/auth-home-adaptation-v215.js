(function () {
  "use strict";

  if (window.__beboteAuthHomeAdaptationV215) return;
  window.__beboteAuthHomeAdaptationV215 = true;

  var hostSelector = [
    "app-login-user",
    "app-cambiarpassword",
    "app-recuperar-password",
    "app-registrar-user"
  ].join(",");
  var frame = 0;
  var lastHeight = 0;
  var authHoldFrame = 0;
  var authHoldTarget = null;
  var isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent || "") ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  function activeHost() {
    return document.querySelector(hostSelector);
  }

  function viewportHeight() {
    if (typeof window.__iosViewportMetricsV250 === "function") {
      return window.__iosViewportMetricsV250().layoutHeight;
    }
    var viewport = window.visualViewport;
    var height = viewport && viewport.height
      ? viewport.height
      : (window.innerHeight || document.documentElement.clientHeight || 1);
    return Math.max(1, Math.round(height));
  }

  function applyViewport() {
    frame = 0;
    var host = activeHost();
    if (!host) {
      document.documentElement.style.removeProperty("--auth-home-height");
      lastHeight = 0;
      return;
    }

    var height = viewportHeight();
    if (height !== lastHeight) {
      lastHeight = height;
      document.documentElement.style.setProperty("--auth-home-height", height + "px");
    }

    var viewport = window.visualViewport;
    var layoutHeight = Math.max(1, window.innerHeight || document.documentElement.clientHeight || height);
    var iosMetrics = typeof window.__iosViewportMetricsV250 === "function"
      ? window.__iosViewportMetricsV250()
      : null;
    var keyboardOpen = iosMetrics ? iosMetrics.keyboardOpen : (!!viewport && height < layoutHeight * 0.78);
    host.classList.toggle("bebote-keyboard-open", keyboardOpen);
  }

  function scheduleViewport() {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(applyViewport);
  }

  function revealField(target) {
    if (!target || !target.matches || !target.matches("input, textarea, select")) return;
    var host = target.closest(hostSelector);
    if (!host) return;

    var scroller = host.querySelector(".bebote-login-screen, .auth-screen");
    if (isIOS) {
      [160, 360].forEach(function (delay) {
        setTimeout(function () {
          placeIOSAuthField(target, scroller);
        }, delay);
      });
      return;
    }

    [90, 240].forEach(function (delay) {
      setTimeout(function () {
        if (!target.isConnected || document.activeElement !== target) return;
        try {
          target.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
        } catch (_) {
          target.scrollIntoView(false);
        }
      }, delay);
    });
  }

  /*
   * En iPhone, WebKit puede desplazar demasiado el formulario al abrir o
   * actualizar la barra auxiliar del teclado. Movemos solo lo indispensable
   * para dejar el campo visible y corregimos únicamente los saltos grandes.
   */
  function iosAuthField(target) {
    return isIOS && target && target.matches &&
      target.matches("input:not([type='checkbox']):not([type='button']):not([type='submit']), textarea, select") &&
      !!target.closest(hostSelector);
  }

  function authScroller(target) {
    var host = target && target.closest ? target.closest(hostSelector) : null;
    return host ? host.querySelector(".bebote-login-screen, .auth-screen") : null;
  }

  function placeIOSAuthField(target, scroller) {
    if (!iosAuthField(target) || !target.isConnected || document.activeElement !== target || !scroller) return;
    var metrics = typeof window.__iosViewportMetricsV250 === "function"
      ? window.__iosViewportMetricsV250()
      : null;
    if (!metrics || !metrics.keyboardOpen) return;

    var rectangle = target.getBoundingClientRect();
    var visibleTop = metrics.visualTop + Math.min(72, Math.round(metrics.visualHeight * 0.17));
    var visibleBottom = metrics.visualTop + metrics.visualHeight - 22;
    var delta = 0;

    if (rectangle.bottom > visibleBottom) {
      delta = rectangle.bottom - visibleBottom + 8;
    } else if (rectangle.top < visibleTop) {
      delta = rectangle.top - visibleTop;
    }

    if (Math.abs(delta) > 2) {
      var maximum = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      scroller.scrollTop = Math.max(0, Math.min(maximum, scroller.scrollTop + delta));
    }
    target.__beboteIOSAuthScrollTop = scroller.scrollTop;
  }

  function stopAuthScrollHold() {
    if (authHoldFrame) cancelAnimationFrame(authHoldFrame);
    authHoldFrame = 0;
    authHoldTarget = null;
  }

  function holdAuthScroll(target, duration) {
    if (!iosAuthField(target)) return;
    var scroller = authScroller(target);
    var savedTop = Number(target.__beboteIOSAuthScrollTop);
    if (!scroller || !Number.isFinite(savedTop)) return;

    target.__beboteIOSAuthHoldUntil = Math.max(
      Number(target.__beboteIOSAuthHoldUntil) || 0,
      Date.now() + (duration || 420)
    );

    if (authHoldTarget !== target) stopAuthScrollHold();
    authHoldTarget = target;
    if (authHoldFrame) return;

    function keepPosition() {
      authHoldFrame = 0;
      if (!target.isConnected || document.activeElement !== target) {
        stopAuthScrollHold();
        return;
      }
      var top = Number(target.__beboteIOSAuthScrollTop);
      if (Number.isFinite(top) && Math.abs(scroller.scrollTop - top) > 1) {
        scroller.scrollTop = Math.max(0, top);
      }
      if (Date.now() < Number(target.__beboteIOSAuthHoldUntil || 0)) {
        authHoldFrame = requestAnimationFrame(keepPosition);
      } else {
        authHoldTarget = null;
      }
    }

    keepPosition();
  }

  document.addEventListener("beforeinput", function (event) {
    if (!iosAuthField(event.target)) return;
    var scroller = authScroller(event.target);
    if (scroller) event.target.__beboteIOSAuthScrollTop = scroller.scrollTop;
    holdAuthScroll(event.target, 460);
  }, true);

  document.addEventListener("input", function (event) {
    holdAuthScroll(event.target, 460);
  }, true);

  document.addEventListener("keydown", function (event) {
    if (!iosAuthField(event.target)) return;
    var scroller = authScroller(event.target);
    if (scroller) event.target.__beboteIOSAuthScrollTop = scroller.scrollTop;
    holdAuthScroll(event.target, 460);
  }, true);

  document.addEventListener("focusin", function (event) {
    scheduleViewport();
    revealField(event.target);
  }, true);

  document.addEventListener("focusout", function () {
    stopAuthScrollHold();
    setTimeout(scheduleViewport, 80);
  }, true);

  window.addEventListener("resize", scheduleViewport, { passive: true });
  window.addEventListener("orientationchange", function () {
    lastHeight = 0;
    [0, 120, 360].forEach(function (delay) { setTimeout(scheduleViewport, delay); });
  }, { passive: true });
  window.addEventListener("pageshow", scheduleViewport, { passive: true });

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", scheduleViewport, { passive: true });
    window.visualViewport.addEventListener("scroll", scheduleViewport, { passive: true });
    window.visualViewport.addEventListener("resize", function () {
      var target = document.activeElement;
      if (iosAuthField(target) && Date.now() < Number(target.__beboteIOSAuthHoldUntil || 0)) {
        holdAuthScroll(target, 180);
        return;
      }
      setTimeout(function () {
        placeIOSAuthField(target, authScroller(target));
      }, 60);
    }, { passive: true });
  }

  try {
    new MutationObserver(scheduleViewport).observe(document.querySelector("app-root") || document.documentElement, {
      childList: true,
      subtree: true
    });
  } catch (_) {}

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleViewport, { once: true });
  } else {
    scheduleViewport();
  }
})();

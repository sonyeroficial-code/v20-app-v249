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

    var iosReveal = window.__iosRevealFieldV252;
    var scroller = host.querySelector(".bebote-login-screen, .auth-screen");
    (typeof iosReveal === "function" ? [120, 260, 440] : [90, 240]).forEach(function (delay) {
      setTimeout(function () {
        if (!target.isConnected || document.activeElement !== target) return;
        if (typeof iosReveal === "function") {
          iosReveal(target, scroller);
          return;
        }
        try {
          target.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
        } catch (_) {
          target.scrollIntoView(false);
        }
      }, delay);
    });
  }

  document.addEventListener("focusin", function (event) {
    scheduleViewport();
    revealField(event.target);
  }, true);

  document.addEventListener("focusout", function () {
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

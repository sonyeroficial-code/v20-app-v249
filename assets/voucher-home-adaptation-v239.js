(function () {
  "use strict";

  if (window.__sonyerVoucherHomeAdaptationV239) return;
  window.__sonyerVoucherHomeAdaptationV239 = true;

  var frame = 0;
  var lastHeight = 0;
  var lastWidth = 0;

  function host() {
    return document.querySelector("app-yapeo");
  }

  function viewportSize() {
    var viewport = window.visualViewport;
    var iosMetrics = typeof window.__iosViewportMetricsV250 === "function"
      ? window.__iosViewportMetricsV250()
      : null;
    return {
      height: iosMetrics
        ? iosMetrics.layoutHeight
        : Math.max(1, Math.round(viewport && viewport.height || window.innerHeight || document.documentElement.clientHeight || 1)),
      width: Math.max(1, Math.round(viewport && viewport.width || window.innerWidth || document.documentElement.clientWidth || 1))
    };
  }

  function applyViewport() {
    frame = 0;
    var screen = host();
    if (!screen) {
      document.documentElement.style.removeProperty("--voucher-home-height");
      document.documentElement.style.removeProperty("--voucher-home-width");
      lastHeight = 0;
      lastWidth = 0;
      return;
    }

    var size = viewportSize();
    if (size.height !== lastHeight) {
      lastHeight = size.height;
      document.documentElement.style.setProperty("--voucher-home-height", size.height + "px");
    }
    if (size.width !== lastWidth) {
      lastWidth = size.width;
      document.documentElement.style.setProperty("--voucher-home-width", size.width + "px");
    }

    var ua = navigator.userAgent || "";
    var ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    screen.classList.toggle("voucher-ios", ios);
    screen.classList.toggle("voucher-android", !ios && /Android/i.test(ua));
    screen.classList.toggle("voucher-short", size.height < 680);
    screen.classList.toggle("voucher-narrow", size.width < 370);
    screen.classList.toggle("voucher-wide", size.width >= 600);
    screen.classList.toggle("voucher-landscape", size.width > size.height);
  }

  function schedule() {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(applyViewport);
  }

  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("pageshow", schedule, { passive: true });
  window.addEventListener("orientationchange", function () {
    lastHeight = 0;
    lastWidth = 0;
    [0, 120, 360].forEach(function (delay) { setTimeout(schedule, delay); });
  }, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", schedule, { passive: true });
    window.visualViewport.addEventListener("scroll", schedule, { passive: true });
  }
  new MutationObserver(schedule).observe(document.querySelector("app-root") || document.documentElement, { childList: true, subtree: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", schedule, { once: true });
  else schedule();
})();

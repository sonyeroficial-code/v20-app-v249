(function () {
  "use strict";

  if (window.__sonyerVoucherHomeAdaptationV239) return;
  window.__sonyerVoucherHomeAdaptationV239 = true;

  var frame = 0;

  function hosts() {
    return Array.prototype.slice.call(document.querySelectorAll("app-yapeo, app-yapeo-editado"));
  }

  function viewportSize() {
    var iosMetrics = typeof window.__iosViewportMetricsV250 === "function"
      ? window.__iosViewportMetricsV250()
      : null;
    return {
      height: iosMetrics
        ? iosMetrics.layoutHeight
        : Math.max(1, Math.round(window.innerHeight || document.documentElement.clientHeight || 1)),
      width: Math.max(1, Math.round(document.documentElement.clientWidth || window.innerWidth || 1))
    };
  }

  function applyViewport() {
    frame = 0;
    var screens = hosts();
    if (!screens.length) return;

    var size = viewportSize();
    var ua = navigator.userAgent || "";
    var ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    screens.forEach(function (screen) {
      screen.classList.toggle("voucher-ios", ios);
      screen.classList.toggle("voucher-android", !ios && /Android/i.test(ua));
      screen.classList.toggle("voucher-short", size.height < 680);
      screen.classList.toggle("voucher-narrow", size.width < 370);
      screen.classList.toggle("voucher-wide", size.width >= 600);
      screen.classList.toggle("voucher-landscape", size.width > size.height);
    });
  }

  function schedule() {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(applyViewport);
  }

  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("pageshow", schedule, { passive: true });
  window.addEventListener("orientationchange", function () {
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

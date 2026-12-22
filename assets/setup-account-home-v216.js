(function () {
  "use strict";

  if (window.__setupAccountHomeV216) return;
  window.__setupAccountHomeV216 = true;

  var frame = 0;
  var lastHeight = 0;

  function host() {
    var sheet = document.querySelector(".setup-overlay .setup-sheet");
    return sheet && sheet.closest ? sheet.closest("app-cuenta") : null;
  }

  function viewportHeight() {
    if (typeof window.__iosViewportMetricsV250 === "function") {
      return window.__iosViewportMetricsV250().layoutHeight;
    }
    var viewport = window.visualViewport;
    return Math.max(1, Math.round(viewport && viewport.height
      ? viewport.height
      : (window.innerHeight || document.documentElement.clientHeight || 1)));
  }

  function applyViewport() {
    frame = 0;
    var currentHost = host();
    if (!currentHost) {
      document.documentElement.style.removeProperty("--setup-home-height");
      lastHeight = 0;
      return;
    }

    var height = viewportHeight();
    if (height !== lastHeight) {
      lastHeight = height;
      document.documentElement.style.setProperty("--setup-home-height", height + "px");
    }

    var layoutHeight = Math.max(1, window.innerHeight || document.documentElement.clientHeight || height);
    var iosMetrics = typeof window.__iosViewportMetricsV250 === "function"
      ? window.__iosViewportMetricsV250()
      : null;
    currentHost.classList.toggle("setup-keyboard-open", iosMetrics
      ? iosMetrics.keyboardOpen
      : (!!window.visualViewport && height < layoutHeight * .78));
  }

  function schedule() {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(applyViewport);
  }

  document.addEventListener("focusin", function (event) {
    var field = event.target;
    if (!field || !field.matches || !field.matches(".setup-overlay input, .setup-overlay textarea, .setup-overlay select")) return;
    schedule();
    var iosReveal = window.__iosRevealFieldV252;
    var scroller = field.closest(".setup-sheet");
    (typeof iosReveal === "function" ? [120, 260, 440] : [90, 240]).forEach(function (delay) {
      setTimeout(function () {
        if (!field.isConnected || document.activeElement !== field) return;
        if (typeof iosReveal === "function") {
          iosReveal(field, scroller);
          return;
        }
        try {
          field.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
        } catch (_) {
          field.scrollIntoView(false);
        }
      }, delay);
    });
  }, true);

  document.addEventListener("focusout", function () { setTimeout(schedule, 80); }, true);
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("pageshow", schedule, { passive: true });
  window.addEventListener("orientationchange", function () {
    lastHeight = 0;
    [0, 120, 360].forEach(function (delay) { setTimeout(schedule, delay); });
  }, { passive: true });

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", schedule, { passive: true });
    window.visualViewport.addEventListener("scroll", schedule, { passive: true });
  }

  try {
    new MutationObserver(schedule).observe(document.querySelector("app-root") || document.documentElement, {
      childList: true,
      subtree: true
    });
  } catch (_) {}

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", schedule, { once: true });
  } else {
    schedule();
  }
})();

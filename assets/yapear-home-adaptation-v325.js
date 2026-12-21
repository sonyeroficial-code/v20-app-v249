(function () {
  "use strict";

  if (window.__beboteYapearHomeAdaptationV325) return;
  window.__beboteYapearHomeAdaptationV325 = true;

  var frame = 0;
  var lastHeight = 0;

  function viewportMetrics() {
    var iosMetrics = typeof window.__iosViewportMetricsV250 === "function"
      ? window.__iosViewportMetricsV250()
      : null;
    var viewport = window.visualViewport;
    var layoutHeight = Math.max(1, Math.round(
      window.innerHeight || document.documentElement.clientHeight || 1
    ));
    var visualHeight = Math.max(1, Math.round(
      viewport && viewport.height ? viewport.height : layoutHeight
    ));
    var keyboardOpen = iosMetrics
      ? iosMetrics.keyboardOpen
      : !!viewport && visualHeight < layoutHeight * 0.78;

    return {
      height: iosMetrics ? iosMetrics.layoutHeight : visualHeight,
      keyboardHeight: iosMetrics
        ? iosMetrics.keyboardHeight
        : (keyboardOpen ? Math.max(0, layoutHeight - visualHeight) : 0),
      keyboardOpen: keyboardOpen
    };
  }

  function applyViewport() {
    frame = 0;
    var host = document.querySelector("app-yapear");
    if (!host) {
      document.documentElement.style.removeProperty("--yapear-home-height");
      document.documentElement.style.removeProperty("--yapear-keyboard-height");
      lastHeight = 0;
      return;
    }

    var metrics = viewportMetrics();
    if (metrics.height !== lastHeight) {
      lastHeight = metrics.height;
      document.documentElement.style.setProperty("--yapear-home-height", metrics.height + "px");
    }
    document.documentElement.style.setProperty(
      "--yapear-keyboard-height",
      metrics.keyboardHeight + "px"
    );
    host.classList.toggle("yapear-keyboard-open", metrics.keyboardOpen);
  }

  function schedule() {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(applyViewport);
  }

  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("pageshow", schedule, { passive: true });
  window.addEventListener("orientationchange", function () {
    lastHeight = 0;
    [0, 120, 360].forEach(function (delay) {
      setTimeout(schedule, delay);
    });
  }, { passive: true });

  document.addEventListener("focusin", function (event) {
    if (event.target && event.target.closest && event.target.closest("app-yapear")) {
      [0, 90, 240].forEach(function (delay) { setTimeout(schedule, delay); });
    }
  }, true);
  document.addEventListener("focusout", function (event) {
    if (event.target && event.target.closest && event.target.closest("app-yapear")) {
      [0, 90, 240].forEach(function (delay) { setTimeout(schedule, delay); });
    }
  }, true);

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", schedule, { passive: true });
    window.visualViewport.addEventListener("scroll", schedule, { passive: true });
  }

  try {
    new MutationObserver(schedule).observe(
      document.querySelector("app-root") || document.documentElement,
      { childList: true, subtree: true }
    );
  } catch (_) {}

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", schedule, { once: true });
  } else {
    schedule();
  }
})();

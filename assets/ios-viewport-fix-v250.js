(function () {
  "use strict";

  if (window.__iosViewportFixV250) return;

  var userAgent = navigator.userAgent || "";
  var isIOS = /iPhone|iPad|iPod/i.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  /* Android conserva exactamente su cálculo y su adaptación actuales. */
  if (!isIOS) return;

  window.__iosViewportFixV250 = true;
  var root = document.documentElement;
  var frame = 0;
  var lastAppHeight = 0;
  var lastVisualHeight = 0;

  root.classList.add("ios-viewport-v250");

  function keyboardFieldFocused() {
    var field = document.activeElement;
    if (!field || !field.matches || field.disabled || field.readOnly) return false;
    if (field.matches("textarea, select, [contenteditable='true']")) return true;
    if (!field.matches("input")) return false;
    return !/^(button|checkbox|color|file|hidden|image|radio|range|reset|submit)$/i.test(field.type || "text");
  }

  function metrics() {
    var viewport = window.visualViewport;
    var innerHeight = Math.max(1, Math.round(window.innerHeight || 0));
    var clientHeight = Math.max(1, Math.round(root.clientHeight || 0));
    var visualHeight = Math.max(1, Math.round(viewport && viewport.height || innerHeight || clientHeight));
    var visualTop = Math.max(0, Math.round(viewport && viewport.offsetTop || 0));

    /*
     * En iOS visualViewport puede excluir la zona inferior incluso sin teclado.
     * La altura estable debe cubrir todo el layout; la altura visual reducida solo
     * se usa cuando realmente se abrió el teclado.
     */
    var layoutHeight = Math.max(innerHeight, clientHeight, visualHeight + visualTop);
    var keyboardReduced = !!viewport && visualHeight < layoutHeight * 0.78;
    var keyboardOpen = keyboardReduced && (
      keyboardFieldFocused() || root.classList.contains("ios-keyboard-open-v250")
    );

    return {
      layoutHeight: layoutHeight,
      interactiveHeight: keyboardOpen ? visualHeight : layoutHeight,
      visualHeight: visualHeight,
      visualTop: visualTop,
      keyboardHeight: keyboardOpen ? Math.max(0, layoutHeight - visualHeight) : 0,
      keyboardOpen: keyboardOpen
    };
  }

  function apply() {
    frame = 0;
    var current = metrics();

    if (current.layoutHeight !== lastAppHeight) {
      lastAppHeight = current.layoutHeight;
      root.style.setProperty("--app-height", current.layoutHeight + "px");
    }
    if (current.interactiveHeight !== lastVisualHeight) {
      lastVisualHeight = current.interactiveHeight;
      root.style.setProperty("--ios-interactive-height", current.interactiveHeight + "px");
    }

    root.style.setProperty("--ios-visual-offset-top", current.visualTop + "px");
    root.style.setProperty("--ios-keyboard-height", current.keyboardHeight + "px");
    root.classList.toggle("ios-keyboard-open-v250", current.keyboardOpen);
  }

  function schedule() {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(apply);
  }

  window.__iosViewportMetricsV250 = metrics;
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("pageshow", schedule, { passive: true });
  window.addEventListener("orientationchange", function () {
    lastAppHeight = 0;
    lastVisualHeight = 0;
    [0, 120, 360].forEach(function (delay) { setTimeout(schedule, delay); });
  }, { passive: true });

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", schedule, { passive: true });
    window.visualViewport.addEventListener("scroll", schedule, { passive: true });
  }

  apply();
})();

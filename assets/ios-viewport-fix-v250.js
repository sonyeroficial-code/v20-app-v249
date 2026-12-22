(function () {
  "use strict";

  if (window.__iosViewportFixV252) return;

  var userAgent = navigator.userAgent || "";
  var isIOS = /iPhone|iPad|iPod/i.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  /* Android conserva exactamente su cálculo y su adaptación actuales. */
  if (!isIOS) return;

  window.__iosViewportFixV252 = true;
  var root = document.documentElement;
  var frame = 0;
  var stableHeight = 0;
  var lastAppHeight = 0;
  var lastInteractiveHeight = 0;

  root.classList.add("ios-viewport-v250");

  function standaloneMode() {
    var displayMode = false;
    var webView = /AppleWebKit/i.test(userAgent) &&
      !/Safari|CriOS|FxiOS|EdgiOS/i.test(userAgent);
    try {
      displayMode = window.matchMedia("(display-mode: standalone)").matches ||
        window.matchMedia("(display-mode: fullscreen)").matches ||
        window.matchMedia("(display-mode: minimal-ui)").matches;
    } catch (_) {}
    return displayMode || webView || navigator.standalone === true ||
      location.protocol === "capacitor:" || !!window.Capacitor;
  }

  function screenAxisHeight() {
    var width = Math.max(0, Math.round(window.screen && window.screen.width || 0));
    var height = Math.max(0, Math.round(window.screen && window.screen.height || 0));
    if (!width || !height) return 0;
    var portrait = (window.innerHeight || 0) >= (window.innerWidth || 0);
    return portrait ? Math.max(width, height) : Math.min(width, height);
  }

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
    var measuredLayout = Math.max(innerHeight, clientHeight, visualHeight + visualTop);
    var installed = standaloneMode();
    var screenHeight = screenAxisHeight();

    /*
     * En PWA/WKWebView iOS a veces entrega primero una altura recortada. La
     * dimensión de pantalla corrige ese primer cálculo, pero solo si conserva
     * una relación válida de puntos CSS para no afectar Safari con barra.
     */
    var screenLooksValid = screenHeight >= 320 &&
      (measuredLayout < 100 || screenHeight / measuredLayout < 1.35);
    var fullscreenLike = installed || (screenLooksValid && screenHeight / measuredLayout < 1.18);
    var referenceHeight = stableHeight ||
      (fullscreenLike && screenLooksValid ? Math.max(measuredLayout, screenHeight) : measuredLayout);
    var keyboardReduced = !!viewport && visualHeight < referenceHeight * 0.78;
    var keyboardOpen = keyboardReduced && (
      keyboardFieldFocused() || root.classList.contains("ios-keyboard-open-v250")
    );

    var layoutHeight;
    if (keyboardOpen && stableHeight) {
      layoutHeight = stableHeight;
    } else if (fullscreenLike && (screenLooksValid || keyboardOpen) && screenHeight) {
      layoutHeight = Math.max(measuredLayout, screenHeight);
    } else {
      layoutHeight = measuredLayout;
    }

    if (!keyboardOpen || !stableHeight) stableHeight = layoutHeight;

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
    if (current.interactiveHeight !== lastInteractiveHeight) {
      lastInteractiveHeight = current.interactiveHeight;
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

  function settleViewport() {
    [0, 60, 180, 420, 900].forEach(function (delay) {
      setTimeout(schedule, delay);
    });
  }

  function revealField(field, scroller) {
    if (!field || !field.getBoundingClientRect) return;
    var current = metrics();
    if (!current.keyboardOpen) return;

    var rectangle = field.getBoundingClientRect();
    var visibleTop = current.visualTop + 16;
    var visibleBottom = current.visualTop + current.visualHeight - 18;
    var delta = 0;

    if (rectangle.bottom > visibleBottom) {
      delta = rectangle.bottom - visibleBottom;
    } else if (rectangle.top < visibleTop) {
      delta = rectangle.top - visibleTop;
    }

    if (!delta) return;
    if (scroller && typeof scroller.scrollTop === "number") {
      scroller.scrollTop = Math.max(0, scroller.scrollTop + delta);
      return;
    }
    try {
      field.scrollIntoView({ block: "center", inline: "nearest", behavior: "auto" });
    } catch (_) {
      field.scrollIntoView(false);
    }
  }

  window.__iosViewportMetricsV250 = metrics;
  window.__iosRevealFieldV252 = revealField;

  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("load", settleViewport, { passive: true });
  window.addEventListener("pageshow", settleViewport, { passive: true });
  window.addEventListener("orientationchange", function () {
    stableHeight = 0;
    lastAppHeight = 0;
    lastInteractiveHeight = 0;
    settleViewport();
  }, { passive: true });

  document.addEventListener("focusin", settleViewport, true);
  document.addEventListener("focusout", settleViewport, true);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) settleViewport();
  });

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", schedule, { passive: true });
    window.visualViewport.addEventListener("scroll", schedule, { passive: true });
  }

  apply();
  settleViewport();
})();

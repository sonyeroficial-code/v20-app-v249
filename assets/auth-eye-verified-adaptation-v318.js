(function () {
  "use strict";

  if (window.__authEyeVerifiedHomeScaleV319) return;
  window.__authEyeVerifiedHomeScaleV319 = true;

  var hostSelector = [
    "app-login-user",
    "app-cambiarpassword",
    "app-recuperar-password",
    "app-registrar-user"
  ].join(",");
  var inputSelector = [
    "#login-seller-id",
    "#change-seller-id",
    "#recovery-seller",
    "#register-seller-id"
  ].join(",");
  var installFrame = 0;

  function numeric(value) {
    var result = parseFloat(value);
    return Number.isFinite(result) ? result : 0;
  }

  function schedule(input) {
    if (!input || input.__sellerBadgeHomeFrameV319) return;
    input.__sellerBadgeHomeFrameV319 = requestAnimationFrame(function () {
      input.__sellerBadgeHomeFrameV319 = 0;
      adaptVerified(input);
    });
  }

  function adaptVerified(input) {
    if (!input || !input.isConnected) return;

    var field = input.closest(".field");
    var screen = input.closest(".bebote-login-screen, .auth-screen");
    var badge = field && field.querySelector(".login-seller-verified");
    if (!field || !screen || !badge || badge.hidden) return;

    var screenWidth = screen.clientWidth;
    if (!screenWidth) return;

    var style = getComputedStyle(input);
    var canvas = adaptVerified.canvas || (adaptVerified.canvas = document.createElement("canvas"));
    var context = canvas.getContext("2d");
    if (!context) return;

    context.font = style.font || [style.fontWeight, style.fontSize, style.fontFamily].join(" ");

    var fieldRect = field.getBoundingClientRect();
    var inputRect = input.getBoundingClientRect();
    var inputLeft = inputRect.left - fieldRect.left;
    var textWidth = context.measureText(String(input.value || "")).width;
    var paddingLeft = numeric(style.paddingLeft);
    var paddingRight = numeric(style.paddingRight);
    var badgeWidth = screenWidth * .052;
    var gap = screenWidth * .018;
    var left = inputLeft + paddingLeft + textWidth + gap;
    var minimum = inputLeft + paddingLeft;
    var maximum = inputLeft + input.clientWidth - paddingRight - badgeWidth;

    left = Math.max(minimum, Math.min(maximum, left));
    field.style.setProperty(
      "--seller-badge-left-home",
      (Math.round((left / screenWidth) * 10000) / 100) + "cqw"
    );
  }

  function watch(input) {
    if (!input || input.dataset.authHomeScaleV319 === "1") return;
    input.dataset.authHomeScaleV319 = "1";

    var update = function () { schedule(input); };
    input.addEventListener("input", update, { passive: true });
    input.addEventListener("focus", update, { passive: true });

    if (window.ResizeObserver) {
      var observer = new ResizeObserver(update);
      observer.observe(input);
      var screen = input.closest(".bebote-login-screen, .auth-screen");
      if (screen) observer.observe(screen);
      input.__sellerBadgeHomeObserverV319 = observer;
    }

    [0, 100, 320, 800].forEach(function (delay) {
      setTimeout(update, delay);
    });
  }

  function install() {
    installFrame = 0;
    document.querySelectorAll(hostSelector).forEach(function (host) {
      host.querySelectorAll(inputSelector).forEach(watch);
    });
  }

  function scheduleInstall() {
    if (installFrame) return;
    installFrame = requestAnimationFrame(install);
  }

  function updateAll() {
    document.querySelectorAll(inputSelector).forEach(schedule);
  }

  new MutationObserver(scheduleInstall).observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  window.addEventListener("resize", updateAll, { passive: true });
  window.addEventListener("pageshow", updateAll, { passive: true });
  window.addEventListener("orientationchange", function () {
    [0, 120, 360].forEach(function (delay) { setTimeout(updateAll, delay); });
  }, { passive: true });

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", updateAll, { passive: true });
    window.visualViewport.addEventListener("scroll", updateAll, { passive: true });
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateAll).catch(function () {});
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleInstall, { once: true });
  } else {
    scheduleInstall();
  }
})();

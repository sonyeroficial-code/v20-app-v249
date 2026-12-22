(function () {
  "use strict";

  if (window.__registerErrorInSubmitV324) return;
  window.__registerErrorInSubmitV324 = true;

  var frame = 0;
  var dismissedByEdit = false;

  function normalize(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function registrationError(message) {
    var text = normalize(message);
    if (!text) return false;
    return !text.includes("cuenta creada") &&
      !text.includes("esperando la aprobacion") &&
      !text.includes("registro completado");
  }

  function labelFor(button) {
    if (!button) return null;
    for (var index = 0; index < button.children.length; index += 1) {
      var child = button.children[index];
      if (child.tagName === "SPAN" && !child.classList.contains("spinner") &&
          !child.classList.contains("auth-submit-arrow")) return child;
    }
    return null;
  }

  function restoreButton(button) {
    if (!button) return;
    button.classList.remove("register-submit-error");
    button.removeAttribute("aria-live");
    var label = labelFor(button);
    if (label && label.textContent !== "Crear cuenta") label.textContent = "Crear cuenta";
  }

  function render() {
    frame = 0;
    var host = document.querySelector("app-registrar-user");
    if (!host) return;

    var banner = host.querySelector(".info-banner");
    var button = host.querySelector(".auth-submit");
    if (!button) return;

    var messageNode = banner && banner.querySelector(".info-message");
    var message = String(messageNode && messageNode.textContent || "").replace(/\s+/g, " ").trim();
    if (!banner || !registrationError(message)) {
      if (banner) banner.classList.remove("register-error-inline");
      restoreButton(button);
      dismissedByEdit = false;
      return;
    }

    banner.classList.add("register-error-inline");
    var loading = !!button.querySelector(".spinner") || !labelFor(button);
    if (dismissedByEdit || loading) {
      restoreButton(button);
      return;
    }

    var label = labelFor(button);
    if (!label) return;
    button.classList.add("register-submit-error");
    button.setAttribute("aria-live", "polite");
    if (label.textContent !== message) label.textContent = message;
  }

  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(render);
  }

  document.addEventListener("input", function (event) {
    if (!event.target || !event.target.closest || !event.target.closest("app-registrar-user .auth-form")) return;
    dismissedByEdit = true;
    var host = event.target.closest("app-registrar-user");
    var banner = host && host.querySelector(".info-banner");
    var button = host && host.querySelector(".auth-submit");
    var messageNode = banner && banner.querySelector(".info-message");
    if (banner && registrationError(messageNode && messageNode.textContent)) {
      banner.classList.add("register-error-inline");
    }
    restoreButton(button);
  }, true);

  document.addEventListener("submit", function (event) {
    if (!event.target || !event.target.closest || !event.target.closest("app-registrar-user")) return;
    dismissedByEdit = false;
    var host = event.target.closest("app-registrar-user");
    var banner = host && host.querySelector(".info-banner");
    var button = host && host.querySelector(".auth-submit");
    var messageNode = banner && banner.querySelector(".info-message");
    if (banner && registrationError(messageNode && messageNode.textContent)) {
      banner.classList.add("register-error-inline");
    }
    restoreButton(button);
    window.setTimeout(schedule, 0);
  }, true);

  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", schedule, { once: true });
  } else {
    schedule();
  }
})();

(function () {
  "use strict";

  if (window.__loginErrorInSubmitV323) return;
  window.__loginErrorInSubmitV323 = true;

  var frame = 0;
  var dismissedByEdit = false;
  var waitingForResponse = false;

  function normalize(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function credentialError(message) {
    var text = normalize(message);
    return text.includes("no pudimos validar tu acceso") ||
      text.includes("revisa tus datos") ||
      text.includes("datos de acceso no son correctos") ||
      text.includes("credenciales incorrectas");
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
    button.classList.remove("login-submit-error");
    button.removeAttribute("aria-live");
    var label = labelFor(button);
    if (label && label.textContent !== "Iniciar sesión") label.textContent = "Iniciar sesión";
  }

  function render() {
    frame = 0;
    var host = document.querySelector("app-login-user");
    if (!host) return;

    var toast = host.querySelector(".toast-msg");
    var button = host.querySelector(".auth-submit");
    if (!button) return;

    var message = String(toast && toast.textContent || "").replace(/\s+/g, " ").trim();
    if (!toast || !credentialError(message)) {
      if (toast) toast.classList.remove("login-credential-error-inline");
      restoreButton(button);
      waitingForResponse = false;
      dismissedByEdit = false;
      return;
    }

    toast.classList.add("login-credential-error-inline");
    var loading = !!button.querySelector(".spinner") || !labelFor(button);
    if (dismissedByEdit || loading) {
      restoreButton(button);
      return;
    }

    var label = labelFor(button);
    if (!label) return;
    button.classList.add("login-submit-error");
    button.setAttribute("aria-live", "polite");
    if (label.textContent !== message) label.textContent = message;
    waitingForResponse = false;
  }

  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(render);
  }

  document.addEventListener("input", function (event) {
    if (!event.target || !event.target.closest || !event.target.closest("app-login-user .auth-form")) return;
    dismissedByEdit = true;
    waitingForResponse = false;
    var host = event.target.closest("app-login-user");
    var toast = host && host.querySelector(".toast-msg");
    var button = host && host.querySelector(".auth-submit");
    if (toast && credentialError(toast.textContent)) toast.classList.add("login-credential-error-inline");
    restoreButton(button);
  }, true);

  document.addEventListener("submit", function (event) {
    if (!event.target || !event.target.closest || !event.target.closest("app-login-user")) return;
    dismissedByEdit = false;
    waitingForResponse = true;
    var host = event.target.closest("app-login-user");
    var toast = host && host.querySelector(".toast-msg");
    var button = host && host.querySelector(".auth-submit");
    if (toast && credentialError(toast.textContent)) toast.classList.add("login-credential-error-inline");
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

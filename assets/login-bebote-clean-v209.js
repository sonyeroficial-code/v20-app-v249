(function () {
  "use strict";

  function activateBack(slot) {
    if (!slot || slot.dataset.beboteBack === "ready") return;
    slot.dataset.beboteBack = "ready";
    slot.setAttribute("role", "button");
    slot.setAttribute("tabindex", "0");
    slot.setAttribute("aria-label", "Volver");

    function goBack() {
      if (window.history.length > 1) window.history.back();
      else window.location.assign("/");
    }

    slot.addEventListener("click", goBack);
    slot.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        goBack();
      }
    });
  }

  function enhance() {
    document.querySelectorAll("app-login-user .bebote-login-back-slot").forEach(activateBack);
  }

  new MutationObserver(enhance).observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  document.addEventListener("DOMContentLoaded", enhance, { once: true });
  enhance();
})();


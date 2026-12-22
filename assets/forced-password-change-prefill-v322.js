(function () {
  "use strict";

  if (window.__forcedPasswordChangePrefillV322) return;
  window.__forcedPasswordChangePrefillV322 = true;

  var pendingCredentials = null;
  var pendingUntil = 0;
  var installFrame = 0;

  function clean(value) {
    return String(value || "").replace(/\s/g, "");
  }

  function captureLoginCredentials(form) {
    var seller = form.querySelector("#login-seller-id");
    var username = form.querySelector("#login-username");
    var password = form.querySelector("#login-password");
    var credentials = {
      seller: clean(seller && seller.value),
      username: clean(username && username.value),
      password: clean(password && password.value)
    };

    if (!credentials.seller || !credentials.username || !credentials.password) {
      pendingCredentials = null;
      pendingUntil = 0;
      return;
    }

    pendingCredentials = credentials;
    pendingUntil = Date.now() + 60000;
  }

  function setInputValue(input, value) {
    if (!input || !value) return;
    var descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
    if (descriptor && descriptor.set) descriptor.set.call(input, value);
    else input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function hydrateChangePassword(host) {
    if (!host || host.dataset.forcedPasswordHydratedV322 === "1") return;
    if (!pendingCredentials || Date.now() > pendingUntil) {
      pendingCredentials = null;
      pendingUntil = 0;
      return;
    }

    var seller = host.querySelector("#change-seller-id");
    var username = host.querySelector("#change-username");
    var oldPassword = host.querySelector("#change-old-password");
    var newPassword = host.querySelector("#change-new-password");
    if (!seller || !username || !oldPassword || !newPassword) return;

    host.dataset.forcedPasswordHydratedV322 = "1";
    setInputValue(seller, pendingCredentials.seller);
    setInputValue(username, pendingCredentials.username);
    setInputValue(oldPassword, pendingCredentials.password);
    pendingCredentials = null;
    pendingUntil = 0;

    window.setTimeout(function () {
      if (!newPassword.isConnected) return;
      try {
        newPassword.focus({ preventScroll: true });
        newPassword.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
      } catch (_) {
        newPassword.focus();
      }
    }, 180);
  }

  function install() {
    installFrame = 0;
    document.querySelectorAll("app-cambiarpassword").forEach(hydrateChangePassword);
  }

  function scheduleInstall() {
    if (installFrame) return;
    installFrame = requestAnimationFrame(install);
  }

  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (!form || !form.closest || !form.closest("app-login-user")) return;
    captureLoginCredentials(form);
  }, true);

  document.addEventListener("click", function (event) {
    var button = event.target && event.target.closest
      ? event.target.closest("app-login-user .auth-text-link")
      : null;
    if (!button || !/cambiar\s+contrase/i.test(button.textContent || "")) return;
    pendingCredentials = null;
    pendingUntil = 0;
  }, true);

  new MutationObserver(scheduleInstall).observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleInstall, { once: true });
  } else {
    scheduleInstall();
  }
})();

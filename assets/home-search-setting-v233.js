(function () {
  "use strict";

  if (window.__v233HomeSearchSettingInstalled) return;
  window.__v233HomeSearchSettingInstalled = true;

  var STORAGE_KEY = "sonyer-home-search-enabled-v1";
  var scheduled = false;

  function isEnabled() {
    return localStorage.getItem(STORAGE_KEY) !== "false";
  }

  function holderName() {
    return String(localStorage.getItem("titular") || "Usuario")
      .replace(/\s+/g, " ")
      .trim() || "Usuario";
  }

  function searchIcon() {
    return '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<circle cx="11" cy="11" r="7.5" stroke="currentColor" stroke-width="2.2"></circle>' +
      '<path d="m16.5 16.5 4 4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"></path>' +
      '</svg>';
  }

  function createSettingRow(root) {
    var list = root.querySelector(".service-list");
    if (!list) return null;
    var current = list.querySelector(".sonyer-home-search-row");
    if (current) return current;

    var row = document.createElement("article");
    row.className = "service-card compact service-purple sonyer-home-search-row";
    row.innerHTML =
      '<span class="status-rail" aria-hidden="true"></span>' +
      '<div class="service-icon" aria-hidden="true">' + searchIcon() + '</div>' +
      '<div class="service-copy">' +
        '<strong>Buscador en inicio</strong>' +
        '<span class="sonyer-home-search-description"></span>' +
      '</div>' +
      '<button type="button" class="switch sonyer-home-search-switch" role="switch" ' +
        'aria-label="Mostrar buscador en inicio"><span></span></button>';

    var firstCard = list.querySelector(".service-card");
    if (firstCard && firstCard.nextSibling) list.insertBefore(row, firstCard.nextSibling);
    else list.appendChild(row);
    return row;
  }

  function syncSetting(root) {
    var row = createSettingRow(root);
    if (!row) return;
    var enabled = isEnabled();
    var button = row.querySelector(".sonyer-home-search-switch");
    var description = row.querySelector(".sonyer-home-search-description");
    if (button) {
      button.classList.toggle("on", enabled);
      button.setAttribute("aria-checked", String(enabled));
    }
    if (description) {
      var descriptionText = enabled
        ? "Visible en la pantalla principal"
        : "Mostrará Hola y tu nombre";
      if (description.textContent !== descriptionText) description.textContent = descriptionText;
    }
    var count = root.querySelector(".section-count");
    if (count && count.textContent !== "4 controles") count.textContent = "4 controles";
  }

  function syncSearchBox(box, enabled) {
    if (!box) return;
    var label = box.querySelector("span");
    var labelText = enabled ? "Buscar en Yape" : "Hola, " + holderName();
    if (label && label.textContent !== labelText) label.textContent = labelText;
    box.setAttribute("role", enabled ? "search" : "group");
    box.setAttribute("aria-label", enabled ? "Buscar en Yape" : "Nombre del titular");
  }

  function syncHome(root) {
    var enabled = isEnabled();
    root.classList.toggle("sonyer-search-name-only", !enabled);
    syncSearchBox(root.querySelector(".v49-home-search-box"), enabled);
    syncSearchBox(root.querySelector(".busca-yape-input"), enabled);
  }

  function prepare() {
    scheduled = false;
    var account = document.querySelector("app-cuenta");
    if (account) syncSetting(account);
    var home = document.querySelector("app-home");
    if (home) syncHome(home);
  }

  function schedulePrepare() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(prepare);
  }

  document.addEventListener("click", function (event) {
    var button = event.target && event.target.closest
      ? event.target.closest("app-cuenta .sonyer-home-search-switch")
      : null;
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    localStorage.setItem(STORAGE_KEY, String(!isEnabled()));
    window.dispatchEvent(new CustomEvent("sonyer:home-search-setting-changed"));
    prepare();
  }, true);

  window.addEventListener("sonyer:home-search-setting-changed", prepare);
  window.addEventListener("storage", function (event) {
    if (event.key === STORAGE_KEY || event.key === "titular") prepare();
  });
  window.addEventListener("sonyer:profile-updated", prepare);

  try {
    new MutationObserver(schedulePrepare).observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  } catch (_) {}

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", prepare, { once: true });
  } else {
    prepare();
  }
})();

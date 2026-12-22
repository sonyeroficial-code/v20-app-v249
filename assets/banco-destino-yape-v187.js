(function () {
  "use strict";

  if (window.__sonyerBancoDestinoInmediatoV187) return;
  window.__sonyerBancoDestinoInmediatoV187 = true;

  function normalize(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function getParams() {
    try {
      return new URLSearchParams(window.location.search || "");
    } catch (_) {
      return new URLSearchParams();
    }
  }

  function isImmediateNormalYape(root, params) {
    var destination = normalize(params.get("destino"));
    var isRecharge = params.get("recarga") === "true";
    var isService = params.get("modoServicio") === "true";
    var heading = normalize(
      (root.querySelector(".yapeaste-sup") || root.querySelector(".yapeaste"))?.textContent,
    );

    if (isRecharge || isService || heading.indexOf("servicio") !== -1) return false;
    return heading.indexOf("yapeaste") !== -1 && (!destination || destination === "yape");
  }

  function selectedBank(params) {
    var raw = String(params.get("destino") || "").replace(/\s+/g, " ").trim();
    return normalize(raw) === "yape" || !raw ? "Yape" : raw;
  }

  function syncDestinationRow() {
    var root = document.querySelector("app-yapeo");
    if (!root) return;

    var params = getParams();
    if (!isImmediateNormalYape(root, params)) return;

    var details = root.querySelector(".datosts");
    if (!details) return;

    var rows = Array.from(details.children).filter(function (node) {
      return node && node.tagName === "DIV";
    });
    var phoneRow = rows.find(function (row) {
      var label = normalize(row.querySelector("h3")?.textContent);
      return label.indexOf("celular") !== -1;
    });
    if (!phoneRow) return;

    var bank = selectedBank(params);

    var destinationRow = rows.find(function (row) {
      return normalize(row.querySelector("h3")?.textContent) === "destino";
    });

    if (!destinationRow) {
      destinationRow = phoneRow.cloneNode(true);
      destinationRow.setAttribute("data-sonyer-banco-destino-v187", "1");
      phoneRow.insertAdjacentElement("afterend", destinationRow);
    }

    var values = destinationRow.querySelectorAll("h3");
    if (values[0] && values[0].textContent !== "Destino") values[0].textContent = "Destino";
    if (values[1] && values[1].textContent !== bank) values[1].textContent = bank;
  }

  var scheduled = false;
  function scheduleSync() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      syncDestinationRow();
    });
  }

  new MutationObserver(scheduleSync).observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  window.addEventListener("popstate", scheduleSync);
  window.addEventListener("hashchange", scheduleSync);
  document.addEventListener("DOMContentLoaded", scheduleSync);
  scheduleSync();
})();

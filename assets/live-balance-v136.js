(function () {
  "use strict";

  var frame = 0;

  function readBalance(value) {
    var balance = Number(value == null ? localStorage.getItem("monto") : value);
    return Number.isFinite(balance) ? Math.round(balance * 100) / 100 : null;
  }

  function formatBalance(balance) {
    return "S/ " + balance.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function refreshVisibleBalance(value) {
    var balance = readBalance(value);
    if (balance == null) return;
    var amount = document.querySelector("app-home .heNewSaldo");
    if (!amount || !String(amount.textContent || "").trim()) return;
    var next = formatBalance(balance);
    var textNode = amount.firstChild;
    if (!textNode || textNode.nodeType !== 3) return;
    if (textNode.nodeValue !== next) textNode.nodeValue = next;
  }

  function scheduleRefresh(value) {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(function () {
      frame = 0;
      refreshVisibleBalance(value);
    });
  }

  window.addEventListener("sonyer:balance-updated", function (event) {
    scheduleRefresh(event && event.detail ? event.detail.balance : null);
  });
  window.addEventListener("yape-notification", function () {
    scheduleRefresh();
  });
  window.addEventListener("focus", function () {
    scheduleRefresh();
  });
  window.addEventListener("storage", function (event) {
    if (event.key === "monto") scheduleRefresh(event.newValue);
  });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") scheduleRefresh();
  });

  var observer = new MutationObserver(function () {
    scheduleRefresh();
  });
  function observeHome() {
    var root = document.querySelector("app-root") || document.body;
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    scheduleRefresh();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", observeHome, { once: true });
  } else {
    observeHome();
  }
})();

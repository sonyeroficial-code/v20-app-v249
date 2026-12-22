(function () {
  "use strict";

  var selector = [
    "#login-seller-id",
    "#register-seller-id",
    "#change-seller-id",
    "#recovery-seller",
    "input[id*='seller' i]",
    "input[name*='seller' i]"
  ].join(",");

  function isSellerInput(element) {
    return element && element.matches && element.matches(selector);
  }

  function normalize(element) {
    if (!isSellerInput(element)) return false;
    var original = String(element.value || "");
    var normalized = original.replace(/\s+/g, "").toUpperCase();
    if (original === normalized) return false;
    var start = element.selectionStart;
    var end = element.selectionEnd;
    element.value = normalized;
    try { element.setSelectionRange(start, end); } catch (_) {}
    return true;
  }

  document.addEventListener("input", function (event) {
    normalize(event.target);
  }, true);

  document.addEventListener("paste", function (event) {
    if (!isSellerInput(event.target)) return;
    setTimeout(function () {
      if (normalize(event.target)) {
        event.target.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }, 0);
  }, true);

  var style = document.createElement("style");
  style.textContent = selector + "{text-transform:uppercase!important}";
  (document.head || document.documentElement).appendChild(style);
})();

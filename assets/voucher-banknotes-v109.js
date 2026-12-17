(function () {
  "use strict";

  if (window.__voucherBanknotesV109) return;
  window.__voucherBanknotesV109 = true;

  var bills = [
    [10, "/assets/pantallas/voucher/billetes/francisco-bolognesi.webp"],
    [20, "/assets/pantallas/voucher/billetes/jose-quinones.webp"],
    [35, "/assets/pantallas/voucher/billetes/miguel-grau.webp"],
    [50, "/assets/pantallas/voucher/billetes/andres-avelino-caceres.webp"],
    [75, "/assets/pantallas/voucher/billetes/abraham-valdelomar.webp"],
    [100, "/assets/pantallas/voucher/billetes/maria-parado-de-bellido.webp"],
    [150, "/assets/pantallas/voucher/billetes/pedro-paulet.webp"],
    [200, "/assets/pantallas/voucher/billetes/jose-olaya.webp"],
    [350, "/assets/pantallas/voucher/billetes/santa-rosa-de-lima.webp"],
    [Infinity, "/assets/pantallas/voucher/billetes/alfonso-ugarte.webp"],
  ];
  var warmed = Object.create(null);
  var retained = [];

  function sourceForAmount(value) {
    var amount = parseFloat(String(value == null ? "" : value).replace(",", "."));
    if (!Number.isFinite(amount)) return "";
    for (var i = 0; i < bills.length; i += 1) {
      if (amount < bills[i][0]) return bills[i][1];
    }
    return bills[bills.length - 1][1];
  }

  function warm(source, priority) {
    if (!source || warmed[source]) return;
    warmed[source] = true;
    var image = new Image();
    image.decoding = "async";
    try {
      image.fetchPriority = priority || "low";
    } catch (_) {}
    image.src = source;
    retained.push(image);
    if (typeof image.decode === "function") image.decode().catch(function () {});
  }

  function warmFromLocation() {
    try {
      var params = new URLSearchParams(location.search);
      warm(sourceForAmount(params.get("cantidad")), "high");
    } catch (_) {}
  }

  function warmAll() {
    for (var i = 0; i < bills.length; i += 1) warm(bills[i][1], "low");
  }

  warmFromLocation();

  if (document.readyState === "complete") {
    setTimeout(warmAll, 0);
  } else {
    window.addEventListener("load", function () {
      setTimeout(warmAll, 0);
    }, { once: true });
  }

  document.addEventListener("input", function (event) {
    var target = event.target;
    if (!target || target.tagName !== "INPUT") return;
    var inputMode = String(target.inputMode || target.getAttribute("inputmode") || "").toLowerCase();
    if (inputMode === "decimal") warm(sourceForAmount(target.value), "high");
  }, true);

  var originalPushState = history.pushState;
  var originalReplaceState = history.replaceState;
  history.pushState = function () {
    var result = originalPushState.apply(this, arguments);
    warmFromLocation();
    return result;
  };
  history.replaceState = function () {
    var result = originalReplaceState.apply(this, arguments);
    warmFromLocation();
    return result;
  };
  window.addEventListener("popstate", warmFromLocation);

  new MutationObserver(function (mutations) {
    for (var i = 0; i < mutations.length; i += 1) {
      var nodes = mutations[i].addedNodes;
      for (var j = 0; j < nodes.length; j += 1) {
        var node = nodes[j];
        if (!node || node.nodeType !== 1) continue;
        var images = [];
        if (node.matches && node.matches("img.personaje-img")) images.push(node);
        if (node.querySelectorAll) images = images.concat(Array.from(node.querySelectorAll("img.personaje-img")));
        for (var k = 0; k < images.length; k += 1) {
          images[k].loading = "eager";
          images[k].decoding = "async";
          try { images[k].fetchPriority = "high"; } catch (_) {}
        }
      }
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
})();

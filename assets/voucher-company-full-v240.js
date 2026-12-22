(function () {
  "use strict";

  if (window.__sonyerVoucherCompanyFullV240) return;
  window.__sonyerVoucherCompanyFullV240 = true;

  var LEGAL_SUFFIXES = new Set(["SAC", "SA", "SAA", "EIRL", "SRL", "SCRL", "SCS", "SNC", "SPA", "LTDA"]);
  var BUSINESS_WORDS = /\b(EMPRESA|CORPORACION|CORP|INVERSIONES|SERVICIOS|COMERCIAL|COMERCIO|NEGOCIOS|GRUPO|GROUP|TIENDA|BODEGA|MARKET|HOTEL|HOSTAL|RESTAURANT|RESTAURANTE|CLINICA|FARMACIA|MUNICIPALIDAD|UNIVERSIDAD|INSTITUTO|COOPERATIVA|ASOCIACION|CONSORCIO|CONSTRUCTORA|TRANSPORTES|IMPORTACIONES|EXPORTACIONES|DISTRIBUIDORA|INDUSTRIAS|SOLUCIONES|TECNOLOGIA)\b/;
  var LAST_BUSINESS_KEY = "sonyer-last-business-v240";
  var recoveryCache = Object.create(null);
  var frame = 0;

  function phoneDigits(value) {
    var number = String(value || "").replace(/\D/g, "");
    return number.length >= 9 ? number.slice(-9) : "";
  }

  function legalKey(value) {
    return String(value || "").replace(/[^A-Za-z]/g, "").toUpperCase();
  }

  function normalizeName(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\*+$/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function isBusiness(value) {
    var clean = normalizeName(value).toUpperCase();
    if (!clean) return false;
    var words = clean.split(" ");
    return LEGAL_SUFFIXES.has(legalKey(words[words.length - 1])) || BUSINESS_WORDS.test(clean);
  }

  function formatWord(value) {
    var word = String(value || "").replace(/\*/g, "");
    var key = legalKey(word);
    if (LEGAL_SUFFIXES.has(key)) return key;
    return word ? word.charAt(0).toLocaleUpperCase("es-PE") + word.slice(1).toLocaleLowerCase("es-PE") : "";
  }

  function formatBusiness(value) {
    return normalizeName(value).split(" ").filter(Boolean).map(formatWord).join(" ");
  }

  function remember(phone, name) {
    var number = phoneDigits(phone);
    if (!number || !isBusiness(name)) return "";
    var fullName = formatBusiness(name);
    recoveryCache[number] = fullName;
    try {
      localStorage.setItem("FULLNAME_CACHE_" + number, fullName);
      localStorage.setItem(LAST_BUSINESS_KEY, JSON.stringify({ number: number, name: fullName, at: Date.now() }));
    } catch (_) {}
    return fullName;
  }

  function collectFromValue(value, phone, names, depth, seen) {
    if (depth > 6 || value == null) return;
    if (typeof value === "string") return;
    if (typeof value !== "object" || seen.has(value)) return;
    seen.add(value);

    if (Array.isArray(value)) {
      value.forEach(function (item) { collectFromValue(item, phone, names, depth + 1, seen); });
      return;
    }

    var objectPhone = phoneDigits(value.numero || value.telefono || value.phone || value.celular || value.mobile || value.username);
    var objectName = value.nombre || value.name || value.receiverName || value.target_name || value.titular || value.empresa;
    if (objectName && (!phone || objectPhone === phone) && isBusiness(objectName)) names.push(objectName);

    Object.keys(value).forEach(function (key) {
      if (/password|token|secret|authorization/i.test(key)) return;
      collectFromValue(value[key], phone, names, depth + 1, seen);
    });
  }

  function scanStorage(phone) {
    var names = [];
    try {
      var direct = localStorage.getItem("FULLNAME_CACHE_" + phone) || "";
      if (isBusiness(direct)) names.push(direct);

      var last = JSON.parse(localStorage.getItem(LAST_BUSINESS_KEY) || "null");
      if (last && last.number === phone && isBusiness(last.name)) names.push(last.name);

      for (var index = 0; index < localStorage.length; index += 1) {
        var key = localStorage.key(index);
        if (!key || /password|token|secret|authorization/i.test(key)) continue;
        var raw = localStorage.getItem(key);
        if (!raw || raw.length > 600000) continue;
        try { collectFromValue(JSON.parse(raw), phone, names, 0, new WeakSet()); }
        catch (_) {
          if (isBusiness(raw) && key === "FULLNAME_CACHE_" + phone) names.push(raw);
        }
      }
    } catch (_) {}
    return names;
  }

  function candidatesFromUrl(url) {
    try {
      var parsed = new URL(url || location.href, location.href);
      return [
        parsed.searchParams.get("nombreFull"),
        parsed.searchParams.get("nombreCompleto"),
        parsed.searchParams.get("receiverName"),
        parsed.searchParams.get("titular"),
        parsed.searchParams.get("nombre")
      ].filter(Boolean);
    } catch (_) { return []; }
  }

  function recover(phone, extraCandidates) {
    var number = phoneDigits(phone);
    if (!number) return "";
    if (recoveryCache[number]) return recoveryCache[number];

    var names = [];
    (extraCandidates || []).forEach(function (name) { if (isBusiness(name)) names.push(name); });
    candidatesFromUrl(location.href).forEach(function (name) { if (isBusiness(name)) names.push(name); });
    scanStorage(number).forEach(function (name) { if (isBusiness(name)) names.push(name); });

    return names.length ? remember(number, names[0]) : "";
  }

  function phoneFromUrl(url) {
    try {
      var params = new URL(url || location.href, location.href).searchParams;
      return phoneDigits(params.get("numero") || params.get("telefono") || params.get("phone"));
    } catch (_) { return ""; }
  }

  function enrichVoucherUrl(url) {
    if (url == null) return url;
    try {
      var parsed = new URL(String(url), location.href);
      if (!/^\/yapeo(?:\/|$)/.test(parsed.pathname)) return url;
      var number = phoneFromUrl(parsed.href);
      var previousCandidates = candidatesFromUrl(location.href);
      var fullName = recover(number, candidatesFromUrl(parsed.href).concat(previousCandidates));
      if (!fullName) return url;

      parsed.searchParams.set("nombre", fullName);
      parsed.searchParams.set("nombreFull", fullName);
      parsed.searchParams.set("nombreCorto", fullName);
      parsed.searchParams.set("nameMode", "2");
      parsed.searchParams.set("mostrarNombreCompleto", "true");
      return parsed.origin === location.origin ? parsed.pathname + parsed.search + parsed.hash : parsed.href;
    } catch (_) { return url; }
  }

  function patchHistory(method) {
    var original = history[method];
    if (typeof original !== "function") return;
    history[method] = function (state, title, url) {
      return original.call(this, state, title, enrichVoucherUrl(url));
    };
  }

  function applyVisibleName() {
    frame = 0;
    if (!/^\/yapeo(?:\/|$)/.test(location.pathname)) return;
    var number = phoneFromUrl(location.href);
    var fullName = recover(number, candidatesFromUrl(location.href));
    if (!fullName) return;

    var root = document.querySelector("app-yapeo");
    if (!root) return;
    var labels = root.querySelectorAll(".nombre");
    labels.forEach(function (label) {
      if (label.textContent.trim() !== fullName) label.textContent = fullName;
      label.setAttribute("data-company-full-v240", "true");
    });
  }

  function schedule() {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(applyVisibleName);
  }

  patchHistory("pushState");
  patchHistory("replaceState");

  try {
    var current = enrichVoucherUrl(location.href);
    if (current && current !== location.href) history.replaceState(history.state, "", current);
  } catch (_) {}

  window.addEventListener("popstate", schedule, { passive: true });
  window.addEventListener("pageshow", schedule, { passive: true });
  window.addEventListener("storage", function () { recoveryCache = Object.create(null); schedule(); }, { passive: true });
  new MutationObserver(schedule).observe(document.querySelector("app-root") || document.documentElement, { childList: true, subtree: true, characterData: true });
  [0, 100, 350, 900, 1800, 3200].forEach(function (delay) { setTimeout(schedule, delay); });

  window.SONYER_VOUCHER_COMPANY_V240 = Object.freeze({
    isBusiness: isBusiness,
    formatBusiness: formatBusiness,
    recover: recover,
    refresh: schedule
  });
})();

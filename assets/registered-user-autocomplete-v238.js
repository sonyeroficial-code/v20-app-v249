(function () {
  "use strict";

  let timer = 0;
  let lastPhone = "";

  function normalizePhone(value) {
    let phone = String(value || "").replace(/\D/g, "");
    if (phone.length === 11 && phone.startsWith("51")) phone = phone.slice(2);
    return /^9\d{8}$/.test(phone) ? phone : "";
  }

  function registeredName(result) {
    const user = result && result.user || {};
    const name = String(user.name || user.display_name || result && result.name || "").replace(/\s+/g, " ").trim();
    const formatter = window.SONYER_NAME_FORMAT;
    return formatter && typeof formatter.format === "function" ? formatter.format(name) : name;
  }

  function rememberProfile(phone, name) {
    if (!phone || !name) return;
    localStorage.setItem("FULLNAME_CACHE_" + phone, name);
    let contacts = [];
    try {
      const stored = JSON.parse(localStorage.getItem("contactos") || "[]");
      contacts = Array.isArray(stored) ? stored : [];
    } catch (_) {}
    const index = contacts.findIndex(item => normalizePhone(item && (item.numero || item.number || item.phone)) === phone);
    const contact = { numero: phone, nombre: name, app: "Yape", registered: true };
    if (index >= 0) contacts[index] = Object.assign({}, contacts[index], contact);
    else contacts.push(contact);
    localStorage.setItem("contactos", JSON.stringify(contacts));
    window.dispatchEvent(new CustomEvent("sonyer:registered-user-found", { detail: { phone, name } }));
  }

  async function findRegistered(phone) {
    phone = normalizePhone(phone);
    if (!phone || !window.SONYER_SUPABASE || typeof window.SONYER_SUPABASE.lookup !== "function") return "";
    lastPhone = phone;
    try {
      const result = await window.SONYER_SUPABASE.lookup(phone);
      const name = registeredName(result);
      if (name && lastPhone === phone) rememberProfile(phone, name);
      return name;
    } catch (_) {
      return "";
    }
  }

  document.addEventListener("input", event => {
    const input = event.target.closest && event.target.closest("app-yapear .yp-search-input");
    if (!input) return;
    const phone = normalizePhone(input.value);
    clearTimeout(timer);
    if (!phone) return;
    timer = setTimeout(() => findRegistered(phone), 120);
  }, true);

  // También cubre entradas directas a la pantalla de monto.
  const observer = new MutationObserver(() => {
    if (!document.querySelector("app-monto")) return;
    const phone = normalizePhone(new URLSearchParams(location.search).get("numero") || "");
    if (phone && phone !== lastPhone) findRegistered(phone);
  });

  document.addEventListener("DOMContentLoaded", () => {
    observer.observe(document.body, { childList: true, subtree: true });
  });
})();

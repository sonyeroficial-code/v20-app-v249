(function () {
  "use strict";

  const COUNT_KEY = "sonyer-yapeos-realizados-v1";
  const PENDING_PHONE_KEY = "sonyer-numero-pendiente-v1";
  const TRANSFER_ENDPOINT = "https://zsbtgznbqsbkqbpfnume.supabase.co/functions/v1/sonyer-transfers";
  const SUPABASE_KEY = "sb_publishable__R2O4H6CNwKvWJh3Zczu3A_Jr4fnITf";

  function readJson(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "null");
      return value == null ? fallback : value;
    } catch (_) {
      return fallback;
    }
  }

  function normalizePhone(value) {
    let phone = String(value || "").replace(/\D/g, "");
    if (phone.length === 11 && phone.startsWith("51")) phone = phone.slice(2);
    return /^9\d{8}$/.test(phone) ? phone : "";
  }

  function historyCount() {
    const list = readJson("tsfn", []);
    if (!Array.isArray(list)) return 0;
    return list.filter(item => {
      const amount = String(item && (item.montoFormateado || item.monto_formateado || "")).trim();
      return /^-/.test(amount);
    }).length;
  }

  function currentCount() {
    const stored = Math.max(0, Number(localStorage.getItem(COUNT_KEY) || 0) || 0);
    return Math.max(stored, historyCount());
  }

  function syncActivity() {
    const card = document.querySelector("app-cuenta .activity-card");
    const value = card && card.querySelector("strong");
    if (!value) return;
    const count = currentCount();
    localStorage.setItem(COUNT_KEY, String(count));
    if (value.textContent !== String(count)) value.textContent = String(count);
  }

  function setAngularPhone(phone) {
    const input = document.querySelector("app-cuenta #account-phone");
    if (!input) return;
    input.removeAttribute("readonly");
    input.removeAttribute("disabled");
    input.value = phone;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function directProfile(extra) {
    let firebaseCredentials = null;
    try {
      firebaseCredentials = window.SONYER_FIREBASE_V10 && window.SONYER_FIREBASE_V10.getCredentials();
    } catch (_) {}
    const data = readJson("user-data-xmwiizz", {});
    const user = data && data.usuario || {};
    return {
      action: "register-user",
      username: String(firebaseCredentials && firebaseCredentials.username || user.username || data.username || localStorage.getItem("username") || "").trim(),
      password: String(firebaseCredentials && firebaseCredentials.password || user.password || data.password || localStorage.getItem("clave") || localStorage.getItem("password") || ""),
      seller_id: String(firebaseCredentials && firebaseCredentials.seller_id || user.seller_id || data.seller_id || localStorage.getItem("seller_id") || "").trim().toUpperCase(),
      phone: normalizePhone(extra && (extra.phone || extra.tel)) || normalizePhone(localStorage.getItem("tel") || ""),
      display_name: String(extra && (extra.name || extra.nombre) || localStorage.getItem("titular") || "").trim()
    };
  }

  async function directRegister(extra) {
    const profile = directProfile(extra);
    if (!profile.username || !profile.password || !profile.seller_id) {
      const error = new Error("faltan las credenciales de la sesión");
      error.status = 400;
      throw error;
    }
    const response = await fetch(TRANSFER_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
        Authorization: "Bearer " + SUPABASE_KEY,
        "x-client-info": "sonyer-v20-profile-fallback"
      },
      body: JSON.stringify(profile)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.ok === false) {
      const error = new Error(String(result.error || "Supabase respondió " + response.status));
      error.status = response.status;
      throw error;
    }
    return result;
  }

  async function registerWithRetry(phone, name) {
    let lastError = null;
    const extra = { phone, tel: phone, name, nombre: name };
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const api = window.SONYER_SUPABASE;
        return api && typeof api.registerProfile === "function"
          ? await api.registerProfile(extra)
          : await directRegister(extra);
      } catch (error) {
        lastError = error;
        if (error && Number(error.status) >= 400 && Number(error.status) < 500) throw error;
        if (attempt < 2) await wait(700 + attempt * 500);
      }
    }
    throw lastError || new Error("No se pudo conectar con Supabase");
  }

  function setSaveState(button, text, busy) {
    const label = button.querySelector("span");
    if (label) label.textContent = text;
    button.classList.toggle("sonyer-saving", !!busy);
    button.disabled = !!busy;
  }

  function phoneDigits(value) {
    let phone = String(value || "").replace(/\D/g, "");
    if (phone.length === 11 && phone.startsWith("51")) phone = phone.slice(2);
    return phone.slice(0, 9);
  }

  function lookupShowsRegistered(result, phone) {
    const queue = [result];
    const seen = new Set();
    while (queue.length) {
      const value = queue.shift();
      if (!value || typeof value !== "object" || seen.has(value)) continue;
      seen.add(value);
      if (Array.isArray(value)) {
        value.forEach(item => queue.push(item));
        continue;
      }
      if (value.registered === true || value.exists === true || value.found === true) return true;
      const foundPhone = normalizePhone(value.phone || value.number || value.numero || value.phoneNumber);
      const hasIdentity = Boolean(
        value.display_name || value.name || value.nombre || value.titular ||
        value.username || value.seller_id || value.sellerId || value.user_id || value.userId
      );
      if (foundPhone === phone && hasIdentity) return true;
      ["profile", "contact", "data", "result", "row", "rows", "item", "items", "record", "records", "user"]
        .forEach(key => { if (value[key]) queue.push(value[key]); });
    }
    return false;
  }

  function isDuplicateError(error) {
    const status = Number(error && error.status || 0);
    const message = String(error && (error.message || error.error) || "")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    return status === 409 || /pertenece a otr|ya.*registrad|numero.*registrad|telefono.*registrad|en uso|duplicad|already.*(exists|registered|used)/.test(message);
  }

  function isPhoneNotRegisteredError(error) {
    const message = String(error && (error.message || error.error) || "")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const missing = /no .{0,24}(?:registrad|encontr|existe)|inexistente|not found|no record|sin registro/.test(message);
    const phoneProfile = /usuario|perfil|numero|telefono|phone|user|record/.test(message);
    return missing && phoneProfile;
  }

  function phoneValidationParts(input) {
    const field = input && input.closest(".phone-field");
    if (!field) return {};
    let status = field.nextElementSibling;
    if (!status || !status.classList.contains("phone-validation-status")) {
      status = document.createElement("p");
      status.className = "phone-validation-status";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      field.insertAdjacentElement("afterend", status);
    }
    return { field, status, button: field.querySelector("button") };
  }

  function setPhoneValidation(input, state, message) {
    const parts = phoneValidationParts(input);
    if (!parts.field) return;
    ["phone-checking", "phone-duplicate", "phone-available", "phone-invalid"]
      .forEach(name => parts.field.classList.remove(name));
    if (state && state !== "idle") parts.field.classList.add("phone-" + state);
    input.dataset.sonyerPhoneState = state || "idle";
    input.setAttribute("aria-invalid", String(state === "duplicate" || state === "invalid"));
    parts.status.textContent = message || "";
    parts.status.hidden = !message;
    parts.status.className = "phone-validation-status" + (state ? " " + state : "");
    if (parts.button) parts.button.disabled = state === "checking" || state === "duplicate" || state === "invalid";
  }

  async function validatePhoneInput(input, force) {
    if (!input) return { ok: false, invalid: true };
    if (force) {
      window.clearTimeout(Number(input.dataset.sonyerPhoneTimer || 0));
      input.dataset.sonyerPhoneTimer = "";
    }
    const digits = phoneDigits(input.value);
    if (input.value !== digits) input.value = digits;
    const phone = normalizePhone(digits);
    if (!phone) {
      setPhoneValidation(input, force ? "invalid" : "idle", force ? "Ingresa un número celular válido de 9 dígitos." : "");
      return { ok: false, invalid: true };
    }

    const original = normalizePhone(localStorage.getItem("tel") || "");
    if (phone === original) {
      setPhoneValidation(input, "idle", "");
      return { ok: true, phone, current: true };
    }

    const requestId = String(Date.now()) + Math.random().toString(16).slice(2);
    input.dataset.sonyerPhoneRequest = requestId;
    setPhoneValidation(input, "checking", "Verificando número…");
    try {
      const api = window.SONYER_SUPABASE;
      if (!api || typeof api.lookup !== "function") throw new Error("Servicio de validación no disponible");
      const result = await api.lookup(phone);
      if (input.dataset.sonyerPhoneRequest !== requestId || normalizePhone(input.value) !== phone) {
        return { ok: false, stale: true };
      }
      if (lookupShowsRegistered(result, phone)) {
        setPhoneValidation(input, "duplicate", "Este número ya está registrado.");
        return { ok: false, phone, duplicate: true };
      }
      setPhoneValidation(input, "available", "Número disponible.");
      return { ok: true, phone };
    } catch (error) {
      if (input.dataset.sonyerPhoneRequest !== requestId) return { ok: false, stale: true };
      if (isDuplicateError(error)) {
        setPhoneValidation(input, "duplicate", "Este número ya está registrado.");
        return { ok: false, phone, duplicate: true };
      }
      if (isPhoneNotRegisteredError(error)) {
        setPhoneValidation(input, "available", "Número disponible.");
        return { ok: true, phone };
      }
      setPhoneValidation(input, "invalid", "No se pudo verificar el número. Revisa tu conexión.");
      return { ok: false, phone, unavailable: true };
    }
  }

  function smsTokenState() {
    try {
      return window.SONYER_SMS_TOKEN_FIREBASE?.getState?.() ||
        JSON.parse(localStorage.getItem("sonyer-sms-firebase-token-v1") || "null");
    } catch (_) {
      return null;
    }
  }

  function smsInlineStatus(card) {
    let status = card.querySelector(".token-inline-status");
    if (!status) {
      status = document.createElement("p");
      status.className = "token-inline-status";
      const action = card.querySelector(".token-activate-button");
      (action || card.lastElementChild).insertAdjacentElement("afterend", status);
    }
    return status;
  }

  function showSmsStatus(card, text, kind) {
    const status = smsInlineStatus(card);
    status.textContent = text || "";
    status.dataset.kind = kind || "";
    status.hidden = !text;
  }

  function showSmsPurchaseModal() {
    const current = document.querySelector(".sonyer-sms-purchase-overlay");
    if (current) return;

    const overlay = document.createElement("div");
    overlay.className = "sonyer-sms-purchase-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "sonyer-sms-purchase-title");
    overlay.innerHTML = `
      <section class="sonyer-sms-purchase-card">
        <button type="button" class="sonyer-sms-purchase-close" aria-label="Cerrar">×</button>
        <span class="sonyer-sms-purchase-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z"></path><path d="M8 9h8M8 13h5"></path></svg>
        </span>
        <p class="sonyer-sms-purchase-kicker">MENSAJES SMS</p>
        <h2 id="sonyer-sms-purchase-title">No tienes SMS disponibles</h2>
        <p class="sonyer-sms-purchase-copy">Compra un token para seguir enviando tus mensajes.</p>
        <div class="sonyer-sms-purchase-seller">
          <strong>Sonyer</strong><span>@bebote19</span>
        </div>
        <button type="button" class="sonyer-sms-purchase-buy">Comprar token en Telegram</button>
        <button type="button" class="sonyer-sms-purchase-later">Ahora no</button>
      </section>`;

    const close = () => {
      document.removeEventListener("keydown", onKeydown);
      overlay.remove();
    };
    const onKeydown = event => {
      if (event.key === "Escape") close();
    };
    overlay.addEventListener("click", event => {
      if (event.target === overlay || event.target.closest(".sonyer-sms-purchase-close, .sonyer-sms-purchase-later")) close();
    });
    overlay.querySelector(".sonyer-sms-purchase-buy").addEventListener("click", () => {
      const telegram = "https://t.me/bebote19";
      close();
      window.location.href = telegram;
    });
    document.addEventListener("keydown", onKeydown);
    document.body.appendChild(overlay);
    setTimeout(() => overlay.classList.add("visible"), 10);
    setTimeout(() => overlay.querySelector(".sonyer-sms-purchase-buy")?.focus(), 80);
  }

  function applySmsTokenState(root) {
    const card = root.querySelector(".service-blue");
    if (!card) return;
    const state = smsTokenState();
    const toggle = card.querySelector(".switch");
    const count = card.querySelector(".service-copy span");
    const input = card.querySelector(".token-field input");
    if (!state || !state.code) {
      toggle?.classList.remove("on");
      toggle?.setAttribute("aria-checked", "false");
      return;
    }
    const credits = Math.max(0, Number(state.credits || 0));
    const enabled = localStorage.getItem("localSms") !== "false" && credits > 0;
    if (input && input.value !== state.code) {
      input.value = state.code;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const countText = credits + " consultas disponibles";
    if (count && count.textContent !== countText) count.textContent = countText;
    toggle?.classList.toggle("on", enabled);
    toggle?.setAttribute("aria-checked", String(enabled));
    card.classList.toggle("active", enabled);
  }

  function removeLegacySmsOverlay(root) {
    root.querySelectorAll(".overlay").forEach(overlay => {
      const text = String(overlay.textContent || "").toUpperCase();
      if (!text.includes("TOKEN INEXISTENTE") && !text.includes("COMPRA CON @")) return;
      overlay.remove();
      const card = root.querySelector(".service-blue");
      if (card) showSmsStatus(card, "Ese aviso pertenecía al sistema antiguo. Usa Activar token para validar con Firebase.", "error");
    });
  }

  function updateSavedContact(phone, name) {
    const contacts = readJson("contactos", []);
    const list = Array.isArray(contacts) ? contacts : [];
    const index = list.findIndex(item => normalizePhone(item && (item.numero || item.number || item.phone)) === phone);
    const next = { numero: phone, nombre: name, app: "Yape", registered: true };
    if (index >= 0) list[index] = Object.assign({}, list[index], next);
    else list.push(next);
    localStorage.setItem("contactos", JSON.stringify(list));
    localStorage.setItem("FULLNAME_CACHE_" + phone, name);
    return index >= 0;
  }

  async function savePhoneOnly(button) {
    const root = document.querySelector("app-cuenta");
    const input = root && root.querySelector("#account-phone");
    const nameInput = root && root.querySelector(".identity-name input");
    if (!root || !input || button.dataset.sonyerSaving === "1") return;

    button.dataset.sonyerSaving = "1";
    button.disabled = true;
    button.classList.add("sonyer-phone-saving");
    const validation = await validatePhoneInput(input, true);
    if (!validation.ok) {
      button.dataset.sonyerSaving = "0";
      button.classList.remove("sonyer-phone-saving");
      if (!validation.stale) input.focus();
      return;
    }

    const phone = validation.phone;
    const current = normalizePhone(localStorage.getItem("tel") || "");
    if (phone === current) {
      setPhoneValidation(input, "available", "Este número ya pertenece a tu cuenta.");
      button.dataset.sonyerSaving = "0";
      button.classList.remove("sonyer-phone-saving");
      button.disabled = false;
      return;
    }

    const name = String(nameInput && nameInput.value || localStorage.getItem("titular") || "").replace(/\s+/g, " ").trim();
    try {
      await registerWithRetry(phone, name);
      localStorage.setItem("tel", phone);
      updateSavedContact(phone, name);
      try {
        await window.fetch("/api/save_phone", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ number: phone, name, app: "Yape" })
        });
      } catch (_) {}
      localStorage.removeItem(PENDING_PHONE_KEY);
      setAngularPhone(phone);
      setPhoneValidation(input, "available", "Número actualizado correctamente.");
      window.dispatchEvent(new CustomEvent("sonyer:profile-updated", { detail: { phone, name } }));
    } catch (error) {
      if (isDuplicateError(error)) setPhoneValidation(input, "duplicate", "Este número ya está registrado.");
      else setPhoneValidation(input, "invalid", "No se pudo verificar el número. Revisa tu conexión.");
    } finally {
      button.dataset.sonyerSaving = "0";
      button.classList.remove("sonyer-phone-saving");
      button.disabled = input.dataset.sonyerPhoneState === "duplicate" || input.dataset.sonyerPhoneState === "invalid";
    }
  }

  async function saveAllChanges(button) {
    const root = document.querySelector("app-cuenta");
    if (!root || button.dataset.sonyerSaving === "1") return;
    const nameInput = root.querySelector(".identity-name input");
    const phoneInput = root.querySelector("#account-phone");
    const balanceInput = root.querySelector(".balance-value input");
    const name = String(nameInput && nameInput.value || "").replace(/\s+/g, " ").trim();
    const phone = normalizePhone(phoneInput && phoneInput.value || "");
    const balanceText = String(balanceInput && balanceInput.value || "").replace(",", ".").trim();
    const balance = Number(balanceText);

    if (name.length < 2) {
      setSaveState(button, "Escribe un nombre válido", false);
      nameInput && nameInput.focus();
      setTimeout(() => setSaveState(button, "Guardar cambios", false), 1800);
      return;
    }
    if (!phone) {
      setSaveState(button, "Ingresa 9 dígitos", false);
      phoneInput && phoneInput.focus();
      setTimeout(() => setSaveState(button, "Guardar cambios", false), 1800);
      return;
    }
    if (!Number.isFinite(balance) || balance < 0) {
      setSaveState(button, "Revisa el saldo", false);
      balanceInput && balanceInput.focus();
      setTimeout(() => setSaveState(button, "Guardar cambios", false), 1800);
      return;
    }

    button.dataset.sonyerSaving = "1";
    setSaveState(button, "Verificando número…", true);

    const validation = await validatePhoneInput(phoneInput, true);
    if (!validation.ok) {
      button.dataset.sonyerSaving = "0";
      setSaveState(button, validation.duplicate ? "Número ya registrado" : "Revisa el número", false);
      if (!validation.stale) phoneInput.focus();
      setTimeout(() => setSaveState(button, "Guardar cambios", false), 2200);
      return;
    }

    setSaveState(button, "Guardando en la base de datos…", true);

    try {
      await registerWithRetry(phone, name);

      localStorage.setItem("titular", name);
      localStorage.setItem("tel", phone);
      localStorage.setItem("monto", String(Math.round(balance * 100) / 100));
      updateSavedContact(phone, name);
      setAngularPhone(phone);

      if (window.SONYER_SUPABASE) {
        try {
          await window.fetch("/api/save_phone", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ number: phone, name, app: "Yape" })
          });
        } catch (_) {}
      }
      localStorage.removeItem(PENDING_PHONE_KEY);
      window.dispatchEvent(new CustomEvent("sonyer:profile-updated", { detail: { phone, name, balance } }));
      setSaveState(button, "Datos actualizados ✓", false);
      await wait(750);
    } catch (requestError) {
      if (isDuplicateError(requestError)) {
        setPhoneValidation(phoneInput, "duplicate", "Este número ya está registrado.");
        setSaveState(button, "Número ya registrado", false);
      } else {
        setPhoneValidation(phoneInput, "invalid", "No se pudo verificar el número. Revisa tu conexión.");
        setSaveState(button, "No se pudo verificar", false);
      }
      button.dataset.sonyerSaving = "0";
      phoneInput.focus();
      setTimeout(() => setSaveState(button, "Guardar cambios", false), 3000);
      return;
    }

    button.dataset.sonyerSaving = "0";
    button.dataset.sonyerBypass = "1";
    setSaveState(button, "Guardar cambios", false);
    button.click();
  }

  function enhanceSmsToken(root) {
    const card = root.querySelector(".service-blue");
    const main = card && card.querySelector(".service-main");
    const field = card && card.querySelector(".token-field");
    if (!card || !main || !field) return;

    let opener = card.querySelector(".token-chevron");
    if (!opener) {
      opener = document.createElement("button");
      opener.type = "button";
      opener.className = "token-chevron";
      opener.setAttribute("aria-label", "Agregar token SMS");
      opener.setAttribute("aria-expanded", "false");
      field.hidden = true;
      const toggle = main.querySelector(".switch");
      main.insertBefore(opener, toggle || null);
    }

    if (opener.dataset.sonyerTokenUi !== "1") {
      const cleanOpener = opener.cloneNode(false);
      opener.replaceWith(cleanOpener);
      opener = cleanOpener;
      opener.dataset.sonyerTokenUi = "1";
      opener.innerHTML = '<span>Agregar token</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg>';
      opener.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        const willOpen = field.hidden;
        field.hidden = !willOpen;
        card.classList.toggle("token-open", willOpen);
        opener.setAttribute("aria-expanded", String(willOpen));
        const label = opener.querySelector("span");
        if (label) label.textContent = willOpen ? "Ocultar" : "Agregar token";
        if (willOpen) setTimeout(() => field.querySelector("input")?.focus(), 120);
      });
    }

    let activate = card.querySelector(".token-activate-button");
    if (!activate) {
      activate = document.createElement("button");
      activate.type = "button";
      activate.className = "token-activate-button";
      activate.textContent = "Activar token";
      field.insertAdjacentElement("afterend", activate);
      activate.hidden = field.hidden;
      activate.addEventListener("click", async event => {
        event.preventDefault();
        event.stopPropagation();
        const input = field.querySelector("input");
        const token = String(input && input.value || "").trim();
        if (!token) {
          activate.textContent = "Escribe tu token";
          input && input.focus();
          setTimeout(() => { activate.textContent = "Activar token"; }, 1600);
          return;
        }
        activate.disabled = true;
        activate.textContent = "Verificando en Firebase…";
        showSmsStatus(card, "", "");
        try {
          const api = window.SONYER_SMS_TOKEN_FIREBASE;
          if (!api || typeof api.activate !== "function") throw new Error("Firebase todavía está cargando. Intenta nuevamente.");
          const state = await api.activate(token);
          applySmsTokenState(root);
          showSmsStatus(card, "Token activado · " + state.credits + " SMS disponibles", "ok");
          activate.textContent = "Token activado ✓";
          setTimeout(() => { activate.textContent = "Activar token"; }, 1600);
        } catch (error) {
          showSmsStatus(card, error && error.message || "No se pudo activar el token.", "error");
          activate.textContent = "Activar token";
        } finally {
          activate.disabled = false;
        }
      });
    }

    const syncActionVisibility = () => {
      activate.hidden = field.hidden;
    };
    syncActionVisibility();
    if (opener.dataset.sonyerTokenVisibility !== "1") {
      opener.dataset.sonyerTokenVisibility = "1";
      opener.addEventListener("click", () => setTimeout(syncActionVisibility, 0));
    }
  }

  function prepareAccount() {
    const root = document.querySelector("app-cuenta");
    if (!root) return;
    document.documentElement.classList.add("v234-account-current-ready");
    root.style.setProperty("visibility", "visible", "important");
    root.style.setProperty("opacity", "1", "important");
    const input = root.querySelector("#account-phone");
    if (input) {
      input.removeAttribute("readonly");
      input.removeAttribute("disabled");
      input.style.pointerEvents = "auto";
      input.setAttribute("aria-label", "Editar número de celular");
      phoneValidationParts(input);
      if (input.dataset.sonyerPhoneValidation !== "1") {
        input.dataset.sonyerPhoneValidation = "1";
        input.addEventListener("input", () => {
          window.clearTimeout(Number(input.dataset.sonyerPhoneTimer || 0));
          const digits = phoneDigits(input.value);
          if (input.value !== digits) input.value = digits;
          setPhoneValidation(input, "idle", "");
          if (digits.length === 9) {
            const timer = window.setTimeout(() => validatePhoneInput(input, false), 420);
            input.dataset.sonyerPhoneTimer = String(timer);
          }
        });
        input.addEventListener("blur", () => {
          if (phoneDigits(input.value).length === 9 && input.dataset.sonyerPhoneState === "idle") {
            validatePhoneInput(input, false);
          }
        });
      }
    }
    enhanceSmsToken(root);
    removeLegacySmsOverlay(root);
    applySmsTokenState(root);
    syncActivity();
  }

  document.addEventListener("click", event => {
    const toggle = event.target.closest && event.target.closest("app-cuenta .service-blue .switch");
    if (!toggle) return;
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
    const root = document.querySelector("app-cuenta");
    const card = root && root.querySelector(".service-blue");
    const state = smsTokenState();
    if (!root || !card) return;
    if (!state || !state.code || Math.max(0, Number(state.credits || 0)) <= 0) {
      window.SONYER_SMS_TOKEN_FIREBASE?.setEnabled?.(false);
      applySmsTokenState(root);
      showSmsPurchaseModal();
      return;
    }
    const enabled = localStorage.getItem("localSms") === "false";
    window.SONYER_SMS_TOKEN_FIREBASE?.setEnabled?.(enabled);
    applySmsTokenState(root);
    showSmsStatus(card, enabled ? "Mensajes SMS activados." : "Mensajes SMS desactivados.", "ok");
  }, true);

  document.addEventListener("click", event => {
    const button = event.target.closest && event.target.closest("app-cuenta .phone-field button");
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
    savePhoneOnly(button);
  }, true);

  document.addEventListener("click", event => {
    const button = event.target.closest && event.target.closest("app-cuenta .save-button");
    if (!button) return;
    if (button.dataset.sonyerBypass === "1") {
      delete button.dataset.sonyerBypass;
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
    saveAllChanges(button);
  }, true);

  window.addEventListener("sonyer:yapeos-updated", syncActivity);
  window.addEventListener("sonyer:sms-token-updated", () => {
    const root = document.querySelector("app-cuenta");
    if (root) applySmsTokenState(root);
  });
  window.addEventListener("storage", syncActivity);
  window.addEventListener("online", async () => {
    if (!localStorage.getItem(PENDING_PHONE_KEY)) return;
    try {
      await window.SONYER_SUPABASE.register();
      localStorage.removeItem(PENDING_PHONE_KEY);
    } catch (_) {}
  });

  const observer = new MutationObserver(prepareAccount);
  document.addEventListener("DOMContentLoaded", () => {
    observer.observe(document.body, { childList: true, subtree: true });
    prepareAccount();
  });
})();

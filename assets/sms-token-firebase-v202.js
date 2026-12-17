(function () {
  "use strict";

  var API_KEY = "AIzaSyCfjKjr5rqM8qzpUpgqKfWMx3QsiPMHUeY";
  var PROJECT_ID = "login-48d79";
  var SESSION_KEY = "yape-sms-firebase-session-v1";
  var ACCOUNT_KEY = "yape-sms-firebase-account-v1";
  var STATE_KEY = "sonyer-sms-firebase-token-v1";
  var LAST_SEND_KEY = "sonyer-sms-firebase-last-send-v202";
  var DEFAULT_BASE = "x1zvn4.api.infobip.com";
  var DEFAULT_SENDER = "InfoSMS";
  var DEFAULT_TEMPLATE = "{codigo} {titular} te envio S/ {monto}";
  var FIRESTORE_URL = "https://firestore.googleapis.com/v1/projects/" + PROJECT_ID +
    "/databases/(default)/documents/";
  var sending = false;

  function safeJson(value, fallback) {
    try { return JSON.parse(value); } catch (_) { return fallback; }
  }

  function randomText(length) {
    var alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
    var bytes = new Uint8Array(length);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(bytes);
    else for (var i = 0; i < length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    var value = "";
    for (var index = 0; index < length; index += 1) value += alphabet[bytes[index] % alphabet.length];
    return value;
  }

  function cleanCode(value) {
    return String(value || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 40);
  }

  function cleanTemplateId(value) {
    return String(value || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 40);
  }

  function directAccount() {
    var saved = safeJson(localStorage.getItem(ACCOUNT_KEY), null);
    if (saved && saved.email && saved.password) return saved;
    saved = {
      email: "app.sms." + randomText(18).toLowerCase() + "@login-48d79.firebaseapp.com",
      password: "Sms!" + randomText(28)
    };
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(saved));
    return saved;
  }

  async function identity(path, payload) {
    var response = await fetch(
      "https://identitytoolkit.googleapis.com/v1/" + path + "?key=" + encodeURIComponent(API_KEY),
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }
    );
    var data = await response.json().catch(function () { return {}; });
    if (!response.ok) throw new Error(data && data.error && data.error.message || "No se pudo abrir Firebase.");
    return data;
  }

  async function createSession() {
    var account = directAccount();
    var data;
    try {
      data = await identity("accounts:signInWithPassword", {
        email: account.email, password: account.password, returnSecureToken: true
      });
    } catch (_) {
      data = await identity("accounts:signUp", {
        email: account.email, password: account.password, returnSecureToken: true
      });
    }
    var session = {
      idToken: data.idToken,
      refreshToken: data.refreshToken,
      localId: data.localId,
      expiresIn: Number(data.expiresIn || 3600),
      savedAt: Date.now()
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }

  async function refreshSession(session) {
    var response = await fetch(
      "https://securetoken.googleapis.com/v1/token?key=" + encodeURIComponent(API_KEY),
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(session.refreshToken)
      }
    );
    var data = await response.json().catch(function () { return {}; });
    if (!response.ok) throw new Error("La sesion de Firebase vencio.");
    session.idToken = data.id_token;
    session.refreshToken = data.refresh_token || session.refreshToken;
    session.localId = data.user_id || session.localId;
    session.expiresIn = Number(data.expires_in || 3600);
    session.savedAt = Date.now();
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }

  async function activeSession() {
    var session = safeJson(localStorage.getItem(SESSION_KEY), null);
    if (!session || !session.idToken || !session.refreshToken) return createSession();
    var expires = Number(session.expiresIn || 3600) * 1000;
    if (Date.now() - Number(session.savedAt || 0) > Math.max(60000, expires - 120000)) {
      try { return await refreshSession(session); }
      catch (_) {
        localStorage.removeItem(SESSION_KEY);
        return createSession();
      }
    }
    return session;
  }

  function decodeValue(value) {
    if (!value || typeof value !== "object") return null;
    if ("stringValue" in value) return value.stringValue;
    if ("booleanValue" in value) return !!value.booleanValue;
    if ("integerValue" in value) return Number(value.integerValue);
    if ("doubleValue" in value) return Number(value.doubleValue);
    if ("timestampValue" in value) return value.timestampValue;
    if ("nullValue" in value) return null;
    if ("arrayValue" in value) return ((value.arrayValue && value.arrayValue.values) || []).map(decodeValue);
    if ("mapValue" in value) {
      var result = {};
      var fields = value.mapValue && value.mapValue.fields || {};
      Object.keys(fields).forEach(function (key) { result[key] = decodeValue(fields[key]); });
      return result;
    }
    return null;
  }

  function decodeDocument(document) {
    var result = {};
    var fields = document && document.fields || {};
    Object.keys(fields).forEach(function (key) { result[key] = decodeValue(fields[key]); });
    return result;
  }

  function encodeValue(value) {
    if (value === null || value === undefined) return { nullValue: null };
    if (typeof value === "boolean") return { booleanValue: value };
    if (typeof value === "number") {
      return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
    }
    if (Array.isArray(value)) return { arrayValue: { values: value.map(encodeValue) } };
    if (typeof value === "object") {
      var map = {};
      Object.keys(value).forEach(function (key) { map[key] = encodeValue(value[key]); });
      return { mapValue: { fields: map } };
    }
    return { stringValue: String(value) };
  }

  function encodeFields(data) {
    var fields = {};
    Object.keys(data).forEach(function (key) { fields[key] = encodeValue(data[key]); });
    return fields;
  }

  async function firestore(path, options) {
    var session = await activeSession();
    var response = await fetch(FIRESTORE_URL + path, Object.assign({}, options || {}, {
      headers: Object.assign({
        Authorization: "Bearer " + session.idToken,
        "Content-Type": "application/json"
      }, options && options.headers || {})
    }));
    var data = await response.json().catch(function () { return {}; });
    if (!response.ok) {
      var error = new Error(data && data.error && data.error.message || "No se pudo consultar Firebase.");
      error.status = response.status;
      if (response.status === 403) error.message = "Firebase bloqueo el acceso al sistema SMS.";
      throw error;
    }
    return data;
  }

  async function getDocument(collection, id) {
    try {
      return decodeDocument(await firestore(
        encodeURIComponent(collection) + "/" + encodeURIComponent(id),
        { method: "GET" }
      ));
    } catch (error) {
      if (error.status === 404) return null;
      throw error;
    }
  }

  async function setDocument(collection, id, data) {
    return decodeDocument(await firestore(
      encodeURIComponent(collection) + "/" + encodeURIComponent(id),
      { method: "PATCH", body: JSON.stringify({ fields: encodeFields(data) }) }
    ));
  }

  async function listTemplates() {
    var store = await getDocument("sms_settings", "templates") || {};
    return Array.isArray(store.items) ? store.items : [];
  }

  async function resolveToken(value) {
    var code = cleanCode(value);
    var token = await getDocument("sms_tokens", code);
    if (!token) throw new Error("Token no encontrado en Firebase.");
    if (token.active !== true) throw new Error("Este token esta bloqueado.");
    if (Math.max(0, Number(token.credits || 0)) <= 0) throw new Error("Este token ya no tiene SMS disponibles.");
    if (token.expiresAt && new Date(token.expiresAt).getTime() < Date.now()) {
      throw new Error("Este token vencio.");
    }
    if (token.templateId) {
      var wanted = cleanTemplateId(token.templateId);
      var template = (await listTemplates()).find(function (item) {
        return cleanTemplateId(item && item.id) === wanted;
      });
      if (!template || template.active === false) throw new Error("La plantilla de este token no esta disponible.");
      token.template = String(template.text || token.template || DEFAULT_TEMPLATE);
      token.templateName = String(template.name || token.templateName || "Plantilla");
    }
    var settings = await getDocument("sms_settings", "main") || {};
    if (!String(settings.providerKey || "").trim()) {
      throw new Error("El administrador todavia no configuro Infobip.");
    }
    return { code: code, token: token, settings: settings };
  }

  function currentState() {
    var state = safeJson(localStorage.getItem(STATE_KEY), null);
    if (!state || !state.code) return null;
    return state;
  }

  function saveState(state) {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
    localStorage.setItem("token_sms", state.code);
    window.dispatchEvent(new CustomEvent("sonyer:sms-token-updated", { detail: state }));
    return state;
  }

  async function activate(value) {
    var code = cleanCode(value);
    if (!/^SMS-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) {
      throw new Error("El formato del token no es valido.");
    }
    var resolved = await resolveToken(code);
    var token = resolved.token;
    var credits = Math.max(0, Number(token.credits || 0));
    var state = {
      code: code,
      credits: credits,
      totalCredits: Math.max(credits, Number(token.totalCredits || credits)),
      templateId: String(token.templateId || ""),
      templateName: String(token.templateName || ""),
      template: String(token.template || DEFAULT_TEMPLATE),
      expiresAt: String(token.expiresAt || ""),
      activatedAt: new Date().toISOString()
    };
    localStorage.setItem("localSms", "true");
    return saveState(state);
  }

  function setEnabled(value) {
    var state = currentState();
    var enabled = !!value && !!state && Number(state.credits || 0) > 0;
    localStorage.setItem("localSms", JSON.stringify(enabled));
    window.dispatchEvent(new CustomEvent("sonyer:sms-token-updated", { detail: state }));
  }

  function normalizePhone(value) {
    var phone = String(value || "").replace(/\D/g, "");
    if (phone.indexOf("00") === 0) phone = phone.slice(2);
    if (phone.length === 9) phone = "51" + phone;
    if (!/^\d{10,15}$/.test(phone)) throw new Error("Numero de celular no valido.");
    return phone;
  }

  function renderTemplate(template, values) {
    return String(template || DEFAULT_TEMPLATE)
      .replace(/\{(codigo|titular|nombre|monto|numero)\}/g, function (_, key) {
        return values[key] == null ? "" : String(values[key]);
      })
      .replace(/\s+/g, " ")
      .trim();
  }

  function securityCode() {
    return String(Math.floor(Math.random() * 100000)).padStart(5, "0");
  }

  function normalizeBase(value) {
    return String(value || DEFAULT_BASE).trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");
  }

  async function sendProvider(phone, message, settings) {
    var providerKey = String(settings.providerKey || "").trim();
    var response = await fetch("https://" + normalizeBase(settings.baseUrl) + "/sms/3/messages", {
      method: "POST",
      headers: {
        Authorization: "App " + providerKey,
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        messages: [{
          sender: String(settings.sender || DEFAULT_SENDER),
          destinations: [{ to: normalizePhone(phone) }],
          content: { text: String(message || "").trim() }
        }]
      })
    });
    var data = await response.json().catch(function () { return {}; });
    if (!response.ok) {
      var detail = data && data.requestError && data.requestError.serviceException &&
        data.requestError.serviceException.text;
      if (detail) throw new Error(String(detail));
      if (response.status === 401) throw new Error("Infobip rechazo la clave configurada.");
      if (response.status === 403) throw new Error("La cuenta SMS no tiene permiso para enviar.");
      throw new Error("Infobip rechazo el envio (" + response.status + ").");
    }
    var item = data && data.messages && data.messages[0] || {};
    var status = item.status || {};
    return {
      ok: true,
      messageId: String(item.messageId || ""),
      status: String(status.name || status.groupName || "ACEPTADO")
    };
  }

  async function consumeCredit(code, messageId) {
    var token = await getDocument("sms_tokens", code);
    if (!token || token.active !== true) throw new Error("Token SMS inactivo.");
    var credits = Math.max(0, Number(token.credits || 0));
    if (credits <= 0) throw new Error("Sin SMS disponibles.");
    token.credits = credits - 1;
    token.used = Math.max(0, Number(token.used || 0)) + 1;
    token.lastUsedAt = new Date().toISOString();
    token.lastMessageId = String(messageId || "");
    return setDocument("sms_tokens", code, token);
  }

  function sendSignature(payload) {
    return [payload.phone, payload.amount, payload.operation, payload.name, payload.date].join("|");
  }

  function alreadySent(signature) {
    var last = safeJson(sessionStorage.getItem(LAST_SEND_KEY), null);
    return !!last && last.signature === signature && Date.now() - Number(last.at || 0) < 300000;
  }

  function markSent(signature, status) {
    sessionStorage.setItem(LAST_SEND_KEY, JSON.stringify({
      signature: signature,
      status: status,
      at: Date.now()
    }));
  }

  async function sendVoucher(payload) {
    payload = payload || {};
    if (sending || localStorage.getItem("localSms") === "false") return { skipped: true };
    var state = currentState();
    if (!state || !state.code) throw new Error("Primero activa un token SMS.");
    var phone = String(payload.phone || "").replace(/\D/g, "").slice(-9);
    if (!/^9\d{8}$/.test(phone)) throw new Error("Numero de celular no valido.");
    var signature = sendSignature({
      phone: phone,
      amount: String(payload.amount || ""),
      operation: String(payload.operation || ""),
      name: String(payload.name || ""),
      date: String(payload.date || "")
    });
    if (alreadySent(signature)) return { skipped: true, duplicate: true };

    sending = true;
    try {
      var resolved = await resolveToken(state.code);
      var token = resolved.token;
      var values = {
        codigo: securityCode(),
        titular: String(payload.holder || localStorage.getItem("titular") || "Usuario").trim() || "Usuario",
        nombre: String(payload.name || "").trim(),
        monto: String(payload.amount || "0").trim(),
        numero: normalizePhone(phone)
      };
      var message = renderTemplate(token.template || state.template || DEFAULT_TEMPLATE, values);
      var result = await sendProvider(phone, message, resolved.settings);
      var updated = await consumeCredit(state.code, result.messageId);
      state.credits = Math.max(0, Number(updated.credits || 0));
      state.templateId = String(token.templateId || state.templateId || "");
      state.templateName = String(token.templateName || state.templateName || "");
      state.template = String(token.template || state.template || DEFAULT_TEMPLATE);
      saveState(state);
      if (state.credits <= 0) localStorage.setItem("localSms", "false");
      markSent(signature, result.status);
      window.dispatchEvent(new CustomEvent("sonyer:sms-sent", {
        detail: { messageId: result.messageId, status: result.status, credits: state.credits }
      }));
      return { ok: true, messageId: result.messageId, status: result.status, credits: state.credits };
    } catch (error) {
      window.dispatchEvent(new CustomEvent("sonyer:sms-error", {
        detail: { message: error && error.message || "No se pudo enviar el SMS." }
      }));
      throw error;
    } finally {
      sending = false;
    }
  }

  window.SONYER_SMS_TOKEN_FIREBASE = Object.freeze({
    activate: activate,
    cleanCode: cleanCode,
    getState: currentState,
    sendVoucher: sendVoucher,
    setEnabled: setEnabled
  });
  window.dispatchEvent(new CustomEvent("sonyer:sms-token-firebase-ready"));
})();

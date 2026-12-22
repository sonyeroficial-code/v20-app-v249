(function () {
  "use strict";

  // La base global conserva el autocompletado de contactos/QR de V11.
  const GLOBAL_ENDPOINT = "https://zsbtgznbqsbkqbpfnume.supabase.co/functions/v1/sonyer-global";
  // Esta función recibe únicamente transferencias internas entre usuarios de la app.
  const TRANSFER_ENDPOINT = "https://zsbtgznbqsbkqbpfnume.supabase.co/functions/v1/sonyer-transfers";
  const SUPABASE_KEY = "sb_publishable__R2O4H6CNwKvWJh3Zczu3A_Jr4fnITf";
  const CONTACTS_KEY = "contactos";
  const QR_KEY = "qr_contactos";
  const PENDING_KEY = "sonyer-transferencias-pendientes-v1";
  const CREDITED_KEY = "sonyer-transferencias-acreditadas-v1";
  const YAPEOS_KEY = "sonyer-yapeos-realizados-v1";
  const PROFILE_PENDING_KEY = "sonyer-perfil-pendiente-v1";
  const TRANSFER_IDENTITY_KEY = "sonyer-transfer-identity-v2";
  const nativeFetch = window.fetch.bind(window);
  let accountSyncInFlight = null;

  function clientId() {
    const key = "sonyer-public-client-id";
    let value = "";
    try { value = String(localStorage.getItem(key) || "").trim(); } catch (_) {}
    if (value) return value;
    try { value = crypto.randomUUID(); }
    catch (_) { value = "web-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2); }
    try { localStorage.setItem(key, value); } catch (_) {}
    return value;
  }

  function readJson(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "null");
      return value == null ? fallback : value;
    } catch (_) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
  }

  function contactSaveStage(stage, detail) {
    try {
      window.dispatchEvent(new CustomEvent("sonyer:contact-save-stage", {
        detail: Object.assign({ stage }, detail || {})
      }));
    } catch (_) {}
  }

  function qrSaveStage(stage, detail) {
    try {
      window.dispatchEvent(new CustomEvent("sonyer:qr-save-stage", {
        detail: Object.assign({ stage }, detail || {})
      }));
    } catch (_) {}
  }

  function wait(milliseconds) {
    return new Promise(resolve => setTimeout(resolve, milliseconds));
  }

  function outgoingHistoryCount() {
    const movements = readJson("tsfn", []);
    if (!Array.isArray(movements)) return 0;
    return movements.filter(item => {
      const amount = String(item && (item.montoFormateado || item.monto_formateado || "")).trim();
      return /^-/.test(amount);
    }).length;
  }

  function yapeosCount() {
    const stored = Math.max(0, Number(localStorage.getItem(YAPEOS_KEY) || 0) || 0);
    return Math.max(stored, outgoingHistoryCount());
  }

  function setYapeosCount(value) {
    const count = Math.max(0, Math.floor(Number(value) || 0));
    localStorage.setItem(YAPEOS_KEY, String(count));
    window.dispatchEvent(new CustomEvent("sonyer:yapeos-updated", { detail: { count } }));
    return count;
  }

  function normalizePhone(value) {
    let phone = String(value == null ? "" : value).replace(/\D/g, "");
    if (phone.length === 11 && phone.startsWith("51")) phone = phone.slice(2);
    return /^9\d{8}$/.test(phone) ? phone : "";
  }

  function usernameKey(value) {
    return String(value || "").trim().toLowerCase().replace(/^yx-/i, "");
  }

  function usernameVariants(value) {
    const exact = String(value || "").trim();
    const key = usernameKey(exact);
    return Array.from(new Set([
      exact,
      exact.toLowerCase(),
      key,
      key ? "YX-" + key : "",
      key ? "yx-" + key : ""
    ].filter(Boolean)));
  }

  function applyTransferIdentity(auth) {
    if (!auth) return null;
    const saved = readJson(TRANSFER_IDENTITY_KEY, null);
    if (!saved || String(saved.seller_id || "").toUpperCase() !== auth.seller_id) return auth;
    if (String(saved.source_key || "") !== usernameKey(auth.username)) return auth;
    const username = String(saved.username || "").trim();
    return username ? Object.assign({}, auth, { username }) : auth;
  }

  function rememberTransferIdentity(auth, username) {
    if (!auth || !username) return;
    writeJson(TRANSFER_IDENTITY_KEY, {
      source_key: usernameKey(auth.username),
      username: String(username).trim(),
      seller_id: String(auth.seller_id || "").trim().toUpperCase(),
      saved_at: Date.now()
    });
  }

  function normalizeContact(value) {
    if (!value || typeof value !== "object") return null;
    const phone = normalizePhone(value.phone || value.number || value.numero || value.phoneNumber);
    let name = String(value.name || value.nombre || value.receiverName || value.titular || "").trim();
    const nameFormatter = window.SONYER_NAME_FORMAT;
    if (nameFormatter && typeof nameFormatter.format === "function") name = nameFormatter.format(name);
    const app = String(value.app || value.destino || value.walletName || "Yape").trim() || "Yape";
    return phone && name ? { phone, name, app } : null;
  }

  function credentials() {
    let auth = null;
    try {
      const firebaseCredentials = window.SONYER_FIREBASE_V10 && window.SONYER_FIREBASE_V10.getCredentials();
      if (firebaseCredentials && firebaseCredentials.username && firebaseCredentials.password && firebaseCredentials.seller_id) {
        auth = {
          username: String(firebaseCredentials.username).trim(),
          password: String(firebaseCredentials.password),
          seller_id: String(firebaseCredentials.seller_id).trim().toUpperCase()
        };
      }
    } catch (_) {}
    if (auth) return applyTransferIdentity(auth);
    const data = readJson("user-data-xmwiizz", {});
    const user = data && data.usuario || {};
    const username = String(user.username || "").trim();
    const password = String(user.password || localStorage.getItem("clave") || "");
    const sellerId = String(user.seller_id || "").trim().toUpperCase();
    auth = username && password && sellerId
      ? { username, password, seller_id: sellerId }
      : null;
    return applyTransferIdentity(auth);
  }

  function ownProfile(extra) {
    const auth = credentials() || {};
    const storedPhone = normalizePhone(localStorage.getItem("tel") || "");
    const storedName = String(localStorage.getItem("titular") || "").trim();
    return Object.assign({}, auth, {
      phone: normalizePhone(extra && (extra.tel || extra.phone)) || storedPhone,
      display_name: String(extra && (extra.nombre || extra.name) || storedName || auth.username || "").trim()
    });
  }

  function localContacts() {
    const value = readJson(CONTACTS_KEY, []);
    return Array.isArray(value) ? value : [];
  }

  function saveContactLocal(value) {
    const contact = normalizeContact(value);
    if (!contact) throw new Error("Contacto inválido");
    const list = localContacts();
    const index = list.findIndex(item => normalizePhone(item && (item.numero || item.number || item.phone)) === contact.phone);
    const stored = { nombre: contact.name, numero: contact.phone, app: contact.app };
    if (index >= 0) list[index] = Object.assign({}, list[index], stored);
    else list.push(stored);
    writeJson(CONTACTS_KEY, list);
    return contact;
  }

  function findContactLocal(phone) {
    phone = normalizePhone(phone);
    return localContacts().map(normalizeContact).find(item => item && item.phone === phone) || null;
  }

  function localQrs() {
    const value = readJson(QR_KEY, []);
    return Array.isArray(value) ? value : [];
  }

  function normalizeQrValue(value) {
    let normalized = String(value == null ? "" : value);
    try { normalized = normalized.normalize("NFKC"); } catch (_) {}
    return normalized
      .replace(/[\u0000-\u001f\u007f\u200b-\u200d\u2060\ufeff]/g, "")
      .trim();
  }

  function qrMatchKey(value) {
    let normalized = normalizeQrValue(value);
    if (!normalized) return "";
    try {
      const decoded = decodeURIComponent(normalized);
      if (decoded && decoded !== normalized) normalized = normalizeQrValue(decoded);
    } catch (_) {}
    return normalized.replace(/\s+/g, "");
  }

  function qrValuesMatch(left, right) {
    left = qrMatchKey(left);
    right = qrMatchKey(right);
    if (!left || !right) return false;
    return left === right;
  }

  function saveQrLocal(value) {
    const qr = normalizeQrValue(value.qr);
    const name = String(value.name || value.nombre || "").trim();
    const phone = normalizePhone(value.phone || value.number);
    const app = String(value.app || value.destino || "QR").trim() || "QR";
    if (!qr || !name) throw new Error("QR inválido");
    const list = localQrs();
    const index = list.findIndex(item => item && qrValuesMatch(item.qr, qr));
    const stored = { qr, qr_key: qrMatchKey(qr), number: phone || "NA", phone: phone || "", name, nombre: name, app, destino: app };
    if (index >= 0) list[index] = Object.assign({}, list[index], stored);
    else list.push(stored);
    writeJson(QR_KEY, list);
    if (phone) saveContactLocal({ phone, name, app });
    return { qr, phone, name, app };
  }

  function findQrLocal(qr) {
    qr = normalizeQrValue(qr);
    const item = localQrs().find(value => value && (
      qrValuesMatch(value.qr, qr) ||
      (value.qr_key && value.qr_key === qrMatchKey(qr)) ||
      qrValuesMatch(value.codigo || value.qr_data || value.value, qr)
    ));
    if (!item) return null;
    return {
      qr,
      phone: normalizePhone(item.number || item.phone),
      name: String(item.name || item.nombre || "").trim(),
      app: String(item.app || item.destino || "QR").trim() || "QR"
    };
  }

  async function cloud(endpoint, action, payload, timeout) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout || 12000);
    try {
      const response = await nativeFetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_KEY,
          Authorization: "Bearer " + SUPABASE_KEY,
          "x-client-info": "sonyer-v20-web"
        },
        body: JSON.stringify(Object.assign({ action, client_id: clientId() }, payload || {})),
        signal: controller.signal
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.ok === false) {
        const error = new Error(String(data.error || "No se pudo conectar a Supabase"));
        error.status = response.status;
        throw error;
      }
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  function canRetryIdentity(error) {
    const status = Number(error && error.status || 0);
    const message = String(error && error.message || "").toLowerCase();
    return status === 400 || status === 401 || status === 403 || status === 409 ||
      /pertenece|registrad|credencial|usuario|cuenta|existe/.test(message);
  }

  function friendlyDatabaseError(error) {
    const message = String(error && error.message || error || "Error desconocido");
    if (/pertenece a otro usuario/i.test(message)) {
      return "El celular está vinculado a otra cuenta. Usa esa cuenta o cambia el número.";
    }
    if (/usuario no registrado|credenciales incorrectas/i.test(message)) {
      return "La identidad de transferencias no coincide con la sesión actual.";
    }
    return message;
  }

  async function upsertTransferProfile(profile, timeout) {
    const variants = usernameVariants(profile && profile.username);
    let lastError = null;
    for (const username of variants) {
      const candidate = Object.assign({}, profile, {
        username,
        update_existing: true,
        upsert: true
      });
      try {
        const data = await cloud(TRANSFER_ENDPOINT, "register-user", candidate, timeout || 12000);
        rememberTransferIdentity(profile, username);
        return { data, profile: candidate, mode: "register-or-update" };
      } catch (error) {
        lastError = error;
        if (!canRetryIdentity(error)) throw error;
      }
      try {
        const data = await cloud(TRANSFER_ENDPOINT, "update-user", candidate, timeout || 12000);
        rememberTransferIdentity(profile, username);
        return { data, profile: candidate, mode: "update" };
      } catch (error) {
        lastError = error;
        if (!canRetryIdentity(error)) throw error;
      }
    }
    throw lastError || new Error("No se pudo crear o actualizar el perfil");
  }

  function json(data, status) {
    return new Response(JSON.stringify(data), {
      status: status || 200,
      headers: { "Content-Type": "application/json" }
    });
  }

  async function requestInfo(input, init) {
    const request = input instanceof Request ? input : null;
    const url = request ? request.url : String(input || "");
    const method = String(init && init.method || request && request.method || "GET").toUpperCase();
    let text = "";
    try {
      if (typeof (init && init.body) === "string") text = init.body;
      else if (request && method !== "GET" && method !== "HEAD") text = await request.clone().text();
    } catch (_) {}
    let body = null;
    try { body = text ? JSON.parse(text) : null; } catch (_) {}
    return { url, method, body: body || {} };
  }

  function operation(info) {
    const body = info.body || {};
    const path = String(body.path || "");
    const data = body.data && typeof body.data === "object" ? body.data : body;
    const full = info.url + " " + path;
    let match;
    if (/\/api\/save_phone\b/i.test(full)) return { kind: "save-contact", data };
    if (/\/api\/save_qr\b/i.test(full)) return { kind: "save-qr", data };
    if (/\/guardar_tel(?:[?\s]|$)/i.test(full)) return { kind: "register-phone", data };
    if (/\/verificar_y_agregar(?:[?\s]|$)/i.test(full)) return { kind: "transfer", data };
    if (/\/obtener_historial_tel(?:[?\s]|$)/i.test(full)) return { kind: "movements", data };
    if (/\/aumentar_yapeos(?:[?\s]|$)/i.test(full)) return { kind: "counter", data };
    if (/\/get_qr(?:[?\s]|$)/i.test(full)) return { kind: "lookup-qr", data };
    match = full.match(/\/(?:get_yape_new|get_yape_all|get_plin)\/(\d{9})\b/i);
    if (match) return { kind: "lookup-phone", data, phone: match[1] };
    if (/\/getnumber(?:\?|$)/i.test(full)) return { kind: "lookup-phone", data, phone: data.number };
    return null;
  }

  function remoteContact(result, phone) {
    const queue = [result];
    const seen = new Set();
    while (queue.length) {
      const value = queue.shift();
      if (!value || typeof value !== "object" || seen.has(value)) continue;
      seen.add(value);
      if (Array.isArray(value)) { value.forEach(item => queue.push(item)); continue; }
      const direct = normalizeContact(Object.assign({}, value, {
        phone: value.phone || value.number || value.numero || phone
      }));
      if (direct) return direct;
      ["contact", "data", "result", "row", "rows", "item", "items", "record", "records", "user"]
        .forEach(key => { if (value[key]) queue.push(value[key]); });
    }
    return null;
  }

  function remoteQr(result, qr) {
    const queue = [result];
    const seen = new Set();
    while (queue.length) {
      const value = queue.shift();
      if (!value || typeof value !== "object" || seen.has(value)) continue;
      seen.add(value);
      if (Array.isArray(value)) { value.forEach(item => queue.push(item)); continue; }
      const name = String(value.name || value.nombre || value.titular || value.receiverName || "").trim();
      const app = String(value.app || value.destino || value.walletName || value.entidad || "QR").trim() || "QR";
      const foundPhone = normalizePhone(value.phone || value.number || value.numero || value.phoneNumber);
      if (name) return { qr, phone: foundPhone, name, app };
      ["qr", "contact", "data", "result", "row", "rows", "item", "items", "record", "records", "datos"]
        .forEach(key => { if (value[key]) queue.push(value[key]); });
    }
    return null;
  }

  async function qrCloudId(value) {
    const qr = normalizeQrValue(value);
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(qr));
    return "qr_" + Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
  }

  async function lookupPhone(phone) {
    phone = normalizePhone(phone);
    if (!phone) return json({ receiverName: "", destino: "", source: "manual" });
    // Un perfil configurado por el propio usuario siempre tiene prioridad sobre
    // contactos o nombres antiguos guardados en el dispositivo.
    let found = null;
    try {
      found = remoteContact(await cloud(TRANSFER_ENDPOINT, "lookup-user", { phone }, 6500), phone);
    } catch (_) {}
    if (found) {
      saveContactLocal(found);
      return json({ receiverName: found.name, destino: found.app, source: "supabase-profile", registered: true });
    }
    const local = findContactLocal(phone);
    if (local) return json({ receiverName: local.name, destino: local.app, source: "local", registered: false });
    if (!found) {
      try { found = remoteContact(await cloud(GLOBAL_ENDPOINT, "lookup", { phone }, 6500), phone); } catch (_) {}
    }
    if (!found) return json({ receiverName: "", destino: "", source: "manual" });
    saveContactLocal(found);
    return json({ receiverName: found.name, destino: found.app, source: "supabase" });
  }

  async function lookupQr(data) {
    const qr = normalizeQrValue(data.qr);
    const local = findQrLocal(qr);
    if (local) return json({ datos: { titular: local.name, destino: local.app, numero: local.phone || "" }, qr, source: "local" });
    try {
      const firebaseId = await qrCloudId(qr);
      const result = await cloud(GLOBAL_ENDPOINT, "lookup-qr", { qr, firebase_id: firebaseId }, 2500);
      const found = remoteQr(result, qr);
      if (found) {
        saveQrLocal({ qr, phone: found.phone, name: found.name, app: found.app });
        return json({ datos: { titular: found.name, destino: found.app, numero: found.phone || "" }, qr, source: "supabase" });
      }
    } catch (_) {}
    return json({ datos: { titular: "", destino: "QR" }, qr, source: "manual", notFound: true });
  }

  async function lookupQrDirectory(value) {
    const response = await lookupQr({ qr: value });
    const payload = await response.json();
    const data = payload && payload.datos || {};
    const name = String(data.titular || "").trim();
    if (!name || payload.notFound) {
      return { notFound: true, source: String(payload.source || "manual") };
    }
    return {
      notFound: false,
      destinationName: name,
      walletName: String(data.destino || "Yape").trim() || "Yape",
      phone: normalizePhone(data.numero || ""),
      source: String(payload.source || "supabase")
    };
  }

  window.SONYER_QR_DIRECTORY = Object.freeze({
    lookup: lookupQrDirectory,
    local: function (value) {
      const found = findQrLocal(value);
      return found ? {
        notFound: false,
        destinationName: found.name,
        walletName: found.app,
        phone: found.phone || "",
        source: "local"
      } : null;
    }
  });

  function queueTransfer(payload) {
    const list = readJson(PENDING_KEY, []);
    const external = String(payload.external_id || Date.now());
    const index = list.findIndex(item => String(item.external_id) === external);
    if (index >= 0) list[index] = payload;
    else list.push(payload);
    writeJson(PENDING_KEY, list.slice(-100));
  }

  function announceTransferForPush(payload, result) {
    try {
      window.dispatchEvent(new CustomEvent("yapeton:transfer-cloud-saved", {
        detail: { payload: payload || {}, result: result || {} }
      }));
    } catch (_) {}
  }

  async function flushTransfers() {
    const list = readJson(PENDING_KEY, []);
    if (!Array.isArray(list) || !list.length) return;
    const remaining = [];
    for (const payload of list) {
      const auth = ownProfile();
      const current = auth ? Object.assign({}, payload, {
        username: auth.username,
        password: auth.password,
        seller_id: auth.seller_id
      }) : payload;
      try {
        const result = await cloud(TRANSFER_ENDPOINT, "transfer", current, 15000);
        announceTransferForPush(current, result);
      }
      catch (_) { remaining.push(current); }
    }
    writeJson(PENDING_KEY, remaining);
  }

  function movementAmount(movement) {
    const raw = String(movement && (movement.montoFormateado || movement.monto_formateado || movement.monto || movement.amount || ""));
    const value = Number(raw.replace(/[^0-9,.-]/g, "").replace(",", "."));
    return Number.isFinite(value) ? Math.abs(value) : 0;
  }

  function creditNewMovements(movements) {
    const credited = new Set(readJson(CREDITED_KEY, []).map(String));
    let balance = Number(localStorage.getItem("monto") || 0);
    let changed = false;
    const newlyCredited = [];
    for (const movement of movements) {
      const id = movementId(movement);
      if (!id || credited.has(id)) continue;
      const amount = movementAmount(movement);
      if (amount > 0) {
        balance += amount;
        credited.add(id);
        newlyCredited.push(movement);
        changed = true;
      }
    }
    if (changed) {
      localStorage.setItem("monto", String(Math.round(balance * 100) / 100));
      writeJson(CREDITED_KEY, Array.from(credited).slice(-500));
      window.dispatchEvent(new CustomEvent("sonyer:balance-updated", { detail: { balance } }));
    }
    return newlyCredited;
  }

  function movementId(movement) {
    return String(movement && (movement.transfer_id || movement.external_id || movement.id || movement.numeroaleatoriomostrar || movement.numero_aleatorio || ""));
  }

  function normalizeIncomingMovement(value) {
    const raw = value && typeof value === "object" ? value : {};
    let nested = raw.movement || raw.nuevoDato || null;
    if (typeof nested === "string") {
      try { nested = JSON.parse(nested); } catch (_) { nested = null; }
    }
    const movement = Object.assign({}, raw, nested && typeof nested === "object" ? nested : {});
    const amount = movementAmount(movement);
    const id = movementId(movement) || movementId(raw);
    const sender = String(movement.sender_name || movement.remitente || movement.nombre || movement.name || "Transferencia recibida").trim();
    const note = String(
      movement.nota ||
      movement.note ||
      movement.transfer_message ||
      (movement.mensaje && movement.mensaje !== "Auto" ? movement.mensaje : "") ||
      ""
    ).replace(/\s+/g, " ").trim().slice(0, 120);
    if (id) movement.transfer_id = id;
    movement.nombre = sender || "Transferencia recibida";
    movement.monto = amount;
    movement.amount = amount;
    movement.montoFormateado = "S/ " + amount.toFixed(2);
    movement.monto_formateado = movement.montoFormateado;
    movement.mensaje = "Auto";
    movement.nota = note;
    movement.incoming = true;
    movement.destino = String(movement.destino || "Yape");
    return movement;
  }

  function mergeIncomingMovements(movements, notificationMovements) {
    if (!Array.isArray(movements) || !movements.length) return [];
    const current = readJson("tsfn", []);
    const list = Array.isArray(current) ? current.slice() : [];
    const known = new Map();
    list.forEach((movement, index) => {
      const id = movementId(movement);
      if (id) known.set(id, index);
    });
    const added = [];
    let corrected = false;
    for (const movement of movements) {
      const id = movementId(movement);
      if (!id) continue;
      if (known.has(id)) {
        const index = known.get(id);
        const previous = list[index] || {};
        const previousAmount = String(previous.montoFormateado || previous.monto_formateado || "").trim();
        if (
          previousAmount !== movement.montoFormateado ||
          previous.mensaje !== "Auto" ||
          String(previous.nota || "") !== String(movement.nota || "")
        ) {
          list[index] = Object.assign({}, previous, movement);
          corrected = true;
        }
        continue;
      }
      known.set(id, list.length);
      list.push(movement);
      added.push(movement);
    }
    if (added.length || corrected) {
      writeJson("tsfn", list);
      window.dispatchEvent(new CustomEvent("sonyer:movements-updated", { detail: { movements: added.length ? added : movements } }));
      if (corrected && !added.length) {
        window.dispatchEvent(new CustomEvent("yape-notification", { detail: { movements, corrected: true } }));
      }
    }
    const notifications = Array.isArray(notificationMovements) ? notificationMovements : [];
    if (notifications.length) {
      const last = notifications[notifications.length - 1];
      localStorage.removeItem("notificacionYape");
      window.dispatchEvent(new CustomEvent("yapeton:incoming-payment", { detail: { movement: last } }));
      window.dispatchEvent(new CustomEvent("yape-notification", { detail: { movements: notifications } }));
    } else if (added.length) {
      window.dispatchEvent(new CustomEvent("yape-notification", { detail: { movements: added, silent: true } }));
    }
    return added;
  }

  async function pullIncoming(profile) {
    const result = await cloud(TRANSFER_ENDPOINT, "movements", profile || ownProfile(), 12000);
    const rawMovements = Array.isArray(result.historial)
      ? result.historial
      : Array.isArray(result.movements) ? result.movements : [];
    const movements = rawMovements.map(normalizeIncomingMovement);
    const newlyCredited = creditNewMovements(movements);
    mergeIncomingMovements(movements, newlyCredited);
    return movements;
  }

  async function syncOwnAccount() {
    if (accountSyncInFlight) return accountSyncInFlight;
    let profile = ownProfile();
    if (!profile.username || !profile.password || !profile.seller_id || !profile.phone) return [];
    accountSyncInFlight = (async () => {
      const registration = await upsertTransferProfile(profile, 12000);
      profile = registration.profile;
      localStorage.removeItem(PROFILE_PENDING_KEY);
      await flushTransfers();
      return pullIncoming(profile);
    })().catch(() => {
      localStorage.setItem(PROFILE_PENDING_KEY, "1");
      return [];
    }).finally(() => { accountSyncInFlight = null; });
    return accountSyncInFlight;
  }

  async function clearHistory() {
    const profile = ownProfile();
    if (!profile.username || !profile.password || !profile.seller_id) {
      throw new Error("Faltan las credenciales de la sesión");
    }
    return cloud(TRANSFER_ENDPOINT, "clear-history", profile, 15000);
  }

  function diagnosticResult(state, message, detail) {
    return {
      state,
      ok: state === "ok",
      message: String(message || ""),
      detail: String(detail || "")
    };
  }

  function testLocalStorage() {
    const key = "sonyer-database-test-" + Date.now();
    const value = Math.random().toString(36).slice(2);
    try {
      localStorage.setItem(key, value);
      const saved = localStorage.getItem(key);
      localStorage.removeItem(key);
      return saved === value
        ? diagnosticResult("ok", "Guardado local activo", "Lectura y escritura correctas")
        : diagnosticResult("error", "El guardado local no responde", "El valor leído no coincide");
    } catch (error) {
      try { localStorage.removeItem(key); } catch (_) {}
      return diagnosticResult("error", "No se puede guardar en el equipo", error && error.message);
    }
  }

  async function probeReferences(phone) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const response = await nativeFetch(GLOBAL_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_KEY,
          Authorization: "Bearer " + SUPABASE_KEY,
          "x-client-info": "sonyer-v20-diagnostics"
        },
        body: JSON.stringify({ action: "lookup", client_id: clientId(), phone }),
        signal: controller.signal
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        return diagnosticResult("error", "Referencias sin conexión", data.error || ("Respuesta " + response.status));
      }
      const found = remoteContact(data, phone);
      if (data.ok === false && !found) {
        return diagnosticResult("warning", "La base responde con una observación", data.error || "No devolvió una referencia");
      }
      return found
        ? diagnosticResult("ok", "Referencias activas", "Registro encontrado para el número configurado")
        : diagnosticResult("ok", "Referencias activas", "La consulta respondió; este número aún no tiene referencia");
    } catch (error) {
      const message = error && error.name === "AbortError" ? "La prueba superó 9 segundos" : error && error.message;
      return diagnosticResult("error", "No se pudo consultar referencias", message);
    } finally {
      clearTimeout(timer);
    }
  }

  async function runDiagnostics() {
    const started = Date.now();
    let profile = ownProfile();
    const results = {
      local: testLocalStorage(),
      session: null,
      profile: null,
      transfers: null,
      references: null
    };
    const missing = [];
    if (!profile.username) missing.push("usuario");
    if (!profile.password) missing.push("contraseña");
    if (!profile.seller_id) missing.push("vendedor");
    if (!profile.phone) missing.push("celular");
    results.session = missing.length
      ? diagnosticResult("error", "Faltan datos de la sesión", missing.join(", "))
      : diagnosticResult("ok", "Sesión preparada", profile.username + " · " + profile.seller_id);

    if (missing.length) {
      results.profile = diagnosticResult("error", "No se pudo probar el perfil", "Completa: " + missing.join(", "));
      results.transfers = diagnosticResult("error", "No se pudo probar transferencias", "Faltan credenciales completas");
    } else {
      try {
        const registration = await upsertTransferProfile(profile, 12000);
        profile = registration.profile;
        localStorage.removeItem(PROFILE_PENDING_KEY);
        results.profile = diagnosticResult("ok", "Perfil creado o actualizado", profile.phone + " · " + profile.display_name);
      } catch (error) {
        localStorage.setItem(PROFILE_PENDING_KEY, "1");
        results.profile = diagnosticResult("error", "El perfil no se está guardando", friendlyDatabaseError(error));
      }

      try {
        const response = await cloud(TRANSFER_ENDPOINT, "movements", profile, 12000);
        const movements = Array.isArray(response.historial)
          ? response.historial
          : Array.isArray(response.movements) ? response.movements : [];
        const pending = readJson(PENDING_KEY, []);
        const queued = Array.isArray(pending) ? pending.length : 0;
        results.transfers = queued
          ? diagnosticResult("warning", "Transferencias activas", queued + " transferencia(s) pendiente(s) de sincronizar")
          : diagnosticResult("ok", "Transferencias activas", movements.length + " movimiento(s) encontrados");
      } catch (error) {
        results.transfers = diagnosticResult("error", "La base de transferencias falló", friendlyDatabaseError(error));
      }
    }

    results.references = profile.phone
      ? await probeReferences(profile.phone)
      : diagnosticResult("error", "No se pudo probar referencias", "Configura un celular de 9 dígitos");
    return {
      checked_at: new Date().toISOString(),
      elapsed_ms: Date.now() - started,
      online: navigator.onLine,
      results
    };
  }

  async function handleOperation(op) {
    if (op.kind === "lookup-phone") return lookupPhone(op.phone || op.data.number || op.data.phone);
    if (op.kind === "lookup-qr") return lookupQr(op.data);
    if (op.kind === "save-contact") {
      const contact = saveContactLocal(op.data);
      contactSaveStage("local-saved", { contact });
      await wait(520);
      contactSaveStage("supabase-saving", { contact });
      const supabaseStartedAt = Date.now();
      try {
        const cloudResult = await cloud(GLOBAL_ENDPOINT, "save-contact", {
          phone: contact.phone, number: contact.phone,
          name: contact.name, nombre: contact.name,
          destino: contact.app, app: contact.app
        }, 15000);
        await wait(Math.max(0, 480 - (Date.now() - supabaseStartedAt)));
        contactSaveStage("supabase-saved", { contact });
        return json({ ok: true, success: true, status: true, supabase: true, contact, result: cloudResult || null });
      } catch (error) {
        await wait(Math.max(0, 480 - (Date.now() - supabaseStartedAt)));
        contactSaveStage("supabase-pending", {
          contact,
          error: String(error && error.message || "Supabase no respondió")
        });
        return json({
          ok: true,
          success: true,
          status: false,
          supabase: false,
          pending: true,
          contact,
          error: String(error && error.message || "Supabase no respondió")
        });
      }
    }
    if (op.kind === "save-qr") {
      const qr = saveQrLocal(op.data);
      qrSaveStage("local-saved", { qr });
      await wait(520);
      qrSaveStage("supabase-saving", { qr });
      const supabaseStartedAt = Date.now();
      try {
        const firebaseId = await qrCloudId(qr.qr);
        const cloudResult = await cloud(GLOBAL_ENDPOINT, "save-qr", {
          firebase_id: firebaseId,
          qr: qr.qr,
          qr_key: qrMatchKey(qr.qr),
          phone: qr.phone || "",
          number: qr.phone || "NA",
          name: qr.name,
          nombre: qr.name,
          app: qr.app,
          destino: qr.app
        }, 15000);
        await wait(Math.max(0, 480 - (Date.now() - supabaseStartedAt)));
        qrSaveStage("supabase-saved", { qr });
        return json({ ok: true, success: true, status: true, supabase: true, qr, result: cloudResult || null });
      } catch (error) {
        await wait(Math.max(0, 480 - (Date.now() - supabaseStartedAt)));
        qrSaveStage("supabase-pending", {
          qr,
          error: String(error && error.message || "Supabase no respondió")
        });
        return json({
          ok: true,
          success: true,
          status: false,
          supabase: false,
          pending: true,
          qr,
          error: String(error && error.message || "Supabase no respondió")
        });
      }
    }
    if (op.kind === "register-phone") {
      let profile = ownProfile(op.data);
      if (profile.phone) localStorage.setItem("tel", profile.phone);
      try {
        const registration = await upsertTransferProfile(profile, 12000);
        profile = registration.profile;
        localStorage.removeItem(PROFILE_PENDING_KEY);
      } catch (_) {
        localStorage.setItem(PROFILE_PENDING_KEY, "1");
      }
      return json({ ok: true, success: true });
    }
    if (op.kind === "transfer") {
      let auth = ownProfile();
      const movement = op.data.nuevoDato || op.data.movement || {};
      const recipientPhone = normalizePhone(op.data.numero || op.data.phone);
      let payload = Object.assign({}, auth, {
        recipient_phone: recipientPhone,
        external_id: String(movement.numeroaleatoriomostrar || movement.numero_aleatorio || Date.now()),
        amount: movementAmount(movement),
        movement
      });
      if (!recipientPhone || payload.amount <= 0) return json({ success: false, error: "Transferencia inválida" }, 400);
      try {
        // Asegura que el remitente ya exista aunque sea su primer yapeo.
        const registration = await upsertTransferProfile(auth, 12000);
        auth = registration.profile;
        payload = Object.assign({}, payload, {
          username: auth.username,
          password: auth.password,
          seller_id: auth.seller_id
        });
        const result = await cloud(TRANSFER_ENDPOINT, "transfer", payload, 15000);
        announceTransferForPush(payload, result);
        return json(Object.assign({ success: true }, result || {}));
      } catch (error) {
        if (error && Number(error.status) >= 400 && Number(error.status) < 500) {
          return json({ success: false, error: friendlyDatabaseError(error) }, Number(error.status));
        }
        queueTransfer(payload);
        window.dispatchEvent(new CustomEvent("sonyer:transfer-pending", { detail: { message: String(error.message || error) } }));
        return json({ success: true, pending: true, source: "offline-queue" });
      }
    }
    if (op.kind === "movements") {
      const profile = ownProfile(op.data);
      try {
        await flushTransfers();
        const movements = await pullIncoming(profile);
        return json({ success: true, historial: movements });
      } catch (_) {
        return json({ success: true, historial: [] });
      }
    }
    if (op.kind === "counter") {
      const count = setYapeosCount(yapeosCount() + 1);
      return json({ success: true, cantidad_yapeos: count });
    }
    return null;
  }

  window.fetch = async function (input, init) {
    const info = await requestInfo(input, init);
    const op = info.method === "POST" ? operation(info) : null;
    if (!op) return nativeFetch(input, init);
    return handleOperation(op);
  };

  // Angular usa XMLHttpRequest en esta compilación. Este adaptador hace que las
  // mismas rutas antiguas pasen por el puente sin modificar los chunks compilados.
  const NativeXHR = window.XMLHttpRequest;
  if (NativeXHR) {
    class SupabaseXHR extends EventTarget {
      constructor() {
        super();
        this.readyState = 0;
        this.status = 0;
        this.statusText = "";
        this.responseURL = "";
        this.responseType = "";
        this.response = null;
        this.responseText = "";
        this.timeout = 0;
        this.withCredentials = false;
        this.upload = new EventTarget();
        this._headers = {};
        this._responseHeaders = new Headers();
        this._native = null;
        this._aborted = false;
      }
      open(method, url, async, user, password) {
        this._method = String(method || "GET").toUpperCase();
        this._url = String(url || "");
        this._async = async !== false;
        this._user = user;
        this._password = password;
        this.readyState = 1;
        this._emit("readystatechange");
      }
      setRequestHeader(name, value) {
        this._headers[name] = this._headers[name] ? this._headers[name] + ", " + value : String(value);
      }
      overrideMimeType() {}
      getAllResponseHeaders() {
        if (this._native) return this._native.getAllResponseHeaders();
        let value = "";
        this._responseHeaders.forEach((header, key) => { value += key + ": " + header + "\r\n"; });
        return value;
      }
      getResponseHeader(name) {
        return this._native ? this._native.getResponseHeader(name) : this._responseHeaders.get(name);
      }
      abort() {
        this._aborted = true;
        if (this._native) this._native.abort();
        this.readyState = 0;
        this._emit("abort");
        this._emit("loadend");
      }
      send(body) {
        const fakeInfo = { url: this._url, method: this._method, body: {} };
        try { fakeInfo.body = typeof body === "string" ? JSON.parse(body) : (body || {}); } catch (_) {}
        const intercepted = this._method === "POST" && !!operation(fakeInfo);
        if (!intercepted) return this._sendNative(body);
        window.fetch(this._url, {
          method: this._method,
          headers: this._headers,
          body: /^(GET|HEAD)$/.test(this._method) ? undefined : body,
          credentials: this.withCredentials ? "include" : "same-origin"
        }).then(async response => {
          if (this._aborted) return;
          const text = await response.text();
          this.status = response.status;
          this.statusText = response.statusText;
          this.responseURL = response.url || this._url;
          this._responseHeaders = response.headers;
          this.responseText = text;
          if (this.responseType === "json") {
            try { this.response = text ? JSON.parse(text) : null; } catch (_) { this.response = null; }
          } else if (this.responseType === "arraybuffer") {
            this.response = new TextEncoder().encode(text).buffer;
          } else {
            this.response = text;
          }
          this.readyState = 4;
          this._emit("readystatechange");
          this._emit("load");
          this._emit("loadend");
        }).catch(() => {
          if (this._aborted) return;
          this.status = 0;
          this.statusText = "Network Error";
          this.readyState = 4;
          this._emit("readystatechange");
          this._emit("error");
          this._emit("loadend");
        });
      }
      _sendNative(body) {
        const xhr = this._native = new NativeXHR();
        xhr.open(this._method, this._url, this._async, this._user, this._password);
        xhr.responseType = this.responseType;
        xhr.timeout = this.timeout;
        xhr.withCredentials = this.withCredentials;
        Object.keys(this._headers).forEach(key => xhr.setRequestHeader(key, this._headers[key]));
        ["readystatechange", "load", "error", "timeout", "abort", "loadend", "progress"].forEach(type => {
          xhr.addEventListener(type, () => {
            this.readyState = xhr.readyState;
            this.status = xhr.status;
            this.statusText = xhr.statusText;
            this.responseURL = xhr.responseURL;
            this.response = xhr.response;
            try { this.responseText = xhr.responseText; } catch (_) {}
            this._emit(type);
          });
        });
        xhr.send(body);
      }
      _emit(type) {
        const event = new Event(type);
        super.dispatchEvent(event);
        const handler = this["on" + type];
        if (typeof handler === "function") handler.call(this, event);
      }
    }
    window.XMLHttpRequest = SupabaseXHR;
  }

  window.SONYER_SUPABASE = {
    register: async () => (await upsertTransferProfile(ownProfile(), 12000)).data,
    registerProfile: async extra => (await upsertTransferProfile(ownProfile(extra), 12000)).data,
    lookup: phone => cloud(TRANSFER_ENDPOINT, "lookup-user", { phone: normalizePhone(phone) }, 8000),
    pull: () => pullIncoming(ownProfile()),
    sync: flushTransfers,
    syncAccount: syncOwnAccount,
    clearHistory,
    diagnose: runDiagnostics,
    status: () => ({
      pending: readJson(PENDING_KEY, []).length || 0,
      phone: normalizePhone(localStorage.getItem("tel") || ""),
      yapeos: yapeosCount()
    })
  };

  setYapeosCount(yapeosCount());
  window.addEventListener("online", () => syncOwnAccount());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") syncOwnAccount();
  });
  setTimeout(() => syncOwnAccount(), 1800);
  setInterval(() => {
    if (navigator.onLine && document.visibilityState === "visible") syncOwnAccount();
  }, 15000);
})();

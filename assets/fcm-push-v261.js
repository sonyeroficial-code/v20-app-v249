import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore, doc, setDoc, arrayUnion, arrayRemove,
  serverTimestamp, Timestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
  getMessaging, getToken, deleteToken, isSupported, onMessage
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js";

const CONFIG = {
  apiKey: "AIzaSyC89Qpf_Ie85lVkm5V5wi_xBC5fajPngj8",
  authDomain: "yapeton.firebaseapp.com",
  projectId: "yapeton",
  storageBucket: "yapeton.firebasestorage.app",
  messagingSenderId: "550981729513",
  appId: "1:550981729513:web:b7b72dbcd5cad004410478",
  measurementId: "G-DS790H07HM"
};

const VAPID_KEY = "BPCvBt0YfzBm0fF_LUbXH6DaCxydHk_FUKGFjac2VndseKfqY_lpEPGj_o8EXINMIxb6lp1yAbKt9AeVkFCQnd8";
const TOKEN_KEY = "yapeton_fcm_token";
const TOKEN_PHONE_KEY = "yapeton_fcm_token_phone";
const READY_KEY = "yapeton_push_ready";
const MIRRORED_PREFIX = "yapeton_push_mirrored_v261:";

const app = getApps().find(value => value && value.options && value.options.projectId === CONFIG.projectId)
  || initializeApp(CONFIG, "yapeton-push-v261");
const db = getFirestore(app);

let messaging = null;
let registering = null;
let syncTimer = 0;

function cleanPhone(value) {
  let phone = String(value == null ? "" : value).replace(/\D/g, "");
  if (phone.length === 11 && phone.startsWith("51")) phone = phone.slice(2);
  return /^9\d{8}$/.test(phone) ? phone : "";
}

function currentPhone() {
  const direct = cleanPhone(
    localStorage.getItem("tel") ||
    localStorage.getItem("yapeton_user_phone") ||
    localStorage.getItem("yapeton_rt_phone") || ""
  );
  if (direct) return direct;
  try {
    const account = JSON.parse(localStorage.getItem("user-data-xmwiizz") || "null");
    return cleanPhone(account && account.usuario && (account.usuario.phone || account.usuario.tel || account.usuario.numero));
  } catch (_) {
    return "";
  }
}

function currentName() {
  return String(localStorage.getItem("titular") || localStorage.getItem("yapeton_nombre") || "Usuario").trim() || "Usuario";
}

async function serviceWorkerRegistration() {
  if (!("serviceWorker" in navigator)) return null;
  const registration = await navigator.serviceWorker.register("/notification-sw-v261.js", { scope: "/" });
  try { await registration.update(); } catch (_) {}
  return navigator.serviceWorker.ready;
}

async function messagingInstance() {
  if (messaging) return messaging;
  if (!(await isSupported())) return null;
  messaging = getMessaging(app);
  onMessage(messaging, function (payload) {
    const data = payload && payload.data || {};
    const notification = payload && payload.notification || {};
    const body = notification.body || data.body || data.message || data.text || "Tienes un nuevo movimiento.";
    const title = notification.title || data.title || "Yape · Confirmación de Pago";
    try {
      if (window.YapetonNotificationSimulatorV72 && typeof window.YapetonNotificationSimulatorV72.showPayment === "function") {
        window.YapetonNotificationSimulatorV72.showPayment({
          movement: {
            id: data.transferId || data.transfer_id || payload.fcmMessageId || Date.now(),
            title: title,
            body: body,
            nombre: data.fromName || data.sender_name || "Transferencia recibida",
            amount: data.amount || data.monto || 0,
            code: data.code3 || data.code || ""
          }
        }).catch(function () {});
      }
    } catch (_) {}
    try { window.dispatchEvent(new CustomEvent("yapeton:fcm-message", { detail: payload })); } catch (_) {}
  });
  return messaging;
}

async function removePreviousToken(phone, token) {
  if (!phone || !token) return;
  try {
    await setDoc(doc(db, "users", phone), {
      pushTokens: arrayRemove(token),
      pushUpdatedAt: serverTimestamp()
    }, { merge: true });
  } catch (_) {}
}

async function registerDevice(requestPermission) {
  if (!("Notification" in window) || !window.isSecureContext) return false;
  const phone = currentPhone();
  if (!phone) return false;
  if (Notification.permission === "default" && requestPermission) {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return false;
  }
  if (Notification.permission !== "granted") return false;
  const msg = await messagingInstance();
  const registration = await serviceWorkerRegistration();
  if (!msg || !registration) return false;
  const token = await getToken(msg, {
    vapidKey: VAPID_KEY,
    serviceWorkerRegistration: registration
  });
  if (!token) return false;

  const previousToken = String(localStorage.getItem(TOKEN_KEY) || "");
  const previousPhone = cleanPhone(localStorage.getItem(TOKEN_PHONE_KEY) || "");
  if (previousToken && (previousToken !== token || previousPhone !== phone)) {
    await removePreviousToken(previousPhone, previousToken);
  }

  await setDoc(doc(db, "users", phone), {
    phone: phone,
    name: currentName(),
    pushTokens: arrayUnion(token),
    pushEnabled: true,
    webPushReady: true,
    pushUpdatedAt: serverTimestamp()
  }, { merge: true });
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(TOKEN_PHONE_KEY, phone);
  localStorage.setItem(READY_KEY, "1");
  try { window.dispatchEvent(new CustomEvent("yapeton:push-ready", { detail: { phone: phone } })); } catch (_) {}
  return true;
}

async function syncDevice(requestPermission) {
  if (registering) return registering;
  registering = registerDevice(!!requestPermission).catch(function () { return false; });
  try { return await registering; }
  finally { registering = null; }
}

function scheduleSync(delay) {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(function () { syncDevice(false); }, Math.max(0, delay || 0));
}

function safeId(value) {
  return String(value || "").replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 180);
}

function movementCode(movement, externalId) {
  const direct = String(movement && (movement.codigoSeguridad || movement.codigo_seguridad || movement.code3 || movement.code) || "").replace(/\D/g, "");
  if (direct) return direct.slice(-3).padStart(3, "0");
  return String(externalId || "").replace(/\D/g, "").slice(-3).padStart(3, "0");
}

async function mirrorTransfer(detail) {
  const payload = detail && detail.payload || detail || {};
  const result = detail && detail.result || {};
  const movement = payload.movement || {};
  const fromPhone = cleanPhone(payload.phone || payload.sender_phone || localStorage.getItem("tel"));
  const toPhone = cleanPhone(payload.recipient_phone || payload.toPhone || movement.recipient_phone);
  const amount = Math.abs(Number(payload.amount || movement.amount || movement.monto || 0));
  const externalId = String(result.transfer_id || result.id || payload.external_id || movement.numeroaleatoriomostrar || movement.numero_aleatorio || "");
  if (!fromPhone || !toPhone || !(amount > 0) || !externalId) return false;

  const documentId = safeId("supabase_" + fromPhone + "_" + externalId);
  if (!documentId || localStorage.getItem(MIRRORED_PREFIX + documentId) === "1") return true;
  const fromName = String(payload.display_name || payload.name || currentName()).trim() || "Usuario";
  const toName = String(
    result.recipient_name || result.receiver_name || result.to_name ||
    movement.titular || movement.nombre || movement.name || "Usuario"
  ).trim() || "Usuario";

  await setDoc(doc(db, "transfers", documentId), {
    fromPhone: fromPhone,
    toPhone: toPhone,
    fromName: fromName,
    toName: toName,
    monto: amount,
    destino: "Yape",
    op8: String(movement.numeroaleatoriomostrar || movement.numero_aleatorio || externalId).replace(/\D/g, "").slice(-8),
    code3: movementCode(movement, externalId),
    msg: String(movement.mensaje || movement.message || movement.msg || "").trim(),
    createdAt: Timestamp.now(),
    expiresAt: Timestamp.fromMillis(Date.now() + 7 * 24 * 60 * 60 * 1000),
    type: "transfer",
    toRegistered: true,
    source: "supabase-v261"
  }, { merge: true });
  localStorage.setItem(MIRRORED_PREFIX + documentId, "1");
  return true;
}

window.addEventListener("yapeton:transfer-cloud-saved", function (event) {
  mirrorTransfer(event && event.detail || {}).catch(function () {});
});
window.addEventListener("yapeton:notification-permission-granted", function () { syncDevice(false); });
window.addEventListener("sonyer:firebase-v10-ready", function () { scheduleSync(300); });
window.addEventListener("online", function () { scheduleSync(300); });
window.addEventListener("pageshow", function () { scheduleSync(500); });
window.addEventListener("storage", function (event) {
  if (event && ["tel", "yapeton_user_phone", "yapeton_rt_phone"].includes(event.key)) scheduleSync(100);
});

document.addEventListener("click", function () {
  if (Notification.permission === "default" && currentPhone()) syncDevice(true);
  else scheduleSync(0);
}, { capture: true });

window.YapetonFCMPushV261 = Object.freeze({
  register: syncDevice,
  mirrorTransfer: mirrorTransfer,
  status: function () {
    return {
      permission: "Notification" in window ? Notification.permission : "unsupported",
      phone: currentPhone(),
      ready: localStorage.getItem(READY_KEY) === "1"
    };
  }
});

scheduleSync(1200);
setInterval(function () { syncDevice(false); }, 60000);

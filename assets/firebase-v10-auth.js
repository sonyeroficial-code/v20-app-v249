import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore, doc, getDoc, collection, query, where, getDocs,
  addDoc, serverTimestamp, updateDoc, onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCfjKjr5rqM8qzpUpgqKfWMx3QsiPMHUeY",
  authDomain: "login-48d79.firebaseapp.com",
  projectId: "login-48d79",
  storageBucket: "login-48d79.firebasestorage.app",
  messagingSenderId: "1081911677152",
  appId: "1:1081911677152:web:dfe5416b6fe656f8994085",
  measurementId: "G-KG2RDVTX9E"
};

const APP_SOURCE = "Yape";
const DEVICE_KEY = "yapeton_device_id";
const SESSION_KEY = "yapeton_session";
const CREDENTIALS_KEY = "sonyer_v10_login_credentials";
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);

const cleanId = value => String(value || "").trim().toUpperCase();
const cleanUser = value => String(value || "").trim().toLowerCase();
const cleanEmail = value => String(value || "").trim().toLowerCase();
const validEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail(value));

// Resolve a linked and verified Telegram ID to the canonical seller username.
// Seller usernames keep working exactly as they did before this integration.
async function resolveSellerId(value) {
  const input = cleanId(value);
  if (!/^\d{5,20}$/.test(input)) return input;
  // Primary: verify the Telegram identity using the authorized bot.
  try {
    const response = await fetch(
      'https://sonyer-ventas-bot.sonyer-oficial.workers.dev/seller-resolve?id=' + encodeURIComponent(input),
      { cache: 'no-store', mode: 'cors' }
    );
    if (response.ok) {
      const data = await response.json();
      const seller = cleanId(data && data.sellerId);
      if (/^[A-Z0-9_]{3,20}$/.test(seller)) return seller;
    }
    // An explicit 404 means the ID is not authorized; don't bypass that decision.
    if (response.status === 404 || response.status === 403) return input;
  } catch (error) {
    console.warn('Consulta Telegram desde la app no disponible:', error && error.message);
  }
  // Backup: inspect the existing, verified seller linkage directly in Firestore.
  // It is read-only and uses the same sellers collection as username registration.
  try {
    const matches = await getDocs(query(
      collection(db, 'sellers'), where('telegramId', '==', input)
    ));
    const verified = matches.docs.find(item => {
      const seller = item.data() || {};
      return seller.telegramVerified === true && seller.active === true &&
        cleanId(seller.telegramId) === input;
    });
    if (verified && /^[A-Z0-9_]{3,20}$/.test(verified.id)) return verified.id;
  } catch (error) {
    console.warn('No se pudo consultar el enlace de Telegram en Firestore:', error && error.code);
  }
  return input;
}

function visibleUser(value) {
  const user = cleanUser(value);
  if (user.startsWith("yape_")) return cleanUser(user.slice(5));
  if (user.startsWith("yepe_bebita | ")) return cleanUser(user.slice(14));
  if (user.startsWith("yape_bebita | ")) return cleanUser(user.slice(14));
  return user;
}

function usernameCandidates(value) {
  const exact = cleanUser(value);
  const withoutV20Prefix = exact.replace(/^yx-/i, "");
  return Array.from(new Set([exact, withoutV20Prefix].filter(Boolean)));
}

function v20Username(value) {
  const cleaned = cleanUser(value).replace(/^yx-/i, "");
  return cleaned ? "YX-" + cleaned : "";
}

const makeStoredUsername = username => APP_SOURCE + "_" + cleanUser(username);
const getLoginUsername = data => cleanUser(data && data.loginUsername) || visibleUser(data && data.username);

function timestampToMillis(value) {
  if (!value) return null;
  if (typeof value.toMillis === "function") return value.toMillis();
  if (typeof value.toDate === "function") return value.toDate().getTime();
  if (typeof value.seconds === "number") return value.seconds * 1000;
  const parsed = Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : null;
}

function saveLoadingContext(type, userRef, data, sellerId, username) {
  const payload = {
    type,
    uid: String(userRef && userRef.id || ""),
    username: cleanUser(username),
    sellerId: cleanId(sellerId),
    createdAt: timestampToMillis(data && data.createdAt),
    savedAt: Date.now()
  };
  sessionStorage.setItem("v20-account-loading-context", JSON.stringify(payload));
  const sellerLabel = "Vendedor ID " + payload.sellerId + ".";
  const createdDate = payload.createdAt
    ? new Intl.DateTimeFormat("es-PE", {
        day: "numeric", month: "long", year: "numeric",
        hour: "2-digit", minute: "2-digit"
      }).format(new Date(payload.createdAt))
    : "";
  const creationLabel = createdDate
    ? "Tu cuenta fue creada el " + createdDate + ". " + sellerLabel
    : "Tu cuenta ya fue verificada. " + sellerLabel;
  const messages = type === "new_device"
    ? [
        "¡Gracias por volver!",
        "Estamos iniciando sesión en tu nuevo equipo.",
        "La sesión del dispositivo anterior se cerrará automáticamente.",
        creationLabel
      ]
    : type === "new_account"
      ? [
          "¡Tu cuenta ya está lista!",
          creationLabel,
          "Estamos preparando tu espacio.",
          "Ahora completa tus datos para comenzar."
        ]
      : [
          "¡Bienvenido nuevamente!",
          creationLabel,
          "Estamos verificando tu acceso.",
          "Ahora revisa tus datos para continuar."
        ];

  window.setTimeout(() => {
    const setupKey = "v20-device-profile-ready:" + payload.username;
    sessionStorage.setItem("v20-setup-device-key", setupKey);
    sessionStorage.setItem("v20-force-first-setup", "1");
    sessionStorage.setItem("v20-loading-next", "/cuenta");
    localStorage.removeItem(setupKey);
  }, 0);

  window.__v20LoadingTask = report => new Promise(resolve => {
    const progressValues = [16, 39, 64, 88];
    messages.forEach((message, index) => {
      window.setTimeout(() => {
        if (typeof report === "function") report(message, progressValues[index]);
      }, index * 4750);
    });
    window.setTimeout(() => {
      sessionStorage.removeItem("v20-account-loading-context");
      sessionStorage.removeItem("v20-new-device-welcome");
      resolve();
    }, 19000);
  });
  return payload;
}

function getDeviceId() {
  let value = localStorage.getItem(DEVICE_KEY);
  if (!value) {
    try { value = crypto.randomUUID(); }
    catch (_) { value = "dev_" + Math.random().toString(16).slice(2) + Date.now().toString(16); }
    localStorage.setItem(DEVICE_KEY, value);
  }
  return value;
}

function rememberCredentials(sellerId, username, password, uid) {
  const value = {
    seller_id: cleanId(sellerId), username: cleanUser(username),
    password: String(password || ""), uid: String(uid || "")
  };
  localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(value));
  return value;
}

function getCredentials() {
  try {
    const value = JSON.parse(localStorage.getItem(CREDENTIALS_KEY) || "null");
    if (value && value.seller_id && value.username && value.password) return value;
  } catch (_) {}
  return null;
}

function saveV10Session(userRef, sellerId, username, password) {
  const payload = {
    ok: true, sellerId: cleanId(sellerId), username: cleanUser(username),
    deviceId: getDeviceId(), uid: userRef.id, ts: Date.now()
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
  rememberCredentials(sellerId, username, password, userRef.id);
  return payload;
}

function clearV10Session() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(CREDENTIALS_KEY);
  localStorage.removeItem("user-data-xmwiizz");
}

function startRemoteSessionWatcher() {
  let session = null;
  try { session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); }
  catch (_) {}
  if (!session || session.ok !== true || !session.uid) return;

  onSnapshot(doc(db, "users", String(session.uid)), snapshot => {
    const fromCache = !!(snapshot.metadata && snapshot.metadata.fromCache);
    if (fromCache || navigator.onLine === false) {
      // Una lectura local incompleta no debe cerrar una sesión que ya fue validada.
      return;
    }
    if (!snapshot.exists()) {
      clearV10Session();
      sessionStorage.setItem("ypfks-logout-reason", JSON.stringify({
        source: "http", code: "session_revoked", timestamp: Date.now()
      }));
      if (location.pathname !== "/user") location.replace("/user");
      return;
    }

    const data = snapshot.data() || {};
    const sessionMoved = data.deviceId && data.deviceId !== "null" && data.deviceId !== getDeviceId();
    const accountDisabled = data.approved !== true;
    if (!sessionMoved && !accountDisabled) return;

    clearV10Session();
    sessionStorage.setItem("ypfks-logout-reason", JSON.stringify({
      source: "http",
      code: accountDisabled ? "account_disabled" : "session_revoked",
      timestamp: Date.now()
    }));
    if (location.pathname !== "/user") location.replace("/user");
  }, () => {
    // Si la conexión falla, la sesión local se conserva hasta poder validar de nuevo.
  });
}

async function validateCurrentSession() {
  let session = null;
  try { session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); }
  catch (_) {}
  if (!session || session.ok !== true || !session.uid) return false;

  try {
    const snapshot = await getDoc(doc(db, "users", String(session.uid)));
    if ((snapshot.metadata && snapshot.metadata.fromCache) || navigator.onLine === false) {
      // Sin red no se revoca la sesión por datos ausentes o antiguos de Firestore.
      return null;
    }
    if (!snapshot.exists()) {
      clearV10Session();
      return false;
    }
    const data = snapshot.data() || {};
    const storedUsername = cleanUser(getLoginUsername(data)).replace(/^yx-/i, "");
    const sessionUsername = cleanUser(session.username).replace(/^yx-/i, "");
    const valid = data.approved === true &&
      cleanId(data.sellerId) === cleanId(session.sellerId) &&
      storedUsername === sessionUsername &&
      (!data.deviceId || data.deviceId === "null" || data.deviceId === getDeviceId());
    if (!valid) clearV10Session();
    return valid;
  } catch (_) {
    // Si no hay conexión, conservamos la sesión que ya fue validada al iniciar sesión.
    return null;
  }
}

async function firebaseAuthRequest(path, payload) {
  const response = await fetch(
    "https://identitytoolkit.googleapis.com/v1/" + path + "?key=" + encodeURIComponent(firebaseConfig.apiKey),
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload || {}) }
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(String(data && data.error && data.error.message || "HTTP_" + response.status));
    error.code = error.message;
    error.status = response.status;
    throw error;
  }
  return data;
}

const authSignUp = (email, password) => firebaseAuthRequest("accounts:signUp", {
  email: cleanEmail(email), password: String(password || ""), returnSecureToken: true
});
const authSignIn = (email, password) => firebaseAuthRequest("accounts:signInWithPassword", {
  email: cleanEmail(email), password: String(password || ""), returnSecureToken: true
});
const authUpdatePassword = (idToken, password) => firebaseAuthRequest("accounts:update", {
  idToken, password: String(password || ""), returnSecureToken: true
});
const authDeleteAccount = idToken => firebaseAuthRequest("accounts:delete", { idToken });

async function getSellerStatus(sellerId) {
  const snapshot = await getDoc(doc(db, "sellers", cleanId(sellerId)));
  if (!snapshot.exists()) return { exists: false, active: false };
  return { exists: true, active: snapshot.data() && snapshot.data().active === true };
}

async function findUserDoc(sellerId, username) {
  const id = cleanId(sellerId);
  for (const loginUsername of usernameCandidates(username)) {
    const searches = [
      ["loginUsername", loginUsername], ["username", loginUsername],
      ["username", makeStoredUsername(loginUsername)],
      ["username", "Yepe_bebita | " + loginUsername],
      ["username", "Yape_bebita | " + loginUsername]
    ];
    for (const [field, value] of searches) {
      const result = await getDocs(query(
        collection(db, "users"), where("sellerId", "==", id), where(field, "==", value)
      ));
      if (!result.empty) return result.docs[0];
    }
  }
  return null;
}

function observable(promiseFactory) {
  return {
    subscribe(observerOrNext, errorCallback, completeCallback) {
      let closed = false;
      const observer = typeof observerOrNext === "function"
        ? { next: observerOrNext, error: errorCallback, complete: completeCallback }
        : (observerOrNext || {});
      Promise.resolve().then(promiseFactory).then(value => {
        if (closed) return;
        if (typeof observer.next === "function") observer.next(value);
        if (typeof observer.complete === "function") observer.complete();
      }).catch(error => {
        if (!closed && typeof observer.error === "function") observer.error(error);
      });
      return { unsubscribe() { closed = true; } };
    }
  };
}

async function login(sellerIdValue, usernameValue, passwordValue) {
  const sellerId = await resolveSellerId(sellerIdValue);
  const submittedUsername = cleanUser(usernameValue);
  const password = String(passwordValue || "").trim();
  if (!sellerId || !submittedUsername || password.length < 4) return { mensaje: "Credenciales incorrectas" };

  const seller = await getSellerStatus(sellerId);
  if (!seller.exists || !seller.active) return { mensaje: "Credenciales incorrectas" };
  const userRef = await findUserDoc(sellerId, submittedUsername);
  if (!userRef) return { mensaje: "Credenciales incorrectas" };
  const data = userRef.data() || {};
  if (data.authManaged === true && validEmail(data.email || "")) {
    try {
      const authSession = await authSignIn(data.email, password);
      if (data.authUid && authSession.localId && data.authUid !== authSession.localId) {
        return { mensaje: "Credenciales incorrectas" };
      }
    } catch (_) { return { mensaje: "Credenciales incorrectas" }; }
  } else if (String(data.password || "") !== password) {
    return { mensaje: "Credenciales incorrectas" };
  }
  if (data.approved !== true) return { mensaje: "Credenciales incorrectas", code: "pending_approval" };

  const deviceId = getDeviceId();
  if (data.deviceId && data.deviceId !== "null" && data.deviceId !== deviceId) {
    rememberCredentials(sellerId, submittedUsername, password, userRef.id);
    sessionStorage.setItem("v20-new-device-login-pending", "1");
    return {
      mensaje: "Necesitas actualizar tu contraseña para continuar",
      requires_password_change: true, password_change_required: true,
      code: "password_change_required"
    };
  }

  const storedLogin = getLoginUsername(data) || usernameCandidates(submittedUsername)[0];
  if (!data.deviceId || data.deviceId === "null" || !data.loginUsername || !data.appSource) {
    await updateDoc(userRef.ref, {
      deviceId, username: makeStoredUsername(storedLogin), loginUsername: storedLogin,
      appUsername: makeStoredUsername(storedLogin), appSource: APP_SOURCE,
      appName: APP_SOURCE, sourceLabel: APP_SOURCE
    });
  }
  saveV10Session(userRef, sellerId, submittedUsername, password);
  const pendingAccount = String(localStorage.getItem("v20-new-account-pending") || "").trim().toLowerCase();
  const isNewAccount = pendingAccount === "1" || pendingAccount === submittedUsername;
  const isNewDevice = sessionStorage.getItem("v20-new-device-welcome") === "1";
  saveLoadingContext(
    isNewDevice ? "new_device" : (isNewAccount ? "new_account" : "login"),
    userRef,
    data,
    sellerId,
    submittedUsername
  );
  return {
    mensaje: "Inicio de sesión exitoso", gateway_session: "firebase-v10:" + userRef.id,
    usuario: {
      username: v20Username(submittedUsername), seller_id: sellerId, autorizado: true,
      activo: true, cantidad_yapeos: Number(data.cantidad_yapeos || 0)
    }
  };
}

// Aviso al bot: Firebase verifica el token antes de leer el registro en el servidor.
// El envío es independiente del registro; no contiene contraseñas ni cambia la cuenta.
async function notifyTelegramNewAccount(userDocId, firebaseIdToken) {
  if (!userDocId || !firebaseIdToken) return false;
  // Wait for confirmation before the registration view navigates away.
  // A failed Telegram request MUST NOT undo the Firebase registration.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch("https://sonyer-ventas-bot.sonyer-oficial.workers.dev/register-notify", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid: userDocId, idToken: firebaseIdToken }),
      signal: controller.signal
    });
    if (!response.ok) console.warn("Aviso Telegram no confirmado:", response.status);
    return response.ok;
  } catch (error) {
    console.warn("Aviso Telegram no confirmado. Comprueba la conectividad y los logs del Worker.");
    return false;
  } finally { clearTimeout(timeout); }
}

async function register(sellerIdValue, usernameValue, passwordValue, emailValue) {
  const sellerId = await resolveSellerId(sellerIdValue);
  const username = cleanUser(usernameValue);
  const password = String(passwordValue || "").trim();
  const email = cleanEmail(emailValue);
  if (!sellerId || !username || password.length < 6 || !validEmail(email)) {
    return { response: "Faltan datos para crear la cuenta" };
  }
  const seller = await getSellerStatus(sellerId);
  if (!seller.exists) return { response: "Vendedor no existe" };
  if (!seller.active) return { response: "Cuenta suspendida" };
  const existing = await findUserDoc(sellerId, username);
  if (existing) {
    rememberCredentials(sellerId, username, password, existing.id);
    return { response: "User registrado correctamente", existing: true };
  }

  let authCreated = null;
  try {
    authCreated = await authSignUp(email, password);
    const createdRef = await addDoc(collection(db, "users"), {
      sellerId, username: makeStoredUsername(username), loginUsername: username,
      appUsername: makeStoredUsername(username), email, emailLower: email, password,
      authUid: authCreated.localId || null, authManaged: true, approved: false,
      deviceId: null, appSource: APP_SOURCE, appName: APP_SOURCE,
      sourceLabel: APP_SOURCE, createdAt: serverTimestamp()
    });
    rememberCredentials(sellerId, username, password, createdRef.id);
    // Confirm receipt before the app changes screens, without invalidating signup if Telegram is offline.
    await notifyTelegramNewAccount(createdRef.id, authCreated.idToken);
    return { response: "User registrado correctamente", uid: createdRef.id };
  } catch (error) {
    if (authCreated && authCreated.idToken) {
      try { await authDeleteAccount(authCreated.idToken); } catch (_) {}
    }
    const code = String(error && (error.code || error.message) || "").toUpperCase();
    if (code.includes("EMAIL_EXISTS")) return { response: "Correo registrado anteriormente", code: "email_taken" };
    throw error;
  }
}

async function changePassword(sellerIdValue, usernameValue, oldPasswordValue, newPasswordValue) {
  const sellerId = await resolveSellerId(sellerIdValue);
  const username = cleanUser(usernameValue);
  const oldPassword = String(oldPasswordValue || "").trim();
  const newPassword = String(newPasswordValue || "").trim();
  const seller = await getSellerStatus(sellerId);
  if (!seller.exists || !seller.active) return { mensaje: "Vendedor no existente" };
  const userRef = await findUserDoc(sellerId, username);
  if (!userRef) return { mensaje: "Usuario no existente" };
  const data = userRef.data() || {};
  if (data.approved !== true) return { mensaje: "Datos incorrectos" };

  let authSession = null;
  if (data.authManaged === true && validEmail(data.email || "")) {
    try {
      authSession = await authSignIn(data.email, oldPassword);
      if (data.authUid && authSession.localId && data.authUid !== authSession.localId) {
        return { mensaje: "Datos incorrectos" };
      }
    } catch (_) { return { mensaje: "Datos incorrectos" }; }
  } else if (String(data.password || "") !== oldPassword) {
    return { mensaje: "Datos incorrectos" };
  }

  if (authSession) await authUpdatePassword(authSession.idToken, newPassword);
  const loginUsername = getLoginUsername(data) || usernameCandidates(username)[0];
  await updateDoc(userRef.ref, {
    previousDeviceId: data.deviceId || null, deviceId: getDeviceId(),
    username: makeStoredUsername(loginUsername), loginUsername,
    appUsername: makeStoredUsername(loginUsername), appSource: APP_SOURCE,
    appName: APP_SOURCE, sourceLabel: APP_SOURCE,
    passwordChangedAt: serverTimestamp(), deviceChangedAt: serverTimestamp(), password: newPassword
  });
  sessionStorage.removeItem("v20-new-device-login-pending");
  sessionStorage.setItem("v20-new-device-welcome", "1");
  saveLoadingContext("new_device", userRef, data, sellerId, username);
  saveV10Session(userRef, sellerId, username, newPassword);
  return { mensaje: "Contraseña cambiada exitoso" };
}

window.SONYER_FIREBASE_V10 = {
  firebaseConfig, getCredentials, validateCurrentSession,
  loginObservable: (sellerId, username, password) => observable(() => login(sellerId, username, password)),
  registerObservable: (sellerId, username, password, email) => observable(() => register(sellerId, username, password, email)),
  changePasswordObservable: (sellerId, username, oldPassword, newPassword) => observable(() => changePassword(sellerId, username, oldPassword, newPassword)),
  logoutObservable: () => observable(async () => {
    clearV10Session();
    return { mensaje: "Cierre de sesión exitoso" };
  })
};

window.dispatchEvent(new CustomEvent("sonyer:firebase-v10-ready"));

if (localStorage.getItem(SESSION_KEY)) {
  startRemoteSessionWatcher();
  validateCurrentSession().then(valid => {
    if (valid === false && location.pathname !== "/user") location.replace("/user");
  });
}

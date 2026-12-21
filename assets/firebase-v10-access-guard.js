(function () {
  "use strict";

  var ANGULAR_SESSION_KEY = "user-data-xmwiizz";
  var FIREBASE_SESSION_KEY = "yapeton_session";
  var CREDENTIALS_KEY = "sonyer_v10_login_credentials";
  var LEGACY_LOCAL_MODE_KEY = "ypfks-local-mode";
  var LEGACY_LOCAL_LOCK_KEY = "ypfks-local-needs-unlock";
  var STARTUP_MARKER = "sonyer-keyboard-started";

  function readJson(key) {
    try { return JSON.parse(localStorage.getItem(key) || "null"); }
    catch (_) { return null; }
  }

  function cleanId(value) {
    return String(value || "").trim().toUpperCase();
  }

  function cleanUser(value) {
    return String(value || "").trim().toLowerCase().replace(/^yx-/i, "");
  }

  function hasValidFirebaseLogin() {
    var session = readJson(FIREBASE_SESSION_KEY);
    var credentials = readJson(CREDENTIALS_KEY);
    if (!session || session.ok !== true || !session.uid || !session.sellerId || !session.username) return false;
    if (!credentials || !credentials.uid || !credentials.seller_id || !credentials.username || !credentials.password) return false;
    return String(session.uid) === String(credentials.uid) &&
      cleanId(session.sellerId) === cleanId(credentials.seller_id) &&
      cleanUser(session.username) === cleanUser(credentials.username);
  }

  function hasValidAngularLogin() {
    var raw = localStorage.getItem(ANGULAR_SESSION_KEY);
    if (!raw) return false;
    var angularSession = readJson(ANGULAR_SESSION_KEY);
    if (!angularSession) {
      // La app cifra esta sesión. Su contenido lo valida el guardián Angular.
      return raw.length > 20;
    }
    var user = angularSession.usuario;
    return !!(user && user.username && (user.seller_id || user.id_vendedor) && user.autorizado !== false);
  }

  function hasTrustedLocalLogin() {
    return hasValidFirebaseLogin() || hasValidAngularLogin();
  }

  function enforceLogin() {
    // La ausencia o lentitud de red nunca debe destruir una sesión válida guardada.
    // firebase-v10-auth.js es el único encargado de cerrarla cuando el servidor
    // confirma que la cuenta fue desactivada o la sesión fue revocada.
    return hasTrustedLocalLogin();
  }

  function removeLegacyLocalMode() {
    var wasLocal = localStorage.getItem(LEGACY_LOCAL_MODE_KEY) === "true";
    localStorage.removeItem(LEGACY_LOCAL_MODE_KEY);
    localStorage.removeItem(LEGACY_LOCAL_LOCK_KEY);
    localStorage.removeItem("ypfks-local-needs-unlock");
    // Solo se eliminan las banderas antiguas. La sesión real se conserva.
    void wasLocal;
  }

  function openKeyboardAtStartup() {
    if (!hasTrustedLocalLogin()) return false;
    if (window.location.pathname !== "/") {
      history.replaceState(null, "", "/?inicio=teclado&v=8");
    }
    sessionStorage.setItem(STARTUP_MARKER, "true");
    return true;
  }

  function validateSessionOnResume() {
    if (hasTrustedLocalLogin()) return true;
    if (window.location.pathname !== "/user") {
      window.location.replace("/user");
    }
    return false;
  }

  window.__SONYER_HAS_V10_LOGIN__ = hasTrustedLocalLogin;
  window.__SONYER_ENFORCE_V10_LOGIN__ = enforceLogin;
  removeLegacyLocalMode();
  enforceLogin();
  openKeyboardAtStartup();

  window.addEventListener("pageshow", function (event) {
    enforceLogin();
    if (event.persisted) validateSessionOnResume();
  });
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) validateSessionOnResume();
  });
  window.addEventListener("storage", function (event) {
    if (event.key === FIREBASE_SESSION_KEY || event.key === CREDENTIALS_KEY) enforceLogin();
  });
})();

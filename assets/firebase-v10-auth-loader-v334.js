let loading = null;

function loadFirebaseAuth() {
  if (loading) return loading;
  if (!navigator.onLine) return Promise.resolve(null);
  loading = import("/assets/firebase-v10-auth.js?v=334").catch(function () {
    loading = null;
    return null;
  });
  return loading;
}

function scheduleFirebaseAuth() {
  const hasSavedSession = !!(
    localStorage.getItem("user-data-xmwiizz") ||
    localStorage.getItem("yapeton_session")
  );
  if (!hasSavedSession) {
    loadFirebaseAuth();
    return;
  }
  const start = function () { setTimeout(loadFirebaseAuth, 2200); };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}

window.SONYER_LOAD_FIREBASE_AUTH = loadFirebaseAuth;
window.addEventListener("online", loadFirebaseAuth);
scheduleFirebaseAuth();

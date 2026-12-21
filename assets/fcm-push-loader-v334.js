let loading = null;

function loadPushModule() {
  if (loading || !navigator.onLine) return loading;
  loading = import("/assets/fcm-push-v261.js?v=334").catch(function () {
    loading = null;
    return null;
  });
  return loading;
}

function schedulePushModule() {
  const start = function () { setTimeout(loadPushModule, 4000); };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}

window.addEventListener("online", schedulePushModule);
schedulePushModule();

(function () {
  "use strict";
  if (window.__v334HomeAnimationsScheduled) return;
  window.__v334HomeAnimationsScheduled = true;

  function appendScript(src, done) {
    var script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = function () { if (done) done(); };
    script.onerror = function () { if (done) done(); };
    document.head.appendChild(script);
  }

  function loadAnimations() {
    if (window.__v334HomeAnimationsLoaded) return;
    window.__v334HomeAnimationsLoaded = true;
    appendScript("/assets/pantallas/home/animaciones/lottie/lottie-5.12.2.min.js", function () {
      appendScript("/assets/pantallas/home/animaciones/lottie/home-json-original-alternado-v61.js?v=334");
    });
  }

  function schedule() {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(loadAnimations, { timeout: 2500 });
    } else {
      setTimeout(loadAnimations, 1600);
    }
  }

  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
})();

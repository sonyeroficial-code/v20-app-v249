(function () {
  "use strict";

  var userAgent = String(navigator.userAgent || "");
  var isIOS = /iPad|iPhone|iPod/i.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var saveBusy = false;
  var saveTimeout = 0;
  var reloadTimeout = 0;

  function qrSaveRoot() {
    return document.querySelector("app-qr-contacto");
  }

  function saveButton() {
    var root = qrSaveRoot();
    return root ? root.querySelector(".qrc-btn") : null;
  }

  function setSaveButton(text, state) {
    var button = saveButton();
    if (!button) return;
    button.textContent = text;
    button.setAttribute("data-save-state", state || "");
    button.setAttribute("aria-busy", state === "saving" ? "true" : "false");
    button.style.pointerEvents = state === "saving" ? "none" : "";
    button.style.opacity = state === "saving" ? ".9" : "";
  }

  function clearSaveTimers() {
    if (saveTimeout) window.clearTimeout(saveTimeout);
    if (reloadTimeout) window.clearTimeout(reloadTimeout);
    saveTimeout = 0;
    reloadTimeout = 0;
  }

  function finishAndReset(text, delay) {
    clearSaveTimers();
    setSaveButton(text, "done");
    reloadTimeout = window.setTimeout(function () {
      saveBusy = false;
      setSaveButton("Guardar QR", "");
    }, delay || 1300);
  }

  window.addEventListener("sonyer:qr-save-stage", function (event) {
    var stage = event && event.detail && event.detail.stage;
    if (!qrSaveRoot()) return;
    saveBusy = true;
    if (stage === "local-saved") setSaveButton("Guardado en el celular ✓", "saving");
    if (stage === "supabase-saving") setSaveButton("Guardando en la base…", "saving");
    if (stage === "supabase-saved") finishAndReset("Guardado en la base ✓", 1400);
    if (stage === "supabase-pending") finishAndReset("Guardado en el celular ✓", 1800);
  });

  document.addEventListener("click", function (event) {
    var button = event.target && event.target.closest && event.target.closest("app-qr-contacto .qrc-btn");
    if (!button) return;
    if (saveBusy) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    saveBusy = true;
    setSaveButton("Guardando en el celular…", "saving");
    saveTimeout = window.setTimeout(function () {
      // Si Angular no inició el guardado fue por un campo obligatorio vacío.
      if (button.textContent === "Guardando en el celular…") {
        saveBusy = false;
        setSaveButton("Completa los datos", "error");
        window.setTimeout(function () { setSaveButton("Guardar QR", ""); }, 1400);
      }
    }, 900);
  }, true);

  function updatePageMode() {
    if (!document.body) return;
    document.body.classList.toggle("qr-save-v272-active", !!qrSaveRoot());
  }

  var style = document.createElement("style");
  style.textContent =
    "body.qr-save-v272-active app-qr-contacto .qrc-overlay{display:none!important}" +
    ".ios-camera-retry-v272{position:fixed;inset:0;z-index:10020;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(35,5,45,.72);backdrop-filter:blur(5px)}" +
    ".ios-camera-retry-v272>div{width:min(88vw,390px);padding:28px 22px;border-radius:24px;background:#fff;text-align:center;font-family:Roboto,Arial,sans-serif;box-shadow:0 18px 55px rgba(0,0,0,.3)}" +
    ".ios-camera-retry-v272 p{margin:0 0 18px;color:#5d1869;font-size:18px;font-weight:700;line-height:1.35}" +
    ".ios-camera-retry-v272 small{display:block;margin-top:14px;color:#6d6570;font-size:14px;line-height:1.4}" +
    ".ios-camera-retry-v272 button{width:100%;min-height:52px;border:0;border-radius:28px;background:linear-gradient(135deg,#742284,#5a1869);color:#fff;font-size:17px;font-weight:700}";
  (document.head || document.documentElement).appendChild(style);

  function prepareVideo(video) {
    if (!video || video.getAttribute("data-ios-camera-v272") === "1") return;
    video.setAttribute("data-ios-camera-v272", "1");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.setAttribute("muted", "");
    video.autoplay = true;
    video.muted = true;
    video.playsInline = true;
    video.disablePictureInPicture = true;
    video.addEventListener("playing", function () {
      var retry = document.querySelector(".ios-camera-retry-v272");
      if (retry && document.querySelector("app-qrcode")) retry.remove();
    });
  }

  function prepareCameraVideos() {
    document.querySelectorAll("app-qrcode video, app-qr-contacto video").forEach(prepareVideo);
  }

  function playVisibleStreams() {
    if (!isIOS || document.hidden) return;
    document.querySelectorAll("app-qrcode video, app-qr-contacto video").forEach(function (video) {
      prepareVideo(video);
      if (video.srcObject && video.paused) video.play().catch(function () {});
    });
  }

  function showIOSCameraRetry() {
    if (!isIOS || !document.querySelector("app-qrcode") || document.querySelector(".ios-camera-retry-v272")) return;
    var video = document.querySelector("app-qrcode video");
    if (video && video.videoWidth > 0 && !video.paused) return;
    var overlay = document.createElement("div");
    overlay.className = "ios-camera-retry-v272";
    overlay.innerHTML = "<div><p>Activa la cámara para escanear</p><button type='button'>Activar cámara</button><small>En iPhone se necesita este toque para iniciar la cámara correctamente.</small></div>";
    var button = overlay.querySelector("button");
    button.addEventListener("click", function () {
      button.disabled = true;
      button.textContent = "Activando…";
      var media = navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
      if (!media) {
        button.disabled = false;
        button.textContent = "Cámara no disponible";
        return;
      }
      media.call(navigator.mediaDevices, { video: { facingMode: { ideal: "environment" } }, audio: false })
        .then(function (stream) {
          stream.getTracks().forEach(function (track) { track.stop(); });
          try { sessionStorage.setItem("ios-camera-ready-v272", "1"); } catch (_) {}
          window.location.reload();
        })
        .catch(function () {
          button.disabled = false;
          button.textContent = "Permitir cámara en Ajustes";
          overlay.querySelector("small").textContent = "En iPhone abre Ajustes > Safari (o la app) > Cámara y selecciona Permitir.";
        });
    });
    document.body.appendChild(overlay);
  }

  if (isIOS && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    try {
      var nativeGetUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getUserMedia = function (constraints) {
        var requested = constraints || { video: true, audio: false };
        return nativeGetUserMedia(requested).catch(function (error) {
          var name = String(error && error.name || "");
          if (/NotAllowed|PermissionDenied|Security/i.test(name)) throw error;
          if (!requested.video) throw error;
          return nativeGetUserMedia({
            video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false
          }).catch(function () {
            return nativeGetUserMedia({ video: true, audio: false });
          });
        });
      };
    } catch (_) {}
  }

  var observer = new MutationObserver(function () {
    updatePageMode();
    prepareCameraVideos();
    if (isIOS && document.querySelector("app-qrcode")) {
      window.clearTimeout(window.__iosCameraRetryTimerV272 || 0);
      window.__iosCameraRetryTimerV272 = window.setTimeout(showIOSCameraRetry, 4500);
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("visibilitychange", playVisibleStreams);
  window.addEventListener("pageshow", playVisibleStreams);
  updatePageMode();
  prepareCameraVideos();
})();

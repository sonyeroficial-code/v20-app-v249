(function () {
  "use strict";

  if (window.__voucherShareFixV255Installed) return;
  window.__voucherShareFixV255Installed = true;

  var nav = window.navigator;
  var originalShare =
    nav && typeof nav.share === "function" ? nav.share.bind(nav) : null;
  var originalCanShare =
    nav && typeof nav.canShare === "function" ? nav.canShare.bind(nav) : null;

  function isCancelled(error) {
    var name = String((error && error.name) || "").toLowerCase();
    var message = String((error && error.message) || "").toLowerCase();
    return (
      name === "aborterror" ||
      message.indexOf("cancel") !== -1 ||
      message.indexOf("canceled") !== -1 ||
      message.indexOf("cancelled") !== -1
    );
  }

  function getCapacitorPlugin(name) {
    var capacitor = window.Capacitor;
    if (!capacitor) return null;

    try {
      if (
        typeof capacitor.isPluginAvailable === "function" &&
        !capacitor.isPluginAvailable(name)
      ) {
        return null;
      }

      if (capacitor.Plugins && capacitor.Plugins[name]) {
        return capacitor.Plugins[name];
      }

      if (typeof capacitor.registerPlugin === "function") {
        return capacitor.registerPlugin(name);
      }
    } catch (_) {}

    return null;
  }

  function nativeFileShareAvailable() {
    return !!(
      getCapacitorPlugin("Share") && getCapacitorPlugin("Filesystem")
    );
  }

  function fileToBase64(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var result = String(reader.result || "");
        resolve(result.indexOf(",") === -1 ? result : result.split(",")[1]);
      };
      reader.onerror = function () {
        reject(reader.error || new Error("No se pudo preparar el comprobante"));
      };
      reader.readAsDataURL(file);
    });
  }

  async function shareWithCapacitor(data) {
    var files = data && data.files;
    if (!files || !files.length) return false;

    var sharePlugin = getCapacitorPlugin("Share");
    var filesystemPlugin = getCapacitorPlugin("Filesystem");
    if (!sharePlugin || !filesystemPlugin) return false;

    var file = files[0];
    var safeName = String(file.name || "recibo-yape.png").replace(
      /[^a-zA-Z0-9._-]/g,
      "-",
    );
    var cachePath = "comprobantes/" + Date.now() + "-" + safeName;
    var base64 = await fileToBase64(file);
    var written = await filesystemPlugin.writeFile({
      path: cachePath,
      data: base64,
      directory: "CACHE",
      recursive: true,
    });

    await sharePlugin.share({
      title: data.title || "Comprobante",
      text: data.text || "",
      files: [written.uri],
      dialogTitle: data.title || "Compartir comprobante",
    });

    window.setTimeout(function () {
      try {
        filesystemPlugin
          .deleteFile({ path: cachePath, directory: "CACHE" })
          .catch(function () {});
      } catch (_) {}
    }, 60000);

    return true;
  }

  async function share(data) {
    var browserError = null;

    if (originalShare) {
      try {
        return await originalShare(data);
      } catch (error) {
        if (isCancelled(error)) return;
        browserError = error;
      }
    }

    try {
      if (await shareWithCapacitor(data)) return;
    } catch (error) {
      if (isCancelled(error)) return;
      if (!browserError) browserError = error;
    }

    throw browserError || new Error("Este dispositivo no permite compartir archivos");
  }

  function canShare(data) {
    if (originalCanShare) {
      try {
        if (originalCanShare(data)) return true;
      } catch (_) {}
    }

    if (data && data.files && data.files.length) {
      return !!originalShare || nativeFileShareAvailable();
    }

    return !!originalShare || !!getCapacitorPlugin("Share");
  }

  function installNavigatorMethod(name, value) {
    try {
      Object.defineProperty(nav, name, {
        configurable: true,
        enumerable: false,
        writable: true,
        value: value,
      });
      return;
    } catch (_) {}

    try {
      nav[name] = value;
    } catch (_) {}
  }

  installNavigatorMethod("share", share);
  installNavigatorMethod("canShare", canShare);

  window.VoucherShareV255 = {
    canShare: canShare,
    share: share,
  };
})();

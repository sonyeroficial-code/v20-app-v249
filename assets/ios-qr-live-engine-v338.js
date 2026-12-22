import { a as QrScanner } from "../chunk-VC6U7BTO.js";

const userAgent = String(navigator.userAgent || "");
const isIOS = /iPad|iPhone|iPod/i.test(userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

if (isIOS && QrScanner && !window.__iosQrLiveEngineV338) {
  window.__iosQrLiveEngineV338 = true;

  /*
   * En iPhone se usa siempre el trabajador jsQR, el mismo tipo de lector que
   * ya reconoce correctamente un QR seleccionado desde una imagen.
   */
  QrScanner._disableBarcodeDetector = true;

  const originalCalculateScanRegion = QrScanner.prototype._calculateScanRegion;
  QrScanner.prototype._calculateScanRegion = function (video) {
    const width = Number(video && video.videoWidth) || 0;
    const height = Number(video && video.videoHeight) || 0;
    if (!width || !height) return originalCalculateScanRegion.call(this, video);

    /* El tamaño original de 400 px pierde detalle en la cámara del iPhone. */
    const size = Math.max(400, Math.round(Math.min(width, height) * 0.78));
    const analysisSize = Math.min(size, 960);
    return {
      x: Math.round((width - size) / 2),
      y: Math.round((height - size) / 2),
      width: size,
      height: size,
      downScaledWidth: analysisSize,
      downScaledHeight: analysisSize
    };
  };

  const originalStart = QrScanner.prototype.start;
  QrScanner.prototype.start = async function () {
    this._maxScansPerSecond = 8;
    this.setInversionMode("both");
    const result = await originalStart.apply(this, arguments);

    /* Mantiene el enfoque continuo cuando WebKit lo expone. */
    try {
      const stream = this.$video && this.$video.srcObject;
      const track = stream && stream.getVideoTracks && stream.getVideoTracks()[0];
      const capabilities = track && track.getCapabilities ? track.getCapabilities() : null;
      if (capabilities && Array.isArray(capabilities.focusMode) &&
          capabilities.focusMode.includes("continuous")) {
        await track.applyConstraints({ advanced: [{ focusMode: "continuous" }] });
      }
    } catch (_) {}

    return result;
  };
}

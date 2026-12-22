import { a as QrScanner, b as jsQrFactory } from "../chunk-VC6U7BTO.js";

const userAgent = String(navigator.userAgent || "");
const isIOS = /iPad|iPhone|iPod/i.test(userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

if (isIOS && QrScanner && !window.__iosQrLiveEngineV339) {
  window.__iosQrLiveEngineV339 = true;

  const jsQrModule = jsQrFactory();
  const jsQR = jsQrModule && (jsQrModule.default || jsQrModule);

  /*
   * En iPhone no se depende del BarcodeDetector ni del Worker. Algunas
   * versiones de WebKit muestran la cámara, pero dejan de responder al Worker
   * y por eso el QR nunca llega al callback aunque se vea perfectamente.
   */
  QrScanner._disableBarcodeDetector = true;
  QrScanner.createQrEngine = function () {
    return Promise.resolve(null);
  };

  const originalCalculateScanRegion = QrScanner.prototype._calculateScanRegion;
  QrScanner.prototype._calculateScanRegion = function (video) {
    const width = Number(video && video.videoWidth) || 0;
    const height = Number(video && video.videoHeight) || 0;
    if (!width || !height) return originalCalculateScanRegion.call(this, video);

    const size = Math.max(400, Math.round(Math.min(width, height) * 0.92));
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
    this._maxScansPerSecond = 5;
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

  function decodeArea(scanner, video, sourceX, sourceY, sourceWidth, sourceHeight, maxSide) {
    const canvas = scanner.$canvas;
    const scale = Math.min(1, maxSide / Math.max(sourceWidth, sourceHeight));
    const width = Math.max(1, Math.round(sourceWidth * scale));
    const height = Math.max(1, Math.round(sourceHeight * scale));

    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;

    const context = canvas.getContext("2d", {
      alpha: false,
      willReadFrequently: true
    });
    context.imageSmoothingEnabled = false;
    context.drawImage(
      video,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      width,
      height
    );

    const pixels = context.getImageData(0, 0, width, height);
    const decoded = jsQR(pixels.data, width, height, {
      inversionAttempts: "attemptBoth"
    });
    if (!decoded || !decoded.data) return null;

    const pointScaleX = sourceWidth / width;
    const pointScaleY = sourceHeight / height;
    const location = decoded.location || {};
    const sourcePoints = [
      location.topLeftCorner,
      location.topRightCorner,
      location.bottomRightCorner,
      location.bottomLeftCorner
    ].filter(Boolean);

    return {
      data: decoded.data,
      cornerPoints: sourcePoints.map(function (point) {
        return {
          x: sourceX + point.x * pointScaleX,
          y: sourceY + point.y * pointScaleY
        };
      })
    };
  }

  function requestNextFrame(scanner, callback) {
    const video = scanner.$video;
    if (typeof video.requestVideoFrameCallback === "function") {
      video.requestVideoFrameCallback(callback);
    } else {
      requestAnimationFrame(callback);
    }
  }

  /*
   * Lectura directa cuadro por cuadro en el hilo principal. Primero analiza el
   * centro a buena resolución y, cada tres intentos, también revisa el cuadro
   * completo para detectar un QR que no esté exactamente dentro del recuadro.
   */
  QrScanner.prototype._scanFrame = function () {
    const scanner = this;
    const video = scanner.$video;
    if (!scanner._active || video.paused || video.ended) return;

    requestNextFrame(scanner, async function () {
      if (!scanner._active || video.paused || video.ended) return;

      const elapsed = Date.now() - scanner._lastScanTimestamp;
      const minimumDelay = 1000 / Math.max(1, scanner._maxScansPerSecond || 5);
      if (elapsed < minimumDelay) {
        window.setTimeout(function () {
          if (scanner._active) scanner._scanFrame();
        }, minimumDelay - elapsed);
        return;
      }
      scanner._lastScanTimestamp = Date.now();

      let result = null;
      try {
        if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
            video.videoWidth > 0 && video.videoHeight > 0) {
          const frameWidth = video.videoWidth;
          const frameHeight = video.videoHeight;
          const square = Math.round(Math.min(frameWidth, frameHeight) * 0.92);
          const x = Math.round((frameWidth - square) / 2);
          const y = Math.round((frameHeight - square) / 2);

          result = decodeArea(scanner, video, x, y, square, square, 960);

          scanner.__iosFullFrameCounter = (scanner.__iosFullFrameCounter || 0) + 1;
          if (!result && scanner.__iosFullFrameCounter % 3 === 0) {
            result = decodeArea(scanner, video, 0, 0, frameWidth, frameHeight, 1100);
          }
        }
      } catch (error) {
        if (scanner._active && scanner._onDecodeError) scanner._onDecodeError(error);
      }

      if (result && scanner._active) {
        if (scanner._onDecode) scanner._onDecode(result);
        else if (scanner._legacyOnDecode) scanner._legacyOnDecode(result.data);
      }

      if (scanner._active) scanner._scanFrame();
    });
  };
}

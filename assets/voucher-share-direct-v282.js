import { a as loadHtml2Canvas } from "../chunk-BHCWSZBL.js";

const html2canvas = loadHtml2Canvas();
window.__voucherShareDirectV256Installed = true;
const SHARE_SELECTOR =
  "#recibo-padre .compartir, app-yapeo .compartir, app-yapeo-editado .compartir";
const CAPTURE_LOGO_DATA_URL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACiCAMAAAC+hDXEAAADAFBMVEVMaXH///8Az7T////////////////////d//////8A05b///////////////////////////////////////////////////////////////////////////////////////////////////////8Ax8f///8A0LT///////////////////8Az7T///////////////////8Az7P///////////////////////////////////////////////////////////////////////////////////////////8A0LP///8Az7QA0bX///////////8A0LQAz7T///////8A0LQAz7QA0LP///////////////////////////////8A0LT///////////8A0bUAzLEAz7P///////////////////8A0LT///////////8A0LT///////8A0LMA07b///////////////////////////8A0bf///////////8A0LT///8A27j///8Az7T///////8A0LT///////////////////////////////////8A0LQA0bT///8Az7QAz7b///////////8A1KoA0LQAzrT///8A0LL///////////////8AzrUA0LMA0LT///////8Az7T///8A0LQA0LT///////8AzbD///////8Az7QA0LT///////8A0LUAzrQA0LMA0LQAz7QA0LP///8A0LMA0LQAz7QA0rAA0LMA0LP///////////////////8A0rT///////8A0bT///8A0LP///8A0LT///////8A0LT///8A0LX///8A0LQA0LT///8A0LQAz7QAz68Az7QAzLsA0bX///8A0LT///8A0LMA0LQA0LQAz7QA0LQA0LMA0LQA0LQAz7QAz7QA0LMAz7MAzrQAz7MAz7QAz7f///////8Az7MA0LQA0LMA0rMA0LT///8A0LQA0LMAz7QAz7QAz7QA0LT///8flMG8AAAA/nRSTlMA/f5ECAT7/gEKAl74/ITbIa2cBQPdcQwPBxQCGmL0+d8Wb+ErBA729/Dyp2j06JOYOO34geVL55HQTnvNo9V3QDTj9e4TmbvOxL3XN1ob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";
const captureLogoImage = new Image();
captureLogoImage.src = CAPTURE_LOGO_DATA_URL;

let prepared = null;
let preparing = null;
let preparedSignature = "";
let prepareTimer = 0;
let receiptGeneration = 0;

function trialIsActive() {
  try {
    const trial = JSON.parse(
      localStorage.getItem("ypfks-demo-session") || "null",
    );
    return !!(
      trial &&
      trial.expiresAt &&
      Date.parse(trial.expiresAt) > Date.now()
    );
  } catch (_) {
    return false;
  }
}

function currentReceipt() {
  return document.querySelector(
    "#recibo-padre #recibo-card, app-yapeo #recibo-card, app-yapeo-editado #recibo-card",
  );
}

function receiptSignature(receipt) {
  if (!receipt) return "";
  const images = Array.from(receipt.querySelectorAll("img"))
    .map((image) =>
      `${image.currentSrc || image.src || ""}@${image.naturalWidth || 0}x${image.naturalHeight || 0}`,
    )
    .join("|");
  const character = document.querySelector(
    "#recibo-padre .personaje-banner .personaje-img",
  );
  return [
    receipt.textContent || "",
    images,
    character
      ? `${character.currentSrc || character.src || ""}@${character.naturalWidth || 0}x${character.naturalHeight || 0}`
      : "",
    document.documentElement.clientWidth,
  ].join("::");
}

function waitForOneImage(image, timeout = 4000) {
  if (image.complete && image.naturalWidth > 0) return Promise.resolve(true);
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      image.removeEventListener("load", finish);
      image.removeEventListener("error", finish);
      resolve(image.complete && image.naturalWidth > 0);
    };
    const timer = window.setTimeout(finish, timeout);
    image.addEventListener("load", finish, { once: true });
    image.addEventListener("error", finish, { once: true });
    if (typeof image.decode === "function") image.decode().then(finish).catch(() => {});
  });
}

function waitForImages(root) {
  const images = Array.from(root.querySelectorAll("img"));
  return Promise.all(images.map((image) => waitForOneImage(image)));
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("No se pudo leer la imagen"));
    reader.readAsDataURL(blob);
  });
}

function absoluteImageUrl(value) {
  try {
    return new URL(String(value || ""), location.href).href;
  } catch (_) {
    return String(value || "");
  }
}

async function cachedImageResponse(source) {
  const absolute = absoluteImageUrl(source);
  if (!absolute) return null;
  if ("caches" in window) {
    let response = await caches.match(absolute, { ignoreSearch: true });
    if (!response) {
      const path = new URL(absolute).pathname;
      response = await caches.match(path, { ignoreSearch: true });
    }
    if (response && (response.ok || response.type === "opaque")) return response;
  }
  const response = await fetch(absolute, { cache: "force-cache" });
  return response && (response.ok || response.type === "opaque") ? response : null;
}

function dataUrlFromVisibleImage(source) {
  const absolute = absoluteImageUrl(source);
  const live = Array.from(document.images).find(
    (image) =>
      image.complete &&
      image.naturalWidth > 0 &&
      absoluteImageUrl(image.currentSrc || image.src) === absolute,
  );
  if (!live) return "";
  try {
    const canvas = document.createElement("canvas");
    canvas.width = live.naturalWidth;
    canvas.height = live.naturalHeight;
    canvas.getContext("2d")?.drawImage(live, 0, 0);
    return canvas.toDataURL("image/png");
  } catch (_) {
    return "";
  }
}

async function inlineImages(root) {
  const images = Array.from(root.querySelectorAll("img"));
  await Promise.all(
    images.map(async (image) => {
      const source = image.currentSrc || image.src || image.getAttribute("src") || "";
      if (!source || source.startsWith("data:") || source.startsWith("blob:")) {
        await waitForOneImage(image);
        return;
      }
      let dataUrl = "";
      try {
        const response = await cachedImageResponse(source);
        if (response) dataUrl = await blobToDataUrl(await response.blob());
      } catch (_) {}
      if (!dataUrl) dataUrl = dataUrlFromVisibleImage(source);
      if (!dataUrl) return;
      image.removeAttribute("srcset");
      image.loading = "eager";
      image.src = dataUrl;
      await waitForOneImage(image);
    }),
  );
}

function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("No se pudo crear la imagen del comprobante"));
      },
      "image/png",
      0.94,
    );
  });
}

function drawNormalYapeLogo(canvas, surface) {
  const character = surface.querySelector(".personaje-banner");
  if (
    !character ||
    character.classList.contains("movimiento-voucher-logo") ||
    !captureLogoImage.complete ||
    captureLogoImage.naturalWidth < 1
  ) {
    return;
  }

  const context = canvas.getContext("2d");
  const surfaceWidth = surface.getBoundingClientRect().width;
  if (!context || surfaceWidth < 1) return;

  const scale = canvas.width / surfaceWidth;
  const logoWidth = surfaceWidth * 0.11;
  const logoHeight = logoWidth * (captureLogoImage.naturalHeight / captureLogoImage.naturalWidth);
  context.drawImage(
    captureLogoImage,
    surfaceWidth * 0.10 * scale,
    surfaceWidth * 0.12 * scale,
    logoWidth * scale,
    logoHeight * scale,
  );
}

function buildCaptureSurface(receipt) {
  const viewportWidth = Math.max(
    320,
    Math.round(document.documentElement.clientWidth || window.innerWidth),
  );
  const surface = document.createElement("div");
  surface.dataset.voucherShareCapture = "v282";
  surface.style.cssText = [
    "position:fixed",
    "left:-200vw",
    "top:0",
    `width:${viewportWidth}px`,
    "background:#660185",
    "padding:0 0 35vw 0",
    "display:flex",
    "flex-direction:column",
    "align-items:center",
    "z-index:-1",
  ].join(";");

  const character = document.querySelector(
    "#recibo-padre .personaje-banner",
  );
  if (character) {
    const characterClone = character.cloneNode(true);
    characterClone.style.cssText +=
      ";width:100%;height:auto;margin:0;min-height:0;background:transparent;";
    characterClone.querySelector(".img-shield")?.remove();
    const characterImage = characterClone.querySelector(".personaje-img");
    if (characterImage) {
      characterImage.style.opacity = "1";
      characterImage.style.transition = "none";
    }
    const logoOverlay = characterClone.querySelector(".yape-logo-overlay");
    const logoImage = logoOverlay?.querySelector("img");
    if (logoOverlay) logoOverlay.style.left = "10vw";
    if (logoImage) logoImage.style.width = "11vw";

    surface.appendChild(characterClone);
  } else {
    surface.style.paddingTop = "6vw";
    const logoBox = document.createElement("div");
    logoBox.style.cssText = "width:90%;padding-bottom:8vw;";
    const logo = document.createElement("img");
    logo.src = "/assets/LogoYape.svg";
    logo.alt = "";
    logo.style.cssText = "width:11vw;height:auto;display:block;";
    logoBox.appendChild(logo);
    surface.appendChild(logoBox);
  }

  const receiptClone = receipt.cloneNode(true);
  receiptClone.removeAttribute("id");
  receiptClone.querySelectorAll(".yapeaste").forEach((node) => {
    node.style.color = "#884a92";
  });
  receiptClone.querySelectorAll(".compartir").forEach((node) => node.remove());
  receiptClone.querySelectorAll(".codP1 img").forEach((node) => node.remove());
  surface.appendChild(receiptClone);
  document.body.appendChild(surface);
  return surface;
}

async function prepareReceipt(force = false) {
  const receipt = currentReceipt();
  if (!receipt || trialIsActive()) return null;

  const signature = receiptSignature(receipt);
  if (!force && prepared && preparedSignature === signature) return prepared;
  if (!force && preparing && preparedSignature === signature) return preparing;

  const generation = ++receiptGeneration;
  preparedSignature = signature;
  prepared = null;

  preparing = (async () => {
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready.catch(() => {}),
        new Promise((resolve) => window.setTimeout(resolve, 1200)),
      ]);
    }

    const surface = buildCaptureSurface(receipt);
    try {
      await inlineImages(surface);
      await waitForImages(surface);
      const banknote = surface.querySelector(".personaje-banner .personaje-img");
      if (banknote && (!banknote.complete || banknote.naturalWidth < 1)) {
        throw new Error("El billete todavía no está listo para compartir");
      }
      const canvas = await html2canvas(surface, {
        useCORS: true,
        allowTaint: false,
        scale: Math.min(2, Math.max(1.5, window.devicePixelRatio || 1)),
        backgroundColor: null,
        logging: false,
        imageTimeout: 5000,
        removeContainer: true,
      });
      drawNormalYapeLogo(canvas, surface);
      const blob = await canvasToBlob(canvas);
      if (generation !== receiptGeneration) return null;

      const fileName = document.querySelector("app-recarga-voucher")
        ? "recibo-recarga.png"
        : "recibo-yape.png";
      prepared = {
        blob,
        file: new File([blob], fileName, {
          type: "image/png",
          lastModified: Date.now(),
        }),
        fileName,
      };
      return prepared;
    } finally {
      surface.remove();
      if (generation === receiptGeneration) preparing = null;
    }
  })().catch(() => {
    if (generation === receiptGeneration) {
      prepared = null;
      preparing = null;
    }
    return null;
  });

  return preparing;
}

function schedulePreparation(delay = 140) {
  if (prepareTimer) return;
  prepareTimer = window.setTimeout(() => {
    prepareTimer = 0;
    if (currentReceipt()) void prepareReceipt();
  }, delay);
}

function downloadReceipt(result) {
  const url = URL.createObjectURL(result.blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = result.fileName;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function setSharingState(button, sharing) {
  if (!button) return;
  button.dataset.voucherSharing = sharing ? "true" : "false";
  button.style.pointerEvents = sharing ? "none" : "";
  button.style.opacity = sharing ? "0.72" : "";
}

async function directShare(button) {
  setSharingState(button, true);
  try {
    const result =
      prepared && preparedSignature === receiptSignature(currentReceipt())
        ? prepared
        : await prepareReceipt();
    if (!result) throw new Error("No se pudo preparar el comprobante");

    const shareData = {
      files: [result.file],
      title: "¡Yapeaste!",
    };

    if (window.VoucherShareV255?.share) {
      await window.VoucherShareV255.share(shareData);
      return;
    }

    if (typeof navigator.share === "function") {
      await navigator.share(shareData);
      return;
    }

    downloadReceipt(result);
  } catch (error) {
    const cancelled =
      String(error?.name || "").toLowerCase() === "aborterror" ||
      /cancel/i.test(String(error?.message || ""));
    if (!cancelled && prepared) downloadReceipt(prepared);
  } finally {
    setSharingState(button, false);
  }
}

document.addEventListener(
  "pointerdown",
  (event) => {
    const button = event.target.closest?.(SHARE_SELECTOR);
    if (button && !trialIsActive()) void prepareReceipt();
  },
  true,
);

document.addEventListener(
  "click",
  (event) => {
    const button = event.target.closest?.(SHARE_SELECTOR);
    if (!button || trialIsActive()) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    void directShare(button);
  },
  true,
);

new MutationObserver(() => schedulePreparation()).observe(document.body, {
  childList: true,
  subtree: true,
  characterData: true,
});

window.addEventListener("pageshow", () => schedulePreparation(40));
window.addEventListener("resize", () => {
  prepared = null;
  receiptGeneration += 1;
  window.clearTimeout(prepareTimer);
  prepareTimer = 0;
  schedulePreparation(180);
});

schedulePreparation(40);

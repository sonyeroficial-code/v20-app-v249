import { a as loadHtml2Canvas } from "../chunk-BHCWSZBL.js";

const html2canvas = loadHtml2Canvas();
window.__voucherShareDirectV256Installed = true;
const SHARE_SELECTOR =
  "#recibo-padre .compartir, app-yapeo .compartir, app-yapeo-editado .compartir";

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
    .map((image) => image.currentSrc || image.src || "")
    .join("|");
  const character = document.querySelector(
    "#recibo-padre .personaje-banner .personaje-img",
  );
  return [
    receipt.textContent || "",
    images,
    character?.currentSrc || character?.src || "",
    document.documentElement.clientWidth,
  ].join("::");
}

function waitForImages(root) {
  const images = Array.from(root.querySelectorAll("img"));
  return Promise.all(
    images.map((image) => {
      if (image.complete && image.naturalWidth > 0) return Promise.resolve();
      return Promise.race([
        typeof image.decode === "function"
          ? image.decode().catch(() => {})
          : new Promise((resolve) => {
              image.addEventListener("load", resolve, { once: true });
              image.addEventListener("error", resolve, { once: true });
            }),
        new Promise((resolve) => window.setTimeout(resolve, 2500)),
      ]);
    }),
  );
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () =>
      reject(reader.error || new Error("No se pudo cargar una imagen"));
    reader.readAsDataURL(blob);
  });
}

async function inlineCaptureImages(root) {
  const images = Array.from(root.querySelectorAll("img"));
  await Promise.all(
    images.map(async (image) => {
      const source = image.currentSrc || image.src || "";
      if (!source || source.startsWith("data:") || source.startsWith("blob:")) {
        return;
      }

      try {
        await Promise.race([
          (async () => {
            const response = await fetch(source, { cache: "force-cache" });
            if (!response.ok) return;
            const dataUrl = await blobToDataUrl(await response.blob());
            image.removeAttribute("srcset");
            image.src = dataUrl;
            await image.decode?.().catch(() => {});
          })(),
          new Promise((resolve) => window.setTimeout(resolve, 3500)),
        ]);
      } catch (_) {}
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

function buildCaptureSurface(receipt) {
  const viewportWidth = Math.max(
    320,
    Math.round(document.documentElement.clientWidth || window.innerWidth),
  );
  const surface = document.createElement("div");
  surface.dataset.voucherShareCapture = "v256";
  surface.style.cssText = [
    "position:fixed",
    "left:-200vw",
    "top:0",
    `width:${viewportWidth}px`,
    "background:linear-gradient(#4a1972 0%,#4a1972 30%,#752285 100%)",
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

    let logoOverlay = characterClone.querySelector(".yape-logo-overlay");
    if (!logoOverlay) {
      logoOverlay = document.createElement("div");
      logoOverlay.className = "yape-logo-overlay";
      logoOverlay.appendChild(document.createElement("img"));
      characterClone.appendChild(logoOverlay);
    }
    const movementLogo = characterClone.classList.contains(
      "movimiento-voucher-logo",
    );
    logoOverlay.style.cssText = `position:absolute;top:12vw;left:${movementLogo ? "9.5vw" : "8vw"};z-index:3;display:block;`;
    const logoImage = logoOverlay.querySelector("img");
    logoImage.src = "/assets/LogoYape.svg";
    logoImage.alt = "Yape";
    logoImage.style.cssText = `display:block;width:${movementLogo ? "12vw" : "15vw"};height:auto;opacity:1;visibility:visible;`;

    surface.appendChild(characterClone);
  } else {
    surface.style.paddingTop = "6vw";
    const logoBox = document.createElement("div");
    logoBox.style.cssText = "width:90%;padding-bottom:8vw;";
    const logo = document.createElement("img");
    logo.src = "/assets/LogoYape.svg";
    logo.alt = "";
    logo.style.cssText = "width:15vw;height:auto;display:block;";
    logoBox.appendChild(logo);
    surface.appendChild(logoBox);
  }

  const receiptClone = receipt.cloneNode(true);
  receiptClone.removeAttribute("id");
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
      await inlineCaptureImages(surface);
      await waitForImages(surface);
      const canvas = await html2canvas(surface, {
        useCORS: true,
        allowTaint: false,
        scale: Math.min(2, Math.max(1.5, window.devicePixelRatio || 1)),
        backgroundColor: null,
        logging: false,
        imageTimeout: 5000,
        removeContainer: true,
      });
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

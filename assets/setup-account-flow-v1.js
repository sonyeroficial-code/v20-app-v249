(function () {
  "use strict";

  if (window.__setupAccountFlowV1) return;
  window.__setupAccountFlowV1 = true;

  function ensureCriticalStyles() {
    if (document.getElementById("setup-account-critical-v130")) return;
    var style = document.createElement("style");
    style.id = "setup-account-critical-v130";
    style.textContent =
      ".setup-overlay .setup-form-intro{display:block!important;margin:0 0 3.1cqw!important}" +
      ".setup-overlay .setup-form-intro h3{margin:0 0 2.6cqw!important;font-size:5.3cqw!important;line-height:1.05!important}" +
      ".setup-overlay .setup-progress{position:relative!important;display:grid!important;grid-template-columns:repeat(3,1fr)!important;align-items:start!important}" +
      ".setup-overlay .setup-progress-step{display:flex!important;flex-direction:column!important;align-items:center!important;gap:.8cqw!important;font-size:2.3cqw!important}" +
      ".setup-overlay .setup-progress-step b{width:7.2cqw!important;height:7.2cqw!important;display:grid!important;place-items:center!important;border-radius:50%!important}" +
      ".setup-overlay .setup-field{position:relative!important}" +
      ".setup-overlay .setup-field>input{padding-left:10.8cqw!important}" +
      ".setup-overlay .setup-input-prefix{padding-left:10.8cqw!important}" +
      ".setup-overlay .setup-field-icon{position:absolute!important;z-index:2!important;left:3.3cqw!important;bottom:4.4cqw!important;width:4.9cqw!important;height:4.9cqw!important;display:grid!important;place-items:center!important;overflow:hidden!important;pointer-events:none!important;color:#742284!important}" +
      ".setup-overlay .setup-field-icon svg{display:block!important;width:4.6cqw!important;height:4.6cqw!important;max-width:4.6cqw!important;max-height:4.6cqw!important;fill:none!important;stroke:currentColor!important;stroke-width:1.9!important;stroke-linecap:round!important;stroke-linejoin:round!important}";
    (document.head || document.documentElement).appendChild(style);
  }

  ensureCriticalStyles();

  var ICONS = [
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4.5 21a7.5 7.5 0 0 1 15 0"></path></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h3l2 5-2 1.6a14 14 0 0 0 5.4 5.4L15 14l5 2v3a2 2 0 0 1-2 2C9.7 20.4 3.6 14.3 3 6a2 2 0 0 1 2-2Z"></path></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="9" cy="7" rx="5" ry="2.5"></ellipse><path d="M4 7v4c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5V7M4 11v4c0 1.4 2.2 2.5 5 2.5 1.3 0 2.4-.2 3.3-.6"></path><ellipse cx="16.5" cy="14.5" rx="4.5" ry="2.5"></ellipse><path d="M12 14.5v4c0 1.4 2 2.5 4.5 2.5s4.5-1.1 4.5-2.5v-4"></path></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"></rect><path d="m4 7 8 6 8-6"></path></svg>'
  ];

  function createProgressHeader() {
    var intro = document.createElement("div");
    intro.className = "setup-form-intro";
    intro.innerHTML =
      '<h3>Completa tus datos para empezar</h3>' +
      '<div class="setup-progress" aria-label="Progreso de configuración">' +
        '<div class="setup-progress-step active"><b>1</b><span>Datos</span></div>' +
        '<div class="setup-progress-step"><b>2</b><span>Verificación</span></div>' +
        '<div class="setup-progress-step"><b>3</b><span>Listo</span></div>' +
      '</div>';
    return intro;
  }

  function enhanceFirstSetup() {
    var sheet = document.querySelector(".setup-overlay .setup-sheet");
    if (!sheet || sheet.dataset.setupFlowEnhanced === "1") return;

    var form = sheet.querySelector(".setup-form");
    var fields = form && form.querySelector(".setup-fields");
    if (!form || !fields) return;

    sheet.dataset.setupFlowEnhanced = "1";

    var themeButton = sheet.querySelector(".setup-theme-button");
    if (themeButton) themeButton.remove();

    var title = sheet.querySelector(".setup-copy h2");
    if (title) title.innerHTML = "Crea tu<br>espacio";

    var mascot = sheet.querySelector(".setup-mascot-stage img");
    if (mascot) {
      mascot.src = "/assets/setup-meliodas-v256.svg";
      mascot.classList.add("setup-meliodas-art-v256");
    }

    if (!form.querySelector(".setup-form-intro")) {
      form.insertBefore(createProgressHeader(), fields);
    }

    sheet.querySelectorAll(".setup-field").forEach(function (field, index) {
      if (field.querySelector(".setup-field-icon")) return;
      var icon = document.createElement("span");
      icon.className = "setup-field-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.style.cssText = "position:absolute;z-index:2;left:3.3cqw;bottom:4.4cqw;width:4.9cqw;height:4.9cqw;display:grid;place-items:center;overflow:hidden;pointer-events:none;color:#742284";
      icon.innerHTML = ICONS[index] || ICONS[0];
      var svg = icon.querySelector("svg");
      if (svg) {
        svg.setAttribute("width", "18");
        svg.setAttribute("height", "18");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.style.cssText = "display:block;width:4.6cqw;height:4.6cqw;max-width:4.6cqw;max-height:4.6cqw;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round";
      }
      field.appendChild(icon);
    });

    var buttonText = sheet.querySelector(".setup-submit > span");
    if (buttonText && buttonText.textContent.trim() === "Crear mi espacio") {
      buttonText.textContent = "Continuar";
    }

    var privacy = sheet.querySelector(".setup-privacy");
    if (privacy) {
      Array.from(privacy.childNodes).forEach(function (node) {
        if (node.nodeType !== 3) return;
        if (node.textContent.trim() !== "Tus datos están protegidos") {
          node.textContent = " Tus datos están protegidos";
        }
      });
    }
  }

  function setupValuesAreValid(form) {
    var inputs = form.querySelectorAll("input");
    if (inputs.length < 4) return false;

    var name = String(inputs[0].value || "").trim();
    var phone = String(inputs[1].value || "").replace(/\D/g, "").slice(0, 9);
    var amount = String(inputs[2].value || "").trim();
    var email = String(inputs[3].value || "").trim();

    return name.length >= 2 &&
      /^\d{9}$/.test(phone) &&
      amount !== "" &&
      !Number.isNaN(Number(amount)) &&
      Number(amount) >= 0 &&
      (!email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
  }

  function setProgressStep(clone, current, label) {
    var steps = clone.querySelectorAll(".setup-progress-step");
    steps.forEach(function (step, index) {
      step.classList.toggle("done", index < current);
      step.classList.toggle("loading", index === current);
      step.classList.toggle("active", index <= current);
    });

    var currentLabel = steps[current] && steps[current].querySelector("span");
    if (currentLabel) currentLabel.textContent = label;
  }

  function dismissSuccessModal() {
    document.querySelectorAll(".modal-card").forEach(function (card) {
      var content = String(card.textContent || "");
      if (!content.includes("Tu cuenta quedó configurada y lista para usar")) return;

      var acceptButton = card.querySelector(".modal-primary, button");
      if (acceptButton) acceptButton.click();

      var overlay = card.closest(".overlay");
      if (overlay && overlay.isConnected) overlay.remove();
    });
  }

  function removeDetachedSetupProgress() {
    document.querySelectorAll(".setup-progress-clone").forEach(function (clone) {
      clone.remove();
    });
    document.documentElement.classList.remove("setup-saving-flow");
  }

  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (!form.matches(".setup-overlay .setup-form")) return;
    if (form.closest(".setup-progress-clone")) return;
    if (!setupValuesAreValid(form)) return;
    /* La ruta /cargando ya muestra el progreso real. No se debe clonar la
       configuración porque esa copia permanece sobre el Home unos segundos. */
    removeDetachedSetupProgress();
  }, true);

  var observer = new MutationObserver(function () {
    enhanceFirstSetup();
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  removeDetachedSetupProgress();
  enhanceFirstSetup();
})();

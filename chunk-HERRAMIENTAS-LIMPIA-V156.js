import { e as Router } from "./chunk-CPY2PVHH.js";
import { a as MovementService } from "./chunk-6WAYBS5T.js";
import {
  Ea as inject,
  Ia as NgZone,
  Wa as elementStart,
  Xa as elementEnd,
  ca as defineComponent,
  cb as listener,
  kb as text,
  tb as StandaloneFeature,
} from "./chunk-OKMIFRQF.js";

const ATTRS = {
  page: [1, "clean-tools-page"],
  header: [1, "clean-tools-header"],
  back: ["type", "button", "aria-label", "Volver al inicio", 1, "clean-tools-back", 3, "click"],
  title: [1, "clean-tools-title"],
  content: [1, "clean-tools-content"],
  section: [1, "clean-tools-section"],
  row: ["type", "button", 1, "clean-tool-row", 3, "click"],
  iconData: [1, "clean-tool-icon", "icon-data"],
  iconVoucher: [1, "clean-tool-icon", "icon-voucher"],
  iconPhone: [1, "clean-tool-icon", "icon-phone"],
  iconQr: [1, "clean-tool-icon", "icon-qr"],
  label: [1, "clean-tool-label"],
  arrow: ["aria-hidden", "true", 1, "clean-tool-arrow"],
  version: [1, "clean-tools-version"],
  iconSupport: [1, "clean-tool-icon", "icon-support"],
  iconUpdate: [1, "clean-tool-icon", "icon-update"],
};

const CONSTS = [
  ATTRS.page,
  ATTRS.header,
  ATTRS.back,
  ATTRS.title,
  ATTRS.content,
  ATTRS.section,
  ATTRS.row,
  ATTRS.iconData,
  ATTRS.iconVoucher,
  ATTRS.iconPhone,
  ATTRS.iconQr,
  ATTRS.label,
  ATTRS.arrow,
  ATTRS.version,
  ATTRS.iconSupport,
  ATTRS.iconUpdate,
];

function addRow(index, context, label, route, iconAttrs, action) {
  elementStart(index, "button", 6);
  listener("click", function () {
    return action === "support"
      ? context.openSupport()
      : action === "update"
        ? context.checkUpdates()
        : action
          ? context.openMovement()
          : context.go(route);
  });
  elementStart(index + 1, "span", iconAttrs);
  elementEnd();
  elementStart(index + 2, "strong", 11);
  text(index + 3, label);
  elementEnd();
  elementStart(index + 4, "span", 12);
  text(index + 5, "›");
  elementEnd();
  elementEnd();
}

function template(renderFlags, context) {
  if (renderFlags & 1) {
    elementStart(0, "div", 0);
    elementStart(1, "header", 1);
    elementStart(2, "button", 2);
    listener("click", function () { return context.back(); });
    elementStart(3, "span");
    text(4, "‹");
    elementEnd();
    elementEnd();
    elementStart(5, "h1", 3);
    text(6, "Herramientas");
    elementEnd();
    elementEnd();

    elementStart(7, "main", 4);
    elementStart(8, "h2", 5);
    text(9, "Accesos");
    elementEnd();
    addRow(10, context, "Datos de mi cuenta", "/cuenta", 7, false);
    addRow(16, context, "Cambiar contraseña", "/change-password", 7, false);

    elementStart(22, "h2", 5);
    text(23, "Herramientas");
    elementEnd();
    addRow(24, context, "Servicios", "/servicios", 8, false);
    addRow(30, context, "Agregar movimiento", "", 8, true);
    addRow(36, context, "DOX", "/dox", 7, false);
    addRow(42, context, "Consultar número", "/resultados-yape", 9, false);
    addRow(48, context, "Agregar contacto", "/contactos", 9, false);
    addRow(54, context, "Agregar QR", "/qrcontacto", 10, false);
    addRow(60, context, "Editar voucher", "/editable", 8, false);
    addRow(66, context, "Programaciones", "/notificaciones", 9, false);
    addRow(72, context, "Soporte · @bebote19", "", 14, "support");
    addRow(78, context, "Buscar actualizaciones", "", 15, "update");

    elementStart(84, "footer", 13);
    text(85, "Versión V10");
    elementEnd();
    elementEnd();
    elementEnd();
  }
}

class CleanToolsComponent {
  constructor(router, movementService, zone) {
    this.router = router;
    this.movementService = movementService;
    this.zone = zone;
    this.movementOverlay = null;
  }

  go(route) {
    return this.router.navigate([route]);
  }

  back() {
    return this.router.navigate(["/home"]);
  }

  openSupport() {
    window.location.href = "https://t.me/bebote19";
  }

  checkUpdates() {
    if (window.AppWebUpdater && typeof window.AppWebUpdater.check === "function") {
      return window.AppWebUpdater.check();
    }
    window.addEventListener("app-web-updater-ready", () => {
      if (window.AppWebUpdater && typeof window.AppWebUpdater.check === "function") {
        window.AppWebUpdater.check();
      }
    }, { once: true });
  }

  openMovement() {
    if (this.movementOverlay && this.movementOverlay.isConnected) return;

    const overlay = document.createElement("div");
    overlay.className = "auto-overlay clean-movement-overlay";
    overlay.innerHTML = `
      <section class="auto-sheet" role="dialog" aria-modal="true" aria-labelledby="cleanMovementTitle">
        <header class="auto-sheet-header">
          <div><span>NUEVO MOVIMIENTO</span><h2 id="cleanMovementTitle">Agregar movimiento</h2></div>
          <button class="auto-close" type="button" aria-label="Volver a Herramientas">×</button>
        </header>
        <form class="auto-form" novalidate>
          <label class="auto-field"><span>Nombre que aparecerá</span><input name="name" autocomplete="off" maxlength="60" placeholder="Ej. Carlos Ramos"><small>Se mostrará tal como lo escribas.</small></label>
          <label class="auto-field"><span>Monto</span><div class="auto-money-input"><b>S/</b><input name="amount" type="number" inputmode="decimal" min="0.01" max="999999.99" step="0.01" placeholder="0.00"></div></label>
          <label class="auto-field"><span>Destino</span><input name="destination" autocomplete="off" maxlength="40" value="Yape"><small>Aparecerá en los datos del recibo.</small></label>
          <div class="auto-phone-card">
            <label class="auto-phone-toggle"><span><strong>Mostrar número</strong><small>Inclúyelo en el recibo del movimiento.</small></span><input name="showPhone" type="checkbox" checked><i aria-hidden="true"></i></label>
            <label class="auto-field auto-phone-input"><span>Número de celular</span><input name="phone" inputmode="numeric" maxlength="9" placeholder="999 999 999"><small>En el recibo solo se mostrarán los últimos tres dígitos.</small></label>
          </div>
          <fieldset class="auto-kind"><legend>Tipo de movimiento</legend><div>
            <button type="button" data-kind="out" class="selected"><i>−</i><span><strong>Salida</strong><small>Importe rojo</small></span></button>
            <button type="button" data-kind="in"><i>+</i><span><strong>Entrada</strong><small>Importe normal</small></span></button>
          </div></fieldset>
          <div class="auto-preview"><span class="auto-preview-label">Vista previa</span><div class="auto-preview-row"><div><strong data-preview-name>Carlos Mar*</strong><small data-preview-date></small><small data-preview-details>Yape</small></div><b class="outgoing" data-preview-amount>- S/ 0.00</b></div></div>
          <p class="auto-error" hidden></p>
          <div class="auto-actions"><button type="button" class="auto-cancel">Cancelar</button><button type="submit" class="auto-save">Agregar movimiento</button></div>
        </form>
      </section>`;

    this.movementOverlay = overlay;
    document.body.appendChild(overlay);
    const form = overlay.querySelector("form");
    const nameInput = form.elements.name;
    const amountInput = form.elements.amount;
    const destinationInput = form.elements.destination;
    const phoneInput = form.elements.phone;
    const showPhoneInput = form.elements.showPhone;
    const error = overlay.querySelector(".auto-error");
    let kind = "out";

    const preview = () => {
      const amount = Number(amountInput.value || 0);
      const phone = String(phoneInput.value || "").replace(/\D/g, "").slice(0, 9);
      phoneInput.value = phone;
      overlay.querySelector("[data-preview-name]").textContent = nameInput.value.trim() || "Carlos Mar*";
      overlay.querySelector("[data-preview-date]").textContent = this.formatDate(new Date());
      overlay.querySelector("[data-preview-details]").textContent = `${destinationInput.value.trim() || "Destino"}${showPhoneInput.checked && phone.length >= 3 ? ` · *** *** ${phone.slice(-3)}` : ""}`;
      const amountPreview = overlay.querySelector("[data-preview-amount]");
      amountPreview.textContent = `${kind === "out" ? "- " : ""}S/ ${Number.isFinite(amount) ? amount.toFixed(2) : "0.00"}`;
      amountPreview.classList.toggle("outgoing", kind === "out");
      overlay.querySelector(".auto-phone-input").hidden = !showPhoneInput.checked;
    };

    const close = () => {
      if (overlay.isConnected) overlay.remove();
      if (this.movementOverlay === overlay) this.movementOverlay = null;
    };

    overlay.querySelector(".auto-close").addEventListener("click", close);
    overlay.querySelector(".auto-cancel").addEventListener("click", close);
    overlay.addEventListener("click", (event) => {
      const kindButton = event.target.closest("[data-kind]");
      if (!kindButton) return;
      kind = kindButton.dataset.kind === "in" ? "in" : "out";
      overlay.querySelectorAll("[data-kind]").forEach((button) => button.classList.toggle("selected", button === kindButton));
      preview();
    });
    [nameInput, amountInput, destinationInput, phoneInput, showPhoneInput].forEach((control) => control.addEventListener("input", preview));

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const name = nameInput.value.trim();
      const destination = destinationInput.value.trim();
      const phone = String(phoneInput.value || "").replace(/\D/g, "").slice(0, 9);
      const amount = Number(amountInput.value);
      if (!name || !destination || !Number.isFinite(amount) || amount < 0.01 || amount > 999999.99 || (showPhoneInput.checked && phone.length !== 9)) {
        error.textContent = "Completa correctamente el nombre, monto, destino y número.";
        error.hidden = false;
        return;
      }

      error.hidden = true;
      const saveButton = overlay.querySelector(".auto-save");
      saveButton.disabled = true;
      saveButton.textContent = "Guardando…";
      const id = this.randomDigits(8);
      const movement = {
        id,
        nombre: name,
        fechaduplicada: this.formatDate(new Date()),
        montoFormateado: `${kind === "out" ? "- " : ""}S/ ${amount.toFixed(2)}`,
        destino: destination,
        telefono: showPhoneInput.checked ? phone : "",
        numeroFormateado: showPhoneInput.checked ? phone : "",
        mensaje: kind === "out" ? "AutoSalida" : "Auto",
        numeroaleatoriomostrar: id,
        codigoSeguridad: id.slice(-3),
        titular: String(localStorage.getItem("titular") || "Mi cuenta").trim() || "Mi cuenta",
        servicio: "auto",
        codigoCliente: "auto",
        deNuevo: false,
        deNumero: showPhoneInput.checked,
        deQr: false,
      };

      try {
        let saved = [];
        try { saved = JSON.parse(localStorage.getItem("tsfn") || "[]"); } catch (_) {}
        if (!Array.isArray(saved)) saved = [];
        localStorage.setItem("tsfn", JSON.stringify([...saved, movement]));
        await this.movementService.guardarMovimiento(movement);
        window.dispatchEvent(new CustomEvent("sonyer:movimientos-updated", { detail: movement }));
        close();
        await this.zone.run(() => this.router.navigate(["/home"]));
      } catch (_) {
        error.textContent = "No se pudo guardar el movimiento.";
        error.hidden = false;
        saveButton.disabled = false;
        saveButton.textContent = "Agregar movimiento";
      }
    });

    preview();
    setTimeout(() => nameInput.focus({ preventScroll: true }), 80);
  }

  randomDigits(length) {
    const values = new Uint8Array(length);
    crypto.getRandomValues(values);
    return Array.from(values, (value) => String(value % 10)).join("");
  }

  formatDate(value) {
    const months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    const day = String(value.getDate()).padStart(2, "0");
    const hours = value.getHours();
    const hour = String(hours % 12 || 12).padStart(2, "0");
    const minute = String(value.getMinutes()).padStart(2, "0");
    return `${day} ${months[value.getMonth()]}. ${value.getFullYear()} - ${hour}:${minute} ${hours < 12 ? "a. m." : "p. m."}`;
  }

  ngOnDestroy() {
    if (this.movementOverlay && this.movementOverlay.isConnected) this.movementOverlay.remove();
    this.movementOverlay = null;
  }

  static {
    this.ɵfac = function (target) {
      return new (target || CleanToolsComponent)(inject(Router), inject(MovementService), inject(NgZone));
    };
  }

  static {
    this.ɵcmp = defineComponent({
      type: CleanToolsComponent,
      selectors: [["app-multiple"]],
      standalone: true,
      features: [StandaloneFeature],
      decls: 86,
      vars: 0,
      consts: CONSTS,
      template,
    });
  }
}

export { CleanToolsComponent as MultipleComponent };

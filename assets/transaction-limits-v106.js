(function () {
  "use strict";

  if (window.__sonyerTransactionLimitsV106) return;
  window.__sonyerTransactionLimitsV106 = true;

  var LABEL = "limites transaccionales";
  var RECEIVE_LIMIT = 27500;
  var overlay = null;
  var refreshTimer = null;

  function normalize(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function readMovements() {
    try {
      var value = JSON.parse(localStorage.getItem("tsfn") || "[]");
      return Array.isArray(value) ? value : [];
    } catch (_) {
      return [];
    }
  }

  function parseAmount(value) {
    var raw = String(value == null ? "" : value)
      .replace(/[^0-9,.-]/g, "")
      .replace(/^-/, "");
    if (raw.indexOf(",") !== -1 && raw.indexOf(".") !== -1) {
      raw = raw.replace(/,/g, "");
    } else if (raw.indexOf(",") !== -1) {
      raw = raw.replace(",", ".");
    }
    var amount = Number.parseFloat(raw);
    return Number.isFinite(amount) ? Math.abs(amount) : 0;
  }

  function parseMovementDate(value) {
    if (!value) return null;
    if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
    if (typeof value === "number") {
      var numericDate = new Date(value);
      return Number.isNaN(numericDate.getTime()) ? null : numericDate;
    }

    var source = normalize(value);
    var months = {
      ene: 0,
      feb: 1,
      mar: 2,
      abr: 3,
      may: 4,
      jun: 5,
      jul: 6,
      ago: 7,
      sep: 8,
      set: 8,
      oct: 9,
      nov: 10,
      dic: 11,
    };
    var match = source.match(/(\d{1,2})\s+(ene|feb|mar|abr|may|jun|jul|ago|sep|set|oct|nov|dic)\.?\s+(\d{4})(?:\s*-\s*(\d{1,2}):(\d{2})\s*([ap])?\.?\s*m?\.?)?/i);
    if (match) {
      var hour = Number(match[4] || 0);
      var minute = Number(match[5] || 0);
      var meridiem = match[6] || "";
      if (meridiem === "p" && hour < 12) hour += 12;
      if (meridiem === "a" && hour === 12) hour = 0;
      return new Date(Number(match[3]), months[match[2]], Number(match[1]), hour, minute, 0, 0);
    }

    var nativeDate = new Date(value);
    return Number.isNaN(nativeDate.getTime()) ? null : nativeDate;
  }

  function cycleFor(now) {
    var startMonth = now.getMonth();
    var startYear = now.getFullYear();
    if (now.getDate() < 12) {
      startMonth -= 1;
      if (startMonth < 0) {
        startMonth = 11;
        startYear -= 1;
      }
    }
    var start = new Date(startYear, startMonth, 12, 0, 0, 0, 0);
    var end = new Date(startYear, startMonth + 1, 12, 0, 0, 0, 0);
    return { start: start, end: end };
  }

  function isIncoming(movement) {
    if (!movement || typeof movement !== "object") return false;
    var amount = String(movement.montoFormateado || movement.monto_formateado || "").trim();
    var type = normalize(movement.tipo || movement.type || movement.movimiento || movement.direction);
    return (
      movement.mensaje === "Auto" ||
      movement.message === "Auto" ||
      /^\s*\+/.test(amount) ||
      type === "entrada" ||
      type === "ingreso" ||
      type === "recibido" ||
      type === "received" ||
      movement.esEntrada === true
    );
  }

  function movementKey(movement) {
    return String(
      movement.numeroaleatoriomostrar ||
        movement.numero_aleatorio ||
        movement.numeroOperacion ||
        movement.numero_operacion ||
        movement.id ||
        [movement.nombre || "", movement.fechaduplicada || movement.fecha_duplicada || "", movement.montoFormateado || movement.monto_formateado || ""].join("|"),
    );
  }

  function calculateReceived(now) {
    var cycle = cycleFor(now);
    var seen = new Set();
    var total = 0;

    readMovements().forEach(function (movement) {
      if (!isIncoming(movement)) return;
      var date = parseMovementDate(
        movement.fechaduplicada ||
          movement.fecha_duplicada ||
          movement.fecha ||
          movement.created_at ||
          movement.createdAt,
      );
      if (!date || date < cycle.start || date >= cycle.end) return;
      var key = movementKey(movement);
      if (seen.has(key)) return;
      seen.add(key);
      total += parseAmount(movement.montoFormateado || movement.monto_formateado || movement.monto || movement.amount);
    });

    return { total: total, cycle: cycle };
  }

  function formatMoney(value) {
    return "S/" + Number(value || 0).toLocaleString("es-PE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function formatCycleDate(date) {
    var months = ["ene.", "feb.", "mar.", "abr.", "may.", "jun.", "jul.", "ago.", "sep.", "oct.", "nov.", "dic."];
    return date.getDate() + " " + months[date.getMonth()] + " " + date.getFullYear();
  }

  function readDailyLimit() {
    var saved = Number(localStorage.getItem("sonyer-daily-yape-limit-v106"));
    return Number.isFinite(saved) && saved > 0 ? saved : 500;
  }

  function refresh() {
    if (!overlay || overlay.hidden) return;
    var now = new Date();
    var result = calculateReceived(now);
    var percentage = Math.min(100, (result.total / RECEIVE_LIMIT) * 100);
    var received = overlay.querySelector("[data-limits-received]");
    var daily = overlay.querySelector("[data-limits-daily]");
    var updated = overlay.querySelector("[data-limits-updated]");
    var progress = overlay.querySelector("[data-limits-progress]");
    if (received) received.textContent = formatMoney(result.total);
    if (daily) daily.textContent = "S/" + readDailyLimit().toLocaleString("es-PE");
    if (updated) updated.textContent = "Actualizado al " + formatCycleDate(result.cycle.start);
    if (progress) progress.style.width = (result.total > 0 ? Math.max(1.5, percentage) : 0) + "%";
  }

  function buildOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement("section");
    overlay.id = "sonyer-limits-v106";
    overlay.hidden = true;
    overlay.setAttribute("aria-label", "Límites transaccionales");
    overlay.innerHTML =
      '<header class="sonyer-limits-header-v106">' +
      '<button type="button" class="sonyer-limits-back-v106" aria-label="Volver" data-limits-back><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>' +
      '<h1 class="sonyer-limits-title-v106">Límites transaccionales</h1>' +
      "</header>" +
      '<main class="sonyer-limits-content-v106">' +
      '<article class="sonyer-limit-card-v106"><div class="sonyer-limit-row-v106"><p class="sonyer-limit-label-v106">Límite de yapeo diario</p><button type="button" class="sonyer-limit-change-v106" data-limits-change><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg><span>Cambiar</span></button></div><p class="sonyer-limit-amount-v106" data-limits-daily>S/500</p></article>' +
      '<article class="sonyer-limit-card-v106"><p class="sonyer-limit-label-v106">Este mes te han yapeado</p><p class="sonyer-received-v106" data-limits-received>S/0.00</p><p class="sonyer-reception-copy-v106">Monto límite de recepción: <strong>S/ 27,500</strong></p><div class="sonyer-progress-v106"><div class="sonyer-progress-bar-v106" data-limits-progress></div></div><p class="sonyer-updated-v106" data-limits-updated></p></article>' +
      "</main>" +
      '<div class="sonyer-limit-modal-v106" data-limits-modal hidden><div class="sonyer-limit-dialog-v106" role="dialog" aria-modal="true" aria-labelledby="sonyer-limit-dialog-title-v106"><h2 id="sonyer-limit-dialog-title-v106">Cambiar límite diario</h2><p>Ingresa el monto máximo que deseas yapear por día.</p><input type="number" min="1" max="5000" step="1" inputmode="decimal" data-limits-input><div class="sonyer-limit-dialog-actions-v106"><button type="button" class="sonyer-limit-cancel-v106" data-limits-cancel>Cancelar</button><button type="button" class="sonyer-limit-save-v106" data-limits-save>Guardar</button></div></div></div>';
    document.body.appendChild(overlay);

    overlay.querySelector("[data-limits-back]").addEventListener("click", closeWithHistory);
    overlay.querySelector("[data-limits-change]").addEventListener("click", openLimitDialog);
    overlay.querySelector("[data-limits-cancel]").addEventListener("click", closeLimitDialog);
    overlay.querySelector("[data-limits-save]").addEventListener("click", saveDailyLimit);
    overlay.querySelector("[data-limits-modal]").addEventListener("click", function (event) {
      if (event.target === event.currentTarget) closeLimitDialog();
    });
    return overlay;
  }

  function openLimitDialog() {
    var modal = overlay.querySelector("[data-limits-modal]");
    var input = overlay.querySelector("[data-limits-input]");
    input.value = readDailyLimit();
    modal.hidden = false;
    setTimeout(function () {
      input.focus();
      input.select();
    }, 20);
  }

  function closeLimitDialog() {
    var modal = overlay && overlay.querySelector("[data-limits-modal]");
    if (modal) modal.hidden = true;
  }

  function saveDailyLimit() {
    var input = overlay.querySelector("[data-limits-input]");
    var value = Number(input.value);
    if (!Number.isFinite(value) || value < 1 || value > 5000) {
      input.focus();
      return;
    }
    localStorage.setItem("sonyer-daily-yape-limit-v106", String(Math.round(value)));
    closeLimitDialog();
    refresh();
  }

  function openLimits() {
    buildOverlay();
    overlay.hidden = false;
    document.documentElement.classList.add("sonyer-limits-open-v106");
    document.body.classList.add("sonyer-limits-open-v106");
    if (!history.state || history.state.sonyerLimitsV106 !== true) {
      history.pushState(Object.assign({}, history.state || {}, { sonyerLimitsV106: true }), "", location.href);
    }
    refresh();
    clearInterval(refreshTimer);
    refreshTimer = setInterval(refresh, 60000);
  }

  function closeDirect() {
    if (!overlay) return;
    closeLimitDialog();
    overlay.hidden = true;
    document.documentElement.classList.remove("sonyer-limits-open-v106");
    document.body.classList.remove("sonyer-limits-open-v106");
    clearInterval(refreshTimer);
    refreshTimer = null;
  }

  function closeWithHistory() {
    var currentState = Object.assign({}, history.state || {});
    closeDirect();
    if (currentState.sonyerLimitsV106 === true) {
      delete currentState.sonyerLimitsV106;
      history.replaceState(currentState, "", location.href);
    }
  }

  function findLimitsTarget(target) {
    var node = target instanceof Element ? target : null;
    if (node && typeof node.closest === "function" && node.closest("#sonyer-limits-v106")) return null;
    for (var i = 0; node && i < 7; i += 1, node = node.parentElement) {
      if (normalize(node.textContent) === LABEL) return node;
    }
    return null;
  }

  document.addEventListener(
    "click",
    function (event) {
      if (!findLimitsTarget(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
      openLimits();
    },
    true,
  );

  window.addEventListener("popstate", function (event) {
    if (!overlay || overlay.hidden) return;
    event.stopImmediatePropagation();
    closeDirect();
  });

  window.addEventListener("storage", refresh);
  window.addEventListener("sonyer:movimientos-updated", refresh);
  window.addEventListener("yape-notification", refresh);
})();

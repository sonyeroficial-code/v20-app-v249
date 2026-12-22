(function () {
  "use strict";

  var PHONE_INPUT_SELECTOR = [
    "app-nuevo-numero input.nn-input",
    "app-contactos input[name='numero']",
    "app-qr-contacto input.qrc-input[type='tel']"
  ].join(",");

  function digits(value) {
    return String(value == null ? "" : value).replace(/\D/g, "");
  }

  function normalizePeruPhone(value) {
    var number = digits(value);

    if (number.length > 9 && number.indexOf("0051") === 0) {
      number = number.slice(4);
    } else if (number.length > 9 && number.indexOf("51") === 0) {
      number = number.slice(2);
    }

    return number.slice(0, 9);
  }

  function phoneInput(target) {
    return target && typeof target.matches === "function" && target.matches(PHONE_INPUT_SELECTOR)
      ? target
      : null;
  }

  function notifyInput(input, inputType) {
    var event;
    try {
      event = new InputEvent("input", {
        bubbles: true,
        inputType: inputType || "insertText",
        data: input.value
      });
    } catch (_) {
      event = new Event("input", { bubbles: true });
    }
    input.dispatchEvent(event);
  }

  function replaceWithNormalizedPhone(event, rawValue, inputType) {
    var input = phoneInput(event.target);
    if (!input) return false;

    var normalized = normalizePeruPhone(rawValue);
    if (!normalized && !digits(rawValue)) return false;

    event.preventDefault();
    input.value = normalized;
    if (typeof input.setSelectionRange === "function") {
      input.setSelectionRange(normalized.length, normalized.length);
    }
    notifyInput(input, inputType);
    return true;
  }

  document.addEventListener("paste", function (event) {
    var clipboard = event.clipboardData || window.clipboardData;
    if (!clipboard) return;
    replaceWithNormalizedPhone(event, clipboard.getData("text"), "insertFromPaste");
  }, true);

  document.addEventListener("beforeinput", function (event) {
    var input = phoneInput(event.target);
    if (!input) return;

    var insertedText = String(event.data || "");
    var androidClipboardInsert = /^insert/.test(event.inputType || "") &&
      /\d/.test(insertedText) &&
      (insertedText.length > 1 || /\D/.test(insertedText));

    // El portapapeles de Gboard/Acode suele enviar el contenido como
    // insertText o insertReplacementText, sin disparar el evento paste.
    if ((event.inputType === "insertFromPaste" || androidClipboardInsert) && insertedText) {
      replaceWithNormalizedPhone(event, insertedText, "insertFromPaste");
      return;
    }

    if (event.inputType !== "insertText" || !/\d/.test(event.data || "")) return;
    var start = input.selectionStart;
    var end = input.selectionEnd;
    var replacingSelection = start != null && end != null && start !== end;
    if (!replacingSelection && digits(input.value).length >= 9) event.preventDefault();
  }, true);

  document.addEventListener("input", function (event) {
    var input = phoneInput(event.target);
    if (!input) return;

    // Nuevo número conserva el cursor por medio de su propia lógica.
    // Solo intervenimos aquí si aún llegó un prefijo o más de 9 dígitos.
    if (input.closest("app-nuevo-numero") && digits(input.value).length <= 9) return;

    var normalized = normalizePeruPhone(input.value);
    if (digits(input.value) !== normalized || /\D/.test(input.value)) {
      input.value = normalized;
      if (typeof input.setSelectionRange === "function") {
        input.setSelectionRange(normalized.length, normalized.length);
      }
    }
  }, true);

  window.SONYER_PERU_PHONE_INPUTS = Object.freeze({
    normalize: normalizePeruPhone,
    version: 293
  });
})();

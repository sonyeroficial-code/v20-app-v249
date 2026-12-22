(function () {
  "use strict";

  function isTransferNoteField(element) {
    return element instanceof HTMLInputElement &&
      String(element.getAttribute("placeholder") || "")
        .toLowerCase()
        .includes("agregar mensaje");
  }

  document.addEventListener("input", function (event) {
    if (!isTransferNoteField(event.target)) return;
    // La pantalla antigua escucha keyup. Este evento adicional también cubre
    // pegado, dictado y teclados móviles que solo notifican cambios de input.
    event.target.dispatchEvent(new KeyboardEvent("keyup", {
      bubbles: true,
      cancelable: false,
      key: "Unidentified"
    }));
  }, true);
})();

import { MontoComponent } from "./chunk-MONTO-QR-CON-BANCOS-V177.js";

const patchKey = "__sonyerDestinoYapeDefaultV188";
const prototype = MontoComponent.prototype;

if (!prototype[patchKey]) {
  const originalYapeoComponent = prototype.yapeoComponent;

  prototype.yapeoComponent = function (nombre, monto) {
    const destinoSeleccionado = String(this.destino || "").trim();
    this.destino = destinoSeleccionado || "Yape";
    return originalYapeoComponent.call(this, nombre, monto);
  };

  Object.defineProperty(prototype, patchKey, {
    value: true,
    configurable: false,
    enumerable: false,
    writable: false,
  });
}

export { MontoComponent };

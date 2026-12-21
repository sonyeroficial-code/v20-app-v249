import { NuevoNumeroComponent } from "../chunk-T3FCVSYE.js";

const prototype = NuevoNumeroComponent && NuevoNumeroComponent.prototype;

if (prototype && !prototype.__sonyerPlainPhoneV292) {
  Object.defineProperty(prototype, "displayValue", {
    configurable: true,
    get() {
      return String(this.digits || "").replace(/\D/g, "").slice(0, 9);
    }
  });

  Object.defineProperty(prototype, "__sonyerPlainPhoneV292", { value: true });
}

import { YapearComponent } from "../chunk-WO4I3LSY.js";
import { c as readSavedContacts } from "../chunk-XTVNF2BU-V238.js";

const prototype = YapearComponent && YapearComponent.prototype;

function phone(value) {
  return String(value || "").replace(/\D/g, "").slice(-9);
}

if (prototype && !prototype.__sonyerDefaultContactsOnlyV242) {
  const originalInit = prototype.ngOnInit;

  prototype.ngOnInit = function () {
    const result = originalInit.call(this);
    const savedNumbers = new Set(readSavedContacts().map(contact => phone(contact.numero)).filter(Boolean));

    this.contactos = (this.contactos || []).filter(contact => !savedNumbers.has(phone(contact.numero)));
    this.contactosFrecuentes = (this.contactosFrecuentes || []).filter(contact => !savedNumbers.has(phone(contact.numero)));
    this.contactosFiltrados = [...this.contactos];
    return result;
  };

  Object.defineProperty(prototype, "__sonyerDefaultContactsOnlyV242", { value: true });
}

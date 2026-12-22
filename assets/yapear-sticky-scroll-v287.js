import { YapearComponent } from "../chunk-WO4I3LSY.js";

const prototype = YapearComponent && YapearComponent.prototype;

const extraContacts = [
  "Rosa Huamán",
  "José Cárdenas",
  "Milagros Rojas",
  "Anderson Quispe",
  "Lucía Fernández",
  "Miguel Torres"
];

function digits(value) {
  return String(value || "").replace(/\D/g, "");
}

function normalizePeruPhone(value) {
  let number = digits(value);
  if (number.startsWith("0051") && number.length >= 13) {
    number = number.slice(4);
  } else if (number.startsWith("51") && number.length >= 11) {
    number = number.slice(2);
  }
  if (number.length > 9) number = number.slice(0, 9);
  return number;
}

function randomPhone(instance, used) {
  let number = "";
  do {
    number = "9" + instance.rnd(8);
  } while (used.has(number));
  used.add(number);
  return number;
}

function installStickyScroll(instance) {
  const page = document.querySelector("app-yapear .yp-page");
  if (!page || page.__sonyerStickyScrollV287) return;

  const title = page.querySelector(".yp-title");
  if (title) title.textContent = "Yapear";

  const searchInput = page.querySelector(".yp-search-input");
  const onBeforeInput = event => {
    if (!searchInput || event.inputType !== "insertText" || !/\d/.test(event.data || "")) return;
    const selectionStart = searchInput.selectionStart;
    const selectionEnd = searchInput.selectionEnd;
    const replacingSelection = selectionStart !== null && selectionEnd !== null && selectionStart !== selectionEnd;
    if (!replacingSelection && digits(searchInput.value).length >= 9) event.preventDefault();
  };

  const onScroll = () => {
    page.classList.toggle("yp-scroll-collapsed", page.scrollTop > 18);
  };

  page.addEventListener("scroll", onScroll, { passive: true });
  if (searchInput) searchInput.addEventListener("beforeinput", onBeforeInput);
  page.__sonyerStickyScrollV287 = true;
  instance.__sonyerYapearPageV287 = page;
  instance.__sonyerYapearScrollV287 = onScroll;
  instance.__sonyerYapearInputV287 = searchInput;
  instance.__sonyerYapearBeforeInputV287 = onBeforeInput;
  onScroll();
}

if (prototype && !prototype.__sonyerStickyScrollV287) {
  const originalInit = prototype.ngOnInit;
  const originalDestroy = prototype.ngOnDestroy;
  const originalChangeNumber = prototype.onChangeNumber;

  prototype.onChangeNumber = function (event) {
    const input = event && event.target;
    if (input && /\d/.test(String(input.value || ""))) {
      const normalized = normalizePeruPhone(input.value);
      input.value = normalized;
      if (typeof input.setSelectionRange === "function") {
        input.setSelectionRange(normalized.length, normalized.length);
      }
    }
    return originalChangeNumber.call(this, event);
  };

  prototype.ngOnInit = function () {
    const result = originalInit.call(this);
    const used = new Set((this.contactos || []).map(contact => digits(contact.numero)));
    const extras = extraContacts.map(nombre => ({
      nombre,
      numero: randomPhone(this, used)
    }));

    this.contactos = [...(this.contactos || []), ...extras];
    this.contactosFiltrados = [...this.contactos];
    setTimeout(() => installStickyScroll(this), 0);
    return result;
  };

  prototype.ngOnDestroy = function () {
    const page = this.__sonyerYapearPageV287;
    const handler = this.__sonyerYapearScrollV287;
    const input = this.__sonyerYapearInputV287;
    const beforeInput = this.__sonyerYapearBeforeInputV287;
    if (page && handler) {
      page.removeEventListener("scroll", handler);
      delete page.__sonyerStickyScrollV287;
    }
    if (input && beforeInput) input.removeEventListener("beforeinput", beforeInput);
    if (typeof originalDestroy === "function") originalDestroy.call(this);
  };

  Object.defineProperty(prototype, "__sonyerStickyScrollV287", { value: true });
}

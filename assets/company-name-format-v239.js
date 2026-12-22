import { YapearComponent } from "../chunk-WO4I3LSY.js";
import { YapeoComponent } from "../chunk-YAPEO-ANUNCIO-ESTABLE-V223.js";
import { MontoComponent } from "../chunk-MONTO-DESTINO-YAPE-DEFAULT-V188.js";
import { c as readContacts } from "../chunk-XTVNF2BU-V238.js";

const LEGAL_SUFFIXES = new Set(["SAC", "SA", "SAA", "EIRL", "SRL", "SCRL", "SCS", "SNC", "SPA", "LTDA"]);
const BUSINESS_WORDS = /\b(EMPRESA|CORPORACION|CORP|INVERSIONES|SERVICIOS|COMERCIAL|COMERCIO|NEGOCIOS|GRUPO|GROUP|TIENDA|BODEGA|MARKET|HOTEL|HOSTAL|RESTAURANT|RESTAURANTE|CLINICA|FARMACIA|MUNICIPALIDAD|UNIVERSIDAD|INSTITUTO|COOPERATIVA|ASOCIACION|CONSORCIO|CONSTRUCTORA|TRANSPORTES|IMPORTACIONES|EXPORTACIONES|DISTRIBUIDORA|INDUSTRIAS|SOLUCIONES|TECNOLOGIA)\b/;

function legalKey(value) {
  return String(value || "").replace(/[^A-Za-z]/g, "").toUpperCase();
}

function normalized(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\*+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isBusiness(value) {
  const clean = normalized(value).toUpperCase();
  if (!clean) return false;
  const parts = clean.split(" ");
  return LEGAL_SUFFIXES.has(legalKey(parts[parts.length - 1])) || BUSINESS_WORDS.test(clean);
}

function titleWord(value) {
  const word = String(value || "").replace(/\*/g, "");
  const key = legalKey(word);
  if (LEGAL_SUFFIXES.has(key)) return key;
  if (!word) return "";
  return word.charAt(0).toLocaleUpperCase("es-PE") + word.slice(1).toLocaleLowerCase("es-PE");
}

function formatBusiness(value) {
  const clean = normalized(value);
  if (!clean) return "";
  return clean.split(" ").filter(Boolean).map(titleWord).join(" ");
}

function digits(value) {
  return String(value || "").replace(/\D/g, "").slice(-9);
}

function rememberBusiness(phone, name) {
  const number = digits(phone);
  const fullName = isBusiness(name) ? formatBusiness(name) : "";
  if (!number || !fullName) return;
  try { localStorage.setItem(`FULLNAME_CACHE_${number}`, fullName); } catch (_) {}
}

function businessFromPhone(phone) {
  const number = digits(phone);
  if (!number) return "";
  try {
    const cached = localStorage.getItem(`FULLNAME_CACHE_${number}`) || "";
    if (isBusiness(cached)) return formatBusiness(cached);
  } catch (_) {}
  try {
    const contact = readContacts().find(item => digits(item.numero) === number);
    if (contact && isBusiness(contact.nombre)) return formatBusiness(contact.nombre);
  } catch (_) {}
  return "";
}

window.SONYER_NAME_FORMAT = Object.freeze({
  isBusiness,
  format: value => isBusiness(value) ? formatBusiness(value) : String(value || "").replace(/\s+/g, " ").trim(),
  businessFromPhone,
});

const yapearPrototype = YapearComponent && YapearComponent.prototype;
if (yapearPrototype && !yapearPrototype.__sonyerCompanyNamesV239) {
  const originalShortName = yapearPrototype.formatearNombreCorto;
  const originalReceiverName = yapearPrototype.formatReceiverName;
  const originalCapitalize = yapearPrototype.capitalizeWords;

  yapearPrototype.formatearNombreCorto = function (value) {
    return isBusiness(value) ? formatBusiness(value) : originalShortName.call(this, value);
  };
  yapearPrototype.formatReceiverName = function (value) {
    return isBusiness(value) ? formatBusiness(value) : originalReceiverName.call(this, value);
  };
  yapearPrototype.capitalizeWords = function (value) {
    return isBusiness(value) ? formatBusiness(value) : originalCapitalize.call(this, value);
  };
  Object.defineProperty(yapearPrototype, "__sonyerCompanyNamesV239", { value: true });
}

const amountPrototype = MontoComponent && MontoComponent.prototype;
if (amountPrototype && !amountPrototype.__sonyerCompanyNamesV239) {
  const originalSetName = amountPrototype.setNombreDesdeFuente;
  const originalShortYape = amountPrototype.formatoCortoYape;
  const originalApplyMode = amountPrototype.aplicarModoNombre;
  const originalOpenVoucher = amountPrototype.yapeoComponent;

  amountPrototype.formatoCortoYape = function (value) {
    return isBusiness(value) ? formatBusiness(value) : originalShortYape.call(this, value);
  };
  amountPrototype.aplicarModoNombre = function (source) {
    const candidate = this.nombreFull || this.nombre || "";
    if (isBusiness(candidate)) {
      const fullName = formatBusiness(candidate);
      this.nombreFull = fullName;
      this.nombreCorto = fullName;
      this.nombre = fullName;
      this.nombreMostrar = fullName;
      this.nameMode = 2;
      rememberBusiness(this.numero, fullName);
      return;
    }
    return originalApplyMode.call(this, source);
  };
  amountPrototype.setNombreDesdeFuente = function (value, source) {
    const result = originalSetName.call(this, value, source);
    if (isBusiness(value)) {
      const fullName = formatBusiness(value);
      this.nombreFull = fullName;
      this.nombreCorto = fullName;
      this.nombre = fullName;
      this.nombreMostrar = fullName;
      this.nameMode = 2;
      rememberBusiness(this.numero, fullName);
    }
    return result;
  };
  amountPrototype.yapeoComponent = function (name, amount) {
    const recovered = businessFromPhone(this.numero);
    const candidate = isBusiness(this.nombreFull) ? this.nombreFull : recovered;
    if (candidate) {
      const fullName = formatBusiness(candidate);
      this.nombreFull = fullName;
      this.nombreCorto = fullName;
      this.nombre = fullName;
      this.nombreMostrar = fullName;
      this.nameMode = 2;
      rememberBusiness(this.numero, fullName);
      name = fullName;
    }
    return originalOpenVoucher.call(this, name, amount);
  };
  Object.defineProperty(amountPrototype, "__sonyerCompanyNamesV239", { value: true });
}

const voucherPrototype = YapeoComponent && YapeoComponent.prototype;
if (voucherPrototype && !voucherPrototype.__sonyerCompanyNamesV239) {
  const originalVoucherName = voucherPrototype.formatearNombre;
  const originalVoucherInit = voucherPrototype.ngOnInit;

  voucherPrototype.formatearNombre = function (value) {
    return isBusiness(value) ? formatBusiness(value) : originalVoucherName.call(this, value);
  };
  voucherPrototype.ngOnInit = function () {
    const result = originalVoucherInit.call(this);
    const recovered = businessFromPhone(this.numero || this.numeroMostrar);
    const candidate = [this.nombreFull, recovered, this.nombre].find(isBusiness) || "";
    if (candidate) {
      const fullName = formatBusiness(candidate);
      this.nombreFull = fullName;
      this.nombreCorto = fullName;
      this.nombreMostrar = fullName;
      this.nombre = fullName;
      this.nameMode = 2;
      this.mostrarNombreCompleto = true;
      rememberBusiness(this.numero || this.numeroMostrar, fullName);
    }
    return result;
  };
  Object.defineProperty(voucherPrototype, "__sonyerCompanyNamesV239", { value: true });
}

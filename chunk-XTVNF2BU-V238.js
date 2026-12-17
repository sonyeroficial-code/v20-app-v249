import { f as currentUser } from "./chunk-54T6QQR2.js";
import { a as objectSpread, b as mergeObjects } from "./chunk-CGT2X6C5.js";

const PHONE_PATTERN = /^9\d{8}$/;
const LEGAL_SUFFIXES = new Set(["SAC", "SA", "SAA", "EIRL", "SRL", "SCRL", "SCS", "SNC", "SPA", "LTDA"]);
const BUSINESS_WORDS = /\b(EMPRESA|CORPORACION|CORP|INVERSIONES|SERVICIOS|COMERCIAL|COMERCIO|NEGOCIOS|GRUPO|GROUP|TIENDA|BODEGA|MARKET|HOTEL|HOSTAL|RESTAURANT|RESTAURANTE|CLINICA|FARMACIA|MUNICIPALIDAD|UNIVERSIDAD|INSTITUTO|COOPERATIVA|ASOCIACION|CONSORCIO|CONSTRUCTORA|TRANSPORTES|IMPORTACIONES|EXPORTACIONES|DISTRIBUIDORA|INDUSTRIAS|SOLUCIONES|TECNOLOGIA)\b/;

function storageKey() {
  try {
    const username = currentUser()?.username;
    if (username) return `ypfks-contactos-${username}`;
  } catch (_) {}
  return "ypfks-contactos-guest";
}

function isValidPhone(value) {
  return PHONE_PATTERN.test(value);
}

function legalKey(value) {
  return String(value || "").replace(/[^A-Za-z]/g, "").toUpperCase();
}

function isBusinessName(value) {
  const normalized = String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\*/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
  if (!normalized) return false;
  const parts = normalized.split(" ");
  return LEGAL_SUFFIXES.has(legalKey(parts[parts.length - 1])) || BUSINESS_WORDS.test(normalized);
}

function titleWord(value) {
  const word = String(value || "").replace(/\*/g, "");
  const key = legalKey(word);
  if (LEGAL_SUFFIXES.has(key)) return key;
  if (!word) return "";
  return word.charAt(0).toLocaleUpperCase("es-PE") + word.slice(1).toLocaleLowerCase("es-PE");
}

function formatName(value) {
  const clean = String(value || "").replace(/\s+/g, " ").trim();
  const formatted = clean.split(" ").filter(Boolean).map(titleWord).join(" ");
  return isBusinessName(clean) ? formatted.replace(/\*+$/g, "") : formatted;
}

function readContacts() {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey()) || "[]");
    return Array.isArray(value)
      ? value.filter(item => item && typeof item === "object" && typeof item.nombre === "string" && typeof item.numero === "string" && isValidPhone(item.numero) && typeof item.app === "string")
      : [];
  } catch (_) {
    return [];
  }
}

function writeContacts(value) {
  localStorage.setItem(storageKey(), JSON.stringify(value));
  return value;
}

function rememberName(phone, name) {
  try { localStorage.setItem(`FULLNAME_CACHE_${phone}`, name); } catch (_) {}
}

function upsertContact(value) {
  const contact = mergeObjects(objectSpread({}, value), {
    nombre: formatName(value && value.nombre),
    actualizado: Date.now(),
  });
  rememberName(contact.numero, contact.nombre);
  return writeContacts([contact, ...readContacts().filter(item => item.numero !== contact.numero)]);
}

function markSynced(phone) {
  return writeContacts(readContacts().map(item => item.numero === phone ? mergeObjects(objectSpread({}, item), { pendiente: false }) : item));
}

function removeContact(phone) {
  const contacts = readContacts();
  const contact = contacts.find(item => item.numero === phone);
  if (contact) {
    try {
      if (localStorage.getItem(`FULLNAME_CACHE_${phone}`) === contact.nombre) localStorage.removeItem(`FULLNAME_CACHE_${phone}`);
    } catch (_) {}
  }
  return writeContacts(contacts.filter(item => item.numero !== phone));
}

export {
  isValidPhone as a,
  formatName as b,
  readContacts as c,
  upsertContact as d,
  markSynced as e,
  removeContact as f,
};

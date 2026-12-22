import { a as z } from "./chunk-ADS-HOME-V231.js";
import { a as V } from "./chunk-6WAYBS5T.js";
import "./chunk-SPI2JIBE.js";
import "./chunk-54T6QQR2.js";
import "./chunk-KSI2VENR.js";
import { e as j } from "./chunk-CPY2PVHH.js";
import { i as I, j as N, o as T } from "./chunk-V726JLR5.js";
import {
  $a as C,
  Aa as y,
  Da as a,
  Ea as f,
  Pa as v,
  Ra as m,
  Ta as S,
  Wa as i,
  Xa as r,
  Ya as g,
  ca as P,
  cb as u,
  db as d,
  kb as l,
  la as x,
  lb as h,
  ma as _,
  mb as F,
  na as b,
  oa as M,
  tb as E,
} from "./chunk-OKMIFRQF.js";
import { a as w, b as O, f as k } from "./chunk-CGT2X6C5.js";
function G(o, p) {
  if (o & 1) {
    let e = C();
    (i(0, "div", 17)(1, "img", 18),
      u("error", function () {
        x(e);
        let t = d();
        return _((t.banner = ""));
      }),
      r()());
  }
  if (o & 2) {
    let e = d();
    (a(), m("src", e.banner, y));
  }
}
function R(o, p) {
  o & 1 &&
    (i(0, "div", 23)(1, "div", 24),
    g(2, "span", 25)(3, "span", 26),
    r(),
    g(4, "span", 27),
    r());
}
function A(o, p) {
  if (
    (o & 1 &&
      (i(0, "div", 19)(1, "div", 20),
      g(2, "div", 21),
      v(3, R, 5, 0, "div", 22),
      r()()),
    o & 2)
  ) {
    let e = d();
    (a(3), m("ngForOf", e.skeletonRows));
  }
}
function D(o, p) {
  if (o & 1) {
    let e = C();
    (i(0, "button", 32),
      u("click", function () {
        let t = x(e).$implicit,
          s = d(3);
        return _(s.verTransaccion(t));
      }),
      i(1, "span", 24)(2, "span", 33),
      l(3),
      r(),
      i(4, "span", 34),
      l(5),
      r()(),
      i(6, "span", 35),
      l(7),
      r()());
  }
  if (o & 2) {
    let e = p.$implicit,
      n = d(3);
    (a(3),
      h(n.getNombreMostrar(e)),
      a(2),
      h(n.getDetalleMostrar(e)),
      a(),
      S("mov-negativo", !n.esEntrada(e))("mov-positivo", n.esEntrada(e)),
      a(),
      F(" ", n.montoMostrar(e), " "));
  }
}
function B(o, p) {
  if (
    (o & 1 &&
      (i(0, "section", 20)(1, "h2", 30),
      l(2),
      r(),
      v(3, D, 8, 7, "button", 31),
      r()),
    o & 2)
  ) {
    let e = p.$implicit;
    (a(2), h(e.label), a(), m("ngForOf", e.transacciones));
  }
}
function J(o, p) {
  if ((o & 1 && (i(0, "div", 28), v(1, B, 4, 2, "section", 29), r()), o & 2)) {
    let e = d();
    (a(), m("ngForOf", e.gruposVisibles));
  }
}
function q(o, p) {
  o & 1 &&
    (i(0, "div", 36)(1, "span", 37),
    l(2, "\u2301"),
    r(),
    i(3, "strong"),
    l(4, "No hay movimientos registrados"),
    r(),
    i(5, "p"),
    l(6, "Tus movimientos aparecer\xE1n aqu\xED."),
    r()());
}
var K = (() => {
  class o {
    constructor(e, n, t) {
      ((this.router = e),
        (this.supabase = n),
        (this.adsService = t),
        (this.grupos = []),
        (this.cargando = !1),
        (this.skeletonRows = Array(6)),
        (this.banner = "assets/pantallas/movimientos/anuncios/movimientos-gaming-1.webp"),
        (this.bannerImages = [
          "assets/pantallas/movimientos/anuncios/movimientos-gaming-1.webp",
          "assets/pantallas/movimientos/anuncios/movimientos-gaming-2.webp",
        ]),
        (this.bannerIndex = 0),
        (this.mostrarSoloGenerados = !1),
        (this.MESES = [
          "Enero",
          "Febrero",
          "Marzo",
          "Abril",
          "Mayo",
          "Junio",
          "Julio",
          "Agosto",
          "Septiembre",
          "Octubre",
          "Noviembre",
          "Diciembre",
        ]),
        (this.onMovimientosUpdated = () => this.cargarDesdeLocal()));
    }
    ngOnInit() {
      return k(this, null, function* () {
        let nextBanner = 0;
        try {
          nextBanner =
            Number(
              localStorage.getItem("sonyer-movimientos-next-banner-v2"),
            ) === 1
              ? 1
              : 0;
          localStorage.setItem(
            "sonyer-movimientos-next-banner-v2",
            String((nextBanner + 1) % this.bannerImages.length),
          );
        } catch {}
        ((this.bannerIndex = nextBanner),
          (this.banner = this.bannerImages[nextBanner]),
          window.addEventListener(
            "sonyer:movimientos-updated",
            this.onMovimientosUpdated,
          ),
          this.cargarDesdeLocal(),
          (this.cargando = this.grupos.length === 0));
        try {
          let e = yield Promise.race([
              this.supabase.obtenerMovimientos(),
              new Promise((c) => setTimeout(() => c([]), 4500)),
            ]),
            t = this.leerMovimientosLocales();
          if (e.length > 0) {
            let s = e.map((c) => this.mapearDesdeSupabase(c));
            this.grupos = this.agruparPorMes(this.combinarConLocal(s, t));
          } else {
            this.grupos = this.agruparPorMes(t);
          }
        } catch {
          this.cargarDesdeLocal();
        } finally {
          this.cargando = !1;
        }
      });
    }
    ngOnDestroy() {
      window.removeEventListener(
        "sonyer:movimientos-updated",
        this.onMovimientosUpdated,
      );
    }
    leerMovimientosLocales() {
      try {
        let e = localStorage.getItem("tsfn"),
          n = e ? JSON.parse(e) : [];
        return Array.isArray(n) ? n.slice().reverse() : [];
      } catch {
        return [];
      }
    }
    cargarDesdeLocal() {
      this.grupos = this.agruparPorMes(this.leerMovimientosLocales());
      this.cargando = !1;
    }
    get gruposVisibles() {
      return this.mostrarSoloGenerados
        ? this.grupos
            .map((e) =>
              O(w({}, e), {
                transacciones: e.transacciones.filter(
                  (n) => n.servicio === "auto",
                ),
              }),
            )
            .filter((e) => e.transacciones.length > 0)
        : this.grupos;
    }
    mapearDesdeSupabase(e) {
      return {
        id: e.id,
        nombre: e.nombre,
        fechaduplicada: e.fecha_duplicada,
        montoFormateado: e.monto_formateado,
        destino: e.destino || e.banco || e.app || e.entidad || "",
        telefono: e.telefono,
        numeroFormateado: e.numero_formateado,
        mensaje: e.mensaje,
        nota: e.nota || e.note || "",
        numeroaleatoriomostrar: e.numero_aleatorio,
        codigoSeguridad: e.codigo_seguridad,
        titular: e.titular,
        servicio: e.servicio,
        codigoCliente: e.codigo_cliente,
        deNuevo: e.de_nuevo,
        deNumero: e.de_numero,
        deQr: e.de_qr,
      };
    }
    combinarConLocal(e, n) {
      let t = new Map();
      for (let c of n) {
        let $ = String(c.numeroaleatoriomostrar || c.id || "");
        $ && t.set($, c);
      }
      let s = e.map((c) => {
          let $ = String(c.numeroaleatoriomostrar || c.id || ""),
            L = t.get($) || {},
            U = String(
              c.destino ||
                c.banco ||
                c.app ||
                c.entidad ||
                L.destino ||
                L.banco ||
                L.app ||
                L.entidad ||
                "",
            ).trim();
          U || (U = this.getDestinoMostrar(c));
          return O(O(w({}, L), c), { destino: U });
        }),
        c = new Set(
          s.map(($) => String($.numeroaleatoriomostrar || $.id || "")),
        );
      return s.concat(
        n.filter(($) => !c.has(String($.numeroaleatoriomostrar || $.id || ""))),
      );
    }
    getDestinoMostrar(e) {
      if (!e) return "";
      let n = String(e.destino || e.banco || e.app || e.entidad || "").trim();
      if (n) return n;
      return e.servicio && e.servicio !== "auto" ? e.servicio : "Yape";
    }
    agruparPorMes(e) {
      let n = new Map();
      for (let s of e) {
        if (!s.fechaduplicada) continue;
        let c = this.clavesMes(s.fechaduplicada);
        (n.has(c) || n.set(c, []), n.get(c).push(s));
      }
      let t = [];
      return (n.forEach((s, c) => t.push({ label: c, transacciones: s })), t);
    }
    clavesMes(e) {
      let n = {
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
      try {
        let t = e.split(" "),
          s = t[1]?.replace(".", "").toLowerCase(),
          c = t[2],
          $ = n[s] ?? 0;
        return `${this.MESES[$]} ${c}`;
      } catch {
        return "Sin fecha";
      }
    }
    esRecargaMovimiento(e) {
      if (!e) return !1;
      if (e.recarga === !0 || e.recarga === "true" || e.recarga === 1)
        return !0;
      let n = this.getDestinoMostrar(e).toLowerCase(),
        t = String(e.nombre || "")
          .trim()
          .toLowerCase(),
        s = String(e.numeroFormateado || "").toLowerCase(),
        c = ["movistar", "claro", "entel", "bitel"].includes(n);
      return c && (t === "mi n\xFAmero" || s.includes("recarga a"));
    }
    verTransaccion(e) {
      let n = (e.montoFormateado || "")
          .replace("-", "")
          .replace("S/", "")
          .replace("/", "")
          .trim()
          .replace(".00", ""),
        t = e.servicio === "auto",
        s = t
          ? e.deNumero
            ? e.telefono || e.numeroFormateado
            : ""
          : e.numeroFormateado,
        c = t ? (this.esEntrada(e) ? "Auto" : "") : e.mensaje,
        $ = this.esRecargaMovimiento(e);
      this.router.navigate(["/yapeo"], {
        queryParams: {
          nombre: e.nombre,
          cantidad: n,
          numero: s,
          destino: this.getDestinoMostrar(e),
          voucher: !0,
          fecha: e.fechaduplicada,
          mensaje: c,
          nota: e.nota || "",
          numeroaleatoriomostrar: e.numeroaleatoriomostrar,
          servicio: t ? "" : e.servicio,
          titular: e.titular,
          codigoCliente: e.codigoCliente,
          codigoSeguridad: e.codigoSeguridad,
          deNumero: e.deNumero,
          deNuevo: e.deNuevo,
          deQr: e.deQr,
          recarga: $,
          numeroMostrar: $ ? s : "",
        },
      });
    }
    getNombreMostrar(e) {
      return e.nombre || e.numeroFormateado || "Movimiento";
    }
    getDetalleMostrar(e) {
      return this.getFechaCorta(e.fechaduplicada);
    }
    getFechaCorta(e) {
      return e ? e.replace(/\s+/g, " ").trim() : "";
    }
    esEntrada(e) {
      let n = String(e.montoFormateado || "").trim();
      return e.mensaje === "Auto" || n.startsWith("+");
    }
    montoMostrar(e) {
      let n = this.esEntrada(e) ? "" : "- ",
        t = String(e.montoFormateado || "")
          .replace(/^\s*[+-]\s*/, "")
          .trim();
      return (
        t || (t = "S/ 0.00"),
        t.includes("S/") || (t = `S/ ${t}`),
        /[.,]\d{2}$/.test(t) || (t += ".00"),
        `${n}${t}`
      );
    }
    toggleGeneratedFilter() {
      this.mostrarSoloGenerados = !this.mostrarSoloGenerados;
    }
    goNotifications() {
      this.router.navigate(["/notificaciones"]);
    }
    goBack() {
      this.router.navigate(["/home"]);
    }
    static {
      this.ɵfac = function (n) {
        return new (n || o)(f(j), f(V), f(z));
      };
    }
    static {
      this.ɵcmp = P({
        type: o,
        selectors: [["app-movimientos"]],
        standalone: !0,
        features: [E],
        decls: 21,
        vars: 4,
        consts: [
          [1, "mov-page"],
          [1, "mov-header"],
          [1, "mov-topbar"],
          [
            "type",
            "button",
            "aria-label",
            "Volver al inicio",
            1,
            "mov-icon-button",
            3,
            "click",
          ],
          [
            "viewBox",
            "0 0 24 24",
            "fill",
            "none",
            "stroke",
            "currentColor",
            "stroke-width",
            "2.2",
            "stroke-linecap",
            "round",
            "stroke-linejoin",
            "round",
          ],
          ["d", "M20 12H5m6-7-7 7 7 7"],
          [1, "mov-header-actions"],
          [
            "type",
            "button",
            "aria-label",
            "Ver programaciones",
            1,
            "mov-icon-button",
            3,
            "click",
          ],
          ["viewBox", "0 0 24 24", "fill", "currentColor", "stroke", "none"],
          ["x", "3", "y", "5", "width", "18", "height", "14", "rx", "3"],
          [
            "d",
            "m4 7 8 6 8-6",
            "fill",
            "none",
            "stroke",
            "#f5f1f8",
            "stroke-width",
            "2",
          ],
          [1, "mov-title"],
          [1, "mov-content"],
          ["class", "mov-banner", 4, "ngIf"],
          ["class", "mov-list mov-loading-list", 4, "ngIf"],
          ["class", "mov-list", 4, "ngIf"],
          ["class", "mov-empty", 4, "ngIf"],
          [1, "mov-banner"],
          ["alt", "Promoci\xF3n Gaming", 3, "error", "src"],
          [1, "mov-list", "mov-loading-list"],
          [1, "mov-grupo"],
          [1, "mov-mes-label", "skel-line", "skel-short"],
          ["class", "mov-item skel-item", 4, "ngFor", "ngForOf"],
          [1, "mov-item", "skel-item"],
          [1, "mov-item-info"],
          [1, "skel-line", "skel-name"],
          [1, "skel-line", "skel-date"],
          [1, "skel-line", "skel-amount"],
          [1, "mov-list"],
          ["class", "mov-grupo", 4, "ngFor", "ngForOf"],
          [1, "mov-mes-label"],
          [
            "type",
            "button",
            "class",
            "mov-item",
            3,
            "click",
            4,
            "ngFor",
            "ngForOf",
          ],
          ["type", "button", 1, "mov-item", 3, "click"],
          [1, "mov-nombre"],
          [1, "mov-fecha"],
          [1, "mov-monto"],
          [1, "mov-empty"],
          ["aria-hidden", "true"],
          [
            "type",
            "button",
            "aria-label",
            "Filtrar movimientos generados",
            "title",
            "Filtrar movimientos",
            1,
            "mov-icon-button",
            3,
            "click",
          ],
          [
            "viewBox",
            "0 0 24 24",
            "fill",
            "none",
            "stroke",
            "currentColor",
            "stroke-width",
            "2.2",
            "stroke-linecap",
            "round",
            "stroke-linejoin",
            "round",
          ],
          [
            "d",
            "M4 7h5M15 7h5M9 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M4 17h8M18 17h2M12 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
          ],
        ],
        template: function (n, t) {
          (n & 1 &&
            (i(0, "div", 0)(1, "header", 1)(2, "div", 2)(3, "button", 3),
            u("click", function () {
              return t.goBack();
            }),
            b(),
            i(4, "svg", 4),
            g(5, "path", 5),
            r()(),
            M(),
            i(6, "div", 6)(7, "button", 7),
            u("click", function () {
              return t.goNotifications();
            }),
            b(),
            i(8, "svg", 8),
            g(9, "rect", 9)(10, "path", 10),
            r()(),
            M(),
            i(11, "button", 38),
            u("click", function () {
              return t.toggleGeneratedFilter();
            }),
            b(),
            i(12, "svg", 39),
            g(13, "path", 40),
            r()()()(),
            M(),
            i(14, "h1", 11),
            l(15, "Movimientos"),
            r()(),
            i(16, "main", 12),
            v(17, G, 2, 1, "div", 13)(18, A, 4, 1, "div", 14)(
              19,
              J,
              2,
              1,
              "div",
              15,
            )(20, q, 7, 0, "div", 16),
            r()()),
            n & 2 &&
              (a(17),
              m("ngIf", t.banner),
              a(),
              m("ngIf", t.cargando),
              a(),
              m("ngIf", !t.cargando && t.gruposVisibles.length > 0),
              a(),
              m("ngIf", !t.cargando && t.gruposVisibles.length === 0)));
        },
        dependencies: [T, I, N],
        styles: [
          '@font-face{font-family:Flexo Mov;src:url(/assets/fonts/FlexoSoft-Regular.woff2) format("woff2");font-display:swap}[_nghost-%COMP%]{display:block;height:100%}*[_ngcontent-%COMP%]{box-sizing:border-box}button[_ngcontent-%COMP%]{font:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation}.mov-page[_ngcontent-%COMP%]{--purple: #8b1597;--ink: #252437;--muted: #92909b;--line: #e8e5e9;--positive: #252437;--negative: #b5124d;height:100vh;height:100dvh;min-height:100svh;overflow-y:auto;overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;color:var(--ink);background:#fff;font-family:Roboto,system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif}.mov-header[_ngcontent-%COMP%]{position:sticky;z-index:20;top:0;width:100%;max-width:760px;margin:0 auto;padding:calc(env(safe-area-inset-top,0px) + 14px) 20px 13px;background:#fffffff2;-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}.mov-topbar[_ngcontent-%COMP%]{display:flex;align-items:center;justify-content:space-between}.mov-header-actions[_ngcontent-%COMP%]{display:flex;gap:10px}.mov-icon-button[_ngcontent-%COMP%]{width:46px;height:46px;padding:0;display:grid;place-items:center;border:0;border-radius:50%;color:#333145;background:#f5f1f8;cursor:pointer;transition:transform .16s ease,color .16s ease,background .16s ease}.mov-icon-button[_ngcontent-%COMP%]:active{transform:scale(.92)}.mov-icon-button.active[_ngcontent-%COMP%]{color:#fff;background:var(--purple)}.mov-icon-button[_ngcontent-%COMP%]   svg[_ngcontent-%COMP%]{width:23px;height:23px}.mov-title[_ngcontent-%COMP%]{margin:22px 0 0;color:var(--purple);font-family:Flexo Mov,Roboto,sans-serif;font-size:clamp(34px,8vw,48px);font-weight:700;line-height:1;letter-spacing:-.035em}.mov-content[_ngcontent-%COMP%]{width:100%;max-width:760px;margin:0 auto;padding:24px 24px calc(env(safe-area-inset-bottom,0px) + 34px)}.mov-banner[_ngcontent-%COMP%]{width:100%;margin:4px 0 28px;overflow:hidden;border-radius:19px;background:#f4eff7;box-shadow:0 7px 24px #52195f1a}.mov-banner[_ngcontent-%COMP%]   img[_ngcontent-%COMP%]{width:100%;aspect-ratio:3.15/1;display:block;object-fit:cover}.mov-list[_ngcontent-%COMP%]{width:100%}.mov-grupo[_ngcontent-%COMP%]{margin:0}.mov-grupo[_ngcontent-%COMP%] + .mov-grupo[_ngcontent-%COMP%]{margin-top:24px}.mov-mes-label[_ngcontent-%COMP%]{margin:0;padding:0 12px 16px;color:var(--ink);font-family:Flexo Mov,Roboto,sans-serif;font-size:clamp(25px,6.4vw,34px);font-weight:700;letter-spacing:-.02em;text-transform:none}.mov-item[_ngcontent-%COMP%]{width:100%;min-height:94px;padding:18px 12px;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:14px;border:0;border-bottom:1px solid var(--line);color:inherit;background:#fff;text-align:left;cursor:pointer}.mov-item.generated[_ngcontent-%COMP%]{cursor:default}.mov-item[_ngcontent-%COMP%]:active:not(.generated){background:#faf8fb}.mov-item-info[_ngcontent-%COMP%]{min-width:0;display:flex;flex-direction:column;gap:3px}.mov-nombre[_ngcontent-%COMP%]{overflow:hidden;color:var(--ink);font-size:clamp(16px,4.1vw,21px);font-weight:600;line-height:1.18;text-overflow:ellipsis;white-space:nowrap}.mov-generado[_ngcontent-%COMP%]{display:inline-flex;margin-left:5px;padding:3px 7px;border-radius:999px;color:var(--purple);background:#8b159717;font-size:8px;font-style:normal;font-weight:800;letter-spacing:.04em;vertical-align:2px;text-transform:uppercase}.mov-fecha[_ngcontent-%COMP%]{overflow:hidden;color:var(--muted);font-size:clamp(14px,3.6vw,18px);line-height:1.22;text-overflow:ellipsis;white-space:nowrap}.mov-monto[_ngcontent-%COMP%]{min-width:max-content;font-size:clamp(17px,4.2vw,22px);font-weight:700;line-height:1;white-space:nowrap;font-variant-numeric:tabular-nums}.mov-negativo[_ngcontent-%COMP%]{color:var(--negative)}.mov-positivo[_ngcontent-%COMP%]{color:var(--positive)}.mov-empty[_ngcontent-%COMP%]{min-height:280px;padding:60px 22px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--muted);text-align:center}.mov-empty[_ngcontent-%COMP%] > span[_ngcontent-%COMP%]{color:#c9becd;font-size:42px}.mov-empty[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%]{margin-top:10px;color:var(--ink);font-size:18px}.mov-empty[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:6px 0 0;font-size:14px}.mov-loading-list[_ngcontent-%COMP%]   .mov-item[_ngcontent-%COMP%]{pointer-events:none}@keyframes _ngcontent-%COMP%_skel-shimmer{0%{background-position:-200% 0}to{background-position:200% 0}}.skel-line[_ngcontent-%COMP%]{display:block;border-radius:8px;background:linear-gradient(90deg,#f2eff3 30%,#e6e1e8,#f2eff3 70%);background-size:200% 100%;animation:_ngcontent-%COMP%_skel-shimmer 1.4s ease infinite}.skel-short[_ngcontent-%COMP%]{width:34%;height:28px;margin:0 12px 16px}.skel-name[_ngcontent-%COMP%]{width:min(260px,55vw);height:18px}.skel-date[_ngcontent-%COMP%]{width:min(190px,43vw);height:15px;margin-top:5px}.skel-amount[_ngcontent-%COMP%]{width:90px;height:19px}.mov-icon-button[_ngcontent-%COMP%]:focus-visible, .mov-item[_ngcontent-%COMP%]:focus-visible{outline:3px solid rgba(139,21,151,.28);outline-offset:2px}@media (max-width: 380px){.mov-header[_ngcontent-%COMP%]{padding-inline:16px}.mov-content[_ngcontent-%COMP%]{padding-inline:17px}.mov-item[_ngcontent-%COMP%]{padding-inline:8px;gap:8px}.mov-generado[_ngcontent-%COMP%]{display:none}}@media (min-width: 650px){.mov-content[_ngcontent-%COMP%]{padding-inline:32px}.mov-banner[_ngcontent-%COMP%]{border-radius:23px}.mov-item[_ngcontent-%COMP%]{min-height:102px;padding-inline:14px}}@supports (-webkit-touch-callout: none){.mov-page[_ngcontent-%COMP%]{height:-webkit-fill-available;min-height:-webkit-fill-available}}.mov-title[_ngcontent-%COMP%]{font-family:Roboto,system-ui,-apple-system,sans-serif;font-size:clamp(34px,8vw,40px);font-weight:800;letter-spacing:-.035em}.mov-content[_ngcontent-%COMP%]{padding-top:30px}.mov-mes-label[_ngcontent-%COMP%]{padding-left:0;font-family:Roboto,system-ui,-apple-system,sans-serif;font-size:clamp(27px,6.5vw,32px);font-weight:800;letter-spacing:-.025em}.mov-item[_ngcontent-%COMP%]{min-height:92px;padding:16px 0;gap:10px}.mov-nombre[_ngcontent-%COMP%]{font-size:clamp(18px,4.7vw,21px);font-weight:700;line-height:1.2}.mov-fecha[_ngcontent-%COMP%]{font-size:clamp(15px,3.9vw,18px);line-height:1.25}.mov-monto[_ngcontent-%COMP%]{font-size:clamp(19px,4.8vw,22px);font-weight:700}.mov-negativo[_ngcontent-%COMP%]{color:#e64b68}.mov-grupo[_ngcontent-%COMP%] + .mov-grupo[_ngcontent-%COMP%]{margin-top:24px}.mov-header[_ngcontent-%COMP%]{padding:calc(env(safe-area-inset-top,0px) + 12px) 14px 10px}.mov-header-actions[_ngcontent-%COMP%]{gap:8px}.mov-icon-button[_ngcontent-%COMP%]{width:34px;height:34px;background:#f7f4fa}.mov-icon-button[_ngcontent-%COMP%] svg[_ngcontent-%COMP%]{width:19px;height:19px}.mov-title[_ngcontent-%COMP%]{margin-top:18px;font-family:Roboto,system-ui,-apple-system,sans-serif;font-size:clamp(28px,7.2vw,33px);font-weight:800}.mov-content[_ngcontent-%COMP%]{padding:22px 14px calc(env(safe-area-inset-bottom,0px) + 30px)}.mov-banner[_ngcontent-%COMP%]{margin:4px 0 22px;border-radius:12px;box-shadow:0 4px 16px #52195f12}.mov-mes-label[_ngcontent-%COMP%]{padding:0 0 12px;font-family:Roboto,system-ui,-apple-system,sans-serif;font-size:clamp(22px,5.7vw,26px);font-weight:800}.mov-item[_ngcontent-%COMP%]{min-height:82px;padding:14px 0;gap:10px}.mov-nombre[_ngcontent-%COMP%]{font-size:clamp(16px,4.2vw,19px);font-weight:700}.mov-fecha[_ngcontent-%COMP%]{font-size:clamp(14px,3.6vw,16px)}.mov-monto[_ngcontent-%COMP%]{font-size:clamp(17px,4.4vw,20px);font-weight:700}.mov-grupo[_ngcontent-%COMP%] + .mov-grupo[_ngcontent-%COMP%]{margin-top:22px}@media (max-width: 380px){.mov-header[_ngcontent-%COMP%]{padding-inline:16px}.mov-content[_ngcontent-%COMP%]{padding-inline:17px}.mov-item[_ngcontent-%COMP%]{padding-inline:8px;gap:8px}.mov-generado[_ngcontent-%COMP%]{display:none}}@media (min-width: 650px){.mov-content[_ngcontent-%COMP%]{padding-inline:32px}.mov-banner[_ngcontent-%COMP%]{border-radius:23px}.mov-item[_ngcontent-%COMP%]{min-height:102px;padding-inline:14px}}.mov-header[_ngcontent-%COMP%]{max-width:none;padding:calc(env(safe-area-inset-top,0px) + 3vw) 3.6vw 2.8vw}.mov-header-actions[_ngcontent-%COMP%]{gap:2vw}.mov-icon-button[_ngcontent-%COMP%]{width:8.5vw;height:8.5vw}.mov-icon-button[_ngcontent-%COMP%] svg[_ngcontent-%COMP%]{width:4.8vw;height:4.8vw}.mov-title[_ngcontent-%COMP%]{margin-top:4vw;font-family:Roboto,system-ui,-apple-system,sans-serif;font-size:5.8vw;font-weight:800;line-height:1}.mov-content[_ngcontent-%COMP%]{max-width:none;padding:8vw 3.6vw calc(env(safe-area-inset-bottom,0px) + 5vw)}.mov-banner[_ngcontent-%COMP%]{margin:0 0 5.5vw;border-radius:3vw;box-shadow:0 1vw 4vw #52195f12}.mov-mes-label[_ngcontent-%COMP%]{padding:0 0 5vw;font-family:Roboto,system-ui,-apple-system,sans-serif;font-size:4.5vw;font-weight:800;line-height:1.1}.mov-grupo[_ngcontent-%COMP%] + .mov-grupo[_ngcontent-%COMP%]{margin-top:4vw}.mov-item[_ngcontent-%COMP%]{min-height:16vw;padding:3vw 0;gap:2vw}.mov-item-info[_ngcontent-%COMP%]{gap:.8vw}.mov-nombre[_ngcontent-%COMP%]{font-size:3.7vw;font-weight:700;line-height:1.2}.mov-fecha[_ngcontent-%COMP%]{font-size:3.3vw;line-height:1.22}.mov-monto[_ngcontent-%COMP%]{font-size:3.9vw;font-weight:700}.mov-empty[_ngcontent-%COMP%]{min-height:70vw;padding:15vw 5vw}.mov-empty[_ngcontent-%COMP%] strong[_ngcontent-%COMP%]{font-size:4vw}.mov-empty[_ngcontent-%COMP%] p[_ngcontent-%COMP%]{font-size:3.2vw}@media (prefers-reduced-motion: reduce){*[_ngcontent-%COMP%], *[_ngcontent-%COMP%]:before, *[_ngcontent-%COMP%]:after{animation-duration:.01ms!important;transition-duration:.01ms!important}}',
        ],
      });
    }
  }
  return o;
})();
export { K as MovimientosComponent };

import { a as R } from "./chunk-27W7TSEP.js";
import { a as Q } from "./chunk-6WAYBS5T.js";
import "./chunk-SPI2JIBE.js";
import { a as V } from "./chunk-JU52QZYZ.js";
import "./chunk-O425J5IE.js";
import { a as w } from "./chunk-54T6QQR2.js";
import "./chunk-KSI2VENR.js";
import { a as I } from "./chunk-UNN6333T.js";
import { c as W, e as B } from "./chunk-CPY2PVHH.js";
import { i as Y, j as z, o as T } from "./chunk-V726JLR5.js";
import {
  $a as P,
  Da as c,
  Ea as f,
  M as b,
  Pa as v,
  Ra as u,
  Wa as a,
  Xa as F,
  Ya as h,
  Za as k,
  _a as N,
  ca as A,
  cb as l,
  db as p,
  kb as U,
  la as _,
  lb as E,
  ma as M,
  mb as L,
  o as y,
  tb as D,
  ua as O,
} from "./chunk-OKMIFRQF.js";
import { a as S, b as x, f as C } from "./chunk-CGT2X6C5.js";
var q = (() => {
  class i {
    constructor(t) {
      ((this.router = t),
        (this.datos = []),
        (this.numeroaleatoriomostrar = ""),
        (this.monto = ""),
        (this.numero = ""),
        (this.nombre = ""),
        (this.destino = "Plin"),
        (this.cancelar = new O()),
        (this.fechaduplicada = ""),
        (this.masOpciones = !1),
        (this.enviarNotificacion = !1),
        (this.smsCreditos = 0),
        (this.smsDisponible = !1),
        (this.smsEstado = "No tienes token"));
      let e = localStorage.getItem("tsfn");
      this.datos = e ? JSON.parse(e) : [];
    }
    ngOnInit() {
      let t = Math.floor(Math.random() * 1e6)
        .toString()
        .padStart(6, "0");
      this.numeroaleatoriomostrar = "01" + t;
      this.actualizarEstadoSms();
    }
    formatearFecha(t) {
      let e = [
          "ene",
          "feb",
          "mar",
          "abr",
          "may",
          "jun",
          "jul",
          "ago",
          "sep",
          "oct",
          "nov",
          "dic",
        ],
        o = this.agregarCeroDelante(t.getDate()),
        n = e[t.getMonth()],
        s = t.getFullYear(),
        r = t.getHours(),
        d = this.agregarCeroDelante(t.getMinutes()),
        m = r < 12 ? " am" : " pm";
      return ((r = r % 12 || 12), `${o} ${n}. ${s} - ${r}:${d}${m}`);
    }
    capitalizeWords(t) {
      return t
        .split(" ")
        .map((n) => this.capitalizeFirstLetter(n))
        .join(" ");
    }
    capitalizeFirstLetter(t) {
      return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
    }
    agregarCeroDelante(t) {
      return t < 10 ? `0${t}` : `${t}`;
    }
    toggleMasOpciones() {
      this.masOpciones || this.actualizarEstadoSms();
      this.masOpciones = !this.masOpciones;
    }
    actualizarEstadoSms() {
      let t = null;
      try {
        t =
          window.SONYER_SMS_TOKEN_FIREBASE?.getState?.() ||
          JSON.parse(
            localStorage.getItem("sonyer-sms-firebase-token-v1") || "null",
          );
      } catch {
        t = null;
      }
      let e = !!(t && t.code),
        o = Math.max(0, Number(t?.credits || 0)),
        n = localStorage.getItem("localSms") !== "false";
      ((this.smsCreditos = o),
        (this.smsDisponible = e && o > 0 && n),
        (this.smsEstado = !e
          ? "No tienes token"
          : o <= 0
            ? "No tienes SMS disponibles"
            : !n
              ? "Actívalo en Configuración para enviar SMS"
              : o === 1
                ? "1 SMS disponible"
                : `${o} SMS disponibles`),
        this.smsDisponible || (this.enviarNotificacion = !1));
    }
    toggleNotificacion() {
      if (!this.smsDisponible) return;
      this.enviarNotificacion = !this.enviarNotificacion;
    }
    yapeoComponente() {
      let t = Number(this.monto),
        e = this.numero,
        o = this.nombre,
        n = this.numeroaleatoriomostrar,
        s = String(this.destino || "")
          .trim()
          .toLowerCase() === "yape";
      try {
        localStorage.removeItem("notificacionYape");
      } catch {}
      this.router.navigate(["/yapeo"], {
        queryParams: {
          nombre: o,
          nombreFull: o,
          mostrarNombreCompleto: !s,
          nameMode: s ? 0 : 2,
          numero: e,
          cantidad: t,
          destino: this.destino,
          numeroaleatoriomostrar: n,
          enviarSms: this.enviarNotificacion,
        },
      });
    }
    cancelarModal() {
      this.cancelar.emit();
    }
    static {
      this.ɵfac = function (e) {
        return new (e || i)(f(B));
      };
    }
    static {
      this.ɵcmp = A({
        type: i,
        selectors: [["app-alertab"]],
        inputs: {
          monto: "monto",
          numero: "numero",
          nombre: "nombre",
          destino: "destino",
        },
        outputs: { cancelar: "cancelar" },
        standalone: !0,
        features: [D],
        decls: 36,
        vars: 7,
        consts: [
          [1, "father"],
          [1, "alert"],
          ["src", "/assets/yapeara-icon.svg", "alt", ""],
          [
            2,
            "color",
            "rgb(116, 34, 132)",
            "font-size",
            "4vw",
            "font-weight",
            "500",
          ],
          [
            2,
            "color",
            "rgb(116, 34, 132)",
            "font-size",
            "5vw",
            "font-weight",
            "600",
          ],
          [1, "datos"],
          [2, "color", "rgb(0, 0, 0)", "font-weight", "600"],
          [
            1,
            "btn",
            2,
            "font-weight",
            "500",
            "color",
            "rgb(255,255,255)",
            "background-color",
            "rgb(36,192,181)",
            "border",
            "0.5vw solid rgb(36,192,181)",
            3,
            "click",
          ],
          [1, "btn", 3, "click"],
          [1, "more-toggle", 3, "click"],
          [1, "more-arrow"],
          [1, "more-panel"],
          [1, "notification-row", 3, "click"],
          [1, "notification-check"],
          [1, "notification-label"],
          [1, "tick-straight"],
          [1, "notification-copy"],
          [1, "notification-title"],
          [1, "notification-status"],
        ],
        template: function (e, o) {
          (e & 1 &&
            (a(0, "div", 0)(1, "div", 1),
            h(2, "img", 2),
            a(3, "h3", 3),
            U(4, "Vas a yapear a"),
            F(),
            a(5, "h3", 4),
            U(6),
            F(),
            a(7, "div", 5)(8, "div")(9, "h3"),
            U(10, "Monto"),
            F(),
            a(11, "h3", 6),
            U(12),
            F()(),
            a(13, "div")(14, "h3"),
            U(15, "Destino"),
            F(),
            a(16, "h3", 6),
            U(17),
            F()()(),
            a(18, "div", 9),
            l("click", function () {
              return o.toggleMasOpciones();
            }),
            a(19, "span"),
            U(20, "Más opciones"),
            F(),
            a(21, "span", 10),
            U(22),
            F()(),
            a(23, "div", 11)(24, "div", 12),
            l("click", function () {
              return o.toggleNotificacion();
            }),
            a(25, "div", 13)(26, "span", 15),
            F()(),
            a(27, "span", 16)(28, "strong", 17),
            U(29, "Enviar SMS"),
            F(),
            a(30, "small", 18),
            U(31),
            F()()()(),
            a(32, "div", 7),
            l("click", function () {
              return o.yapeoComponente();
            }),
            U(33, "Confirmar Yapeo"),
            F(),
            a(34, "div", 8),
            l("click", function () {
              return o.cancelarModal();
            }),
            U(35, "Cancelar"),
            F()()()),
            e & 2 &&
              (c(6),
              E(o.nombre),
              c(6),
              L("S/ ", o.monto, ""),
              c(5),
              E(o.destino),
              c(5),
              E(o.masOpciones ? "⌃" : "⌄"),
              c(),
              u("hidden", !o.masOpciones),
              c(3),
              u("hidden", !o.enviarNotificacion),
              c(5),
              E(o.smsEstado)));
        },
        styles: [
          '@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmZiArmlw.woff2) format("woff2");unicode-range:U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmQiArmlw.woff2) format("woff2");unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmYiArmlw.woff2) format("woff2");unicode-range:U+1F00-1FFF}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmXiArmlw.woff2) format("woff2");unicode-range:U+0370-0377,U+037A-037F,U+0384-038A,U+038C,U+038E-03A1,U+03A3-03FF}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVnoiArmlw.woff2) format("woff2");unicode-range:U+0302-0303,U+0305,U+0307-0308,U+0310,U+0312,U+0315,U+031A,U+0326-0327,U+032C,U+032F-0330,U+0332-0333,U+0338,U+033A,U+0346,U+034D,U+0391-03A1,U+03A3-03A9,U+03B1-03C9,U+03D1,U+03D5-03D6,U+03F0-03F1,U+03F4-03F5,U+2016-2017,U+2034-2038,U+203C,U+2040,U+2043,U+2047,U+2050,U+2057,U+205F,U+2070-2071,U+2074-209F,U+20D0-20DC,U+20E1,U+20E5-20EF,U+2100-2112,U+2114-2115,U+2117-2121,U+2123-214F,U+2190,U+2192,U+2194-21AE,U+21B0-21E5,U+21F1-21F2,U+21F4-2211,U+2213-2214,U+2216-22FF,U+2308-230B,U+2310,U+2319,U+231C-2321,U+2336-237A,U+237C,U+2395,U+239B-23B7,U+23D0,U+23DC-23E1,U+2474-2475,U+25AF,U+25B3,U+25B7,U+25BD,U+25C1,U+25CA,U+25CC,U+25FB,U+266D-266F,U+27C0-27FF,U+2900-2AFF,U+2B0E-2B11,U+2B30-2B4C,U+2BFE,U+3030,U+FF5B,U+FF5D,U+1D400-1D7FF,U+1EE00-1EEFF}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVn6iArmlw.woff2) format("woff2");unicode-range:U+0001-000C,U+000E-001F,U+007F-009F,U+20DD-20E0,U+20E2-20E4,U+2150-218F,U+2190,U+2192,U+2194-2199,U+21AF,U+21E6-21F0,U+21F3,U+2218-2219,U+2299,U+22C4-22C6,U+2300-243F,U+2440-244A,U+2460-24FF,U+25A0-27BF,U+2800-28FF,U+2921-2922,U+2981,U+29BF,U+29EB,U+2B00-2BFF,U+4DC0-4DFF,U+FFF9-FFFB,U+10140-1018E,U+10190-1019C,U+101A0,U+101D0-101FD,U+102E0-102FB,U+10E60-10E7E,U+1D2C0-1D2D3,U+1D2E0-1D37F,U+1F000-1F0FF,U+1F100-1F1AE,U+1F1E6-1F1FF,U+1F30D-1F30F,U+1F315,U+1F31C,U+1F31E,U+1F320-1F32C,U+1F336,U+1F378,U+1F37D,U+1F382,U+1F393-1F39F,U+1F3A7-1F3A8,U+1F3AC-1F3AF,U+1F3C2,U+1F3C4-1F3C6,U+1F3CA-1F3CE,U+1F3D4-1F3E0,U+1F3ED,U+1F3F1-1F3F3,U+1F3F5-1F3F7,U+1F408,U+1F415,U+1F41F,U+1F426,U+1F43F,U+1F441-1F442,U+1F444,U+1F446-1F449,U+1F44C-1F44E,U+1F453,U+1F46A,U+1F47D,U+1F4A3,U+1F4B0,U+1F4B3,U+1F4B9,U+1F4BB,U+1F4BF,U+1F4C8-1F4CB,U+1F4D6,U+1F4DA,U+1F4DF,U+1F4E3-1F4E6,U+1F4EA-1F4ED,U+1F4F7,U+1F4F9-1F4FB,U+1F4FD-1F4FE,U+1F503,U+1F507-1F50B,U+1F50D,U+1F512-1F513,U+1F53E-1F54A,U+1F54F-1F5FA,U+1F610,U+1F650-1F67F,U+1F687,U+1F68D,U+1F691,U+1F694,U+1F698,U+1F6AD,U+1F6B2,U+1F6B9-1F6BA,U+1F6BC,U+1F6C6-1F6CF,U+1F6D3-1F6D7,U+1F6E0-1F6EA,U+1F6F0-1F6F3,U+1F6F7-1F6FC,U+1F700-1F80B,U+1F810-1F847,U+1F850-1F859,U+1F860-1F887,U+1F890-1F8AD,U+1F8B0-1F8BB,U+1F8C0-1F8C1,U+1F8D0-1F8D8,U+1F900-1F90B,U+1F93B,U+1F946,U+1F984,U+1F996,U+1F9E9,U+1FA00-1FA6F,U+1FA70-1FA7C,U+1FA80-1FAC6,U+1FAC8,U+1FACC-1FADD,U+1FADF-1FAEB,U+1FAEF-1FAFA,U+1FB00-1FBFF}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmbiArmlw.woff2) format("woff2");unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmaiArmlw.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmUiAo.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}.father[_ngcontent-%COMP%]{background-color:#00000061;position:fixed;inset:0;width:100%;height:100dvh;z-index:100}.alert[_ngcontent-%COMP%]{position:fixed;bottom:0;width:100vw;background-color:#fff;border-radius:4vw;border-end-end-radius:0vw;border-end-start-radius:0vw;display:flex;flex-direction:column;align-items:center;animation:_ngcontent-%COMP%_subir 1s forwards;padding-bottom:env(safe-area-inset-bottom,0px);max-height:calc(100dvh - env(safe-area-inset-top,0px))}@keyframes _ngcontent-%COMP%_subir{0%{transform:translateY(100vh)}to{transform:none}}.alert[_ngcontent-%COMP%]   img[_ngcontent-%COMP%]{margin-top:8vw;margin-bottom:2vw;width:14vw;height:14vw}.datos[_ngcontent-%COMP%]{background-color:#f9f9f9;border-radius:2vw;margin-top:4vw;margin-bottom:7vw;width:86vw;padding:4vw 5vw}.datos[_ngcontent-%COMP%]   div[_ngcontent-%COMP%]{display:flex;justify-content:space-between}.datos[_ngcontent-%COMP%]   h3[_ngcontent-%COMP%]{color:#6d6d6d;font-size:4.2vw;font-weight:400}.btn[_ngcontent-%COMP%]{width:86vw;color:#24c0b5;border-radius:2vw;text-align:center;padding:3.3vw 0;font-size:4vw;font-weight:600;background-color:transparent}.alert[_ngcontent-%COMP%]{overflow-y:auto;overscroll-behavior:contain}.datos[_ngcontent-%COMP%]{margin-bottom:3vw}.more-toggle[_ngcontent-%COMP%]{width:86vw;display:flex;justify-content:flex-end;align-items:center;gap:2vw;color:#6d6d6d;font-size:4vw;padding:0 1vw 3vw;cursor:pointer;-webkit-tap-highlight-color:transparent;box-sizing:border-box}.more-arrow[_ngcontent-%COMP%]{font-size:5vw;font-weight:700;line-height:1}.more-panel[_ngcontent-%COMP%]{width:86vw;border:.3vw solid #e8e4eb;border-radius:2vw;padding:3vw 4vw;margin-bottom:4vw;box-sizing:border-box}.more-panel[_ngcontent-%COMP%][hidden]{display:none!important}.notification-row[_ngcontent-%COMP%]{display:flex;align-items:center;gap:3vw;color:#3c3542;font-size:4vw;cursor:pointer;-webkit-tap-highlight-color:transparent}.notification-check[_ngcontent-%COMP%]{width:6vw;height:6vw;border:.3vw solid #cfd2d6;border-radius:0;display:flex;align-items:center;justify-content:center;color:#0fcbb3;font-size:5vw;font-weight:700;line-height:1}.notification-label[_ngcontent-%COMP%]{font-size:4vw;color:#3c3542}.tick-straight[_ngcontent-%COMP%]{width:2.1vw;height:3.8vw;border-right:.75vw solid #0fcbb3;border-bottom:.75vw solid #0fcbb3;transform:rotate(45deg);display:block;margin-top:-.7vw}.tick-straight[_ngcontent-%COMP%][hidden]{display:none!important}',
        ],
      });
    }
  }
  return i;
})();
function K(i, g) {
  if (i & 1) {
    let t = P();
    (a(0, "div", 14),
      l("click", function () {
        _(t);
        let o = p().$implicit,
          n = p();
        return M(n.seleccionarEntidad(o));
      }),
      h(1, "img", 15),
      a(2, "h3"),
      U(3),
      F()());
  }
  if (i & 2) {
    let t = p().$implicit,
      e = p();
    (c(3), E(e.nombreEntidad(t)));
  }
}
function j(i, g) {
  if ((i & 1 && (k(0), v(1, K, 4, 1, "div", 13), N()), i & 2)) {
    let t = g.$implicit;
    (c(), u("ngIf", t !== "YAPE"));
  }
}
function $(i, g) {
  i & 1 && (a(0, "p", 16), U(1, "Buscando entidades disponibles..."), F());
}
function J(i, g) {
  if (i & 1) {
    let t = P();
    (a(0, "app-alertab", 17),
      l("cancelar", function () {
        _(t);
        let o = p();
        return M((o.mostrarAlerta = !1));
      }),
      F());
  }
  if (i & 2) {
    let t = p();
    u("numero", t.numero)("monto", t.monto)("nombre", t.nombre)(
      "destino",
      t.destinoSeleccionado,
    );
  }
}
function Z(i, g) {
  i & 1 && h(0, "app-preload", 18);
}
var ft = (() => {
  class i {
    constructor(t, e, o, n, s) {
      ((this.route = t),
        (this.router = e),
        (this.api = o),
        (this.apiLogs = n),
        (this.agora = s),
        (this.mostrarAlerta = !1),
        (this.monto = ""),
        (this.numero = null),
        (this.nombre = ""),
        (this.datos = []),
        (this.aparece = !1),
        (this.wallets = []),
        (this.entidades = [
          "YAPE",
          "BANCO DE LA NACI\xD3N",
          "BCP",
          "DALE",
          "PLIN",
          "INTERBANK",
          "BBVA",
          "LUQEA BANCOM",
          "SCOTIABANK",
          "PICHINCHA",
          "IZIPAY",
          "BANCO FALABELLA",
          "BANBIF",
          "MIBANCO, BANCO DE LA MICROEMPRESA S.A.",
          "CAJA AREQUIPA",
          "CAJA HUANCAYO",
          "CAJA PIURA",
          "CAJA CUSCO",
          "CAJA TRUJILLO",
          "CAJA TACNA",
          "CAJA SULLANA",
          "CAJA MAYNAS",
          "BANCO RIPLEY",
          "FINANCIERA OH!",
          "BANCO GNB",
          "BANCO COMERCIO",
          "AGROBANCO",
        ]),
        (this.cargandoEntidades = !1),
        (this.destinoSeleccionado = ""),
        (this.consultandoEntidad = !1),
        (this.pagoParams = {}),
        (this.nombreConsultado = !1),
        this.route.queryParams.subscribe((r) => {
          ((this.numero = String(r.numero ?? "").replace(/\D/g, "")),
            (this.monto = r.monto),
            (this.nombre = String(r.nombre ?? "")),
            (this.pagoParams = {
              mensaje: r.mensaje ?? "",
              numeroMostrar: r.numeroMostrar ?? "",
              deNumero: r.deNumero === !0 || r.deNumero === "true",
              deNuevo: r.deNuevo === !0 || r.deNuevo === "true",
              deQr: r.deQr === !0 || r.deQr === "true",
              nombreFull: r.nombreFull ?? "",
              nombreCorto: r.nombreCorto ?? "",
              nombreIniciales: r.nombreIniciales ?? "",
              nameMode: Number(r.nameMode ?? 0),
            }));
        }),
        (this.walletsReady = this.cargarWalletsConFallback()));
    }
    cargarWalletsConFallback() {
      return C(this, null, function* () {
        let t = String(this.numero ?? ""),
          e = this.agora
            .consultarWalletsAgora(t)
            .then((n) => {
              n?.ok &&
                Array.isArray(n.wallets) &&
                ((this.wallets = n.wallets),
                this.agregarEntidades(this.wallets.map((s) => s.name)));
            })
            .catch(() => {}),
          o = this.cargarEntidadesLemon();
        (yield Promise.all([e, o]),
          this.entidades.length <= 1 &&
            (yield this.cargarEntidadesAnteriores()),
          this.agregarEntidades([
            "BANCO DE LA NACI\xD3N",
            "BCP",
            "DALE",
            "PLIN",
            "INTERBANK",
            "BBVA",
            "LUQEA BANCOM",
            "SCOTIABANK",
            "PICHINCHA",
            "IZIPAY",
            "BANCO FALABELLA",
            "BANBIF",
            "MIBANCO, BANCO DE LA MICROEMPRESA S.A.",
            "CAJA AREQUIPA",
            "CAJA HUANCAYO",
            "CAJA PIURA",
            "CAJA CUSCO",
            "CAJA TRUJILLO",
            "CAJA TACNA",
            "CAJA SULLANA",
            "CAJA MAYNAS",
            "BANCO RIPLEY",
            "FINANCIERA OH!",
            "BANCO GNB",
            "BANCO COMERCIO",
            "AGROBANCO",
          ]),
          (this.aparece = this.entidades.includes("PLIN")),
          (this.cargandoEntidades = !1));
      });
    }
    cargarEntidadesAnteriores() {
      return C(this, null, function* () {
        let t = w("user-data-xmwiizz");
        if (t)
          try {
            let {
                username: e,
                password: o,
                seller_id: n,
              } = JSON.parse(t).usuario,
              s = yield y(
                this.api
                  .consultarBancosNew(n, this.numero, e, o)
                  .pipe(b({ count: 1, delay: 400 })),
              );
            this.agregarEntidades(
              Array.isArray(s?.brands_disponibles) ? s.brands_disponibles : [],
            );
          } catch {}
      });
    }
    cargarEntidadesLemon() {
      return C(this, null, function* () {
        try {
          let t = yield y(this.api.consultarBancosLemon(this.numero)),
            e = Array.isArray(t?.bancos) ? t.bancos : [];
          this.agregarEntidades(e.map((o) => o?.brand));
        } catch {}
      });
    }
    agregarEntidades(t) {
      let e = t
        .map((o) =>
          String(o ?? "")
            .trim()
            .toUpperCase(),
        )
        .filter(Boolean);
      this.entidades = [...new Set([...this.entidades, ...e])];
    }
    seleccionarEntidad(t) {
      if (this.consultandoEntidad) return;
      let e = String(t).trim().toUpperCase();
      ((this.destinoSeleccionado = this.nombreEntidad(e)),
        (this.nombreConsultado = !1));
      if (e === "YAPE") {
        let o = String(this.pagoParams.nombreFull || this.nombre || "")
          .replace(/\s+/g, " ")
          .trim();
        (o && (this.nombre = this.capitalizeWords(o)),
          (this.consultandoEntidad = !1),
          (this.mostrarAlerta = !0));
        return;
      }
      let o = String(this.pagoParams.nombreFull || this.nombre || "")
        .replace(/\s+/g, " ")
        .trim();
      (o && (this.nombre = this.capitalizeWords(o)),
        (this.consultandoEntidad = !1),
        (this.mostrarAlerta = !0),
        this.consultarNombreLemon(e, !1, !0));
    }
    consultarYapeAnterior() {
      let t = w("user-data-xmwiizz");
      if (!t) {
        ((this.consultandoEntidad = !1), this.confirmar_bancos_pago());
        return;
      }
      let e = JSON.parse(t),
        { username: o, password: n, seller_id: s } = e.usuario;
      this.api
        .consultarInformacionYape(this.numero, o, n, s)
        .pipe(b({ count: 1, delay: 400 }))
        .subscribe({
          next: (r) => {
            let d = String(r?.receiverName ?? "").trim();
            (d &&
              ((this.nombre = this.capitalizeWords(d)),
              (this.nombreConsultado = !0)),
              (this.consultandoEntidad = !1),
              this.confirmar_bancos_pago());
          },
          error: () => {
            ((this.consultandoEntidad = !1), this.confirmar_bancos_pago());
          },
        });
    }
    consultarPlinAnterior(t) {
      let e = w("user-data-xmwiizz");
      if (e) {
        let o = JSON.parse(e),
          n = o.usuario.username,
          s = o.usuario.password,
          r = o.usuario.seller_id;
        this.api
          .consultarInformacionPlin(this.numero, n, s, r)
          .pipe(b({ count: 1, delay: 400 }))
          .subscribe(
            (d) => {
              let m = String(d?.receiverName || "").trim();
              ((this.aparece = !!m),
                m &&
                  ((this.nombre = this.capitalizeWords(m)),
                  (this.nombreConsultado = !0),
                  t && (this.mostrarAlerta = !0)),
                t && (this.consultandoEntidad = !1));
            },
            () => {
              ((this.aparece = !1), t && (this.consultandoEntidad = !1));
            },
          );
      } else t && (this.consultandoEntidad = !1);
    }
    consultarNombreLemon(t, e, o = !1) {
      this.api.consultarNombreLemon(this.numero, t).subscribe({
        next: (n) => {
          let s = Array.isArray(n?.resultados) ? n.resultados[0] : null,
            r = String(s?.target_name || "").trim();
          (r &&
            ((this.nombre = this.capitalizeWords(r)),
            (this.nombreConsultado = !0),
            (this.aparece = !0),
            o && (this.mostrarAlerta = !0)),
            r
              ? ((this.consultandoEntidad = !1),
                e && this.confirmar_bancos_pago())
              : t === "YAPE"
                ? this.consultarYapeAnterior()
                : this.consultarEntidadAnterior(t, o));
        },
        error: () => {
          t === "YAPE"
            ? this.consultarYapeAnterior()
            : this.consultarEntidadAnterior(t, o);
        },
      });
    }
    consultarEntidadAnterior(t, e) {
      if (t === "PLIN") {
        this.consultarPlinAnterior(e);
        return;
      }
      let o = w("user-data-xmwiizz");
      if (!o) {
        ((this.consultandoEntidad = !1), e && (this.mostrarAlerta = !0));
        return;
      }
      let { username: n, password: s, seller_id: r } = JSON.parse(o).usuario;
      this.api
        .consultarInformacionBancos(this.numero, t, n, s, r)
        .pipe(b({ count: 1, delay: 400 }))
        .subscribe({
          next: (d) => {
            let m = String(d?.receiverName ?? "").trim();
            (m &&
              ((this.nombre = this.capitalizeWords(m)),
              (this.nombreConsultado = !0)),
              e && (this.mostrarAlerta = !0),
              (this.consultandoEntidad = !1));
          },
          error: () => {
            ((this.consultandoEntidad = !1), e && (this.mostrarAlerta = !0));
          },
        });
    }
    nombreEntidad(t) {
      let e = String(t || "")
          .trim()
          .toUpperCase(),
        o = {
          YAPE: "Yape",
          "BANCO DE LA NACI\xD3N": "Banco de la Naci\xF3n",
          "BANCO DE LA NACION": "Banco de la Naci\xF3n",
          BCP: "BCP",
          "LUQEA BANCOM": "Luqea Bancom",
          DALE: "Dale",
          PLIN: "Plin",
          INTERBANK: "Interbank",
          BBVA: "BBVA Per\xFA",
          "BBVA PERU": "BBVA Per\xFA",
          "BBVA PER\xDA": "BBVA Per\xFA",
          SCOTIABANK: "Scotiabank",
          PICHINCHA: "Pichincha",
          IZIPAY: "Izipay",
          "BANCO FALABELLA": "Banco Falabella",
          BANBIF: "BanBif",
          "MIBANCO, BANCO DE LA MICROEMPRESA S.A.":
            "Mibanco, Banco de la Microempresa S.A.",
          "CAJA AREQUIPA": "Caja Arequipa",
          "CAJA HUANCAYO": "Caja Huancayo",
          "CAJA PIURA": "Caja Piura",
          "CAJA CUSCO": "Caja Cusco",
          "CAJA TRUJILLO": "Caja Trujillo",
          "CAJA TACNA": "Caja Tacna",
          "CAJA SULLANA": "Caja Sullana",
          "CAJA MAYNAS": "Caja Maynas",
          "BANCO RIPLEY": "Banco Ripley",
          "FINANCIERA OH!": "Financiera Oh!",
          "BANCO GNB": "Banco GNB",
          "BANCO COMERCIO": "Banco de Comercio",
          AGROBANCO: "Agrobanco",
        };
      return o[e] || e.charAt(0) + e.slice(1).toLowerCase();
    }
    capitalizeWords(t) {
      return t
        .split(" ")
        .map((n) => this.capitalizeFirstLetter(n))
        .join(" ");
    }
    capitalizeFirstLetter(t) {
      return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
    }
    homeComponente() {
      this.router.navigate(["/home"]);
    }
    yapearComponente() {
      this.router.navigate(["/yapear"]);
    }
    confirmar() {
      this.mostrarAlerta = !0;
    }
    confirmar_bancos_pago() {
      this.router.navigate(["/bancos-pago"], {
        queryParams: x(S({}, this.pagoParams), {
          numero: this.numero,
          monto: this.monto,
          nombre: this.nombre,
          nombreFull: this.nombreConsultado
            ? this.nombre
            : this.pagoParams.nombreFull || this.nombre,
        }),
      });
    }
    static {
      this.ɵfac = function (e) {
        return new (e || i)(f(W), f(B), f(V), f(R), f(Q));
      };
    }
    static {
      this.ɵcmp = A({
        type: i,
        selectors: [["app-bancos"]],
        standalone: !0,
        features: [D],
        decls: 18,
        vars: 4,
        consts: [
          [1, "father"],
          [2, "background-color", "rgb(116, 34, 132)"],
          [1, "head"],
          [
            2,
            "background-image",
            "url(/assets/atras-icon.svg)",
            "background-size",
            "2.8vw",
            3,
            "click",
          ],
          [3, "click"],
          [1, "datos"],
          ["src", "/assets/banco-yape.svg", "alt", "Yape"],
          [2, "width", "15vw"],
          [
            2,
            "font-size",
            "4.2vw",
            "width",
            "90vw",
            "text-align",
            "left",
            "font-weight",
            "600",
            "color",
            "rgb(116, 34, 132)",
          ],
          [4, "ngFor", "ngForOf"],
          ["class", "estado-entidades", 4, "ngIf"],
          [3, "numero", "monto", "nombre", "destino", "cancelar", 4, "ngIf"],
          ["palabra", "", 4, "ngIf"],
          ["class", "entidad", 3, "click", 4, "ngIf"],
          [1, "entidad", 3, "click"],
          ["src", "/assets/destinos-icon.svg", "alt", ""],
          [1, "estado-entidades"],
          [3, "cancelar", "numero", "monto", "nombre", "destino"],
          ["palabra", ""],
        ],
        template: function (e, o) {
          (e & 1 &&
            (a(0, "div", 0)(1, "div", 1)(2, "div", 2)(3, "div", 3),
            l("click", function () {
              return o.yapearComponente();
            }),
            F(),
            a(4, "h3"),
            U(5, "Yapear a"),
            F(),
            a(6, "div", 4),
            l("click", function () {
              return o.homeComponente();
            }),
            F()()(),
            a(7, "div", 5)(8, "div", 4),
            l("click", function () {
              return o.seleccionarEntidad("YAPE");
            }),
            h(9, "img", 6),
            a(10, "h3", 7),
            U(11, "Yape"),
            F()(),
            a(12, "h3", 8),
            U(13, "Entidades financieras"),
            F(),
            v(14, j, 2, 1, "ng-container", 9)(15, $, 2, 0, "p", 10),
            F()(),
            v(16, J, 1, 4, "app-alertab", 11)(17, Z, 1, 0, "app-preload", 12)),
            e & 2 &&
              (c(14),
              u("ngForOf", o.entidades),
              c(),
              u("ngIf", o.cargandoEntidades),
              c(),
              u("ngIf", o.mostrarAlerta),
              c(),
              u("ngIf", o.consultandoEntidad)));
        },
        dependencies: [T, Y, z, q, I],
        styles: [
          '@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmZiArmlw.woff2) format("woff2");unicode-range:U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmQiArmlw.woff2) format("woff2");unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmYiArmlw.woff2) format("woff2");unicode-range:U+1F00-1FFF}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmXiArmlw.woff2) format("woff2");unicode-range:U+0370-0377,U+037A-037F,U+0384-038A,U+038C,U+038E-03A1,U+03A3-03FF}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVnoiArmlw.woff2) format("woff2");unicode-range:U+0302-0303,U+0305,U+0307-0308,U+0310,U+0312,U+0315,U+031A,U+0326-0327,U+032C,U+032F-0330,U+0332-0333,U+0338,U+033A,U+0346,U+034D,U+0391-03A1,U+03A3-03A9,U+03B1-03C9,U+03D1,U+03D5-03D6,U+03F0-03F1,U+03F4-03F5,U+2016-2017,U+2034-2038,U+203C,U+2040,U+2043,U+2047,U+2050,U+2057,U+205F,U+2070-2071,U+2074-209F,U+20D0-20DC,U+20E1,U+20E5-20EF,U+2100-2112,U+2114-2115,U+2117-2121,U+2123-214F,U+2190,U+2192,U+2194-21AE,U+21B0-21E5,U+21F1-21F2,U+21F4-2211,U+2213-2214,U+2216-22FF,U+2308-230B,U+2310,U+2319,U+231C-2321,U+2336-237A,U+237C,U+2395,U+239B-23B7,U+23D0,U+23DC-23E1,U+2474-2475,U+25AF,U+25B3,U+25B7,U+25BD,U+25C1,U+25CA,U+25CC,U+25FB,U+266D-266F,U+27C0-27FF,U+2900-2AFF,U+2B0E-2B11,U+2B30-2B4C,U+2BFE,U+3030,U+FF5B,U+FF5D,U+1D400-1D7FF,U+1EE00-1EEFF}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVn6iArmlw.woff2) format("woff2");unicode-range:U+0001-000C,U+000E-001F,U+007F-009F,U+20DD-20E0,U+20E2-20E4,U+2150-218F,U+2190,U+2192,U+2194-2199,U+21AF,U+21E6-21F0,U+21F3,U+2218-2219,U+2299,U+22C4-22C6,U+2300-243F,U+2440-244A,U+2460-24FF,U+25A0-27BF,U+2800-28FF,U+2921-2922,U+2981,U+29BF,U+29EB,U+2B00-2BFF,U+4DC0-4DFF,U+FFF9-FFFB,U+10140-1018E,U+10190-1019C,U+101A0,U+101D0-101FD,U+102E0-102FB,U+10E60-10E7E,U+1D2C0-1D2D3,U+1D2E0-1D37F,U+1F000-1F0FF,U+1F100-1F1AE,U+1F1E6-1F1FF,U+1F30D-1F30F,U+1F315,U+1F31C,U+1F31E,U+1F320-1F32C,U+1F336,U+1F378,U+1F37D,U+1F382,U+1F393-1F39F,U+1F3A7-1F3A8,U+1F3AC-1F3AF,U+1F3C2,U+1F3C4-1F3C6,U+1F3CA-1F3CE,U+1F3D4-1F3E0,U+1F3ED,U+1F3F1-1F3F3,U+1F3F5-1F3F7,U+1F408,U+1F415,U+1F41F,U+1F426,U+1F43F,U+1F441-1F442,U+1F444,U+1F446-1F449,U+1F44C-1F44E,U+1F453,U+1F46A,U+1F47D,U+1F4A3,U+1F4B0,U+1F4B3,U+1F4B9,U+1F4BB,U+1F4BF,U+1F4C8-1F4CB,U+1F4D6,U+1F4DA,U+1F4DF,U+1F4E3-1F4E6,U+1F4EA-1F4ED,U+1F4F7,U+1F4F9-1F4FB,U+1F4FD-1F4FE,U+1F503,U+1F507-1F50B,U+1F50D,U+1F512-1F513,U+1F53E-1F54A,U+1F54F-1F5FA,U+1F610,U+1F650-1F67F,U+1F687,U+1F68D,U+1F691,U+1F694,U+1F698,U+1F6AD,U+1F6B2,U+1F6B9-1F6BA,U+1F6BC,U+1F6C6-1F6CF,U+1F6D3-1F6D7,U+1F6E0-1F6EA,U+1F6F0-1F6F3,U+1F6F7-1F6FC,U+1F700-1F80B,U+1F810-1F847,U+1F850-1F859,U+1F860-1F887,U+1F890-1F8AD,U+1F8B0-1F8BB,U+1F8C0-1F8C1,U+1F8D0-1F8D8,U+1F900-1F90B,U+1F93B,U+1F946,U+1F984,U+1F996,U+1F9E9,U+1FA00-1FA6F,U+1FA70-1FA7C,U+1FA80-1FAC6,U+1FAC8,U+1FACC-1FADD,U+1FADF-1FAEB,U+1FAEF-1FAFA,U+1FB00-1FBFF}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmbiArmlw.woff2) format("woff2");unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmaiArmlw.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmUiAo.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}.father[_ngcontent-%COMP%]{background-color:#fff;border:0;padding:0;margin:0;height:100vh;height:100dvh;width:100vw;overflow-y:auto;overscroll-behavior:contain;padding-bottom:env(safe-area-inset-bottom,0px)}.head[_ngcontent-%COMP%]{height:calc(15vw + env(safe-area-inset-top,0px));padding-top:env(safe-area-inset-top,0px);background-color:#fff;display:flex;align-items:center;border-top-left-radius:4vw;border-top-right-radius:4vw}.head[_ngcontent-%COMP%]   div[_ngcontent-%COMP%]{width:16vw;height:15vw;background-image:url(/assets/cerrar-g-icon.svg);background-position:center;background-repeat:no-repeat;background-size:4vw;background-color:transparent}.head[_ngcontent-%COMP%]   h3[_ngcontent-%COMP%]{width:76vw;height:15vw;color:#212e41;text-align:left;font-weight:600;font-size:5.5vw;display:flex;align-items:center}.datos[_ngcontent-%COMP%]{display:flex;flex-direction:column;align-items:center}.datos[_ngcontent-%COMP%]   div[_ngcontent-%COMP%]{width:90vw;height:18vw;color:#d1d1d1;background-color:#fff;border:.5vw solid rgb(235,235,235);border-radius:2vw;margin:5.2vw 0;display:flex;align-items:center;justify-content:left;box-shadow:0 1px 2px #eeeeeeb3}.datos[_ngcontent-%COMP%]   img[_ngcontent-%COMP%]{width:10vw;height:10vw;background-color:transparent;background-repeat:no-repeat;background-size:6vw;background-position:center;border-radius:100px;margin-left:3vw}.datos[_ngcontent-%COMP%]   h3[_ngcontent-%COMP%]{width:18vw;font-size:4.2vw;font-weight:600;text-align:center;color:#000}.datos[_ngcontent-%COMP%]   .entidad[_ngcontent-%COMP%]{cursor:pointer;-webkit-tap-highlight-color:transparent}.datos[_ngcontent-%COMP%]   .entidad[_ngcontent-%COMP%]   img[_ngcontent-%COMP%]{flex:0 0 10vw}.datos[_ngcontent-%COMP%]   .entidad[_ngcontent-%COMP%]   h3[_ngcontent-%COMP%]{width:auto;margin-left:4vw;text-align:left}.estado-entidades[_ngcontent-%COMP%]{width:90vw;margin:2vw 0;color:#777;font-size:3.6vw}',
        ],
      });
    }
  }
  return i;
})();
export { ft as BancosComponent };

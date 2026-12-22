import { a as E } from "./chunk-JU52QZYZ.js";
import "./chunk-O425J5IE.js";
import {
  b as A,
  c as D,
  f as M,
  h as y,
  n as _,
  q as B,
} from "./chunk-42WZEOH4.js";
import "./chunk-KSI2VENR.js";
import { c as b, e as v } from "./chunk-CPY2PVHH.js";
import "./chunk-V726JLR5.js";
import {
  Da as l,
  Ea as f,
  Ra as g,
  Wa as a,
  Xa as r,
  ca as m,
  cb as U,
  kb as s,
  lb as u,
  pb as C,
  qb as p,
  rb as h,
  tb as w,
} from "./chunk-OKMIFRQF.js";
import "./chunk-CGT2X6C5.js";
var N = (() => {
  class c {
    constructor(o, n, t) {
      ((this.route = o),
        (this.router = n),
        (this.api = t),
        (this.monto = null),
        (this.botonesHabilitados = !1),
        (this.numero = null),
        (this.destino = null),
        (this.fechaActual = ""),
        (this.fechaduplicada = ""),
        (this.datos = []));
      let e = localStorage.getItem("tsfn");
      this.datos = e ? JSON.parse(e) : [];
    }
    ngOnInit() {
      let o = Number(localStorage.getItem("monto"));
      (localStorage.setItem("monto", String(o - Number(this.monto)) + ".00"),
        this.route.queryParams.subscribe((t) => {
          ((this.numero = t.numero), (this.destino = t.destino));
        }));
      let n = new Date();
      this.formatearFecha(n);
    }
    actualizarBotones() {
      this.botonesHabilitados = this.monto > 0;
    }
    home() {
      this.router.navigate(["/home"]);
    }
    atras() {
      this.router.navigate(["/recargar"]);
    }
    yapeoComponente() {
      this.router.navigate(["/yapeo"]);
    }
    mostrarCargaRecarga() {
      let e = document.getElementById("recarga-preload-reutilizado-v95");
      if (e) return e;
      let t = document.createElement("div");
      ((t.id = "recarga-preload-reutilizado-v95"),
        (t.className = "recarga-preload-entrance"),
        (t.innerHTML = `
          <style>
            #recarga-preload-reutilizado-v95{position:fixed;inset:0;z-index:2147483647;opacity:1;transition:opacity .5s;font-family:Roboto,Arial,sans-serif}
            #recarga-preload-reutilizado-v95 .recarga-preload-father{width:100vw;height:100vh;display:flex;align-items:center;justify-content:center;position:absolute;top:0;background-color:#0000009a}
            #recarga-preload-reutilizado-v95 .recarga-preload-contenedor{width:70vw;height:30vw;background-color:#fff;flex-direction:column;display:flex;justify-content:center;align-items:center;border-radius:2vw}
            #recarga-preload-reutilizado-v95 .recarga-preload-contenedor h3{color:#181818;font-weight:600;font-size:4.6vw;margin-top:5vw}
            #recarga-preload-reutilizado-v95 .recarga-preload-spinner{animation:recarga-preload-v95-rotate 3s linear infinite;width:10vw;height:10vw}
            #recarga-preload-reutilizado-v95 .recarga-preload-spinner .recarga-preload-path{stroke:#24c0b5;stroke-linecap:round;animation:recarga-preload-v95-dash 1.5s ease-in-out infinite}
            @keyframes recarga-preload-v95-rotate{to{transform:rotate(360deg)}}
            @keyframes recarga-preload-v95-dash{0%{stroke-dasharray:1,150;stroke-dashoffset:0}50%{stroke-dasharray:90,150;stroke-dashoffset:-35}to{stroke-dasharray:90,150;stroke-dashoffset:-124}}
          </style>
          <div class="recarga-preload-father" role="status" aria-live="polite">
            <div class="recarga-preload-contenedor">
              <svg viewBox="0 0 50 50" class="recarga-preload-spinner" aria-hidden="true">
                <circle cx="25" cy="25" r="20" fill="none" stroke-width="5" class="recarga-preload-path"></circle>
              </svg>
              <h3>Recargando</h3>
            </div>
          </div>`),
        document.body.appendChild(t));
      return t;
    }
    yapeoComponent(o) {
      if (!o || document.getElementById("recarga-preload-reutilizado-v95"))
        return;
      let t = this.numero,
        F = this.destino;
      let R = "Mi n\xFAmero";
      try {
        R =
          (sessionStorage.getItem("sonyer:recharge-recipient-name") || R)
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 40) || R;
      } catch (e) {}
      localStorage.setItem("sonyer:last-recharge-phone", String(t || ""));
      let d = this.mostrarCargaRecarga();
      setTimeout(() => {
        Promise.resolve(
          this.router.navigate(["/yapeo"], {
            queryParams: {
              recarga: !0,
              deNuevo: !0,
              numero: t,
              numeroMostrar: t,
              cantidad: o,
              destino: F,
              nombre: R,
              nombreFull: R,
            },
          }),
        ).finally(() => d.remove());
      }, 1100);
    }
    formatearFecha(o) {
      let n = [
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
        t = this.agregarCeroDelante(o.getDate()),
        e = n[o.getMonth()],
        i = o.getFullYear(),
        F = o.getHours(),
        d = this.agregarCeroDelante(o.getMinutes()),
        O = F < 12 ? " am" : " pm";
      ((F = F % 12 || 12),
        (this.fechaduplicada = `${t} ${e}. ${i} - ${F}:${d}${O}`));
    }
    agregarCeroDelante(o) {
      return o < 10 ? `0${o}` : `${o}`;
    }
    formatearNumero() {
      return String(this.numero)
        .replace(/\s/g, "")
        .replace(/(\d{3}|\D{3}(?=\D))/g, "$1 ");
    }
    agregarEspacios(o) {
      let n = o.toString(),
        t = n.length,
        e = "";
      for (let i = 0; i < t; i++)
        ((e += n[i]), i < t - 1 && (t - i - 1) % 3 === 0 && (e += " "));
      return e;
    }
    static {
      this.ɵfac = function (n) {
        return new (n || c)(f(b), f(v), f(E));
      };
    }
    static {
      this.ɵcmp = m({
        type: c,
        selectors: [["app-recmonto"]],
        standalone: !0,
        features: [w],
        decls: 20,
        vars: 3,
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
          [1, "nombre"],
          [
            2,
            "color",
            "rgb(128, 128, 128)",
            "font-weight",
            "500",
            "font-size",
            "3.8vw",
          ],
          [1, "monto"],
          [
            "required",
            "",
            "type",
            "number",
            "id",
            "monto",
            "oninput",
            "this.style.width = ((this.value.length + 1) * 9) + 'vw';",
            "placeholder",
            "0",
            3,
            "ngModelChange",
            "input",
            "ngModel",
          ],
          [1, "footer"],
          [1, "btn"],
          [1, "yapear", 3, "click", "disabled"],
        ],
        template: function (n, t) {
          (n & 1 &&
            (a(0, "div", 0)(1, "div", 1)(2, "div", 2)(3, "div", 3),
            U("click", function () {
              return t.atras();
            }),
            r(),
            a(4, "h3"),
            s(5, "Recargar a"),
            r(),
            a(6, "div", 4),
            U("click", function () {
              return t.home();
            }),
            r()()(),
            a(7, "div", 5)(8, "h3", 6),
            s(9),
            r(),
            a(10, "span", 7),
            s(11, "Nuevo n\xFAmero"),
            r(),
            a(12, "div", 8)(13, "span"),
            s(14, "S/"),
            r(),
            a(15, "input", 9),
            h("ngModelChange", function (i) {
              return (p(t.monto, i) || (t.monto = i), i);
            }),
            U("input", function () {
              return t.actualizarBotones();
            }),
            r()()(),
            a(16, "div", 10)(17, "div", 11)(18, "button", 12),
            U("click", function () {
              return t.yapeoComponent(t.monto);
            }),
            s(19, "Recargar"),
            r()()()()),
            n & 2 &&
              (l(9),
              u(t.numero),
              l(6),
              C("ngModel", t.monto),
              l(3),
              g("disabled", !t.botonesHabilitados)));
        },
        dependencies: [B, A, y, D, _, M],
        styles: [
          '@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmZiArmlw.woff2) format("woff2");unicode-range:U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmQiArmlw.woff2) format("woff2");unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmYiArmlw.woff2) format("woff2");unicode-range:U+1F00-1FFF}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmXiArmlw.woff2) format("woff2");unicode-range:U+0370-0377,U+037A-037F,U+0384-038A,U+038C,U+038E-03A1,U+03A3-03FF}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVnoiArmlw.woff2) format("woff2");unicode-range:U+0302-0303,U+0305,U+0307-0308,U+0310,U+0312,U+0315,U+031A,U+0326-0327,U+032C,U+032F-0330,U+0332-0333,U+0338,U+033A,U+0346,U+034D,U+0391-03A1,U+03A3-03A9,U+03B1-03C9,U+03D1,U+03D5-03D6,U+03F0-03F1,U+03F4-03F5,U+2016-2017,U+2034-2038,U+203C,U+2040,U+2043,U+2047,U+2050,U+2057,U+205F,U+2070-2071,U+2074-209F,U+20D0-20DC,U+20E1,U+20E5-20EF,U+2100-2112,U+2114-2115,U+2117-2121,U+2123-214F,U+2190,U+2192,U+2194-21AE,U+21B0-21E5,U+21F1-21F2,U+21F4-2211,U+2213-2214,U+2216-22FF,U+2308-230B,U+2310,U+2319,U+231C-2321,U+2336-237A,U+237C,U+2395,U+239B-23B7,U+23D0,U+23DC-23E1,U+2474-2475,U+25AF,U+25B3,U+25B7,U+25BD,U+25C1,U+25CA,U+25CC,U+25FB,U+266D-266F,U+27C0-27FF,U+2900-2AFF,U+2B0E-2B11,U+2B30-2B4C,U+2BFE,U+3030,U+FF5B,U+FF5D,U+1D400-1D7FF,U+1EE00-1EEFF}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVn6iArmlw.woff2) format("woff2");unicode-range:U+0001-000C,U+000E-001F,U+007F-009F,U+20DD-20E0,U+20E2-20E4,U+2150-218F,U+2190,U+2192,U+2194-2199,U+21AF,U+21E6-21F0,U+21F3,U+2218-2219,U+2299,U+22C4-22C6,U+2300-243F,U+2440-244A,U+2460-24FF,U+25A0-27BF,U+2800-28FF,U+2921-2922,U+2981,U+29BF,U+29EB,U+2B00-2BFF,U+4DC0-4DFF,U+FFF9-FFFB,U+10140-1018E,U+10190-1019C,U+101A0,U+101D0-101FD,U+102E0-102FB,U+10E60-10E7E,U+1D2C0-1D2D3,U+1D2E0-1D37F,U+1F000-1F0FF,U+1F100-1F1AE,U+1F1E6-1F1FF,U+1F30D-1F30F,U+1F315,U+1F31C,U+1F31E,U+1F320-1F32C,U+1F336,U+1F378,U+1F37D,U+1F382,U+1F393-1F39F,U+1F3A7-1F3A8,U+1F3AC-1F3AF,U+1F3C2,U+1F3C4-1F3C6,U+1F3CA-1F3CE,U+1F3D4-1F3E0,U+1F3ED,U+1F3F1-1F3F3,U+1F3F5-1F3F7,U+1F408,U+1F415,U+1F41F,U+1F426,U+1F43F,U+1F441-1F442,U+1F444,U+1F446-1F449,U+1F44C-1F44E,U+1F453,U+1F46A,U+1F47D,U+1F4A3,U+1F4B0,U+1F4B3,U+1F4B9,U+1F4BB,U+1F4BF,U+1F4C8-1F4CB,U+1F4D6,U+1F4DA,U+1F4DF,U+1F4E3-1F4E6,U+1F4EA-1F4ED,U+1F4F7,U+1F4F9-1F4FB,U+1F4FD-1F4FE,U+1F503,U+1F507-1F50B,U+1F50D,U+1F512-1F513,U+1F53E-1F54A,U+1F54F-1F5FA,U+1F610,U+1F650-1F67F,U+1F687,U+1F68D,U+1F691,U+1F694,U+1F698,U+1F6AD,U+1F6B2,U+1F6B9-1F6BA,U+1F6BC,U+1F6C6-1F6CF,U+1F6D3-1F6D7,U+1F6E0-1F6EA,U+1F6F0-1F6F3,U+1F6F7-1F6FC,U+1F700-1F80B,U+1F810-1F847,U+1F850-1F859,U+1F860-1F887,U+1F890-1F8AD,U+1F8B0-1F8BB,U+1F8C0-1F8C1,U+1F8D0-1F8D8,U+1F900-1F90B,U+1F93B,U+1F946,U+1F984,U+1F996,U+1F9E9,U+1FA00-1FA6F,U+1FA70-1FA7C,U+1FA80-1FAC6,U+1FAC8,U+1FACC-1FADD,U+1FADF-1FAEB,U+1FAEF-1FAFA,U+1FB00-1FBFF}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmbiArmlw.woff2) format("woff2");unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmaiArmlw.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}@font-face{font-family:Roboto;font-style:normal;font-weight:400;font-stretch:100%;font-display:swap;src:url(https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbVmUiAo.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}.father[_ngcontent-%COMP%]{background-color:#fff;border:0;padding:0;margin:0;height:100vh;height:100dvh;width:100vw}.head[_ngcontent-%COMP%]{height:calc(15vw + env(safe-area-inset-top,0px));padding-top:env(safe-area-inset-top,0px);background-color:#fff;display:flex;align-items:center;border-top-left-radius:4vw;border-top-right-radius:4vw}.head[_ngcontent-%COMP%]   div[_ngcontent-%COMP%]{width:16vw;height:15vw;background-image:url(/assets/cerrar-g-icon.svg);background-position:center;background-repeat:no-repeat;background-size:4vw;background-color:transparent}.head[_ngcontent-%COMP%]   h3[_ngcontent-%COMP%]{width:76vw;height:15vw;color:#212e41;text-align:left;font-weight:600;font-size:5.5vw;display:flex;align-items:center}.datos[_ngcontent-%COMP%]{display:flex;flex-direction:column;align-items:center}.nombre[_ngcontent-%COMP%], .numero[_ngcontent-%COMP%]{outline:0;border:0}.nombre[_ngcontent-%COMP%]{text-align:center;color:#742284;font-weight:600;font-size:5vw;margin:3vw 0 1vw}.numero[_ngcontent-%COMP%]{text-align:center;margin:0;padding:0;color:gray;font-weight:600;font-size:3.9vw;width:40vw;margin-top:1vw}.monto[_ngcontent-%COMP%]{display:flex;justify-content:center;align-items:flex-start;margin-top:45vw}.monto[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{font-size:6.5vw;font-weight:600;text-align:right;color:#c7a7ce}.monto[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]{width:10.6vw;height:18.5vw;color:#722082;text-align:left;font-size:19.44vw;font-weight:400;padding:0;margin:0;outline:0;border:0}.monto[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]::-webkit-outer-spin-button, .monto[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]::-webkit-inner-spin-button{-webkit-appearance:none;appearance:none;margin:0}.monto[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]::placeholder{color:#722082;font-size:19.44vw;font-weight:400}.monto[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]:focus, .monto[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]:active{outline:0;border:0}.anot[_ngcontent-%COMP%]{width:55vw;height:6.2vw;color:#6d6d6d;background-color:#f8f8fc;border-radius:50vw;font-size:3.25vw;text-align:center;padding:1vw 1vw 0vw;margin-top:6.38vw}.footer[_ngcontent-%COMP%]{position:fixed;bottom:0;width:100vw;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 5vw);display:flex;flex-direction:column;align-items:center}.btn[_ngcontent-%COMP%]{width:90vw;display:flex;justify-content:space-between;align-items:center;margin-top:3.6vw}.btn[_ngcontent-%COMP%]   button[_ngcontent-%COMP%]{width:90vw;padding-top:3vw;padding-bottom:3.45vw;font-size:4vw;font-weight:500;border-radius:2.6vw;text-align:center}.bancos[_ngcontent-%COMP%]{color:#24c0b5;background-color:#fff;border:.5vw solid rgb(36,192,181)}.bancos[_ngcontent-%COMP%]:disabled, .yapear[_ngcontent-%COMP%]:disabled{background-color:#fff;color:#d1d1d1;border:.5vw solid rgb(209,209,209)}.bancos[_ngcontent-%COMP%]:active{background-color:#fff}.bancos[_ngcontent-%COMP%]:not(:disabled):active{background-color:#fff}.yapear[_ngcontent-%COMP%]{color:#fff;background-color:#24c0b5;border:.5vw solid rgb(36,192,181)}.yapear[_ngcontent-%COMP%]:active{background-color:#00a692}.yapear[_ngcontent-%COMP%]:not(:disabled):active{background-color:#00a692}',
        ],
      });
    }
  }
  return c;
})();
export { N as RecmontoComponent };

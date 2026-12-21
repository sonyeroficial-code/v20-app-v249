import { a as lt, b as ct, c as yt } from "./chunk-P7IHZQYO.js";
import { a as Pt } from "./chunk-4VTIYX4K.js";
import { a as wt } from "./chunk-R2CWIRZ5.js";
import { a as gt } from "./chunk-3XU36L7K.js";
import { b as j, c as H } from "./chunk-L7ZFO3MM.js";
import { b as ft, d as xt, e as vt } from "./chunk-SPI2JIBE.js";
import { a as bt } from "./chunk-JU52QZYZ.js";
import { b as _t } from "./chunk-O425J5IE.js";
import { a as N, e as ut, i as B } from "./chunk-54T6QQR2.js";
import { a as Ct } from "./chunk-CN73YWMT.js";
import { a as D } from "./chunk-KSI2VENR.js";
import {
  a as st,
  b as pt,
  d as dt,
  e as Y,
  h as mt,
  i as ht,
} from "./chunk-CPY2PVHH.js";
import {
  i as nt,
  j as L,
  o as V,
  v as it,
  x as ot,
  y as at,
  z as rt,
} from "./chunk-V726JLR5.js";
import {
  $a as S,
  Da as s,
  Ea as b,
  Eb as et,
  Ha as $,
  Ia as K,
  Jb as F,
  Pa as C,
  Ra as p,
  Ta as P,
  V as R,
  Wa as i,
  Xa as o,
  Ya as m,
  Za as Q,
  _ as A,
  _a as X,
  ca as M,
  cb as u,
  db as h,
  h as W,
  i as q,
  j as x,
  k as G,
  kb as r,
  la as v,
  lb as f,
  ma as _,
  mb as E,
  n as J,
  na as w,
  nb as Z,
  oa as T,
  sb as tt,
  tb as O,
} from "./chunk-OKMIFRQF.js";
import { f as I } from "./chunk-CGT2X6C5.js";
try {
  Object.defineProperty(window, "__SONYER_READ_SECURE_SESSION__", {
    configurable: true,
    value: function () {
      try {
        var raw = N("user-data-xmwiizz");
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return null;
      }
    },
  });
  window.dispatchEvent(new CustomEvent("sonyer:secure-session-ready"));
} catch (_) {}
function Mt() {
  return () => Promise.resolve();
}
var St = (() => {
  class e {
    constructor() {
      ((this.nombre = "Nombre Apellido"),
        (this.monto = "0.00"),
        (this.reminder = !1),
        (this.expandido = !1),
        (this.visible = !1),
        (this.codigoSeguridad = ""),
        (this.touchStartY = 0));
    }
    get montoMostrar() {
      let t = Number(this.monto);
      return Number.isFinite(t)
        ? t.toLocaleString("es-PE", {
            minimumFractionDigits: Number.isInteger(t) ? 0 : 2,
            maximumFractionDigits: 2,
          })
        : this.monto;
    }
    expandir() {
      this.expandido = !this.expandido;
    }
    onTouchStart(t) {
      this.touchStartY = t.touches[0].clientY;
    }
    onTouchEnd(t) {
      let n = t.changedTouches[0].clientY;
      this.touchStartY - n > 50 && (this.visible = !1);
    }
    ngOnInit() {
      ((this.codigoSeguridad = this.generarCodigoSeguridad()),
        setTimeout(() => {
          (this.reproducirSonido(), (this.visible = !0));
        }, 10),
        setTimeout(() => {
          this.visible = !1;
        }, 5e3));
    }
    reproducirSonido() {
      new Audio("assets/sonido/sonido.mp3").play().catch(() => {});
    }
    generarCodigoSeguridad() {
      let t = new Uint16Array(1);
      return (crypto.getRandomValues(t), String(t[0] % 1e3).padStart(3, "0"));
    }
    static {
      this.ɵfac = function (n) {
        return new (n || e)();
      };
    }
    static {
      this.ɵcmp = M({
        type: e,
        selectors: [["app-notificacion-yape"]],
        inputs: { nombre: "nombre", monto: "monto", reminder: "reminder" },
        standalone: !0,
        features: [O],
        decls: 14,
        vars: 7,
        consts: [
          [
            "role",
            "status",
            "aria-live",
            "polite",
            1,
            "noti",
            3,
            "touchstart",
            "touchend",
          ],
          [1, "noti-card", 3, "click"],
          ["src", "/assets/LogoYapeCuadrado.svg", "alt", "", 1, "noti-icon"],
          [1, "noti-copy"],
          [1, "noti-heading"],
        ],
        template: function (n, a) {
          (n & 1 &&
            (i(0, "div", 0),
            u("touchstart", function (g) {
              return a.onTouchStart(g);
            })("touchend", function (g) {
              return a.onTouchEnd(g);
            }),
            i(1, "div", 1),
            u("click", function () {
              return a.expandir();
            }),
            m(2, "img", 2),
            i(3, "div", 3)(4, "div", 4)(5, "strong"),
            r(6, "Confirmaci\xF3n de pago"),
            o(),
            i(7, "time"),
            r(8, "Ahora"),
            o()(),
            i(9, "p"),
            r(10, "Yape! "),
            i(11, "span"),
            r(12),
            o(),
            r(13),
            o()()()()),
            n & 2 &&
              (P("visible", a.visible),
              s(),
              P("expandido", a.expandido),
              s(11),
              f(a.nombre),
              s(),
              Z(
                " te envi\xF3 un pago por S/",
                a.montoMostrar,
                ". El Cod. de seguridad es ",
                a.codigoSeguridad,
                "",
              )));
        },
        styles: [
          "[_nghost-%COMP%]{--notification-ink: #201b24;--notification-muted: #777078;--notification-surface: rgba(250, 248, 250, .97)}.noti[_ngcontent-%COMP%]{position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);left:0;z-index:99999;width:100%;padding:0 8px;display:flex;justify-content:center;opacity:0;pointer-events:none;transform:translateY(calc(-100% - env(safe-area-inset-top,0px) - 18px));transition:transform .34s cubic-bezier(.22,1,.36,1),opacity .22s ease}.noti.visible[_ngcontent-%COMP%]{opacity:1;pointer-events:auto;transform:translateY(0)}.noti-card[_ngcontent-%COMP%]{width:min(100%,520px);min-height:82px;padding:11px 13px;display:grid;grid-template-columns:48px minmax(0,1fr);align-items:center;gap:12px;border:1px solid rgba(69,54,71,.12);border-radius:19px;color:var(--notification-ink);background:var(--notification-surface);box-shadow:0 12px 32px #1e11223d,0 2px 7px #1e11221f;-webkit-backdrop-filter:blur(18px) saturate(1.15);backdrop-filter:blur(18px) saturate(1.15);cursor:pointer}.noti-icon[_ngcontent-%COMP%]{width:48px;height:48px;display:block;border-radius:10px;object-fit:cover;box-shadow:0 4px 10px #5419632e}.noti-copy[_ngcontent-%COMP%]{min-width:0;display:grid;gap:4px}.noti-heading[_ngcontent-%COMP%]{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;gap:10px}.noti-heading[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%]{overflow:hidden;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;line-height:1.15;text-overflow:ellipsis;white-space:nowrap}.noti-heading[_ngcontent-%COMP%]   time[_ngcontent-%COMP%]{color:var(--notification-muted);font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1}.noti-copy[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{display:-webkit-box;overflow:hidden;margin:0;color:#2b252d;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:400;line-height:1.22;-webkit-box-orient:vertical;-webkit-line-clamp:2}.noti-copy[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{font-weight:500}.noti-card.expandido[_ngcontent-%COMP%]   .noti-copy[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{display:block;overflow:visible}@media (max-width: 360px){.noti-card[_ngcontent-%COMP%]{grid-template-columns:43px minmax(0,1fr);gap:10px;min-height:76px}.noti-icon[_ngcontent-%COMP%]{width:43px;height:43px}.noti-copy[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{font-size:13px}}@media (prefers-reduced-motion: reduce){.noti[_ngcontent-%COMP%]{transition-duration:.01ms}}",
        ],
      });
    }
  }
  return e;
})();
function Ft(e, c) {
  if (
    (e & 1 && (i(0, "span"), r(1, " por "), i(2, "strong", 18), r(3), o()()),
    e & 2)
  ) {
    let t = h();
    (s(3), f(t.price));
  }
}
function Lt(e, c) {
  if ((e & 1 && (i(0, "span"), r(1), o()), e & 2)) {
    let t = h();
    (s(), E(" \xB7 ", t.category, ""));
  }
}
var Ot = (() => {
  class e {
    constructor() {
      ((this.vendorName = "Vendedor"),
        (this.title = "Servicio disponible"),
        (this.price = ""),
        (this.category = ""),
        (this.onDismiss = () => {}),
        (this.visible = !1),
        (this.expandido = !1),
        (this.touchStartY = 0));
    }
    ngOnInit() {
      (setTimeout(() => {
        (this.reproducirSonido(), (this.visible = !0));
      }, 10),
        setTimeout(() => {
          ((this.visible = !1), setTimeout(() => this.onDismiss(), 400));
        }, 6e3));
    }
    expandir() {
      this.expandido = !this.expandido;
    }
    cerrar() {
      ((this.visible = !1), setTimeout(() => this.onDismiss(), 400));
    }
    onTouchStart(t) {
      this.touchStartY = t.touches[0].clientY;
    }
    onTouchEnd(t) {
      this.touchStartY - t.changedTouches[0].clientY > 50 && this.cerrar();
    }
    reproducirSonido() {
      new Audio("assets/sonido/sonido.mp3").play().catch(() => {});
    }
    static {
      this.ɵfac = function (n) {
        return new (n || e)();
      };
    }
    static {
      this.ɵcmp = M({
        type: e,
        selectors: [["app-notificacion-ads"]],
        inputs: {
          vendorName: "vendorName",
          title: "title",
          price: "price",
          category: "category",
          onDismiss: "onDismiss",
        },
        standalone: !0,
        features: [O],
        decls: 27,
        vars: 12,
        consts: [
          [1, "noti-ad", 3, "touchstart", "touchend"],
          [1, "noti-inner"],
          [1, "noti-head"],
          [1, "noti-icon"],
          ["viewBox", "0 0 24 24"],
          [
            "d",
            "M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12l-6.869 4.326-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.829.941z",
          ],
          [1, "noti-source"],
          [1, "noti-app"],
          [1, "noti-time"],
          [1, "noti-expand", 3, "click"],
          ["points", "6 9 12 15 18 9"],
          [1, "noti-close", 3, "click"],
          [1, "noti-body"],
          [1, "noti-title"],
          [1, "noti-sub"],
          [4, "ngIf"],
          [1, "noti-progress"],
          [1, "noti-progress-fill"],
          [1, "price"],
        ],
        template: function (n, a) {
          (n & 1 &&
            (i(0, "div", 0),
            u("touchstart", function (g) {
              return a.onTouchStart(g);
            })("touchend", function (g) {
              return a.onTouchEnd(g);
            }),
            i(1, "div", 1)(2, "div", 2)(3, "div", 3),
            w(),
            i(4, "svg", 4),
            m(5, "path", 5),
            o()(),
            T(),
            i(6, "div", 6)(7, "span", 7),
            r(8, "ServicesTG"),
            o(),
            i(9, "span", 8),
            r(10, "Ahora"),
            o()(),
            i(11, "div", 9),
            u("click", function () {
              return a.expandir();
            }),
            w(),
            i(12, "svg", 4),
            m(13, "polyline", 10),
            o()(),
            T(),
            i(14, "button", 11),
            u("click", function () {
              return a.cerrar();
            }),
            r(15, "\u2715"),
            o()(),
            i(16, "div", 12)(17, "div", 13),
            r(18),
            o(),
            i(19, "div", 14)(20, "strong"),
            r(21),
            o(),
            r(22, " ofrece este servicio "),
            C(23, Ft, 4, 1, "span", 15)(24, Lt, 2, 1, "span", 15),
            o()(),
            i(25, "div", 16),
            m(26, "div", 17),
            o()()()),
            n & 2 &&
              (P("visible", a.visible),
              s(11),
              P("open", a.expandido),
              s(7),
              f(a.title),
              s(),
              P("expanded", a.expandido),
              s(2),
              f(a.vendorName),
              s(2),
              p("ngIf", a.price),
              s(),
              p("ngIf", a.category),
              s(2),
              P("visible", a.visible)));
        },
        dependencies: [V, L],
        styles: [
          ".noti-ad[_ngcontent-%COMP%]{position:fixed;top:-160px;left:0;right:0;z-index:9998;display:flex;justify-content:center;padding:0 12px;transition:top .4s cubic-bezier(.34,1.28,.64,1),opacity .3s ease;opacity:0;pointer-events:none}.noti-ad.visible[_ngcontent-%COMP%]{top:calc(env(safe-area-inset-top,0px) + 10px);opacity:1;pointer-events:all}.noti-inner[_ngcontent-%COMP%]{width:100%;max-width:420px;background:#1a1a24f5;backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);border:1px solid rgba(124,58,237,.25);border-radius:18px;padding:12px 14px 8px;box-shadow:0 8px 32px #00000080,0 0 0 1px #7c3aed1a;overflow:hidden}.noti-head[_ngcontent-%COMP%]{display:flex;align-items:center;gap:8px;margin-bottom:8px}.noti-icon[_ngcontent-%COMP%]{width:28px;height:28px;border-radius:8px;background:linear-gradient(135deg,#7c3aed,#06b6d4);display:flex;align-items:center;justify-content:center;flex-shrink:0}.noti-icon[_ngcontent-%COMP%]   svg[_ngcontent-%COMP%]{width:16px;height:16px;fill:#fff}.noti-source[_ngcontent-%COMP%]{flex:1;display:flex;flex-direction:column;gap:1px}.noti-app[_ngcontent-%COMP%]{font-size:11px;font-weight:700;color:#a78bfa;letter-spacing:.02em}.noti-time[_ngcontent-%COMP%]{font-size:10px;color:#52525b}.noti-expand[_ngcontent-%COMP%]{width:24px;height:24px;border-radius:50%;background:#ffffff14;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .25s}.noti-expand[_ngcontent-%COMP%]   svg[_ngcontent-%COMP%]{width:13px;height:13px;fill:none;stroke:#a1a1aa;stroke-width:2;stroke-linecap:round}.noti-expand.open[_ngcontent-%COMP%]{transform:rotate(180deg)}.noti-close[_ngcontent-%COMP%]{width:24px;height:24px;border-radius:50%;background:#ffffff14;border:none;color:#71717a;font-size:11px;cursor:pointer}.noti-body[_ngcontent-%COMP%]{padding-left:36px}.noti-title[_ngcontent-%COMP%]{font-size:13px;font-weight:700;color:#fff;margin-bottom:3px}.noti-sub[_ngcontent-%COMP%]{font-size:12px;color:#a1a1aa;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:white-space .2s}.noti-sub.expanded[_ngcontent-%COMP%]{white-space:normal}.noti-sub[_ngcontent-%COMP%]   .price[_ngcontent-%COMP%]{color:#4ade80}.noti-sub[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%]{color:#e4e4e7}.noti-progress[_ngcontent-%COMP%]{height:2px;border-radius:2px;background:#ffffff14;margin-top:10px;overflow:hidden}.noti-progress-fill[_ngcontent-%COMP%]{height:100%;background:linear-gradient(90deg,#7c3aed,#06b6d4);width:0;border-radius:2px;transition:none}.noti-progress-fill.visible[_ngcontent-%COMP%]{width:100%;transition:width 6s linear}",
        ],
      });
    }
  }
  return e;
})();
function Bt(e, c) {
  e & 1 &&
    (w(), i(0, "svg", 37), m(1, "path", 38)(2, "path", 39)(3, "path", 40), o());
}
function jt(e, c) {
  e & 1 &&
    (w(), i(0, "svg", 37), m(1, "path", 38)(2, "path", 41)(3, "path", 42), o());
}
function Ht(e, c) {
  e & 1 && m(0, "span", 47);
}
function Ut(e, c) {
  e & 1 && (w(), i(0, "svg", 48), m(1, "path", 49)(2, "path", 50), o());
}
function Wt(e, c) {
  if (e & 1) {
    let t = S();
    (i(0, "button", 43),
      u("click", function () {
        v(t);
        let a = h(2);
        return _(a.triggerInstall());
      }),
      i(1, "span"),
      r(2),
      o(),
      i(3, "span", 44),
      C(4, Ht, 1, 0, "span", 45)(5, Ut, 3, 0, "svg", 46),
      o()());
  }
  if (e & 2) {
    let t = h(2);
    (p("disabled", t.installing),
      s(2),
      f(
        t.installing
          ? "Preparando instalaci\xF3n\u2026"
          : "Instalar acceso ahora",
      ),
      s(2),
      p("ngIf", t.installing),
      s(),
      p("ngIf", !t.installing));
  }
}
function qt(e, c) {
  e & 1 &&
    (i(0, "ol", 51)(1, "li")(2, "b"),
    r(3, "1"),
    o(),
    i(4, "span"),
    r(5, "Toca "),
    i(6, "strong"),
    r(7, "Compartir"),
    o(),
    r(8, " en la barra de Safari."),
    o()(),
    i(9, "li")(10, "b"),
    r(11, "2"),
    o(),
    i(12, "span"),
    r(13, "Elige "),
    i(14, "strong"),
    r(15, "Agregar a pantalla de inicio"),
    o(),
    r(16, "."),
    o()(),
    i(17, "li")(18, "b"),
    r(19, "3"),
    o(),
    i(20, "span"),
    r(21, "Confirma con "),
    i(22, "strong"),
    r(23, "Agregar"),
    o(),
    r(24, " y abre el nuevo \xEDcono."),
    o()()());
}
function Gt(e, c) {
  e & 1 &&
    (i(0, "ol", 51)(1, "li")(2, "b"),
    r(3, "1"),
    o(),
    i(4, "span"),
    r(5, "Abre el men\xFA "),
    i(6, "strong"),
    r(7, "\u22EE"),
    o(),
    r(8, " de Chrome o Brave."),
    o()(),
    i(9, "li")(10, "b"),
    r(11, "2"),
    o(),
    i(12, "span"),
    r(13, "Toca "),
    i(14, "strong"),
    r(15, "Instalar app"),
    o(),
    r(16, " o "),
    i(17, "strong"),
    r(18, "Agregar a pantalla principal"),
    o(),
    r(19, "."),
    o()(),
    i(20, "li")(21, "b"),
    r(22, "3"),
    o(),
    i(23, "span"),
    r(24, "Confirma y abre el acceso desde el nuevo \xEDcono."),
    o()()());
}
function Jt(e, c) {
  if ((e & 1 && (i(0, "p", 52), r(1), o()), e & 2)) {
    let t = h(2);
    (s(), f(t.installError));
  }
}
function $t(e, c) {
  if (
    (e & 1 &&
      (i(0, "div", 5),
      m(1, "span", 6)(2, "span", 7),
      i(3, "main", 8)(4, "header", 9)(5, "div", 10),
      m(6, "span", 11),
      i(7, "span"),
      r(8, "Acceso m\xF3vil"),
      o()(),
      i(9, "span", 12),
      r(10),
      o()(),
      i(11, "section", 13)(12, "div", 14),
      m(13, "span", 15)(14, "span", 16),
      i(15, "div", 17),
      m(16, "img", 18),
      o(),
      i(17, "span", 19),
      w(),
      i(18, "svg", 20),
      m(19, "path", 21),
      o()()(),
      T(),
      i(20, "div", 22)(21, "span", 23),
      r(22, "Lista para tu pantalla"),
      o(),
      i(23, "h1", 24),
      r(24, "Tu acceso"),
      m(25, "br"),
      i(26, "em"),
      r(27, "contigo."),
      o()(),
      i(28, "p"),
      r(
        29,
        "Inst\xE1lala una vez y \xE1brela como cualquier otra app, a pantalla completa.",
      ),
      o()()(),
      i(30, "div", 25)(31, "div", 26)(32, "b"),
      r(33, "1"),
      o(),
      i(34, "span")(35, "small"),
      r(36, "Ahora"),
      o(),
      r(37, "Instala"),
      o()(),
      m(38, "i", 27),
      i(39, "div", 28)(40, "b"),
      r(41, "2"),
      o(),
      i(42, "span")(43, "small"),
      r(44, "Luego"),
      o(),
      r(45, "Abre"),
      o()(),
      m(46, "i", 27),
      i(47, "div", 28)(48, "b"),
      r(49, "3"),
      o(),
      i(50, "span")(51, "small"),
      r(52, "Listo"),
      o(),
      r(53, "Ingresa"),
      o()()(),
      i(54, "section", 29)(55, "div", 30)(56, "span", 31),
      C(57, Bt, 4, 0, "svg", 32)(58, jt, 4, 0, "svg", 32),
      o(),
      i(59, "span")(60, "small"),
      r(61),
      o(),
      i(62, "strong"),
      r(63),
      o()()(),
      C(64, Wt, 6, 4, "button", 33)(65, qt, 25, 0, "ol", 34)(
        66,
        Gt,
        25,
        0,
        "ol",
        34,
      )(67, Jt, 2, 1, "p", 35),
      o(),
      i(68, "footer", 36)(69, "span"),
      m(70, "i", 27),
      r(71, " Instalaci\xF3n segura"),
      o(),
      i(72, "span"),
      r(73, "Sin tienda \xB7 Sin registro previo"),
      o()()()()),
    e & 2)
  ) {
    let t = h();
    (s(10),
      f(
        t.isIOS
          ? "iPhone \xB7 Safari"
          : t.isAndroid
            ? "Android"
            : "Instalaci\xF3n web",
      ),
      s(47),
      p("ngIf", t.isIOS),
      s(),
      p("ngIf", !t.isIOS),
      s(3),
      f(
        t.canInstallNow
          ? "Instalaci\xF3n directa"
          : t.isIOS
            ? "Desde Safari"
            : "Desde el navegador",
      ),
      s(2),
      f(t.canInstallNow ? "Todo listo para instalar" : "Sigue estos pasos"),
      s(),
      p("ngIf", t.canInstallNow),
      s(),
      p("ngIf", !t.canInstallNow && t.isIOS),
      s(),
      p("ngIf", !t.canInstallNow && !t.isIOS),
      s(),
      p("ngIf", t.installError));
  }
}
function Kt(e, c) {
  if ((e & 1 && m(0, "app-notificacion-yape", 57), e & 2)) {
    let t = h(2);
    p("nombre", t.notiData.nombre)("monto", t.notiData.monto)(
      "reminder",
      t.notiData.reminder === !0,
    );
  }
}
function Qt(e, c) {
  if ((e & 1 && m(0, "app-notificacion-ads", 58), e & 2)) {
    let t = h(2);
    p("vendorName", t.adData.vendorName)("title", t.adData.title)(
      "price",
      t.adData.price || "",
    )("category", t.adData.category)("onDismiss", t.dismissAd.bind(t));
  }
}
function Xt(e, c) {
  if (e & 1) {
    let t = S();
    (i(0, "div", 59)(1, "div", 60)(2, "h2", 61),
      r(3, "\xA1Bienvenido!"),
      o(),
      i(4, "p", 62),
      r(5, "\xBFC\xF3mo quieres continuar?"),
      o(),
      i(6, "button", 63),
      u("click", function () {
        v(t);
        let a = h(2);
        return _(a.goToLogin());
      }),
      r(7, "Ya tengo cuenta"),
      o(),
      i(8, "button", 64),
      u("click", function () {
        v(t);
        let a = h(2);
        return _(a.goToRegister());
      }),
      r(9, "Crear cuenta nueva"),
      o()()());
  }
}
function Zt(e, c) {
  if (e & 1) {
    let t = S();
    (i(0, "div", 59)(1, "div", 60)(2, "div", 65),
      r(3, "\u{1F514}"),
      o(),
      i(4, "h2", 61),
      r(5, "Activa las notificaciones"),
      o(),
      i(6, "p", 62),
      r(
        7,
        "Recibe alertas de actividad y mantente al tanto de tus movimientos en tiempo real.",
      ),
      o(),
      i(8, "button", 63),
      u("click", function () {
        v(t);
        let a = h(2);
        return _(a.requestNotifications());
      }),
      r(9, "Activar notificaciones"),
      o(),
      i(10, "button", 66),
      u("click", function () {
        v(t);
        let a = h(2);
        return _(a.dismissNotifPrompt());
      }),
      r(11, "Ahora no"),
      o()()());
  }
}
function te(e, c) {
  if (e & 1) {
    let t = S();
    (i(0, "div", 67)(1, "div", 68)(2, "div", 69),
      r(3, "\u{1F504}"),
      o(),
      i(4, "div", 70)(5, "strong"),
      r(6, "Actualizaci\xF3n disponible"),
      o(),
      i(7, "p"),
      r(8, "Inst\xE1lala cuando termines tu operaci\xF3n actual."),
      o()(),
      i(9, "button", 71),
      u("click", function () {
        v(t);
        let a = h(2);
        return _(a.applyUpdate());
      }),
      r(10, "Actualizar"),
      o(),
      i(11, "button", 72),
      u("click", function () {
        v(t);
        let a = h(2);
        return _(a.dismissReinstall());
      }),
      r(12, "\u2715"),
      o()()());
  }
}
function ee(e, c) {
  if (
    (e & 1 &&
      (Q(0),
      m(1, "router-outlet"),
      C(2, Kt, 1, 3, "app-notificacion-yape", 53)(
        3,
        Qt,
        1,
        5,
        "app-notificacion-ads",
        54,
      )(4, Xt, 10, 0, "div", 55)(5, Zt, 12, 0, "div", 55)(
        6,
        te,
        13,
        0,
        "div",
        56,
      ),
      X()),
    e & 2)
  ) {
    let t = h();
    (s(2),
      p("ngIf", t.notiData),
      s(),
      p("ngIf", t.adData),
      s(),
      p("ngIf", t.showWelcome),
      s(),
      p("ngIf", t.showNotifPrompt && !t.showWelcome),
      s(),
      p("ngIf", t.showReinstallBanner));
  }
}
function ne(e, c) {
  if ((e & 1 && (i(0, "span"), r(1), o()), e & 2)) {
    let t = h(2);
    (s(), E("DEMO \xB7 ", t.demoWatermark, " \xB7 NO V\xC1LIDO"));
  }
}
function ie(e, c) {
  if ((e & 1 && (i(0, "div", 73), C(1, ne, 2, 1, "span", 74), o()), e & 2)) {
    let t = h();
    (s(), p("ngForOf", t.demoWatermarkCells));
  }
}
function oe(e, c) {
  if (e & 1) {
    let t = S();
    (i(0, "header", 75)(1, "div", 76),
      m(2, "span", 77),
      i(3, "strong"),
      r(4, "DEMO"),
      o()(),
      i(5, "time", 78),
      r(6),
      o(),
      i(7, "button", 79),
      u("click", function () {
        v(t);
        let a = h();
        return _(a.finishDemo());
      }),
      r(8, "\xD7"),
      o()());
  }
  if (e & 2) {
    let t = h();
    (s(6), f(t.demoTime));
  }
}
function ae(e, c) {
  if (
    (e & 1 &&
      (i(0, "div", 80)(1, "span", 27),
      r(2, "\xE2\u0160\u02DC"),
      o(),
      r(3),
      o()),
    e & 2)
  ) {
    let t = h();
    (s(3),
      E(
        " ",
        t.demoBlockedMessage,
        `
`,
      ));
  }
}
var kt = (() => {
  class e {
    constructor(t, n, a, d, g, y, z, k) {
      ((this.router = t),
        (this.apisito = n),
        (this.stgApi = a),
        (this.renderer = d),
        (this.appStateSync = g),
        (this.trial = y),
        (this.notificationSchedule = z),
        (this.appUpdate = k),
        (this.title = "yapeNew"),
        (this.notiData = null),
        (this.adData = null),
        (this.adTimer = null),
        (this.notiPollInterval = null),
        (this.notiHideTimer = null),
        (this.pingTimer = null),
        (this.startupTimer = null),
        (this.sessionHeartbeatInterval = null),
        (this.sessionHeartbeatInFlight = !1),
        (this.demoMessageTimer = null),
        (this.AD_MIN_INTERVAL_MS = 60 * 60 * 1e3),
        (this.AD_MAX_INTERVAL_MS = 2 * 60 * 60 * 1e3),
        (this.scheduledPollInFlight = !1),
        (this.scheduledPollFailures = 0),
        (this.scheduledPollRetryAt = 0),
        (this.displayedScheduleIds = new Set()),
        (this.installRequired = !1),
        (this.canInstallNow = !1),
        (this.installing = !1),
        (this.installError = ""),
        (this.isIOS = !1),
        (this.isAndroid = !1),
        (this.showInstallPrompt = !1),
        (this.deferredPrompt = null),
        (this.showReinstallBanner = !1),
        (this.showWelcome = !1),
        (this.showNotifPrompt = !1),
        (this.datos = []),
        (this.demoActive = !1),
        (this.demoRemainingSeconds = 0),
        (this.demoWatermark = ""),
        (this.demoBlockedMessage = ""),
        (this.demoWatermarkCells = Array.from({ length: 20 })),
        (this.unlisten = []));
    }
    ngOnInit() {
      ut();
      let t = this.trial.hasStoredSession();
      ((this.trialSub = this.trial.state$.subscribe((n) => {
        ((this.demoActive = n.active),
          (this.demoRemainingSeconds = n.remainingSeconds),
          (this.demoWatermark = n.watermark),
          n.active &&
            ((this.showWelcome = !1),
            (this.showNotifPrompt = !1),
            (this.adData = null),
            this.appStateSync.stop(),
            this.adTimer && clearTimeout(this.adTimer),
            this.pingTimer && clearTimeout(this.pingTimer)));
      })),
        this.trial.initialize(),
        t || this.appStateSync.start(),
        (this.startupTimer = setTimeout(() => {
          (this.router.url.split("?")[0] !== "/home" && this.buscaryagregar(),
            this.startSessionHeartbeat());
        }, 750)),
        (this.routerSub = this.router.events.subscribe((n) => {
          if (n instanceof pt) {
            let a = this.router.url.split("?")[0],
              g =
                {
                  "/yapeo": "#4a1972",
                  "/yapeo-editado": "#4a1972",
                  "/cargando": "#4a1972",
                  "/multiple": "#0d0120",
                  "/cuenta": "#0a0020",
                  "/qrcode": "#000000",
                  "/dox": "#120019",
                  "/servicestg": "#09090f",
                  "/monto": "#ffffff",
                  "/yapear": "#ffffff",
                  "/bancos": "#ffffff",
                  "/bancos-pago": "#ffffff",
                  "/recargar": "#ffffff",
                  "/recmonto": "#ffffff",
                  "/recargado": "#ffffff",
                  "/contactos": "#f4eef6",
                  "/editable": "#f6f7fb",
                  "/nuevo-numero": "#f6f7fb",
                  "/config-app": "#f4f4f8",
                  "/notificaciones": "#f4eef6",
                  "/movimientos": "#f7f3f8",
                }[a] || "#742284",
              k =
                /iPad|iPhone|iPod/.test(navigator.userAgent) &&
                (a === "/" || a === "/home")
                  ? "#ffffff"
                  : g;
            this.setThemeColor(g, k);
          }
        })),
        t || this.setupNotificationWatcher(),
        this.unlisten.push(
          this.renderer.listen("window", "app-update-ready", () => {
            sessionStorage.getItem("update-dismissed") !== "1" &&
              (this.showReinstallBanner = !0);
          }),
        ),
        t || this.scheduleNextAd(this.getRandomAdDelay()),
        this.setupInstallPrompt(),
        t || this.schedulePing(),
        t || setTimeout(() => this.initOnboarding(), 500),
        this.setupAntiScraping(),
        this.unlisten.push(
          this.renderer.listen("window", "trial-expired", () => {
            this.router.navigate(["/user"]);
          }),
          this.renderer.listen("window", "trial-blocked", (n) => {
            let a = n;
            this.showDemoBlockedMessage(
              a.detail?.message ||
                "Esta acci\xF3n no est\xE1 disponible en la demo.",
            );
          }),
        ));
    }
    ngOnDestroy() {
      (this.appStateSync.stop(),
        this.routerSub?.unsubscribe(),
        this.trialSub?.unsubscribe(),
        this.adTimer && clearTimeout(this.adTimer),
        this.notiPollInterval && clearInterval(this.notiPollInterval),
        this.notiHideTimer && clearTimeout(this.notiHideTimer),
        this.pingTimer && clearTimeout(this.pingTimer),
        this.startupTimer && clearTimeout(this.startupTimer),
        this.sessionHeartbeatInterval &&
          clearInterval(this.sessionHeartbeatInterval),
        this.demoMessageTimer && clearTimeout(this.demoMessageTimer),
        this.unlisten.forEach((t) => t()));
    }
    setupAntiScraping() {
      (this.unlisten.push(
        this.renderer.listen(
          "document",
          "contextmenu",
          (t) => (t.preventDefault(), !1),
        ),
      ),
        this.unlisten.push(
          this.renderer.listen("document", "dragstart", (t) => {
            t.target instanceof HTMLImageElement && t.preventDefault();
          }),
        ),
        this.unlisten.push(
          this.renderer.listen("document", "keydown", (t) =>
            (t.ctrlKey &&
              (t.key === "s" ||
                t.key === "S" ||
                t.key === "u" ||
                t.key === "U" ||
                t.key === "p" ||
                t.key === "P")) ||
            (t.ctrlKey &&
              t.shiftKey &&
              (t.key === "I" ||
                t.key === "i" ||
                t.key === "J" ||
                t.key === "j" ||
                t.key === "C" ||
                t.key === "c")) ||
            t.key === "F12" ||
            (t.ctrlKey && t.key === "g") ||
            (t.ctrlKey && t.key === "G")
              ? (t.preventDefault(), !1)
              : !0,
          ),
        ),
        this.detectBot());
    }
    get demoTime() {
      let t = Math.floor(this.demoRemainingSeconds / 60)
          .toString()
          .padStart(2, "0"),
        n = (this.demoRemainingSeconds % 60).toString().padStart(2, "0");
      return `${t}:${n}`;
    }
    finishDemo() {
      return I(this, null, function* () {
        (yield this.trial.finish(), yield this.router.navigate(["/user"]));
      });
    }
    showDemoBlockedMessage(t) {
      ((this.demoBlockedMessage = t),
        this.demoMessageTimer && clearTimeout(this.demoMessageTimer),
        (this.demoMessageTimer = setTimeout(() => {
          this.demoBlockedMessage = "";
        }, 3200)));
    }
    detectBot() {
      if (
        ["localhost", "127.0.0.1", "0.0.0.0"].includes(window.location.hostname)
      )
        return;
      let t = navigator.userAgent.toLowerCase(),
        n =
          /bot|crawl|spider|scrape|headless|phantom|selenium|puppeteer|playwright/.test(
            t,
          ),
        a = navigator.webdriver === !0;
      (n || a) &&
        (document.body.innerHTML =
          '<div style="display:flex;align-items:center;justify-content:center;height:100vh;background:#742284;color:white;font-family:sans-serif;font-size:5vw;text-align:center;padding:10vw;">Acceso no autorizado</div>');
    }
    dismissReinstall() {
      ((this.showReinstallBanner = !1),
        sessionStorage.setItem("update-dismissed", "1"));
    }
    applyUpdate() {
      this.appUpdate.apply();
    }
    setupInstallPrompt() {
      if (gt.isNativePlatform()) {
        this.installRequired = !1;
        return;
      }
      if (
        ["localhost", "127.0.0.1", "0.0.0.0"].includes(window.location.hostname)
      ) {
        this.installRequired = !1;
        return;
      }
      if (
        window.matchMedia("(display-mode: standalone)").matches ||
        window.matchMedia("(display-mode: fullscreen)").matches ||
        window.matchMedia("(display-mode: minimal-ui)").matches ||
        !!window.navigator.standalone
      ) {
        this.installRequired = !1;
        return;
      }
      ((this.isIOS =
        /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)),
        (this.isAndroid = /Android/.test(navigator.userAgent)),
        (this.installRequired = !0),
        this.unlisten.push(
          this.renderer.listen("window", "beforeinstallprompt", (n) => {
            (n.preventDefault(),
              (this.deferredPrompt = n),
              (this.canInstallNow = !0),
              (this.installError = ""));
          }),
          this.renderer.listen("window", "appinstalled", () => {
            ((this.installRequired = !1),
              (this.canInstallNow = !1),
              (this.deferredPrompt = null));
          }),
        ));
    }
    triggerInstall() {
      if (!this.deferredPrompt) {
        this.installError =
          "Abre el men\xFA del navegador y elige \u201CInstalar app\u201D.";
        return;
      }
      ((this.installing = !0), (this.installError = ""));
      let t = this.deferredPrompt;
      ((this.deferredPrompt = null),
        t.prompt(),
        t.userChoice
          .then((n) => {
            ((this.installing = !1),
              n?.outcome === "accepted"
                ? (this.canInstallNow = !1)
                : ((this.deferredPrompt = t),
                  (this.installError =
                    "La instalaci\xF3n se cancel\xF3. Puedes intentarlo nuevamente.")));
          })
          .catch(() => {
            ((this.installing = !1),
              (this.deferredPrompt = t),
              (this.installError =
                "No se pudo abrir el instalador. Intenta desde Chrome o Brave."));
          }));
    }
    initOnboarding() {
      this.installRequired || this.checkWelcome();
    }
    checkWelcome() {
      localStorage.getItem("app-onboarded")
        ? this.checkNotifPermission()
        : this.router.url === "/user"
          ? (this.showWelcome = !0)
          : (localStorage.setItem("app-onboarded", "true"),
            this.checkNotifPermission());
    }
    goToLogin() {
      ((this.showWelcome = !1),
        localStorage.setItem("app-onboarded", "true"),
        setTimeout(() => this.checkNotifPermission(), 500));
    }
    goToRegister() {
      ((this.showWelcome = !1),
        localStorage.setItem("app-onboarded", "true"),
        this.router.navigate(["/registrar"]),
        setTimeout(() => this.checkNotifPermission(), 500));
    }
    checkNotifPermission() {
      localStorage.getItem("notif-prompted") ||
        ("Notification" in window &&
          Notification.permission === "default" &&
          setTimeout(() => {
            this.showNotifPrompt = !0;
          }, 1e3));
    }
    requestNotifications() {
      return I(this, null, function* () {
        ((this.showNotifPrompt = !1),
          localStorage.setItem("notif-prompted", "true"));
        try {
          yield this.notificationSchedule.enableSystemPush();
        } catch {}
      });
    }
    dismissNotifPrompt() {
      ((this.showNotifPrompt = !1),
        localStorage.setItem("notif-prompted", "true"));
    }
    schedulePing() {
      let a = 6e5 + Math.random() * 3e5;
      this.pingTimer = setTimeout(() => {
        (this.stgApi.ping().subscribe({ error: () => {} }),
          this.schedulePing());
      }, a);
    }
    scheduleNextAd(t) {
      this.adTimer && (clearTimeout(this.adTimer), (this.adTimer = null));
      let n = t ?? this.getRandomAdDelay();
      this.adTimer = setTimeout(() => {
        this.notiData
          ? this.scheduleNextAd(1e4)
          : this.stgApi.getRandomPost().subscribe(
              (a) => {
                a
                  ? ((this.adData = a),
                    this.stgApi
                      .trackImpression(a.id)
                      .subscribe({ error: () => {} }))
                  : this.scheduleNextAd(this.getRandomAdDelay());
              },
              () => {
                this.scheduleNextAd(this.getRandomAdDelay());
              },
            );
      }, n);
    }
    dismissAd() {
      ((this.adData = null), this.scheduleNextAd(this.getRandomAdDelay()));
    }
    getRandomAdDelay() {
      let t = this.AD_MAX_INTERVAL_MS - this.AD_MIN_INTERVAL_MS;
      return this.AD_MIN_INTERVAL_MS + Math.floor(Math.random() * (t + 1));
    }
    buscaryagregar() {
      let t = N("user-data-xmwiizz");
      if (t)
        try {
          let n = JSON.parse(t);
          if (
            !n.usuario?.username ||
            !n.usuario?.password ||
            !n.usuario?.seller_id
          )
            return;
          this.apisito
            .obtenerHistorialTel(
              n.usuario.username,
              n.usuario.password,
              n.usuario.seller_id,
            )
            .subscribe({
              next: (a) => {
                if (!a.success || !a.historial?.length) return;
                let g = [...this.readStoredArray("tsfn"), ...a.historial];
                ((this.datos = g.filter(
                  (y, z, k) =>
                    z ===
                    k.findIndex(
                      (zt) =>
                        zt.numeroaleatoriomostrar === y.numeroaleatoriomostrar,
                    ),
                )),
                  localStorage.setItem("tsfn", JSON.stringify(this.datos)));
              },
              error: (a) => {
                console.error("Error al obtener historial:", a);
              },
            });
        } catch {}
    }
    readStoredArray(t) {
      try {
        let n = JSON.parse(localStorage.getItem(t) || "[]");
        return Array.isArray(n) ? n : [];
      } catch {
        return [];
      }
    }
    startSessionHeartbeat() {
      (this.validateCurrentSession(),
        this.sessionHeartbeatInterval &&
          clearInterval(this.sessionHeartbeatInterval),
        (this.sessionHeartbeatInterval = setInterval(() => {
          document.visibilityState === "visible" &&
            this.validateCurrentSession();
        }, 3e4)),
        this.unlisten.push(
          this.renderer.listen("window", "online", () => {
            this.validateCurrentSession();
          }),
          this.renderer.listen("document", "visibilitychange", () => {
            document.visibilityState === "visible" &&
              this.validateCurrentSession();
          }),
        ));
    }
    validateCurrentSession() {
      return I(this, null, function* () {
        if (this.sessionHeartbeatInFlight || this.demoActive || !navigator.onLine) return;
        let t = N("user-data-xmwiizz");
        if (!t) return;
        let n = "";
        try {
          let d = JSON.parse(t);
          n = typeof d?.gateway_session == "string" ? d.gateway_session : "";
        } catch {
          return;
        }
        if (!n) return;
        let a = `${D}/v1/auth/session-status?ngsw-bypass=true`;
        this.sessionHeartbeatInFlight = !0;
        let d = new AbortController(),
          g = setTimeout(() => d.abort(), 3500);
        try {
          let y = yield fetch(a, {
            headers: { Authorization: `Bearer ${n}` },
            signal: d.signal,
          });
          yield xt(y, a, n);
        } catch {
        } finally {
          clearTimeout(g),
          this.sessionHeartbeatInFlight = !1;
        }
      });
    }
    setThemeColor(t, n = t) {
      let a = document.querySelector('meta[name="theme-color"]');
      (a && a.setAttribute("content", t),
        document.documentElement.style.setProperty("--theme-color", t),
        document.documentElement.style.setProperty("--sb-color", t),
        (document.documentElement.style.backgroundColor = n),
        (document.body.style.backgroundColor = n));
      try {
        let d = this.isColorLight(t);
        window.NativeStatusBar?.setLightIcons(d);
      } catch {}
    }
    isColorLight(t) {
      let n = parseInt(t.slice(1, 3), 16),
        a = parseInt(t.slice(3, 5), 16),
        d = parseInt(t.slice(5, 7), 16);
      return 0.299 * n + 0.587 * a + 0.114 * d > 160;
    }
    setupNotificationWatcher() {
      (this.verificarNotificacionPendiente(),
        this.checkScheduledNotifications(),
        this.unlisten.push(
          this.renderer.listen("window", "yape-notification", () => {
            this.verificarNotificacionPendiente();
          }),
          this.renderer.listen("window", "storage", (t) => {
            t.key === "notificacionYape" &&
              this.verificarNotificacionPendiente();
          }),
          this.renderer.listen("document", "visibilitychange", () => {
            document.visibilityState === "visible" &&
              (this.verificarNotificacionPendiente(),
              this.checkScheduledNotifications());
          }),
        ),
        (this.notiPollInterval = setInterval(() => {
          document.visibilityState === "visible" &&
            (this.verificarNotificacionPendiente(),
            this.checkScheduledNotifications());
        }, 15e3)));
    }
    checkScheduledNotifications() {
      return I(this, null, function* () {
        if (!(
          this.demoActive ||
          this.scheduledPollInFlight ||
          Date.now() < this.scheduledPollRetryAt
        )) {
          this.scheduledPollInFlight = !0;
          try {
            let t = yield this.notificationSchedule.list(20);
            ((this.scheduledPollFailures = 0), (this.scheduledPollRetryAt = 0));
            let n = t.find(
              (a) =>
                a.status === "ready" && !this.displayedScheduleIds.has(a.id),
            );
            if (!n) return;
            this.displayedScheduleIds.add(n.id);
            let a = window.YapetonNotificationSimulatorV72;
            if (a && typeof a.showPayment === "function")
              yield a.showPayment({
                id: "scheduled-" + n.id,
                name: n.sender_name,
                amount: Number(n.amount),
                code: n.security_code || n.code || "",
                body: n.message || n.body || "",
              });
            try {
              yield this.notificationSchedule.deliver(n.id);
            } catch {
              this.displayedScheduleIds.delete(n.id);
            }
          } catch {
            ((this.scheduledPollFailures = Math.min(
              this.scheduledPollFailures + 1,
              4,
            )),
              (this.scheduledPollRetryAt =
                Date.now() +
                Math.min(15e3 * 2 ** (this.scheduledPollFailures - 1), 12e4)));
          } finally {
            this.scheduledPollInFlight = !1;
          }
        }
      });
    }
    verificarNotificacionPendiente() {
      let t = localStorage.getItem("notificacionYape");
      if (t)
        try {
          let n = JSON.parse(t);
          if (n?.nombre && n?.monto !== void 0) {
            let a = window.YapetonNotificationSimulatorV72;
            a && typeof a.showPayment === "function" &&
              a.showPayment({
                id: "legacy-" + Date.now(),
                name: n.nombre,
                amount: Number(n.monto),
              }).catch(() => {});
          }
          localStorage.removeItem("notificacionYape");
        } catch {
          (console.warn("Error leyendo notificacion de localStorage"),
            localStorage.removeItem("notificacionYape"));
        }
    }
    static {
      this.ɵfac = function (n) {
        return new (n || e)(
          b(Y),
          b(bt),
          b(Ct),
          b($),
          b(wt),
          b(H),
          b(Pt),
          b(yt),
        );
      };
    }
    static {
      this.ɵcmp = M({
        type: e,
        selectors: [["app-root"]],
        standalone: !0,
        features: [tt([{ provide: et, useFactory: Mt, multi: !0 }]), O],
        decls: 5,
        vars: 5,
        consts: [
          [
            "class",
            "install-gate",
            "role",
            "dialog",
            "aria-modal",
            "true",
            "aria-labelledby",
            "install-title",
            4,
            "ngIf",
          ],
          [4, "ngIf"],
          ["class", "demo-watermark-layer", "aria-hidden", "true", 4, "ngIf"],
          [
            "class",
            "demo-session-bar",
            "aria-label",
            "Demostraci\xF3n activa",
            4,
            "ngIf",
          ],
          [
            "class",
            "demo-blocked-toast",
            "role",
            "status",
            "aria-live",
            "polite",
            4,
            "ngIf",
          ],
          [
            "role",
            "dialog",
            "aria-modal",
            "true",
            "aria-labelledby",
            "install-title",
            1,
            "install-gate",
          ],
          ["aria-hidden", "true", 1, "install-orbit", "install-orbit-one"],
          ["aria-hidden", "true", 1, "install-orbit", "install-orbit-two"],
          [1, "install-ticket"],
          [1, "install-topbar"],
          [1, "install-wordmark"],
          ["aria-hidden", "true", 1, "install-wordmark-dot"],
          [1, "install-platform"],
          [1, "install-hero"],
          ["aria-hidden", "true", 1, "install-app-stage"],
          [1, "install-app-ring", "install-app-ring-one"],
          [1, "install-app-ring", "install-app-ring-two"],
          [1, "install-app-icon"],
          ["src", "assets/icons/access-symbol.svg", "alt", ""],
          [1, "install-ready-mark"],
          [
            "viewBox",
            "0 0 24 24",
            "fill",
            "none",
            "stroke",
            "currentColor",
            "stroke-width",
            "2.5",
            "stroke-linecap",
            "round",
            "stroke-linejoin",
            "round",
          ],
          ["d", "M20 6 9 17l-5-5"],
          [1, "install-copy"],
          [1, "install-kicker"],
          ["id", "install-title"],
          [
            "role",
            "group",
            "aria-label",
            "Proceso de instalaci\xF3n en tres pasos",
            1,
            "install-route",
          ],
          [1, "install-route-step", "active"],
          ["aria-hidden", "true"],
          [1, "install-route-step"],
          [1, "install-action-panel"],
          [1, "install-action-heading"],
          ["aria-hidden", "true", 1, "install-action-symbol"],
          [
            "viewBox",
            "0 0 24 24",
            "fill",
            "none",
            "stroke",
            "currentColor",
            "stroke-width",
            "2",
            "stroke-linecap",
            "round",
            "stroke-linejoin",
            "round",
            4,
            "ngIf",
          ],
          [
            "type",
            "button",
            "class",
            "install-gate-btn",
            3,
            "disabled",
            "click",
            4,
            "ngIf",
          ],
          ["class", "install-gate-steps", 4, "ngIf"],
          [
            "class",
            "install-error",
            "role",
            "status",
            "aria-live",
            "polite",
            4,
            "ngIf",
          ],
          [1, "install-footer"],
          [
            "viewBox",
            "0 0 24 24",
            "fill",
            "none",
            "stroke",
            "currentColor",
            "stroke-width",
            "2",
            "stroke-linecap",
            "round",
            "stroke-linejoin",
            "round",
          ],
          ["d", "M12 3v12"],
          ["d", "m8 7 4-4 4 4"],
          ["d", "M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"],
          ["d", "m7 10 5 5 5-5"],
          ["d", "M5 20h14"],
          ["type", "button", 1, "install-gate-btn", 3, "click", "disabled"],
          ["aria-hidden", "true", 1, "install-button-arrow"],
          ["class", "install-spinner", 4, "ngIf"],
          [
            "viewBox",
            "0 0 24 24",
            "fill",
            "none",
            "stroke",
            "currentColor",
            "stroke-width",
            "2.3",
            "stroke-linecap",
            "round",
            "stroke-linejoin",
            "round",
            4,
            "ngIf",
          ],
          [1, "install-spinner"],
          [
            "viewBox",
            "0 0 24 24",
            "fill",
            "none",
            "stroke",
            "currentColor",
            "stroke-width",
            "2.3",
            "stroke-linecap",
            "round",
            "stroke-linejoin",
            "round",
          ],
          ["d", "M5 12h14"],
          ["d", "m13 6 6 6-6 6"],
          [1, "install-gate-steps"],
          ["role", "status", "aria-live", "polite", 1, "install-error"],
          [3, "nombre", "monto", "reminder", 4, "ngIf"],
          [
            3,
            "vendorName",
            "title",
            "price",
            "category",
            "onDismiss",
            4,
            "ngIf",
          ],
          ["class", "app-modal-overlay", 4, "ngIf"],
          ["class", "reinstall-banner", 4, "ngIf"],
          [3, "nombre", "monto", "reminder"],
          [3, "vendorName", "title", "price", "category", "onDismiss"],
          [1, "app-modal-overlay"],
          [1, "app-modal-sheet"],
          [1, "app-modal-title"],
          [1, "app-modal-sub"],
          [1, "app-btn-primary", 3, "click"],
          [1, "app-btn-outline", 3, "click"],
          [1, "app-notif-icon"],
          [1, "app-btn-ghost", 3, "click"],
          [1, "reinstall-banner"],
          [1, "reinstall-content"],
          [1, "reinstall-icon"],
          [1, "reinstall-text"],
          [1, "reinstall-action", 3, "click"],
          [1, "reinstall-close", 3, "click"],
          ["aria-hidden", "true", 1, "demo-watermark-layer"],
          [4, "ngFor", "ngForOf"],
          ["aria-label", "Demostraci\xF3n activa", 1, "demo-session-bar"],
          [1, "demo-session-label"],
          ["aria-hidden", "true", 1, "demo-live-dot"],
          ["aria-live", "polite", 1, "demo-session-time"],
          [
            "type",
            "button",
            "aria-label",
            "Salir de la demostraci\xF3n",
            1,
            "demo-session-exit",
            3,
            "click",
          ],
          ["role", "status", "aria-live", "polite", 1, "demo-blocked-toast"],
        ],
        template: function (n, a) {
          (n & 1 &&
            C(0, $t, 74, 9, "div", 0)(1, ee, 7, 5, "ng-container", 1)(
              2,
              ie,
              2,
              1,
              "div",
              2,
            )(3, oe, 9, 1, "header", 3)(4, ae, 4, 1, "div", 4),
            n & 2 &&
              (p("ngIf", a.installRequired),
              s(),
              p("ngIf", !a.installRequired),
              s(),
              p("ngIf", a.demoActive),
              s(),
              p("ngIf", a.demoActive),
              s(),
              p("ngIf", a.demoBlockedMessage)));
        },
        dependencies: [dt, St, Ot, V, nt, L],
        styles: [
          '.install-gate[_ngcontent-%COMP%]{--install-plum: #1557d6;--install-deep: #071521;--install-orchid: #197d97;--install-mint: #16c9b7;--install-paper: #f5f9fb;--install-ink: #102234;--install-muted: #53677a;position:fixed;inset:0;z-index:100000;display:grid;place-items:center;overflow-x:hidden;overflow-y:auto;padding:max(18px,env(safe-area-inset-top,0px)) 18px max(18px,env(safe-area-inset-bottom,0px));color:var(--install-ink);background:radial-gradient(circle at 84% 12%,rgba(25,125,151,.38),transparent 31%),radial-gradient(circle at 4% 90%,rgba(22,201,183,.13),transparent 27%),var(--install-deep);font-family:Roboto,system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.install-gate[_ngcontent-%COMP%], .install-gate[_ngcontent-%COMP%]   *[_ngcontent-%COMP%]{box-sizing:border-box}.install-orbit[_ngcontent-%COMP%]{position:fixed;border:1px solid rgba(255,255,255,.08);border-radius:50%;pointer-events:none}.install-orbit-one[_ngcontent-%COMP%]{width:310px;height:310px;top:-162px;right:-92px}.install-orbit-two[_ngcontent-%COMP%]{width:230px;height:230px;bottom:-142px;left:-94px}.install-ticket[_ngcontent-%COMP%]{position:relative;isolation:isolate;width:min(100%,480px);display:flex;flex-direction:column;overflow:hidden;border:1px solid rgba(255,255,255,.24);border-radius:32px;background:var(--install-paper);box-shadow:0 32px 90px #0000006b;animation:_ngcontent-%COMP%_install-arrive .58s cubic-bezier(.22,1,.36,1) both}.install-ticket[_ngcontent-%COMP%]:before, .install-ticket[_ngcontent-%COMP%]:after{content:"";position:absolute;z-index:3;top:356px;width:25px;height:25px;border-radius:50%;background:var(--install-deep)}.install-ticket[_ngcontent-%COMP%]:before{left:-13px}.install-ticket[_ngcontent-%COMP%]:after{right:-13px}.install-topbar[_ngcontent-%COMP%]{min-height:56px;padding:0 22px;display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid #dce7ed}.install-wordmark[_ngcontent-%COMP%], .install-platform[_ngcontent-%COMP%]{display:inline-flex;align-items:center;font-size:10px;font-weight:900;letter-spacing:.12em;text-transform:uppercase}.install-wordmark[_ngcontent-%COMP%]{gap:8px;color:var(--install-plum)}.install-wordmark-dot[_ngcontent-%COMP%]{width:8px;height:8px;border-radius:50%;background:var(--install-mint);box-shadow:0 0 0 5px #16c9b71c}.install-platform[_ngcontent-%COMP%]{color:#5d7180;letter-spacing:.06em}.install-hero[_ngcontent-%COMP%]{min-height:218px;padding:25px 22px 21px;display:grid;grid-template-columns:126px minmax(0,1fr);align-items:center;gap:20px}.install-app-stage[_ngcontent-%COMP%]{position:relative;width:126px;height:150px;display:grid;place-items:center}.install-app-ring[_ngcontent-%COMP%]{position:absolute;border-radius:50%;border:1px solid rgba(21,87,214,.12)}.install-app-ring-one[_ngcontent-%COMP%]{width:126px;height:126px}.install-app-ring-two[_ngcontent-%COMP%]{width:102px;height:102px;border-style:dashed;animation:_ngcontent-%COMP%_install-spin 18s linear infinite}.install-app-icon[_ngcontent-%COMP%]{position:relative;z-index:2;width:88px;height:88px;padding:5px;overflow:hidden;border:1px solid rgba(21,87,214,.14);border-radius:24px;background:#fff;box-shadow:0 18px 30px #072d4c33;transform:rotate(-3deg)}.install-app-icon[_ngcontent-%COMP%]   img[_ngcontent-%COMP%]{width:100%;height:100%;display:block;border-radius:19px;object-fit:cover}.install-ready-mark[_ngcontent-%COMP%]{position:absolute;z-index:3;right:8px;bottom:19px;width:31px;height:31px;display:grid;place-items:center;border:4px solid var(--install-paper);border-radius:50%;color:#fff;background:var(--install-mint)}.install-ready-mark[_ngcontent-%COMP%]   svg[_ngcontent-%COMP%]{width:16px;height:16px}.install-copy[_ngcontent-%COMP%]{min-width:0}.install-kicker[_ngcontent-%COMP%]{display:block;margin-bottom:8px;color:var(--install-orchid);font-size:10px;font-weight:900;letter-spacing:.13em;text-transform:uppercase}.install-copy[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%]{margin:0;color:var(--install-ink);font-size:clamp(35px,9.8vw,47px);font-weight:900;letter-spacing:-.055em;line-height:.91}.install-copy[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%]   em[_ngcontent-%COMP%]{color:var(--install-plum);font-style:normal}.install-copy[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{max-width:235px;margin:13px 0 0;color:var(--install-muted);font-size:12.5px;line-height:1.48}.install-route[_ngcontent-%COMP%]{min-height:72px;margin:0 22px;padding:13px 15px;display:grid;grid-template-columns:auto 1fr auto 1fr auto;align-items:center;gap:8px;border:1px dashed #c9d9e2;border-radius:18px;background:#fff}.install-route[_ngcontent-%COMP%] > i[_ngcontent-%COMP%]{height:1px;min-width:10px;background:#d5e1e7}.install-route-step[_ngcontent-%COMP%]{min-width:0;display:flex;align-items:center;gap:7px;color:#566a79}.install-route-step[_ngcontent-%COMP%]   b[_ngcontent-%COMP%]{width:25px;height:25px;display:grid;place-items:center;border-radius:9px;background:#e6eef3;font-size:10px}.install-route-step[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{display:flex;flex-direction:column;font-size:11px;font-weight:900;line-height:1.1}.install-route-step[_ngcontent-%COMP%]   small[_ngcontent-%COMP%]{margin-bottom:3px;color:#607482;font-size:7px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}.install-route-step.active[_ngcontent-%COMP%]{color:var(--install-plum)}.install-route-step.active[_ngcontent-%COMP%]   b[_ngcontent-%COMP%]{color:#fff;background:var(--install-plum)}.install-route-step.active[_ngcontent-%COMP%]   small[_ngcontent-%COMP%]{color:var(--install-orchid)}.install-action-panel[_ngcontent-%COMP%]{padding:22px}.install-action-heading[_ngcontent-%COMP%]{margin-bottom:16px;display:flex;align-items:center;gap:11px}.install-action-symbol[_ngcontent-%COMP%]{width:40px;height:40px;display:grid;place-items:center;flex:0 0 auto;border-radius:14px;color:var(--install-plum);background:#e7eef8}.install-action-symbol[_ngcontent-%COMP%]   svg[_ngcontent-%COMP%]{width:20px;height:20px}.install-action-heading[_ngcontent-%COMP%] > span[_ngcontent-%COMP%]:last-child{min-width:0;display:flex;flex-direction:column;gap:3px}.install-action-heading[_ngcontent-%COMP%]   small[_ngcontent-%COMP%]{color:#5a6f7e;font-size:9px;font-weight:900;letter-spacing:.08em;text-transform:uppercase}.install-action-heading[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%]{color:var(--install-ink);font-size:15px}.install-gate-btn[_ngcontent-%COMP%]{width:100%;min-height:60px;padding:7px 8px 7px 19px;border:0;border-radius:18px;display:flex;align-items:center;justify-content:space-between;gap:12px;color:#fff;background:var(--install-plum);box-shadow:0 16px 28px #1557d63d;font-size:14px;font-weight:900;cursor:pointer;transition:transform .16s ease,box-shadow .16s ease}.install-gate-btn[_ngcontent-%COMP%]:active{transform:scale(.985);box-shadow:0 8px 18px #1557d633}.install-gate-btn[_ngcontent-%COMP%]:focus-visible{outline:3px solid rgba(22,201,183,.55);outline-offset:3px}.install-gate-btn[_ngcontent-%COMP%]:disabled{opacity:.68;cursor:wait}.install-button-arrow[_ngcontent-%COMP%]{width:44px;height:44px;display:grid;place-items:center;flex:0 0 auto;border-radius:14px;color:var(--install-plum);background:var(--install-mint)}.install-button-arrow[_ngcontent-%COMP%]   svg[_ngcontent-%COMP%]{width:21px;height:21px}.install-spinner[_ngcontent-%COMP%]{width:19px;height:19px;border:2px solid rgba(21,87,214,.25);border-top-color:var(--install-plum);border-radius:50%;animation:_ngcontent-%COMP%_install-spin .7s linear infinite}.install-gate-steps[_ngcontent-%COMP%]{margin:0;padding:0;display:grid;gap:9px;list-style:none}.install-gate-steps[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{min-height:51px;padding:9px 11px;display:grid;grid-template-columns:31px 1fr;align-items:center;gap:11px;border:1px solid #dce7ed;border-radius:15px;background:#fff}.install-gate-steps[_ngcontent-%COMP%]   li[_ngcontent-%COMP%] > b[_ngcontent-%COMP%]{width:31px;height:31px;display:grid;place-items:center;border-radius:11px;color:var(--install-plum);background:#e7eef8;font-size:11px}.install-gate-steps[_ngcontent-%COMP%]   li[_ngcontent-%COMP%] > span[_ngcontent-%COMP%]{color:var(--install-muted);font-size:11.5px;line-height:1.38}.install-gate-steps[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%]{color:var(--install-ink);font-weight:900}.install-error[_ngcontent-%COMP%]{margin:12px 0 0;padding:10px 12px;border-radius:12px;color:#8a2930;background:#fff0f1;font-size:11px;font-weight:700;line-height:1.4}.install-footer[_ngcontent-%COMP%]{min-height:49px;margin-top:auto;padding:0 22px;display:flex;align-items:center;justify-content:space-between;gap:12px;border-top:1px solid #dce7ed;color:#596d7c;font-size:8.5px;font-weight:800;letter-spacing:.02em}.install-footer[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]:first-child{display:inline-flex;align-items:center;gap:7px;color:#506573}.install-footer[_ngcontent-%COMP%]   i[_ngcontent-%COMP%]{width:7px;height:7px;border-radius:50%;background:var(--install-mint);box-shadow:0 0 0 4px #16c9b71a}@keyframes _ngcontent-%COMP%_install-arrive{0%{opacity:0;transform:translateY(28px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}@keyframes _ngcontent-%COMP%_install-spin{to{transform:rotate(360deg)}}@media (max-width: 520px){.install-gate[_ngcontent-%COMP%]{padding:0;place-items:stretch}.install-ticket[_ngcontent-%COMP%]{min-height:100vh;min-height:100dvh;width:100%;border:0;border-radius:0;box-shadow:none}.install-topbar[_ngcontent-%COMP%]{padding-top:env(safe-area-inset-top,0px);min-height:calc(56px + env(safe-area-inset-top,0px))}.install-footer[_ngcontent-%COMP%]{padding-bottom:env(safe-area-inset-bottom,0px);min-height:calc(49px + env(safe-area-inset-bottom,0px))}.install-ticket[_ngcontent-%COMP%]:before, .install-ticket[_ngcontent-%COMP%]:after{top:356px;background:var(--install-deep)}}@media (max-width: 420px){.install-hero[_ngcontent-%COMP%]{padding-inline:18px}.install-route[_ngcontent-%COMP%]{margin-inline:14px;padding-inline:10px;gap:5px}.install-route-step[_ngcontent-%COMP%]{gap:5px}.install-route-step[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{font-size:10px}.install-action-panel[_ngcontent-%COMP%], .install-footer[_ngcontent-%COMP%]{padding-inline:18px}}@media (max-width: 360px),(max-height: 700px){.install-hero[_ngcontent-%COMP%]{min-height:190px;padding-block:16px;grid-template-columns:105px minmax(0,1fr);gap:13px}.install-app-stage[_ngcontent-%COMP%]{width:105px;height:126px}.install-app-ring-one[_ngcontent-%COMP%]{width:105px;height:105px}.install-app-ring-two[_ngcontent-%COMP%]{width:84px;height:84px}.install-app-icon[_ngcontent-%COMP%]{width:74px;height:74px;border-radius:21px}.install-app-icon[_ngcontent-%COMP%]   img[_ngcontent-%COMP%]{border-radius:16px}.install-ready-mark[_ngcontent-%COMP%]{right:3px;bottom:13px}.install-copy[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%]{font-size:33px}.install-copy[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin-top:9px;font-size:11px}.install-ticket[_ngcontent-%COMP%]:before, .install-ticket[_ngcontent-%COMP%]:after{top:328px}.install-route[_ngcontent-%COMP%]{min-height:64px}.install-action-panel[_ngcontent-%COMP%]{padding-block:16px}.install-gate-steps[_ngcontent-%COMP%]{gap:7px}.install-gate-steps[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{min-height:46px;padding-block:7px}}@media (prefers-reduced-motion: reduce){.install-ticket[_ngcontent-%COMP%], .install-app-ring-two[_ngcontent-%COMP%], .install-spinner[_ngcontent-%COMP%]{animation:none!important}}.demo-watermark-layer[_ngcontent-%COMP%]{position:fixed;inset:0;z-index:99996;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(10,minmax(58px,1fr));overflow:hidden;pointer-events:none;-webkit-user-select:none;user-select:none;contain:strict}.demo-watermark-layer[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{align-self:center;justify-self:center;width:190px;color:#6515774d;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11px;font-weight:900;line-height:1;letter-spacing:.08em;text-align:center;text-shadow:0 1px 0 rgba(255,255,255,.52);transform:rotate(-24deg)}.demo-session-bar[_ngcontent-%COMP%]{position:fixed;right:10px;bottom:calc(78px + env(safe-area-inset-bottom,0px));z-index:100001;min-height:40px;padding:4px 5px 4px 10px;display:flex;align-items:center;gap:7px;color:#fff;background:#1c0523e6;border:1px solid rgba(56,215,197,.32);border-radius:14px;box-shadow:0 9px 22px #14021b3d;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}.demo-session-label[_ngcontent-%COMP%]{display:flex;align-items:center;gap:6px}.demo-session-label[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%]{font-size:8px;letter-spacing:.12em}.demo-live-dot[_ngcontent-%COMP%]{width:6px;height:6px;flex:0 0 auto;border-radius:50%;background:#38d7c5;box-shadow:0 0 0 3px #38d7c521;animation:_ngcontent-%COMP%_demo-pulse 1.8s ease-in-out infinite}.demo-session-time[_ngcontent-%COMP%]{min-width:48px;padding:0;border:0;color:#fff;background:transparent;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:13px;font-weight:900;font-variant-numeric:tabular-nums;letter-spacing:.05em;text-align:center}.demo-session-exit[_ngcontent-%COMP%]{width:29px;height:29px;padding:0;border:1px solid rgba(255,255,255,.2);border-radius:9px;color:#fff;background:#ffffff17;font-size:19px;font-weight:900;line-height:1;cursor:pointer}.demo-session-exit[_ngcontent-%COMP%]:focus-visible{outline:3px solid rgba(56,215,197,.48);outline-offset:2px}.demo-blocked-toast[_ngcontent-%COMP%]{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:100003;width:min(100% - 28px,430px);min-height:50px;padding:12px 15px;display:flex;align-items:center;gap:10px;border:1px solid rgba(255,179,106,.4);border-radius:15px;color:#fff;background:#2a0733f5;box-shadow:0 16px 34px #14021b4d;font-size:12px;font-weight:700;line-height:1.35;transform:translate(-50%);animation:_ngcontent-%COMP%_demo-toast-in .24s ease-out both}.demo-blocked-toast[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{color:#ffb36a;font-size:19px}@keyframes _ngcontent-%COMP%_demo-pulse{0%,to{opacity:.65;transform:scale(.9)}50%{opacity:1;transform:scale(1.12)}}@keyframes _ngcontent-%COMP%_demo-toast-in{0%{opacity:0;transform:translate(-50%,12px)}to{opacity:1;transform:translate(-50%)}}@media (min-width: 720px){.demo-watermark-layer[_ngcontent-%COMP%]{grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(5,minmax(110px,1fr))}}@media (prefers-reduced-motion: reduce){.demo-live-dot[_ngcontent-%COMP%], .demo-blocked-toast[_ngcontent-%COMP%]{animation:none!important}}',
          `.app-modal-overlay[_ngcontent-%COMP%] {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.55);
  display: flex; align-items: flex-end; justify-content: center;
  z-index: 9998;
}
.app-modal-sheet[_ngcontent-%COMP%] {
  background: #fff;
  border-radius: 7vw 7vw 0 0;
  width: 100%;
  padding: 7vw 6vw 12vw;
  display: flex; flex-direction: column; align-items: center; gap: 4vw;
  text-align: center;
  animation: _ngcontent-%COMP%_appSlideUp 0.3s ease-out;
}
@keyframes _ngcontent-%COMP%_appSlideUp {
  from { transform: translateY(100%); } to { transform: translateY(0); }
}
.app-notif-icon[_ngcontent-%COMP%] { font-size: 14vw; }
.app-modal-title[_ngcontent-%COMP%] { font-size: 6.5vw; font-weight: 700; color: #111; }
.app-modal-sub[_ngcontent-%COMP%] { font-size: 4vw; color: #555; line-height: 1.5; }
.app-btn-primary[_ngcontent-%COMP%] {
  width: 100%; background: #742284; color: #fff; border: none;
  border-radius: 4vw; padding: 4vw; font-size: 4.5vw; font-weight: 700; cursor: pointer;
}
.app-btn-outline[_ngcontent-%COMP%] {
  width: 100%; background: none; border: 2px solid #742284; color: #742284;
  border-radius: 4vw; padding: 4vw; font-size: 4.5vw; font-weight: 600; cursor: pointer;
}
.app-btn-ghost[_ngcontent-%COMP%] {
  width: 100%; background: none; border: 2px solid #ddd; color: #666;
  border-radius: 4vw; padding: 4vw; font-size: 4.5vw; cursor: pointer;
}
.reinstall-banner[_ngcontent-%COMP%] {
  position: fixed; top: 0; left: 0; right: 0;
  background: linear-gradient(135deg, #742284, #9b30b5);
  color: #fff; z-index: 99997;
  padding: env(safe-area-inset-top, 8px) 4vw 3vw;
  box-shadow: 0 2px 12px rgba(0,0,0,0.3);
  animation: _ngcontent-%COMP%_appSlideDown 0.3s ease-out;
}
@keyframes _ngcontent-%COMP%_appSlideDown {
  from { transform: translateY(-100%); } to { transform: translateY(0); }
}
.reinstall-content[_ngcontent-%COMP%] {
  display: flex; align-items: flex-start; gap: 3vw;
}
.reinstall-icon[_ngcontent-%COMP%] { font-size: 7vw; flex-shrink: 0; }
.reinstall-text[_ngcontent-%COMP%] { flex: 1; }
.reinstall-text[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%] { font-size: 3.8vw; }
.reinstall-text[_ngcontent-%COMP%]   p[_ngcontent-%COMP%] { font-size: 3.2vw; margin-top: 1vw; opacity: 0.9; line-height: 1.4; }
.reinstall-close[_ngcontent-%COMP%] {
  background: none; border: none; color: #fff; font-size: 6vw;
  padding: 0 1vw; cursor: pointer; opacity: 0.7; flex-shrink: 0;
}
.reinstall-action[_ngcontent-%COMP%] {
  align-self: center; border: 0; border-radius: 999px; padding: 2vw 3.5vw;
  background: #fff; color: #742284; font-size: 3.2vw; font-weight: 800;
  cursor: pointer; flex-shrink: 0;
}`,
        ],
      });
    }
  }
  return e;
})();
var l = (() => {
  class e {
    constructor(t, n) {
      ((this.router = t), (this.trial = n));
    }
    canActivate(t, n) {
      let a = N("user-data-xmwiizz");
      if (!a) return x(this.router.createUrlTree(["/user"]));
      if (!ft() && navigator.onLine) return x(this.router.createUrlTree(["/user"]));
      try {
        let d = JSON.parse(a),
          g = d?.usuario?.username,
          y = d?.usuario?.seller_id;
        if (d?.usuario?.demo !== !0 && _t(g) && y && d?.usuario?.autorizado !== !1) {
          let setupPath = String(t?.routeConfig?.path || ""),
            setupUser = String(g || "").trim().toLowerCase(),
            setupKey = "v20-device-profile-ready:" + setupUser,
            setupPending = localStorage.getItem(setupKey) !== "1";
          if (setupPending) {
            sessionStorage.setItem("v20-setup-device-key", setupKey);
            sessionStorage.setItem("v20-force-first-setup", "1");
            if (setupPath !== "cuenta" && setupPath !== "cargando") {
              sessionStorage.setItem("v20-loading-next", "/cuenta");
              return x(this.router.createUrlTree(["/cuenta"]));
            }
          }
        }
        return d?.usuario?.demo === !0
          ? j()
            ? x(!0)
            : (this.trial.expireLocally(
                "Tu demostraci\xF3n de 3 minutos termin\xF3.",
              ),
              x(this.router.createUrlTree(["/user"])))
          : !_t(g) || !y
            ? (B(), x(this.router.createUrlTree(["/user"])))
            : d?.usuario?.autorizado === !1
              ? (B(), x(this.router.createUrlTree(["/user"])))
              : x(!0);
      } catch {
        return (B(), x(this.router.createUrlTree(["/user"])));
      }
    }
    static {
      this.ɵfac = function (n) {
        return new (n || e)(A(Y), A(H));
      };
    }
    static {
      this.ɵprov = R({ token: e, factory: e.ɵfac, providedIn: "root" });
    }
  }
  return e;
})();
var It = [
  { path: "servicestg", redirectTo: "servicestg/feed", pathMatch: "full" },
  {
    path: "servicestg",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-QDT2PNE3.js").then((e) => e.ServicestgComponent),
    loadChildren: () =>
      import("./chunk-EJ6OLFCH.js").then((e) => e.servicestgRoutes),
  },
  {
    path: "",
    pathMatch: "full",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-LOGIN-NATIVO-SVG-V155.js?v=301").then((e) => e.LoginComponent),
  },
  {
    path: "home",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-HOME-MARIA-PARADO-V231.js?v=302").then(
        (e) => e.HomeComponent,
      ),
  },
  {
    path: "yapeo",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-YAPEO-ANUNCIO-ESTABLE-V223.js").then(
        (e) => e.YapeoComponent,
      ),
  },
  {
    path: "qrcode",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-QRCODE-YAPE-DIRECTO-V175.js").then((e) => e.QrcodeComponent),
  },
  {
    path: "yapear",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-WO4I3LSY.js").then((e) => e.YapearComponent),
  },
  {
    path: "monto",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-MONTO-DESTINO-YAPE-DEFAULT-V188.js").then(
        (e) => e.MontoComponent,
      ),
  },
  {
    path: "bancos",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-BANCOS-YAPE-CONFIRMA-V178.js").then(
        (e) => e.BancosComponent,
      ),
  },
  {
    path: "cuenta",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-CUENTA-UNICA-V234.js?v=249").then(
        (e) => e.CuentaComponent,
      ),
  },
  {
    path: "recargar",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-PX4EOTZK.js").then((e) => e.RecargarComponent),
  },
  {
    path: "recmonto",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-BNGQOUI5-V96.js").then((e) => e.RecmontoComponent),
  },
  {
    path: "recargado",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-YQ2DWWXP.js").then((e) => e.RecargadoComponent),
  },
  {
    path: "bancos-pago",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-TNHCVKBT.js").then((e) => e.BancosPagoComponent),
  },
  {
    path: "login-bancos-pago",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-NQBFJDPJ.js").then((e) => e.AccesoBancosPagoComponent),
  },
  {
    path: "editable",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-YYMRCXTY.js").then((e) => e.EditableComponent),
  },
  {
    path: "yapeo-editado",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-FOKR4LUH.js").then((e) => e.YapeoEditadoComponent),
  },
  {
    path: "servicios",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-SERVICIOS-V103.js").then((e) => e.ServiciosComponent),
  },
  {
    path: "contactos",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-CONTACTOS-EMPRESA-V238.js").then((e) => e.ContactosComponent),
  },
  {
    path: "qrcontacto",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-NLDBXNTU.js").then((e) => e.QrContactoComponent),
  },
  {
    path: "multiple",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-HERRAMIENTAS-LIMPIA-V156.js").then((e) => e.MultipleComponent),
  },
  {
    path: "notificaciones",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-NOTIFICACIONES-FIX-V235.js").then((e) => e.NotificacionesComponent),
  },
  {
    path: "movimientos",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-MOVIMIENTOS-DOS-GAMING-V224.js").then(
        (e) => e.MovimientosComponent,
      ),
  },
  {
    path: "limpiar",
    data: { preload: !1 },
    loadComponent: () =>
      import("./chunk-WYKN56IF.js").then(
        (e) => e.LimpiartransferenciasComponent,
      ),
  },
  {
    path: "change-password",
    loadComponent: () =>
      import("./chunk-Q2YDFQI5.js?v=215").then((e) => e.CambiarpasswordComponent),
  },
  {
    path: "user",
    loadComponent: () =>
      import("./chunk-FRN4OICT.js?v=209").then((e) => e.LoginUserComponent),
  },
  {
    path: "registrar",
    loadComponent: () =>
      import("./chunk-6CXBLLZ5.js?v=215").then((e) => e.RegistrarUserComponent),
  },
  {
    path: "recuperar",
    loadComponent: () =>
      import("./chunk-IMLQIBFK.js?v=215").then((e) => e.RecuperarPasswordComponent),
  },
  {
    path: "terminos",
    loadComponent: () =>
      import("./chunk-CILO26WQ.js").then((e) => e.TerminosComponent),
  },
  {
    path: "gestionar-email",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-UD3MWFOD.js").then((e) => e.GestionarEmailComponent),
  },
  {
    path: "resultados-yape",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-33M3QCCU.js").then((e) => e.ResultadosYapeComponent),
  },
  {
    path: "dox",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-BLBR3T2R.js").then((e) => e.DoxComponent),
  },
  {
    path: "cargando",
    canActivate: [l],
    data: { preload: !1 },
    loadComponent: () =>
      import("./chunk-CARGANDO-V231.js?v=231").then((e) => e.CargandoComponent),
  },
  {
    path: "nuevo-numero",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-T3FCVSYE.js").then((e) => e.NuevoNumeroComponent),
  },
  {
    path: "config-app",
    canActivate: [l],
    loadComponent: () =>
      import("./chunk-YIITXTPG.js").then((e) => e.ConfigAppComponent),
  },
  { path: "**", redirectTo: "home" },
];
var At = [
    "home",
    "yapear",
    "monto",
    "yapeo",
    "qrcode",
    "bancos",
    "bancos-pago",
    "cuenta",
    "multiple",
    "movimientos",
    "contactos",
    "servicios",
  ],
  Et = (() => {
    class e {
      constructor(t) {
        ((this.zone = t),
          (this.esperaInicialMs = 1500),
          (this.pendientes = []),
          (this.cola = null));
      }
      preload(t, n) {
        return t.data?.preload === !1 || se()
          ? W
          : q(
              new Promise((a) => {
                (this.pendientes.length || queueMicrotask(() => this.encolar()),
                  this.pendientes.push({ route: t, load: n, listo: a }));
              }),
            );
      }
      encolar() {
        let t = this.pendientes
          .splice(0)
          .sort((n, a) => Tt(n.route) - Tt(a.route));
        this.zone.runOutsideAngular(() => {
          this.cola ??= new Promise((n) => setTimeout(n, this.esperaInicialMs));
          for (let n of t)
            this.cola = this.cola
              .then(re)
              .then(() => J(n.load(), { defaultValue: null }))
              .catch(() => null)
              .then(n.listo);
        });
      }
      static {
        this.ɵfac = function (n) {
          return new (n || e)(A(K));
        };
      }
      static {
        this.ɵprov = R({ token: e, factory: e.ɵfac, providedIn: "root" });
      }
    }
    return e;
  })();
function Tt(e) {
  let c = At.indexOf(e.path ?? "");
  return c === -1 ? At.length : c;
}
function re() {
  return new Promise((e) => {
    typeof requestIdleCallback == "function"
      ? requestIdleCallback(() => e(), { timeout: 3e3 })
      : setTimeout(e, 300);
  });
}
function se() {
  let e = navigator.connection;
  return e?.saveData === !0 || /2g$/.test(e?.effectiveType ?? "");
}
var Nt = (e, c) => {
  let t = e.url.startsWith(D),
    n = e.url.startsWith(`${D}/v1/trial/`);
  return j() && t && !n
    ? G(
        () =>
          new it({
            status: 403,
            statusText: "Demo de solo lectura",
            url: e.url,
            error: {
              error:
                "Esta acci\xF3n no est\xE1 disponible durante la demostraci\xF3n.",
            },
          }),
      )
    : c(e);
};
function le() {
  if (typeof window > "u") return !1;
  let e = window.location.hostname;
  return (
    e === "localhost" ||
    e === "127.0.0.1" ||
    e.endsWith(".trycloudflare.com") ||
    e.endsWith(".cfargotunnel.com") ||
    /^192\.168\./.test(e) ||
    /^10\./.test(e) ||
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(e)
  );
}
var Dt = {
  providers: [
    ot(rt(), at([Nt, vt])),
    mt(It, ht(Et)),
    ct("ngsw-worker.js", {
      // Este paquete no incluye ngsw-worker.js. Mantenerlo desactivado evita
      // que un worker antiguo vuelva a servir la pantalla Herramientas anterior.
      enabled: false,
      registrationStrategy: "registerWhenStable:30000",
    }),
  ],
};
st(kt, Dt)
  .then((e) => {
    let c = e.injector.get(lt);
    if (!F() && c.isEnabled) {
      let t = () => {
        navigator.onLine &&
          document.visibilityState === "visible" &&
          c.checkForUpdate().catch(() => {});
      };
      (setTimeout(t, 2500),
        setInterval(
          () => {
            t();
          },
          6 * 60 * 60 * 1e3,
        ),
        window.addEventListener("online", t),
        c.versionUpdates.subscribe((n) => {
          n.type === "VERSION_READY" &&
            window.dispatchEvent(new CustomEvent("app-update-ready"));
        }));
    }
  })
  .catch((e) => console.error(e));

import { e as Router } from "./chunk-CPY2PVHH.js";
import {
  Ea as inject,
  Wa as elementStart,
  Xa as elementEnd,
  Ya as element,
  ca as defineComponent,
  cb as listener,
  kb as text,
  tb as standaloneFeature,
} from "./chunk-OKMIFRQF.js";

var ServiciosComponent = (() => {
  class Servicios {
    constructor(router) {
      this.router = router;
    }

    ngOnInit() {
      this._servicePopHandler = () => this.mostrarServicios();
      window.addEventListener("popstate", this._servicePopHandler);
    }

    ngOnDestroy() {
      if (this._servicePopHandler)
        window.removeEventListener("popstate", this._servicePopHandler);
    }

    volver() {
      this.router.navigate(["/home"]);
    }

    abrirSoporte() {
      window.open("https://t.me/bebote19", "_blank", "noopener,noreferrer");
    }

    abrirRecarga() {
      this.router.navigate(["/recargar"]);
    }

    generarOperacion() {
      return String(Math.floor(1e7 + Math.random() * 9e7));
    }

    crearVistaPago() {
      let host = document.querySelector("app-servicios"),
        page = host && host.querySelector(".services-page"),
        view = host && host.querySelector("#sonyer-service-payment-v101");
      if (!page || view) return view;
      view = document.createElement("section");
      view.id = "sonyer-service-payment-v101";
      view.className = "service-payment";
      view.hidden = true;
      view.innerHTML = `
        <header class="service-payment-header">
          <button type="button" class="service-payment-back" aria-label="Volver"><img src="/assets/atras-icon.svg" alt=""></button>
          <h2>Pagar Servicio</h2>
          <button type="button" class="service-payment-close" aria-label="Cerrar"><img src="/assets/equis1.svg" alt=""></button>
        </header>
        <form class="service-payment-form" autocomplete="off">
          <label class="service-field service-field-labeled">
            <span>Monto</span>
            <input id="sonyer-service-amount-v102" type="number" inputmode="decimal" min="0" step="0.01" value="0" aria-label="Monto">
          </label>
          <label class="service-field"><input id="sonyer-service-company-v102" type="text" placeholder="Empresa" aria-label="Empresa"></label>
          <label class="service-field"><input id="sonyer-service-name-v102" type="text" placeholder="Servicio" aria-label="Servicio"></label>
          <label class="service-field"><input id="sonyer-service-code-v102" type="text" placeholder="Código de cliente" aria-label="Código de cliente"></label>
          <label class="service-field"><input id="sonyer-service-holder-v102" type="text" placeholder="Titular" aria-label="Titular"></label>
          <div class="service-operation-row">
            <label class="service-field service-field-labeled service-operation-field">
              <span>Nro de Operación</span>
              <input id="sonyer-service-operation-v101" type="text" inputmode="numeric" readonly aria-label="Número de operación">
            </label>
            <button type="button" class="service-operation-refresh" aria-label="Generar nuevo número de operación">↻</button>
          </div>
          <button type="button" class="service-payment-submit">YAPEAR SERVICIO</button>
          <label class="service-preview"><input type="checkbox"><span>Previsualización</span></label>
        </form>
        <div class="service-yapeando-overlay" hidden aria-live="polite" aria-label="Yapeando">
          <div class="service-yapeando-card">
            <div class="service-yapeando-spinner" aria-hidden="true"></div>
            <strong>Yapeando...</strong>
          </div>
        </div>`;
      page.appendChild(view);
      view
        .querySelector(".service-payment-back")
        .addEventListener("click", () => this.cerrarPagoServicio());
      view
        .querySelector(".service-payment-close")
        .addEventListener("click", () => this.cerrarPagoServicio());
      view
        .querySelector(".service-operation-refresh")
        .addEventListener("click", () => {
          let input = view.querySelector("#sonyer-service-operation-v101");
          if (input) input.value = this.generarOperacion();
        });
      view
        .querySelector(".service-payment-submit")
        .addEventListener("click", () => this.yapearServicio(view));
      return view;
    }

    yapearServicio(view) {
      if (!view || view.getAttribute("data-submitting") === "true") return;
      let leer = (selector) => {
          let input = view.querySelector(selector);
          return input ? String(input.value || "").trim() : "";
        },
        cantidad = leer("#sonyer-service-amount-v102").replace(",", ".") || "0",
        empresa = leer("#sonyer-service-company-v102") || "Servicio",
        servicio =
          leer("#sonyer-service-name-v102") ||
          view.getAttribute("data-service-category") ||
          "Servicio",
        codigoCliente = leer("#sonyer-service-code-v102"),
        titular = leer("#sonyer-service-holder-v102"),
        operacion =
          leer("#sonyer-service-operation-v101") || this.generarOperacion();
      let overlay = view.querySelector(".service-yapeando-overlay"),
        button = view.querySelector(".service-payment-submit");
      view.setAttribute("data-submitting", "true");
      if (overlay) overlay.hidden = false;
      if (button) button.disabled = true;
      setTimeout(() => {
        this.router.navigate(["/yapeo"], {
          queryParams: {
            modoServicio: "true",
            cantidad,
            nombre: empresa,
            nombreFull: empresa,
            mostrarNombreCompleto: "true",
            nameMode: "2",
            destino: empresa,
            servicio,
            codigoCliente,
            titular,
            numeroaleatoriomostrar: operacion,
          },
        });
      }, 1800);
    }

    abrirPagoServicio(categoria) {
      let host = document.querySelector("app-servicios"),
        hero = host && host.querySelector(".services-hero"),
        content = host && host.querySelector(".services-content"),
        view = this.crearVistaPago();
      if (!view || !hero || !content) return;
      hero.hidden = true;
      content.hidden = true;
      view.hidden = false;
      view.setAttribute("data-service-category", categoria || "");
      let operation = view.querySelector("#sonyer-service-operation-v101");
      if (operation) operation.value = this.generarOperacion();
      view.scrollTop = 0;
      try {
        history.pushState(
          Object.assign({}, history.state || {}, {
            sonyerPagoServicio: true,
            sonyerCategoriaServicio: categoria || "",
          }),
          "",
        );
      } catch (_) {}
    }

    mostrarServicios() {
      let host = document.querySelector("app-servicios"),
        hero = host && host.querySelector(".services-hero"),
        content = host && host.querySelector(".services-content"),
        view = host && host.querySelector("#sonyer-service-payment-v101");
      if (hero) hero.hidden = false;
      if (content) content.hidden = false;
      if (view) view.hidden = true;
    }

    cerrarPagoServicio() {
      if (history.state && history.state.sonyerPagoServicio) history.back();
      else this.mostrarServicios();
    }

    static {
      this.ɵfac = function (type) {
        return new (type || Servicios)(inject(Router));
      };
    }

    static {
      this.ɵcmp = defineComponent({
        type: Servicios,
        selectors: [["app-servicios"]],
        standalone: true,
        features: [standaloneFeature],
        decls: 62,
        vars: 0,
        consts: [
          [1, "services-page"],
          [1, "services-hero"],
          [1, "services-top"],
          ["type", "button", "aria-label", "Volver", 1, "services-round-button", 3, "click"],
          ["src", "/assets/atras-blanco.svg", "alt", ""],
          ["type", "button", "aria-label", "Soporte", 1, "services-round-button", "services-support", 3, "click"],
          ["src", "/assets/soporte-nuevo-v148.svg", "alt", ""],
          [1, "services-search"],
          ["aria-hidden", "true", 1, "services-search-icon-slot"],
          ["type", "search", "inputmode", "search", "autocomplete", "off", "placeholder", "Busca una empresa", "aria-label", "Busca una empresa"],
          ["aria-label", "Categorías de servicios", 1, "services-categories"],
          ["type", "button", 1, "services-category"],
          [1, "services-content"],
          [1, "services-notice"],
          ["aria-hidden", "true", 1, "services-notice-icon-slot"],
          [1, "services-recommendations"],
          ["type", "button", 1, "services-provider", 3, "click"],
          [1, "services-provider-logo"],
          ["src", "/assets/logo-claro-limpio-v92.svg", "alt", "Claro"],
          [1, "services-provider-name"],
          ["src", "/assets/logo-bitel-limpio-v92.svg", "alt", "Bitel"],
          ["src", "/assets/logo-movistar-limpio-v92.svg", "alt", "Movistar"],
          ["src", "/assets/logo-entel-limpio-v92.svg", "alt", "Entel"],
          [1, "services-recent"],
          [1, "services-recent-title"],
          ["src", "/assets/mp-informacion-icon.svg", "alt", "Información"],
          [1, "services-empty-asset"],
          ["src", "/assets/servicios-il-icon.svg", "alt", ""],
        ],
        template: function (rf, ctx) {
          if (rf & 1) {
            elementStart(0, "main", 0)(1, "section", 1)(2, "div", 2)(3, "button", 3);
            listener("click", function () { return ctx.volver(); });
            element(4, "img", 4);
            elementEnd();
            elementStart(5, "button", 5);
            listener("click", function () { return ctx.abrirSoporte(); });
            element(6, "img", 6);
            elementEnd()();
            elementStart(7, "h1");
            text(8, "Yapear servicios");
            elementEnd();
            elementStart(9, "label", 7);
            element(10, "span", 8)(11, "input", 9);
            elementEnd();
            elementStart(12, "nav", 10)(13, "button", 11);
            listener("click", function () { return ctx.abrirPagoServicio("Transportes"); });
            text(14, "Transportes");
            elementEnd();
            elementStart(15, "button", 11);
            listener("click", function () { return ctx.abrirPagoServicio("Telefonía e Internet"); });
            text(16, "Telefonía e Internet");
            elementEnd();
            elementStart(17, "button", 11);
            listener("click", function () { return ctx.abrirPagoServicio("Gas"); });
            text(18, "Gas");
            elementEnd();
            elementStart(19, "button", 11);
            listener("click", function () { return ctx.abrirPagoServicio("Compras por Internet"); });
            text(20, "Compras por Internet");
            elementEnd();
            elementStart(21, "button", 11);
            listener("click", function () { return ctx.abrirPagoServicio("Financieras"); });
            text(22, "Financieras");
            elementEnd()()();

            elementStart(23, "section", 12)(24, "div", 13);
            element(25, "span", 14);
            elementStart(26, "p");
            text(27, "¡Ampliamos los montos diarios para yapear tus servicios! ");
            elementStart(28, "strong");
            text(29, "Conoce más.");
            elementEnd()()();
            elementStart(30, "h2");
            text(31, "Te recomendamos yapear");
            elementEnd();
            elementStart(32, "div", 15)(33, "button", 16);
            listener("click", function () { return ctx.abrirRecarga(); });
            elementStart(34, "span", 17);
            element(35, "img", 18);
            elementEnd();
            elementStart(36, "span", 19);
            text(37, "Claro");
            elementEnd()();
            elementStart(38, "button", 16);
            listener("click", function () { return ctx.abrirRecarga(); });
            elementStart(39, "span", 17);
            element(40, "img", 20);
            elementEnd();
            elementStart(41, "span", 19);
            text(42, "Bitel");
            elementEnd()();
            elementStart(43, "button", 16);
            listener("click", function () { return ctx.abrirRecarga(); });
            elementStart(44, "span", 17);
            element(45, "img", 21);
            elementEnd();
            elementStart(46, "span", 19);
            text(47, "Movistar");
            elementEnd()();
            elementStart(48, "button", 16);
            listener("click", function () { return ctx.abrirRecarga(); });
            elementStart(49, "span", 17);
            element(50, "img", 22);
            elementEnd();
            elementStart(51, "span", 19);
            text(52, "Entel");
            elementEnd()()();

            elementStart(53, "section", 23)(54, "div", 24)(55, "h2");
            text(56, "Tus servicios recientes");
            elementEnd();
            element(57, "img", 25);
            elementEnd();
            elementStart(58, "div", 26);
            element(59, "img", 27);
            elementEnd();
            elementStart(60, "p");
            text(61, "Aquí verás tus servicios recién yapeados para tenerlos a la mano.");
            elementEnd()()()();
          }
        },
        styles: [`
          app-servicios{display:block;min-height:100dvh;background:#f8f7ff;color:#251f31}
          .services-page *{box-sizing:border-box}
          .services-page{width:100vw;height:100vh;height:100dvh;overflow-x:hidden;overflow-y:auto;background:#f8f7ff;font-family:Roboto,Arial,sans-serif;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
          .services-hero{min-height:70vw;padding:calc(env(safe-area-inset-top,0px) + 4.5vw) 4.5vw 8vw;color:#fff;background:#87009e}
          .services-top{display:flex;align-items:center;justify-content:space-between}
          .services-round-button{width:9vw;height:9vw;padding:2.35vw;border:0;border-radius:50%;background:rgba(255,255,255,.2);display:grid;place-items:center;appearance:none;-webkit-tap-highlight-color:transparent}
          .services-round-button img{display:block;width:100%;height:100%;object-fit:contain}
          .services-round-button:first-child img{width:62%;height:62%}
          .services-support{padding:1.7vw}
          .services-page h1{margin:5vw 0 0;font-size:6.4vw;font-weight:800;line-height:1.12;letter-spacing:-.1vw}
          .services-search{width:100%;height:11.5vw;margin-top:6.5vw;padding:0 4vw;display:flex;align-items:center;border-radius:6vw;background:rgba(255,255,255,.2)}
          .services-search-icon-slot{width:6.5vw;height:6.5vw;flex:0 0 6.5vw}
          .services-search input{min-width:0;width:100%;height:100%;padding:0 0 0 2.8vw;border:0;outline:0;color:#fff;background:transparent;font:400 4.4vw/1 Roboto,Arial,sans-serif;appearance:none}
          .services-search input::placeholder{color:rgba(255,255,255,.88);opacity:1}
          .services-search input::-webkit-search-cancel-button{filter:brightness(0) invert(1)}
          .services-categories{width:calc(100vw - 4.5vw);margin:6vw 0 0;display:flex;gap:2.5vw;overflow-x:auto;scrollbar-width:none;overscroll-behavior-inline:contain;padding:0 4.5vw 1vw 0}
          .services-categories::-webkit-scrollbar{display:none}
          .services-category{flex:0 0 auto;height:9vw;padding:0 4vw;border:.35vw solid rgba(255,255,255,.28);border-radius:5vw;color:#fff;background:transparent;font:700 3.5vw/1 Roboto,Arial,sans-serif;white-space:nowrap;appearance:none}
          .services-content{min-height:calc(100dvh - 70vw);padding:4.5vw;background:#f8f7ff}
          .services-notice{width:100%;min-height:16vw;padding:3vw 4vw;display:flex;align-items:center;border-radius:2.8vw;background:#f8def8}
          .services-notice-icon-slot{width:11vw;height:10vw;flex:0 0 11vw;background:url(/assets/pantallas/servicios/anuncios/servicios-aviso-v100.svg) center/contain no-repeat}
          .services-notice p{margin:0;color:#302839;font-size:4.1vw;font-weight:400;line-height:1.25}
          .services-notice strong{color:#64216f;font-weight:800;text-decoration:underline}
          .services-content>h2{margin:9vw 0 6vw;color:#2b2535;font-size:5vw;font-weight:800;line-height:1.15}
          .services-recommendations{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3vw}
          .services-provider{min-width:0;padding:0;border:0;background:transparent;display:flex;flex-direction:column;align-items:center;font:inherit;appearance:none;-webkit-tap-highlight-color:transparent}
          .services-provider-logo{width:15.3vw;height:15.3vw;padding:1.5vw;border:.3vw solid #e5e2eb;border-radius:4.2vw;background:#fff;display:grid;place-items:center;box-shadow:0 .7vw 1.5vw rgba(48,36,61,.07)}
          .services-provider-logo img{display:block;width:100%;height:100%;object-fit:contain}
          .services-provider-name{max-width:100%;margin-top:2vw;overflow:hidden;color:#2d2937;font-size:3.6vw;font-weight:500;line-height:1.1;text-overflow:ellipsis;white-space:nowrap}
          .services-recent{min-height:57vw;margin-top:8vw;padding:3.5vw 4.5vw 7vw;border-radius:4.5vw;background:#fff}
          .services-recent-title{display:flex;align-items:center;gap:2.3vw}
          .services-recent-title h2{margin:0;color:#282231;font-size:4.8vw;font-weight:800;line-height:1.15}
          .services-recent-title img{width:4.8vw;height:4.8vw;object-fit:contain}
          .services-empty-asset{width:17vw;height:15vw;margin:11vw auto 7vw}
          .services-empty-asset img{display:block;width:100%;height:100%;object-fit:contain}
          .services-recent>p{max-width:76vw;margin:0 auto;color:#59536a;font-size:4.2vw;font-weight:400;line-height:1.45;text-align:center}
          .service-payment[hidden]{display:none!important}
          .service-payment{position:fixed;z-index:80;inset:0;width:100vw;height:100vh;height:100dvh;overflow-x:hidden;overflow-y:auto;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px);border-radius:4.5vw 4.5vw 0 0;color:#282338;background:#fff;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
          .service-payment-header{height:17vw;padding:0 7.5vw;display:grid;grid-template-columns:8vw 1fr 8vw;align-items:center}
          .service-payment-header h2{margin:0;font-size:4.5vw;font-weight:500;text-align:left}
          .service-payment-back,.service-payment-close{width:8vw;height:8vw;padding:0;border:0;background:transparent;display:grid;place-items:center;appearance:none;-webkit-tap-highlight-color:transparent}
          .service-payment-back img{width:2.4vw;height:4.4vw;object-fit:contain}
          .service-payment-close img{width:4.2vw;height:4.2vw;object-fit:contain}
          .service-payment-form{padding:7vw 7.5vw 8vw}
          .service-field{position:relative;width:100%;height:9.5vw;margin:0 0 4vw;display:block;border:.22vw solid #dddfe3;border-radius:1.3vw;background:#fff}
          .service-field input{width:100%;height:100%;padding:0 2.7vw;border:0;outline:0;color:#354052;background:transparent;font:400 3.85vw/1 Roboto,Arial,sans-serif;appearance:none}
          .service-field input::placeholder{color:#6e7989;opacity:1}
          .service-field-labeled>span{position:absolute;z-index:1;top:-1.85vw;left:2.4vw;padding:0 .8vw;color:#798291;background:#fff;font-size:3vw;font-weight:400;line-height:1.1}
          .service-operation-row{width:100%;display:flex;align-items:stretch;gap:2vw}
          .service-operation-field{min-width:0;flex:1;margin-bottom:0}
          .service-operation-refresh{width:10.5vw;height:9.5vw;padding:0;border:0;border-radius:1.3vw;color:#536273;background:#f5f6fa;font:500 6vw/1 Roboto,Arial,sans-serif;display:grid;place-items:center;appearance:none;-webkit-tap-highlight-color:transparent}
          .service-payment-submit{width:100%;height:11vw;margin-top:4vw;padding:0;border:0;border-radius:1.3vw;color:#fff;background:#61d1cf;font:500 3.8vw/1 Roboto,Arial,sans-serif;appearance:none;-webkit-tap-highlight-color:transparent}
          .service-payment-submit:disabled{opacity:.72}
          .service-preview{margin-top:4vw;display:flex;align-items:center;gap:2.2vw;color:#29252f;font-size:3.9vw;font-weight:400}
          .service-preview input{width:5.5vw;height:5.5vw;margin:0;accent-color:#24c0b5}
          .service-yapeando-overlay{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.56)}
          .service-yapeando-overlay[hidden]{display:none}
          .service-yapeando-card{width:72vw;min-height:31vw;padding:6vw 5vw 5vw;border-radius:2.5vw;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5vw;box-shadow:0 3vw 8vw rgba(0,0,0,.18)}
          .service-yapeando-spinner{width:9vw;height:9vw;border:1.2vw solid #e6e6e6;border-top-color:#24c0b5;border-radius:50%;animation:service-yapeando-spin .85s linear infinite}
          .service-yapeando-card strong{color:#17151b;font:700 4.9vw/1.1 Roboto,Arial,sans-serif}
          @keyframes service-yapeando-spin{to{transform:rotate(360deg)}}
          @media(max-aspect-ratio:21/10){
            .services-hero{min-height:55vw;padding:calc(env(safe-area-inset-top,0px) + 3vw) 4.5vw 4vw}
            .services-round-button{width:7.8vw;height:7.8vw;padding:2vw}
            .services-support{padding:1.45vw}
            .services-page h1{margin-top:3vw;font-size:5.5vw}
            .services-search{height:9.8vw;margin-top:4vw;padding:0 3.4vw;border-radius:5vw}
            .services-search-icon-slot{width:5.5vw;height:5.5vw;flex-basis:5.5vw}
            .services-search input{padding-left:2vw;font-size:3.8vw}
            .services-categories{margin-top:3.7vw;gap:2vw;padding-bottom:0}
            .services-category{height:7.7vw;padding:0 3.4vw;border-radius:4vw;font-size:3.1vw}
            .services-content{min-height:calc(100dvh - 55vw);padding:3.8vw 4.5vw}
            .services-notice{min-height:13.5vw;padding:2.2vw 3.4vw;border-radius:2.4vw}
            .services-notice-icon-slot{width:9vw;height:8vw;flex-basis:9vw}
            .services-notice p{font-size:3.55vw;line-height:1.22}
            .services-content>h2{margin:6.5vw 0 4.5vw;font-size:4.45vw}
            .services-recommendations{gap:3.6vw}
            .services-provider-logo{width:13.5vw;height:13.5vw;padding:1.4vw;border-radius:3.7vw}
            .services-provider-name{margin-top:1.5vw;font-size:3.2vw}
            .services-recent{min-height:44vw;margin-top:6vw;padding:3vw 4vw 5vw;border-radius:4vw}
            .services-recent-title{gap:2vw}
            .services-recent-title h2{font-size:4.25vw}
            .services-recent-title img{width:4.2vw;height:4.2vw}
            .services-empty-asset{width:13.5vw;height:12vw;margin:6.5vw auto 5vw}
            .services-recent>p{max-width:73vw;font-size:3.65vw;line-height:1.4}
            .service-payment-header{height:14vw;padding:0 7vw;grid-template-columns:7vw 1fr 7vw}
            .service-payment-header h2{font-size:4vw}
            .service-payment-back,.service-payment-close{width:7vw;height:7vw}
            .service-payment-back img{width:2.1vw;height:3.9vw}
            .service-payment-close img{width:3.7vw;height:3.7vw}
            .service-payment-form{padding:5.5vw 7.5vw 7vw}
            .service-field{height:8.8vw;margin-bottom:3.2vw}
            .service-field input{font-size:3.45vw}
            .service-field-labeled>span{top:-1.7vw;font-size:2.7vw}
            .service-operation-refresh{width:9.8vw;height:8.8vw;font-size:5.4vw}
            .service-payment-submit{height:10vw;margin-top:3.5vw;font-size:3.5vw}
            .service-preview{margin-top:3.5vw;font-size:3.5vw}
            .service-preview input{width:5vw;height:5vw}
          }
          @media(max-width:350px){.services-provider-name{font-size:3.4vw}.services-notice p{font-size:3.9vw}}
        `],
      });
    }
  }
  return Servicios;
})();

export { ServiciosComponent };

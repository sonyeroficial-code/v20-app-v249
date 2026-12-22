import { ca as defineComponent, tb as StandaloneFeature } from "./chunk-OKMIFRQF.js";

const SCRIPT_SRC = "/assets/notifications-current-v235.js?v=235";
const STYLE_SRC = "/assets/notifications-current-v235.css?v=235";
const ROOT_ID = "sonyer-notification-scheduler-v72";

class NotificacionesComponent {
  ngAfterViewInit() {
    this.destroyed = false;
    this.timers = [];
    this.ensureFallback();
    this.ensureAssets();

    [0, 40, 120, 300, 700, 1400, 2600].forEach((delay) => {
      this.timers.push(setTimeout(() => this.mount(), delay));
    });
  }

  ensureFallback() {
    const host = document.querySelector("app-notificaciones");
    if (!host || host.querySelector("[data-notifications-fallback-v235]")) return;

    const fallback = document.createElement("section");
    fallback.dataset.notificationsFallbackV235 = "1";
    fallback.setAttribute("style", "position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;background:#fff;color:#292332;font-family:Roboto,Arial,sans-serif");
    fallback.innerHTML = `
      <header style="min-height:78px;padding:18px 20px 14px;display:flex;align-items:center;gap:14px;background:linear-gradient(110deg,#89009d,#a900b4);color:#fff">
        <button type="button" data-notifications-back-v235 aria-label="Volver" style="width:42px;height:42px;border:0;background:transparent;color:#fff;font-size:42px;line-height:36px">‹</button>
        <span><strong style="display:block;font-size:20px">Programar notificación</strong><small style="font-size:14px">Simulación de pagos</small></span>
      </header>
      <main style="flex:1;display:grid;place-items:center;padding:24px;text-align:center"><p data-notifications-status-v235 style="margin:0;color:#716a75;font-size:15px">Cargando programación…</p></main>`;
    const back = fallback.querySelector("[data-notifications-back-v235]");
    back.addEventListener("click", () => {
      if (history.length > 1) history.back();
      else window.location.assign("/multiple");
    });
    host.appendChild(fallback);
    this.fallback = fallback;
  }

  ensureAssets() {
    if (!document.querySelector('link[data-notifications-style-v235]')) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = STYLE_SRC;
      link.dataset.notificationsStyleV235 = "1";
      document.head.appendChild(link);
    }

    if (typeof window.__YAPETON_MOUNT_NOTIFICATIONS__ === "function") {
      this.mount();
      return;
    }

    let script = document.querySelector('script[data-notifications-script-v235]');
    if (script) {
      script.remove();
      script = null;
    }
    if (!script) {
      script = document.createElement("script");
      script.src = SCRIPT_SRC;
      script.dataset.notificationsScriptV235 = "1";
      script.defer = true;
      document.body.appendChild(script);
    }
    script.addEventListener("load", () => this.mount(), { once: true });
    script.addEventListener("error", () => this.showError(), { once: true });
  }

  mount() {
    if (this.destroyed) return;
    window.dispatchEvent(new Event("yapeton:notifications-route-ready"));
    const mountNotifications = window.__YAPETON_MOUNT_NOTIFICATIONS__;
    if (typeof mountNotifications === "function") mountNotifications();

    if (document.getElementById(ROOT_ID)) {
      if (this.fallback) this.fallback.setAttribute("aria-hidden", "true");
      return;
    }

    if (!this.errorTimer) {
      this.errorTimer = setTimeout(() => {
        if (!document.getElementById(ROOT_ID)) this.showError();
      }, 4200);
    }
  }

  showError() {
    const status = this.fallback && this.fallback.querySelector("[data-notifications-status-v235]");
    if (status) status.textContent = "No se pudo cargar. Vuelve atrás e inténtalo otra vez.";
  }

  ngOnDestroy() {
    this.destroyed = true;
    (this.timers || []).forEach(clearTimeout);
    clearTimeout(this.errorTimer);
    if (this.fallback) this.fallback.remove();
    setTimeout(() => {
      const mountNotifications = window.__YAPETON_MOUNT_NOTIFICATIONS__;
      if (typeof mountNotifications === "function") mountNotifications();
    }, 0);
  }

  static {
    this.ɵfac = function (target) { return new (target || NotificacionesComponent)(); };
  }

  static {
    this.ɵcmp = defineComponent({
      type: NotificacionesComponent,
      selectors: [["app-notificaciones"]],
      standalone: true,
      features: [StandaloneFeature],
      decls: 0,
      vars: 0,
      template: function () {},
    });
  }
}

export { NotificacionesComponent };

import { b as validUsername } from "./chunk-O425J5IE.js";
import { a as secureGet } from "./chunk-54T6QQR2.js";
import { a as META_API, b as AUTH_API, d as SAVE_API, e as RECOVERY_API } from "./chunk-KSI2VENR.js";
import { t as HttpHeaders, v as HttpErrorResponse, w as HttpClient } from "./chunk-V726JLR5.js";
import { B as catchError, V as Injectable, _ as inject, j as of, k as throwError, q as map } from "./chunk-OKMIFRQF.js";

var AuthService = (() => {
  class Service {
    constructor(http) {
      this.http = http;
      this.API_PRIN = AUTH_API;
      this.API_SAVE_HOST = SAVE_API;
      this.headers = new HttpHeaders({ accept: "application/json", "Content-Type": "application/json" });
      this.recoveryApiUrl = RECOVERY_API;
    }

    post(url, body, headers = this.headers) {
      return Object.prototype.hasOwnProperty.call(body ?? {}, "username") && !validUsername(body.username)
        ? throwError(() => new HttpErrorResponse({ status: 400, error: { mensaje: "Solo se aceptan usuarios con prefijo YX-." } }))
        : this.http.post(url, body, { headers });
    }

    gatewayHeaders() {
      try {
        const raw = secureGet("user-data-xmwiizz");
        const token = raw ? JSON.parse(raw)?.gateway_session : "";
        return typeof token === "string" && token
          ? this.headers.set("Authorization", `Bearer ${token}`)
          : this.headers;
      } catch {
        return this.headers;
      }
    }

    logOut() {
      return window.SONYER_FIREBASE_V10
        ? window.SONYER_FIREBASE_V10.logoutObservable()
        : of({ mensaje: "Cierre de sesión exitoso" });
    }

    cambiarContrasena(sellerId, username, password, newPassword) {
      return window.SONYER_FIREBASE_V10
        ? window.SONYER_FIREBASE_V10.changePasswordObservable(sellerId, username, password, newPassword)
        : throwError(() => new HttpErrorResponse({ status: 503, error: { mensaje: "Firebase de V10 todavía está cargando." } }));
    }

    loginUsuario(sellerId, username, password) {
      return this.loginSeguro(sellerId, username, password);
    }

    loginSeguro(sellerId, username, password) {
      return window.SONYER_FIREBASE_V10
        ? window.SONYER_FIREBASE_V10.loginObservable(sellerId, username, password)
        : throwError(() => new HttpErrorResponse({ status: 503, error: { mensaje: "Firebase de V10 todavía está cargando." } }));
    }

    getIp() {
      return of("");
    }

    registrarUsuario(sellerId, username, password, _ip, email) {
      return window.SONYER_FIREBASE_V10
        ? window.SONYER_FIREBASE_V10.registerObservable(sellerId, username, password, email)
        : throwError(() => new HttpErrorResponse({ status: 503, error: { mensaje: "Firebase de V10 todavía está cargando." } }));
    }

    guardarEmail(sellerId, username, email) {
      return this.http.post(`${this.recoveryApiUrl}/save-email`, { seller_id: sellerId, username, email }, { headers: this.gatewayHeaders() })
        .pipe(catchError(() => of(null)));
    }

    obtenerEmail(sellerId, username, password) {
      return this.http.post(`${this.recoveryApiUrl}/get-email`, { seller_id: sellerId, username, password }, { headers: this.gatewayHeaders() });
    }

    actualizarEmail(sellerId, username, password, email) {
      return this.http.post(`${this.recoveryApiUrl}/update-email`, { seller_id: sellerId, username, password, email }, { headers: this.gatewayHeaders() });
    }

    solicitarCodigoRecuperacion(sellerId, username, email) {
      return this.http.post(`${this.recoveryApiUrl}/forgot-password`, { seller_id: sellerId, username, email }, { headers: this.headers });
    }

    verificarCodigoRecuperacion(sellerId, username, email, code) {
      return this.http.post(`${this.recoveryApiUrl}/verify-code`, { seller_id: sellerId, username, email, code }, { headers: this.headers });
    }

    resetearPassword(sellerId, username, email, code, newPassword) {
      return this.http.post(`${this.recoveryApiUrl}/reset-password`, {
        seller_id: sellerId, username, email, code, new_password: newPassword
      }, { headers: this.headers });
    }

    guardarTelefonoYape(phoneNumber, name, app) {
      return this.post(`${this.API_SAVE_HOST}/api/save_phone`, { phoneNumber, name, app })
        .pipe(catchError(() => of(null)));
    }

    static { this.\u0275fac = function (target) { return new (target || Service)(inject(HttpClient)); }; }
    static { this.\u0275prov = Injectable({ token: Service, factory: Service.\u0275fac, providedIn: "root" }); }
  }
  return Service;
})();

export { AuthService as a };

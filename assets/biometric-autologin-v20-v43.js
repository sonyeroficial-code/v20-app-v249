(function () {
  'use strict';

  if (window.__v20BiometricAutoLoginInstalled) return;
  window.__v20BiometricAutoLoginInstalled = true;

  var autoAttempted = false;
  var authenticating = false;
  var scanTimer = 0;

  function loginIsVisible() {
    var login = document.querySelector('app-login');
    if (!login || !login.isConnected) return false;
    var style = window.getComputedStyle(login);
    return style.display !== 'none' && style.visibility !== 'hidden';
  }

  function enterHome(result, source) {
    window.dispatchEvent(new CustomEvent('v20:biometria-login-exitosa', {
      detail: {
        ok: true,
        source: source,
        platform: result && result.platform ? result.platform.id : 'unknown'
      }
    }));

    /* Respaldo para navegadores que ejecutan WebAuthn fuera de la zona de Angular. */
    setTimeout(function () {
      if (!loginIsVisible()) return;
      try {
        history.pushState({ v20BiometricLogin: true }, '', '/home?anuncio=true');
        window.dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
      } catch (error) {}
    }, 240);
  }

  function authenticate(source) {
    var bridge = window.v20PlatformBiometric;
    if (authenticating || !bridge || typeof bridge.authenticate !== 'function') return;
    if (!bridge.isConfigured()) return;

    authenticating = true;
    document.documentElement.classList.add('v20-biometric-authenticating');

    bridge.authenticate().then(function (result) {
      authenticating = false;
      document.documentElement.classList.remove('v20-biometric-authenticating');
      enterHome(result, source);
    }).catch(function () {
      authenticating = false;
      document.documentElement.classList.remove('v20-biometric-authenticating');
      /* Si cancela, el teclado queda disponible. */
    });
  }

  function tryAutomaticLogin() {
    if (autoAttempted || !loginIsVisible()) return;
    var bridge = window.v20PlatformBiometric;
    if (!bridge || !bridge.isConfigured()) return;
    autoAttempted = true;
    clearTimeout(scanTimer);
    scanTimer = setTimeout(function () {
      if (loginIsVisible()) authenticate('automatic');
    }, 420);
  }

  window.addEventListener('v20:solicitar-login-biometrico', function () {
    authenticate('fingerprint-button');
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tryAutomaticLogin, { once: true });
  } else {
    tryAutomaticLogin();
  }

  window.addEventListener('load', tryAutomaticLogin, { once: true });

  try {
    new MutationObserver(function () {
      tryAutomaticLogin();
    }).observe(document.documentElement, { childList: true, subtree: true });
  } catch (error) {}

  [250, 600, 1200, 2200].forEach(function (delay) {
    setTimeout(tryAutomaticLogin, delay);
  });
})();

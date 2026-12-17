(function () {
  'use strict';

  var ROOT_ID = 'v20-biometric-intro';
  var previousOverflow = '';
  var animationInstance = null;
  var animationDataPromise = null;
  var animationToken = 0;
  var animationRetryTimer = 0;
  var toastTimer = 0;
  var openedFromProfile = false;

  function currentUrl() {
    return window.location.pathname + window.location.search + window.location.hash;
  }

  function markup() {
    return '' +
      '<div class="v20-biometric-layout">' +
        '<header class="v20-biometric-hero">' +
          '<button class="v20-biometric-back" type="button" aria-label="Volver">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 4.5 8 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</button>' +
          '<div id="v20-biometric-json-slot" class="v20-biometric-json-slot" data-animation-slot="biometric-json" aria-hidden="true"></div>' +
        '</header>' +
        '<main class="v20-biometric-panel">' +
          '<div class="v20-biometric-copy">' +
            '<h1>Activa la Biometría digital e ingresa a tu Yape, ¡al toque!</h1>' +
            '<p>Usando tu huella digital o rostro.</p>' +
          '</div>' +
          '<div class="v20-biometric-actions">' +
            '<div class="v20-biometric-info">' +
              '<span aria-hidden="true">i</span>' +
              '<p>Los datos biométricos registrados en tu celular podrán usarse para ingresar a la app.</p>' +
            '</div>' +
            '<label class="v20-biometric-terms">' +
              '<input type="checkbox" aria-label="Aceptar términos y condiciones">' +
              '<span>Acepto los <strong>Términos y Condiciones</strong> para activar mi biometría digital en Yape.</span>' +
            '</label>' +
            '<button class="v20-biometric-activate" type="button" disabled>Actívala ahora</button>' +
          '</div>' +
        '</main>' +
        '<div class="v20-biometric-toast" role="status" aria-live="polite"></div>' +
      '</div>';
  }

  function showToast(root, message, type) {
    var toast = root.querySelector('.v20-biometric-toast');
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.className = 'v20-biometric-toast v20-biometric-toast-visible' +
      (type ? ' v20-biometric-toast-' + type : '');
    toastTimer = setTimeout(function () {
      toast.classList.remove('v20-biometric-toast-visible');
    }, 3600);
  }

  function biometricErrorMessage(error, label) {
    var code = error && error.code ? String(error.code) : '';
    var name = error && error.name ? String(error.name) : '';
    if (code === 'CANCELLED' || name === 'NotAllowedError') return 'Verificación cancelada.';
    if (code === 'INSECURE_CONTEXT' || name === 'SecurityError') {
      return 'Abre la app desde HTTPS o localhost para usar ' + label + '.';
    }
    if (code === 'NO_PLATFORM_AUTHENTICATOR') {
      return 'Primero configura ' + label + ' en tu celular.';
    }
    if (code === 'UNSUPPORTED' || name === 'NotSupportedError') {
      return 'Este navegador no permite usar ' + label + '.';
    }
    return error && error.message ? String(error.message) : 'No se pudo activar ' + label + '.';
  }

  function getAnimationData() {
    if (animationDataPromise) return animationDataPromise;
    animationDataPromise = fetch('/assets/pantallas/login/animaciones/huella_face.json?v=1', {
      cache: 'force-cache'
    }).then(function (response) {
      if (!response.ok) throw new Error('No se pudo cargar la animación biométrica');
      return response.json();
    }).then(function (data) {
      if (!data || !Array.isArray(data.layers) || !data.w || !data.h) {
        throw new Error('La animación biométrica no es válida');
      }
      return data;
    }).catch(function (error) {
      animationDataPromise = null;
      throw error;
    });
    return animationDataPromise;
  }

  function destroyAnimation() {
    animationToken += 1;
    clearTimeout(animationRetryTimer);
    animationRetryTimer = 0;
    if (animationInstance && typeof animationInstance.destroy === 'function') {
      try { animationInstance.destroy(); } catch (error) {}
    }
    animationInstance = null;
  }

  function mountAnimation(root) {
    var slot = root.querySelector('#v20-biometric-json-slot');
    if (!slot) return;
    destroyAnimation();
    var token = animationToken;
    var attempts = 0;

    function isCurrent() {
      return token === animationToken && root.isConnected && slot.isConnected;
    }

    function start() {
      if (!isCurrent()) return;
      var player = window.lottie;
      if (!player || typeof player.loadAnimation !== 'function') {
        attempts += 1;
        if (attempts < 50) animationRetryTimer = setTimeout(start, 100);
        return;
      }

      getAnimationData().then(function (data) {
        if (!isCurrent()) return;
        slot.innerHTML = '';
        animationInstance = player.loadAnimation({
          container: slot,
          renderer: 'svg',
          loop: true,
          autoplay: true,
          animationData: JSON.parse(JSON.stringify(data)),
          rendererSettings: {
            preserveAspectRatio: 'xMidYMid meet',
            progressiveLoad: true
          }
        });
      }).catch(function () {
        if (!isCurrent()) return;
        animationRetryTimer = setTimeout(start, 900);
      });
    }

    start();
  }

  function closeScreen() {
    destroyAnimation();
    var root = document.getElementById(ROOT_ID);
    if (root) root.remove();
    document.documentElement.classList.remove('v20-biometric-open');
    document.body.classList.remove('v20-biometric-open');
    document.body.style.overflow = previousOverflow;
  }

  function renderScreen(pushHistory) {
    if (document.getElementById(ROOT_ID)) return;
    if (pushHistory) {
      history.pushState(Object.assign({}, history.state || {}, {
        v20BiometricIntro: true
      }), '', currentUrl());
    }

    previousOverflow = document.body.style.overflow;
    document.documentElement.classList.add('v20-biometric-open');
    document.body.classList.add('v20-biometric-open');
    document.body.style.overflow = 'hidden';

    var root = document.createElement('section');
    root.id = ROOT_ID;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Activar biometría');
    root.innerHTML = markup();
    document.body.appendChild(root);
    mountAnimation(root);

    var checkbox = root.querySelector('.v20-biometric-terms input');
    var activateButton = root.querySelector('.v20-biometric-activate');

    checkbox.addEventListener('change', function () {
      activateButton.disabled = !checkbox.checked;
    });

    root.querySelector('.v20-biometric-back').addEventListener('click', function () {
      history.back();
    });

    activateButton.addEventListener('click', function () {
      if (activateButton.disabled) return;
      var bridge = window.v20PlatformBiometric;
      if (!bridge || typeof bridge.register !== 'function') {
        showToast(root, 'La biometría todavía no está disponible.', 'error');
        return;
      }

      var platform = bridge.platform();
      var label = platform.label;
      activateButton.disabled = true;
      activateButton.classList.add('v20-biometric-activate-loading');
      activateButton.textContent = platform.id === 'ios' ? 'Activando Face ID…' : 'Activando huella…';
      showToast(root, 'Confirma ' + label + ' en tu celular.', 'info');

      bridge.register().then(function (result) {
        activateButton.classList.remove('v20-biometric-activate-loading');
        activateButton.classList.add('v20-biometric-activate-success');
        activateButton.textContent = platform.id === 'ios' ? 'Face ID activado' : 'Huella activada';
        checkbox.disabled = true;
        showToast(root, label + ' activada correctamente.', 'success');
        window.dispatchEvent(new CustomEvent('v20:activar-biometria-confirmada', {
          detail: {
            accepted: true,
            platform: platform.id,
            registered: !!result.registered
          }
        }));
      }).catch(function (error) {
        activateButton.classList.remove('v20-biometric-activate-loading');
        activateButton.disabled = false;
        activateButton.textContent = 'Actívala ahora';
        showToast(root, biometricErrorMessage(error, label), 'error');
      });
    });

    window.dispatchEvent(new CustomEvent('v20:biometria-json-slot-listo', {
      detail: { elementId: 'v20-biometric-json-slot' }
    }));
  }

  window.addEventListener('v20:abrir-biometria-intro', function (event) {
    var bridge = window.v20PlatformBiometric;
    if (bridge && typeof bridge.isConfigured === 'function' && bridge.isConfigured()) {
      window.dispatchEvent(new CustomEvent('v20:solicitar-login-biometrico', {
        detail: { source: 'fingerprint-button' }
      }));
      return;
    }
    openedFromProfile = !!(event && event.detail &&
      String(event.detail.source || '').indexOf('profile') === 0);
    renderScreen(true);
  });

  window.addEventListener('v20:cerrar-biometria-intro-interna', function () {
    closeScreen();
    openedFromProfile = false;
  });

  window.addEventListener('popstate', function (event) {
    if (event.state && event.state.v20BiometricIntro) {
      renderScreen(false);
    } else {
      var wasOpen = !!document.getElementById(ROOT_ID);
      var keepProfileOpen = wasOpen && openedFromProfile &&
        !(event.state && event.state.v20BiometricProfile);
      closeScreen();
      openedFromProfile = false;
      if (keepProfileOpen && typeof event.stopImmediatePropagation === 'function') {
        event.stopImmediatePropagation();
      }
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      if (history.state && history.state.v20BiometricIntro) renderScreen(false);
    }, { once: true });
  } else if (history.state && history.state.v20BiometricIntro) {
    renderScreen(false);
  }
})();

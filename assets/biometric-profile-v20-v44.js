(function () {
  'use strict';

  if (window.__v20BiometricProfileInstalled) return;
  window.__v20BiometricProfileInstalled = true;

  var ROOT_ID = 'v20-biometric-profile';
  var previousOverflow = '';
  var transitionTimer = 0;

  function currentUrl() {
    return window.location.pathname + window.location.search + window.location.hash;
  }

  function normalize(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function bridge() {
    return window.v20PlatformBiometric;
  }

  function isConfigured() {
    var api = bridge();
    return !!(api && typeof api.isConfigured === 'function' && api.isConfigured());
  }

  function markup() {
    return '' +
      '<div class="v20-bp-layout">' +
        '<header class="v20-bp-header">' +
          '<button class="v20-bp-back" type="button" aria-label="Volver">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 4.5 8 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</button>' +
          '<h2 class="v20-bp-header-title">Biometría digital</h2>' +
        '</header>' +
        '<main class="v20-bp-main">' +
          '<div id="v20-biometric-active-symbol-slot" class="v20-bp-symbol-slot" data-animation-slot="biometric-active-symbol" aria-hidden="true">' +
            '<img src="/assets/biometric-active-icon-v48.svg" alt="" draggable="false">' +
          '</div>' +
          '<div class="v20-bp-copy">' +
            '<h1>Tienes activa tu biometría digital en Yape</h1>' +
            '<p>Recuerda que también puedes entrar a Yape con tu clave de siempre.</p>' +
          '</div>' +
          '<div class="v20-bp-actions">' +
            '<button class="v20-bp-home" type="button">Ir al Inicio</button>' +
            '<button class="v20-bp-disable" type="button">Desactivar biometría digital</button>' +
          '</div>' +
        '</main>' +
      '</div>';
  }

  function closeScreen() {
    var root = document.getElementById(ROOT_ID);
    if (root) root.remove();
    document.documentElement.classList.remove('v20-biometric-profile-open');
    document.body.classList.remove('v20-biometric-profile-open');
    document.body.style.overflow = previousOverflow;
  }

  function renderScreen(pushHistory) {
    if (document.getElementById(ROOT_ID)) return;
    if (!isConfigured()) {
      window.dispatchEvent(new CustomEvent('v20:abrir-biometria-intro', {
        detail: { source: 'profile' }
      }));
      return;
    }

    if (pushHistory) {
      history.pushState(Object.assign({}, history.state || {}, {
        v20BiometricProfile: true
      }), '', currentUrl());
    }

    previousOverflow = document.body.style.overflow;
    document.documentElement.classList.add('v20-biometric-profile-open');
    document.body.classList.add('v20-biometric-profile-open');
    document.body.style.overflow = 'hidden';

    var root = document.createElement('section');
    root.id = ROOT_ID;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Biometría digital activa');
    root.innerHTML = markup();
    document.body.appendChild(root);

    root.querySelector('.v20-bp-back').addEventListener('click', function () {
      history.back();
    });

    root.querySelector('.v20-bp-home').addEventListener('click', function () {
      history.back();
      transitionTimer = setTimeout(function () {
        var profileBack = document.querySelector('.menu-desplegable .menu-cerrar');
        if (profileBack) profileBack.click();
      }, 90);
    });

    root.querySelector('.v20-bp-disable').addEventListener('click', function (event) {
      var button = event.currentTarget;
      var api = bridge();
      if (!api || typeof api.reset !== 'function') return;
      button.disabled = true;
      button.textContent = 'Desactivando…';
      try {
        api.reset();
      } catch (error) {
        button.disabled = false;
        button.textContent = 'Desactivar biometría digital';
        return;
      }
      window.dispatchEvent(new CustomEvent('v20:biometria-desactivada', {
        detail: { source: 'profile' }
      }));
      history.back();
      transitionTimer = setTimeout(function () {
        window.dispatchEvent(new CustomEvent('v20:abrir-biometria-intro', {
          detail: { source: 'profile-after-disable' }
        }));
      }, 180);
    });

    window.dispatchEvent(new CustomEvent('v20:biometria-activa-slot-listo', {
      detail: { elementId: 'v20-biometric-active-symbol-slot' }
    }));
  }

  function profileBiometricRow(target) {
    if (!target || !target.closest) return null;
    if (target.closest('#' + ROOT_ID) || target.closest('#v20-biometric-intro')) return null;
    var row = target.closest('.menu-desplegable .menu-box-items > div');
    if (!row) return null;
    var label = row.querySelector('span');
    return label && normalize(label.textContent) === 'biometria digital' ? row : null;
  }

  document.addEventListener('click', function (event) {
    if (!profileBiometricRow(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();

    if (isConfigured()) {
      renderScreen(true);
    } else {
      window.dispatchEvent(new CustomEvent('v20:abrir-biometria-intro', {
        detail: { source: 'profile' }
      }));
    }
  }, true);

  window.addEventListener('v20:abrir-biometria-configuracion', function () {
    if (isConfigured()) renderScreen(true);
    else window.dispatchEvent(new CustomEvent('v20:abrir-biometria-intro', {
      detail: { source: 'profile' }
    }));
  });

  window.addEventListener('v20:activar-biometria-confirmada', function () {
    if (!document.getElementById('v20-biometric-intro') || !isConfigured()) return;
    transitionTimer = setTimeout(function () {
      var nextState = Object.assign({}, history.state || {});
      delete nextState.v20BiometricIntro;
      nextState.v20BiometricProfile = true;
      history.replaceState(nextState, '', currentUrl());
      window.dispatchEvent(new CustomEvent('v20:cerrar-biometria-intro-interna'));
      renderScreen(false);
    }, 650);
  });

  window.addEventListener('popstate', function (event) {
    if (event.state && event.state.v20BiometricProfile) {
      renderScreen(false);
    } else {
      var wasOpen = !!document.getElementById(ROOT_ID);
      closeScreen();
      if (wasOpen && typeof event.stopImmediatePropagation === 'function') {
        event.stopImmediatePropagation();
      }
    }
  });

  function restoreFromHistory() {
    if (history.state && history.state.v20BiometricProfile) renderScreen(false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', restoreFromHistory, { once: true });
  } else {
    restoreFromHistory();
  }
})();

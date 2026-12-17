(function () {
  'use strict';

  var HISTORY_KEY = '__sonyerMovementPage';
  var HISTORY_HASH = '#agregar-movimiento';
  var overlayWasOpen = false;
  var suppressNextPop = false;
  var closingFromBack = false;
  var capacitorBackListener = null;

  function getOverlay() {
    return document.querySelector('.auto-overlay');
  }

  function currentBaseUrl() {
    return window.location.pathname + window.location.search;
  }

  function hasMovementHistoryEntry() {
    return Boolean(
      (history.state && history.state[HISTORY_KEY] === true) ||
      window.location.hash === HISTORY_HASH
    );
  }

  function movementState() {
    var currentState = history.state && typeof history.state === 'object'
      ? history.state
      : {};
    var nextState = Object.assign({}, currentState);
    nextState[HISTORY_KEY] = true;
    return nextState;
  }

  function pushMovementHistoryEntry() {
    if (hasMovementHistoryEntry()) {
      if (!history.state || history.state[HISTORY_KEY] !== true) {
        history.replaceState(movementState(), '', currentBaseUrl() + HISTORY_HASH);
      }
      return;
    }

    /* El hash obliga al WebView/Android a reconocer este paso como una
       pantalla distinta, aunque Angular siga en /multiple. */
    history.pushState(movementState(), '', currentBaseUrl() + HISTORY_HASH);
  }

  function replaceMovementEntryWithBaseUrl() {
    if (!hasMovementHistoryEntry()) return;
    var nextState = Object.assign({}, history.state || {});
    delete nextState[HISTORY_KEY];
    history.replaceState(nextState, '', currentBaseUrl());
  }

  function closeMovementScreen() {
    var overlay = getOverlay();
    if (!overlay) return;

    var closeButton = overlay.querySelector('.auto-close');
    if (closeButton) {
      closeButton.click();
      return;
    }

    var cancelButton = overlay.querySelector('.auto-cancel');
    if (cancelButton) cancelButton.click();
  }

  function syncMovementScreen() {
    var overlay = getOverlay();
    var isOpen = Boolean(overlay);

    if (isOpen && !overlayWasOpen) {
      overlayWasOpen = true;
      closingFromBack = false;
      pushMovementHistoryEntry();

      var back = overlay.querySelector('.auto-close');
      if (back) {
        back.setAttribute('aria-label', 'Volver a Herramientas');
        back.setAttribute('title', 'Volver');
      }
      return;
    }

    if (!isOpen && overlayWasOpen) {
      overlayWasOpen = false;

      /* Flecha o Cancelar: vuelve al paso Herramientas que está justo debajo. */
      if (!closingFromBack && hasMovementHistoryEntry()) {
        suppressNextPop = true;
        history.back();
      }
      closingFromBack = false;
    }
  }

  function onHistoryChange(event) {
    if (suppressNextPop && event.type === 'popstate') {
      suppressNextPop = false;
      if (typeof event.stopImmediatePropagation === 'function') {
        event.stopImmediatePropagation();
      }
      return;
    }

    var overlay = getOverlay();
    if (!overlay || hasMovementHistoryEntry()) return;

    /* El primer Atrás quita #agregar-movimiento y cierra únicamente el
       formulario. Angular permanece en la ruta /multiple (Herramientas). */
    if (typeof event.stopImmediatePropagation === 'function') {
      event.stopImmediatePropagation();
    }
    closingFromBack = true;
    closeMovementScreen();
  }

  function movementOptionButton(target) {
    var button = target && target.closest ? target.closest('button') : null;
    if (!button || getOverlay()) return false;
    if (!document.querySelector('app-multiple')) return false;
    return String(button.textContent || '').trim().toLowerCase().includes('agregar movimiento');
  }

  function onDocumentClick(event) {
    /* Se crea el paso antes de que Angular abra el formulario. */
    if (movementOptionButton(event.target)) {
      pushMovementHistoryEntry();
      return;
    }

    var overlay = getOverlay();
    if (!overlay) return;
    var saveButton = event.target.closest && event.target.closest('.auto-save');
    if (saveButton) replaceMovementEntryWithBaseUrl();
  }

  function onDocumentSubmit(event) {
    if (event.target && event.target.matches('.auto-form')) {
      replaceMovementEntryWithBaseUrl();
    }
  }

  function installCapacitorBackButton() {
    try {
      var capacitor = window.Capacitor;
      var app = capacitor && capacitor.Plugins && capacitor.Plugins.App;
      if (!app || typeof app.addListener !== 'function') return;

      var result = app.addListener('backButton', function (data) {
        if (getOverlay()) {
          if (hasMovementHistoryEntry()) history.back();
          else {
            closingFromBack = true;
            closeMovementScreen();
          }
          return;
        }

        if (data && data.canGoBack) history.back();
      });

      if (result && typeof result.then === 'function') {
        result.then(function (handle) {
          capacitorBackListener = handle;
        }).catch(function () {});
      } else {
        capacitorBackListener = result;
      }
    } catch (_) {}
  }

  function start() {
    document.addEventListener('click', onDocumentClick, true);
    document.addEventListener('submit', onDocumentSubmit, true);
    window.addEventListener('popstate', onHistoryChange, true);
    window.addEventListener('hashchange', onHistoryChange, true);
    installCapacitorBackButton();
    syncMovementScreen();
    new MutationObserver(syncMovementScreen).observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();

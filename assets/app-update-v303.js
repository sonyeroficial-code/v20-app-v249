(function () {
  'use strict';

  var CURRENT_VERSION = 'V10';
  var CURRENT_BUILD = 317;
  var VERSION_URL = '/assets/app-version.json';
  var checking = false;
  var overlay = null;
  var currentState = 'idle';
  var latestMetadata = null;

  function versionLabel(value) {
    var version = String(value || '').trim();
    if (!version) return CURRENT_VERSION;
    return /^v/i.test(version) ? 'V' + version.slice(1) : version;
  }

  function buildOverlay() {
    if (overlay && overlay.isConnected) return overlay;

    overlay = document.createElement('div');
    overlay.className = 'app-update-overlay';
    overlay.hidden = true;
    overlay.innerHTML = [
      '<section class="app-update-card" role="dialog" aria-modal="true" aria-labelledby="appUpdateTitle">',
      '  <h2 id="appUpdateTitle"></h2>',
      '  <p class="app-update-message"></p>',
      '  <p class="app-update-detail"></p>',
      '  <div class="app-update-spinner" aria-label="Buscando actualización" hidden></div>',
      '  <div class="app-update-actions">',
      '    <button type="button" class="app-update-secondary"></button>',
      '    <button type="button" class="app-update-primary"></button>',
      '  </div>',
      '</section>'
    ].join('');

    document.body.appendChild(overlay);
    overlay.querySelector('.app-update-primary').addEventListener('click', function () {
      if (currentState === 'ready') {
        applyUpdate();
        return;
      }
      if (currentState !== 'checking' && currentState !== 'applying') closeOverlay();
    });
    overlay.querySelector('.app-update-secondary').addEventListener('click', function () {
      if (currentState === 'ready' && latestMetadata) {
        try { sessionStorage.setItem('app-update-dismissed-build', String(latestMetadata.build)); } catch (_) {}
      }
      closeOverlay();
    });
    return overlay;
  }

  function closeOverlay() {
    if (!overlay || currentState === 'applying') return;
    overlay.classList.remove('visible');
    setTimeout(function () {
      if (overlay) overlay.hidden = true;
    }, 180);
  }

  function showState(state, metadata) {
    var root = buildOverlay();
    var title = root.querySelector('#appUpdateTitle');
    var message = root.querySelector('.app-update-message');
    var detail = root.querySelector('.app-update-detail');
    var spinner = root.querySelector('.app-update-spinner');
    var actions = root.querySelector('.app-update-actions');
    var primary = root.querySelector('.app-update-primary');
    var secondary = root.querySelector('.app-update-secondary');

    currentState = state;
    root.dataset.state = state;
    spinner.hidden = true;
    actions.hidden = false;
    primary.hidden = false;
    primary.disabled = false;
    secondary.hidden = true;
    detail.hidden = false;

    if (state === 'checking') {
      title.textContent = 'Actualización';
      message.textContent = 'Buscando una nueva versión…';
      detail.innerHTML = 'Actualmente tienes la versión <strong>' + CURRENT_VERSION + '</strong>.';
      spinner.hidden = false;
      actions.hidden = true;
    } else if (state === 'ready') {
      title.textContent = 'Actualización disponible';
      message.textContent = 'La versión ' + versionLabel(metadata.version) + ' está lista para instalar.';
      detail.innerHTML = 'Actualmente tienes la versión <strong>' + CURRENT_VERSION + '</strong>.';
      primary.textContent = 'ACTUALIZAR';
      secondary.textContent = 'MÁS TARDE';
      secondary.hidden = false;
    } else if (state === 'current') {
      title.textContent = 'Actualización';
      message.textContent = 'No hay una nueva versión disponible.';
      detail.innerHTML = 'Actualmente tienes la versión <strong>' + CURRENT_VERSION + '</strong>.';
      primary.textContent = 'ENTENDIDO';
    } else if (state === 'applying') {
      title.textContent = 'Actualizando';
      message.textContent = 'Instalando la versión ' + versionLabel(metadata && metadata.version) + '…';
      detail.textContent = 'Espera un momento y no cierres la app.';
      spinner.hidden = false;
      actions.hidden = true;
    } else {
      title.textContent = 'Actualización';
      message.textContent = 'No se pudo comprobar la versión.';
      detail.textContent = 'Revisa tu conexión e inténtalo nuevamente.';
      primary.textContent = 'ENTENDIDO';
    }

    root.hidden = false;
    requestAnimationFrame(function () { root.classList.add('visible'); });
  }

  async function remoteMetadata() {
    var separator = VERSION_URL.indexOf('?') === -1 ? '?' : '&';
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timeout = controller ? setTimeout(function () { controller.abort(); }, 12000) : null;
    var response;
    try {
      response = await fetch(VERSION_URL + separator + 't=' + Date.now(), {
        cache: 'no-store',
        credentials: 'same-origin',
        headers: { 'Cache-Control': 'no-cache' },
        signal: controller ? controller.signal : undefined
      });
    } finally {
      if (timeout) clearTimeout(timeout);
    }
    if (!response.ok) throw new Error('version_unavailable');
    var metadata = await response.json();
    if (!metadata || typeof metadata.version !== 'string' || !Number.isFinite(Number(metadata.build))) {
      throw new Error('invalid_version_metadata');
    }
    metadata.build = Number(metadata.build);
    return metadata;
  }

  async function check(options) {
    var manual = !!(options && options.manual);
    if (checking) return null;
    checking = true;
    if (manual) showState('checking');

    try {
      var metadata = await remoteMetadata();
      latestMetadata = metadata;
      if (metadata.build > CURRENT_BUILD) {
        var dismissed = '';
        try { dismissed = sessionStorage.getItem('app-update-dismissed-build') || ''; } catch (_) {}
        if (manual || dismissed !== String(metadata.build)) showState('ready', metadata);
        return { available: true, metadata: metadata };
      }
      if (manual) showState('current', metadata);
      return { available: false, metadata: metadata };
    } catch (error) {
      if (manual) showState('error');
      return { available: false, error: error };
    } finally {
      checking = false;
    }
  }

  async function applyUpdate() {
    if (!latestMetadata) return;
    showState('applying', latestMetadata);
    try {
      if ('serviceWorker' in navigator) {
        var registration = await navigator.serviceWorker.getRegistration('/');
        if (registration) await registration.update();
      }
      await fetch('/index.html?app_update=' + Date.now(), {
        cache: 'no-store',
        credentials: 'same-origin',
        headers: { 'Cache-Control': 'no-cache' }
      });
      window.location.replace('/?app_update=' + Date.now());
    } catch (_) {
      showState('error');
    }
  }

  window.AppWebUpdater = {
    check: function () { return check({ manual: true }); },
    checkSilently: function () { return check({ manual: false }); },
    currentVersion: CURRENT_VERSION,
    currentBuild: CURRENT_BUILD
  };

  window.dispatchEvent(new CustomEvent('app-web-updater-ready'));
  window.addEventListener('load', function () {
    setTimeout(function () {
      if (navigator.onLine !== false) check({ manual: false });
    }, 2200);
  }, { once: true });
  window.addEventListener('online', function () {
    setTimeout(function () { check({ manual: false }); }, 500);
  });
})();

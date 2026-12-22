(function () {
  'use strict';

  if (window.__sonyerRecargaEntryV87) return;
  window.__sonyerRecargaEntryV87 = true;

  var ENTRY_ID = 'sonyer-recarga-entry-v87';
  var SUMMARY_ID = 'sonyer-recarga-choice-v87';
  var NAME_INPUT_ID = 'sonyer-recarga-name-v96';
  var ACTIVE_NAME_KEY = 'sonyer:recharge-recipient-name';
  var OTHER_NAME_KEY = 'sonyer:recharge-other-name';
  var MODE_KEY = 'sonyer:recharge-recipient-mode';
  var scheduled = false;
  var lastActivation = 0;

  function cleanName(value) {
    return String(value || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  }

  function rememberRecipient(mode, value) {
    var name = mode === 'mine' ? 'Mi número' : cleanName(value);
    try {
      sessionStorage.setItem(MODE_KEY, mode);
      sessionStorage.setItem(ACTIVE_NAME_KEY, name || 'Otra persona');
      if (mode === 'other') sessionStorage.setItem(OTHER_NAME_KEY, name);
    } catch (_) {}
  }

  function normalizePhone(value) {
    var phone = String(value || '').replace(/\D/g, '');
    if (phone.length === 11 && phone.indexOf('51') === 0) phone = phone.slice(2);
    return /^9\d{8}$/.test(phone) ? phone : '';
  }

  function ownPhone() {
    return normalizePhone(
      localStorage.getItem('tel') ||
      localStorage.getItem('sonyer:last-recharge-phone') ||
      ''
    );
  }

  function maskPhone(phone) {
    phone = normalizePhone(phone);
    return phone ? '*** *** ' + phone.slice(-3) : '*** *** ---';
  }

  function nativeInput(input, value) {
    if (!input) return;
    var descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    if (descriptor && descriptor.set) descriptor.set.call(input, value);
    else input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function originalPage(root) {
    var children = root.children;
    for (var i = 0; i < children.length; i += 1) {
      if (children[i].id !== ENTRY_ID) return children[i];
    }
    return null;
  }

  function createEntry(root) {
    var entry = root.querySelector('#' + ENTRY_ID);
    if (entry) return entry;

    entry = document.createElement('section');
    entry.id = ENTRY_ID;
    entry.setAttribute('aria-label', 'Recargar celular');
    entry.innerHTML =
      '<div class="recarga-entry-hero">' +
        '<button type="button" class="recarga-entry-back" aria-label="Volver"><img src="/assets/atras-blanco.svg" alt=""></button>' +
        '<h1 class="recarga-entry-title">Recargar celular</h1>' +
        '<p class="recarga-entry-copy">Recarga saldo a cualquier línea de celular<br>para estar siempre conectados.</p>' +
        '<div class="recarga-entry-options">' +
          '<button type="button" class="recarga-entry-card" data-recarga-mode="mine">' +
            '<span class="recarga-entry-icon-slot" aria-hidden="true"><img src="/assets/recarga-mi-numero-icon.svg" alt=""></span>' +
            '<strong>Mi número</strong>' +
            '<small class="recarga-own-number">' + maskPhone(ownPhone()) + '</small>' +
          '</button>' +
          '<button type="button" class="recarga-entry-card" data-recarga-mode="other">' +
            '<span class="recarga-entry-icon-slot" aria-hidden="true"><img src="/assets/recarga-otra-persona-icon.svg" alt=""></span>' +
            '<strong>Otra persona</strong>' +
            '<small>Contacto o nuevo</small>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div class="recarga-entry-recent">' +
        '<h2>Últimos contactos recargados</h2>' +
        '<div class="recarga-entry-empty">' +
          '<div class="recarga-entry-empty-asset" aria-hidden="true"><img src="/assets/recarga-contactos-empty.svg" alt=""></div>' +
          '<p>Aquí verás tus contactos recargados en los<br>últimos 30 días.</p>' +
        '</div>' +
      '</div>';

    entry.querySelector('.recarga-entry-back').addEventListener('click', function () {
      var page = originalPage(root);
      var homeControl = page && page.querySelector('.head > div');
      if (homeControl) homeControl.click();
      else history.back();
    });

    function activateMode(event) {
      var button = event.target.closest('[data-recarga-mode]');
      if (!button || !entry.contains(button)) return;
      event.preventDefault();
      event.stopPropagation();
      var now = Date.now();
      if (now - lastActivation < 550) return;
      lastActivation = now;
      openOperators(root, button.getAttribute('data-recarga-mode') || 'other', true);
    }

    entry.addEventListener('click', activateMode, true);

    root.appendChild(entry);
    return entry;
  }

  function showEntry(root) {
    var page = originalPage(root);
    var entry = createEntry(root);
    if (page) page.style.setProperty('display', 'none', 'important');
    entry.hidden = false;
    root.setAttribute('data-sonyer-recarga-step', 'entry');
    var own = entry.querySelector('.recarga-own-number');
    if (own) own.textContent = maskPhone(ownPhone());
  }

  function decorateOperators(root, mode) {
    var page = originalPage(root);
    if (!page) return;
    var datos = page.querySelector('.datos');
    var input = page.querySelector('input.numero, .datos input[type="tel"]');
    var oldSummary = page.querySelector('#' + SUMMARY_ID);
    if (oldSummary) oldSummary.remove();
    var oldNameInput = page.querySelector('#' + NAME_INPUT_ID);
    if (oldNameInput) oldNameInput.remove();

    var phone = mode === 'mine' ? ownPhone() : '';
    nativeInput(input, phone);
    if (input) {
      input.style.removeProperty('display');
      input.removeAttribute('hidden');
      input.placeholder = mode === 'mine' ? '' : 'Número de celular';
      if (mode === 'mine') input.style.setProperty('display', 'none', 'important');
    }

    var legacyLabel = datos && datos.querySelector('span');
    if (legacyLabel) legacyLabel.style.setProperty('display', 'none', 'important');

    if (datos) {
      var summary = document.createElement('div');
      summary.id = SUMMARY_ID;
      summary.innerHTML = mode === 'mine'
        ? '<strong>Mi número</strong><span>' + maskPhone(phone) + '</span>'
        : '<strong>Otra persona</strong><span>Ingresa sus datos</span>';
      datos.insertBefore(summary, datos.firstChild);

      if (mode === 'other') {
        var nameInput = document.createElement('input');
        var savedName = '';
        try { savedName = cleanName(sessionStorage.getItem(OTHER_NAME_KEY)); } catch (_) {}
        nameInput.id = NAME_INPUT_ID;
        nameInput.className = 'sonyer-recarga-name-input';
        nameInput.type = 'text';
        nameInput.maxLength = 40;
        nameInput.autocomplete = 'off';
        nameInput.placeholder = 'Nombre de la persona';
        nameInput.setAttribute('aria-label', 'Nombre de la persona');
        nameInput.value = savedName;
        nameInput.addEventListener('input', function () {
          rememberRecipient('other', nameInput.value);
        });
        datos.insertBefore(nameInput, input || summary.nextSibling);
        rememberRecipient('other', savedName);
      } else {
        rememberRecipient('mine', 'Mi número');
      }

      var heading = datos.querySelector('h3');
      if (heading) heading.textContent = 'Elige la operadora';
    }
  }

  function openOperators(root, mode, pushHistory) {
    var page = originalPage(root);
    var entry = createEntry(root);
    if (!page) return;
    var alreadyDecorated =
      root.getAttribute('data-sonyer-recarga-step') === 'operators' &&
      root.getAttribute('data-sonyer-recarga-mode') === mode &&
      !!page.querySelector('#' + SUMMARY_ID);
    root.setAttribute('data-sonyer-recarga-step', 'operators');
    root.setAttribute('data-sonyer-recarga-mode', mode);
    entry.hidden = true;
    page.style.removeProperty('display');
    page.style.removeProperty('visibility');
    if (!alreadyDecorated) {
      try { decorateOperators(root, mode); } catch (_) {}
    }
    if (pushHistory) {
      var state = Object.assign({}, history.state || {}, {
        sonyerRecargaEntry: 'operators',
        sonyerRecargaMode: mode
      });
      try {
        history.pushState(state, '');
      } catch (_) {}
    }
  }

  function initialize(root) {
    if (!root || !originalPage(root)) return;
    if (root.getAttribute('data-sonyer-recarga-ready') !== '1') {
      root.setAttribute('data-sonyer-recarga-ready', '1');
      root.addEventListener('click', function (event) {
        if (root.getAttribute('data-sonyer-recarga-step') !== 'operators') return;
        var page = originalPage(root);
        var control = event.target.closest('.head > div');
        if (!page || !control || !page.contains(control)) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (history.state && history.state.sonyerRecargaEntry === 'operators') history.back();
        else showEntry(root);
      }, true);
    }

    var internalStep = root.getAttribute('data-sonyer-recarga-step');
    if (internalStep === 'operators') {
      openOperators(root, root.getAttribute('data-sonyer-recarga-mode') || 'other', false);
      return;
    }
    if (internalStep === 'entry') {
      showEntry(root);
      return;
    }

    var state = history.state || {};
    if (state.sonyerRecargaEntry === 'operators') {
      openOperators(root, state.sonyerRecargaMode || 'other', false);
      return;
    }

    showEntry(root);
    try {
      history.replaceState(
        Object.assign({}, state, { sonyerRecargaEntry: 'entry' }),
        ''
      );
    } catch (_) {}
  }

  function apply() {
    initialize(document.querySelector('app-recargar'));
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      apply();
    });
  }

  window.addEventListener('popstate', function () {
    var root = document.querySelector('app-recargar');
    if (!root) return;
    var state = history.state || {};
    if (state.sonyerRecargaEntry === 'operators') {
      openOperators(root, state.sonyerRecargaMode || 'other', false);
    } else {
      showEntry(root);
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedule, { once: true });
  } else {
    schedule();
  }

  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true,
    subtree: true
  });
})();


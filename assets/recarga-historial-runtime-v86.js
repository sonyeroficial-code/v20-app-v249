(function () {
  'use strict';

  if (window.__recargaHistorialV86) return;
  window.__recargaHistorialV86 = true;

  function normalize(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
  }

  function query() {
    try {
      return new URLSearchParams(location.search || '');
    } catch (_) {
      return new URLSearchParams();
    }
  }

  function findRow(root, label) {
    var rows = root.querySelectorAll('.datosts > div');
    for (var i = 0; i < rows.length; i += 1) {
      var first = rows[i].querySelector('h3');
      if (first && normalize(first.textContent) === normalize(label)) return rows[i];
    }
    return null;
  }

  function findTextNode(root, texts) {
    var wanted = texts.map(normalize);
    var nodes = root.querySelectorAll('span, button, h3');
    for (var i = 0; i < nodes.length; i += 1) {
      if (wanted.indexOf(normalize(nodes[i].textContent)) !== -1) return nodes[i];
    }
    return null;
  }

  function localMovement(operation) {
    try {
      var movements = JSON.parse(localStorage.getItem('tsfn') || '[]');
      if (!Array.isArray(movements)) return null;
      var fallback = null;
      for (var i = movements.length - 1; i >= 0; i -= 1) {
        var id = String(movements[i].numeroaleatoriomostrar || movements[i].id || '');
        if (operation && id === operation) return movements[i];
        if (!fallback) {
          var destination = normalize(movements[i].destino);
          var name = normalize(movements[i].nombre);
          var operator = ['movistar', 'claro', 'entel', 'bitel'].indexOf(destination) !== -1;
          if (movements[i].recarga === true || movements[i].recarga === 'true' || (operator && name === 'mi numero')) {
            fallback = movements[i];
          }
        }
      }
      return fallback;
    } catch (_) {}
    return null;
  }

  function movementOperation(root, params) {
    var fromQuery = params.get('numeroaleatoriomostrar');
    if (fromQuery) return fromQuery;
    var row = findRow(root, 'Nro. de operación');
    var values = row ? row.querySelectorAll('h3') : [];
    return values.length > 1 ? String(values[values.length - 1].textContent || '').trim() : '';
  }

  function rechargeState(root) {
    var params = query();
    var operation = movementOperation(root, params);
    var movement = localMovement(operation);
    var nameNode = root.querySelector('.nombre');
    var name = normalize(params.get('nombre') || (nameNode && nameNode.textContent) || (movement && movement.nombre));
    var destination = normalize(params.get('destino') || (movement && movement.destino));
    if (!destination) {
      var row = findRow(root, 'Destino') || findRow(root, 'Operadora');
      var values = row ? row.querySelectorAll('h3') : [];
      destination = normalize(values.length > 1 ? values[values.length - 1].textContent : '');
    }
    var operator = ['movistar', 'claro', 'entel', 'bitel'].indexOf(destination) !== -1;
    var explicit = params.get('recarga') === 'true' || params.get('recarga') === '1';
    var saved = movement && (movement.recarga === true || movement.recarga === 'true');
    var legacy = params.get('voucher') === 'true' && operator && name === 'mi numero';
    return { active: explicit || saved || legacy, params: params, movement: movement };
  }

  function ensurePhoneRow(root, state, operatorRow) {
    var phoneRow = findRow(root, 'N° de celular') || findRow(root, 'Nro. de celular');
    var raw = state.params.get('numeroMostrar') ||
      state.params.get('numero') ||
      (state.movement && (state.movement.numeroFormateado || state.movement.telefono || state.movement.numero)) ||
      localStorage.getItem('sonyer:last-recharge-phone') || '';
    var digits = String(raw).replace(/\D/g, '');
    if (phoneRow) {
      var phoneValues = phoneRow.querySelectorAll('h3');
      if (digits.length >= 3 && phoneValues.length > 1 && !phoneValues[phoneValues.length - 1].textContent.trim()) {
        phoneValues[phoneValues.length - 1].textContent = '*** *** ' + digits.slice(-3);
      }
      return;
    }
    if (digits.length < 3 || !operatorRow) return;
    var row = operatorRow.cloneNode(true);
    var values = row.querySelectorAll('h3');
    if (values.length < 2) return;
    values[0].textContent = 'N° de celular';
    values[values.length - 1].textContent = '*** *** ' + digits.slice(-3);
    operatorRow.parentElement.insertBefore(row, operatorRow);
  }

  function fixButton(root) {
    var label = findTextNode(root, ['Nuevo Yapeo', 'Nueva recarga']);
    var button = label && (label.closest('.botones') || label.closest('button') || label.parentElement);
    if (!button) return;
    button.setAttribute('data-recarga-v84', '1');
    button.style.removeProperty('display');
    if (label.textContent.trim() !== 'Nueva recarga') label.textContent = 'Nueva recarga';
    label.style.textTransform = 'none';
    var icon = button.querySelector('img');
    if (icon && icon.getAttribute('src') !== '/assets/nueva-recarga-icon.svg') {
      icon.setAttribute('src', '/assets/nueva-recarga-icon.svg');
      icon.setAttribute('alt', '');
    }
    if (icon) {
      icon.style.setProperty('width', '4vw', 'important');
      icon.style.setProperty('height', '4vw', 'important');
      icon.style.setProperty('padding', '0', 'important');
      icon.style.setProperty('margin-right', '2vw', 'important');
      icon.style.setProperty('object-fit', 'contain', 'important');
      icon.style.setProperty('flex', '0 0 4vw', 'important');
    }
    var helpLabel = findTextNode(root, ['Necesito ayuda']);
    var help = helpLabel && (helpLabel.closest('.botones') || helpLabel.closest('button') || helpLabel.parentElement);
    if (help) help.style.setProperty('display', 'none', 'important');
  }

  function apply() {
    var root = document.querySelector('app-yapeo');
    if (!root) return;
    var state = rechargeState(root);
    if (!state.active) return;
    root.setAttribute('data-recarga-historial-v82', '1');

    var title = root.querySelector('.yapeaste-sup h3');
    if (title && title.textContent.trim() !== '¡Recargaste!') title.textContent = '¡Recargaste!';

    var destinationRows = [];
    var rows = root.querySelectorAll('.datosts > div');
    for (var i = 0; i < rows.length; i += 1) {
      var first = rows[i].querySelector('h3');
      if (first && normalize(first.textContent) === 'destino') destinationRows.push(rows[i]);
    }
    var operatorRow = findRow(root, 'Operadora');
    if (!operatorRow && destinationRows.length) {
      operatorRow = destinationRows.shift();
      var operatorLabel = operatorRow.querySelector('h3');
      if (operatorLabel) operatorLabel.textContent = 'Operadora';
    }
    destinationRows.forEach(function (row) { row.remove(); });
    ensurePhoneRow(root, state, operatorRow);
    fixButton(root);
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      apply();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedule, { once: true });
  } else {
    schedule();
  }
  window.addEventListener('popstate', schedule);
  window.addEventListener('hashchange', schedule);
  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true
  });
})();

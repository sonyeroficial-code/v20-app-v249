(function () {
  'use strict';

  if (window.__v10BankVoucherLogicInstalled) return;
  window.__v10BankVoucherLogicInstalled = true;

  var properNames = {
    'banco de la nacion': 'Banco de la Nación',
    'banco de la nación': 'Banco de la Nación',
    'bcp': 'BCP',
    'dale': 'Dale',
    'dale!': 'Dale',
    'plin': 'Plin',
    'interbank': 'Interbank',
    'bbva': 'BBVA Perú',
    'bbva peru': 'BBVA Perú',
    'bbva perú': 'BBVA Perú',
    'scotiabank': 'Scotiabank',
    'pichincha': 'Pichincha',
    'banco pichincha': 'Banco Pichincha',
    'izipay': 'Izipay',
    'banco falabella': 'Banco Falabella',
    'falabella': 'Banco Falabella',
    'banbif': 'BanBif',
    'mibanco': 'Mibanco',
    'mibanco, banco de la microempresa s.a.': 'Mibanco',
    'caja arequipa': 'Caja Arequipa',
    'caja huancayo': 'Caja Huancayo',
    'caja piura': 'Caja Piura',
    'caja cusco': 'Caja Cusco',
    'caja trujillo': 'Caja Trujillo',
    'caja tacna': 'Caja Tacna',
    'caja sullana': 'Caja Sullana',
    'caja maynas': 'Caja Maynas',
    'banco ripley': 'Banco Ripley',
    'ripley': 'Banco Ripley',
    'financiera oh': 'Financiera Oh!',
    'financiera oh!': 'Financiera Oh!',
    'banco gnb': 'Banco GNB',
    'banco comercio': 'Banco de Comercio',
    'agrobanco': 'Agrobanco'
  };

  function normalize(value) {
    return String(value || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
  }

  function params() {
    try {
      return new URLSearchParams(location.search || '');
    } catch (_) {
      return new URLSearchParams();
    }
  }

  function readState() {
    var query = params();
    var rawDestination = query.get('destino') || 'Yape';
    var destination = normalize(rawDestination);
    var fromMovements = query.get('voucher') === 'true' || query.get('voucher') === '1';
    var service = !!(query.get('servicio') || query.get('codigoCliente') || query.get('titular'));
    var movementName = normalize(query.get('nombre') || '');
    var mobileOperator = ['movistar', 'claro', 'entel', 'bitel'].indexOf(destination) !== -1;
    var recharge = query.get('recarga') === 'true' ||
      query.get('recarga') === '1' ||
      destination.indexOf('recarga') !== -1 ||
      (fromMovements && mobileOperator && (movementName === 'mi número' || movementName === 'mi numero'));
    var yape = destination === '' || destination === 'yape';
    var bbva = destination === 'bbva' || destination === 'bbva peru' || destination === 'bbva perú';
    var izipay = destination === 'izipay';

    return {
      query: query,
      rawDestination: rawDestination,
      destination: destination,
      displayDestination: properNames[destination] || rawDestination,
      fromMovements: fromMovements,
      service: service,
      recharge: recharge,
      yape: yape,
      bank: !service && !recharge && !yape,
      bbva: bbva,
      izipay: izipay
    };
  }

  function findValueRow(root, label) {
    var labels = root.querySelectorAll('h3');
    for (var i = 0; i < labels.length; i += 1) {
      if (normalize(labels[i].textContent) === normalize(label)) {
        return labels[i].parentElement;
      }
    }
    return null;
  }

  function findButtonByText(root, text) {
    var candidates = root.querySelectorAll('span, button, h3');
    for (var i = 0; i < candidates.length; i += 1) {
      if (normalize(candidates[i].textContent) === normalize(text)) {
        return candidates[i].closest('button, [role="button"], div');
      }
    }
    return null;
  }

  function setVisible(element, visible) {
    if (!element) return;
    if (visible) {
      element.style.removeProperty('display');
      element.removeAttribute('data-v10-bank-hidden');
    } else {
      element.style.setProperty('display', 'none', 'important');
      element.setAttribute('data-v10-bank-hidden', '1');
    }
  }

  function setText(element, value) {
    if (element && element.textContent !== value) element.textContent = value;
  }

  function createDestinationRow(root, value) {
    var details = root.querySelector('.datosts');
    if (!details) return null;

    var row = document.createElement('div');
    row.setAttribute('data-v10-movement-destination', '1');

    var label = document.createElement('h3');
    label.textContent = 'Destino';

    var destination = document.createElement('h3');
    destination.style.fontWeight = '500';
    destination.textContent = value;

    row.appendChild(label);
    row.appendChild(destination);

    var operationRow = findValueRow(root, 'Nro. de operación');
    if (operationRow && operationRow.parentElement === details) {
      details.insertBefore(row, operationRow);
    } else {
      details.appendChild(row);
    }
    return row;
  }

  function applyBankVoucherLogic() {
    var root = document.querySelector('app-yapeo');
    if (!root) return;

    var state = readState();
    root.setAttribute('data-v10-voucher-mode',
      state.service ? 'service' :
      state.recharge ? 'recharge' :
      state.yape ? 'yape' :
      state.bbva ? 'bbva' :
      state.izipay ? 'izipay' : 'bank'
    );

    /* Todo yapeo o transferencia muestra el destino, incluso el Yape recién hecho. */
    var showDestination = !state.service && !state.recharge;
    var destinationRow = findValueRow(root, 'Destino');
    if (!destinationRow && showDestination) {
      destinationRow = createDestinationRow(root, state.displayDestination);
    }
    setVisible(destinationRow, showDestination);
    if (showDestination && destinationRow) {
      var destinationValue = destinationRow.querySelector('h3:last-child');
      setText(destinationValue, state.displayDestination);
    }

    /* Servicios y recargas ya tienen su propia plantilla en V20. */
    if (state.recharge) {
      root.querySelectorAll('[data-v10-movement-destination]').forEach(function (row) {
        row.remove();
      });
      setVisible(findButtonByText(root, 'Nueva recarga'), true);
      return;
    }
    if (state.service) {
      root.querySelectorAll('[data-v10-movement-destination]').forEach(function (row) {
        row.remove();
      });
      return;
    }

    var security = root.querySelector('.codSecurity');
    setVisible(security, state.yape);

    var phoneRow = findValueRow(root, 'Nro. de celular');
    setVisible(phoneRow, !(state.bbva || state.izipay));

    var newYapeButton = findButtonByText(root, 'Nuevo Yapeo');
    setVisible(newYapeButton, !state.bbva);

    /* En bancos el V10 mostraba el nombre completo; Yape conserva su máscara. */
    if (state.bank) {
      var fullName = String(
        state.query.get('nombreFull') ||
        state.query.get('nombreCompleto') ||
        state.query.get('nombre') || ''
      ).replace(/\s+/g, ' ').trim();
      var nameNode = root.querySelector('.nombre');
      if (fullName) setText(nameNode, fullName);
    }
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      applyBankVoucherLogic();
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

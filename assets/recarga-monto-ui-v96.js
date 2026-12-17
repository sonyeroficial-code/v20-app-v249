(function () {
  'use strict';

  if (window.__sonyerRecargaMontoV94) return;
  window.__sonyerRecargaMontoV94 = true;

  var SUMMARY_ID = 'sonyer-recarga-number-v93';
  var LIMIT_ID = 'sonyer-recarga-limit-v93';
  var PRESETS_ID = 'sonyer-recarga-presets-v93';
  var STYLE_ID = 'sonyer-recarga-monto-style-v94';
  var scheduled = false;

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      app-recmonto[data-sonyer-monto-v93="1"] .datos > h3.nombre,
      app-recmonto[data-sonyer-monto-v93="1"] .datos > span{display:none!important}
      app-recmonto[data-sonyer-monto-v93="1"] #sonyer-recarga-number-v93{position:fixed;z-index:3;top:calc(env(safe-area-inset-top,0px) + 19vw);left:0;width:100vw;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none}
      app-recmonto[data-sonyer-monto-v93="1"] #sonyer-recarga-number-v93 strong{color:#8b009d;font-size:7vw;font-weight:700;line-height:1.12}
      app-recmonto[data-sonyer-monto-v93="1"] #sonyer-recarga-number-v93 span{margin-top:2.4vw;color:#575263;font-size:4.4vw;font-weight:500;line-height:1}
      app-recmonto[data-sonyer-monto-v93="1"] .monto{position:fixed!important;z-index:3;top:46.5vh!important;left:50%!important;margin:0!important;transform:translate(-50%,-50%);align-items:center!important}
      app-recmonto[data-sonyer-monto-v93="1"] .monto>span{margin:0 1.2vw 0 0!important;color:#dba9df!important;font-size:7vw!important;font-weight:600!important;line-height:1!important}
      app-recmonto[data-sonyer-monto-v93="1"] .monto input{min-width:11vw!important;max-width:46vw!important;height:18vw!important;padding:0!important;color:#8b009d!important;background:transparent!important;font-size:15.5vw!important;font-weight:400!important;line-height:1!important;caret-color:#8b009d}
      app-recmonto[data-sonyer-monto-v93="1"] .monto input::placeholder{color:#8b009d!important;font-size:15.5vw!important}
      app-recmonto[data-sonyer-monto-v93="1"] #sonyer-recarga-limit-v93{position:fixed;z-index:3;top:calc(46.5vh + 10.5vw);left:50%;min-height:7vw;padding:1.2vw 2.5vw;transform:translateX(-50%);border-radius:10vw;color:#d94e72;background:#fff0f3;font-size:3.7vw;font-weight:500;line-height:1.15;white-space:nowrap}
      app-recmonto[data-sonyer-monto-v93="1"] #sonyer-recarga-limit-v93[hidden]{display:none!important}
      app-recmonto[data-sonyer-monto-v93="1"] #sonyer-recarga-presets-v93{position:fixed;z-index:4;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 34vw);left:0;display:flex;align-items:center;justify-content:center;gap:4.5vw}
      app-recmonto[data-sonyer-monto-v93="1"] #sonyer-recarga-presets-v93 button{width:18vw;height:10.5vw;padding:0;border:0;border-radius:2.5vw;color:#38344a;background:#fff;box-shadow:0 1.5vw 2.5vw rgba(40,35,50,.16);font:600 4vw/1 Roboto,Arial,sans-serif;appearance:none;-webkit-tap-highlight-color:transparent}
      app-recmonto[data-sonyer-monto-v93="1"] #sonyer-recarga-presets-v93 button:active{transform:scale(.96);background:#f7f6f9}
      app-recmonto[data-sonyer-monto-v93="1"] .footer{z-index:4!important;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 5vw)!important}
      app-recmonto[data-sonyer-monto-v93="1"] .footer .btn{width:91vw!important;margin:0!important}
      app-recmonto[data-sonyer-monto-v93="1"] .footer .yapear{width:91vw!important;min-height:13.5vw;padding:0!important;border:0!important;border-radius:2.5vw!important;color:#fff!important;background:#11c3b8!important;font-size:4.6vw!important;font-weight:700!important}
      app-recmonto[data-sonyer-monto-v93="1"] .footer .yapear:disabled{color:#c8c6d1!important;background:#e8e8f0!important;opacity:1!important}
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function normalizePhone(value) {
    var phone = String(value || '').replace(/\D/g, '');
    if (phone.length === 11 && phone.indexOf('51') === 0) phone = phone.slice(2);
    return /^9\d{8}$/.test(phone) ? phone : '';
  }

  function pagePhone(root) {
    var params = new URLSearchParams(location.search);
    var boundNumber = root.querySelector('.datos > .nombre');
    var candidates = [
      params.get('numero'),
      boundNumber && boundNumber.textContent,
      localStorage.getItem('sonyer:last-recharge-phone'),
      localStorage.getItem('tel')
    ];
    for (var i = 0; i < candidates.length; i += 1) {
      var phone = normalizePhone(candidates[i]);
      if (phone) return phone;
    }
    return '';
  }

  function maskPhone(phone) {
    return phone ? '*** *** ' + phone.slice(-3) : '*** *** ---';
  }

  function recipientName() {
    var name = '';
    try { name = String(sessionStorage.getItem('sonyer:recharge-recipient-name') || ''); } catch (_) {}
    name = name.replace(/\s+/g, ' ').trim().slice(0, 40);
    return name || 'Mi número';
  }

  function nativeInput(input, value) {
    var descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    if (descriptor && descriptor.set) descriptor.set.call(input, String(value));
    else input.value = String(value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function amountValue(input) {
    var amount = Number(input && input.value);
    return Number.isFinite(amount) ? amount : 0;
  }

  function setText(node, value) {
    if (node && node.textContent !== value) node.textContent = value;
  }

  function sync(root) {
    var input = root.querySelector('.monto input');
    var button = root.querySelector('.footer .yapear');
    var limit = root.querySelector('#' + LIMIT_ID);
    if (!input || !button || !limit) return;

    var amount = amountValue(input);
    var valid = amount >= 3 && amount <= 30;
    button.disabled = !valid;
    root.toggleAttribute('data-sonyer-monto-valid', valid);

    if (amount > 0 && amount < 3) {
      setText(limit, 'Recarga mínima de S/3');
      limit.hidden = false;
    } else if (amount > 30) {
      setText(limit, 'Recarga hasta S/30');
      limit.hidden = false;
    } else {
      setText(limit, '');
      limit.hidden = true;
    }
  }

  function scheduleSync(root) {
    requestAnimationFrame(function () { sync(root); });
    setTimeout(function () { sync(root); }, 0);
  }

  function decorate(root) {
    if (!root) return;
    ensureStyles();
    var datos = root.querySelector('.datos');
    var amountBox = root.querySelector('.monto');
    var input = root.querySelector('.monto input');
    var footer = root.querySelector('.footer');
    var father = root.querySelector('.father');
    if (!datos || !amountBox || !input || !footer || !father) return;

    root.setAttribute('data-sonyer-monto-v93', '1');
    input.setAttribute('inputmode', 'numeric');
    input.setAttribute('min', '0');
    input.setAttribute('max', '30');
    input.setAttribute('step', '1');

    var summary = root.querySelector('#' + SUMMARY_ID);
    if (!summary) {
      summary = document.createElement('div');
      summary.id = SUMMARY_ID;
      summary.innerHTML = '<strong></strong><span></span>';
      datos.insertBefore(summary, amountBox);
    }
    setText(summary.querySelector('strong'), recipientName());
    setText(summary.querySelector('span'), maskPhone(pagePhone(root)));

    var limit = root.querySelector('#' + LIMIT_ID);
    if (!limit) {
      limit = document.createElement('div');
      limit.id = LIMIT_ID;
      limit.hidden = true;
      datos.insertBefore(limit, amountBox.nextSibling);
    }

    var presets = root.querySelector('#' + PRESETS_ID);
    if (!presets) {
      presets = document.createElement('div');
      presets.id = PRESETS_ID;
      presets.innerHTML =
        '<button type="button" data-amount="6">S/6</button>' +
        '<button type="button" data-amount="7">S/7</button>' +
        '<button type="button" data-amount="10">S/10</button>';
      father.appendChild(presets);
      presets.addEventListener('click', function (event) {
        var control = event.target.closest('[data-amount]');
        if (!control || !presets.contains(control)) return;
        nativeInput(input, control.getAttribute('data-amount'));
        input.focus({ preventScroll: true });
        scheduleSync(root);
      });
    }

    if (input.getAttribute('data-sonyer-monto-bound') !== '1') {
      input.setAttribute('data-sonyer-monto-bound', '1');
      input.addEventListener('input', function () { scheduleSync(root); });
      input.addEventListener('change', function () { scheduleSync(root); });
    }

    scheduleSync(root);
  }

  function apply() {
    decorate(document.querySelector('app-recmonto'));
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      apply();
    });
  }

  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true,
    subtree: true
  });
  ensureStyles();
  window.addEventListener('popstate', schedule);
  window.addEventListener('pageshow', schedule);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') schedule();
  });
  schedule();
})();

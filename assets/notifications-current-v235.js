(function () {
  'use strict';

  var STORAGE_KEY = 'yapeton_notification_schedule_v1';
  var APPLIED_KEY = 'yapeton_simulated_movement_ids_v72';
  var ROOT_ID = 'sonyer-notification-scheduler-v72';
  var timer = 0;
  var busy = false;
  var toastTimer = 0;
  var yapeSound = null;
  var yapeSoundUnlocked = false;
  var cleanupScreen = null;
  var systemWorkerPromise = null;
  var names = [
    'José Lucero', 'Brayan Cajusol', 'Carlos Ramos', 'Kevin Ríos',
    'María López', 'Andrea Torres', 'Luis Mendoza', 'Rosa Quispe',
    'Diego Salazar', 'Camila Flores', 'Miguel Chávez', 'Valeria Mendoza',
    'Jorge Castillo', 'Daniel Paredes', 'Luciana Vásquez', 'Renato Córdova',
    'Fiorella Sánchez', 'Ángel Guerrero', 'Milagros Cabrera', 'Jean Espinoza',
    'Cristian Huamán', 'Paola Navarro', 'Alexis Medina', 'Diana Villanueva',
    'Marco Alarcón', 'Kiara Romero', 'Fernando Gálvez', 'Nicole Carrasco',
    'Sebastián Rojas', 'Alessandra Palacios', 'Gianfranco Peña', 'Ximena Campos'
  ];

  function readJson(key, fallback) {
    try {
      var parsed = JSON.parse(localStorage.getItem(key) || '');
      return parsed == null ? fallback : parsed;
    } catch (_) { return fallback; }
  }

  function writeJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (_) { return false; }
  }

  function integer(value, fallback, min, max) {
    var number = Number(value);
    if (!Number.isFinite(number)) number = fallback;
    return Math.max(min, Math.min(max, Math.round(number)));
  }

  function money(value) {
    return Number(value).toLocaleString('es-PE', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }

  function seededNumber(seed, salt) {
    var text = String(seed) + ':' + String(salt);
    var hash = 2166136261;
    for (var i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0) / 4294967295;
  }

  function maskedRealName(fullName) {
    var parts = String(fullName || '').replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s'-]/g, ' ').replace(/\s+/g, ' ').trim().split(' ');
    var first = parts[0] || 'Carlos';
    var surname = parts[1] || 'Ramos';
    var visibleSurname = surname.slice(0, Math.min(3, surname.length));
    return first + ' ' + visibleSurname + '*';
  }

  function availableNames() {
    // La simulación usa únicamente personas del catálogo real. No reutiliza
    // títulos, destinos u otros textos guardados en movimientos antiguos.
    return names.map(maskedRealName);
  }

  function buildMessage(schedule, index) {
    var quantity = integer(schedule.quantity, 4, 1, 50);
    var serial = integer(schedule.cycle, 0, 0, 999999) * quantity + index;
    var available = availableNames();
    var offset = Math.floor(seededNumber(schedule.runId, 'names') * available.length);
    var name = available[(offset + serial) % available.length] || 'Carlos Ram*';
    var min = integer(schedule.minAmount, 5, 1, 999999);
    var max = integer(schedule.maxAmount, 500, min, 999999);
    var amount = min + Math.floor(seededNumber(schedule.runId + ':' + serial, 'amount') * (max - min + 1));
    var code = String(100 + Math.floor(seededNumber(schedule.runId + ':' + serial, 'code') * 900));
    var body = name + ' te envió un pago por S/ ' + money(amount) + '. El cód. de seguridad es: ' + code;
    var template = String(schedule.message || '').replace(/\s+/g, ' ').trim();
    if (/\{nombre\}|\[nombre\]|\{monto\}|\[monto\]|\{codigo\}|\[codigo\]/i.test(template)) {
      body = template
        .replace(/\{nombre\}|\[nombre\]/gi, name)
        .replace(/\{monto\}|\[monto\]/gi, 'S/ ' + money(amount))
        .replace(/\{codigo\}|\[codigo\]/gi, code);
    }
    return {
      id: String(schedule.runId || Date.now()) + '_c' + Number(schedule.cycle || 0) + '_' + index,
      title: 'Yape · Confirmación de Pago', body: body, name: name, amount: amount, code: code
    };
  }

  function formatDate(timestamp) {
    var date = new Date(timestamp || Date.now());
    var months = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sep.', 'oct.', 'nov.', 'dic.'];
    var hours = date.getHours();
    var period = hours >= 12 ? 'p. m.' : 'a. m.';
    var hour = hours % 12 || 12;
    return String(date.getDate()).padStart(2, '0') + ' ' + months[date.getMonth()] + ' ' + date.getFullYear() + ' - ' + String(hour).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0') + ' ' + period;
  }

  function applyIncomingMovement(message, timestamp) {
    var applied = readJson(APPLIED_KEY, []);
    if (!Array.isArray(applied)) applied = [];
    var movements = readJson('tsfn', []);
    if (!Array.isArray(movements)) movements = [];
    var alreadyStored = movements.some(function (item) {
      return String(item && (item.transfer_id || item.transferId || '')) === String(message.id);
    });
    if (alreadyStored) {
      if (!applied.includes(message.id)) {
        applied.unshift(message.id);
        writeJson(APPLIED_KEY, applied.slice(0, 500));
      }
      return;
    }
    var balanceAlreadyApplied = applied.includes(message.id);
    var operation = String(Math.floor(seededNumber(message.id, 'operation') * 100000000)).padStart(8, '0');
    var movement = {
      transfer_id: message.id,
      id: operation,
      nombre: message.name,
      fechaduplicada: formatDate(timestamp),
      montoFormateado: 'S/ ' + Number(message.amount).toFixed(2),
      destino: 'Yape',
      telefono: '',
      numeroFormateado: '',
      mensaje: 'Auto',
      numeroaleatoriomostrar: operation,
      codigoSeguridad: message.code,
      titular: String(localStorage.getItem('titular') || localStorage.getItem('nombre') || 'Mi cuenta'),
      servicio: 'auto',
      codigoCliente: 'auto',
      deNuevo: false,
      deNumero: false,
      deQr: false,
      simulated: true
    };
    movements.push(movement);
    var saved = writeJson('tsfn', movements.slice(-500));
    if (!saved) saved = writeJson('tsfn', movements.slice(-250));
    var confirmedMovements = readJson('tsfn', []);
    var confirmed = Array.isArray(confirmedMovements) && confirmedMovements.some(function (item) {
      return String(item && (item.transfer_id || item.transferId || '')) === String(message.id);
    });
    if (!confirmed) return;
    var balance = Number(localStorage.getItem('monto') || 0);
    if (!Number.isFinite(balance)) balance = 0;
    if (!balanceAlreadyApplied) {
      balance = Math.round((balance + Number(message.amount || 0)) * 100) / 100;
      localStorage.setItem('monto', String(balance));
    }
    applied = applied.filter(function (id) { return id !== message.id; });
    applied.unshift(message.id);
    writeJson(APPLIED_KEY, applied.slice(0, 500));
    try {
      window.dispatchEvent(new CustomEvent('sonyer:balance-updated', { detail: { balance: balance } }));
      window.dispatchEvent(new CustomEvent('sonyer:movements-updated', { detail: { movements: [movement] } }));
      window.dispatchEvent(new CustomEvent('yapeton:simulated-payment', { detail: message }));
    } catch (_) {}
  }

  function ensureToast() {
    var toast = document.getElementById('yapetonSimToastV72');
    if (toast) return toast;
    toast = document.createElement('div');
    toast.id = 'yapetonSimToastV72';
    toast.className = 'yapeton-sim-toast-v72';
    toast.innerHTML = '<img src="/assets/LogoYapeCuadrado.svg" alt="Yape"><span><strong>Yape</strong><small></small></span>';
    document.body.appendChild(toast);
    var dragging = false;
    var axis = '';
    var startX = 0;
    var startY = 0;
    var dx = 0;
    var dy = 0;
    toast.addEventListener('pointerdown', function (event) {
      if (!toast.classList.contains('show')) return;
      dragging = true;
      axis = '';
      startX = event.clientX;
      startY = event.clientY;
      dx = 0;
      dy = 0;
      toast.style.transition = 'none';
      try { toast.setPointerCapture(event.pointerId); } catch (_) {}
    });
    toast.addEventListener('pointermove', function (event) {
      if (!dragging) return;
      var moveX = event.clientX - startX;
      var moveY = event.clientY - startY;
      if (!axis && Math.max(Math.abs(moveX), Math.abs(moveY)) > 7) axis = Math.abs(moveX) >= Math.abs(moveY) ? 'x' : 'y';
      if (!axis) return;
      dx = axis === 'x' ? moveX : 0;
      dy = axis === 'y' ? moveY : 0;
      toast.style.setProperty('--swipe-x', dx + 'px');
      toast.style.setProperty('--swipe-y', dy + 'px');
      var distance = axis === 'x' ? Math.abs(dx) : Math.abs(dy);
      var range = axis === 'x' ? Math.max(220, window.innerWidth * .75) : Math.max(180, window.innerHeight * .35);
      toast.style.opacity = String(Math.max(.28, 1 - distance / range));
    });
    function finishSwipe(event) {
      if (!dragging) return;
      dragging = false;
      try { toast.releasePointerCapture(event.pointerId); } catch (_) {}
      var horizontalReady = axis === 'x' && Math.abs(dx) > Math.min(90, window.innerWidth * .22);
      var verticalReady = axis === 'y' && Math.abs(dy) > Math.min(74, window.innerHeight * .12);
      if (horizontalReady || verticalReady) {
        dismissToast(toast, {
          x: horizontalReady ? (dx < 0 ? -1 : 1) : 0,
          y: verticalReady ? (dy < 0 ? -1 : 1) : 0
        });
      } else {
        toast.style.transition = 'transform .2s ease,opacity .18s ease';
        toast.style.setProperty('--swipe-x', '0px');
        toast.style.setProperty('--swipe-y', '0px');
        toast.style.opacity = '1';
        setTimeout(function () {
          toast.style.removeProperty('transition');
          toast.style.removeProperty('opacity');
        }, 210);
      }
    }
    toast.addEventListener('pointerup', finishSwipe);
    toast.addEventListener('pointercancel', finishSwipe);
    return toast;
  }

  function dismissToast(toast, direction) {
    clearTimeout(toastTimer);
    if (!toast) return;
    if (direction && (direction.x || direction.y)) {
      toast.style.transition = 'transform .22s ease,opacity .18s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translate3d(' + ((direction.x || 0) * (window.innerWidth + 80)) + 'px,' + ((direction.y || 0) * (window.innerHeight + 80)) + 'px,0)';
      setTimeout(function () {
        toast.classList.remove('show');
        toast.style.removeProperty('transition');
        toast.style.removeProperty('opacity');
        toast.style.removeProperty('transform');
        toast.style.setProperty('--swipe-x', '0px');
        toast.style.setProperty('--swipe-y', '0px');
      }, 230);
      return;
    }
    toast.classList.remove('show');
    toast.style.setProperty('--swipe-x', '0px');
    toast.style.setProperty('--swipe-y', '0px');
  }

  function renderForeground(message, schedule) {
    if (!message) return;
    var toast = ensureToast();
    document.body.appendChild(toast);
    toast.querySelector('small').textContent = message.body;
    var theme = String(schedule.notificationTheme || 'auto');
    if (theme === 'auto') theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    toast.classList.toggle('theme-dark', theme === 'dark');
    toast.classList.toggle('theme-light', theme !== 'dark');
    toast.style.setProperty('--swipe-x', '0px');
    toast.style.setProperty('--swipe-y', '0px');
    toast.style.removeProperty('transition');
    toast.style.removeProperty('opacity');
    toast.style.removeProperty('transform');
    toast.classList.remove('show');
    void toast.offsetWidth;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { dismissToast(toast); }, 3600);
  }

  function ensureYapeSound() {
    if (yapeSound && yapeSound.isConnected) return yapeSound;
    yapeSound = document.querySelector('audio[data-yape-sound]');
    if (!yapeSound) {
      yapeSound = document.createElement('audio');
      yapeSound.dataset.yapeSound = '1';
      yapeSound.src = '/assets/sonido/sonido.mp3';
      yapeSound.preload = 'auto';
      yapeSound.setAttribute('playsinline', '');
      document.body.appendChild(yapeSound);
    }
    return yapeSound;
  }

  function unlockYapeSound() {
    if (yapeSoundUnlocked) return;
    try {
      var sound = ensureYapeSound();
      sound.muted = true;
      var attempt = sound.play();
      if (!attempt || typeof attempt.then !== 'function') {
        sound.pause();
        sound.currentTime = 0;
        sound.muted = false;
        yapeSoundUnlocked = true;
        return;
      }
      attempt.then(function () {
        sound.pause();
        sound.currentTime = 0;
        sound.muted = false;
        yapeSoundUnlocked = true;
      }).catch(function () {
        sound.muted = false;
      });
    } catch (_) {}
  }

  function playSound(enabled) {
    if (!enabled) return;
    try {
      var sound = ensureYapeSound();
      sound.pause();
      sound.currentTime = 0;
      sound.muted = false;
      sound.volume = 1;
      var attempt = sound.play();
      if (attempt && typeof attempt.then === 'function') {
        attempt.then(function () { yapeSoundUnlocked = true; }).catch(function () {});
      }
    } catch (_) {}
    try { if (navigator.vibrate) navigator.vibrate([120, 70, 120]); } catch (_) {}
  }

  async function ensurePermission(request) {
    if (!('Notification' in window)) return false;
    if (Notification.permission === 'granted') return true;
    if (!request || Notification.permission === 'denied') return false;
    try { return (await Notification.requestPermission()) === 'granted'; }
    catch (_) { return false; }
  }

  function ensureSystemWorker() {
    if (!('serviceWorker' in navigator)) return Promise.resolve(null);
    if (systemWorkerPromise) return systemWorkerPromise;
    systemWorkerPromise = navigator.serviceWorker.register('/notification-sw-v262.js', { scope: '/' })
      .then(function (registration) {
        try { registration.update(); } catch (_) {}
        return navigator.serviceWorker.ready.then(function (readyRegistration) {
          return readyRegistration || registration;
        });
      })
      .catch(function () {
        systemWorkerPromise = null;
        return null;
      });
    return systemWorkerPromise;
  }

  async function showSystemNotification(message, schedule) {
    if (!(await ensurePermission(false))) return false;
    var registration = await ensureSystemWorker();
    if (!registration || typeof registration.showNotification !== 'function') return false;
    try {
      await registration.showNotification(message.title, {
        body: message.body,
        icon: '/assets/icons/icon-192x192.png',
        badge: '/assets/icons/icon-96x96.png',
        tag: 'yape-pago-' + message.id,
        renotify: true,
        silent: schedule.sound === false,
        vibrate: schedule.sound === false ? [] : [160, 70, 160],
        data: { url: '/home?movimientos=1', payment: message }
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  async function deliver(message, schedule) {
    if (await showSystemNotification(message, schedule)) return;
    if (document.visibilityState !== 'visible' && await ensurePermission(false)) {
      try {
        var notification = new Notification(message.title, { body: message.body, icon: '/assets/icons/icon-192x192.png', badge: '/assets/icons/icon-96x96.png', tag: 'yape-pago-' + message.id, silent: schedule.sound === false });
        notification.onclick = function () { try { window.focus(); } catch (_) {} };
        return;
      } catch (_) {}
    }
    renderForeground(message, schedule);
    playSound(schedule.sound !== false);
  }

  function repeatDelay(value) {
    return { '5m': 300000, '15m': 900000, '30m': 1800000, '1h': 3600000, daily: 86400000 }[value] || 0;
  }

  async function tick() {
    if (busy) return;
    var schedule = readJson(STORAGE_KEY, {});
    if (!schedule.enabled) return;
    var now = Date.now();
    var nextAt = Number(schedule.nextAt || schedule.startsAt || now);
    if (nextAt > now) return;
    busy = true;
    try {
      schedule = readJson(STORAGE_KEY, {});
      if (!schedule.enabled) return;
      now = Date.now();
      nextAt = Number(schedule.nextAt || schedule.startsAt || now);
      if (nextAt > now) return;
      var quantity = integer(schedule.quantity, 4, 1, 50);
      var index = integer(schedule.sent, 0, 0, quantity);
      if (index >= quantity) index = 0;
      var message = buildMessage(schedule, index);
      var interval = integer(schedule.interval, 4, 1, 3600) * 1000;
      schedule.sent = index + 1;
      schedule.lastSentAt = now;
      if (schedule.sent >= quantity) {
        var delay = repeatDelay(schedule.repeat);
        if (delay) {
          schedule.sent = 0;
          schedule.cycle = Number(schedule.cycle || 0) + 1;
          schedule.nextAt = now + delay;
        } else {
          schedule.enabled = false;
          schedule.completedAt = now;
          schedule.nextAt = 0;
        }
      } else schedule.nextAt = Math.max(now + 250, nextAt + interval);
      applyIncomingMovement(message, now);
      writeJson(STORAGE_KEY, schedule);
      await deliver(message, schedule);
    } finally { busy = false; }
  }

  function startSimulator() {
    clearInterval(timer);
    timer = setInterval(tick, 350);
    tick();
  }

  function realPaymentMessage(value) {
    var movement = value && value.movement || value || {};
    var name = String(movement.nombre || movement.name || movement.titular || movement.sender_name || 'Transferencia recibida').replace(/\s+/g, ' ').trim();
    var rawAmount = movement.amount != null ? movement.amount : movement.monto != null ? movement.monto : movement.montoFormateado != null ? movement.montoFormateado : movement.monto_formateado;
    var amount = Number(String(rawAmount == null ? 0 : rawAmount).replace(/[^0-9,.-]/g, '').replace(',', '.'));
    if (!Number.isFinite(amount)) amount = 0;
    amount = Math.abs(amount);
    var code = String(movement.codigoSeguridad || movement.codigo_seguridad || movement.code || '').replace(/\D/g, '').slice(-3);
    var body = String(movement.body || '').trim();
    if (!body) {
      body = name + ' te envió un pago por S/ ' + money(amount) + '.';
      if (code) body += ' El cód. de seguridad es: ' + code;
    }
    return {
      id: String(movement.transfer_id || movement.id || movement.numeroaleatoriomostrar || movement.numero_aleatorio || Date.now()),
      title: 'Yape · Confirmación de Pago',
      body: body,
      name: name,
      amount: amount,
      code: code
    };
  }

  async function showPayment(value, options) {
    var message = realPaymentMessage(value);
    var saved = readJson(STORAGE_KEY, {});
    var settings = Object.assign({
      notificationTheme: saved.notificationTheme || 'auto',
      sound: saved.sound !== false
    }, options || {});
    await deliver(message, settings);
    return message;
  }

  window.addEventListener('yapeton:incoming-payment', function (event) {
    showPayment(event && event.detail || {}).catch(function () {});
  });

  window.YapetonNotificationSimulatorV72 = {
    storageKey: STORAGE_KEY,
    ensurePermission: ensurePermission,
    start: startSimulator,
    tick: tick,
    showPayment: showPayment,
    read: function () { return readJson(STORAGE_KEY, {}); }
  };

  function screenMarkup() {
    function row(type, icon, title, subtitle, value, valueClass) {
      return '<button class="schedule-row" type="button" data-edit-setting="' + type + '"><span class="schedule-icon"><img src="' + icon + '" alt=""></span><span class="schedule-copy"><strong>' + title + '</strong><small>' + subtitle + '</small></span><b class="' + (valueClass || '') + '" data-value="' + type + '">' + value + '</b><i aria-hidden="true"></i></button>';
    }
    return '<header class="schedule-header"><button class="schedule-back" type="button" data-schedule-back aria-label="Volver"></button><span class="schedule-heading"><h1>Programar notificación</h1><small>Simulación de pagos</small></span></header>' +
      '<div class="schedule-scroll"><main class="schedule-content"><section class="schedule-group"><h2>Configuración</h2>' +
      row('quantity', '/assets/movimiento-icon.svg', 'Cantidad de notificaciones', 'Cuántas notificaciones se enviarán', '4') +
      row('interval', '/assets/hora-icon.svg', 'Intervalo', 'Tiempo entre cada notificación', '4 segundos') +
      row('amount', '/assets/pantallas/cuenta/iconos/cuenta-voucher.svg', 'Monto del pago', 'Rango aleatorio del importe', 'S/ 5 a S/ 500') +
      row('message', '/assets/mensaje-icon.svg', 'Mensaje', 'Nombres, montos y códigos diferentes', 'Nombres y montos variados', 'message-value') +
      row('theme', '/assets/mp-notificaciones-icon.svg', 'Estilo de notificación', 'Cambiar entre claro y oscuro', 'Automático') +
      '<label class="schedule-row sound-row"><span class="schedule-icon"><img src="/assets/notificacion-nueva-v148.svg" alt=""></span><span class="schedule-copy"><strong>Con sonido</strong><small>Reproducir un sonido al recibir</small></span><input class="sound-input" type="checkbox" data-sound-toggle aria-label="Con sonido"><span class="sound-switch" aria-hidden="true"><em></em></span></label></section>' +
      '<section class="schedule-group programming-group"><h2>Programación</h2>' +
      row('start', '/assets/fecha-icon.svg', 'Programar inicio', 'Fecha y hora para comenzar', 'No programado') +
      row('repeat', '/assets/hora-icon.svg', 'Repetir automáticamente', 'Ejecutar la simulación en ciclos', 'Desactivado') +
      '</section></main></div><footer class="schedule-footer"><button class="schedule-program" type="button" data-program-schedule>PROGRAMAR</button></footer>' +
      '<section class="setting-modal" data-setting-modal aria-hidden="true"><button class="setting-backdrop" type="button" data-modal-cancel aria-label="Cerrar"></button><div class="setting-sheet" role="dialog" aria-modal="true" aria-labelledby="notificationSettingTitle"><span class="setting-handle" aria-hidden="true"></span><h3 id="notificationSettingTitle" data-modal-title>Editar</h3><div class="setting-fields" data-modal-fields></div><div class="setting-actions"><button type="button" class="setting-cancel" data-modal-cancel>Cancelar</button><button type="button" class="setting-save" data-modal-save>Guardar</button></div></div></section>';
  }

  function initScreen(root) {
    var defaults = { quantity: 4, interval: 4, minAmount: 5, maxAmount: 500, message: '{nombre} te envió un pago por {monto}. El cód. de seguridad es: {codigo}', sound: true, notificationTheme: 'auto', start: '', repeat: 'off' };
    var stored = readJson(STORAGE_KEY, {});
    var state = Object.assign({}, defaults, stored);
    var activeEditor = '';
    var modalOpen = false;
    var modal = root.querySelector('[data-setting-modal]');
    var modalTitle = root.querySelector('[data-modal-title]');
    var modalFields = root.querySelector('[data-modal-fields]');
    var modalSave = root.querySelector('[data-modal-save]');
    var soundToggle = root.querySelector('[data-sound-toggle]');
    var programButton = root.querySelector('[data-program-schedule]');

    function repeatLabel(value) { return { off: 'Desactivado', '5m': 'Cada 5 minutos', '15m': 'Cada 15 minutos', '30m': 'Cada 30 minutos', '1h': 'Cada hora', daily: 'Cada día' }[value] || 'Desactivado'; }
    function themeLabel(value) { return { auto: 'Automático', light: 'Claro', dark: 'Oscuro' }[value] || 'Automático'; }
    function startLabel(value) {
      if (!value) return 'No programado';
      var date = new Date(value);
      if (Number.isNaN(date.getTime())) return 'No programado';
      return date.toLocaleString('es-PE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    }
    function escapeHtml(value) { return String(value == null ? '' : value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function render() {
      root.querySelector('[data-value="quantity"]').textContent = String(state.quantity);
      root.querySelector('[data-value="interval"]').textContent = state.interval + (Number(state.interval) === 1 ? ' segundo' : ' segundos');
      root.querySelector('[data-value="amount"]').textContent = 'S/ ' + state.minAmount + ' a S/ ' + state.maxAmount;
      root.querySelector('[data-value="message"]').textContent = 'Nombres y montos variados';
      root.querySelector('[data-value="theme"]').textContent = themeLabel(state.notificationTheme);
      root.querySelector('[data-value="start"]').textContent = startLabel(state.start);
      root.querySelector('[data-value="repeat"]').textContent = repeatLabel(state.repeat);
      soundToggle.checked = state.sound !== false;
    }
    function editorMarkup(type) {
      modalFields.classList.remove('two');
      if (type === 'quantity') { modalTitle.textContent = 'Cantidad de notificaciones'; return '<label class="setting-control"><span>Cantidad</span><input data-field="quantity" type="number" inputmode="numeric" min="1" max="50" value="' + state.quantity + '"></label>'; }
      if (type === 'interval') { modalTitle.textContent = 'Intervalo'; return '<label class="setting-control"><span>Segundos entre avisos</span><input data-field="interval" type="number" inputmode="numeric" min="1" max="3600" value="' + state.interval + '"></label>'; }
      if (type === 'amount') { modalTitle.textContent = 'Monto del pago'; modalFields.classList.add('two'); return '<label class="setting-control"><span>Mínimo S/</span><input data-field="minAmount" type="number" inputmode="decimal" min="1" max="9999" value="' + state.minAmount + '"></label><label class="setting-control"><span>Máximo S/</span><input data-field="maxAmount" type="number" inputmode="decimal" min="1" max="9999" value="' + state.maxAmount + '"></label>'; }
      if (type === 'message') { modalTitle.textContent = 'Mensaje'; return '<label class="setting-control"><span>Usa {nombre}, {monto} y {codigo}</span><textarea data-field="message" maxlength="180">' + escapeHtml(state.message) + '</textarea></label>'; }
      if (type === 'theme') { modalTitle.textContent = 'Estilo de notificación'; return '<label class="setting-control"><span>Apariencia del aviso</span><select data-field="notificationTheme"><option value="auto">Automático</option><option value="light">Claro</option><option value="dark">Oscuro</option></select></label>'; }
      if (type === 'start') { modalTitle.textContent = 'Programar inicio'; return '<label class="setting-control"><span>Fecha y hora</span><input data-field="start" type="datetime-local" value="' + escapeHtml(state.start) + '"></label>'; }
      modalTitle.textContent = 'Repetir automáticamente';
      return '<label class="setting-control"><span>Frecuencia</span><select data-field="repeat"><option value="off">Desactivado</option><option value="5m">Cada 5 minutos</option><option value="15m">Cada 15 minutos</option><option value="30m">Cada 30 minutos</option><option value="1h">Cada hora</option><option value="daily">Cada día</option></select></label>';
    }
    function openEditor(type) {
      if (modalOpen) return;
      activeEditor = type;
      modalFields.innerHTML = editorMarkup(type);
      var select = modalFields.querySelector('[data-field="' + (type === 'theme' ? 'notificationTheme' : type) + '"]');
      if (select && (type === 'theme' || type === 'repeat')) select.value = type === 'theme' ? state.notificationTheme : state.repeat;
      modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); modalOpen = true;
      history.pushState({ notificationSettingV72: type }, '', '#editar-' + type);
      setTimeout(function () { var field = modalFields.querySelector('input,textarea,select'); if (field) field.focus(); }, 260);
    }
    function hideModal(fromHistory) {
      if (!modalOpen) return;
      modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); modalOpen = false; activeEditor = '';
      if (!fromHistory && history.state && history.state.notificationSettingV72) history.back();
    }
    function saveEditor() {
      function value(selector) { var field = modalFields.querySelector(selector); return field ? field.value : ''; }
      if (activeEditor === 'quantity') state.quantity = integer(value('[data-field="quantity"]'), 4, 1, 50);
      else if (activeEditor === 'interval') state.interval = integer(value('[data-field="interval"]'), 4, 1, 3600);
      else if (activeEditor === 'amount') { state.minAmount = integer(value('[data-field="minAmount"]'), 5, 1, 9999); state.maxAmount = integer(value('[data-field="maxAmount"]'), 500, state.minAmount, 9999); }
      else if (activeEditor === 'message') state.message = String(value('[data-field="message"]')).replace(/\s+/g, ' ').trim() || defaults.message;
      else if (activeEditor === 'theme') state.notificationTheme = value('[data-field="notificationTheme"]') || 'auto';
      else if (activeEditor === 'start') state.start = value('[data-field="start"]');
      else if (activeEditor === 'repeat') state.repeat = value('[data-field="repeat"]') || 'off';
      render(); hideModal(false);
    }
    async function programSchedule() {
      if (programButton.disabled) return;
      programButton.disabled = true; programButton.textContent = 'ACTIVANDO…'; state.sound = soundToggle.checked;
      var permission = await ensurePermission(true);
      if (permission) {
        try { window.dispatchEvent(new CustomEvent('yapeton:notification-permission-granted')); } catch (_) {}
        try {
          if (window.YapetonFCMPushV261 && typeof window.YapetonFCMPushV261.register === 'function') {
            window.YapetonFCMPushV261.register(false).catch(function () {});
          }
        } catch (_) {}
      }
      var now = Date.now();
      var requested = state.start ? new Date(state.start).getTime() : now;
      if (!Number.isFinite(requested)) requested = now;
      var payload = Object.assign({}, state, { enabled: true, sent: 0, cycle: 0, runId: 'run_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 7), programmedAt: now, startsAt: Math.max(now + 500, requested), nextAt: Math.max(now + 500, requested), nativePermission: permission });
      writeJson(STORAGE_KEY, payload);
      try { window.dispatchEvent(new CustomEvent('yapeton:notification-schedule', { detail: payload })); } catch (_) {}
      startSimulator();
      programButton.textContent = permission ? 'PROGRAMADO' : 'PROGRAMADO EN LA APP';
      setTimeout(function () { programButton.disabled = false; programButton.textContent = 'PROGRAMAR'; }, 1500);
    }
    function goBack() {
      if (modalOpen) { history.back(); return; }
      var angularBack = document.querySelector('app-notificaciones .icon-button');
      if (angularBack) { angularBack.click(); return; }
      if (history.length > 1) history.back();
    }
    function onPopState() { if (modalOpen) hideModal(true); }
    root.querySelector('[data-schedule-back]').addEventListener('click', goBack);
    root.addEventListener('click', function (event) { var trigger = event.target.closest('[data-edit-setting]'); if (trigger) openEditor(trigger.dataset.editSetting); });
    root.querySelectorAll('[data-modal-cancel]').forEach(function (button) { button.addEventListener('click', function () { hideModal(false); }); });
    modalSave.addEventListener('click', saveEditor);
    soundToggle.addEventListener('change', function () { state.sound = soundToggle.checked; });
    programButton.addEventListener('click', programSchedule);
    window.addEventListener('popstate', onPopState);
    render();
    return function () { window.removeEventListener('popstate', onPopState); };
  }

  function mountIfNeeded() {
    var angularScreen = document.querySelector('app-notificaciones');
    var root = document.getElementById(ROOT_ID);
    if (!angularScreen) {
      if (root) root.remove();
      if (cleanupScreen) cleanupScreen();
      cleanupScreen = null;
      document.documentElement.classList.remove('notification-classic-open');
      return;
    }
    if (root) return;
    root = document.createElement('section');
    root.id = ROOT_ID;
    root.setAttribute('aria-label', 'Programar notificación');
    root.innerHTML = screenMarkup();
    document.body.appendChild(root);
    document.documentElement.classList.add('notification-classic-open');
    cleanupScreen = initScreen(root);
  }

  // Angular carga esta ruta de forma diferida. En algunos WebView el cambio de
  // ruta no genera una mutación observable a tiempo y el componente queda
  // vacío. La propia ruta llama a esta función al terminar de montarse.
  function requestMount() {
    mountIfNeeded();
    [16, 80, 250, 700].forEach(function (delay) {
      setTimeout(mountIfNeeded, delay);
    });
  }

  window.__YAPETON_MOUNT_NOTIFICATIONS__ = requestMount;
  window.addEventListener('yapeton:notifications-route-ready', requestMount);

  function boot() {
    try { ensureYapeSound().load(); } catch (_) {}
    ensureSystemWorker();
    requestMount();
    new MutationObserver(mountIfNeeded).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('pageshow', requestMount, { passive: true });
    window.addEventListener('popstate', requestMount, { passive: true });
    window.addEventListener('hashchange', requestMount, { passive: true });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { mountIfNeeded(); tick(); } });
    window.addEventListener('storage', function (event) { if (event.key === STORAGE_KEY) tick(); });
    ['pointerdown', 'touchstart', 'click'].forEach(function (eventName) {
      document.addEventListener(eventName, unlockYapeSound, { passive: true, once: true });
    });
    startSimulator();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();

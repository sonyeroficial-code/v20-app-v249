(function () {
  'use strict';

  var ROOT_ID = 'v20-recovery-phone';
  var previousOverflow = '';
  var recoveryUrl = '';
  var activeTimeouts = [];
  var activeIntervals = [];
  var activeCameraStream = null;

  function currentUrl() {
    return window.location.pathname + window.location.search + window.location.hash;
  }

  function recoveryState(data) {
    return Object.assign({}, window.history.state || {}, data, {
      v20RecoveryPhone: true
    });
  }

  function clearStepTimers() {
    activeTimeouts.forEach(function (timer) { clearTimeout(timer); });
    activeIntervals.forEach(function (timer) { clearInterval(timer); });
    activeTimeouts = [];
    activeIntervals = [];
    if (activeCameraStream) {
      activeCameraStream.getTracks().forEach(function (track) { track.stop(); });
      activeCameraStream = null;
    }
  }

  function closeScreen(fromPopState) {
    clearStepTimers();
    var root = document.getElementById(ROOT_ID);
    if (root) root.remove();
    document.documentElement.classList.remove('v20-recovery-open');
    document.body.classList.remove('v20-recovery-open');
    document.body.style.overflow = previousOverflow;
    if (!fromPopState) history.back();
  }

  function leaveRecoveryForLogin() {
    clearStepTimers();
    var root = document.getElementById(ROOT_ID);
    if (root) root.remove();
    document.documentElement.classList.remove('v20-recovery-open');
    document.body.classList.remove('v20-recovery-open');
    document.body.style.overflow = previousOverflow;
    var depth = Math.max(1, Number((history.state || {}).recoveryIndex) || 1);
    history.go(-depth);
  }

  function formatPhone(value) {
    var clean = String(value || '').replace(/\D/g, '').slice(0, 9);
    return clean.replace(/(\d{3})(?=\d)/g, '$1 ').trim();
  }

  function generateCode() {
    var number;
    if (window.crypto && window.crypto.getRandomValues) {
      var values = new Uint32Array(1);
      window.crypto.getRandomValues(values);
      number = 100000 + (values[0] % 900000);
    } else {
      number = 100000 + Math.floor(Math.random() * 900000);
    }
    return String(number);
  }

  function currentTime() {
    var now = new Date();
    var hours = String(now.getHours()).padStart(2, '0');
    var minutes = String(now.getMinutes()).padStart(2, '0');
    return hours + ':' + minutes;
  }

  function phoneStepMarkup() {
    return '' +
      '<div class="v20-recovery-layout">' +
        '<header class="v20-recovery-hero">' +
          '<div class="v20-recovery-topbar">' +
            '<button class="v20-recovery-back" type="button" aria-label="Volver">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 4.5 8 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
            '</button>' +
            '<h2 class="v20-recovery-topbar-title">Cambia tu clave</h2>' +
            '<span aria-hidden="true"></span>' +
          '</div>' +
          '<div class="v20-recovery-copy">' +
            '<h1>Ingresa tu número de celular</h1>' +
            '<p>¡Descuida! Te ayudaremos a cambiar tu clave Yape.</p>' +
          '</div>' +
        '</header>' +
        '<form class="v20-recovery-body" novalidate>' +
          '<label class="v20-recovery-field">' +
            '<span>Número de celular</span>' +
            '<input type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="9" aria-label="Número de celular">' +
          '</label>' +
          '<button class="v20-recovery-continue" type="submit" disabled>Continuar</button>' +
        '</form>' +
      '</div>';
  }

  function codeStepMarkup(phone) {
    return '' +
      '<aside class="v20-code-notification" role="status" aria-live="assertive">' +
        '<div class="v20-code-notification-time"></div>' +
        '<strong>Código de validación</strong>' +
        '<p>Has solicitado un código de validación Yape para cambiar tu clave. Código: <b class="v20-code-notification-value"></b></p>' +
      '</aside>' +
      '<div class="v20-recovery-layout v20-code-layout">' +
        '<header class="v20-recovery-hero v20-code-hero">' +
          '<div class="v20-recovery-topbar">' +
            '<button class="v20-recovery-back v20-code-back" type="button" aria-label="Volver">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 4.5 8 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
            '</button>' +
            '<h2 class="v20-recovery-topbar-title">Cambiar mi clave</h2>' +
            '<span aria-hidden="true"></span>' +
          '</div>' +
          '<div class="v20-recovery-copy v20-code-copy">' +
            '<h1>Código de validación</h1>' +
            '<p>Si tu número está registrado en Yape,<br>recibirás un código por SMS al <strong>' + formatPhone(phone) + '</strong><br>para verificarlo.</p>' +
          '</div>' +
        '</header>' +
        '<form class="v20-code-body" novalidate>' +
          '<input class="v20-code-input" type="tel" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="Código de validación">' +
          '<p class="v20-code-countdown" aria-live="polite"></p>' +
          '<button class="v20-code-validate" type="submit" disabled>Validar código</button>' +
        '</form>' +
      '</div>';
  }

  function identityStepMarkup() {
    return '' +
      '<div class="v20-identity-layout">' +
        '<div class="v20-identity-topbar">' +
          '<button class="v20-identity-back" type="button" aria-label="Volver">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 4.5 8 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</button>' +
        '</div>' +
        '<h1 class="v20-identity-title">Tómate una foto para<br>validar tu identidad</h1>' +
        '<div class="v20-identity-asset-slot" aria-hidden="true"></div>' +
        '<p class="v20-identity-help">Ve a un lugar iluminado y<br><strong>no cubras tu rostro.</strong> <span aria-hidden="true">i</span></p>' +
        '<button class="v20-identity-start" type="button">Empezar</button>' +
      '</div>';
  }

  function facialStepMarkup() {
    return '' +
      '<div class="v20-face-layout">' +
        '<div class="v20-face-topbar">' +
          '<button class="v20-face-back" type="button" aria-label="Volver">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 4.5 8 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</button>' +
          '<img class="v20-face-logo" src="/assets/LogoYape.svg" alt="Yape">' +
        '</div>' +
        '<div class="v20-face-content">' +
          '<div class="v20-face-camera">' +
            '<video class="v20-face-video" autoplay muted playsinline></video>' +
            '<div class="v20-face-light" aria-hidden="true"></div>' +
            '<div class="v20-face-guide" aria-hidden="true"><span></span><span></span><span></span><span></span></div>' +
            '<div class="v20-face-success" aria-hidden="true"><span></span></div>' +
          '</div>' +
          '<div class="v20-face-progress" aria-hidden="true"><span></span></div>' +
          '<p class="v20-face-status" aria-live="polite">Preparando cámara…</p>' +
          '<button class="v20-face-retry" type="button" hidden>Intentar de nuevo</button>' +
        '</div>' +
      '</div>';
  }

  function passwordStepMarkup() {
    return '' +
      '<div class="v20-password-layout">' +
        '<div class="v20-password-topbar">' +
          '<button class="v20-password-back" type="button" aria-label="Volver">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 4.5 8 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="v20-password-icon" aria-hidden="true"><span></span></div>' +
        '<h1>Cambia tu contraseña</h1>' +
        '<p class="v20-password-subtitle">Nueva clave de 6 dígitos</p>' +
        '<div class="v20-password-points" aria-label="Clave vacía">' +
          '<span></span><span></span><span></span><span></span><span></span><span></span>' +
        '</div>' +
        '<p class="v20-password-error" role="alert" aria-live="polite"></p>' +
        '<div class="v20-password-keypad" aria-label="Teclado numérico"></div>' +
      '</div>';
  }

  function showPhoneStep(root, savedPhone) {
    clearStepTimers();
    root.innerHTML = phoneStepMarkup();

    var input = root.querySelector('.v20-recovery-field input');
    var continueButton = root.querySelector('.v20-recovery-continue');
    var backButton = root.querySelector('.v20-recovery-back');

    if (savedPhone) {
      input.value = String(savedPhone).replace(/\D/g, '').slice(0, 9);
      continueButton.disabled = input.value.length !== 9;
    }

    input.addEventListener('input', function () {
      var clean = input.value.replace(/\D/g, '').slice(0, 9);
      if (input.value !== clean) input.value = clean;
      continueButton.disabled = clean.length !== 9;
    });

    input.addEventListener('paste', function (event) {
      event.preventDefault();
      var text = (event.clipboardData || window.clipboardData).getData('text');
      input.value = text.replace(/\D/g, '').slice(0, 9);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });

    backButton.addEventListener('click', function () { closeScreen(false); });
    root.querySelector('form').addEventListener('submit', function (event) {
      event.preventDefault();
      if (continueButton.disabled) return;
      var phone = input.value;
      sessionStorage.setItem('v20-recovery-phone', phone);
      window.dispatchEvent(new CustomEvent('v20:recuperacion-celular-lista', {
        detail: { celular: phone }
      }));
      showCodeStep(root, phone, null, true);
    });
  }

  function showCodeStep(root, phone, savedCode, pushHistory) {
    clearStepTimers();
    root.innerHTML = codeStepMarkup(phone);

    var input = root.querySelector('.v20-code-input');
    var validateButton = root.querySelector('.v20-code-validate');
    var countdown = root.querySelector('.v20-code-countdown');
    var notification = root.querySelector('.v20-code-notification');
    var seconds = 19;
    var code = savedCode || generateCode();
    var notificationStartY = 0;
    var notificationDeltaY = 0;
    var notificationDragging = false;

    if (pushHistory) {
      history.pushState(recoveryState({
        step: 'code',
        phone: phone,
        code: code,
        recoveryIndex: 2
      }), '', recoveryUrl || currentUrl());
    }

    sessionStorage.setItem('v20-recovery-code', code);

    function updateInputState() {
      var clean = input.value.replace(/\D/g, '').slice(0, 6);
      if (input.value !== clean) input.value = clean;
      validateButton.disabled = clean.length !== 6;
    }

    function updateCountdown() {
      if (seconds > 0) {
        countdown.innerHTML = 'Puedes solicitar un nuevo código en<br><strong>' + seconds + ' segundos</strong>';
      } else {
        countdown.innerHTML = 'Puedes solicitar un nuevo código';
      }
    }

    input.addEventListener('input', updateInputState);
    input.addEventListener('paste', function (event) {
      event.preventDefault();
      var text = (event.clipboardData || window.clipboardData).getData('text');
      input.value = text.replace(/\D/g, '').slice(0, 6);
      updateInputState();
    });

    root.querySelector('.v20-code-back').addEventListener('click', function () {
      history.back();
    });

    function dismissNotification() {
      notificationDragging = false;
      notification.style.removeProperty('transition');
      notification.style.removeProperty('transform');
      notification.style.removeProperty('opacity');
      notification.classList.add('v20-code-notification-dismissing');
      activeTimeouts.push(setTimeout(function () {
        notification.classList.remove('v20-code-notification-visible');
        notification.classList.remove('v20-code-notification-dismissing');
      }, 420));
    }

    function finishNotificationDrag() {
      if (!notificationDragging) return;
      notificationDragging = false;
      notification.style.removeProperty('transition');
      if (notificationDeltaY < -55) {
        dismissNotification();
      } else {
        notification.style.removeProperty('transform');
        notification.style.removeProperty('opacity');
      }
    }

    notification.addEventListener('pointerdown', function (event) {
      if (!notification.classList.contains('v20-code-notification-visible')) return;
      notificationDragging = true;
      notificationStartY = event.clientY;
      notificationDeltaY = 0;
      notification.style.transition = 'none';
      if (notification.setPointerCapture) notification.setPointerCapture(event.pointerId);
    });

    notification.addEventListener('pointermove', function (event) {
      if (!notificationDragging) return;
      notificationDeltaY = Math.min(0, event.clientY - notificationStartY);
      var distance = Math.abs(notificationDeltaY);
      var height = Math.max(notification.offsetHeight, 1);
      notification.style.transform = 'translateY(' + notificationDeltaY + 'px)';
      notification.style.opacity = String(Math.max(.18, 1 - (distance / height)));
    });

    notification.addEventListener('pointerup', finishNotificationDrag);
    notification.addEventListener('pointercancel', finishNotificationDrag);

    root.querySelector('.v20-code-body').addEventListener('submit', function (event) {
      event.preventDefault();
      if (validateButton.disabled) return;
      window.dispatchEvent(new CustomEvent('v20:codigo-validado', {
        detail: { celular: phone, codigo: input.value }
      }));
      showIdentityStep(root, phone, input.value, true);
    });

    updateCountdown();
    activeIntervals.push(setInterval(function () {
      if (seconds > 0) seconds -= 1;
      updateCountdown();
    }, 1000));

    activeTimeouts.push(setTimeout(function () {
      input.value = code;
      updateInputState();
      notification.querySelector('.v20-code-notification-time').textContent = currentTime();
      notification.querySelector('.v20-code-notification-value').textContent = code;
      notification.style.removeProperty('transition');
      notification.style.removeProperty('transform');
      notification.style.removeProperty('opacity');
      notification.classList.add('v20-code-notification-visible');
      input.classList.add('v20-code-autofilled');
      activeTimeouts.push(setTimeout(function () {
        input.classList.remove('v20-code-autofilled');
      }, 700));
    }, 3000));
  }

  function showIdentityStep(root, phone, code, pushHistory) {
    clearStepTimers();
    root.innerHTML = identityStepMarkup();

    if (pushHistory) {
      history.pushState(recoveryState({
        step: 'identity',
        phone: phone,
        code: code,
        recoveryIndex: 3
      }), '', recoveryUrl || currentUrl());
    }

    root.querySelector('.v20-identity-back').addEventListener('click', function () {
      history.back();
    });

    root.querySelector('.v20-identity-start').addEventListener('click', function () {
      window.dispatchEvent(new CustomEvent('v20:empezar-validacion-identidad', {
        detail: { celular: phone, codigo: code }
      }));
      showFacialStep(root, phone, code, true);
    });
  }

  function showFacialStep(root, phone, code, pushHistory) {
    clearStepTimers();
    root.innerHTML = facialStepMarkup();

    if (pushHistory) {
      history.pushState(recoveryState({
        step: 'facial',
        phone: phone,
        code: code,
        recoveryIndex: 4
      }), '', recoveryUrl || currentUrl());
    }

    var layout = root.querySelector('.v20-face-layout');
    var video = root.querySelector('.v20-face-video');
    var status = root.querySelector('.v20-face-status');
    var retry = root.querySelector('.v20-face-retry');
    var validationStarted = false;

    root.querySelector('.v20-face-back').addEventListener('click', function () {
      history.back();
    });

    function setStatus(text, className) {
      status.textContent = text;
      status.className = 'v20-face-status' + (className ? ' ' + className : '');
    }

    function finishValidation() {
      layout.classList.add('v20-face-complete');
      setStatus('Validación facial completada', 'success');
      window.dispatchEvent(new CustomEvent('v20:validacion-facial-completada', {
        detail: { celular: phone, codigo: code }
      }));
      activeTimeouts.push(setTimeout(function () {
        if (activeCameraStream) {
          activeCameraStream.getTracks().forEach(function (track) { track.stop(); });
          activeCameraStream = null;
        }
      }, 900));
      activeTimeouts.push(setTimeout(function () {
        showPasswordStep(root, phone, code, true);
      }, 1250));
    }

    function startValidation() {
      if (validationStarted) return;
      validationStarted = true;
      retry.hidden = true;
      layout.classList.add('v20-face-running');
      setStatus('Ubica tu rostro en el centro del círculo', 'warning');

      activeTimeouts.push(setTimeout(function () {
        setStatus('Acércate un poco', 'warning');
        layout.classList.add('v20-face-closer');
      }, 2000));

      activeTimeouts.push(setTimeout(function () {
        setStatus('Mueve ligeramente la cara', 'warning');
        layout.classList.remove('v20-face-closer');
        layout.classList.add('v20-face-move');
      }, 4000));

      activeTimeouts.push(setTimeout(function () {
        setStatus('No te muevas', 'warning');
        layout.classList.remove('v20-face-move');
        layout.classList.add('v20-face-hold');
      }, 6000));

      activeTimeouts.push(setTimeout(function () {
        setStatus('Validando rostro…', 'validating');
      }, 7000));

      activeTimeouts.push(setTimeout(finishValidation, 8000));
    }

    function openCamera() {
      retry.hidden = true;
      setStatus('Preparando cámara…', 'validating');

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setStatus('La cámara no está disponible en este dispositivo', 'error');
        retry.hidden = false;
        return;
      }

      navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: 'user',
          width: { ideal: 720 },
          height: { ideal: 720 }
        }
      }).then(function (stream) {
        if (!video.isConnected) {
          stream.getTracks().forEach(function (track) { track.stop(); });
          return;
        }
        activeCameraStream = stream;
        video.srcObject = stream;
        var playResult = video.play();
        if (playResult && typeof playResult.then === 'function') {
          playResult.then(startValidation).catch(function () {
            setStatus('Toca “Intentar de nuevo” para abrir la cámara', 'error');
            retry.hidden = false;
          });
        } else {
          startValidation();
        }
      }).catch(function () {
        setStatus('Permite el acceso a la cámara para continuar', 'error');
        retry.hidden = false;
      });
    }

    retry.addEventListener('click', function () {
      if (activeCameraStream) {
        activeCameraStream.getTracks().forEach(function (track) { track.stop(); });
        activeCameraStream = null;
      }
      validationStarted = false;
      openCamera();
    });

    openCamera();
  }

  function showPasswordStep(root, phone, code, pushHistory) {
    clearStepTimers();
    root.innerHTML = passwordStepMarkup();

    if (pushHistory) {
      history.pushState(recoveryState({
        step: 'password',
        phone: phone,
        code: code,
        recoveryIndex: 5
      }), '', recoveryUrl || currentUrl());
    }

    var layout = root.querySelector('.v20-password-layout');
    var title = root.querySelector('.v20-password-layout h1');
    var subtitle = root.querySelector('.v20-password-subtitle');
    var points = Array.prototype.slice.call(root.querySelectorAll('.v20-password-points span'));
    var keypad = root.querySelector('.v20-password-keypad');
    var error = root.querySelector('.v20-password-error');
    var firstPassword = '';
    var currentPassword = '';
    var stage = 'new';
    var locked = false;

    function shuffle(values) {
      for (var index = values.length - 1; index > 0; index -= 1) {
        var randomIndex = Math.floor(Math.random() * (index + 1));
        var temporary = values[index];
        values[index] = values[randomIndex];
        values[randomIndex] = temporary;
      }
      return values;
    }

    function renderPoints() {
      points.forEach(function (point, index) {
        point.classList.toggle('filled', index < currentPassword.length);
      });
      root.querySelector('.v20-password-points').setAttribute(
        'aria-label',
        currentPassword.length + ' de 6 dígitos ingresados'
      );
    }

    function setStage(nextStage) {
      stage = nextStage;
      currentPassword = '';
      error.textContent = '';
      title.textContent = nextStage === 'new' ? 'Cambia tu contraseña' : 'Confirma tu contraseña';
      subtitle.textContent = nextStage === 'new' ? 'Nueva clave de 6 dígitos' : 'Vuelve a ingresar tu clave de 6 dígitos';
      renderPoints();
    }

    function showMismatch() {
      locked = true;
      error.textContent = 'Las claves no coinciden. Inténtalo nuevamente.';
      layout.classList.remove('v20-password-shake');
      void layout.offsetWidth;
      layout.classList.add('v20-password-shake');
      activeTimeouts.push(setTimeout(function () {
        locked = false;
        currentPassword = '';
        renderPoints();
      }, 700));
    }

    function finishPassword() {
      locked = true;
      localStorage.setItem('v20-recovery-login-key', firstPassword);
      sessionStorage.setItem('v20-recovery-login-attempts', '3');
      title.textContent = 'Clave cambiada';
      subtitle.textContent = 'Ya puedes ingresar con tu nueva clave';
      error.textContent = '';
      layout.classList.add('v20-password-saved');
      window.dispatchEvent(new CustomEvent('v20:clave-recuperada-guardada', {
        detail: { celular: phone }
      }));
      activeTimeouts.push(setTimeout(leaveRecoveryForLogin, 900));
    }

    function completeEntry() {
      if (stage === 'new') {
        firstPassword = currentPassword;
        locked = true;
        activeTimeouts.push(setTimeout(function () {
          locked = false;
          setStage('confirm');
        }, 320));
        return;
      }
      if (currentPassword !== firstPassword) {
        showMismatch();
        return;
      }
      finishPassword();
    }

    function addDigit(digit) {
      if (locked || currentPassword.length >= 6) return;
      error.textContent = '';
      currentPassword += digit;
      renderPoints();
      if (currentPassword.length === 6) completeEntry();
    }

    function removeDigit() {
      if (locked || !currentPassword.length) return;
      currentPassword = currentPassword.slice(0, -1);
      error.textContent = '';
      renderPoints();
    }

    var digits = shuffle(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']);
    digits.slice(0, 9).forEach(function (digit) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'v20-password-key';
      button.textContent = digit;
      button.setAttribute('aria-label', digit);
      button.addEventListener('click', function () { addDigit(digit); });
      keypad.appendChild(button);
    });
    var empty = document.createElement('span');
    empty.className = 'v20-password-key-empty';
    keypad.appendChild(empty);
    var lastDigit = digits[9];
    var centerButton = document.createElement('button');
    centerButton.type = 'button';
    centerButton.className = 'v20-password-key';
    centerButton.textContent = lastDigit;
    centerButton.setAttribute('aria-label', lastDigit);
    centerButton.addEventListener('click', function () { addDigit(lastDigit); });
    keypad.appendChild(centerButton);
    var deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'v20-password-delete';
    deleteButton.setAttribute('aria-label', 'Borrar último dígito');
    deleteButton.innerHTML = '<svg viewBox="0 0 28 22" aria-hidden="true"><path d="M10 2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H10L2 11 10 2Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m15 7 6 8m0-8-6 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    deleteButton.addEventListener('click', removeDigit);
    keypad.appendChild(deleteButton);

    root.querySelector('.v20-password-back').addEventListener('click', function () {
      if (stage === 'confirm' && !locked) {
        firstPassword = '';
        setStage('new');
        return;
      }
      history.back();
    });

    renderPoints();
  }

  function renderScreen(pushHistory) {
    if (document.getElementById(ROOT_ID)) return;
    if (!recoveryUrl) recoveryUrl = currentUrl();
    if (pushHistory) {
      history.pushState(recoveryState({ step: 'phone', recoveryIndex: 1 }), '', recoveryUrl);
    }

    previousOverflow = document.body.style.overflow;
    document.documentElement.classList.add('v20-recovery-open');
    document.body.classList.add('v20-recovery-open');
    document.body.style.overflow = 'hidden';

    var root = document.createElement('section');
    root.id = ROOT_ID;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Recuperar clave');
    document.body.appendChild(root);
    var state = history.state || {};
    var savedPhone = state.phone || sessionStorage.getItem('v20-recovery-phone') || '';
    if (state.v20RecoveryPhone && state.step === 'password') {
      showPasswordStep(root, savedPhone, state.code || sessionStorage.getItem('v20-recovery-code') || '', false);
    } else if (state.v20RecoveryPhone && state.step === 'facial') {
      showFacialStep(root, savedPhone, state.code || sessionStorage.getItem('v20-recovery-code') || '', false);
    } else if (state.v20RecoveryPhone && state.step === 'identity') {
      showIdentityStep(root, savedPhone, state.code || sessionStorage.getItem('v20-recovery-code') || '', false);
    } else if (state.v20RecoveryPhone && state.step === 'code') {
      showCodeStep(root, savedPhone, state.code || sessionStorage.getItem('v20-recovery-code') || '', false);
    } else {
      showPhoneStep(root, savedPhone);
    }
  }

  window.addEventListener('v20:abrir-recuperacion-celular', function () { renderScreen(true); });
  window.addEventListener('popstate', function (event) {
    var state = event.state || {};
    if (!state.v20RecoveryPhone) {
      closeScreen(true);
      return;
    }

    var root = document.getElementById(ROOT_ID);
    if (!root) {
      renderScreen(false);
      return;
    }

    var savedPhone = state.phone || sessionStorage.getItem('v20-recovery-phone') || '';
    if (state.v20RecoveryPhone && state.step === 'password') {
      showPasswordStep(root, savedPhone, state.code || sessionStorage.getItem('v20-recovery-code') || '', false);
    } else if (state.v20RecoveryPhone && state.step === 'facial') {
      showFacialStep(root, savedPhone, state.code || sessionStorage.getItem('v20-recovery-code') || '', false);
    } else if (state.v20RecoveryPhone && state.step === 'identity') {
      showIdentityStep(root, savedPhone, state.code || sessionStorage.getItem('v20-recovery-code') || '', false);
    } else if (state.v20RecoveryPhone && state.step === 'code') {
      showCodeStep(root, savedPhone, state.code || sessionStorage.getItem('v20-recovery-code') || '', false);
    } else {
      showPhoneStep(root, savedPhone);
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      if (history.state && history.state.v20RecoveryPhone) renderScreen(false);
    }, { once: true });
  } else if (history.state && history.state.v20RecoveryPhone) {
    renderScreen(false);
  }

})();

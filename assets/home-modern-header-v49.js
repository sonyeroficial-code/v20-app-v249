(function () {
  'use strict';

  if (window.__v49ModernHomeInstalled) return;
  window.__v49ModernHomeInstalled = true;

  var lastFather = null;
  var scrollThumb = null;
  var hideTimer = 0;
  var scheduled = false;

  function findLegacyActions(home) {
    var old = home.querySelector('.homebienvenida');
    if (!old) return {};
    var images = old.querySelectorAll('img');
    return {
      profile: old.querySelector('div'),
      help: images[0] || null,
      alert: images[1] || null
    };
  }

  function trigger(element) {
    if (!element) return;
    try { element.click(); } catch (error) {}
  }

  function searchMarkup() {
    return '' +
      '<button class="v49-home-profile" type="button" aria-label="Abrir mi perfil"></button>' +
      '<div class="v49-home-search-box" role="search" aria-label="Buscar en Yape">' +
        '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
          '<circle cx="11" cy="11" r="7.5" stroke="currentColor" stroke-width="2.4"></circle>' +
          '<path d="m16.5 16.5 4 4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"></path>' +
        '</svg>' +
        '<span>Buscar en Yape</span>' +
      '</div>' +
      '<button class="v49-home-help" type="button" aria-label="Ayuda"></button>' +
      '<button class="v49-home-alert" type="button" aria-label="Notificaciones"></button>';
  }

  function installSearch(home) {
    var head = home.querySelector('.homehead');
    if (!head) return;

    /* iPhone ya trae el buscador original: solo se estiliza. */
    if (head.querySelector('.busca-yape-bar')) return;
    var existing = head.querySelector('.v49-home-search');
    if (existing) return;

    var actions = findLegacyActions(home);
    var bar = document.createElement('div');
    bar.className = 'v49-home-search';
    bar.innerHTML = searchMarkup();
    head.insertBefore(bar, head.firstChild);

    bar.querySelector('.v49-home-profile').addEventListener('click', function () {
      trigger(actions.profile);
    });
    bar.querySelector('.v49-home-help').addEventListener('click', function () {
      trigger(actions.help);
    });
    bar.querySelector('.v49-home-alert').addEventListener('click', function () {
      trigger(actions.alert);
    });
  }

  /* El soporte nuevo y el antiguo abren el mismo Telegram oficial. */
  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) return;
    var support = target.closest(
      'app-home .v49-home-help, app-home .busca-yape-soporte, app-home img[alt="Contactar soporte"]'
    );
    if (!support) return;
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
    window.location.href = 'https://t.me/bebote19';
  }, true);

  function ensureThumb() {
    if (scrollThumb && scrollThumb.isConnected) return scrollThumb;
    scrollThumb = document.createElement('div');
    scrollThumb.className = 'v49-home-scroll-thumb';
    scrollThumb.setAttribute('aria-hidden', 'true');
    document.body.appendChild(scrollThumb);
    return scrollThumb;
  }

  function updateThumb() {
    scheduled = false;
    var father = lastFather;
    var thumb = ensureThumb();
    var home = father && father.closest ? father.closest('app-home') : null;
    var overlayOpen = home && home.querySelector('.menu-desplegable, .alert');
    if (!father || !father.isConnected || overlayOpen || father.scrollHeight <= father.clientHeight + 2) {
      thumb.classList.remove('v49-visible');
      return;
    }

    var viewport = window.innerHeight || document.documentElement.clientHeight;
    var trackTop = Math.max(5, Number.parseFloat(getComputedStyle(document.documentElement)
      .getPropertyValue('--sat')) || 5);
    var trackBottom = Math.max(8, viewport * .025);
    var trackHeight = Math.max(1, viewport - trackTop - trackBottom);
    var ratio = Math.min(1, father.clientHeight / father.scrollHeight);
    var thumbHeight = Math.max(viewport * .075, trackHeight * ratio);
    var maxTravel = Math.max(0, trackHeight - thumbHeight);
    var scrollRange = Math.max(1, father.scrollHeight - father.clientHeight);
    var y = trackTop + maxTravel * Math.min(1, Math.max(0, father.scrollTop / scrollRange));

    thumb.style.height = thumbHeight + 'px';
    thumb.style.transform = 'translate3d(0,' + y + 'px,0)';
    thumb.classList.add('v49-visible');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      if (scrollThumb) scrollThumb.classList.remove('v49-visible');
    }, 720);
  }

  function onScroll() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateThumb);
  }

  function bindScroll(home) {
    var father = home.querySelector('.father');
    if (!father || father === lastFather) return;
    if (lastFather) lastFather.removeEventListener('scroll', onScroll);
    lastFather = father;
    father.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function prepareHome() {
    var home = document.querySelector('app-home');
    if (!home || !home.isConnected) {
      if (scrollThumb) scrollThumb.classList.remove('v49-visible');
      return;
    }
    installSearch(home);
    bindScroll(home);
    if (home.querySelector('.menu-desplegable, .alert')) {
      if (scrollThumb) scrollThumb.classList.remove('v49-visible');
    }
  }

  function connectionDismissControl(alert) {
    if (!alert) return null;
    var candidates = alert.querySelectorAll('div');
    for (var index = 0; index < candidates.length; index += 1) {
      var candidate = candidates[index];
      if (candidate.style && candidate.style.position === 'fixed' &&
          candidate.style.width === '15vw' && candidate.style.height === '15vw') {
        return candidate;
      }
    }
    return null;
  }

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) return;
    var alert = target.closest('app-home .alert');
    if (!alert || alert.classList.contains('flex-column')) return;
    var outerAlert = alert.closest('app-home > .alert') || alert;
    var control = connectionDismissControl(outerAlert);
    if (!control || target === control || control.contains(target)) return;
    outerAlert.classList.add('v50-dismissing');
    event.preventDefault();
    event.stopPropagation();
    control.click();
  }, true);

  try {
    new MutationObserver(prepareHome).observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  } catch (error) {}

  window.addEventListener('resize', onScroll, { passive: true });
  window.addEventListener('orientationchange', onScroll, { passive: true });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', prepareHome, { once: true });
  } else {
    prepareHome();
  }

  [250, 700, 1400].forEach(function (delay) {
    setTimeout(prepareHome, delay);
  });
})();

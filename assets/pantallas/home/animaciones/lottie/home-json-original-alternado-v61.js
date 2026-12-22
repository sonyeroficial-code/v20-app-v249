(function () {
  'use strict';

  if (window.__v61OriginalHomeAnimationsInstalled) return;
  window.__v61OriginalHomeAnimationsInstalled = true;

  var order = ['Créditos', 'Tienda'];
  var animations = {
    'Créditos': {
      json: '/assets/pantallas/home/animaciones/lottie/Animacion_Creditos.json',
      fallback: '/assets/credito-il-icon.svg',
      padding: '2.3vw'
    },
    'Tienda': {
      json: '/assets/pantallas/home/animaciones/lottie/Animacion_Tienda_Cyber.json',
      fallback: '/assets/tienda-il-icon.svg',
      padding: '1.8vw'
    }
  };

  var selected = 'Créditos';
  var records = [];
  var dataCache = Object.create(null);
  var generation = 0;
  var scheduled = false;
  var hiddenAt = 0;
  var resumeTimer = 0;
  var resizeTimer = 0;

  function normalize(value) {
    return (value || '').replace(/\s+/g, ' ').trim();
  }

  function advanceSelection() {
    var previous = -1;
    try {
      var saved = localStorage.getItem('v61OriginalJsonTurn');
      previous = saved === null ? -1 : parseInt(saved, 10);
      if (!Number.isFinite(previous)) previous = -1;
    } catch (error) {}
    var next = (previous + 1) % order.length;
    selected = order[next];
    try { localStorage.setItem('v61OriginalJsonTurn', String(next)); } catch (error) {}
  }

  function createStaticImage(src) {
    var image = document.createElement('img');
    image.src = src;
    image.alt = '';
    image.loading = 'eager';
    image.decoding = 'async';
    image.className = 'ic-ready';
    return image;
  }

  function showFallback(mount, src) {
    mount.innerHTML = '';
    var image = createStaticImage(src);
    image.style.cssText =
      'display:block!important;width:100%!important;height:100%!important;' +
      'padding:0!important;object-fit:contain!important;opacity:1!important;';
    mount.appendChild(image);
  }

  function getAnimationData(url) {
    if (!dataCache[url]) {
      dataCache[url] = fetch(url, { cache: 'force-cache' }).then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      });
    }
    return dataCache[url];
  }

  function restoreStatic(tile, config) {
    if (!tile) return;
    var mount = tile.querySelector(':scope > .v61-home-animation');
    var image = tile.querySelector(':scope > img');
    if (mount) {
      image = createStaticImage(config.fallback);
      mount.replaceWith(image);
    } else if (image && image.getAttribute('src') !== config.fallback) {
      image.removeAttribute('srcset');
      image.src = config.fallback;
      image.classList.add('ic-ready');
    }
    delete tile.dataset.v61Animation;
  }

  function destroyActiveAnimations() {
    generation += 1;
    records.forEach(function (record) {
      if (record.animation) {
        try { record.animation.destroy(); } catch (error) {}
      }
      restoreStatic(record.tile, record.config);
    });
    records = [];
  }

  function stabilizeRenderer(record, expectedGeneration) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (expectedGeneration !== generation || !record.mount.isConnected || !record.animation) return;
        var svg = record.mount.querySelector('svg');
        if (svg) {
          svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
          svg.style.setProperty('display', 'block', 'important');
          svg.style.setProperty('width', '100%', 'important');
          svg.style.setProperty('height', '100%', 'important');
          svg.style.setProperty('max-width', '100%', 'important');
          svg.style.setProperty('max-height', '100%', 'important');
          svg.style.setProperty('transform', 'none', 'important');
          svg.style.setProperty('transform-origin', 'center', 'important');
        }
        try {
          if (typeof record.animation.resize === 'function') record.animation.resize();
        } catch (error) {}
      });
    });
  }

  function mountAnimation(tile, name, config) {
    if (!tile || tile.dataset.v61Animation === name) return;
    var oldImage = tile.querySelector(':scope > img');
    if (!oldImage) return;

    tile.dataset.v61Animation = name;
    var mount = document.createElement('div');
    mount.className = 'v61-home-animation';
    mount.setAttribute('aria-hidden', 'true');
    mount.style.cssText =
      'width:13vw!important;height:13vw!important;min-width:13vw!important;' +
      'min-height:13vw!important;max-width:13vw!important;max-height:13vw!important;' +
      'padding:' + config.padding + '!important;margin:0!important;border-radius:5vw!important;' +
      'background:#fff!important;overflow:hidden!important;display:flex!important;' +
      'align-items:center!important;justify-content:center!important;' +
      'box-sizing:border-box!important;pointer-events:none!important;flex:0 0 13vw!important;';
    oldImage.replaceWith(mount);
    showFallback(mount, config.fallback);

    var record = { tile: tile, mount: mount, config: config, animation: null };
    var currentGeneration = generation;
    records.push(record);

    if (!window.lottie || typeof window.lottie.loadAnimation !== 'function') return;

    getAnimationData(config.json)
      .then(function (animationData) {
        if (currentGeneration !== generation || !mount.isConnected || selected !== name) return;
        mount.innerHTML = '';
        record.animation = window.lottie.loadAnimation({
          container: mount,
          renderer: 'svg',
          loop: true,
          autoplay: true,
          animationData: animationData,
          rendererSettings: {
            preserveAspectRatio: 'xMidYMid meet',
            progressiveLoad: true,
            hideOnTransparent: true
          }
        });
        if (typeof record.animation.setSubframe === 'function') record.animation.setSubframe(true);
        if (typeof record.animation.setSpeed === 'function') record.animation.setSpeed(1.22);
        if (typeof record.animation.addEventListener === 'function') {
          record.animation.addEventListener('DOMLoaded', function () {
            stabilizeRenderer(record, currentGeneration);
          });
        }
        stabilizeRenderer(record, currentGeneration);
      })
      .catch(function () {
        if (mount.isConnected) showFallback(mount, config.fallback);
      });
  }

  function scanHome() {
    scheduled = false;
    var home = document.querySelector('app-home');
    if (!home) return;

    home.querySelectorAll('.hounic, .hounic2').forEach(function (tile) {
      var title = tile.querySelector(':scope > h3');
      var name = normalize(title && title.textContent);
      var config = animations[name];
      if (!config) return;

      if (!tile.closest('.menu-vermas') && name === selected) mountAnimation(tile, name, config);
      else restoreStatic(tile, config);
    });
  }

  function scheduleScan() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(scanHome);
  }

  function pauseAnimations() {
    records.forEach(function (record) {
      if (record.animation) {
        try { record.animation.pause(); } catch (error) {}
      }
    });
  }

  function rebuildAfterResume() {
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(function () {
      if (document.visibilityState === 'hidden') return;
      destroyActiveAnimations();
      requestAnimationFrame(function () {
        requestAnimationFrame(scheduleScan);
      });
    }, 180);
  }

  function resizeActiveAnimations() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      records.forEach(function (record) {
        stabilizeRenderer(record, generation);
      });
    }, 120);
  }

  advanceSelection();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scheduleScan, { once: true });
  else scheduleScan();

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      hiddenAt = Date.now();
      clearTimeout(resumeTimer);
      pauseAnimations();
    } else if (hiddenAt) {
      hiddenAt = 0;
      rebuildAfterResume();
    }
  });

  window.addEventListener('pagehide', function () {
    pauseAnimations();
  });

  window.addEventListener('pageshow', function (event) {
    if (event.persisted) rebuildAfterResume();
  });
  window.addEventListener('focus', function () {
    if (document.visibilityState !== 'hidden') rebuildAfterResume();
  });
  window.addEventListener('resize', resizeActiveAnimations);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resizeActiveAnimations);

  new MutationObserver(scheduleScan).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['src']
  });
})();

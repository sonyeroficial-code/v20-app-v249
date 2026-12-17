(function () {
  'use strict';

  if (window.__v55HomeSwipeDeleteInstalled) return;
  window.__v55HomeSwipeDeleteInstalled = true;

  var openRow = null;
  var preparing = false;
  var revealRatio = .24;
  var autoDeleteRatio = .43;
  var maxDragRatio = .62;

  function closeRow(row) {
    if (!row) return;
    row.classList.remove('v55-open', 'v55-dragging', 'v55-delete-ready');
    var content = row.querySelector(':scope > .v55-swipe-content');
    if (content) content.style.transform = '';
    if (openRow === row) openRow = null;
  }

  function closeOther(row) {
    if (openRow && openRow !== row) closeRow(openRow);
  }

  function findGamingControl(home) {
    var titles = home.querySelectorAll('.homeopciones h3');
    for (var index = 0; index < titles.length; index += 1) {
      if (String(titles[index].textContent || '').trim().toLowerCase() === 'gaming') {
        return titles[index].closest('.hounic2, .hounic');
      }
    }
    return null;
  }

  function angularDelete(row) {
    var home = row.closest('app-home');
    var gaming = home && findGamingControl(home);
    if (!home || !gaming || !row.isConnected) return false;

    /* Reutiliza eliminarDato() del Home para mantener la lista y localStorage sincronizados. */
    gaming.click();
    row.click();
    gaming.click();
    return true;
  }

  function removeRow(row, content) {
    if (!row || row.classList.contains('v55-removing')) return;
    row.classList.remove('v55-open', 'v55-dragging', 'v55-delete-ready');
    row.classList.add('v55-removing');
    if (openRow === row) openRow = null;
    if (content) content.style.transform = 'translate3d(-100%,0,0)';
    setTimeout(function () {
      if (!angularDelete(row)) {
        row.classList.remove('v55-removing');
        closeRow(row);
      }
    }, 190);
  }

  function installGesture(row, content, button) {
    var startX = 0;
    var startY = 0;
    var deltaX = 0;
    var dragging = false;
    var horizontal = false;
    var pointerId = null;
    var suppressClick = false;

    row.addEventListener('pointerdown', function (event) {
      if (event.button != null && event.button !== 0) return;
      if (event.target.closest('.v55-delete-action')) return;
      closeOther(row);
      startX = event.clientX;
      startY = event.clientY;
      deltaX = row.classList.contains('v55-open') ? -window.innerWidth * revealRatio : 0;
      dragging = true;
      horizontal = false;
      pointerId = event.pointerId;
      try { row.setPointerCapture(pointerId); } catch (error) {}
    });

    row.addEventListener('pointermove', function (event) {
      if (!dragging || (pointerId != null && event.pointerId !== pointerId)) return;
      var moveX = event.clientX - startX;
      var moveY = event.clientY - startY;
      if (!horizontal && Math.max(Math.abs(moveX), Math.abs(moveY)) > 7) {
        if (Math.abs(moveY) >= Math.abs(moveX)) {
          dragging = false;
          return;
        }
        horizontal = true;
        suppressClick = true;
        row.classList.add('v55-dragging');
      }
      if (!horizontal) return;
      if (event.cancelable) event.preventDefault();
      var base = row.classList.contains('v55-open') ? -window.innerWidth * revealRatio : 0;
      deltaX = Math.max(-window.innerWidth * maxDragRatio, Math.min(0, base + moveX));
      content.style.transform = 'translate3d(' + deltaX + 'px,0,0)';
      row.classList.toggle('v55-delete-ready', deltaX <= -window.innerWidth * autoDeleteRatio);
    });

    function finish(event) {
      if (!dragging && !horizontal) return;
      if (pointerId != null && event && event.pointerId != null && event.pointerId !== pointerId) return;
      dragging = false;
      row.classList.remove('v55-dragging');
      var shouldDelete = horizontal && event && event.type !== 'pointercancel' &&
        deltaX <= -window.innerWidth * autoDeleteRatio;
      var shouldOpen = horizontal && deltaX < -window.innerWidth * .1;
      if (shouldDelete) {
        horizontal = false;
        pointerId = null;
        removeRow(row, content);
        if (suppressClick) {
          setTimeout(function () { suppressClick = false; }, 350);
        }
        return;
      }
      row.classList.remove('v55-delete-ready');
      content.style.transform = '';
      row.classList.toggle('v55-open', shouldOpen);
      openRow = shouldOpen ? row : null;
      horizontal = false;
      pointerId = null;
      if (suppressClick) {
        setTimeout(function () { suppressClick = false; }, 350);
      }
    }

    row.addEventListener('pointerup', finish);
    row.addEventListener('pointercancel', finish);

    content.addEventListener('click', function (event) {
      if (suppressClick) {
        suppressClick = false;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (!row.classList.contains('v55-open')) return;
      event.preventDefault();
      event.stopPropagation();
      closeRow(row);
    }, true);

    button.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      removeRow(row, content);
    });
  }

  function prepareRow(row) {
    if (!row || row.dataset.v55SwipeReady === '1') return;
    row.dataset.v55SwipeReady = '1';
    row.classList.add('v55-swipe-row');

    var content = document.createElement('div');
    content.className = 'v55-swipe-content';
    while (row.firstChild) content.appendChild(row.firstChild);

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'v55-delete-action';
    button.setAttribute('aria-label', 'Eliminar movimiento');
    button.innerHTML = '<img src="/assets/icono-basura-blanco.svg" alt="" aria-hidden="true">';

    row.appendChild(button);
    row.appendChild(content);
    installGesture(row, content, button);
  }

  function prepareRows() {
    if (preparing) return;
    preparing = true;
    try {
      document.querySelectorAll('app-home .hmclitem').forEach(prepareRow);
    } finally {
      preparing = false;
    }
  }

  document.addEventListener('pointerdown', function (event) {
    if (!openRow || !openRow.isConnected) {
      openRow = null;
      return;
    }
    if (!openRow.contains(event.target)) closeRow(openRow);
  }, true);

  try {
    new MutationObserver(prepareRows).observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  } catch (error) {}

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', prepareRows, { once: true });
  } else {
    prepareRows();
  }

  [350, 900, 1800].forEach(function (delay) {
    setTimeout(prepareRows, delay);
  });
})();

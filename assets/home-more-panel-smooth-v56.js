(function () {
  'use strict';

  if (window.__v56MorePanelSmoothInstalled) return;
  window.__v56MorePanelSmoothInstalled = true;

  var panel = null;
  var startY = 0;
  var currentY = 0;
  var tracking = false;
  var releasing = false;

  function clientY(event) {
    if (event.touches && event.touches.length) return event.touches[0].clientY;
    if (event.changedTouches && event.changedTouches.length) return event.changedTouches[0].clientY;
    return event.clientY || 0;
  }

  function begin(event) {
    var target = event.target instanceof Element ? event.target.closest('app-home .menu-vermas') : null;
    if (!target || target.classList.contains('v56-more-closing')) return;
    panel = target;
    startY = currentY = clientY(event);
    tracking = panel.scrollTop <= 0;
  }

  function move(event) {
    if (!tracking || !panel || !panel.isConnected) return;
    if (panel.scrollTop > 0) {
      tracking = false;
      return;
    }
    currentY = clientY(event);
  }

  function finish(event) {
    if (releasing) {
      releasing = false;
      return;
    }
    if (!tracking || !panel || !panel.isConnected) {
      tracking = false;
      panel = null;
      return;
    }

    var shouldClose = currentY - startY > 85;
    tracking = false;
    if (!shouldClose) {
      panel = null;
      return;
    }

    event.stopImmediatePropagation();
    var closingPanel = panel;
    var releaseType = event.type;
    panel = null;
    closingPanel.classList.add('v56-more-closing');

    setTimeout(function () {
      releasing = true;
      document.dispatchEvent(new Event(releaseType, { bubbles: true }));
    }, 190);
  }

  function cancel() {
    tracking = false;
    panel = null;
  }

  document.addEventListener('touchstart', begin, true);
  document.addEventListener('touchmove', move, { capture: true, passive: true });
  document.addEventListener('touchend', finish, true);
  document.addEventListener('touchcancel', cancel, true);
  document.addEventListener('mousedown', begin, true);
  document.addEventListener('mousemove', move, true);
  document.addEventListener('mouseup', finish, true);
})();

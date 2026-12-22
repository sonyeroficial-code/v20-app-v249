(function () {
  'use strict';

  function bankLogo(index) {
    var logo = document.createElement('span');
    logo.className = 'bank-logo-v236 ' + (index === 0 ? 'bank-logo-yape' : index === 1 ? 'bank-logo-plin' : 'bank-logo-bcp');
    logo.textContent = index === 0 ? 'Yape' : index === 1 ? 'plin' : 'BCP';
    return logo;
  }

  function decorateBanks(page) {
    var grid = page.querySelector('.bank-grid');
    if (!grid) return;
    var chips = Array.prototype.slice.call(grid.querySelectorAll('.bank-chip'));
    chips.forEach(function (chip, index) {
      if (index < 3) {
        chip.classList.add('bank-primary-v236');
        if (!chip.querySelector('.bank-logo-v236')) chip.insertBefore(bankLogo(index), chip.firstChild);
      } else {
        chip.classList.add('bank-extra-v236');
      }
    });

    var more = grid.querySelector('.bank-more-v236');
    if (!more && chips.length > 3) {
      more = document.createElement('button');
      more.type = 'button';
      more.className = 'bank-more-v236';
      more.textContent = 'Más';
      more.addEventListener('click', function () {
        var expanded = grid.classList.toggle('show-all-v236');
        more.lastChild.textContent = expanded ? 'Cerrar' : 'Más';
      });
      chips[2].insertAdjacentElement('afterend', more);
    }
    if (more) more.classList.toggle('selected', chips.slice(3).some(function (chip) { return chip.classList.contains('active'); }));
  }

  function addCompactSearch(page) {
    var list = page.querySelector('.contact-list');
    var listSection = page.querySelector('.list-section');
    if (!list || !listSection || listSection.querySelector('.search-shell, .search-shell-v236')) return;
    var shell = document.createElement('label');
    shell.className = 'search-shell-v236';
    shell.innerHTML = '<span aria-hidden="true" style="color:#77717c;font-size:22px;line-height:1">⌕</span><input type="search" autocomplete="off" placeholder="Buscar contacto" aria-label="Buscar contacto">';
    listSection.insertBefore(shell, list);
    shell.querySelector('input').addEventListener('input', function (event) {
      var query = String(event.target.value || '').trim().toLocaleLowerCase('es-PE').replace(/\s+/g, ' ');
      list.querySelectorAll('.contact-row').forEach(function (row) {
        row.style.display = !query || row.textContent.toLocaleLowerCase('es-PE').includes(query) ? '' : 'none';
      });
    });
  }

  function decorateRows(page) {
    page.querySelectorAll('.contact-row').forEach(function (row) {
      var nameNode = row.querySelector('.contact-info strong');
      var formatter = window.SONYER_NAME_FORMAT;
      var isBusiness = !!(nameNode && formatter && typeof formatter.isBusiness === 'function' && formatter.isBusiness(nameNode.textContent));
      row.classList.toggle('business-contact-v238', isBusiness);
      if (isBusiness && typeof formatter.format === 'function') {
        var fullBusinessName = formatter.format(nameNode.textContent);
        if (nameNode.textContent !== fullBusinessName) nameNode.textContent = fullBusinessName;
      }
      var pending = row.querySelector('.pending-tag');
      if (pending && pending.textContent !== 'Pendiente de subir') pending.textContent = 'Pendiente de subir';
      var actions = row.querySelector('.row-actions');
      if (!actions || actions.querySelector('.contact-menu-v236')) return;
      var menu = document.createElement('button');
      menu.type = 'button';
      menu.className = 'contact-menu-v236';
      menu.setAttribute('aria-label', 'Editar o eliminar contacto');
      menu.textContent = '⋮';
      menu.addEventListener('click', function () {
        row.classList.toggle('menu-open-v236');
      });
      var firstIcon = actions.querySelector('.row-icon');
      actions.insertBefore(menu, firstIcon || null);
      actions.querySelectorAll('.row-icon').forEach(function (button) {
        button.addEventListener('click', function () { row.classList.remove('menu-open-v236'); });
      });
    });
  }

  var saveStageTimer = 0;
  function showSaveStage(stage) {
    var button = document.querySelector('app-contactos .primary-action');
    if (!button) return;
    clearTimeout(saveStageTimer);
    var label = button.querySelector('.contact-save-status-v237');
    if (!label) {
      label = document.createElement('span');
      label.className = 'contact-save-status-v237';
      button.appendChild(label);
    }
    var messages = {
      'phone-saving': 'Guardando en celular…',
      'local-saved': '✓ Guardado en celular',
      'supabase-saving': 'Subiendo a Supabase…',
      'supabase-saved': '✓ Guardado en celular y Supabase',
      'supabase-pending': '✓ Guardado en celular · Supabase pendiente'
    };
    label.textContent = messages[stage] || 'Guardando…';
    label.classList.toggle('loading', stage === 'phone-saving' || stage === 'supabase-saving');
    button.classList.add('save-stage-v237');
    button.classList.toggle('pending', stage === 'supabase-pending');
    if (stage === 'supabase-saved' || stage === 'supabase-pending') {
      saveStageTimer = setTimeout(function () {
        button.classList.remove('save-stage-v237', 'pending');
        label.remove();
      }, stage === 'supabase-saved' ? 1900 : 3200);
    }
  }

  function prepareSaveControls(page) {
    var numberInput = page.querySelector('input[name="numero"]');
    if (numberInput && !numberInput.dataset.nineDigitsV237) {
      numberInput.dataset.nineDigitsV237 = '1';
      numberInput.maxLength = 9;
      numberInput.setAttribute('maxlength', '9');
      numberInput.setAttribute('pattern', '[0-9]{9}');
      numberInput.setAttribute('inputmode', 'numeric');
      numberInput.addEventListener('beforeinput', function (event) {
        if (event.inputType === 'insertText' && event.data && /\D/.test(event.data)) event.preventDefault();
      });
      numberInput.addEventListener('input', function () {
        var clean = numberInput.value.replace(/\D/g, '').slice(0, 9);
        if (numberInput.value !== clean) numberInput.value = clean;
      });
    }

    var form = page.querySelector('form');
    if (form && !form.dataset.saveStagesV237) {
      form.dataset.saveStagesV237 = '1';
      form.addEventListener('submit', function () {
        var button = form.querySelector('.primary-action');
        if (button && !button.disabled) showSaveStage('phone-saving');
      }, true);
    }

    var feedback = page.querySelector('.feedback');
    if (feedback) {
      var text = String(feedback.textContent || '');
      feedback.classList.toggle('contact-auto-feedback-v237', /quedó guardado|Lo guardamos en tu teléfono/i.test(text));
    }
  }

  function decorate() {
    var page = document.querySelector('app-contactos .contacts-page');
    if (!page) return;
    var count = page.querySelector('.contacts-header > .count-pill');
    var subtitle = page.querySelector('.contacts-header > div > span');
    var total = count ? Number(String(count.textContent).trim()) || 0 : page.querySelectorAll('.contact-row').length;
    var subtitleText = total + (total === 1 ? ' contacto guardado' : ' contactos guardados');
    if (subtitle && subtitle.textContent !== subtitleText) subtitle.textContent = subtitleText;

    var composerTitle = page.querySelector('#composer-title');
    if (composerTitle && !page.querySelector('.text-button') && composerTitle.textContent !== 'Nuevo contacto') composerTitle.textContent = 'Nuevo contacto';
    var listTitle = page.querySelector('#list-title');
    if (listTitle && listTitle.textContent !== 'Guardados') listTitle.textContent = 'Guardados';

    decorateBanks(page);
    addCompactSearch(page);
    decorateRows(page);
    prepareSaveControls(page);
  }

  var scheduled = false;
  function scheduleDecorate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      decorate();
    });
  }

  new MutationObserver(scheduleDecorate).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  window.addEventListener('sonyer:contact-save-stage', function (event) {
    showSaveStage(event && event.detail && event.detail.stage || 'phone-saving');
  });
  window.addEventListener('popstate', scheduleDecorate, { passive: true });
  window.addEventListener('pageshow', scheduleDecorate, { passive: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scheduleDecorate, { once: true });
  else scheduleDecorate();
})();

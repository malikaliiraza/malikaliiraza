/* Luxury double door + go-inside transition.
   Loaded after script.js. Intercepts the door's ENTER click / Enter key
   in the capture phase so the old handler (straight to menu.html)
   never runs, then plays: swing open -> zoom into the doorway ->
   full-screen Welcome -> fade -> menu.html. A safety timer always
   reaches menu.html, so the visitor is never left on a blank page. */
(function () {
  'use strict';

  var MENU_URL = 'index.html#home';
  var opened = false;
  var navigated = false; var pendingTimers = []; function later(fn, ms) { var id = window.setTimeout(fn, ms); pendingTimers.push(id); return id; } function clearPendingTimers() { pendingTimers.forEach(function (id) { window.clearTimeout(id); }); pendingTimers = []; }    /* Back to home: a page restored from the back-forward cache keeps      the in-memory flags and the open / zoom / Welcome state, so reset      the door to its closed resting state on every pageshow. */   function resetDoor() { clearPendingTimers(); opened = false;     navigated = false;     var door = document.querySelector('[data-door]');     if (door) {       door.setAttribute('data-open', 'false');       door.classList.remove('lux-zoom');       door.style.transform = '';       var plate = door.querySelector('[data-door-text]');       if (plate) plate.textContent = 'ENTER';     }     document.body.classList.remove('lux-entering', 'page-leave', 'page-enter');     document.querySelectorAll('.lux-welcome').forEach(function (el) { el.remove(); });   }   window.addEventListener('pageshow', resetDoor);

  function goToMenu() {
    if (navigated) return;
    navigated = true;
    window.location.href = MENU_URL;
  }

  /* No Close button anywhere on the entry flow. */
  function removeCloseButtons() {
    var els = document.querySelectorAll('.door__close, .welcome-close, [data-close]');
    els.forEach(function (el) { el.remove(); });
  }

  /* Rebuild the single leaf as a grand double door: two arched leaves
     meeting in the middle, recessed panels, gold inlay, brass knobs,
     keyhole and hinges. Keeps the ENTER plate (data-door-text). */
  function buildDoubleDoor() {
    var leaf = document.querySelector('.door__leaf');
    if (!leaf || leaf.querySelector('.lux-leaf')) return;
    var plateText = leaf.querySelector('[data-door-text]');
    var label = plateText ? plateText.textContent.trim() : 'ENTER';
    leaf.innerHTML =
      '<div class="lux-leaf lux-leaf--left" aria-hidden="true">' +
        '<span class="lux-inlay"></span>' +
        '<span class="lux-panel lux-panel--top"></span>' +
        '<span class="lux-panel lux-panel--bottom"></span>' +
        '<span class="lux-hinge lux-hinge--top"></span>' +
        '<span class="lux-hinge lux-hinge--bottom"></span>' +
        '<span class="lux-knob"></span>' +
      '</div>' +
      '<div class="lux-leaf lux-leaf--right" aria-hidden="true">' +
        '<span class="lux-inlay"></span>' +
        '<span class="lux-panel lux-panel--top"></span>' +
        '<span class="lux-panel lux-panel--bottom"></span>' +
        '<span class="lux-hinge lux-hinge--top"></span>' +
        '<span class="lux-hinge lux-hinge--bottom"></span>' +
        '<span class="lux-knob"></span>' +
        '<span class="lux-keyhole"></span>' +
      '</div>' +
      '<span class="lux-plate"><span data-door-text>' + label + '</span></span>';
  }

  function showWelcome() {
    var overlay = document.createElement('div');
    overlay.className = 'lux-welcome';
    overlay.setAttribute('role', 'status');
    overlay.setAttribute('aria-label', 'Welcome');
    overlay.innerHTML =
      '<h1>Welcome</h1><div class="lux-welcome-divider"></div>';
    document.body.appendChild(overlay);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { overlay.classList.add('lux-show'); });
    });
    return overlay;
  }

  function startSequence() {
    if (opened) return;
    opened = true;
    var door = document.querySelector('[data-door]');
    if (!door) { goToMenu(); return; }

    /* Safety net: whatever happens below, menu.html is reached. */
    later(goToMenu, 9000);

    try {
      
      
      door.scrollIntoView({ behavior: 'smooth', block: 'center' });
      /* (a) Both leaves swing open. */
      door.setAttribute('data-open', 'true');
      document.body.classList.add('lux-entering');

      /* (b) Step inside: the doorway grows to fill the screen. */
      later(function () {
        door.classList.add('lux-zoom');
      }, 450);

      /* (c) Full-screen Welcome, only the word Welcome. */
      var welcome = null;
      later(function () {
        welcome = showWelcome();
      }, 1000);

      /* (d) Welcome fades away on its own after about 1 second. */
      later(function () {
        if (welcome) welcome.classList.remove('lux-show');
      }, 2000);

      /* (e) Then menu.html appears. */
      later(goToMenu, 2350);
    } catch (err) {
      goToMenu();
    }
  }

  function isDoorEventTarget(target) {
    return !!(target && target.closest && target.closest('[data-door]'));
  }

  /* Capture-phase interception: runs before script.js handlers. */
  window.addEventListener('click', function (event) {
    if (opened) return;
    if (isDoorEventTarget(event.target)) {
      event.stopPropagation();
      event.preventDefault();
      startSequence();
    }
  }, true);

  window.addEventListener('keydown', function (event) {
    if (opened || event.repeat) return;
    if (event.key !== 'Enter') return;
    var active = document.activeElement;
    if (active && active.closest &&
        active.closest('a, button, input, textarea, select') &&
        !active.closest('[data-door]')) {
      return; /* Let focused links/buttons keep their own Enter action. */
    }
    if (isDoorEventTarget(active) || !active || active === document.body) {
      event.stopPropagation();
      event.preventDefault();
      startSequence();
    }
  }, true);

  removeCloseButtons();
  buildDoubleDoor();
  /* Re-run once in case the menu preview re-renders Close buttons. */
  document.addEventListener('DOMContentLoaded', function () {
    removeCloseButtons();
    buildDoubleDoor();
  });
})();

/* Centre the doorway on screen while it zooms (the door sits left of centre). */
(function () {
  var door = document.querySelector('[data-door]');
  if (!door || !window.MutationObserver) return;
  var observer = new MutationObserver(function () {
    if (!door.classList.contains('lux-zoom') || door.style.transform) return;
    var rect = door.getBoundingClientRect();
    var dx = Math.round(window.innerWidth / 2 - (rect.left + rect.width / 2));
    var dy = Math.round(window.innerHeight / 2 - (rect.top + rect.height / 2));
    var scale = Math.max(window.innerWidth / rect.width, window.innerHeight / rect.height) * 1.12;
    door.style.transform = 'translate(' + dx + 'px, ' + dy + 'px) scale(' + scale.toFixed(2) + ')';
  });
  observer.observe(door, { attributes: true, attributeFilter: ['class'] });
})();

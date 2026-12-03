// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', isOpen);
  });
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// Scroll-reveal for sections and cards
const revealTargets = document.querySelectorAll(
  '.section, .spec-card, .skill-card, .timeline__item, .skillnet, .cert-feature, .cta-band, .teaser-head, .cat-card, .proj-mini'
);
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  revealTargets.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(16px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  });
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach(el => observer.observe(el));
}

// Page transitions between pages (fade/slide, ~300ms)
function goTo(url) {
  if (prefersReducedMotion || document.body.classList.contains('page-leave')) {
    window.location.href = url;
    return;
  }
  document.body.classList.add('page-leave');
  window.setTimeout(() => {
    window.location.href = url;
  }, 300);
}

// Fade/slide out before navigating: explicit data-transition links
// plus the shared site nav (every internal page link).
document.querySelectorAll('a[data-transition], .nav__links a, .nav__home').forEach(link => {
  link.addEventListener('click', (event) => {
    const url = link.getAttribute('href');
    // Leave in-page anchors and external/special links (http, mailto, ...) alone.
    if (!url || url.startsWith('#') || /^[a-zA-Z][\w+.-]*:/.test(url)) return;
    event.preventDefault();
    goTo(url);
  });
});

// Make whole project/certificate cards clickable (real links inside still work normally)
document.querySelectorAll('.spec-card[data-detail]').forEach(card => {
  card.style.cursor = 'pointer';
  card.addEventListener('click', (event) => {
    if (event.target.closest('a')) return;
    goTo(card.getAttribute('data-detail'));
  });
});

// Fade/slide in on page load
if (!prefersReducedMotion) {
  document.body.classList.add('page-enter');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.body.classList.remove('page-enter');
    });
  });
}

// Fade-out classes must never survive a back/forward restore: the browser
// can restore a faded-out page from its back-forward cache, which would
// leave it invisible (blank). Always clear them when the page is shown.
window.addEventListener('pageshow', () => {
  document.body.classList.remove('page-leave', 'page-enter', 'lux-entering'); var _door = document.querySelector('[data-door]'); if (_door) { _door.setAttribute('data-open', 'false'); _door.classList.remove('lux-zoom'); _door.style.transform = ''; var _plate = _door.querySelector('[data-door-text]'); if (_plate) _plate.textContent = 'ENTER'; } document.querySelectorAll('.lux-welcome').forEach(function (el) { el.remove(); });
});

// History-aware Back buttons: return to the exact previous screen when it
// is a usable same-origin page, otherwise navigate straight to the
// fallback (never a blank page). A safety timer covers the case where
// history.back() does not actually navigate.
document.querySelectorAll('.back-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const fallback = btn.getAttribute('data-fallback') || 'projects.html';
    let wentBack = false;
    const markHidden = () => { wentBack = true; };
    try {
      const ref = document.referrer;
      const sameOrigin = ref && new URL(ref, window.location.href).origin === window.location.origin;
      if (sameOrigin && window.history.length > 1) {
        window.addEventListener('pagehide', markHidden, { once: true });
        window.history.back();
        window.setTimeout(() => {
          window.removeEventListener('pagehide', markHidden);
          if (!wentBack) window.location.href = fallback;
        }, 800);
        return;
      }
    } catch (err) { /* fall through to the fallback */ }
    window.location.href = fallback;
  });
});

// Interactive home door: the handle (or the door) swings the door open in
// 3D to reveal warm light and the menu; menu options reveal compact
// previews inside the same doorway. Keyboard-accessible, and with
// prefers-reduced-motion the door opens instantly (no swing).
(function () {
  var door = document.querySelector('[data-door]');
  if (!door) return;
  var leaf = door.querySelector('[data-door-leaf]');
  var handle = door.querySelector('[data-door-handle]');
  var interior = door.querySelector('[data-door-interior]');
  var views = Array.prototype.slice.call(door.querySelectorAll('[data-door-view]'));

  function showView(name) {
    views.forEach(function (view) {
      view.hidden = view.getAttribute('data-door-view') !== name;
    });
  }

  function openDoor() {
    if (door.getAttribute('data-open') === 'true') return;
    door.setAttribute('data-open', 'true');
    showView('menu');
    if (interior) {
      interior.removeAttribute('inert');
      interior.removeAttribute('aria-hidden');
    }
    var first = door.querySelector('[data-door-view="menu"] .door__menu-btn');
    if (first) first.focus({ preventScroll: true });
  }

  function closeDoor() {
    door.setAttribute('data-open', 'false');
    showView('menu');
    if (interior) {
      interior.setAttribute('inert', '');
      interior.setAttribute('aria-hidden', 'true');
    }
    if (handle) handle.focus({ preventScroll: true });
  }

  if (handle) handle.addEventListener('click', function (event) {
    event.stopPropagation();
        if (door.getAttribute('data-open') === 'true') closeDoor(); else openDoor();
  });

  if (leaf) leaf.addEventListener('click', function () {
    if (door.getAttribute('data-open') === 'true') closeDoor(); else openDoor();
  });

  door.addEventListener('click', function (event) {
    var previewBtn = event.target.closest('[data-door-preview]');
    if (previewBtn) {
      showView(previewBtn.getAttribute('data-door-preview'));
      return;
    }
    var backBtn = event.target.closest('[data-door-back]');
    if (backBtn) {
      showView('menu');
      return;
    }
    var closeBtn = event.target.closest('[data-door-close]');
    if (closeBtn) closeDoor();
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && door.getAttribute('data-open') === 'true') closeDoor();
  });
})();

// DOOR NOW OPENS THE MENU SCREEN (Nov 2026)
// The door's own toggle above still swings the walnut leaf open in 3D.
// This listener schedules the move to menu.html shortly after the swing
// starts, using the site's normal page transition (goTo). With
// prefers-reduced-motion, goTo goes straight to menu.html. Escape or the
// door's Close button cancels the pending move, and returning to Home
// via the browser Back button (bfcache) restores the door closed.
(function () {
  const door = document.querySelector('[data-door]');
  if (!door) return;
  let menuTimer = null;
  function scheduleMenu() {
    if (menuTimer) return;
    menuTimer = window.setTimeout(function () {
      menuTimer = null;
      goTo('menu.html');
    }, 750);
  }
  function cancelMenu() {
    if (menuTimer) { window.clearTimeout(menuTimer); menuTimer = null; }
  }
  door.addEventListener('click', function (event) {
    const target = event.target;
    if (!target.closest) return;
    if (target.closest('.door__close')) { cancelMenu(); return; }
    if (target.closest('.door__handle') || target.closest('.door__leaf')) scheduleMenu();
  }, true);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') cancelMenu();
  });
  window.addEventListener('pageshow', function (event) {
    if (!event.persisted) return;
    cancelMenu();
    door.setAttribute('data-open', 'false');
    const handle = door.querySelector('.door__handle');
    if (handle) handle.setAttribute('aria-expanded', 'false');
    const interior = door.querySelector('.door__interior');
    if (interior) interior.removeAttribute('inert');
    door.querySelectorAll('.door__view').forEach(function (view) {
      view.hidden = view.getAttribute('data-door-view') !== 'menu';
    });
  });
})();

// MENU SCREEN (menu.html) — six cards, one detail panel below the grid.
// The detail content is the same content the door used to show, unchanged.
(function () {
  const grid = document.querySelector('[data-menu-grid]');
  if (!grid) return;
  const detail = document.getElementById('menuDetail');
  if (!detail) return;
  const cards = Array.prototype.slice.call(grid.querySelectorAll('[data-menu-card]'));
  const views = Array.prototype.slice.call(detail.querySelectorAll('[data-menu-detail]'));
  const backBtn = detail.querySelector('[data-menu-back]');
  let lastCard = null;
  function show(name, scrollToDetail) {
    const view = detail.querySelector('[data-menu-detail="' + name + '"]');
    if (!view) return;
    lastCard = grid.querySelector('[data-menu-card="' + name + '"]');
    cards.forEach(function (card) {
      card.setAttribute('aria-expanded', card === lastCard ? 'true' : 'false');
    });
    views.forEach(function (v) { v.hidden = v !== view; });
    detail.hidden = false;
    try { history.replaceState(null, '', '#' + name); } catch (e) {}
    if (scrollToDetail) {
      detail.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }
  function hide() {
    detail.hidden = true;
    views.forEach(function (v) { v.hidden = true; });
    cards.forEach(function (card) { card.setAttribute('aria-expanded', 'false'); });
    try { history.replaceState(null, '', window.location.pathname); } catch (e) {}
    if (lastCard) lastCard.focus();
  }
  cards.forEach(function (card) {
    card.addEventListener('click', function () {
      show(card.getAttribute('data-menu-card'), true);
    });
  });
  if (backBtn) backBtn.addEventListener('click', hide);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !detail.hidden) hide();
  });
  const initial = (window.location.hash || '').replace('#', '');
  if (initial && grid.querySelector('[data-menu-card="' + initial + '"]')) show(initial, false);
})();

// TOP BACK BUTTON — Dec 2026 (every page except the home page)
// One consistent gold-outlined "← Back" button, top-left just below
// the fixed nav, on every page. Injected here (this script loads at
// the end of <body>, so the DOM is ready) so every page gets it from
// this one shared file. It carries the same history-aware behaviour
// as the other back buttons: go back when the previous page is a
// usable same-origin page, otherwise fall to data-fallback (menu.html,
// or index.html for menu.html) — never a blank page. The old bottom
// Back buttons (detail pages) and the menu page's "Back to Home"
// button are removed, so there is exactly one Back button per page.
(function () {
  var main = document.querySelector('main');
  if (!main || document.querySelector('.back-bar')) return; var hp = (window.location.pathname || '').replace(/\/+$/, ''); if (hp === '' || hp === '/malikaliiraza' || /\/index\.html$/.test(hp)) return;
  var isMenu = (window.location.pathname || '').endsWith('menu.html');
  var bar = document.createElement('div');
  bar.className = 'back-bar';
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'back-btn back-btn-top';
  btn.setAttribute('data-fallback', isMenu ? 'index.html' : 'menu.html');
  btn.textContent = '← Back';
  btn.addEventListener('click', function () {
    var fallback = btn.getAttribute('data-fallback') || 'menu.html';
    var wentBack = false;
    function markHidden() { wentBack = true; }
    try {
      var ref = document.referrer;
      var sameOrigin = ref && new URL(ref, window.location.href).origin === window.location.origin;
      if (sameOrigin && window.history.length > 1) {
        window.addEventListener('pagehide', markHidden, { once: true });
        window.history.back();
        window.setTimeout(function () {
          window.removeEventListener('pagehide', markHidden);
          if (!wentBack) window.location.href = fallback;
        }, 800);
        return;
      }
    } catch (err) { /* fall through to the fallback */ }
    window.location.href = fallback;
  });
  bar.appendChild(btn);
  main.insertBefore(bar, main.firstChild);
  document.querySelectorAll('.back-wrap .back-btn, .menu-actions .back-btn').forEach(function (old) {
    old.remove();
  });
  var actions = document.querySelector('.menu-actions');
  if (actions && !actions.children.length) actions.remove();
})();

/* ==========================================================================
   Raihani Salsabila Azzahra — portfolio interactions
   Vanilla JS (jQuery is only used for Bootstrap's mobile menu toggle).
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---- 1. Twinkling stars layer (deterministic, so layout never jumps) ---- */
  function buildSky() {
    var sky = $('#sky');
    if (!sky) return;
    var spots = [
      [6, 12], [92, 9], [14, 34], [84, 28], [4, 58], [95, 52], [22, 72], [78, 80],
      [48, 6], [60, 44], [33, 90], [90, 94], [10, 88], [68, 62], [40, 52], [54, 78]
    ];
    var colors = ['#A9D3F5', '#D9DFFF', '#7FB6E8', '#C9E5FF'];
    var count = window.innerWidth < 768 ? 9 : spots.length;
    for (var i = 0; i < count; i++) {
      var el = document.createElement('span');
      el.className = 'tw';
      el.style.left = spots[i][0] + '%';
      el.style.top = spots[i][1] + '%';
      el.style.setProperty('--s', (8 + (i * 5) % 12) + 'px');
      el.style.setProperty('--c', colors[i % colors.length]);
      el.style.setProperty('--t', (3 + (i % 5) * .8).toFixed(1) + 's');
      el.style.setProperty('--d', '-' + ((i * 7) % 5) + 's');
      sky.appendChild(el);
    }
  }

  /* ---- 2. Navbar: glass state, active link, mobile menu ------------------- */
  var nav = $('.site-nav');
  var navLinks = $$('.nav-link');

  function closeMobileMenu() {
    var menu = $('#navigation');
    if (menu && menu.classList.contains('show') && window.jQuery) {
      window.jQuery(menu).collapse('hide');
    }
  }
  navLinks.concat($$('.navbar-brand')).forEach(function (a) { a.addEventListener('click', closeMobileMenu); });

  // Keep the aria-label of the burger in sync with its state
  var toggler = $('.navbar-toggler');
  if (toggler && window.jQuery) {
    window.jQuery('#navigation').on('shown.bs.collapse hidden.bs.collapse', function () {
      toggler.setAttribute('aria-label', toggler.getAttribute('aria-expanded') === 'true' ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    });
  }

  // Which section is on screen? (the two experience sections both map to "Pengalaman")
  var linkFor = {};
  navLinks.forEach(function (a) { linkFor[a.getAttribute('href').slice(1)] = a; });
  linkFor.organization = linkFor.experience;

  if ('IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
        var link = linkFor[entry.target.id];
        if (link) { link.classList.add('is-active'); link.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { sectionObserver.observe(s); });
  }

  /* ---- 3. Scroll progress, glass nav, back-to-top (one rAF-throttled handler) */
  var progress = $('#progress');
  var toTop = $('#toTop');
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.setProperty('--p', max > 0 ? Math.min(y / max, 1).toFixed(4) : 0);
    if (nav) nav.classList.toggle('is-scrolled', y > 24);
    if (toTop) toTop.classList.toggle('is-visible', y > 700);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  if (toTop) toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ---- 4. Reveal on scroll ------------------------------------------------ */
  function initReveal() {
    var items = $$('.reveal');
    if (!items.length) return;

    // stagger siblings that sit in the same grid/list
    items.forEach(function (el) {
      var siblings = $$('.reveal', el.parentElement).filter(function (s) { return s.parentElement === el.parentElement; });
      var idx = siblings.indexOf(el);
      if (siblings.length > 1) el.style.setProperty('--d', (idx % 3) * 90 + 'ms');
    });

    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('is-visible');
        io.unobserve(el);
        // once settled, drop the helper classes so hover transforms are never fought over
        window.setTimeout(function () { el.classList.remove('reveal', 'is-visible'); el.style.removeProperty('--d'); }, 1300);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---- 5. Hero: pointer parallax + sparkle burst on the photo ------------- */
  function initHero() {
    var hero = $('.hero');
    var decor = $('.hero-decor');
    if (hero && decor && finePointer && !reduceMotion) {
      var raf = 0, mx = 0, my = 0;
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        mx = (e.clientX - r.left) / r.width - .5;
        my = (e.clientY - r.top) / r.height - .5;
        if (!raf) raf = requestAnimationFrame(function () {
          hero.style.setProperty('--mx', mx.toFixed(3));
          hero.style.setProperty('--my', my.toFixed(3));
          raf = 0;
        });
      });
      hero.addEventListener('pointerleave', function () {
        hero.style.setProperty('--mx', 0); hero.style.setProperty('--my', 0);
      });
    }

    var photo = $('#photoBtn');
    if (!photo) return;
    photo.addEventListener('click', function () {
      if (reduceMotion) return;
      var box = photo.getBoundingClientRect();
      var colors = ['#FFFFFF', '#A9D3F5', '#D9DFFF', '#344C70', '#7FB6E8'];
      for (var i = 0; i < 12; i++) {
        var s = document.createElement('span');
        var size = 10 + Math.random() * 14;
        var angle = (Math.PI * 2 * i) / 12 + Math.random() * .4;
        var dist = 90 + Math.random() * 90;
        s.style.cssText =
          'position:fixed;z-index:1300;pointer-events:none;width:' + size + 'px;height:' + size + 'px;' +
          'left:' + (box.left + box.width / 2 - size / 2) + 'px;top:' + (box.top + box.height / 2 - size / 2) + 'px;' +
          'background:' + colors[i % colors.length] + ';' +
          '-webkit-mask:var(--sparkle) center/contain no-repeat;mask:var(--sparkle) center/contain no-repeat;';
        document.body.appendChild(s);
        var anim = s.animate([
          { transform: 'translate(0,0) scale(.2) rotate(0deg)', opacity: 1 },
          { transform: 'translate(' + Math.cos(angle) * dist + 'px,' + Math.sin(angle) * dist + 'px) scale(1) rotate(160deg)', opacity: 0 }
        ], { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.2,1)' });
        anim.onfinish = (function (node) { return function () { node.remove(); }; })(s);
      }
    });
  }

  /* ---- 6. Project filter -------------------------------------------------- */
  function initFilters() {
    var buttons = $$('.filter');
    var cards = $$('.project-card');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        buttons.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        var n = 0;
        cards.forEach(function (card) {
          var show = f === 'all' || card.getAttribute('data-cat') === f;
          card.hidden = !show;
          card.classList.remove('is-entering', 'reveal');
          if (show && !reduceMotion) {
            card.style.animationDelay = (n++ * 60) + 'ms';
            void card.offsetWidth; // restart the animation
            card.classList.add('is-entering');
          }
        });
      });
    });
  }


  /* ---- 6b. Photo sliders inside each project card ------------------------- */
  function initSliders() {
    $$('.slider').forEach(function (slider) {
      var track = $('.slider-track', slider);
      var n = $$('.project-media', track).length;
      if (n < 2) { slider.classList.add('is-single'); return; }
      slider.classList.add('has-many');

      function mk(tag, cls, html, attrs) {
        var el = document.createElement(tag); el.className = cls; if (html) el.innerHTML = html;
        Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
        return el;
      }
      var prev = mk('button', 'sl-btn sl-prev', '<svg class="icon" aria-hidden="true"><use href="#i-left"/></svg>', { type: 'button', 'aria-label': 'Foto sebelumnya' });
      var next = mk('button', 'sl-btn sl-next', '<svg class="icon" aria-hidden="true"><use href="#i-right"/></svg>', { type: 'button', 'aria-label': 'Foto berikutnya' });
      var count = mk('span', 'sl-count', '', { 'aria-hidden': 'true' });
      var dotsWrap = mk('div', 'sl-dots', '', { 'aria-hidden': 'true' });
      var dots = [];
      if (n <= 12) for (var d = 0; d < n; d++) { var dot = mk('span', 'sl-dot'); dotsWrap.appendChild(dot); dots.push(dot); }
      slider.appendChild(prev); slider.appendChild(next); slider.appendChild(count); slider.appendChild(dotsWrap);

      var raf = 0;
      function index() { return Math.max(0, Math.min(n - 1, Math.round(track.scrollLeft / track.clientWidth))); }
      function go(i) {
        i = Math.max(0, Math.min(n - 1, i));
        track.scrollTo({ left: i * track.clientWidth, behavior: reduceMotion ? 'instant' : 'smooth' });
      }
      function update() {
        raf = 0;
        var i = index();
        count.textContent = (i + 1) + ' / ' + n;
        dots.forEach(function (el, k) { el.classList.toggle('is-active', k === i); });
        prev.disabled = i === 0; next.disabled = i === n - 1;
      }
      prev.addEventListener('click', function () { go(index() - 1); });
      next.addEventListener('click', function () { go(index() + 1); });
      track.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
      track.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); go(index() + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(index() - 1); }
      });
      window.addEventListener('resize', function () { track.scrollTo({ left: index() * track.clientWidth, behavior: 'instant' }); });

      /* mouse drag (touch already swipes natively) */
      var down = false, moved = false, sx = 0, sl = 0;
      track.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        down = true; moved = false; sx = e.clientX; sl = track.scrollLeft;
      });
      window.addEventListener('pointermove', function (e) {
        if (!down) return;
        var dx = e.clientX - sx;
        if (!moved && Math.abs(dx) > 5) { moved = true; track.classList.add('is-dragging'); }
        if (moved) track.scrollLeft = sl - dx;
      });
      window.addEventListener('pointerup', function () {
        if (!down) return;
        down = false;
        if (moved) { track.classList.remove('is-dragging'); go(index()); }
      });
      // a drag must not count as a click (it would open the lightbox)
      track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

      update();
    });
  }

  /* ---- 7. Lightbox (native <dialog>: focus trap + Esc come for free) ------ */
  function initLightbox() {
    var modal = $('#imageModal');
    if (!modal) return;
    var img = $('#modalImage');
    var caption = $('#lbCaption');
    var triggers = $$('.project-media');
    var current = 0;
    var lastFocus = null;
    var group = '';
    var cardList = $$('.project-card');
    // a card with several photos is its own group; single-photo cards keep sharing one group (as before)
    function groupOf(t) {
      var card = t.closest('.project-card');
      return $$('.project-media', card).length > 1 ? 'c' + cardList.indexOf(card) : '';
    }

    function visibleTriggers() { return triggers.filter(function (t) { return !t.closest('.project-card').hidden && groupOf(t) === group; }); }

    function show(index) {
      var list = visibleTriggers();
      if (!list.length) return;
      current = (index + list.length) % list.length;
      var t = list[current];
      img.src = t.getAttribute('data-full');
      img.alt = t.getAttribute('data-title');
      caption.textContent = t.getAttribute('data-title');
      var single = list.length < 2;
      $('#lbPrev').hidden = single; $('#lbNext').hidden = single;
    }

    function open(trigger) {
      lastFocus = trigger;
      group = groupOf(trigger);
      var list = visibleTriggers();
      show(list.indexOf(trigger));
      if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      if (typeof modal.close === 'function') modal.close(); else modal.removeAttribute('open');
    }

    triggers.forEach(function (t) { t.addEventListener('click', function () { open(t); }); });
    $('#lbClose').addEventListener('click', close);
    $('#lbPrev').addEventListener('click', function () { show(current - 1); });
    $('#lbNext').addEventListener('click', function () { show(current + 1); });
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });   // click on the backdrop
    modal.addEventListener('close', function () {
      document.body.style.overflow = '';
      img.removeAttribute('src');
      // return focus to the photo that was last viewed (this also scrolls that card's slider to it)
      var seen = visibleTriggers()[current] || lastFocus;
      if (seen) seen.focus();
    });
    modal.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
  }

  /* ---- init --------------------------------------------------------------- */
  buildSky();
  initReveal();
  initHero();
  initFilters();
  initSliders();
  initLightbox();
})();

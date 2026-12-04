/* ==========================================================================
   Summerville Properties: shared JavaScript (loaded on every page)
   Plain script (no modules, no build step) so the site works when you open
   the .html files directly from your computer.

   Exposes window.SV with helpers used by the page scripts:
     SV.icon(name)       inline SVG icons
     SV.money(listing)   "₦450,000,000" / "₦18,000,000 / year"
     SV.cardHTML(item)   property card markup
     SV.toast(...)       notification
     SV.initCarousel(el) scroll-snap carousel with arrows + drag
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     FORM DELIVERY
     Without a server, forms open WhatsApp with the message pre-filled.
     To receive submissions by email instead, create a free form endpoint
     (e.g. Formspree) and paste its URL here:
  ------------------------------------------------------------------ */
  var FORM_ENDPOINT = ''; // e.g. 'https://formspree.io/f/xxxxxxx'

  var DATA = window.SV_DATA || { company: {}, listings: [] };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduced = function () { return reduceMQ.matches; };
  var hasGsap = function () { return typeof window.gsap !== 'undefined'; };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var nf = new Intl.NumberFormat('en-NG');

  /* ---------- Icons ---------- */
  var ICONS = {
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    bed: '<path d="M3 18v-8M21 18v-5a3 3 0 0 0-3-3H10v8M3 15h18M6.5 12.5a1.5 1.5 0 1 0 0-.01"/>',
    bath: '<path d="M4 12h16v2a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM6 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2"/>',
    area: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    car: '<path d="M5 16V11l2-5h10l2 5v5M3 16h18v3H3zM7 19v2M17 19v2M7.5 13.5h.01M16.5 13.5h.01"/>',
    home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 10"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5M12 16v.5"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" fill="currentColor" stroke="none"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    whatsapp: '<path fill="currentColor" stroke="none" d="M19.1 4.9A9.9 9.9 0 0 0 3.6 16.8L2.2 22l5.3-1.4a9.9 9.9 0 0 0 4.7 1.2 9.9 9.9 0 0 0 7-16.9zM12.2 20.1a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3.1.8.8-3.1-.2-.3a8.2 8.2 0 1 1 7 3.9zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.8 6.8 0 0 1-3.4-3c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5.1 5.1 0 0 0 1 2.7 11.6 11.6 0 0 0 4.5 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z"/>'
  };
  function icon(name, cls) {
    return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  }

  /* ---------- Listing helpers ---------- */
  // price: a number, or null for "Price on request". priceFrom: true shows "From ₦…"
  function money(l) {
    if (l.price == null) return 'Price on request';
    var p = (l.priceFrom ? '<span>From</span> ' : '') + '₦' + nf.format(Number(l.price) || 0);
    return l.mode === 'rent' ? p + ' <span>/ year</span>' : p;
  }
  function moneyText(l) {
    if (l.price == null) return 'price on request';
    return (l.priceFrom ? 'from ' : '') + '₦' + nf.format(Number(l.price) || 0) + (l.mode === 'rent' ? ' per year' : '');
  }
  // where: optional "location" label, otherwise "Area, City"
  function where(l) { return l.location || (l.area === l.city ? l.city : l.area + ', ' + l.city); }
  // facts: only the details that are known (beds, baths, size); the property type fills any gap
  function factsHTML(l) {
    var f = [];
    if (l.beds != null) f.push(icon('bed') + esc(l.bedsLabel || l.beds) + ' Bed' + (l.beds === 1 && !l.bedsLabel ? '' : 's'));
    if (l.baths != null) f.push(icon('bath') + l.baths + ' Bath' + (l.baths === 1 ? '' : 's'));
    if (l.size != null) f.push(icon('area') + nf.format(l.size) + ' m²');
    if (f.length < 3) f.push(icon('home') + esc(l.type));
    return f.map(function (x) { return '<li>' + x + '</li>'; }).join('');
  }
  function findListing(id) {
    for (var i = 0; i < DATA.listings.length; i++) if (DATA.listings[i].id === id) return DATA.listings[i];
    return null;
  }
  function cardHTML(l) {
    var href = 'property.html?id=' + encodeURIComponent(l.id);
    return '<li class="pcard" data-mode="' + esc(l.mode) + '">' +
      '<article class="pcard__inner">' +
        '<div class="pcard__media media"><img src="' + esc(l.cover || l.images[0]) + '" alt="' + esc(l.title + ', ' + where(l)) + '" width="960" height="720" loading="lazy" decoding="async">' +
          (l.isProject ? '<span class="tag tag--project">New project</span>' : '<span class="tag tag--' + esc(l.mode) + '">' + (l.mode === 'rent' ? 'For Rent' : 'For Sale') + '</span>') +
          (l.isNew ? '<span class="tag tag--new">New</span>' : '') + '</div>' +
        '<div class="pcard__body">' +
          '<p class="pcard__price num' + (l.price == null ? ' pcard__price--ask' : '') + '">' + money(l) + '</p>' +
          '<h3 class="pcard__title"><a href="' + href + '">' + esc(l.title) + '</a></h3>' +
          '<p class="pcard__loc">' + icon('pin') + '<span>' + esc(where(l)) + '</span></p>' +
          '<ul class="pcard__facts" role="list">' + factsHTML(l) + '</ul>' +
          '<div class="pcard__actions">' +
            '<a class="btn btn--outline btn--card" href="' + href + '">View<span class="sr-only"> ' + esc(l.title) + '</span></a>' +
            '<a class="btn btn--gold btn--card" href="' + href + '#viewing">' + (l.isProject ? 'Register interest' : 'Book Viewing') + '<span class="sr-only"> for ' + esc(l.title) + '</span></a>' +
          '</div>' +
        '</div>' +
      '</article></li>';
  }

  /* ---------- Toasts (Sonner-style: stacked, swipe down to dismiss, pause on hover) ---------- */
  var toastList = null, toasts = [], expanded = false;
  var TOAST_ICONS = { success: icon('check', 'toast__icon toast__icon--success'), error: icon('alert', 'toast__icon toast__icon--error') };
  function layoutToasts() {
    var offset = 0;
    toasts.forEach(function (t, i) {
      if (t.leaving) return;
      var y = expanded ? -offset : -i * 14;
      if (expanded) offset += t.el.offsetHeight + 14;
      t.el.style.setProperty('--y', y + 'px');
      t.el.style.setProperty('--scale', expanded ? '1' : String(1 - i * 0.05));
      t.el.style.opacity = i >= 3 ? '0' : '1';
      t.el.style.zIndex = String(100 - i);
    });
  }
  function startTimer(t) { t.started = Date.now(); t.timer = setTimeout(function () { dismiss(t); }, t.remaining); }
  function pauseTimer(t) { clearTimeout(t.timer); if (t.started) t.remaining -= Date.now() - t.started; }
  function dismiss(t) {
    if (t.leaving) return;
    t.leaving = true; clearTimeout(t.timer);
    t.el.dataset.state = 'leaving';
    t.el.style.setProperty('--y', 'calc(' + (t.el.style.getPropertyValue('--y') || '0px') + ' + 100%)');
    setTimeout(function () { t.el.remove(); toasts.splice(toasts.indexOf(t), 1); layoutToasts(); }, 400);
    layoutToasts();
  }
  function toast(title, opts) {
    opts = opts || {};
    if (!toastList) return;
    var el = document.createElement('li');
    el.className = 'toast';
    el.dataset.state = 'entering';
    el.setAttribute('role', opts.type === 'error' ? 'alert' : 'status');
    el.innerHTML = (TOAST_ICONS[opts.type] || '<span></span>') + '<div><p class="toast__title"></p>' +
      (opts.description ? '<p class="toast__desc"></p>' : '') + '</div><button class="toast__close" type="button" aria-label="Dismiss notification">' + icon('close') + '</button>';
    el.querySelector('.toast__title').textContent = title;
    if (opts.description) {
      var d = el.querySelector('.toast__desc');
      if (opts.html) d.innerHTML = opts.description; else d.textContent = opts.description;
    }
    var t = { el: el, remaining: opts.duration || 5000, timer: 0, started: 0, leaving: false };
    el.querySelector('.toast__close').addEventListener('click', function () { dismiss(t); });
    // swipe down to dismiss (distance or velocity)
    var id = null, startY = 0, startT = 0, dy = 0;
    el.addEventListener('pointerdown', function (e) { if (id !== null || e.target.closest('button,a')) return; id = e.pointerId; startY = e.clientY; startT = performance.now(); el.setPointerCapture(id); el.dataset.swiping = 'true'; });
    el.addEventListener('pointermove', function (e) { if (e.pointerId !== id) return; var raw = e.clientY - startY; dy = raw > 0 ? raw : raw * 0.15; el.style.transform = 'translateY(calc(var(--y) + ' + dy + 'px)) scale(var(--scale))'; });
    var end = function (e) { if (e.pointerId !== id) return; id = null; el.dataset.swiping = 'false'; el.style.transform = ''; var v = Math.abs(dy) / (performance.now() - startT); if (dy >= 45 || (dy > 0 && v > 0.11)) dismiss(t); dy = 0; };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    toastList.prepend(el);
    toasts.unshift(t);
    layoutToasts();
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.dataset.state = 'visible'; }); });
    if (!expanded && !document.hidden) startTimer(t);
  }
  function initToaster() {
    var root = $('[data-toaster]');
    if (!root) return;
    toastList = root.querySelector('ol');
    var expand = function (v) { expanded = v; toasts.forEach(function (t) { v ? pauseTimer(t) : startTimer(t); }); layoutToasts(); };
    root.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') expand(true); });
    root.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') expand(false); });
    document.addEventListener('visibilitychange', function () { toasts.forEach(function (t) { document.hidden ? pauseTimer(t) : (!expanded && startTimer(t)); }); });
  }

  /* ---------- Scroll helper ---------- */
  function onScroll(fn) {
    var queued = false;
    var h = function () { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; fn(); }); };
    window.addEventListener('scroll', h, { passive: true });
    window.addEventListener('resize', h, { passive: true });
    fn();
  }

  /* ---------- Header: transparent over dark heroes, solid after scrolling ---------- */
  function initHeader() {
    var header = $('[data-header]');
    if (!header || header.hasAttribute('data-static-solid')) return;
    onScroll(function () { header.classList.toggle('is-solid', window.scrollY > 24); });
  }

  /* ---------- Full-screen menu ---------- */
  function initMenu() {
    var menu = $('[data-menu]'), openBtn = $('[data-menu-open]');
    if (!menu || !openBtn) return;
    var panel = $('.menu__panel', menu);
    var items = $$('[data-menu-item]', menu);
    var outside = $$('body > header, body > main, body > footer, body > .floating, body > .skip-link');
    var tl = null, isOpen = false;
    function open() {
      if (isOpen) return; isOpen = true;
      menu.hidden = false;
      openBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      outside.forEach(function (el) { el.inert = true; });
      var closeBtn = $('[data-menu-close]', menu); if (closeBtn) closeBtn.focus();
      if (!hasGsap()) return;
      if (tl) tl.kill();
      if (reduced()) { tl = gsap.fromTo(panel, { opacity: 0 }, { opacity: 1, duration: 0.2 }); return; }
      tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        .fromTo(panel, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.6, ease: 'expo.inOut' })
        .fromTo(items, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.6, stagger: { each: 0.05, ease: 'power2.out' } }, 0.28);
    }
    function close(instant) {
      if (!isOpen) return; isOpen = false;
      openBtn.setAttribute('aria-expanded', 'false');
      var finish = function () { menu.hidden = true; document.body.style.overflow = ''; outside.forEach(function (el) { el.inert = false; }); };
      if (tl) tl.kill();
      if (instant === true || !hasGsap() || reduced()) { finish(); if (instant !== true) openBtn.focus(); return; }
      tl = gsap.to(panel, { clipPath: 'inset(0 0 100% 0)', duration: 0.4, ease: 'power3.inOut', onComplete: function () { finish(); openBtn.focus(); } });
    }
    openBtn.addEventListener('click', open);
    $$('[data-menu-close]', menu).forEach(function (b) { b.addEventListener('click', function () { close(); }); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { close(true); }); });
    menu.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab') return;
      var f = $$('a[href], button', panel).filter(function (el) { return el.offsetParent !== null; });
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
  }

  /* ---------- Footer columns: accordions on mobile ---------- */
  function initFooter() {
    var cols = $$('.fcol');
    if (!cols.length) return;
    var mq = window.matchMedia('(min-width: 900px)');
    var sync = function () { cols.forEach(function (d) { d.open = mq.matches; }); };
    sync();
    mq.addEventListener('change', sync);
    cols.forEach(function (d) { d.querySelector('summary').addEventListener('click', function (e) { if (mq.matches) e.preventDefault(); }); });
  }

  /* ---------- Back to top + progress ring ---------- */
  function initFloating() {
    var btn = $('[data-to-top]');
    if (!btn) return;
    var ring = $('[data-to-top-progress]', btn);
    onScroll(function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      btn.classList.toggle('is-visible', window.scrollY > window.innerHeight);
      if (ring && max > 0) ring.style.strokeDashoffset = String(1 - Math.min(1, window.scrollY / max));
    });
    btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); });
  }

  /* ---------- Carousel: native scroll-snap + arrows + mouse drag with momentum ---------- */
  function initCarousel(root) {
    if (root._carousel) return root._carousel; // already set up: return the same instance
    var track = $('.carousel__track', root);
    if (!track) return null;
    var scope = root.closest('section') || document;
    var prevs = $$('[data-carousel-prev]', scope), nexts = $$('[data-carousel-next]', scope);
    var slides = function () { return Array.prototype.filter.call(track.children, function (c) { return !c.hidden; }); };
    var points = function () { var pl = parseFloat(getComputedStyle(track).paddingLeft); return slides().map(function (s) { return s.offsetLeft - track.offsetLeft - pl; }); };
    var maxScroll = function () { return track.scrollWidth - track.clientWidth; };
    var behavior = function () { return reduced() ? 'auto' : 'smooth'; };
    function step(dir) {
      var p = points(), x = track.scrollLeft, target = null;
      if (dir > 0) { for (var i = 0; i < p.length; i++) if (p[i] > x + 4) { target = p[i]; break; } }
      else { for (var j = p.length - 1; j >= 0; j--) if (p[j] < x - 4) { target = p[j]; break; } }
      track.scrollTo({ left: target == null ? (dir > 0 ? maxScroll() : 0) : target, behavior: behavior() });
    }
    function update() {
      var x = track.scrollLeft;
      prevs.forEach(function (b) { b.setAttribute('aria-disabled', String(x <= 2)); });
      nexts.forEach(function (b) { b.setAttribute('aria-disabled', String(x >= maxScroll() - 2)); });
    }
    prevs.forEach(function (b) { b.addEventListener('click', function () { if (b.getAttribute('aria-disabled') !== 'true') step(-1); }); });
    nexts.forEach(function (b) { b.addEventListener('click', function () { if (b.getAttribute('aria-disabled') !== 'true') step(1); }); });
    var raf = 0;
    track.addEventListener('scroll', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(track);
    // mouse drag (touch keeps native scrolling)
    var id = null, startX = 0, startScroll = 0, moved = false, samples = [];
    track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0 || id !== null) return; id = e.pointerId; startX = e.clientX; startScroll = track.scrollLeft; moved = false; samples = [{ x: e.clientX, t: e.timeStamp }]; });
    track.addEventListener('pointermove', function (e) {
      if (e.pointerId !== id) return;
      var dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 6) { moved = true; track.setPointerCapture(id); track.classList.add('is-dragging'); }
      if (!moved) return;
      track.scrollLeft = startScroll - dx;
      samples.push({ x: e.clientX, t: e.timeStamp }); if (samples.length > 5) samples.shift();
    });
    var end = function (e) {
      if (e.pointerId !== id) return; id = null;
      if (!moved) return;
      var a = samples[0], b = samples[samples.length - 1];
      var v = b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0;
      var projected = track.scrollLeft - (v * 0.998) / (1 - 0.998); // momentum projection
      var p = points(), best = p[0] || 0;
      p.forEach(function (q) { if (Math.abs(q - projected) < Math.abs(best - projected)) best = q; });
      track.classList.remove('is-dragging');
      track.scrollTo({ left: Math.min(Math.max(best, 0), maxScroll()), behavior: behavior() });
      setTimeout(function () { moved = false; }, 0);
    };
    track.addEventListener('pointerup', end); track.addEventListener('pointercancel', end);
    track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });
    // optional autoplay (testimonials)
    var ms = Number(root.dataset.autoplay);
    if (ms && !reduced()) {
      var timer = 0, hold = false, inView = false;
      var schedule = function () {
        clearTimeout(timer);
        if (hold || !inView || document.hidden) return;
        timer = setTimeout(function () { track.scrollLeft >= maxScroll() - 2 ? track.scrollTo({ left: 0, behavior: 'smooth' }) : step(1); schedule(); }, ms);
      };
      root.addEventListener('pointerenter', function () { hold = true; schedule(); });
      root.addEventListener('pointerleave', function () { hold = false; schedule(); });
      root.addEventListener('focusin', function () { hold = true; schedule(); });
      root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) { hold = false; schedule(); } });
      document.addEventListener('visibilitychange', schedule);
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; schedule(); }, { threshold: 0.35 }).observe(root);
    }
    update();
    root._carousel = { update: update, reset: function () { track.scrollLeft = 0; update(); } };
    return root._carousel;
  }

  /* ---------- Forms: validate, then send via endpoint or WhatsApp ---------- */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,24}$/i;
  var PHONE = /^\+?[\d\s().-]{7,20}$/;
  function setError(form, name, msg) {
    var input = form.elements.namedItem(name), slot = form.querySelector('[data-error-for="' + name + '"]');
    if (input && input.setAttribute) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (slot) slot.textContent = msg || '';
  }
  function validate(form) {
    var errors = {};
    $$('[required]', form).forEach(function (el) {
      var v = el.value.trim();
      if (!v) errors[el.name] = (el.dataset.label || 'This field') + ' is required.';
      else if (el.type === 'email' && !EMAIL.test(v)) errors[el.name] = 'Please enter a valid email address.';
      else if (el.type === 'tel' && !PHONE.test(v)) errors[el.name] = 'Please enter a valid phone number.';
    });
    $$('input[type="email"]:not([required]), input[type="tel"]:not([required])', form).forEach(function (el) {
      var v = el.value.trim();
      if (v && el.type === 'email' && !EMAIL.test(v)) errors[el.name] = 'Please enter a valid email address.';
      if (v && el.type === 'tel' && !PHONE.test(v)) errors[el.name] = 'Please enter a valid phone number.';
    });
    return errors;
  }
  // Sanitise what visitors type before it goes into a message: drop control characters,
  // collapse runs of spaces/blank lines and cap the length. (Output is URL-encoded when sent.)
  function clean(v, max) {
    return String(v || '')
      .replace(/[\u0000-\u0009\u000B-\u001F\u007F\u200B-\u200F\u202A-\u202E]/g, '')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
      .slice(0, max);
  }
  function waLink(text) { return 'https://wa.me/' + (DATA.company.whatsapp || '') + '?text=' + encodeURIComponent(text); }
  function composeMessage(form) {
    // One line per question; several ticked boxes for the same question are joined with commas
    var order = [], values = {};
    $$('input, select, textarea', form).forEach(function (el) {
      if (!el.name || el.type === 'hidden' && el.name !== 'property' || (el.type === 'radio' || el.type === 'checkbox') && !el.checked) return;
      var v = clean(el.value, el.tagName === 'TEXTAREA' ? 1000 : 200); if (!v) return;
      var label = el.dataset.label || el.name;
      if (!values[label]) { values[label] = []; order.push(label); }
      values[label].push(v);
    });
    return [form.dataset.subject || 'Website enquiry'].concat(order.map(function (l) { return l + ': ' + values[l].join(', '); })).join('\n');
  }
  function initForms() {
    $$('form[data-lead-form]').forEach(function (form) {
      form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid') === 'true') setError(form, e.target.name, ''); });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        $$('[data-error-for]', form).forEach(function (s) { setError(form, s.dataset.errorFor, ''); });
        var errors = validate(form), keys = Object.keys(errors);
        if (keys.length) { keys.forEach(function (k) { setError(form, k, errors[k]); }); var first = form.elements.namedItem(keys[0]); if (first) first.focus(); return; }
        var message = composeMessage(form);
        var success = form.dataset.successTitle || 'Thank you!';
        if (FORM_ENDPOINT) {
          var btn = form.querySelector('[type="submit"]'); btn.setAttribute('aria-busy', 'true');
          fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ message: message, subject: form.dataset.subject }) })
            .then(function (r) { if (!r.ok) throw new Error(r.status); toast(success, { type: 'success', description: 'Our team will contact you within one working day.' }); form.reset(); })
            .catch(function () { toast('We couldn’t send that', { type: 'error', description: 'Please try again or chat with us on WhatsApp.' }); })
            .then(function () { btn.removeAttribute('aria-busy'); });
          return;
        }
        // No endpoint configured: hand the message to WhatsApp (works offline-first, no server needed)
        window.open(waLink(message), '_blank', 'noopener');
        toast(success, {
          type: 'success', html: true,
          description: 'WhatsApp opened with your message: just press send. Prefer email? <a href="mailto:' + esc(DATA.company.email) + '?subject=' + encodeURIComponent(form.dataset.subject || 'Website enquiry') + '&body=' + encodeURIComponent(message) + '">Send by email instead</a>.'
        });
        form.reset();
      });
    });
  }

  /* ---------- Scroll reveals, count-ups, parallax (GSAP, skipped for reduced motion) ---------- */
  function animateCount(el, duration) {
    var target = Number(el.dataset.count), prefix = el.dataset.prefix || '', suffix = el.dataset.suffix || '';
    var render = function (v) { el.textContent = prefix + nf.format(Math.round(v)) + suffix; };
    if (!isFinite(target)) return;
    if (reduced() || !hasGsap()) return render(target);
    var o = { v: 0 };
    gsap.to(o, { v: target, duration: duration || 1.6, ease: 'power3.out', overwrite: true, onUpdate: function () { render(o.v); } });
  }
  function initScrollMotion() {
    if (!hasGsap() || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    var mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', function () {
      var below = $$('[data-reveal]').filter(function (el) { return !el.closest('[data-hero]') && el.getBoundingClientRect().top > window.innerHeight * 0.92; });
      if (below.length) gsap.set(below, { opacity: 0, y: 24 });
      if (below.length) ScrollTrigger.batch(below, { start: 'top 88%', once: true, onEnter: function (batch) { gsap.to(batch, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.08, overwrite: true }); } });
      document.addEventListener('focusin', function (e) { var h = e.target.closest && e.target.closest('[data-reveal]'); if (h) gsap.to(h, { opacity: 1, y: 0, duration: 0.2, overwrite: true }); });
      $$('[data-parallax]').filter(function (x) { return !x.closest('[data-hero]'); }).forEach(function (el) {
        gsap.fromTo(el, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      $$('[data-count]').filter(function (x) { return !x.closest('[data-hero]'); }).forEach(function (el) {
        if (el.getBoundingClientRect().top > window.innerHeight) el.textContent = (el.dataset.prefix || '') + '0' + (el.dataset.suffix || '');
        ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () { animateCount(el, 1.8); } });
      });
      var art = $$('.line-art path');
      if (art.length) {
        art.forEach(function (p) { p.setAttribute('pathLength', '1'); });
        gsap.fromTo(art, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', stagger: 0.06, scrollTrigger: { trigger: art[0].closest('section'), start: 'top 75%', once: true } });
      }
    });
    if (document.fonts) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  /* ---------- Broken images: keep the box, hide the browser's broken icon ---------- */
  document.addEventListener('error', function (e) {
    if (e.target && e.target.tagName === 'IMG') { var m = e.target.closest('.media'); if (m) m.classList.add('is-broken'); }
  }, true);

  /* ---------- Deferred photos: <img data-defer-src="…"> waits until the page has loaded,
     or until it is about to scroll into view, so it never slows down the first screen ---------- */
  function initDeferred() {
    var imgs = $$('img[data-defer-src]');
    if (!imgs.length) return;
    var show = function (img) { if (img.dataset.deferSrc) { img.src = img.dataset.deferSrc; img.removeAttribute('data-defer-src'); } };
    if (document.readyState === 'complete') { imgs.forEach(show); return; }
    window.addEventListener('load', function () { imgs.forEach(show); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
      }, { rootMargin: '300px 0px' });
      imgs.forEach(function (img) { io.observe(img); });
    }
  }

  /* ---------- Fill company details anywhere they are marked ---------- */
  function fillCompany() {
    var c = DATA.company;
    $$('[data-wa-link]').forEach(function (a) { a.href = waLink(a.dataset.waLink || 'Hello Summerville Properties, I would like to speak to an agent.'); });
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    if (c.phone) $$('[data-phone-text]').forEach(function (el) { el.textContent = c.phone; });
  }

  window.SV = {
    data: DATA, $: $, $$: $$, esc: esc, icon: icon, reduced: reduced, hasGsap: hasGsap, nf: nf,
    money: money, moneyText: moneyText, where: where, findListing: findListing, cardHTML: cardHTML,
    toast: toast, initCarousel: initCarousel, animateCount: animateCount, waLink: waLink,
    sendsToWhatsApp: !FORM_ENDPOINT
  };

  // Boot shared behaviour. Page scripts (loaded after this file) add their own.
  var run = function (fn) { try { fn(); } catch (err) { if (window.console) console.error(err); } };
  run(initDeferred); run(fillCompany); run(initToaster); run(initHeader); run(initMenu); run(initFooter); run(initFloating); run(initForms);
  run(function () { $$('[data-carousel]').forEach(initCarousel); });
  // Scroll motion runs after page scripts have rendered their content
  window.addEventListener('DOMContentLoaded', function () { run(initScrollMotion); });
})();

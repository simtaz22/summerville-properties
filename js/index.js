/* ==========================================================================
   Home page (index.html)
   - Hero slideshow: crossfade, title lines rise (SplitText), stats count up,
     7s autoplay with progress bar, Prev/Next, swipe on touch
   - Buy / Rent / Sell cards that expand
   - Featured properties built from js/data.js, For Sale / For Rent tabs
   - Area listing counts + testimonials from js/data.js
   ========================================================================== */
(function () {
  'use strict';
  var SV = window.SV, $ = SV.$, $$ = SV.$$, DATA = SV.data;
  var gsap = window.gsap;

  /* ---------------- Hero stats: counted from js/data.js so they never go out of date ----------------
     data-stat="homes" (all homes), "projects" (new projects), "areas" (different areas with homes listed)
     or "type:Duplex" (homes of one type) */
  var homes = DATA.listings.filter(function (l) { return !l.isProject; });
  var areas = homes.map(function (l) { return l.area; }).filter(function (a, i, all) { return all.indexOf(a) === i; });
  $$('[data-stat]').forEach(function (el) {
    var k = el.dataset.stat;
    var n = k === 'homes' ? homes.length
      : k === 'projects' ? DATA.listings.length - homes.length
      : k === 'areas' ? areas.length
      : k.indexOf('type:') === 0 ? homes.filter(function (l) { return l.type === k.slice(5); }).length : null;
    if (n === null) return;
    el.dataset.count = n;
    if (el.closest('[data-hero]')) el.textContent = n;   // other counters show 0 until they count up on scroll
  });

  // listings with a price come before "Price on request" ones (stable: keeps the order in js/data.js otherwise)
  SV.pricedFirst = function (list) {
    return list.map(function (l, i) { return [l, i]; })
      .sort(function (a, b) { return ((a[0].price == null) - (b[0].price == null)) || a[1] - b[1]; })
      .map(function (x) { return x[0]; });
  };

  /* ---------------- Hero slideshow ---------------- */
  function initHero() {
    var root = $('[data-hero]');
    if (!root) return;
    if (!gsap) { root.classList.add('is-ready'); return; }
    var slides = $$('[data-slide]', root), n = slides.length, index = 0;
    var progress = $('[data-hero-progress]', root), status = $('[data-hero-status]', root);
    var SLIDE_SECONDS = 7, tl = null, timer = null, paused = false, visible = true, splits = [];
    var parts = function (s) {
      return { media: $('.hero__media', s), inner: $('.media__inner', s), overlay: $('.hero__overlay', s), copy: $('.hero__copy', s),
        kicker: $('.hero__kicker', s), tagline: $('.hero__tagline', s), ctas: $('.hero__ctas', s), stats: $$('.hero__stat', s), counts: $$('[data-count]', s) };
    };
    var lines = function (i) { return (splits[i] && splits[i].lines) || [$('.hero__title', slides[i])]; };

    // Slides 2-4 keep their photo in data-src / data-srcset so the first visit only downloads slide 1.
    function loadSlide(s) {
      $$('source[data-srcset]', s).forEach(function (el) { el.srcset = el.dataset.srcset; el.removeAttribute('data-srcset'); });
      var img = $('img[data-src]', s); if (img) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
    }
    var pageLoaded = document.readyState === 'complete';
    function setA11y(active) {
      slides.forEach(function (s, i) {
        var on = i === active;
        s.classList.toggle('is-active', on);
        s.inert = !on;
        on ? s.removeAttribute('aria-hidden') : s.setAttribute('aria-hidden', 'true');
        if (on) loadSlide(s);
      });
      // warm up the next photo so the crossfade never waits on the network (once the page itself has finished loading)
      if (pageLoaded) loadSlide(slides[(active + 1) % n]);
    }
    if (pageLoaded) loadSlide(slides[1 % n]);
    else window.addEventListener('load', function () { pageLoaded = true; loadSlide(slides[(index + 1) % n]); });
    function stopTimer() { if (timer) timer.kill(); timer = null; gsap.set(progress, { scaleX: 0 }); }
    function startTimer() {
      stopTimer();
      if (SV.reduced() || n < 2) return;
      timer = gsap.fromTo(progress, { scaleX: 0 }, { scaleX: 1, duration: SLIDE_SECONDS, ease: 'none', onComplete: function () { go(index + 1); } });
      syncPause();
    }
    function syncPause() { if (timer) (paused || !visible || document.hidden ? timer.pause() : timer.resume()); }
    function kenBurns(s) { var p = parts(s); if (p.inner && !SV.reduced()) gsap.fromTo(p.inner, { scale: 1.08 }, { scale: 1, duration: SLIDE_SECONDS + 1.5, ease: 'none', overwrite: true }); }

    function go(next, announce, dir) {
      dir = dir || 1;
      next = (next + n) % n;
      if (next === index) return;
      var cur = slides[index], nxt = slides[next], a = parts(cur), b = parts(nxt);
      index = next;
      if (tl) tl.progress(1).kill(); // never stack transitions
      setA11y(next);
      if (announce && status) status.textContent = 'Slide ' + (next + 1) + ' of ' + n;
      if (SV.reduced()) {
        gsap.set(cur, { autoAlpha: 0 }); gsap.set(nxt, { autoAlpha: 1 });
        b.counts.forEach(function (el) { SV.animateCount(el); });
        return;
      }
      gsap.set(nxt, { autoAlpha: 1, zIndex: 2 });
      gsap.set(cur, { zIndex: 1 });
      gsap.set(b.copy, { autoAlpha: 1, x: 0 });
      tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: function () { gsap.set(cur, { autoAlpha: 0, zIndex: 0 }); } })
        .fromTo([b.media, b.overlay], { autoAlpha: 0 }, { autoAlpha: 1, duration: 1, ease: 'power2.inOut' }, 0)
        .fromTo(b.media, { x: 24 * dir }, { x: 0, duration: 1.2 }, 0)
        .to(a.copy, { autoAlpha: 0, x: -24 * dir, duration: 0.3, ease: 'power2.out' }, 0)
        .to(a.stats, { autoAlpha: 0, duration: 0.3 }, 0)
        .fromTo(b.kicker, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 0.2)
        .fromTo(lines(next), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.08 }, 0.25)
        .fromTo([b.tagline, b.ctas], { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08 }, 0.45)
        .fromTo(b.stats, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08 }, 0.5)
        .add(function () { b.counts.forEach(function (el) { SV.animateCount(el, 1.4); }); }, 0.5);
      kenBurns(nxt);
      startTimer();
    }

    function intro() {
      var p = parts(slides[0]);
      root.classList.add('is-ready');
      if (SV.reduced()) return;
      tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from(p.kicker, { autoAlpha: 0, duration: 0.5 }, 0)
        .from(lines(0), { yPercent: 110, duration: 1, stagger: 0.08 }, 0.1)
        .from([p.tagline, p.ctas], { autoAlpha: 0, y: 24, duration: 0.6, stagger: 0.08 }, 0.35)
        .from(p.stats, { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.08 }, 0.45)
        .add(function () { p.counts.forEach(function (el) { SV.animateCount(el, 1.6); }); }, 0.45);
      kenBurns(slides[0]);
      startTimer();
    }

    var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    ready.then(function () {
      if (window.SplitText) {
        gsap.registerPlugin(SplitText);
        slides.forEach(function (s, i) { splits[i] = SplitText.create($('.hero__title', s), { type: 'lines', mask: 'lines', linesClass: 'hero__line', aria: 'auto', autoSplit: true }); });
      }
      intro();
    });

    $('[data-hero-prev]', root).addEventListener('click', function () { go(index - 1, true, -1); });
    $('[data-hero-next]', root).addEventListener('click', function () { go(index + 1, true, 1); });
    root.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') go(index + 1, true, 1); if (e.key === 'ArrowLeft') go(index - 1, true, -1); });
    // pause while the visitor is reading or interacting
    root.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { paused = true; syncPause(); } });
    root.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { paused = false; syncPause(); } });
    root.addEventListener('focusin', function () { paused = true; syncPause(); });
    root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) { paused = false; syncPause(); } });
    document.addEventListener('visibilitychange', syncPause);
    if (window.ScrollTrigger) ScrollTrigger.create({ trigger: root, start: 'top top', end: 'bottom top', onToggle: function (self) { visible = self.isActive; syncPause(); } });

    // swipe: copy follows the finger, commits on distance or speed
    var startX = 0, startY = 0, startT = 0, dx = 0, pid = null, axis = null;
    root.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' || pid !== null) return; pid = e.pointerId; startX = e.clientX; startY = e.clientY; startT = performance.now(); dx = 0; axis = null; });
    root.addEventListener('pointermove', function (e) {
      if (e.pointerId !== pid) return;
      var mx = e.clientX - startX, my = e.clientY - startY;
      if (!axis && Math.hypot(mx, my) > 10) axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
      if (axis !== 'x') return;
      dx = mx; gsap.set(parts(slides[index]).copy, { x: dx * 0.35 });
    });
    var end = function (e) {
      if (e.pointerId !== pid) return; pid = null;
      if (axis !== 'x') return;
      var v = Math.abs(dx) / (performance.now() - startT);
      if (Math.abs(dx) > 60 || (Math.abs(dx) > 20 && v > 0.45)) go(index + (dx < 0 ? 1 : -1), true, dx < 0 ? 1 : -1);
      else gsap.to(parts(slides[index]).copy, { x: 0, duration: 0.4, ease: 'power3.out' });
    };
    root.addEventListener('pointerup', end); root.addEventListener('pointercancel', end);
  }

  /* ---------------- Buy / Rent / Sell cards ---------------- */
  function initExperiences() {
    $$('[data-exp]').forEach(function (card) {
      var more = $('[data-exp-more]', card), btn = $('[data-exp-toggle]', card);
      var measure = function () { card.style.setProperty('--shift', (more.offsetHeight + (parseFloat(getComputedStyle(more).marginTop) || 0)) + 'px'); };
      measure();
      if ('ResizeObserver' in window) new ResizeObserver(measure).observe(more);
      var set = function (open) { card.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); };
      btn.addEventListener('click', function () { set(!card.classList.contains('is-open')); });
      card.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); btn.focus(); } });
    });
  }

  /* ---------------- Featured properties + tabs ---------------- */
  function initFeatured() {
    var track = $('[data-featured-track]');
    if (!track) return;
    var featured = SV.pricedFirst(DATA.listings.filter(function (l) { return l.featured || l.isNew; }));
    track.innerHTML = featured.map(SV.cardHTML).join('');
    var panel = track.closest('[data-carousel]');
    var carousel = SV.initCarousel(panel);
    var list = $('[data-tabs]'), tabs = $$('[role="tab"]', list), cards = $$('.pcard', track);
    var apply = function (mode) { cards.forEach(function (c) { c.hidden = c.dataset.mode !== mode; }); };
    var current = tabs[0];
    apply('sale');
    // nothing for rent yet? hide the tabs instead of showing an empty one
    if (!DATA.listings.some(function (l) { return l.mode === 'rent'; })) list.hidden = true;
    if (carousel) carousel.update();

    // one selection pill that travels between tabs (GSAP Flip)
    var pill = document.createElement('span'); pill.className = 'segmented__pill'; pill.setAttribute('aria-hidden', 'true');
    list.classList.add('has-pill'); current.prepend(pill);
    var swap = null;
    function select(tab) {
      if (tab === current) return;
      current = tab;
      tabs.forEach(function (t) { var on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      panel.setAttribute('aria-labelledby', tab.id);
      var reduce = SV.reduced() || !gsap;
      if (window.Flip && !reduce) { gsap.registerPlugin(Flip); var state = Flip.getState(pill); tab.prepend(pill); Flip.from(state, { duration: 0.45, ease: 'power3.inOut' }); }
      else tab.prepend(pill);
      if (swap) swap.kill();
      if (reduce) { apply(tab.dataset.mode); if (carousel) carousel.reset(); return; }
      var leaving = cards.filter(function (c) { return !c.hidden; });
      swap = gsap.timeline()
        .to(leaving, { opacity: 0, y: 8, duration: 0.18, ease: 'power2.out' })
        .add(function () { gsap.set(leaving, { clearProps: 'opacity,transform' }); apply(tab.dataset.mode); if (carousel) carousel.reset(); })
        .fromTo(function () { return cards.filter(function (c) { return !c.hidden; }); }, { opacity: 0, y: 16, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power3.out', stagger: 0.06, clearProps: 'transform' });
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { select(t); }); });
    list.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(document.activeElement); if (i < 0) return;
      var nx = e.key === 'ArrowRight' ? tabs[(i + 1) % tabs.length] : e.key === 'ArrowLeft' ? tabs[(i - 1 + tabs.length) % tabs.length] : null;
      if (nx) { e.preventDefault(); nx.focus(); select(nx); }
    });
  }

  /* ---------------- Area counts ---------------- */
  function initAreaCounts() {
    $$('[data-area-count]').forEach(function (el) {
      var parts = el.dataset.areaCount.split(':'), key = parts[0], val = parts[1];
      var count = DATA.listings.filter(function (l) {
        if (key === 'project') return l.isProject;
        if (key === 'type') return l.type === val;
        return key === 'city' ? l.city === val : l.area === val;
      }).length;
      el.textContent = count + (count === 1 ? ' property' : ' properties');
    });
  }

  /* ---------------- Testimonials ---------------- */
  function initTestimonials() {
    var track = $('[data-testimonials]');
    if (!track) return;
    var initials = function (n) { return n.split(/[\s&]+/).filter(Boolean).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase(); };
    var star = SV.icon('star');
    track.innerHTML = DATA.testimonials.map(function (t) {
      return '<li><figure class="qcard"><div class="qcard__stars" role="img" aria-label="5 out of 5 stars">' + star + star + star + star + star + '</div>' +
        '<blockquote class="qcard__quote"><p>' + SV.esc(t.quote) + '</p></blockquote>' +
        '<figcaption class="qcard__by"><span class="qcard__avatar" aria-hidden="true">' + SV.esc(initials(t.name)) + '</span><span><span class="qcard__name">' + SV.esc(t.name) + '</span><span class="qcard__role">' + SV.esc(t.role) + '</span></span></figcaption></figure></li>';
    }).join('');
    var c = SV.initCarousel(track.closest('[data-carousel]')); if (c) c.update();
  }

  var run = function (fn) { try { fn(); } catch (e) { console.error(e); } };
  run(initFeatured); run(initAreaCounts); run(initTestimonials); run(initExperiences); run(initHero);
})();

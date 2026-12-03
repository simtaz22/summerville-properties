/* ==========================================================================
   About page (about.html)
   Shared behaviour (menu, reveals, forms) comes from global.js.
   - Services category strip: All / Buying & investing / Renting & managing /
     Building & upkeep filters the service cards (keyboard: arrow keys)
   - Gentle parallax on the small story photo
   ========================================================================== */
(function () {
  'use strict';
  var SV = window.SV, $ = SV.$, $$ = SV.$$;

  /* ---------- Services category strip ---------- */
  var strip = $('[data-svc-tabs]'), grid = $('[data-svc-grid]');
  if (strip && grid) {
    var tabs = $$('[role="tab"]', strip), cards = $$('.svc-card', grid);
    var select = function (tab) {
      tabs.forEach(function (t) { var on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      var f = tab.dataset.filter, i = 0;
      cards.forEach(function (c) {
        var show = f === 'all' || c.dataset.group === f;
        c.hidden = !show;
        c.classList.remove('is-entering');
        if (show) { c.style.setProperty('--i', i++); void c.offsetWidth; c.classList.add('is-entering'); }
      });
      tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: SV.reduced() ? 'auto' : 'smooth' });
    };
    tabs.forEach(function (t) { t.addEventListener('click', function () { if (t.getAttribute('aria-selected') !== 'true') select(t); }); });
    strip.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(document.activeElement); if (i < 0) return;
      var nx = e.key === 'ArrowRight' ? tabs[(i + 1) % tabs.length] : e.key === 'ArrowLeft' ? tabs[(i - 1 + tabs.length) % tabs.length] : null;
      if (nx) { e.preventDefault(); nx.focus(); select(nx); }
    });
  }

  /* ---------- Story photo parallax ---------- */
  if (!SV.hasGsap() || !window.ScrollTrigger || SV.reduced()) return;
  var small = $('.story__media--small');
  if (small) gsap.fromTo(small, { y: 24 }, { y: -24, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: true } });
})();

/* ==========================================================================
   About page (about.html)
   Shared behaviour (menu, reveals, forms) comes from global.js.
   - Gentle parallax on the small story photo
   ========================================================================== */
(function () {
  'use strict';
  var SV = window.SV, $ = SV.$;

  /* ---------- Story photo parallax ---------- */
  if (!SV.hasGsap() || !window.ScrollTrigger || SV.reduced()) return;
  var small = $('.story__media--small');
  if (small) gsap.fromTo(small, { y: 24 }, { y: -24, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: true } });
})();

/* ==========================================================================
   Sell page (sell.html)
   - FAQ: opening one question closes the others
   - "Get a free valuation" links focus the first form field after scrolling
   ========================================================================== */
(function () {
  'use strict';
  var SV = window.SV, $ = SV.$, $$ = SV.$$;

  var faqs = $$('.faq details');
  faqs.forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  $$('a[href="#valuation"]').forEach(function (a) {
    a.addEventListener('click', function () {
      setTimeout(function () { var f = $('#sv-type'); if (f) f.focus({ preventScroll: true }); }, SV.reduced() ? 0 : 600);
    });
  });
})();

/* ==========================================================================
   Contact page (contact.html)
   Pre-selects "I am interested in" when arriving from a link such as
   contact.html?interest=Selling, and pre-fills the message from ?message=
   ========================================================================== */
(function () {
  'use strict';
  var SV = window.SV, $ = SV.$;
  var p = new URLSearchParams(location.search);
  var interest = $('#ct-interest'), message = $('#ct-message');
  if (interest && p.get('interest')) interest.value = p.get('interest');
  if (message && p.get('message')) message.value = p.get('message');
})();

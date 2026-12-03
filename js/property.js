/* ==========================================================================
   Property detail page (property.html?id=...)
   One template for every listing: content comes from js/data.js.
   ========================================================================== */
(function () {
  'use strict';
  var SV = window.SV, $ = SV.$, $$ = SV.$$, DATA = SV.data, esc = SV.esc;
  var id = new URLSearchParams(location.search).get('id') || (DATA.listings[0] && DATA.listings[0].id);
  var l = SV.findListing(id);
  var set = function (key, html) { $$('[data-p="' + key + '"]').forEach(function (el) { el.innerHTML = html; }); };

  if (!l) {
    $('[data-missing]').hidden = false;
    $('[data-property]').hidden = true;
    $('[data-similar-section]').hidden = true;
    return;
  }

  /* ---- text ---- */
  var place = SV.where(l);
  document.title = l.title + ' | ' + place + ' | Summerville Properties';
  var meta = $('meta[name="description"]'); if (meta) meta.content = l.description.slice(0, 155);
  set('title', esc(l.title));
  set('title-crumb', esc(l.title));
  set('location', esc(place));
  set('mode-label', l.isProject ? 'New project' : l.mode === 'rent' ? 'For Rent' : 'For Sale');
  set('price-label', l.price == null ? 'Price' : l.mode === 'rent' ? 'Rent' : 'Asking price');
  set('price', SV.money(l));
  set('description', esc(l.description));
  set('map-note', esc(place) + '. The exact address is shared when you book a viewing.');
  var crumb = $('[data-p="crumb-mode"]');
  crumb.href = 'properties.html?mode=' + l.mode;
  crumb.textContent = l.mode === 'rent' ? 'Properties for rent' : 'Properties for sale';
  $('[data-p="form-property"]').value = l.title + ' (' + place + ', ' + SV.moneyText(l) + ')';
  $('[data-p="wa"]').href = SV.waLink('Hello Summerville, I am interested in "' + l.title + '" in ' + place + ' (' + SV.moneyText(l) + '). Is it still available?');

  /* ---- key facts ---- */
  // only show details that are known; add beds, baths, size, parking in js/data.js when you have them
  var facts = [['bed', 'Bedrooms', l.bedsLabel || l.beds], ['bath', 'Bathrooms', l.baths], ['area', 'Size', l.size != null ? SV.nf.format(l.size) + ' m²' : null], ['area', 'Land size', l.landSize != null ? SV.nf.format(l.landSize) + ' m²' : null], ['car', 'Parking', l.parking], ['home', 'Type', l.type]]
    .filter(function (f) { return f[2] != null && f[2] !== ''; });
  $('[data-facts]').innerHTML = facts.map(function (f) { return '<div>' + SV.icon(f[0]) + '<dt>' + f[1] + '</dt><dd>' + esc(f[2]) + '</dd></div>'; }).join('');
  $('[data-features]').innerHTML = l.features.map(function (f) { return '<li>' + SV.icon('check') + esc(f) + '</li>'; }).join('');

  /* ---- gallery: thumbnails crossfade the main photo ---- */
  var main = $('[data-gallery-main]'), thumbs = $('[data-gallery-thumbs]');
  var thumbSrc = function (src) { return src.replace(/\/([^\/]+)$/, '/thumbs/$1'); };
  var alt = function (i) { return l.title + ', photo ' + (i + 1) + ' of ' + l.images.length; };
  main.innerHTML = '<img src="' + esc(l.images[0]) + '" alt="' + esc(alt(0)) + '" width="1200" height="1600" fetchpriority="high"><span class="gallery__count" aria-hidden="true">1 / ' + l.images.length + '</span>' +
    (l.isProject ? '<span class="tag tag--project">New project</span>' : '<span class="tag tag--' + l.mode + '">' + (l.mode === 'rent' ? 'For Rent' : 'For Sale') + '</span>');
  thumbs.innerHTML = l.images.map(function (src, i) {
    return '<button type="button" class="gallery__thumb" aria-pressed="' + (i === 0) + '" aria-label="Show photo ' + (i + 1) + '" data-i="' + i + '"><img src="' + esc(thumbSrc(src)) + '" alt="" width="360" height="360" loading="lazy"></button>';
  }).join('');
  // soft blurred copy of the current photo fills the frame around portrait shots
  // full URL, because a url() inside a CSS variable resolves against the stylesheet's folder
  var setBackdrop = function (src) { main.style.setProperty('--backdrop', 'url("' + new URL(src, location.href).href + '")'); };
  setBackdrop(l.images[0]);
  var current = 0;
  function show(i) {
    if (i === current) return;
    current = i;
    var old = $('img', main);
    var img = document.createElement('img');
    img.src = l.images[i]; img.alt = alt(i); img.width = 1200; img.height = 1600;
    main.insertBefore(img, old);
    setBackdrop(l.images[i]);
    if (SV.reduced()) old.remove(); else { old.classList.add('is-leaving'); setTimeout(function () { old.remove(); }, 400); }
    $('.gallery__count', main).textContent = (i + 1) + ' / ' + l.images.length;
    $$('.gallery__thumb', thumbs).forEach(function (t, j) { t.setAttribute('aria-pressed', String(j === i)); });
  }
  thumbs.addEventListener('click', function (e) { var b = e.target.closest('.gallery__thumb'); if (b) show(Number(b.dataset.i)); });
  // swipe / arrow keys on the main photo
  main.tabIndex = 0;
  main.setAttribute('aria-label', 'Photo gallery, use arrow keys to change photo');
  main.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') show((current + 1) % l.images.length);
    if (e.key === 'ArrowLeft') show((current - 1 + l.images.length) % l.images.length);
  });
  var sx = null;
  main.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') sx = e.clientX; });
  main.addEventListener('pointerup', function (e) {
    if (sx === null) return; var dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 40) show((current + (dx < 0 ? 1 : -1) + l.images.length) % l.images.length);
  });

  /* ---- map (OpenStreetMap, loads only when scrolled near) ---- */
  var mapEl = $('[data-map]');
  var d = 0.012;
  var src = 'https://www.openstreetmap.org/export/embed.html?bbox=' + (l.lng - d) + ',' + (l.lat - d * 0.7) + ',' + (l.lng + d) + ',' + (l.lat + d * 0.7) + '&layer=mapnik&marker=' + l.lat + ',' + l.lng;
  mapEl.innerHTML = '<iframe title="Map of ' + esc(l.area) + '" src="' + src + '" loading="lazy" referrerpolicy="no-referrer"></iframe>';

  /* ---- similar: same city or same mode ---- */
  var similar = DATA.listings.filter(function (x) { return x.id !== l.id && (x.city === l.city || x.mode === l.mode); }).slice(0, 6);
  var track = $('[data-similar]');
  track.innerHTML = similar.map(SV.cardHTML).join('');
  var c = SV.initCarousel(track.closest('[data-carousel]')); if (c) c.update();
})();

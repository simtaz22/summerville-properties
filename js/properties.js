/* ==========================================================================
   Properties page (properties.html)
   Reads the filters from the address bar (?mode=sale&area=Ikoyi&beds=3…),
   shows matching listings from js/data.js and keeps the address bar in sync
   so a search can be bookmarked or shared.
   ========================================================================== */
(function () {
  'use strict';
  var SV = window.SV, $ = SV.$, $$ = SV.$$, DATA = SV.data;
  var form = $('[data-filters]'), grid = $('[data-results]'), empty = $('[data-empty]');
  var countEl = $('[data-results-count]'), titleEl = $('[data-results-title]');
  if (!form || !grid) return;

  var params = new URLSearchParams(location.search);
  var state = {
    mode: params.get('mode') || '',
    area: params.get('area') || '',
    city: params.get('city') || '',
    type: params.get('type') || '',
    beds: params.get('beds') || '',
    sort: params.get('sort') || 'featured'
  };

  // put the URL values into the form controls
  function fillForm() {
    $$('input[name="mode"]', form).forEach(function (r) { r.checked = r.value === state.mode; });
    form.elements.area.value = state.area;
    form.elements.type.value = state.type;
    form.elements.beds.value = state.beds;
    form.elements.sort.value = state.sort;
  }

  function matches(l) {
    if (state.mode && l.mode !== state.mode) return false;
    if (state.area && l.area !== state.area) return false;
    if (state.city && l.city !== state.city) return false;
    if (state.type && l.type !== state.type) return false;
    if (state.beds && l.beds < Number(state.beds)) return false;
    return true;
  }

  function sorted(list) {
    var s = list.slice();
    var price = function (l, missing) { return l.price == null ? missing : l.price; }; // "price on request" goes last
    if (state.sort === 'price-asc') s.sort(function (a, b) { return price(a, Infinity) - price(b, Infinity); });
    else if (state.sort === 'price-desc') s.sort(function (a, b) { return price(b, -1) - price(a, -1); });
    else if (state.sort === 'size-desc') s.sort(function (a, b) { return (b.size || 0) - (a.size || 0); });
    // default: listings with a price first, then featured / new ones
    else s.sort(function (a, b) { return ((a.price == null) - (b.price == null)) || ((b.featured ? 1 : 0) + (b.isNew ? 1 : 0) - (a.featured ? 1 : 0) - (a.isNew ? 1 : 0)); });
    return s;
  }

  function headline() {
    var what = state.mode === 'sale' ? 'Properties for sale' : state.mode === 'rent' ? 'Properties for rent' : 'Properties for sale and rent';
    var where = state.area || state.city;
    return where ? what + ' in ' + where : what;
  }

  function render() {
    var list = sorted(DATA.listings.filter(matches));
    grid.innerHTML = list.map(SV.cardHTML).join('');
    $$('.pcard', grid).forEach(function (c, i) { c.style.setProperty('--i', Math.min(i, 8)); });
    empty.hidden = list.length > 0;
    var t = headline();
    titleEl.textContent = t;
    document.title = t + ' | Summerville Properties';
    countEl.innerHTML = list.length
      ? 'Showing <strong>' + list.length + '</strong> ' + (list.length === 1 ? 'property' : 'properties')
      : 'No matching properties';
    var filtered = state.mode || state.area || state.city || state.type || state.beds;
    $$('[data-reset]').forEach(function (b) { if (b.classList.contains('results__reset')) b.hidden = !filtered; });
  }

  function syncUrl() {
    var p = new URLSearchParams();
    Object.keys(state).forEach(function (k) { if (state[k] && !(k === 'sort' && state[k] === 'featured')) p.set(k, state[k]); });
    var qs = p.toString();
    try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '')); } catch (e) { /* some browsers block this on file:// */ }
  }

  form.addEventListener('change', function (e) {
    var el = e.target;
    if (el.name === 'area' && el.value) state.city = ''; // a specific area replaces a city filter
    state[el.name] = el.value;
    render(); syncUrl();
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $$('[data-reset]').forEach(function (b) {
    b.addEventListener('click', function () {
      state = { mode: '', area: '', city: '', type: '', beds: '', sort: 'featured' };
      fillForm(); render(); syncUrl();
    });
  });

  fillForm();
  render();
})();

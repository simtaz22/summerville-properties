/* ==========================================================================
   Contact page (contact.html): guided enquiry
   One question at a time. Step 1 is three photo tiles (Buy / Rent / Sell, plus
   "Letting out" and "Something else" links); the tile you tap grows into the
   banner above the questions. Tapping an answer moves straight on; answers so
   far collect under the banner and can be tapped to change them. Only the
   questions that fit the first answer are asked. Sending is handled by the
   shared form code in global.js (WhatsApp, or FORM_ENDPOINT if one is set).
   Links such as contact.html?interest=Selling or ?interest=Other&message=…
   skip the first question.
   ========================================================================== */
(function () {
  'use strict';
  var SV = window.SV, $ = SV.$, $$ = SV.$$;
  var form = $('[data-wizard]');
  if (!form) return;

  var steps = $$('.wiz__step', form);
  var bar = $('[data-wiz-bar]', form), count = $('[data-wiz-count]', form);
  var top = $('.wiz__top', form), head = $('[data-wiz-head]', form), banner = $('[data-wiz-banner]', form), trail = $('[data-wiz-trail]', form);
  var done = $('[data-wiz-done]', form), doneTitle = $('[data-wiz-done-title]', form);
  var baseSubject = form.dataset.subject;
  var EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  var viaPointer = false, lastKey = '', autoTimer = 0, busy = false, firstName = '', lastPick = null;
  var motion = function () { return !SV.reduced() && !!document.body.animate; };

  function byId(id) { return $('[data-step="' + id + '"]', form); }
  function goalInput() { return $('input[name="goal"]:checked', form); }
  function goal() { var g = goalInput(); return g ? g.value : ''; }
  function isLand() { var t = $('input[name="ptype"]:checked', form); return !!t && t.value === 'Land'; }
  function active() { return steps.filter(function (s) { return !s.hidden; })[0]; }

  // The questions that apply to the current first answer, in order
  function path() {
    var g = goal();
    return steps.filter(function (s) {
      var id = s.dataset.step, f = s.dataset.showFor;
      if (id === 'goal' || id === 'details') return true;
      if (!g || !f || f.split(' ').indexOf(g) < 0) return false;
      return !(id === 'beds' && isLand());
    });
  }

  function answers(s) {
    return $$('input, textarea', s).filter(function (el) {
      return el.type === 'radio' || el.type === 'checkbox' ? el.checked : el.value.trim() !== '';
    }).map(function (el) { return el.value.trim(); });
  }

  function clearStep(s) {
    if (!s) return;
    $$('input, textarea', s).forEach(function (el) {
      if (el.type === 'radio' || el.type === 'checkbox') el.checked = false; else el.value = '';
    });
  }

  // ---------- Banner + "answers so far" ----------
  function paintBanner() {
    var g = goalInput(); if (!g) return;
    $('[data-wiz-banner-label]', form).textContent = g.dataset.banner;
    var img = $('[data-wiz-banner-img]', form);
    if (img.getAttribute('src') !== g.dataset.img) img.src = g.dataset.img;
    $('.wiz__banner-kicker', form).textContent = g.value === 'Other' ? 'You’re asking about' : 'You’re';
  }

  function buildTrail(current) {
    trail.textContent = '';
    path().forEach(function (s) {
      var id = s.dataset.step;
      if (id === 'goal' || id === 'details' || s === current) return;
      var vals = answers(s); if (!vals.length) return;
      var text = vals.join(', '); if (text.length > 42) text = text.slice(0, 40) + '…';
      var li = document.createElement('li'), b = document.createElement('button'), sr = document.createElement('span');
      b.type = 'button'; b.dataset.goto = id;
      b.appendChild(document.createTextNode(text));
      sr.className = 'sr-only'; sr.textContent = ' (change)'; b.appendChild(sr);
      li.appendChild(b); trail.appendChild(li);
    });
    // The answer you just tapped glides up into its place in the trail
    if (lastPick && motion()) {
      var pill = $('[data-goto="' + lastPick.step + '"]', trail);
      if (pill) {
        var r = pill.getBoundingClientRect();
        pill.animate([
          { transform: 'translate(' + (lastPick.rect.left - r.left) + 'px,' + (lastPick.rect.top - r.top) + 'px)', opacity: 0.4 },
          { transform: 'none', opacity: 1 }
        ], { duration: 520, easing: EASE });
      }
    }
    lastPick = null;
  }

  // ---------- Moving between questions ----------
  function enter(target, dir, delay) {
    if (!motion()) return;
    var d = delay || 0;
    $('.wiz__q', target).animate([{ opacity: 0, transform: 'translateX(' + (dir * 40) + 'px)' }, { opacity: 1, transform: 'none' }],
      { duration: 420, easing: EASE, delay: d, fill: 'backwards' });
    $$('.wiz__lead, .wiz__hint, .opt-group__label, .opt, .tile, .alt-links, .field, .form-grid', target).forEach(function (el, i) {
      el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
        { duration: 380, easing: EASE, delay: d + 80 + Math.min(i, 9) * 32, fill: 'backwards' });
    });
  }

  function show(target, dir, opts) {
    opts = opts || {};
    clearTimeout(autoTimer);
    var g = goal(), p = path(), i = p.indexOf(target), isGoal = target.dataset.step === 'goal';
    steps.forEach(function (s) { s.hidden = s !== target; });
    done.hidden = true;
    head.hidden = isGoal || !g;
    top.hidden = isGoal;
    count.textContent = g ? 'Step ' + (i + 1) + ' of ' + p.length : '';
    bar.style.setProperty('--p', g ? (i + 1) / p.length : 0);

    var q = $('.wiz__q', target);
    if (q.dataset.qAlt) {   // a few questions are worded differently for sellers and landlords
      if (!q.dataset.qBase) q.dataset.qBase = q.textContent;
      q.textContent = JSON.parse(q.dataset.qAlt)[g] || q.dataset.qBase;
    }
    $$('[data-hide-for]', form).forEach(function (el) {
      var hide = el.dataset.hideFor.split(' ').indexOf(g) >= 0;
      el.hidden = hide; if (hide) clearStep(el);
    });

    if (opts.focus !== false) {
      var formTop = form.getBoundingClientRect().top;
      if (formTop < 0 || formTop > window.innerHeight * 0.45) form.scrollIntoView({ block: 'start', behavior: 'auto' });
      q.focus({ preventScroll: true });
    }
    if (!head.hidden) { paintBanner(); buildTrail(target); }
    if (dir) enter(target, dir, opts.delay);
  }

  function next() {
    var cur = active(); if (!cur) return;
    var err = $('[data-wiz-err]', cur);
    if (cur.dataset.step === 'goal' && !goal()) { if (err) err.textContent = 'Choose one option to continue.'; return; }
    if (err) err.textContent = '';
    var p = path(), i = p.indexOf(cur);
    if (i < p.length - 1) show(p[i + 1], 1);
  }
  function back() {
    var p = path(), i = p.indexOf(active());
    if (i > 0) show(p[i - 1], -1);
  }

  // Step 1 → step 2: the picked tile grows into the banner
  function pickGoal(input) {
    var to = path()[1], tile = input.closest('.tile');
    if (!tile || !motion()) { show(to, 1); return; }
    var tiles = $('.tiles', form);
    busy = true;
    tiles.classList.add('is-choosing'); tile.classList.add('is-picked');
    setTimeout(function () {
      var box = $('.tile__box', tile), from = box.getBoundingClientRect(), pic = $('img', tile);
      show(to, 1, { delay: 300 });
      var b = banner.getBoundingClientRect();
      var fly = document.createElement('div'), img = document.createElement('img');
      fly.className = 'wiz-fly'; img.src = pic.currentSrc || pic.src; img.alt = ''; fly.appendChild(img);
      fly.style.left = from.left + 'px'; fly.style.top = from.top + 'px';
      fly.style.width = from.width + 'px'; fly.style.height = from.height + 'px';
      document.body.appendChild(fly);
      banner.style.visibility = 'hidden';
      var a = fly.animate([
        { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px' },
        { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' }
      ], { duration: 620, easing: EASE, fill: 'forwards' });
      var finish = function () {
        banner.style.visibility = '';
        fly.remove();
        tiles.classList.remove('is-choosing'); tile.classList.remove('is-picked');
        $$('.wiz__banner-text, .wiz__change', banner).forEach(function (el) {
          el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: EASE });
        });
        busy = false;
      };
      a.onfinish = finish; a.oncancel = finish;
    }, 220);
  }

  // ---------- Input: tap (or Space / Enter) an answer to move on ----------
  form.addEventListener('pointerdown', function () { viaPointer = true; lastKey = ''; });
  form.addEventListener('keydown', function (e) {
    viaPointer = false; lastKey = e.key;
    var t = e.target, cur = active();
    if (e.key !== 'Enter' || !cur || cur.dataset.step === 'details' || t.tagName === 'TEXTAREA' || t.tagName === 'BUTTON') return;
    e.preventDefault();
    if (t.type === 'radio' && !t.checked) { t.checked = true; t.dispatchEvent(new Event('change', { bubbles: true })); }
    if (cur.dataset.step === 'goal' && goal()) pickGoal(goalInput()); else next();
  });

  form.addEventListener('change', function (e) {
    var t = e.target, cur = active();
    if (t.name === 'goal') {
      // Answers to questions that no longer apply are dropped so they aren't sent
      steps.forEach(function (s) { var f = s.dataset.showFor; if (f && f.split(' ').indexOf(t.value) < 0) clearStep(s); });
      form.dataset.subject = 'Website enquiry: ' + t.dataset.title + ' (contact page)';
      var err = $('[data-wiz-err]', byId('goal')); if (err) err.textContent = '';
    }
    if (t.name === 'ptype' && t.value === 'Land') clearStep(byId('beds'));
    var tapped = viaPointer || lastKey === ' ';
    if (t.type !== 'radio' || t.name === 'via' || !tapped || busy || !cur || !cur.contains(t)) return;
    if (t.name === 'goal') { pickGoal(t); return; }
    var box = t.nextElementSibling;
    lastPick = box ? { step: cur.dataset.step, rect: box.getBoundingClientRect() } : null;
    clearTimeout(autoTimer);
    autoTimer = setTimeout(function () {
      if (active() !== cur) return;
      if (lastPick && box) lastPick.rect = box.getBoundingClientRect();
      next();
    }, 260);
  });
  form.addEventListener('input', function (e) {
    if (e.target.name === 'name') firstName = e.target.value.trim().split(/\s+/)[0] || '';
  });

  form.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || !form.contains(t) || busy) return;
    if (t.hasAttribute('data-wiz-next')) next();
    else if (t.hasAttribute('data-wiz-back')) back();
    else if (t.dataset.goto) show(byId(t.dataset.goto), -1);
    else if (t.hasAttribute('data-wiz-restart')) { form.dataset.subject = baseSubject; show(byId('goal'), -1); }
  });

  // Enter in a text box before the last question just moves forward
  document.addEventListener('submit', function (e) {
    if (e.target !== form) return;
    var cur = active();
    if (cur && cur.dataset.step !== 'details') { e.preventDefault(); e.stopImmediatePropagation(); next(); }
  }, true);

  // global.js resets the form once the enquiry has been handed off: show the thank-you panel
  form.addEventListener('reset', function () {
    setTimeout(function () {
      steps.forEach(function (s) { s.hidden = true; });
      head.hidden = true;
      doneTitle.textContent = firstName ? 'Thank you, ' + firstName + '!' : 'Thank you!';
      if (!SV.sendsToWhatsApp) $('p', done).textContent = 'Your enquiry has been sent. An agent will reply within one working day.';
      count.textContent = '';
      bar.style.setProperty('--p', 1);
      form.dataset.subject = baseSubject;
      firstName = '';
      top.hidden = false;
      done.hidden = false;
      var r = form.getBoundingClientRect();
      if (r.top < 0 || r.top > window.innerHeight * 0.45) form.scrollIntoView({ block: 'start', behavior: 'auto' });
      done.focus({ preventScroll: true });
      if (motion()) {
        done.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE });
        var tick = $('[data-wiz-draw]', done);
        tick.style.strokeDasharray = '1';
        tick.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 520, delay: 200, easing: EASE, fill: 'both' });
      }
    });
  });

  // ---------- Start: honour ?interest= and ?message= from links elsewhere on the site ----------
  var params = new URLSearchParams(location.search);
  var pre = (params.get('interest') || '').replace(/[^A-Za-z]/g, ''), msg = params.get('message');
  var radio = pre && $('input[name="goal"][value="' + pre + '"]', form);
  var start = byId('goal');
  if (radio) {
    radio.checked = true;
    radio.dispatchEvent(new Event('change', { bubbles: true }));
    start = path()[1];
  }
  if (msg) {
    var box = goal() === 'Other' ? $('#wz-topic') : $('#ct-message');
    if (box) box.value = msg.slice(0, 1000);
  }
  show(start, 0, { focus: false });
})();

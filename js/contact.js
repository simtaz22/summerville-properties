/* ==========================================================================
   Contact page (contact.html): guided enquiry
   Asks one question at a time (buy / rent / sell / let / other → area →
   property type → bedrooms → budget or valuation → timing → contact details).
   Only the questions that fit the first answer are shown. Sending is handled by
   the shared form code in global.js (WhatsApp, or FORM_ENDPOINT if one is set).
   Links such as contact.html?interest=Selling or ?interest=Other&message=…
   skip straight past the first question.
   ========================================================================== */
(function () {
  'use strict';
  var SV = window.SV, $ = SV.$, $$ = SV.$$;
  var form = $('[data-wizard]');
  if (!form) return;

  var steps = $$('.wiz__step', form);
  var bar = $('[data-wiz-bar]', form), count = $('[data-wiz-count]', form);
  var done = $('[data-wiz-done]', form), doneTitle = $('[data-wiz-done-title]', form);
  var baseSubject = form.dataset.subject;
  var EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  var viaPointer = false, autoTimer = 0, firstName = '';

  function byId(id) { return $('[data-step="' + id + '"]', form); }
  function goal() { var g = $('input[name="goal"]:checked', form); return g ? g.value : ''; }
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

  function clearStep(s) {
    if (!s) return;
    $$('input, textarea', s).forEach(function (el) {
      if (el.type === 'radio' || el.type === 'checkbox') el.checked = false; else el.value = '';
    });
  }

  function hasAnswer(s) {
    return $$('input, textarea', s).some(function (el) {
      return (el.type === 'radio' || el.type === 'checkbox') ? el.checked : el.value.trim() !== '';
    });
  }

  // Optional questions say "Skip" until something is chosen
  function syncNext(s) {
    var btn = s && $('[data-wiz-next]', s);
    if (btn) btn.firstChild.nodeValue = (hasAnswer(s) || s.dataset.step === 'goal') ? 'Continue ' : 'Skip ';
  }

  function recap() {
    var list = $('[data-wiz-recap-list]', form), wrap = $('[data-wiz-recap]', form);
    list.textContent = '';
    path().forEach(function (s) {
      if (s.dataset.step === 'details') return;
      var vals = $$('input, textarea', s).filter(function (el) {
        return (el.type === 'radio' || el.type === 'checkbox') ? el.checked : el.value.trim() !== '';
      }).map(function (el) { return el.name === 'goal' ? el.dataset.title : el.value.trim(); });
      if (!vals.length) return;
      var text = vals.join(', ');
      if (text.length > 60) text = text.slice(0, 57) + '…';
      var li = document.createElement('li'), b = document.createElement('button'), hint = document.createElement('span');
      b.type = 'button'; b.dataset.goto = s.dataset.step;
      b.setAttribute('aria-label', 'Change: ' + text);
      b.appendChild(document.createTextNode(text + ' '));
      hint.textContent = 'Change'; b.appendChild(hint);
      li.appendChild(b); list.appendChild(li);
    });
    wrap.hidden = !list.children.length;
  }

  function show(target, dir, focus) {
    clearTimeout(autoTimer);
    var g = goal(), p = path(), i = p.indexOf(target);
    steps.forEach(function (s) { s.hidden = s !== target; });
    done.hidden = true;
    count.textContent = g ? 'Step ' + (i + 1) + ' of ' + p.length : '';
    bar.style.setProperty('--p', g ? (i + 1) / p.length : 0.06);

    // A few questions are worded differently for sellers and landlords
    var q = $('.wiz__q', target);
    if (q.dataset.qAlt) {
      if (!q.dataset.qBase) q.dataset.qBase = q.textContent;
      var alt = JSON.parse(q.dataset.qAlt);
      q.textContent = alt[g] || q.dataset.qBase;
    }
    $$('[data-hide-for]', form).forEach(function (el) {
      var hide = el.dataset.hideFor.split(' ').indexOf(g) >= 0;
      el.hidden = hide;
      if (hide) clearStep(el);
    });
    if (target.dataset.step === 'details') recap();
    syncNext(target);

    if (dir && !SV.reduced() && target.animate) {
      target.animate([{ opacity: 0, transform: 'translateX(' + (dir * 16) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: EASE });
    }
    if (focus !== false) {
      q.focus({ preventScroll: true });
      var top = form.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) form.scrollIntoView({ block: 'start', behavior: SV.reduced() ? 'auto' : 'smooth' });
    }
  }

  function next() {
    var cur = active(), err = $('[data-wiz-err]', cur);
    if (cur.dataset.step === 'goal' && !goal()) { err.textContent = 'Choose one option to continue.'; return; }
    if (err) err.textContent = '';
    var p = path(), i = p.indexOf(cur);
    if (i < p.length - 1) show(p[i + 1], 1);
  }
  function back() {
    var p = path(), i = p.indexOf(active());
    if (i > 0) show(p[i - 1], -1);
  }

  // Pointer taps on a single-choice answer move on automatically; keyboard users press Continue
  form.addEventListener('pointerdown', function () { viaPointer = true; });
  form.addEventListener('keydown', function (e) {
    viaPointer = false;
    var t = e.target;
    if (e.key === 'Enter' && t.tagName !== 'TEXTAREA' && t.tagName !== 'BUTTON' && active() && active().dataset.step !== 'details') {
      e.preventDefault(); next();
    }
  });

  form.addEventListener('change', function (e) {
    var t = e.target, cur = active();
    if (t.name === 'goal') {
      // Answers to questions that no longer apply are dropped so they aren't sent
      steps.forEach(function (s) {
        var f = s.dataset.showFor;
        if (f && f.split(' ').indexOf(t.value) < 0) clearStep(s);
      });
      form.dataset.subject = 'Website enquiry: ' + t.dataset.title + ' (contact page)';
      var err = $('[data-wiz-err]', byId('goal')); if (err) err.textContent = '';
      bar.style.setProperty('--p', 1 / path().length);
      count.textContent = 'Step 1 of ' + path().length;
    }
    if (t.name === 'ptype' && t.value === 'Land') clearStep(byId('beds'));
    syncNext(cur);
    if (t.type === 'radio' && t.name !== 'via' && viaPointer && cur && cur.contains(t)) {
      clearTimeout(autoTimer);
      autoTimer = setTimeout(function () { if (active() === cur) next(); }, 280);
    }
  });
  form.addEventListener('input', function (e) {
    if (e.target.name === 'name') firstName = e.target.value.trim().split(/\s+/)[0] || '';
    if (e.target.type !== 'radio' && e.target.type !== 'checkbox') syncNext(active());
  });

  form.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || !form.contains(t)) return;
    if (t.hasAttribute('data-wiz-next')) next();
    else if (t.hasAttribute('data-wiz-back')) back();
    else if (t.dataset.goto) show(byId(t.dataset.goto), -1);
    else if (t.hasAttribute('data-wiz-restart')) { form.dataset.subject = baseSubject; show(byId('goal'), -1); }
  });

  // Pressing Enter or "Send" before the last question just moves forward
  document.addEventListener('submit', function (e) {
    if (e.target !== form) return;
    var cur = active();
    if (cur && cur.dataset.step !== 'details') { e.preventDefault(); e.stopImmediatePropagation(); next(); }
  }, true);

  // global.js resets the form once the enquiry has been handed off: show the thank-you panel
  form.addEventListener('reset', function () {
    setTimeout(function () {
      steps.forEach(function (s) { s.hidden = true; });
      doneTitle.textContent = firstName ? 'Thank you, ' + firstName + '!' : 'Thank you!';
      if (!SV.sendsToWhatsApp) $('p', done).textContent = 'Your enquiry has been sent. An agent will reply within one working day.';
      count.textContent = '';
      bar.style.setProperty('--p', 1);
      form.dataset.subject = baseSubject;
      firstName = '';
      done.hidden = false;
      if (!SV.reduced() && done.animate) done.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: EASE });
      done.focus({ preventScroll: true });
    });
  });

  // Start: honour ?interest= and ?message= from links elsewhere on the site
  var params = new URLSearchParams(location.search);
  var pre = params.get('interest'), msg = params.get('message'), start = byId('goal');
  var radio = pre && $('input[name="goal"][value="' + pre.replace(/[^A-Za-z]/g, '') + '"]', form);
  if (radio) {
    radio.checked = true;
    radio.dispatchEvent(new Event('change', { bubbles: true }));
    start = path()[1];
  }
  if (msg) {
    var box = goal() === 'Other' ? $('#wz-topic') : $('#ct-message');
    if (box) box.value = msg.slice(0, 1000);
  }
  show(start, 0, false);
})();

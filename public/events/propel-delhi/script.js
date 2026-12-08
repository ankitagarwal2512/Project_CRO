/* PROPEL Delhi Chapter 2027 landing page - behaviour
   Brand fonts: Clash Grotesk (display), Public Sans (body). */
(function () {
  'use strict';

  var nav = document.getElementById('nav');
  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 20); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Load sequence */
  /* Hero entrance plays when the hero comes into view */
  (function () {
    var hero = document.getElementById('top');
    if (!('IntersectionObserver' in window)) { document.body.classList.add('loaded'); return; }
    var o = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { document.body.classList.add('loaded'); o.disconnect(); }
    }, { threshold: 0.2 });
    o.observe(hero);
  })();

  /* Photo reel: rows drift continuously, scrolling speeds them up, hover slows a row */
  (function () {
    var reel = document.getElementById('reel');
    if (!reel || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var rows = [].slice.call(reel.querySelectorAll('.reel-row')).map(function (el, i) {
      var r = { el: el, dir: +el.getAttribute('data-dir'), speed: +el.getAttribute('data-speed'), x: 0, half: 0, slow: 1, slowT: 1 };
      el.addEventListener('mouseenter', function () { r.slowT = 0.12; });
      el.addEventListener('mouseleave', function () { r.slowT = 1; });
      el.addEventListener('focusin', function () { r.slowT = 0; });
      el.addEventListener('focusout', function () { r.slowT = 1; });
      return r;
    });
    function size() { rows.forEach(function (r, i) { r.half = r.el.scrollWidth / 2; if (!r.x) r.x = -r.half * (0.15 + 0.3 * i); }); }
    var boost = 0, lastY = window.scrollY, lastT = 0, running = false;
    window.addEventListener('scroll', function () {
      var y = window.scrollY; boost = Math.min(900, boost + Math.abs(y - lastY) * 2.2); lastY = y;
    }, { passive: true });
    function frame(t) {
      var dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0.016; lastT = t;
      boost *= 0.92;
      var paused = document.documentElement.classList.contains('lb-open');
      var sk = Math.min(3, boost / 260);
      rows.forEach(function (r) {
        if (!r.half) return;
        r.slow += ((paused ? 0 : r.slowT) - r.slow) * 0.08;
        r.el.style.setProperty('--sk', (-r.dir * sk).toFixed(2) + 'deg');
        r.x += r.dir * (r.speed + boost * (r.speed / 40)) * r.slow * dt;
        if (r.x <= -r.half) r.x += r.half;
        if (r.x > 0) r.x -= r.half;
        r.el.style.setProperty('--x', r.x.toFixed(1) + 'px');
      });
      if (running) requestAnimationFrame(frame); else lastT = 0;
    }
    function start() { if (!running) { running = true; requestAnimationFrame(frame); } }
    size(); window.addEventListener('load', size); window.addEventListener('resize', size);
    [].forEach.call(reel.querySelectorAll('img'), function (im) { if (!im.complete) im.addEventListener('load', size, { once: true }); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { if (e[0].isIntersecting) start(); else running = false; }, { rootMargin: '300px 0px' }).observe(reel);
    } else { start(); }
  })();

  /* Photo viewer */
  (function () {
    var lb = document.getElementById('lb'), reel = document.getElementById('reel');
    if (!lb || !reel) return;
    var img = document.getElementById('lbImg'), cap = document.getElementById('lbCap'), cnt = document.getElementById('lbCount');
    var items = [].map.call(reel.querySelectorAll('.ph:not([aria-hidden])'), function (b) {
      var im = b.querySelector('img'); return { src: im.getAttribute('src'), alt: im.getAttribute('alt') };
    });
    var idx = 0, lastFocus = null, token = 0;
    function show(i) {
      idx = (i + items.length) % items.length;
      var it = items[idx], my = ++token;
      img.classList.remove('show');
      cap.textContent = it.alt;
      cnt.textContent = (idx + 1) + ' / ' + items.length;
      var pre = new Image();
      pre.onload = pre.onerror = function () {
        if (my !== token) return;
        img.src = it.src; img.alt = it.alt;
        requestAnimationFrame(function () { img.classList.add('show'); });
      };
      pre.src = it.src;
      [idx + 1, idx - 1].forEach(function (j) { new Image().src = items[(j + items.length) % items.length].src; });
    }
    function open(i) {
      lastFocus = document.activeElement;
      lb.hidden = false;
      document.documentElement.classList.add('lb-open');
      requestAnimationFrame(function () { lb.classList.add('open'); });
      show(i);
      lb.querySelector('.lb-x').focus({ preventScroll: true });
    }
    function close() {
      lb.classList.remove('open');
      document.documentElement.classList.remove('lb-open');
      setTimeout(function () { lb.hidden = true; img.classList.remove('show'); }, 300);
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    reel.addEventListener('click', function (e) {
      var b = e.target.closest('.ph'); if (b) open(+b.getAttribute('data-i'));
    });
    lb.querySelector('.lb-x').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') show(idx + 1);
      else if (e.key === 'ArrowLeft') show(idx - 1);
      else if (e.key === 'Tab') {
        var f = [].slice.call(lb.querySelectorAll('button')), k = f.indexOf(document.activeElement);
        e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    var tx = 0, ty = 0;
    lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1));
      else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close();
    }, { passive: true });
  })();

  /* Stats count up when they come into view */
  (function () {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    [].forEach.call(document.querySelectorAll('.jstats'), function (box) {
      var nums = [].filter.call(box.querySelectorAll('b'), function (b) { return /^\d+\+$/.test(b.textContent.trim()); });
      if (!nums.length) return;
      var vals = nums.map(function (b) { return parseInt(b.textContent, 10); });
      nums.forEach(function (b) { b.textContent = '0+'; });
      var obs = new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting) return; obs.disconnect();
        var t0 = performance.now();
        (function step(t) {
          var k = Math.min(1, (t - t0) / 1600), ease = 1 - Math.pow(1 - k, 3);
          nums.forEach(function (b, i) { b.textContent = Math.round(vals[i] * ease) + '+'; });
          if (k < 1) requestAnimationFrame(step);
        })(t0);
      }, { threshold: 0.6 });
      obs.observe(box);
    });
  })();

  /* Footer wordmark: finish the outline cleanly once it has drawn */
  (function () {
    var bm = document.getElementById('bigmark'), p0 = bm && bm.querySelector('path');
    if (!p0) return;
    p0.addEventListener('transitionend', function (e) { if (e.propertyName === 'stroke-dashoffset') bm.classList.add('drawn'); });
  })();

  /* Stagger delays */
  document.querySelectorAll('.logos div').forEach(function (el, i) { el.style.transitionDelay = (i % 6) * 60 + Math.floor(i / 6) * 90 + 'ms'; });

  /* Countdown to 22 Jan 2027, 5:00 PM IST */
  var target = new Date('2027-01-22T17:00:00+05:30').getTime();
  var cd = document.getElementById('cd');
  var units = {};
  cd.querySelectorAll('[data-u]').forEach(function (el) { units[el.getAttribute('data-u')] = el; });
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function set(u, v) {
    var el = units[u], t = pad(v);
    if (el.textContent === t) return;
    el.textContent = t;
    el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip');
  }
  function tick() {
    var diff = target - Date.now();
    if (diff <= 0) { cd.style.display = 'none'; return; }
    var s = Math.floor(diff / 1000);
    set('d', Math.floor(s / 86400));
    set('h', Math.floor((s % 86400) / 3600));
    set('m', Math.floor((s % 3600) / 60));
    set('s', s % 60);
    setTimeout(tick, 1000);
  }
  tick();

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });

    io.observe(document.getElementById('bigmark'));
    io.observe(document.getElementById('reel'));

    var mcta = document.getElementById('mcta');
    var regVisible = true, pastHero = false;
    var navCta = document.getElementById('navCta');
    function updateM() { mcta.classList.toggle('show', !regVisible && pastHero); navCta.classList.toggle('off', regVisible); }
    new IntersectionObserver(function (e) { regVisible = e[0].isIntersecting; updateM(); }).observe(document.getElementById('register'));
    window.addEventListener('scroll', function () { pastHero = window.scrollY > 300; updateM(); }, { passive: true });
  } else {
    document.querySelectorAll('.rv').forEach(function (el) { el.classList.add('in'); });
    document.getElementById('bigmark').classList.add('in');
    document.getElementById('reel').classList.add('in');
  }

  /* Form */
  var form = document.getElementById('msform');
  var steps = form.querySelectorAll('fieldset');
  var $ = function (sel) { return form.querySelector(sel); };

  function clean(v, max) {
    v = String(v == null ? '' : v).replace(/<[^>]*>/g, '').replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim();
    return max && v.length > max ? v.slice(0, max) : v;
  }
  function setErr(key, input, msg) {
    var el = form.querySelector('[data-err="' + key + '"]');
    if (el) el.textContent = msg || '';
    if (input) input.classList.toggle('error', !!msg);
    return !msg;
  }
  var FREE_MAIL = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|rediffmail|rediff|icloud|me|aol|protonmail|proton|zoho|gmx|mail|yandex)\.[a-z.]+$/i;

  function validateStep1() {
    var name = clean($('#f-name').value, 120);
    var phone = String($('#f-phone').value).replace(/\D/g, '').slice(-10);
    var ok = setErr('name', $('#f-name'), name ? '' : 'Please enter your name.');
    ok = setErr('phone', $('#f-phone'), /^[6-9]\d{9}$/.test(phone) ? '' : (phone ? 'Insert a valid number' : 'Please enter your contact number.')) && ok;
    return ok;
  }
  function validateStep2() {
    var email = clean($('#f-email').value, 320).toLowerCase().replace(/\s+/g, '');
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && !FREE_MAIL.test(email);
    var ok = setErr('email', $('#f-email'), emailOk ? '' : 'Please insert valid work email.');
    ok = setErr('emp', $('#f-emp'), $('#f-emp').value ? '' : 'Please select the number of employees.') && ok;
    ok = setErr('city', $('#f-city'), clean($('#f-city').value) ? '' : 'Please enter your city.') && ok;
    ok = setErr('desig', $('#f-desig'), clean($('#f-desig').value) ? '' : 'Please enter your designation.') && ok;
    ok = setErr('hrms', null, form.querySelector('input[name="hrmsdemo"]:checked') ? '' : 'Please select whether you are Looking for HRMS.') && ok;
    return ok;
  }
  function goTo(n) {
    steps.forEach(function (f) { f.classList.toggle('active', f.getAttribute('data-step') === String(n)); });
    document.getElementById('p2').classList.toggle('on', n === 2);
    var first = form.querySelector('fieldset.active .input');
    if (first) first.focus({ preventScroll: true });
  }

  $('#f-phone').addEventListener('input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 10); });
  form.querySelectorAll('.input').forEach(function (i) { i.addEventListener('input', function () { i.classList.remove('error'); }); });
  document.getElementById('nextBtn').addEventListener('click', function () { if (validateStep1()) goTo(2); });
  document.getElementById('prevBtn').addEventListener('click', function () { goTo(1); });
  form.querySelectorAll('fieldset[data-step="1"] .input').forEach(function (i) {
    i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (validateStep1()) goTo(2); } });
  });

  /* HubSpot: same portal and form as the live hrone.cloud Propel form */
  var HS_URL = 'https://api.hsforms.com/submissions/v3/integration/submit/7277696/25baf638-e48a-4229-93a4-4fe3eac91cdf';
  var THANKYOU = 'https://hrone.cloud/event-thankyou/';
  var submitting = false;

  function getCookie(n) { var m = document.cookie.match('(?:^|; )' + n + '=([^;]*)'); return m ? m[1] : ''; }
  function utm(k) { try { return clean(new URL(location.href).searchParams.get(k) || '', 120); } catch (e) { return ''; } }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (submitting) return;
    if (!validateStep1()) { goTo(1); return; }
    if (!validateStep2()) return;

    var fd = new FormData(form);
    var parts = clean(fd.get('name'), 120).split(' ');
    var title = clean(fd.get('propel_title'), 200);
    var context = { pageUri: clean(fd.get('permalink'), 2000) || location.href, pageName: title };
    var hutk = clean(getCookie('hubspotutk'), 128);
    if (hutk) context.hutk = hutk;

    var f = function (name, value) { return { objectTypeId: '0-1', name: name, value: value || '' }; };
    var payload = {
      submittedAt: new Date().toISOString(),
      fields: [
        f('firstname', parts[0]),
        f('lastname', parts.slice(1).join(' ')),
        f('email', clean(fd.get('official_email'), 320).toLowerCase().replace(/\s+/g, '')),
        f('phone', '+91' + String(fd.get('phone')).replace(/\D/g, '').slice(-10)),
        f('city', clean(fd.get('city'), 120)),
        f('state_sap__cloned_', ''),
        f('country', 'India'),
        f('number_of_employee_v1', clean(fd.get('number_of_employee_v1'), 50)),
        f('utm_source', utm('utm_source')),
        f('utm_medium', utm('utm_medium')),
        f('utm_campaign_name', utm('utm_campaign')),
        f('utm_content', utm('utm_content')),
        f('utm_term', utm('utm_term')),
        f('jobtitle', clean(fd.get('designation'), 120)),
        f('interested_for_product_demo', clean(fd.get('hrmsdemo'), 10)),
        f('refered_by', ''),
        f('event_name__custom_object_', title)
      ],
      context: context,
      legalConsentOptions: { consent: { consentToProcess: true, text: 'I agree to allow HROne to store and process my personal data.' } }
    };

    var btn = document.getElementById('submitpropelbtn');
    var label = btn.innerHTML;
    submitting = true;
    btn.disabled = true;
    btn.innerHTML = '<i class="spinner"></i>';

    var ctrl = new AbortController();
    var to = setTimeout(function () { ctrl.abort(); }, 20000);

    fetch(HS_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (!r.ok) throw new Error((d && d.message) || 'Submission failed.');
          return d;
        });
      })
      .then(function () {
        showMsg(true);
        setTimeout(function () { location.href = THANKYOU + '?e=propel'; }, 1400);
      })
      .catch(function (err) {
        showMsg(false, err && err.name === 'AbortError' ? 'Submission timed out. Please try again.' : '');
        submitting = false;
        btn.disabled = false;
        btn.innerHTML = label;
      })
      .finally(function () { clearTimeout(to); });
  });

  function showMsg(ok, extra) {
    var host = document.getElementById('formHost');
    var old = host.querySelector('.form-msg');
    if (old) old.remove();
    var div = document.createElement('div');
    div.className = 'form-msg' + (ok ? '' : ' fail');
    div.setAttribute('role', 'status');
    div.innerHTML = ok
      ? '<span class="badge"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12l5 5L20 7"/></svg></span><h3>Pending Approval</h3><p><strong>Thanks for registering.</strong> We have received your request. We will share the status of your application soon.</p>'
      : '<span class="badge">!</span><h3>Failed!</h3><p>Unexpected response or form submission failed. Please contact the host at <a href="mailto:connect@hrone.cloud">connect@hrone.cloud</a>.' + (extra ? '<br>' + extra : '') + '</p>';
    if (ok) {
      form.style.display = 'none';
      document.querySelector('.progress').style.display = 'none';
      host.appendChild(div);
    } else {
      host.insertBefore(div, form);
    }
  }
})();

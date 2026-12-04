/* PlasmaDtect — interactions */
(function () {
  'use strict';

  // ---- Header scroll state ----
  var header = document.querySelector('.site-header');
  var onScroll = function () {
    if (!header) return;
    if (window.scrollY > 24) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- Mobile menu ----
  var burger = document.querySelector('.burger');
  var links = document.querySelector('.nav-links');
  if (burger && links) {
    burger.addEventListener('click', function () {
      burger.classList.toggle('open');
      links.classList.toggle('mobile-open');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        burger.classList.remove('open');
        links.classList.remove('mobile-open');
      });
    });
  }

  // ---- Mega-menus: open on hover, close as soon as a link is clicked ----
  document.querySelectorAll('.mm').forEach(function (m) {
    m.addEventListener('mouseleave', function () { m.classList.remove('mm-closed'); });
    m.addEventListener('mouseenter', function () { if (!m.classList.contains('mm-justclicked')) m.classList.remove('mm-closed'); });
    m.addEventListener('keyup', function (e) { if (e.key === 'Tab') m.classList.remove('mm-closed'); });
    m.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        m.classList.add('mm-closed', 'mm-justclicked');
        setTimeout(function () { m.classList.remove('mm-justclicked'); }, 400);
        if (a.blur) a.blur();
      });
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') document.querySelectorAll('.mm').forEach(function (m) { m.classList.add('mm-closed'); if (document.activeElement) document.activeElement.blur(); });
  });

  // ---- Scroll reveal (content is never left hidden) ----
  var io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
  }
  var armReveal = function (root) {
    root.querySelectorAll('.reveal:not(.in)').forEach(function (r) {
      if (io) io.observe(r); else r.classList.add('in');
    });
  };
  // safety net: anything still hidden after 1.5 s becomes visible
  var revealAll = function () { document.querySelectorAll('.reveal').forEach(function (r) { r.classList.add('in'); }); };

  // ---- Hash router: one page per view ----
  var views = Array.prototype.slice.call(document.querySelectorAll('.view'));
  var names = views.map(function (v) { return v.getAttribute('data-view'); });
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  var show = function () {
    var h = (location.hash || '#home').slice(1);
    if (names.indexOf(h) === -1) h = h ? 'missing' : 'home';
    views.forEach(function (v) { v.hidden = v.getAttribute('data-view') !== h; });
    navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + h); });
    document.querySelectorAll('.mm').forEach(function (m) {
      var hit = Array.prototype.some.call(m.querySelectorAll('a'), function (a) { return a.getAttribute('href') === '#' + h; });
      m.classList.toggle('current', hit);
      m.classList.add('mm-closed');
    });
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    window.scrollTo(0, 0);
    var cur = document.querySelector('.view[data-view="' + h + '"]');
    if (cur) armReveal(cur);
    setTimeout(revealAll, 1500);
  };
  window.addEventListener('hashchange', show);
  show();

  // ---- Home heading: stretch the main line across the full width ----
  function fitHero() {
    var m = document.querySelector('.v6-main[data-fit]');
    if (!m || !m.offsetParent) return;
    if (window.innerWidth <= 640) { m.style.removeProperty('font-size'); document.querySelectorAll('.v6-k, .v6-t').forEach(function (s) { s.style.removeProperty('font-size'); }); return; }
    var box = m.parentElement.clientWidth;
    m.style.setProperty('font-size', '100px', 'important');
    var w = m.scrollWidth;
    var size = Math.max(30, Math.min(150, 100 * box / w));
    m.style.setProperty('font-size', size.toFixed(1) + 'px', 'important');
    var side = Math.max(26, size * 0.64);
    document.querySelectorAll('.v6-k, .v6-t').forEach(function (s) { s.style.setProperty('font-size', side.toFixed(1) + 'px', 'important'); });
  }
  window.addEventListener('resize', fitHero);
  window.addEventListener('hashchange', function () { setTimeout(fitHero, 30); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHero);
  setTimeout(fitHero, 50); setTimeout(fitHero, 600);

  // ---- Forms: required fields, then hand-off ----
  // To send through a form service (e.g. Formspree), add data-endpoint="https://..." to the <form>.
  // Without it, the visitor's email app opens with the message ready to send to the company address used in the page's contact links.
  function fieldLabel(form, el) {
    if (el.getAttribute('data-label')) return el.getAttribute('data-label');
    var l = form.querySelector('label[for="' + el.id + '"]');
    return l ? l.textContent.replace('*', '').replace('(optional)', '').trim() : el.id;
  }
  function formText(form) {
    var lines = [];
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      if (el.type === 'checkbox') return;
      if (el.value.trim()) lines.push(fieldLabel(form, el) + ': ' + el.value.trim());
    });
    return lines.join('\n');
  }
  function contactAddress() {
    var a = document.querySelector('a[href^="mailto:"]');
    return a ? a.getAttribute('href').replace(/^mailto:/, '').split('?')[0] : '';
  }
  function sendForm(form, note) {
    var to = contactAddress();
    var subject = form.getAttribute('data-subject') || 'PlasmaDtect enquiry';
    var body = formText(form);
    var endpoint = form.getAttribute('data-endpoint');
    if (endpoint && window.fetch) {
      note.textContent = 'Sending...';
      var data = new FormData();
      data.append('subject', subject); data.append('message', body);
      form.querySelectorAll('input[type=email]').forEach(function (el) { if (el.value.trim()) data.append('email', el.value.trim()); });
      fetch(endpoint, { method: 'POST', body: data, headers: { 'Accept': 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); note.textContent = 'Thank you. Your message has been sent to the founders.'; form.reset(); })
        .catch(function () { note.classList.add('err'); note.textContent = 'Sorry, the message could not be sent. Please email ' + to + '.'; });
      return;
    }
    window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    note.textContent = 'Your email app should open with your message ready to send. If it does not, please email ' + to + '.';
  }
  document.querySelectorAll('form.pd-form').forEach(function (form) {
    var note = form.querySelector('.form-note');
    form.querySelectorAll('[required]').forEach(function (el) {
      el.addEventListener('input', function () { el.closest('.field').classList.remove('bad'); });
      el.addEventListener('change', function () { el.closest('.field').classList.remove('bad'); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = [];
      form.querySelectorAll('[required]').forEach(function (el) {
        var ok = el.type === 'checkbox' ? el.checked : !!el.value.trim();
        if (ok && el.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim());
        if (ok && el.type === 'tel') ok = el.value.replace(/[^0-9]/g, '').length >= 8;
        if (ok && el.type === 'url') ok = /^https?:\/\/\S+\.\S+/.test(el.value.trim());
        el.closest('.field').classList.toggle('bad', !ok);
        if (!ok) bad.push(el);
      });
      note.style.display = 'block';
      if (bad.length) {
        note.classList.add('err');
        note.textContent = 'Please complete the required fields: ' + bad.map(function (el) { return fieldLabel(form, el); }).join(', ') + '.';
        bad[0].focus();
        return;
      }
      note.classList.remove('err');
      sendForm(form, note);
    });
  });
  // "Register interest" buttons pre-select a role on the careers form
  document.querySelectorAll('[data-role]').forEach(function (b) {
    b.addEventListener('click', function () {
      var sel = document.getElementById('c-role');
      if (sel) { sel.value = b.getAttribute('data-role'); }
      var f = document.getElementById('careerForm');
      if (f) setTimeout(function () { window.scrollTo({ top: f.getBoundingClientRect().top + window.pageYOffset - 110, behavior: 'smooth' }); }, 30);
    });
  });
})();

document.addEventListener('click', function (ev) {
  var a = ev.target.closest && ev.target.closest('[data-jump]');
  if (!a) return;
  var t = document.getElementById(a.getAttribute('data-jump'));
  if (!t) return;
  ev.preventDefault();
  window.scrollTo({ top: t.getBoundingClientRect().top + window.pageYOffset - 90, behavior: 'smooth' });
});

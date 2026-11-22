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
    window.scrollTo(0, 0);
    var cur = document.querySelector('.view[data-view="' + h + '"]');
    if (cur) armReveal(cur);
    setTimeout(revealAll, 1500);
  };
  window.addEventListener('hashchange', show);
  show();

  // ---- Contact form: hands off to the visitor's email app ----
  var form = document.getElementById('contactForm');
  var note = document.getElementById('formNote');
  if (form && note) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ids = ['f-intent', 'f-name', 'f-email', 'f-msg'];
      var empty = ids.map(function (id) { return document.getElementById(id); }).filter(function (el) { return !el.value.trim(); });
      note.style.display = 'block';
      if (empty.length) {
        note.textContent = 'Please fill in: ' + empty.map(function (el) { return form.querySelector('label[for=' + el.id + ']').textContent; }).join(', ') + '.';
        empty[0].focus();
        return;
      }
      var v = function (id) { return document.getElementById(id).value.trim(); };
      var subject = 'PlasmaDtect enquiry: ' + v('f-intent');
      var body = v('f-msg') + '\n\n' + v('f-name') + '\n' + v('f-email');
      window.location.href = 'mailto:directors@plasmadtect.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      note.textContent = 'Your email app should open with your message ready to send. If it does not, write to directors@plasmadtect.com.';
    });
  }
})();

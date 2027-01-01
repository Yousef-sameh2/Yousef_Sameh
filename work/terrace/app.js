/* Terrace 27 demo — sticky bar, menu tabs, reservation form validation, reveals. */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* sticky bar */
  var topbar = document.getElementById('topbar');
  function onScroll() {
    if (topbar) topbar.classList.toggle('is-stuck', window.scrollY > 10);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* menu tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.menu-panel'));

  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (panel) {
      var on = panel.id === tab.getAttribute('aria-controls');
      panel.classList.toggle('is-active', on);
      panel.hidden = !on;
    });
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (next) { e.preventDefault(); next.focus(); selectTab(next); }
    });
  });

  /* reservation form */
  var form = document.getElementById('bookingForm');
  var success = document.getElementById('formSuccess');

  function setError(id, message) {
    var input = document.getElementById(id);
    var box = document.getElementById(id + '-error');
    if (!input || !box) return;
    box.textContent = message || '';
    input.classList.toggle('is-invalid', Boolean(message));
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function validate() {
    var ok = true;

    var name = document.getElementById('name');
    if (!name.value.trim() || name.value.trim().length < 2) {
      setError('name', 'Please tell us your name.');
      ok = false;
    } else setError('name', '');

    var phone = document.getElementById('phone');
    var digits = phone.value.replace(/[^\d]/g, '');
    if (digits.length < 9) {
      setError('phone', 'A phone number we can reach you on, please.');
      ok = false;
    } else setError('phone', '');

    var date = document.getElementById('date');
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    if (!date.value) {
      setError('date', 'Pick a day.');
      ok = false;
    } else if (new Date(date.value + 'T00:00:00') < today) {
      setError('date', 'That day has passed. Pick another.');
      ok = false;
    } else setError('date', '');

    if (!document.getElementById('time').value) { setError('time', 'Pick a time.'); ok = false; }
    else setError('time', '');

    if (!document.getElementById('guests').value) { setError('guests', 'How many of you?'); ok = false; }
    else setError('guests', '');

    return ok;
  }

  if (form) {
    // do not allow past dates in the picker
    var dateInput = document.getElementById('date');
    if (dateInput) {
      var iso = new Date();
      iso.setMinutes(iso.getMinutes() - iso.getTimezoneOffset());
      dateInput.min = iso.toISOString().slice(0, 10);
    }

    ['name', 'phone', 'date', 'time', 'guests'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', function () { if (el.classList.contains('is-invalid')) setError(id, ''); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) {
        var firstBad = form.querySelector('.is-invalid');
        if (firstBad) firstBad.focus();
        return;
      }

      var name = document.getElementById('name').value.trim().split(' ')[0];
      var guests = document.getElementById('guests').value;
      var time = document.getElementById('time').value;
      var day = new Date(document.getElementById('date').value + 'T00:00:00');
      var readable = day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

      if (success) {
        success.hidden = false;
        success.textContent = 'Thanks ' + name + '. Table for ' + guests + ' on ' + readable + ' at ' + time +
          ' is requested. We will call you to confirm. (Demo form: nothing was sent.)';
      }
      form.reset();
      if (success) success.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
    });
  }

  /* reveal */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }
})();

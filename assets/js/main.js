/* ==========================================================================
   Yousef Sameh — portfolio interactions
   Everything here is optional polish: the page still reads fine without JS.
   ========================================================================== */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------- 1. page is ready (starts the hero entrance) ---------- */
  window.addEventListener('load', function () {
    document.body.classList.add('is-ready');
  });
  // Fallback in case `load` is slow (big images, offline fonts):
  setTimeout(function () {
    document.body.classList.add('is-ready');
  }, 700);

  /* ---------- 2. reveal on scroll ---------- */
  var revealItems = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add('is-in'); });
  }

  /* ---------- 3. count-up numbers ---------- */
  var counters = document.querySelectorAll('[data-count]');

  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1400;
    var start = null;

    if (reduceMotion) {
      el.textContent = target + suffix;
      return;
    }

    function step(timestamp) {
      if (start === null) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { counterObserver.observe(c); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- 4. rotating role word ---------- */
  var rotator = document.getElementById('rotator');
  if (rotator) {
    var words = rotator.querySelectorAll('.rotator-word');
    var index = 0;

    if (words.length > 1 && !reduceMotion) {
      setInterval(function () {
        var current = words[index];
        index = (index + 1) % words.length;
        var next = words[index];

        current.classList.remove('is-active');
        current.classList.add('is-leaving');
        next.classList.remove('is-leaving');
        next.classList.add('is-active');

        setTimeout(function () { current.classList.remove('is-leaving'); }, 600);
      }, 3200);
    }
  }

  /* ---------- 5. sticky header state ---------- */
  var header = document.querySelector('.site-header');
  var progressBar = document.getElementById('progressBar');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-stuck', y > 24);

    // back at the top, no section is "current" — clear the nav highlight
    if (y < 200) {
      document.querySelectorAll('.nav a').forEach(function (l) { l.classList.remove('is-active'); });
    }

    if (progressBar) {
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = docHeight > 0 ? y / docHeight : 0;
      progressBar.style.transform = 'scaleX(' + Math.min(ratio, 1) + ')';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 6. active nav link ---------- */
  var navLinks = document.querySelectorAll('.nav a');
  var sections = [];

  navLinks.forEach(function (link) {
    var id = link.getAttribute('href');
    if (id && id.charAt(0) === '#') {
      var section = document.querySelector(id);
      if (section) sections.push({ link: link, section: section });
    }
  });

  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var match = sections.filter(function (s) { return s.section === entry.target; })[0];
        if (!match) return;
        if (entry.isIntersecting) {
          navLinks.forEach(function (l) { l.classList.remove('is-active'); });
          match.link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(function (s) { navObserver.observe(s.section); });
  }

  /* ---------- 7. mobile menu ---------- */
  var menuToggle = document.getElementById('menuToggle');
  var mobileMenu = document.getElementById('mobileMenu');

  function closeMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    mobileMenu.classList.remove('is-open');
    document.body.classList.remove('menu-open');
    setTimeout(function () { mobileMenu.hidden = true; }, 380);
  }

  function openMenu() {
    if (!menuToggle || !mobileMenu) return;
    mobileMenu.hidden = false;
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('menu-open');
    // next frame so the transition runs
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { mobileMenu.classList.add('is-open'); });
    });
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      var open = menuToggle.getAttribute('aria-expanded') === 'true';
      open ? closeMenu() : openMenu();
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---------- 8. magnetic buttons ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('.magnetic').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var rect = el.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.setProperty('--mx', (x * 8).toFixed(1) + 'px');
        el.style.setProperty('--my', (y * 8).toFixed(1) + 'px');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--mx', '0px');
        el.style.setProperty('--my', '0px');
      });
    });
  }

  /* ---------- 9. gentle tilt on the portrait card ---------- */
  var portrait = document.getElementById('portrait');
  var heroArt = document.querySelector('.hero-art');

  if (portrait && heroArt && finePointer && !reduceMotion) {
    heroArt.addEventListener('pointermove', function (e) {
      var rect = heroArt.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width - 0.5;
      var y = (e.clientY - rect.top) / rect.height - 0.5;
      portrait.style.transform =
        'perspective(900px) rotateY(' + (x * 9).toFixed(2) + 'deg) rotateX(' +
        (-y * 9).toFixed(2) + 'deg) translateZ(0)';
    });
    heroArt.addEventListener('pointerleave', function () {
      portrait.style.transform = 'perspective(900px) rotateY(0) rotateX(0)';
    });
  }

  /* ---------- 10. soft light that follows the cursor ---------- */
  var glow = document.getElementById('cursorGlow');
  if (glow && finePointer && !reduceMotion) {
    var glowX = window.innerWidth / 2;
    var glowY = window.innerHeight / 2;
    var targetX = glowX;
    var targetY = glowY;
    var ticking = false;

    window.addEventListener('pointermove', function (e) {
      targetX = e.clientX;
      targetY = e.clientY;
      glow.classList.add('is-on');

      if (!ticking) {
        ticking = true;
        requestAnimationFrame(function () {
          glowX += (targetX - glowX) * 0.12;
          glowY += (targetY - glowY) * 0.12;
          glow.style.transform = 'translate3d(' + (glowX - 210) + 'px,' + (glowY - 210) + 'px,0)';
          ticking = false;
        });
      }
    }, { passive: true });
  }

  /* ---------- 11. copy phone number ---------- */
  var toast = document.getElementById('toast');
  var toastTimer;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 2200);
  }

  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy') || '';
      var done = function () {
        showToast('Number copied: ' + value);
        var original = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = original; }, 1800);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done).catch(function () {
          showToast('Copy failed — the number is ' + value);
        });
      } else {
        showToast('The number is ' + value);
      }
    });
  });

  /* ---------- 12. footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

(function () {
  'use strict';

  document.documentElement.classList.add('js-ready');

  /* 1. Año dinámico en el footer */
  var yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* 2. Menú móvil */
  var navToggle = document.getElementById('nav-toggle');
  var mobileMenu = document.getElementById('mobile-menu');

  function setMenuOpen(isOpen) {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
    mobileMenu.hidden = !isOpen;
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', function () {
      var expanded = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    });

    document.addEventListener('click', function (event) {
      var header = document.getElementById('site-header');
      if (header && !header.contains(event.target)) {
        setMenuOpen(false);
      }
    });
  }

  /* 3. Horario en vivo (zona horaria de Oaxaca / America/Mexico_City) */
  function updateTodaySchedule() {
    var statusEl = document.getElementById('today-schedule-status');
    var hoursEl = document.getElementById('today-schedule-hours');
    if (!statusEl || !hoursEl) return;

    var now = new Date();
    var dayName;
    var hour = 0;
    var minute = 0;

    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Mexico_City',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(now);

      parts.forEach(function (part) {
        if (part.type === 'weekday') dayName = part.value;
        if (part.type === 'hour') hour = parseInt(part.value, 10) % 24;
        if (part.type === 'minute') minute = parseInt(part.value, 10);
      });
    } catch (e) {
      return;
    }

    var currentMinutes = hour * 60 + minute;
    var dayLabels = {
      Mon: 'Lunes',
      Tue: 'Martes',
      Wed: 'Miércoles',
      Thu: 'Jueves',
      Fri: 'Viernes',
      Sat: 'Sábado',
      Sun: 'Domingo'
    };

    var label = dayLabels[dayName] || 'Hoy';
    var openMinutes = 9 * 60;
    var isOpen = false;
    var activeGroup = 'weekday';
    var hoursText = '';
    var statusText = '';

    if (dayName === 'Sun') {
      activeGroup = 'sunday';
      isOpen = false;
      hoursText = label + ': Cerrado · Abrimos lunes 9:00 AM';
      statusText = 'Cerrado hoy';
    } else if (dayName === 'Sat') {
      activeGroup = 'saturday';
      var satClose = 15 * 60;
      isOpen = currentMinutes >= openMinutes && currentMinutes < satClose;
      hoursText = label + ': 9:00 AM – 3:00 PM';
      statusText = isOpen ? 'Abierto ahora' : 'Cerrado ahora';
    } else {
      activeGroup = 'weekday';
      var weekClose = 20 * 60;
      isOpen = currentMinutes >= openMinutes && currentMinutes < weekClose;
      hoursText = label + ': 9:00 AM – 8:00 PM';
      statusText = isOpen ? 'Abierto ahora' : 'Cerrado ahora';
    }

    statusEl.textContent = statusText;
    statusEl.classList.remove('status-neutral', 'status-open', 'status-closed');
    statusEl.classList.add(isOpen ? 'status-open' : 'status-closed');
    hoursEl.textContent = hoursText;

    document.querySelectorAll('.hours-list li').forEach(function (li) {
      li.classList.toggle('is-today', li.getAttribute('data-day-group') === activeGroup);
    });
  }

  updateTodaySchedule();

  /* 4. Sombra de navbar al hacer scroll */
  var headerEl = document.getElementById('site-header');
  function updateHeaderShadow() {
    if (!headerEl) return;
    headerEl.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  updateHeaderShadow();
  window.addEventListener('scroll', updateHeaderShadow, { passive: true });

  /* 5. Enlace activo en navegación */
  var sections = document.querySelectorAll('main section[id]');
  var navLinks = document.querySelectorAll('.nav-links .nav-link');

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.getAttribute('id');
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
        });
      });
    }, {
      rootMargin: '-35% 0px -55% 0px',
      threshold: 0
    });

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  /* 6. Animación sutil de entrada Bento */
  var revealItems = document.querySelectorAll('.reveal');
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, {
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.08
    });

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  }
})();

(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* preloader */
  var preloader = document.querySelector('.preloader');
  function hidePreloader() {
    if (!preloader || preloader.classList.contains('is-done')) return;
    preloader.classList.add('is-done');
    window.setTimeout(function () {
      if (preloader && preloader.parentNode) preloader.parentNode.removeChild(preloader);
    }, 650);
  }
  if (document.readyState === 'complete') {
    window.setTimeout(hidePreloader, 350);
  } else {
    window.addEventListener('load', function () { window.setTimeout(hidePreloader, 350); });
  }

  /* header */
  var header = document.getElementById('header');
  function onHeaderScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  onHeaderScroll();
  window.addEventListener('scroll', onHeaderScroll, { passive: true });

  /* mobile menu */
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('mobile-menu');
  function setMenu(open) {
    if (!menu || !burger) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    document.body.classList.toggle('is-locked', open);
    document.documentElement.classList.toggle('menu-open', open);
  }
  if (burger) {
    burger.addEventListener('click', function () {
      setMenu(!menu.classList.contains('is-open'));
    });
  }
  if (menu) {
    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu && menu.classList.contains('is-open')) setMenu(false);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 980 && menu && menu.classList.contains('is-open')) setMenu(false);
  });

  /* reveal */
  var revealItems = document.querySelectorAll('[data-reveal]');
  if (reduced || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseInt(el.getAttribute('data-delay') || '0', 10);
        el.style.transitionDelay = delay + 'ms';
        el.classList.add('is-in');
        revealObserver.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealItems.forEach(function (el) { revealObserver.observe(el); });
  }

  /* parallax */
  var parallaxItems = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  if (!reduced && parallaxItems.length && window.innerWidth > 900) {
    var ticking = false;
    function updateParallax() {
      var vh = window.innerHeight;
      parallaxItems.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) return;
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0.04;
        var offset = (rect.top + rect.height / 2 - vh / 2) * speed;
        offset = Math.max(-42, Math.min(42, offset));
        el.style.transform = 'translate3d(0,' + offset.toFixed(2) + 'px,0)';
      });
      ticking = false;
    }
    function requestParallax() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateParallax);
    }
    updateParallax();
    window.addEventListener('scroll', requestParallax, { passive: true });
    window.addEventListener('resize', requestParallax);
  }

  /* effects */
  var effectButtons = document.querySelectorAll('.effect');
  var effectImage = document.getElementById('effectImage');
  var effectCaption = document.getElementById('effectCaption');
  var effectIndex = document.getElementById('effectIndex');
  var effectTimer = null;
  function preloadEffects() {
    effectButtons.forEach(function (btn) {
      var img = new Image();
      img.src = btn.getAttribute('data-img');
    });
  }
  if (effectButtons.length && effectImage) {
    window.setTimeout(preloadEffects, 1200);
    effectButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.classList.contains('is-active')) return;
        effectButtons.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        effectImage.classList.add('is-changing');
        if (effectTimer) window.clearTimeout(effectTimer);
        effectTimer = window.setTimeout(function () {
          effectImage.src = btn.getAttribute('data-img');
          effectImage.alt = btn.getAttribute('data-alt') || '';
          if (effectCaption) effectCaption.textContent = btn.getAttribute('data-caption') || '';
          if (effectIndex) effectIndex.textContent = btn.getAttribute('data-index') || '';
          effectImage.classList.remove('is-changing');
        }, 190);
      });
    });
  }

  /* gallery filter */
  var filterButtons = document.querySelectorAll('.filter');
  var workItems = Array.prototype.slice.call(document.querySelectorAll('.work'));
  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');
      filterButtons.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      workItems.forEach(function (item) {
        var show = filter === 'all' || item.getAttribute('data-cat') === filter;
        item.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* lightbox */
  var lightbox = document.getElementById('lightbox');
  var lightboxImage = document.getElementById('lightboxImage');
  var lightboxTitle = document.getElementById('lightboxTitle');
  var lightboxSub = document.getElementById('lightboxSub');
  var lightboxClose = lightbox ? lightbox.querySelector('.lightbox__close') : null;
  var lightboxPrev = lightbox ? lightbox.querySelector('.lightbox__nav--prev') : null;
  var lightboxNext = lightbox ? lightbox.querySelector('.lightbox__nav--next') : null;
  var visibleWorks = [];
  var currentWork = 0;
  var lastFocused = null;

  function renderWork(index) {
    if (!visibleWorks.length) return;
    currentWork = (index + visibleWorks.length) % visibleWorks.length;
    var item = visibleWorks[currentWork];
    var img = item.querySelector('img');
    if (!img) return;
    lightboxImage.src = img.currentSrc || img.src;
    lightboxImage.alt = img.alt || '';
    lightboxTitle.textContent = item.getAttribute('data-title') || '';
    lightboxSub.textContent = item.getAttribute('data-sub') || '';
  }
  function openLightbox(item) {
    visibleWorks = workItems.filter(function (w) { return !w.classList.contains('is-hidden'); });
    var index = visibleWorks.indexOf(item);
    if (index < 0) return;
    lastFocused = document.activeElement;
    renderWork(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    if (lightboxClose) lightboxClose.focus();
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }
  workItems.forEach(function (item) {
    item.addEventListener('click', function () { openLightbox(item); });
  });
  if (lightbox) {
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', function () { renderWork(currentWork - 1); });
    if (lightboxNext) lightboxNext.addEventListener('click', function () { renderWork(currentWork + 1); });
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') renderWork(currentWork - 1);
      if (e.key === 'ArrowRight') renderWork(currentWork + 1);
      if (e.key === 'Tab') {
        var focusables = [lightboxClose, lightboxPrev, lightboxNext].filter(Boolean);
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* faq */
  var faqItems = document.querySelectorAll('.faq__item');
  faqItems.forEach(function (item) {
    var q = item.querySelector('.faq__q');
    if (!q) return;
    q.addEventListener('click', function () {
      var willOpen = !item.classList.contains('is-open');
      faqItems.forEach(function (other) {
        other.classList.remove('is-open');
        var otherQ = other.querySelector('.faq__q');
        if (otherQ) otherQ.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('is-open');
        q.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* year */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();

(() => {
  'use strict';

  // Nav scroll state
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const toggle = document.getElementById('nav-toggle');
  const links = document.getElementById('nav-links');

  const closeMenu = () => {
    if (!toggle || !links) return;
    toggle.classList.remove('active');
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-open');
  };
  const openMenu = () => {
    if (!toggle || !links) return;
    toggle.classList.add('active');
    links.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  };

  if (toggle && links) {
    toggle.addEventListener('click', () => {
      links.classList.contains('open') ? closeMenu() : openMenu();
    });
    links.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', closeMenu);
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 820) closeMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
    document.addEventListener('click', (e) => {
      if (window.innerWidth > 820) return;
      if (!links.classList.contains('open')) return;
      if (nav && !nav.contains(e.target)) closeMenu();
    });
  }

  // Smooth anchor scroll with fixed header offset
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const id = this.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const headerH = nav ? nav.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH - 16;
      window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
      history.pushState(null, '', id);
    });
  });

  // Reveal on scroll
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const show = (el) => el.classList.add('is-visible');

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          show(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach(show);
  }

  // Hero load-in animations (staggered, ashwinr-like)
  const animEls = Array.from(document.querySelectorAll('.anim'));
  const triggerAnim = () => animEls.forEach((el) => el.classList.add('in-view'));
  requestAnimationFrame(() => {
    requestAnimationFrame(() => { triggerAnim(); });
  });
  window.addEventListener('load', triggerAnim, { once: true });

  // Active nav link on scroll
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const navAnchors = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const setActive = () => {
    let current = '';
    const offset = (nav ? nav.offsetHeight : 0) + 120;
    sections.forEach((sec) => {
      const top = sec.offsetTop - offset;
      const bottom = top + sec.offsetHeight;
      if (window.scrollY >= top && window.scrollY < bottom) current = sec.id;
    });
    navAnchors.forEach((a) => {
      const match = a.getAttribute('href') === '#' + current;
      a.classList.toggle('active', match);
    });
  };
  window.addEventListener('scroll', setActive, { passive: true });
  setActive();

  // Subtle parallax for hero card on pointer move (desktop)
  const heroCard = document.querySelector('.hero-card');
  const heroVisual = document.querySelector('.hero-visual');
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (heroCard && heroVisual && canHover && !reduceMotion) {
    heroVisual.addEventListener('mousemove', (e) => {
      const r = heroVisual.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      heroCard.style.transform = `perspective(1000px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
    });
    heroVisual.addEventListener('mouseleave', () => { heroCard.style.transform = ''; });
  }

  // Contact form -> mailto (no backend)
  const form = document.getElementById('contact-form');
  const note = document.getElementById('form-note');

  function setNote(msg, type) {
    if (!note) return;
    note.textContent = msg;
    note.className = 'form-note ' + (type === 'error' ? 'is-error' : type === 'success' ? 'is-success' : '');
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (form.elements.namedItem('name').value || '').trim();
      const email = (form.elements.namedItem('email').value || '').trim();
      const message = (form.elements.namedItem('message').value || '').trim();

      if (!name || !email || !message) {
        setNote('Please fill in all fields.', 'error');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setNote('Please enter a valid email address.', 'error');
        return;
      }

      const subject = encodeURIComponent('Portfolio contact from ' + name);
      const body = encodeURIComponent('Name: ' + name + '\nEmail: ' + email + '\n\n' + message);
      window.location.href = 'mailto:uashok136@gmail.com?subject=' + subject + '&body=' + body;
      setNote('Opening your mail app...', 'success');
      form.reset();
    });
  }

  // Footer year
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();

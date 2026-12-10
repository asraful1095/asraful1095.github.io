/* Asraful Islam — portfolio interactions (no third-party libraries). */
(() => {
  'use strict';
  const EMAIL = 'asraful12gh@gmail.com';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Page-load entrance for hero type.
  requestAnimationFrame(() => setTimeout(() => document.documentElement.classList.add('loaded'), 60));

  // Year in footer.
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  // Mobile menu.
  const toggle = $('#menu-toggle');
  const links = $('#nav-links');
  const setMenu = open => {
    if (!toggle || !links) return;
    links.classList.toggle('open', open);
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  };
  if (toggle && links) {
    toggle.addEventListener('click', () => setMenu(!links.classList.contains('open')));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); toggle.focus(); } });
    document.addEventListener('click', e => { if (!e.target.closest('.nav')) setMenu(false); });
    window.addEventListener('resize', () => { if (window.innerWidth > 960) setMenu(false); });
  }

  // Scroll reveal (one-time, sibling stagger).
  const revealEls = $$('.reveal');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    revealEls.forEach(el => {
      const siblings = Array.from(el.parentElement.children).filter(c => c.classList.contains('reveal'));
      const i = siblings.indexOf(el);
      if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', `${Math.min(i, 4) * 0.08}s`);
    });
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  // Back-to-top button.
  const toTop = $('#to-top');
  if (toTop) {
    let ticking = false;
    const update = () => { toTop.classList.toggle('show', window.scrollY > 500); ticking = false; };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
    update();
  }

  // Typing role on the home hero.
  const typed = $('#typed-role');
  if (typed && !reduceMotion) {
    const words = ['Software QA Enthusiast', 'Front-End Developer', 'Quality-Focused Learner'];
    let w = 0, pos = words[0].length, deleting = false;
    const tick = () => {
      const word = words[w];
      if (deleting) {
        pos--; typed.textContent = word.slice(0, pos);
        if (pos === 0) { deleting = false; w = (w + 1) % words.length; return setTimeout(tick, 320); }
        return setTimeout(tick, 45);
      }
      pos++; typed.textContent = words[w].slice(0, pos);
      if (pos === words[w].length) { deleting = true; return setTimeout(tick, 1900); }
      setTimeout(tick, 80);
    };
    setTimeout(() => { deleting = true; tick(); }, 2400);
  }

  // Copy email.
  const copyBtn = $('#copy-email');
  const copyFeedback = $('#copy-feedback');
  if (copyBtn && copyFeedback) {
    copyBtn.addEventListener('click', async () => {
      try {
        if (!navigator.clipboard || !window.isSecureContext) throw new Error('no clipboard');
        await navigator.clipboard.writeText(EMAIL);
        copyFeedback.textContent = 'Email address copied.';
      } catch {
        copyFeedback.textContent = `Copy unavailable here. Email: ${EMAIL}`;
      }
    });
  }

  // Contact form: validates in the browser, then opens the visitor's email app.
  const form = $('#contact-form');
  if (form) {
    const feedback = $('#form-feedback');
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        feedback.textContent = 'Please complete the required fields correctly.';
        return;
      }
      const d = new FormData(form);
      const body = [
        'Name: ' + d.get('name'),
        'Email: ' + d.get('email'),
        'Topic: ' + d.get('topic'),
        'Preferred reply: ' + d.get('reply'),
        '',
        'Message:',
        d.get('message')
      ].join('\n');
      const subject = 'Portfolio contact: ' + d.get('topic');
      feedback.textContent = 'Looks good — your email app should open. Review the draft and press Send there.';
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }
})();
